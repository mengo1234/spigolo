// Le macchine: ferme nei parcheggi e davanti ai garage, e quelle che vanno per strada (src/traffico.js). Otto modelli generici senza marca di
// Comrade1280 (CC BY 4.0, vedi public/auto/LICENZE.md), preparati da strumenti/macchine.mjs, ognuno in tre livelli: quello che serve lo decide la distanza.
// Una maglia a istanze per modello e livello, per tutto il paese; colore, targa, quanta neve e quanto sale li mette lo shader.
import * as THREE from 'three'
import { ADESSO } from './edifici-livelli.js'
import { disegnabile } from './guardia.js'
import { RuoteVere } from './ruote-vere.js'
import { conGomme } from './guarnizioni.js'
import { modellata, officina as O } from './folla.js'
import { DINTORNI } from './disegni.js'
import { forme, materiaDentro, preparaDentro, cose, finestre, FINESTRE } from './abitacolo.js'
import { tutto, aPassi } from './a-passi.js'
import { serieNelCampo } from './fuori-dal-campo.js'

const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
/** Quante auto vicine hanno le ruote vere, e fin dove (metri). */
const RUOTATE = { leggera: 0, media: 1, alta: 3, ultra: 5 }, VERE = 11
const COLORI = [ // tinte da listino, una famiglia per riga: due vicine non pescano dalla stessa
  [0xe9e9e6, 0xf1f1ee, 0xdcd9d0], [0xaeb4ba, 0x7d8286, 0x9a9d98], [0x5b656d, 0x3f454b, 0x24292f], [0x0d0f12, 0x15181d], [0xa01616, 0x8f1414, 0xb3261c], [0x55161f, 0x3f1a2c],
  [0x143a78, 0x1f56a3, 0x0f2447], [0x5f8fb8, 0x3a6f94, 0x3a4c5c], [0x123d31, 0x2d5140, 0x4c5a3a], [0x7f9180, 0x5e7d78, 0x1e5c63], [0xb8a88a, 0x8d7a5e, 0x5a4632], [0xb4551d, 0xc98a1a, 0x9c3f1c],
], SPESSO = [0, 0, 1, 1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 7, 8, 9, 10, 11]
/** Quante ce ne sono in giro, nell'ordine di macchine.json (compatta, due volumi, berlina, familiare, suv, furgoncino, pick-up, fuoristrada). */
const QUALE = [0, 0, 1, 1, 1, 1, 2, 3, 3, 3, 4, 4, 5, 5, 6, 7], VIA = 480
/** Per livello di qualità: fin dove il modello pieno, quanti al massimo, fin dove quello di mezzo. */
const QUANTO = { leggera: [0, 0, 12], media: [12, 4, 20], alta: [15, 5, 26], ultra: [24, 9, 50] }
// di che cosa è ogni punto (l'ordine è quello di strumenti/macchine.mjs)
const RUOTA = 2, TARGA = 4, TARGHE = 18, IN_MOTO = 18, GUIDA = [[0, 57], [1, 62], [0, 131], [1, 206], [2, 88], [3, 40]] // chi c'è dentro: posa e vestito (gli ultimi due siedono accanto)
let file
const radice = () => (import.meta.env?.BASE_URL ?? '/') + 'auto/', immagine = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
const foglio = async (nome, colori) => { const t = new THREE.Texture(await immagine.loadAsync(`${radice()}${nome}.webp`)); t.flipY = false; if (colori) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ADESSO.filtro; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t }
/** Sotto la vaschetta delle maniglie la lamiera del modello si spiana: la conca disegnata nel modello, spigolosa, spuntava attraverso. */
function spiana(P, porte) {
  for (const q of Object.values(porte ?? {})) { if (!q.vasca) continue; const [my, mz, hy, hz, a, b, c, d] = q.vasca
    for (let k = 0; k < P.length; k += 3) { const y = (P[k + 1] - my) / hy, z = (P[k + 2] - mz) / hz; if (y * y > 1.15 || z * z > 1.15) continue; const u = z / 2 + 0.5, v = y / 2 + 0.5, x = (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v, h = Math.abs(P[k]) - x; if (h > -0.07 && h < 0.05) P[k] = Math.sign(P[k]) * (y ** 4 + z ** 4 < 0.75 ? x - 0.012 : Math.min(x, Math.abs(P[k]))) } }
}
/** Le maglie delle macchine dal binario, un livello per volta. */
export function* leggi(d, b, dentro) {
  let o = 0; const M = []; for (const m of d) { const livelli = []; M.push({ ...m, livelli }); for (const { v, i, vetri } of m.livelli) {
    const p = new Int16Array(b, o, v * 4); o += v * 8; const n = new Int16Array(b, o, v * 4); o += v * 8; const t = new Uint16Array(b, o, v * 2); o += v * 4; const I = new Uint16Array(b, o, i); o += i * 2 + (i % 2) * 2
    const P = new Float32Array(v * 3), c = new Float32Array(v * 4) // c: di che è fatto, spessore della neve, e per le ruote il centro (y, z)
    for (let k = 0; k < v; k++) { if (k % 2048 === 2047) yield
      let q = n[k * 4 + 3]; const z = p[k * 4 + 2] / 10000
      n[k * 4 + 3] = 0
      for (let j = 0; j < 3; j++) P[k * 3 + j] = p[k * 4 + j] / 10000
      if (q === TARGA && z < 0 && m.nome === 'fuoristrada') P[k * 3 + 1] -= 0.135 // sulla ruota di scorta copriva la scritta 4X4
      if (q === TARGA) P[k * 3 + 2] += Math.sign(z) * 0.016 // la targa sta sul suo portatarga, davanti ai listelli del paraurti
      const centro = m.ruote?.[(z > 0 ? 0 : 2) + (p[k * 4] > 0 ? 1 : 0)]
      const a = m.assi[z > 0 ? 0 : 1], y0 = centro?.[1] ?? a[0], z0 = centro?.[2] ?? a[1]
      if (q === 0 && centro && Math.abs(P[k * 3]) > Math.abs(centro[0]) - 0.05 && Math.hypot(P[k * 3 + 1] - y0, z - z0) < centro[3] * 0.7) q = RUOTA // le razze del suv erano segnate come carrozzeria: restavano ferme mentre la ruota girava
      const gira = q === RUOTA && Math.hypot(P[k * 3 + 1] - y0, z - z0) < (centro?.[3] ?? a[2]) * 1.05
      c.set([q, p[k * 4 + 3] / 10000, gira ? y0 : 0, z0], k * 4)
    }
    yield; spiana(P, dentro.find((a) => a.nome === m.nome).porte)
    yield; const G = (vetri && conGomme({ P, n, t, c, I }, vetri, dentro.find((a) => a.nome === m.nome).cintura - 0.06)) || { P, n, t, c, I }, pieni = G.I.length - vetri
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(G.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(G.n, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(G.t, 2, true)); g.setAttribute('fatto', new THREE.BufferAttribute(G.c, 4)); g.setIndex(new THREE.BufferAttribute(G.I, 1))
    g.addGroup(0, pieni, 0); if (vetri) g.addGroup(pieni, vetri, 1); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, m.alto / 2, 0), Math.hypot(m.lungo, m.largo, m.alto) / 2 + 0.1); livelli.push(g); yield
  } } return M
}
const carica = () => (file ??= Promise.all(['macchine.json', 'macchine.bin', 'abitacoli.json', 'abitacoli.bin'].map((e) => fetch(radice() + e).then((r) => { if (!r.ok) throw new Error(`${e}: ${r.status}`); return e.endsWith('json') ? r.json() : r.arrayBuffer() }))).then(async ([d, b, dd, db]) => {
  const dentro = forme(dd, db)
  const M = await aPassi(leggi(d, b, dentro)); await preparaDentro(); await preparaTarghe()
  await Promise.all(M.map(async (m) => { const [t, q] = await Promise.all([foglio(m.nome, true), foglio(m.nome + '-dati')]); m.dentro = dentro.find((a) => a.nome === m.nome); m.materiali = materiali(t, q, m.assi, m.ruote, tergi(m), m.dentro, m.nome === 'pickup' ? 2 : /^(berlina|familiare)$/.test(m.nome) ? 1 : 0, LENTI[m.nome]); m.dentro.materiale = materiaDentro(m.dentro, m.alto, SPECCHIATA, RIFLESSI) })); return M
}))
/** Lettere e cifre a tratto, su una casella di 40 × 80: così la targa è uguale su ogni telefono, qualunque carattere abbia. */
const O_ = 'M20 2Q34 2 34 20V60Q34 78 20 78Q6 78 6 60V20Q6 2 20 2', SEI = 'M28 2Q6 26 6 54Q6 78 20 78Q34 78 34 56Q34 34 20 34Q10 34 7 48', TRATTI = {
  A: 'M4 78L20 2L36 78M10 54H30', B: 'M6 2V78H20Q34 78 34 58Q34 40 20 40H6M20 40Q32 40 32 22Q32 2 20 2H6', C: 'M34 20Q34 2 20 2Q6 2 6 20V60Q6 78 20 78Q34 78 34 60', D: 'M6 2V78H16Q34 78 34 58V22Q34 2 16 2H6', E: 'M34 2H6V78H34M6 39H28', F: 'M34 2H6V78M6 40H28', G: 'M34 20Q34 2 20 2Q6 2 6 20V60Q6 78 20 78Q34 78 34 60V44H22',
  H: 'M6 2V78M34 2V78M6 40H34', I: 'M20 2V78', J: 'M30 2V60Q30 78 17 78Q6 78 6 62', K: 'M6 2V78M34 2L8 44M16 34L35 78', L: 'M6 2V78H34', M: 'M4 78V2L20 44L36 2V78', N: 'M6 78V2L34 78V2', O: O_, P: 'M6 78V2H20Q34 2 34 23Q34 44 20 44H6', Q: O_ + 'M22 58L37 80', R: 'M6 78V2H20Q34 2 34 23Q34 44 20 44H6M20 44L35 78',
  S: 'M33 18Q33 2 20 2Q7 2 7 20Q7 34 20 39Q34 45 34 60Q34 78 20 78Q6 78 6 62', T: 'M3 2H37M20 2V78', U: 'M6 2V60Q6 78 20 78Q34 78 34 60V2', V: 'M4 2L20 78L36 2', W: 'M2 2L11 78L20 30L29 78L38 2', X: 'M5 2L35 78M35 2L5 78', Y: 'M4 2L20 42L36 2M20 42V78', Z: 'M5 2H35L5 78H35',
  0: O_, 1: 'M10 18L23 2V78', 2: 'M6 20Q6 2 20 2Q34 2 34 20Q34 34 22 48L6 78H35', 3: 'M7 2H33L19 32Q34 32 34 54Q34 78 19 78Q6 78 5 62', 4: 'M26 78V2L4 56H37', 5: 'M32 2H9L7 36Q14 30 21 30Q34 30 34 53Q34 78 19 78Q7 78 5 64', 6: SEI, 7: 'M5 2H35L15 78', 8: 'M20 2Q32 2 32 20Q32 37 20 37Q8 37 8 20Q8 2 20 2M20 37Q35 37 35 58Q35 78 20 78Q5 78 5 58Q5 37 20 37',
}
/** Targhe italiane com'è fatta quella vera (due lettere, tre cifre, due lettere, bande blu, bugnatura), ma inventate: una delle quattro lettere è
 *  sempre I, O, Q o U, che sulle targhe vere non ci sono mai, quindi nessuna può essere di qualcuno. Lo
 *  shader unisce la metà sinistra di una con la destra di un'altra (324 targhe da 18): perciò la lettera che non esiste sta sempre a destra. */
