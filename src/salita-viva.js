// Salire sul gatto e scenderne, in scena: da che parte c'è posto, il corpo che si muove secondo salita-gatto.js, le portiere vere, gli sci posati sulla pedana, la camera.
// Aspetta i fatti, non i secondi: che il gatto sia fermo, che chi passa si sposti, che chi guidava sia sceso. «Usa» durante la salita: ci si ripensa, e si torna giù per la stessa strada.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { busto, liscio, specchio } from './furto-auto.js'
import { daPiedi, fotogrammaAuto, sfuma } from './guida-auto.js'
import * as Gatto from './salita-gatto.js'
import * as Slitta from './salita-slitta.js'

const R = Math.PI / 180, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), P = V3(), P1 = V3(), P2 = V3(), I = new THREE.Matrix4(), W = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), SU = V3(0, 1, 0), GIRA = new THREE.Matrix4().makeRotationY(Math.PI)
/** Gli sci sulla pedana, per lungo, appena dentro il bordo: dove resta il puntale, nelle coordinate del gatto. */
const { avanza } = Gatto, strade = (q) => (q.T.di === 'gatto' ? Gatto : Slitta), SCI = { o: 1.79, y: 1.155, z: 1.05, fra: 0.105 }

export class Salita {
  constructor(G) { this.G = G; this.s = null; this.altra = null }
  get attiva() { return !!this.s }
  nel(q, o, z, l, out = P) { return out.set(l * o, 0, z).applyMatrix4(q.visto.telaio.matrixWorld) }
  /** La neve vista dal gatto, da una parte (l: +1 la sua sinistra). */
  terra(q, l) { const m = q.visto.telaio.matrixWorld.elements; return (o, z) => { const p = this.nel(q, o, z, l, P1); return (this.G.T.h(p.x, p.z) - p.y) / Math.max(0.5, m[5]) } }
  libero(q, l) { const G = this.G; return (o, z) => { const p = this.nel(q, o, z, l, P2), u = G.urtoFisso(p.x, p.z); return (!u || G.peso.lago.suoUrto(u)) && !G.ingombra(p.x, p.z, q) } }
  /** Qualcuno in piedi a meno di r da lì? */
  gente(x, z, r) { const G = this.G, L = G.S?.gente?.lista ?? []; for (const n of L) if (n.vivo && n.g && Math.hypot(n.x - x, n.z - z) < r) return true; return !!G.M.persone?.vicine?.(x, z, r, (this.vic = []))?.length }
  /** Da che parte si sale: prima quella dove sei, l'altra se lì c'è un muro, neve alta o un mezzo. 0 se non si può. */
  lato(q, x, z, solo = false) {
    q.visto.telaio.updateWorldMatrix(true, false); const v = P.set(x, this.G.T.h(x, z), z).applyMatrix4(I.copy(q.visto.telaio.matrixWorld).invert()), qui = v.x >= 0 ? 1 : -1, { DOVE, posto } = strade(q); let meglio = 0, quanto = 0
    for (const l of [qui, -qui]) { const p = this.nel(q, ...DOVE.terra, l); let b = posto(this.libero(q, l), this.terra(q, l)) * (l === qui ? 1 : 0.55); if (b && this.gente(p.x, p.z, 0.7)) b *= 0.5; if (b && l !== qui && !solo) { const L = this.libero(q, l); if (!L(DOVE.largo, DOVE.giro[0]) && !L(DOVE.largo, DOVE.giro[1])) b = 0 } if (b > quanto) { quanto = b; meglio = l } } return meglio
  }
  /** Comincia a salire da dove si è. */
  comincia(q, x, z, rotta, { sci = false, aPiedi = false, l }) { this.q = q; this.l = l; this.V = null; this.giu = false; this.da = { x, z, rotta, sci }; this.caso = Math.random(); this.fatti = new Set(); const F = this.G.M.pedone; this.daDove = aPiedi && F?.F ? { F: F.F, t: 0 } : null; this.s = { t: 0, v: 0, verso: 1, svelto: false, aspetta: true, esito: null }; this.pianta() }
  /** Il viaggio da rifare finché il gatto non è fermo: dopo, i piedi restano dove sono sulla neve. */
  pianta() {
    const { q, l, da } = this; q.visto.telaio.updateWorldMatrix(true, false); I.copy(q.visto.telaio.matrixWorld).invert(); const v = P.set(da.x, this.G.T.h(da.x, da.z), da.z).applyMatrix4(I), x = v.x, z = v.z, d = P1.set(Math.sin(da.rotta), 0, -Math.cos(da.rotta)).transformDirection(I)
    const K = strade(q), V = this.V = K.viaggio([l * x, z, Math.atan2(l * d.x, d.z) / R], this.terra(q, l), this.caso); V.sci = da.sci; V.T = K.tempi(V); this.conti = null
  }
  /** Scendere: la stessa strada all'incontrario, dal sedile a terra. Falso se non c'è posto da nessuna parte. */
  scendi(q, sci) {
    const p = this.nel(q, 1, 0, q.sale ?? 1, V3()), l = this.lato(q, p.x, p.z, true); if (!l) return false; this.q = q; this.l = l; this.caso = 0.5; this.da = { sci: sci && !!q.sci }; if (q.sci && q.sci !== l) q.sci = l // gli sci stanno dalla parte dove si scende
    const K = strade(q), { DOVE } = K, L = this.libero(q, l), fuori = K === Gatto ? 3.55 : 1.75, largo = L(fuori, -0.9) && L(fuori, 0.2) && L(fuori, -1.9), V = this.V = K.viaggio(largo ? [fuori, -0.9, 0] : [...DOVE.terra, -90], this.terra(q, l), 0.5); this.giu = true /* a terra ancora due passi indietro, girandosi lungo il gatto: gli sci si rimettono senza infilarli sotto il cingolo */; V.sci = this.da.sci; V.T = K.tempi(V); for (const _ of K.liscia(V)); this.fatti = new Set(['fermo']); this.daDove = null; this.s = { t: V.T.tutto, v: 0, verso: -1, svelto: false, aspetta: false, esito: null }; return true
  }
  /** «Usa» di nuovo: si cambia idea. */
  ripensa() { const s = this.s; if (!s || s.esito) return; s.verso = -s.verso; if (s.verso < 0 && this.V.T.cammina < 4) this.giu = true /* anche i passi fatti si rifanno indietro; se erano tanti ci si ferma lì */ }
  una(n, fa) { if (!this.fatti.has(n)) { this.fatti.add(n); fa() } }
  passo(dt, c) {
    const s = this.s, q = this.q, G = this.G, f = q.f, T0 = this.V.T; if (!s || s.esito) return s?.esito; const fermo = Math.hypot(f.vx, f.vz) < 0.06; s.svelto = c.gas > 0.5 // levetta avanti: ci si sbriga
    if (!this.fatti.has('fermo')) { this.pianta(); if (!fermo) return null; this.una('fermo', () => {}) ; this.conti = strade(q).liscia(this.V); s.aspetta = false }
    const T = this.V.T ?? T0; if (this.conti) { const fine = performance.now() + (s.t > T.cammina - 0.4 ? 1e9 : 1.2); let r; do r = this.conti.next(); while (!r.done && performance.now() < fine); if (r.done) this.conti = null }
    // in cammino con qualcuno davanti si aspetta; alla portiera si aspetta che chi guidava sia fuori
    let aspetta = false; if (s.t < T.cammina && s.verso > 0) { const b = this.b, p = b && P.set(...b.p).applyMatrix4(q.visto.telaio.matrixWorld); if (p) { const a = (b.psi * R), x = Math.sin(a), z = Math.cos(a), e = q.visto.telaio.matrixWorld.elements, L = Math.hypot(x, z) || 1; aspetta = b.piedi.every((w) => w.giu) && this.gente(p.x + (e[0] * x + e[8] * z) / L * 0.7, p.z + (e[2] * x + e[10] * z) / L * 0.7, 0.45) } }
    if (q.chi && s.t > T.maniglia + 0.3) { const n = q.chi; G.autisti.scaccia(q, G.lato); this.altra = { q, n, t: 0 } } if (this.altra?.n.fase === 'giu' && this.altra.t < 2.5 && s.t > T.apre) aspetta = true
    const strada = s.verso < 0 && s.t < T.cammina && !this.giu; if (strada && s.v <= 0.35) { if (this.b?.piedi.every((w) => w.giu)) s.esito = 'fuori'; else s.v = 0.4 } s.aspetta = aspetta; s.terra = this.giu ? 0 : T.cammina; const prima = s.t; if (!s.esito && !strada) avanza(s, dt * (q.T.di === 'gatto' ? 1.12 : 1.2), T); else if (!s.esito) s.t += dt
    const passa = (t) => (prima - t) * (s.t - t) <= 0 && prima !== s.t, suona = (k) => G.urti.M.urti?.suona?.('metallo', k, f.x, f.z); if (passa(T.maniglia)) suona(0.16); if (passa(T.chiude - 0.08)) suona(q.T.di === 'gatto' ? 0.34 : 0.05); if (passa(T.ruota) || passa(T.pedana) || passa(T.ritto)) suona(0.07)
    return s.esito
  }
  /** Le portiere che vanno anche quando non si guarda la salita: quella da cui esce chi guidava. Ogni fotogramma. */
  mondo(dt) { const A = this.altra; if (!A) return; A.t += dt; const P = A.q.visto?.portiere, a = liscio(0, 0.4, A.t) * (1 - liscio(1.9, 2.7, A.t)) * 74 * R; P?.apri(this.l > 0 ? 'd' : 's', a); if (A.t > 2.8) this.altra = null }
  /** Dove si è adesso, sulla neve: { x, z, rotta }. */
  qui() { const b = this.b ?? specchio(strade(this.q).scena(this.s.t, this.V), this.l), e = this.q.visto.telaio.matrixWorld.elements, p = P.set(b.p[0], 0, b.p[2]).applyMatrix4(this.q.visto.telaio.matrixWorld), a = b.psi * R, x = Math.sin(a), z = Math.cos(a), X = e[0] * x + e[8] * z, Z = e[2] * x + e[10] * z; return { x: p.x, z: p.z, rotta: Math.atan2(X, -Z) } }
  finisci() { this.q?.visto?.portiere?.apri(this.l > 0 ? 's' : 'd', 0); this.s = null; this.b = null; this.conti = null }

