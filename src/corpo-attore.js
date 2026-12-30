// Il corpo di chi incontri: la testa, le labbra, gli sci e le cadute restano quelli di volti.js e sciatore.js; busto, vestiti e mani con le dita
// sono quelli comuni della gente (persone-corpo.js). Lo scheletro d'origine è lo stesso: le ossa si copiano una per una, senza una seconda animazione.
// Senza i corpi comuni (mondo.persone non c'è, o non si scaricano) questo file non fa niente e resta la tuta di prima.
import { POSTI_ATLANTE } from './marche.js'
import * as THREE from 'three'
import * as K from './persone-corpo.js'
import { Posa } from './persone-ossa.js'
import { sagoma, MOSSE } from './volti.js'
import { appendi, cosaVera, impugna, tenuta } from './cose-attori.js'
import { folto } from './chiome.js'
import { calzaSciatore } from './mascherine.js'

const S = K.POSTO, D = K.DISEGNO, LIV = 215 * 4, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const COPIA = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', ...['L', 'R'].flatMap((l) => ['Clavicle', 'UpperArm', 'Forearm', 'Hand', 'Thigh', 'Calf', 'Foot', 'Toe0'].map((n) => `${l}_${n}`))]
const STOFFE = { giacca: D.liscio, piumino: D.trapunta, maglione: D.maglia }
const hex = (c) => new THREE.Color(c).getHex(), scuro = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex()
const APERTA = { chiuse: 0.1, pollice: 0.05, indice: 0.1, sparse: 6 }, PRESA = { chiuse: 0.62, pollice: 0.5, indice: 0.62, sparse: 0 } // il resto delle dita lo dicono i gesti (gesti-vivi.js)

/** Capelli e barba a ciocche, gli stessi della gente (capelli.js). chi.pelo = { chioma, barba, seme } sceglie; se manca si ricava da quello che c'è:
 *  la lunghezza della barba, le trecce o la chioma di prima. Prendono la forma del viso di ognuno (sagoma) e la barba segue la mandibola. */
function pelame(chi, forma, nuova) {
  const o = chi.pelo ?? {}, b = chi.barba, m = chi.baffi, addosso = chi.addosso ?? [], ha = (t) => addosso.some(([n]) => n === t), testa = chi.base, F = chi.forma ?? {}
  const barba = o.barba !== undefined ? o.barba : b?.lunga >= 0.028 ? 'barbalunga' : b?.lunga >= 0.01 ? 'barbapiena' : b?.lunga > 0 ? 'barbacorta' : b ? 'ricrescita' : m?.lunga >= 0.014 ? 'baffoni' : m?.lunga > 0 ? 'soli_baffi' : null
  const chioma = o.chioma !== undefined ? o.chioma : ha('treccia') ? 'trecce' : ha('chioma') ? 'lunghi' : chi.casco ? null : 'corti', c = addosso.find(([t]) => t === 'testa')?.[1].cappello, lana = ha('divisa') ? 'cappellino' : c === 'cappellino' ? c : c ? 'berretto' : null
  const q = V(), r = K.RIPOSO[K.INDICE.Head], o1 = K.deforma([...r], forma), rigido = ha('divisa') // la testa è quella di volti.js, che la corporatura non tocca: qui si segue solo lo spostamento dell'osso
  const foggia = (p) => { sagoma(q.set(p[0], p[1], p[2]), F); if (rigido && q.z > 0.045 && q.y > 1.72) q.set(q.x * 0.6, 1.72, 0.03); p[0] = q.x + o1[0] - r[0]; p[1] = q.y + o1[1] - r[1]; p[2] = q.z + o1[2] - r[2] }, seme = o.seme ?? ((chi.id?.charCodeAt(0) ?? 0) + (chi.id?.length ?? 0)) % 3
  const capi = []
  if (chioma && !nuova) {
    const bordo = chioma === 'lunghi' ? 'cioccheLunghe' : chioma === 'trecce' ? 'cioccheTrecce' : 'basette'
    const taglio = chioma === 'corti' && lana ? 'cortiCoperti' : chioma
    for (const n of [taglio, bordo]) capi.push({ n, posto: S.capelli, disegno: D.ciocche, testa, seme, lana: n === taglio ? lana : null, foggia })
  }
  if (barba && !nuova) capi.push({ n: barba, posto: S.barba, disegno: D.ciocche, testa, seme, foggia })
  return capi
}
/** Che cosa indossa: chi.veste = { sopra, disegno, robusto, spalle, guanti } e i colori dell'abito. */
function guardaroba(chi, riga, nuova) {
  const v = chi.veste ?? {}, sopra = v.sopra ?? 'giacca', forma = { donna: chi.donna ? 0.9 : 0, petto: v.petto ?? 0.4, robusto: v.robusto ?? 0, spalle: v.spalle ?? 0 }, capi = [{ n: sopra, posto: S.sopra, disegno: v.disegno ? D[v.disegno] : STOFFE[sopra] }, { n: 'calzoni', posto: S.gambe, disegno: v.disegno === 'banda' ? D.banda : D.liscio, taglia: 0.89, stringi: [0.8, 0.87, -0.024], cavallo: 0.17 /* come tutta l'altra gente: senza, la stoffa univa le cosce fino a mezza gamba e a ogni passo faceva una gonna */ }, v.guanti === false ? { n: 'mani', posto: S.pelle, disegno: D.mani } : { n: 'guanti', posto: S.guanti, disegno: D.liscio }, ...pelame(chi, forma, nuova)]
  return { capi, riga, forma }
}

