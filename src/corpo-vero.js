// Il corpo con le ossa (persone-corpo.js) per chi scia vicino a te: carabinieri, chi scappa, chi cade. Le mosse sono le stesse della gente in pista
// (figure-azione.js, folla.js): di ognuna si tengono i punti — bacino, mani, piedi, sci, bastoni — e il corpo ci arriva con la cinematica inversa.
// Da lontano resta il corpo leggero di folla.js: si passa dall'uno all'altro sciogliendo.
import { propone } from './visi-vicini.js'
import { baseDivisa, calzaDivisa, ripristinaPiedi } from './appoggi-divisa.js'
import { vola } from './casco-via.js'
import * as THREE from 'three'
import { fascia, ombraCorta } from './ordine-triangoli.js'
import { genteNelCampo, pallaDiGruppo } from './gente-campo.js'
import { disegnabile } from './guardia.js'
import * as K from './persone-corpo.js'
import { cuciFuori } from './sarto-fuori.js'
import { capoScoperto } from './capo-scoperto.js'
import { Posa, spegni } from './persone-ossa.js'
import { Carne } from './ferite-ossa.js'
import { protetto } from './armi.js'
import { mosseSpavento, P as POSA } from './figure-azione.js'
import { PIEDE } from './scarpe-gente.js'
import { tinteggia, vesti } from './persone-guardaroba.js'
import { officina as O } from './folla.js'
import { geometriaGente, materiaGente, pianoSuola, sceltaGente } from './attrezzi-gente.js'
import { geometriaBastone } from './attacchi.js'
import { ARANCIO, casco, occhiali } from './caschi.js'
import { misuraCapo } from './persone.js'
import { calzaGente } from './mascherine.js'
import { smorfia, vivacizza } from './scontro-conti.js'
import { sdraia } from './arti-fini.js'
import { POSTI_ATLANTE } from './marche.js'
import { coloriPista } from './giacche-pista.js'
import { BARBE, CHIOME } from './capelli.js'

const N = 76, LIV = 215 * 4, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), Y = V(0, 1, 0), MEZZO = Q().setFromAxisAngle(Y, Math.PI), M4 = new THREE.Matrix4(), VICINI = 4
const QUATERNI = [33, 37, 41, 51, 55], AVANTI = 0.03
/** I numeri di una mossa. */
function punti(mossa, prima) {
  const J = O.giunti(mossa), o = new Float32Array(N), v = (i, q) => { o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z }, r = (i, q) => { o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z; o[i + 3] = q.w }
  v(0, J.anca); v(3, J.su); v(6, J.fr); v(71, J.assB); r(41, J.qTesta); const S = J.sci ?? J.piedi.map((f) => ({ p: f.p.clone().add(V(0, -O.SUOLA, 0).applyQuaternion(f.q)), q: f.q })), B = J.bastoni ?? []
  for (let i = 0; i < 2; i++) { const appoggio = baseDivisa(J.piedi[i], S[i], O.SUOLA, J.anca); v(9 + i * 3, J.mani[i]); v(15 + i * 3, J.gomiti[i]); v(21 + i * 3, J.ginocchia[i]); v(27 + i * 3, appoggio); r(33 + i * 4, J.piedi[i].q); v(45 + i * 3, S[i].p); r(51 + i * 4, S[i].q); const b = B[i] ?? { p: V(0, -0.6, 0), d: V(0, 0, 1) }; v(59 + i * 3, b.p); v(65 + i * 3, b.d.clone().normalize()); o[74 + i] = b.p.distanceTo(J.mani[i]) < 0.12 ? 1 : 0 }
  if (prima) for (const i of QUATERNI) { let d = 0; for (let k = 0; k < 4; k++) d += o[i + k] * prima[i + k]; if (d < 0) for (let k = 0; k < 4; k++) o[i + k] *= -1 } return o
}
export function puntiDi(mosse) { const L = []; for (const m of mosse) L.push(punti(m, L[0])); return L }

