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

const S = K.POSTO, D = K.DISEGNO, LIV = 215 * 4, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const COPIA = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', ...['L', 'R'].flatMap((l) => ['Clavicle', 'UpperArm', 'Forearm', 'Hand', 'Thigh', 'Calf', 'Foot', 'Toe0'].map((n) => `${l}_${n}`))]
const STOFFE = { giacca: D.liscio, piumino: D.trapunta, maglione: D.maglia }
const hex = (c) => new THREE.Color(c).getHex(), scuro = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex()
/** Le dita di ogni gesto: [destra, sinistra], ognuna { chiuse, pollice, indice } da 0 (tese) a 1 (pugno). */
const PUGNO = { chiuse: 0.92, pollice: 0.7 }, APERTA = { chiuse: 0.1, pollice: 0.05, sparse: 6 }, MOLLE = { chiuse: 0.3, pollice: 0.2 }, PUNTA = { chiuse: 0.9, pollice: 0.8, indice: 0 }, PRESA = { chiuse: 0.62, pollice: 0.5 }, LARGA = { chiuse: 0.18, pollice: 0.1, sparse: 3 }
const DITA = { parla: [MOLLE, MOLLE], spiega: [LARGA, LARGA], mostra: [APERTA, MOLLE], petto: [APERTA, MOLLE],  indica: [PUNTA, MOLLE], accusa: [PUNTA, PUGNO], dito: [PUNTA, PUGNO], pugno: [PUGNO, PUGNO], fianchi: [PUGNO, PUGNO], saluta: [APERTA, MOLLE], aiuto: [APERTA, APERTA], calma: [APERTA, APERTA], spinta: [APERTA, APERTA], abbraccia: [APERTA, APERTA], spalle: [APERTA, APERTA], applaude: [APERTA, APERTA], freddo: [PUGNO, PUGNO], getta: [APERTA, APERTA], lancio: [PRESA, MOLLE], raccoglie: [PRESA, MOLLE] }

/** Dove guarda il palmo in ogni gesto: [fuori, su, avanti], e di quanti gradi la mano si piega all'indietro. Senza: verso l'interno, come per una stretta di mano. */
const PALMO = { parla: [-0.7, 0.55, 0, 8], spiega: [-0.45, 0.9, 0, 6], mostra: [0.1, 1, 0.1, 10], spalle: [0, 1, 0.1, 22], abbraccia: [-0.5, 0.5, 0.4, 5], calma: [0, -1, 0.3, 48], spinta: [0, -0.3, 1, 62], accusa: [-0.45, -0.85, 0, 0], indica: [-0.3, -0.95, 0, 0], petto: [-0.3, 0, -1, -12], saluta: [0, 0, 1, 6], aiuto: [0, 0, 1, 6], dito: [-0.2, 0, 1, 0], applaude: [-1, 0, 0, 6] }

/** Capelli e barba a ciocche, gli stessi della gente (capelli.js). chi.pelo = { chioma, barba, seme } sceglie; se manca si ricava da quello che c'è:
 *  la lunghezza della barba, le trecce o la chioma di prima. Prendono la forma del viso di ognuno (sagoma) e la barba segue la mandibola. */
