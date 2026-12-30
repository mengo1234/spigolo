import { allaccioTavola } from './allaccio-tavola.js'
import { astaSagoma, appoggiaAste } from './aste-folla.js'
import { presaSagoma, guantoSagoma, manoLibera, pollice } from './guanti-sagome.js'
import { guscioPista, atlanteGuscio } from './gusci-pista.js'
import { lungoGamba, toppePista } from './toppe-pista.js'
// L'altra gente: chi scia sulle piste, chi mangia ai rifugi, chi fa la coda o sale in seggiovia. Figure fatte apposta per stare
// in tanti: poche migliaia di triangoli, i colori sui vertici (netti, a zone) e un solo atlante di dettagli (viso, cerniere,
// cuciture, lente a specchio). La forma non dipende dai colori: la stessa maglia veste persone diverse.
import { stoffaSagoma, rinforziSagoma } from './giacche-pista.js'
import { portaInSpalla } from './presa-in-spalla.js'
import { lineamenti } from './lineamenti-imbarco.js'
import { sopraDaVicino, raccordaAllaPanca } from './imbottiti.js'
import { sciDelPasseggero } from './sci-portasci.js'
import { costruisciRastrelliera } from './rastrelliera-vicina.js'
import * as THREE from 'three'
import { insanguinabile, nuoveFerite } from './ferite.js'
import { posaCaduta } from './caduta.js'
import { calma } from './qualita.js'
import { PIEDI_TAVOLA, attacco, attaccoMorbido, cella, coloriGente, facce, riempiFoglio, sceltaGente, suFoglio } from './attrezzi-gente.js'
import { COSA, FORME_SCI, FORME_TAVOLA, JUNIOR_IN_SCALA } from './attrezzi-forme.js'
import { forma, fondoOrecchio, pelleOrecchio, OCCHIALI } from './caschi.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), R = Math.PI / 180
const limita = (x, a, b) => Math.min(b, Math.max(a, x))
const liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Valori di una tabella [[t, a, b...]] interpolati in t. */
const tab = (T, t) => { let i = 0; while (i < T.length - 2 && t > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], k = limita((t - a[0]) / (b[0] - a[0]), 0, 1); return a.map((v, n) => v + (b[n] - v) * k).slice(1) }
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

// ───────── L'atlante: 1024×1024, riquadri [x, y, larghezza, altezza] dall'alto
const LATO = 1024, ALTO = 1536 // le ultime 512 righe sono il foglio di sci e tavole (attrezzi-gente.js)
const Q = { giacca: [0, 256, 512, 256], piuma: [512, 256, 512, 256], manica: [0, 512, 256, 256], gamba: [256, 512, 256, 256], lente: [512, 512, 256, 128], casco: [768, 512, 256, 256], scarpa: [0, 896, 256, 128], zaino: [256, 896, 512, 128], spallaccio: [512, 640, 256, 128], maglia: [768, 896, 208, 128], bianco: [980, 980, 32, 32] }
/** Da coordinate 0..1 dentro un riquadro (v in su) a quelle della texture. */
const uvQ = (q, u, v) => [(q[0] + 2 + u * (q[2] - 4)) / LATO, 1 - (q[1] + 2 + (1 - v) * (q[3] - 4)) / ALTO]
const BIANCO = uvQ(Q.bianco, 0.5, 0.5)
// ritaglio del viso nelle texture dei modelli Rocketbox (1024 px): x da 184 per 656, y da 70 per 600
const RITAGLIO = [184, 70, 656, 600]
const uvViso = (sx, sy) => [limita((sx - RITAGLIO[0]) / RITAGLIO[2], 0.004, 0.996) * 0.25, 1 - limita((sy - RITAGLIO[1]) / RITAGLIO[3], 0.004, 0.996) * 256 / ALTO]

function disegnaAtlante(x, visi) {
  x.fillStyle = '#fff'; x.fillRect(0, 0, LATO, ALTO)
  const riga = (p, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke() }
  const dentro = (q, f) => { x.save(); x.beginPath(); x.rect(...q); x.clip(); x.translate(q[0], q[1]); f(q[2], q[3]); x.restore() }
  const pieghe = (w, h, quante, seme) => { for (let i = 0; i < quante; i++) { const a = caso(i + seme) * w, b = caso(i * 3 + seme) * h, l = 14 + 30 * caso(i * 7 + seme), s = caso(i * 5 + seme) * 10 - 5; for (const [dy, c] of [[0, 'rgba(0,0,0,.09)'], [3, 'rgba(255,255,255,.5)']]) { x.strokeStyle = c; x.lineWidth = 3; x.beginPath(); x.moveTo(a - l / 2, b + dy); x.quadraticCurveTo(a, b + s + dy, a + l / 2, b + s / 2 + dy); x.stroke() } } }
  const cerniera = (p) => { riga(p, 5, '#4c4c4c'); x.setLineDash([2, 2]); riga(p, 2, '#d8d8d8'); x.setLineDash([]) }
  // busto: davanti a metà (u 0,5), la schiena ai due estremi; in alto il collo
  const busto = (piumino) => (w, h) => {
    x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, w, h)
    if (piumino) for (let i = 0; i < 7; i++) { const y = i * h / 7, g = x.createLinearGradient(0, y, 0, y + h / 7); g.addColorStop(0, '#c4c4c4'); g.addColorStop(0.3, '#ffffff'); g.addColorStop(0.75, '#e6e6e6'); g.addColorStop(1, '#a8a8a8'); x.fillStyle = g; x.fillRect(0, y, w, h / 7); riga([0, y + 1, w, y + 1], 2.5, '#777') } else {
      // Occlusione morbida del tessuto raccolto. Le due metà del dorso
      // finiscono ai bordi opposti dell'atlante, con due pixel di margine.
      // Lasciamo libera la giunzione. La luce segue le normali della posa.
      const piega = (lato, u, v, fine, quota, curva, forza) => {
        const px = t => lato > 0 ? 2 + t*(w-4) : w-2 - t*(w-4)
        const g = x.createLinearGradient(px(u), 0, px(fine), 0)
        for (const [t, peso] of [[0,0],[.18,.75],[.36,1],[.72,.42],[1,0]])
          g.addColorStop(t, `rgba(0,0,0,${peso*forza})`)
        x.beginPath()
        x.moveTo(px(u), h*v)
        x.bezierCurveTo(px(.75*u+.25*fine), h*(v+curva),
          px(.42*u+.58*fine), h*(quota-curva*.28), px(fine), h*quota)
        x.strokeStyle = g
        for (const spessore of [16,10,6,3]) {
          x.lineWidth = spessore
          x.stroke()
        }
      }
      piega( 1,.19,.365,.035,.525, .085,.036)
      piega( 1,.154,.47,.088,.54, .048,.024)
      piega(-1,.19,.41,.026,.555, .091,.039)
      piega(-1,.167,.46,.085,.57, .063,.022)
      piega( 1,.173,.615,.024,.715, .077,.045)
      piega( 1,.146,.724,.046,.791, .056,.034)
      piega(-1,.184,.692,.018,.627,-.054,.043)
      piega(-1,.155,.728,.043,.773, .044,.033)
      piega(-1,.125,.815,.025,.827,-.024,.029)
      for (const u of [0.25, 0.75]) riga([u * w, 0, u * w - 4, h * 0.5, u * w + 2, h], 2.5, '#9a9a9a')
      for (const s of [-1, 1]) { cerniera([w * (0.5 + s * 0.12), h * 0.62, w * (0.5 + s * 0.15), h * 0.86]); cerniera([w * (0.5 + s * 0.045), h * 0.34, w * (0.5 + s * 0.085), h * 0.47]); riga([w * (0.5 + s * 0.25), h * 0.2, w * (0.5 + s * 0.04), h * 0.25], 1.5, '#b0b0b0') }
      riga([0, h * 0.24, w * 0.22, h * 0.2], 2, '#999'); riga([w * 0.78, h * 0.2, w, h * 0.24], 2, '#999') // carré sulla schiena
    }
    rinforziSagoma(x, false)
    for (let i = 0; i < w; i += 5) riga([i, h - 14, i, h], 1.5, '#c0c0c0'); riga([0, h - 15, w, h - 15], 2, '#8a8a8a') // elastico in fondo
    cerniera([w / 2, 0, w / 2, h]); x.fillStyle = '#333'; x.fillRect(w / 2 - 3, h * 0.1, 6, 16)
    // Il canale alfa del tessuto opaco conserva la bordatura. Lo filtra
    // il mipmap della stessa trama, senza texture o cuciture geometriche.
    x.save()
    x.globalCompositeOperation = 'destination-out'
    for (const u of [.25, .75]) for (const verso of [-1, 1]) {
      const bordo = [u*w + verso*34, h*.29, u*w + verso*42, h*.58, u*w + verso*38, h*.80, u*w + verso*30, h*.905]
      riga(bordo, 4, 'rgba(0,0,0,.18)')
      riga(bordo, 2, 'rgba(0,0,0,.62)')
    }
    riga([0,h*.91,w,h*.91], 2, 'rgba(0,0,0,.50)')
    x.restore()
    // un segno di montagna sul petto, inventato
    x.fillStyle = '#d4d4d4'; x.beginPath(); x.moveTo(w * 0.585, h * 0.27); x.lineTo(w * 0.6, h * 0.22); x.lineTo(w * 0.61, h * 0.25); x.lineTo(w * 0.618, h * 0.235); x.lineTo(w * 0.632, h * 0.27); x.closePath(); x.fill()
  }
  dentro(Q.giacca, busto(false)); dentro(Q.piuma, busto(true))
  dentro(Q.manica, (w, h) => { x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, w, h); pieghe(w, h, 22, 11); rinforziSagoma(x, true); riga([w * 0.25, 0, w * 0.27, h], 2, '#9c9c9c'); riga([w * 0.75, 0, w * 0.73, h], 2, '#a8a8a8'); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, h - 24, w, 24); for (let i = 0; i < w; i += 5) riga([i, h - 24, i, h], 1.5, 'rgba(0,0,0,.2)'); cerniera([w * 0.6, h * 0.14, w * 0.6, h * 0.27]) })
  dentro(Q.gamba, (w, h) => {
    x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, w, h)
    // La rotula tesa resta libera. Ombre corte e sfumate si raccolgono
    // solo sotto la tasca, ai lati del ginocchio e sopra lo scarpone.
    x.save()
    x.lineCap = 'round'
    for (const [a,b,c,d,e,f] of [
      [49,92,68,88,102,72], [67,105,78,100,92,101],
      [67,127,99,144,135,133], [162,128,146,136,113,127],
      [89,148,118,143,130,148], [176,151,151,142,146,146],
      [28,213,50,207,96,215], [56,220,82,229,130,218],
      [180,225,164,218,122,230], [113,243,92,235,61,239]
    ]) {
      const ombre = x.createLinearGradient(a,b,e,f)
      ombre.addColorStop(0,'rgba(0,0,0,0)')
      ombre.addColorStop(.38,'rgba(0,0,0,.052)')
      ombre.addColorStop(1,'rgba(0,0,0,0)')
      x.strokeStyle = ombre
      x.beginPath()
      x.moveTo(a,b)
      x.quadraticCurveTo(c,d,e,f)
      for (const larghezza of [8,4,2]) { x.lineWidth = larghezza; x.stroke() }
    }
    x.restore()
    toppePista(x)
    riga([0, h * 0.04, w, h * 0.04], 5, '#777')
    riga([0, h*.975, w, h*.975], 1.4, 'rgba(0,0,0,.14)')
  })
  dentro(Q.lente, (w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffffff'); g.addColorStop(0.42, '#d0d0d0'); g.addColorStop(0.55, '#5c5c5c'); g.addColorStop(1, '#a8a8a8'); x.fillStyle = g; x.fillRect(0, 0, w, h)
    x.fillStyle = '#e8e8e8'; x.beginPath(); x.moveTo(0, h * 0.58); for (let i = 0; i <= 16; i++) x.lineTo(i * w / 16, h * (0.55 - 0.16 * caso(i * 9))); x.lineTo(w, h * 0.6); x.closePath(); x.fill() // le montagne riflesse
    x.fillStyle = 'rgba(255,255,255,.85)'; for (const [a, l] of [[0.16, 0.055], [0.25, 0.018], [0.7, 0.04]]) { x.beginPath(); x.moveTo(w * a, 0); x.lineTo(w * (a + l), 0); x.lineTo(w * (a + l - 0.16), h); x.lineTo(w * (a - 0.16), h); x.closePath(); x.fill() } })
  dentro(Q.casco, (w, h) => { x.fillStyle = '#f6f6f6'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.24)'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) riga([caso(i) * w, caso(i + 60) * h, caso(i) * w + 14 * caso(i + 9), caso(i + 60) * h + 6], 1, 'rgba(0,0,0,.12)') })
  dentro(Q.maglia, (w, h) => { // 8 × 5 punti a V, specchiabile da ogni lato
    x.fillStyle = '#7d7d7d'; x.fillRect(0, 0, w, h); x.lineCap = 'round'; const a = w / 8, b = h / 5
    for (let j = -1; j <= 5; j++) for (let i = 0; i < 8; i++) for (const s of [-1, 1]) for (const [l, c] of [[a * 0.44, '#c9c9c9'], [a * 0.26, '#ffffff']]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo((i + 0.5 + s * 0.38) * a, j * b - b * 0.12); x.quadraticCurveTo((i + 0.5 + s * 0.34) * a, (j + 0.55) * b, (i + 0.5 + s * 0.09) * a, (j + 0.92) * b); x.stroke() } })
  dentro(Q.zaino, (w, h) => { // il sacco srotolato: i fianchi ai lati, in mezzo la tasca con la rete, le cuciture e il marchio inventato
    x.fillStyle = '#f2f2f2'; x.fillRect(0, 0, w, h); pieghe(w, h, 34, 41); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = g; x.fillRect(0, 0, w, h)
    for (const s of [-1, 1]) { const u = w * (0.5 + s * 0.235); riga([u, h * 0.2, u, h * 0.93], 5, 'rgba(0,0,0,.42)'); x.setLineDash([4, 3]); riga([u - s * 7, h * 0.22, u - s * 7, h * 0.9], 1.3, 'rgba(255,255,255,.9)'); x.setLineDash([]); riga([w * (0.5 + s * 0.40), h * 0.08, w * (0.5 + s * 0.41), h * 0.92], 2, 'rgba(0,0,0,.28)'); x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(w * (0.5 + s * 0.385) - 34, h * 0.68, 68, h * 0.24); riga([w * (0.5 + s * 0.385) - 34, h * 0.68, w * (0.5 + s * 0.385) + 34, h * 0.68], 4, '#f8f8f8') }
    x.save(); x.beginPath(); x.rect(w * 0.27, h * 0.66, w * 0.46, h * 0.24); x.clip(); for (let i = -4; i < 40; i++) { riga([w * 0.27 + i * 9, h * 0.62, w * 0.27 + i * 9 + 34, h * 0.92], 2, 'rgba(10,12,15,.75)'); riga([w * 0.27 + i * 9 + 34, h * 0.62, w * 0.27 + i * 9, h * 0.92], 2, 'rgba(10,12,15,.75)') } x.restore(); riga([w * 0.27, h * 0.66, w * 0.73, h * 0.66], 4, '#2a2d31')
    x.fillStyle = 'rgba(20,22,26,.85)'; x.fillRect(w * 0.42, h * 0.33, w * 0.16, h * 0.19); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(w * 0.438, h * 0.48); x.lineTo(w * 0.479, h * 0.37); x.lineTo(w * 0.503, h * 0.43); x.lineTo(w * 0.523, h * 0.39); x.lineTo(w * 0.562, h * 0.48); x.fill()
  })
  dentro(Q.spallaccio, (w, h) => { x.fillStyle = '#ececec'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.62)'; x.fillRect(w * 0.38, 0, w * 0.24, h); for (let i = 0; i < 7; i++) { x.fillStyle = '#0c0d10'; x.fillRect(w * 0.35, h * (0.08 + i * 0.13), w * 0.3, 4) } for (const u of [0.09, 0.91]) { x.setLineDash([5, 4]); riga([w * u, 0, w * u, h], 3, 'rgba(0,0,0,.55)'); x.setLineDash([]) } pieghe(w, h, 10, 71) })
  atlanteGuscio(x, Q.scarpa)
  // quattro visi: due volti, uno truccato, uno con la barba; gli occhi si dipingono nelle orbite
  const [vx, vy, vw, vh] = RITAGLIO
  ;[[0, '#4a3424'], [1, '#4d6f8c'], [1, '#5a4228'], [0, '#3d5540']].forEach(([chi, iride], n) => {
    x.save(); x.beginPath(); x.rect(n * 256, 0, 256, 256); x.clip(); x.translate(n * 256, 0); x.scale(256 / vw, 256 / vh); x.translate(-vx, -vy)
    if (visi[chi]) x.drawImage(visi[chi], 0, 0, 1024, 1024); else { x.fillStyle = '#d9a583'; x.fillRect(vx, vy, vw, vh) }
    const ovale = (cx, cy, rx, ry, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill() }
    for (const ox of [441, 583]) { ovale(ox, 291, 23, 8, '#c2b2aa'); ovale(ox, 291, 9, 8, iride); ovale(ox, 291, 4, 4, '#140d0a'); ovale(ox + 3, 289, 1.8, 1.8, '#fff'); riga([ox - 28, 292, ox - 10, 283, ox + 14, 283, ox + 28, 291], 6, '#4b332a'); riga([ox - 22, 299, ox, 303, ox + 22, 298], 2.5, 'rgba(120,70,60,.5)') }
    const sfumato = (cx, cy, rx, ry, c) => { x.save(); x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, c); g.addColorStop(0.6, c); g.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore() }
    for (const ox of [400, 624]) sfumato(ox, 372, 46, 34, 'rgba(205,85,65,.2)') // le guance rosse del freddo
    if (n === 2) { sfumato(512, 408, 44, 17, 'rgba(170,45,60,.55)'); for (const s of [-1, 1]) riga([512 + s * 34, 263, 512 + s * 70, 253, 512 + s * 104, 264], 6, 'rgba(70,45,30,.55)') }
    if (n === 3) { sfumato(512, 452, 150, 72, 'rgba(62,42,30,.34)'); for (const s of [-1, 1]) sfumato(512 + s * 108, 418, 40, 62, 'rgba(62,42,30,.3)'); sfumato(512, 391, 52, 10, 'rgba(62,42,30,.42)'); for (let i = 0; i < 420; i++) { x.fillStyle = 'rgba(40,24,16,.35)'; x.fillRect(512 + (caso(i) - 0.5) * 230, 418 + caso(i + 500) * 76, 2, 2) } }
    riga([463, 402, 486, 408, 512, 409, 538, 408, 561, 402], 3, 'rgba(110,50,45,.5)') // la bocca, con un mezzo sorriso
    x.restore()
  })
}

let tela = null, mappa = null, atlantePronto = null
if (typeof document !== 'undefined') {
  tela = document.createElement('canvas'); tela.width = LATO; tela.height = ALTO
  const x = tela.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, LATO, ALTO)
  mappa = new THREE.CanvasTexture(tela); mappa.colorSpace = THREE.SRGBColorSpace; mappa.anisotropy = 4
}
const immagine = (url) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url })
const atlante = () => (atlantePronto ??= Promise.all(['tu', 'maestro'].map((n) => immagine(`${import.meta.env.BASE_URL}atleti/${n}_tc.jpg`))).then((v) => { disegnaAtlante(tela.getContext('2d'), v); return document.fonts.load('italic 800 40px "Barlow Condensed"').catch(() => {}) }).then(() => riempiFoglio(tela.getContext('2d'), 0, LATO)).then(() => (mappa.needsUpdate = true)))

