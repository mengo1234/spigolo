// Una botta in faccia e la mascherina vola; una più forte, o una testa che batte cadendo, e parte anche il casco. Sono i loro, veri: rotolano e restano sulla neve.
// Sotto c'è la testa di quella persona: i capelli si cuciono quando la lite comincia, un pezzetto per volta, e si vedono solo a casco volato.
import * as THREE from 'three'
import * as K from './persone-corpo.js'
import { taglioPiano } from './capelli.js'
import { misura, persa } from './sfuse.js'
import { lenteDi } from './casco-via.js'

const MS = 2, M = new THREE.Matrix4(), tra = (a, b) => a + (b - a) * Math.random(), respiro = () => new Promise((r) => setTimeout(r, 0))
/** Quanto conta ogni colpo in testa, e quanto ne serve: per la mascherina, per il casco. */
const BOTTA = { jab: 0.35, diretto: 0.8, gancio: 1.1, calcio: 1.25 }, REGGE = { maschera: [0.9, 2], casco: [2.2, 4.2] }

/** Una copia che vola di `pezzi` (figli dello stesso gruppo), da dove sono adesso; gli originali si nascondono. Torna la cosa sfusa. */
export function lanciaCapo(sfuse, scena, pezzi, tipo, v, w = null, seRotto = null) {
  const p = pezzi[0]?.parent; if (!sfuse || !p) return null; p.updateWorldMatrix(true, false); M.copy(p.matrixWorld); const G = new THREE.Group(), suoi = []
  for (const c of pezzi) { if (persa(c)) continue; const k = c.clone(); k.visible = true; G.add(k) }
  G.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.userData = { ...o.userData, condivisa: true }; if (o.userData.vernice) { const V = o.material; o.material = V.clone(); o.material.onBeforeCompile = V.onBeforeCompile; o.material.customProgramCacheKey = V.customProgramCacheKey; suoi.push(o.material) } })
  scena.add(G); const s = sfuse.lancia(tipo, M, v, w, { o: G, scatola: misura(G), seRotto }); if (!s) { scena.remove(G); return null }
  s.fine = () => { for (const m of suoi) m.dispose() }; for (const c of pezzi) c.visible = false; return s
}

/** I capelli che aveva sotto: quelli del suo corpo se si vedevano già, se no quelli del suo tipo. */
function taglioDi(o, n) { const s = o.spec, c = o.C?.capelli ?? s.chioma, i = n?.i ?? 0; return c === 'coda' || c === 'lunghi' || c === 'trecce' || c === 'raccolti' || c === 'caschetto' || c === 'ricci' || c === 'corona' || c === 'ciuffo' || c === 'corti' ? c : o.C?.donna ? ['caschetto', 'raccolti'][i % 2] : c === null && i % 3 === 0 ? null : 'corti' }

/** Cuce i capelli di un corpo, un pezzetto per volta. Restano suoi (o.maglie[2]) e se ne vanno con lui. */
async function pettina(o, n) {
  if (o.chioma || !o.spec || !o.maglie[1]) return; o.chioma = true; const nome = taglioDi(o, n); if (!nome) return
  const liv = o.maglie[0] ? 0 : 1, S = o.spec, testa = S.capi.find((c) => c.n.startsWith('testa'))?.n === 'testa_maestro' ? 'maestro' : 'tu', c = { n: nome, posto: K.POSTO.capelli, disegno: K.DISEGNO.ciocche, testa, seme: (n?.i ?? 0) % 6 }
  const passi = async (f) => { let r, t = performance.now(); while (!(r = f.next()).done) if (performance.now() - t > MS) { await respiro(); t = performance.now() } return r.value }
  await passi(taglioPiano(nome, liv, testa, c.seme)); const g = await passi(K.cuciPiano([{ ...S, capi: [c], riga: o.riga }], liv)), b = o.maglie[1], m = new THREE.Mesh(g, b.material)
  m.customDepthMaterial = b.customDepthMaterial; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.condivisa = true; m.visible = !!o.nuda; o.maglie[2] = m; o.g.add(m)
}