function pelame(chi, forma) {
  const o = chi.pelo ?? {}, b = chi.barba, m = chi.baffi, addosso = chi.addosso ?? [], ha = (t) => addosso.some(([n]) => n === t), testa = chi.base, F = chi.forma ?? {}
  const barba = o.barba !== undefined ? o.barba : b?.lunga >= 0.028 ? 'barbalunga' : b?.lunga >= 0.01 ? 'barbapiena' : b?.lunga > 0 ? 'barbacorta' : b ? 'ricrescita' : m?.lunga >= 0.014 ? 'baffoni' : m?.lunga > 0 ? 'soli_baffi' : null
  const chioma = o.chioma !== undefined ? o.chioma : ha('treccia') ? 'trecce' : ha('chioma') ? 'lunghi' : chi.casco ? null : 'corti', c = addosso.find(([t]) => t === 'testa')?.[1].cappello, lana = ha('divisa') ? 'cappellino' : c === 'cappellino' ? c : c ? 'berretto' : null
  const q = V(), r = K.RIPOSO[K.INDICE.Head], o1 = K.deforma([...r], forma), rigido = ha('divisa') // la testa è quella di volti.js, che la corporatura non tocca: qui si segue solo lo spostamento dell'osso
  const foggia = (p) => { sagoma(q.set(p[0], p[1], p[2]), F); if (rigido && q.z > 0.045 && q.y > 1.72) q.set(q.x * 0.6, 1.72, 0.03); p[0] = q.x + o1[0] - r[0]; p[1] = q.y + o1[1] - r[1]; p[2] = q.z + o1[2] - r[2] }, seme = o.seme ?? ((chi.id?.charCodeAt(0) ?? 0) + (chi.id?.length ?? 0)) % 3
  const capi = []
  if (chioma) {
    const bordo = chioma === 'lunghi' ? 'cioccheLunghe' : chioma === 'trecce' ? 'cioccheTrecce' : 'basette'
    const taglio = chioma === 'corti' && lana ? 'cortiCoperti' : chioma
    for (const n of [taglio, bordo]) capi.push({ n, posto: S.capelli, disegno: D.ciocche, testa, seme, lana: n === taglio ? lana : null, foggia })
  }
  if (barba) capi.push({ n: barba, posto: S.barba, disegno: D.ciocche, testa, seme, foggia })
  return capi
}
/** Che cosa indossa: chi.veste = { sopra, disegno, robusto, spalle, guanti } e i colori dell'abito. */
function guardaroba(chi, riga) {
  const v = chi.veste ?? {}, sopra = v.sopra ?? 'giacca', forma = { donna: chi.donna ? 0.9 : 0, petto: v.petto ?? 0.4, robusto: v.robusto ?? 0, spalle: v.spalle ?? 0 }, capi = [{ n: sopra, posto: S.sopra, disegno: v.disegno ? D[v.disegno] : STOFFE[sopra] }, { n: 'calzoni', posto: S.gambe, disegno: v.disegno === 'banda' ? D.banda : D.liscio, taglia: 0.89, stringi: [0.8, 0.87, -0.024], cavallo: 0.17 /* come tutta l'altra gente: senza, la stoffa univa le cosce fino a mezza gamba e a ogni passo faceva una gonna */ }, v.guanti === false ? { n: 'mani', posto: S.pelle, disegno: D.mani } : { n: 'guanti', posto: S.guanti, disegno: D.liscio }, ...pelame(chi, forma)]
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
    this.a = attore; this.casa = casa; this.riga = casa.righe.shift(); this.spec = guardaroba(attore.chi, this.riga); this.P = new Posa(this.spec.forma, attore.s.atleta.scala)
    this.g = new THREE.Group(); this.g.rotation.y = Math.PI; this.maglie = []; this.L = 0; this.mix = 1; this.w = [0, 0]; this.e = [0, 0]; this.n = [V(1, 0, 0), V(-1, 0, 0)]; this.f = [0, 1].map(() => ({ chiuse: 0.3, pollice: 0.2, sparse: 0, indice: 0.3 }))
    this.tingi(attore.chi.abito ?? {})
  }
  async cuci() {
    for (const l of [0, 1]) { const f = K.cuciPiano([this.spec], l); let r, t0 = performance.now(); while (!(r = folto(() => f.next())).done) if (performance.now() - t0 > 3) { await new Promise((q) => setTimeout(q, 0)); t0 = performance.now() }
      const m = new THREE.Mesh(r.value, this.casa.mat.m); m.customDepthMaterial = this.casa.mat.d; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.condivisa = m.userData.finito = true; m.visible = !l; this.maglie.push(m); this.g.add(m) }
    // della vecchia tuta resta la testa; del vecchio guanto resta il posto, dove si attaccano le cose in mano
    const s = this.a.s; s.atleta.maglia.visible = false; s.atleta.taglio.value = 1.512; for (const q of s.guanti) for (const p of [q.mano, q.polso]) for (const m of p.isMesh ? [p] : [...p.children]) m.isMesh && m.layers.disableAll()
    s.zaino.visible = false; s.atleta.gruppo.add(this.g); for (const m of this.a.teste.vecchi ?? []) m.visible = false
  }
  tingi(abito) {
    const r = this.riga, v = this.a.chi.veste ?? {}; K.numeri(r, S.viso + 4, ...(v.disegno === 'banda' ? [(POSTI_ATLANTE.indexOf('carabinieri') + 1) / 255, 0, 0, 3 / 255] : [0, 0, 0, 0])); const c = { giacca: '#394b63', spalle: '#2a2d31', pantaloni: '#23262c', filo: '#dfe1e2', ...this.a.chi.abito, ...abito }, cinque = (p, L, a) => L.forEach((x, i) => K.tingi(r, p + i, x, a)), lana = this.spec.capi[0].n === 'maglione'
    cinque(S.sopra, [hex(c.giacca), hex(c.spalle), hex(c.filo), hex(c.filo)], lana ? 0.9 : 0.62); if (lana) K.tingi(r, S.sopra + 3, 0, 0); if (v.disegno === 'banda') { K.tingi(r, S.sopra + 1, scuro(c.giacca, 0.7), 0.62) } cinque(S.gambe, [hex(c.pantaloni), hex(c.pantaloni), v.disegno === 'banda' ? hex(c.filo) : scuro(c.pantaloni, 0.6), hex(c.pantaloni)], 0.7); K.tingi(r, S.gambe + 3, hex(c.pantaloni), 0)
    const g = this.a.chi.veste?.tintaGuanti ?? scuro(c.pantaloni, 0.8); cinque(S.guanti, [hex(g), hex(g), hex(g)], 0.7)
    { const b = this.a.chi.barba?.colore ?? this.a.chi.baffi?.colore ?? this.a.chi.capelli; for (let i = 0; i < 5; i++) { K.tingi(r, S.capelli + i, hex(this.a.chi.capelli), 0.5); K.tingi(r, S.barba + i, hex(b), 0.7) } K.tingi(r, S.capelli + 1, hex(this.a.chi.elastico ?? '#8c2a2a'), 0.5) }
    const p = this.a.chi.pelle ?? [1, 1, 1], k = [1.85, 2.9, 3.6]; K.tingi(r, S.pelle, p.reduce((h, x, i) => h << 8 | Math.min(255, Math.round((x / k[i]) ** (1 / 2.2) * 255)), 0), 0.7)
  }
  /** Le feste possono spegnersi e rinascere: la riga resta mia. */
  casaMia(mondo) { const C = mondo.persone; if (!C || C === this.casa) return; this.casa = C; const i = C.righe.indexOf(this.riga); if (i >= 0) C.righe.splice(i, 1); for (const m of this.maglie) { m.material = C.mat.m; m.customDepthMaterial = C.mat.d } this.tingi(this.a.abito ?? {}) }
  /** Prende in mano una cosa vera (cose-attori.js), o la lascia. Torna falso se è una di quelle che si appendono ancora al vecchio guanto. */
  prendi(nome) { if (this.cosa) { this.cosa.gruppo.removeFromParent(); this.cosa.libera?.(); this.cosa = null } this.nomeCosa = tenuta(nome) ? nome : null; if (!this.nomeCosa) return false; this.cosa = cosaVera(nome); this.g.add(this.cosa.gruppo); this.entra = 0; return true }
  /** Quando la mano gira, gira anche l'avambraccio: la rotazione non sta tutta nel polso, se no il guanto buca il polsino. */
  torci(l) {
    const P = this.P, q = P.q, r = P.r, a = K.INDICE[l + '_Forearm'], h = K.INDICE[l + '_Hand'], f = a * 4, m = h * 4; X.set(r[h * 3] - r[a * 3], r[h * 3 + 1] - r[a * 3 + 1], r[h * 3 + 2] - r[a * 3 + 2]).normalize()
    let g = 2 * Math.atan2(q[m] * X.x + q[m + 1] * X.y + q[m + 2] * X.z, q[m + 3]); g = Math.atan2(Math.sin(g), Math.cos(g)) * 0.62; Q1.setFromAxisAngle(X, g); Q2.fromArray(q, f).multiply(Q1).toArray(q, f); Q2.fromArray(q, m).premultiply(Q1.invert()).toArray(q, m)
  }
  /** Copia le ossa già calcolate dallo sciatore, poi apre e chiude le dita. */
  passo(dt, C, lontano = 0) {
    const P = this.P, A = this.a.s.atleta, W = A.W, I = K.INDICE, q = P.q; P.azzera()
    // x e z sono rovesciate: lo sciatore guarda verso −z, la gente verso +z
    for (const n of COPIA) { const i = I[n], d = W[n]?.D; if (!d) continue; T[0] = -d.x; T[1] = d.y; T[2] = -d.z; T[3] = d.w; R[i] = T.slice() }
    for (const i of K.ORDINE) { const d = R[i]; if (!d) continue; const p = K.PADRE[i], b = p < 0 ? null : R[p]; if (!b) { q.set(d, i * 4); continue } const [x, y, z, w] = d, a = -b[0], c = -b[1], e = -b[2], f = b[3]; q[i * 4] = f * x + a * w + c * z - e * y; q[i * 4 + 1] = f * y - a * z + c * w + e * x; q[i * 4 + 2] = f * z + a * y - c * x + e * w; q[i * 4 + 3] = f * w - a * x - c * y - e * z }
    // Gli angoli dei baffi salgono insieme alle labbra del dialogo.
    if (this.a.chi.baffi || this.a.chi.barba) P.viso({ bocca: this.a.viso[MOSSE.apri], sorriso: this.a.viso[MOSSE.sorriso], broncio: this.a.viso[MOSSE.broncio] })
    { const a = 0.135 * (this.a.viso[MOSSE.apri] || 0), i = I.Mandibola * 4; q[i] = Math.sin(a); q[i + 1] = q[i + 2] = 0; q[i + 3] = Math.cos(a) } // la barba scende con la mandibola
    const k = P.scala, r = P.r, h = I.Pelvis * 3; P.bx = -A.W0.x / k - r[h]; P.by = A.W0.y / k - r[h + 1]; P.bz = -A.W0.z / k - r[h + 2]; P.avanti()
    const G = DITA[this.a.nome], ke = 1 - Math.exp(-dt * 12), s = this.a.s, tieni = C.bastoni === 'mano' && C.fa !== 'seduto'
    const tiene = this.nomeCosa && !tieni && C.fa !== 'caduto', M2 = tiene ? impugna(P, I, this.nomeCosa, C.gesto, this.a.t, this.entra = Math.min(1, (this.entra ?? 0) + dt / 0.18)) : null
    if (this.cosa) this.cosa.gruppo.visible = !!tiene
    for (const [i, l] of ['L', 'R'].entries()) {
      const cosa = M2?.[i]; if (cosa) { const { d, n } = cosa; P.palmo(l, d.x, d.y, d.z, n.x, n.y, n.z, this.entra); this.torci(l); for (let j = 0; j < 21; j++) GRADI[j] = cosa.dita[j] * this.entra; P.presa(l, GRADI); continue }
      const D1 = i ? 0 : 1, m = tieni ? PRESA : i && C.cosa ? PRESA : (G?.[D1] ?? (C.fa === 'caduto' ? APERTA : MOLLE)), f = this.f[i]; for (const n in f) f[n] += ((n === 'indice' ? m.indice ?? m.chiuse : m[n] ?? 0) - f[n]) * ke
      // il palmo: attorno al bastone, o verso il corpo quando il braccio pende, o in avanti quando la mano sale
      const b = A.braccia[i]; F.copy(b.polso).sub(b.gomito).normalize().set(-F.x, F.y, -F.z)
      if (tieni) { N.set(0, 1, 0).applyQuaternion(s.bastoni[i].quaternion); N.set(-N.x, N.y, -N.z) } else { const su = Math.max(0, F.y); N.set(0, 1 - su, 0).add(X.set(i ? 1 : -1, 0, 0).multiplyScalar(su)); if (C.gesto?.nome === 'spalle') N.set(0, 0, -1) }
      N.addScaledVector(F, -N.dot(F)); if (N.lengthSq() < 1e-3) N.set(0, 0, 1).addScaledVector(F, -F.z); N.normalize(); X.crossVectors(F, N).multiplyScalar(i ? -1 : 1)
      const p = !tieni && !(i && C.cosa) && C.fa !== 'caduto' && C.fa !== 'seduto' && PALMO[this.a.nome], w = this.w[i] += ((p ? 1 : 0) - this.w[i]) * ke
      if (p) { N.set((i ? -1 : 1) * p[0], p[1], p[2]); N.addScaledVector(F, -N.dot(F)); if (N.lengthSq() > 0.01) this.n[i].lerp(N.normalize(), ke * 0.8); this.e[i] += (p[3] - this.e[i]) * ke }
      if (w > 0.01) { N.copy(this.n[i]).addScaledVector(F, -this.n[i].dot(F)).normalize(); X.lerp(N, w).normalize(); const a = this.e[i] * w * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); N.copy(X); X.multiplyScalar(c).addScaledVector(F, s); F.multiplyScalar(c).addScaledVector(N, -s) }
      P.palmo(l, F.x, F.y, F.z, X.x, X.y, X.z); this.torci(l); P.dita(l, f.chiuse, f.pollice, f.sparse); if (f.indice < f.chiuse - 0.02) for (const e of P.M[l].f) if (e.k === 1) { const v = f.indice * (e.g === 0 ? 64 : e.g === 1 ? 84 : 50) * Math.PI / 360, z = Math.sin(v); q[e.i * 4] = e.asse[0] * z; q[e.i * 4 + 1] = e.asse[1] * z; q[e.i * 4 + 2] = e.asse[2] * z; q[e.i * 4 + 3] = Math.cos(v) }
    }
    P.avanti(); if (tiene) appendi(P, I, this.nomeCosa, this.cosa, dt); P.scrivi(this.riga)
    const vuole = lontano < (this.L ? 6.5 : 7.5) ? 0 : 1; if (vuole !== this.L && this.mix >= 1) { this.L = vuole; this.mix = Math.abs(lontano - (this.eraLontano ?? 1e9)) > 1.5 ? 1 : 0 /* allo stacco di una ripresa si cambia di colpo: la dissolvenza a puntini si vedrebbe */ } this.eraLontano = lontano; this.mix = Math.min(1, this.mix + dt / 0.28)
    const o = this.riga * K.RIGA + LIV, B = K.datiOssa; B[o] = this.L; B[o + 1] = 1 - this.L; B[o + 2] = this.mix; B[o + 3] = 1; this.maglie.forEach((m, l) => { m.visible = l === this.L || this.mix < 1 })
  }
}
const GRADI = new Float32Array(21), T = [0, 0, 0, 1], R = [], F = V(), N = V(), X = V(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion()
