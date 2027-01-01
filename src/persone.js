// Le persone del mondo aperto: chi c'è, con quanto dettaglio, cosa fa e come reagisce. Contratto in MONDO_VIVO.md («Persone»).
// Un gruppo = una festa o una terrazza. Ogni persona ha una riga nella texture delle ossa; i livelli di dettaglio si danno il cambio sfumando.
import { inAnticipo, piuUrgente, tetto, LONTANO, IN_VOLO } from './turno-cucito.js'
import { accogli, invita, tornaAlPosto } from './saluto-arrivo.js'
import { rientroTavola } from './posate-rientro.js'
import * as Prossimo from './prossimita.js'
import { accendi as sentePericolo } from './pericolo.js'
import { calza } from './scarpe-passo.js'
import { posaSci } from './sci-spalla.js'
import { posaCoperta } from './gesto-coperta.js'
import { ARIA_VIVA } from './spruzzi.js'
import { Caduta } from './cadere.js'
import { accanto, sostiene } from './soccorso-vicino.js'
import { rialzati } from './rialzarsi.js'
import { AlRiparo, posataSulTavolo, preparaGiubbotto } from './al-riparo.js'
import { labbra } from './labbra-voce.js'
import * as THREE from 'three'
import { calzaLana } from './figure-forme.js'
import * as K from './persone-corpo.js'
import { cuciFuori } from './sarto-fuori.js'
import { cambiaInsieme, siDisegna } from './guardia.js'
import { soloChiSiVede } from './folla-corta.js'
import { Posa, manda, spegni } from './persone-ossa.js'
import { vesti, tinteggia, dado, scoperta } from './persone-guardaroba.js'
import { fotoRicordo } from './foto-ricordo.js'
import { adesso, pensa, rifinisci, strada, passetti } from './intenzioni.js'
import './sci-grappa.js'
import { giretto } from './giretti.js'
import { LanciNeve } from './neve-npc.js'
import { OrmeGente } from './orme-gente.js'
import { serviBoccone } from './boccone-tavola.js'
import { gestoTavola } from './gesto-tavola.js'
import { velocitaArrivo } from './partenze-corsa.js'
import { traLaGente, addosso, sceglieVia } from './passo-gente.js'
import { gestoSorso, correggiPresaSorso } from './gesto-sorso.js'
import { Corpo, AZIONI, B, liscio, vaga } from './movimenti.js'
import { Cose, Schizzi, Fumo } from './persone-cose.js'
import { Sfuse } from './sfuse.js'
import { battito } from './schlager.js'
import { NATURA } from './natura.js'
import { vivo } from './vivo.js'
import { materiaGente } from './attrezzi-gente.js'

/** g.fasce: [d0, d1, d2] più corte per un gruppo che si vede poco, come chi sta dietro i vetri di un'auto (gente-ferma.js). */
const OVUNQUE = [1e9, 1e9, 1e9]
/**
 * Quanto dettaglio, per livello: un solo aspetto per tutti, cambia la finezza. Tutti i numeri stanno qui.
 *   vicini, medi       quante persone col corpo intero (volto, dita, pieghe) e col corpo medio
 *   d0 … d3            fin dove arrivano i quattro corpi (m); oltre d3 il gruppo si spegne
 *   ogni               secondi fra due pose, per corpo
 *   ombre, cose        fin dove le persone fanno ombra e tengono in mano le cose (0 = mai)
 *   casco, caschi      fin dove caschi e occhiali sono quelli fini (m), e le due finezze di src/caschi.js (0 tutto, 2 poco)
 *   tessuto, maschere, pelli   lato delle trame; con tessuto 2048 si scaricano le stoffe grandi (public/gente/alta), solo sui computer
 *   filo               anisotropia; folla = persone in più a ballare dove c'è posto; ms = millesimi per quadro per cucire i corpi
 */
export const QUALITA = {
  leggera: { vicini: 2, medi: 7, d0: 4, d1: 11, d2: 30, d3: 240, ogni: [0, .031, .06, .2], ombre: 0, cose: 13, casco: 0, caschi: [2, 2], tessuto: 512, maschere: 512, pelli: 512, filo: 2, folla: 0, ms: 2 },
  media: { vicini: 4, medi: 12, d0: 5.5, d1: 15, d2: 42, d3: 320, ogni: [0, .025, .05, .14], ombre: 18, cose: 18, casco: 2.5, caschi: [1, 2], tessuto: 1024, maschere: 512, pelli: 1024, filo: 4, folla: 0, ms: 2.5 },
  alta: { vicini: 7, medi: 16, d0: 7.5, d1: 20, d2: 52, d3: 380, ogni: [0, .022, .04, .1], ombre: 26, cose: 24, casco: 4, caschi: [1, 2], tessuto: 1024, maschere: 512, pelli: 1024, filo: 4, folla: 0, ms: 2.5 },
  ultra: { vicini: 26, medi: 60, d0: 24, d1: 60, d2: 140, d3: 650, ogni: [0, 0, .02, .05], ombre: 80, cose: 70, casco: 9, caschi: [0, 1], tessuto: 2048, maschere: 1024, pelli: 1024, filo: 16, folla: 14, ms: 5 },
}
/** Il livello scelto dal gioco (src/qualita.js, se c'è), altrimenti quello che la macchina sembra reggere. */
import { qualita as SCELTA } from './qualita.js'
import { fascia, ombraCorta, VISTA } from './ordine-triangoli.js'
import { passoVisi, propone } from './visi-vicini.js'
import { genteNelCampo, pallaDelGruppo, pallaDi } from './gente-campo.js'
import * as Urto from './scontro-festa.js'
import * as Piedi from './panico-piedi.js'
export function livelloDi() {
  if (QUALITA[globalThis.__gente]) return globalThis.__gente   // le prove lo impongono
  const g = SCELTA?.ora?.gente; if (g && (typeof g === 'object' || QUALITA[g])) return g; const n = SCELTA?.nome; if (QUALITA[n]) return n
  const nuclei = navigator.hardwareConcurrency ?? 4, mem = navigator.deviceMemory ?? 4, dito = matchMedia('(pointer: coarse)').matches
  return dito ? (nuclei >= 8 && mem >= 8 ? 'alta' : nuclei >= 6 && mem >= 4 ? 'media' : 'leggera') : nuclei >= 8 && mem >= 8 ? 'ultra' : 'alta'
}
const NIENTE = {}
const LIV = 215 * 4, PI = Math.PI, M = new THREE.Matrix4(), I4 = new THREE.Matrix4(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), VA = { x: 0, y: 0, z: 0 }, VB = { x: 0, y: 0, z: 0 }, COLPO = { rif: null, t: 0, x: 0, y: 0, z: 0 }, HERO = { x: 0, y: 0, z: 0 }
const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), respiro = () => new Promise((r) => setTimeout(r, 0))
let contaId = 1

/** Il coro fa «hey!» sull'ultimo colpo delle battute pari del ritornello (vedi schlager.js). */
export const eHey = (b) => { const n = Math.floor(b), q = Math.floor(n / 4) % 16; return q >= 8 && q % 2 === 1 && ((n % 4) + 4) % 4 === 3 }
export const eCoro = (b) => Math.floor(b / 4) % 16 >= 8

/** Un percorso a passo d'uomo: punti [x, z], angoli arrotondati, misurato in metri. */
export class Via {
  constructor(punti, chiusa = true, curva = .45) {
    const n = punti.length, q = [], L = [0]; for (let i = 0; i < n; i++) { const [x, z] = punti[i]; if (!chiusa && (i === 0 || i === n - 1)) { q.push([x, z]); continue } const [ax, az] = punti[(i + n - 1) % n], [bx, bz] = punti[(i + 1) % n], da = Math.hypot(ax - x, az - z), db = Math.hypot(bx - x, bz - z), ka = Math.min(curva, da * .45) / da, kb = Math.min(curva, db * .45) / db; for (let k = 0; k <= 6; k++) { const t = k / 6, u = (1 - t) * (1 - t), w = t * t, v = 2 * t * (1 - t); q.push([(x + (ax - x) * ka) * u + x * v + (x + (bx - x) * kb) * w, (z + (az - z) * ka) * u + z * v + (z + (bz - z) * kb) * w]) } }
    if (chiusa) q.push(q[0]); for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); this.lunga = L[L.length - 1]; this.chiusa = chiusa; this.n = Math.max(8, Math.ceil(this.lunga / .15)); this.p = new Float32Array((this.n + 1) * 2)
    for (let i = 0, j = 0; i <= this.n; i++) { const d = i / this.n * this.lunga; while (j < L.length - 2 && L[j + 1] < d) j++; const k = (d - L[j]) / (L[j + 1] - L[j] || 1); this.p[i * 2] = q[j][0] + (q[j + 1][0] - q[j][0]) * k; this.p[i * 2 + 1] = q[j][1] + (q[j + 1][1] - q[j][1]) * k }
  }
  /** Scrive in o x, z e la direzione g alla distanza s. */
  a(s, o) { const L = this.lunga; s = this.chiusa ? ((s % L) + L) % L : Math.min(L, Math.max(0, s)); const u = s / L * this.n, i = Math.min(this.n - 1, u | 0), k = u - i, p = this.p, dx = p[i * 2 + 2] - p[i * 2], dz = p[i * 2 + 3] - p[i * 2 + 1]; o.x = p[i * 2] + dx * k; o.z = p[i * 2 + 1] + dz * k; o.g = Math.atan2(dx, dz); return o }
}
const QUI = { x: 0, z: 0, g: 0 }, POSTO = {}