function* disegnaTarghe() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), VERE = 'ABCDEFGHJKLMNPRSTVWXYZ', MAI = 'IOQU', da = (l, a, b) => l[Math.floor(caso(a, b) * l.length)]
  const segno = (q, x, y, k, w, colore) => { g.save(); if (q === 9 || q === '9') { g.translate(x + 40 * k, y + 80 * k); g.scale(-k, -k); q = 6 } else { g.translate(x, y); g.scale(k, k) } g.strokeStyle = colore; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'butt'; g.stroke(new Path2D(TRATTI[q])); g.restore() }
  for (let k = 0; k < TARGHE; k++) { yield
    const x = (k % 2) * 512, y = Math.floor(k / 2) * 112, finta = 2 + Math.floor(caso(k, 4) * 2), L = [0, 1, 2, 3].map((i) => (i === finta ? da(MAI, k, 21) : da(VERE, k * 7 + i, 23))), N = [0, 1, 2].map((i) => Math.floor(caso(k * 3 + i, 5) * 10)), t = [L[0], L[1], null, ...N, null, L[2], L[3]]
    g.fillStyle = '#111214'; g.fillRect(x, y, 512, 112); g.save(); g.beginPath(); g.roundRect(x + 4, y + 4, 504, 104, 9); g.clip()
    const f = g.createLinearGradient(0, y, 0, y + 112); f.addColorStop(0, '#f1f3f0'); f.addColorStop(1, '#dfe2df'); g.fillStyle = f; g.fillRect(x, y, 512, 112); g.fillStyle = '#17408f'; g.fillRect(x, y, 46, 112); g.fillRect(x + 466, y, 46, 112)
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillStyle = '#f2c81c'; g.beginPath(); g.arc(x + 26 + 13 * Math.cos(a), y + 34 + 13 * Math.sin(a), 2.1, 0, 7); g.fill() }
    segno('I', x + 15, y + 66, 0.4, 13, '#f4f5f2'); segno('B', x + 471, y + 68, 0.36, 12, '#f4f5f2'); segno('Z', x + 487, y + 68, 0.36, 12, '#f4f5f2'); g.strokeStyle = '#e9c53a'; g.lineWidth = 2; g.beginPath(); g.arc(x + 487, y + 34, 13, 0, 7); g.stroke(); const anno = 12 + Math.floor(caso(k, 31) * 14); segno(String(Math.floor(anno / 10)), x + 478, y + 27, 0.18, 11, '#e9c53a'); segno(String(anno % 10), x + 488, y + 27, 0.18, 11, '#e9c53a')
    let u = x + 60; for (const q of t) { if (q === null) { u += 26; continue } for (const [d, h, w] of [[-1.6, '#ffffff', 11], [1.8, '#9b9e9b', 11.5], [0, '#16181b', 10.5]]) segno(q, u + d, y + 17 + d, 0.97, w, h); u += 50 } // la bugnatura: luce sopra, ombra sotto
    g.restore(); g.strokeStyle = 'rgba(20,22,24,.55)'; g.lineWidth = 2; g.beginPath(); g.roundRect(x + 9, y + 9, 494, 94, 7); g.stroke()
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
let TARGHE_
const preparaTarghe = async () => { TARGHE_ ??= { value: await aPassi(disegnaTarghe()) } }
/** Il piede del parabrezza (y, z) e quanto è largo: da lì girano i tergicristalli, che lasciano pulito solo il loro arco. */
function tergi({ livelli: [g], dentro }) { // più in basso del parabrezza ci sono i vetri dei fanali
  const { position: P, normal: N, fatto: F } = g.attributes, v = new THREE.Vector3(9, 0, 0); for (let k = 0; k < P.count; k++) if (F.getX(k) === 1 && N.getZ(k) > 0.25 && Math.abs(N.getX(k)) < 0.6 && P.getZ(k) > 0 && P.getY(k) > dentro.parabrezza[1] - 0.07) { if (P.getY(k) < v.x) { v.x = P.getY(k); v.y = P.getZ(k) } v.z = Math.max(v.z, Math.abs(P.getX(k))) }
  return v
}
/** Quello che lamiera, vetri e specchietti riflettono: il paese vero, dalle sei fotografie che scattano i vetri delle case (fabbrica.js); finché non ci
 *  sono, il cielo della scena con una riga di monti e boschi e la neve per terra. sfoca: 0 vetro, 1 lamiera opaca. */
