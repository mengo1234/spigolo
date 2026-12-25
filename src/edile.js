// Gli attrezzi del muratore e del carpentiere: materiali disegnati qui e pezzi (muri con le finestre rientrate, tetti con
// travi, gronde e neve spessa, balconi, terrazze, arredi) con cui rifugi-veri.js monta ogni rifugio.
// Tutto finisce in poche maglie: i legni, le scandole e le pietre sono una texture sola ciascuno, tinta vertice per vertice.
import * as THREE from 'three'
import { folla, genteViva } from './folla.js'
import { occludi } from './ombre.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

export const caso = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x) }
const PI = Math.PI, V = (a) => new THREE.Vector3(...a)

// ───────── Materiali
const TAVOLE = 14 // quante assi in una ripetizione della texture del legno
/** Texture disegnata più la sua mappa di rilievo, ricavata dalle stesse altezze (a metà risoluzione). */
function trama(disegna, { lato = 512, forza = 2.5 } = {}) {
  const tela = () => { const c = document.createElement('canvas'); c.width = c.height = lato; return c }
  const c = tela(), a = tela(), x = c.getContext('2d'), y = a.getContext('2d'); disegna(x, y, lato)
  const m = lato / 2, b = document.createElement('canvas'); b.width = b.height = m; const bk = b.getContext('2d', { willReadFrequently: true }); bk.drawImage(a, 0, 0, m, m)
  const alte = bk.getImageData(0, 0, m, m).data, n = new ImageData(m, m), q = (u, v) => alte[(((v + m) % m) * m + ((u + m) % m)) * 4] / 255
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
    const nx = (q(i - 1, j) - q(i + 1, j)) * forza, ny = (q(i, j + 1) - q(i, j - 1)) * forza, l = Math.hypot(nx, ny, 1), k = (j * m + i) * 4
    n.data[k] = 127.5 + 127.5 * nx / l; n.data[k + 1] = 127.5 + 127.5 * ny / l; n.data[k + 2] = 127.5 + 127.5 / l; n.data[k + 3] = 255
  }
  bk.putImageData(n, 0, 0)
  const tex = (img, colore) => { const t = new THREE.CanvasTexture(img); if (colore) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t }
  return { map: tex(c, true), normalMap: tex(b) }
}
const DISEGNI = {
  /** Assi segate: vena, nodi, fessure, teste dei chiodi. In grigio caldo: la tinta la mette il pezzo. */
  legno: () => trama((x, y, w) => {
    const a = w / TAVOLE
    for (let i = 0; i < TAVOLE; i++) {
      const y0 = i * a, l = 188 + 58 * caso(i + 3), r = 6 * (caso(i * 5) - 0.5)
      x.fillStyle = `rgb(${l + 5 + r},${l},${l - 7 - r})`; x.fillRect(0, y0, w, a); y.fillStyle = '#bcbcbc'; y.fillRect(0, y0, w, a)
      const nodi = [0, 1].map((k) => [caso(i * 7 + k * 3) * w, y0 + a * (0.3 + 0.4 * caso(i + k * 5))]).filter((_, k) => caso(i * 11 + k) > 0.35)
      for (let k = 0; k < 13; k++) { // la vena scansa i nodi
        const yy = y0 + (k + 0.5 * caso(i + k)) / 13 * a, al = 0.07 + 0.2 * caso(k * 3 + i)
        for (const [ctx, col] of [[x, `rgba(62,38,20,${al})`], [y, `rgba(0,0,0,${al * 0.6})`]]) {
          ctx.strokeStyle = col; ctx.lineWidth = 0.7 + caso(k + i * 2) * 1.5; ctx.beginPath()
          for (let s = 0; s <= w; s += 12) { let d = Math.sin(s * 0.0123 * 2 + k * 0.5 + i) * 1.1; for (const [nx, ny] of nodi) { const u = (s - nx) / 26; d += (yy >= ny ? 1 : -1) * 4.2 * Math.exp(-u * u) } ctx[s ? 'lineTo' : 'moveTo'](s, Math.min(y0 + a - 1.5, Math.max(y0 + 1.5, yy + d))) }
          ctx.stroke()
        }
      }
      for (const [nx, ny] of nodi) { const g = x.createRadialGradient(nx, ny, 0, nx, ny, 6); g.addColorStop(0, 'rgba(48,26,12,.85)'); g.addColorStop(0.6, 'rgba(70,42,22,.6)'); g.addColorStop(1, 'rgba(90,60,36,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(nx, ny, 7, 5, 0, 0, 7); x.fill() }
      if (caso(i * 17) > 0.5) { x.strokeStyle = 'rgba(20,10,5,.55)'; x.lineWidth = 1.1; const s0 = caso(i * 19) * w * 0.6; x.beginPath(); x.moveTo(s0, y0 + a * 0.5); x.lineTo(s0 + 60 + 90 * caso(i), y0 + a * 0.53); x.stroke() }
      x.fillStyle = 'rgba(18,10,5,.9)'; x.fillRect(0, y0, w, 2.2); x.fillStyle = 'rgba(255,240,215,.22)'; x.fillRect(0, y0 + 2.4, w, 1.2); x.fillStyle = 'rgba(30,16,8,.25)'; x.fillRect(0, y0 + a - 2, w, 2); y.fillStyle = '#111'; y.fillRect(0, y0, w, 2.6)
      const g1 = caso(i * 3.7) * w; x.fillStyle = 'rgba(18,10,5,.8)'; x.fillRect(g1, y0, 1.6, a); y.fillStyle = '#222'; y.fillRect(g1, y0, 2.4, a)
      x.fillStyle = 'rgba(30,28,28,.8)'; for (const d of [-6, 7]) for (const e of [0.27, 0.73]) x.fillRect(g1 + d, y0 + a * e, 1.8, 1.8)
    }
  }, { forza: 2.2 }),
  /** Scandole: file sfalsate, bordi irregolari, l'ombra della fila di sopra. */
  scandole: () => trama((x, y, w) => {
    const file = 12, a = w / file
    x.fillStyle = '#4a4540'; x.fillRect(0, 0, w, w); y.fillStyle = '#222'; y.fillRect(0, 0, w, w)
    for (let r = 0; r < file; r++) for (let k = 0, xx = -caso(r * 7) * 30; xx < w; k++) {
      const l = 21 + 24 * caso(r * 31 + k), v = 158 + 88 * caso(r * 5 + k * 3.3), giu = 4 * caso(r * 13 + k * 7)
      for (const X of [xx, xx + w]) {
        x.fillStyle = `rgb(${v + 6},${v},${v - 8})`; x.fillRect(X, r * a + giu - 4, l - 2, a)
        for (let q = 0; q < 6; q++) { x.fillStyle = `rgba(50,32,18,${0.08 + 0.2 * caso(q + k)})`; x.fillRect(X + 2 + caso(q * 3 + k + r) * (l - 6), r * a, 1, a - 3 + giu) }
        const g = y.createLinearGradient(0, r * a, 0, r * a + a); g.addColorStop(0, '#4a4a4a'); g.addColorStop(1, '#eeeeee'); y.fillStyle = g; y.fillRect(X, r * a + giu - 4, l - 2, a)
      }
      xx += l
    }
    for (let r = 0; r < file; r++) { const g = x.createLinearGradient(0, r * a, 0, r * a + 11); g.addColorStop(0, 'rgba(14,8,4,.7)'); g.addColorStop(1, 'rgba(14,8,4,0)'); x.fillStyle = g; x.fillRect(0, r * a, w, 11) }
  }, { forza: 3 }),
  /** Pietra a spacco in corsi irregolari. */
  pietra: () => trama((x, y, w) => {
    x.fillStyle = '#8a857c'; x.fillRect(0, 0, w, w); y.fillStyle = '#2c2c2c'; y.fillRect(0, 0, w, w)
    const corsi = [62, 48, 70, 52, 60, 44, 66, 50, 60]; let yy = 0
    corsi.forEach((a, r) => {
      const largh = []; let t = 0; while (t < w) { const l = 44 + 74 * caso(r * 17 + largh.length); largh.push(l); t += l } const s = w / t; let u = caso(r) * 50
      largh.forEach((l0, k) => {
        const l = l0 * s, v = 118 + 84 * caso(k * 5 + r * 3), c = 16 * (caso(r + k * 9) - 0.4), P = [[4, 6], [l * 0.35, 3], [l * 0.7, 4], [l - 5, 6], [l - 3, a * 0.55], [l - 6, a - 5], [l * 0.5, a - 3], [5, a - 6], [3, a * 0.45]]
        for (const X of [u, u - w]) {
          const via = (ctx) => { ctx.beginPath(); P.forEach(([p, q], i) => ctx[i ? 'lineTo' : 'moveTo'](X + p + (caso(k + i * 3 + r) - 0.5) * 6, yy + q + (caso(r * 5 + i + k) - 0.5) * 5)); ctx.closePath() }
          via(x); x.fillStyle = `rgb(${v + c},${v},${v - 8 - c})`; x.fill(); x.save(); x.clip()
          for (let p = 0; p < 60; p++) { x.fillStyle = caso(p + k) > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(30,24,18,.15)'; x.beginPath(); x.ellipse(X + caso(p * 3 + k) * l, yy + caso(p * 7 + r) * a, 1 + 6 * caso(p), 1 + 2.5 * caso(p + 4), caso(p) * 3, 0, 7); x.fill() }
          x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(X, yy, l, 6); x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(X, yy + a - 9, l, 9); x.restore()
          via(y); const g = y.createLinearGradient(X, yy, X + l * 0.3, yy + a); g.addColorStop(0, '#f0f0f0'); g.addColorStop(1, '#b4b4b4'); y.fillStyle = g; y.fill()
        }
        u += l
      }); yy += a
    })
  }, { forza: 3.2 }),
  /** Intonaco a frattazzo: quasi bianco, con le gore dell'acqua e un'ombra di sporco. */
  intonaco: () => trama((x, y, w) => {
    x.fillStyle = '#f1efea'; x.fillRect(0, 0, w, w); y.fillStyle = '#808080'; y.fillRect(0, 0, w, w)
    for (let k = 0; k < 2600; k++) { const X = caso(k) * w, Y = caso(k * 1.7) * w, r = 1 + 5 * caso(k * 3); x.fillStyle = caso(k * 5) > 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(150,140,124,.05)'; x.beginPath(); x.ellipse(X, Y, r * 1.6, r, caso(k) * 3, 0, 7); x.fill(); y.fillStyle = caso(k * 7) > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)'; y.beginPath(); y.ellipse(X, Y, r, r * 0.6, caso(k) * 3, 0, 7); y.fill() }
    for (let k = 0; k < 9; k++) { const X = caso(k * 3) * w, l = 40 + 120 * caso(k), su = caso(k * 13) * (w - l), m = 9 + 12 * caso(k * 9); for (let i = 0; i < m; i++) { const al = 0.045 * Math.sin((i + 0.5) / m * Math.PI) ** 2, g = x.createLinearGradient(0, su, 0, su + l); g.addColorStop(0, 'rgba(110,98,80,0)'); g.addColorStop(0.25, `rgba(110,98,80,${al})`); g.addColorStop(1, 'rgba(110,98,80,0)'); x.fillStyle = g; x.fillRect(X + i, su, 1, l) } }
  }, { lato: 256, forza: 0.5 }),
}
/** I vetri: quattro file di quadrotti. 0 stanze buie col cielo riflesso e le tende, 1 le stesse accese, 2 e 3 vetrate grandi. */
function vetri() {
  const c = document.createElement('canvas'), e = document.createElement('canvas'); c.width = c.height = e.width = e.height = 512; const x = c.getContext('2d'), l = e.getContext('2d'); l.fillStyle = '#000'; l.fillRect(0, 0, 512, 512)
  const S = 128
  for (let r = 0; r < 4; r++) for (let k = 0; k < (r < 2 ? 4 : 2); k++) {
    const w = r < 2 ? S : 2 * S, X = k * w, Y = r * S, accesa = r % 2 === 1, g = x.createLinearGradient(X, Y, X + w * 0.5, Y + S)
    x.save(); x.beginPath(); x.rect(X, Y, w, S); x.clip()
    if (accesa) { g.addColorStop(0, '#ffdfa0'); g.addColorStop(0.5, '#f3b45c'); g.addColorStop(1, '#a86a2c') } else { g.addColorStop(0, '#8fa9c0'); g.addColorStop(0.42, '#4a6076'); g.addColorStop(0.46, '#2c3a48'); g.addColorStop(1, '#141c24') }
    x.fillStyle = g; x.fillRect(X, Y, w, S)
    // dentro: lampada, schienali e qualcosa sui tavoli
    if (r > 1) for (let q = 0; q < 6; q++) { const u = X + 14 + q * w / 6; x.fillStyle = accesa ? 'rgba(90,48,16,.75)' : 'rgba(10,12,14,.6)'; x.fillRect(u, Y + 78 + 10 * caso(q + k), 26, 60); x.fillStyle = accesa ? '#fff3cf' : 'rgba(255,205,130,.55)'; x.beginPath(); x.arc(u + 12, Y + 30 + 8 * caso(q * 3 + k), 4.5, 0, 7); x.fill() }
    else { x.fillStyle = accesa ? '#fff2cc' : 'rgba(0,0,0,.25)'; x.beginPath(); x.arc(X + S / 2, Y + 30, 7, 0, 7); x.fill(); x.fillStyle = accesa ? 'rgba(80,44,18,.5)' : 'rgba(6,8,10,.4)'; x.fillRect(X + 20 + 30 * caso(k + r), Y + 84, 50, 44) }
    if (r < 2) for (const d of [0, 1]) { const u = X + (d ? S : 0), s = d ? -1 : 1, W = 26 + 14 * caso(k * 3 + d + r); x.fillStyle = accesa ? 'rgba(255,240,212,.92)' : 'rgba(224,222,214,.85)'; x.beginPath(); x.moveTo(u, Y); x.lineTo(u + s * W * 1.35, Y); x.quadraticCurveTo(u + s * W, Y + 70, u + s * W * 0.55, Y + S); x.lineTo(u, Y + S); x.fill(); for (let q = 1; q < 5; q++) { x.strokeStyle = 'rgba(120,96,70,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(u + s * W * 0.27 * q, Y); x.lineTo(u + s * W * 0.12 * q, Y + S); x.stroke() } }
    if (r === 0 && k > 1) { x.fillStyle = 'rgba(232,230,222,.7)'; x.fillRect(X, Y + 74, S, 54); for (let q = 0; q < 8; q++) { x.fillStyle = 'rgba(150,140,124,.4)'; x.fillRect(X + q * 16 + 6, Y + 74, 3, 54) } }
    if (!accesa) { x.fillStyle = 'rgba(200,222,240,.16)'; x.beginPath(); x.moveTo(X + w * 0.1, Y); x.lineTo(X + w * 0.42, Y); x.lineTo(X + w * 0.16, Y + S); x.lineTo(X - w * 0.12, Y + S); x.fill() }
    x.restore(); if (accesa) l.drawImage(c, X, Y, w, S, X, Y, w, S)
  }
  const tex = (img) => { const t = new THREE.CanvasTexture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
  return new THREE.MeshStandardMaterial({ map: tex(c), emissiveMap: tex(e), emissive: 0xffffff, emissiveIntensity: 0.62, roughness: 0.08, metalness: 0.25, envMapIntensity: 1.5 })
}
/** Neve calpestata: impronte e strisce, per i vialetti. */
function orme() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, 'rgba(150,160,178,0)'); g.addColorStop(0.25, 'rgba(150,160,178,.42)'); g.addColorStop(0.75, 'rgba(150,160,178,.42)'); g.addColorStop(1, 'rgba(150,160,178,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 256)
  for (let k = 0; k < 46; k++) { const X = 26 + 76 * caso(k * 3), Y = caso(k * 7) * 256, a = (caso(k) - 0.5) * 0.7 + (k % 2 ? 0 : PI); for (const dy of [-256, 0, 256]) { x.save(); x.translate(X, Y + dy); x.rotate(a); x.fillStyle = `rgba(${120 + 30 * caso(k)},${134 + 26 * caso(k)},164,${0.3 + 0.25 * caso(k * 9)})`; x.beginPath(); x.ellipse(0, -4, 4.4, 7, 0, 0, 7); x.ellipse(0, 7, 3.6, 4, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(-5, 11, 10, 1.6); x.restore() } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4
  return new THREE.MeshStandardMaterial({ map: t, vertexColors: true, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
}

let BASI
/** I materiali di base (uno per texture) e, sopra, le tinte: M.legno, M.scuro… sono la stessa maglia con un colore diverso. */
export function materiali() {
  if (BASI) return BASI
  const std = (o) => new THREE.MeshStandardMaterial(o), pigro = {}, B = {
    get legno() { return (pigro.legno ??= pronto(std({ ...DISEGNI.legno(), vertexColors: true, roughness: 0.8 }), 2.3, 'legno')) },
    get scandole() { return (pigro.scandole ??= pronto(std({ ...DISEGNI.scandole(), vertexColors: true, roughness: 0.86 }), 2.0)) },
    get pietra() { return (pigro.pietra ??= pronto(std({ ...DISEGNI.pietra(), vertexColors: true, roughness: 0.92 }), 2.6)) },
    get intonaco() { return (pigro.intonaco ??= pronto(std({ ...DISEGNI.intonaco(), vertexColors: true, roughness: 0.92 }), 2.4)) },
    get tinta() { return (pigro.tinta ??= pronto(std({ vertexColors: true, roughness: 0.78 }), 1)) },
    get metallo() { return (pigro.metallo ??= pronto(std({ vertexColors: true, roughness: 0.42, metalness: 0.55 }), 1)) },
    get neve() { return (pigro.neve ??= pronto(std({ color: 0xf2f6fc, roughness: 0.93 }), 1, 'neve')) },
    get vetro() { return (pigro.vetro ??= pronto(vetri(), 1, 'vetro')) },
    get lastra() { return (pigro.lastra ??= pronto(std({ color: 0xbcd8ea, roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.3 }), 1)) },
    get ghiaccio() { return (pigro.ghiaccio ??= pronto(std({ color: 0xd8ecff, roughness: 0.08, transparent: true, opacity: 0.72 }), 1)) },
    get orme() { return (pigro.orme ??= pronto(orme(), 1, 'orme')) },
  }
  function pronto(m, metri, tipo = '') { m.userData.metri = metri; m.userData.tipo = tipo; if (tipo !== 'vetro' && tipo !== 'neve') m.userData.tenue = 0.1; return m }
  /** Una tinta: `vert` assi in piedi, `neve` quanta se ne posa sopra (0–1), `mosso` quanto cambia da pezzo a pezzo. */
  const T = (base, hex, o = {}) => ({ get base() { return B[base] }, c: new THREE.Color(hex), vert: false, neve: 1, mosso: base === 'legno' ? 0.13 : 0.03, ...o })
  const legni = { miele: 0xd39a5c, legno: 0xb87c4a, larice: 0xc4814a, vecchio: 0x8a6446, scuro: 0x5c3f2a, nero: 0x3f2d22, grigio: 0x9a9083, chiaro: 0xe2b880, rossiccio: 0xa05a34, arancio: 0xbd7d4a, taupe: 0x7c6c5e }
  const M = { T, B, legni }
  for (const [n, h] of Object.entries(legni)) { M[n] = T('legno', h); M[n + 'V'] = T('legno', h, { vert: true }); M[n + 'P'] = T('legno', h, { neve: 0.32 }) } // P: spazzato, ci resta poca neve
  const s = (n, h, o) => { M['scandole' + n] = T('scandole', h, o) }; s('', 0xa06a44); s('Scure', 0x6b4a34); s('Grigie', 0x9c9184); s('Nere', 0x55504c); s('Rosse', 0x9a4a34); s('Ardesia', 0x6c737b); s('Cotto', 0xb46a48)
  Object.assign(M, {
    pietra: T('pietra', 0xffffff), pietraChiara: T('pietra', 0xfff8ec), pietraScura: T('pietra', 0xa8a29a), lastre: T('pietra', 0xe6e2da, { neve: 0.3 }), cemento: T('intonaco', 0xa9a8a4), antracite: T('intonaco', 0x4a4d50), rovere: T('legno', 0xb4946c),
    intonaco: T('intonaco', 0xffffff), crema: T('intonaco', 0xf4e6c8), panna: T('intonaco', 0xfaf2e2),
    bianco: T('tinta', 0xf4f2ec), telaio: T('tinta', 0xece6d8), telaioLegno: T('tinta', 0x9a663c), telaioScuro: T('tinta', 0x33261c), buio: T('tinta', 0x0b0806, { neve: 0 }), rosso: T('tinta', 0xa8201c), vermiglio: T('tinta', 0xb3282a), mattone: T('tinta', 0x7c2020), ocra: T('tinta', 0xd29a26), verde: T('tinta', 0x2f6b45), verdone: T('tinta', 0x1f4a34), azzurro: T('tinta', 0x2a5585, { neve: 0.35 }), giallo: T('tinta', 0xf0b722, { neve: 0.35 }), arancione: T('tinta', 0xe07820), abete: T('tinta', 0x1f4a30), tela: T('tinta', 0xf2efe6, { neve: 0.35 }), telaCrema: T('tinta', 0xe8dcc0), vimini: T('tinta', 0x4a3626), roccia: T('tinta', 0x77716a), birra: T('tinta', 0xe0a030, { neve: 0 }), ceramica: T('tinta', 0xf4f1ea, { neve: 0 }), feltro: T('tinta', 0x7a2230, { neve: 0 }), pelo: T('tinta', 0xd8cdbb, { neve: 0 }), terracotta: T('tinta', 0x9a5636),
    ferro: T('metallo', 0x2b3036), lamiera: T('metallo', 0x3a4046), zinco: T('metallo', 0x9aa1a8), rame: T('metallo', 0x8a4a30), inox: T('metallo', 0xc4c8cc), pannello: T('metallo', 0x151d33, { neve: 0.25 }), vermiglioMet: T('metallo', 0xa8282a),
    neve: T('neve', 0xffffff), vetro: T('vetro', 0xffffff), lastra: T('lastra', 0xffffff), ghiaccio: T('ghiaccio', 0xffffff), orme: T('orme', 0xffffff),
    sci: [0xd9201c, 0x1657b8, 0xf2b705, 0x10161e, 0x17a3a8, 0xe8e8ea].map((c) => T('tinta', c, { neve: 0.3 })),
  })
  return (BASI = M)
}

// ───────── Il cantiere
/** Raccoglie i pezzi per materiale. Tre gruppi: 0 la struttura, 1 i particolari (spariscono da lontano, senza ombra), 2 gli arredi. */
export class Cantiere {
  constructor() { this.maglie = new Map(); this.M4 = new THREE.Matrix4(); this.pila = []; this.gente = []; this.cartelli = []; this.gruppo = 0; this.n = 0; this.muri = []; this.piani = []; this.sentieri = [] }
  /** Tutto quello che `fai` monta sta in un sistema spostato e girato. */
  entro(x, y, z, giro, fai) { this.pila.push(this.M4.clone()); this.M4.multiply(new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z)); fai(); this.M4 = this.pila.pop() }
  in(gruppo, fai) { const g = this.gruppo; this.gruppo = Math.max(g, gruppo); fai(); this.gruppo = g }
  foglio(m) { const k = m.base.uuid + this.gruppo; let q = this.maglie.get(k); if (!q) this.maglie.set(k, (q = { m: m.base, g: this.gruppo, p: [], n: [], u: [], c: [] })); return q }
  tinta(m) { const k = 1 + (caso(++this.n * 1.37) - 0.5) * 2 * m.mosso; return [m.c.r * k, m.c.g * k, m.c.b * k, m.neve] }
  /** Un triangolo con normali (o una sola, piatta) e punti del disegno. */
  tri(F, col, a, b, c, na, nb, nc, ua, ub, uc) {
    const e = this.M4.elements
    for (const [p, n, u] of [[a, na, ua], [b, nb, ub], [c, nc, uc]]) {
      F.p.push(e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14])
      F.n.push(e[0] * n[0] + e[4] * n[1] + e[8] * n[2], e[1] * n[0] + e[5] * n[1] + e[9] * n[2], e[2] * n[0] + e[6] * n[1] + e[10] * n[2]); F.u.push(u[0], u[1]); F.c.push(col[0], col[1], col[2], col[3])
    }
  }
  /** Quattro angoli in senso antiorario; il disegno in metri se non si dice altro. */
  quad(m, a, b, c, d, uv = null, col = this.tinta(m)) {
    const F = this.foglio(m), n = norma4(a, b, c, d), s = m.base.userData.metri
    const U = uv ?? [a, b, c, d].map((p) => { const [ax, ay, az] = n.map(Math.abs), q = ax > az && ax > ay ? [p[2] / s, p[1] / s] : ay > ax && ay > az ? [p[0] / s, p[2] / s] : [p[0] / s, p[1] / s]; return m.vert ? [q[1], q[0]] : q })
    this.tri(F, col, a, b, c, n, n, n, U[0], U[1], U[2]); this.tri(F, col, a, c, d, n, n, n, U[0], U[2], U[3])
  }
  /** Una geometria di three qualunque, nello spazio di adesso. */
  metti(g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed()
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
    const F = this.foglio(m), col = this.tinta(m), p = g.attributes.position, n = g.attributes.normal, s = m.base.userData.metri, vedi = (A, i) => [A.getX(i), A.getY(i), A.getZ(i)]
    const punto = (P, N) => { const [ax, ay, az] = N.map(Math.abs), q = ax > az && ax > ay ? [P[2] / s, P[1] / s] : ay > ax && ay > az ? [P[0] / s, P[2] / s] : [P[0] / s, P[1] / s]; return m.vert ? [q[1], q[0]] : q }
    for (let i = 0; i < p.count; i += 3) { const a = vedi(p, i), b = vedi(p, i + 1), c = vedi(p, i + 2), na = vedi(n, i), nb = vedi(n, i + 1), nc = vedi(n, i + 2); this.tri(F, col, a, b, c, na, nb, nc, punto(a, na), punto(b, nb), punto(c, nc)) }
  }
  /** Un pezzo squadrato fra due punti: la vena corre per il lungo e un travetto sta tutto in una tavola del disegno. `via` = facce da saltare. */
  asta(A, B, lx, ly, m, su = [0, 1, 0]) {
    const a = V(A), b = V(B), d = b.clone().sub(a), L = d.length(), t = d.normalize(), S = V(su); if (Math.abs(t.dot(S)) > 0.99) S.set(0, 0, 1)
    const X = new THREE.Vector3().crossVectors(S, t).normalize(), Y = new THREE.Vector3().crossVectors(t, X), F = this.foglio(m), col = this.tinta(m), legno = m.base.userData.tipo === 'legno', s = m.base.userData.metri
    const P = (e, i, j) => { const o = e ? b : a; return [o.x + X.x * i * lx / 2 + Y.x * j * ly / 2, o.y + X.y * i * lx / 2 + Y.y * j * ly / 2, o.z + X.z * i * lx / 2 + Y.z * j * ly / 2] }
    const u0 = caso(this.n * 2.3) * 7, tav = Math.floor(caso(this.n * 5.1) * TAVOLE)
    const faccia = (q, n, largo) => {
      const v = legno && largo < 0.34 ? [(tav + 0.1) / TAVOLE, (tav + 0.94) / TAVOLE] : [0, largo / s], U = [[u0, v[0]], [u0 + L / s, v[0]], [u0 + L / s, v[1]], [u0, v[1]]]
      const N = norma(...q); this.tri(F, col, q[0], q[1], q[2], N, N, N, U[0], U[1], U[2]); this.tri(F, col, q[0], q[2], q[3], N, N, N, U[0], U[2], U[3])
    }
    faccia([P(0, 1, -1), P(1, 1, -1), P(1, 1, 1), P(0, 1, 1)].reverse(), 0, ly); faccia([P(0, -1, 1), P(1, -1, 1), P(1, -1, -1), P(0, -1, -1)].reverse(), 0, ly)
    faccia([P(0, 1, 1), P(1, 1, 1), P(1, -1, 1), P(0, -1, 1)].reverse(), 0, lx); faccia([P(0, -1, -1), P(1, -1, -1), P(1, 1, -1), P(0, 1, -1)].reverse(), 0, lx)
    for (const e of [0, 1]) { const q = [P(e, -1, -1), P(e, 1, -1), P(e, 1, 1), P(e, -1, 1)]; if (!e) q.reverse(); const N = norma(...q), U = [[0, tav / TAVOLE + 0.02], [lx / s, tav / TAVOLE + 0.02], [lx / s, (tav + 0.9) / TAVOLE], [0, (tav + 0.9) / TAVOLE]]; this.tri(F, col, q[0], q[1], q[2], N, N, N, U[0], U[1], U[2]); this.tri(F, col, q[0], q[2], q[3], N, N, N, U[0], U[2], U[3]) }
  }
  trave(a, b, lato, m) { this.asta(a, b, lato, lato, m) }
  /** Scatola diritta (o girata), col lato lungo che decide la vena. */
  scatola(w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0) {
    const fai = () => (w >= h && w >= d ? this.asta([-w / 2, 0, 0], [w / 2, 0, 0], d, h, m) : h >= d ? this.asta([0, -h / 2, 0], [0, h / 2, 0], w, d, m, [0, 0, 1]) : this.asta([0, 0, -d / 2], [0, 0, d / 2], w, h, m))
    this.pila.push(this.M4.clone()); this.M4.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)); fai(); this.M4 = this.pila.pop()
  }
  /** Tronco o palo tondo fra due punti, liscio, con la vena per il lungo. */
  tondo(A, B, r, m, lati = 8, r2 = r, tappi = true) {
    const a = V(A), b = V(B), d = b.clone().sub(a), L = d.length(), t = d.normalize(), S = Math.abs(t.y) > 0.9 ? V([1, 0, 0]) : V([0, 1, 0]), X = new THREE.Vector3().crossVectors(S, t).normalize(), Y = new THREE.Vector3().crossVectors(t, X)
    const F = this.foglio(m), col = this.tinta(m), s = m.base.userData.metri, u0 = caso(this.n * 3.3) * 5, tav = Math.floor(caso(this.n * 7.7) * TAVOLE)
    const N = (k) => { const w = k / lati * 2 * PI; return [X.x * Math.cos(w) + Y.x * Math.sin(w), X.y * Math.cos(w) + Y.y * Math.sin(w), X.z * Math.cos(w) + Y.z * Math.sin(w)] }
    const P = (e, n) => { const o = e ? b : a, q = e ? r2 : r; return [o.x + n[0] * q, o.y + n[1] * q, o.z + n[2] * q] }, v = (k) => (tav + 0.15 + 0.75 * Math.abs(((2 * k / lati) % 2) - 1)) / TAVOLE
    for (let k = 0; k < lati; k++) {
      const n0 = N(k), n1 = N(k + 1), q = [P(0, n0), P(0, n1), P(1, n1), P(1, n0)]
      this.tri(F, col, q[0], q[1], q[2], n0, n1, n1, [u0, v(k)], [u0, v(k + 1)], [u0 + L / s, v(k + 1)]); this.tri(F, col, q[0], q[2], q[3], n0, n1, n0, [u0, v(k)], [u0 + L / s, v(k + 1)], [u0 + L / s, v(k)])
      if (tappi) for (const e of [0, 1]) { const T3 = [t.x, t.y, t.z].map((w) => (e ? w : -w)), o = e ? b : a, c = [o.x, o.y, o.z], chiaro = col.map((w, i) => (i < 3 ? Math.min(1, w * 1.35) : 0.2)); const [i, j] = e ? [n0, n1] : [n1, n0]; this.tri(F, chiaro, c, P(e, i), P(e, j), T3, T3, T3, [u0, tav / TAVOLE + 0.03], [u0 + 0.02, tav / TAVOLE + 0.03], [u0, tav / TAVOLE + 0.05]) }
    }
  }
  /** Un cartello con la scritta, girato come il pezzo in cui sta. */
  scritta(testo, w, x, y, z, o = {}) { this.cartelli.push([testo, w, new THREE.Matrix4().copy(this.M4).multiply(new THREE.Matrix4().makeRotationY(o.giro ?? 0).setPosition(x, y, z)), o]) }
  persona(x, y, z, i, seduta, giro = 0) {
    const e = this.M4.elements, g0 = Math.atan2(e[8], e[0]), vario = caso(i * 2.7)
    this.gente.push({ x: e[0] * x + e[8] * z + e[12], y: y + e[13], z: e[2] * x + e[10] * z + e[14], giacca: i, giro: g0 + giro + (vario - 0.5) * 0.3, scala: 0.95 + 0.09 * caso(i * 4.1), posa: seduta ? (vario < 0.6 ? 'seduto' : 'curvo') : vario < 0.5 ? 'riposo' : 'parla' })
  }
  /** Un rettangolo di muri (per l'ombra a terra, i cumuli di neve e gli urti) o, con `piano`, solo lo spiazzo che serve. */
  impronta(x, z, w, d, giro = 0, piano = false, y = 0) { const e = this.M4.elements; (piano ? this.piani : this.muri).push({ x: e[0] * x + e[8] * z + e[12], z: e[2] * x + e[10] * z + e[14], w: w / 2, d: d / 2, g: Math.atan2(e[8], e[0]) + giro, y }) }
  /** Vialetto di neve pestata: punti nel sistema di adesso. */
  sentiero(punti, largo = 1.6) { const e = this.M4.elements; this.sentieri.push({ p: punti.map(([x, z]) => [e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]]), largo }) }
  chiudi({ lato = 0.75, voxel = 0.24, suolo = 0.05 } = {}) {
    const R = new THREE.Group()
    for (const q of this.maglie.values()) {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3))
      if (q.m.map) g.setAttribute('uv', new THREE.Float32BufferAttribute(q.u, 2)); if (q.m.vertexColors) g.setAttribute('color', new THREE.Float32BufferAttribute(q.c, 4))
      const o = new THREE.Mesh(g, q.m); o.castShadow = q.g !== 1 && !q.m.transparent; o.receiveShadow = true; o.userData.gruppo = q.g; o.userData.lato = q.g || q.m.userData.tipo === 'neve' ? Math.max(1.5, lato) : lato; R.add(o)
    }
    occludi(R, suolo, voxel)
    for (const [testo, w, m, o] of this.cartelli) { const s = cartello(testo, w, o); s.applyMatrix4(m); s.userData.gruppo = 0; R.add(s) }
    if (this.gente.length) folla().then((F) => R.add(genteViva(F, this.gente))).catch((e) => console.warn('[folla]', e))
    R.userData.terra = { muri: this.muri, piani: this.piani, sentieri: this.sentieri, ...(this.ripido && { bordo: this.ripido[0], pend: this.ripido[1], taglio: true }) }
    /** Da lontano spariscono telai, ghiaccioli, tazze e tavoli: a quella distanza sono meno di un punto. */
    let prima = null; R.userData.distanza = (d) => { const k = d < 95 ? 0 : d < 260 ? 1 : 2; if (k === prima) return; prima = k; for (const o of R.children) if (o.userData.gruppo) o.visible = o.userData.gruppo === 1 ? k === 0 : k < 2 }
    return R
  }
}
/** La normale di un quadrilatero anche se due angoli coincidono (i triangoli dei timpani). */
const norma4 = (a, b, c, d) => norma([0, 0, 0], [c[0] - a[0], c[1] - a[1], c[2] - a[2]], [d[0] - b[0], d[1] - b[1], d[2] - b[2]])
const norma = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l] }