/** I campi che la scheda di una persona può avere, già tutti pronti: così le schede hanno la stessa forma e leggerle costa meno. */
const SCHEDA = Object.fromEntries('tavolo libere apre sul vetro x0 y0 z0 dx dz giu davanti quota centro panca fasePasto ora punto fase catena vicini alto bevi tiene obiettivo vicino mani saluto meta primo h su asse u tieneSci'.split(' ').map((k) => [k, undefined]))
export class Persona {
  constructor(gruppo, d, seme) {
    this.gruppo = gruppo; this.d = d; this.seme = seme; this.spec = d.mestiere ? d.mestiere(seme) : preparaGiubbotto(vesti(d.tipo, seme, d), seme, d); this.riga = -1; this.liv = 3; this.prima = 3; this.mix = 1; this.maglie = [null, null]; this.resto = Math.random() * .1; this.dist = 1e9; this.davanti = true
    this.corpo = new Corpo(new Posa(this.spec.forma, this.spec.scala * (d.scala ?? 1)), seme, d.energia ?? .35 + .6 * ((seme * 7919 % 97) / 97)); const c = this.corpo; c.x = d.x; c.y = d.y ?? 0; c.z = d.z; c.giro = d.giro ?? 0; c.suolo = (x, z) => gruppo.suolo(x, z, this)
    calza(c, this.spec, gruppo)
    this.corpo.posa.brina = !this.spec.nudo && ['sciatore', 'sciatrice', 'maestro', 'montanaro'].includes(d.tipo) && seme % 3 === 0 ? .30 + .35 * ((seme * 13 % 11) / 11) : 0; this.m = { b: 0, coro: false, hey: false, fa: d.fa2, bicchiere: -1, ...SCHEDA, ...d.m }; this.m.libere ??= !d.recita && this.m.bicchiere < 0 && !(d.cose ?? []).some(([l]) => l !== 'T'); this.rif = { id: contaId++, x: 0, y: 0, z: 0, r: .32, alto: 1.7, bambino: this.spec.bambino, stato: 'festa', rifugio: gruppo.nome }
    this.t = (seme * 37 % 100); this.mente = this.cerchio = this.duetto = this.vicini_ = null; this.strada_ = this.vuole_ = this.con_ = this.ultimo_ = this.dove_ = null; this.giri_ = undefined; this.va_ = 0; this.vero = this.piegato = this.fila = 0; this.benvenuto = null; /* le usa versoPunto: dichiarate qui, le schede restano tutte della stessa forma */ this.fa_ = d.fa; this.saluta = 0; this.riposoSaluto = 0; this.allarme = null; this.pieno = .55 + .45 * ((seme * 31 % 17) / 17); this.cose = []; this.s = d.s ?? 0; this.fermo = 0; this.vista = false; this.rientra = 0; if (d.via) { d.via.a(this.s, QUI); c.x = QUI.x; c.z = QUI.z; c.giro = QUI.g; c.y = c.suolo(c.x, c.z) }
  }
  /** Rimette la persona al suo posto, come se niente fosse. */
  aCasa() { const { corpo: c, d } = this; this.gruppo.capo.sfuse.portaAddosso(this); this.m.f = 0; c.leva = c.cade = null; if (d.via) { d.via.a(this.s, QUI); c.x = QUI.x; c.z = QUI.z } else if (Math.hypot(c.x - d.x, c.z - d.z) < 1) this.rientra = 1.2; else { c.x = d.x; c.y = d.y ?? 0; c.z = d.z; c.giro = d.giro ?? 0; c.nuovo = true } c.vx = c.vz = 0; c.posa.piega = c.posa.lato = 0; c.crollo = 0; c.alza = 0; this.rif.stato = 'festa'; this.allarme = null; this.fis = null; this.ritorno = false; if (this.fuga?.riparo) this.fuga.riparo.presi = 0; this.meta = this.amico = this.fuga = this.tiene = this.compagno = null; this.zoppo = false; for (const q of this.cose) { q.via = !!q.persa; if (q.sfusa) { this.gruppo.capo.sfuse.togli(q.sfusa); q.sfusa = null } } }
}

export class Gruppo {
  /** G: Object3D di riferimento. gente: [{ tipo, x, z, y, giro, fa, fa2, m, cose: [[lato, tipo]], via, v, s, soste }]. */
  constructor(persone, { G, nome, gente, suolo = () => 0, ostacoli = [], uscita = null, musica = false, seme = 1, scene = null, piani = null }) {
    Object.assign(this, { capo: persone, G, nome, dati: gente, suolo, ostacoli, uscita, musica, seme, scene, piani }); this.gente = []; this.pronto = false; this.monta = false; this.maglia = [null, null, null, null]; this.calma = 1e9; this.allegria = 1; this.via = false; this.loc = new THREE.Vector3(); this.eroe = new THREE.Vector3(); this.visto = 0; this.inv = new THREE.Matrix4()
  }
  get spaventati() { return this.calma < 26 }
  async attiva() {
    if (this.monta || this.pronto) return; this.monta = true; const C = this.capo
    try {
      await K.carica(); if (this.via) return
      while (C.righe.length < this.dati.length) { if (!C.libera(this)) { this.monta = false; return } }
      let t0 = performance.now(); const fiato = async () => { if (performance.now() - t0 > C.pezzo) { await respiro(); t0 = performance.now() } }
      for (let i = 0; i < this.dati.length; i++) { const p = new Persona(this, this.dati[i], this.dati[i].seme ?? this.seme * 131 + i * 17 + 3); p.riga = C.righe.pop(); tinteggia(p.spec, p.riga); spegni(p.riga); C.riparo.nasce(p); this.gente.push(p); await fiato(); if (this.via) return this.spegni() }
      for (const p of this.gente) { const m = p.m; if (p.d.davanti !== undefined) m.davanti = this.gente[p.d.davanti].corpo; if (p.d.vicini) m.vicini = p.d.vicini.map((k) => (k === null ? null : this.gente[k].corpo)); if (p.d.vicino !== undefined) m.vicino = this.gente[p.d.vicino].corpo }
      const tutti = this.gente.map((p) => ({ ...p.spec, riga: p.riga }))
      for (const l of [3, 2]) { const g = cuciFuori(tutti, l); let r; while (!(r = g.next()).done) await (r.value ?? fiato()); if (this.via) { r.value.dispose(); return this.spegni() } const o = new THREE.Mesh(r.value, C.mat.m); o.customDepthMaterial = C.mat.d; genteNelCampo(o, pallaDelGruppo(this), () => C.mondo); o.receiveShadow = l === 2; o.userData.condivisa = true; o.visible = false; this.maglia[l] = o; this.G.add(o); await respiro() }
      await K.caricaTrame()
      { // berretti, zaini, occhiali e boccali: ogni forma nuova si modella adesso, un pezzo per volta. Presi tutti insieme dalle vasche fermavano il gioco anche un secondo
        const tipi = new Set(this.scene?.serve ?? []); for (const p of this.gente) { if (p.spec.lana) tipi.add(lanaDi(p)); for (const [t] of orpelliDi(p)) tipi.add(t); for (const [lato, t] of p.d.cose ?? []) if (lato !== 'T' || !t.startsWith('casco') || p.spec.casco) tipi.add(t) }
        for (const t of tipi) { const g = C.cose.vascaPiano(t); while (!g.next().done) await fiato() /* a tempo, non a passi: un berretto ha una settantina di passi corti, e a quattro fotogrammi al secondo ognuno poteva costarne uno intero */; await fiato(); if (this.via) return this.spegni() }
      }
      for (const p of this.gente) { if (p.spec.lana) { const l = lanaDi(p), h = C.cose.prendi(l); if (h) p.cose.push({ h, lato: 'T', tipo: l }) } orpelli(p) } for (const p of this.gente) for (const [lato, tipo, dopo] of p.d.cose ?? []) { if (lato === 'T' && tipo.startsWith('casco') && !p.spec.casco) continue; const h = C.cose.prendi(tipo); if (h) p.cose.push({ h, lato, tipo, dopo }); if (h?.v.calza) { C.cose.calza(h, p, p.capo ??= misuraCapo(p.spec.forma)); await fiato() } } this.scene?.nasce?.(this, C); for (const p of this.gente) C.sfuse?.portaAddosso(p); this.pronto = true
    } catch (e) { console.warn('[persone]', e) } finally { this.monta = false }
  }
  spegni() { for (const p of this.gente) { for (const l of [0, 1]) if (p.maglie[l]) { this.G.remove(p.maglie[l]); p.maglie[l].geometry.dispose() } for (const q of p.cose) this.capo.cose.lascia(q.h); if (p.riga >= 0) { spegni(p.riga); this.capo.righe.push(p.riga) } } this.capo.dopoSpegni(this); this.gente.length = 0; for (const l of [2, 3]) if (this.maglia[l]) { this.G.remove(this.maglia[l]); this.maglia[l].geometry.dispose(); this.maglia[l] = null } this.scene?.muore?.(this, this.capo); this.pronto = false; this.via = false }
}

/** Quanto sta sopra l'osso il centro della testa, e quanto è grande rispetto a quella del modello (bambini e donne l'hanno diversa). */
/** Quanto è largo e profondo il busto rispetto a quello del modello, per gli zaini. */
export function misuraSchiena(f) { const o = K.scheletro(f), i = K.INDICE.Spine2 * 3, r = K.RIPOSO[K.INDICE.Spine2], q = [.15, 1.32, r[2]], z = [0, 1.30, -.12]; K.deforma(q, f); K.deforma(z, f); return [q[0] / .15, (z[2] - o[i + 2]) / (-.12 - r[2])] }
const LANA_VERA = /^(berretto|mascherina|fascia|colbacco|tirolese|corna)\d/ // i berretti seguono il cranio di chi li porta: src/figure-forme.js
export function misuraCapo(f) { const o = K.scheletro(f), q = [0, 1.702, .018], r = [.085, 1.70, .018]; K.deforma(q, f); K.deforma(r, f); const k = Math.max(.965, r[0] / .085); if (f.donna && f.tratti?.ricetta?.di === 'donne') q[1] += .004 /* teste vere: la misura segue le sopracciglia, che sono più lontane dalla cima; senza questi millimetri lo chignon esce dalla fascia */; return [q[1] - o[K.INDICE.Head * 3 + 1], k] }
/** Mascherina alzata sul berretto e occhiali da sole: li ha chi viene dalle piste, non tutti. Coppie [tipo, dove]. */
function orpelliDi(p) {
  const { d, spec, seme } = p, L = [], ha = (n) => spec.capi.some((c) => c.n === n); if (d.recita || spec.bambino || spec.casco || spec.cappello === 'fascia' && seme % 2 || (d.cose ?? []).some((c) => c[1] === 'cuffie') || ha('marmotta') || d.fa === 'dorme' || d.fa === 'male') return L
  if (spec.cappello === 'berretto' && /^berretto[0-79]$/.test(spec.lana) && seme % 4 === 0) L.push(['mascherina' + spec.lana.slice(8), 'T']); else if (seme % 5 === 1) L.push(['sole' + (seme >> 1) % 4, 'T'])
  if (['sciatore', 'sciatrice', 'maestro', 'montanaro'].includes(spec.tipo) && ['sta', 'parla', 'fuma', 'cammina'].includes(d.fa) && !ha('cappuccio') && seme % 5 < 2) L.push(['zaino' + (seme >> 1) % 4, 'Z'])
  return L
}
/** Una cosa che copriva i capelli e adesso non è più in testa. */
const COPRE = /^(casco|berretto|colbacco|tirolese|corna|fascia)/, copreVia = (q) => q.via && q.lato === 'T' && COPRE.test(q.tipo)
/** Il corpo di p si disegna in questo quadro? Quello del suo livello, o quello da cui sta passando. Visibile non basta: la scheda può non averlo pronto. */
export function corpoSiDisegna(p, chiede = siDisegna) {
  for (const l of p.mix < 1 ? [p.liv, p.prima] : [p.liv]) { const o = l < 2 ? p.maglie[l] : p.gruppo.maglia[l]; if (o && (l > 1 || o.visible) && chiede(o)) return true } // i corpi comuni (2 e 3) li accende il gruppo più tardi nello stesso quadro
  return false
}
/** Il cappello è addosso ma la scheda non lo sa ancora disegnare, e sotto i capelli sono già schiacciati. Per TARDI secondi resta il viso cucito; poi ci si pettina senza (senza = 1) e il cappello resta giù.
 *  Quando si può disegnare prima si ricuce la testa (senza = 2) e solo dopo il cappello compare: tutti e due insieme i capelli gonfi lo bucano. arriva: si può disegnare? cuce: la testa si sta ancora ricucendo? Torna true finché va pettinato senza. */