DINTORNI.cubo.value ??= new THREE.CubeTexture()
const RIFLESSI = { dintorni: DINTORNI.cubo, quantoDintorni: DINTORNI.quanto }, SPECCHIATA = `uniform samplerCube dintorni; uniform float quantoDintorni;
  vec3 specchiata(vec3 c, vec3 v, vec3 n, float sfoca){ vec3 r=inverseTransformDirection(reflect(-v,n),viewMatrix); float a=atan(r.z,r.x), m=.17+.07*sin(a*3.+1.)+.045*sin(a*7.+2.)+.02*sin(a*31.)+.008*sin(a*67.+2.*sin(a*23.)); float monti=smoothstep(m+.012+.1*sfoca,m-.012-.1*sfoca,r.y)*smoothstep(-.06,.0,r.y); vec3 finta=mix(mix(vec3(dot(c,vec3(.3,.5,.2)))*vec3(.90,.95,1.04)*mix(1.05,.72,smoothstep(-.02,-.75,r.y)),c,smoothstep(-.03,.03,r.y)),vec3(.035,.045,.06)+c*.12,monti*.85)*1.45;
    if(quantoDintorni<=0.) return finta; vec3 vera=textureLod(dintorni,vec3(-r.x,r.yz),sfoca*6.).rgb; return mix(finta,vera,quantoDintorni); }`
