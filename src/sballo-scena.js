// La scena: mette nel mondo aperto i due venditori, lo scambio, la canna, lo sballo e la pattuglia che guarda. Il gioco chiama solo `sballa` a ogni quadro, dopo gli incontri.
// Tutto quello che serve degli altri moduli si avvolge qui, una volta sola, e se manca si fa senza: nessun file altrui da cambiare oltre a quella riga.
//   import { sballa } from './sballo-scena.js'  ·  if (S.giro) sballa(S, dt, azioni, scena, io)
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { dentro } from './sopravvivi.js'
import { svolta } from './fiato.js'
import { VisoMio } from './viso-mio.js'
import { MOSSE } from './volti.js'
import { Comparsa } from './comparse.js'
import { Fumo } from './fumo.js'
import { ARIA_VIVA } from './spruzzi.js'
import { Mano } from './mani.js'
import { compilaPrima } from './ombre.js'
import { dalMuro } from './appoggio.js'
import { dice } from './gente-pista.js'
import { RIPOSI } from './gesti-vivi.js'
import { Venditore, Sospetto, memoria, sano, vietato, REGOLE, GRAMMI, fermoVero, rivolto, POSTI, LONTANO } from './spaccio.js'
import { VENDITORI, copione, frase, CorpoVenditore } from './spacciatori.js'
import { Fumata, partituraFumo, partituraScambio, partituraFretta, morbida } from './fumata.js'
import { Canna, Accendino, bustina, monetine, scatoletta, paioGuanti } from './canna.js'
import { Sballo, scegliVisione, posaInVista } from './sballo.js'
import { Visioni, VISIONI } from './sballo-visioni.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = V(), B = V(), D = V(), limita = (x, a, b) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const lontani = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), gira = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
/** Oltre questa velocità non si fuma: servono le mani. */
export const PIANO = 6

const STILE = `#fumoTasti{position:fixed;z-index:15;left:50%;bottom:calc(112px + var(--giu,0px));transform:translateX(-50%);display:flex;gap:10px;pointer-events:none}#fumoTasti[hidden]{display:none}#fumoTasti button{pointer-events:auto;touch-action:manipulation;min-height:46px;padding:7px 17px;border-radius:23px;border:1px solid #ffffff70;background:#102239e6;color:#fff;font:700 17px/1 var(--t,Barlow,sans-serif);display:flex;gap:8px;align-items:center;white-space:nowrap}#fumoTasti.occhio button{border-color:#ffc62b;box-shadow:0 0 0 2px #ffc62b55}`

export class Sballata {
  constructor(S, azioni, scena, io) {
    const X = S.R.extra, M = (this.M = scena.ap); Object.assign(this, { S, A: azioni, scena, io, X, vita: dentro(), H: X.vivi.H, palco: X.vivi, gente: X.gente ?? S.gente, t: 0 }); io.sballo = sano(io.sballo); this.B = io.sballo; this.caso = Math.random
    this.posti = M.case.filter((c) => POSTI[c.n]).map((c) => { const [x, z, rotta, a, b] = POSTI[c.n]; return { x, z, rotta, arrivo: [a, b], c, nome: c.n } })
    this.V = VENDITORI.map((chi, i) => {
      const m = (this.B.m[chi.id] ??= memoria({ posto: i })), v = new Venditore(chi, { posti: this.posti, m, caso: this.caso }), C = new Comparsa(chi, { x: v.x, z: v.z, rotta: v.rotta, sci: false, bastoni: null, riposo: null }), U = { v, C, corpo: null, detta: 0, peso: Math.random() * 40, guarda: { x: v.x, z: v.z, y: 1.6 }, chiama: null }
      v.presi = (k) => this.posti[k].brutto || this.V?.some((q) => q !== U && q.v.m.posto === k && q.v.stato !== 'assente'); v.scelta = () => this.sceglie(U); C.sballo = U; U.g = { sballo: U, C, chiave: 'sballo:' + chi.id, M: { id: 'sballo' } }; return U })
    this.fumata = new Fumata(); this.sballo = new Sballo({ caso: this.caso }); this.sospetto = new Sospetto(); this.visioni = new Visioni(M); this.poi = 5
    this.fumo = new Fumo(M.scena); this.quieto = matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false; this.tasti(); this.avvolgi()
  }
  get leggero() { return this.B.leggero || this.quieto }
  get mioD() { return !!this.H.dialogo && this.V.some((U) => Object.values(this.H.dialogo.persone).includes(U.C)) }
  /** Un posto nuovo: vicino a dove stai andando, mai dove c'è già l'altro, mai sotto i tuoi occhi. */
  sceglie(U) {
    const d = this.S.d, L = this.posti.map((p, k) => [k, lontani(p, d), M0(this.M, p) - M0(this.M, d)]).filter(([k, l]) => !U.v.presi(k) && l > 70); if (!L.length) return null
    const peso = ([, l, h]) => 1 / (120 + l) ** 1.5 * (h < 5 ? 3 : 1); let s = L.reduce((a, q) => a + peso(q), 0) * this.caso(); for (const q of L) if ((s -= peso(q)) <= 0) return q[0]; return L[0][0]
  }

