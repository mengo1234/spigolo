// I fumetti sulla testa di chi parla. Hanno sempre la stessa grandezza da leggere, restano tutti dentro lo schermo e non coprono mai la faccia di chi parla:
// se sopra la testa non c'è posto vanno di fianco, e se non c'è neanche lì sotto il mento, con la coda girata verso di lui. Il conto è `posto`, senza grafica: prove/fumetti.mjs.
import * as THREE from 'three'
import { davanti, dietroLeCose } from './fumo-sopra.js'

const CORPO = 46, RIGA = 50, LARGA = 520, BORDO = 26, CODA = 30, ORLO = 8 // misure del disegno, in punti
/** Quanto è alta sullo schermo una lettera, in pixel CSS. */
export const lettera = (w, h) => Math.max(17, Math.min(30, Math.min(w, h) * 0.026))
const LATI = ['su', 'dx', 'sx', 'giu'], COSTO = { su: 0, dx: 0.6, sx: 0.6, giu: 1.2 } // dove sta il fumetto rispetto alla testa
const comune = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))
const stringi = (v, a, b) => (b < a ? (a + b) / 2 : Math.min(b, Math.max(a, v)))

/** Dove va un fumetto largo l e alto a. testa: { x, y, r } sullo schermo; occupati: rettangoli [x0,y0,x1,y1] già presi; prima: dov'era, per non saltellare. Torna { lato, x, y } del centro. */
export function posto({ w, h, l, a, testa: t, occupati = [], prima = null, margine = 8 }) {
  let meglio = null; const faccia = [t.x - t.r, t.y - t.r, t.x + t.r, t.y + t.r], area = l * a || 1, via = t.r + 4
  for (const lato of LATI) {
    const cx = lato === 'dx' ? t.x + via + l / 2 : lato === 'sx' ? t.x - via - l / 2 : t.x, cy = lato === 'su' ? t.y - via * 1.25 - a / 2 : lato === 'giu' ? t.y + via * 1.5 + a / 2 : t.y
    const x = stringi(cx, margine + l / 2, w - margine - l / 2), y = stringi(cy, margine + a / 2, h - margine - a / 2), R = [x - l / 2, y - a / 2, x + l / 2, y + a / 2]
    const f = comune(R, faccia); let c = COSTO[lato] + (f > 0 ? 4 + 40 * f / (4 * t.r * t.r) : 0) + Math.hypot(x - cx, y - cy) / 200 - (lato === prima ? 0.5 : 0); for (const o of occupati) c += 6 * comune(R, o) / area
    if (!meglio || c < meglio.c) meglio = { lato, x, y, c }
  }
  return meglio
}

/** Le righe di una frase: al massimo larghe LARGA, pari fra loro. */
export function righe(testo, misura, larga = LARGA) {
  const P = testo.split(/\s+/), quante = Math.ceil(misura(testo) / larga); if (quante < 2) return [testo]
  const spezza = (max) => { const R = ['']; for (const p of P) { const r = R.at(-1), n = r ? `${r} ${p}` : p; if (r && misura(n) > max) R.push(p); else R[R.length - 1] = n } return R }
  let max = misura(testo) / quante, R = spezza(max); while (R.length > quante && max < larga) R = spezza(max = Math.min(larga, max + 14)); return R
}

function tela(testo, lato) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), F = `700 ${CORPO}px "Barlow Condensed", sans-serif`; x.font = F
  const R = righe(testo, (t) => x.measureText(t).width), l = Math.max(120, ...R.map((r) => x.measureText(r).width)) + BORDO * 2, a = R.length * RIGA + 32, K = CODA + ORLO, W = c.width = Math.ceil(l + K * 2), H = c.height = Math.ceil(a + K * 2)
  x.font = F; x.fillStyle = '#fff'; x.strokeStyle = '#10233c'; x.lineWidth = 5; x.lineJoin = 'round'
  const x0 = K, y0 = K, x1 = W - K, y1 = H - K, r = 26, mx = W / 2, my = H / 2, t = 15; x.beginPath(); x.moveTo(x0 + r, y0) // un contorno solo, coda compresa
  if (lato === 'giu') { x.lineTo(mx - t, y0); x.lineTo(mx, y0 - CODA); x.lineTo(mx + t, y0) } x.arcTo(x1, y0, x1, y1, r)
  if (lato === 'sx') { x.lineTo(x1, my - t); x.lineTo(x1 + CODA, my); x.lineTo(x1, my + t) } x.arcTo(x1, y1, x0, y1, r)
  if (lato === 'su') { x.lineTo(mx + t, y1); x.lineTo(mx, y1 + CODA); x.lineTo(mx - t, y1) } x.arcTo(x0, y1, x0, y0, r)
  if (lato === 'dx') { x.lineTo(x0, my + t); x.lineTo(x0 - CODA, my); x.lineTo(x0, my - t) } x.arcTo(x0, y0, x1, y0, r); x.closePath(); x.fill(); x.stroke()
  x.fillStyle = '#10233c'; x.textAlign = 'center'; x.textBaseline = 'middle'; R.forEach((q, i) => x.fillText(q, mx, y0 + 16 + RIGA * (i + 0.5) + 2)); return c
}
const trama = (testo, lato) => { const t = new THREE.CanvasTexture(tela(testo, lato)); t.colorSpace = THREE.SRGBColorSpace; return t }