// ───────── L'attrezzatura: gli stessi sci e bastoni di chi gioca (attrezzi-gente.js), ognuno una maglia sola
const ASTE = new Map(), attrezzi = (id, tinte) => { if (!ASTE.has(id)) ASTE.set(id, geometriaBastone(id, 0, null, true)); return { sci: geometriaGente(id, 'vicino', tinte, true), asta: ASTE.get(id) } }

/** Casco e mascherina di src/caschi.js in una finezza: le maglie sono in comune, la vernice è tinta su chi la vuole sua. */
const CAPI = new Map()
export function capo(colori, fine, spec, misura) {
  const { dove = 'occhi', ...O } = { ...colori.occhi, ...spec.maschera }, k = JSON.stringify([colori.casco, O, dove, fine]); let q = CAPI.get(k); if (!q) { const { tipo, ...C } = colori.casco, a = casco(tipo, C, fine), b = occhiali('cilindro', O, fine, { casco: tipo, dove }); q = [...a.children, ...b.children]; q[0].userData.vernice = true; q.impronta = b.userData.impronta; CAPI.set(k, q) }
  const G = new THREE.Group(); for (const m of q) { const c = m.clone(); c.userData = { ...m.userData, condivisa: true }; if (m.userData.vernice && colori.proprio) { c.material = m.material.clone(); c.material.onBeforeCompile = m.material.onBeforeCompile; c.material.customProgramCacheKey = m.material.customProgramCacheKey; G.userData.vernice = c.material } if (c.geometry.attributes.spugna) { c.geometry = c.geometry.clone(); const O = { children: [c], userData: { impronta: q.impronta } }; calzaGente({ children: [O] }, spec, misura) } G.add(c) } return G
}

// ───────── Una persona
const su = V(), fr = V(), sx = V(), ab = V(), a = V(), b = V(), c = V(), t = V(), qT = Q(), qB = Q(), qP = Q(), q = Q(), q2 = Q(), base = (o, x, y, z) => o.setFromRotationMatrix(M4.makeBasis(x, y, z))
const SPL = Q().setFromAxisAngle(Y, -PIEDE.gira), SPR = Q().setFromAxisAngle(Y, PIEDE.gira)
/** Fissa come sta un osso nel mondo della persona; i figli si rifanno con avanti(). */
const fissa = (P, i, w) => { const p = K.PADRE[i], R = P.R; if (p >= 0) { q2.set(-R[p * 4], -R[p * 4 + 1], -R[p * 4 + 2], R[p * 4 + 3]).multiply(w); P.q[i * 4] = q2.x; P.q[i * 4 + 1] = q2.y; P.q[i * 4 + 2] = q2.z; P.q[i * 4 + 3] = q2.w } else { P.q[i * 4] = w.x; P.q[i * 4 + 1] = w.y; P.q[i * 4 + 2] = w.z; P.q[i * 4 + 3] = w.w } R[i * 4] = w.x; R[i * 4 + 1] = w.y; R[i * 4 + 2] = w.z; R[i * 4 + 3] = w.w }