/** La testa di uno che sta prendendo botte. v: chi le prende (lotta.js). */
export class Testa {
  constructor(v) {
    this.v = v; this.F = v.L.P.M.persone?.sfuse; this.botte = 0; const o = v.o; this.regge = { maschera: tra(...REGGE.maschera), casco: tra(...REGGE.casco) }
    if (o) { this.riapre(); pettina(o, v.n).catch((e) => console.warn('[capelli]', e)) }
  }
  /** I pezzi che ha in testa adesso: [casco, mascherina]. Chi porta la visiera, o ha il casco in un pezzo solo, ha soltanto il primo. */
  pezzi() { const o = this.v.o; if (o.teste) { const T = o.teste.find((t) => t.visible) ?? o.teste[1]; return [T.children[0], T.children[1]] } const C = o.caschi?.[o.L]; return C ? [C] : [] }
  /** Un colpo arrivato in testa. x, z: il verso, nel mondo. */
  colpo(che, x, z) { this.botte += (BOTTA[che] ?? 0) * tra(0.8, 1.25); this.vedi(x, z, che === 'jab' ? 0.7 : 1) }
  /** Cade: se la testa arriva forte, può essere la terra a portarsi via il casco. */
  batte(v) { this.botte += 0.28 * Math.max(0, v - 1.6); this.vedi(this.v.R.vx * 0.3, this.v.R.vz * 0.3, 0.6) }
  vedi(x, z, k) {
    const v = this.v; if (!this.F) return; if (v.p) return this.rifugio(x, z, k); const o = v.o; if (!o) return; const [c, m] = this.pezzi(), dir = (su) => [x * tra(1.6, 3.2) * k - z * tra(-1.2, 1.2), tra(...su), z * tra(1.6, 3.2) * k + x * tra(-1.2, 1.2)], giro = (g) => [tra(-g, g), tra(-g, g), tra(-g, g)]
    if (!this.senza && !this.nuda) { const r = this.botte / this.regge.maschera; if (r > 0.4) this.F.viso(o.teste ?? o.caschi ?? [], r > 0.75 ? 1 + 0.4 * (r - 0.75) : 0.6, [x * 2 * k, 0, z * 2 * k], v.n ?? v) }
    if (!this.senza && m && this.botte > this.regge.maschera) { this.senza = true; const s = lanciaCapo(this.F, v.L.scena, [m], 'mascherina', dir([1.2, 2.6]), giro(11), () => this.F.rotte.set(v.n ?? v, 2)); if (s) s.preda = { di: v.n, capo: 'maschera' }, this.zitto(1), v.L.suoni('plastica', 0.6, v) }
    if (!this.nuda && c && this.botte > this.regge.casco) { this.nuda = o.nuda = true; const s = lanciaCapo(this.F, v.L.scena, o.teste ? [c] : [...c.children], o.C?.berretto ? 'lana' : 'casco', dir([1, 2.2]), giro(8), () => this.F.rotte.set(v.n ?? v, 2)); if (s) s.preda = { di: v.n, capo: o.teste ? 'casco' : true }, this.zitto(0), v.L.suoni('plastica', 1, v); if (o.maglie[2]) o.maglie[2].visible = true; this.dipinti(0) }
  }
  /** Al rifugio le cose in testa sono di persone.js: volano le sue. */
  rifugio(x, z, k) {
    const p = this.v.p, K_ = this.v.K; for (const q of p.cose) { if (q.lato !== 'T' || q.via || !q.mondo || !q.h.visto) continue; { const r = this.botte / this.regge.maschera; if (r > 0.4) this.F.addosso(q, r > 0.75 ? 1 + 0.4 * (r - 0.75) : 0.6, [x * 2 * k, 0, z * 2 * k], p) } if (this.botte < (/^(sole|mascherina|cuffie)/.test(q.tipo) ? this.regge.maschera : this.regge.casco)) continue
      const s = this.F.lancia(q.rotto ?? q.tipo, q.mondo, [x * tra(1.4, 3) * k + tra(-0.6, 0.6), tra(1, 2.4), z * tra(1.4, 3) * k + tra(-0.6, 0.6)]); if (s) { q.via = true; K_.cose.nascondi(q.h); q.sfusa = s } }
  }
  /** Glieli hai tolti tu: spariscono dalla testa, e restano i capelli (refurtiva.js). */
  sfila() { const o = this.v.o; if (!o) return; this.senza = this.nuda = o.nuda = true; this.zitto(1); this.zitto(0); if (o.maglie[2]) o.maglie[2].visible = true; this.dipinti(0) }
  /** Nelle due finezze del casco sparisce lo stesso pezzo. */
  zitto(i) { const o = this.v.o; if (o.teste) for (const T of o.teste) { if (T.children[i]) T.children[i].visible = false } else o.sciolto = true }
  /** I capelli dipinti sulla pelle: sotto il casco non servono, senza sì. */
  dipinti(w) { const q = this.v.o.spec?.num?.find(([s]) => s === K.POSTO.viso + 1); if (q) K.numeri(this.v.o.riga, q[0], q[1], q[2], q[3], w) }
  /** Il corpo torna a chi lo muoveva: testa di nuovo coperta. */
  riapre() { const o = this.v.o; if (!o) return; const era = o.nuda; o.nuda = o.sciolto = false; for (const T of o.teste ?? []) for (const c of T.children) c.visible = true; for (const T of o.caschi ?? []) for (const c of T.children) c.visible = true; if (o.maglie[2]) o.maglie[2].visible = false; this.F?.rivedi(o.teste ?? o.caschi ?? []); if (era) this.dipinti(1) }
}