// ── quello che il gioco ha già sullo schermo, guardato di rado e solo se c'è un fumetto
const SOPRA = '#minimappa, #impresa.su, #garaBox.su, #avviso.su, #compito.su, #nomePista, #ricercato.su, #dialogo.radio .riga, .bottoni > *'
let visti = [], quandoVisti = -1e9
function schermo(ora) {
  if (ora - quandoVisti < 300 || typeof document === 'undefined') return visti; quandoVisti = ora
  visti = [...document.querySelectorAll(SOPRA)].filter((e) => e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] }).filter((r) => r[2] > r[0]); return visti
}
const insieme = new Map(), A = new THREE.Vector3(), B = new THREE.Vector3() // insieme: i fumetti disegnati da poco, che non si devono coprire

/** Prima di disegnarlo: dalla posizione che gli ha dato il gioco si trova la testa, e il fumetto va dove si legge. */
function metti(render, scena, camera) {
  const M = this.material, D = M.userData.fumetto; if (!D || !camera.isPerspectiveCamera) return
  const P = camera.projectionMatrix.elements, w = globalThis.innerWidth, h = globalThis.innerHeight, ora = performance.now(), U = this.userData
  A.copy(this.position); A.y -= U.bocca ?? 0.7; if (this.parent) A.applyMatrix4(this.parent.matrixWorld) // il gioco mette il fumetto sopra la testa, di solito 70 centimetri sopra la bocca
  B.copy(A).applyMatrix4(camera.matrixWorldInverse); const z = -B.z
  const fuori = () => this.matrixWorld.makeScale(0, 0, 0); if (z < 0.3) return fuori()
  const px = (P[5] * h) / 2, t = { x: w / 2 + (B.x * P[0] * w) / 2 / z, y: h / 2 - (B.y * px) / z, r: Math.max(5, (0.17 * px) / z) }
  if (t.x < -t.r || t.x > w + t.r || t.y < -t.r || t.y > h + t.r) return fuori() // chi parla non si vede: un fumetto senza padrone non si capisce
  const k = Math.min(lettera(w, h) / CORPO, (w - 16) / D.w), l = D.w * k, a = D.h * k
  const occupati = schermo(ora).slice(); for (const [f, q] of insieme) if (ora - q.ora > 250) insieme.delete(f); else if (f !== this) occupati.push(q.R)
  const q = posto({ w, h, l, a, testa: t, occupati, prima: U.lato }); U.lato = q.lato
  // scivola verso il posto nuovo invece di saltarci; dentro lo schermo ci resta sempre, perché ci stanno tutti e due i punti
  if (U.ora && ora - U.ora < 200 && U.testo === D.testo) { const e = 1 - Math.exp(-(ora - U.ora) / 70); U.dx += (q.x - t.x - U.dx) * e; U.dy += (q.y - t.y - U.dy) * e } else { U.dx = q.x - t.x; U.dy = q.y - t.y } U.ora = ora; U.testo = D.testo
  const x = stringi(t.x + U.dx, 8 + l / 2, w - 8 - l / 2), y = stringi(t.y + U.dy, 8 + a / 2, h - 8 - a / 2); insieme.set(this, { ora, R: [x - l / 2, y - a / 2, x + l / 2, y + a / 2] })
  if (D.lato !== q.lato) { D.lato = q.lato; M.map = D.trame[q.lato] ??= trama(D.testo, q.lato) }
  const d = z - Math.min(0.9, z * 0.35) // un braccio più avanti del corpo: di fianco e sotto il mento non ci finisce dentro
  B.set(((x / w) * 2 - 1) * d / P[0], (1 - (y / h) * 2) * d / P[5], -d).applyMatrix4(camera.matrixWorld)
  this.matrixWorld.makeScale(l / px, a / px, 1).setPosition(B)
}

const prepara = (s) => { s.renderOrder = 9; s.frustumCulled = false; s.onBeforeRender = metti; return davanti(s) }
/** Un fumetto nuovo. */
export function fumetto(testo) {
  const m = tela(testo, 'su'), t = new THREE.CanvasTexture(m); t.colorSpace = THREE.SRGBColorSpace
  const M = new THREE.SpriteMaterial({ map: t, depthWrite: false, depthTest: true, sizeAttenuation: false }); dietroLeCose(M); M.userData.fumetto = { testo, w: m.width, h: m.height, lato: 'su', trame: { su: t } }
  M.addEventListener('dispose', () => { for (const q of Object.values(M.userData.fumetto.trame)) q.dispose() }); return prepara(new THREE.Sprite(M))
}
/** Un altro fumetto con lo stesso disegno. */
export const gemello = (f) => prepara(new THREE.Sprite(f.material))
