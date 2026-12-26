// Quello che si vede dei mezzi quando si muovono: la scocca, i ramponi che girano sul cingolo, pattini e manubrio che sterzano, la lama che sale, la fresa.
// I pezzi vengono da macchine.js (gli stessi dei mezzi fermi) e si preparano a fette quando ci si avvicina: al momento di salire sono già pronti.
import * as THREE from 'three'
import { Banco } from './banco.js'
import { cingolo } from './cingoli.js'
import { gattoNevi, motoslitta } from './macchine.js'
import { limita } from './corpo.js'

const FA = { slitta: (B, tinta, numero, p) => motoslitta(B, tinta, p), gatto: (B, tinta, numero, p) => gattoNevi(B, tinta, numero, p) }
const PEZZI = { slitta: ['corpo', 'manubrio', 'pattino', 'costola'], gatto: ['corpo', 'lama', 'fresa', 'costola'] }
const NASTRI = { slitta: [cingolo(-1.15, 0.12, 0.015, 0.36, 0.075), [0]], gatto: [cingolo(-1.75, 1.7, 0.02, 0.92, 0.172), [-1.42, 1.42]] }, PASSO = { slitta: 0.075, gatto: 0.172 }
const pronti = new Map(), coda = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), V = new THREE.Vector3(), UNO = new THREE.Vector3(1, 1, 1), SU = new THREE.Vector3(0, 1, 0)

/** Chiede i pezzi di un mezzo; li costruisce `lavora` un po' per volta. */
export function prepara(tipo, tinta, numero = '4', grado = 2) {
  const k = `${tipo}:${tinta}:${numero}:${grado}`; let p = pronti.get(k); if (p) return p
  p = { tipo, m: {}, manca: PEZZI[tipo].length }; pronti.set(k, p)
  for (const nome of PEZZI[tipo]) { const B = new Banco(nome === 'costola' && grado > 1 ? 1 : grado); coda.push({ p, nome, B, g: FA[tipo](B, tinta, numero, nome) }) } return p
}
/** Millisecondi da spendere; Infinity finisce tutto. */
export function lavora(ms = 1.5, solo = null) {
  const fine = performance.now() + ms; let i = 0
  while (i < coda.length) { const c = coda[i]; if (solo && c.p !== solo) { i++; continue } if (c.g.next().done) { c.p.m[c.nome] = c.B.maglia(); c.p.manca--; coda.splice(i, 1) } if (performance.now() > fine) return }
}

/** Un punto del cingolo spostato di t passi (0 … 1) verso il prossimo. */
const fra = (P, i, t, out) => { const a = P[i], b = P[(i + 1) % P.length]; out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t; const u = Math.atan2(a[3], a[2]), v = Math.atan2(b[3], b[2]); out[2] = u + Math.atan2(Math.sin(v - u), Math.cos(v - u)) * t; return out }

export class MezzoVisto {
  /** I modelli guardano +z: il gruppo sta al suolo sotto il centro del mezzo. */
  constructor(scena, tipo, pezzi) {
    if (pezzi.manca) lavora(1e9, pezzi)
    Object.assign(this, { tipo, scena, sterzo: 0, lama: 0, inclina: 0 }); const g = this.g = new THREE.Group(), t = this.telaio = new THREE.Group(); g.add(t); g.userData.senzaPiede = true
    const metti = (nome, dove = t, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(pezzi.m[nome].geometry, pezzi.m[nome].material), p = new THREE.Group(); o.position.set(-x, -y, -z); p.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.userData.senzaPiede = true; p.add(o); dove.add(p); return p }
    metti('corpo')
    if (tipo === 'slitta') { this.manubrio = metti('manubrio', t, 0, 1.0, 0.07); this.pattini = [metti('pattino', t, 0.52, 0, 0.8), null]; const s = new THREE.Group(); t.add(s); s.position.set(-0.52, 0, 0.8); const o = new THREE.Mesh(pezzi.m.pattino.geometry, pezzi.m.pattino.material); o.position.set(-0.52, 0, -0.8); o.castShadow = o.receiveShadow = true; s.add(o); this.pattini[1] = s }
    else { this.pala = metti('lama', t, 0, 0.66, 1.75); this.pennello = metti('fresa', t, 0, 0.75, -1.95) }
    const [P, lati] = NASTRI[tipo], c = this.costole = new THREE.InstancedMesh(pezzi.m.costola.geometry, pezzi.m.costola.material, P.length * lati.length); c.castShadow = c.receiveShadow = true; c.frustumCulled = false; c.instanceMatrix.setUsage(THREE.DynamicDrawUsage); t.add(c); this.p = [0, 0, 0]; this.gira([0, 0], true); scena.add(g)
  }
  /** Le costole avanzano di quanto ha fatto ogni cingolo: basta spostarle di una frazione di passo, sono tutte uguali. */
  gira(giri, subito = false) {
    const [P, lati] = NASTRI[this.tipo], passo = PASSO[this.tipo], t = lati.map((_, k) => { const u = -(giri[lati.length > 1 ? 1 - k : 0] ?? 0) / passo; return u - Math.floor(u) }); if (!subito && t.every((a, k) => Math.abs(a - this.t[k]) < 1e-4)) return; this.t = t; let n = 0 // a terra il nastro va all'indietro
    lati.forEach((x, k) => { for (let i = 0; i < P.length; i++) { const p = fra(P, i, t[k], this.p); this.costole.setMatrixAt(n++, M.compose(V.set(x, p[0], p[1]), Q.setFromAxisAngle(X, p[2]), UNO)) } }); this.costole.instanceMatrix.needsUpdate = true
  }
  /** f: la fisica (fisica-mezzi.js). `lama`: metri da terra. */
  segui(f, dt = 0) {
    const g = this.g, u = Math.PI - f.rotta; g.position.set(f.x, f.y, f.z); Q.setFromAxisAngle(SU, u); Q1.setFromEuler(E.set(-f.becco, 0, f.rollio, 'XYZ')); g.quaternion.copy(Q).multiply(Q1)
    const t = this.telaio; t.position.y = f.molla * (this.tipo === 'gatto' ? 1 : 0.5); if (this.tipo === 'slitta') { // si ribalta sul fianco, non sul centro
      const b = Math.abs(f.rollio); g.position.y += Math.sin(Math.min(b, 1.57)) * 0.48; t.rotation.x = f.aria ? 0 : -0.05 * (f.pattina ?? 0) + f.molla * 0.25; const s = f.sterzo * 0.42; this.sterzo += (s - this.sterzo) * (dt ? 1 - Math.exp(-dt * 14) : 1); this.manubrio.rotation.set(0, -this.sterzo * 1.15, 0); for (const p of this.pattini) { p.rotation.y = -this.sterzo; p.position.y = limita(-f.molla * 0.6, -0.04, 0.09) }
      this.gira([f.cingolo]) } else this.gira(f.giri ?? [0, 0])
    g.updateMatrixWorld()
  }
  /** La lama: quota del filo da terra in metri (un po' sale dritta, un po' si rovescia indietro e tiene la neve); `scrolla` 0 … 1: il colpo che la svuota. */
  alza(b, scrolla = 0) { this.pala.position.y = 0.66 + 0.3 * b; this.pala.rotation.x = -Math.asin(limita(0.7 * b / 1.6, -0.4, 0.8)) + scrolla * 0.5 }
  togli() { this.scena.remove(this.g); this.costole.dispose() }
}
const E = new THREE.Euler()