  /** Il fotogramma: veste il corpo sopra la posa seduta `p` di guida-posa.js, che nell'ultimo mezzo secondo prende il posto. y, z: la pedana di guida-posa (POSTI.gatto). */
  posa(sc, dt, p, y, z, siedi) {
    const { q, l, V, s } = this, T = V.T, tu = sc.tu, casa = q.visto.telaio; casa.updateWorldMatrix(true, false); W.copy(casa.matrixWorld).multiply(I.makeTranslation(0, y, z)).multiply(GIRA); const gatto = q.T.di === 'gatto', b = this.b = specchio(strade(q).scena(s.t, V), l); q.visto.portiere?.apri(l > 0 ? 's' : 'd', b.porta)
    const g = (v) => [v[0], v[1] - y, v[2] - z], c = { ...b, p: g(b.p), piedi: b.piedi.map((f) => ({ ...f, p: g(f.p) })), mani: b.mani.map((m) => ({ ...m, p: g(m.p) })), guarda: g(b.guarda) }; c.B = busto(c); const C = fotogrammaAuto(c); if (this.daDove) { const D = this.daDove; D.foto ??= daPiedi(D.F, tu, W); D.t += dt; const k = 1 - liscio(0, 0.4, D.t); if (k > 0) sfuma(C, D.foto, k); else this.daDove = null }
    const seduto = liscio(T.chiude + (gatto ? 0.05 : -0.1), T.tutto, s.t); C.k = 1 - seduto; Object.assign(p, seduto > 0.5 ? null : { mani: b.mani.map((m) => (m.k > 0.5 && m.dove && m.dove !== 'bordo' ? 'pugno' : 'sciolta')) }); if (C.k > 0.001) p.caduto = C; if (seduto > 0.02) siedi(p, seduto); else p.tiene = null
    this.G.M.pedone?.spoglia?.(tu, !V.sci); tu.gruppo.rotation.order = 'XYZ'; tu.applica(p); if (V.sci) this.sci(tu, b, y, z, liscio(T.cammina, T.cammina + 0.68, s.t)); W.decompose(tu.gruppo.position, tu.gruppo.quaternion, P1); tu.gruppo.updateMatrixWorld(true); tu.gruppo.visible = true; sc.posaPrima = tu.posa; q.sale = l; q.sci = V.sci ? l : 0
  }
  /** Gli sci: in spalla (w 0), stesi sulla pedana (w 1). Anche mentre si guida. */
  sci(tu, b, y, z, w, l = this.l) {
    for (const i of [0, 1]) { const F = tu.piedi[i], sci = F.userData.sci; if (!sci) continue; sci.visible = true; if (this.q?.T.di === 'slitta') { P.set(i ? 0.43 : -0.43, 0.26, 0.55); Q.setFromEuler(E.set(0.04, 0, (i ? -1 : 1) * 1.35)) /* di fianco alla sella: sciLegati in guida-posa.js */ } else { Q.identity(); P.set(-l * (SCI.o - (i ? 1 : 0) * SCI.fra), SCI.y - y, -(SCI.z - z)) }
      if (w < 1) { Q1.setFromAxisAngle(SU, b.psi * R); P1.set(0.2 + i * 0.095, 0.51, -0.16).applyQuaternion(Q1).add(P2.set(-b.p[0], b.p[1] - y, -(b.p[2] - z))); Q1.multiply(Q2.setFromEuler(E.set(-0.3, 0.06, 0))); P.lerp(P1, 1 - w); P.y += (this.q?.T.di === 'slitta' ? 0.55 : 0.22) * Math.sin(Math.PI * w); Q.slerp(Q1, 1 - w) }
      Q1.copy(F.quaternion).invert(); sci.quaternion.copy(Q1).multiply(Q); sci.position.copy(P.sub(F.position).applyQuaternion(Q1)) }
  }
  /** Di tre quarti dietro, dalla parte della portiera: si vedono mani e piedi. Mentre si chiude la portiera si torna dietro al gatto. */
  inquadra(sc, dt) {
    const { q, l, V, s, G } = this, T = V.T, M = G.M, pos0 = q.T.di === 'slitta' ? [3.9, -2.0, 1.75, 0.15, -2.9, -2.1] : [6.0, -5.2, 2.5, 1.3, -4.0, -4.6], m = q.visto.telaio.matrixWorld, k = liscio(T.siede - 0.3, T.tutto, s.t), su = liscio(T.ruota, T.ritto, s.t), x = this.b ? Math.abs(this.b.p[0]) : 2, pos = P1.set(l * (pos0[0] + pos0[1] * k) * (q.T.di === 'slitta' ? 1 - 0.9 * k : 1), pos0[2] + (q.T.di === 'slitta' ? 0.1 : 0.7) * su + pos0[3] * k, pos0[4] + pos0[5] * k).applyMatrix4(m).clone(), a = P2.set(l * limita(x, 0.4, 2.6) * 0.8 * (1 - k), (q.T.di === 'slitta' ? 0.9 : 1.15) + (q.T.di === 'slitta' ? 0.1 : 0.5) * su, (this.b?.p[2] ?? 0) * 0.7 * (1 - k) + 2.5 * k).applyMatrix4(m).clone(); pos.y = Math.max(pos.y, M.altezza(pos.x, pos.z) + 1.1)
    sc.yaw = Math.atan2(a.x - pos.x, pos.z - a.z); sc.allarga(dt, 0); const giu = sc.molleggia(dt); sc.fissa = !!sc.d.ripresa?.(pos, a); sc.inquadra(pos, a, dt, 3.4, 0); sc.c.position.y += giu; if (!sc.fissa) sc.libera?.applica(sc.c, a, (u, w) => M.altezza(u, w))
  }
}