  // ───────── gli agganci: si avvolge, non si sostituisce
  avvolgi() {
    const { H, vita, scena, X } = this, io = this
    const vicino = H.vicino.bind(H); H.vicino = (r) => { const g = vicino(r); if (r > 16 || H.storia.ora) return g; const U = this.chiQui(); return U && (!g || lontani(U.C, H.d) < Math.hypot(g.x - H.d.x, g.z - H.d.z)) ? U.g : g } // così il pulsante «Parla» del gioco compare anche per loro
    const proponi = H.proponi.bind(H); H.proponi = (g) => (g?.sballo ? this.parla(g.sballo) : proponi(g))
    const tutte = H.tutte.bind(H); H.tutte = () => { const L = tutte(); for (const U of this.V) if (U.v.visibile && !L.includes(U.C) && lontani(U.C, H.d) < 125) L.push(U.C); return L }
    const interrompi = H.interrompi.bind(H); H.interrompi = (da) => { const era = this.mioD || !!this.tappa; if (this.tappa) { this.tappa.U.v.meta = null; vivo.lascia('incontro') } H.comparse = H.comparse.filter((C) => !C.sballo); interrompi(da); if (era) this.finito() }
    if (vita) {
      const mangia = vita.mangia.bind(vita); vita.mangia = (scegli = false) => { if (this.fumata.attiva) { if (this.fumata.ora.nome === 'fuma') this.viaDiQui('nascondi'); return } const d = this.S.d
        if (scegli && this.roba && this.sipuo() === null && !vita.zaino.ora && !vita.aperto.attiva) { if (d.v < 2.2 && !vita.zaino.quanti && vita.aperto.apri(this.S)) { vita.gioco.graffio(); return } if (d.v >= 2.2 && d.v < PIANO && !vita.zaino.quanti) { this.accendi(); return } } return mangia(scegli) }
      const Z = vita.aperto, riempi = Z.riempi.bind(Z); Z.riempi = () => { const L = riempi(); if (this.roba && this.sipuo() !== 'minori' && this.sipuo() !== 'scuola') L.splice(L.length - 1, 0, { id: 'canna', n: this.B.canne + (this.B.mezza ? 1 : 0), nome: this.B.mezza && !this.B.canne ? 'Canna a metà' : 'Canna', sballo: true }); return L }
      const scrivi = Z.scrivi.bind(Z); Z.scrivi = () => { scrivi(); const v = Z.voci[Z.i]; if (v?.sballo) { Z.bSi.firstElementChild.textContent = 'Fumo'; if (v.n > 1) Z.box.querySelector('.che .r').innerHTML = `<span>×${v.n}</span>` } }
      const comando = Z.comando.bind(Z); Z.comando = (c) => { const v = Z.attiva && Z.voci[Z.i]; comando(c); if (v?.sballo && c.che === 'si' && c.giu && !Z.attiva) this.accendi() }
      const disegna = Z.disegna.bind(Z); Z.disegna = (r, dt) => { this.nelloZaino(Z, dt); return disegna(r, dt) }
    }
    const via = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(X.azione), 'tempo'); if (via?.get) Object.defineProperty(X.azione, 'tempo', { configurable: true, get() { return Math.min(via.get.call(this), io.sballo.tempo) } })
    const disegna = scena.disegna.bind(scena); scena.disegna = (dt) => { const q = this.prima(dt); disegna(dt); this.dopo(q) }
    vivo.su('arresto', () => this.arrestato()); vivo.su('sequestro', (e) => { if (e?.cosa === 'erba') this.svuota() }); vivo.su('ricercato', (e) => { this.stelle = e.stelle ?? 0 })
    vivo.su('comando', (c) => { if (c.giu && c.che === 'usa' && this.fumata.ora?.nome === 'fuma') this.viaDiQui('butta') })
  }
  get roba() { return this.B.canne > 0 || this.B.mezza > 0 }
  /** La canna dentro lo zaino aperto: ritta fra le merende, e grande quando è scelta. */
  nelloZaino(Z, dt) {
    if (!Z.G) return; let q = this.inZaino; if (!q) { const c = new Canna(), G = new THREE.Group(); c.gruppo.position.y = -0.044; G.add(c.gruppo); Z.G.add(G); q = this.inZaino = { G, c, k: 0 } } const c = Z.voci.some((v) => v.sballo); q.G.visible = c; if (!c) return
    if (this.B.mezza && !this.B.canne) q.c.consuma(1 - this.B.mezza / 5) ; else q.c.consuma(0); q.k += ((Z.voci[Z.i]?.sballo ? 1 : 0) - q.k) * (1 - Math.exp(-(dt || 0.016) * 8)); const k = q.k, T = this.t; q.G.position.set(0.155 * (1 - k), -0.02 * (1 - k) + 0.105 * k + 0.04 * Math.sin(Math.PI * k), 0.03 * (1 - k) + 0.17 * k); q.G.scale.setScalar(1.15 + 1.75 * k); q.G.rotation.set(0.1, 0.5 * k * Math.sin(T * 0.9), -0.2 * (1 - k) - 0.55 * k)
  }

  // ───────── chi c'è attorno
  /** Due volte al secondo: ragazzini, scuola, pattuglia. */
  attorno(dt) {
    if ((this.occhio = (this.occhio ?? 0) - dt) > 0) return; this.occhio = 0.4; const G = this.gente, d = this.S.d, bimbi = (this.bimbi ??= []), classi = (this.classi ??= []); bimbi.length = classi.length = 0
    for (const n of G?.lista ?? []) if (n.vivo && n.bimbo && lontani(n, d) < 260) bimbi.push(n); for (const c of G?.scuole?.lista ?? []) if (c.tipo === 'bimbi' && c.maestro?.vivo) classi.push(c.maestro)
    for (const g of this.M.persone?.gruppi ?? []) for (const p of g.gente ?? []) if ((p.rif?.bambino || p.bambino) && p.rif?.stato !== 'via') { const x = p.rif?.x ?? p.x ?? p.p?.[0], z = p.rif?.z ?? p.z ?? p.p?.[1]; if (Number.isFinite(x) && Number.isFinite(z)) bimbi.push({ x, z }) }
    this.due = (G?.pattuglia?.due ?? []).filter((n) => n.vivo); this.unita = X0(this.X)
  }
  minori(p) { let l = Infinity; for (const n of this.bimbi ?? []) l = Math.min(l, lontani(n, p)); return l }
  scuola(p) { let l = Infinity; for (const n of this.classi ?? []) l = Math.min(l, lontani(n, p)); return l }
  /** La guardia più vicina a un punto, e se da lì lo vede: davanti a sé, senza muri o alberi in mezzo. */
  guardia(p) {
    let q = null; for (const n of [...this.due ?? [], ...this.unita ?? []]) { const l = lontani(n, p); if (!q || l < q.d) q = { n, d: l, x: n.x, z: n.z } } if (!q) return null; q.allerta = this.stelle > 0
    const yaw = q.n.yaw ?? q.n.verso; q.vede = q.d < 9 || q.d < 50 && (yaw == null || rivolto(yaw, q, p)); if (q.vede && q.d > 3) for (let i = 1.2; i < q.d - 1.2; i += 1.4) { const u = i / q.d, x = q.x + (p.x - q.x) * u, z = q.z + (p.z - q.z) * u; if (this.M.urto(x, z)) { q.vede = false; break } } return q
  }
  /** Qui si può fumare? null, o perché no. */
  sipuo() { const S = this.S, d = S.d, no = vietato({ minori: this.minori(d), scuola: this.scuola(d) }); return no ?? (S.giro.salita || S.giro.stacco || d.caduta || d.aria || this.H.dialogo || this.vita?.locanda.attiva || this.vita?.finale.attivo || this.X.gare?.attiva || this.X.gare?.griglia || this.X.giochi?.percorsi?.attiva || this.stelle > 0 ? 'altro' : null) }

  // ───────── comprare
  chiQui() { const d = this.S.d; if (this.fumata.attiva || this.tappa) return null; let m = null; for (const U of this.V) { const l = lontani(U.v, d); if (l < 6.5 && U.v.visibile && U.v.perche(this.mondoDi(U)) === null && (!m || l < lontani(m.v, d))) m = U } return m }
  mondoDi(U) { const d = this.S.d; const g = this.guardia(U.v); return { tu: { x: d.x, z: d.z, v: d.v, minori: this.minori(d), libero: !this.H.dialogo && !this.S.giro.salita && !this.fumata.attiva }, pattuglia: g && g.d < 120 ? g : null, minori: Math.min(this.minori(U.v), lontani(U.v, d) < 8 ? this.minori(d) : Infinity), scuola: this.scuola(U.v) } }
  parla(U) {
    if (this.tappa || !vivo.occupa('incontro', 1)) return false; this.H.incontri.smetti(); U.v.comincia(); this.prepara(); const d = this.S.d, s = Math.sin(d.rotta), c = -Math.cos(d.rotta), dx = U.v.x - d.x, dz = U.v.z - d.z, l = dx * -c + dz * s < 0 ? -1 : 1
    this.tappa = { U, t: 0, x: d.x + s * 0.66 - c * 0.66 * l, z: d.z + c * 0.66 + s * 0.66 * l, lato: l }; return true
  }
  /** Gli ultimi passi li fa lui: si mette di fianco alle punte degli sci, poi si parla. */
  accosta(dt) {
    const T = this.tappa, U = T.U, v = U.v, d = this.S.d; T.t += dt; d.trattieni = true; d.immune = Math.max(d.immune ?? 0, 1); if (!v.meta) v.meta = { x: T.x, z: T.z, v: 1.15 }; const arrivato = lontani(v, T) < 0.1 || T.t > 6; if (!arrivato) { v.cammina(dt); if (d.v > 3.5 || v.stato !== 'tratta') { this.tappa = null; vivo.lascia('incontro'); v.finisce(); v.meta = null } return }
    this.tappa = null; v.meta = null; v.v = 0; const x = (this.x = this.contesto(U)); U.C.senti(); this.H.apri(copione(v, this.caso), { v: U.C }, x, () => { this.H.filo.lascia('incontro'); this.finito() }); this.metti(U)
  }
  metti(U) { const { v, C } = U, d = this.S.d; C.x = v.x; C.z = v.z; C.rotta = Math.atan2(d.x - v.x, -(d.z - v.z)); C.gira = null }
  contesto(U) {
    const io = this, v = U.v; return { v, get monete() { return io.io.monete ?? 0 }, canne: this.B.canne, get perche() { return v.puoVendere({ monete: io.io.monete ?? 0, canne: io.B.canne }) }, esito: null, fatto: false,
      fa(che) { if (che === 'contratta') this.esito = v.contratta(); else if (che === 'rifiuta') v.rifiutato(); else if (che === 'scambio') io.scambia(U, this) } }
  }
  scambia(U, x) { if (!U.corpo) { this.paga(U, x); return } this.oggetti(); this.fumata.comincia(partituraScambio()); this.scambio = { U, x, t: 0 }; this.punti(U) }
  /** Dove si incontrano le mani: due punti fra voi, all'altezza della vita alta. */
  punti(U) { const d = this.S.d, v = U.v, s = Math.sin(d.rotta), c = -Math.cos(d.rotta), h = this.M.altezza(d.x, d.z), lx = (v.x - d.x), lz = (v.z - d.z), l = Math.hypot(lx, lz) || 1, a = lx / l, b = lz / l, dx = -c, dz = s, q = this.scambio; q.monete = V(d.x + a * 0.44 - dx * 0.14, h + 1.17, d.z + b * 0.44 - dz * 0.14); q.bustina = V(d.x + a * 0.45 + dx * 0.15, h + 1.19, d.z + b * 0.45 + dz * 0.15); void s }
  paga(U, x) { const p = U.v.venduto(); this.A.moneta?.(-p); this.B.canne++; x.fatto = true; vivo.manda('acquisto', { id: 'canna', prezzo: p }); this.suona('nota', 988, 0.08, 0.05); this.A.salva?.() }
  finito() { const T = this.tappa; this.tappa = null; if (this.fumata.ora?.nome === 'scambio') { this.fumata.azzera(); this.scambio = null } for (const U of this.V) { this.H.comparse = this.H.comparse.filter((C) => C !== U.C); if (U.v.stato === 'tratta') { U.v.finisce(); const p = U.v.posto; if (p) U.v.meta = { x: p.x, z: p.z, v: 0.75 } } U.C.guarda = null; U.C.senti() } void T }

  // ───────── fumare
  oggetti() {
    const tu = this.scena.tu; if (!this.o) { const o = (this.o = { canna: new Canna(), accendino: new Accendino(), scatoletta: scatoletta(), monete: monetine(), bustina: bustina(), guanti: null }); this.og = { canna: o.canna.gruppo, accendino: o.accendino.gruppo, scatoletta: o.scatoletta, monete: o.monete, bustina: o.bustina, guanti: null }; this.passaggio = {} }
    if (!this.og.guanti && tu.dita?.pronte) try { const m = tu.dita.pezzi?.[0]?.guanto; this.og.guanti = paioGuanti(Mano, m?.maglia?.material ?? m?.mat) } catch (e) { console.warn('[sballo] guanti in mano:', e.message); this.og.guanti = new THREE.Group() }
    for (const g of Object.values(this.og)) if (g && g.parent !== tu.gruppo) { g.visible = false; tu.gruppo.add(g); this.nuovi = true } if (this.nuovi) { this.nuovi = false; for (const g of Object.values(this.og)) if (g) compilaPrima(g)?.catch?.(() => {}) }
    if (tu.dita?.pronte && !this.prese) { this.prese = true; for (const n of ['spinello', 'accendino', 'bustina', 'monetine', 'scatoletta', 'paioGuanti']) tu.dita.posto(1, n) } if (!tu.viso) tu.viso = new VisoMio(tu)
  }
  prepara() { this.visioni.prepara() }
  /** Mani nude, bocca e oggetti pronti per la scheda grafica prima di mostrarli: altrimenti per un paio di secondi si vedrebbe una manica senza mano. */
  vesti() {
    const tu = this.scena.tu, D = tu.dita; if (this.pronto || this.vestendo || !D?.pronte || D.senza || !tu.atleta?.gruppo) return !!this.pronto; this.oggetti(); this.vestendo = true; const Y = tu.viso, prima = Y.pronto; if (!prima) Y.monta(); D.nude(true); const L = D.pezzi.flatMap((q) => [q.nuda.maglia, q.nuda.polsino]); D.nude(false)
    Promise.race([Promise.all([...L, ...(Y.teste ?? []), ...Object.values(this.og).filter(Boolean)].map((o) => Promise.resolve(compilaPrima(o)).catch(() => {}))), new Promise((r) => setTimeout(r, 4000))]).then(() => { this.pronto = true; this.vestendo = false }); return false
  }
  accendi() {
    if (this.fumata.attiva || !this.roba || this.S.d.v > PIANO || this.sipuo() !== null) return false; if (!this.vesti() && !this.scena.tu.dita?.senza) { this.fraPoco = 5; return true } this.fraPoco = 0; const mezza = this.B.mezza; this.oggetti(); this.prepara(); if (!mezza) { this.B.canne--; this.B.mezza = 5 } const n = this.B.mezza; this.inTutto = 5
    this.o.canna.nuova(); if (mezza) this.o.canna.consuma(1 - mezza / 5); this.fumata.comincia(partituraFumo({ tiri: n, caso: this.caso })); const Y = this.scena.tu.viso; Y.altrove = true; Y.comincia(); this.guantiNudi = false; this.A.salva?.(); this.piantaBastoni(); return true
  }
  /** In tasca, o via: due modi di smettere in fretta. */
  viaDiQui(come) { if (come === 'butta') { this.buttata = 30; if (this.passati) this.passati.buttata = true }
    const F = this.fumata; if (F.ora?.nome !== 'fuma') return; const accesa = this.o.canna.accesa, prima = F.stato.canna; if (prima !== 'mano' && prima !== 'labbra') { this.B.mezza = Math.max(this.B.mezza, 1) } else if (come === 'butta') this.B.mezza = 0
    if (come !== 'butta' && accesa) setTimeout(() => this.o.canna.spegni(), 350); F.comincia(partituraFretta(come, F.stato.nude)); F.stato.canna = prima ? 'mano' : null; F.stato.accendino = 0; F.stato.fiamma = 0; F.stato.scatoletta = 0; this.scena.tu.viso?.fai(null); if (!this.B.mezza && come !== 'butta') this.B.mezza = 0; this.suona('soffio', 900, 400, 0.18, 0.1); this.A.salva?.()
  }
  lascia() { const F = this.fumata, tu = this.scena.tu; if (F.ora?.nome === 'scambio') this.scambio = null; if (this.o) { if (F.stato.canna) this.o.canna.spegni(); for (const g of Object.values(this.og)) if (g) g.visible = false } F.azzera(); tu.dita?.nude?.(false); tu.zaino?.chiudi?.(); if (tu.viso) { tu.viso.finisce(); this.visoVia = 1 } }
  piantaBastoni() {
    const d = this.S.d, tu = this.scena.tu; this.pali?.removeFromParent(); this.pali = null; if (d.v > 0.8 || !tu.bastoni?.length) return; const G = (this.pali = new THREE.Group()), s = Math.sin(d.rotta), c = -Math.cos(d.rotta); tu.bastoni.forEach((b, i) => { const q = b.clone(), l = i ? 0.52 : -0.55, a = i ? 0.2 : 0.12, x = d.x + s * a - c * l, z = d.z + c * a + s * l; q.visible = true; q.scale.setScalar(1); q.position.set(x, this.M.altezza(x, z) + 1.04, z); q.quaternion.setFromUnitVectors(D.set(0, -1, 0), A.set(0.05 * (i ? 1 : -1), -1, 0.05).normalize()); G.add(q) }); this.M.scena.add(G); this.palo = { x: d.x, z: d.z }
  }

  /** I fatti della partitura: suoni, brace, fumo, tasche. */
  fatti(dt) {
    const F = this.fumata, o = this.o, tu = this.scena.tu, Y = tu.viso, B = this.B; if (!F.attiva) return; const nome = F.ora.nome
    for (const { che, dato } of F.passo(dt)) {
      if (che === 'nude') tu.dita.nude(!!dato); else if (che === 'cerniera') this.suona('soffio', dato ? 2600 : 4200, dato ? 4200 : 2600, 0.2, 0.05); else if (che === 'bocca' && nome === 'fuma') { Y?.fai(dato === 'apre' ? 'beve' : null); this.stringe = dato === 'stringe' } /* labbra appena dischiuse: «apre» è la bocca per un boccone; poi si chiudono sulla canna */
      else if (che === 'scatto') { this.scatto = this.t; this.suona('soffio', 5600, 3000, 0.045, 0.34); this.suona('nota', 2350, 0.025, 0.05); if (!dato) this.scintille() } else if (che === 'fiamma' && dato) this.suona('soffio', 420, 260, 1.5, 0.05)
      else if (che === 'accesa') o.canna.accendi(); else if (che === 'tiro' && nome === 'fuma') { B.mezza = Math.max(0, B.mezza - 1); if (this.sballo.tiro(dato.forza > 0.6 ? 1 : 0.8)) { this.poi = 14; B.fumate++ } this.boccata = dato.forza } else if (che === 'sbuffo') this.suona('soffio', 1500, 480, dato.dura * 0.95, 0.085, { q: 0.7, attacco: 0.22 })
      else if (che === 'tosse') { F.tosse = 0.75; for (const q of [0, 0.32]) this.suona('soffio', 1100, 380, 0.17, 0.2, { q: 0.9, quando: q }) } else if (che === 'cenere') { this.cade = 1; o.canna.cenere(0); this.grigio = 0; this.suona('nota', 1500, 0.015, 0.02) } else if (che === 'spenta') { o.canna.spegni(); this.suona('soffio', 3400, 1200, 0.3, 0.05) } else if (che === 'latta') this.suona('nota', dato ? 1760 : 1320, 0.05, 0.05)
      else if (che === 'monete' && dato === 'sua') { for (const q of [0, 0.05, 0.11]) this.suona('nota', 2093 + 500 * q * 10, 0.09, 0.045, q) } else if (che === 'bustina' && dato === 'mano') { this.passaggio.bustina = { t: 0, q: null }; if (this.scambio) this.paga(this.scambio.U, this.scambio.x); this.suona('soffio', 4600, 3200, 0.16, 0.08) } else if (che === 'canna' && dato === 'aria') this.lanciata()
      else if (che === 'finita') { this.scambio = null; for (const g of Object.values(this.og)) if (g && g !== this.volante?.g) g.visible = false; if (nome !== 'scambio') { Y?.finisce(); this.visoVia = 1; tu.dita?.nude?.(false); if (nome === 'fuma') this.A.salva?.() } }
    }
    if (!F.attiva) return; F.tosse = Math.max(0, (F.tosse ?? 0) - dt); const T = F.tiro
    if (nome === 'fuma' && o.canna.accesa) { const n = this.inTutto, fatti = n - B.mezza + (T ? T.u : 0); o.canna.consuma(Math.min(1, fatti / n)); o.canna.tira(T ? Math.sin(Math.PI * Math.min(1, T.u * 1.15)) ** 0.6 * T.forza : 0, dt); this.grigio = Math.min(1, (this.grigio ?? 0) + dt * (T ? 0.34 : 0.03)); o.canna.cenere(this.grigio); if (T && this.caso() < dt * 16) this.suona('soffio', 5200 + 1500 * this.caso(), 3600, 0.018, 0.035); if (T && !this.tirava) this.suona('soffio', 2300, 3300, T.a - T.da, 0.055, { q: 1.6, attacco: 0.3 }) } this.tirava = !!T
    o.canna.passo(this.t); o.scatoletta.userData.apri(this.latta = (this.latta ?? 0) + ((F.stato.latta ? 1 : 0) - (this.latta ?? 0)) * (1 - Math.exp(-dt * 12)))
    const f = (this.fuoco = (this.fuoco ?? 0) + ((F.stato.fiamma ? 1 : 0) - (this.fuoco ?? 0)) * (1 - Math.exp(-dt * 22))), w = this.vento(tu.gruppo.position); o.accendino.fiamma(f * (F.stato.accendino ? 1 : 0), this.t, w.x * 0.0012, w.z * 0.0012); o.accendino.gira(-14 * liscio(0, 0.09, this.t - (this.scatto ?? -9)))
  }
  lanciata() { const o = this.og.canna, d = this.S.d, tu = this.scena.tu; tu.gruppo.updateMatrixWorld(); o.getWorldPosition(A); this.M.scena.attach(o); this.volante = { g: o, t: 0, v: V(-Math.cos(d.rotta) * -2.6 + Math.sin(d.rotta) * d.v, 1.7, -Math.sin(d.rotta) * -2.6 - Math.cos(d.rotta) * d.v) } }

  /** Le labbra strette attorno al filtro, un po' in avanti; di più mentre tira. */
  labbra(dt) {
    const Y = this.scena.tu.viso, F = this.fumata, k = (this.kLabbra = (this.kLabbra ?? 0) + ((this.stringe && F.ora?.nome === 'fuma' ? 1 : 0) - (this.kLabbra ?? 0)) * (1 - Math.exp(-dt * 16))); if (!Y?.teste || k < 0.004) return
    const m = (i, x) => { const v = Y.v[i] + (x - Y.v[i]) * k; for (const o of Y.teste) o.morphTargetInfluences[i] = v }; m(MOSSE.apri, 0.085); m(MOSSE.stretta, F.tiro ? 0.85 : 0.6); Y.teste.bomba?.filtro(k, F.tiro)
  }
  // ───────── il fumo: segue il fiato, chi si muove e il vento
  vento(p) { const o = ARIA_VIVA.campo?.soffio?.(p.x, p.z, 1.5); return o ? (this.w ??= V()).set(o[0], o[1], o[2]) : (this.w ??= V()).set((ARIA_VIVA.x ?? 0.8) * 0.6, 0, (ARIA_VIVA.z ?? 0.5) * 0.6) }
  scintille() { const g = this.og.accendino; g.getWorldPosition(A); for (let i = 0; i < 7; i++) this.fumo.lancia(2, A.x, A.y + 0.07, A.z, (this.caso() - 0.5) * 1.3, 0.5 + this.caso(), (this.caso() - 0.5) * 1.3, 0.0016, 0.12 + 0.1 * this.caso(), 1, 0.7, 0.3) }
  sbuffa(dt) {
    const F = this.fumata, o = this.o, tu = this.scena.tu, d = this.S.d, f = this.fumo, c = this.caso, s = Math.sin(d.rotta), z = -Math.cos(d.rotta); f.vivi && this.trascina(dt); f.passo(dt); if (!o || !F.attiva || F.ora.nome === 'scambio') return
    if (o.canna.accesa && this.og.canna.visible) { this.og.canna.updateWorldMatrix(true, false); A.set(0, o.canna.cima, 0).applyMatrix4(this.og.canna.matrixWorld); const ogni = F.tiro ? 34 : 42; this.filoFumo = (this.filoFumo ?? 0) + dt * ogni; while (this.filoFumo > 1) { this.filoFumo--; const q = this.filoFumo / ogni /* nato fra un quadro e l'altro: un filo, non un grappolo */; f.lancia(0, A.x + s * d.v * 0.7 * q, A.y + 0.26 * q, A.z + z * d.v * 0.7 * q, s * d.v * 0.7 + (c() - 0.5) * 0.05, 0.22 + 0.1 * c(), z * d.v * 0.7 + (c() - 0.5) * 0.05, 0.007 + 0.006 * c(), 1.3 + 0.7 * c(), 0.60, 0.66, 0.76) } if (F.tiro || c() < dt * 2) if (c() < dt * 5) f.lancia(2, A.x, A.y, A.z, (c() - 0.5) * 0.3, 0.3, (c() - 0.5) * 0.3, 0.001, 0.3, 1, 0.45, 0.12) }
    if (this.cade) { this.cade = 0; for (let i = 0; i < 7; i++) f.lancia(0, A.x, A.y, A.z, s * d.v * 0.7 + (c() - 0.5) * 0.12, -0.5 - 0.3 * c(), z * d.v * 0.7 + (c() - 0.5) * 0.12, 0.0035, 0.7, 0.35, 0.35, 0.36) }
    const S = F.sbuffo; if (!S || !tu.viso?.labbra(B)) { this.anello = 0; return } tu.gruppo.localToWorld(B); D.set(0, 0.22, -1).applyQuaternion(tu.testa.getWorldQuaternion(QM)).normalize(); const forza = (S.come === 'nuvola' ? 0.9 : 1.55) * (1 - 0.55 * S.u) * (0.6 + 0.4 * S.forza)
    if (S.come === 'anelli') { const n = Math.floor(S.u * 3.4); if (this.anello !== n + 1 && n < 3) { this.anello = n + 1; const lato = A.crossVectors(D, SU).normalize().clone(), alto = V().crossVectors(lato, D); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = 0.018, u = Math.cos(a), w = Math.sin(a), k = 0.17; f.lancia(0, B.x + (lato.x * u + alto.x * w) * r, B.y + (lato.y * u + alto.y * w) * r, B.z + (lato.z * u + alto.z * w) * r, D.x * 1.1 + (lato.x * u + alto.x * w) * k + s * d.v * 0.9, D.y * 1.1 + (lato.y * u + alto.y * w) * k - 0.25, D.z * 1.1 + (lato.z * u + alto.z * w) * k + z * d.v * 0.9, 0.013, 2, 0.80, 0.84, 0.90) } } return }
    this.nube = (this.nube ?? 0) + dt * (S.come === 'nuvola' ? 58 : 46) * (1 - 0.4 * S.u); const largo = S.come === 'nuvola' ? 0.34 : 0.13; while (this.nube > 1) { this.nube--; const j = () => (c() - 0.5) * largo * forza, q = this.nube / 50; f.lancia(0, B.x + D.x * forza * q, B.y + D.y * forza * q, B.z + D.z * forza * q, D.x * forza + j() + s * d.v * 0.9, D.y * forza + j(), D.z * forza + j() + z * d.v * 0.9, (S.come === 'nuvola' ? 0.034 : 0.021) * (0.8 + 0.5 * c()), 1.5 + 0.9 * c(), 0.78, 0.82, 0.89) }
  }
  /** L'aria porta via il fumo: ogni batuffolo prende il vento a poco a poco. */
  trascina(dt) { const f = this.fumo, s = f.s, w = this.vento(this.scena.tu.gruppo.position); for (let i = 0; i < f.vivi; i++) { const k = i * 13; if (s[k + 6] <= 0 || s[k + 12] !== 0) continue; const e = 1 - s[k + 6] / s[k + 7], q = Math.min(1, e * 2.4) * dt; s[k] += w.x * q * 0.8; s[k + 1] += w.y * q * 0.5; s[k + 2] += w.z * q * 0.8 } }

  // ───────── i venditori, a ogni passo
  venditori(dt) {
    const d = this.S.d; for (const U of this.V) {
      const { v, C } = U, W = this.mondoDi(U), l = lontani(v, d); if (v.posto && l < 420) this.correggi(U, l); if (l > 1300 && v.stato === 'lavora' && v.posti.length > 1) { v.cambia(l); this.riparti(U) }
      for (const e of v.passo(dt, W)) this.succede(U, e, W); if (this.tappa?.U === U) this.accosta(dt); C.visibile = v.visibile; if (!v.visibile || l > 130) { U.lontano = true; continue } if (U.lontano) { U.lontano = false; this.riparti(U) }
      const a = this.palco.compagnia?.attori?.get(C.chi.id); if (a?.pronto && !U.corpo) U.corpo = new CorpoVenditore(a, C, this.M); const corpo = U.corpo, o = v.ora, tratta = v.stato === 'tratta', scambio = this.scambio?.U === U ? this.scambio : null
      // il corpo sta dove dice la testa, più il peso che passa da una gamba all'altra
      U.peso += dt; const p = U.peso, sta = v.stato === 'via' || v.stato === 'corre' || v.meta ? 0 : 1; U.sta = (U.sta ?? 1) + (sta - (U.sta ?? 1)) * (1 - Math.exp(-dt * 3)); const lato = U.sta * (0.034 * Math.sin(p * 0.37) + 0.026 * Math.sin(p * 0.83 + 1.3) * Math.sin(p * 0.21)), av = U.sta * 0.016 * Math.sin(p * 0.59 + 2)
      const verso = v.verso ?? (tratta || U.chiama || l < 5 && v.stato === 'lavora' && d.v < 2 ? Math.atan2(d.x - v.x, -(d.z - v.z)) : o && v.stato === 'lavora' ? v.rotta + 0.5 * Math.sin(p * 0.11) : C.rotta); C.rotta += limita(gira(C.rotta, verso) * (1 - Math.exp(-dt * 5)), -3.2 * dt, 3.2 * dt); C.gira = null; C.x = v.x - Math.cos(C.rotta) * lato + Math.sin(C.rotta) * av; C.z = v.z - Math.sin(C.rotta) * lato - Math.cos(C.rotta) * av; C.via = null; C.fa = 'fermo'; C.passetti = 0
      // dove guarda
      if (tratta) C.guarda = 'tu'; else { const arriva = l < 34 && l > 1 && d.v < 17 && v.stato === 'lavora' && Math.sin(p * 0.8) > -0.75; // chi arriva si guarda in faccia, con qualche occhiata attorno
        const [r, su] = v.stato === 'zitto' && W.pattuglia ? [Math.atan2(W.pattuglia.x - v.x, -(W.pattuglia.z - v.z)), 0] : U.chiama || arriva || l < 7 && d.v < 3 ? [Math.atan2(d.x - v.x, -(d.z - v.z)), 0] : v.sguardo, g = U.guarda, q = 1 - Math.exp(-dt * 6), X = v.x + Math.sin(r) * 6, Z = v.z - Math.cos(r) * 6; if (lontani(g, v) > 14) { g.x = X; g.z = Z } g.x += (X - g.x) * q; g.z += (Z - g.z) * q; const giu = this.M.altezza(g.x, g.z) - this.M.altezza(v.x, v.z), vero = arriva || U.chiama ? limita(M0(this.M, d) - M0(this.M, v), -0.35 * l, 0.35 * l) * 6 / Math.max(6, l) : 0; g.y += (1.62 + 6 * su - 0.35 - g.y) * q; g.alto = g.y; C.guarda = { x: g.x, z: g.z, y: g.y - giu + vero } } // sul pendio lo sguardo resta all'altezza di chi guarda, non segue la neve che sale
      // le mani
      let gesto = tratta ? (C.detto ? null : 'tasche') : v.stato === 'zitto' ? 'tasche' : v.stato === 'via' ? 'tasche' : v.stato === 'corre' ? null : o?.gesto ?? 'tasche'; const conosce = o?.conoscente && this.conoscente(U); if (o?.conoscente && !conosce) gesto = 'tasche'; if (U.chiama) gesto = U.chiama.t < 0 ? gesto : U.chiama.come === 'voce' ? null : U.chiama.come; if (scambio) gesto = scambio.t < 1.5 ? 'tascaDentro' : null
      const mia = MIEI.has(gesto); const fa = !gesto || mia || C.detto ? null : gesto; C.riposo = RIPOSI[fa] ? fa : null; if (fa && !C.riposo && U.fatto !== o) { U.fatto = o; C.fai(fa, 2.6) } /* fianchi e conserte sono riposi; orologio e testa grattata si fanno una volta */ if (corpo) { corpo.passo(dt, { gesto: mia ? gesto : null, v: v.v ?? 0, molla: o?.molla && v.stato === 'lavora' ? 1 : 0 }); if (o?.calcia && v.stato === 'lavora' && (U.calcio = (U.calcio ?? 0) - dt) < 0) { U.calcio = 0.8 + 1.4 * this.caso(); corpo.calcia() } corpo.sceso = corpo.giu; C.y = this.M.altezza(C.x, C.z) - corpo.giu; corpo.tiene.telefono = gesto === 'telefono' && corpo.mani[1].k > 0.6; this.daVicino(U, scambio, dt) }
      if (U.chiama) this.fischia(U, dt)
    }
  }
  riparti(U) { const { v, C } = U; C.x = v.x; C.z = v.z; C.rotta = v.rotta; if (U.corpo) for (const q of U.corpo.piedi) q.x = null }
  conoscente(U) { const L = this.gente?.lista ?? []; if (U.noto?.vivo && lontani(U.noto, U.v) < 40) return true; U.noto = L.find((n) => n.vivo && !n.bimbo && n.ruolo !== 'pattuglia' && lontani(n, U.v) < 30) ?? null; return !!U.noto }
  /** Quando ci si avvicina si sa di più: dove passa il sentiero di chi sale a piedi, con le famiglie, e che cosa c'è davvero per terra. Un posto che non va non si usa più. */
  correggi(U, l) {
    const p = U.v.posto, P = this.M.paese?.sentieri?.fatti?.get?.(p.c.n)?.via?.P ?? [], segno = P.length + (l < 130 ? 0.5 : 0); if (p.vero === segno) return; p.vero = segno
    if (P.every(([x, z]) => Math.hypot(x - p.x, z - p.z) > LONTANO.sentieri) && !this.M.urto(p.x, p.z) || U.v.posti.length < 3) return; p.brutto = true; U.v.cambia(999); this.riparti(U)
  }
  succede(U, e, W) {
    const { v, C } = U, l = v.l ?? 99, id = v.chi.id, di = (che, forza = true) => { const t = frase(id, che, this.caso); if (t && l < 22 && this.t - U.detta > 2) { U.detta = this.t; C.dice(t); this.voce(C, t, l, forza) } }
    if (e.tipo === 'chiama') U.chiama = { come: e.come, t: -e.ritardo, fatto: false }; else if (e.tipo === 'nasconde') { if (l < 12) di('nasconde') } else if (e.tipo === 'allontana') di(e.da === 'minori' ? 'minori' : 'via'); else if (e.tipo === 'scappa') di('scappa'); else if (e.tipo === 'interrotto') { if (this.mioD) { this.H.interrompi(); di(e.da === 'minori' ? 'minori' : 'nasconde') } if (e.da === 'pattuglia' && l < 10) v.guai() } else if (e.tipo === 'posto') this.riparti(U); void W
  }
  fischia(U, dt) {
    const q = U.chiama, { v, C } = U, l = v.l ?? 30, vicino = q.come === 'fischio' ? 1 / (1 + l / 26) : 1 / (1 + l / 9); q.t += dt; if (q.t > 0.42 && !q.fatto) { q.fatto = true; if (q.come === 'fischio') { const f = v.chi.id === 'larice' ? 1 : 1.18; this.suona('scivola', 1350 * f, 2150 * f, 0.16, 0.13 * vicino, 'sine'); this.suona('scivola', 2150 * f, 1500 * f, 0.26, 0.15 * vicino, 'sine', 0.24); this.suona('soffio', 2300, 1900, 0.42, 0.03 * vicino) } else { const t = frase(v.chi.id, v.m.comprate ? 'ritorna' : 'chiama', this.caso); if (q.come === 'voce' && l < 18) { C.dice(t); U.detta = this.t; this.voce(C, t, l) } } }
    if (q.t > (q.come === 'cenno' ? 1.7 : q.come === 'fischio' ? 0.95 : 2.4) || v.stato !== 'lavora') U.chiama = null
  }
  voce(C, testo, l) { const P = this.palco; if (P.voce?.accesa === false) return; P.H.dialogo || l > 24 || P.regia?.viaRadio?.(C.chi, testo, P.voce, 1.6 + testo.length / 15, false) }
  /** Lo scambio visto da lui: la destra prende le monete, la sinistra porge la bustina. */
  daVicino(U, q, dt) {
    const c = U.corpo; if (!q) { c.punta[0] = c.punta[1] = null; c.tiene.bustina = 0; if (c.tiene.monete && (U.incassa = (U.incassa ?? 1) - dt) < 0) c.tiene.monete = 0; return }
    q.t = this.fumata.ora?.nome === 'scambio' ? this.fumata.t : 9; const t = q.t, d = this.S.d, h = Math.atan2(d.x - U.v.x, -(d.z - U.v.z)); void h; U.incassa = 0.7
    c.punta[1] = { k: morbida((t - 1.05) / 0.7) * (1 - morbida((t - 2.35) / 0.6)), p: q.monete, d: [0.15, 0.1, 1], n: [0.1, 0.96, 0.05], dita: t > 2.2 ? 0.55 : 0.12 }; c.punta[0] = { k: morbida((t - 1.45) / 0.7) * (1 - morbida((t - 2.68) / 0.6)), p: q.bustina, d: [-0.2, 0.25, 0.95], n: [-0.9, 0.1, 0.2], dita: t > 2.56 ? 0.15 : 0.5 }; c.tiene.bustina = t > 0.85 && t < 2.55; c.tiene.monete = t >= 2.2
  }

  // ───────── la pattuglia
  /** Il fermo dei carabinieri (`fermo-scena.js`), se c'è: parole, esiti e sequestro sono suoi. */
  get fermo() { const F = fermoVero(this.X?.azione?.carabinieri); if (F && !this.legato) { this.legato = true; F.fonti?.push(() => ({ erba: this.grammi })) } return F }
  get grammi() { const F = this.fumata, inMano = F.ora?.nome === 'fuma' ? 1 : 0; return (this.B.canne + (this.B.mezza || inMano ? 1 : 0)) * GRAMMI }
  occhi(dt) {
    const d = this.S.d, q = this.guardia(d), F = this.fumata, fai = this.scambio ? 'compra' : F.ora?.nome === 'fuma' && this.o?.canna.accesa ? 'fuma' : null, P = this.sospetto, n = q?.n, fermo = this.fermo, loro = this.stelle > 0 || !!(fermo?.q || fermo?.attesa)
    if (fermo?.q) this.sballo.finisce(3) // davanti ai carabinieri passa tutto: niente mucche in cielo mentre ti parlano
    this.buttata = Math.max(0, (this.buttata ?? 0) - dt); if (q?.vede && fai) this.visto = { fai, t: 20 }; else if (this.visto && (this.visto.t -= dt) < 0) this.visto = null
    const nuova = loro ? null : P.passo(dt, q, fai); if (loro) P.azzera(); this.allarme = loro || P.fase !== 'niente'; if (n && P.fase === 'guarda' && this.due?.includes(n)) { n.guardaTe = Math.max(n.guardaTe ?? 0, 0.6); n.voltato = Math.max(n.voltato ?? 0, 0.5) }
    if (!nuova || !n) return
    if (nuova === 'guarda') { this.A.avviso?.('Ti stanno guardando', 'occhio', 1500); this.suona('nota', 392, 0.12, 0.05); for (const U of this.V) if ((U.v.l ?? 99) < 12 && U.v.stato !== 'corre') { const t = frase(U.v.chi.id, 'vedi', this.caso); U.C.dice(t); this.voce(U.C, t, U.v.l) } }
    else if (nuova === 'avvicina') { // da qui in poi è roba del fermo: io passo i fatti
      const f = Sospetto.fatti({ fai: this.visto?.fai ?? fai, vede: !!this.visto, canne: this.grammi / GRAMMI, buttata: this.buttata > 0 }); this.passati = f; if (this.mioD) this.H.interrompi('pattuglia'); for (const U of this.V) if ((U.v.l ?? 99) < 30) U.v.guai()
      if (fermo) fermo.ferma({ ...f, addosso: null /* la quantità la rilegge da «fonti» mentre ti parlano */, pattuglia: this.due?.includes(n) ? this.due : null }); else vivo.manda('reato', { tipo: 'erba', x: d.x, z: d.z, gravita: 0.5, quanta: f.addosso.erba, ...f }) // segnaposto finché il fermo non è su main
      P.azzera() }
  }
  svuota() { const B = this.B; if (this.roba) this.A.avviso?.('Sequestrata', 'occhio', 1800); B.canne = B.mezza = 0; this.lascia(); B.mezza = 0; this.A.salva?.() }
  arrestato() { if (this.fermo) this.lascia(); else this.svuota(); this.sballo.finisce(3); this.sospetto.azzera() }

  // ───────── a ogni passo di gioco
  passo(S, dt) {
    if (S !== this.S) { this.S = S; this.lascia(); this.sballo.azzera(); this.visioni.sgombra() } this.t += dt; const d = S.d, F = this.fumata; this.gente = this.X.gente ?? S.gente
    if (S.giro.salita) { if (F.attiva) this.lascia(); return } if (this.fraPoco > 0) { this.fraPoco -= dt; if (this.pronto) this.accendi() } else if (!this.pronto && (this.roba || this.tappa)) this.vesti(); this.attorno(dt); this.venditori(dt); this.ritocco(d); this.sballo.leggero = this.leggero
    if (F.attiva) {
      const solo = F.ora.nome === 'fuma', m = this.minori(d); if (d.caduta || d.aria) { if (solo && F.stato.canna === null && !this.o.canna.accesa) this.B.mezza = Math.max(this.B.mezza, 1); this.lascia() } else if (solo && (d.v > PIANO + 1.5 || m < REGOLE.minori || this.H.dialogo || this.vita?.locanda.attiva || this.vita?.aperto.attiva)) { if (m < REGOLE.minori) this.A.voce?.di?.('Ci sono dei bambini. La metto via', { forza: true }); this.viaDiQui('nascondi') } else if (!this.H.dialogo && this.scambio) this.lascia()
      if (this.scambio) { d.v = 0; d.trattieni = true } else if (F.attiva && d.v < 0.8 && !(S.m?.spinta > 0.3)) d.trattieni = true /* chi si è fermato a fumare non scivola via */
    }
    if (this.o) this.fatti(dt); if (this.visoVia) { const Y = this.scena.tu.viso; if (Y?.fermo) { Y.altrove = false; this.visoVia = 0 } } if (F.attiva || this.visoVia) { this.scena.tu.viso?.passo(dt); this.labbra(dt) } this.occhi(dt)
    if (this.pali && (!F.attiva || F.stato.bastoni === 0 && F.t > 1 || lontani(this.palo, d) > 1.2)) { this.pali.removeFromParent(); this.pali = null }
    // lo sballo
    const k = this.sballo.passo(dt), fermo = d.v < 0.6 || !!d.aria || !!d.caduta || !!d.scena; if (k > 0 || this.sballo.prima !== null) { const a = this.sballo.sterza(d.rotta, dt, fermo); if (a) svolta(d, a) } if (d.caduta && k > 0.3 && !this.caduto) { this.caduto = true; this.sballo.finisce(9) } else if (!d.caduta) this.caduto = false
    const v = this.sballo.vista(); if (k) d.rollio = (d.rollio ?? 0) + v.rollio; this.ovatta(v.ovatta); { const e = 1 - Math.exp(-dt / 1.6), m = (this.via ??= [Math.sin(d.rotta), -Math.cos(d.rotta)]); m[0] += (Math.sin(d.rotta) - m[0]) * e; m[1] += (-Math.cos(d.rotta) - m[1]) * e } if (k > 0.3 && (this.poi -= dt) < 0) this.apparizione(d, k); this.visto = v
    const E = this.E, su = F.ora?.nome === 'fuma' && F.t > 1; if (E.hidden === su) E.hidden = !su; if (su) E.classList.toggle('occhio', !!this.allarme)
  }
  ritocco(d) { const mia = d.ritocca; if (!mia || mia.sballo === this) return; const f = (d.ritocca = (p, q) => { const r = mia(p, q); return p.caduto ? r : this.fumata.posa(r) }); f.sballo = this }
  apparizione(d, k) {
    const L = this.visioni, coperto = Math.max(0, this.M.coperto?.(d.x, d.z) ?? 0), rif = Math.min(...this.M.case.map((c) => Math.hypot(c.p[0] - d.x, c.p[1] - d.z))), q = { bosco: coperto, prato: 1 - coperto, v: d.v, rifugio: 1 - liscio(25, 70, rif), cielo: 1 - 0.85 * coperto }; if (L.vive.length > 1 || !L.pronte.length) { this.poi = 1.5; return }
    const v = scegliVisione(L.pronte.filter((q) => !L.vive.some((a) => a.q.v === q)), q, L.viste, this.caso); if (!v) { this.poi = 2; return }
    const c = this.scena.c, w = c.getWorldDirection(A); if (v.spazio === 'terra' && w.x * this.via[0] + w.z * this.via[1] < 0.985 * Math.hypot(w.x, w.z) * Math.hypot(...this.via)) { this.poi = 0.15; return } /* a metà di una curva no: un attimo dopo sarebbe fuori quadro */ const io = { x: d.x, z: d.z, rotta: d.corsa ?? d.rotta, v: d.v }, p = posaInVista({ x: c.position.x, y: c.position.y, z: c.position.z, dir: [w.x, w.y, w.z], fov: c.fov, aspect: c.aspect }, io, v, { altezza: (x, z) => this.M.altezza(x, z), libero: (x, z) => !this.M.urto(x, z) }, this.caso); if (!p || v.spazio === 'terra' && this.gente?.lista?.some((n) => n.vivo && lontani(n, p) < 3.5)) { this.poi = 0.8; return } L.apri(v.id, p, io); for (const [j, f] of [523, 659, 784].entries()) this.suona('nota', f * 2, 0.5, 0.012 + 0.01 * k, j * 0.12); this.poi = 7 + 6 * this.caso()
  }

  // ───────── attorno al disegno
  prima(dt) {
    dt = Math.min(dt || 0.016, 0.05); const S = this.S, d = S?.d, tu = this.scena.tu, F = this.fumata, c = this.scena.c, k = this.sballo.k; if (!d) return null; tu.gruppo.updateMatrixWorld()
    if (F.attiva && this.og) { if (this.scambio) this.K0(tu); F.segui(tu, this.og); this.passa(dt) } if (this.volante) { const q = this.volante; q.t += dt; q.v.y -= 9.8 * dt; q.g.position.addScaledVector(q.v, dt); q.g.rotateX(dt * 14); if (q.t > 1.4 || q.g.position.y < this.M.altezza(q.g.position.x, q.g.position.z)) { q.g.visible = false; tu.gruppo.add(q.g); this.volante = null } }
    if (F.attiva || this.fumo.vivi) this.sbuffa(dt); if (this.visioni.coda.length || this.visioni.lavoro) this.visioni.lavora(2.5, (o) => { o.visible = true; compilaPrima(o)?.catch?.(() => {}); o.visible = false }); if (this.visioni.vive.length) this.visioni.passo(dt, { x: d.x, z: d.z, rotta: d.corsa ?? d.rotta, v: d.v, dx: Math.sin(d.rotta) * d.v * dt, dz: -Math.cos(d.rotta) * d.v * dt }, k)
    if (k > 0.001 && this.visto?.campo) { const era = c.fov; c.fov += this.visto.campo; c.updateProjectionMatrix(); return era } return null
  }
  /** Il punto dello scambio, nello spazio di chi compra. */
  K0(tu) { const q = this.scambio; this.fumata.K.punto = (i) => tu.gruppo.worldToLocal((this.pq ??= [V(), V()])[i].copy(i ? q.bustina : q.monete)) }
  /** Una cosa che cambia mano non salta: scivola per un attimo fra le due prese. */
  passa(dt) { const P = this.passaggio.bustina, g = this.og.bustina, U = this.scambio?.U; if (!P || !g.visible) return; if (!P.q) { const s = U?.corpo?.cose.bustina; if (!s) { this.passaggio.bustina = null; return } s.updateWorldMatrix(true, false); g.parent.updateWorldMatrix(true, false); const m = new THREE.Matrix4().copy(g.parent.matrixWorld).invert().multiply(s.matrixWorld); P.p = V(); P.q = new THREE.Quaternion(); m.decompose(P.p, P.q, V()) } P.t += dt; const u = morbida(P.t / 0.2); g.position.lerpVectors(P.p, A.copy(g.position), u); g.quaternion.copy(QM.copy(P.q).slerp(g.quaternion, u)); if (u >= 1) this.passaggio.bustina = null }
  dopo(era) { const c = this.scena.c, k = this.sballo.k; if (era !== null) { c.fov = era; c.updateProjectionMatrix() } if (k > 0.004 && !this.S?.giro?.salita && this.S?.fase !== 'pausa' && !this.vita?.aperto.attiva) this.vista(k) }
  /** La vista dello sballo: una passata sola sopra il fotogramma già fatto. Onde lente, colori pieni, bordi che respirano, luci morbide. */
  vista(k) {
    const r = this.scena.r, L = r.getDrawingBufferSize(this.misura ??= new THREE.Vector2()); let q = this.lente
    if (!q || q.w !== L.x || q.h !== L.y) { q?.t.dispose(); const t = new THREE.FramebufferTexture(L.x, L.y); t.minFilter = t.magFilter = THREE.LinearFilter; if (!q) { const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uT: { value: null }, uM: { value: new THREE.Vector2() }, uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: LENTE }), s = new THREE.Scene(), o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.frustumCulled = false; s.add(o); q = this.lente = { m, s, c: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) } } Object.assign(q, { t, w: L.x, h: L.y }); q.m.uniforms.uT.value = t; q.m.uniforms.uM.value.copy(L) }
    const v = this.visto ?? this.sballo.vista(), u = q.m.uniforms; u.uA.value.set(k, v.respiro, v.colore, v.morbido); u.uB.value.set(v.ora, v.tinta); r.setRenderTarget(null); r.copyFramebufferToTexture(q.t); const auto = r.autoClear, om = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = false; r.render(q.s, q.c); r.autoClear = auto; r.shadowMap.autoUpdate = om
  }

  // ───────── suoni e tasti
  /** Sintetici, finché non arrivano le registrazioni della chat audio. */
  suona(che, ...q) { try { const g = this.vita?.gioco; if (che === 'nota') this.A.suono?.nota?.(...q); else g?.[che]?.(...q) } catch (e) { console.warn('[sballo] suono', e.message) } }
  ovatta(k) {
    const s = this.A.suono; if (!s?.c || !s.insieme) return; if (!this.filtro) { if (!k) return; const f = (this.filtro = s.c.createBiquadFilter()); f.type = 'lowpass'; f.Q.value = 0.4; f.frequency.value = 20000; try { s.insieme.disconnect(s.fine) } catch { this.filtro = null; return } s.insieme.connect(f); f.connect(s.fine) } if (Math.abs((this.ovattato ?? 0) - k) < 0.01) return; this.ovattato = k; this.filtro.frequency.setTargetAtTime(20000 * (1300 / 20000) ** k, s.c.currentTime, 0.4)
  }
  tasti() {
    document.head.append(Object.assign(document.createElement('style'), { textContent: STILE })); const E = (this.E = Object.assign(document.createElement('div'), { id: 'fumoTasti', hidden: true })); const segno = (k) => { try { return this.X.inGiro.comandi.segno(k) ?? '' } catch { return '' } }
    for (const [nome, che, tasto] of [['Metti via', 'nascondi', 'zaino'], ['Butta', 'butta', 'usa']]) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${nome}</span>${segno(tasto)}`; b.onclick = (e) => { e.stopPropagation(); this.viaDiQui(che) }; E.append(b) } (document.getElementById('sci') ?? document.body).append(E)
  }
}
const QM = new THREE.Quaternion(), SU = V(0, 1, 0), MIEI = new Set(['tasche', 'telefono', 'soffiaMani', 'fischio', 'cenno', 'tascaDentro'])
const M0 = (M, p) => M.altezza(p.x, p.z), X0 = (X) => { const C = X.azione?.carabinieri?.caccia ?? X.azione?.carabinieri?.forza?.caccia; return C?.stelle ? C.unita.filter((u) => u.tipo === 'sci') : [] }
const LENTE = `varying vec2 v; uniform sampler2D uT; uniform vec2 uM,uB; uniform vec4 uA;
float onda(vec2 p,float t){ return sin(p.x*5.1+t*.83)+sin(p.y*4.3-t*.61+p.x*2.2)+sin((p.x+p.y)*3.1+t*.47); }
vec3 giro(vec3 c,float a){ vec3 k=vec3(.57735); float s=sin(a),q=cos(a); return c*q+cross(k,c)*s+k*dot(k,c)*(1.-q); }
void main(){
  float k=uA.x, t=uB.x; vec2 c=v-.5; float asp=uM.x/uM.y, r=length(vec2(c.x*min(asp,1.6),c.y))*1.25, bordo=smoothstep(.16,.86,r);
  vec2 p=vec2(c.x*asp,c.y); vec2 d=vec2(onda(p,t),onda(p.yx+7.,t*1.07))*.0030*uA.y*(.35+1.4*bordo); d-=c*(.010+.012*sin(t*.62))*uA.y*bordo;
  vec2 u=clamp(v+d,.001,.999), sp=normalize(c+1e-4)*bordo*.0032*k;
  vec3 a=vec3(texture2D(uT,u+sp).r,texture2D(uT,u).g,texture2D(uT,u-sp).b), h=vec3(0.); float w=0.;
  for(int i=0;i<12;i++){ float f=float(i), an=f*2.39996, q=sqrt((f+.5)/12.); vec3 s=texture2D(uT,clamp(u+vec2(cos(an)/asp,sin(an))*q*(.010+.020*bordo),.001,.999)).rgb; h+=s; w+=1.; } h/=w;
  a=mix(a,h,bordo*.62*uA.w); vec3 luce=max(h-.55,0.); a+=luce*luce*.75*uA.w*(1.-a);                       /* le luci si sciolgono, senza bruciare la neve */
  float g=dot(a,vec3(.299,.587,.114)); vec3 e=mix(vec3(g),a,1.+.75*uA.z); e=giro(e,uB.y*.42+bordo*.34*uA.z*sin(t*.37));
  vec3 velo=.5+.5*cos(6.2832*(vec3(.02,.36,.66)+r*.55-t*.045)); e=mix(e,e*(.70+.62*velo),(.10+.42*bordo)*uA.z); e=mix(e,smoothstep(vec3(-.06),vec3(1.04),e),.35*k);
  gl_FragColor=vec4(clamp(e,0.,1.),1.); }`

let mia = null
/** A ogni quadro nel mondo aperto, dopo gli incontri. */
export function sballa(S, dt, A, scena, io) { if (S.demo || S.passi || !S.giro || !S.R?.extra?.vivi?.H?.S || !dentro()) return null; mia ??= new Sballata(S, A, scena, io); mia.passo(S, dt); return mia }
/** Per le prove e per le impostazioni. */
export const sballata = () => mia
export { VISIONI }