/** Una scritta dipinta su una tavola. */
function cartello(testo, w, { fondo = null, colore = '#4a2d18', tavola = false, serif = false, corsivo = false, abete = false, alto = 0.2 } = {}) {
  const c = document.createElement('canvas'), k = c.getContext('2d'), tipo = (f) => `${corsivo ? 'italic ' : ''}700 ${f}px ${serif ? 'Georgia, serif' : '"Barlow Condensed", sans-serif'}`
  k.font = tipo(100); const lungo = k.measureText(testo).width / 100, posto = abete ? 390 : 490, f = Math.min(posto / lungo, 512 * alto * 0.82); if (!fondo) alto = Math.min(alto, f * 1.25 / 512)
  c.width = 512; c.height = Math.max(24, Math.round(512 * alto)); const H = c.height
  if (fondo) { k.fillStyle = fondo; if (tavola) { k.beginPath(); for (let i = 0; i <= 24; i++) k.lineTo(4 + i * 21, H * (0.04 + 0.1 * caso(i))); for (let i = 24; i >= 0; i--) k.lineTo(4 + i * 21, H * (0.96 - 0.1 * caso(i + 50))); k.fill(); for (let i = 0; i < 9; i++) { k.strokeStyle = 'rgba(50,28,12,.28)'; k.lineWidth = 1.2; k.beginPath(); k.moveTo(10, H * (0.15 + 0.08 * i)); k.bezierCurveTo(150, H * (0.12 + 0.085 * i), 330, H * (0.2 + 0.075 * i), 500, H * (0.14 + 0.08 * i)); k.stroke() } } else k.fillRect(0, 0, 512, H) }
  k.fillStyle = colore; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = tipo(f)
  k.fillText(testo, abete ? 306 : 256, H * 0.54, posto)
  if (abete) { k.fillStyle = '#1f6b3a'; for (const [dy, l] of [[0, 0.22], [0.2, 0.32], [0.4, 0.42]]) { k.beginPath(); k.moveTo(56, H * (0.08 + dy)); k.lineTo(56 + H * l, H * (0.44 + dy)); k.lineTo(56 - H * l, H * (0.44 + dy)); k.fill() } k.fillStyle = '#5a3a20'; k.fillRect(52, H * 0.84, 9, H * 0.12) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, w * alto), new THREE.MeshStandardMaterial({ map: t, alphaTest: !fondo || tavola ? 0.45 : 0, roughness: 0.75, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.1 })); o.receiveShadow = true; return o
}