/** Due materiali con lo stesso shader: i pieni e, solo da vicino, i vetri trasparenti con l'abitacolo dietro. */
/** Dove stanno le lenti dei fari: [di lato, altezza, raggio], due per lato (raggio 0: ce n'è una sola). Il resto del vetro resta quello del modello. */
const LENTI = {
  compatta: [[0.445, 0.59, 0.040], [0, 0, 0]], 'due-volumi': [[0.555, 0.705, 0.042], [0.455, 0.675, 0.034]], berlina: [[0.560, 0.645, 0.047], [0.448, 0.647, 0.040]], familiare: [[0.560, 0.645, 0.047], [0.448, 0.647, 0.040]],
  suv: [[0.648, 0.944, 0.036], [0.648, 0.827, 0.036]], furgoncino: [[0.625, 0.715, 0.040], [0.715, 0.735, 0.035]], pickup: [[0.632, 0.945, 0.050], [0.625, 0.830, 0.050]], fuoristrada: [[0.515, 0.845, 0.056], [0, 0, 0]],
}
function materiali(tinte, dati, assi, ruote, perni, stanza, fascia, lenti) { // fascia: fra i fanali di coda il foglio ha una striscia di plastica nera, sembrava un buco accanto alla targa
  // I centri sono già misurati dal generatore. Le vecchie tabelle in cache
  // hanno solo gli assi, con il perno trasversale originale a 68 cm.
  const avantreno = new THREE.Vector3(ruote?.[0][0] ?? -.68, ruote?.[1][0] ?? .68, 1 / (assi[0][1] - assi[1][1]))
  const u = { tinte: { value: tinte }, dati: { value: dati }, targhe: (TARGHE_ ??= { value: tutto(disegnaTarghe()) }), assi: { value: new THREE.Vector4(assi[0][1], assi[1][1], assi[0][0], assi[0][2]) }, avantreno: { value: avantreno }, tergi: { value: perni }, fascia: { value: fascia }, lenti: { value: lenti.map((l) => new THREE.Vector3(...l)) }, ...RIFLESSI, ...finestre(stanza) }
  return [false, true].map((vetri) => {
    const m = new THREE.MeshPhysicalMaterial({ roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.035, side: vetri ? THREE.FrontSide : THREE.DoubleSide, transparent: vetri, depthWrite: !vetri })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u)
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 avantreno; uniform vec4 scatola_, parabrezza, lunotto; varying vec3 vNd; varying vec4 vIn; attribute vec4 fatto, moto; attribute vec2 neve; varying float vBanda; varying vec3 vTin, vPos; varying vec4 vChe, vLuci; varying vec2 vFog;')
        .replace('#include <beginnormal_vertex>', `vec3 objectNormal=normal.xyz; bool gira=fatto.x>1.5&&fatto.x<2.5&&fatto.z>0.; float cR=cos(moto.x), sR=sin(moto.x), cS=cos(moto.y), sS=sin(moto.y);
          float perno=0.;
          if(gira){
            objectNormal.yz=vec2(cR*objectNormal.y-sR*objectNormal.z,sR*objectNormal.y+cR*objectNormal.z);
            if(fatto.w>0.){
              // Ackermann. I prolungamenti dei due assi di sterzo si incontrano sullo stesso centro di curva.
              perno=position.x<0. ? avantreno.x : avantreno.y;
              vec2 sterzo=normalize(vec2(cS-perno*avantreno.z*sS,sS));
              cS=sterzo.x; sS=sterzo.y;
              objectNormal.xz=vec2(cS*objectNormal.x+sS*objectNormal.z,cS*objectNormal.z-sS*objectNormal.x);
            }
          }`)
        .replace('#include <begin_vertex>', `vec3 transformed=position;
          if(gira){ vec2 q=position.yz-fatto.zw; transformed.yz=fatto.zw+vec2(cR*q.x-sR*q.y,sR*q.x+cR*q.y); if(fatto.w>0.){ vec2 h=vec2(position.x-perno,transformed.z-fatto.w); transformed.xz=vec2(perno,fatto.w)+vec2(cS*h.x+sS*h.y,cS*h.y-sS*h.x); } }
          if(fatto.x>4.5){ if(neve.x>0.) transformed.y+=fatto.y*neve.x*.1; else transformed=vec3(0.,.5,0.); }
          if(gira&&moto.w>1.5) transformed=vec3(0.,.3,0.); // al loro posto ci sono le ruote vere (ruote-vere.js)
          // Coordinate del battistrada prima del rotolamento e della sterzata.
          float centroX=position.x<0. ? avantreno.x : avantreno.y;
          vTin=instanceColor; vBanda=step(neve.y,-.01); { mat4 mI=modelMatrix*instanceMatrix; vec3 oc=(cameraPosition-mI[3].xyz)*mat3(mI); vIn=vec4(oc,1.); vIn.w=step(abs(oc.x),scatola_.z)*step(scatola_.x-.1,oc.y)*step(oc.y,scatola_.y+.05)*step(min(lunotto.x,lunotto.z),oc.z)*step(oc.z,parabrezza.x); } /* chi guarda sta dentro questa cabina */
          vNd=mat3(modelViewMatrix)*(mat3(instanceMatrix)*vec3(-position.x*1.3,-(position.y-scatola_.x)*1.1,-(position.z-(parabrezza.x+lunotto.x)*.5)*.22)); /* da dentro, verso il centro della cabina: cambia piano da un punto all'altro */ vChe=vec4(fatto.x,neve.x,abs(neve.y),position.x-centroX); vPos=position; vFog=uv;
          vLuci=vec4(position.yz-fatto.zw,moto.z,moto.w-2.*step(1.5,moto.w));`).replace('#include <color_vertex>', '')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
          uniform sampler2D tinte, dati, targhe; uniform vec4 assi; uniform vec3 tergi; uniform float fascia; varying float vBanda; varying vec3 vTin, vPos, vNd; varying vec4 vIn; varying vec4 vChe, vLuci; varying vec2 vFog; float stoffaD=0.; float fugaA=0.; float faroQ=-1.; float fanaleQ=1.; uniform vec3 lenti[2];
          #ifdef TUTTO
            #define SERVE(q) true
          #else
            #define SERVE(q) (q) /* dove il risultato andrebbe moltiplicato per zero il disturbo non si calcola: l'immagine è la stessa (TUTTO: per le prove) */
          #endif
          float hA(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
          float nA(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hA(i),hA(i+vec3(1,0,0)),f.x),mix(hA(i+vec3(0,1,0)),hA(i+vec3(1,1,0)),f.x),f.y),mix(mix(hA(i+vec3(0,0,1)),hA(i+vec3(1,0,1)),f.x),mix(hA(i+vec3(0,1,1)),hA(i+vec3(1,1,1)),f.x),f.y),f.z); }
          /* schizzi di fango: goccioline tonde sparse, ognuna della sua misura */
          float spruzzi(vec3 p){ vec3 i=floor(p), f=fract(p)-.5; float h=hA(i*1.37+3.1); vec3 c=(vec3(h,fract(h*57.3),fract(h*131.7))-.5)*.5; return (1.-smoothstep(.45,1.,length(f-c)/(.07+.19*fract(h*311.7))))*step(.6,fract(h*771.3))*(.45+.55*fract(h*97.1)); }
          ${SPECCHIATA} ${FINESTRE}`)
        .replace('#include <color_fragment>', `float che=floor(vChe.x+.5), bianco=step(4.5,che), eVetro=(che==1.)?1.:0.; vec3 qA=vPos+vChe.z*31.; float dentroA=(gl_FrontFacing||che>1.5||che<-.5)?0.:1.;
          vec4 dA=vec4(texture2D(dati,vFog).rgb,1.); vec3 tA=texture2D(tinte,vFog).rgb; float vernice=che<.5?dA.b:0.; if(fascia>.5&&fascia<1.5&&che==0.&&vernice<.5&&vPos.z<assi.y-.45&&abs(vPos.x)<(max(tA.r,max(tA.g,tA.b))<.16?.66:.47)&&vPos.y>.575&&vPos.y<.785){ vernice=1.; tA=vec3(.52); dA=vec4(.3,0.,1.,1.); }
          if(fascia>1.5&&che==0.&&vPos.z<-2.44&&vFog.x>.2995&&vFog.x<.4785&&vFog.y>.4245&&vFog.y<.4925){ // il portellone del pickup nel foglio è plastica nera: qui è di lamiera, con un riquadro stampato e la maniglia nel suo incavo
            vernice=1.; dA=vec4(.3,0.,1.,1.); vec2 rP=abs(vPos.xy-vec2(-.01,.905))-vec2(.52,.082); float dP=length(max(rP,0.))+min(max(rP.x,rP.y),0.)-.02, orlo=exp(-pow(dP/.007,2.)); tA=vec3(.36)*(1.+.30*orlo*sign(vPos.y-.905)*smoothstep(.0,.03,abs(vPos.y-.905)))*(1.-.12*smoothstep(.004,-.004,dP));
            vec2 rM=abs(vPos.xy-vec2(-.01,1.005))-vec2(.085,.013); float dM=length(max(rM,0.))+min(max(rM.x,rM.y),0.)-.008; float inM=smoothstep(.0015,-.0015,dM); vernice*=1.-inM; tA=mix(tA,vec3(.016)+.03*smoothstep(1.0,1.012,vPos.y),inM); dA.r=mix(dA.r,.5,inM); }
          if(che<-.5){ vernice=0.; tA=vec3(.013,.0135,.014); dA=vec4(.58,0.,0.,1.); } // la gomma attorno ai vetri: guarnizioni.js
          { float vicA=vernice*(1.-smoothstep(5.,14.,length(vViewPosition))); if(vicA>0.){ vec2 fX=dFdx(vFog)*vec2(1536.,1024.), fY=dFdy(vFog)*vec2(1536.,1024.); float lodA=max(.9,.5*log2(max(dot(fX,fX),dot(fY,fY))+1e-6)), qui=dot(textureLod(tinte,vFog,lodA).rgb,vec3(.33)), giro=dot(textureLod(tinte,vFog,lodA+2.2).rgb,vec3(.33)); fugaA=vicA*smoothstep(.07,.24,(giro-qui)/max(giro,.05))*(fascia>1.5&&vPos.z<-2.44?0.:1.); tA*=1.-.86*fugaA; } } // le fughe di porte e cofani: nel foglio sono righe appena più scure
          tA=mix(tA,tA*vTin*1.18,vernice); if(che==0.) tA*=mix(.75,1.,vernice); if(che==0.&&vPos.y>scatola_.x+.03&&vPos.z<parabrezza.x+(dentroA>.5?.25:vIn.w>.5?.06:0.)&&vPos.z>min(lunotto.x,lunotto.z)-.05){ vec3 nO=cross(dFdx(vPos),dFdy(vPos)); if(dentroA>.5||(vIn.w>.5&&abs(vPos.x)<scatola_.z+.03)||dot(nO,vec3(vPos.x*1.6,vPos.y-scatola_.x,0.))<0.){ vec3 cE=normalize(vec3(vPos.x*1.3,(vPos.y-scatola_.x)*1.1,(vPos.z-(parabrezza.x+lunotto.x)*.5)*.22)); stoffaD=1.; float suA=smoothstep(.50,.78,cE.y), lA=length(fwidth(vPos)); mat3 storta=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6); vec3 pF=storta*vPos; /* feltro: tre grane girate fra loro, ognuna sparisce prima di sfarfallare */
            float feltro=0.; if(SERVE(lA<.008)) feltro+=(nA(pF*140.)-.5)*.035*smoothstep(.008,.002,lA); if(SERVE(lA<.0026)) feltro+=(nA(pF.zxy*430.)-.5)*.10*smoothstep(.0026,.0008,lA); if(SERVE(lA<.0011)) feltro+=(nA(pF.yzx*1100.)-.5)*.24*smoothstep(.0011,.0004,lA);
            tA=mix(vec3(.30,.297,.29),vec3(.43,.425,.41),suA)*(1.+feltro)*mix(.62+.38*smoothstep(scatola_.x+.02,scatola_.x+.26,vPos.y),.72+.28*smoothstep(scatola_.z,scatola_.z-.22,abs(vPos.x)),suA); vernice=0.; dA=vec4(.95,0.,0.,1.); dentroA=0.; } } // il cielo di stoffa e i montanti, dalla parte di chi sta dentro
         
          // Livrea in coordinate della scocca, prima di sale, neve e riflessi.
          if(vBanda>.5 && che==0. && abs(vPos.x)>.64){
            float quota=vPos.y-.024*max(0.,-vPos.z-.9);
            float fascia=1.-smoothstep(.172,.18,abs(quota-.91));
            float filo=1.-smoothstep(.016,.022,abs(quota-.757));
            tA=mix(tA,mix(vec3(.009,.058,.205),vec3(.69,.021,.027),filo),fascia*vernice);
          }
          if(che==3.&&vPos.z>0.&&vPos.y>.5){ // i fari: dietro il vetro c'è la parabola, e in mezzo la lente a proiettore. Il fondo è più indietro del vetro, quindi si muove con chi guarda
            float mx=max(tA.r,max(tA.g,tA.b)), chiaroF=1.-smoothstep(.30,.55,(tA.r-tA.b)/max(mx,.02)); vec3 dF=normalize(vPos-vIn.xyz); vec2 lato=vec2(vPos.x<0.?-1.:1.,1.), giuF=dF.xy/max(-dF.z,.42);
            float passoF=max(length(fwidth(vPos.xy)),.0002); faroQ=0.;
            for(int i=0;i<2;i++){ vec3 L=lenti[i]; if(L.z<=0.) continue; vec2 qF=(vPos.xy+giuF*.030)*lato-L.xy; float d=length(qF)/L.z, sf=passoF/L.z+.02; if(d>1.9) continue; float a=atan(qF.y,qF.x), dentroF=1.-smoothstep(1.62-sf,1.62+sf,d);
              float su=qF.y/L.z, coste=.5+.5*cos(a*36.); vec3 parab=mix(vec3(.10,.105,.11),vec3(.56,.575,.59),smoothstep(.9,-.9,su+.35*sin(a*3.+dF.x*4.)))*(.72+.28*coste*smoothstep(sf*3.,.0,sf-.1));
              vec3 cF=mix(parab,vec3(.44,.455,.47)*(1.-.35*su),smoothstep(1.30-sf,1.30+sf,d)); // la conca cromata e il suo labbro
              cF=mix(vec3(.018,.019,.021),cF,smoothstep(1.02-sf,1.02+sf,d)); // la gola nera
              vec2 oF=((vPos.xy+giuF*.016)*lato-L.xy)/L.z; float dl=length(oF), palla=1.-smoothstep(.90-sf,.90+sf,dl), bordo=smoothstep(.45,.9,dl); vec3 lenteF=mix(vec3(.030,.034,.042),vec3(.16,.19,.25),bordo*bordo)+vec3(.30,.33,.38)*smoothstep(.10,.55,-oF.y)*smoothstep(.86,.55,dl)*.35;
              cF=mix(cF,lenteF,palla); float k=dentroF*chiaroF; tA=mix(tA,cF,k); dA.rg=mix(dA.rg,mix(vec2(.16,.85),vec2(.06,0.),palla),k); faroQ=max(faroQ,k*(palla*(.55+1.9*exp(-dl*dl*2.6))+(1.-palla)*smoothstep(1.02,1.25,d)*.035*coste)); }
            faroQ+=chiaroF*.018*mx; // il resto del vetro raccoglie appena la luce
          }
          if(che==3.&&vPos.z<0.){ // i fanali di dietro: il colore viene dal foglio, sfocato; prismi e riflettore sono veri, a due profondità diverse
            float vicF=1.-smoothstep(3.,9.,length(vViewPosition)); if(vicF>0.){ vec3 dF=normalize(vPos-vIn.xyz); vec2 giuF=dF.xy/max(dF.z,.42); float px=max(length(fwidth(vPos.xy)),.0002);
              vec3 tinta=mix(tA,texture2D(tinte,vFog,2.5).rgb,.75); float mx=max(tinta.r,max(tinta.g,tinta.b)); tinta=mix(tinta,tinta*tinta/max(mx,.03),.6);
              vec2 cp=vPos.xy/.0075, fp=fract(cp)-.5; float prisma=1.-smoothstep(.0,.75,length(fp)); prisma=mix(.45,prisma,1.-smoothstep(.15,.45,px/.0075));
              vec2 cf=(vPos.xy+giuF*.028)/.034, ff=fract(cf)-.5; float conca=smoothstep(.62,.10,length(ff)), bordoF=smoothstep(.40,.47,max(abs(ff.x),abs(ff.y)));
              vec3 vF=tinta*(.42+.75*conca+.45*prisma)*(1.-.45*bordoF)+vec3(.05)*prisma*conca; tA=mix(tA,vF,vicF); fanaleQ=mix(1.,.45+1.3*conca*conca+.5*prisma*conca,vicF); }
          }
          mat3 giraS=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6); vec3 qS=giraS*qA; float n1=.5*nA(qS*2.3)+.28*nA(qS.zxy*6.1)+.22*nA(giraS*qS*15.7), n2=nA(qA*23.), nz=n1*.55+n2*.45;
          // il sale: una fascia bassa, i ventagli dietro le ruote, il velo sulla coda
          float dF=vPos.z-assi.x, dR=vPos.z-assi.y, ven=max(exp(-pow((dF+.42)/.34,2.)),exp(-pow((dR+.40)/.32,2.))*.8)*step(.55,abs(vPos.x)), coda=smoothstep(assi.y-.55,assi.y-1.,vPos.z);
          float sale=(1.-bianco)*clamp(smoothstep(.62,.16,vPos.y+(n1-.5)*.35-ven*.34-coda*.28)+coda*.18*n1,0.,1.)*(che==2.?.55:1.)*(.3+.6*vChe.z);
          // asciutto è un velo che sfuma in alto; da vicino si vedono le gocce seccate e le colature, non una macchia
          float lA=length(vViewPosition), finoA=1.-smoothstep(3.,14.,lA), gr=SERVE(finoA>0.&&sale>0.)?.62*nA(mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*qA*230.)+.38*nA(mat3(.8,0.,.6,.36,.8,-.48,-.48,.6,.64)*qA*610.):.5 /* girato: allineato agli assi si vedevano i quadretti */, co=SERVE(sale>0.)?nA(vec3(qA.x*46.,qA.y*3.5,qA.z*46.)):.5;
          sale*=.66+.2*n1+.16*co+finoA*(.17*smoothstep(.34,.76,gr)-.08);
          // nessuna è appena lavata, e nessuna è sporca come quella accanto: un velo dappertutto, di più sui piani e in coda, con le righe dell'acqua che cola
          float sporca=.35+.65*fract(vChe.z*7.31+.17), alto_=smoothstep(.35,.95,abs(vNormal.y)), righe=SERVE(che==1.||(vPos.y<1.27&&alto_<1.&&bianco<.5))?smoothstep(.45,.8,nA(vec3(qA.x*31.,qA.y*1.6,qA.z*31.)))*(1.-alto_):0.;
          float basso_=smoothstep(.92,.34,vPos.y+(n1-.5)*.22-ven*.22), velo_=(1.-bianco)*sporca*(.010+.014*n1+(basso_*.62+coda*.36*smoothstep(1.15,.7,vPos.y))*(.055+.07*n1+.08*righe)+basso_*.05*alto_), schizzi=0.; if(SERVE(finoA>0.&&bianco<.5&&n1>.30&&vPos.y<1.05)) schizzi=(1.-bianco)*sporca*finoA*max(spruzzi(qA*vec3(92.,78.,92.)),max(spruzzi(qA*vec3(170.,150.,170.)+7.3),.7*spruzzi(qA*310.+3.7)))*smoothstep(.30,.62,n1)*smoothstep(1.05,.3,vPos.y)*(.12+.5*n2*n2);
          sale=clamp(max(sale,velo_)+.2*velo_+schizzi*(.12+.88*basso_),0.,.95);
          float metallo=step(.42,fract(vChe.z*3.77+.31))*vernice; // sei su dieci sono metallizzate: più lucide sotto il trasparente, e il riflesso prende il colore
          if(che==1.){ tA=vec3(.012,.016,.018); float arco=1.;
            if(vPos.z>tergi.y-1.1&&vPos.y>tergi.x-.02&&abs(vPos.x)<tergi.z&&vPos.z>0.&&vPos.z<tergi.y+.05){ float su=length(vec2(vPos.y-tergi.x,vPos.z-tergi.y)); vec2 pa=vec2(vPos.x-tergi.z*.52,su), pb=vec2(vPos.x+tergi.z*.12,su); float R=tergi.z*.86; arco=smoothstep(-.012,.012,min(length(pa),length(pb))-R)+smoothstep(.012,-.012,min(length(pa),length(pb))-R*.16); }
            sale=sporca*mix(.008+.014*n2,.03+.09*n1*n1+.06*righe+.10*smoothstep(scatola_.x+.16,scatola_.x,vPos.y),clamp(arco,0.,1.)); } dA=che==1.?vec4(.25,0.,0.,1.):che==3.?vec4(.12,.1,0.,1.):che==4.?vec4(.45,0.,0.,1.):dA;
          if(che==4.){ float kA=floor(fract(vChe.z*(vFog.x<.455?7.31:23.17))*${TARGHE - 0.01}); tA=textureGrad(targhe,vec2((mod(kA,2.)+vFog.x)*.5,1.-(floor(kA/2.)+1.-vFog.y)*56./512.),dFdx(vFog)*vec2(.5,56./512.),dFdy(vFog)*vec2(.5,56./512.)).rgb; sale*=.5; }
          // neve incrostata nei passaruota e sulle gomme
          float crosta=(1.-bianco)*step(.5,abs(vPos.x))*((che==2.)?smoothstep(.62,.78,n1*.6+n2*.5)*.8*smoothstep(assi.w*.86,assi.w*.97,length(vPos.yz-vec2(assi.z,vPos.z>0.?assi.x:assi.y))):0.);
          if(che==2. && length(vViewPosition)<10. && length(vLuci.xy)>.90*assi.w){
            // 64 tasselli a V, canali longitudinali e neve rimasta nei solchi.
            float vicino=1.-smoothstep(2.,10.,length(vViewPosition));
            float gomma=smoothstep(.90,.97,length(vLuci.xy)/assi.w)*vicino;
            float x=abs(vChe.w)/assi.w;
            float giro=atan(vLuci.x,vLuci.y)*10.185916;
            float taglio=abs(fract(giro-3.85*x+.22*step(.12,x))-.5);
            float solco=1.-smoothstep(.055,.15,taglio);
            solco=max(solco,1.-smoothstep(.009,.028,abs(x-.12)));
            float bordo=1.-smoothstep(.018,.07,abs(taglio-.16));
            tA=mix(tA,tA*.24,solco*gomma)+vec3(.014)*bordo*gomma;
            dA.r=mix(dA.r,.82,gomma);
            sale*=1.-gomma*(.42+.44*solco);
            crosta*=mix(1.,.08+solco*.65,gomma);
          }
          if(bianco>.5) tA=vec3(.84,.885,.95)*(.95+.08*nz);
          diffuseColor.rgb=mix(mix(tA,vec3(.30,.288,.268)*(.8+.4*n2),sale*.85),vec3(.8,.84,.9),crosta)*(1.-mix(.85,.55,step(che,.5))*dentroA);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=bianco>.5?.94:mix(max(dA.r*mix(1.,.72,vernice),vernice*mix(.46,.31,metallo)),.93,max(sqrt(sale),crosta));').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=(bianco>.5||che==1.)?0.:max(dA.g,vernice*mix(.10,.36,metallo))*(1.-sale)*(1.-crosta)*(1.-dentroA);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if(stoffaD>.5) normal=normalize(mix(normal,normalize(vNd),.9));')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          if(che==3.&&vLuci.z>0.){ float bi=min(tA.r,min(tA.g,tA.b)), ro=max(0.,tA.r-tA.g*1.6); totalEmissiveRadiance+=vPos.z>0.?(faroQ>=0.?vec3(1.,.95,.85)*faroQ*(1.2+7.*pow(max(0.,-normalize(vPos-vIn.xyz).z),6.)):vec3(1.,.93,.80)*bi*(.25+.9*bi))*vLuci.z*(1.-.45*sale):vec3(1.,.03,.02)*ro*fanaleQ*(1.2+5.*vLuci.w)*vLuci.z; }`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=max(vernice*.85,max(eVetro,che==3.?.8:0.))*(1.-min(1.,sale*1.35))*(1.-dentroA)*(1.-bianco)*(1.-.9*fugaA); material.clearcoatRoughness=clamp(.03+vernice*.012+.6*sale+.03*n2*(1.-vernice*.6),.03,.7); material.clearcoatF0=mix(material.clearcoatF0,vec3(.058),vernice);')
        .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\n clearcoatRadiance=specchiata(clearcoatRadiance,geometryViewDir,geometryClearcoatNormal,eVetro>.5?.0:material.clearcoatRoughness); if(dA.g>.6&&che<2.5){ radiance=specchiata(radiance,geometryViewDir,normal,material.roughness); radiance=mix(radiance,vec3(dot(radiance,vec3(.3,.5,.2))),.6); } \n#endif')
      if (vetri) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float dietroV=smoothstep(scatola_.w+.05,scatola_.w-.05,vPos.z), velo=mix(mix(.07,fract(vChe.z*5.31)>.62?.74:.2,dietroV),.92,sale); vec3 spec_=(clearcoatSpecularDirect+clearcoatSpecularIndirect)*material.clearcoat*2.; float rifl=clamp(dot(spec_,vec3(.33))*.6,0.,.9); diffuseColor.a=velo+(1.-velo)*rifl; outgoingLight=(totalDiffuse*velo+spec_)/max(diffuseColor.a,.02);\n#include <opaque_fragment>`)
    }
    m.customProgramCacheKey = () => 'macchine' + vetri; return m
  })
}
/** L'ombra morbida sotto la scocca: un rettangolo sfumato steso a terra. Sotto ogni ruota c'è lo scuro stretto del contatto: senza, l'auto sembrava sospesa anche se toccava.
 *  `piedi`, per ogni auto: mezza carreggiata, z delle ruote davanti e di dietro, mezza larghezza del rettangolo; `lunga`: mezza lunghezza. */