export class CorpiVeri {
  constructor(mondo, sangue) { this.M = mondo; this.sangue = sangue; this.liberi = []; this.tutti = []; this.fa = Promise.resolve() }
  get persone() { return this.M.persone }
  /** Un corpo vestito così (nome uguale, vestito uguale). Torna null finché non è pronto: intanto si vede quello leggero. */
  chiedi(nome, { spec, colori, mosse }) {
    const i = this.liberi.findIndex((o) => o.nome === nome); if (i >= 0 && !disegnabile(this.liberi[i].g)) return null; if (i >= 0) return this.liberi.splice(i, 1)[0]
    this.inCorso ??= new Set(); if (this.inCorso.size || !this.persone?.righe.length || this.tutti.length >= 11 || this.tutti.filter((o) => o.nome === nome).length >= 3) return null; this.inCorso.add(nome); this.fa = this.fa.then(() => this.cuci(nome, spec(), colori, mosse)).catch((e) => console.warn('[corpo]', e)).finally(() => this.inCorso.delete(nome)); return null
  }
  async cuci(nome, spec, colori, mosse) {
    await K.carica(); await K.caricaTrame(); await materiaGente().userData.pronta; const C = this.persone; if (!C?.righe.length) return; const respiro = () => new Promise((r) => setTimeout(r, 0)), riga = C.righe.pop(); tinteggia(spec, riga); spegni(riga)
    const o = { nome, riga, spec, mosse, P: new Posa(spec.forma, spec.scala), X: new Float32Array(N), g: new THREE.Group(), maglie: [], mix: 0, L: 1 }, A = attrezzi(colori.sci, colori.tinte); await respiro()
    for (const l of [0, 1]) { const f = cuciFuori([{ ...spec, riga }], l); let r, t0 = performance.now(); while (!(r = f.next()).done) if (r.value?.then) { await r.value; t0 = performance.now() } else if (performance.now() - t0 > (this.fretta ? 7 : 3)) { await respiro(); t0 = performance.now() } const m = ombraCorta(new THREE.Mesh(r.value, C.mat.m)); m.customDepthMaterial = C.mat.d; m.castShadow = m.receiveShadow = true; genteNelCampo(m, pallaDiGruppo(o.g), () => this.M); m.userData.condivisa = true; o.maglie.push(m); o.g.add(m); await respiro() }
    const pezzo = (g) => { const m = new THREE.Mesh(g, materiaGente()); m.castShadow = m.receiveShadow = true; genteNelCampo(m, pallaDiGruppo(o.g), () => this.M); m.userData.condivisa = true; o.g.add(m); return m }; o.sci = [0, 1].map(() => pezzo(A.sci)); o.aste = [0, 1].map(() => pezzo(A.asta)); if (colori.casco) { o.caschi = []; o.misura = misuraCapo(spec.forma); for (const f of C.Q?.caschi ?? [1, 2]) { const c = capo(colori, f, spec, o.misura); o.g.add(c); o.caschi.push(c); await respiro() } } o.g.visible = false; o.carne = new Carne(riga, () => o.maglie[1]); this.tutti.push(o); this.liberi.push(o)
  }
  /** Lascia il corpo: torna quello leggero. */
  lascia(n) { const o = n.ossuto; if (!o) return; o.g.visible = false; o.g.removeFromParent(); o.mix = 0; o.carne.lava(); this.liberi.push(o); n.ossuto = null; n.maglie[0].parent.visible = true }
  /** A ogni quadro, per chi è vicino (chi è a terra lo tiene anche più in là). n: { corpo, maglie } di gente-pista; w: i pesi delle mosse. */
  veste(n, chi, w, dist, dt) {
    if (n.aPiedi) dist = Math.min(dist, 27) // senza sci c'è solo il corpo vero
    if (n.azione?.terra) this.fretta = !n.ossuto // chi è già a terra ha fretta di avere il corpo vero
    this.conta(); const giu = n.azione?.terra ? 20 : 0; if (dist > 34 + giu || (!n.ossuto && this.usati >= VICINI + 2)) { if (n.ossuto) { n.ossuto.mix -= dt * 5; if (n.ossuto.mix <= 0 || dist > 60 + giu) return this.lascia(n) } else return } else if (!n.ossuto) { if (dist > 28 + giu) return; const o = this.chiedi(chi.nome, chi); if (!o) return; n.ossuto = o; o.mix = n.corpoVero ? 1 : 0; n.corpo.add(o.g); chi.tingi?.(o); o.nato = true } else n.ossuto.mix = Math.min(1, n.ossuto.mix + dt * 5)
    const o = n.ossuto, L = dist < (o.L ? 6.5 : 7.5) ? 0 : 1, D = K.datiOssa, k = o.riga * K.RIGA + LIV; o.L = L; o.g.visible = true; D[k] = L; D[k + 1] = -5; D[k + 2] = o.mix; D[k + 3] = 1; o.maglie[0].visible = !L; o.maglie[1].visible = !!L; if (!L && this.persone?.punti) fascia(o.maglie[0].geometry, this.persone.punti / Math.max(0.3, dist - 0.6)); n.maglie[0].parent.visible = o.mix < 1; const cose = o.mix > 0.5; for (const m of [...o.sci, ...o.aste]) m.visible = cose; if (n.azione?.perso) { o.sci[0].visible &&= !n.azione.perso.sci; for (const i of [0, 1]) if (n.azione.perso.via?.[i]) o.sci[i].visible = false; o.aste[1].visible &&= !n.azione.perso.asta } /* volati via nell'urto: src/urti.js */ if (o.caschi) o.caschi.forEach((c, i) => { c.visible = cose && i === L && n.azione?.perso?.casco !== 'via' })
    o.az = n.azione; o.n = n; K.interno(o.riga, n.interno ?? 0); this.posa(o, w, chi); if (n.azione?.perso?.casco === 'vuole' && o.caschi && o.mix > 0.9) this.saltaCasco(n, o, L); if (o.caschi && o.mix > 0.5) this.viso(n, o, o.caschi); if (o.caschi) capoScoperto(o, n.azione?.perso?.casco === 'via', L)
    n.aPiedi?.vede(o); if (o.nato) { o.nato = false; this.eredita(n, o) }
    if (dist < 24 && !n.azione?.monco && !n.azione?.aperto) { const q = o.primoPiano ??= { chi: o, spec: o.spec, posa: o.P, riga: o.riga, maglia: null, dist: 0 }; q.maglia = o.maglie[L] ?? o.maglie[1 - L]; q.maglie = o.maglie; q.qui = o.mix >= 1; q.dist = dist; propone(q) } // il viso da vicino: src/visi-vicini.js
  }
  /** Botta in faccia: la lente si crepa o parte (sfuse.js). Resta così per tutta la partita, anche se il corpo passa a un altro e poi torna. */
  viso(n, o, T) { const F = this.persone?.sfuse, p = n.azione?.perso; if (!F) return; F.porta(T, n); if (!p?.lente) return; const k = p.lente; p.lente = 0; F.viso(T, k, [(n.azione.vx ?? 0) * 0.8, 0, (n.azione.vz ?? 0) * 0.8], n) }
  /** La testa batte e il casco parte (casco-via.js); torna quando si rialza. */
  saltaCasco(n, o, L) { const a = n.azione, F = this.persone?.sfuse; a.perso.casco = 'via'; if (!F) return; const c = o.caschi[L], v = [(a.vx ?? 0) * 0.8 + Math.random() - 0.5, 1.6 + Math.random() * 1.4, (a.vz ?? 0) * 0.8 + Math.random() - 0.5], s = vola(F, this.M.scena, [...c.children], v, null, () => F.rotte.set(n, 2)); c.visible = false; if (s) { s.preda = { di: n, capo: true }; (this.M.urti.caschi ??= []).push({ n, a, s }); s.o.traverse((m) => { const V = c.userData.vernice; if (V && m.material === V) { m.material = V.clone(); m.material.onBeforeCompile = V.onBeforeCompile; m.material.customProgramCacheKey = V.customProgramCacheKey } }) } }
  /** Era già ferito quando era lontano: le stesse ferite passano sul corpo nuovo, nel punto più vicino. */
  eredita(n, o) {
    const m = n.maglie[1] ?? n.maglie[0], F = m.material?.userData?.sangue, f = n.azione?.fer; if (!F || !this.sangue?.acceso) return; const p = m.geometry.attributes.position.array, G = { m: o.carne, i: -1, j: -1, riserva: f }
    F.posti.forEach((v, k) => {
      if (!v.w) return; let i = 0, d = 1e9; for (let q = 0; q < p.length; q += 3) { const l = (p[q] - v.x) ** 2 + (p[q + 1] - v.y) ** 2 + (p[q + 2] - v.z) ** 2; if (l < d) { d = l; i = q / 3 } }
      const q = o.carne.vicino(this.sangue.dove({ m, i, j: -1 }, a)); if (!q) return; const tipo = F.tempi[k].w, nato = F.nati?.[k]; this.sangue.segna(o.carne, q.p, v.w, tipo, 0.25); const W = o.carne.ferite, u = W.posti.findIndex((x) => x.x === q.p.x && x.y === q.p.y && x.z === q.p.z); if (u >= 0 && nato) W.nati[u] = { ...nato }
      G.g = q.g; if (G.i < 0) G.i = q.i; else if (tipo === 1) G.j = q.i
    })
    if (f && !f.g && G.i >= 0) n.azione.fer = G
  }
  /** Uno sciatore a cui sta succedendo qualcosa (panico.js). */
  sciatore(n, P, C, w, dist, dt) {
    if (n.tavola || protetto(n)) return; const nome = `pista${C.donna ? 'D' : 'U'}${C.berretto ? 'b' : ''}`, h = (c) => c.getHex(), t = (parte, k = 0) => h(O.tinta(P, O.PARTE[parte] * 64 + k))
    this.veste(n, { nome, mosse: this.mosse ??= puntiDi(mosseSpavento()), spec: pista(C.donna, C.berretto), colori: C.berretto ? { ...COLORI_PISTA, casco: null } : COLORI_PISTA, tingi: (o) => {
      const S = K.POSTO, A = t('busto', 10), B = t('busto', 4), c = t('busto', 8), g = t('gamba', 4), q = t('guanto'); [A, B, c, c].forEach((x, i) => K.tingi(o.riga, S.sopra + i, x, 0.6)); [g, g, t('gamba', 3), g].forEach((x, i) => K.tingi(o.riga, S.gambe + i, x, 0.68)); { const m = pista(C.donna, C.berretto)().num.filter(([q]) => q === S.viso + 4).map((q) => [...q]), suoi = { num: m, tinte: [] }; coloriPista(suoi, P, S); for (const q of suoi.tinte) K.tingi(o.riga, ...q); for (const q of suoi.num) K.numeri(o.riga, ...q) } // il taglio di giacca e calzoni è quello che aveva da lontano
      [q, q, q].forEach((x, i) => K.tingi(o.riga, S.guanti + i, x, 0.7)); if (C.berretto) [t('berretto', 0), t('berretto', 1)].forEach((x, i) => K.tingi(o.riga, S.cappello + i, x, 0.95)); for (const c of o.caschi ?? []) c.userData.vernice?.color.copy(O.tinta(P, O.PARTE.casco * 64))
      // Un corpo libero può cambiare sci. Anche il piano d'appoggio segue il nuovo attacco.
      const id = sceltaGente(n.i * 5 + 2, C.bimbo).sci, suoi = attrezzi(id)
      o.quotaSuola = pianoSuola(id)
      for (const s of o.sci) s.geometry = suoi.sci; for (const s of o.aste) s.geometry = suoi.asta // i suoi sci, gli stessi di quando era lontano
    } }, w, dist, dt)
  }
  posa(o, w, chi = {}) {
    const X = o.X, F = o.mosse, P = o.P, k = P.scala, I = K.INDICE; let s = 1; for (let i = 1; i < w.length; i++) s -= w[i]; for (let j = 0; j < N; j++) X[j] = F[0][j] * s; for (let i = 1; i < w.length; i++) if (w[i] > 0.003 || w[i] < -0.003) { const f = F[i], u = w[i]; if (f) for (let j = 0; j < N; j++) X[j] += f[j] * u }
    ripristinaPiedi(X, O.SUOLA); const piedi = o.n?.aPiedi; piedi?.scrivi(X, w, O.SUOLA)
    vivacizza(X, o.az); o.n?.addosso?.scrivi(X, 1); sdraia(o, !!o.az?.terra)
    P.azzera(); su.fromArray(X, 3).normalize(); fr.fromArray(X, 6); fr.addScaledVector(su, -fr.dot(su)).normalize(); sx.crossVectors(su, fr); base(qT, sx, su, fr); ab.fromArray(X, 71); ab.addScaledVector(su, -ab.dot(su)).normalize(); base(qB, ab, su, a.crossVectors(ab, su)); qP.copy(qB).slerp(qT, 0.3)
    P.avanti(); for (const [n, u] of [['Pelvis', 0], ['Spine', 0.25], ['Spine1', 0.65], ['Spine2', 1]]) fissa(P, I[n], q.copy(qP).slerp(qT, u)); q.fromArray(X, 41).normalize(); fissa(P, I.Neck, qB.copy(qT).slerp(q, 0.5)); fissa(P, I.Head, q)
    // il bacino va dove dice la mossa, ma scende se le gambe non arrivano ai piedi
    // La suola parte a zero. Sullo sci poggia sul pattino del modello indossato.
    // In motoslitta gli sci restano di lato e vale la quota del predellino.
    const piano = o.quotaSuola ??= pianoSuola(chi.colori?.sci ?? COLORI_PISTA.sci)
    const inSella = (w[POSA.guida] ?? 0) + (w[POSA.passeggero] ?? 0)
    P.avanti(); const h = P.L.caviglia + THREE.MathUtils.lerp(piano, 0.05, inSella) * (1 - (piedi?.m ?? 0)) / k, sopra = P.P, A = [I.L_Thigh * 3, I.R_Thigh * 3], lg = (P.L.coscia + P.L.stinco) * 0.995; for (let j = 0; j < 3; j++) a.setComponent(j, X[j] / k - (sopra[A[0] + j] + sopra[A[1] + j]) / 2)
    const cav = o.cav ??= [V(), V()], qp = o.qp ??= [Q(), Q()]; for (let i = 0; i < 2; i++) { qp[i].fromArray(X, 33 + i * 4).normalize(); cav[i].set(0, -O.SUOLA, 0).applyQuaternion(qp[i]); cav[i].x += X[27 + i * 3]; cav[i].y += X[28 + i * 3]; cav[i].z += X[29 + i * 3]; cav[i].divideScalar(k).add(b.set(0, h, 0).applyQuaternion(qp[i])) }
    for (let g = 0; g < 4; g++) for (let i = 0; i < 2; i++) { b.fromArray(sopra, A[i]).add(a); const d = b.distanceTo(cav[i]) - lg; if (d > 0) a.addScaledVector(c.copy(cav[i]).sub(b).normalize(), d) }
    P.bx = a.x; P.by = a.y; P.bz = a.z; P.avanti()
    for (let i = 0; i < 2; i++) { const l = i ? 'R' : 'L'; P.due(I[l + '_Thigh'], I[l + '_Calf'], I[l + '_Foot'], cav[i].x, cav[i].y, cav[i].z, X[21 + i * 3] - X[0], X[22 + i * 3] - X[1] + 0.05, X[23 + i * 3] - X[2] + 0.02); fissa(P, I[l + '_Foot'], q.copy(qp[i]).multiply(i ? SPR : SPL)) }
    for (let i = 0; i < 2; i++) {
      const l = i ? 'R' : 'L', S = i ? -1 : 1, u = I[l + '_UpperArm'] * 3, m = a.set(X[9 + i * 3], X[10 + i * 3], X[11 + i * 3]).divideScalar(k), g = b.set(X[15 + i * 3], X[16 + i * 3], X[17 + i * 3]).divideScalar(k); P.mano(l, m.x, m.y, m.z, g.x - (sopra[u] + m.x) / 2, g.y - (sopra[u + 1] + m.y) / 2, g.z - (sopra[u + 2] + m.z) / 2)
      const f = c.copy(m).sub(g).normalize(), tiene = X[74 + i], v = f.dot(su), z = Math.abs(v); t.copy(su).multiplyScalar(1 - z).addScaledVector(v > 0 ? sx : fr, z * (v > 0 ? -S : 1)); if (tiene > 0.02) t.lerp(b.set(-X[65 + i * 3], -X[66 + i * 3], -X[67 + i * 3]), tiene)
      t.addScaledVector(f, -t.dot(f)).normalize(); b.crossVectors(f, t).multiplyScalar(S); P.palmo(l, f.x, f.y, f.z, b.x, b.y, b.z); const pugno = Math.max(tiene, chi.pugno ?? 0); P.dita(l, 0.22 + 0.66 * pugno, 0.2 + 0.4 * pugno)
    }
    { const F = o.az?.semi ? smorfia(o.az) : chi.viso ?? o.spec.viso ?? {}; o.n?.addosso?.viso(F); P.viso(F) } P.avanti(); P.marcia(o.g); P.scrivi(o.riga)
    for (let i = 0; i < 2; i++) { const e = o.sci[i]; e.quaternion.fromArray(X, 51 + i * 4).normalize(); e.position.set(0, 0, AVANTI).applyQuaternion(e.quaternion); e.position.x += X[45 + i * 3]; e.position.y += X[46 + i * 3]; e.position.z += X[47 + i * 3]; const d = o.aste[i]; P.punto(a, I[(i ? 'R' : 'L') + '_Hand'], 0, 0, 0); b.fromArray(X, 65 + i * 3).normalize(); d.quaternion.setFromUnitVectors(c.set(0, -1, 0), b); d.position.fromArray(X, 59 + i * 3); if (X[74 + i] > 0.5) { P.punto(t, I[(i ? 'R' : 'L') + '_Finger2'], 0, 0, 0); d.position.set(a.x, a.y, a.z).lerp(t, 0.9); c.fromArray(X, 59 + i * 3); d.position.lerp(c, 1 - X[74 + i]) } }
    if (o.caschi) { const h2 = I.Head, [alto, largo] = o.misura, c = o.caschi[o.L]; P.punto(a, h2, 0, alto + 0.004, 0.01 * largo - 0.004); c.position.copy(a); c.quaternion.fromArray(P.R, h2 * 4).multiply(MEZZO); c.scale.setScalar(largo * k) }
  }
  conta() { let n = 0; for (const o of this.tutti) if (o.g.parent) n++; this.usati = n }
}