// ───────── Muri con le aperture
/** Una facciata nel piano z = 0, che guarda +z. `cima` = spezzata del bordo di sopra; `fasce` = [{ a, m, sp, tronchi }] dal basso; `ap` = aperture (y dal pavimento). */
export function faccia(C, M, { w, y0, cima, fasce, ap = [] }) {
  const alto = (x) => { for (let i = 1; i < cima.length; i++) if (x <= cima[i][0] + 1e-6) { const [a, b] = [cima[i - 1], cima[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1) } return cima.at(-1)[1] }
  let da = y0
  for (const f of fasce) {
    const a = Math.min(f.a ?? 99, 99), sp = f.sp ?? 0, xs = new Set([-w / 2, w / 2]), mie = ap.filter((q) => q.y < a && q.y + q.h > da)
    for (const [x] of cima) xs.add(x)
    for (let i = 1; i < cima.length; i++) for (const h of [a, da]) { const [p, q] = [cima[i - 1], cima[i]]; if ((p[1] - h) * (q[1] - h) < 0) xs.add(p[0] + (q[0] - p[0]) * (h - p[1]) / (q[1] - p[1])) }
    for (const q of mie) { xs.add(q.x - q.w / 2); xs.add(q.x + q.w / 2) }
    const X = [...xs].filter((x) => x >= -w / 2 - 1e-6 && x <= w / 2 + 1e-6).sort((p, q) => p - q), col = C.tinta({ ...f.m, mosso: 0 }), M0 = { ...f.m }
    for (let i = 1; i < X.length; i++) {
      const [x0, x1] = [X[i - 1], X[i]]; if (x1 - x0 < 1e-4) continue
      const t0 = Math.min(a, alto(x0)), t1 = Math.min(a, alto(x1)), xm = (x0 + x1) / 2; if ((t0 + t1) / 2 <= da + 1e-4) continue
      let y = da; const cuci = (b0, b1) => { if ((b0 + b1) / 2 > y + 1e-3) C.quad(M0, [x0, y, sp], [x1, y, sp], [x1, b1, sp], [x0, b0, sp], null, col) }
      for (const q of mie.filter((q) => xm > q.x - q.w / 2 && xm < q.x + q.w / 2).sort((p, q) => p.y - q.y)) { cuci(q.y, q.y); y = Math.max(y, q.y + q.h) }
      cuci(t0, t1)
    }
    if (sp && da > y0) C.quad(M.scuro, [-w / 2, da, 0], [w / 2, da, 0], [w / 2, da, sp], [-w / 2, da, sp]) // il gocciolatoio sotto il rivestimento
    if (f.tronchi) { // tronchi tondi, interrotti dalle aperture; le teste sporgono agli angoli una fila sì e una no
      const r = f.tronchi, passo = r * 1.86
      for (let y = da + r * 0.9, k = 0; y < Math.min(a, Math.max(...cima.map((p) => p[1]))) - r * 0.4; y += passo, k++) {
        let l = -w / 2 - (k % 2 ? 0.28 : -0.02), d = w / 2 + (k % 2 ? 0.28 : -0.02)
        if (cima.length === 3) { const larg = Math.max(0, (cima[1][1] - y - r) / (cima[1][1] - cima[0][1])) * w / 2; if (larg < w / 2) { l = -larg; d = larg } }
        if (d - l < 0.5) continue
        let x = l; for (const q of mie.filter((q) => y > q.y - r * 0.6 && y < q.y + q.h + r * 0.6).sort((p, q) => p.x - q.x)) { const e = q.x - q.w / 2 - 0.06; if (e - x > 0.1) C.tondo([x, y, sp], [e, y, sp], r, f.m, 8); x = Math.max(x, q.x + q.w / 2 + 0.06) }
        if (d - x > 0.1) C.tondo([x, y, sp], [d, y, sp], r, f.m, 8)
      }
    }
    for (const q of mie) if (q.y >= da - 1e-6) apertura(C, M, q, f)
    da = a
  }
}
/** Finestre, porte e vetrate dentro il muro: spalle, vetro, telaio, davanzale con la neve, imposte, fiori. */
function apertura(C, M, q, f) {
  const sp = (f.sp ?? 0) + (f.tronchi ? f.tronchi : 0), p = q.p ?? 0.17, z = -p, { x, y, w, h } = q, x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, sm = q.spalla ?? (f.m.base.userData.tipo === 'legno' || f.tronchi ? M.vecchio : M.intonaco)
  C.quad(sm, [x0, y, sp], [x0, y, z], [x0, y1, z], [x0, y1, sp]); C.quad(sm, [x1, y, z], [x1, y, sp], [x1, y1, sp], [x1, y1, z]); C.quad(sm, [x0, y1, z], [x1, y1, z], [x1, y1, sp], [x0, y1, sp]); C.quad(sm, [x0, y, sp], [x1, y, sp], [x1, y, z], [x0, y, z])
  const caselle = (X0, X1, Y0, Y1, grande, seme, zz = z + 0.01) => { const accesa = q.luce ?? caso(seme * 3.1 + x * 7.7 + y * 3.3) > 0.62, riga = (grande ? 2 : 0) + (accesa ? 1 : 0), k = Math.floor(caso(seme + x * 5.1 + y) * (grande ? 2 : 4)), l = grande ? 0.5 : 0.25, u = k * l + 0.004, v = 1 - (riga + 1) * 0.25 + 0.004, U = l - 0.008, Vv = 0.242; C.quad(M.vetro, [X0, Y0, zz], [X1, Y0, zz], [X1, Y1, zz], [X0, Y1, zz], [[u, v], [u + U, v], [u + U, v + Vv], [u, v + Vv]]) }
  const te = q.telaio ?? M.telaio, bar = (a, b, l, t = 0.07) => C.asta(a, b, l, t, te, [0, 0, 1])
  const arco = () => { // l'arco: gli angoli di sopra chiusi da due spicchi di muro
    const r = w / 2, S = 7, m = f.m, col = C.tinta({ ...m, mosso: 0 })
    for (const l of [-1, 1]) for (let k = 0; k < S; k++) { const A = k / S * PI / 2, B = (k + 1) / S * PI / 2, P = (a) => [x + l * r * Math.sin(a), y1 - r * q.arco + r * q.arco * Math.cos(a), sp + 0.012], c = [x + l * r, y1, sp + 0.012], t3 = [P(A), P(B), c]; if (l < 0) t3.reverse(); const g = C.foglio(m), n = [0, 0, 1], s = m.base.userData.metri; C.tri(g, col, ...t3, n, n, n, ...t3.map((o) => [o[0] / s, o[1] / s])) }
  }
  if (q.arco) arco()
  if (q.tipo === 'buia') { C.quad(M.buio, [x0, y, z], [x1, y, z], [x1, y1, z], [x0, y1, z]); return }
  if (q.tipo === 'porta' || q.tipo === 'garage') {
    const m = q.m ?? M.vecchio, dop = q.doppia ? 2 : 1, vert = m.vert === undefined ? m : { ...m, vert: true }
    C.quad(vert, [x0, y, z + 0.02], [x1, y, z + 0.02], [x1, y1, z + 0.02], [x0, y1, z + 0.02])
    C.in(1, () => {
      for (let k = 0; k < dop; k++) {
        const a = x0 + k * w / dop + 0.06, b = x0 + (k + 1) * w / dop - 0.06
        for (const yy of q.tipo === 'garage' ? [y + h * 0.33, y + h * 0.66] : [y + 0.16, y + h * 0.47, y1 - 0.14]) C.asta([a, yy, z + 0.05], [b, yy, z + 0.05], 0.13, 0.05, m, [0, 0, 1])
        for (const xx of [a + 0.03, b - 0.03]) C.asta([xx, y + 0.05, z + 0.05], [xx, y1 - 0.05, z + 0.05], 0.1, 0.05, m, [0, 0, 1])
        if (q.vetro !== false && q.tipo === 'porta') caselle(a + 0.12, b - 0.12, y + h * 0.53, y1 - 0.24, false, k + 5, z + 0.055)
        C.scatola(0.03, 0.2, 0.06, M.zinco, k ? a + 0.05 : b - 0.05, y + h * 0.45, z + 0.1)
      }
      C.scatola(w + 0.3, 0.1, 0.5, M.lastre, x, y - 0.04, sp + 0.2)
    })
    cornice(C, M, q, sp); return
  }
  const [nx, ny] = q.croce ?? (w > 1.5 ? [Math.round(w / 0.75), 1] : [2, 1]), grande = q.tipo === 'vetrata' || w > 1.7
  if (q.tipo === 'vetrata') for (let k = 0; k < nx; k++) caselle(x0 + k * w / nx, x0 + (k + 1) * w / nx, y, y1, true, k + 1)
  else caselle(x0, x1, y, y1, grande, 1)
  const t = q.fine ?? 0.075, F = () => {
    const zz = z + 0.045
    bar([x0, y + t / 2, zz], [x1, y + t / 2, zz], t); bar([x0, y1 - t / 2, zz], [x1, y1 - t / 2, zz], t); for (const xx of [x0 + t / 2, x1 - t / 2]) bar([xx, y, zz], [xx, y1, zz], t)
    for (let k = 1; k < nx; k++) bar([x0 + k * w / nx, y, zz + 0.01], [x0 + k * w / nx, y1, zz + 0.01], t * 0.9)
    for (let k = 1; k <= ny - 1; k++) bar([x0, y + k * h / ny, zz], [x1, y + k * h / ny, zz], t * 0.7)
    if (q.sopra) bar([x0, y1 - h * 0.28, zz], [x1, y1 - h * 0.28, zz], t * 0.6)
  }
  q.tipo === 'vetrata' ? F() : C.in(1, F)
  cornice(C, M, q, sp)
  if (q.davanzale !== false && q.tipo !== 'vetrata') C.in(1, () => {
    C.scatola(w + 0.24, 0.06, 0.22 + sp, q.soglia ?? M.vecchio, x, y - 0.03, 0.08 + sp / 2)
    if (q.fiori) { C.scatola(w * 0.95, 0.2, 0.2, M.scuro, x, y + 0.1, sp + 0.17); rami(C, M, x - w * 0.45, x + w * 0.45, y + 0.24, sp + 0.17) } else cuscino(C, M, w + 0.16, 0.09, 0.19, x, y + 0.03, 0.1 + sp)
  })
  if (q.ante) for (const l of [-1, 1]) {
    const lw = q.anta ?? Math.min(0.55, w / 2), ax = x + l * (w / 2 + lw / 2 + 0.05), m = q.ante
    C.scatola(lw, h + 0.1, 0.045, { ...m, vert: true }, ax, y + h / 2, sp + 0.035)
    C.in(1, () => { for (const d of [-0.32, 0.32]) C.scatola(lw - 0.04, 0.09, 0.03, m, ax, y + h / 2 + d * h, sp + 0.07); C.asta([ax - lw * 0.38, y + h * 0.2, sp + 0.066], [ax + lw * 0.38, y + h * 0.8, sp + 0.066], 0.07, 0.024, m, [0, 0, 1]) })
  }
}
function cornice(C, M, q, sp) {
  if (!q.cornice) return
  const { x, y, w, h } = q, l = q.bordo ?? 0.11, m = q.cornice, z = sp + 0.02, giu = q.tipo === 'porta' ? 0 : l
  C.in(q.tipo === 'vetrata' ? 0 : 1, () => { for (const s of [-1, 1]) C.asta([x + s * (w / 2 + l / 2), y - giu, z], [x + s * (w / 2 + l / 2), y + h + l, z], l, 0.05, m, [0, 0, 1]); C.asta([x - w / 2, y + h + l / 2, z], [x + w / 2, y + h + l / 2, z], l, 0.05, m, [0, 0, 1]); if (giu) C.asta([x - w / 2, y - l / 2, z], [x + w / 2, y - l / 2, z], l, 0.05, m, [0, 0, 1]) })
}
/** Rametti d'abete con le palline: le cassette d'inverno. */
function rami(C, M, x0, x1, y, z, passo = 0.2) {
  for (let x = x0, k = 0; x <= x1; x += passo, k++) { const g = new THREE.TetrahedronGeometry(0.15 + 0.06 * caso(x * 9 + k), 0); C.metti(g, M.abete, x, y + 0.04 * caso(k), z, caso(k) * 6, caso(k + 3) * 6); if (caso(k * 7 + x) > 0.62) C.metti(new THREE.OctahedronGeometry(0.05, 0), M.rosso, x + 0.05, y + 0.09, z + 0.1) }
}
/** Un cuscinetto di neve su davanzali, cappelli dei camini, tavoli: bordo basso e cima bombata. */
export function cuscino(C, M, w, h, d, x, y, z, giro = 0) {
  C.entro(x, y, z, giro, () => {
    const F = C.foglio(M.neve), col = [1, 1, 1, 1], P = (a, b, k) => [a * w / 2 * k, k === 1 ? 0 : h, b * d / 2 * k], A = [[-1, -1], [-1, 1], [1, 1], [1, -1]], i = 1 - Math.min(0.5, 1.4 * h / Math.min(w, d))
    for (let k = 0; k < 4; k++) { const [a, b] = [A[k], A[(k + 1) % 4]], q = [P(...a, 1), P(...b, 1), P(...b, i), P(...a, i)], n = norma(...q), s = [n[0] * 0.8, n[1] + 0.35, n[2] * 0.8], u = [0, 1, 0]; C.tri(F, col, q[0], q[1], q[2], s, s, u, [0, 0], [0, 0], [0, 0]); C.tri(F, col, q[0], q[2], q[3], s, u, u, [0, 0], [0, 0], [0, 0]) }
    const q = A.map((a) => P(...a, i)), u = [0, 1, 0]; C.tri(F, col, q[0], q[1], q[2], u, u, u, [0, 0], [0, 0], [0, 0]); C.tri(F, col, q[0], q[2], q[3], u, u, u, [0, 0], [0, 0], [0, 0])
  })
}

// ───────── Tetti
/** La coltre di neve su una falda (o su due): `base(a,b)` quota sotto, `punto(a,b,y)` nello spazio; lo spessore cala a quarto di tondo sui bordi liberi. */
export function coltre(C, M, { a0, a1, b0, b1, base, punto = (a, b, y) => [a, y, b], sp = 0.4, seme = 0, liberi = [1, 1, 1, 1], fino = null, dir = 1 }) {
  const fitti = (p, q, l0, l1, passo) => { const o = []; for (const d of [0, 0.03, 0.12, 0.3]) { if (l0) o.push(p + d); if (l1) o.push(q - d) } const n = Math.max(1, Math.round((q - p) / passo)); for (let i = 0; i <= n; i++) o.push(p + (q - p) * i / n); return [...new Set(o.map((v) => +v.toFixed(3)))].filter((v) => v >= p - 1e-3 && v <= q + 1e-3).sort((i, j) => i - j) }
  const A = fitti(a0, a1, liberi[0], liberi[1], 1.1), B = fitti(b0, b1, liberi[2], liberi[3], fino ? 0.7 : 1.25), pos = [], idx = []
  const orlo = (d) => { const t = 1 - Math.min(1, Math.max(0, d) / 0.34); return Math.sqrt(Math.max(0, 1 - t * t)) }
  for (const b of B) for (const a0v of A) {
    const k = fino ? fino(a0v, b) : 1, a = fino ? a0v * k : a0v // la neve sciolta in basso: il bordo si ritira a onde
    const e = Math.min(liberi[0] ? orlo(a0v - a0) : 1, liberi[1] ? orlo(a1 - a0v) : 1, liberi[2] ? orlo(b - b0) : 1, liberi[3] ? orlo(b1 - b) : 1)
    const gonfio = 1 + 0.2 * Math.sin(a * 0.55 + seme) * Math.sin(b * 0.43 + seme * 2.1) + 0.1 * Math.sin(a * 1.7 + b * 1.1 + seme)
    pos.push(...punto(a, b, base(a, b) - 0.03 + e * sp * gonfio))
  }
  const n = A.length; for (let j = 0; j + 1 < B.length; j++) for (let i = 0; i + 1 < n; i++) { const p = j * n + i; dir > 0 ? idx.push(p, p + n, p + n + 1, p, p + n + 1, p + 1) : idx.push(p, p + n + 1, p + n, p, p + 1, p + n + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); C.metti(g, M.neve)
}
function ghiaccioli(C, M, x0, x1, dove, seme, quanti = 0.5) {
  C.in(1, () => { for (let x = x0; x < x1; x += 0.15) { if (caso(Math.floor(x / 1.4) * 3.1 + seme) > quanti) continue; const h = 0.07 + 0.5 * caso(x * 13 + seme) ** 2.4; C.metti(new THREE.ConeGeometry(0.02 + h * 0.035, h, 4, 1, true), M.ghiaccio, ...dove(x, h / 2), PI) } })
}
/** Due falde col colmo lungo z. `y` è la quota del muro in gronda, `pend` la pendenza, `sporto`/`sf` quanto escono in gronda e sul frontone. */
export function tetto(C, M, { w, d, y, pend = 0.42, sporto = 0.95, sf = 1.1, sfr = sf, manto = M.scandoleGrigie, neve = 1, sp = 0.42, legno = M.scuro, sotto = null, seme = 1, gronda = true, saette = true, ghiaccio = 0.45, pluviali = true, travetti = 0.85 }) {
  const m = w / 2 + sporto, z0 = -d / 2 - sfr, z1 = d / 2 + sf, S = 0.2, giu = y - pend * sporto, su = y + pend * w / 2, D = z1 - z0, zc = (z0 + z1) / 2, col = C.tinta({ ...manto, mosso: 0 }), sm = { ...(sotto ?? legno), vert: true }
  const q = (x) => su - pend * Math.abs(x) // il piano di sotto delle falde
  for (const l of [-1, 1]) {
    const ordina = (a) => (l > 0 ? a : a.reverse()), s = manto.base.userData.metri ?? 1, L = Math.hypot(m, su - giu)
    const uv = ordina([[z1 / s, L / s], [z0 / s, L / s], [z0 / s, 0], [z1 / s, 0]].map(([a, b]) => [a, -b]))
    C.quad(manto, ...ordina([[l * m, giu + S, z1], [l * m, giu + S, z0], [0, su + S, z0], [0, su + S, z1]]), uv, col)
    C.quad(sm, ...ordina([[l * m, giu, z0], [l * m, giu, z1], [0, su, z1], [0, su, z0]]))
    C.asta([l * m, giu + S / 2, z0], [l * m, giu + S / 2, z1], 0.05, S + 0.06, legno)
    for (const z of [z0, z1]) { const f = z === z1 ? 1 : -1; C.asta([l * (m + 0.03), giu + S * 0.42, z + f * 0.03], [0, su + S * 0.42, z + f * 0.03], 0.06, S + 0.16, legno); C.in(1, () => C.asta([l * (m + 0.05), giu + S * 0.95, z + f * 0.075], [0, su + S * 0.95, z + f * 0.075], 0.04, 0.12, legno)) }
    if (travetti) for (let z = z0 + 0.35; z < z1 - 0.2; z += travetti) C.asta([l * (w / 2 - 0.1), q(w / 2 - 0.1) - 0.09, z], [l * (m - 0.08), giu - 0.06, z], 0.11, 0.15, legno)
    if (gronda) C.in(1, () => {
      const g = new THREE.CylinderGeometry(0.085, 0.085, D - 0.1, 7, 1, true, 0, PI); g.rotateX(PI / 2); g.rotateZ(-PI / 2 + (l > 0 ? 0 : 0)); C.metti(g, M.lamiera, l * (m + 0.1), giu + 0.03, zc)
      const g2 = new THREE.CylinderGeometry(0.085, 0.085, D - 0.1, 7, 1, true, 0, PI).rotateX(PI / 2).rotateZ(-PI / 2).scale(-1, 1, 1); void g2
      if (pluviali) for (const z of [-d / 2 + 0.22, d / 2 - 0.22]) { C.tondo([l * (m + 0.08), giu - 0.03, z], [l * (w / 2 + 0.1), giu - 0.5, z], 0.045, M.lamiera, 6, 0.045, false); C.tondo([l * (w / 2 + 0.1), giu - 0.48, z], [l * (w / 2 + 0.1), 0, z], 0.045, M.lamiera, 6, 0.045, false) }
    })
    if (ghiaccio && neve > 0.95) ghiaccioli(C, M, z0 + 0.3, z1 - 0.3, (z, h) => [l * (m + 0.08), giu - 0.05 - h, z], seme + l, ghiaccio)
    if (neve < 0.95) { const f = m * 0.86; C.tondo([l * f, q(f) + S + 0.14, z0 + 0.3], [l * f, q(f) + S + 0.14, z1 - 0.3], 0.03, M.ferro, 5) } // il tubo fermaneve
  }
  // le terzere che escono sotto lo sporto, con le saette
  for (const x of w > 8 ? [0, -w / 4, w / 4, -w / 2 + 0.1, w / 2 - 0.1] : [0, -w / 2 + 0.1, w / 2 - 0.1]) for (const [a, b, f] of [[d / 2 - 0.1, z1 - 0.14, 1], [-d / 2 + 0.1, z0 + 0.14, -1]]) {
    if (Math.abs(b - a) < 0.35) continue
    const h = q(x) - 0.14; C.asta([x, h, a], [x, h, b], 0.19, 0.26, legno)
    if (saette && Math.abs(b - a) > 0.8 && f > 0) C.asta([x, h - 0.85, d / 2 + 0.02], [x, h - 0.1, b - f * 0.22], 0.12, 0.13, legno)
  }
  if (neve > 0.02) {
    const onda = (b) => 1 - 0.16 * (0.5 + 0.5 * Math.sin(b * 0.8 + seme * 3)) - 0.08 * Math.sin(b * 2.3 + seme)
    coltre(C, M, { a0: -m - 0.1, a1: m + 0.1, b0: z0 - 0.05, b1: z1 + 0.05, sp, seme, base: (a) => q(Math.min(m, Math.abs(a))) + S, fino: neve > 0.95 ? null : (a, b) => Math.min(1, neve * onda(b + (a < 0 ? 9 : 0))) })
  }
  return { colmo: su + S, q: (x) => q(x) + S }
}
/** Tettoia a una falda: parte dal muro a z = 0, alta `y`, e scende di `pend` per `p` metri. */
export function tettoia(C, M, { x = 0, w, p, y, pend = 0.22, manto = M.scandoleGrigie, neve = 0.24, pali = 0, legno = M.scuro, piede = 0.57, saette = false, lamiera = false, ghiaccio = 0.4, seme = 5 }) {
  C.entro(x, 0, 0, 0, () => {
    const b = y - pend * p, s = 0.09, q = (z) => y - pend * z
    C.quad(lamiera ? M.lamiera : manto, [-w / 2, b + s, p], [w / 2, b + s, p], [w / 2, y + s, 0], [-w / 2, y + s, 0]); C.quad({ ...legno, vert: true }, [-w / 2, y, 0], [w / 2, y, 0], [w / 2, b, p], [-w / 2, b, p])
    C.asta([-w / 2, b + 0.04, p], [w / 2, b + 0.04, p], 0.05, 0.14, legno); for (const l of [-1, 1]) C.asta([l * w / 2, y + 0.04, 0], [l * w / 2, b + 0.04, p], 0.05, 0.14, legno)
    for (let k = 0, n = Math.max(1, Math.round(w / 0.9)); k <= n; k++) { const u = -w / 2 + 0.08 + k * (w - 0.16) / n; C.asta([u, y - 0.08, 0], [u, b - 0.07, p - 0.05], 0.08, 0.12, legno) }
    if (pali) { C.asta([-w / 2 + 0.05, b - 0.2, p - 0.25], [w / 2 - 0.05, b - 0.2, p - 0.25], 0.15, 0.17, legno); for (let k = 0; k < pali; k++) { const u = pali > 1 ? -w / 2 + 0.15 + k * (w - 0.3) / (pali - 1) : 0; C.asta([u, piede, p - 0.25], [u, b - 0.28, p - 0.25], 0.16, 0.16, legno) } }
    if (saette) for (const l of [-1, 1]) C.asta([l * (w / 2 - 0.1), y - 0.9, 0.03], [l * (w / 2 - 0.1), q(p * 0.75) - 0.1, p * 0.75], 0.1, 0.1, legno)
    if (neve) { coltre(C, M, { a0: -w / 2 - 0.03, a1: w / 2 + 0.03, b0: 0, b1: p + 0.07, base: (a, z) => q(z) + s, sp: neve, liberi: [1, 1, 0, 1], seme }); ghiaccioli(C, M, -w / 2 + 0.2, w / 2 - 0.2, (u, h) => [u, b - h, p + 0.03], seme, ghiaccio) }
  })
}
/** Un camino: muratura con cappa e neve, o canna d'acciaio. */
export function camino(C, M, x, z, y0, y1, { lato = 0.75, m = M.intonaco, tipo = 'muro' } = {}) {
  if (tipo === 'canna') { C.tondo([x, y0, z], [x, y1, z], 0.13, M.inox, 9); C.tondo([x, y1 + 0.02, z], [x, y1 + 0.3, z], 0.2, M.ferro, 9, 0.04); return }
  C.scatola(lato, y1 - y0, lato, m, x, (y0 + y1) / 2, z); C.scatola(lato + 0.12, 0.1, lato + 0.12, M.cemento, x, y1 + 0.03, z)
  for (const a of [-1, 1]) for (const b of [-1, 1]) C.scatola(0.09, 0.28, 0.09, M.cemento, x + a * lato * 0.42, y1 + 0.2, z + b * lato * 0.42)
  C.scatola(lato * 0.7, 0.24, lato * 0.7, M.buio, x, y1 + 0.18, z); C.scatola(lato + 0.26, 0.09, lato + 0.26, M.pietraScura, x, y1 + 0.38, z); cuscino(C, M, lato + 0.2, 0.2, lato + 0.2, x, y1 + 0.42, z)
}

// ───────── Corpi di fabbrica
/** Un corpo: quattro muri, zoccolo e fondazione, tetto. `ap` = { f, r, d, s } davanti, dietro, destra, sinistra (x lungo la faccia, y dal pavimento).
 *  `fasce` = [{ a: altezza dal pavimento, m, sp, tronchi }] per tutte le facce, o { f: [...], r: … } diverse. */
export function corpo(C, M, o) {
  const { x = 0, z = 0, giro = 0, w, d, y = 0.57, h, pend = 0.42, giu = 2.8, zoccolo = 0.35, base = M.pietra, ap = {}, fasce, copri = {}, mono = null, muto = '' } = o
  if (o.quota !== null) C.impronta(x, z, w, d, giro, false, o.quota ?? 0)
  let T = null
  C.entro(x, 0, z, giro, () => {
    const Y = (k) => (Array.isArray(fasce) ? fasce : fasce[k] ?? fasce.f).map((f) => ({ ...f, a: f.a == null ? null : y + f.a })), alto = y + h, col = pend * w / 2
    const lati = { f: [w, 0, d / 2, 0], d: [d, w / 2, 0, PI / 2], r: [w, 0, -d / 2, PI], s: [d, -w / 2, 0, -PI / 2] }
    for (const [k, [L, cx, cz, g]] of Object.entries(lati)) {
      if (muto.includes(k)) continue
      const cima = mono != null ? (k === 'f' || k === 'r' ? [[-L / 2, alto + (k === 'f' ? 0 : mono)], [L / 2, alto + (k === 'f' ? 0 : mono)]] : [[-L / 2, alto + (k === 'd' ? 0 : mono)], [L / 2, alto + (k === 'd' ? mono : 0)]]) : (k === 'f' || k === 'r') && pend && copri !== null ? [[-L / 2, alto], [0, alto + col], [L / 2, alto]] : [[-L / 2, alto], [L / 2, alto]]
      C.entro(cx, 0, cz, g, () => {
        const mie = (ap[k] ?? []).map((q) => ({ ...q, y: y + (q.y ?? 0) }))
        faccia(C, M, { w: L, y0: y, cima, fasce: Y(k), ap: mie })
        if (base) { // la fondazione: scende sotto la neve, un filo più larga del muro
          const S = 0.07, H = y + zoccolo, porte = mie.filter((q) => q.y < H).sort((a, b) => a.x - b.x); let u = -L / 2 - S; const pezzo = (a, b, top) => { if (b - a > 0.02) { C.quad(base, [a, y - giu, S], [b, y - giu, S], [b, top, S], [a, top, S]); C.quad(base, [a, top, S], [b, top, S], [b, top, -0.02], [a, top, -0.02]) } }
          for (const q of porte) { pezzo(u, q.x - q.w / 2, H); pezzo(q.x - q.w / 2, q.x + q.w / 2, q.y); u = q.x + q.w / 2 } pezzo(u, L / 2 + S, H)
        }
      })
    }
    if (copri && mono == null && pend) T = tetto(C, M, { w, d, y: alto, pend, ...copri })
    if (copri && mono != null) C.entro(0, 0, -d / 2, 0, () => tettoia(C, M, { w: w + 2 * (copri.sporto ?? 0.6), p: d + (copri.sf ?? 0.8), y: alto + mono, pend: mono / d, neve: 0.4, ...copri }))
    if (o.extra) o.extra(T)
  })
  return T
}
/** Finestre in fila: n, passo, e quello che hanno in comune. */
export const fila = (n, passo, o, x0 = 0) => Array.from({ length: n }, (_, k) => ({ x: x0 + (k - (n - 1) / 2) * passo, ...o }))

/** Balcone nel piano della facciata (z = 0): tavolato, mensole, parapetto, corrimano con la neve, cassette. `pali` = quota dove arrivano i pilastrini. */
export function balcone(C, M, { x = 0, y, w, p = 1.15, tipo = 'assi', m = M.larice, legno = M.scuro, fiori = 0, pali = 0, alto = 1.0, lati = [1, 1], npali = null }) {
  C.entro(x, y, 0, 0, () => {
    C.scatola(w, 0.09, p, { ...legno, neve: 0.5 }, 0, 0, p / 2); C.scatola(w + 0.04, 0.2, 0.09, legno, 0, -0.06, p - 0.02)
    for (let k = 0, n = Math.max(1, Math.round(w / 1.5)); k <= n; k++) C.asta([-w / 2 + 0.1 + k * (w - 0.2) / n, -0.14, -0.05], [-w / 2 + 0.1 + k * (w - 0.2) / n, -0.14, p - 0.04], 0.13, 0.19, legno)
    parapetto(C, M, [[-w / 2, p - 0.05], [w / 2, p - 0.05]], 0.05, { tipo, m, legno, alto })
    if (lati[0]) parapetto(C, M, [[-w / 2 + 0.03, 0], [-w / 2 + 0.03, p - 0.05]], 0.05, { tipo, m, legno, alto }); if (lati[1]) parapetto(C, M, [[w / 2 - 0.03, p - 0.05], [w / 2 - 0.03, 0]], 0.05, { tipo, m, legno, alto })
    if (pali) { const n = npali ?? Math.max(2, Math.round(w / 3.2) + 1); for (let k = 0; k < n; k++) { const u = -w / 2 + 0.08 + k * (w - 0.16) / (n - 1); C.asta([u, -0.1, p - 0.08], [u, pali - y, p - 0.08], 0.14, 0.14, legno) } }
    if (fiori) C.in(1, () => { for (let u = -w / 2 + 0.5; u < w / 2 - 0.3; u += 1.5) { if (caso(u * 3 + y) > fiori) continue; C.scatola(1.15, 0.18, 0.2, M.scuro, u + 0.4, alto - 0.06, p + 0.08); rami(C, M, u - 0.12, u + 0.92, alto + 0.08, p + 0.08, 0.19) } })
  })
}
/** Parapetto lungo una spezzata [x, z]: doghe verticali, assi intagliate, stanghe, vetro o ferro. */
export function parapetto(C, M, punti, y, { tipo = 'assi', m = M.larice, legno = M.scuro, alto = 1.0, neve = true, varchi = [] } = {}) {
  let fatto = 0
  for (let i = 1; i < punti.length; i++) {
    const [ax, az] = punti[i - 1], [bx, bz] = punti[i], L = Math.hypot(bx - ax, bz - az), g = Math.atan2(-(bz - az), bx - ax)
    C.entro(ax, y, az, g, () => {
      const pezzi = []; let u = 0; for (const [p, q] of varchi.map(([p, q]) => [p - fatto, q - fatto]).filter(([p, q]) => q > 0 && p < L).sort((a, b) => a[0] - b[0])) { if (p > u) pezzi.push([u, p]); u = Math.max(u, q) } if (u < L) pezzi.push([u, L])
      for (const [p, q] of pezzi) {
        const l = q - p, n = Math.max(1, Math.round(l / (tipo === 'stanghe' ? 1.9 : 1.7)))
        if (tipo === 'vetro') { C.quad(M.lastra, [p, 0.08, 0], [q, 0.08, 0], [q, alto - 0.06, 0], [p, alto - 0.06, 0]); C.quad(M.lastra, [q, 0.08, 0], [p, 0.08, 0], [p, alto - 0.06, 0], [q, alto - 0.06, 0]) }
        for (let k = 0; k <= n; k++) { const v = p + 0.05 + k * (l - 0.1) / n; if (tipo === 'vetro' || tipo === 'ferro') C.asta([v, -0.05, 0], [v, alto, 0], 0.05, 0.05, M.ferro); else C.asta([v, -0.05, 0], [v, alto + (tipo === 'stanghe' ? 0.12 : 0), 0], 0.12, 0.12, legno) }
        const mano = tipo === 'vetro' || tipo === 'ferro' ? M.ferro : legno; C.asta([p, alto, 0], [q, alto, 0], tipo === 'stanghe' ? 0.09 : 0.13, tipo === 'vetro' || tipo === 'ferro' ? 0.05 : 0.08, mano)
        if (tipo === 'assi') for (let v = p + 0.12; v < q - 0.05; v += 0.168) { const k = Math.round(v / 0.168); C.asta([v, 0.06, 0.02], [v, alto - 0.05, 0.02], 0.115, 0.032, m, [0, 0, 1]); if (k % 4 === 0) C.in(1, () => C.quad(M.buio, [v - 0.026, alto * 0.45, 0.038], [v + 0.026, alto * 0.45, 0.038], [v + 0.026, alto * 0.62, 0.038], [v - 0.026, alto * 0.62, 0.038])) }
        else if (tipo === 'pannello') { // le balconate lunghe: una tavola sola con le doghe disegnate e gli intagli
          const t = { ...m, vert: true }; C.quad(t, [p, 0.06, 0.04], [q, 0.06, 0.04], [q, alto - 0.05, 0.04], [p, alto - 0.05, 0.04]); C.quad(t, [q, 0.06, 0], [p, 0.06, 0], [p, alto - 0.05, 0], [q, alto - 0.05, 0]); C.in(1, () => { for (let v = p + 0.35; v < q - 0.2; v += 0.68) C.quad(M.buio, [v - 0.03, alto * 0.42, 0.045], [v + 0.03, alto * 0.42, 0.045], [v + 0.03, alto * 0.62, 0.045], [v - 0.03, alto * 0.62, 0.045]) })
        }
        else if (tipo === 'doghe') { for (let v = p + 0.1; v < q - 0.04; v += 0.13) C.asta([v, 0.05, 0], [v, alto - 0.04, 0], 0.055, 0.04, m, [0, 0, 1]); C.asta([p, 0.08, 0], [q, 0.08, 0], 0.07, 0.07, m) }
        else if (tipo === 'orizz') for (let h = 0.12; h < alto - 0.08; h += 0.19) C.asta([p, h, 0.05], [q, h, 0.05], 0.03, 0.15, m)
        else if (tipo === 'stanghe') for (const h of [0.38, 0.72]) C.asta([p, h, 0.04], [q, h + 0.02, 0.04], 0.07, 0.12, m)
        else if (tipo === 'croci') { for (let k = 0; k < n; k++) { const a = p + k * l / n + 0.08, b = p + (k + 1) * l / n - 0.08; C.asta([a, 0.08, 0], [b, alto - 0.08, 0], 0.07, 0.05, m, [0, 0, 1]); C.asta([a, alto - 0.08, 0.02], [b, 0.08, 0.02], 0.07, 0.05, m, [0, 0, 1]) } C.asta([p, 0.08, 0], [q, 0.08, 0], 0.08, 0.08, m) }
        else if (tipo === 'ferro') for (const h of [0.25, 0.5, 0.75]) C.asta([p, h * alto, 0], [q, h * alto, 0], 0.025, 0.025, M.ferro)
        if (neve && tipo !== 'vetro' && tipo !== 'ferro') C.in(1, () => cuscino(C, M, l, 0.07, 0.12, (p + q) / 2, alto + 0.04, 0))
      }
    }); fatto += L
  }
}
/** Terrazza: piano (assi o lastre), muro sotto, parapetto con i varchi. Coordinate del rifugio. */
export function terrazza(C, M, { x0, x1, z0, z1, y = 0.57, giu = 2.4, piano = 'assi', m = M.vecchioP, muro = M.pietra, recinto = null, lati = { f: 1, d: 1, s: 1 }, varchi = [], scale = [] }) {
  C.impronta((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0)
  const p = piano === 'lastre' ? M.lastre : m
  C.quad(p, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0])
  for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x0, z0], [x0, z1]], [[x1, z0], [x0, z0]]]) { C.quad(muro, [a[0], y - giu, a[1]], [b[0], y - giu, b[1]], [b[0], y - 0.12, b[1]], [a[0], y - 0.12, a[1]]) }
  const o = 0.05; C.asta([x0 - o, y - 0.06, z1 + o], [x1 + o, y - 0.06, z1 + o], 0.12, 0.13, M.scuro); C.asta([x1 + o, y - 0.06, z1], [x1 + o, y - 0.06, z0], 0.12, 0.13, M.scuro); C.asta([x0 - o, y - 0.06, z1], [x0 - o, y - 0.06, z0], 0.12, 0.13, M.scuro)
  if (recinto) { if (lati.f) parapetto(C, M, [[x0, z1], [x1, z1]], y, { ...recinto, varchi: varchi.map(([a, b]) => [a - x0, b - x0]) }); if (lati.d) parapetto(C, M, [[x1, z1], [x1, z0]], y, recinto); if (lati.s) parapetto(C, M, [[x0, z0], [x0, z1]], y, recinto) }
  for (const [a, b] of varchi) { for (let k = 0; k < 3; k++) C.scatola(b - a, 0.19, 0.34, { ...M.lastre, neve: 0.5 }, (a + b) / 2, y - 0.14 - k * 0.19, z1 + 0.17 + k * 0.33); C.sentiero([[(a + b) / 2, z1 + 0.8], [(a + b) / 2 + 0.4, z1 + 3.4], [(a + b) / 2 - 0.5, z1 + 6.5]], b - a + 0.5) }
}