/** Da vicino si aspetta poco: al banco, a due metri dalla camera, per otto secondi si vedeva un uomo col cranio dipinto (foto del giro Mac 53142288586). */
export const TARDI_QUI = 2
export const TARDI = 8; export function cappelloTardi(p, dt, arriva, cuce) {
  const T = p.cose.filter((q) => q.lato === 'T' && !q.via && COPRE.test(q.tipo))
  if (!p.senza) { p.tarda = T.some((q) => q.h?.visto && q.h.v.tarda) ? (p.tarda ?? 0) + dt : 0; if (p.tarda > (p.dist < 9 ? TARDI_QUI : TARDI)) p.senza = 1 }
  else if (p.senza === 1) { if (T.every((q) => arriva(q.h))) p.senza = 2 } else if (!cuce(p)) p.senza = p.tarda = 0
  return p.senza === 1
}
/** Il berretto che ha: sotto la mascherina è quello schiacciato. */
const lanaDi = (p) => p.spec.lana + (orpelliDi(p).some(([t]) => t.startsWith('mascherina')) ? 'm' : '')
function orpelli(p) { for (const [tipo, lato] of orpelliDi(p)) p.cose.push({ h: p.gruppo.capo.cose.prendi(tipo), lato, tipo }); p.cose = p.cose.filter((q) => q.h) }