const sotto = (quante) => {
  const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); g.setAttribute('piedi', new THREE.InstancedBufferAttribute(new Float32Array(quante * 4), 4)); g.setAttribute('lunga', new THREE.InstancedBufferAttribute(new Float32Array(quante), 1))
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: 'attribute vec4 piedi; attribute float lunga; varying vec2 q, a; varying vec4 vPiedi; void main(){ q=uv*2.-1.; a=vec2(position.x*2.*piedi.w,position.z*2.*lunga); vPiedi=piedi; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 q, a; varying vec4 vPiedi; void main(){ vec2 d=smoothstep(vec2(1.),vec2(.45,.62),abs(q)); float x=max(0.,abs(abs(a.x)-vPiedi.x)-.1), z=min(abs(a.y-vPiedi.y),abs(a.y-vPiedi.z)); float tocca=exp(-x*x/.005-z*z/.014), intorno=exp(-x*x/.016-z*z/.055), k=.7*d.x*d.y; k=1.-(1.-k)*(1.-.55*intorno)*(1.-.85*tocca); gl_FragColor=vec4(mix(vec3(.02,.03,.06),vec3(.008,.01,.016),max(tocca,intorno)),k*smoothstep(1.,.93,abs(q.x))); }' }); return [g, m] }

const POSA = new THREE.Matrix4(), SEDUTO = new THREE.Matrix4(), SFERA = new THREE.Sphere(), PUNTO = new THREE.Vector3()
/** Modello e colore: si tirano a sorte più volte e si tiene l'accoppiata meno vista tra le macchine `vicine` ({ k, tinta, d }). */
const aspetto = (seme, vicine = []) => {
  const p = base(seme); let meglio = 1e9, che = 0
  for (let t = 0; t < 14; t++) { const k = QUALE[Math.floor(caso(seme, 9 + t * 31) * QUALE.length)], tinta = SPESSO[Math.floor(caso(seme, 7 + t * 17) * SPESSO.length)]; let v = 0; for (const o of vicine) { const q = 1 / (2 + o.d); v += (o.k === k ? q : 0) + (o.tinta === tinta ? q * 1.4 : 0) + (o.k === k && o.tinta === tinta ? q * 6 : 0) } if (v < meglio - 1e-6) { meglio = v; p.k = k; p.tinta = tinta; che = t } }
  const F = COLORI[p.tinta]; p.c.set(F[Math.floor(caso(seme, 5 + che) * F.length)]); return p
}
const base = (seme) => ({ k: QUALE[Math.floor(caso(seme, 9) * QUALE.length)], tinta: 0, c: new THREE.Color(), neve: caso(seme, 3) > 0.4 ? 0.45 + 0.75 * caso(seme, 5) : 0, s: caso(seme, 11) })