// ───────── Arredi
const GENTE = [[-0.62, -1], [0.05, -1], [0.66, -1], [-0.4, 1], [0.35, 1]]
/** Un tavolo con le panche: `birra` (assi arancio e gambe verdi), `pesante` (legno grosso con gli schienali), `tondo`. */
export function tavolo(C, M, { x, z, y = 0.57, giro = 0, tipo = 'pesante', m = M.mieleP, seme = 1, gente = 0.3, panche = 2 }) {
  C.entro(x, y, z, giro, () => C.in(2, () => {
    if (tipo === 'tondo') {
      C.tondo([0, 0.73, 0], [0, 0.77, 0], 0.48, M.bianco, 14); C.tondo([0, 0, 0], [0, 0.73, 0], 0.04, M.ferro, 6)
      for (const a of [0.4, 2.5, 4.6]) C.entro(Math.sin(a) * 0.85, 0, Math.cos(a) * 0.85, a, () => { C.scatola(0.46, 0.07, 0.44, M.vimini, 0, 0.44, 0); C.scatola(0.46, 0.45, 0.05, M.vimini, 0, 0.72, 0.2); for (const u of [-0.19, 0.19]) for (const v of [-0.18, 0.18]) C.scatola(0.04, 0.42, 0.04, M.ferro, u, 0.21, v); if (caso(seme + a * 3.3) < gente) C.persona(0, 0, 0, Math.floor(seme * 7 + a * 3), true, PI) })
    } else {
      const birra = tipo === 'birra', L = birra ? 2.2 : 2.0, P = birra ? 0.52 : 0.82, t = birra ? 0.035 : 0.065, d = birra ? 0.55 : 0.78, gm = birra ? M.verde : { ...m, neve: 0.1 }, top = birra ? M.arancioP : m
      for (let k = 0, n = birra ? 3 : 5; k < n; k++) C.scatola(L, t, P / n - 0.012, top, 0, 0.75, -P / 2 + (k + 0.5) * P / n)
      for (const l of [-1, 1]) { const u = l * (L / 2 - 0.28); if (birra) { for (const s of [-1, 1]) C.asta([u, 0, s * 0.22], [u, 0.73, s * 0.17], 0.035, 0.035, gm); C.asta([u, 0.36, -0.2], [u, 0.36, 0.2], 0.03, 0.03, gm) } else { C.scatola(0.12, 0.72, 0.12, gm, u, 0.37, 0); C.scatola(0.12, 0.1, 0.7, gm, u, 0.05, 0); C.scatola(0.12, 0.09, 0.62, gm, u, 0.69, 0) } }
      if (!birra) C.scatola(L - 0.6, 0.09, 0.05, gm, 0, 0.3, 0)
      for (const s of panche === 2 ? [-1, 1] : [panche]) {
        C.scatola(L, 0.045, birra ? 0.25 : 0.36, top, 0, 0.45, s * d)
        for (const l of [-1, 1]) { const u = l * (L / 2 - 0.3); if (birra) { for (const q of [-1, 1]) C.asta([u, 0, s * d + q * 0.1], [u, 0.43, s * d + q * 0.08], 0.03, 0.03, gm) } else { C.scatola(0.09, 0.44, 0.32, gm, u, 0.22, s * d); C.asta([u, 0.4, s * (d + 0.17)], [u, 0.98, s * (d + 0.3)], 0.08, 0.05, gm) } }
        if (!birra) for (const h of [0.72, 0.9]) C.scatola(L, 0.13, 0.035, top, 0, h, s * (d + 0.18 + (h - 0.4) * 0.22), -s * 0.2)
      }
      C.in(1, () => { for (let k = 0; k < 3; k++) { if (caso(seme * 3.7 + k) > 0.78) continue; const u = -0.6 + k * 0.55 + 0.15 * caso(seme + k), v = (caso(seme * 5 + k) - 0.5) * P * 0.5; if (caso(seme + k * 5) > 0.45) { C.tondo([u, 0.79, v], [u, 0.92, v], 0.04, M.birra, 7); C.tondo([u, 0.92, v], [u, 0.95, v], 0.042, M.ceramica, 7) } else { C.tondo([u, 0.785, v], [u, 0.8, v], 0.12, M.ceramica, 9); C.metti(new THREE.IcosahedronGeometry(0.055, 0), M.terracotta, u, 0.82, v) } } C.scatola(0.1, 0.14, 0.07, M.verdone, 0.72, 0.85, 0) })
      GENTE.forEach(([u, s], k) => { if ((panche === 2 || panche === s) && caso(seme * 4.3 + k * 2.1) < gente) C.persona(u * (L / 2 - 0.1) * 1.1, 0, s * d, Math.floor(seme * 11 + k), true, s < 0 ? 0 : PI) })
    }
  }))
}
/** Ombrellone aperto a spicchi o legato stretto. */
export function ombrellone(C, M, x, z, { y = 0.57, aperto = false, m = M.telaCrema, m2 = m, r = 1.7, h = 2.6 } = {}) {
  C.entro(x, y, z, caso(x + z) * 2, () => C.in(aperto ? 0 : 2, () => {
    C.tondo([0, 0, 0], [0, h + (aperto ? 0.15 : 0.1), 0], 0.035, M.vecchio, 6); C.scatola(0.6, 0.09, 0.6, M.cemento, 0, 0.05, 0)
    const n = 8
    if (aperto) for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, b = (k + 1) / n * 2 * PI, P = (w, R, q) => [Math.sin(w) * R, q, Math.cos(w) * R], F = k % 2 ? m2 : m, u = P(a, r, h - 0.42), v = P(b, r, h - 0.42), c = [0, h + 0.05, 0]; const uv = [[0, 0], [0, 0], [0, 0], [0, 0]]; C.quad(F, u, v, c, c, uv); C.quad(F, v, u, [0, h + 0.02, 0], [0, h + 0.02, 0], uv); C.quad(F, [u[0], u[1] - 0.18, u[2]], [v[0], v[1] - 0.18, v[2]], v, u, uv); C.quad(F, [v[0], v[1] - 0.18, v[2]], [u[0], u[1] - 0.18, u[2]], u, v, uv) }
    else { const K = [[h + 0.02, 0.03], [h - 0.25, 0.1], [h - 0.95, 0.15], [h - 1.02, 0.09], [h - 1.1, 0.14], [h - 1.55, 0.19]], N = 12, P = (k, j) => { const a = k / N * 2 * PI, q = K[j][1] * (k % 2 ? 0.72 : 1.12); return [Math.sin(a) * q, K[j][0], Math.cos(a) * q] }; for (let j = 0; j + 1 < K.length; j++) for (let k = 0; k < N; k++) C.quad(m, P(k, j + 1), P(k + 1, j + 1), P(k + 1, j), P(k, j), [[0, 0], [0, 0], [0, 0], [0, 0]]) }
  }))
}
/** Sci piantati nella neve, in fila. */
export function sciPiantati(C, M, x, z, quanti, passo = 0.4, seme = 1, y = -0.05, giro = 0) {
  C.entro(x, y, z, giro, () => C.in(2, () => {
    for (let i = 0; i < quanti; i++) {
      const px = i * passo + (caso(i + seme) - 0.5) * 0.12, h = 1.5 + 0.3 * caso(i * 3 + seme), inc = (caso(i * 7 + seme) - 0.5) * 0.16, m = M.sci[Math.floor(caso(i * 11 + seme) * 6)]
      if (caso(i * 13 + seme) > 0.86) { C.scatola(0.27, 1.45, 0.025, m, px, 0.62, 0, 0, 0, inc); continue }
      for (const d of [-0.05, 0.05]) { const cx = (v) => px + d - Math.sin(inc) * v; C.asta([cx(0), -0.15, 0], [cx(h), h - 0.15, 0.01], 0.078, 0.02, m, [0, 0, 1]); C.asta([cx(h), h - 0.15, 0.01], [cx(h + 0.13), h - 0.03, 0.08], 0.07, 0.018, m, [0, 0, 1]); C.in(1, () => C.scatola(0.06, 0.24, 0.05, M.ferro, cx(h * 0.42), h * 0.42 - 0.12, 0.035)) }
      if (i % 3 === 1) for (const d of [-0.17, 0.17]) { C.tondo([px + d, -0.1, 0.07], [px + d * 0.8, 1.2, 0.07], 0.011, M.zinco, 4, 0.011, false); C.scatola(0.03, 0.13, 0.03, M.ferro, px + d * 0.8, 1.15, 0.07) }
    }
  }))
}
/** Rastrelliera di tronchi con gli sci appoggiati. */
export function rastrelliera(C, M, x, z, L = 4, seme = 3, giro = 0) {
  C.entro(x, 0, z, giro, () => C.in(2, () => { for (const l of [-1, 1]) for (const s of [-1, 1]) C.tondo([l * L / 2, -0.2, s * 0.45], [l * L / 2, 1.05, s * 0.03], 0.06, M.vecchio, 6); C.tondo([-L / 2 - 0.25, 0.98, 0], [L / 2 + 0.25, 0.98, 0], 0.065, M.vecchio, 7); for (let u = -L / 2 + 0.25, k = 0; u < L / 2 - 0.2; u += 0.31, k++) { if (caso(k * 5 + seme) > 0.8) continue; const m = M.sci[Math.floor(caso(k * 3 + seme) * 6)]; for (const d of [-0.045, 0.045]) C.asta([u + d, -0.05, 0.42], [u + d, 1.6, -0.2], 0.075, 0.02, m) } }))
}
export function bandiera(C, M, x, z, h = 7, colori = [M.bianco, M.rosso], y = 0) {
  C.tondo([x, y - 0.4, z], [x, y + h, z], 0.05, M.bianco, 7, 0.035); C.metti(new THREE.IcosahedronGeometry(0.08, 1), M.giallo, x, y + h + 0.05, z)
  colori.forEach((m, k) => { const n = 7, H = 0.95 / colori.length, y0 = y + h - 0.15 - k * H; for (let i = 0; i < n; i++) { const P = (j, q) => [x + 0.04 + j / n * 1.45, q - 0.16 * (j / n) ** 2, z + 0.13 * Math.sin(j * 1.15) * (j / n)], a = P(i, y0 - H), b = P(i + 1, y0 - H), c = P(i + 1, y0), d = P(i, y0), uv = [[0, 0], [0, 0], [0, 0], [0, 0]]; C.quad(m, a, b, c, d, uv); C.quad(m, b, a, d, c, uv) } })
}
export function lanterna(C, M, x, y, z) { C.in(1, () => { C.asta([x, y + 0.2, z], [x, y + 0.2, z + 0.22], 0.03, 0.03, M.ferro); C.scatola(0.17, 0.26, 0.17, M.vetro, x, y, z + 0.22); C.quad(M.vetro, [x - 0.07, y - 0.11, z + 0.31], [x + 0.07, y - 0.11, z + 0.31], [x + 0.07, y + 0.11, z + 0.31], [x - 0.07, y + 0.11, z + 0.31], [[0.05, 0.6], [0.15, 0.6], [0.15, 0.7], [0.05, 0.7]]); C.metti(new THREE.ConeGeometry(0.17, 0.12, 4), M.ferro, x, y + 0.19, z + 0.22, 0, PI / 4) }) }
export function botte(C, M, x, z, y = 0.57, m = M.vecchio) { C.entro(x, y, z, 0, () => C.in(2, () => { const K = [[0, 0.3], [0.25, 0.37], [0.6, 0.37], [0.88, 0.3]]; for (let k = 0; k < 3; k++) C.tondo([0, K[k][0], 0], [0, K[k + 1][0], 0], K[k][1], m, 12, K[k + 1][1], k === 2); for (const h of [0.14, 0.7]) C.tondo([0, h, 0], [0, h + 0.05, 0], 0.365, M.ferro, 12, 0.375, false) })) }
export function legnaia(C, M, x, z, w, h, giro = 0, y = 0.57) { C.entro(x, y, z, giro, () => C.in(2, () => { for (let r = 0, yy = 0.1; yy < h; r++, yy += 0.17) for (let u = -w / 2 + (r % 2) * 0.1; u < w / 2; u += 0.2) C.tondo([u, yy, -0.05], [u, yy, 0.42 + 0.06 * caso(u * 7 + r)], 0.085 + 0.018 * caso(u + r * 3), M.legno, 6); for (const l of [-1, 1]) C.scatola(0.09, h + 0.15, 0.4, M.scuro, l * (w / 2 + 0.06), h / 2, 0.2); cuscino(C, M, w + 0.1, 0.14, 0.46, 0, h + 0.02, 0.2) })) }
export function alberello(C, M, x, z, y = 0.57, h = 1.4) { C.entro(x, y, z, 0, () => C.in(2, () => { C.scatola(0.5, 0.42, 0.5, M.vecchio, 0, 0.21, 0); for (let k = 0; k < 4; k++) { const r = 0.42 * (1 - k * 0.2), q = 0.42 + k * h * 0.2; C.metti(new THREE.ConeGeometry(r, h * 0.38, 7, 1, true), M.abete, 0, q + h * 0.19, 0, 0, k) } for (let k = 0; k < 7; k++) { const a = k * 2.4, q = 0.55 + k * h * 0.11; C.metti(new THREE.OctahedronGeometry(0.035, 0), k % 2 ? M.rosso : M.giallo, Math.sin(a) * (0.36 - k * 0.04), q, Math.cos(a) * (0.36 - k * 0.04)) } })) }
export function lavagna(C, M, x, z, y = 0.57, giro = 0) { C.entro(x, y, z, giro, () => C.in(2, () => { for (const s of [-1, 1]) { C.scatola(0.66, 1.05, 0.04, M.scuro, 0, 0.53, s * 0.17, -s * 0.17) } C.quad(M.antracite, [-0.27, 0.16, 0.262], [0.27, 0.16, 0.262], [0.27, 0.98, 0.122], [-0.27, 0.98, 0.122]); C.in(1, () => { for (let k = 0; k < 5; k++) { const h = 0.86 - k * 0.14, zz = 0.262 - (h - 0.16) * 0.17 + 0.006, l = 0.14 + 0.09 * caso(k); C.quad(M.bianco, [-l, h - 0.012, zz + 0.003], [l, h - 0.012, zz + 0.003], [l, h + 0.012, zz], [-l, h + 0.012, zz]) } }) })) }
/** Lucine appese a un filo fra due punti. */
export function lucine(C, M, a, b, n = 12, pancia = 0.35) { C.in(1, () => { const P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pancia * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let k = 0; k < n; k++) { C.asta(P(k / n), P((k + 1) / n), 0.012, 0.012, M.ferro); const p = P((k + 0.5) / n); C.metti(new THREE.OctahedronGeometry(0.045, 0), M.giallo, p[0], p[1] - 0.05, p[2]) } }) }
/** Gente in piedi: [x, z, giro, y]. */
export const inPiedi = (C, lista, seme) => lista.forEach(([x, z, giro, y = -0.05], i) => C.persona(x, y, z, seme + i, false, giro))
export { mergeVertices }