// `lucido`: −1 pelle, 0 stoffa, 1 plastica e vernice (casco, sci, scarponi), 2 lente a specchio e metallo
export const materialeGente = new THREE.MeshStandardMaterial({ vertexColors: true, map: mappa, roughness: 0.74, side: THREE.DoubleSide })
materialeGente.onBeforeCompile = (s) => {
  preparaSagoma(s)
  stoffaSagoma(s, false)
}
function preparaSagoma(s) {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float lucido; varying float vL; flat varying float vBianco;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vL=lucido; vBianco=all(equal(uv,vec2(${BIANCO.join(',')}))) ? 1. : 0.;`)
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vL; flat varying float vBianco;')
    // Come sui cartelli, il centro della pezza bianca è un segnaposto.
    // Con derivate nulle alcuni filtri anisotropi danno pixel neri.
    .replace('#include <map_fragment>', `
      if (vBianco < .5) {
        #include <map_fragment>
      }`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=vL>1.5?.16:vL>.5?.34:roughnessFactor;')
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=vL>1.5?.75:0.;')
    .replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*(vL>1.5?.32:vL<-.5?.3:vL>.24&&vL<.26?0.:.11);\n#include <opaque_fragment>')
}

// ───────── Il banco: raccoglie vertici, zone (per i colori) e triangoli
const nuovoBanco = () => ({ P: [], N: [], U: [], Z: [], L: [], I: [] })
function vertice(B, x, y, z, nx, ny, nz, uv, zona, lucido) { B.P.push(x, y, z); B.N.push(nx, ny, nz); B.U.push(uv[0], uv[1]); B.Z.push(zona); B.L.push(lucido); return B.Z.length - 1 }
const PV = V(), NV = V()
/** Superficie a griglia: punto(i, j, v) con i «in su» e j in senso antiorario visto da sopra; ogni riquadro ha la sua zona (netta). */
/** norma(i, j, punto, n): la normale vera di quel punto, o niente se vale quella delle facce. */
function griglia(B, ni, nj, punto, zona, uv, lucido = 0, chiusa = true, norma = null) {
  const nc = nj + 1, P = new Float64Array((ni + 1) * nc * 3), N = new Float64Array((ni + 1) * nc * 3)
  for (let i = 0; i <= ni; i++) for (let j = 0; j <= nj; j++) { punto(i, j, PV); const k = (i * nc + j) * 3; P[k] = PV.x; P[k + 1] = PV.y; P[k + 2] = PV.z }
  for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) {
    const a = (i * nc + j) * 3, b = a + nc * 3, c = a + 3, d = b + 3
    const ux = P[d] - P[a], uy = P[d + 1] - P[a + 1], uz = P[d + 2] - P[a + 2], vx = P[c] - P[b], vy = P[c + 1] - P[b + 1], vz = P[c + 2] - P[b + 2]
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    const cc = chiusa && j === nj - 1 ? i * nc * 3 : c, dd = chiusa && j === nj - 1 ? (i + 1) * nc * 3 : d
    for (const q of [a, b, cc, dd]) { N[q] += nx; N[q + 1] += ny; N[q + 2] += nz }
  }
  if (chiusa) for (let i = 0; i <= ni; i++) N.copyWithin((i * nc + nj) * 3, i * nc * 3, i * nc * 3 + 3)
  if (norma) for (let i = 0; i <= ni; i++) for (let j = 0; j <= nj; j++) { const k = (i * nc + j) * 3, n = norma(i, j, PV.set(P[k], P[k + 1], P[k + 2]), NV); if (n) { N[k] = n.x; N[k + 1] = n.y; N[k + 2] = n.z } }
  const fatti = new Map()
  for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) {
    const z = typeof zona === 'function' ? zona(i, j) : zona, l = typeof lucido === 'function' ? lucido(z) : lucido
    const q = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].map(([a, b]) => {
      const chiave = (a * nc + b) * 4096 + z; let n = fatti.get(chiave)
      if (n === undefined) { const k = (a * nc + b) * 3, m = Math.hypot(N[k], N[k + 1], N[k + 2]) || 1; n = vertice(B, P[k], P[k + 1], P[k + 2], N[k] / m, N[k + 1] / m, N[k + 2] / m, uv ? uv(a, b, z) : BIANCO, z, l); fatti.set(chiave, n) }
      return n
    })
    B.I.push(q[0], q[1], q[2], q[1], q[3], q[2])
  }
}
/** Un riquadro piatto a, b, c, d in giro antiorario visto da fuori. */
function quadro(B, a, b, c, d, zona, lucido = 0, uv = null) {
  const n = V().subVectors(b, a).cross(V().subVectors(d, a)).normalize(), i = [a, b, c, d].map((p, k) => vertice(B, p.x, p.y, p.z, n.x, n.y, n.z, uv ? uv[k] : BIANCO, zona, lucido))
  B.I.push(i[0], i[1], i[2], i[0], i[2], i[3])
}
/** Tubo lungo centro(t) con raggi [di lato, davanti]; `tagli` = i t degli anelli (anche diversi per ogni direzione), `assi(t)` = il lato. */
function tubo(B, { tagli, lati, centro, raggi, assi, zona, uv, lucido = 0, giro = -Math.PI / 2, posa }) {
  const n = tagli.length - 1, t_ = V(), s = V(), f = V()
  const T = typeof tagli[0] === 'function' ? tagli : tagli.map((t) => () => t)
  griglia(B, n, lati, (i, j, v) => {
    const a = giro + j / lati * Math.PI * 2, t = T[i](a)
    t_.subVectors(centro(Math.min(1, t + 0.04)), centro(Math.max(0, t - 0.04))).normalize()
    s.copy(typeof assi === 'function' ? assi(t) : assi); s.addScaledVector(t_, -s.dot(t_)).normalize(); f.crossVectors(s, t_)
    const [rx, rz] = raggi(t, a)
    v.copy(centro(t)).addScaledVector(s, Math.cos(a) * rx).addScaledVector(f, Math.sin(a) * rz); posa?.(t, a, v, centro(t))
  }, zona, uv && ((i, j) => uv(j / lati, T[i](giro + j / lati * Math.PI * 2))), lucido)
}
/** Ellissoide orientato. */
function palla(B, c, rx, ry, rz, q, nlat, nlon, zona, lucido = 0, da = -Math.PI / 2) {
  griglia(B, nlat, nlon, (i, j, v) => { const b = da + i / nlat * (Math.PI / 2 - da), a = -Math.PI / 2 + j / nlon * Math.PI * 2; v.set(Math.cos(b) * Math.cos(a) * rx, Math.sin(b) * ry, Math.cos(b) * Math.sin(a) * rz); if (q) v.applyQuaternion(q); v.add(c) }, zona, null, lucido)
}
const scatola = (B, c, w, h, d, q, zona, lucido = 0) => {
  const p = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(([x, y, z]) => { const v = V(x * w / 2, y * h / 2, z * d / 2); if (q) v.applyQuaternion(q); return v.add(c) })
  for (const [a, b, e, f] of [[4, 5, 6, 7], [1, 0, 3, 2], [5, 1, 2, 6], [0, 4, 7, 3], [7, 6, 2, 3], [0, 1, 5, 4]]) quadro(B, p[a], p[b], p[e], p[f], zona, lucido)
}
/** Punti lungo a→b→c, t fra 0 e 1, con lo spigolo in b ammorbidito. */
function spezzata(a, b, c, morbido = 0.1) {
  const L1 = a.distanceTo(b), k = L1 / (L1 + b.distanceTo(c) || 1)
  const su = (t) => (t < k ? a.clone().lerp(b, t / k) : b.clone().lerp(c, (t - k) / (1 - k)))
  return (t) => { const w = Math.min(morbido, t, 1 - t); return su(t - w).add(su(t)).add(su(t + w)).divideScalar(3) }
}

// ───────── Zone: ognuna è un pezzo di un certo colore (parte * 64 + numero)
const PARTE = { busto: 1, braccio: 2, gamba: 3, viso: 4, casco: 5, maschera: 6, berretto: 7, guanto: 8, scarpa: 9, sci: 10, bastone: 11, capelli: 12, sciarpa: 13, zaino: 14, tazza: 15, tavola: 16, collo: 17, boccale: 18, birra: 19, imbottito: 20 }
const Z = (parte, k = 0) => PARTE[parte] * 64 + k

// ───────── Lo scheletro: dalla posa (in coordinate della persona: +z avanti, +x la sua sinistra, piedi a y = 0) ai punti del corpo
const COSCIA = 0.44, TIBIA = 0.43, BRACCIO = 0.285, AVAMBRACCIO = 0.25, SUOLA = 0.13
export function piega2(a, c, l1, l2, polo) {
  const d = c.clone().sub(a), D = limita(d.length(), 0.08, (l1 + l2) * 0.999); d.normalize()
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = polo.clone().addScaledVector(d, -polo.dot(d))
  if (n.lengthSq() < 1e-6) n.set(0, 0, 1).addScaledVector(d, -d.z)
  return { mezzo: a.clone().addScaledVector(d, x).addScaledVector(n.normalize(), h), fine: a.clone().addScaledVector(d, D) }
}
const base4 = new THREE.Matrix4()
/** Orientamento con `su` e `avanti` dati. */
const verso = (su, avanti) => { const u = su.clone().normalize(), x = V().crossVectors(u, avanti).normalize(), z = V().crossVectors(x, u); return new THREE.Quaternion().setFromRotationMatrix(base4.makeBasis(x, u, z)) }
const euler = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))

/** p: { anca, su, fr, assB, piedi: [{ p, q }], ginocchia: [polo], braccia: [{ d: [sopra, sotto] } | { m, g }], testa, qTesta, ... } */
function scheletro(p) {
  const su = p.su.clone().normalize(), fr = p.fr.clone().addScaledVector(su, -p.fr.dot(su)).normalize(), sx = V().crossVectors(su, fr)
  const anca = p.anca.clone(), assB = (p.assB ?? V(sx.x, 0, sx.z)).clone().normalize()
  const cav = p.piedi.map((f) => f.p)
  const anche = [0, 1].map((i) => anca.clone().addScaledVector(assB, i ? -0.092 : 0.092))
  for (let k = 0; k < 5; k++) for (let i = 0; i < 2; i++) { const d = anche[i].distanceTo(cav[i]) - (COSCIA + TIBIA) * 0.992; if (d > 0) { const v = cav[i].clone().sub(anche[i]).normalize().multiplyScalar(d); anche[0].add(v); anche[1].add(v); anca.add(v) } }
  const ginocchia = [0, 1].map((i) => piega2(anche[i], cav[i], COSCIA, TIBIA, p.ginocchia[i]).mezzo)
  const petto = anca.clone().addScaledVector(su, 0.47)
  const spalle = [0, 1].map((i) => petto.clone().addScaledVector(sx, i ? -0.168 : 0.168).addScaledVector(su, -0.01))
  const gomiti = [], mani = []
  p.braccia.forEach((b, i) => {
    const s = spalle[i]
    if (b.d) { const go = s.clone().addScaledVector(b.d[0].clone().normalize(), BRACCIO); gomiti.push(go); mani.push(go.clone().addScaledVector(b.d[1].clone().normalize(), AVAMBRACCIO)) } else {
      const q = piega2(s, b.m, BRACCIO, AVAMBRACCIO, b.g ?? V(i ? -1 : 1, -0.5, -0.4)); gomiti.push(q.mezzo); mani.push(q.fine)
    }
  })
  const testa = petto.clone().addScaledVector(su, 0.212).addScaledVector(fr, 0.03)
  const qTesta = p.qTesta ?? verso(su.clone().lerp(Y, 0.65), V(fr.x, 0, fr.z).lengthSq() > 0.04 ? V(fr.x, 0, fr.z) : fr).multiply(euler((p.testa?.[0] ?? 0), p.testa?.[1] ?? 0, p.testa?.[2] ?? 0))
  return { ...p, anca, su, fr, sx, assB, anche, cav, ginocchia, petto, spalle, gomiti, mani, testa, qTesta }
}

// ───────── La testa: viso con naso e orbite, casco o berretto, maschera, capelli
const TL = [[-0.118, 0.022, 0.05, 0.035], [-0.104, 0.043, 0.078, 0.05], [-0.082, 0.058, 0.084, 0.07], [-0.062, 0.068, 0.085, 0.085], [-0.04, 0.074, 0.084, 0.094], [-0.015, 0.077, 0.084, 0.098], [0.012, 0.078, 0.082, 0.099], [0.042, 0.078, 0.089, 0.098], [0.075, 0.068, 0.08, 0.088], [0.1, 0.045, 0.055, 0.062], [0.116, 0.004, 0.004, 0.004]] // quota, mezza larghezza, davanti, dietro
const SY = [[-0.12, 520], [-0.098, 488], [-0.058, 408], [-0.032, 357], [0.005, 291], [0.03, 250], [0.06, 172], [0.12, 80]] // dalla quota alla riga del ritaglio
const AZ = [[-180, -130, -88, -60, -40, -23, -9, 0, 9, 23, 40, 60, 88, 130, 180], [-180, -110, -60, -28, 0, 28, 60, 110, 180], [-180, -90, -40, 0, 40, 90, 180]]
const ANELLI = [[-0.118, -0.102, -0.084, -0.064, -0.05, -0.034, -0.02, -0.004, 0.01, 0.026, 0.046, 0.07], [-0.115, -0.085, -0.05, -0.025, 0.006, 0.045, 0.08], [-0.11, -0.05, 0.005, 0.06]]
function viso(B, H, lod) {
  const az = AZ[lod].map((a) => -a * R), y = ANELLI[lod] // j crescente gira come il resto del corpo
  griglia(B, y.length - 1, az.length - 1, (i, j, v) => {
    const a = az[j], h = y[i], [w, da, di] = tab(TL, h), c = Math.cos(a)
    let r = c > 0 ? da : di
    const naso = Math.exp(-((a / 0.2) ** 2)) * (h < -0.03 ? Math.exp(-(((h + 0.032) / 0.012) ** 2)) : Math.exp(-(((h + 0.032) / 0.034) ** 2)))
    const orbita = Math.exp(-(((Math.abs(a) - 0.44) / 0.2) ** 2) - (((h - 0.006) / 0.017) ** 2))
    r += naso * 0.024 * (lod < 2 ? 1 : 0) - orbita * 0.007 * Math.max(0, c)
    v.set(Math.sin(a) * w, h, c * r).applyMatrix4(H)
  }, Z('viso'), (i, j) => uvViso(512 + az[j] * 152, tab(SY, y[i])[0]), -1)
}
// Il casco della folla ha le stesse forme di caschi.js, in piccolo: da vicino prese d'aria, orecchie, frontino; da lontano la stessa sagoma.
const KX = 0.885, KY = 0.84, KZ = 0.885, SU = 0.027 // testa larga 15,6 cm: casco 21–22 × 25
const inPiccolo = (p, v) => v.set(p[0] * KX, p[1] * KY + SU, -p[2] * KZ - 0.004)
/** Di che zona è un quadretto del guscio: 0 vernice, 1 riga, 2 scuro, 3 terza tinta. a: gradi attorno (radianti), s: radianti dalla cima. */
const DISEGNO = {
  monte: (a, s) => (s > 1.42 ? 2 : s > 1.12 ? 1 : s > 0.92 ? 3 : 0), gara: (a, s) => (Math.abs(a) > 0.5 && s > 1.0 && s < 1.3 ? 1 : s > 1.3 && s < 1.5 && Math.abs(a) > 0.9 ? 3 : 0), parco: (a, s) => (s > 1.42 ? 2 : 0),
  bosco: (a, s) => (s > 1.4 ? 2 : Math.abs(Math.sin(a) * Math.sin(s)) < 0.4 ? 3 : 0), visiera: (a, s) => (Math.abs(Math.sin(a) * Math.sin(s)) < 0.24 ? 1 : s > 1.42 ? 2 : 0), bimbo: (a, s) => (s > 1.36 ? 1 : 0), soccorso: (a, s) => (s > 1.18 && s < 1.36 ? 1 : 0),
}
function casco(B, H, lod, tipo = 'monte') {
  const F = forma(tipo), T = F.T, na = [28, 14, 8][lod], V_ = [[0.012, 0.16, 0.32, 0.46, 0.58, 0.68, 0.78, 0.88, 0.955, 1], [0.02, 0.36, 0.62, 0.8, 0.94, 1], [0.03, 0.6, 1]][lod], a_ = (j) => Math.PI - j / na * Math.PI * 2, dis = DISEGNO[tipo] ?? DISEGNO.monte
  const fondo = (a) => (lod === 2 && T.morbide && Math.abs(a) > 1.25 && Math.abs(a) < 2.1 ? F.verso(-0.09) : F.fondo(a)), n = V_.length - 1, su = (a, s, e, v) => inPiccolo(F.punto(a, s, e), v).applyMatrix4(H)
  griglia(B, n, na, (i, j, v) => su(a_(j), V_[n - i] * fondo(a_(j)), lod || V_[n - i] < 1 ? 0 : 0.002, v), (i, j) => { const v = (V_[n - i] + V_[n - 1 - i]) / 2, a = Math.atan2(Math.sin(a_(j + 0.5)), Math.cos(a_(j + 0.5))); return !lod && V_[n - i] === 1 ? Z('casco', 2) : Z('casco', dis(a, v * F.fondo(a))) }, (i, j) => uvQ(Q.casco, j / na, 1 - V_[n - i]), 1)
  griglia(B, 1, na, (i, j, v) => su(a_(j), i ? 0.0008 : V_[0] * fondo(a_(j)), 0, v), Z('casco', dis(0, 0.05)), null, 1) // il tappo in cima
  if (lod === 2) return
  // le prese: fondo scuro appena sopra la pelle, il labbro chiaro lo fa la riga del disegno
  const np = lod ? 4 : 8; for (const p of F.prese) { const c = V(), P = Array.from({ length: np }, (_, k) => { const [a, s] = p((k + (lod ? 0 : 0.5)) / np, 1.12), v = su(a, s, 0.0016, V()); c.addScaledVector(v, 1 / np); return v }); const fuori = c.clone().sub(V(0, 0.02, 0).applyMatrix4(H)).normalize(), giro = V().subVectors(P[1], P[0]).cross(V().subVectors(P[2], P[0])).dot(fuori) > 0; const i = P.map((v) => vertice(B, v.x, v.y, v.z, fuori.x, fuori.y, fuori.z, BIANCO, Z('casco', 4), 0)); for (let k = 1; k + 1 < np; k++) giro ? B.I.push(i[0], i[k], i[k + 1]) : B.I.push(i[0], i[k + 1], i[k]) }
  if (T.morbide) for (const l of [-1, 1]) griglia(B, lod ? 2 : 4, lod ? 3 : 6, (i, j, v) => { const q = i / (lod ? 2 : 4), u = j / (lod ? 3 : 6), a = l * (1.65 - l * (u - 0.5) * 1.06), y0 = fondoOrecchio(a), y = y0 + (F.bordo(a) + 0.01 - y0) * q; inPiccolo(F.quota(a, y, -0.002 + 0.006 * Math.sin(Math.PI * Math.min(1, 0.15 + q * 0.7)) * Math.sin(Math.PI * (0.1 + 0.8 * u))), v).applyMatrix4(H) }, Z('casco', 2), null, 0, false)
  const visiera = T.visierina ?? T.frontino; if (visiera) griglia(B, 1, lod ? 4 : 10, (i, j, v) => { const a = (0.5 - j / (lod ? 4 : 10)) * 2, k = Math.max(0, Math.cos(a * 1.5)) ** 0.6; su(a, F.fondo(a) + (i ? -0.06 : 0.02), i ? 0.001 : 0.002 + visiera * k, v) }, Z('casco', T.visierina ? 0 : 2), null, 1, false)
  if (T.orso) for (const l of [-1, 1]) palla(B, su(l * 0.92, 0.74, 0.016, V()), 0.021, 0.022, 0.009, null, lod ? 3 : 5, lod ? 6 : 10, Z('casco', 1), 1)
  if (T.mentoniera && !lod) { const g = (t) => { const w = (t - 0.5) * Math.PI, e = Math.cos(w); return inPiccolo([0.112 * Math.sin(w), -0.074 - 0.03 * e ** 0.8, -0.03 - 0.142 * e ** 0.8], V()).applyMatrix4(H) }; tubo(B, { tagli: [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1], lati: 5, centro: g, assi: V(0, 1, 0).transformDirection(H), raggi: (t) => (t > 0.26 && t < 0.74 ? [0.0062, 0.0062] : [0.004, 0.004]), zona: (i) => Z('casco', i > 1 && i < 6 ? 4 : 5), lucido: 1 }) }
  if (T.visiera) griglia(B, lod ? 2 : 5, lod ? 6 : 14, (i, j, v) => { const q = 1 - i / (lod ? 2 : 5), a = (0.5 - j / (lod ? 6 : 14)) * 2.84, l = Math.abs(a) / 1.42, naso = Math.exp(-((a / 0.2) ** 2)), y1 = 0.046 - 0.034 * l ** 3, y0 = -0.066 + 0.02 * naso + 0.05 * l ** 3.2, y = y1 + (y0 - y1) * q, p = F.quota(a, Math.max(y, 0), 0.0065); inPiccolo([p[0] * (1 + 0.04 * (1 - l)), y, p[2] - 0.007 * (1 - l * l) - 0.05 * Math.max(0, -y) * Math.cos(a)], v).applyMatrix4(H) }, (i) => (!lod && (i === 0 || i === 4) ? Z('maschera', 1) : Z('maschera')), (i, j) => uvQ(Q.lente, j / (lod ? 6 : 14), i / (lod ? 2 : 5)), (z) => (z === Z('maschera') ? 2 : 1), false)
}
/** La maschera: lente bombata con la montatura, e l'elastico che gira dietro. `su` = alzata sul casco. */
function maschera(B, H, lod, su, cappello, tipo = 'sfera', F = forma('monte')) {
  // montatura larga 16–17,5 cm (la testa ne ha 15,6) e alta fin sotto il bordo del casco; in basso poggia sul naso, sopra le narici, e lascia vedere le guance
  const O = OCCHIALI[tipo], W = 0.0835 * Math.max(0.98, O.lato / 1.07), Y1 = cappello ? 0.036 : inPiccolo(F.punto(0, F.fondo(0), 0), V()).y + 0.004, Y0 = -0.0375 - (O.basso - 0.031) * 0.45, pieno = 2 / O.angoli, FUORI = 0.0235
  const nu = [12, 6, 2][lod], U = lod ? Array.from({ length: nu + 1 }, (_, i) => i / nu) : [0, 0.03, 0.11, 0.24, 0.37, 0.44, 0.5, 0.56, 0.63, 0.76, 0.89, 0.97, 1], Vv = lod ? [0, 0.5, 1] : [0, 0.12, 0.5, 0.88, 1]
  const faccia = (x, y) => { const [w, da] = tab(TL, y), q = Math.min(0.985, Math.abs(x) / w); return da * Math.sqrt(1 - q * q) }, alto = su && cappello ? 0.062 : 0
  // un punto della lente (d = 0) o della spugna verso il viso (d = 1)
  const punto = (u, q, d, v) => {
    const k = (0.5 - u) * 2, l = Math.abs(k), x = W * k * (1 - 0.06 * d), naso = Math.exp(-((k / 0.17) ** 2)), tondo = Math.max(0.40, (1 - l ** O.angoli) ** pieno), m = 0.003
    const y1 = m + (Y1 - m) * (0.25 + 0.75 * tondo) - 0.002 * l * l, y0 = m + (Y0 - m) * tondo + 0.016 * naso, y = y0 + (y1 - y0) * q
    if (su && !cappello) { const a = k * 1.02; return inPiccolo(F.punto(a, F.verso(0.062) - (y - 0.004) / 0.118, 0.018 * (1 - d) + 0.0035 + (0.003 + (O.bombo ?? 0)) * Math.sin(q * Math.PI) * (1 - d)), v).applyMatrix4(H) }
    const bombo = (0.0015 + (O.bombo ?? 0) * 0.7) * Math.sin(q * Math.PI) * (1 - 0.5 * l), davanti = 0.0835 + FUORI - 0.045 * l ** 2.6 + bombo, pelle_ = faccia(x, y) + 0.001
    let z = d ? Math.min(pelle_, davanti - 0.004) : davanti; if (alto) z = (d ? 0.092 : 0.110) - 0.05 * l ** 2.4 - 0.022 * q
    return v.set(x, y + alto, z).applyMatrix4(H)
  }
  const nq = Vv.length - 1, np = U.length - 1; griglia(B, nq, np, (i, j, v) => punto(U[j], Vv[i], 0, v), (i, j) => (!lod && O.telaio && (i === 0 || i === nq - 1 || j === 0 || j === np - 1) ? Z('maschera', 1) : Z('maschera')), (i, j) => uvQ(Q.lente, 1 - U[j], Vv[i]), (z) => (z === Z('maschera') ? 2 : 1), false)
  // la spugna: chiude il giro tra lente e viso
  { const giro_ = [...U.map((u) => [u, 0]), ...Vv.slice(1).map((q) => [1, q]), ...U.slice(0, -1).reverse().map((u) => [u, 1]), ...Vv.slice(0, -1).reverse().map((q) => [0, q])]; if (lod < 2) griglia(B, 1, giro_.length - 1, (i, j, v) => punto(...giro_[j], i ? 0 : 1, v), Z('maschera', 1), null, 0, false) }
  if (lod === 2) return
  const ns = lod ? 5 : 12, aa = (j) => -1.14 - j / ns * (Math.PI * 2 - 2.28)
  griglia(B, lod ? 1 : 3, ns, (i, j, v) => {
    const q = i / (lod ? 1 : 3); if (!cappello) { const g = aa(j), t = Math.sin(j / ns * Math.PI), y = (su ? 0.05 - 0.05 * t : -0.0285 + 0.031 * t) + (q - 0.5) * 0.04, c = F.T.morbide && y < F.bordo(g) + 0.016 ? pelleOrecchio(F, g, y, 0.004) : F.quota(g, y, 0.005), d = F.quota(g, y, 0.005); return inPiccolo(Math.hypot(c[0], c[2]) > Math.hypot(d[0], d[2]) ? c : d, v).applyMatrix4(H) }
    const f = 0.95, y = -0.012 + 0.032 * q + alto * (1 - 0.25 * Math.sin(j / ns * Math.PI)), a = aa(j), s = Math.sqrt(Math.max(0.1, 1 - ((y - 0.012) / 0.125) ** 2))
    v.set(0.104 * f * s * Math.sin(a), y, 0.121 * f * s * Math.cos(a) - 0.004).applyMatrix4(H)
  }, (i) => (!lod && i === 1 ? Z('maschera', 3) : Z('maschera', 2)), null, 0, false)
}
/** Gli occhiali da sole: 14 cm per 4,5, due lenti col ponte sul naso e le stanghette fino alle orecchie. */
function occhialiSole(B, H, lod) {
  const n = [16, 8, 4][lod], W = 0.070, fila = [1, 2, 1][lod] ?? 1
  griglia(B, fila, n, (i, j, v) => { const k = (0.5 - j / n) * 2, l = Math.abs(k), p = Math.exp(-((k / 0.13) ** 2)), lato = Math.max(0, 1 - Math.abs((l - 0.55) / 0.47) ** 2.6) ** 0.5, y0 = 0.008 - 0.030 * lato + 0.004 * p, y1 = 0.010 + 0.012 * lato - 0.002 * p; v.set(W * k, y0 + (y1 - y0) * i / fila, 0.0955 - 0.040 * l ** 2.4 + 0.002 * Math.sin(i / fila * Math.PI)).applyMatrix4(H) }, Z('maschera'), (i, j) => uvQ(Q.lente, j / n, i / fila), 2, false)
  if (lod < 2) for (const s of [-1, 1]) griglia(B, 1, 2, (i, j, v) => { const t = s > 0 ? j / 2 : 1 - j / 2; v.set(s * (0.0705 + 0.0105 * Math.min(1, t * 2)), 0.008 + (i ? 0.0035 : -0.0035) - 0.004 * t, 0.055 - 0.062 * t).applyMatrix4(H) }, Z('maschera', 1), null, 1, false)
}
/** I copricapi di chi non ha il casco, leggeri (quelli da vicino stanno in berretti.js, con le stesse forme): 'pompon', 'marinaio', 'fascia', 'cappellino'. */
function berretto(B, H, lod, tipo = 'pompon') {
  const na = [28, 14, 8][lod], a_ = (j) => Math.PI - j / na * Math.PI * 2, lato = (a) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), punti = (i, j) => uvQ(Q.maglia, Math.abs(((j * (56 / na) / 8) % 2) - 1), Math.abs((i % 2) - 1))
  const pelle = (a, y, e, v) => { const [w, da, di] = tab(TL, limita(y, -0.1, 0.116)), c = Math.cos(a); return v.set(Math.sin(a) * (w + e), y, c * ((c > 0 ? da : di) + e)) }
  const orlo = (a) => 0.040 - 0.056 * liscio(0.6, 1.5, lato(a)) - 0.012 * liscio(1.7, 2.9, lato(a))
  if (tipo === 'fascia') { const n = [6, 4, 2][lod]; return griglia(B, n, na, (i, j, v) => { const a = a_(j), t = i / n * 2 - 1, y = orlo(a) + 0.020 + t * (0.026 + 0.014 * Math.exp(-(((lato(a) - 1.6) / 0.6) ** 2))); pelle(a, y, 0.0035 + 0.0065 * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 5)), v).applyMatrix4(H) }, (i) => Z('berretto', lod === 2 || (i > 0 && i < n - 1) ? 0 : 1), punti) }
  const visiera = tipo === 'cappellino', n = [7, 4, 2][lod], cima = visiera ? 0.127 : tipo === 'marinaio' ? 0.126 : 0.134, largo = visiera ? 0.007 : 0.0068, bordo = visiera ? (a) => 0.050 - 0.030 * liscio(0.7, 1.8, lato(a)) : orlo
  griglia(B, n, na, (i, j, v) => { // dalla cima all'orlo: sale dritto, poi si chiude tondo
    const a = a_(j), q = 1 - i / n, y0 = bordo(a), y = y0 + (cima - y0) * Math.cos(q * Math.PI / 2) ** (visiera ? 0.72 : 0.86), f = Math.max(0.01, Math.sin(q * Math.PI / 2)) ** 0.55, [w, da, di] = tab(TL, Math.min(0.045, y0 + 0.02)), c = Math.cos(a), spicchi = lod || visiera ? 0 : 0.0022 * Math.sin(a * 5 + q * 4) * Math.sin(q * Math.PI)
    v.set(Math.sin(a) * (w + largo + spicchi) * f, y, c * ((c > 0 ? da : di) + largo + spicchi + (visiera && c > 0 ? 0.006 * Math.sin(q * Math.PI) : 0)) * f).applyMatrix4(H)
  }, (i) => (visiera || lod ? Z('berretto') : Z('berretto', i === 2 ? 1 : i === 3 ? 2 : 0)), visiera ? null : punti)
  if (visiera) {
    const nu = [12, 8, 4][lod], nv = lod ? 1 : 3, p = (u, k, e, v) => { const q = u * 2 - 1, a = q * 1.1; pelle(a, bordo(a) + 0.002, 0.005, v); const x = v.x, l = 0.068 * Math.sqrt(Math.max(0, 1 - Math.abs(q) ** 2.5)) * k; v.set(x * (1 + 0.08 * k), v.y - 0.022 * (x / 0.08) ** 2 * k - 0.12 * l + e, v.z + l).applyMatrix4(H) }
    griglia(B, nv, nu, (i, j, v) => p(1 - j / nu, i / nv, 0.0015, v), Z('berretto', 1), null, 0, false); griglia(B, nv, nu, (i, j, v) => p(j / nu, i / nv, -0.0015, v), Z('berretto', 1), null, 0, false)
    if (lod < 2) palla(B, V(0, cima + 0.001, 0).applyMatrix4(H), 0.006, 0.004, 0.006, null, 2, 5, Z('berretto', 1)); return
  }
  // il risvolto a coste, grosso: sotto, l'orlo tondo, fuori, il labbro di sopra
  const alto = tipo === 'marinaio' ? 0.044 : 0.054, F = lod === 2 ? [[-0.05, 0.004], [0.1, 0.012], [1, 0.011]] : [[-0.02, 0.002], [-0.06, 0.008], [0.08, 0.0128], [0.55, 0.0138], [0.97, 0.0125], [1.0, 0.006]]
  griglia(B, F.length - 1, na, (i, j, v) => { const a = a_(j), [h, e] = F[i]; pelle(a, orlo(a) + h * alto, e + (lod ? 0 : (j % 2 ? 0.0009 : -0.0009) * liscio(0.004, 0.012, e)), v).applyMatrix4(H) }, Z('berretto', tipo === 'marinaio' ? 0 : 1), punti)
  if (tipo === 'pompon' && lod < 2) { // il pompon: una palla di ciuffi, non liscia
    const nl = lod ? 5 : 9, nn = lod ? 8 : 16, O = V(0, cima + 0.024, -0.004), r = 0.031
    griglia(B, nl, nn, (i, j, v) => { const b = (i / nl - 0.5) * Math.PI, a = j / nn * Math.PI * 2, k = r * (1 + (i && i < nl ? 0.30 * (caso(i * 31 + (j % nn) * 7) - 0.5) : 0)); v.set(-Math.cos(b) * Math.sin(a) * k, Math.sin(b) * k, Math.cos(b) * Math.cos(a) * k).add(O).applyMatrix4(H) }, Z('berretto', 2), punti)
  } else if (tipo === 'pompon') palla(B, V(0, cima + 0.022, -0.004).applyMatrix4(H), 0.031, 0.031, 0.031, null, 2, 5, Z('berretto', 2))
}
function testaImbarco(B, J, C) {
  testaCompleta(B, J, C, 0, true)
}
function testaCompleta(B, J, C, lod, vicina = false) {
  const H = new THREE.Matrix4().compose(J.testa, J.qTesta, V(1, 1, 1).multiplyScalar(C.bimbo ? 1.16 : 1))
  if (vicina) lineamenti(B, H, C, { griglia, Z, tab, TL, SY, uvViso, nuovoBanco, V })
  else viso(B, H, lod)
  const giu = J.petto.clone().addScaledVector(J.su, 0.05), su = V(0, -0.07, -0.006).applyMatrix4(H)
  tubo(B, { tagli: [0, 0.5, 1], lati: [10, 6, 4][lod], centro: (t) => giu.clone().lerp(su, t), assi: J.sx, raggi: () => [0.052, 0.055], zona: Z('viso'), uv: (u) => uvViso(440 + u * 144, 600), lucido: -1 })
  if (C.berretto) berretto(B, H, lod, C.berretto); else casco(B, H, lod, C.casco)
  if (C.maschera === 'giu' || C.maschera === 'su') maschera(B, H, lod, C.maschera === 'su', C.berretto, C.occhiali, forma(C.casco ?? 'monte'))
  else if (C.maschera === 'occhiali') occhialiSole(B, H, lod)
  if (!vicina && C.capelli === 'lunghi') { const n = [10, 6, 4][lod]; griglia(B, lod ? 1 : 3, n, (i, j, v) => { const q = 1 - i / (lod ? 1 : 3), a = Math.PI + (j / n - 0.5) * -3.3, r = 0.086 + 0.028 * q + 0.004 * Math.sin(j * 4.7) * q; v.set(r * Math.sin(a) * 1.05, -0.005 - 0.165 * q - 0.012 * q * Math.abs(Math.sin(j * 3.1)), r * Math.cos(a) - 0.006).applyMatrix4(H) }, Z('capelli'), null, 0, false) }
  if (!vicina && C.capelli === 'coda') codaSagoma(B, J, C, lod, H, { tubo, spezzata, V, Z })
  if (C.sciarpa && lod < 2) { const n = lod ? 6 : 14; griglia(B, lod ? 2 : 3, n, (i, j, v) => { const q = i / (lod ? 2 : 3), y = -0.15 + q * 0.046 /* abbassato sul collo: da vicino bocca, baffi e barba si vedono */, a = (0.5 - j / n) * 4.4, [w, da, di] = tab(TL, Math.max(-0.1, y)), c = Math.cos(a), naso = Math.exp(-((a / 0.3) ** 2)) * liscio(0.5, 1, q); v.set((w + 0.009) * Math.sin(a), y, c * ((c > 0 ? da : di) + 0.011 + naso * 0.012)).applyMatrix4(H) }, Z('sciarpa'), null, 0, false) }
}

/** Casco e occhiali in una maglia sola coi colori nei vertici (usa materialeGente): per chi sta lontano. Origine al centro della testa, viso verso +z.
 *  Con cappello (abbinaCappello(n) di berretti.js) al posto del casco: berretto, fascia o cappellino.
 *  lod 1 circa 330 triangoli, lod 2 circa 90. larga: larghezza della testa in metri. */
export function testaLeggera({ casco: c, occhiali: o, cappello: h }, { larga = 0.156, lod = 1 } = {}) {
  const B = nuovoBanco(), H = new THREE.Matrix4().makeScale(larga / 0.156, larga / 0.156, larga / 0.156), t = c?.tipo in DISEGNO ? c.tipo : 'monte', K = c?.colori ?? {}, tinta0 = K.finitura === 'carbonio' ? '#262a30' : K.base ?? '#eef1f4'
  atlante(); if (h) berretto(B, H, lod, { morbido: 'marinaio', norvegese: 'pompon' }[h.tipo] ?? h.tipo); else if (c) casco(B, H, lod, t); if (o?.tipo) { if (OCCHIALI[o.tipo]?.stanghette || OCCHIALI[o.tipo]?.tonde) occhialiSole(B, H, lod); else maschera(B, H, lod, o.dove === 'casco', !c, o.tipo, forma(t)) }
  if (h) { const q = h.colori ?? {}; return vesti(geometria(B), { ...vestito(1), viso: 0, giacca: '#010101', casco: q.base ?? '#b3202a', secondo: q.secondo ?? '#f3ece0', terzo: q.terzo ?? '#1b2c4f', lente: '#ff8a1f' }) }
  return vesti(geometria(B), { ...vestito(1), viso: 0, casco: tinta0, rigaCasco: ['cresta', 'schegge'].includes(K.grafica) ? K.riga : `#${new THREE.Color(tinta0).multiplyScalar(0.9).getHexString()}`, terzoCasco: tinta0, lente: (o?.colori?.lente?.colori ?? OCCHIALI[o?.tipo]?.colori ?? ['#ff8a1f'])[1] ?? '#ff8a1f' })
}