export class CorpoAttore {
  /** Torna null se i corpi comuni non ci sono. */
  static async nasce(attore, mondo) {
    const C = mondo?.persone; if (!C?.righe) return null
    try {
      await K.carica(); await K.caricaTrame(); const casa = mondo.persone; if (!casa?.righe?.length) return null
      const o = new CorpoAttore(attore, casa); await o.cuci(); return o
    } catch (e) { console.warn('[corpo]', e); return null }
  }
  constructor(attore, casa) {
    this.a = attore; this.casa = casa; this.riga = casa.righe.shift(); this.spec = guardaroba(attore.chi, this.riga, attore.nuova); this.P = new Posa(this.spec.forma, attore.s.atleta.scala)
    this.g = new THREE.Group(); this.g.rotation.y = Math.PI; this.maglie = []; this.L = 0; this.mix = 1; this.w = [0, 0]; this.f = [0, 1].map(() => ({ chiuse: 0.3, pollice: 0.2, sparse: 0, indice: 0.3 }))
    this.tingi(attore.chi.abito ?? {})
  }
  async cuci() {
    for (const l of [0, 1]) { const f = K.cuciPiano([this.spec], l); let r, t0 = performance.now(); while (!(r = folto(() => f.next())).done) if (performance.now() - t0 > 3) { await new Promise((q) => setTimeout(q, 0)); t0 = performance.now() }
      const m = new THREE.Mesh(r.value, this.casa.mat.m); m.customDepthMaterial = this.casa.mat.d; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.condivisa = m.userData.finito = true; m.visible = !l; this.maglie.push(m); this.g.add(m) }
    // della vecchia tuta resta la testa; del vecchio guanto resta il posto, dove si attaccano le cose in mano
    const s = this.a.s; s.atleta.maglia.visible = false; s.atleta.taglio.value = 1.512; for (const q of s.guanti) for (const p of [q.mano, q.polso]) for (const m of p.isMesh ? [p] : [...p.children]) m.isMesh && m.layers.disableAll()
    s.zaino.visible = false; s.atleta.gruppo.add(this.g); for (const m of this.a.teste.vecchi ?? []) m.visible = false
    if (this.a.nuova) { s.testaGiu = this.a.nuova.giu; for (const m of this.a.teste) m.visible = false; s.atleta.gruppo.traverse((m) => { if (m.isSkinnedMesh && m.material.name === 'corpo') m.visible = false }) /* del corpo di prima usciva lo scaldacollo a coste, che bucava le spalle della giacca */; this.g.add(this.a.nuova.gruppo) }
  }
  tingi(abito) {
    const r = this.riga, v = this.a.chi.veste ?? {}; K.numeri(r, S.viso + 4, ...(v.disegno === 'banda' ? [(POSTI_ATLANTE.indexOf('carabinieri') + 1) / 255, 0, 0, 3 / 255] : [0, 0, 0, 0])); K.numeri(r, S.sopra + 4, 0, 0, 0, 0); K.numeri(r, S.gambe + 4, 0, 0, 0, 0); const c = { giacca: '#394b63', spalle: '#2a2d31', pantaloni: '#23262c', filo: '#dfe1e2', ...this.a.chi.abito, ...abito }, cinque = (p, L, a) => L.forEach((x, i) => K.tingi(r, p + i, x, a)), lana = this.spec.capi[0].n === 'maglione'; this.coloreLana = c.giacca; this.a.nuova?.mColletto?.color.set(c.giacca)
    cinque(S.sopra, [hex(c.giacca), hex(c.spalle), hex(c.filo), hex(c.filo)], lana ? 0.9 : 0.62); if (lana) K.tingi(r, S.sopra + 3, 0, 0); if (v.disegno === 'banda') { K.tingi(r, S.sopra + 1, scuro(c.giacca, 0.7), 0.62) } cinque(S.gambe, [hex(c.pantaloni), hex(c.pantaloni), v.disegno === 'banda' ? hex(c.filo) : scuro(c.pantaloni, 0.6), hex(c.pantaloni)], 0.7); K.tingi(r, S.gambe + 3, hex(c.pantaloni), 0)
    const g = this.a.chi.veste?.tintaGuanti ?? scuro(c.pantaloni, 0.8); cinque(S.guanti, [hex(g), hex(g), hex(g)], 0.7)
    { const b = this.a.chi.barba?.colore ?? this.a.chi.baffi?.colore ?? this.a.chi.capelli; for (let i = 0; i < 5; i++) { K.tingi(r, S.capelli + i, hex(this.a.chi.capelli), 0.5); K.tingi(r, S.barba + i, hex(b), 0.7) } K.tingi(r, S.capelli + 1, hex(this.a.chi.elastico ?? '#8c2a2a'), 0.5) }
    const p = this.a.chi.pelle ?? [1, 1, 1], k = [1.85, 3.85, 6.1] /* PELLE_K di pelle-nuda.js */; K.tingi(r, S.pelle, p.reduce((h, x, i) => h << 8 | Math.min(255, Math.round((x / k[i]) ** (1 / 2.2) * 255)), 0), 0.7)
  }
  /** Le feste possono spegnersi e rinascere: la riga resta mia. */
  casaMia(mondo) { const C = mondo.persone; if (!C || C === this.casa) return; this.casa = C; const i = C.righe.indexOf(this.riga); if (i >= 0) C.righe.splice(i, 1); for (const m of this.maglie) { m.material = C.mat.m; m.customDepthMaterial = C.mat.d } this.tingi(this.a.abito ?? {}) }
  /** Prende in mano una cosa vera (cose-attori.js), o la lascia. Torna falso se è una di quelle che si appendono ancora al vecchio guanto. */
  prendi(nome) { this.lascia = !tenuta(nome); if (this.lascia) return false; this.posa(); this.nomeCosa = nome; this.cosa = cosaVera(nome); this.g.add(this.cosa.gruppo); this.entra = 0; return true }
  posa() { if (this.cosa) { this.cosa.gruppo.removeFromParent(); this.cosa.libera?.() } this.cosa = this.nomeCosa = null }
  /** Quando la mano gira, gira anche l'avambraccio: la rotazione non sta tutta nel polso, se no il guanto buca il polsino. */
  torci(l) {
    const P = this.P, q = P.q, r = P.r, a = K.INDICE[l + '_Forearm'], h = K.INDICE[l + '_Hand'], f = a * 4, m = h * 4; X.set(r[h * 3] - r[a * 3], r[h * 3 + 1] - r[a * 3 + 1], r[h * 3 + 2] - r[a * 3 + 2]).normalize()
    let g = 2 * Math.atan2(q[m] * X.x + q[m + 1] * X.y + q[m + 2] * X.z, q[m + 3]); g = Math.atan2(Math.sin(g), Math.cos(g)) * 0.62; Q1.setFromAxisAngle(X, g); Q2.fromArray(q, f).multiply(Q1).toArray(q, f); Q2.fromArray(q, m).premultiply(Q1.invert()).toArray(q, m)
  }
  /** La testa nuova (testa-nuova.js) segue le stesse ossa del corpo. La prima volta il cappello trova la sua misura e i capelli ci si infilano sotto. */
  testa(N, lontano) {
    const w = this.a.viso; N.guarda(w[MOSSE.guardaX] * 26, w[MOSSE.guardaY] * 20); N.segui(this.P, K); const l = N.L; N.livello(lontano < (l === 0 ? 2.6 : 2.3) ? 0 : lontano < (l === 2 ? 7 : 8) ? 1 : 2)
    if (N.calzata || !this.maglie[0]) return; N.calzata = true; N.pelo?.brina(this.P.brina ?? 0); this.scolla(N, this.spec.capi[0].n === 'maglione'); { const G = this.maglie[0].geometry.attributes, a = [], b = [], pe = [], X_ = K.INDICE, dove = { [X_.Neck]: 1, [X_.Head]: 2, [X_.L_Clavicle]: 3, [X_.L_UpperArm]: 3, [X_.R_Clavicle]: 4, [X_.R_UpperArm]: 4 }; for (let i = 0; i < G.chi.count; i++) { const c = G.chi.getX(i); if (c >= S.sopra && c < S.sotto) { const w = [0, 0, 0, 0, 0]; for (let k = 0; k < 4; k++) w[dove[G.ossa4.getComponent(i, k)] ?? 0] += G.pesi4.getComponent(i, k); pe.push(...w); a.push(G.position.getX(i), G.position.getY(i), G.position.getZ(i)); b.push(G.normal.getX(i), G.normal.getY(i), G.normal.getZ(i)) } } N.appoggia(a, b, pe, this.spec.capi[0].n === 'maglione' ? this.coloreLana : null) } const capo = this.a.s.testa, punti = [], p = V(), M = new THREE.Matrix4(); this.a.s.gruppo.updateWorldMatrix(true, true); M.copy(N.ossa[2].matrixWorld).invert()
    const coperti = capo.children.filter((o) => o.visible), giro = (o) => { if (o.isLOD) return giro(o.levels[0].object); if (o.isMesh && o.visible) { const A = o.geometry.attributes.position; for (let i = 0; i < A.count; i++) { p.fromBufferAttribute(A, i).applyMatrix4(o.matrixWorld).applyMatrix4(M); punti.push(p.x, p.y, p.z) } } for (const c of o.children) giro(c) }
    for (const o of coperti) if (!o.userData.impronta && o.name !== 'occhiali') giro(o); /* la mascherina si adatta dopo, da sé; le stanghette degli occhiali non sono il bordo del cappello: sopra di loro i capelli restano */ if (!punti.length) return; const k = N.calza(punti); for (const o of coperti) o.scale.multiplyScalar(k); this.a.largoCappello = k; this.a.sulCapo = coperti; calzaSciatore(this.a.s, N.maglie.find((m) => m.name === 'pelle'))
  }
  /** Il collo del maglione scende davanti, quello delle giacche un poco: si abbassa la stoffa di tutte le misure, vicina e lontana. */
  scolla(N, maglione) {
    const lana = (g) => { const c = g.attributes.chi, L = []; for (let i = 0; i < c.count; i++) if (c.getX(i) >= S.sopra && c.getX(i) < S.sotto) L.push(i); return L }, g0 = this.maglie[0].geometry, p0 = g0.attributes.position, pt = []; for (const i of lana(g0)) pt.push(p0.getX(i), p0.getY(i), p0.getZ(i)); const giu = N.scolla(pt, maglione)
    for (const g of new Set(this.maglie.map((m) => m.geometry))) { const p = g.attributes.position; for (const i of lana(g)) giu(p.array, i * 3); p.needsUpdate = true }
  }
  /** Copia le ossa già calcolate dallo sciatore, poi apre e chiude le dita. */
  passo(dt, C, lontano = 0) {
    const P = this.P, A = this.a.s.atleta, W = A.W, I = K.INDICE, q = P.q; P.azzera()
    // x e z sono rovesciate: lo sciatore guarda verso −z, la gente verso +z
    for (const n of COPIA) { const i = I[n], d = W[n]?.D; if (!d) continue; T[0] = -d.x; T[1] = d.y; T[2] = -d.z; T[3] = d.w; R[i] = T.slice() }
    // le spalle salgono con le clavicole (scrollare le spalle, il freddo, il respiro); il braccio resta girato com'era
    const M1 = this.a.g.out; if (C.fa !== 'caduto') for (const s of [1, -1]) { const d = R[I[(s > 0 ? 'L' : 'R') + '_Clavicle']], a = s * M1.alza * 0.125; if (!d) continue; const z = Math.sin(a), w = Math.cos(a), [x0, y0, z0, w0] = d; d[0] = w * x0 - z * y0; d[1] = w * y0 + z * x0; d[2] = w * z0 + z * w0; d[3] = w * w0 - z * z0 }
    if (M1.stretto && C.fa !== 'caduto') for (const s of [1, -1]) { const d = R[I[(s > 0 ? 'L' : 'R') + '_Clavicle']], a = -s * M1.stretto[s > 0 ? 'S' : 'D'] * 0.131; if (!d || !a) continue; const y = Math.sin(a), w = Math.cos(a), [x0, y0, z0, w0] = d; d[0] = w * x0 + y * z0; d[1] = w * y0 + y * w0; d[2] = w * z0 - y * x0; d[3] = w * w0 - y * y0 } // chi incrocia le braccia porta avanti le spalle, come la gente
    for (const i of K.ORDINE) { const d = R[i]; if (!d) continue; const p = K.PADRE[i], b = p < 0 ? null : R[p]; if (!b) { q.set(d, i * 4); continue } const [x, y, z, w] = d, a = -b[0], c = -b[1], e = -b[2], f = b[3]; q[i * 4] = f * x + a * w + c * z - e * y; q[i * 4 + 1] = f * y - a * z + c * w + e * x; q[i * 4 + 2] = f * z + a * y - c * x + e * w; q[i * 4 + 3] = f * w - a * x - c * y - e * z }
    // Gli angoli dei baffi salgono insieme alle labbra del dialogo.
    if (this.a.chi.baffi || this.a.chi.barba) P.viso({ bocca: this.a.viso[MOSSE.apri], sorriso: this.a.viso[MOSSE.sorriso], broncio: this.a.viso[MOSSE.broncio] })
    { const a = 0.135 * (this.a.viso[MOSSE.apri] || 0), i = I.Mandibola * 4; q[i] = Math.sin(a); q[i + 1] = q[i + 2] = 0; q[i + 3] = Math.cos(a) } // la barba scende con la mandibola
    const k = P.scala, r = P.r, h = I.Pelvis * 3; P.bx = -A.W0.x / k - r[h]; P.by = A.W0.y / k - r[h + 1]; P.bz = -A.W0.z / k - r[h + 2]; P.avanti()
    const ke = 1 - Math.exp(-dt * 12), s = this.a.s, tieni = C.bastoni === 'mano' && C.fa !== 'seduto'
    const tiene = this.nomeCosa && !tieni && C.fa !== 'caduto', M2 = tiene ? impugna(P, I, this.nomeCosa, C.gesto, this.a.t, liscio(this.entra = Math.min(1, Math.max(0, (this.entra ?? 0) + (this.lascia ? -dt : dt) / 0.36)))) : null
    if (this.cosa) this.cosa.gruppo.visible = !!tiene
    for (const [i, l] of ['L', 'R'].entries()) {
      const cosa = M2?.[i]; if (cosa) { const { d, n } = cosa; P.palmo(l, d.x, d.y, d.z, n.x, n.y, n.z, liscio(this.entra)); this.torci(l); for (let j = 0; j < 21; j++) GRADI[j] = cosa.dita[j] * liscio(this.entra); P.presa(l, GRADI); continue }
      const gm = M1.mani[i ? 'D' : 'S'], fermo = tieni || i && C.cosa, m = fermo ? PRESA : C.fa === 'caduto' ? APERTA : gm, f = this.f[i], w = this.w[i] += ((fermo || C.fa === 'caduto' ? 0 : 1) - this.w[i]) * ke
      for (const n in f) f[n] = w > 0.98 ? m[n] : f[n] + (m[n] - f[n]) * ke // la morbidezza dei gesti è già nei loro canali: qui si ammorbidisce solo chi prende o lascia una presa
      const b = A.braccia[i]; F.copy(b.polso).sub(b.gomito).normalize().set(-F.x, F.y, -F.z)
      // il palmo dei gesti: verso l'interno, portato lungo l'avambraccio senza torcersi, poi girato in su o in giù
      X.set(i ? 1 : -1, 0, 0).applyQuaternion(Q1.setFromUnitVectors(AVANTI, F)).applyAxisAngle(F, (i ? 1 : -1) * gm.giro * Math.PI / 180)
      { const a = gm.polso * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); N.copy(X); X.multiplyScalar(c).addScaledVector(F, s); G2.copy(F).multiplyScalar(c).addScaledVector(N, -s) }
      if (w < 0.98) { // attorno al bastone o alla cosa; chi è a terra, verso il corpo
        if (tieni) { N.set(0, 1, 0).applyQuaternion(s.bastoni[i].quaternion); N.set(-N.x, N.y, -N.z) } else { const su = Math.max(0, F.y); N.set(0, 1 - su, 0).add(X1.set(i ? 1 : -1, 0, 0).multiplyScalar(su)) }
        N.addScaledVector(F, -N.dot(F)); if (N.lengthSq() < 1e-3) N.set(0, 0, 1).addScaledVector(F, -F.z); N.normalize(); X1.crossVectors(F, N).multiplyScalar(i ? -1 : 1); X.lerp(X1, 1 - w).normalize(); F.lerp(G2, w).normalize()
      } else F.copy(G2)
      P.palmo(l, F.x, F.y, F.z, X.x, X.y, X.z); this.torci(l); P.dita(l, f.chiuse, f.pollice, f.sparse); if (f.indice < f.chiuse - 0.02) for (const e of P.M[l].f) if (e.k === 1) { const v = f.indice * (e.g === 0 ? 64 : e.g === 1 ? 84 : 50) * Math.PI / 360, z = Math.sin(v); q[e.i * 4] = e.asse[0] * z; q[e.i * 4 + 1] = e.asse[1] * z; q[e.i * 4 + 2] = e.asse[2] * z; q[e.i * 4 + 3] = Math.cos(v) }
    }
    P.avanti(); if (tiene) appendi(P, I, this.nomeCosa, this.cosa, dt); if (this.lascia && this.entra <= 0) this.posa(); P.scrivi(this.riga)
    const vuole = lontano < (this.L ? 6.5 : 7.5) ? 0 : 1; if (vuole !== this.L && this.mix >= 1) { this.L = vuole; this.mix = Math.abs(lontano - (this.eraLontano ?? 1e9)) > 1.5 ? 1 : 0 /* allo stacco di una ripresa si cambia di colpo: la dissolvenza a puntini si vedrebbe */ } this.eraLontano = lontano; this.mix = Math.min(1, this.mix + dt / 0.28)
    const o = this.riga * K.RIGA + LIV, B = K.datiOssa; B[o] = this.L; B[o + 1] = 1 - this.L; B[o + 2] = this.mix; B[o + 3] = 2; this.maglie.forEach((m, l) => { m.visible = l === this.L || this.mix < 1 })
    if (this.a.nuova) this.testa(this.a.nuova, lontano)
  }
}
const GRADI = new Float32Array(21), T = [0, 0, 0, 1], R = [], F = V(), N = V(), X = V(), X1 = V(), G2 = V(), AVANTI = V(0, 0, 1), liscio = (u) => u * u * (3 - 2 * u), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion()
