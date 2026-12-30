// Dentro le macchine: plancia, volante, sedili, porte e le cose che la gente ci lascia. Le forme e la luce che entra dai vetri le prepara
// strumenti/abitacoli.mjs; qui c'è il materiale (il sole passa davvero solo dai finestrini), il foglio stampato e chi ha che cosa in macchina.
import * as THREE from 'three'
import { rumore, VISSUTO, RILIEVO_VISSUTO } from './vissuto.js'
import { grana, preparaGrana } from './materie-dentro.js'
import { tutto, aPassi } from './a-passi.js'

const caso = (a, b = 0) => { const n = Math.sin(a * 91.7 + b * 47.3) * 24634.6345; return n - Math.floor(n) }
/** I numeri delle cose, gli stessi di strumenti/abitacoli.mjs. */
const C = { disco: 1, raschietto: 2, sci: 3, berretto: 4, tazza: 5, telefono: 6, cuore: 7, skipass: 8, mappa: 9, giacca: 10, casco: 11, seggiolino: 12, bottiglia: 13, zaino: 14, occhiali: 15, fazzoletti: 16, coperta: 17, guanti: 18, scontrino: 19 }
/** Che cosa c'è in questa macchina: un numero con un bit per cosa. ferma: parcheggiata; accanto: qualcuno siede di fianco a chi guida. */
export function cose(seme, d, { ferma = true, accanto = false } = {}) {
  let n = 2 ** 20 /* specchietto, schermo, bocchette… semplici: chi guarda da dentro li cambia coi pezzi veri (interni-veri.js) */; const si = (nome, p) => { const ok = caso(seme, C[nome] + 3) < p && !d.cose.includes(nome); if (ok) n += 2 ** C[nome]; return ok }, vano = d.coda === 'vano'
  if (ferma) { si('disco', 0.72); si('scontrino', 0.4) } si('tazza', 0.4); si('telefono', ferma ? 0.12 : 0.6); si('bottiglia', 0.45); si('occhiali', 0.3); si(caso(seme, 1) < 0.5 ? 'cuore' : 'skipass', 0.75)
  if (ferma && !accanto) si('raschietto', 0.5); if (caso(seme, 2) < 0.4) { si('berretto', 0.8); si('guanti', 0.8) } else if (vano && caso(seme, 2) < 0.6) si('fazzoletti', 0.8); else { si('mappa', 0.75); si('guanti', 0.35) } if (!vano) si('fazzoletti', 0.3)
  const sci = si('sci', 0.34); if (caso(seme, 4) < 0.2) si('seggiolino', 1); else if (caso(seme, 4) < 0.62) si('casco', 0.9); if (vano) si('coperta', 0.4); else if (caso(seme, 4) > 0.62) si('coperta', 0.4); if (!sci) si('zaino', 0.45); si('giacca', 0.5)
  return n
}
let foglio = null
/** Gli stampati: strumenti, schermo, tasti, disco orario, cartina delle piste, skipass, sci, coperta… tutto inventato. */
function* disegnaStampati() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), F = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif', in_ = (x, y, w, h, fai) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); fai(w, h); g.restore() }, scrivi = (t, x, y, px, col, peso = 600, dove = 'center') => { g.fillStyle = col; g.font = `${peso} ${px}px ${F}`; g.textAlign = dove; g.textBaseline = 'middle'; g.fillText(t, x, y) }, tondo = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }
  // il quadro: giri, velocità, e in mezzo temperatura e chilometri
  yield in_(0, 0, 512, 200, () => {
    g.fillStyle = '#0a0b0d'; g.fillRect(0, 0, 512, 200)
    const ora = (x, y, r, n, passo, max, val, rossa) => { const f = g.createRadialGradient(x, y, r * 0.2, x, y, r); f.addColorStop(0, '#16191d'); f.addColorStop(0.9, '#08090b'); f.addColorStop(1, '#4b5057'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); const A = (t) => Math.PI * (0.78 + 1.44 * t); for (let i = 0; i <= n * 5; i++) { const a = A(i / (n * 5)), grossa = i % 5 === 0; g.strokeStyle = rossa && i / (n * 5) > rossa ? '#d8352a' : '#e9eef2'; g.lineWidth = grossa ? 2.6 : 1; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); g.lineTo(x + Math.cos(a) * r * (grossa ? 0.78 : 0.84), y + Math.sin(a) * r * (grossa ? 0.78 : 0.84)); g.stroke(); if (grossa) scrivi(String(i / 5 * passo), x + Math.cos(a) * r * 0.63, y + Math.sin(a) * r * 0.63, r * 0.15, '#e9eef2', 500) } const a = A(val / max); g.strokeStyle = '#ff4a26'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - Math.cos(a) * r * 0.12, y - Math.sin(a) * r * 0.12); g.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); g.stroke(); g.fillStyle = '#1c1f23'; g.beginPath(); g.arc(x, y, r * 0.13, 0, 7); g.fill() }
    ora(104, 102, 92, 7, 1, 7, 1.6, 0.86); ora(408, 102, 92, 11, 20, 220, 32); scrivi('×1000/min', 104, 142, 10, '#9aa3ab', 500); scrivi('km/h', 408, 142, 11, '#9aa3ab', 500); tondo(204, 34, 104, 136, 7, '#0d1720'); scrivi('-6 °C', 256, 62, 24, '#dff1ff'); g.strokeStyle = '#8fd0ff'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(256 - 12 * Math.cos(a), 98 - 12 * Math.sin(a)); g.lineTo(256 + 12 * Math.cos(a), 98 + 12 * Math.sin(a)); g.stroke() } scrivi('87 342 km', 256, 134, 14, '#c9d6de', 500); for (let i = 0; i < 8; i++) { g.fillStyle = i < 5 ? '#dfe7ec' : '#34404a'; g.fillRect(222 + i * 8.6, 152, 6, 8) }
    for (const [x, col] of [[188, '#2fbf4a'], [324, '#2fbf4a'], [214, '#e8a91f'], [298, '#3c7dff']]) { g.fillStyle = col; g.beginPath(); g.arc(x, 20, 4.4, 0, 7); g.fill() }
  })
  // lo schermo: la strada fra i monti
  yield in_(512, 0, 320, 200, (w, h) => { g.fillStyle = '#dfe9ea'; g.fillRect(0, 0, w, h); for (const [x, y, a, b, col] of [[60, 40, 100, 50, '#cfe3cc'], [260, 60, 90, 70, '#c6ddc4'], [180, 180, 120, 50, '#d5e6d0'], [300, 170, 60, 40, '#eef3f7']]) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, 0.4, 0, 7); g.fill() } const via = (col, l) => { g.strokeStyle = col; g.lineWidth = l; g.beginPath(); g.moveTo(-5, 170); g.bezierCurveTo(80, 160, 90, 90, 150, 104); g.bezierCurveTo(210, 118, 200, 60, 330, 30); g.stroke() }; g.strokeStyle = '#8db7d8'; g.lineWidth = 5; g.beginPath(); g.moveTo(-5, 196); g.bezierCurveTo(110, 180, 130, 130, 210, 134); g.lineTo(330, 70); g.stroke(); via('#8b98a3', 13); via('#ffffff', 10); g.lineCap = 'round'; via('#3478f6', 6); g.fillStyle = '#3478f6'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(150, 104, 9, 0, 7); g.fill(); g.stroke(); tondo(0, 0, w, 30, 0, '#14181d'); scrivi('10:42', 36, 16, 16, '#fff'); scrivi('-6°', 288, 16, 16, '#fff'); tondo(10, 40, 116, 38, 8, '#14181d'); scrivi('↑ 350 m', 68, 60, 19, '#fff'); tondo(0, 172, w, 28, 0, 'rgba(20,24,29,.92)'); scrivi('Racines di Dentro · 4 min', w / 2, 186, 14, '#e6edf2', 500) })
  // il telefono e lo scontrino del parcheggio
  yield in_(832, 0, 110, 200, (w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#0e2238'); f.addColorStop(0.55, '#3b6a94'); f.addColorStop(1, '#dfe9f2'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = '#eef4fa'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 150); g.lineTo(30, 118); g.lineTo(48, 136); g.lineTo(76, 98); g.lineTo(110, 140); g.lineTo(110, h); g.fill(); scrivi('10:42', w / 2, 46, 27, '#fff', 300); scrivi('dom 27 dic', w / 2, 68, 10, '#fff', 500) })
  yield in_(942, 0, 82, 200, (w, h) => { g.fillStyle = '#f7f6f0'; g.fillRect(0, 0, w, h); scrivi('PARCHEGGIO', w / 2, 16, 11, '#222', 700); scrivi('Racines', w / 2, 30, 10, '#222', 500); scrivi('fino alle', w / 2, 62, 10, '#222', 500); scrivi('17:00', w / 2, 86, 24, '#111', 800); scrivi('€ 5,00', w / 2, 116, 14, '#222'); for (let i = 0; i < 26; i++) { g.fillStyle = '#1a1a1a'; g.fillRect(10 + i * 2.4, 140, caso(i) * 2 + 0.4, 34) } g.fillStyle = 'rgba(30,60,140,.75)'; g.fillRect(0, h - 10, w, 4) })
  yield in_(0, 200, 200, 260, (w, h) => { g.fillStyle = '#1756b0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18); tondo(26, 24, 40, 46, 5, '#fff'); scrivi('P', 46, 49, 38, '#1756b0', 800); scrivi('DISCO', 126, 36, 24, '#fff', 800); scrivi('ORARIO', 126, 60, 21, '#fff', 800); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, 168, 76, Math.PI * 1.08, Math.PI * 1.92); g.lineTo(w / 2, 176); g.fill(); for (let i = 0; i < 5; i++) { const a = Math.PI * (1.14 + i * 0.18); g.save(); g.translate(w / 2 + Math.cos(a) * 60, 168 + Math.sin(a) * 60); g.rotate(a + Math.PI / 2); scrivi(String(8 + i), 0, 0, 21, '#111', 700); g.restore() } g.fillStyle = '#d01e1e'; g.beginPath(); g.moveTo(w / 2, 84); g.lineTo(w / 2 - 8, 70); g.lineTo(w / 2 + 8, 70); g.fill(); scrivi('ORA DI ARRIVO', w / 2, 196, 17, '#fff', 700); scrivi('ANKUNFTSZEIT', w / 2, 218, 15, '#fff', 600) })
  // la cartina: il versante con le piste rosse, blu e nere e gli impianti
  yield in_(200, 200, 360, 260, (w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#6fb1de'); f.addColorStop(0.3, '#dcecf6'); f.addColorStop(1, '#f6fafc'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = '#b9cad8'; g.beginPath(); g.moveTo(0, 110); for (let i = 0; i <= 12; i++) g.lineTo(i * 30, 60 + 46 * caso(i, 3) + (i % 2) * 18); g.lineTo(w, 140); g.lineTo(0, 140); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 130); g.bezierCurveTo(90, 60, 210, 80, w, 118); g.lineTo(w, h); g.fill(); for (let i = 0; i < 190; i++) { const x = caso(i, 5) * w, y = 150 + caso(i, 6) * 105; g.fillStyle = `rgba(${44 + 30 * caso(i)},${92 + 30 * caso(i)},70,.75)`; g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x - 3, y); g.lineTo(x + 3, y); g.fill() } g.lineCap = 'round'; for (let i = 0; i < 9; i++) { g.strokeStyle = ['#d62626', '#2360c9', '#d62626', '#1b1b1b'][i % 4]; g.lineWidth = 3.4; const x = 40 + i * 34; g.beginPath(); g.moveTo(x, 104 + 12 * caso(i)); g.bezierCurveTo(x + 40 * (caso(i, 7) - 0.3), 150, x - 50 * caso(i, 8), 190, x + 30 * (caso(i, 9) - 0.5), 244); g.stroke(); g.strokeStyle = '#222'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 14, 112); g.lineTo(x + 26, 236); g.stroke() } tondo(0, 0, w, 34, 0, '#b3202a'); scrivi('Piste · Skipisten', w / 2, 18, 20, '#fff', 800); for (const x of [120, 240]) { g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(x - 2, 0, 4, h) } })
  yield in_(560, 200, 160, 260, (w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#0f4c81'); f.addColorStop(1, '#2fa4c7'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.moveTo(0, 170); g.lineTo(46, 104); g.lineTo(74, 138); g.lineTo(108, 84); g.lineTo(w, 156); g.lineTo(w, h); g.lineTo(0, h); g.fill(); scrivi('SKIPASS', w / 2, 36, 27, '#fff', 800); scrivi('Racines · Giovo', w / 2, 62, 14, '#fff', 600); scrivi('6 giorni', w / 2, 200, 19, '#123', 700); for (let i = 0; i < 34; i++) { g.fillStyle = '#122'; g.fillRect(28 + i * 3.1, 220, 0.6 + 2 * caso(i, 2), 24) } })
  yield in_(720, 200, 304, 100, (w, h) => { g.fillStyle = '#26303a'; g.fillRect(0, 0, w, h) })
  yield in_(720, 300, 280, 160, (w, h) => { g.fillStyle = '#5c8fb0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.16 + 0.3 * caso(i)})`; g.beginPath(); g.ellipse(caso(i, 2) * w, caso(i, 3) * h, 16, 5, caso(i, 4) * 3, 0, 7); g.fill() } scrivi('Fazzoletti', w / 2, h / 2, 30, '#fff', 700) })
  // due disegni di sci, per il lungo
  for (const [y, a, b, d] of [[460, '#13161b', '#e4572e', '#f3f4f2'], [490, '#f1f2ef', '#1c6fb5', '#13161b']]) yield in_(0, y, 1024, 30, (w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (const [x, l] of [[60, 220], [600, 330]]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + l, 0); g.lineTo(x + l - 50, h); g.lineTo(x - 50, h); g.fill() } g.fillStyle = d; g.fillRect(330, 12, 210, 4); g.fillRect(930, 0, 12, h); for (let i = 0; i < 26; i++) { g.strokeStyle = 'rgba(150,155,160,.35)'; g.lineWidth = 0.8; const x = caso(i, y) * w; g.beginPath(); g.moveTo(x, caso(i, 3) * h); g.lineTo(x + 40, caso(i, 4) * h); g.stroke() } })
  // la coperta a quadri, il bicchiere, i tasti
  yield in_(0, 544, 480, 480, (w, h) => { g.fillStyle = '#7e1c22'; g.fillRect(0, 0, w, h); for (let k = 0; k < 6; k++) for (const [o, l, col] of [[0, 34, 'rgba(24,40,58,.62)'], [46, 6, 'rgba(236,226,200,.7)'], [60, 10, 'rgba(24,60,48,.55)']]) { g.fillStyle = col; g.fillRect(k * 80 + o, 0, l, h); g.fillRect(0, k * 80 + o, w, l) } for (let k = 0; k < 240; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.05)'; g.fillRect(0, k * 2, w, 1); g.fillRect(k * 2, 0, 1, h) } })
  yield in_(480, 544, 320, 216, (w, h) => { g.fillStyle = '#efe9dd'; g.fillRect(0, 0, w, h); tondo(0, 58, w, 96, 0, '#7a4a2a'); for (const x of [80, 240]) { scrivi('CAFFÈ', x, 98, 30, '#f5ecdc', 800); scrivi('da portar via', x, 128, 14, '#f5ecdc', 500) } })
  yield in_(480, 760, 320, 140, (w, h) => { g.fillStyle = '#101215'; g.fillRect(0, 0, w, h); for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { if (r === 1 && (k === 0 || k === 5)) continue; const x = 14 + k * 49, y = 14 + r * 62; tondo(x, y, 44, r ? 48 : 40, 5, '#1d2126'); g.strokeStyle = '#31373e'; g.lineWidth = 1.4; g.strokeRect(x + 2, y + 2, 40, (r ? 48 : 40) - 4); g.strokeStyle = k === 2 && !r ? '#ff5a3c' : '#c9d2d9'; g.lineWidth = 2; g.beginPath(); if (k % 3 === 0) { g.arc(x + 22, y + 20, 8, 0, 6) } else if (k % 3 === 1) { for (let i = -1; i < 2; i++) { g.moveTo(x + 14, y + 20 + i * 6); g.quadraticCurveTo(x + 22, y + 14 + i * 6, x + 30, y + 20 + i * 6) } } else { g.moveTo(x + 22, y + 11); g.lineTo(x + 31, y + 28); g.lineTo(x + 13, y + 28); g.closePath() } g.stroke() } })
  if (foglio) return foglio; const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (foglio = t)
}
const stampati = () => foglio ?? tutto(disegnaStampati())
/** Trama e stampati a passi, prima di chiedere il materiale: altrimenti nascono in un colpo solo mentre si gioca. */
export async function preparaDentro() { await preparaGrana(); if (!foglio) await aPassi(disegnaStampati()) }
/** La maglia di un abitacolo dal binario: posizioni a decimi di millimetro, luce già cotta nel quarto numero della normale. */
export function forme(indice, b) {
  let o = 0; return indice.map(({ v, i, ...d }) => {
    const p = new THREE.InterleavedBuffer(new Int16Array(b, o, v * 4), 4), n = new THREE.InterleavedBuffer(new Int8Array(b, (o += v * 8), v * 4), 4), u = new Uint16Array(b, (o += v * 4), v * 2), c = new Uint8Array(b, (o += v * 4), v * 4), I = new Uint16Array(b, (o += v * 4), i); o += i * 2 + (i % 2) * 2; const g = new THREE.BufferGeometry(), C4 = new THREE.InterleavedBuffer(c, 4)
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(p, 3, 0)); g.setAttribute('che', new THREE.InterleavedBufferAttribute(p, 1, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(n, 3, 0, true)); g.setAttribute('luce', new THREE.InterleavedBufferAttribute(n, 1, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2, true)); g.setAttribute('tinta', new THREE.InterleavedBufferAttribute(C4, 3, 0, true)); g.setAttribute('cosa', new THREE.InterleavedBufferAttribute(C4, 1, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 3)
    return { ...d, g }
  })
}
/** Il grezzo del rumore, dello specchio e del sole che entra: lo usa anche la carrozzeria (src/auto.js) per montanti e cielo. */
export const FINESTRE = /* glsl */`uniform vec4 parabrezza, lunotto, scatola_; // y e z dei due vetri; cintura, cielo, mezza larghezza, montante
  /** Di notte quadro e schermo rischiarano un po' plancia, volante e portiera: più vicino, di più. */
  vec3 bagliore(vec3 p){ vec3 k=p-vec3(.2,parabrezza.y+.05,parabrezza.x-.42); return vec3(.62,.80,1.)*.17/(1.+9.*dot(k,k)); }
  float passaSole(vec3 p, vec3 L){ // 1 se da p, andando verso il sole, si esce da un vetro
    float s=sign(L.x), tl=abs(L.x)<1e-4?1e3:(s*scatola_.z-p.x)/L.x, tt=L.y<1e-4?1e3:(scatola_.y-p.y)/L.y; vec2 a=parabrezza.yx, b=parabrezza.wz, n1=normalize(vec2(-(b.y-a.y),b.x-a.x)); if(n1.y<0.) n1=-n1; float d1=dot(n1,vec2(L.y,L.z)), tp=d1>1e-4?dot(n1,a-vec2(p.y,p.z))/d1:1e3;
    a=lunotto.yx; b=lunotto.wz; n1=normalize(vec2(-(b.y-a.y),b.x-a.x)); if(n1.y>0.) n1=-n1; d1=dot(n1,vec2(L.y,L.z)); float tr=d1>1e-4?dot(n1,a-vec2(p.y,p.z))/d1:1e3; tl=max(tl,0.); tt=max(tt,0.); tp=max(tp,0.); tr=max(tr,0.); float t=min(min(tl,tt),min(tp,tr)); if(t>50.) return 0.; vec3 q=p+L*t;
    if(t==tt) return 0.; if(t==tl) return smoothstep(scatola_.x-.005,scatola_.x+.03,q.y)*smoothstep(scatola_.y+.01,scatola_.y-.03,q.y)*smoothstep(.035,.06,abs(q.z-scatola_.w)); float k=smoothstep(scatola_.z*.93,scatola_.z*.86,abs(q.x)); return t==tp?k*smoothstep(parabrezza.y,parabrezza.y+.03,q.y):k*smoothstep(lunotto.y,lunotto.y+.03,q.y); }
`
export const finestre = (d) => ({ parabrezza: { value: new THREE.Vector4(...d.parabrezza) }, lunotto: { value: new THREE.Vector4(...d.lunotto) }, scatola_: { value: new THREE.Vector4(d.cintura, d.tetto, d.fianco, d.montanti[0]) } })
/** Un materiale solo per tutto quello che c'è dentro. `d`: la voce di abitacoli.json, `alto` la macchina, `specchiata` la funzione dei riflessi di src/auto.js. */
export function materiaDentro(d, alto, riflessi, uniRiflessi) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, side: THREE.DoubleSide, userData: { insieme: [1, 0, 0] } /* qui dentro non nevica */ }), u = { ...finestre(d), ...uniRiflessi, stampati: { value: stampati() }, tGrana: { value: grana() } }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { tRumV: { value: rumore() } })
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute float che, luce, cosa; attribute vec3 tinta; attribute vec4 abita; // abita: che cose ha, seme, luci accese
        varying vec3 vPd, vTi; varying vec4 vDi; varying vec2 vUd; varying vec3 vAx, vAz; varying float vLu;`)
      .replace('#include <begin_vertex>', `vec3 transformed=position*1e-4; float mia=mod(cosa,32.), veste=floor(cosa/32.+.01); bool manca=mia>.5&&mod(floor(abita.x/exp2(mia)+1e-4),2.)<.5; if(manca) transformed=vec3(0.,.6,0.);
        vPd=transformed; vTi=tinta*tinta*1.5; vDi=vec4(che,veste,mia,abita.z); vUd=uv; vLu=luce; { mat3 mI=mat3(modelViewMatrix)*mat3(instanceMatrix); vAx=normalize(mI[0]); vAz=normalize(mI[2]); }
        vec3 h3=fract(sin(vec3(abita.y*37.1+mia*3.7,abita.y*91.3+mia*1.9,abita.y*17.7))*vec3(4375.5,2371.3,1931.7));
        if(veste>.5&&veste<1.5) vTi*=h3.z<.3?vec3(.075,.078,.085):h3.z<.5?vec3(.2,.2,.205):h3.z<.64?vec3(.06,.08,.13):h3.z<.78?vec3(.42,.34,.24):h3.z<.92?vec3(.04):vec3(.2,.085,.04);
        else if(veste>2.5&&veste<3.5) vTi=h3.z<.5?vec3(.42,.43,.45):h3.z<.8?vec3(.018):vec3(.23,.11,.045);
        else if(veste>3.5){ float k=h3.x*8.; vTi*=k<1.?vec3(.5,.03,.03):k<2.?vec3(.03,.13,.36):k<3.?vec3(.8,.42,.03):k<4.?vec3(.04,.2,.12):k<5.?vec3(.62,.62,.6):k<6.?vec3(.13,.15,.1):k<7.?vec3(.03,.34,.42):vec3(.06,.07,.09); }
        if(veste>.5&&veste<1.5) vDi.w+=h3.z>.64?2.:0.; if(veste>2.5&&veste<3.5) vDi.w+=h3.z<.5?0.:h3.z<.8?2.:4.;`)
      // l'ombra si legge appena sopra il tetto: la carrozzeria non spegne il suo stesso abitacolo, un albero o una casa sì
      .replace('#include <shadowmap_vertex>', `#if defined(USE_SHADOWMAP)\nworldPosition=modelMatrix*instanceMatrix*vec4(transformed.x*.8,${(alto + 0.12).toFixed(3)},transformed.z*.8,1.);\n#endif\n#include <shadowmap_vertex>`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        ${FINESTRE} ${riflessi} uniform sampler2D stampati, tGrana; varying vec3 vPd, vTi; varying vec4 vDi; varying vec2 vUd; varying vec3 vAx, vAz; varying float vLu;
        ${VISSUTO}
        float aD(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        float nD(vec3 p){ return nV(p); }`)
      .replace('#include <color_fragment>', `float chi=floor(vDi.x+.5), acceso=mod(vDi.w,2.), tipo=floor(vDi.w*.5+.01), lontano=length(vViewPosition), fino=1.-smoothstep(1.2,4.5,lontano), alta_=0., ruv=.72, met=0.; vec3 brilla=vec3(0.), tD=vTi, P1=vPd;
        float sp=nD(P1*31.)*.6+nD(P1*87.)*.4;
        float gp=0., gf=0., fitta=1.; if(chi==0.){ gp=.9; ruv=.60+.08*sp; }
        else if(chi==1.){ if(tipo>.5&&vDi.y>.5&&vDi.y<1.5){ gf=1.35; ruv=.40+.10*sp; } else { gp=1.25; fitta=2.6; ruv=.95; tD*=.92+.14*sp; } } // tessuto: la stessa grana, più fitta; una trama disegnata a righe da vicino faceva i quadretti
        else if(chi==2.) ruv=.16+.14*sp; else if(chi==3.){ ruv=.26+.1*sp; met=1.; } else if(chi==4.){ float pe=nD(P1*900.); alta_=pe*.0006; ruv=1.; tD*=.55+.7*pe*fino+.35*sp; }
        else if(chi==5.){ ruv=.03; met=1.; } else if(chi==7.){ gp=1.9; fitta=1.5; ruv=1.; tD*=.8+.35*sp;
          if(fino>0.){ // il cielo da mezzo metro: maglia fine, e la cucitura doppia che corre a sei centimetri dal parabrezza, dal tetto giù per i montanti
            float pxC=length(fwidth(P1)), vC=fino*smoothstep(.0016,.0005,pxC), maglia=sin((P1.x+P1.z)*1700.)*sin((P1.x-P1.z+P1.y)*1700.); alta_+=maglia*.00012*vC; tD*=1.+.10*maglia*vC;
            vec2 aC=parabrezza.yx, bC=parabrezza.wz, nC=normalize(vec2(-(bC.y-aC.y),bC.x-aC.x)); if(nC.y<0.) nC=-nC; float sC=dot(vec2(P1.y,P1.z)-aC,nC)+.06, lC=dot(vec2(P1.y,P1.z)-aC,normalize(bC-aC))+P1.x, largoC=max(.0011,pxC), solco=exp(-sC*sC/(largoC*largoC))*min(1.,.0011/largoC*1.4), dC=abs(abs(sC)-.0045), punto=smoothstep(.0009+pxC,.0004,dC)*step(.32,fract(lC*145.))*smoothstep(.0030,.0012,pxC);
            tD*=1.-.62*solco*fino; tD=mix(tD,vec3(.42,.41,.39),punto*.75*fino); alta_-=.0009*solco*fino*exp(-pxC*300.); alta_+=.0004*exp(-pow((abs(sC)-.009)/.006,2.))*fino; } }
        else if(chi==8.){ if(tipo<.5){ met=1.; ruv=.34+.12*nD(vec3(P1.x*18.,P1.y*900.,P1.z*900.)); } else if(tipo<1.5) ruv=.08+.08*sp; else { float ve=nD(vec3(P1.x*7.,P1.y*90.,P1.z*90.)+nD(P1*9.)*3.); tD*=.55+.8*ve; ruv=.3; } }
        else if(chi==9.) ruv=.78;
        if(chi==6.){ tD=texture2D(stampati,vUd).rgb; float vs=1.-step(.196,vUd.y), tasti=step(.74,vUd.y)*step(.468,vUd.x); if(vs>.5&&vUd.x<.915){ ruv=.12; brilla=tD*acceso*(vUd.x<.5?.55:vUd.x<.8126?.8:.06); tD*=vUd.x<.5?mix(.55,.3,acceso):mix(.03,.15,acceso); } else if(tasti>.5){ brilla=tD*tD*acceso*.5; ruv=.5; } else ruv=vUd.y>.53?.95:.46; }
        // polvere sui piani, neve sciolta e sale sui tappetini
        float polvere=smoothstep(.55,.95,abs(dot(normalize(vNormal),cross(vAz,vAx))))*step(.02,vLu); if((chi==0.||chi==2.)&&fino<=0.) tD=mix(tD,vec3(.3,.29,.27),polvere*.07);
        float viveV=fino*(1.-step(.995,vLu)), altV=0., pxV=length(fwidth(P1)); if(viveV>0.&&chi!=3.&&chi!=5.&&chi!=6.){ // l'uso di tutti i giorni (vissuto.js): sfuma da lontano insieme alla grana
          vec3 nV_=normalize(vNormal), aY_=cross(vAz,vAx), nL_=vec3(dot(nV_,vAx),dot(nV_,aY_),dot(nV_,vAz)); if(!gl_FrontFacing) nL_=-nL_; float q_=chi==1.?(tipo>.5&&vDi.y>.5&&vDi.y<1.5?3.:1.):chi==2.||(chi==8.&&tipo>.5&&tipo<1.5)?2.:chi==4.?4.:chi==9.?5.:chi==7.?7.:0.; vec3 cV=tD; float rV=ruv;
          altV=vissutoV(cV,rV,q_,P1,nL_,q_==0.||q_==2.?max(nL_.y,polvere):abs(nL_.y),smoothstep(.52,.24,P1.y),fino,pxV); tD=mix(tD,cV,viveV); ruv=mix(ruv,rV,viveV); }
        if((chi==9.||chi==4.)&&viveV<=0.){ float ac=smoothstep(.5,.72,nD(P1*13.+4.)); if(chi==9.) ruv=mix(ruv,.08,ac); tD=mix(tD,tD*.5,ac)+vec3(.11)*smoothstep(.12,.0,abs(nD(P1*13.+4.)-.5))*.5*smoothstep(.55,.4,P1.y); }
        diffuseColor.rgb=tD;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=ruv;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(gp+gf>0.&&fino>0.){ // pelle e plastica: la trama di materie-dentro.js, stesa sul piano che guarda meglio
          vec3 aY=cross(vAz,vAx), nC=abs(vec3(dot(normal,vAx),dot(normal,aY),dot(normal,vAz))), dX=dFdx(P1)*12.5*fitta, dY=dFdy(P1)*12.5*fitta, q=P1*12.5*fitta, Tt, Bt; vec4 t;
          if(nC.x>nC.y&&nC.x>nC.z){ t=textureGrad(tGrana,q.zy,dX.zy,dY.zy); Tt=vAz; Bt=aY; } else if(nC.y>nC.z){ t=textureGrad(tGrana,q.xz,dX.xz,dY.xz); Tt=vAx; Bt=vAz; } else { t=textureGrad(tGrana,q.xy,dX.xy,dY.xy); Tt=vAx; Bt=aY; }
          t=t-.5; vec2 k=t.xy*gf+t.zw*gp; normal=normalize(normal+(Tt*k.x+Bt*k.y)*fino); }
        if(fino>0.&&alta_!=0.){ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float de=dot(sx,r1); vec2 dh=vec2(dFdx(alta_),dFdy(alta_)); normal=normalize(abs(de)*normal-sign(de)*(dh.x*r1+dh.y*r2)*fino); }
        ${RILIEVO_VISSUTO('altV', 'viveV')}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=brilla; if(chi!=6.) totalEmissiveRadiance+=(diffuseColor.rgb+.012)*bagliore(vPd)*acceso;')
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\n if(chi==5.) radiance=specchiata(radiance,geometryViewDir,normal,.02);\n#endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec3 asseY=cross(vAz,vAx); float sole_=0.;
        #if NUM_DIR_LIGHTS > 0
          vec3 Lv=directionalLights[0].direction; sole_=passaSole(vPd,vec3(dot(Lv,vAx),dot(Lv,asseY),dot(Lv,vAz)))*smoothstep(.015,.1,vLu)*.78;
        #endif
        float fuori=vLu>.995?1.:0.; /* specchietti e maniglie di fuori: strumenti/abitacoli.mjs */ sole_=mix(sole_,1.,fuori); reflectedLight.directDiffuse*=sole_; reflectedLight.directSpecular*=sole_;
        float am=mix(min(1.12,vLu*2.4+.15),1.,fuori); reflectedLight.indirectDiffuse*=am*mix(vec3(1.12,1.01,.87),vec3(1.),fuori); /* la luce che rimbalza dentro non è azzurra come il cielo */ reflectedLight.indirectSpecular*=chi==5.?1.:min(1.,vLu*1.6+.10); }`)
  }
  m.customProgramCacheKey = () => 'abitacolo-4'; return m
}
