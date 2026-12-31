// Togliersi e rimettersi gli sci, in gioco e in fretta: si frena, scatta un attacco, scatta l'altro, ci si china, sci in spalla.
// Al contrario: sci giù, tallone, clac, tallone, clac. La camera resta quella di chi scia. Vale per ovovia, rifugi e uscita dalla cabina.
import * as THREE from 'three'
import { posaIdeale, BRACCIA } from './sciatore.js'
import { reggiSci } from './presa-sci.js'
import { SUOLA_SCI } from './scarponi.js'
import { inTavolaAPiedi } from './tavola-scena.js'
import { traverso } from './vita.js'
import { ritmo, SVELTO } from './fretta.js'

export const TOGLI = 1.35, METTI = 1.15
const sfuma = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const M = new THREE.Matrix4(), I = new THREE.Quaternion(), G = new THREE.Quaternion(), P0 = V(), P1 = V(), UNO = V(1, 1, 1), IN_SPALLA = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3, 0.06, 0))
/** Quando scatta ogni attacco (sinistro, destro) e quando gli sci lasciano la neve, da 0 (ai piedi) a 1 (in spalla). */
const PASSI = [[0.06, 0.3], [0.3, 0.54]], ALZA = [0.60, 0.98], GRATTA = { dura: 1.2, da: 0.2, passate: 2.5, corsa: 0.06, colpi: [0.28, 0.41, 0.54, 0.66, 0.77] } // con la neve pigiata sotto la suola l'attacco non chiude: prima la si gratta via

/** Il tempo dell'azione: `verso` 1 toglie, -1 mette. `fine` parte quando è finita. */
export class Stacco {
  constructor(verso, fine) { this.verso = verso; this.fine = fine; this.u = verso > 0 ? 0 : 1; this.entra = 0; this.colpi = []; this.riposo = null; this.t = 0; this.dura = verso > 0 ? TOGLI : METTI; this.passi = PASSI }
  /** Il piede i che gratta la suola sul puntale, o null: su (0..1, alzato sopra il puntale), via (0..1, venuto avanti), avanti (metri oltre il posto dell'attacco chiuso), s (−1..1, dov'è nella passata), punta (radianti, punta alta: la caviglia che spinge). */
  strofina(i) {
    const r = (this.gratta?.[i] ?? 0) / GRATTA.dura; if (!(r > 0 && r < 1)) return null
    const su = sfuma(0, 0.12, r) * (1 - sfuma(0.88, 1, r)), via = sfuma(0.06, 0.2, r) * (1 - sfuma(0.8, 0.94, r)), s = sfuma(0.16, 0.26, r) * (1 - sfuma(0.74, 0.84, r)) * Math.sin(2 * Math.PI * GRATTA.passate * (r - 0.16) / 0.68) // prima si alza, poi viene avanti; a finire il contrario
    return { su, via, s, avanti: 0.09 * via + GRATTA.corsa * s, punta: su * (0.075 + 0.03 * s) }
  }
  passo(dt, d) {
    if (this.fretta) { this.svelto = ritmo(this.svelto ?? (this.fretta() ? SVELTO : 1), this.fretta(), dt); dt *= this.svelto } // di corsa, se c'è motivo: fretta.js
    this.t += dt; d.spigolo *= Math.exp(-dt * 9); d.derapata = 0; d.sbando = 0; d.spazza = 0
    const x0 = d.x, z0 = d.z, M = d.mondo; d.v = d.v > 0.05 ? Math.max(0, d.v - Math.max(9, d.v * 4.5) * dt) : 0
    const x = x0 + Math.sin(d.rotta) * d.v * dt, z = z0 - Math.cos(d.rotta) * d.v * dt; if (M.urto(x, z)) d.v = 0; else { d.x = x; d.z = z } M.barriere?.ferma(d, x0, z0, dt)
    d.s = -d.z; d.piega = 0; d.verticale(dt, 40)
    if (d.v > 0.6) return false
    if (this.verso < 0) for (const i of [1, 0]) { const [a, b] = this.passi[i], q = this.soste?.[i] ?? (a + b) / 2, g = this.gratta ??= [0, 0]; if (this.u <= q && this.u > (this.soste ? q - 0.08 : a) && g[i] < GRATTA.dura && (g[i] > 0 || (this.suole?.[i] ?? 0) > GRATTA.da)) { g[i] = Math.min(GRATTA.dura, g[i] + dt); return false } }
    if (this.verso < 0 && this.sosta?.(dt)) return false // sulla tavola: il tacco battuto e la pedana pulita con la mano (sgancio.js)
    const prima = this.u; this.u = Math.min(1, Math.max(0, this.u + this.verso * dt * (this.ritmo?.(dt) ?? 1) / this.dura))
    for (const [i, [a, b]] of this.passi.entries()) { const q = this.verso > 0 ? a + 0.02 : a + 0.05; if ((prima - q) * (this.u - q) < 0) this.colpi.push(i) }
    return this.verso > 0 ? this.u >= 1 : this.u <= 0
  }
}