/** Le misure vere (metri) di testa, casco e occhiali di ogni corporatura, per la prova delle proporzioni (prove/caschi.mjs). La testa è dritta, all'origine, e guarda +z. */
export function misureTeste(lod = 0) {
  const H = new THREE.Matrix4(), giro = (f) => { const B = nuovoBanco(); f(B); const b = { x0: 9, x1: -9, y0: 9, y1: -9, z0: 9, z1: -9 }; for (let i = 0; i < B.P.length; i += 3) for (const [k, a] of [['x', 0], ['y', 1], ['z', 2]]) { b[k + 0] = Math.min(b[k + 0], B.P[i + a]); b[k + 1] = Math.max(b[k + 1], B.P[i + a]) } return b }
  return CORPI.map((C) => ({ C, viso: giro((B) => viso(B, H, lod)), casco: C.berretto ? null : giro((B) => casco(B, H, lod, C.casco)), occhiali: C.maschera === 'giu' ? giro((B) => maschera(B, H, 2, false, C.berretto, C.occhiali, forma(C.casco ?? 'monte'))) : null }))
}

// ───────── Il corpo
import { codaSagoma } from './coda-sagome.js'
import { manicaSagoma } from './maniche-sagome.js'
import { dorsoSagoma, sezioniGiacca } from './dorso-sagome.js'
const MANICA = [[0, 0.03, 0.035], [0.07, 0.07, 0.076], [0.16, 0.078, 0.082], [0.34, 0.066, 0.069], [0.52, 0.058, 0.061], [0.62, 0.062, 0.064], [0.86, 0.049, 0.051], [1, 0.045, 0.047]]
import { bacino, orloGiacca, alzaOrlo } from './bacino-sagome.js'
import { taglioCalzoni, accentoCalzoni } from './calzoni-pista.js'
import { SCARPONE, giaccaLontana } from './colori-lontani.js'
import { pantalone } from './pantaloni-sagome.js'
/** Gli anelli del busto: orlo, pancia, fascia a punta sul petto, carré col filetto. Fissi: li colora la fantasia. */
function tagliBusto(lod) {
  const v = (base, k) => (a) => base + k * Math.abs(Math.cos(a)), carre = (d) => (a) => 0.775 - 0.045 * Math.max(0, Math.sin(a)) ** 3 - d
  const fascia0 = v(0.495, -0.102), fascia1 = v(0.66, -0.13), K = (t) => () => t
  return lod === 0 ? [K(0), K(0.085), K(0.2), K(0.32), fascia0, fascia1, carre(0.03), carre(0), K(0.84), K(0.91), K(0.965), K(1)]
    : lod === 1 ? [K(0), K(0.085), fascia0, fascia1, carre(0.03), carre(0), K(0.91), K(1)] : [K(0), K(0.085), fascia0, fascia1, carre(0), K(1)]
}
// a che fascia appartiene ogni intervallo di anelli (0 orlo, 1 pancia, 2 fascia, 3 petto, 4 filetto, 5 carré)
const BANDE_BUSTO = [[0, 1, 1, 1, 2, 3, 4, 5, 5, 5, 5], [0, 1, 2, 3, 4, 5, 5], [0, 1, 2, 3, 5]]
const linee = new WeakMap()
/** Il busto di questa posa: la linea di mezzo, il lato e i raggi a ogni quota t e angolo a (−π/2 = schiena, π/2 = petto). */
function lineaBusto(J, C) {
  let L = linee.get(J); if (L) return L
  const centro = spezzata(J.anca.clone().addScaledVector(J.su, J.seduto ? -0.01 : C.largo > 1 ? -0.11 : -0.06), J.anca.clone().addScaledVector(J.su, 0.18), J.petto.clone().addScaledVector(J.su, 0.085), 0.16)
  const assi = (t) => J.assB.clone().lerp(J.sx, limita((t - 0.15) / 0.6, 0, 1)).normalize()
  const raggi = dorsoSagoma(J, C, tab)
  /** Il punto della giacca a quota t e angolo a, spostato di e verso fuori. */
  const grezzo = (t, a, e = 0) => { const u = centro(Math.min(1, t + 0.04)).sub(centro(Math.max(0, t - 0.04))).normalize(), x = assi(t); x.addScaledVector(u, -x.dot(u)).normalize(); const f = V().crossVectors(x, u), [rx, rz] = raggi(t, a); return centro(t).addScaledVector(x, Math.cos(a) * (rx + e)).addScaledVector(f, Math.sin(a) * (rz + e)) }
  alzaOrlo(J, C, (a) => grezzo(0, a))
  const punto = (t, a, e = 0) => orloGiacca(J, C, t, a, grezzo(t, a, e), centro(t), e)
  linee.set(J, (L = { centro, assi, raggi, punto })); return L
}
function busto(B, J, C, lod) {
  const L = lineaBusto(J, C), lati = [18, 10, 6][lod], { tagli, bande } = sezioniGiacca(tagliBusto(lod), BANDE_BUSTO[lod], lod)
  tubo(B, {
    tagli, lati, centro: L.centro, assi: L.assi, raggi: L.raggi, posa: (t, a, v, c) => orloGiacca(J, C, t, a, v, c),
    // di fianco (le due colonne ai lati) la fantasia può cambiare colore
    zona: (i, j) => { const a = -Math.PI / 2 + (j + 0.5) / lati * Math.PI * 2; return Z('busto', bande[i] * 2 + (Math.abs(Math.cos(a)) > 0.86 ? 1 : 0)) },
    uv: (u, t) => uvQ(C.piuma ? Q.piuma : Q.giacca, u, t),
  })
  // colletto
  const collo = J.petto.clone().addScaledVector(J.su, 0.055), n = [14, 8, 6][lod], alto = J.petto.clone().addScaledVector(J.su, 0.14).addScaledVector(J.fr, 0.014)
  tubo(B, { tagli: [0, 0.6, 1], lati: n, centro: (t) => collo.clone().lerp(alto, t), assi: J.sx, raggi: (t) => (t > 0.9 ? [0.066, 0.068] : [0.08 - t * 0.012, 0.078 - t * 0.008]), zona: Z('collo') })
}
function braccio(B, J, C, i, lod) {
  const l = i ? -1 : 1, sagoma = manicaSagoma(J, C, i, lod, tab), { tagli } = sagoma
  const banda = (t) => (t < 0.24 ? 0 : t < 0.31 ? 1 : t < 0.58 ? 2 : t < 0.87 ? 3 : 4)
  tubo(B, { ...sagoma, zona: (i_) => Z('braccio', banda((tagli[i_] + tagli[i_ + 1]) / 2)), uv: (u, t) => uvQ(Q.manica, u, 1 - t) })
  // guanto: manicotto, mano chiusa e pollice
  const v = J.mani[i].clone().sub(J.gomiti[i]).normalize(), q = verso(v, V(-l, 0.2, 0)), w = J.mani[i]
  tubo(B, { tagli: [0, 0.45, 0.8, 1], lati: [8, 6, 4][lod], centro: (t) => w.clone().addScaledVector(v, -0.085 + t * 0.105), assi: J.sx, raggi: (t) => (t < 0.1 ? [0.056, 0.058] : t < 0.6 ? [0.05, 0.052] : t < .9 ? [0.043, 0.045] : [.024, .026]), zona: (k) => Z('guanto', k === 0 ? 1 : 0) })
  const presa = lod < 2 && presaSagoma(J, i)
  if (presa) return guantoSagoma(B, presa, griglia, Z('guanto'), lod)
  griglia(B, [5, 3, 2][lod], [8, 6, 4][lod], manoLibera(w, q, lod), Z('guanto'))
  if (!lod) griglia(B, 3, 6, pollice(w.clone().addScaledVector(v, 0.04).addScaledVector(J.sx, -l * 0.022).addScaledVector(J.fr, 0.032), q), Z('guanto'))
}
function gamba(B, J, C, i, lod) {
  const { tagli, lati, punto, luce } = pantalone(J, C, i, lod, tab)
  const banda = (t) => (t < 0.45 ? 0 : t < 0.6 ? 1 : t < 0.84 ? 2 : 3)
  griglia(B, tagli.length - 1, lati, punto,
    (i_, j) => { const a = -Math.PI / 2 + (j + 0.5) / lati * Math.PI * 2, fuori = (i ? -1 : 1) * Math.cos(a) > 0.85; return Z('gamba', banda((tagli[i_] + tagli[i_ + 1]) / 2) * 2 + (fuori ? 1 : 0)) },
    (k, j) => uvQ(Q.gamba, lungoGamba(i,j,lati), 1 - tagli[k]), 0, true, luce)
}
/** Lo scarpone. Da sci: guscio e gambale rigidi, ganci, perno. Da tavola: più alto e morbido, suola chiara, lacci; il gambale segue la tibia. Colori: coloriGente (0..4 da sci, 5..9 da tavola). */
function scarpa(B, J, C, i, lod) {
  const da = C.tavola ? 5 : 0
  guscioPista(B, J, C, i, lod, griglia, quadro, k => Z('scarpa', da + k), (u, v) => uvQ(Q.scarpa, u, v))
}