export class Macchine {
  constructor(gruppo) { this.gruppo = gruppo; this.posti = []; this.celle = new Map(); this.da = [1e9, 1e9] }
  /** Un posto: { m: Matrix4 (posa e misura), seme }. */
aggiungi(posti) { for (const { m, seme } of posti) { const e = m.elements, p = { ...aspetto(seme, this.posti.map((o) => ({ k: o.k, tinta: o.tinta, d: Math.hypot(o.x - e[12], o.z - e[14]) })).filter((o) => o.d < 17)), m, x: e[12], z: e[14], moto: [0, 0, 0, 0] }, k = Math.floor(p.x / 16) * 8192 + Math.floor(p.z / 16); this.posti.push(p); let q = this.celle.get(k); if (!q) this.celle.set(k, (q = [])); q.push(p) } }
  /** Una macchina che andrà per strada: posa da riempire a ogni passo, moto = [giro ruote, sterzo, luci, freno]. */
  nuova(seme, come = null) { const a = aspetto(seme, this.uscite ?? []); if (!come) this.uscite = [{ k: a.k, tinta: a.tinta, d: 0 }, ...(this.uscite ?? []).map((o) => ({ ...o, d: o.d + 3 }))].slice(0, 7); if (come) { a.k = come.k; a.banda = come.banda; a.c.set(come.tinta); a.neve = 0; a.s = 0.15 } return { ...a, neve: !come && caso(seme, 13) > 0.75 ? 0.3 : 0, s: 0.35 + 0.65 * a.s, m: new THREE.Matrix4(), x: 0, z: 0, moto: [0, 0, 1, 0], modello: this.modelli[a.k], chi: [Math.floor(caso(seme, 15) * 4), caso(seme, 17) > 0.6 ? 4 + Math.floor(caso(seme, 19) * 2) : -1] } }
  /** Contro una macchina ferma: il punto da cui allontanarsi, sull'asse lungo. */
  urto(x, z) {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of this.celle.get((Math.floor(x / 16) + i) * 8192 + Math.floor(z / 16) + j) ?? []) {
      const e = p.m.elements, u = (x - p.x) * e[8] + (z - p.z) * e[10], v = (x - p.x) * e[0] + (z - p.z) * e[2]; if (Math.abs(v) < 1.3 && Math.abs(u) < 2.6) { const a = Math.max(-1.3, Math.min(1.3, u)); return [p.x + e[8] * a, p.z + e[10] * a] }
    }
    return null
  }
  /** Quando chi guarda si è mosso di qualche metro si rifanno i conti: vicino il modello pieno, poi due più leggeri, oltre VIA niente. */
  aggiorna(x, z) {
    if (this.dentro) for (const o of this.dentro) if (o.count && !o.visible) o.visible = this.pronta(o)
    if (!this.posti.length || (Math.abs(x - this.da[0]) < 4 && Math.abs(z - this.da[1]) < 4)) return
    if (!this.maglie) { if (this.chiesto) return; if (!this.posti.some((p) => Math.hypot(p.x - x, p.z - z) < VIA + 250)) return; this.chiesto = true; return carica().then((M) => { this.monta(M); this.aggiorna(x, z) }).catch((e) => console.warn('[macchine]', e)) }
    this.da = [x, z]; const [pieno, quante, medio] = QUANTO[ADESSO.nome] ?? QUANTO.media, L = this.maglie.map((q) => q.map(() => [])), ombre = []
    const vicine = this.posti.map((p) => [Math.hypot(p.x - x, p.z - z), p]).filter(([d]) => d < VIA).sort((a, c) => a[0] - c[0])
    this.ferme4 = []; for (const [d, p] of vicine) { p.vere = !!this.ruote?.pronte && d < VERE + 4 && d < pieno && this.ferme4.length < (RUOTATE[ADESSO.nome] ?? 1); if (p.vere) this.ferme4.push(p) }
    vicine.forEach(([d, p], i) => { const l = d < pieno && i < quante ? 0 : d < medio ? 1 : 2; L[p.k][l].push(p); if (l < 2) L[p.k][3].push(p); if (d < 120) ombre.push(p) })
    L.forEach((q, k) => { q.forEach((lista, l) => this.riempi(this.maglie[k][l], lista)); const o = this.dentro[k]; o.ferme = Math.min(q[0].length, o.posti); for (let i = 0; i < o.ferme; i++) this.arreda(o, i, q[0][i]); this.mostra(o, o.ferme) }); const o = this.sotto; o.ferme = o.count = ombre.length; o.visible = !!o.count; ombre.forEach((p, i) => this.stendi(i, p)); this.stese()
  }
  /** L'abitacolo della i-esima: la posa, che cosa c'è dentro, il seme dei colori, gli strumenti accesi. */
  arreda(o, i, p) { p.cose ??= cose(p.s * 977 + p.k, this.modelli[p.k].dentro, { ferma: !p.chi, accanto: p.chi?.[1] > 0 }); o.setMatrixAt(i, p.m); o.abita.setXYZW(i, p.cose, p.s, p.chi ? 1 : 0, 0) }
  /** La carrozzeria di questo abitacolo si può già disegnare? La guardia prepara un programma per volta: arrivando di colpo si vedeva prima l'interno da solo, un guscio nero senza macchina. */
  pronta(o) { return this.carrozza(o.corpo) }
  /** Questa carrozzeria si può già disegnare, con tutti i suoi materiali? */
  carrozza(q) { return disegnabile({ userData: {}, traverse: (f) => { for (const m of q.material) f(Object.create(q, { material: { value: m } })) } }) }
  /** A questa distanza, quale dei tre modelli si usa per chi è in marcia. */
  livello(d) { const [pieno, , medio] = QUANTO[ADESSO.nome] ?? QUANTO.media; return d < pieno ? 0 : d < medio * 1.3 ? 1 : 2 }
  mostra(o, n) { o.count = n; o.visible = n > 0 && this.pronta(o); o.instanceMatrix.needsUpdate = o.abita.needsUpdate = true }
  scrivi(o, i, p) { o.setMatrixAt(i, p.m); o.setColorAt(i, p.c); o.neve.setXY(i, p.neve, p.banda ? -p.s : p.s); o.moto.setXYZW(i, p.moto[0], p.moto[1], p.moto[2], p.moto[3] + (p.vere ? 2 : 0)) }
  riempi(o, lista) {
    o.ferme = Math.min(lista.length, o.posti); for (let i = 0; i < o.ferme; i++) this.scrivi(o, i, lista[i]); o.count = o.ferme; if (o.ferme) o.computeBoundingSphere(); else o.boundingSphere = new THREE.Sphere(new THREE.Vector3(), -1); o.base = o.boundingSphere.clone(); this.chiudi(o, o.ferme)
  }
  chiudi(o, n) { o.visible = !!n; for (const a of [o.instanceMatrix, o.instanceColor, o.neve, o.moto]) a.needsUpdate = true; if (o.ombra) { o.quante = n; o.count = 0 } else o.count = n }
  /** Lamiera e vetri hanno due programmi: se quello dei vetri era pronto prima, per strada restava un parabrezza per aria. I vetri aspettano la lamiera; un gruppo vuoto passa lo stesso dalla guardia, che intanto lo prepara. */
  aspettano(o, si) { const G = o.geometry.groups; if (G.length < 2) return; o.vetri ??= G[1].count; G[1].count = si ? o.vetri : 0 }
  /** A ogni fotogramma: le macchine in marcia si accodano alle ferme nelle stesse maglie, con chi guida dentro quelle vicine. */
  muovi(lista, x, z) {
    // finché la scheda prepara la carrozzeria l'auto non c'è: se no restavano per strada ruote, vetri e i pupazzi seduti per aria. La carrozzeria si mette sempre: è mettendola che la scheda la prepara
    const viste = new Map(), intera = (p, d) => { const o = this.maglie[p.k][this.livello(d)]; if (!viste.has(o)) viste.set(o, this.carrozza(o)); return viste.get(o) }
    if (this.maglie) for (const q of this.maglie) for (const o of q) if (o.visible && o.geometry.groups.length > 1) { if (!viste.has(o)) viste.set(o, this.carrozza(o)); this.aspettano(o, viste.get(o)) }
    if (this.maglie) { // le ruote vere: prima chi si muove, poi le ferme più vicine
      this.ruote ??= new RuoteVere(this.gruppo); const quante = RUOTATE[ADESSO.nome] ?? 1, erano = this.ruote.pronte, si = this.ruote.prepara() && quante > 0; if (si && !erano) this.da = [1e9, 1e9]
      const L = []; for (const p of lista) p.d_ = Math.hypot(p.x - x, p.z - z); for (const p of [...lista].sort((a, b) => a.d_ - b.d_)) { p.vere = si && p.d_ < VERE && L.length < quante && intera(p, p.d_); if (p.vere) L.push(p) }
      // una ferma già scelta ha il guscio senza ruote: non si può lasciarla senza, quindi le ferme non si contano sul limite di chi passa
      if (L.length || this.ferme4 !== this.messe || this.mosseV) { this.ruote.passo([...(this.ferme4 ?? []), ...L].map((p) => ({ m: p.m, modello: this.modelli[p.k], moto: p.moto, s: p.s }))); this.messe = this.ferme4; this.mosseV = L.length }
    }
    if (!this.maglie || (!lista.length && !this.mosse)) return
    this.mosse = lista.length; const [pieno] = QUANTO[ADESSO.nome] ?? QUANTO.media, dentro = GUIDA.map(() => []), uso = new Map()
    const metti = (o, p) => { const i = o.ferme + (uso.get(o) ?? 0); if (i >= o.posti + IN_MOTO) return; uso.set(o, i - o.ferme + 1); this.scrivi(o, i, p); (o.boundingSphere ??= new THREE.Sphere()).copy(uso.get(o) > 1 ? o.boundingSphere : o.base).union(SFERA.set(PUNTO.set(p.x, p.m.elements[13] + 0.7, p.z), 3.2)) }
    let ombre = this.sotto.ferme ?? 0
    for (const p of lista) {
      const d = Math.hypot(p.x - x, p.z - z), l = this.livello(d); metti(this.maglie[p.k][l], p); if (!intera(p, d)) continue; if (!l) { const o = this.dentro[p.k], i = o.ferme + (uso.get(o) ?? 0); if (i < o.posti + IN_MOTO) { uso.set(o, i - o.ferme + 1); this.arreda(o, i, p) } } if (l < 2) metti(this.maglie[p.k][3], p)
      if (d < 120) this.stendi(ombre++, p); if (d < Math.max(pieno, 22) && this.modelli[p.k].volante) { if (!p.chiVero?.s) dentro[p.chi[0]].push([p, 1]); if (p.chi[1] > 0 && !p.chiVero?.d) dentro[p.chi[1]].push([p, -1]) } // chiVero: la persona vera di gente-ferma.js
    }
    const prima = this.usate ?? new Set(); this.usate = new Set(uso.keys()); for (const o of new Set([...prima, ...this.usate])) if (o.abita) this.mostra(o, o.ferme + (uso.get(o) ?? 0)); else { this.chiudi(o, o.ferme + (uso.get(o) ?? 0)); if (o.visible && viste.has(o)) this.aspettano(o, viste.get(o)) }
    if (this.sotto.visible = ombre > 0) { this.sotto.count = ombre; this.stese() }
    dentro.forEach((q, i) => { if (q.length) this.persona(i); const o = this.gente[i]; if (!o?.isMesh) return; o.visible = q.length > 0; o.count = Math.min(q.length, 6); q.slice(0, 6).forEach(([p, lato], j) => { const [a, b, c] = this.modelli[p.k].volante; o.setMatrixAt(j, POSA.copy(p.m).multiply(SEDUTO.makeScale(0.93, 0.93, 0.93).setPosition(a * lato, b - 1.09, c - 0.37))) }); if (q.length) o.instanceMatrix.needsUpdate = true })
  }
  /** Chi guida si costruisce la prima volta che serve, nell'operaio della folla. */
  persona(i) {
    if (this.gente[i]) return; this.gente[i] = {}; const [posa, chi] = GUIDA[i]
    modellata('guida', posa, 1).then((g) => { O.indicizza(g); g.morphAttributes = {}; { const I = g.index.array, y = g.attributes.position; g.setIndex(Array.from({ length: I.length / 3 }, (_, k) => [I[k * 3], I[k * 3 + 1], I[k * 3 + 2]]).filter((t) => t.some((v) => y.getY(v) > 0.62)).flat()) } // sotto il cruscotto non si vede niente
    const m = O.materialePersona({ ...O.vestito(chi), corpo: posa % 2 ? 7 : 3, viso: posa % 2 ? 2 : [0, 1, 3][chi % 3] }), o = new THREE.InstancedMesh(g, m, 6); o.count = 0; o.frustumCulled = false; o.receiveShadow = true; this.gruppo.add(o); this.gente[i] = o })
  }
  /** L'ombra i è quella dell'auto p. */
  stendi(i, p) { const { largo, lungo, ruote: R } = this.modelli[p.k], o = this.sotto, { piedi, lunga } = o.geometry.attributes, l = largo * 1.14, h = lungo * 1.02; o.setMatrixAt(i, POSA.copy(p.m).multiply(SEDUTO.makeScale(l, 1, h).setPosition(0, 0.03, 0))); piedi.setXYZW(i, Math.abs(R[0][0]), R[0][2], R[2][2], l / 2); lunga.setX(i, h / 2) }
  stese() { const o = this.sotto; o.instanceMatrix.needsUpdate = o.geometry.attributes.piedi.needsUpdate = o.geometry.attributes.lunga.needsUpdate = true }
  monta(M) {
    this.modelli = M; this.gente = []; const n = M.map((_, k) => this.posti.filter((p) => p.k === k).length)
    this.maglie = M.map(({ livelli, materiali }, k) => [...livelli, livelli[1].clone()].map((g, l) => { // la quarta fa solo ombra: il modello di mezzo, contato zero quando si disegna
      const t = l ? n[k] : Math.min(n[k], 12), N = t + IN_MOTO, suo = Object.assign(new THREE.BufferGeometry(), { boundingSphere: g.boundingSphere }), o = new THREE.InstancedMesh(suo, materiali, N); o.posti = t; o.ferme = 0; o.base = new THREE.Sphere(new THREE.Vector3(), -1); o.setColorAt(0, new THREE.Color()); o.neve = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2); o.moto = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); g.setAttribute('neve', o.neve); g.setAttribute('moto', o.moto)
      for (const [n, a] of Object.entries(g.attributes)) suo.setAttribute(n, a); suo.setIndex(g.index); for (const r of g.groups) suo.addGroup(r.start, r.count, r.materialIndex) // gli stessi dati, ma i gruppi sono suoi: aspettano() ci spegne i vetri, e chi misura il parabrezza dal modello (vetro-vivo.js) non se ne accorge
      o.castShadow = o.ombra = l === 3; o.receiveShadow = true; if (l === 3) { o.onBeforeShadow = () => { o.count = o.quante }; o.onAfterShadow = () => { o.count = 0 } } o.count = 0; o.visible = false; this.gruppo.add(o); return o
    }))
    this.dentro = M.map(({ dentro: d }, k) => { const t = Math.min(n[k], 12), N = t + IN_MOTO, o = new THREE.InstancedMesh(d.g, d.materiale, N); o.posti = t; o.ferme = 0; o.corpo = this.maglie[k][0]; o.abita = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); d.g.setAttribute('abita', o.abita); if (d.base) d.g.setDrawRange(0, d.base); /* le cuciture solo sull'auto che si guida */ serieNelCampo([o]); o.receiveShadow = true; o.userData.vetro = true; this.mostra(o, 0); this.gruppo.add(o); return o })
    this.sotto = new THREE.InstancedMesh(...sotto(this.posti.length + IN_MOTO), this.posti.length + IN_MOTO); this.sotto.frustumCulled = false; this.sotto.visible = false; this.sotto.renderOrder = 1; this.gruppo.add(this.sotto)
  }
}