/** Il carabiniere: blu notte, banda rossa e filetti, grado semplice sul petto, cinturone e radio (divisa.js); la scritta e la fiamma sono disegnate da noi. */
/** Ognuno ha la sua faccia: barba, maschera (alzata sul casco si vedono gli occhi) e quanto è accigliato. Prima erano tre uguali dietro la stessa lente a specchio. */
const AGENTI = { 5: { barba: 'barbapiena', pelo: [0x3b2417, 0x6a4527], maschera: { dove: 'casco' }, viso: { broncio: .55, occhi: .18 } }, 12: { barba: 'barbalunga', maschera: { lente: { colori: ['#22272e', '#3b444e', '#66717c'], velo: .86, specchio: .55, fondo: '#101317' } }, viso: { broncio: .35 } }, 23: { barba: 'montanara', maschera: { lente: ARANCIO }, viso: { broncio: .7 } } }
export const divisa = (seme) => () => {
  const IO = AGENTI[seme] ?? {}, s = vesti('sciatore', seme, { cappello: true, casco: true, ...(IO.barba && { barba: IO.barba }) }), P = K.POSTO, D = K.DISEGNO, BLU = 0x121d40, SCURO = 0x0a1024, ROSSO = 0xb8121c; s.capi = [...s.capi.filter((c) => c.n.startsWith('testa') || c.n === 'sopracciglia' || c.n === 'sottoCasco' || BARBE.includes(c.n)), { n: 'giacca', posto: P.sopra, disegno: D.banda }, { n: 'calzoni', posto: P.gambe, disegno: D.banda, taglia: 0.89, cavallo: 0.17, stringi: [0.8, 0.87, -0.024] }, { n: 'guanti', posto: P.guanti, disegno: D.liscio }, { n: 'scarponi', posto: P.scarponi, disegno: D.scarpone }, { n: 'dotazione', posto: P.costume, disegno: D.cuoio }]
  const cinque = (p, a, b, c, d, r) => [a, b, c, d].forEach((h, i) => s.tinte.push([p + i, h, r])); cinque(P.sopra, BLU, SCURO, ROSSO, ROSSO, 0.6); cinque(P.gambe, 0x0e1733, SCURO, ROSSO, SCURO, 0.66); [[0x15171b, 0.55], [0xb9bec4, 0.32], [0x23262c, 0.6], [ROSSO, 0.5]].forEach(([h, r], i) => s.tinte.push([P.costume + i, h, r])); cinque(P.guanti, 0x15181e, 0x15181e, 0x15181e, 0x15181e, 0.7); cinque(P.scarponi, 0x1a1d22, 0x2a2f38, ROSSO, 0x121315, 0.36); s.num.push([P.viso + 4, (POSTI_ATLANTE.indexOf('carabinieri') + 1) / 255, 0, 0, (1 + seme % 3) / 255]); s.scala = Math.min(1.04, Math.max(0.98, s.scala)); if (IO.pelo) for (let k = 0; k < 5; k++) s.tinte.push([P.capelli + k, IO.pelo[k === 1 ? 1 : 0], 0.5], [P.barba + k, IO.pelo[k === 1 ? 1 : 0], 0.7]); if (IO.barba) { s.maschera = IO.maschera; s.viso = IO.viso } return calzaDivisa(s)
}
export const COLORI_DIVISA = { casco: { tipo: 'monte', base: '#f1f3f6', riga: '#c4141f', terzo: '#f1f3f6', finitura: 'lucida', grafica: 'fascia', seme: 3, sigla: 'CARABINIERI', siglaAlta: 0.021, fiamma: true }, occhi: { telaio: '#14181f', fascia: '#121d40', filo: '#c4141f' }, sci: 'nerofumo', tinte: { fianco: 0xc4141f, c1: 0x121d40, c2: 0xb8121c } }