const mix = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k)
const braccia = (A, B, k) => { const o = {}; for (const n of ['sopraS', 'sottoS', 'sopraD', 'sottoD']) o[n] = mix(A[n], B[n], k); return { ...A, ...o } }
const GIU = { sopraS: [-0.28, -0.8, 0.52], sottoS: [0.12, -0.8, 0.58], sopraD: [0.28, -0.8, 0.52], sottoD: [-0.12, -0.8, 0.58] }
const PORTA = { sopraS: [-0.3, -0.93, 0.2], sottoS: [0, -0.55, 0.8], sopraD: [0.38, -0.55, 0.72], sottoD: [-0.05, 0.72, 0.68] } // destra sugli sci in spalla, come in salita.js

/** Veste lo sciatore con questo momento (u da 0 a 1). `entra`: quanto ha già lasciato la posa di chi scia, `da`. */
export function vestiStacco(scena, u, da, entra = 1, st = {}) {
  const tu = scena.tu, base = { ...posaIdeale(0), rotta: 0, spigolo: scena.d ? traverso(scena, scena.d) : 0, tempo: scena.t, vento: 0 }
  if (inTavolaAPiedi(scena, { q: 0, calza: 0.42 * (1 - sfuma(0.1, 0.95, u)) }, base, 1)) return
  if (!st.riposo) {
    // Serve la posizione dei piedi a riposo. Nel verso di rientro la
    // mano tiene già gli sci e questo campione non deve riaprirla.
    tu.applica({ ...base, base: 1.15, mani: tu.guanti?.map(g=>g.P) })
    st.riposo = tu.piedi.map(P => new THREE.Matrix4().compose(P.position,P.quaternion,UNO))
  }
  const w = PASSI.map(([a, b]) => sfuma(a, b, u)), su = PASSI.map(([a, b]) => Math.sin(Math.PI * Math.min(1, Math.max(0, (u - a) / (b - a))))), china = sfuma(0.43, 0.60, u) * (1 - sfuma(0.77, 0.954, u)), porta = sfuma(0.7, 0.97, u), s = Math.max(...w)
  const A = braccia(braccia(base.braccia ?? BRACCIA, GIU, china), PORTA, porta), sforzo = Math.max(su[0], su[1]) * (1 - china)
  const p = { ...base, base: 1.15, larghi: w.map((q) => 0.085 * q * (1 - porta)), scalzo: s, passi: w.map((q) => -0.05 * q * (1 - porta)), alzaS: 0.13 * su[0] + SUOLA_SCI * (s - w[0]), alzaD: 0.13 * su[1] + SUOLA_SCI * (s - w[1]),
    piega: 24 + 81 * china + 10 * sforzo - 12 * porta, bustoAvanti: 14 + 70 * china + 9 * sforzo - 4 * porta, giroSpalle: -7 * su[0] + 7 * su[1], braccia: A }
  // Dopo il secondo sgancio il piede rientra rialzato verso l'interno.
  // Lascia passare la coppia sotto la suola prima di appoggiarsi a terra.
  p.larghi[1] = -.145 * w[1] * (1 - porta)
  const rientro = Math.sin(Math.PI * Math.min(1, Math.max(0, (u - PASSI[1][0]) / (.68 - PASSI[1][0]))))
  p.alzaD += sfuma(.385,.48,u) * (.14 * rientro - .13 * su[1])
  if (entra < 1 && da) for (const k of ['piega', 'bustoAvanti', 'giroSpalle', 'base', 'spigolo', 'angolazione']) if (typeof da[k] === 'number') p[k] = da[k] + ((p[k] ?? (k === 'base' ? 1 : 0)) - da[k]) * entra
  if (entra < 1 && da?.braccia?.sopraS) p.braccia = braccia(da.braccia, p.braccia, entra)
  for (const i of [0, 1]) { const g = st.strofina?.(i); if (g) { const n = i ? 'alzaD' : 'alzaS'; p[n] += (0.045 + SUOLA_SCI * s - p[n]) * g.su; p.larghi[i] *= 1 - g.su; p.passi[i] += g.avanti; p.piega += 5 * g.su; p.bustoAvanti += 3 * g.su; p.giroSpalle += (i ? 1 : -1) * 3 * g.s } } // la suola avanti e indietro sopra il puntale
  const h = sfuma(ALZA[0], ALZA[1], u)
  const presa = reggiSci(tu,p,h,sfuma(.45,.64,u),sfuma(.53,.67,u))
  tu.applica(p)
  for (const i of [0, 1]) {
    const P = tu.piedi[i], sci = P.userData.sci; tu.attrezzi.apri(P, w[i] > 0.001 || u < PASSI[i][0] && u > PASSI[i][0] - 0.05 ? 1 : 0); if (w[i] <= 0.001) continue
    st.riposo[i].decompose(P0, G, UNO); P0.y = Math.max(0, P0.y); P1.set(0.2 + i * 0.095, 1.44, -0.16); P0.x += (0.16 + i * 0.06 - P0.x) * sfuma(0.56, 0.7, u) // prima si accostano, poi salgono insieme
    P0.lerp(P1, h); P0.y += 0.1 * Math.sin(Math.PI * h); G.slerp(IN_SPALLA, h); I.copy(P.quaternion).invert(); sci.quaternion.copy(I).multiply(G); sci.position.copy(P0.sub(P.position).applyQuaternion(I))
    // Girano sul fianco prima che i freni si incontrino, poi si accostano le solette.
    presa?.porta(tu,i,sfuma(.53,.603,u))
  }
  UNO.set(1, 1, 1)
}
/** A ogni passata lo spigolo del puntale porta via un pezzo della neve pressata. */
export function grattaVia(K, nevi, suona) { for (const i of [0, 1]) { const N = K.grattata ??= [0, 0]; while (N[i] < GRATTA.colpi.length && (K.gratta?.[i] ?? 0) > GRATTA.colpi[N[i]] * GRATTA.dura) { N[i]++; nevi.batte(i, 0.5, true); suona?.(i) } } }
/** Nella discesa libera, al posto della posa di sempre: true se ha vestito lui. */
export function inStacco(scena, K, p, dt) {
  if (!K) return false; const suoi = scena.tu.attrezzi?.nevi, nevi = K.tipo !== 'tavola' && suoi; if (suoi && K.verso < 0 && K.u > (nevi ? 0.22 : 0.26)) scena.tu.attrezzi.aggancia = 3 // prima di vestire: finché non è scattato l'attacco la neve sotto la suola resta lì
  K.entra = Math.min(1, K.entra + dt / 0.22); if (K.veste) K.veste(scena, p, dt); else vestiStacco(scena, K.u, p, K.verso > 0 ? sfuma(0, 1, K.entra) : 1, K) // sgancio.js: gli attrezzi restano lì
  if (suoi && !nevi && K.verso < 0) K.pulisce?.(suoi, dt, () => (scena.ap?.pedone ?? scena.pedone)?.suoni?.('passo', 0.45, scena.d))
  if (nevi) {
    K.suole = nevi.piedi.map((P) => P.q[5]); grattaVia(K, nevi, () => (scena.ap?.pedone ?? scena.pedone)?.suoni?.('passo', 0.35, scena.d)) }
  for (const i of K.colpi.splice(0)) { // l'attacco che scatta: due scatti di ferro, e la neve che salta da sotto il tallone
    const c = scena.suonoStacco; c?.(K.verso, i); const q = scena.tu.piedi[i].getWorldPosition(V()), sp = scena.fxAp?.sp; if (sp) for (let n = 0; n < 9; n++) sp.lancia(q.x + (Math.random() - 0.5) * 0.24, q.y + 0.03, q.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 1.3, 0.4 + Math.random() * 0.9, (Math.random() - 0.5) * 1.3, 0.03 + Math.random() * 0.03, 1)
  }
  return true
}
/** Il ferro dell'attacco: chiuso è un colpo pieno, aperto uno scatto secco. */
export const clac = (s) => (verso, i) => { const f = 1 + i * 0.06; if (verso > 0) { s.nota(1900 * f, 0.03, 0.09); s.nota(620 * f, 0.07, 0.14, 0.03) } else { s.nota(240 * f, 0.09, 0.24); s.nota(1500 * f, 0.03, 0.1, 0.012); s.nota(900 * f, 0.05, 0.12, 0.05) } s.soffio?.(s.grani, 'bandpass', 2600, 0.12, 0.09) }