// ───────── Attrezzi: forme e disegni di attrezzi-gente.js; qui stanno sul primo disegno, chi li porta li sposta sul suo (vesti, materialePersona)
const formaDi = (C) => FORME_SCI[C.donna ? 'tuttofare' : C.zaino ? 'libero' : C.sciarpa ? 'slalom' : C.berretto ? 'pista' : C.bimbo ? 'pista' : 'gigante']
export const formaSciSagoma = C => C.bimbo ? JUNIOR_IN_SCALA : formaDi(C)
const PRIMA_SCI = cella('cresta'), PRIMA_TAVOLA = cella('t-cresta'), DISEGNO_SCI = 1.25, DISEGNO_TAVOLA = 1.3 // valori di `lucido`: dicono di chi è il disegno
const uvF = (c, [l, t], soletta) => { const [x, y] = suFoglio(c, l, t, soletta); return [x / LATO, 1 - (LATO + y) / ALTO] }
function stendi(B, ff, dove, parte, c, segno) {
  for (const [q, cosa, u, k] of ff) quadro(B, ...q.map((a) => dove(V(...a))), Z(parte, u ? 0 : cosa === COSA.fianco ? 1 : k + 1), u ? segno : 1, u && u.map((v) => uvF(c, v, cosa === COSA.soletta)))
}
/** Uno sci: l'origine è sulla neve sotto la caviglia, la punta verso +z. */
function sci(B, pos, q, lod, C) {
  const F = formaSciSagoma(C); stendi(B, [...facce(F, lod), ...attacco(F, lod, 0.037)], (v) => { v.z += 0.03; return v.applyQuaternion(q).add(pos) }, 'sci', PRIMA_SCI, DISEGNO_SCI)
}
/** Tavola da snowboard lungo +z. Gli attacchi stanno sotto i piedi; se la si porta in mano, al loro posto sulla tavola. */
function tavola(B, J, C, lod) {
  const F = FORME_TAVOLA[C.zaino ? 'direzionale' : 'ognidove'], T = J.tavola, su = (v) => v.applyQuaternion(T.q).add(T.p); stendi(B, facce(F, lod, true), su, 'tavola', PRIMA_TAVOLA, DISEGNO_TAVOLA)
  for (const i of [0, 1]) {
    const f = J.piedi[i], sulla = T.inMano || T.libero === i, sulPiede = (v) => { v.y -= SUOLA; v.z += 0.03; return v.applyQuaternion(f.q).add(f.p) }, s = lato(i)
    stendi(B, attaccoMorbido(F, lod, sulla ? s * PIEDI_TAVOLA : 0, T.inMano ? Math.PI / 2 - s * 0.2 : sulla ? -Math.PI / 2 - 0.12 : 0, 0.037, !!T.inMano), sulla ? su : sulPiede, 'tavola', PRIMA_TAVOLA, 1)
  }
}

/** Il boccale in mano: birra, schiuma e manico di vetro. `b` = quanto è inclinato verso la bocca (radianti). */
function boccale(B, J, b, lod) {
  const mano = J.mani[1], su = V(0, 1, 0).applyAxisAngle(V(1, 0, 0), -b), c = mano.clone().addScaledVector(mano.clone().sub(J.gomiti[1]).normalize(), 0.08).addScaledVector(su, 0.02)
  const asta = (da, a, r, zona, lucido, lati) => tubo(B, { tagli: [0, 0.04, 0.96, 1], lati, centro: (t) => c.clone().addScaledVector(su, da + t * (a - da)), assi: V(1, 0, 0), raggi: (t) => (t < 0.01 || t > 0.99 ? [0.001, 0.001] : [r, r]), zona, lucido })
  asta(-0.085, 0.06, 0.052, Z('birra'), 1, lod ? 6 : 9)
  asta(0.055, 0.105, 0.057, Z('boccale'), 0, lod ? 6 : 9)
  const lato = V(-1, 0, 0)
  for (const [y, z] of [[0.035, 0.075], [-0.045, 0.075]]) scatola(B, c.clone().addScaledVector(su, y).addScaledVector(lato, z), 0.05, 0.016, 0.016, null, Z('boccale', 1), 1)
  scatola(B, c.clone().addScaledVector(su, -0.005).addScaledVector(lato, 0.1), 0.016, 0.096, 0.016, null, Z('boccale', 1), 1)
}

// Gli zaini della gente: gli stessi modelli di src/zaini.js, in piccolo. Ogni fila: quota, larghezza, spessore.
const SACCHI = {
  cresta: { alto: 0.44, w: 0.132, d: 0.150, file: [[0, 0.5, 0.3], [0.03, 0.86, 0.78], [0.13, 1, 1], [0.24, 1, 1.02], [0.42, 1, 1], [0.62, 0.98, 0.92], [0.77, 0.95, 0.80], [0.90, 0.84, 0.60], [0.97, 0.62, 0.36], [1, 0.3, 0.14]], tasca: [2, 6] },
  vetta: { alto: 0.49, w: 0.136, d: 0.160, file: [[0, 0.5, 0.3], [0.03, 0.86, 0.80], [0.12, 1, 1], [0.24, 1, 1.02], [0.52, 0.98, 0.98], [0.76, 0.95, 0.86], [0.78, 1.06, 1.02], [0.90, 1.06, 1.0], [0.98, 0.84, 0.74], [1, 0.4, 0.3]], tasca: [2, 4], cappuccio: 6 },
  lampo: { alto: 0.39, w: 0.118, d: 0.108, file: [[0, 0.5, 0.3], [0.03, 0.86, 0.80], [0.13, 1, 1], [0.30, 1, 1.02], [0.52, 0.98, 0.98], [0.70, 0.95, 0.88], [0.84, 0.88, 0.70], [0.93, 0.74, 0.50], [0.98, 0.52, 0.28], [1, 0.3, 0.14]], tasca: [3, 5] },
}
function zaino(B, J, C, lod) {
  const S = SACCHI[C.zaino] ?? SACCHI.cresta, L = lineaBusto(J, C), q = verso(J.su, J.fr), dietro = L.punto(0.60, -Math.PI / 2, -0.004), sale = (t) => L.punto(t, -Math.PI / 2, 0).sub(J.petto).dot(J.su), giu = Math.max(sale(0.10), sale(0.88) - S.alto), base = J.petto.clone().addScaledVector(J.su, giu), /* appeso alle spalle: la cima sta fra le scapole */ alla = (y) => { let a = 0.05, b = 0.95; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (sale(m) < giu + y) a = m; else b = m } return a }, dz = dietro.clone().sub(J.petto).dot(J.fr)
  const file = lod === 0 ? S.file.map((_, i) => i) : lod === 1 ? [0, 1, 2, 4, 6, 7, 9] : [0, 1, 6, 9], m = [16, 10, 6][lod], e = (x, k) => Math.sign(x) * Math.abs(x) ** k
  const angoli = lod === 0 ? [0.5, 0.56, 0.63, 0.70, 0.735, 0.77, 0.86, 0.94, 1] : lod === 1 ? [0.5, 0.62, 0.735, 0.86, 1] : [0.5, 0.68, 1] // mezzo giro fitto dove la tasca fa lo spigolo; davanti alla schiena è piatto
  const giro = [...angoli.map((x) => (x - 0.5) * 2 * Math.PI - Math.PI), 0.45], nj = giro.length // da −π (fianco) per −π/2 (fuori) a 0 (l'altro fianco), poi si chiude contro la schiena
  const lungo = [0]; for (let j = 1; j < angoli.length; j++) { const p = (a) => [e(Math.cos(a), 0.55) * S.w, e(Math.max(0, -Math.sin(a)), 0.7) * S.d], A = p(giro[j - 1]), Z_ = p(giro[j]); lungo.push(lungo[j - 1] + Math.hypot(A[0] - Z_[0], A[1] - Z_[1])) }
  griglia(B, file.length - 1, nj, (i, j, v) => {
    const [y, w, d] = S.file[file[i]], a = giro[j % nj], k = S.tasca, f = file[i], fuori = Math.max(0, -Math.sin(a)), gonfia = f >= k[0] && f <= k[1] && fuori > 0.62 ? 0.018 : 0
    v.set(e(Math.cos(a), 0.55) * S.w * w, y * S.alto, a > 0 ? 0.012 : -(e(fuori, 0.7) * S.d * d + gonfia)); if (a > 0) v.x = S.w * w * 0.5
    v.applyQuaternion(q).add(base).addScaledVector(J.fr, dz)
  }, (i, j) => { const f = file[i], a = (giro[j % nj] + giro[Math.min(nj - 1, j + 1)]) / 2; return Z('zaino', f < 1 ? 2 : f >= (S.cappuccio ?? 99) ? 1 : f >= S.tasca[0] && f < S.tasca[1] && -Math.sin(a) > 0.62 ? 1 : 0) }, (i, j) => uvQ(Q.zaino, j < angoli.length ? 1 - lungo[j] / lungo.at(-1) : j === nj ? 1 : 0, S.file[file[i]][0]))
  if (lod === 2) return
  /** Una cinghia stesa sulla giacca: punti [t, angolo], larga w, alta h. */
  const cinghia = (punti, n, w, h, zona) => {
    const c = new THREE.CatmullRomCurve3(punti.map(([t, a]) => V(t, a, 0))), R = Array.from({ length: n + 1 }, (_, i) => { const u = c.getPoint(i / n); return [L.punto(u.x, u.y, 0.004), u] }) // un filo sopra: fra un taglio e l'altro la giacca è fatta di facce piane, più fuori della curva vera
    griglia(B, n, 3, (i, j, v) => { const [p, u] = R[i], T = R[Math.min(n, i + 1)][0].clone().sub(R[Math.max(0, i - 1)][0]).normalize(), N = L.punto(u.x, u.y, 0.02).sub(p).normalize(); if (u.x > 0.9) N.addScaledVector(J.su, (u.x - 0.9) * 14).normalize(); const W = V().crossVectors(N, T).normalize(); v.copy(p).addScaledVector(W, (j < 2 ? -1 : 1) * w / 2 * (j === 0 || j === 3 ? 1 : 0.72)).addScaledVector(N, j === 0 || j === 3 ? -0.007 : h) }, zona, zona === Z('zaino', 0) ? (i, j) => uvQ(Q.spallaccio, [0, 0.14, 0.86, 1][j], i / n) : null, 0, false)
  }
  const G = Math.PI / 2, cima = Math.min(0.86, alla(S.alto * 0.86)), fondo = alla(S.alto * 0.16) // lo spallaccio nasce dietro il sacco, sotto la sua cima; in basso ci torna
  for (const l of [-1, 1]) {
    cinghia([[cima, -G + l * 0.36], [0.925, -G + l * 0.56], [0.955, l > 0 ? 0 : -Math.PI], [0.90, -G + l * (Math.PI - 0.80)], [0.76, -G + l * (Math.PI - 0.62)], [0.60, -G + l * (Math.PI - 0.66)], [0.47, -G + l * (Math.PI - 0.86)]], lod ? 10 : 14, 0.056, 0.014, Z('zaino', 0))
    cinghia([[0.47, -G + l * (Math.PI - 0.86)], [0.40, -G + l * 1.75], [(0.40 + fondo) / 2, -G + l * 1.1], [fondo, -G + l * 0.5]], lod ? 9 : 10, lod ? 0.026 : 0.022, 0.005, Z('zaino', 2)) // tratti corti: con tre la fettuccia tagliava la curva del fianco e spariva nella giacca
    if (!lod) for (const y of [0.32, 0.66]) { const x = l * S.w, p = (z, o) => V(x * 0.99 + l * o, y * S.alto, z).applyQuaternion(q).add(base).addScaledVector(J.fr, dz); scatola(B, p(-S.d * 0.52, 0.004), 0.008, 0.020, S.d * 0.62, q, Z('zaino', 2), 0.3); scatola(B, p(-S.d * 0.60, 0.008), 0.012, 0.027, 0.036, q, Z('zaino', 2), 0.6) }
  }
  if (lod) return
  cinghia([[0.68, G + 0.62], [0.67, G], [0.68, G - 0.62]].reverse(), 5, 0.020, 0.005, Z('zaino', 2)); { const p = L.punto(0.67, G, 0.007); scatola(B, p, 0.036, 0.024, 0.010, q, Z('zaino', 3), 0.6) } // sul petto, con la fibbia
  if (C.zaino !== 'lampo') { /* la cintura esce da dietro il sacco, non dal vuoto */ cinghia([[fondo, -G + 0.42], [(fondo + 0.21) / 2, -0.82], [0.20, 0], [0.195, 0.8], [0.19, G]], 9, 0.036, 0.007, Z('zaino', 2)); cinghia([[0.19, G], [0.195, Math.PI - 0.8], [0.20, Math.PI], [(fondo + 0.21) / 2, Math.PI + 0.82], [fondo, Math.PI + G - 0.42]], 9, 0.036, 0.007, Z('zaino', 2)); scatola(B, L.punto(0.19, G, 0.008), 0.050, 0.034, 0.012, q, Z('zaino', 2), 0.6) }
  const su = S.alto * 0.985, man = (x, y, z) => V(x, y, z).applyQuaternion(q).add(base).addScaledVector(J.fr, dz); scatola(B, man(0, su + 0.016, -0.022), 0.072, 0.008, 0.016, q, Z('zaino', 2)); for (const l of [-1, 1]) scatola(B, man(l * 0.034, su + 0.002, -0.022), 0.008, 0.032, 0.016, q, Z('zaino', 2))
  for (const l of [-1, 1]) { const f = S.file[S.tasca[1]], y = f[0] * S.alto + 0.006; scatola(B, man(l * 0.03, y, -(S.d * f[2] + 0.017)), 0.058, 0.010, 0.006, q, Z('zaino', 2), 0.3) } scatola(B, man(0.062, S.file[S.tasca[1]][0] * S.alto - 0.008, -(S.d * S.file[S.tasca[1]][2] + 0.016)), 0.006, 0.024, 0.006, q, Z('zaino', 3)) // cerniera e tirante
}

const taglioImbarco = { gamba: PARTE.gamba, griglia, Z, tubo, uvQ, Q, lineaBusto, tagliBusto, bande: BANDE_BUSTO[0], tab, MANICA, spezzata, verso }
const capiImbarco = [PARTE.busto, PARTE.braccio, PARTE.collo, PARTE.guanto]
const testeImbarco = [PARTE.viso, PARTE.capelli, PARTE.berretto, PARTE.casco, PARTE.maschera, PARTE.sciarpa]

/** Dalla posa risolta a tutti i pezzi. */
function figura(B, J, C, lod) {
  appoggiaAste(J)
  busto(B, J, C, lod)
  bacino(B, J, C, lod, griglia, Z('gamba'), (k, j) => uvQ(Q.gamba, .12 + .10 * Math.abs(Math.sin(j)), .93))
  for (const i of [0, 1]) { gamba(B, J, C, i, lod); braccio(B, J, C, i, lod); scarpa(B, J, C, i, lod) }
  testaCompleta(B, J, C, lod)
  if (C.zaino && !J.senzaZaino) zaino(B, J, C, lod)
  J.sci?.forEach((s) => s && sci(B, s.p, s.q, lod, C))
  J.bastoni?.forEach((b,i) => b && astaSagoma(B, b, J, i, C, lod, griglia, Z))
  if (J.tavola) tavola(B, J, C, lod)
  if (C.boccale && lod < 2) boccale(B, J, J.sorso ?? 0, lod)
  if (J.spalla) { // gli sci in spalla, soletta contro soletta
    const q = J.spalla.q; for (const s of [-1, 1]) sci(B, J.spalla.p.clone().add(V(s * 0.004, 0, 0).applyQuaternion(q)), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -s * Math.PI / 2)), lod, C)
  }
  if (J.tazza && lod < 2) {
    const c = J.mani[1].clone().addScaledVector(J.mani[1].clone().sub(J.gomiti[1]).normalize(), 0.075).add(V(0, 0.02, 0))
    tubo(B, { tagli: [0, 0.02, 0.98, 1], lati: lod ? 5 : 8, centro: (t) => c.clone().add(V(0, -0.055 + t * 0.11, 0)), assi: V(1, 0, 0), raggi: (t) => (t < 0.01 || t > 0.99 ? [0.001, 0.001] : [0.037, 0.037]), zona: Z('tazza') })
  }
  if (C.imbarco) {
    // Conserva i vertici di riferimento della presa e degli sci ai loro
    // indici. Si sostituiscono le facce, senza disegnare due giacche.
    const prima = B.Z.length, origine = B.I
    const testaFine = C.imbarco === 'cabina'
    B.I = B.I.filter(i => !capiImbarco.includes(B.Z[i] >> 6) && !(testaFine && testeImbarco.includes(B.Z[i] >> 6)))
    sopraDaVicino(B, J, C, taglioImbarco)
    if (J.pancaImbarco) raccordaAllaPanca(B, origine, prima, PARTE)
    if (testaFine) testaImbarco(B, J, C)
  }
}

// ───────── Le pose
const gambe = (piega) => { const tib = (3 + piega * 0.33) * R, c = piega * R - tib; return { h: TIBIA * Math.cos(tib) + COSCIA * Math.cos(c) + SUOLA, dietro: -TIBIA * Math.sin(tib) + COSCIA * Math.sin(c) } }
/** Busto inclinato: in avanti e di lato (+ = verso la sua destra), in gradi. */
const inclina = (avanti, lato = 0, giro = 0) => {
  const fa = avanti * R, l = lato * R, q = new THREE.Quaternion().setFromAxisAngle(Y, giro * R)
  return { su: V(-Math.sin(l), Math.cos(l) * Math.cos(fa), Math.cos(l) * Math.sin(fa)).applyQuaternion(q), fr: V(0, -Math.sin(fa), Math.cos(fa)).applyQuaternion(q) }
}
const piede = (x, y, z, yaw = 0, pitch = 0) => ({ p: V(x, y, z), q: euler(pitch, yaw, 0) })
const lato = (i) => (i ? -1 : 1) // +x per la sinistra (0), −x per la destra (1)
/** Braccia per direzioni: [sopra, sotto] per la sinistra e la destra, date per la sinistra (x verso fuori). */
const dirs = (s, d = s) => [s, d].map(([a, b], i) => ({ d: [V(a[0] * lato(i), a[1], a[2]), V(b[0] * lato(i), b[1], b[2])] }))
const mano = (i, x, y, z, g = [1, -0.5, -0.4]) => ({ m: V(x * lato(i), y, z), g: V(g[0] * lato(i), g[1], g[2]) })
const GIU = [[0.13, -0.98, 0.02], [0.04, -0.97, 0.2]]
/** Bastoni dalle mani fino a un punto sulla neve (o nella direzione data). */
const piantati = (J, x, z) => [0, 1].map((i) => ({ p: J.mani[i].clone().addScaledVector(J.mani[i].clone().sub(J.gomiti[i]).normalize(), 0.055), d: V(x * lato(i), 0.04, z).sub(J.mani[i]), piantato: true }))
const impugnati = (J, dirs_) => [0, 1].map((i) => dirs_[i] && { p: J.mani[i].clone().addScaledVector(J.mani[i].clone().sub(J.gomiti[i]).normalize(), 0.055), d: dirs_[i](i) })