/** La tua mascherina e il tuo casco: volano allo stesso modo, e li riprendi passandoci sopra. */
export class TestaMia {
  constructor(L) { this.L = L; this.botte = 0; this.fuori = [] }
  colpo(che, x, z) {
    const L = this.L, tu = L.P.scena?.tu, F = L.P.M.persone?.sfuse; if (!tu?.capo || tu.cascoSfuso || !F) return; this.botte += (BOTTA[che] ?? 0) * tra(0.6, 1.1)
    if (this.botte > 0.55 && !this.fuori[1]) F.viso(tu.capo, this.botte > 1.15 ? 1 + 0.5 * (this.botte - 1.15) : 0.6, [x * 2, 0, z * 2], lenteDi(tu))
    for (const [i, tipo, serve] of [[1, 'mascherina', 1.7], [0, 'casco', 3.6]]) { const c = tu.capo[i]; if (!c || this.fuori[i] || this.botte < serve) continue; tu.gruppo?.updateMatrixWorld(true); const s = lanciaCapo(F, L.P.M.scena, [c], tipo, [x * tra(1.4, 2.8), tra(1, 2.4), z * tra(1.4, 2.8)], [tra(-9, 9), tra(-9, 9), tra(-9, 9)], () => F.rotte.set(lenteDi(tu), 2)); if (s) { this.fuori[i] = { s, t: 0, c }; L.suoni('plastica', 0.8) } }
  }
  passo(dt) {
    this.botte = Math.max(0, this.botte - dt * 0.05); const tu = this.L.P.scena?.tu, d = this.L.P.d; for (const i of [0, 1]) { const q = this.fuori[i]; if (!q) continue; q.t += dt; const c = tu?.capo?.[i]; if (c) c.visible = false
      const l = Math.hypot(q.s.c.p[0] - d.x, q.s.c.p[2] - d.z); if (q.s.via || l > 45 || (q.t > 1.5 && l < 0.75 && !this.L.tu.occupato)) this.riprende(i) }
  }
  riprende(i) { const q = this.fuori[i], c = this.L.P.scena?.tu?.capo?.[i]; this.fuori[i] = null; if (!q) return; if (!q.s.via) this.L.P.M.persone?.sfuse.togli(q.s); if (c) c.visible = true; this.L.suoni('plastica', 0.35) }
  azzera() { this.riprende(0); this.riprende(1); this.botte = 0 }
}
