// La roba presa in giro: sci, tavole, caschi e mascherine di altri. Quello che non hai addosso sta nello zaino, e da lì ci si cambia.
// Tutto è salvato in `io.vita.roba`. I tuoi, quelli dell'armadio, non sono nella lista: si sa solo dove sono (`mio`), e non si perdono mai.
// Chi muove il corpo è in-giro.js, chi la fa vedere è sacca.js: qui si tiene il conto, si cerca quello che c'è da prendere e ci si veste.
import * as THREE from 'three'
import { ARMADIO } from './progressi.js'
import { SCI, TAVOLE } from './attrezzi-grafiche.js'
import { CASCHI, OCCHIALI, casco, occhiali } from './caschi.js'
import { geometriaGente, materiaGente } from './attrezzi-gente.js'
import { carattere } from './carattere.js'
import { protetto } from './armi.js'
import { TESTE } from './sciatore.js'
import { vestiTesta } from './guardaroba.js'
import { misura } from './sfuse.js'
import { sciDi } from './sci-sganciati.js'
import { capoGente } from './corpi-pista.js'
import { ADDOSSO } from './persone-cose.js'
import { dentro } from './sopravvivi.js'
import { vivo } from './vivo.js'

/** Quanti ce ne stanno nello zaino, oltre a quelli che hai addosso. */
export const POSTI_ROBA = { piedi: 4, testa: 3, occhi: 3 }
const FILE = ['piedi', 'testa', 'occhi'], FILA = { sci: 'piedi', tavola: 'piedi', casco: 'testa', maschera: 'occhi' }, TUOI = { sci: 'I tuoi sci', tavola: 'La tua tavola', testa: 'Il tuo casco', occhi: 'La tua mascherina' }
export const fila = (o) => FILA[o.t]
const nomeDi = (o) => { if (o.id) return `${o.t === 'tavola' ? 'Tavola' : 'Sci'} ${ARMADIO[o.t].find((q) => q.id === o.id)?.nome ?? ''}`; const T = o.t === 'casco', q = ARMADIO[T ? 'testa' : 'occhiali'].find((q) => (T ? q.casco : q.occhiali)?.tipo === o.c.tipo); return `${T ? 'Casco' : 'Mascherina'} ${q?.nome ?? ''}` }
const buono = (o) => !!o && (o.t === 'sci' ? !!SCI[o.id] : o.t === 'tavola' ? !!TAVOLE[o.id] : o.t === 'casco' ? !!CASCHI[o.c?.tipo] : o.t === 'maschera' && !!OCCHIALI[o.c?.tipo])
const pulito = (c) => { const { mento, seme, ...colori } = c.colori ?? {}; return { tipo: c.tipo, colori, ...(c.dove && { dove: c.dove }) } } // il cinturino di chi l'aveva era allacciato sul suo mento
/** Quello che ha in testa una persona: { casco, occhiali } diventa la lista delle cose da prendere. */
const capi = (C) => [C?.casco && C.casco.tipo !== 'bimbo' && { t: 'casco', c: pulito(C.casco) }, C?.occhiali && { t: 'maschera', c: pulito({ ...C.occhiali, dove: C.occhiali.dove === 'casco' ? 'casco' : undefined }) }].filter((o) => o && buono(o))
/** Lo stesso per le cose dei rifugi, che hanno solo un nome ('casco3', 'mascherina'). */
const daNome = (tipo) => capi(ADDOSSO[tipo.replace(/^(rotto|crepa)\//, '')]?.capo)

let ORA = null
/** Dopo che l'armadio ha rivestito chi gioca: quello che ha preso in giro torna sopra. fila: quella appena cambiata nell'armadio, che vince. */
export function sopraArmadio(tu, cambiata = null) { if (ORA?.v) { if (cambiata) ORA.armadio(cambiata); ORA.sopra(tu) } }

export class Refurtiva {
  constructor(I) { this.I = I; this.v = null; this.di = new Map(); this.t = 0; I.P.offri((x, z) => this.offre(x, z)); const S = document.querySelector('symbol')?.parentNode; if (S && !document.getElementById('i-maschera')) S.insertAdjacentHTML('beforeend', '<symbol id="i-maschera" viewBox="0 0 24 24"><path fill="currentColor" d="M0 9.500h3.500v4H0zM20.500 9.500H24v4h-3.500z"/><path fill="currentColor" d="M6 6.500h12c2.200 0 3.500 1.400 3.500 3.500v3.500c0 2.500-1.600 4.500-4 4.500-1.800 0-2.300-.6-3.200-1.700-1.200-1.500-3.400-1.500-4.600 0C8.800 17.400 8.300 18 6.500 18c-2.400 0-4-2-4-4.500V10c0-2.100 1.300-3.500 3.500-3.500z"/><path fill="#ffb13b" d="M6.500 8.800h7L10 13.500H5.200c-.4-1-.5-3.500 1.300-4.700z"/></symbol>') }

  // ───────── Il conto
  get lista() { return this.v?.lista ?? [] }
  /** Quello preso in giro che hai addosso in quella fila, se no null: hai i tuoi. */
  su(f) { return this.lista.find((o) => o.dove === 'addosso' && fila(o) === f) ?? null }
  mioDentro(f) { return f === 'piedi' ? this.v?.mio === 'zaino' : !!this.su(f) }
  /** I tuoi non contano: per loro c'è sempre posto. */
  quanti(f) { return this.lista.filter((o) => o.dove === 'zaino' && fila(o) === f).length }
  posto(f) { return !!this.v && this.quanti(f) < POSTI_ROBA[f] }
  get dentro() { return this.v ? FILE.reduce((n, f) => n + this.quanti(f) + (this.mioDentro(f) ? 1 : 0), 0) : 0 }
  salva() { this.v.lista = this.lista; dentro()?.fiato.salva() }
  /** Le cose da mostrare nello zaino aperto, in ordine: ai piedi, in testa, sugli occhi. */
  voci() {
    if (!this.v) return []; const L = []; for (const f of FILE) { if (this.mioDentro(f)) L.push(this.mio(f)); for (const o of this.lista) if (o.dove === 'zaino' && fila(o) === f) L.push({ ...o, o, nome: nomeDi(o) }) } return L.map((q) => ({ ...q, roba: true, id: 'roba ' + (q.o?.u ?? q.fila), modello: q.id }))
  }
  /** I tuoi, come se fossero una cosa qualunque dello zaino. */
  mio(f) { const io = dentro()?.io, A = io?.pro?.addosso ?? {}, q = (k) => ARMADIO[k].find((c) => c.id === A[k]) ?? ARMADIO[k][0]; if (f === 'piedi') { const t = io?.attrezzo === 'tavola' ? 'tavola' : 'sci'; return { t, id: q(t).id, mio: true, fila: f, nome: TUOI[t] } } return f === 'testa' ? { t: 'casco', c: q('testa').casco ?? TESTE.tu.casco, mio: true, fila: f, nome: TUOI.testa } : { t: 'maschera', c: q('occhiali').occhiali ?? TESTE.tu.occhiali, mio: true, fila: f, nome: TUOI.occhi } }
  /** Una cosa nuova nella lista. di: a chi l'hai tolta, che se ti prende se la riprende. */
  entra(q, dove = 'zaino', di = null) { const o = { u: Math.random().toString(36).slice(2, 9), t: q.t, ...(q.id ? { id: q.id } : { c: q.c }), dove }; this.lista.push(o); if (di) this.di.set(o.u, di); return o }
  via(o) { const i = this.lista.indexOf(o); if (i >= 0) this.lista.splice(i, 1); this.di.delete(o.u) }

  /** Si comincia a girare: la vita salvata si apre, e ci si rimette quello che si aveva addosso. */
  inizio() {
    const V = dentro()?.fiato.v; if (!V) return; const r = V.roba && typeof V.roba === 'object' ? V.roba : {}; ORA = this; this.di.clear(); const N = { piedi: 0, testa: 0, occhi: 0 }, S = {}
    this.v = V.roba = { mio: 'addosso', lista: (Array.isArray(r.lista) ? r.lista : []).filter(buono).filter((o) => { const f = fila(o); if (o.dove === 'addosso' && !S[f]) return (S[f] = true); o.dove = 'zaino'; return ++N[f] <= POSTI_ROBA[f] }) }; for (const o of this.lista) o.u ??= Math.random().toString(36).slice(2, 9)
    const p = this.su('piedi'); if (p && p.t !== (dentro().io.attrezzo ?? 'sci')) p.dove = 'zaino'; else if (p) { this.v.mio = 'zaino'; this.I.addosso = { id: p.id, tipo: p.t, roba: p } } if (FILE.some((f) => this.su(f))) this.sopra(this.I.scena.tu); this.schiena()
  }
  /** Si esce: niente resta sulla neve, torna tutto nello zaino. */
  fine() {
    if (!this.v) return; for (const o of this.lista) if (o.dove === 'fuori') o.dove = 'zaino'; const era = FILE.some((f) => this.su(f)); this.v.mio = this.su('piedi') ? 'zaino' : 'addosso'; this.salva(); this.v = null; this.chiesta = null; if (ORA === this) ORA = null; this.I.scena.tu.zaino?.porta?.(null); this.legato = null; if (era) this.I.veste(dentro()?.io.attrezzo ?? 'sci')
  }
  /** Cambiato attrezzo dal menu: ci si ritrova coi propri, quello preso in giro va nello zaino. */
  casa() { const p = this.su('piedi'); if (!this.v || !p) return; p.dove = 'zaino'; this.v.mio = 'addosso'; this.I.addosso = null; this.I.veste(this.I.S.d.attrezzo); this.salva(); this.schiena() }
  armadio(k) { const f = { sci: 'piedi', tavola: 'piedi', testa: 'testa', occhiali: 'occhi' }[k], o = f && this.su(f); if (!o || f === 'piedi' && o.t !== k) return; o.dove = 'zaino'; if (f === 'piedi') { this.v.mio = 'addosso'; this.I.addosso = null } this.schiena(); this.salva() }

  // ───────── Addosso
  /** Quello preso in giro, sopra ai tuoi che l'armadio ha appena messo. */
  sopra(tu) {
    const p = this.su('piedi'), c = this.su('testa'), m = this.su('occhi'), A = this.mio('testa'), O = this.mio('occhi'); if (p) { if (p.t === 'tavola') tu.capoTavola = p.id; else tu.attrezzi.veste({ sci: p.id }); if (this.I.S?.d) this.I.S.d.carattere = carattere(p.id) }
    if (c || m) vestiTesta(tu, { testa: c ? { id: 'preso', casco: c.c } : { id: dentro()?.io.pro?.addosso?.testa, casco: A.c }, occhiali: { occhiali: m?.c ?? O.c } })
  }
  /** Rimessi i tuoi e poi sopra il resto. */
  rifa() { this.I.veste(this.I.S.d.attrezzo); this.sopra(this.I.scena.tu); this.schiena() }
  /** Sulle spalle si vede un paio di quelli che porti, legato allo zaino. */
  schiena() {
    const Z = this.I.scena.tu.zaino; if (!Z?.porta) return; const q = this.v && this.voci().find((q) => fila(q) === 'piedi'), k = q?.modello ?? null; if (this.legato === k && this.suo === Z) return; this.legato = k; this.suo = Z; Z.porta(k ? modelloPaio(k, true) : null)
  }

  // ───────── Quello che c'è da prendere
  offre(x, z) {
    if (!this.v || this.I.fase || this.I.P.porta) return null; let m = null, l = 1.9; const F = this.I.M.persone?.sfuse
    for (const s of F?.tutte ?? []) { const p = s.c.p, k = Math.hypot(p[0] - x, p[2] - z); if (k >= l) continue; const P = this.preda(s); if (P) { l = k; m = { x: p[0], z: p[2], P, prendi: () => (s.via ? false : (this.raccoglie(s, P), true)) } } }
    for (const { x: a, z: b, n, P, su, spoglia } of this.aTerra(x, z)) { const k = Math.hypot(a - x, b - z) + 0.3; if (k < l) { l = k; m = { x: a, z: b, n, P, su, prendi: () => { spoglia(); this.I.reato(a, b, 2); return true } } } }
    if (m) { const o = m.P[0], q = { ...m, r: 2.2, prima: 0.5, ladro: true, nome: 'Prendi', figura: o.t === 'casco' ? 't-casco' : o.t === 'maschera' ? 'maschera' : o.t === 'tavola' ? 'tavola' : 'attacchi' }; return { ...q, fai: () => this.china(q, true), zaino: this.ciSta(m.P) && (() => this.china(q, false)) } }
    if (this.v.mio === 'zaino' && !this.I.lasciati.miei && !this.I.lasciati.ultimo) return { x, z, r: 1, prima: -2, nome: 'Rimettiti i tuoi', figura: 'attacchi', fai: () => this.chiedi(this.mio('piedi')) } // a piedi, coi propri nello zaino: un tasto e si riparte
    return null
  }
  ciSta(P) { return P.some((o) => this.posto(fila(o))) }
  /** Una cosa sfusa che si può prendere: caschi, mascherine e sci degli adulti. */
  preda(s) { if (s.via || s.R?.resto) return null; const q = s.preda; if (q) { if (q.asta) return null; const n = q.di; q.L ??= !n || protetto(n) || n.servizio ? [] : q.paio ? [n.tavola ? { t: 'tavola', id: capoGente(n).tavola } : { t: 'sci', id: sciDi(n) }].filter(buono) : capi(capoGente(n)).filter((o) => q.capo === true || o.t === q.capo); return q.L.length ? q.L : null } return /^(casco|mascherina|sole)\d*$/.test(s.tipo) && !s.o ? (s.predaN ??= daNome(s.tipo)).length ? s.predaN : null : null }
  /** Chi è steso, o si è arreso e riprende fiato davanti a te, e ha ancora qualcosa in testa. Mai bambini, mai la scuola. */
  * aTerra(x, z) {
    const I = this.I; for (const v of I.pugni.lotta.vivi) { const su = !v.R.giu && (v.R.fase === 'fiato' || v.R.fase === 'scusa'); if (v.morto || !v.R.giu && !su || !v.capo || protetto(v.n ?? v.p)) continue; const q = v.punto('testa', {}); if (Math.hypot(q.x - x, q.z - z) > 2.4) continue
      if (v.n) { const L = capi(capoGente(v.n)).filter((o) => !(o.t === 'casco' ? v.capo.nuda : v.capo.senza)); if (L.length) yield { x: q.x, z: q.z, n: v.n, P: L, su: su && v, spoglia: () => v.capo.sfila() } }
      else { const L = (v.p.cose ?? []).filter((c) => c.lato === 'T' && !c.via).flatMap((c) => daNome(c.tipo).map((o) => [o, c])); if (L.length) yield { x: q.x, z: q.z, n: v.p, P: L.map((q) => q[0]), su: su && v, spoglia: () => { for (const c of new Set(L.map((q) => q[1]))) { c.via = true; v.K.cose.nascondi(c.h) } } } } }
    for (const n of I.X.gente?.lista ?? []) { const a = n.azione; if (!n.vivo || !a?.terra || a.fa === 'lotta' || n.lotta || n.servizio || protetto(n) || !n.corpoVero?.teste || /via|vuole/.test(a.perso?.casco)) continue; const X = a.x ?? n.x, Z = a.z ?? n.z; if (Math.hypot(X - x, Z - z) > 2.2) continue; const L = capi(capoGente(n)); if (L.length) yield { x: X, z: Z, n, P: L, spoglia: () => { (a.perso ??= {}).casco = 'via' } } }
  }
  /** Ci si china lì; addosso: si mette subito, se no va nello zaino. */
  china(q, addosso) {
    if (q.su) return this.strappa(q, addosso)
    const I = this.I, d = I.P.d, a = Math.atan2(q.x - d.x, d.z - q.z), l = Math.max(0, Math.hypot(q.x - d.x, q.z - d.z) - 0.55); if (I.mano) I.posa(); I.pugni.azzera()
    I.P.porta = { x: d.x + Math.sin(a) * l, z: d.z - Math.cos(a) * l, rotta: a, fine: () => { I.fase = { che: 'china', t: 0, prende: () => { if (q.prendi()) this.presa(q.P, addosso, q.n) } } } }
  }
  /** A chi è in piedi e si è arreso: un passo, le mani al casco, e glielo sfili dalla testa. */
  strappa(q, addosso) {
    const I = this.I, d = I.P.d, a = Math.atan2(q.x - d.x, d.z - q.z), l = Math.max(0, Math.hypot(q.x - d.x, q.z - d.z) - 0.6), testa = () => q.su.punto('testa', {}), qui = () => { const t = testa(); return !q.su.morto && Math.hypot(t.x - d.x, t.z - d.z) < 1.5 }; if (I.mano) I.posa(); I.pugni.azzera()
    q.su.R.tenuto = q.su.R.t + 2.2; I.P.porta = { x: d.x + Math.sin(a) * l, z: d.z - Math.cos(a) * l, rotta: a, fine: () => { if (!qui()) return; const t = testa(); d.rotta = Math.atan2(t.x - d.x, d.z - t.z); q.su.R.fermo = Math.max(q.su.R.fermo || 0, 0.35); I.fase = { che: 'strappa', t: 0, prende: () => { if (qui() && q.prendi()) this.presa(q.P, addosso, q.n) } } } }
  }
  /** Un paio di sci sono due pezzi (e due bastoncini) sparsi: se ne raccoglie uno e gli altri vengono dietro. */
  raccoglie(s) { const F = this.I.M.persone.sfuse, d = s.preda?.di; F.togli(s); if (d && s.preda.paio) for (const o of [...F.tutte]) if (o.preda?.di === d && (o.preda.paio || o.preda.asta) && Math.hypot(o.c.p[0] - s.c.p[0], o.c.p[2] - s.c.p[2]) < 40) F.togli(o) }
  presa(P, addosso, n = null) {
    const I = this.I; let suona = 'plastica'; const metti = []; for (const p of P) { const f = fila(p); if (addosso && f !== 'piedi') { const era = this.su(f); if (era) { if (this.posto(f)) era.dove = 'zaino'; else this.butta(era) } metti.push(this.entra(p, 'addosso', n)) } else if (addosso || this.posto(f)) this.entra(p, 'zaino', n); else this.aTerraQui(p); if (f === 'piedi') suona = 'legno' }
    I.suona(suona === 'legno' ? 'legno' : 'neve', 0.6); if (metti.length) { I.dopo = { che: 'calza', t: 0, fa: () => this.rifa() } } else if (addosso && P[0].id) { const o = this.lista.at(-1); if (o.id) this.chiedi(o) }
    this.salva(); this.schiena()
  }

  // ───────── Cambiarsi
  /** Scelto nello zaino: succede appena si può di nuovo muoversi. */
  chiedi(q) { this.chiesta = q.o ?? q }
  cambia(o) {
    const I = this.I, f = fila(o); if (!this.v) return; if (f === 'piedi') return I.cambia(o)
    I.fase = { che: 'calza', t: 0, fa: () => { const era = this.su(f); if (era) era.dove = 'zaino'; if (!o.mio) o.dove = 'addosso'; this.rifa(); this.salva() } }
  }
  /** Fuori dallo zaino, sulla neve qui davanti: si può sempre riprendere. */
  butta(o) { if (o.mio) return; this.via(o); this.aTerraQui(o); this.salva(); this.schiena() }
  aTerraQui(o) {
    const I = this.I, d = I.S.d, F = I.M.persone?.sfuse, s = Math.sin(d.rotta), c = -Math.cos(d.rotta); if (o.id) { const x = d.x + s * 0.5 - c * 1.1, z = d.z + c * 0.5 + s * 1.1; I.stendi(o.id, o.t, x, z, d.rotta); I.suona('legno', 0.6); return }
    if (!F) return; const G = modelloCapo(o); I.M.scena.add(G); const q = F.lancia('casco', new THREE.Matrix4().makeRotationY(-d.rotta).setPosition(d.x + s * 0.55, (d.y ?? I.M.altezza(d.x, d.z)) + 0.95, d.z + c * 0.55), [s * 1.1, 0.5, c * 1.1], null, { o: G, scatola: misura(G) }); if (q) q.preda = { L: [{ t: o.t, c: o.c }] }; else I.M.scena.remove(G)
  }
  /** Il padrone ti ha preso: si riprende quello che era suo. Torna vero se era quello che hai ai piedi. */
  restituisce(n) { let piedi = false, testa = false; for (const o of [...this.lista]) if (this.di.get(o.u) === n) { if (o.dove === 'addosso') fila(o) === 'piedi' ? piedi = true : testa = true; this.via(o) } if (this.v) { if (testa) this.rifa(); this.salva(); this.schiena() } return piedi }

  passo(dt) {
    if (!this.v) return; const I = this.I, S = I.S; if ((this.t -= dt) < 0) { this.t = 1; const L = [I.lasciati.miei, ...I.lasciati.altri]; for (const o of [...this.lista]) if (o.dove === 'fuori' && !L.some((q) => q?.roba === o) && !I.fase && !I.G.stacco) this.via(o); this.schiena() } // portati via da qualcuno, o persi a valle
    const q = this.chiesta; if (q && !S.fermati && !I.fase && !I.dopo && !I.P.porta && !I.G.stacco) { this.chiesta = null; if (!S.d.caduta && !S.d.aria && (I.P.attivo || I.puo(S)) && (q.mio ? this.mioDentro(fila(q)) : this.lista.includes(q))) this.cambia(q) }
  }
}

// ───────── I modelli, in piedi (lunghi y) e centrati: per lo zaino aperto e per le spalle
const FATTI = new Map()
const ombre = (G) => { G.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.userData = { ...m.userData, condivisa: true } } }); return G }
/** Uno accanto all'altro col disegno davanti (verso +z). piatti: la soletta sta sul piano e il disegno guarda -z, fuori dalla schiena; se no il centro è nel mezzo. */
export function modelloPaio(id, piatti = false) {
  const G = new THREE.Group(), R = new THREE.Group(), g = geometriaGente(id, 'vicino'); g.computeBoundingBox(); const B = g.boundingBox, c = B.getCenter(new THREE.Vector3())
  for (const s of id.startsWith('t-') ? [0] : [-1, 1]) { const m = new THREE.Mesh(g, materiaGente()); m.position.set(-c.x + 0.066 * s, -(piatti ? B.min.y : c.y), -c.z); R.add(m) }
  if (piatti) R.rotation.x = -Math.PI / 2, R.position.z = 0.03; else R.rotation.set(Math.PI / 2, 0, Math.PI, 'ZXY'); G.add(R); G.userData.lungo = B.max.z - B.min.z; return ombre(G)
}
function modelloCapo(o, fine = 1) { const G = new THREE.Group(); G.add(o.t === 'casco' ? casco(o.c.tipo, o.c.colori, fine) : occhiali(o.c.tipo, o.c.colori, fine, { casco: 'monte' })); return ombre(G) }
/** Per sacca.js: { G, lungo, largo }, uno per cosa, tenuti da parte. */
export function modelloRoba(q) {
  const k = q.modello ?? JSON.stringify(q.c); let G = FATTI.get(k); if (G) { FATTI.delete(k); FATTI.set(k, G); return G } if (q.modello) G = modelloPaio(q.modello); else { G = modelloCapo(q, 0); const B = new THREE.Box3().setFromObject(G), c = B.getCenter(new THREE.Vector3()); G.children[0].position.sub(c); const R = new THREE.Group(); R.rotation.y = Math.PI; R.add(G.children[0]); G.add(R); G.userData.lungo = Math.max(...B.getSize(new THREE.Vector3()).toArray()) }
  FATTI.set(k, G); if (FATTI.size > 14) FATTI.delete(FATTI.keys().next().value); return G
}