/** Posa dello sci: piega, spigolo (+ = curva a destra), busto, braccia; come quella del maestro. */
function posaSci({ piega = 52, spigolo = 0, avanti = 30, braccia = [[0.4, -0.78, 0.46], [0.02, -0.05, 1]], punta = null, torsione = 0 }) {
  const e = spigolo, s = Math.sign(e), fi = e * 0.74 * R, b = 0.165 + 0.02 * Math.min(1, Math.abs(e) / 40), G = gambe(piega)
  const anca = V(-Math.sin(fi) * (G.h - SUOLA), SUOLA + Math.cos(fi) * (G.h - SUOLA), -G.dietro)
  const piedi = [0, 1].map((i) => { const interno = lato(i) === -s, z = (interno ? 0.09 : -0.03) * Math.min(1, Math.abs(e) / 35), q = euler(0, 0, e * R * (interno ? 0.94 : 1)); return { p: V(lato(i) * b, SUOLA + 0.012, z), q, sci: true } })
  const inclinazione = (e * 0.74 - s * Math.min(26, Math.abs(e) * 0.52) * 1.35)
  const br = dirs(braccia)
  if (punta !== null) br[punta] = { d: [V(lato(punta) * 0.34, -0.66, 0.66), V(lato(punta) * 0.06, -0.12, 1)] }
  const qt = new THREE.Quaternion().setFromAxisAngle(Y, torsione * R) // spalle e braccia guardano a valle mentre gli sci girano (+ = verso la sua sinistra)
  br.forEach((b) => b.d.forEach((v) => v.applyQuaternion(qt)))
  return {
    ...inclina(avanti, inclinazione, torsione), anca, piedi, braccia: br, assB: V(Math.cos(e * 0.3 * R), Math.sin(e * 0.3 * R), 0),
    ginocchia: [0, 1].map((i) => V(-Math.sin(e * R) * (lato(i) === -s ? 2.4 : .7) + lato(i) * 0.06, 0.1, 1)), senzaZaino: false,
    rifinisci: (J) => {
      J.sci = J.piedi.map((f) => ({ p: f.p.clone().add(V(0, -SUOLA, 0).applyQuaternion(f.q)), q: f.q }))
      J.sci.forEach((c) => (c.p.y = Math.max(c.p.y, 0)))
      J.bastoni = impugnati(J, [0, 1].map((i) => () => (punta === i ? V(lato(i) * 0.3, -0.92, 0.12) : V(lato(i) * 0.2 - Math.sin(fi) * 0.25, -0.66, -0.72)).applyQuaternion(qt)))
      if (punta !== null) {
        const asta = J.bastoni[punta], spalla = J.spalle[punta]
        // Asta da 1,10 m, apertura minima e rialzo della radice in pista.
        asta.rialzoPista = .030
        const quota = 1.093 - asta.rialzoPista
        if (asta.p.y > quota) {
          const v = asta.p.clone().sub(spalla)
          const r = Math.hypot(v.y, v.z)
          const angolo = Math.atan2(v.y, v.z) - Math.asin(Math.max(-1, (quota-spalla.y)/r))
          const asse = V(1,0,0)
          for (const p of [J.gomiti[punta], J.mani[punta], asta.p])
            p.sub(spalla).applyAxisAngle(asse,angolo).add(spalla)
        }
        asta.piantato = true
      }
    },
  }
}

const POSE = {
  riposo: [
    () => ({ ...inclina(3), anca: V(0.03, 0.985, -0.01), piedi: [piede(0.12, SUOLA, -0.01, 0.12), piede(-0.14, SUOLA, 0.07, -0.3)], ginocchia: [V(0.1, 0, 1), V(-0.25, 0, 1)], braccia: dirs(GIU), testa: [0, 0.35, 0] }),
    () => ({ ...inclina(2, -3), anca: V(-0.025, 0.98, 0), piedi: [piede(0.15, SUOLA, 0.04, 0.25), piede(-0.11, SUOLA, 0, -0.1)], ginocchia: [V(0.2, 0, 1), V(-0.1, 0, 1)], braccia: [dirs(GIU)[0], mano(1, 0.17, 1.07, 0.03, [1, 0.1, -0.5])], testa: [0, -0.4, 0] }),
    () => ({ ...inclina(7), anca: V(0, 0.975, -0.03), piedi: [piede(0.13, SUOLA, 0, 0.15), piede(-0.13, SUOLA, 0, -0.15)], ginocchia: [V(0.1, 0, 1), V(-0.1, 0, 1)], braccia: [mano(0, 0.31, 1.03, 0.19), mano(1, 0.31, 1.03, 0.19)], testa: [0.05, 0.15, 0], rifinisci: (J) => (J.bastoni = piantati(J, 0.36, 0.3)) }),
    () => ({ ...inclina(-1), anca: V(0.02, 0.985, 0), piedi: [piede(0.13, SUOLA, 0, 0.2), piede(-0.13, SUOLA, 0.02, -0.2)], ginocchia: [V(0.1, 0, 1), V(-0.1, 0, 1)], braccia: [mano(0, -0.1, 1.2, 0.17, [1, -0.6, 0.2]), mano(1, -0.09, 1.17, 0.19, [1, -0.6, 0.2])], testa: [-0.03, -0.2, 0] }),
  ],
  coda: [
    () => ({ ...inclina(10), anca: V(0, 0.955, -0.05), piedi: [piede(0.11, SUOLA, 0), piede(-0.11, SUOLA, 0.03)], ginocchia: [V(0.05, 0, 1), V(-0.05, 0, 1)], braccia: [mano(0, 0.27, 1.0, 0.24), mano(1, 0.27, 1.02, 0.22)], testa: [0, 0.3, 0], rifinisci: (J) => (conSci(J), J.bastoni = piantati(J, 0.33, 0.42)) }),
    () => ({ ...inclina(16, 4), anca: V(-0.03, 0.94, -0.07), piedi: [piede(0.11, SUOLA, 0.05), piede(-0.11, SUOLA, -0.02)], ginocchia: [V(0.05, 0, 1), V(-0.05, 0, 1)], braccia: [mano(0, 0.2, 1.1, 0.32), mano(1, 0.22, 1.08, 0.3)], testa: [-0.05, -0.55, 0], rifinisci: (J) => (conSci(J), J.bastoni = piantati(J, 0.24, 0.36)) }),
    () => ({ ...inclina(4), anca: V(0.01, 0.975, -0.02), piedi: [piede(0.11, SUOLA, 0), piede(-0.11, SUOLA, 0)], ginocchia: [V(0.05, 0, 1), V(-0.05, 0, 1)], braccia: [mano(0, 0.24, 0.9, 0.14), mano(1, 0.24, 0.9, 0.14)], testa: [0.14, 0.05, 0], rifinisci: (J) => (conSci(J), J.bastoni = piantati(J, 0.3, -0.45)) }),
    // parla con chi ha accanto · si sistema la maschera · i gomiti sui bastoni, il peso su una gamba
    () => ({ ...inclina(5, 0, 12), anca: V(0.03, 0.965, -0.02), piedi: [piede(0.11, SUOLA, 0), piede(-0.11, SUOLA, 0.03)], ginocchia: [V(0.05, 0, 1), V(-0.08, 0, 1)], braccia: [mano(0, 0.27, 1.0, 0.2), mano(1, 0.2, 1.09, 0.33, [1, -0.7, 0])], testa: [0, 0.5, 0.05], rifinisci: (J) => { conSci(J); J.bastoni = piantati(J, 0.33, 0.3) } }),
    () => ({ ...inclina(3), anca: V(0, 0.975, -0.01), piedi: [piede(0.11, SUOLA, 0.02), piede(-0.11, SUOLA, 0)], ginocchia: [V(0.05, 0, 1), V(-0.05, 0, 1)], braccia: [mano(0, 0.12, 1.6, 0.16, [1, -0.3, 0.1]), mano(1, 0.27, 0.98, 0.2)], testa: [0.08, 0, 0], rifinisci: (J) => { conSci(J); J.bastoni = piantati(J, 0.33, 0.34); J.bastoni[0] = { p: V(0.3, 1.08, 0.24), d: V(0.05, -1.06, 0.1) } } }),
    () => ({ ...inclina(24, -4), anca: V(0.04, 0.925, -0.11), piedi: [piede(0.11, SUOLA, 0), piede(-0.11, SUOLA, 0.06)], ginocchia: [V(0.05, 0, 1), V(-0.1, 0, 1)], braccia: [mano(0, 0.1, 1.075, 0.36, [1, 0.1, 0]), mano(1, 0.1, 1.08, 0.34, [1, 0.1, 0])], testa: [-0.16, -0.3, 0], rifinisci: (J) => (conSci(J), J.bastoni = piantati(J, 0.2, 0.4)) }),
  ],
  parla: [
    () => ({ ...inclina(6, 0, 8), anca: V(0.02, 0.975, -0.02), piedi: [piede(0.13, SUOLA, -0.02, 0.2), piede(-0.13, SUOLA, 0.1, -0.2)], ginocchia: [V(0.1, 0, 1), V(-0.2, 0, 1)], braccia: dirs(GIU, [[0.26, -0.85, 0.42], [-0.3, 0.25, 0.9]]), testa: [0, -0.25, 0.08] }),
    () => ({ ...inclina(3), anca: V(-0.02, 0.98, 0), piedi: [piede(0.12, SUOLA, 0, 0.1), piede(-0.14, SUOLA, 0.03, -0.3)], ginocchia: [V(0.1, 0, 1), V(-0.2, 0, 1)], braccia: [mano(0, 0.19, 1.07, 0.04, [1, 0, -0.6]), mano(1, 0.12, 1.19, 0.27, [1, -1, 0])], testa: [0, 0.2, -0.06], tazza: true }),
    () => ({ ...inclina(1, 0, -10), anca: V(0, 0.98, 0), piedi: [piede(0.14, SUOLA, 0.05, 0.3), piede(-0.12, SUOLA, -0.03, -0.1)], ginocchia: [V(0.2, 0, 1), V(-0.1, 0, 1)], braccia: dirs(GIU, [[0.45, -0.2, 0.87], [0.15, 0.22, 0.96]]), testa: [-0.06, -0.35, 0] }),
  ],
  arrabbiato: [
    () => ({ ...inclina(10), anca: V(0, 0.96, -0.03), piedi: [piede(0.16, SUOLA, -0.05, 0.3), piede(-0.14, SUOLA, 0.14, -0.2)], ginocchia: [V(0.2, 0, 1), V(-0.2, 0, 1)], braccia: [mano(0, 0.19, 1.05, 0.03, [1, 0.1, -0.5]), { d: [V(-0.5, 0.45, 0.74), V(0.1, 1, 0.15)] }], testa: [-0.1, 0, 0.1] }),
  ],
  seduto: [
    () => seduta(0.66, 6, [mano(0, 0.15, 0.845, 0.36, [1, -0.4, -0.5]), mano(1, 0.15, 0.845, 0.36, [1, -0.4, -0.5])], [0.05, 0.3, 0]),
    () => ({ ...seduta(0.66, 3, [mano(0, 0.14, 0.84, 0.34, [1, -0.3, -0.5]), mano(1, 0.13, 1.06, 0.3, [1, -1, 0])], [0, -0.45, 0]), tazza: true }),
    () => seduta(0.66, -7, [mano(0, 0.17, 0.73, 0.22, [1, 0, -0.7]), mano(1, 0.17, 0.73, 0.22, [1, 0, -0.7])], [-0.08, -0.15, 0.06]),
    () => seduta(0.66, 11, [mano(0, 0.1, 0.86, 0.4, [1, -0.6, -0.2]), mano(1, 0.2, 1.1, 0.33, [1, -1, 0.2])], [0, 0.6, 0.05]),
  ],
  curvo: [
    () => seduta(0.66, 24, [mano(0, 0.045, 0.86, 0.43, [1, -0.35, 0]), mano(1, 0.045, 0.875, 0.43, [1, -0.35, 0])], [-0.05, 0.1, 0]),
    () => ({ ...seduta(0.66, 22, [mano(0, 0.19, 0.84, 0.42, [1, -0.35, 0]), mano(1, 0.1, 0.93, 0.4, [1, -0.5, 0])], [0.08, -0.5, 0]), tazza: true }),
  ],
  sospeso: [0, 1, 2].map((v) => () => { const p = POSE.cabina[v](null), fai = p.rifinisci; return { ...p, rifinisci: (J) => { conSci(J); fai(J) } } }),
  // chi ha la tavola: un piede solo nell'attacco, l'altro sulla neve (in coda) o penzoloni (sulla seggiola)
  codaTavola: [0, 1].map((v) => () => unPiede({ ...inclina(8 + v * 4, 0, -16), anca: V(0.03, 0.95, -0.02), piedi: [piede(0.1, SUOLA, 0.17, -1.05), piede(-0.15, SUOLA, -0.12, -0.45)], ginocchia: [V(-0.35, 0, 1), V(-0.3, 0, 1)], braccia: v ? [mano(0, 0.1, 1.12, 0.26, [1, -0.6, 0]), mano(1, 0.06, 1.1, 0.27, [1, -0.6, 0])] : dirs(GIU, [[0.26, -0.85, 0.3], [0.05, -0.75, 0.6]]), testa: [0, v ? -0.3 : 0.35, 0] }, 0)),
  sospesoTavola: [0, 1].map((v) => () => unPiede({ ...POSE.cabina[v](null), rifinisci: null, piedi: [piede(0.12, SUOLA, 0.31, -0.75), piede(-0.13, SUOLA + 0.06, 0.24, -0.1, 0.25)] }, 0.5)),
  // in cabina gli sci stanno fuori, nei portasci
  cabina: [0.35, -0.6, 0].map((giro, v) => (pende = [-7, -6, -8][v]) => ({ // la schiena appoggiata al guscio dei sedili
    ...inclina(pende ?? 3 + v * 3), anca: V(0, 0.62, 0), piedi: [piede(0.11, SUOLA, 0.31, 0.05), piede(-0.11, SUOLA, 0.29 + v * 0.03, -0.05)], ginocchia: [V(0.06, 0.8, 1), V(-0.06, 0.8, 1)],
    braccia: v === 1 ? [mano(0, 0.19, 0.72, 0.26), mano(1, 0.05, 0.86, 0.3)] : [mano(0, 0.07, 0.84, 0.3), mano(1, 0.07, 0.86, 0.3)], testa: [v * 0.06, giro, 0], senzaZaino: true,
    rifinisci: (J) => (J.bastoni = impugnati(J, v === 1 ? [null, (i) => V(0.02, -1, 0.2)] : [(i) => V(-0.03, -1, 0.2), (i) => V(0.03, -1, 0.22)])),
  })),
  // in giro a piedi con gli sci in spalla e i bastoni nell'altra mano
  spalla: [0, 1].map((v) => () => ({
    ...inclina(5), anca: V(0, 0.95, 0), piedi: v ? [piede(0.11, SUOLA, 0.27, 0, -0.18), piede(-0.11, SUOLA + 0.04, -0.25, 0, 0.3)] : [piede(0.13, SUOLA, -0.01, 0.15), piede(-0.13, SUOLA, 0.05, -0.2)], ginocchia: [V(0.05, 0, 1), V(-0.05, 0, 1)],
    braccia: [v ? mano(0, 0.24, 0.92, -0.04) : mano(0, 0.25, 0.9, 0.08), mano(1, 0.2, 1.37, 0.27, [0.7, -1, 0.3])], testa: [0, v ? -0.1 : 0.4, 0], senzaZaino: true,
    rifinisci: (J) => { J.bastoni = impugnati(J, [(i) => V(0.06, -0.98, v ? -0.18 : 0.12), null]); J.spalla = { p: V(-0.2, J.petto.y + 0.09, J.petto.z + 0.08), q: euler(0.22, -0.04, 0) } },
  })),
  spallaTavola: [() => posaPasso(null, 'tavola'), () => posaPasso(0.25, 'tavola')],
  scia: [() => posaSci({ piega: 38, avanti: 17 })],
  sciaBassa: [() => posaSci({ piega: 70, avanti: 42, braccia: [[0.3, -0.7, 0.64], [-0.2, 0.1, 0.97]] })],
}
/** Seduti a una panca (o sulle sedie): il bacino alla quota data, le ginocchia sotto il tavolo. */
function seduta(y, avanti, braccia, testa) {
  return { ...inclina(avanti), anca: V(0, y, 0), piedi: [piede(0.14, SUOLA, 0.4, 0.15), piede(-0.14, SUOLA, 0.36, -0.1)], ginocchia: [V(0.12, 1, 0.7), V(-0.12, 1, 0.7)], braccia, testa, senzaZaino: true, seduto: y }
}

// ───────── Snowboard: di fianco al senso di marcia, piede sinistro avanti
function posaTavola({ piega = 48, taglio = 0, avanti = 20, braccia = null }) {
  const G = gambe(piega), yaw = -Math.PI / 2 + 0.22, q = new THREE.Quaternion().setFromAxisAngle(Y, yaw), ruota = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), taglio * R * 0.8)
  const M = (v) => v.applyQuaternion(q).applyQuaternion(ruota)
  const p = { ...inclina(avanti, 0), anca: V(0, G.h - 0.02, -G.dietro * 0.6), piedi: [piede(0.27, SUOLA, 0.03, 0.2), piede(-0.27, SUOLA, -0.09, -0.12)], ginocchia: [V(0.25, 0.1, 1), V(-0.25, 0.1, 1)], braccia: braccia ?? dirs([[0.86, -0.44, 0.22], [0.66, -0.2, 0.7]], [[0.75, -0.6, 0.25], [0.45, -0.3, 0.84]]), testa: [0, 1.15, 0] }
  M(p.su); M(p.fr); M(p.anca); p.assB = M(V(1, 0, 0))
  p.piedi.forEach((f) => { M(f.p); f.q.premultiply(q).premultiply(ruota); f.sci = true })
  p.ginocchia.forEach(M); p.braccia.forEach((b) => { if (b.d) b.d.forEach(M); else { M(b.m); M(b.g) } })
  p.tavola = { p: M(V(0, 0.002, 0)), q: ruota.clone() }
  return p
}
/** Le cadute con la tavola: i piedi restano attaccati, si finisce seduti e sdraiati, con la tavola in aria. */
const CADUTE_TAVOLA = [ // anca, busto (su, davanti), mani, centro della tavola, inclinazione della tavola [x, z]
  [[0.1, 0.66, 0], [0.3, 0.92, -0.1], [-1, 0.1, 0.1], [[-0.4, 0.9, 0.3], [0.7, 0.8, -0.1]], [0, 0.08, 0.05], [0, -0.25]],
  [[0.1, 0.22, -0.1], [0.75, 0.45, -0.45], [-0.4, 0.8, 0.4], [[0.2, 0.55, 0.2], [0.75, 0.08, -0.3]], [-0.38, 0.3, 0.1], [0, -0.95]],
  [[0.14, 0.17, -0.1], [0.96, 0.12, -0.26], [-0.1, 1, 0], [[0.45, 0.55, 0.3], [1.05, 0.07, -0.55]], [-0.42, 0.5, 0.05], [0.1, -1.3]],
  [[0.02, 0.2, -0.06], [0.4, 0.9, -0.1], [-0.9, 0.4, 0.2], [[-0.1, 0.45, 0.45], [0.55, 0.08, -0.35]], [-0.55, 0.1, 0.05], [0, -0.45]],
  [[0.06, 0.34, 0], [-0.2, 0.95, 0], [-0.95, 0, 0.3], [[-0.3, 0.1, 0.5], [-0.5, 0.08, -0.35]], [-0.32, 0.02, 0], [0, 0.1]],
  [[0.02, 0.66, 0], [-0.25, 0.93, 0.1], [-0.98, -0.1, 0.1], [[-0.25, 0.75, 0.55], [-0.25, 0.72, -0.5]], [0, 0.005, 0], [0, 0]],
  // in avanti sulle mani, lunghi sulla pancia, in ginocchio (6-8); di schiena con la tavola per aria (9-10)
  [[-0.3, 0.42, 0], [-0.9, 0.42, 0.05], [-0.42, -0.9, 0], [[-0.98, 0.1, 0.36], [-1.0, 0.1, -0.32]], [0.12, 0.12, 0], [0, 0.7]],
  [[-0.36, 0.18, 0], [-0.98, 0.16, 0.05], [-0.16, -0.98, 0], [[-1.05, 0.08, 0.48], [-1.15, 0.08, -0.34]], [0.34, 0.36, 0], [0.08, 1.7]],
  [[0.04, 0.46, 0], [-0.55, 0.83, 0], [-0.83, -0.55, 0], [[-0.62, 0.09, 0.3], [-0.42, 0.55, -0.34]], [0.2, 0.06, 0], [0, 0.95]],
  [[0.3, 0.24, 0], [0.8, 0.58, 0.1], [-0.58, 0.8, 0], [[0.75, 0.1, 0.5], [0.8, 0.1, -0.52]], [-0.28, 0.44, 0], [0.05, -1.2]],
  [[0.32, 0.16, 0], [0.99, 0.12, 0], [-0.1, 0.99, 0], [[1.0, 0.1, 0.72], [0.8, 0.32, -0.7]], [-0.08, 0.86, 0.02], [-0.12, -1.55]],
]
function cadutaTavola(n) {
  const [anca, su, fr, mani, c, [rx, rz]] = CADUTE_TAVOLA[n], v = (a) => V(a[0], a[1], a[2]), q = euler(rx, 0, rz), yaw = euler(0, -Math.PI / 2 + 0.22, 0)
  const piedi = [0, 1].map((i) => { const p = v(c).add(V(0, SUOLA, lato(i) * 0.27).applyQuaternion(q)); return { p, q: q.clone().multiply(yaw).multiply(euler(0, i ? -0.12 : 0.2, 0)), sci: true } })
  return { anca: v(anca), su: v(su), fr: v(fr), assB: V(0, 0, 1), piedi, ginocchia: [V(-0.4, 0.8, 0.3), V(-0.4, 0.8, -0.3)], braccia: [0, 1].map((i) => ({ m: v(mani[i]), g: V(0.2, 0.4, lato(i)) })), testa: [0.2, 0.5, 0.1], tavola: { p: v(c), q } }
}
/** La caduta dello sciatore: gli stessi fotogrammi del giocatore (caduta.js), specchiati su di noi. */
function cadutaSci(t, come) {
  const C = posaCaduta({}, { t, causa: 'scontro', lato: 1, s: Math.min(t, 1) * 3, ...come }).caduto, v = (a) => V(-a[0], a[1], -a[2])
  const su = v(C.su).normalize(), fr = v(C.fr), sx = V().crossVectors(su, fr).normalize()
  const piedi = [0, 1].map((i) => ({ p: v(C.p[i]), q: null, sci: true }))
  return {
    anca: v(C.a), su, fr, assB: sx, piedi, ginocchia: C.gi.map(v), braccia: [0, 1].map((i) => ({ m: v(C.m[i]).setY(Math.max(0.07, C.m[i][1])), g: v(C.g[i]) })), qTesta: verso(su, fr).multiply(euler(-C.te[0] * R, -C.te[1] * R, 0)),
    prima: (J) => J.piedi.forEach((f, i) => { // lo scarpone segue la tibia, la punta va dove dice la caduta
      const avanti = v(C.sc[i]).normalize(), tib = J.ginocchia[i].clone().sub(f.p).normalize().addScaledVector(avanti, -0.3); tib.addScaledVector(avanti, -tib.dot(avanti))
      if (tib.lengthSq() < 0.01) tib.set(0, 1, 0).addScaledVector(avanti, -avanti.y)
      f.q = verso(tib, avanti)
    }),
    rifinisci: (J) => {
      J.sci = J.piedi.map((f, i) => {
        const p = f.p.clone().add(V(0, -SUOLA, 0).applyQuaternion(f.q)), q = f.q.clone(), via = C.sganci[i]
        if (via > 0) { p.lerp(V(-((i ? 0.82 : -0.82) + 0.12), 0.012, -((i ? 0.15 : 0.6) + limita(C.s * 0.16, 0, 1))), via); p.y += 0.22 * Math.sin(Math.PI * via); q.slerp(euler(0, i ? 0.55 : -0.85, 0), via) }
        let sotto = 0; for (const z of [-0.78, 0, 0.85]) sotto = Math.min(sotto, V(0, 0, z).applyQuaternion(q).y + p.y)
        p.y -= sotto
        return { p, q }
      })
      J.bastoni = [0, 1].map((i) => {
        const p = J.mani[i].clone().addScaledVector(J.mani[i].clone().sub(J.gomiti[i]).normalize(), 0.055), d = v(C.as[i]).normalize(), via = C.cadute[i]
        if (via > 0) { p.lerp(V(lato(i) * 0.95, 0.045, -(-0.35 + limita(C.s * 0.12, 0, 0.8))), via); d.lerp(V(lato(i) * 0.45, 0, -1).normalize(), via).normalize(); p.y += 0.35 * Math.sin(Math.PI * via) }
        const punta = p.y + d.y * 1.1; if (punta < 0.02) d.y += (0.02 - punta) / 1.1
        return { p, d }
      })
    },
  }
}