/** Il gesto di chi è alla festa, deciso posto e intenzione. this = Persone. */
function agisce(p, dt, de) {
  const { corpo: c, m, gruppo: g, d } = p, t = p.t
  const suo = d.fa, seduto = suo === 'siede'
  if (seduto && m.fa === 'mangia') return gestoTavola(c, t, m)
  if (seduto && (m.fa === 'beve' || m.fa === 'parla' && m.bicchiere >= 0)) return gestoSorso(c, t, m, p)
  if (suo === 'selfie') return fotoRicordo(c, this.t, m)
  const fa = !g.musica && suo === 'balla' ? 'sta' : p.senzaVetro && (suo === 'beve' || suo === 'brinda') ? 'parla' : suo; if (fa === 'balla') m.sul = !!d.sul; AZIONI[p.fa_ = !g.spaventati && c.mente ? adesso(p, fa) : fa](c, t, m)
  if (de < 9 && !m.davanti && !seduto && suo !== 'sdraio' && fa !== 'balla' && fa !== 'male') { const q = (1 - (c.mente?.occhio ?? 0)) * liscio(9, 5, de) * liscio(.1, .5, Math.sin(t * .7 + p.seme) * .5 + .6); if (q > .05) c.guarda(HERO.x, HERO.y, HERO.z, q * .8) }
  if (c.fumo && this.fumo && p.dist < 30 && Math.random() < dt * 7) { c.posa.punto(VA, 'Head', 0, .02, .12); this.nelMondo(g, VA); this.fumo.sbuffa(V.x, V.y, V.z, .045, .13, 2.2, .14, Math.sin(c.giro + g.angolo) * .5, Math.cos(c.giro + g.angolo) * .5) }
}
/** Chi scappa, se ha già ridato un metro al pericolo, non si scansa ancora verso di lui: meglio aspettare che si liberi il passo. */
function senzaIncontro(p, da, dx, dz, l) {
  const x = da.x - p.corpo.x, z = da.z - p.corpo.z, D = Math.hypot(x, z) || 1, F = p.fuga; if (!(F.lontano > D)) { F.lontano = D; return l }
  return l * (1 - .9 * liscio(.6, 1.2, F.lontano - D) * liscio(.05, .6, (x * dz - z * dx) * Math.sign(l) / D))
}
export class Persone {
  constructor(mondo, livello = livelloDi()) {
    sentePericolo() // spari e liti si sentono
    this.lanciNeve = new LanciNeve(); this.riparo = new AlRiparo(this)
    this.mondo = mondo; this.scena = mondo.scena; this.orme = new OrmeGente(mondo); this.Q = {}; this.qualita(livello); this.medio = 1 / 60; this.gruppi = []; this.righe = [...Array(K.PESO.posti).keys()].reverse(); this.mat = K.materiale(); this.provino = [new THREE.Mesh(K.provino(), this.mat.m)]; this.provino[0].receiveShadow = true; this.cose = new Cose(this.scena); this.cose.fini = this.Q.caschi; this.schizzi = new Schizzi(this.scena); this.fumo = new Fumo(this.scena); this.sfuse = new Sfuse({ mondo, cose: this.cose, schizzi: this.schizzi, gruppi: () => this.gruppi }); this.ordine = []; this.coda = []; this.fette = []; this.t = 0; this.conti = [0, 0, 0, 0]
    this.via = [vivo.su('sparo', (e) => this.spavento(e.x, e.z, 130, 'sparo')), vivo.su('paura', (e) => this.spavento(e.x, e.z, e.r ?? 60, e.perche)), vivo.su('colpito', (e) => { if (e.chi === 'gente' && e.rif) this.butta(e.rif, e) })]; const via = SCELTA?.suCambio?.(() => this.qualita(livelloDi())); if (typeof via === 'function') this.via.push(via)
  }
  /** Cambia livello mentre si gioca: un nome della tabella o dei numeri sciolti. Le trame si ricaricano solo se cambia la loro misura. */
  /** Il programma della gente è il più lungo del gioco, e i conti delle ferite (ferite-ossa.js) ne sono quasi metà: su Windows ci metteva più di un minuto e la gente arrivava tardi.
   *  Si parte da quello svelto; quello intero si prepara da parte su un materiale gemello, e quando è pronto prende il posto dell'altro. Nessuno se ne accorge: chi non è ferito esce uguale. */
  leggera() { K.passaA({ RIPIEGO: '' }) }
  /** Prima il ripiego, che è pronto presto; poi il programma vero, che ha già dentro le ferite: da quando il rumore sta in tabella ci mette meno di quanto ci metteva quello senza, e prepararli tutti e due teneva occupato il compilatore per niente. Si prepara su un materiale gemello, e solo quando è pronto prende il posto dell'altro: nessuno sparisce e nessuno aspetta. */
  async intera(prepara) {
    const q = { CON_FERITE: '' }; if ('CON_FERITE' in this.mat.m.defines) return
    const gemella = (m) => { const g = new THREE.MeshStandardMaterial().copy(m), d = { ...m.defines }; delete d.RIPIEGO; delete d.CON_FERITE; g.defines = { ...d, ...q }; g.onBeforeCompile = m.onBeforeCompile; g.customProgramCacheKey = m.customProgramCacheKey; return g }
    const o = new THREE.Mesh(this.provino[0].geometry, gemella(this.mat.m)); o.receiveShadow = true; this.gemelle = [o.material]; await prepara([o]); if (this.tolta) return
    const L = await cambiaInsieme(K.stoffe, gemella, () => { K.passaA(q); (this.stadi ??= []).push(performance.now()) } /* quando arriva il programma vero: lo legge prove/spigolo-capelli-ripiego.mjs */, () => this.tolta); if (L) this.gemelle.push(...L)
  }
  /** Anche sci e bastoncini della gente: stesso motivo di provino (persone-corpo.js). */
  async provaSci() {
    const m = materiaGente(); await Promise.race([m.userData.pronta, new Promise((r) => setTimeout(r, 1500))]); const g = new THREE.BufferGeometry(); for (const [n, q] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(q * 3), q))
    const L = [new THREE.InstancedMesh(g, m, 1), new THREE.Mesh(g, m)]; for (const o of L) o.receiveShadow = true; this.provino.push(...L); return L
  }
  qualita(q) {
    this.livello = typeof q === 'string' ? q : this.livello ?? 'alta'; const Q = Object.assign(this.Q, QUALITA[this.livello] ?? QUALITA.alta, typeof q === 'object' ? q : null)
    K.misure(Q); if (this.cose) this.cose.fini = Q.caschi; for (const g of this.gruppi ?? []) for (const p of g.gente) for (const m of p.maglie) if (m) m.castShadow = Q.ombre > 0 && !g.senzaOmbra
  }
  /** Millesimi di lavoro per volta mentre nasce un gruppo: un quarto del fotogramma medio; nel nero di quando si entra al banco pezzi grandi, nessuno vede uno scatto. */
  get pezzo() { return this.fretta ? 150 : Math.min(30, Math.max(5, 250 * (this.medio || 0))) }
  gruppo(o) { const g = new Gruppo(this, o); this.gruppi.push(g); return g }
  /** Fa posto spegnendo il gruppo acceso più lontano (mai più vicino di chi chiede). */
  libera(chiede) { let peggio = null; for (const g of this.gruppi) if (g.pronto && g !== chiede && g.visto > (chiede.visto ?? 0) && (!peggio || g.visto > peggio.visto)) peggio = g; if (!peggio) return false; peggio.spegni(); return true }
  dopoSpegni(g) { g.inOrdine = false; for (let i = this.ordine.length - 1; i >= 0; i--) if (this.ordine[i].gruppo === g) this.ordine.splice(i, 1); for (let i = this.coda.length - 1; i >= 0; i--) if (this.coda[i].p.gruppo === g) this.coda.splice(i, 1) }

  // ───────── A ogni quadro
  passo(dt, camera, eroe) { dt = Math.max(0, dt) // un orologio che torna indietro portava il tempo sotto zero, e chi chiacchierava fermava il gioco (intenzioni.js divide per la durata del gesto)
    this.punti = camera.projectionMatrix.elements[5] * VISTA.alto / 2 // quanti punti dello schermo fa un metro, a un metro
    this.lanciNeve.passo(this, dt); this.riparo.passo(dt)
    this.medio += (dt - this.medio) * Math.min(1, dt * 2) // la durata media di un fotogramma: decide chi si raccorda, così un fotogramma lungo non accende e spegne
    this.t += dt; const raf = NATURA.vento * (1.5 + 1.1 * Math.sin(this.t * .31) + .8 * Math.sin(this.t * .83 + 2)); const soffio = ARIA_VIVA.campo?.soffio(camera.position.x, camera.position.z, 1.4); if (soffio) K.aria(this.t, soffio[0] + raf * .25, 0, soffio[2] - raf * .2); else K.aria(this.t, raf * .8, 0, -raf * .6); /* l'aria di quel posto (flusso.js), con un filo di brezza */ this.cose.guarda(camera.position, this.Q.casco); const b = battito(), Q = this.Q, coro = eCoro(b), hey = eHey(b), e = camera.matrixWorld.elements, cp = camera.position; this.tocca = false
    for (const g of this.gruppi) {
      g.G.updateWorldMatrix(true, false); const w = g.G.matrixWorld.elements, d = Math.hypot(w[12] - cp.x, w[14] - cp.z), de = Math.hypot(w[12] - eroe.x, w[14] - eroe.z); g.visto = Math.min(d, de)
      if (g.visto < Q.d3 * .8 && !g.pronto && !g.monta) { g.via = false; g.attiva() } else if (g.visto > Q.d3 && g.pronto) g.spegni(); else if (g.visto > Q.d3 && g.monta) g.via = true
      if (!g.pronto) continue
      if (!g.inOrdine && g.gente.length) {
        if (!this.ordine.includes(g.gente[0])) for (const p of g.gente) this.ordine.push(p)
        g.inOrdine = true
      }
      g.calma += dt; g.inv.copy(g.G.matrixWorld).invert(); g.loc.copy(cp).applyMatrix4(g.inv); V.set(eroe.x, eroe.y ?? cp.y, eroe.z); g.eroe.copy(V).applyMatrix4(g.inv); g.angolo = Math.atan2(w[8], w[0])
      for (const p of g.gente) { const c = p.corpo, dx = c.x - g.loc.x, dy = c.y + 1 - g.loc.y, dz = c.z - g.loc.z; p.dist = Math.sqrt(dx * dx + dy * dy + dz * dz); V.set(w[0] * dx + w[8] * dz, dy, w[2] * dx + w[10] * dz); p.davanti = -(V.x * e[8] + V.y * e[9] + V.z * e[10]) > -1.6 }
      g.scene?.passo?.(g, dt, b, this)
    }
    Piedi.passo(this, dt)
    // i più vicini alla camera hanno il corpo intero: l'ordine cambia poco da un quadro all'altro, basta riassettarlo
    const O = this.ordine; for (let i = 1; i < O.length; i++) { const p = O[i]; let j = i - 1; while (j >= 0 && O[j].dist > p.dist) { O[j + 1] = O[j]; j-- } O[j + 1] = p }
    let n0 = 0, n1 = 0; this.conti.fill(0)
    for (const p of O) {
      const k = p.liv <= 0 ? 1.12 : 1, k1 = p.liv <= 1 ? 1.08 : 1, k2 = p.liv <= 2 ? 1.05 : 1, F = p.fasce ?? p.gruppo.fasce ?? OVUNQUE; let vuole = p.rif.stato === 'via' ? 4 : p.dist < Math.min(Q.d0, F[0]) * k && n0 < Q.vicini ? 0 : p.dist < Math.min(Q.d1, F[1]) * k1 && n1 < Q.medi ? 1 : p.dist < Math.min(Q.d2, F[2]) * k2 ? 2 : 3
      if (!p.davanti && vuole < 2) vuole = p.maglie[vuole] ? vuole : 2; if (vuole === 0) n0++; else if (vuole === 1) n1++
      if (p.liv < 2 && p.cose.length) { const via = (p.tarda || p.senza || p.cose.some((q) => q.h?.v?.tarda)) && cappelloTardi(p, dt, this.arriva, this.cuce) || p.cose.some(copreVia); if (via !== !!p.spec.coperta) this.scopre(p, via) }
      if (vuole < 2 && !p.maglie[vuole]) { if (!p.maglie[1]) this.chiedi(p, 1); if (vuole === 0) this.chiedi(p, 0); vuole = vuole === 0 && p.maglie[1] ? 1 : p.maglie[vuole] ? vuole : p.liv < 2 && p.maglie[p.liv] ? p.liv : 2 }
      if (vuole !== p.liv && p.mix >= 1) { p.nuovo = vuole < 2; p.prima = p.liv; p.liv = vuole; p.mix = 0 }
      if (p.mix < 1) p.mix = Math.min(1, p.mix + (this.fretta ? 1 : dt / .28)); if (p.liv < 4) this.conti[p.liv]++
      this.muovi(p, dt, b, coro, hey); if (p.cose.length) this.colCorpo(p)
      if (p.liv < 2 && (p.maglie[0] ?? p.maglie[1]) && p.dist < 24 && p.davanti && !p.corpo.posa.guasti && p.rif.stato !== 'giu') { const q = p.primoPiano ??= { chi: p, spec: p.spec, posa: p.corpo.posa, riga: 0, maglia: null, dist: 0 }; q.riga = p.riga; q.maglia = p.maglie[p.liv] ?? p.maglie[1 - p.liv]; q.maglie = p.maglie; q.qui = (p.mix >= 1 || p.prima < 2) && !(p.tarda > 0 && !p.senza); q.spec = p.spec; q.dist = p.dist; propone(q) } // il viso da vicino: src/visi-vicini.js
    }
    if (!this.vera) passoVisi(dt, this.livello) // una volta per quadro: la gente vista dai vetri del rifugio (stubn-viva.js) si propone e basta, le sue proposte contano al quadro dopo. Chiamarla anche da lì buttava via ogni volta le teste di chi sta fuori
    for (const g of this.gruppi) if (g.pronto) { let a = false, c = false; for (const p of g.gente) { const s = p.mix < 1; if (p.liv === 2 || s && p.prima === 2) a = true; if (p.liv === 3 || s && p.prima === 3) c = true } g.scene?.dopo?.(g, dt); g.maglia[2].visible = a; g.maglia[2].castShadow = Q.ombre > 0 && !g.senzaOmbra && g.visto < Math.max(60, Q.ombre * 1.6); g.maglia[3].visible = c; if (a) soloChiSiVede(g.maglia[2].geometry, g.gente, 2); if (c) soloChiSiVede(g.maglia[3].geometry, g.gente, 3) }
    this.costruisci(); this.orme.passo(cp); for (const p of O) { if (p.liv > 2 || p.lotta) continue; const g = p.gruppo; this.orme.piedi(p.corpo, g.ormaNelMondo ??= (o) => { V.set(o.x, o.y, o.z).applyMatrix4(g.G.matrixWorld); o.x = V.x; o.y = V.y; o.z = V.z }, dt) }
    if (this.sfuse.M.mobili?.pronti(this.sfuse.svegli) ?? true) this.sfuse.passo(dt, cp); this.schizzi.passo(dt); this.fumo.passo(dt)
  }
  arriva = (h) => this.cose.siDisegna(h); cuce = (p) => this.fette.some((q) => q.p === p) || this.coda.some((q) => q.p === p && q.rifai)
  chiedi(p, l, rifai = false) { for (const q of this.coda) if (q.p === p && q.l === l) { q.rifai ||= rifai; return } if (!rifai) for (const q of this.fette) if (q.p === p && q.l === l) return; this.coda.push({ p, l, g: null, rifai }) }
  /** Il cappello è volato (o è tornato in testa): sotto ci sono i capelli, non il cranio dipinto. Si ricuce chi è vicino; finché non è pronto resta com'era. */
  scopre(p, via) { p.spec = via ? scoperta(p.spec) : p.spec.coperta; const q = p.spec.num.find(([s]) => s === K.POSTO.viso + 1); if (q) K.numeri(p.riga, q[0], q[1], q[2], q[3], via ? 0 : q[4]); for (const l of [0, 1]) if (p.maglie[l]) this.chiedi(p, l, true) }
  /** Mette in lavoro il prossimo della coda: un intero alla volta, e fino a IN_VOLO medi. Falso se non c'è altro da cominciare. */
  prossimo() {
    const n = [0, 0]; for (const f of this.fette) n[f.l]++; const posto = [n[0] < 1, n[1] < IN_VOLO]
    // chi non può cominciare adesso si salta: un intero in cima alla coda, con l'altro intero ancora dal sarto, teneva fermi tutti i medi dietro di lui, e in piazza restava gente senza il suo corpo per mezzo minuto
    // il contrario no: coi quattro posti dei medi pieni non si comincia un intero meno urgente di chi aspetta. Il sarto è uno solo, un intero lo tiene mezzo secondo, e con gli sci i medi dei primi secondi calavano di un terzo
    const libero = (q) => (q.l || posto[0]) && !this.fette.some((f) => f.p === q.p && f.l === q.l) /* si ricuce (rifai) solo quando è nato quello di prima */
    while (this.coda.length && (posto[0] || posto[1])) {
      const m = piuUrgente(this.coda, this.t, libero); if (m < 0 || !posto[this.coda[m].l]) return false; const q = this.coda[m]
      this.coda.splice(m, 1); if (q.p.riga < 0 || q.p.dist > (q.p.diPassaggio < Infinity ? LONTANO : this.Q.d1 * 1.4) || q.p.maglie[q.l] && !q.rifai || !q.p.gruppo.pronto) continue
      q.g = cuciFuori([{ ...q.p.spec, riga: q.p.riga }], q.l, true); this.fette.push(q); return true
    }
    return false
  }
  /** Cuce i corpi dettagliati a fettine da pochi millesimi, uno per volta, il più vicino per primo; butta quelli che non servono più. */
  costruisci() {
    // Il corpo medio si cuce in pochi quadri, quello intero in tanti: prima si dà il medio a chi è lì intorno. Prima ognuno aspettava il suo intero con la figura da lontano addosso, e in piazza restava così anche a quindici metri.
    // in auto e con gli sci si comincia da lontano da chi si sta per incontrare: un corpo intero costa mezzo secondo
    if (this.Q.vicini >= 7) for (const g of this.gruppi) if (g.pronto && g.inOrdine) for (const [p, l] of inAnticipo(g, this.t, this.ordine, this.coda, this.fette, this.Q)) if (l || (p.fasce ?? g.fasce ?? OVUNQUE)[0] > 0) this.chiedi(p, l)
    // Il sarto lavora su un altro filo e fa una cosa alla volta: chiedendogli un medio solo quando l'altro era tornato, fra andata, ritorno e la sua fila ogni persona aspettava due decimi per una decina di millesimi di lavoro.
    const t0 = performance.now(), F = this.fette, tempo = () => performance.now() - t0 < (this.fretta ? 200 : this.Q.ms); let nato = null
    for (let k = 0; !nato && tempo() && (k < F.length || this.prossimo());) {
      const q = F[k]; let aspetta = false
      while (tempo()) { if (!q.p.gruppo.pronto) { F.splice(k, 1); break } const r = q.g.next(); if (r.value?.then) { aspetta = true; break } if (r.done) { const o = new THREE.Mesh(r.value, this.mat.m), Q = this.Q; o.customDepthMaterial = this.mat.d; genteNelCampo(ombraCorta(o), pallaDi(q.p), () => this.mondo); o.castShadow = Q.ombre > 0 && !q.p.gruppo.senzaOmbra; o.receiveShadow = true; o.userData.condivisa = true; o.visible = false; /* la accende muovi() quando tocca a lei */ const era = q.p.maglie[q.l]; if (era) { o.visible = era.visible; q.p.gruppo.G.remove(era); era.geometry.dispose() } q.p.maglie[q.l] = o; q.p.gruppo.G.add(o); F.splice(k, 1); nato = q.p; break } }
      if (aspetta) k++ // questo è dal sarto: intanto si porta avanti un altro
    }
    if ((this.giro = (this.giro ?? 0) + 1) % 90 === 0 || nato) /* anche appena ne nasce uno: fra un controllo e l'altro il tetto si passava anche di una ventina */ for (const l of [0, 1]) { let n = 0; for (const p of this.ordine) if (p.maglie[l]) n++; const max = tetto(this.Q, l); for (const presto of [false, true]) /* chi si sta per incontrare è l'ultimo a perdere il suo */ for (let i = this.ordine.length - 1; i >= 0 && n > max; i--) { const p = this.ordine[i]; if (p !== nato && (p.diPassaggio < Infinity) === presto && p.maglie[l] && p.liv !== l && !(p.mix < 1)) { p.gruppo.G.remove(p.maglie[l]); p.maglie[l].geometry.dispose(); p.maglie[l] = null; n-- } } }
  }
  muovi(p, dt, b, coro, hey) {
    const { corpo: c, rif } = p, D = K.datiOssa, o = p.riga * K.RIGA + LIV
    // scrivi() segnala già ogni posa aggiornata. Fra due pose basta inviare le variazioni di livello.
    if (D[o] !== p.liv || D[o + 1] !== p.prima || D[o + 2] !== Math.fround(p.mix) || D[o + 3] !== 1) {
      D[o] = p.liv; D[o + 1] = p.prima; D[o + 2] = p.mix; D[o + 3] = 1; manda(p.riga)
    }
    K.interno(p.riga, p.interno ?? 0) // le plafoniere di chi è a bordo (bordo-autobus.js)
    for (const l of [0, 1]) if (p.maglie[l]) { p.maglie[l].visible = p.davanti && (p.liv === l || p.mix < 1 && p.prima === l); p.maglie[l].userData.veste = p.veste }
    for (const o of p.maglie) if (o?.visible) fascia(o.geometry, this.punti / Math.max(.3, p.dist - .6))
    p.t += dt
    if (p.liv === 4 && p.mix >= 1) {
      if (p.vista) { p.vista = false; for (const q of p.cose) this.cose.nascondi(q.h) }
      this.torna(p, p.resto + dt); p.resto = 0; p.inVista = false; return
    }

    // Nessun debito iniziale casuale da percorrere. Chi avanza o maneggia
    // qualcosa vicino deve avere nello stesso istante piedi, mani e oggetti.
    const entra = p.davanti && !p.inVista
    if (p.fasePose === undefined) {
      // Sfasare il primo intervallo senza aggiungere strada o tempo.
      p.fasePose = ((p.seme >>> 0) * .61803398875) % 1
      p.resto = 0
    }
    const esce = !p.davanti && p.inVista !== false
    if (esce) p.attesaPose = p.fasePose * .1
    p.inVista = p.davanti
    const diretto = p.dist < 8 || p.d.via || p.strada_ || p.d.recita || rif.stato !== 'festa' ||
      p.allarme || p.rientra || c.cade || c.leva || p.dist <= this.Q.cose && p.cose.length
    const ogni = !p.davanti ? p.attesaPose ?? .10 : diretto ? 0 : Math.min(.09, this.Q.ogni[Math.min(3, p.liv)])
    const raccorda = p.davanti && !entra && !p.nuovo && !c.nuovo && ogni > this.medio * (p.raccordo?.attivo ? 1.25 : 1.45)
    const r = raccorda ? (p.raccordo ??= new Raccordo(c.posa)) : p.raccordo
    p.resto += dt
    if (!raccorda && r) r.attivo = false
    const rifai = (p.davanti && !raccorda) || p.nuovo || c.nuovo || p.resto + 1e-8 >= ogni ||
      raccorda && (!r.attivo || r.t + 1e-8 >= r.durata)
    if (rifai) {
      if (raccorda) r.da(c.posa)
      // Dietro alla camera il tempo continua. Un intervallo lungo si
      // divide in due passi invece di perdere la parte oltre 120 ms.
      const h = Math.max(.002, p.resto)
      if (h > .12) {
        const ora = p.t
        p.t -= h / 2
        this.gesto(p, h / 2, b, coro, hey)
        p.t = ora
      }
      this.gesto(p, h > .12 ? h / 2 : h, b, coro, hey)
      p.resto = 0; p.nuovo = false
      if (!p.davanti && !esce) p.attesaPose = .10
      if (raccorda) r.a(c.posa, r.attivo ? ogni : Math.max(dt, ogni * p.fasePose))
      this.aggiornaRif(p)
    } else if (!raccorda) return
    if (raccorda) r.avanza(c.posa, dt)
    c.posa.scrivi(p.riga)
    if (p.cose.length) this.posaCose(p, dt)
    this.tocca = true
  }
  gesto(p, h, b, coro, hey) {
    const { corpo: c, m, gruppo: g, rif } = p
    m.b = b; m.coro = coro && g.musica && !g.spaventati; m.hey = hey && g.musica && !g.spaventati; c.fermi = false; c.punte = 0; c.fretta = 1; if (!m.hey) c.aria = 0
    const st = rif.stato; if (st === 'festa') { if (!this.riparo.pensa(p, h)) { this.vive(p, h); Prossimo.presenza(this, p, h) } } else if (st === 'entra') this.riparo.entra(p, h, AZIONI); else if (st === 'giu') Urto.giu(this, p, h); else this.scappa(p, h)
    if (rif.stato === 'festa' && m.bicchiere >= 0 && p.d.fa !== 'siede' && !p.d.recita) gestoSorso(c, p.t, m, p, p.d.fa)
    this.riparo.gesto(p, h)
    const voce = st === 'festa' && labbra(rif)
    if (voce) c.T[B.bocca] = .74 * voce.apertura
    if (p.d.assente && st === 'festa') strada(p, this.t, h) // il paese e i sentieri: src/intenzioni.js
    if (st === 'festa' && p.cose.length && !c.siede) this.maniVuote(p)
    c.mente?.ultima.set(c.T); if (st !== 'festa') c.calmo = false
    c.quadro(h, -1)
  }
  /** Niente posa senza oggetto: la mano di chi porta una cosa che la scheda grafica non sa ancora disegnare resta lungo il fianco. */
  maniVuote(p) {
    if (!this.cose.siVede) return; const c = p.corpo
    for (const q of p.cose) {
      if (q.via || q.persa || q.vista_ || q.tipo === 'scio' || q.tipo === 'coperta' || q.tipo === 'palla' || q.lato === 'T' || q.lato === 'Z' || q.lato === 'X' && !q.h?.visto /* non lo sta usando */) continue; if (this.cose.siVede(q.h)) { q.vista_ = true; continue }
      for (const i of q.lato === 'X' ? [0, 1] : [q.lato === 'R' ? 1 : 0]) { const s = i ? -1 : 1; c.mano(i, s * .262, .905, .06); c.gomito(i, s * .35, -.25, -1); c.palmo(i, s * .04, -1, .22, -s, 0, -.15); c.dita(i, .32, .25) }
    }
  }
  /** La vita normale: la sua attività, chi arriva da salutare, la strada da fare. */
  vive(p, dt) {
    const { corpo: c, m, gruppo: g, d } = p, t = p.t; c.calmo = false
    const alPosto = p.rientra > 0 && !d.via && !d.recita && d.fa === 'siede'
    if (d.assente && c.nuovo) p.rientra = 0 // è appena uscito da una porta: il posto di prima non lo tira più
    if (!alPosto && p.rientra > 0) { p.rientra -= dt; const k = 1 - Math.exp(-dt * 6); c.x += (d.x - c.x) * k; c.z += (d.z - c.z) * k; c.y += ((d.y ?? 0) - c.y) * k; c.giro += gira((d.giro ?? 0) - c.giro) * k }
    if (p.allarme) { if ((p.allarme.fra -= dt) <= 0) { this.reagisce(p); return this.scappa(p, dt) } }
    if ((alPosto || p.arrivoTavola && !p.rientra && d.fa === 'siede') && rientroTavola(p, dt)) return
    if (d.recita) { p.saluta = 0; Prossimo.recita(this, p, dt); return } // chi segue un copione suo (follie.js)
    if (d.via) this.cammina(p, dt); else { c.vx = c.vz = 0 }
    p.riposoSaluto -= dt; p.saluta -= dt; const dx = g.eroe.x - c.x, dz = g.eroe.z - c.z, de = Math.hypot(dx, dz), fa = d.fa
    if (de < 5.5 && p.riposoSaluto <= 0 && !p.strada_ && g.accolti < 4 && fa !== 'selfie' && !d.via && !m.davanti && fa !== 'siede' && fa !== 'abbraccio' && fa !== 'sdraio' && fa !== 'male' && fa !== 'scigrappa' && fa !== 'fisa' && fa !== 'dj' && fa !== 'gioca' && fa !== 'brinda' && fa !== 'angelo' && !d.sul) invita(p, this.t)
    if (this.t - (g.ultimoSaluto ?? -99) > 9) g.accolti = 0
    HERO.x = g.eroe.x; HERO.y = g.eroe.y + 1.5; HERO.z = g.eroe.z
    if (p.saluta > 0) { p.fa_ = fa; return accogli(p, dt, HERO) }
    const calmi = !g.spaventati && !!g.gente; if (calmi) g.mondo_ ??= this.mondo; if (calmi) pensa(p, this.t, dt)
    if (calmi && giretto(this, p, dt)) { p.fa_ = 'cammina'; rifinisci(p, dt); return } // va da un'altra parte: giretti.js
    if (calmi) passetti(p, dt)
    tornaAlPosto(p, dt)
    agisce.call(this, p, dt, de)
    if (calmi) rifinisci(p, dt)
  }
  nelMondo(g, q) { return V.set(q.x, q.y, q.z).applyMatrix4(g.G.matrixWorld) }
  /** Segue la sua strada a passo d'uomo, si ferma alle soste, riparte. */
  cammina(p, dt) {
    const { corpo: c, d, gruppo: g } = p, v0 = d.v ?? .95; let k = p.fermo > 0 ? 0 : 1; if (p.fermo > 0) p.fermo -= dt; if (k && !d.senzaFila) { const e = g.eroe, dx = e.x - c.x, dz = e.z - c.z, dd = Math.hypot(dx, dz); if (dd < 1.5 && dx * Math.sin(c.giro) + dz * Math.cos(c.giro) > 0 && (p.attende = (p.attende ?? 0) + dt) < 2.6) k = 0; else if (dd > 2.2) p.attende = 0 }
    let lato = 0; if (k && !d.senzaFila) { d.via.a(p.s, QUI); const gx = Math.sin(QUI.g), gz = Math.cos(QUI.g), R = traLaGente({ x: c.x, z: c.z, pri: p.seme }, gx, gz, v0, this.attorno(p, p.attende > 2.6), (l) => this.chiuso(p, c.x + gx * .5 + gz * l, c.z + gz * .5 - gx * l, .18)); lato = (p.lato ?? 0) + R.lato; p.fila = R.v < .10 ? (p.fila ?? 0) + dt : Math.max(0, (p.fila ?? 0) - dt * .5); k = p.fila > 4 ? .45 : R.v / v0 < .12 ? 0 : R.v / v0; if (!R.lato) lato = 0 }
    { const era = p.lato ?? 0, vai = Math.max(-.95, Math.min(.95, lato)); p.lato = era + Math.max(-.62 * dt, Math.min(.62 * dt, (vai - era) * Math.min(1, dt * 3))) }
    // parte e si ferma con calma, e l'andatura cambia un po' da un passo all'altro
    p.lancio = (p.lancio ?? k) + (k - (p.lancio ?? k)) * Math.min(1, dt * (k ? 2.4 : 3.6)); if (!k && p.lancio < .06) { p.lancio = 0; c.vx = c.vz = 0; return } k = 1;  const v = v0 * p.lancio * (1 + (d.senzaFila ? 0 : .10 * vaga(p.t * .7, p.seme)))
    const s0 = p.s; p.s += v * dt; d.via.a(p.s, QUI); if (p.lato) { QUI.x += Math.cos(QUI.g) * p.lato; QUI.z -= Math.sin(QUI.g) * p.lato } c.vx = k ? (QUI.x - c.x) / dt : 0; c.vz = k ? (QUI.z - c.z) / dt : 0; const vv = Math.hypot(c.vx, c.vz); if (vv > v * 1.6) { c.vx *= v * 1.6 / vv; c.vz *= v * 1.6 / vv } c.x += c.vx * dt; c.z += c.vz * dt; c.y = c.suolo(c.x, c.z); if (k) c.giro += gira(QUI.g - c.giro) * Math.min(1, dt * 6)
    if (d.soste) { const L = d.via.lunga, a = ((s0 % L) + L) % L, z = a + v * dt; for (const [s, quanto] of d.soste) if (a < s && z >= s) p.fermo = quanto * (.7 + .6 * Math.random()) }
  }

  // ───────── Paura, fuga, cadute
  spavento(x, z, r, perche = 'sparo') {
    for (const g of this.gruppi) { if (!g.pronto) continue; const e = g.G.matrixWorld.elements, dg = Math.hypot(e[12] - x, e[14] - z); if (dg > r + 12) continue; V2.set(x, 0, z).applyMatrix4(g.inv); if (g.calma > 24) { g.scene?.panico?.(g, this); g.campo?.daCapo() } g.calma = 0; g.da = { x: V2.x, y: 1.5, z: V2.z }; g.perche = perche; g.daTe = perche === 'sparo' && Math.hypot(V2.x - g.eroe.x, V2.z - g.eroe.z) < 4
      const { x: ax, z: az } = g.da; for (const p of g.gente) { const d = Math.hypot(p.corpo.x - ax, p.corpo.z - az); if (d <= r) Piedi.allarma(this, g, p, d, perche) } }
  }
  /** Il sobbalzo e quello che gli cade di mano; che cosa fa poi sta in panico-piedi.js. */
  reagisce(p) {
    const g = p.gruppo, r = dado(p.seme * 5 + (this.t * 3 | 0)), c = p.corpo; Piedi.reagisce(this, p)
    if (p.lasciate && p.cose.length && p.dist < 40) { const q = p.cose[0]; if (/boccale|bombardino|vino|vassoio/.test(q.tipo)) { c.posa.punto(VA, 'R_Hand', 0, 0, 0); this.nelMondo(g, VA); for (let i = 0; i < 4; i++) this.schizzi.butta(V.x, V.y, V.z, (Math.random() - .5) * 2.4, 1 + Math.random() * 1.6, (Math.random() - .5) * 2.4, i % 3 ? '#d8942a' : '#fff4dc', .009, V.y - 1.15) } }
    if (p.lasciate) { const a = Math.random() * 6.28; this.perde(p, Math.sin(a) * .8, .6, Math.cos(a) * .8, 'paura'); if (p.d.fa === 'siede' && r.si(.4)) { this.nelMondo(g, c); this.sfuse.travolge(V.x + Math.sin(c.giro + g.angolo) * .5, V.z + Math.cos(c.giro + g.angolo) * .5, .5, [Math.sin(c.giro + g.angolo) * 1.1, 0, Math.cos(c.giro + g.angolo) * 1.1], .5) } }
  }
  /** Lontano dallo sparo, allargandosi a ventaglio. */
  viaDiFuga(p, scarto, l) { const c = p.corpo, da = p.gruppo.da ?? { x: 0, z: 0 }, a = sceglieVia(c, Math.atan2(c.x - da.x, c.z - da.z) + scarto, this.attorno(p), (x, z) => this.chiuso(p, x, z)); p.verso = a; return { x: c.x + Math.sin(a) * l, z: c.z + Math.cos(a) * l } }
  /** Chi c'è intorno a questa persona, per scansarlo: anche tu. Chi fa il trenino non scansa il suo trenino. */
  attorno(p, tu = true) {
    const L = this.vicini ??= [], g = p.gruppo, c = p.corpo; let n = 0; const su = (x, z, vx, vz, pri, stretto, via) => { const o = L[n] ??= {}; n++; o.x = x; o.z = z; o.vx = vx; o.vz = vz; o.pri = pri; o.stretto = stretto; o.via = via }
    for (const q of g.gente ?? []) { if (q === p || q.dentro || q.rif.stato === 'via' || q.lotta) continue; const o = q.corpo; if (Math.abs(o.x - c.x) > 6.5 || Math.abs(o.z - c.z) > 6.5 || Math.abs(o.y - c.y) > .9) continue; su(o.x, o.z, o.vx || 0, o.vz || 0, q.seme, !!o.siede || !!q.rif.bambino, q.rif.stato === 'fugge' ? q.verso : undefined) }
    if (tu && g.eroe) su(g.eroe.x, g.eroe.z, 0, 0, 1e9, false); L.length = n; return L
  }
  /** Un tavolo, un muro o un gradino. */
  chiuso(p, x, z, largo = .24) { const g = p.gruppo, c = p.corpo; for (const o of g.ostacoli) { const s = Math.sin(o.giro ?? 0), k = Math.cos(o.giro ?? 0); if (Math.abs((x - o.x) * k - (z - o.z) * s) < o.w / 2 + largo && Math.abs((x - o.x) * s + (z - o.z) * k) < o.d / 2 + largo) return true } return Math.abs(c.suolo(x, z) - c.y) > .45 || !!g.campo?.muro(x, z) }
  /** Muove verso un punto scansando tavoli, muri e gente: dietro a chi va piano, di fianco a chi sta fermo, e se non c'è posto si aspetta. */
  versoPunto(p, x, z, v, dt, passa = false) {
    // Mentre le suole tornano da sotto il tavolo il bacino non può
    // aver già percorso il primo metro. Dimentica la corsa precedente.
    if (p.corpo.era) p.vero = 0
    if (p.corpo.era || p.corpo.seduta) v = Math.min(.38, v)
    const c = p.corpo, g = p.gruppo; let dx = x - c.x, dz = z - c.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d
    if (!passa) {
      const corre = v > 2.2, L = this.attorno(p), R = traLaGente({ x: c.x, z: c.z, pri: p.seme }, dx, dz, v, L, (l) => this.chiuso(p, c.x + dx * .55 + dz * l, c.z + dz * .55 - dx * l), { fine: d, corre }), l = p.piegato = (p.piegato ?? 0) + (R.lato - (p.piegato ?? 0)) * Math.min(1, dt * 5)
      p.fila = R.v < .12 ? (p.fila ?? 0) + dt : 0; v = p.fila > 3.5 ? Math.min(v, .5) : corre ? Math.max(R.v, v * .22) : R.v /* chi aspetta da troppo chiede permesso e passa piano */
      const h = p.fuga && g.da ? senzaIncontro(p, g.da, dx, dz, l) : l, a = dx + dz * h * 1.5, b = dz - dx * h * 1.5, m = Math.hypot(a, b) || 1; dx = a / m; dz = b / m; const [sx, sz] = addosso(c, L), s = Math.hypot(sx, sz); if (s > 1e-3) { const k = Math.min(1, (corre ? 2.6 : 1.3) * dt / s); c.x += sx * k; c.z += sz * k }
    }
    const F = p.fuga?.spinta && !passa ? p.fuga : null; if (F) { const era = p.vero ?? 0, va = Math.atan2(dx, dz); if (era < .5 || p.dir === undefined) p.dir = va; const storta = gira(va - p.dir), w = (7.5 - Math.min(4.2, era)) * dt; p.dir += Math.max(-w, Math.min(w, storta * Math.min(1, dt * 10))); dx = Math.sin(p.dir); dz = Math.cos(p.dir); v *= Math.max(.12, liscio(.1, .9, Math.cos(gira(p.dir - c.giro)))) * (1 - .45 * liscio(.5, 1.6, Math.abs(storta))); p.vero = era + Math.max(-7.5 * dt, Math.min(F.spinta * (1 - .45 * Math.min(1, era / 5)) * dt, v - era)) } /* chi scappa ha peso: spinge, piega in curva, frena; e prima di correre si gira */
    else p.vero = (p.vero ?? 0) + (v - (p.vero ?? 0)) * Math.min(1, dt * (v < (p.vero ?? 0) ? 7 : 4)); let nx = c.x + dx * p.vero * dt, nz = c.z + dz * p.vero * dt
    if (!passa) for (const o of g.ostacoli) { const s = Math.sin(o.giro ?? 0), k = Math.cos(o.giro ?? 0), ux = (nx - o.x) * k - (nz - o.z) * s, uz = (nx - o.x) * s + (nz - o.z) * k, fx = o.w / 2 + .3 - Math.abs(ux), fz = o.d / 2 + .3 - Math.abs(uz); if (fx <= 0 || fz <= 0) continue; const q = Math.min(Math.min(fx, fz), 3.2 * dt); let a = 0, b = 0; if (fx < fz) a = Math.sign(ux) || 1; else b = Math.sign(uz) || 1; nx += (a * k + b * s) * q; nz += (-a * s + b * k) * q; if (fx < fz) { const t = Math.sign(-dx * s * -1 + dz * k) || 1; nx += s * t * v * dt * .7; nz += k * t * v * dt * .7 } else { const t = Math.sign(dx * k - dz * s) || 1; nx += k * t * v * dt * .7; nz -= s * t * v * dt * .7 } }
    const C = passa ? null : g.campo; if (C && C.muro(nx, nz) && !C.muro(c.x, c.z)) { if (!C.muro(nx, c.z)) nz = c.z; else { nx = c.x; if (C.muro(c.x, nz)) nz = c.z } } // lungo il muro, mai dentro
    const ox = c.vx, oz = c.vz; c.vx = (nx - c.x) / dt; c.vz = (nz - c.z) / dt; c.x = nx; c.z = nz; if (F) { const ax = c.vx - ox, az = c.vz - oz, l = Math.hypot(ax, az), q = 14 * dt; if (l > q) { c.vx = ox + ax * q / l; c.vz = oz + az * q / l } /* una spinta di lato non fa cambiare passo in un fotogramma */ const a = gira((p.vero > .4 && Math.hypot(c.vx, c.vz) > .4 ? Math.atan2(c.vx, c.vz) : p.dir) - c.giro); c.giro += Math.max(-9 * dt, Math.min(9 * dt, a * Math.min(1, dt * 11))) } else c.giro += gira(Math.atan2(c.vx, c.vz) - c.giro) * Math.min(1, dt * 7); const y = c.suolo(nx, nz); c.y = y < c.y ? Math.max(y, c.y - dt * 3.4) : Math.min(y, c.y + dt * 2.6); return d
  }
  scappa(p, dt) { Piedi.scappa(this, p, dt) }
  /** Il suo posto, o il punto della sua strada. */
  casaDi(p) { if (p.d.via) { p.d.via.a(p.s, QUI); return { x: QUI.x, z: QUI.z } } return { x: p.d.x, z: p.d.z } }
  soccorri(p, dt) {
    const { corpo: c, rif, m } = p; const a = p.amico.corpo, A = p.amico.fis?.su ? null : accanto(a, c, m, POSTO) ?? { x: a.x, z: a.z, giro: Math.atan2(a.x - c.x, a.z - c.z), largo: .62 }, residuo = A ? Math.hypot(A.x - c.x, A.z - c.z) - (A.largo ?? (c.ginocchio ? .16 : .05)) : 0; m.ferito = a; if (residuo > 0) { this.versoPunto(p, A.x, A.z, velocitaArrivo(2.6, residuo), dt); AZIONI.corre(c, p.t, m) } else { c.vx = c.vz = 0; if (A) c.giro += gira(A.giro - c.giro) * Math.min(1, dt * 6); if (A) AZIONI.soccorre(c, p.t, m); else { AZIONI.sta(c, p.t, NIENTE); sostiene(c, a, B) } } if (p.amico.rif.stato !== 'giu') { p.reaz = 'fugge'; rif.stato = 'fugge'; p.vf = 2.4; p.tf = 0; p.amico = m.ferito = m.lato = null }
  }
  /** Fuori scena: i bambini tornano per ultimi, gli altri quando è tutto finito. */
  torna(p, dt) { if (p.d.assente?.(p, dt)) return; p.tf += dt; const g = p.gruppo; if (p.dentro) return this.riparo.esce(p, dt); if (g.calma > 46 + p.seme % 9 && !this.mondo.mobili?.manca(p)) p.aCasa() }
  butta(rif, { vx = 0, vy = 0, vz = 0, come = 'sparo', forza = 1 } = {}) { if (!rif || rif.bambino || rif.alVolante || rif.stato === 'giu' || rif.stato === 'via') return false; for (const g of this.gruppi) if (g.pronto) for (const p of g.gente) if (p.rif === rif) { const a = -g.angolo, k = Math.cos(a), s = Math.sin(a); this.crolla(p, (vx * k + vz * s) * forza, vy * forza, (-vx * s + vz * k) * forza, come); if (g.calma > 5) { const w = g.G.matrixWorld.elements; if (come === 'scontro' || come === 'palla') this.spavento(rif.x, rif.z, 3.4, come); else this.spavento(w[12], w[14], 40, come) } /* una spinta spaventa chi è lì accanto, uno sparo tutta la terrazza */ for (const q of g.gente) if (q !== p && q.rif.stato !== 'giu' && !q.rif.bambino && !q.amico && Math.hypot(q.corpo.x - p.corpo.x, q.corpo.z - p.corpo.z) < 7) { q.allarme = null; q.reaz = 'aiuta'; q.rif.stato = 'paura'; q.amico = p; q.m.lato = null; q.tf = 0; q.poi = 99; q.da = g.da ?? { x: 0, y: 1, z: 0 }; q.corpo.siede = 0; break } return true } return false }
  crolla(p, vx, vy, vz, come) {
    const c = p.corpo; let v = Math.hypot(vx, vz); if (v < .4) { const a = c.giro + PI; vx = Math.sin(a) * .8; vz = Math.cos(a) * .8; v = .8 } const max = come === 'botto' ? 7 : 4.2; if (v > max) { vx *= max / v; vz *= max / v; v = max }
    const U = come === 'scontro' ? Urto.conti(p, vx, vz) : null; if (U && !U.giu) return Urto.traballa(this, p, vx, vz, U)
    c.cade = null; p.fis = { vx, vz, vy: come === 'botto' ? Math.max(3.2, vy) : U ? Math.min(1.9, U.vy) : vy, alto: U ? Urto.ALTO[U.zona] * c.k : null, t: 0, dura: come === 'scivola' ? 1.1 : U ? Urto.resta(p, U) : 7 + (p.seme % 6), come, U }; p.rif.stato = 'giu'; c.siede = 0; c.fermi = true; p.regge = null; p.zoppo = U ? U.male > 0 : come !== 'scivola'; p.lasciate = true; this.perde(p, vx, Math.max(.4, vy), vz, come)
    if (come !== 'scivola') { this.nelMondo(p.gruppo, c); const a = p.gruppo.angolo, k = Math.cos(a), s = Math.sin(a), wx = vx * k + vz * s, wz = -vx * s + vz * k; for (const l of [.2, 1]) this.sfuse.travolge(V.x + wx / v * l, V.z + wz / v * l, .62, [wx, 0, wz]) } // cadendo si porta via quello che c'è sul tavolo
  }
  /** Quello che ha in mano vola, ognuno col suo peso; in testa resta quasi tutto: il casco salta di rado, e solo con una botta vera. (vx, vy, vz) nel gruppo. */
  perde(p, vx, vy, vz, come) {
    const l = Math.hypot(vx, vy, vz), F = this.sfuse; const e = p.gruppo.G.matrixWorld.elements, wx = e[0] * vx + e[8] * vz, wz = e[2] * vx + e[10] * vz, forte = come === 'botto' ? 1 : come === 'sparo' ? .5 : come === 'paura' || come === 'scivola' ? 0 : Math.min(.8, l / 6)
    for (const q of p.cose) {
      if (q.via || !q.mondo || !q.h.visto || q.lato === 'X' || q.lato === 'Z') continue
      const testa = q.lato === 'T'; if (testa && Math.random() > (q.tipo.startsWith('casco') ? .16 * forte : q.tipo.startsWith('sole') || q.tipo.startsWith('mascherina') ? .30 * forte : .22 * forte)) { if (forte > .2) F.addosso(q, forte * (.35 + 1.5 * Math.random()), [wx, 0, wz], p); continue }
      const k = testa ? .75 : .45 + Math.random() * .7, su = testa ? 1.2 + 1.6 * forte : .5 + Math.random() * 1.4 + vy * .3, s = F.lancia(q.rotto ?? q.tipo, q.mondo, [wx * k + (Math.random() - .5) * 1.4, su, wz * k + (Math.random() - .5) * 1.4], null, { pieno: /boccale|bombardino|vino|grappino/.test(q.tipo) ? p.pieno : 1, seRotto: testa ? null : () => F.perso(p, q) })
      if (!s) continue; q.via = true; this.cose.nascondi(q.h); if (testa || q.tipo === 'telefono') q.sfusa = s // lo raccoglie quando torna
    }
  }
  terra(p, dt) {
    const { corpo: c, m, fis: f, gruppo: g } = p; f.t += dt
    if (f.su) { // si rialza (rialzarsi.js): le mani, il ginocchio, in piedi
      f.su += dt; c.vx = c.vz = 0; c.fretta = 1; AZIONI.sta(c, p.t, NIENTE); c.T[B.broncio] = .9; c.T[B.sorriso] = 0; c.T[B.occhi] = Math.max(0, .5 - f.su * .3); c.T[B.sx] += 10
      if (f.su > f.tempo) { c.leva = null; c.posa.piega = 0; p.fis = null; p.rif.stato = 'fugge'; p.reaz = 'fugge'; p.vf = 3; p.tf = 0; p.scivola = -1 } return
    }
    // la fisica della caduta sta in cadere.js: qui si dice solo la spinta, e quando rialzarsi
    c.fermi = true; c.fretta = 1; c.crollo = 0; const k = f.corpo ??= c.cade = new Caduta(c, { vx: f.vx, vz: f.vz, vy: Math.max(0, f.vy), scivola: f.come === 'scivola', alto: f.alto, ostacoli: g.ostacoli }), fermo = k.avanti(c, dt, c.suolo)
    if (k.a && !f.botta) { f.botta = true; if (p.dist < 30) { this.nelMondo(g, c); for (let i = 0; i < 9; i++) this.schizzi.butta(V.x + Math.random() - .5, V.y + .08, V.z + Math.random() - .5, (Math.random() - .5) * 2, .8 + Math.random(), (Math.random() - .5) * 2, '#f2f6fc', .014, V.y) } }
    m.ang = k.a ? 1 : Math.min(1, f.t * 2); m.verso = k.prono ? 1 : -1; m.muove = 0; AZIONI.giu(c, p.t, m)
    if (f.t > f.dura && (fermo || f.t > f.dura + 3)) { const m = k.finita(c); c.cade = null; rialzati(c, m); f.su = .001; f.tempo = c.leva.T; c.fermi = false }
  }
  aggiornaRif(p) { const { corpo: c, rif, gruppo: g } = p; this.nelMondo(g, c); rif.x = V.x; rif.y = V.y; rif.z = V.z; rif.alto = (rif.stato === 'giu' ? .5 : c.siede ? 1.32 : c.T[B.ginocchia] > .3 ? 1.1 : 1.76) * c.k; rif.r = rif.stato === 'giu' ? .6 : .32 }
  mira(ox, oy, oz, dx, dy, dz, lontano = 200) {
    let t0 = lontano, chi = null; for (const g of this.gruppi) { if (!g.pronto) continue; for (const p of g.gente) { const r = p.rif; if (r.bambino || r.alVolante || r.stato === 'via') continue; const ax = ox - r.x, az = oz - r.z, a = dx * dx + dz * dz, bb = ax * dx + az * dz, cc = ax * ax + az * az - r.r * r.r, di = bb * bb - a * cc; if (di < 0 || a < 1e-6) continue; const t = (-bb - Math.sqrt(di)) / a; if (t < 0 || t > t0) continue; const y = oy + dy * t; if (y < r.y || y > r.y + r.alto) continue; t0 = t; chi = r } }
    if (!chi) return null; COLPO.rif = chi; COLPO.t = t0; COLPO.x = ox + dx * t0; COLPO.y = oy + dy * t0; COLPO.z = oz + dz * t0; return COLPO
  }
  /** La persona di un riferimento. */
  di(rif) { for (const g of this.gruppi) if (g.pronto) for (const p of g.gente) if (p.rif === rif) return p; return null }
  vicine(x, z, r, lista = []) { for (const g of this.gruppi) if (g.pronto) for (const p of g.gente) { const q = p.rif; if (!q.bambino && !q.alVolante && q.stato !== 'via' && Math.hypot(q.x - x, q.z - z) < r) lista.push(q) } return lista }

  // ───────── Quello che hanno in mano
  /** Il sistema della mano nel gruppo: x dita, y pollice, z palmo; origine nella presa, `fuori` metri dal palmo. */
  presa(p, lato, m, fuori, lungo = .088) {
    const P = p.corpo.posa, i = K.INDICE[lato + '_Hand'], { d, n } = P.M[lato], s = lato === 'L' ? 1 : -1, k = P.scala, q = P.R, j = i * 4; const ruo = (x, y, z, o) => { const a = q[j], b = q[j + 1], c = q[j + 2], w = q[j + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x), X = x + w * tx + b * tz - c * ty, Y = y + w * ty + c * tx - a * tz, Z = z + w * tz + a * ty - b * tx, g = P.giro, C = Math.cos(g), S = Math.sin(g); o.x = X * C + Z * S; o.y = Y; o.z = -X * S + Z * C }
    ruo(d[0], d[1], d[2], VA); const dn = d[0] * n[0] + d[1] * n[1] + d[2] * n[2], nx = n[0] - d[0] * dn, ny = n[1] - d[1] * dn, nz = n[2] - d[2] * dn, l = Math.hypot(nx, ny, nz) || 1; ruo(nx / l, ny / l, nz / l, VB); const yx = (VB.y * VA.z - VB.z * VA.y) * s, yy = (VB.z * VA.x - VB.x * VA.z) * s, yz = (VB.x * VA.y - VB.y * VA.x) * s, e = m.elements
    P.punto(HERO, i, 0, 0, 0); e[0] = VA.x * k; e[1] = VA.y * k; e[2] = VA.z * k; e[3] = 0; e[4] = yx * k; e[5] = yy * k; e[6] = yz * k; e[7] = 0; e[8] = VB.x * k; e[9] = VB.y * k; e[10] = VB.z * k; e[11] = 0; e[12] = HERO.x + (VA.x * lungo + VB.x * fuori) * k; e[13] = HERO.y + (VA.y * lungo + VB.y * fuori) * k; e[14] = HERO.z + (VA.z * lungo + VB.z * fuori) * k; e[15] = 1; return m
  }
  /** Cappello, zaino e cose in mano si vedono solo col corpo: se no restano sospesi in aria. A ogni quadro, perché posaCose per chi è lontano gira di rado. Gli sci no: stanno anche in rastrelliera e sull'autobus. */
  colCorpo(p) {
    const nudo = !corpoSiDisegna(p, this.chiede); if (nudo === !!p.nudo) return; p.nudo = nudo
    if (nudo) { for (const q of p.cose) if (!q.via && q.lato !== 'X') this.cose.nascondi(q.h) } else if (p.liv < 4) this.posaCose(p, 0)
  }
  posaCose(p, dt) {
    const g = p.gruppo, c = p.corpo, via = p.dist > this.Q.cose || p.rif.stato !== 'festa' && p.lasciate !== false; p.vista = !via; const testa = p.dist > this.Q.cose * 2.6; for (const q of p.cose) {   // il casco resta in testa anche a chi scappa
      if (q.via || p.nudo && q.lato !== 'X') continue
      if (q.lato === 'X') { if (via) this.cose.nascondi(q.h); else if (q.tipo === 'coperta') posaCoperta(this, p, q.h); else if (q.tipo === 'scio') posaSci(this,p,q.h); continue }
      if ((q.lato === 'T' || q.lato === 'Z' ? testa || q.lato === 'T' && p.senza && p.liv < 2 : via) || q.tipo === 'palla' && !c.palla) { if (q.tipo === 'palla' && q.era && !via) this.lancia(p, q); q.era = false; this.cose.nascondi(q.h); continue } q.era = true
      if (q.lato === 'Z') { const P = c.posa, i = K.INDICE.Spine2, e = M.elements, [kx, kz] = p.schiena ??= misuraSchiena(p.spec.forma); P.punto(HERO, i, 0, 0, 0); P.punto(VA, i, 1, 0, 0); P.punto(VB, i, 0, 1, 0); P.punto(V, i, 0, 0, 1)
        e[0] = (VA.x - HERO.x) * kx; e[1] = (VA.y - HERO.y) * kx; e[2] = (VA.z - HERO.z) * kx; e[4] = VB.x - HERO.x; e[5] = VB.y - HERO.y; e[6] = VB.z - HERO.z; e[8] = (V.x - HERO.x) * kz; e[9] = (V.y - HERO.y) * kz; e[10] = (V.z - HERO.z) * kz; e[3] = e[7] = e[11] = 0; e[12] = HERO.x; e[13] = HERO.y; e[14] = HERO.z; e[15] = 1 }
      else if (q.lato === 'T') { if (q.h.v.calza && q.h.di !== p) this.cose.calza(q.h, p, p.capo ??= misuraCapo(p.spec.forma)); const P = c.posa, i = K.INDICE.Head, e = M.elements, [su, k] = p.capo ??= misuraCapo(p.spec.forma), h = q.tipo === 'cuffie' ? q.dopo ?? .09 : su; P.punto(HERO, i, 0, h, .01 * k); P.punto(VA, i, k, h, .01 * k); P.punto(VB, i, 0, k + h, .01 * k); e[0] = VA.x - HERO.x; e[1] = VA.y - HERO.y; e[2] = VA.z - HERO.z; e[4] = VB.x - HERO.x; e[5] = VB.y - HERO.y; e[6] = VB.z - HERO.z; e[8] = (e[1] * e[6] - e[2] * e[5]) / (k * c.k); e[9] = (e[2] * e[4] - e[0] * e[6]) / (k * c.k); e[10] = (e[0] * e[5] - e[1] * e[4]) / (k * c.k); if (LANA_VERA.test(q.tipo)) { const t = p.calzata ??= calzaLana(p.spec.forma, K, su), kx = t.x / k, ky = t.y / k, kz = t.z / k, d = t.dz / k; HERO.x += e[8] * d; HERO.y += e[9] * d; HERO.z += e[10] * d; for (let a = 0; a < 3; a++) { e[a] *= kx; e[4 + a] *= ky; e[8 + a] *= kz } } if (p.cop?.su > .15 && q.tipo.startsWith('berretto')) { const s = 1 - .10 * Math.min(1, (p.cop.su - .15) / .5); e[4] *= s; e[5] *= s; e[6] *= s } /* sotto il cappuccio cima e pompon si schiacciano: sottoCappuccio in persone-cose.js */ e[3] = e[7] = e[11] = 0; e[12] = HERO.x; e[13] = HERO.y; e[14] = HERO.z; e[15] = 1 } else this.presa(p, q.lato, M, FUORI[q.tipo] ?? .03, LUNGO[q.tipo] ?? .088)
      // Il manico poggia tra pollice e indice, con l'asse Y orientato verso il pollice su entrambe le mani.
      if (p.d?.fa === 'siede' || p.m.vetro === q.tipo) correggiPresaSorso(M, p.m, q.tipo)
      if (p.m.fa === 'mangia' && (q.tipo === 'forchetta' || q.tipo === 'coltello')) {
        const e = M.elements
        for (let i = 0; i < 3; i++) e[12 + i] += .011 * e[4 + i]
      }
      if (p.cop?.posa?.q === q) posataSulTavolo(M, p.cop.posa, c.y + (p.m.tavolo ?? .783), c.k)
      if (q.tipo === 'forchetta' && p.d?.fa === 'siede') { if (p.cop?.posa) { if (p.boccone) this.cose.nascondi(p.boccone) } else serviBoccone(this.cose, p, M) }
      const pieno = /boccale|bombardino|vino|grappino/.test(q.tipo) ? p.pieno : 1; if (pieno < 1 || p.m.bicchiere >= 0) { const alza = M.elements[5] / c.k; if (alza < .72 && c.X[B.tx] < 0) { p.pieno -= dt * .10; if (p.pieno < .12) p.pieno = 1 } const vel = Math.hypot(M.elements[12] - (q.x ?? M.elements[12]), M.elements[13] - (q.y ?? M.elements[13]), M.elements[14] - (q.z ?? M.elements[14])) / Math.max(dt, .008); if (vel > 1.5 && p.dist < 14 && Math.random() < .3) { V.set(M.elements[12], M.elements[13] + .07, M.elements[14]).applyMatrix4(g.G.matrixWorld); this.schizzi.butta(V.x, V.y, V.z, (Math.random() - .5) * .9, .7 + Math.random() * .8, (Math.random() - .5) * .9, Math.random() < .5 ? '#fff4dc' : '#e0a040', .005 + Math.random() * .004, V.y - 1.1) } q.x = M.elements[12]; q.y = M.elements[13]; q.z = M.elements[14] }
      this.cose.metti(q.h, (q.mondo ??= new THREE.Matrix4()).multiplyMatrices(g.G.matrixWorld, M), pieno, (q.h.v.fine || q.lato === 'T' || q.lato === 'Z') && p.dist > this.Q.casco * (q.h.banda ? 1 : 1.15))
    }
  }
  lancia(p, q) {
    const g = p.gruppo, a = p.corpo.giro + g.angolo
    this.nelMondo(g, p.corpo)
    if (this.lanciNeve.lascia(this, q.h, a, V.y)) return
    // Se tutte le istanze sono occupate resta lo spruzzo originale.
    p.corpo.posa.punto(VA, 'R_Hand', 0, 0, 0); this.nelMondo(g, VA); this.schizzi.butta(V.x, V.y, V.z, Math.sin(a) * 6, 2.6, Math.cos(a) * 6, '#f6f9fd', .045, V.y - 1.0, 2) }
  togli() { this.tolta = true; for (const f of this.via) f(); for (const g of this.gruppi) if (g.pronto) g.spegni(); this.gruppi.length = 0; this.sfuse.via(); this.cose.togli(); this.schizzi.togli(); this.fumo.togli(); this.mat.m.dispose(); this.gemelle?.forEach((g) => g.dispose()); this.mat.d.dispose() }
}
const FUORI = { boccale: .052, bombardino: .042, grappino: .032, vino: .022, magnum: .055, slitta: .03, forchetta: .022, coltello: .022, telefono: .024, vassoio: .030, sigaretta: .004, palla: .050, cucchiaio: .022 }, LUNGO = { forchetta: .150, coltello: .150, cucchiaio: .150, telefono: .092, vassoio: .10, sigaretta: .150, vino: .10, magnum: .09, slitta: .10, grappino: .11 }