/** Chi scia: giacca, calzoni, guanti e casco; i colori arrivano dalla persona di folla.js che sostituisce. */
const COLORI_PISTA = { casco: { tipo: 'monte', base: '#ffffff', riga: '#c8ccd2', terzo: '#7a808a', finitura: 'opaca', grafica: 'curve', seme: 8 }, occhi: { telaio: '#17191d', fascia: '#17191d', filo: '#c8ccd2' }, sci: 'cresta', proprio: true }
const pista = (donna, berretto) => () => {
  const s = vesti(donna ? 'sciatrice' : 'sciatore', donna ? 14 : 31, { cappello: !berretto, casco: !berretto }), P = K.POSTO, D = K.DISEGNO; s.capi = [...s.capi.filter((c) => c.n.startsWith('testa') || c.n === 'sopracciglia' || c.n === 'sottoCasco' || BARBE.includes(c.n) || (berretto && CHIOME.includes(c.n))), { n: 'giacca', posto: P.sopra, disegno: D.liscio }, { n: 'calzoni', posto: P.gambe, disegno: D.liscio, taglia: 0.89, cavallo: 0.17, stringi: [0.8, 0.87, -0.024] }, { n: 'guanti', posto: P.guanti, disegno: D.liscio }, { n: 'scarponi', posto: P.scarponi, disegno: D.scarpone }]
  if (berretto) s.capi.push({ n: 'berretto', posto: P.cappello, disegno: D.maglia }); [0x23272e, 0xdfe1e2, 0xc02026, 0x121315].forEach((x, i) => s.tinte.push([P.scarponi + i, x, 0.38])); return calzaDivisa(s)
}