// ───────── Le persone: corporature (cambiano la forma) e vestiti (cambiano i colori)
const CORPI = [
  { casco: 'monte', maschera: 'giu', occhiali: 'cilindro' }, { casco: 'bosco', maschera: 'su', occhiali: 'sfera', zaino: 'cresta' }, { casco: 'parco', maschera: 'giu', occhiali: 'aperta', capelli: 'coda', donna: true }, { berretto: 'marinaio', maschera: 'occhiali' },
  { casco: 'gara', maschera: 'giu', occhiali: 'gara', sciarpa: true }, { casco: 'visiera', piuma: true, capelli: 'lunghi', donna: true }, { casco: 'bimbo', maschera: 'giu', occhiali: 'cilindro', bimbo: true }, { berretto: 'pompon', maschera: 'su', occhiali: 'sfera', capelli: 'lunghi', donna: true, piuma: true },
  { casco: 'parco', maschera: 'giu', occhiali: 'calamita', largo: 1.12, tavola: true }, { casco: 'bosco', maschera: 'giu', occhiali: 'sopra', zaino: 'lampo', largo: 1.12, sciarpa: true, tavola: true },
].map((c) => ({ largo: 1, ...c }))
const GIACCHE = ['#d62828', '#1565c0', '#00a3a8', '#f26b1d', '#f4f6f8', '#23272e', '#7b2d8e', '#2e8b45', '#f2b90f', '#d81b73', '#8fcf2a', '#5bb6e8', '#8a1c2c', '#9aa3ad', '#163a6b', '#ff5a5f']
const SECONDI = ['#14181f', '#f4f6f8', '#14181f', '#1d2a44', '#d62828', '#f26b1d', '#f4f6f8', '#f2e205', '#14181f', '#40c4ff', '#23272e', '#163a6b', '#e9c46a', '#1565c0', '#f26b1d', '#f4f6f8']
const PANTALONI = ['#171a20', '#171a20', '#1f2d4d', '#2b2f36', '#c22b2b', '#e8a417', '#eceff2', '#1769aa', '#4b5320', '#5a2a4a', '#0f6f6a', '#3a4048']
const CASCHI = ['#eef1f4', '#16191e', '#c02026', '#1c4f9c', '#5d646e', '#f2b90f', '#e8578a', '#12806a', '#7b2d8e', '#ff6a1a', '#8fcf2a', '#2aa7c9', '#2f3a34', '#b9c2cc']
const LENTI = ['#ff8a1f', '#2fa8ff', '#e0457b', '#9be03a', '#c7d2dc', '#ffc21a', '#8a5cff']
const PELLI = [[1.18, 1.2, 1.24], [1.18, 1.2, 1.24], [1.12, 1.1, 1.1], [1.25, 1.3, 1.36], [1, 0.93, 0.88], [0.78, 0.66, 0.58], [1.15, 1.17, 1.2], [0.5, 0.4, 0.34]]
const CAPELLI = ['#3a2416', '#8a5a2b', '#1a1512', '#b29b76', '#6e2d17', '#4a3426'], SCURI = ['#1a1512', '#241813', '#2e1d14'] // chi ha la pelle scura ha i capelli scuri
const PELLE = new Map()
const pelle = (k) => { let c = PELLE.get(k); if (!c) PELLE.set(k, (c = new THREE.Color().setRGB(...k))); return c }
const scegli = (l, n) => l[Math.floor(caso(n) * l.length) % l.length]
const ZAINI_GENTE = [['#243444', '#e8791a', '#ffb02e'], ['#2f4a38', '#c9a24a', '#ff7a1a'], ['#1f7fae', '#dfe8ee', '#ffd23a'], ['#23262e', '#6a3cb0', '#3fe0c8'], ['#d9a21c', '#20242b', '#d8431c'], ['#8f1a20', '#2a2e35', '#f4f6f8'], ['#4a5058', '#23272d', '#8fcf2a'], ['#1d6a63', '#0f3b3a', '#ffb02e']] // sacco, tasca, dettagli
const VESTITI = new Map()
/** Chi è la persona numero i: corporatura, colori, fantasia, viso. Sempre la stessa per lo stesso numero. */
/** Lo stesso vestito su una corporatura scelta da altri: gli sci da bambino vanno solo ai bambini. */
const vestitoPer = (i, corpo) => { const P = vestito(i), b = !!CORPI[corpo].bimbo; return b === !!CORPI[P.corpo].bimbo ? P : { ...P, attrezzi: sceltaGente(i, b) } }
export function vestito(i) {
  let v = VESTITI.get(i)
  if (v) return v
  const n = ((i % 997) + 997) % 997, k = Math.floor(caso(n * 3.1 + 0.7) * 16), corpo0 = Math.floor(caso(n * 7.7 + 2.3) * 8), donna = CORPI[corpo0].donna
  const corpo = !donna && !CORPI[corpo0].bimbo && caso(n * 13.3 + 5) < 0.36 ? 8 + (n % 2) : corpo0 // uno su quattro, più o meno, è venuto con la tavola
  const giacca = GIACCHE[(n * 7 + 3) % GIACCHE.length], secondo = SECONDI[(n * 7 + 3 + (caso(n + 9) < 0.3 ? 5 : 0)) % SECONDI.length]
  v = {
    corpo, giacca, secondo, terzo: caso(n + 31) < 0.5 ? '#f4f6f8' : '#14181f', fantasia: CORPI[corpo].piuma ? (n % 3 ? 0 : 1) : Math.floor(caso(n * 5.3 + 4) * 7), stampa: caso(n * 9.7 + 21) < 0.5, calzone: taglioCalzoni(n),
    pantaloni: scegli(PANTALONI, n * 2.9 + 1), casco: caso(n + 5) < 0.3 ? giacca : scegli(CASCHI, n * 4.1), rigaCasco: scegli(CASCHI, n * 5.7 + 2), terzoCasco: scegli(CASCHI, n * 8.9 + 4), lente: scegli(LENTI, n * 6.7), guanti: scegli(['#1b1e24', '#1b1e24', '#3c424c', '#e8ebee', giacca], n * 8.3),
    attrezzi: sceltaGente(n, CORPI[corpo].bimbo), capelli: scegli(scegli(PELLI, n * 3.9 + 6)[0] < .9 ? SCURI : CAPELLI, n * 1.7 + 8), pelle: scegli(PELLI, n * 3.9 + 6), viso: donna ? 2 : scegli([0, 1, 3, 0, 1], n * 2.3), posa: Math.floor(caso(n * 11.3 + 1) * 12),
  }
  VESTITI.set(i, v)
  return v
}
const COLORI = new Map()
const colore = (hex) => { let c = COLORI.get(hex); if (!c) COLORI.set(hex, (c = new THREE.Color(hex))); return c }
const scuro = (hex, k) => { const chiave = hex + k; let c = COLORI.get(chiave); if (!c) COLORI.set(chiave, (c = new THREE.Color(hex).multiplyScalar(k))); return c }
/** La stoffa antitaglio in fondo ai calzoni: quella di src/tute-tessuto.js. */
const ghetta = (hex) => { const chiave = 'g' + hex; let c = COLORI.get(chiave); if (!c) COLORI.set(chiave, (c = new THREE.Color().setRGB(.029, .033, .042).lerp(new THREE.Color(hex), .12))); return c }
/** Il colore di una zona sulla figura lontana: la media di quello che il corpo vero ha lì (colori-lontani.js). */
function tintaLontana(P, zona) {
  const parte = zona >> 6, k = zona & 63; if (P.divisa || !(P.fantasia >= 0 && P.fantasia < 7)) return tinta(P, zona)
  if (parte === PARTE.busto || parte === PARTE.braccio) return giaccaLontana(P.fantasia, parte === PARTE.busto ? k : 12 + k, [colore(P.giacca), colore(P.secondo), colore(P.terzo)], new THREE.Color())
  if (parte === PARTE.imbottito) { const q = k & 31, t = q >= 9 && q <= 11 ? q - 4 : q; if (t <= 4) return tintaLontana(P, Z('braccio', t)) }
  if (parte === PARTE.scarpa && k > 0 && k < 4) return colore(k === 3 ? P.giacca : SCARPONE[k])
  return tinta(P, zona)
}
/** Il colore di una zona per quella persona. */
function tinta(P, zona) {
  const parte = zona >> 6, k = zona & 63, A = P.giacca, B = P.secondo, f = P.fantasia
  const D = P.divisa?.(parte, k); if (D) return colore(D)
  if (parte === PARTE.scarpa || parte === PARTE.sci || parte === PARTE.tavola || (parte === PARTE.bastone && !k)) return colore(coloriGente(P.attrezzi, parte === PARTE.scarpa ? 'scarpa' : parte === PARTE.sci ? 'sci' : parte === PARTE.tavola ? 'tavola' : 'bastone', k))
  switch (parte) {
    case PARTE.busto: {
      const banda = k >> 1, fianco = k & 1
      if (banda === 0) return f === 4 ? colore(B) : scuro(A, 0.55)
      if (f === 1) return colore(banda === 5 ? B : banda === 4 ? P.terzo : A) // carré
      if (f === 2) return colore(banda === 2 ? B : banda === 3 && !fianco ? P.terzo : A) // fascia sul petto
      if (f === 3) return colore(fianco && banda < 5 ? B : banda === 5 ? B : A) // fianchi
      if (f === 4) return colore(banda <= 2 ? B : A) // metà e metà
      if (f === 5) return colore(banda <= 1 ? B : banda === 2 ? P.terzo : A) // tre colori
      if (f === 6) return colore(banda === 4 ? P.terzo : A) // tinta unita col filetto
      return colore(A)
    }
    case PARTE.braccio:
      if (k === 4) return scuro(f === 1 || f === 3 ? B : A, 0.5)
      return colore((f === 1 || f === 3) && k === 0 ? B : f === 2 && k === 1 ? B : f === 4 && k === 3 ? B : f === 5 && k === 1 ? P.terzo : f === 6 && k === 1 ? P.terzo : A)
    case PARTE.gamba: { const banda = k >> 1, fuori = k & 1, T = P.calzone; if (fuori && banda < 3 && (T === 1 || T === 5)) return colore(accentoCalzoni(P)); if (T === 4 && banda > 1 && !(banda === 3 && !fuori)) return scuro(P.pantaloni, 0.55); return banda === 3 ? (fuori ? colore(P.pantaloni) : ghetta(P.pantaloni)) : banda === 1 ? scuro(P.pantaloni, 0.82) : colore(P.pantaloni) } // tono su tono, come i calzoni cuciti di chi è vicino
    case PARTE.viso: return pelle(P.pelle)
    case PARTE.collo: return scuro(f === 1 || f === 3 ? B : A, 0.72)
    case PARTE.casco: return k === 2 ? colore('#1a1d22') : k === 4 ? colore('#07080a') : k === 5 ? colore('#c9ced4') : k === 1 ? colore(P.rigaCasco !== P.casco ? P.rigaCasco : P.casco === '#eef1f4' ? A : '#eef1f4') : k === 3 ? colore(P.terzoCasco) : colore(P.casco)
    case PARTE.maschera: return k === 0 ? colore(P.lente) : k === 1 ? colore('#17191e') : k === 2 ? colore('#23272e') : colore(B)
    case PARTE.berretto: return colore(k === 0 ? (A === P.casco ? B : P.casco) : k === 1 ? B : P.terzo)
    case PARTE.imbottito: {
      const zona = k & 31, t = zona >= 9 && zona <= 11 ? zona - 4 : zona
      if (t === 12) return scuro(P.secondo, .62)
      if (t <= 4) return tinta(P, Z('braccio', t))
      if (t === 5) return colore(P.guanti)
      if (t === 6) return scuro(P.guanti, .61)
      if (t === 7) return scuro(P.guanti, P.guanti === '#e8ebee' ? .86 : 1.65)
      if (t === 8) return colore(P.secondo)
      if (t === 13) return scuro(A, .48)
      if (t === 14) return colore('#1a1b22')
      return colore('#a8acb0')
    }
    case PARTE.guanto: return k === 1 ? scuro(P.guanti, 0.6) : colore(P.guanti)
    case PARTE.bastone: return colore('#16191e')
    case PARTE.capelli: return k ? scuro(P.capelli, .60 + .18 * k) : colore(P.capelli)
    case PARTE.sciarpa: return colore(P.posa % 2 ? '#1b1f26' : B)
    case PARTE.zaino: { const c = ZAINI_GENTE[(P.posa * 5 + P.corpo * 3 + P.fantasia) % ZAINI_GENTE.length]; return colore(k === 2 ? '#16191e' : c[k === 3 ? 2 : k]) }
    case PARTE.tazza: return colore(P.posa % 2 ? '#f4f2ec' : '#b8202a')
    case PARTE.birra: return colore('#d98a0b')
    case PARTE.boccale: return colore(k ? '#dfe6ee' : '#fff6e0')
  }
  return colore('#ffffff')
}

