// Gli sci e le tavole posati in giro (rastrelliere, panche, neve): forma vera (spatola, vita, coda, punta che si alza), grafiche inventate da noi,
// lamine e attacchi. Stanno tutti in un materiale solo; la forma va lungo z, punta davanti, origine al centro sotto lo scarpone.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const PI = Math.PI, W = 1024, H = 1024, caso = (i, k = 0) => { const q = Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453; return q - Math.floor(q) }, sfuma = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
// [fondo, secondo, scritta, nome, disegno]
const SCI = [['#e9ecef', '#d3222a', '#15181c', 'CRESTA', 'cime'], ['#14181f', '#ffb52e', '#f4f6f8', 'LARICE', 'righe'], ['#0f5c8a', '#8fe0ff', '#ffffff', 'BORA', 'onde'], ['#c1121f', '#f6e7c8', '#ffffff', 'STUBE', 'rombi'], ['#2f4a38', '#e08a2c', '#f2ead2', 'ORSO', 'curve'], ['#5a2ea6', '#3fe0c8', '#ffffff', 'VENTO', 'schegge'], ['#f2b90f', '#1c2f57', '#1c2f57', 'MALGA', 'righe'], ['#d8dde2', '#2aa7c9', '#1b2a38', 'GELO', 'cime']]
const TAVOLE = [['#f2efe6', '#1f7fb8', '#15181c', 'TRE CORNI', 'cime'], ['#17191e', '#e8432e', '#f4f6f8', 'NOTTE', 'curve'], ['#e8772e', '#3a1c4a', '#fff4e0', 'TRAMONTO', 'onde'], ['#1c6b5a', '#f2d06b', '#fbf6e6', 'BOSCO', 'schegge']]
// Il colore della leva e del fianco riprende la grafica anche sulla maglia vicina.
export function coloriRastrelliera(n, tavola) {
  const [base, segno] = (tavola ? TAVOLE : SCI)[n]
  return { c1: tavola ? '#171a22' : base, c2: segno, fianco: segno }
}
let tela = null
function atlante() {
  if (tela) return tela; const k = document.createElement('canvas'); k.width = W; k.height = H * 2; const x = k.getContext('2d')
  const striscia = (x0, w, [fondo, due, scritta, nome, disegno], n, tavola) => {
    x.save(); x.beginPath(); x.rect(x0, 0, w, H); x.clip(); x.fillStyle = fondo; x.fillRect(x0, 0, w, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(.5, 'rgba(0,0,0,.0)'); g.addColorStop(1, 'rgba(0,0,0,.28)')
    x.fillStyle = due; x.strokeStyle = due; const X = (u) => x0 + u * w
    if (disegno === 'cime') { for (const [y0, a, al] of [[330, 150, 1], [380, 120, .55], [1010, 170, 1]]) { x.globalAlpha = al; x.beginPath(); x.moveTo(X(0), y0 + 40); for (let i = 0; i <= 6; i++) x.lineTo(X(i / 6), y0 - (i % 2 ? a * (.5 + .5 * caso(i, n)) : a * .1)); x.lineTo(X(1), y0 + 40); x.closePath(); x.fill() } } else if (disegno === 'righe') { for (const [y, h] of [[90, 90], [200, 34], [250, 16], [760, 16], [790, 34], [840, 110]]) { x.beginPath(); x.moveTo(X(0), y); x.lineTo(X(1), y - w * .9); x.lineTo(X(1), y + h - w * .9); x.lineTo(X(0), y + h); x.fill() } } else if (disegno === 'onde') { x.lineWidth = w * .05; for (let i = 0; i < 16; i++) { x.globalAlpha = .35 + .65 * (i % 3 === 0); x.beginPath(); for (let j = 0; j <= 20; j++) x[j ? 'lineTo' : 'moveTo'](X(j / 20), 60 + i * 21 + (i > 8 ? 540 : 0) + 14 * Math.sin(j * .5 + i * .5)); x.stroke() } } else if (disegno === 'rombi') { for (let i = 0; i < 14; i++) { const y = (i < 7 ? 70 : 380) + i * 44; x.beginPath(); x.moveTo(X(.5), y - 22); x.lineTo(X(.86), y); x.lineTo(X(.5), y + 22); x.lineTo(X(.14), y); x.fill() } } else if (disegno === 'curve') { x.lineWidth = Math.max(1.6, w * .022); for (const [u, y] of [[.2, 170], [.9, 330], [.5, 860]]) for (let i = 1; i < 11; i++) { x.beginPath(); for (let j = 0; j <= 40; j++) { const a = j / 40 * PI * 2, r = i * 13 * (1 + .18 * Math.sin(a * 3 + i * .3)); x[j ? 'lineTo' : 'moveTo'](X(u) + Math.cos(a) * r, y + Math.sin(a) * r * 1.5) } x.stroke() } } else for (let i = 0; i < 34; i++) { const cx = X(caso(i, n)), cy = i % 2 ? 40 + 330 * caso(i, 3) : 700 + 300 * caso(i, 4), r = w * (.16 + .3 * caso(i, 5)); x.globalAlpha = .45 + .55 * caso(i, 6); x.beginPath(); for (let j = 0; j < 3; j++) { const a = j * 2.1 + caso(i, 7 + j) * .9; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.6) } x.fill() }
    x.globalAlpha = 1; x.fillStyle = g; x.fillRect(x0, 0, w, H); x.translate(X(.5), tavola ? 800 : 300); x.rotate(-PI / 2); x.scale(tavola ? 1 : 1.5, 1); x.font = `italic 800 ${w * (tavola ? .34 : .62)}px "Barlow Condensed", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = w * .07; x.strokeStyle = fondo; x.lineJoin = 'round'; x.strokeText(nome, 0, 0); x.fillStyle = scritta; x.fillText(nome, 0, 0); x.restore()
    x.fillStyle = 'rgba(20,22,26,.85)'; x.fillRect(x0, 0, w * .035, H); x.fillRect(x0 + w * .965, 0, w * .035, H) // la lamina
    for (let i = 0; i < 46; i++) { x.strokeStyle = i % 3 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.25)'; x.lineWidth = .8; const a = x0 + w * caso(i, n + 20), b = H * caso(i, n + 21), l = 10 + 46 * caso(i, 22); x.beginPath(); x.moveTo(a, b); x.lineTo(a + (caso(i, 23) - .5) * w * .4, b + l); x.stroke() } // i graffi
  }
  // sotto, la soletta: tinta unita col nome grande tagliato nell'altro colore, come le solette stampate vere; nella metà bassa della tela
  const soletta = (x0, w, [fondo, due, , nome], n, tavola) => {
    const chiara = (h) => parseInt(h.slice(1, 3), 16) * .3 + parseInt(h.slice(3, 5), 16) * .59 + parseInt(h.slice(5, 7), 16) * .11 > 150, base = n % 3 ? due : '#2a2d33', segno = n % 3 ? (chiara(due) ? '#1a1c20' : '#f4f2ea') : due
    x.save(); x.beginPath(); x.rect(x0, H, w, H); x.clip(); x.fillStyle = base; x.fillRect(x0, H, w, H); x.fillStyle = segno; for (const y of [.05, .93]) { x.beginPath(); x.moveTo(x0, H * (1 + y)); x.lineTo(x0 + w, H * (1 + y) - w * .7); x.lineTo(x0 + w, H * (1 + y + .03) - w * .7); x.lineTo(x0, H * (1 + y + .03)); x.fill() }
    x.translate(x0 + w / 2, H * 1.5); x.rotate(-PI / 2); x.font = `italic 800 ${w * (tavola ? .8 : 1.02)}px "Barlow Condensed", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const l = x.measureText(nome).width; x.scale(Math.min(tavola ? 2 : 3.2, H * .74 / l), 1); x.fillText(nome, 0, 0); x.restore()
    x.fillStyle = 'rgba(170,176,184,.95)'; x.fillRect(x0, H, w * .04, H); x.fillRect(x0 + w * .96, H, w * .04, H); if (!tavola) { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(x0 + w * .47, H, w * .06, H) } // le lamine e la scanalatura
    for (let i = 0; i < 30; i++) { x.strokeStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.18)'; x.lineWidth = .8; const a = x0 + w * caso(i, n + 40), b = H * (1 + caso(i, n + 41)), g = 30 + 160 * caso(i, 42); x.beginPath(); x.moveTo(a, b); x.lineTo(a + (caso(i, 43) - .5) * w * .1, Math.min(H * 2, b + g)); x.stroke() }
  }
  SCI.forEach((q, i) => soletta(i * 64, 64, q, i, false)); TAVOLE.forEach((q, i) => soletta(512 + i * 128, 128, q, i + 9, true))
  SCI.forEach((q, i) => striscia(i * 64, 64, q, i, false)); TAVOLE.forEach((q, i) => striscia(512 + i * 128, 128, q, i + 9, true))
  tela = new THREE.CanvasTexture(k); tela.colorSpace = THREE.SRGBColorSpace; tela.anisotropy = 8; return tela
}
let vernice = null
/** Lucida come il laminato vero; i pezzi a tinta unita leggono un pixel della tela. */
export const graficaRastrelliera = () => laccato().map
const laccato = () => (vernice ??= new THREE.MeshStandardMaterial({ map: atlante(), roughness: .3, metalness: .04, side: THREE.DoubleSide }))
/** La maglia di uno sci (o di una tavola): sopra, sotto e fianchi. u0, du: la sua striscia. */
function asse(lungo, spatola, vita, coda, alto, u0, du, tavola) {
  const nz = 30, nx = 4, P = [], U = [], I = [], hw = (t) => { const s = t * 2 - 1, base = vita + ((s > 0 ? spatola : coda) - vita) * Math.min(1, Math.abs(s) / .8) ** 2, fine = tavola ? .80 : s > 0 ? .86 : .955, k = Math.max(0, (Math.abs(s) - fine) / (1 - fine)); return base / 2 * Math.sqrt(Math.max(.0016, 1 - k * k)) }
  const quota = (t) => { const s = t * 2 - 1; return .32 * Math.max(0, s - .76) ** 1.7 * 2.4 + (tavola ? .32 * Math.max(0, -s - .76) ** 1.7 * 2.4 : .05 * Math.max(0, -s - .9)) + .006 * (1 - Math.min(1, Math.abs(s) / .8) ** 2) }, spesso = (t) => alto * (1 - .62 * Math.min(1, Math.abs(t * 2 - 1) * 1.05) ** 2)
  const faccia = (su) => { const b = P.length / 3; for (let i = 0; i <= nz; i++) for (let j = 0; j <= nx; j++) { const t = .5 - .5 * Math.cos(i / nz * PI), x = (j / nx * 2 - 1) * hw(t); P.push(x, quota(t) + (su ? spesso(t) : 0) - .020, (t - .5) * lungo); U.push(u0 + du * (.5 + (su ? -1 : 1) * x / Math.max(spatola, coda) * .98), su ? (1 + t) / 2 : t / 2) } for (let i = 0; i < nz; i++) for (let j = 0; j < nx; j++) { const q = b + i * (nx + 1) + j, w = q + nx + 1; su ? I.push(q, w, q + 1, q + 1, w, w + 1) : I.push(q, q + 1, w, q + 1, w + 1, w) } }
  faccia(true); faccia(false)
  for (const l of [-1, 1]) { const b = P.length / 3; for (let i = 0; i <= nz; i++) for (const s of [0, 1]) { const t = .5 - .5 * Math.cos(i / nz * PI); P.push(l * hw(t), quota(t) + s * spesso(t) - .020, (t - .5) * lungo); U.push(u0 + du * .018, (1 + t) / 2) } for (let i = 0; i < nz; i++) { const q = b + i * 2; l > 0 ? I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3) : I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g.toNonIndexed()
}
const pezzo = (g, u, v) => { g = g.index ? g.toNonIndexed() : g; const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, u, (1 + v) / 2); return g } // v conta sulla metà alta della tela, le grafiche; sotto ci sono le solette
const NERO = [.5 + .125 * 1 + .06, .53] // un punto scuro della tela (la tavola nera)
const scatola = (w, h, d, x, y, z, giro = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (giro) g.rotateX(giro); return g.translate(x, y, z) }
/** Uno sci con l'attacco. n: la grafica. */
export function sci(n = 0, lungo = 1.68) {
  const chiaro = [(n * 64 + 32) / W, .56], y = .002, L = [asse(lungo, .124, .080, .108, .020, n * 64 / W, 64 / W, false),
    ...[[.052, .010, .34, 0, y, -.01], [.058, .034, .070, 0, y + .020, .165], [.044, .020, .050, 0, y + .042, .150, .35], [.056, .040, .062, 0, y + .024, -.175], [.040, .052, .030, 0, y + .050, -.196, -.35], [.030, .008, .085, 0, y + .060, -.236, .5]].map((q) => pezzo(scatola(...q), ...NERO)), pezzo(scatola(.030, .006, .040, 0, y + .040, .176), ...chiaro), pezzo(scatola(.026, .006, .034, 0, y + .047, -.166), ...chiaro)]
  const freno = (s) => new THREE.CylinderGeometry(.0028, .0028, .13, 5).rotateX(PI / 2 - .5).translate(s * .046, -.016, -.120); L.push(...[-1, 1].map((s) => pezzo(freno(s), ...NERO))); return [mergeGeometries(L), laccato(), 0, true]
}
/** Una tavola coi due attacchi: basi, spoiler e ganci. */
export function tavola(n = 0) {
  const L = [asse(1.54, .292, .250, .290, .013, (512 + n * 128) / W, 128 / W, true)], chiaro = [(512 + n * 128 + 64) / W, .53]
  for (const s of [-1, 1]) { const z = s * .25, g = [scatola(.24, .014, .11, 0, .002, 0), new THREE.CylinderGeometry(.068, .062, .19, 14, 1, true, PI * .62, PI * .76).scale(1, 1, 1).rotateZ(.22).translate(-.075, .10, 0), new THREE.TorusGeometry(.060, .010, 5, 12, PI).scale(1, .95, 2.2).rotateY(PI / 2).translate(.060, .010, 0), new THREE.TorusGeometry(.064, .010, 5, 12, PI).scale(1, 1.15, 2.4).rotateY(PI / 2).rotateZ(-.5).translate(-.02, .045, 0)].map((q, i) => pezzo(q, ...(i ? NERO : chiaro)).rotateY(s * .22).translate(0, 0, z)); L.push(...g) }
  return [mergeGeometries(L), laccato(), 0, true]
}
export const QUANTI_SCI = SCI.length, QUANTE_TAVOLE = TAVOLE.length