// Gesti sul posto oltre il primo piano. Si raccordano le rotazioni
// relative di ogni osso, mai le matrici finite che schiaccerebbero gli
// arti. La gerarchia di Posa restituisce anche le falangi e gli accessori.
class Raccordo {
  constructor(P) {
    this.prima = new Float32Array(P.q.length + 5)
    this.dopo = new Float32Array(P.q.length + 5)
  }
  salva(P, v) {
    const n = P.q.length
    v.set(P.q); v[n] = P.bx; v[n + 1] = P.by; v[n + 2] = P.bz; v[n + 3] = P.y; v[n + 4] = P.giro
  }
  da(P) { this.salva(P, this.prima) }
  a(P, durata) {
    this.salva(P, this.dopo)
    this.attivo = true; this.t = 0; this.durata = durata
  }
  avanza(P, dt) {
    const a = this.prima, b = this.dopo, q = P.q, n = q.length
    this.t += dt
    const u = Math.min(1, this.t / this.durata), w = 1 - u
    for (let i = 0; i < n; i += 4) {
      const k = a[i] * b[i] + a[i+1] * b[i+1] + a[i+2] * b[i+2] + a[i+3] * b[i+3] < 0 ? -u : u
      const x = w*a[i] + k*b[i], y = w*a[i+1] + k*b[i+1], z = w*a[i+2] + k*b[i+2], r = w*a[i+3] + k*b[i+3]
      const f = 1 / Math.sqrt(x*x + y*y + z*z + r*r)
      q[i] = x*f; q[i+1] = y*f; q[i+2] = z*f; q[i+3] = r*f
    }
    P.bx = w*a[n] + u*b[n]; P.by = w*a[n+1] + u*b[n+1]; P.bz = w*a[n+2] + u*b[n+2]
    P.y = w*a[n+3] + u*b[n+3]; P.giro = a[n+4] + u*gira(b[n+4] - a[n+4])
    P.avanti()
  }
}