/** La forma di una posa per una corporatura: la geometria senza colori, con le zone. */
/** I punti di una mossa (mani, gomiti, piedi, sci…) senza farne la maglia: li usa chi ha un corpo con le ossa (corpo-vero.js). */
function giunti(posa) { const p = typeof posa === 'function' ? posa() : posa, J = scheletro(p); p.prima?.(J); p.rifinisci?.(J); return J }
function costruisci(posa, C, lod) {
  const p = typeof posa === 'function' ? posa() : posa
  if (C.bimbo) { // i bambini si fanno più piccoli alla fine: sulle panche però il sedere sta alla quota delle panche
    if (p.seduto) { const su = p.seduto / 0.73 - p.seduto; p.anca.y += su; p.piedi.forEach((f) => (f.p.y += su * 0.45)); p.braccia.forEach((b) => b.m && (b.m.y += su)) }
  }
  const J = scheletro(p)
  if (p.prima) { p.prima(J) }
  p.rifinisci?.(J)
  if (J.spalla && !p.sciFuori) portaInSpalla(J, formaDi(C), piega2, BRACCIO, AVAMBRACCIO)
  const B = nuovoBanco(); figura(B, J, C, lod)
  if (C.bimbo) for (let i = 0; i < B.P.length; i++) B.P[i] *= 0.73
  return B
}
function geometria(B) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(B.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.U, 2)); g.setAttribute('lucido', new THREE.Float32BufferAttribute(B.L, 1))
  g.setIndex(B.I); g.userData.zone = B.Z
  return g
}
/** Di quanto si spostano i disegni di sci e tavola, dal primo a quelli di P. */
const spostaDisegni = (P) => [[PRIMA_SCI, P.attrezzi.sci], [PRIMA_TAVOLA, P.attrezzi.tavola]].map(([a, id]) => { const b = cella(id); return new THREE.Vector2((b.x - a.x) / LATO, (a.y - b.y) / ALTO) })
/** La stessa forma vestita da P: cambiano solo i colori (e il riquadro del viso). */
function vesti(da, P) {
  const g = new THREE.BufferGeometry(), Zs = da.userData.zone, C = new Float32Array(Zs.length * 3)
  g.setIndex(da.index); for (const n of ['position', 'normal', 'uv', 'lucido']) g.setAttribute(n, da.attributes[n])
  { const uv = da.attributes.uv.clone(), L = da.attributes.lucido, [a, b] = spostaDisegni(P); g.setAttribute('uv', uv) // il viso e i disegni di sci e tavola sono i suoi
    for (let i = 0; i < Zs.length; i++) { const l = L.getX(i), q = l > 1.22 && l < 1.28 ? a : l > 1.28 && l < 1.35 ? b : null; if (q) uv.setXY(i, uv.getX(i) + q.x, uv.getY(i) + q.y); else if (P.viso && Zs[i] >> 6 === PARTE.viso) uv.setX(i, uv.getX(i) + P.viso * 0.25) } }
  for (let i = 0; i < Zs.length; i++) { const c = tinta(P, Zs[i]); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.userData.zone = Zs
  return g
}

/** I fotogrammi della caduta di chi viene centrato, in secondi. */
export const CADUTA_ALTRI = [0.2, 0.55, 1.05, 1.6, 2.05, 2.55]
/** Le altre cadute, in fondo alle mosse di chi scia: [secondi, come]. Tre fotogrammi in avanti e due di schiena. */
const DI_FACCIA = { modo: 'faccia', rialzo: 'ginocchio', sci: [1], asta: [0], seme: 0.31, v0: 9 }, DI_SCHIENA = { modo: 'botta', rialzo: 'dondolo', sci: [], asta: [1], seme: 0.62, v0: 9 }
export const ALTRE_CADUTE = [[0.4, DI_FACCIA], [0.95, DI_FACCIA], [1.7, DI_FACCIA], [0.42, DI_SCHIENA], [0.9, DI_SCHIENA]]
const SPORT = { piega: 42, avanti: 17 }
/** Le mosse di chi scia: curva a destra, a sinistra, più raccolto, la caduta, la protesta (due), il puntale a sinistra e a destra. */
const mosseSci = () => [
  () => posaSci(SPORT), () => posaSci({ spigolo: 34, piega: 52, avanti: 22 }), () => posaSci({ spigolo: -34, piega: 52, avanti: 22 }), () => posaSci({ piega: 78, avanti: 46, braccia: [[0.3, -0.7, 0.64], [-0.2, 0.1, 0.97]] }),
  ...CADUTA_ALTRI.map((t) => () => cadutaSci(t)), () => protesta([[-0.5, 0.45, 0.74], [0.1, 1, 0.15]]), () => protesta([[-0.62, 0.3, 0.72], [0.45, 0.75, 0.48]]),
  () => posaSci({ piega: 42, avanti: 17, punta: 0 }), () => posaSci({ piega: 42, avanti: 17, punta: 1 }), () => spazzaneve(),
  // 14-15 la conduzione dell'esperto: tanto angolo, molto giù; 16 la distensione fra una curva e l'altra
  () => posaSci({ spigolo: 50, piega: 70, avanti: 32, braccia: [[0.54, -0.66, 0.5], [0.14, 0.02, 1]] }), () => posaSci({ spigolo: -50, piega: 70, avanti: 32, braccia: [[0.54, -0.66, 0.5], [0.14, 0.02, 1]] }),
  () => posaSci({ piega: 26, avanti: 13, braccia: [[0.42, -0.82, 0.4], [0.05, -0.24, 0.97]] }),
  // 17-18 il busto girato a destra e a sinistra (contro-rotazione), 19-20 lo spazzaneve che gira, 21-22 la frenata a sci di traverso
  () => posaSci({ ...SPORT, torsione: -30 }), () => posaSci({ ...SPORT, torsione: 30 }), () => spazzaneve(1), () => spazzaneve(-1),
  () => frenata(1), () => frenata(-1),
  ...ALTRE_CADUTE.map((q) => () => cadutaSci(...q)), // 23-27, sempre in fondo
]
/** La frenata «da hockey»: lamine piantate (lean verso destra se s = 1), giù col sedere, il busto che guarda dove si andava. */
const frenata = (s) => posaSci({ spigolo: 40 * s, piega: 76, avanti: 30, torsione: 34 * s, braccia: [[0.8, -0.42, 0.44], [0.26, 0.06, 0.96]] })
/** La «pizza» del principiante: code larghe, punte vicine, busto un po' rigido e braccia avanti.
 *  `gira` (+1 a destra, −1 a sinistra): per girare si mette il peso sullo sci di fuori, con tutto il busto. */
function spazzaneve(gira = 0) {
  const p = posaSci({ piega: 44, avanti: 22, braccia: [[0.55, -0.66 + Math.abs(gira) * 0.06, 0.5], [0.15, -0.05, 1]] })
  p.piedi.forEach((f, i) => { f.p.x = lato(i) * 0.31; f.p.z = gira ? lato(i) * gira * -0.03 : 0; f.q = euler(0, -lato(i) * 0.3, lato(i) * (0.14 + (lato(i) * gira > 0 ? 0.1 : -0.05) * Math.abs(gira))) })
  p.anca.y -= 0.03; p.anca.x += gira * 0.09 // il peso va sul piede di fuori (+x è il suo sinistro)
  Object.assign(p, inclina(22, -gira * 11, gira * -8))
  return p
}
const protesta = (d) => ({
  ...posaSci({ piega: 10, avanti: 10 }), braccia: [mano(0, 0.19, 1.05, 0.03, [1, 0.1, -0.5]), { d: d.map((a) => V(a[0], a[1], a[2])) }],
  rifinisci: (J) => { J.sci = J.piedi.map((f) => ({ p: f.p.clone().setY(0), q: f.q })); J.bastoni = impugnati(J, [(i) => V(0.25, -0.85, -0.45), (i) => V(-0.2, 0.85, -0.45)]) },
})
const PUNTE = () => dirs([[0.66, -0.72, 0.2], [0.55, -0.62, 0.56]], [[0.6, -0.78, 0.1], [0.3, -0.7, 0.65]])
const TALLONI = () => dirs([[0.66, -0.3, 0.68], [0.36, -0.06, 0.93]], [[0.45, -0.5, 0.74], [0.1, -0.22, 0.97]])
const mosseTavola = () => [
  () => posaTavola({}), () => posaTavola({ taglio: 30, piega: 56, avanti: 10, braccia: PUNTE() }), () => posaTavola({ taglio: -30, piega: 68, avanti: 36, braccia: TALLONI() }), () => posaTavola({ piega: 82, avanti: 34 }),
  ...CADUTA_ALTRI.map((_, n) => () => cadutaTavola(n)),
  () => posaTavola({ piega: 14, avanti: 8, braccia: [mano(0, 0.19, 1.05, 0.03), { d: [V(-0.5, 0.45, 0.74), V(0.1, 1, 0.15)] }] }),
  () => posaTavola({ piega: 14, avanti: 8, braccia: [mano(0, 0.19, 1.05, 0.03), { d: [V(-0.62, 0.3, 0.72), V(0.45, 0.75, 0.48)] }] }),
  () => posaTavola({}), () => posaTavola({}), () => posaTavola({ piega: 40, avanti: 16 }),
  () => posaTavola({ taglio: 46, piega: 62, avanti: 10, braccia: PUNTE() }), () => posaTavola({ taglio: -46, piega: 74, avanti: 42, braccia: TALLONI() }), () => posaTavola({ piega: 30, avanti: 14 }),
  () => posaTavola({}), () => posaTavola({}), () => posaTavola({}), () => posaTavola({}),
  () => posaTavola({ taglio: 48, piega: 68, avanti: 16 }), () => posaTavola({ taglio: -48, piega: 76, avanti: 40 }),
  ...ALTRE_CADUTE.map((_, n) => () => cadutaTavola(6 + n)),
]

// ───────── Chi sta fermo a bordo pista, sci ai piedi. L'ordine è quello di FERMO.
export const FERMO = { in: 0, appoggiato: 1, sinistra: 2, destra: 3, parla: 4, indica: 5, allaccia: 6, seduto: 7, spinta: 8, saluta: 9, pesoS: 10, pesoD: 11, frenaD: 12, frenaS: 13, via: 14 }
/** Tavola allacciata solo al piede davanti, girata di `giro` rispetto alla marcia; l'attacco dietro resta vuoto. */
const unPiede = (p, giro) => ({ ...p, rifinisci: (J) => { const f = J.piedi[0], q = euler(0, giro, 0); J.tavola = { q, libero: 1, p: f.p.clone().add(V(0, -SUOLA, 0)).sub(V(0, 0, PIEDI_TAVOLA).applyQuaternion(q)) } } })
const conSci = (J) => (J.sci = J.piedi.map((f) => ({ p: f.p.clone().add(V(0, -SUOLA, 0).applyQuaternion(f.q)), q: f.q })))
const piediSci = () => [0, 1].map((i) => ({ p: V(lato(i) * 0.14, SUOLA + 0.012, i ? 0.02 : -0.02), q: euler(0, lato(i) * 0.03, 0), sci: true }))
/** Braccio destro dato per direzioni (x negativo = in fuori), il sinistro tiene il bastone piantato. */
function fermoSci({ avanti = 7, fianco = 0, anca = [0, 0.95, -0.03], mani = null, destra = null, testa = [0, 0, 0], bastoni = [0.36, 0.34] }) {
  const br = mani ?? [mano(0, 0.3, 1.01, 0.22), destra ?? mano(1, 0.3, 1.01, 0.22)]
  return {
    ...inclina(avanti, fianco), anca: V(...anca), piedi: piediSci(), ginocchia: [V(0.06, 0, 1), V(-0.06, 0, 1)], braccia: br, testa, senzaZaino: false,
    rifinisci: (J) => {
      conSci(J); J.bastoni = piantati(J, ...bastoni)
      if (destra) J.bastoni[1] = { p: J.mani[1].clone(), d: V(-0.12, -1, 0.1) } // il bastone penzola dalla mano che gesticola
    },
  }
}
const mosseFermo = () => [
  () => fermoSci({}),
  () => fermoSci({ avanti: 30, anca: [0, 0.88, -0.14], mani: [mano(0, 0.1, 1.08, 0.42, [1, -0.6, -0.2]), mano(1, 0.1, 1.08, 0.42, [1, -0.6, -0.2])], testa: [-0.25, 0, 0], bastoni: [0.22, 0.62] }),
  () => fermoSci({ testa: [0, 1.05, 0] }),
  () => fermoSci({ testa: [-0.05, -1.05, 0] }),
  () => fermoSci({ destra: { d: [V(-0.4, -0.66, 0.62), V(0.1, 0.36, 0.93)] }, testa: [0.06, 0.25, 0.1] }),
  () => fermoSci({ avanti: 3, destra: { d: [V(-0.5, 0.18, 0.85), V(-0.1, 0.42, 0.9)] }, testa: [-0.12, -0.3, 0] }),
  () => ({
    ...inclina(58), anca: V(0, 0.66, -0.3), piedi: piediSci(), ginocchia: [V(0.3, 0, 1), V(-0.3, 0, 1)], braccia: [mano(0, 0.17, 0.4, 0.2, [1, 0, -0.3]), mano(1, 0.1, 0.34, 0.16, [1, 0, -0.3])], testa: [0.25, 0, 0],
    rifinisci: (J) => { conSci(J); J.bastoni = [0, 1].map((i) => ({ p: V(lato(i) * (0.46 + i * 0.1), 0.05, 0.55), d: V(lato(i) * 0.04, 0, -1) })) },
  }),
  () => ({
    ...inclina(-24), anca: V(0, 0.16, -0.46), piedi: [0, 1].map((i) => ({ p: V(lato(i) * 0.2, SUOLA + 0.012, 0.32 + i * 0.09), q: euler(0, lato(i) * 0.12, 0), sci: true })), ginocchia: [V(0.12, 1, 0.25), V(-0.12, 1, 0.25)],
    braccia: [mano(0, 0.33, 0.1, -0.6, [1, 0.4, -0.3]), mano(1, 0.24, 0.62, 0.0, [1, -0.6, -0.2])], testa: [0.05, -0.2, 0.12],
    rifinisci: (J) => { conSci(J); J.bastoni = [0, 1].map((i) => ({ p: V(lato(i) * (0.55 + i * 0.12), 0.05, -0.5 + i * 0.2), d: V(lato(i) * 0.1, 0, 1) })) },
  }),
  () => ({
    ...inclina(46), anca: V(0, 0.84, -0.1), piedi: piediSci(), ginocchia: [V(0.06, 0, 1), V(-0.06, 0, 1)], braccia: [mano(0, 0.24, 0.74, -0.14, [0.4, 0.2, -1]), mano(1, 0.24, 0.74, -0.14, [0.4, 0.2, -1])], testa: [-0.42, 0, 0],
    rifinisci: (J) => { conSci(J); J.bastoni = piantati(J, 0.32, -0.95) },
  }),
  () => fermoSci({ destra: { d: [V(-0.75, 0.62, 0.22), V(0.12, 1, 0.12)] }, testa: [-0.05, -0.15, -0.08] }),
  () => fermoSci({ anca: [0.085, 0.93, -0.03], fianco: 5, testa: [0.02, 0.12, -0.05] }), () => fermoSci({ anca: [-0.085, 0.93, -0.03], fianco: -5, testa: [0.02, -0.12, 0.05] }),
  () => frenata(1), () => frenata(-1), () => posaSci(SPORT),
]
/** Lo stesso per chi ha la tavola: in piedi di traverso, oppure seduto nella neve con la tavola davanti. */
function fermoTavola({ avanti = 6, anca = [0, 0.95, 0], braccia = null, testa = [0, 0, 0] }) {
  const q = euler(0, -Math.PI / 2, 0), f = (i) => ({ p: V(lato(i) * 0.27, SUOLA + 0.012, 0), q: euler(0, lato(i) * 0.15, 0), sci: true })
  return { ...inclina(avanti), anca: V(...anca), piedi: [f(0), f(1)], ginocchia: [V(0.2, 0, 1), V(-0.2, 0, 1)], braccia: braccia ?? dirs([[0.24, -0.97, 0.04], [0.1, -0.95, 0.3]]), testa, rifinisci: (J) => (J.tavola = { p: V(0, 0.002, 0), q }) }
}
function sedutoTavola({ avanti = -6, braccia = null, testa = [0, 0, 0] }) {
  const incl = euler(-0.42, 0, 0)
  return {
    ...inclina(avanti), anca: V(0, 0.17, -0.36), piedi: [0, 1].map((i) => ({ p: V(lato(i) * 0.27, 0.22, 0.3), q: incl.clone().multiply(euler(0, lato(i) * 0.15, 0)), sci: true })),
    ginocchia: [V(0.25, 1, 0.2), V(-0.25, 1, 0.2)], braccia: braccia ?? [mano(0, 0.3, 0.1, -0.56, [1, 0.4, -0.3]), mano(1, 0.3, 0.1, -0.56, [1, 0.4, -0.3])], testa, senzaZaino: false,
    rifinisci: (J) => (J.tavola = { p: V(0, 0.13, 0.33), q: incl.clone().multiply(euler(0, -Math.PI / 2, 0)) }),
  }
}
const mosseFermoTavola = () => [
  () => fermoTavola({}),
  () => sedutoTavola({ avanti: 12, braccia: [mano(0, 0.2, 0.62, 0.05), mano(1, 0.2, 0.62, 0.05)] }),
  () => fermoTavola({ testa: [0, 1.05, 0] }),
  () => fermoTavola({ testa: [0, -1.05, 0] }),
  () => fermoTavola({ braccia: [mano(0, 0.26, 0.92, 0.08), { d: [V(-0.4, -0.66, 0.62), V(0.1, 0.36, 0.93)] }], testa: [0.06, 0.2, 0.1] }),
  () => fermoTavola({ braccia: [mano(0, 0.26, 0.92, 0.08), { d: [V(-0.5, 0.18, 0.85), V(-0.1, 0.42, 0.9)] }], testa: [-0.12, -0.3, 0] }),
  () => allaccioTavola({ V, inclina, euler, mano, SUOLA, PIEDI_TAVOLA }),
  () => sedutoTavola({ testa: [0, -0.35, 0.1] }),
  () => fermoTavola({ avanti: 28, anca: [0, 0.82, -0.12], braccia: dirs([[0.6, -0.7, 0.3], [0.4, -0.5, 0.75]]) }),
  () => fermoTavola({ braccia: [mano(0, 0.26, 0.92, 0.08), { d: [V(-0.75, 0.62, 0.22), V(0.12, 1, 0.12)] }] }),
  () => fermoTavola({ anca: [0.1, 0.92, 0], testa: [0, 0.2, 0] }), () => fermoTavola({ anca: [-0.1, 0.92, 0], testa: [0, -0.2, 0] }),
  () => posaTavola({ taglio: 48, piega: 68, avanti: 16 }), () => posaTavola({ taglio: -48, piega: 76, avanti: 40 }), () => posaTavola({}),
]

// ───────── A piedi con gli scarponi: passo corto, caviglia bloccata. Sei fotogrammi del ciclo più quello da fermo.
export const PASSO = 0.96 // metri percorsi in un ciclo: chi cammina avanza di questo e il piede a terra non scivola
const A = PASSO / 4
function posaPasso(k, conGliSci) {
  const morbido = conGliSci === 'tavola' // con gli scarponi da tavola la caviglia lavora: passo normale, che rulla dal tallone alla punta; con quelli da sci è rigido e pesante
  const piedi = [0, 1].map((i) => {
    const u = k === null ? 0 : (k + i * 0.5) % 1, v = u * 2 - 1
    const [z, y, punta] = k === null ? [i ? 0.03 : -0.01, 0, 0] : u < 0.5 ? [A - 4 * A * u, 0, u > 0.34 ? (morbido ? 0.34 : 0.13) : u < 0.01 ? (morbido ? -0.26 : -0.1) : 0] : [-A + 2 * A * v, Math.sin(Math.PI * v) * (morbido ? 0.1 : 0.12), (morbido ? 0.46 : 0.2) * Math.cos(Math.PI * v)]
    return piede(lato(i) * 0.11, SUOLA + y + Math.max(0, punta) * 0.07, z, lato(i) * 0.09, punta)
  })
  const s = k === null ? 0 : Math.sin(2 * Math.PI * k), z0 = piedi[0].p.z
  const base = { ...inclina(k === null ? 4 : morbido ? 6 : 12, -s * (morbido ? 2 : 5), -z0 * 16), anca: V(s * (morbido ? 0.026 : 0.048), (morbido ? 0.925 : 0.905) + Math.abs(s) * 0.028, 0), piedi, ginocchia: [V(0.05, 0, 1), V(-0.05, 0, 1)], senzaZaino: conGliSci, testa: [0, 0, 0] }
  if (morbido) return { // la tavola sotto il braccio destro, solette verso il fianco
    ...base, senzaZaino: true, braccia: [{ d: [V(0.2, -0.96, -z0 * 1.5), V(0.03, -0.9, 0.3 - z0 * 1.5)] }, mano(1, 0.33, 0.84, 0.06, [1, 0.1, -0.7])],
    rifinisci: (J) => { J.tavola = { p: V(-0.255, 0.97, 0.02 + z0 * 0.1), q: euler(-0.12, 0.04, Math.PI / 2 - 0.1), inMano: true } },
  }
  if (!conGliSci) return { ...base, braccia: [0, 1].map((i) => { const a = -lato(i) * z0 * 1.5; return { d: [V(lato(i) * 0.2, -0.96, a), V(lato(i) * 0.03, -0.9, a + 0.3)] } }) }
  return {
    ...base, braccia: [mano(0, 0.25, 0.9, 0.08 - z0 * 0.5), mano(1, 0.2, 1.37, 0.27, [0.7, -1, 0.3])],
    rifinisci: (J) => { J.bastoni = impugnati(J, [() => V(0.06, -0.98, 0.1 - z0 * 0.6), null]); J.spalla = { p: V(-0.2, J.petto.y + 0.09, J.petto.z + 0.08), q: euler(0.22, -0.04, 0) } },
  }
}
const mossePasso = (conGliSci) => [...[0, 1, 2, 3, 4, 5].map((n) => () => posaPasso(n / 6, conGliSci)), () => posaPasso(null, conGliSci)]
/** Chi va e viene a piedi: due con gli sci in spalla, due a mani libere. */
export const CAMMINATORI = [{ corpo: 0, chi: 17, sci: true }, { corpo: 2, chi: 33, sci: false }, { corpo: 4, chi: 48, sci: true }, { corpo: 5, chi: 71, sci: false }]

// ───────── Colori per persona senza copiare la maglia: in GPU le mosse sono una texture per geometria, quindi la geometria
// è una per corporatura e i colori arrivano da una tavolozza nel materiale (uno a persona, tutti con lo stesso programma).
CAMMINATORI.push({ corpo: 8, chi: 12, sci: 'tavola' }) // e uno con la tavola sotto il braccio
const ZONE = [['busto', 12], ['braccio', 5], ['gamba', 8], ['viso', 1], ['casco', 6], ['maschera', 4], ['berretto', 3], ['guanto', 2], ['scarpa', 2], ['sci', 3], ['bastone', 2], ['capelli', 1], ['sciarpa', 1], ['zaino', 4], ['tazza', 1], ['tavola', 3], ['collo', 1], ['boccale', 2], ['birra', 1]]
  .flatMap(([parte, n]) => Array.from({ length: n }, (_, k) => Z(parte, k)))
// Conserva la numerazione delle tinte esistenti, comprese le geometrie
// condivise tra scia, sosta, guida e reazioni. Finiture di coloriGente.
for (let k=2; k<10; k++) ZONE.push(Z('scarpa',k))
ZONE.push(Z('sci',3), Z('tavola',3))
const INDICE = new Map(ZONE.map((z, i) => [z, i])), tinteAttuali = new WeakSet()
/** Aggiunge alla geometria (una volta) l'indice di tavolozza di ogni vertice. */
function indicizza(g) {
  // Le maglie già indicizzate con la vecchia tavolozza hanno anche lo
  // zero del busto sulle leve. Si rigenera il solo attributo alla prima visita.
  if (!tinteAttuali.has(g.attributes.tinta)) {
    const t = new THREE.Float32BufferAttribute(Array.from(g.userData.zone, z => INDICE.get(z) ?? 0), 1)
    g.setAttribute('tinta',t)
    tinteAttuali.add(t)
  }
  return g
}
function materialePersona(P) {
  const m = new THREE.MeshStandardMaterial({ map: mappa, roughness: 0.74, side: THREE.DoubleSide })
  const uTinte = { value: ZONE.map((z) => tintaLontana(P, z)) }, uViso = { value: (P.viso ?? 0) * 0.25 }, uDisegni = { value: spostaDisegni(P) }, ferite = m.userData.sangue = nuoveFerite() // src/ferite.js
  m.userData.uViso = uViso // chi da vicino ha la barba la tiene anche da lontano: corpi-pista.js
  m.onBeforeCompile = (s) => {
    preparaSagoma(s)
    s.uniforms.uFiletto = { value: colore(P.fantasia === 0 || P.divisa ? P.giacca : P.fantasia === 3 ? P.secondo : P.terzo) }
    s.uniforms.uTinte = uTinte; s.uniforms.uViso = uViso; s.uniforms.uDisegni = uDisegni
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float tinta; uniform vec3 uTinte[${ZONE.length}]; uniform float uViso; uniform vec2 uDisegni[2]; varying vec3 vTinta, vRiposo;`)
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n if (lucido < -0.5) vMapUv.x += uViso; else if (lucido > 1.22 && lucido < 1.28) vMapUv += uDisegni[0]; else if (lucido > 1.28 && lucido < 1.35) vMapUv += uDisegni[1];\n#endif')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTinta = uTinte[int(tinta + 0.5)]; vRiposo = position;')
    insanguinabile(s, ferite, 'vRiposo') // prima della tinta, che così resta sotto la macchia
    stoffaSagoma(s, true)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uFiletto; varying vec3 vTinta, vRiposo;').replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb *= vTinta;
      if (vL>.24 && vL<.26) {
        diffuseColor.rgb = mix(diffuseColor.rgb, uFiletto, opacity - diffuseColor.a);
        diffuseColor.a = opacity;
      }`)
  }
  // Come il corpo con scheletro, la figura animata conserva la neve
  // meteorologica sul vestito ma non la brina statica ai piedi dei muri.
  m.userData.insieme = [1, 0]
  m.customProgramCacheKey = () => 'gente-tavolozza-8-mosso'
  return m
}

// ───────── La festa dopo lo sci: in piedi con gli scarponi, ai tavoli, sul palco. L'ordine è quello di FESTA.
export const FESTA = { balloA: 0, balloB: 1, hey: 2, mani: 3, brindisi: 4, sorso: 5, calmo: 6, seduto: 7, mangia: 8, alza: 9, piegato: 10, dj: 11, fisaA: 12, fisaB: 13 }
const inFesta = ({ avanti = 4, fianco = 0, anca = [0, 0.95, 0], piedi = 0.17, braccia, testa = [0, 0, 0], sorso = 0 }) => ({
  ...inclina(avanti, fianco), anca: V(...anca), piedi: [piede(piedi, SUOLA, 0.02, 0.22), piede(-piedi, SUOLA, -0.02, -0.22)], ginocchia: [V(0.22, 0, 1), V(-0.22, 0, 1)], braccia, testa, senzaZaino: true, rifinisci: (J) => (J.sorso = sorso),
})
const aTavola = (avanti, braccia, testa, sorso = 0) => ({ ...seduta(0.66, avanti, braccia, testa), rifinisci: (J) => (J.sorso = sorso) })
const POSE_FESTA = [
  () => inFesta({ fianco: 7, anca: [0.06, 0.91, 0], braccia: [mano(0, 0.44, 1.56, 0.12, [1, -1, -0.2]), mano(1, 0.3, 1.14, 0.3)], testa: [0, 0.25, 0.12] }),
  () => inFesta({ fianco: -7, anca: [-0.07, 0.9, 0], braccia: [mano(0, 0.32, 1.1, 0.3), mano(1, 0.44, 1.6, 0.12, [1, -1, -0.2])], testa: [0, -0.25, -0.12] }),
  () => inFesta({ avanti: -6, anca: [0, 0.99, 0], braccia: [mano(0, 0.34, 1.86, 0.06, [1, 0, -0.3]), mano(1, 0.34, 1.86, 0.06, [1, 0, -0.3])], testa: [-0.22, 0, 0] }),
  () => inFesta({ avanti: 10, anca: [0, 0.88, -0.04], braccia: [mano(0, 0.04, 1.28, 0.4), mano(1, 0.04, 1.28, 0.4)], testa: [0.1, 0, 0] }),
  () => inFesta({ avanti: 0, braccia: [mano(0, 0.26, 0.94, 0.06), { d: [V(-0.3, 0.5, 0.8), V(0.12, 0.82, 0.55)] }], testa: [-0.12, 0.15, 0] }),
  () => inFesta({ avanti: -7, braccia: [mano(0, 0.26, 0.94, 0.02), mano(1, 0.06, 1.46, 0.23, [1, -0.5, 0])], testa: [-0.3, 0, 0], sorso: 0.95 }),
  () => inFesta({ braccia: [dirs(GIU)[0], mano(1, 0.2, 1.1, 0.26)], testa: [0, 0.2, 0.04] }),
  () => aTavola(8, [mano(0, 0.15, 0.845, 0.36, [1, -0.4, -0.5]), mano(1, 0.15, 0.89, 0.36, [1, -0.4, -0.5])], [0.04, 0.25, 0]),
  () => aTavola(17, [mano(0, 0.14, 0.845, 0.34, [1, -0.3, -0.5]), mano(1, 0.07, 1.24, 0.3, [1, -1, 0])], [0.18, -0.05, 0], 0.6),
  () => aTavola(-4, [mano(0, 0.15, 0.845, 0.34, [1, -0.3, -0.5]), { d: [V(-0.32, 0.4, 0.82), V(0.05, 0.88, 0.42)] }], [-0.14, 0.2, 0]),
  () => inFesta({ avanti: 62, anca: [0, 0.8, -0.2], piedi: 0.22, braccia: [mano(0, 0.21, 0.55, 0.14, [1, 0, -0.5]), mano(1, 0.21, 0.55, 0.14, [1, 0, -0.5])], testa: [0.45, 0, 0], sorso: -1 }),
  () => inFesta({ avanti: 17, anca: [0, 0.93, -0.03], braccia: [mano(0, 0.2, 1.08, 0.4), mano(1, 0.24, 1.1, 0.38)], testa: [0.14, 0.1, 0.08] }),
  () => inFesta({ avanti: -5, fianco: 5, braccia: [mano(0, 0.34, 1.14, 0.24, [1, -1, -0.2]), mano(1, 0.34, 1.14, 0.24, [1, -1, -0.2])], testa: [-0.05, 0.2, 0.12] }),
  () => inFesta({ avanti: -3, fianco: -5, braccia: [mano(0, 0.12, 1.15, 0.29, [1, -1, -0.2]), mano(1, 0.12, 1.15, 0.29, [1, -1, -0.2])], testa: [0, -0.2, -0.12] }),
]
/** La gente della festa: otto facce diverse, tutte adulte; `birra` = ha il boccale. */
export const FESTAIOLI = [
  { corpo: 0, chi: 3, birra: true }, { corpo: 2, chi: 11, birra: true }, { corpo: 4, chi: 26, birra: false }, { corpo: 5, chi: 40, birra: true },
  { corpo: 3, chi: 57, birra: true }, { corpo: 7, chi: 62, birra: false }, { corpo: 1, chi: 75, birra: true }, { corpo: 0, chi: 88, birra: false },
]
// chi scia: ogni tanto un bambino o uno con la tavola
const CORPO_PISTA = [0, 2, 1, 8, 5, 6, 4, 0, 2, 9, 1, 6, 5, 0]
// L'indice della giacca si ripete dopo 997 combinazioni, l'attrezzatura
// segue la persona e la taglia effettiva usata in attrezzi-gente.js.
export function panniPista(i, corpo = CORPO_PISTA[i % CORPO_PISTA.length]) {
  const indice = i * 5 + 2, P = vestito(indice), piccolo = !!CORPI[corpo].bimbo
  return indice < 997 && piccolo === !!CORPI[P.corpo].bimbo
    ? P : { ...P, attrezzi: sceltaGente(indice, piccolo) }
}

/** La maglia che si muove: `serie` = scia, fermo, festa (n di FESTAIOLI) o passo (n di CAMMINATORI). La chiama anche folla.worker.js. */
export function modella(serie, n, lod) {
  if (serie === 'portasci') {
    const p = vestito(n)
    return sciDelPasseggero(p.attrezzi.sci, formaDi(CORPI[p.corpo]), lod)
  }
  if (serie === 'rastrelliera') return costruisciRastrelliera(n)
  if (serie === 'fila-imbottita') {
    const P = vestito(n), corpo = CORPI[P.corpo].bimbo ? 0 : P.corpo
    const pose = (CORPI[corpo].tavola && POSE[lod + 'Tavola']) || POSE[lod]
    const posa = pose[P.posa % pose.length]()
    posa.pancaImbarco = lod === 'sospeso'
    const g = geometria(costruisci(posa, { ...CORPI[corpo], imbarco: 'seggiovia', variante: n }, 1))
    g.morphAttributes = { position: [], normal: [] }
    return g
  }
  if (serie === 'imbarco') {
    const p = vestito(n), seduto = POSE.cabina[p.posa % POSE.cabina.length](), posa = seduto.rifinisci, mosse = mossePasso(true).map(f => f())
    // A piedi i due bastoni si tengono nella stessa mano. Sulla panca gli sci sono esclusi dall'indice.
    if (giunti(seduto).bastoni[0]) for (const m of mosse) {
      const cammina = m.rifinisci
      m.rifinisci = J => { cammina(J); const b = J.bastoni[0]; J.bastoni[1] = { p: b.p.clone().add(V(0, 0, .035)), d: b.d.clone() } }
    }
    seduto.sciFuori = true // La coppia rimane nella maglia, ma sul sedile le braccia sono libere.
    seduto.rifinisci = J => { mosse[6].rifinisci(J); posa(J) }
    if (lod === 'vicino') {
      seduto.pancaImbarco = true
      return conMosse({ ...CORPI[p.corpo], imbarco: 'cabina', variante: n, sciPortato: p.attrezzi.sci }, [...mosse, seduto], 1)
    }
    return conMosse(CORPI[p.corpo], [...mosse, seduto], lod)
  }
  if (serie === 'guida') { const testa = [{ berretto: 'cappellino', maschera: 'occhiali' }, { berretto: 'fascia', capelli: 'lunghi', donna: true }, { berretto: 'marinaio' }, { berretto: 'fascia', capelli: 'coda', donna: true }][n] /* in macchina niente maschera da sci */, g = conMosse({ ...CORPI[n % 2 ? 7 : 3], zaino: false, maschera: null, capelli: null, ...testa }, [n < 2 ? () => seduta(0.66, -9, [mano(0, 0.15, 1.17, 0.36, [0.12, -1, -0.1]), mano(1, 0.15, 1.17, 0.36, [0.12, -1, -0.1])], [0.06, 0, 0]) : () => seduta(0.66, -12, [mano(0, 0.09, 0.8, 0.27, [0.2, -0.6, -0.6]), mano(1, 0.09, 0.8, 0.27, [0.2, -0.6, -0.6])], [0.04, 0.35, 0])], lod); return g } // al volante (0, 1) e accanto (2, 3): auto.js
  if (serie === 'festa') return conMosse({ ...CORPI[FESTAIOLI[n].corpo], zaino: false, boccale: FESTAIOLI[n].birra }, POSE_FESTA, lod)
  if (serie === 'passo') return conMosse({ ...CORPI[CAMMINATORI[n].corpo], zaino: !CAMMINATORI[n].sci && ['cresta', 'vetta', 'lampo'][n % 3] }, mossePasso(CAMMINATORI[n].sci), lod)
  const C = CORPI[n]
  return conMosse(C, serie === 'fermo' ? (C.tavola ? mosseFermoTavola() : mosseFermo()) : C.tavola ? mosseTavola() : mosseSci(), lod)
}
/** Chi le costruisce fuori dal filo principale (officina.js); senza, si fanno qui. */
let fuori = null
export const chiModella = (f) => { fuori = f }
/** Come modellata, ma se non c'è nessuno fuori (o si è guastato) torna niente: ci pensa chi chiede. */
export const altrove = async (...q) => { try { return fuori ? await fuori(...q) : null } catch (e) { console.warn('[folla]', e); return null } }
export const modellata = async (...q) => { try { if (fuori) return await fuori(...q) } catch (e) { console.warn('[folla]', e) } return modella(...q) }
// I vestiti da vicino hanno già la loro versione leggera in scena.
// Se il browser perde il worker non blocchiamo un fotogramma per rifarli.
export async function modellaSupplemento(...q) {
  if (fuori) return fuori(...q)
  return typeof window === 'undefined' ? modella(...q) : null
}
const prepara = (corpo, lod, fermo = false) => modellata(fermo ? 'fermo' : 'scia', corpo, lod)
/** La prima mossa fa la maglia, le altre diventano bersagli di deformazione. */
function conMosse(C, mosse, lod) { const f = conMosseAdagio(C, mosse, lod); let r; do r = f.next(); while (!r.done); return r.value }
/** Lo stesso, una mossa per volta: chi la chiama decide quando andare avanti. */
function* conMosseAdagio(C, mosse, lod) {
  const basi = geometria(costruisci(mosse[0], C, lod)), pos = [], nor = []
  for (let n = 1; n < mosse.length; n++) {
    yield
    const B = costruisci(mosse[n], C, lod), P = new Float32Array(B.P), N = new Float32Array(B.N), a = basi.attributes.position.array, b = basi.attributes.normal.array
    if (P.length !== a.length) throw new Error(`mossa ${n} di un altro numero di vertici`)
    for (let i = 0; i < P.length; i++) { P[i] -= a[i]; N[i] -= b[i] }
    pos.push(new THREE.BufferAttribute(P, 3)); nor.push(new THREE.BufferAttribute(N, 3))
  }
  basi.morphTargetsRelative = true; basi.morphAttributes.position = pos; basi.morphAttributes.normal = nor
  return basi
}

/** Il sarto: chi è la persona, come si muove e di che colore è ogni pezzo, per chi la rifà con un corpo vero (src/corpi-pista.js). */
export const sarto = { SUOLA, BIANCO, PARTE, PELLI, vestito, tinta, tintaLontana, ZAINI: ZAINI_GENTE, giunti: (m) => { const p = typeof m === 'function' ? m() : m, J = scheletro(p); p.prima?.(J); p.rifinisci?.(J); return J }, mosse: (tavola, ferma) => (ferma ? (tavola ? mosseFermoTavola() : mosseFermo()) : tavola ? mosseTavola() : mosseSci()) }

let banca = null
/** { persona(posa, i), muoviti(), animata(i, lod) } — si prepara una volta sola, la prima volta che serve. */
export function folla() {
  return (banca ??= atlante().then(() => {
    const basi = new Map(), fatte = new Map()
    /** La figura ferma in una posa: i = chi è; fine (o 0) da pochi metri, 1 più leggera, 2 da lontano. */
    const persona = (posa, chi, fine = false) => {
      const i = chi % 96, lod = fine === true ? 0 : fine === false ? 1 : fine, k = `${posa}:${i}:${lod}` // novantasei persone diverse bastano (e la memoria ringrazia)
      let g = fatte.get(k)
      if (!g) {
        const P = vestito(i), pose = (CORPI[P.corpo].tavola && POSE[posa + 'Tavola']) || POSE[posa] || POSE.riposo, v = P.posa % pose.length
        let corpo = P.corpo
        if (CORPI[corpo].bimbo && (posa === 'sospeso' || posa === 'cabina' || posa === 'coda' || posa === 'spalla')) corpo = 0 // con gli sci suoi e i sedili alti restano i grandi
        const kb = `${posa}:${v}:${corpo}:${lod}`
        let b = basi.get(kb); if (!b) basi.set(kb, (b = geometria(costruisci(pose[v], CORPI[corpo], lod))))
        fatte.set(k, (g = vesti(b, vestitoPer(i, corpo)))); g.userData.tavola = !!CORPI[corpo].tavola
      }
      return g
    }
    const mobili = new Map(), pronte = new Map()
    const respiro = () => new Promise((r) => setTimeout(r, 0))
    const corpoPista = (i) => CORPO_PISTA[i % CORPO_PISTA.length]
    /** Prepara le maglie che si muovono per i primi `quanti` sciatori. */
    const muoviti = async (quanti = CORPO_PISTA.length) => {
      for (const corpo of new Set(Array.from({ length: quanti }, (_, i) => corpoPista(i)))) for (let lod = 0; lod < 3; lod++) {
        const k = `${corpo}:${lod}`
        if (!mobili.has(k)) mobili.set(k, prepara(corpo, lod).then((g) => pronte.set(k, g)))
        await mobili.get(k); await respiro()
      }
    }
    /** Chi scia: la forma è di tutti quelli della sua corporatura, cambia solo il colore. Dopo `muoviti()`. */
    const animata = (i, fine = false, corpo = corpoPista(i)) => {
      const lod = fine === true ? 0 : fine === false ? 1 : fine, k = `mossa:${i}:${corpo}:${lod}`
      let g = fatte.get(k)
      if (!g) {
        const da = pronte.get(`${corpo}:${lod}`); g = vesti(da, panniPista(i, corpo))
        g.morphAttributes = da.morphAttributes; g.morphTargetsRelative = true
        fatte.set(k, g)
      }
      return g
    }
    const ferme = new Map(), prontiFermi = new Map()
    /** Prepara le maglie di chi sta fermo a bordo pista. */
    const fermati = async (corpi = [...new Set(CORPO_PISTA)]) => {
      for (const corpo of corpi) for (let lod = 0; lod < 3; lod++) {
        const k = `${corpo}:${lod}`
        if (!ferme.has(k)) ferme.set(k, prepara(corpo, lod, true).then((g) => prontiFermi.set(k, g)))
        await ferme.get(k); await respiro()
      }
    }
    /** La stessa persona di `animata(i)`, con le mosse di chi è fermo (ordine di FERMO). Dopo `fermati()`. */
    const ferma = (i, fine = false, corpo = corpoPista(i)) => {
      const lod = fine === true ? 0 : fine === false ? 1 : fine, k = `ferma:${i}:${corpo}:${lod}`
      let g = fatte.get(k)
      if (!g) {
        const da = prontiFermi.get(`${corpo}:${lod}`); g = vesti(da, panniPista(i, corpo))
        g.morphAttributes = da.morphAttributes; g.morphTargetsRelative = true
        fatte.set(k, g)
      }
      return g
    }
    /** Le maglie di festaioli e camminatori fatte prima dall'operaio: `festaiolo` e `camminatore` le trovano pronte. */
    const anticipate = new Map(), anticipa = async (serie, n, lod) => { anticipate.set(`${serie}:${n}:${lod}`, await modellata(serie, n, lod)) }
    const feste = new Map()
    /** Il festaiolo numero `n` di FESTAIOLI con le mosse di FESTA (serve per le istanze). */
    const festaiolo = (n, lod = 1) => {
      const k = `${n}:${lod}`
      let g = feste.get(k)
      if (!g) {
        const q = FESTAIOLI[n], P = vestito(q.chi), da = anticipate.get(`festa:${k}`) ?? modella('festa', n, lod)
        g = vesti(da, P); g.morphAttributes = da.morphAttributes; g.morphTargetsRelative = true; g.boundingSphere = new THREE.Sphere(V(0, 1, 0), 1.3)
        feste.set(k, g)
      }
      return g
    }
    const passi = new Map()
    /** Chi cammina numero `n` di CAMMINATORI: sei fotogrammi del passo (maglia + 5 mosse) e la sesta mossa da fermo. */
    const camminatore = (n, lod = 1) => {
      const k = `${n}:${lod}`
      let g = passi.get(k)
      if (!g) {
        const q = CAMMINATORI[n], da = anticipate.get(`passo:${k}`) ?? modella('passo', n, lod)
        g = vesti(da, vestito(q.chi)); g.morphAttributes = da.morphAttributes; g.morphTargetsRelative = true; g.boundingSphere = new THREE.Sphere(V(0, 1, 0), 1.6)
        passi.set(k, g)
      }
      return g
    }
    const materiali = new Map()
    /** Per chi si muove nel mondo aperto: [geometria condivisa fra tutti quelli di quella corporatura, materiale della persona i]. */
    const figura = (i, lod, corpo = corpoPista(i), ferma = false) => {
      const chiave = i * 2 + (CORPI[corpo].bimbo ? 1 : 0)
      let m = materiali.get(chiave); if (!m) materiali.set(chiave, (m = materialePersona(panniPista(i, corpo))))
      return [indicizza((ferma?.get ? ferma : ferma ? prontiFermi : pronte).get(`${corpo}:${lod}`)), m]
    }
    /** Di che corporatura è lo sciatore `i`: `tavola` e `bimbo` servono a chi decide come si muove. */
    const corporatura = (i, corpo = corpoPista(i)) => CORPI[corpo]
    return { persona, muoviti, animata, fermati, ferma, figura, festaiolo, camminatore, corporatura, anticipa, corpoPista }
  }))
}

const M4 = new THREE.Matrix4(), QU = new THREE.Quaternion()
/** Tante persone in una maglia sola: si copiano i numeri a mano, senza geometrie di passaggio. */
function unisci(F, posti, lod) {
  const G = posti.map((p) => F.persona(p.posa, p.giacca, lod)); let nv = 0, ni = 0; for (const g of G) { nv += g.attributes.position.count; ni += g.index.count }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = new Float32Array(nv * 3), L = new Float32Array(nv), I = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni)
  let v = 0, k = 0
  G.forEach((g, n) => {
    const q = posti[n], a = g.attributes, m = a.position.count, scala = q.scala ?? 1, p = a.position.array, r = a.normal.array, x = g.index.array, e = M4.compose(V(q.x, q.y, q.z), QU.setFromAxisAngle(Y, q.giro ?? 0), V(scala, scala, scala)).elements
    for (let i = 0; i < m; i++) { const o = i * 3, d = (v + i) * 3; for (let c = 0; c < 3; c++) { P[d + c] = e[c] * p[o] + e[c + 4] * p[o + 1] + e[c + 8] * p[o + 2] + e[c + 12]; N[d + c] = (e[c] * r[o] + e[c + 4] * r[o + 1] + e[c + 8] * r[o + 2]) / scala } }
    U.set(a.uv.array, v * 2); C.set(a.color.array, v * 3); L.set(a.lucido.array, v)
    for (let i = 0; i < x.length; i++) I[k + i] = x[i] + v
    v += m; k += x.length
  })
  const g = new THREE.BufferGeometry(); for (const [nome, A, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3], ['lucido', L, 1]]) g.setAttribute(nome, new THREE.BufferAttribute(A, s))
  return g.setIndex(new THREE.BufferAttribute(I, 1))
}

/** La gente di un posto: particolareggiata da vicino, una maglia sola sempre più leggera da lontano, niente oltre mezzo chilometro. */
export function genteViva(F, posti, ombre = true) {
  if (attese.attiva) { const G = new THREE.Group(); attese.push({ G, posti }); return G }
  // qualcuno di quelli in piedi sta andando o tornando, con gli sci in spalla
  const tutti = posti.map((p, n) => (p.posa === 'riposo' && vestito(p.giacca).posa % 5 < 2 ? { ...p, posa: 'spalla' } : p))
  const L = new THREE.LOD(), vicina = new THREE.Group()
  L.addLevel(vicina, 0)
  const livelli = [[1, 22], [2, 80]].map(([lod, da]) => { const o = new THREE.Mesh(new THREE.BufferGeometry(), materialeGente); o.visible = false; o.castShadow = o.receiveShadow = ombre; const q = new THREE.Group(); q.add(o); L.addLevel(q, da); return [o, lod] })
  L.addLevel(new THREE.Group(), 550)
  ;(async () => { // una persona per volta: sono tante e chi scia non deve accorgersene
    for (const [o, lod] of livelli.reverse()) { for (const p of tutti) { F.persona(p.posa, p.giacca, lod); await calma() } o.geometry = unisci(F, tutti, lod); o.visible = true; await calma() }
    for (const p of tutti) {
      const o = new THREE.Mesh(F.persona(p.posa, p.giacca, true), materialeGente); o.position.set(p.x, p.y, p.z); o.rotation.y = p.giro ?? 0; o.scale.setScalar(p.scala ?? 1); o.castShadow = o.receiveShadow = ombre; o.userData.condivisa = true; vicina.add(o); await calma()
    }
  })().catch((e) => console.warn('[folla]', e))
  return L
}
/** Le terrazze che aspettano la loro gente: nel mondo aperto la mette festa.js, con i corpi di persone.js. */
export const attese = []

/** Una maglia sola con tante persone: posti = [{ posa, giacca, x, y, z, giro, scala }]. Chi è «in riposo» qui è in coda, con i bastoni. */
export function gruppoDiGente(F, posti) {
  return unisci(F, posti.map((p) => (p.posa === 'riposo' ? { ...p, posa: 'coda' } : p)), 1)
}

/** Il laboratorio delle figure, per chi inventa mosse nuove con lo stesso corpo (src/figure-azione.js). */
export const officina = { V, R, POSE, POSE_FESTA, CORPO_PISTA, mossePasso, conPaio: (J) => portaInSpalla(J, formaDi(CORPI[0]), piega2, BRACCIO, AVAMBRACCIO), vestitoPer, verso, cadutaSci, SUOLA, CORPI, PARTE, lato, euler, inclina, piede, dirs, mano, gambe, piantati, impugnati, conSci, piediSci, posaSci, posaTavola, fermoSci, fermoTavola, sedutoTavola, cadutaTavola, seduta, mosseSci, vestito, materialePersona, indicizza, conMosse, conMosseAdagio, giunti, tinta, vesti }
