// Il parapendio in montagna: il prato con la manica a vento, la vela stesa, le bretelle tirate, la corsa, il volo, l'atterraggio e la vela da raccogliere.
// Mentre si vola fa le veci del mezzo (giro.mezzo), come il cannone: il resto del gioco sa che le gambe sono impegnate. I numeri del volo stanno in parapendio-volo.js.
//   motivi per volare: planare sul bersaglio di un rifugio, girare con l'aquila
import * as THREE from 'three'
import { AriaDiVolo, limita, liscio } from './parapendio-aria.js'
import { Volo } from './parapendio-volo.js'
import { Decolli, altoOstacolo, arriva, bersaglio, ventoContro } from './parapendio-luoghi.js'
import { datiUrto } from './urti-conti.js'
import { ASSE_B, asseBretella, bretella, calza, cosciali, dorso, FORMA, maniglia, palo, piegaBretella, seduta, Vela } from './parapendio-vela.js'
import { Steso, bersaglio as disegno } from './aereo-forme.js'
import { OmbraVela } from './parapendio-ombra.js'
import { PRESE } from './prese.js'
import { maglia } from './aereo-materia.js'
import { cadi } from './caduta.js'
import { assetto, inquadraTuffo, posaTuffo } from './tuffo.js'
import { APRE, Apertura, serve } from './parapendio-apre.js'
import { vivo } from './vivo.js'
const { sin, cos, hypot, max, min, atan2, exp, PI, abs } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), gira = (a) => atan2(sin(a), cos(a))
/** Il manico del freno: ventitré millimetri, le dita ci girano tutte attorno. */
PRESE.freno ??= { forma: (x, y, z) => hypot(x, max(0, abs(y) - 0.2), z) - 0.0115, posto: [-0.0018, 0, -0.0015] }
export const REGOLE = { vicino: 9, vela: 5.5, aspetta: 60, vede: 420, stende: 2.6, raccoglie: 1.7, petto: 1.12, aquila: 45, insieme: 6, fronte: 6000, vento: 8, premi: { morbido: 40, bene: 25, duro: 10, brutto: 0, centro: 120, aquila: 80 } } // metri dal prato · da quanto si vede la manica · secondi · quota del petto · metri e secondi con l'aquila · bufera in arrivo entro tanti metri · m/s a terra
const VIETATI = { bufera: 'Con la bufera non si vola', nevicata: 'Nevica: non si vola', nebbia: 'Nella nebbia non si vola' }, VENTI = { forte: 'Troppo vento per la vela', coda: 'Vento alle spalle: non si parte', traverso: 'Vento di traverso: aspetta' }
const COME = { morbido: 'Atterraggio morbido', bene: 'Bell’atterraggio', duro: 'Atterraggio duro' }
const TIENE = [0, 1].map(() => ({ k: 0, p: V(), q: new THREE.Quaternion(), polo: V(), presa: 'freno' }))
const Q = new THREE.Quaternion(), QT = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), QI = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), M4 = new THREE.Matrix4(), BX = V(), BY = V(), BZ = V(), A = V(), B = V(), TANA = V(), ASSE = V(1, 0, 0)

export class Parapendio {
  /** R: la RegiaMontagna, che dà vento, mondo, neve e avvisi. */
  constructor(R) {
    this.R = R; this.M = R.M; const M = this.M, F = M.cielo; void F
    this.aria = new AriaDiVolo({ quota: (x, z) => M.grezza(x, z), soffio: (x, z, h) => this.soffio(x, z, h), sole: () => this.sole() }); this.volo = new Volo({ suolo: (x, z) => M.altezza(x, z), aria: this.aria, caso: R.caso })
    this.luoghi = new Decolli(M); this.fase = null; this.g = new THREE.Group(); R.scena.add(this.g); this.posti = []; this.fr = [0, 0]; this.mani = [V(0.26, 0.4, -0.1), V(-0.26, 0.4, -0.1)]; this.c = { gas: 0, sterzo: 0, su: false }; this.rac = 1; this.t = 0; this.conta = {}; this.oss = { t: 0 }
  }
  sole() { const C = this.M.cielo, s = C?.sole; if (!s) return null; const o = this.so ??= { x: 0, y: 1, z: 0, forza: 0 }, l = hypot(s.x, s.y, s.z) || 1; o.x = s.x / l; o.y = s.y / l; o.z = s.z / l; o.forza = (1 - (C.notte ?? 0)) * (1 - limita((C.T?.grigio ?? 0) * 1.1, 0, 1)); return o }
  /** Perché adesso non si vola, o null. */
  vieta(q) { const no = this.brutto(q.x, q.z, this.M.altezza(q.x, q.z)); if (no) return no; if ((this.M.cielo?.notte ?? 0) > 0.5) return 'Di notte non si vola'; const w = ventoContro(this.media(q), q.rotta); return w ? VENTI[w] : null }
  /** Il tempo in quel punto, non sotto la camera: col fronte il nome di fondo può dire sereno. La nebbia vieta solo se ci si sta dentro: sopra il mare di nebbia c'è il sole. */
  brutto(x, z, y) {
    const C = this.M.cielo, f = C?.fronte, T = f?.tempo && C.B ? f.tempo(C.B, x, y, z, this.to ??= {}) : C?.T, nome = C?.meteo?.() ?? C?.nome
    if (nome === 'bufera' || nome === 'nevicata') return VIETATI[nome]; if (T?.neve > 0.35) return VIETATI[T.vento > 1.8 ? 'bufera' : 'nevicata']; if (T?.sotto > 0.2 || T?.foschia < 1200) return VIETATI.nebbia
    return f?.attivo && (f.dista?.(x, z) ?? Infinity) < REGOLE.fronte && !(f.passata?.(x, z) > 1500) ? 'Arriva la bufera: non si vola' : null
  }
  /** Il vento del prato senza le folate: una media di qualche secondo. */
  media(q) { if (this.wq !== q) { this.wq = q; const w = this.R.soffio(q.x, q.z, 2); this.wm = [w[0], w[1], w[2]] } return this.wm }
  annusa(q, dt) { const m = this.media(q), w = this.R.soffio(q.x, q.z, 2), k = 1 - exp(-dt / 2.5); for (let i = 0; i < 3; i++) m[i] += (w[i] - m[i]) * k }
  /** In volo: il vento di sempre, più la spinta della bufera se ci si finisce dentro. */
  soffio(x, z, h) { const w = this.R.soffio(x, z, h), o = this.wo ??= [0, 0, 0], b = this.M.nevicata?.bufera?.in?.(x, z); o[0] = w[0]; o[1] = w[1]; o[2] = w[2]; if (b?.[2] > 0) { const k = min(1, 7 / b[2]); o[0] += b[0] * k; o[2] += b[1] * k } return o }
  get attivo() { return !!this.fase }
  /** La vela tua, salvata nella partita: { vela: 1, piegata: 1 }. Si guadagna col primo volo da un prato finito bene; per riusarla va ripiegata. */
  get mia() { return this.R.A?.record?.parapendio ?? null }
  scrive(q) { const A9 = this.R.A; if (!A9?.record) return; A9.record.parapendio = { ...(A9.record.parapendio ?? {}), ...q }; A9.salva?.() }

  // ───────── I prati e i bersagli
  arreda(d, dt) {
    if (!this.luoghi.prepara(0.6)) return; if (!this.pronti) { this.pronti = true; this.posti = this.luoghi.lista.map((q) => ({ ...q })) }
    for (const q of this.posti) { const l = hypot(q.x - d.x, q.z - d.z); if (l < REGOLE.vede) { if (!q.g) this.pianta(q); q.g.visible = true; this.manica(q, dt, l) } else if (q.g) q.g.visible = false }
  }
  pianta(q) { const g = q.g = new THREE.Group(), s = sin(q.rotta), c = -cos(q.rotta), x = q.x - s * 4 - c * 7.5, z = q.z - c * 4 + s * 7.5; g.position.set(x, this.M.altezza(x, z), z); g.add(maglia(palo())); q.calza = maglia(calza()); q.perno = new THREE.Group(); q.perno.position.set(0, 3.5, 0); q.perno.add(q.calza); q.calza.position.x = 0.17; g.add(q.perno); this.g.add(g) }
  manica(q, dt, l) { const w = this.R.soffio(q.x, q.z, 3.5), v = hypot(w[0], w[2]), a = -atan2(w[2], w[0]); q.a = (q.a ?? a) + gira(a - (q.a ?? a)) * (1 - exp(-dt * 1.6)); q.cala = (q.cala ?? 1.2) + (1.35 * exp(-v / 2.6) - (q.cala ?? 1.2)) * (1 - exp(-dt * 1.4)); const t = this.aria.t; q.perno.rotation.set(0, q.a + 0.10 * sin(t * 1.7) * min(1, v / 4), -q.cala + 0.05 * sin(t * 5.3 + 1) * min(1, v / 4), 'YZX'); void l }
  /** Il bersaglio si stende quando si è in volo: il rifugio più vicino fra quelli a cui si arriva planando. Resta quello finché ci si può arrivare. */
  mira(dt) {
    if ((this.tb = (this.tb ?? 0) - dt) > 0) return; this.tb = 1; const v = this.volo, { M } = this; this.bers ??= new Map(); if (this.b && hypot(this.b.x - v.x, this.b.z - v.z) < max(160, (v.y - M.grezza(this.b.x, this.b.z)) * 6.5)) return; let b = null, m = 1500
    for (const r of this.M.M?.rifugi ?? []) { const l = hypot(r.p[0] - v.x, r.p[1] - v.z); if (l >= m) continue; if (!this.bers.has(r)) this.bers.set(r, bersaglio(this.M, r)); const e = this.bers.get(r); if (e && arriva(M, v.x, v.y, v.z, e, v.rotta)) { m = l; b = e } }
    if (b && b !== this.b) { this.b = b; this.telo ??= new Steso(18, 20, disegno, { opaco: 0.92 }); if (!this.telo.m.parent) this.g.add(this.telo.m); this.telo.metti(b.x, b.z, 0, (x, z) => this.M.altezza(x, z), 0.06) }
  }

  // ───────── Partire e smettere
  offri(d, k) {
    this.puo = null; if (this.fase || !this.pronti || !k.interagisce || (d.v ?? 0) > 5 || d.piedi?.dentro) return; let b = null, m = 60
    for (const q of this.posti) { const l = hypot(q.x - d.x, q.z - d.z); if (l < m) { m = l; b = q } } if (!b) return
    if (m < REGOLE.vicino) this.puo = b; else if (!this.detto) { this.detto = true; this.R.A?.avviso?.('Una manica a vento: da lì si vola', 'info', 2800) }
  }
  prendi(q) {
    const no = this.vieta(q), S = this.R.S; if (no) { this.R.A?.avviso?.(no, 'occhio', 2400); return false } const G = S.giro, d = S.d; if (G.mezzo || G.salita || G.stacco || d.caduta || d.aria) return false
    this.togli(); this.apiedi = !!d.piedi; this.G = G; this.d = d; this.fase = 'stende'; this.t = 0; this.da = [d.x, d.z, d.rotta]; this.q = q; this.volo.sci = !this.apiedi; this.volo.metti(q.x, q.z, q.rotta); this.vela ??= new Vela(); this.veste ??= this.monta(); this.g.add(this.vela.o, this.veste.g); this.vela.o.visible = this.veste.g.visible = true; this.rac = 1; this.fr = [0, 0]; this.yaw = undefined; this.piatto = this.dove = this.ancora = null; this.suP = this.racP = undefined; this.oss = { t: 0 }
    G.mezzo = this; d.mezzo = this; d.trick = null; d.v = 0; document.body.classList.add('guida'); vivo.manda('parapendio', { stato: 'stende', x: q.x, z: q.z }); return true
  }
  // ───────── Aprirla mentre si cade (src/tuffo.js, src/parapendio-apre.js)
  /** Si può tirare adesso? 'tempo': basta l'aria sotto · 'tardi': si apre solo a metà · null: niente vela o niente tuffo. */
  cade(d = this.R.S?.d) {
    const T = d?.tuffo, G = this.R.S?.giro; if (this.fase || !T || T.k < 0.35 || d.caduta || !d.aria || !this.mia?.vela || !this.mia.piegata || !G || G.mezzo || G.salita || G.stacco) return null
    const h = d.y - this.M.altezza(d.x, d.z), s = sin(d.rotta), c = -cos(d.rotta), scende = (this.M.altezza(d.x, d.z) - this.M.altezza(d.x + s * 6, d.z + c * 6)) / 6; return h > serve(-d.vy, limita(scende * d.v * 0.7, -8, 12)) * APRE.margine ? 'tempo' : h > 4 ? 'tardi' : null
  }
  apri() {
    const S = this.R.S, d = S?.d; if (!this.cade(d)) return false; const G = S.giro, v = this.volo, T = d.tuffo, s = sin(d.rotta), c = -cos(d.rotta), l = T.scivola ?? 0, V0 = [s * d.v - c * l, d.vy, c * d.v + s * l], y = d.y
    this.togli(); this.apiedi = false; this.G = G; this.d = d; this.q = null; v.sci = true; v.metti(d.x, d.z, d.rotta); v.y = y; [v.vx, v.vy, v.vz] = V0; v.fase = 'vola'; v.su = 1; v.durata = 0; v.h = y - this.M.altezza(d.x, d.z); v.yv = y
    this.ap = new Apertura(V0, d.rotta); this.T = { ...T }; this.k0 = T.k; d.tuffo = null; this.fase = 'apre'; this.t = 0; this.vela ??= new Vela(); this.veste ??= this.monta(); this.g.add(this.vela.o, this.veste.g); this.vela.o.visible = this.veste.g.visible = true; this.rac = 0; this.fr = [0, 0]; this.yaw = this.sc?.yaw; this.piatto = this.dove = this.ancora = this.stacca = null; this.suP = this.racP = undefined; this.oss = { t: 0 }; this.sospeso = 1; this.siede = this.scende = 0; this.pe = this.ro = 0; this.lon = 7; this.staccato = true; this.ta = 0
    G.mezzo = this; d.mezzo = this; d.trick = null; document.body.classList.add('guida'); this.scrive({ piegata: 0 }); this.R.G?.soffio?.(900, 260, 0.55, 0.30, { tipo: 'bandpass', attacco: 0.05 }); vivo.manda('parapendio', { stato: 'apre', x: v.x, y: v.y, z: v.z, alto: v.h, giu: -v.vy }); return true
  }
  /** La stoffa prende aria: si rallenta da caduta a volo. Vero se si è toccato terra prima del tempo. */
  strappo(dt) {
    const v = this.volo, a = this.ap, prima = a.k, n = max(1, Math.ceil(dt / 0.0125)); for (let i = 0; i < n; i++) { const [x, y, z] = a.passo(dt / n); v.x += x * dt / n; v.y += y * dt / n; v.z += z * dt / n; v.vx = x; v.vy = y; v.vz = z } v.va = v.v; v.sale = v.vy; v.h = v.y - this.M.altezza(v.x, v.z); v.durata = 0
    v.pendolo = -0.42 * sin(PI * a.k) * (1 - a.k * 0.5); v.becco = 0.16 * sin(PI * a.k * 2); v.carico = a.g // il corpo va avanti, la vela resta indietro, poi si rimettono in fila
    if (prima < 0.22 && a.k >= 0.22) { this.sc?.colpo?.(0.75); this.R.G?.soffio?.(190, 70, 0.32, 0.55, { tipo: 'lowpass', attacco: 0.01 }); this.R.A?.suono?.nota?.(96, 0.18, 0.12) }
    if (v.h <= 0) { const giu = -v.vy, corre = v.v; v.y = this.M.altezza(v.x, v.z); v.h = 0; if (a.k >= APRE.regge && giu < 5) { this.vola(); return false } // ce l'ha fatta per un soffio: ci pensa l'atterraggio di sempre
      v.fase = 'giu'; v.t = 0; v.su = 0.3; const { d } = this, botta = giu; vivo.manda('parapendio', { stato: 'atterra', come: 'brutto', tardi: true, botta, corre, durata: 0, aperta: a.k, x: v.x, y: v.y, z: v.z }); this.R.neve?.tonfo?.(v.x, v.y, v.z, 1.3, 1, v.vx * 0.3, v.vz * 0.3); this.sc?.colpo?.(1); this.R.A?.avviso?.('Troppo tardi: mezza aperta!', 'occhio', 2400); this.lascia(); d.v = min(9, max(3, corre * 0.6)); cadi(Object.assign(d, { immune: 0 }), 'scontro', 1, limita(botta / 14, 0.45, 1)); return true }
    if (a.fine) this.vola(); return false
  }
  vola() { const v = this.volo; this.fase = 'vola'; v.fase = 'vola'; v.durata = 1.2; v.yv = v.y; v.vp = 0.5; v.v0 = undefined; v.wy0 = undefined; this.ap = null; this.R.A?.avviso?.('Vela aperta!', 'bene', 1500); vivo.manda('parapendio', { stato: 'aperta', x: v.x, y: v.y, z: v.z, alto: v.h }) }
  /** Chi ha la vela sfatta sulle spalle si ferma e la ripiega: prima di allora non si apre. */
  piegaQui() {
    const S = this.R.S, G = S.giro, d = S.d, v = this.volo; if (G.mezzo || G.salita || G.stacco || d.caduta || d.aria) return false; this.togli(); this.G = G; this.d = d; this.apiedi = !!d.piedi; v.sci = !this.apiedi; v.metti(d.x, d.z, d.rotta ?? 0); v.fase = 'giu'; v.su = 0; this.vela ??= new Vela(); this.veste ??= this.monta(); this.g.add(this.vela.o, this.veste.g); this.vela.o.visible = this.veste.g.visible = true; this.rac = this.rac0 = 0.55; this.fr = [0, 0]; this.piatto = this.dove = this.ancora = null; this.suP = this.racP = undefined; this.yaw = undefined; this.oss = { t: 0 }; this.fase = 'ripone'; this.t = 0; this.sfusa = false; G.mezzo = this; d.mezzo = this; d.v = 0; document.body.classList.add('guida'); return true
  }
  /** Che cosa farebbe adesso il tasto «usa», quando non si sta già volando. */
  pronto() { return this.aperta === 'tempo' || this.aperta === 'tardi' ? 'apri' : this.racco ? 'giu' : this.puo ? 'puo' : this.sfusa ? 'piega' : null }
  /** Da mondo(): in tuffo si offre la vela; da fermi, se è sfatta, di ripiegarla. */
  zaino(d, k) {
    const era = this.aperta; this.aperta = this.cade(d); const q = this.mia; if (this.aperta === 'tempo' && !this.avvisata) { this.avvisata = true; this.R.A?.avviso?.('Vela pronta: aprila!', 'bene', 1800) } if (era === 'tempo' && this.aperta === 'tardi') this.R.A?.avviso?.('Troppo basso per la vela', 'occhio', 1500); if (!d.aria) this.avvisata = false
    const m = this.R.S?.m; if (this.aperta === 'tempo' && m && !m.leva) { const h = d.y - this.M.altezza(d.x, d.z); if (h < serve(-d.vy) * 1.5) this.apri() } // chi gioca col corpo non ha tasti: si apre da sola, per ultimo
    this.sfusa = !!(q?.vela && !q.piegata && !this.fase && !(this.resta > 0) && k.interagisce && (d.v ?? 0) < 0.8 && !d.piedi?.dentro)
  }

  /** Chiamato anche dal gioco quando porta altrove chi sta volando. */
  molla() { this.lascia(true) }
  lascia(via = false) {
    if (!this.fase) return; const { G, d } = this; this.fase = null; this.t = 0; this.via = 0; this.ancora = null; this.resta = via ? 0 : 1; if (G) G.mezzo = null; if (d) { d.mezzo = null; d.y = null; d.vy = 0; d.aria = 0; d.immune = max(d.immune ?? 0, 1) } document.body.classList.remove('guida'); const sc = this.sc; if (sc) { sc.posaPrima = null; sc.tu.gruppo.rotation.order = 'XYZ'; if (sc.tu.zaino) sc.tu.zaino.visible = this.conZaino ?? true } this.conZaino = undefined
    if (this.apiedi && d?.piedi && !via) d.piedi.scendi(d.rotta); if (via) this.togli(); if (this.veste) this.veste.g.visible = false
  }
  togli() { this.vela?.o.removeFromParent(); this.veste?.g.removeFromParent(); this.resta = 0; this.racco = false; this.ombra?.via(); if (this.telo?.m.parent) this.telo.m.removeFromParent(); this.b = null }
  monta() { const g = new THREE.Group(), o = { g, dorso: maglia(dorso()), seduta: maglia(seduta()), lacci: maglia(cosciali()), bret: [0, 1].map(() => maglia(bretella())), man: [0, 1].map(() => maglia(maniglia())) }; for (const b of o.bret) b.geometry = b.geometry.clone(); o.bret[0].scale.x = -1; g.add(o.dorso, o.seduta, o.lacci, ...o.bret, ...o.man); g.userData.senzaPiede = true; return o }

  /** Contro un muro, un albero o un pilone: si torna indietro fin dove è libero, la vela perde aria e si scende lungo l'ostacolo. */
  sbatte(u) {
    const v = this.volo, l = hypot(v.vx, v.vz) || 1, ux = v.vx / l, uz = v.vz / l; for (let i = 0; i < 24 && this.M.urto?.(v.x, v.z); i++) { v.x -= ux * 0.25; v.z -= uz * 0.25 }
    this.muro = { nx: -ux, nz: -uz, vx: v.vx, vz: v.vz, persa: l, durata: v.durata }; this.fase = 'urta'; this.t = 0; v.fase = 'giu'; v.t = 0; v.vx = -ux * 0.9; v.vz = -uz * 0.9; v.vy = min(v.vy, -0.5); this.sc?.colpo?.(0.7); this.M.urti?.suona?.('neve', 0.6, v.x, v.z); this.R.A?.avviso?.('Troppo basso!', 'occhio', 2200); void u
  }
  cala(dt) {
    const v = this.volo, m = this.muro, k = exp(-dt * 1.4), y = this.M.altezza(v.x, v.z); v.t += dt; v.vx *= k; v.vz *= k; const x = v.x + v.vx * dt, z = v.z + v.vz * dt; if (!this.M.urto?.(x, z)) { v.x = x; v.z = z } v.vy = max(-4.6, v.vy - 6 * dt); v.y += v.vy * dt; v.su = max(0.22, v.su - dt * 0.85); v.rollio *= exp(-dt * 3); v.becco *= exp(-dt * 2); v.h = max(0, v.y - y); if (v.y > y) return false
    v.y = y; v.h = 0; const botta = min(8, 3 + 0.35 * m.persa); vivo.manda('parapendio', { stato: 'atterra', come: 'brutto', contro: true, botta, durata: m.durata, x: v.x, y, z: v.z }); this.R.neve?.tonfo?.(v.x, y, v.z, 1.1, 0.8, 0, 0); v.vx = v.vz = v.vy = 0; const { d } = this; this.lascia(); d.v = 1.6; cadi(Object.assign(d, { immune: 0 }), 'urto', undefined, limita(botta / 9, 0.4, 1), datiUrto(m.nx, m.nz, m.vx, m.vz, m.persa)); return true
  }
  /** La vela rimasta sulla neve dopo una caduta: ci si torna accanto e la si raccoglie. */
  riprendi() {
    const S = this.R.S, G = S.giro, d = S.d, v = this.volo; if (G.mezzo || G.salita || G.stacco || d.caduta || !this.dove) return false; this.G = G; this.d = d; this.apiedi = !!d.piedi; v.sci = !this.apiedi; this.ancora = { ...this.dove }; this.da = [d.x, d.z, d.rotta ?? 0]; v.fase = 'giu'; v.vx = v.vz = v.vy = 0; v.rollio = v.becco = 0; this.resta = 0; this.racco = false; this.yaw = undefined; this.oss = { t: 0 }; this.fase = 'ripone'; this.t = 0; this.rac0 = this.rac; this.veste.g.visible = true; G.mezzo = this; d.mezzo = this; d.v = 0; document.body.classList.add('guida'); return true
  }
  /** Che cosa c'è sulla strada di chi parte da q: gente, cavi o case. Solo un avviso: chi insiste parte. */
  davanti(q) {
    const { M, R } = this, s = sin(q.rotta), c = -cos(q.rotta), y = M.altezza(q.x, q.z); for (let l = 6; l <= 48; l += 6) if (R.gente?.(q.x + s * l, q.z + c * l, 4.5)) return 'Gente davanti: aspetta che passi'
    for (let l = 40; l <= 320; l += 5) for (const a of [-8, 0, 8]) { const x = q.x + s * l - c * a, z = q.z + c * l + s * a, giu = y - l / 7; if (giu - M.grezza(x, z) < 12 && M.urto?.(x, z)) return 'Ostacoli davanti: gira appena stacchi'; if (!a && this.cavo(x, giu, z, 14)) return 'Cavi davanti: gira appena stacchi' } return null
  }
  /** C'è una fune entro quei metri da quel punto dell'aria? */
  cavo(x, y, z, r) { for (const i of this.M.impianti ?? []) { if (!i.quota || !i.L) continue; const dx = x - i.valle[0], dz = z - i.valle[1], s = dx * i.ux + dz * i.uz; if (s < 0 || s > i.L || abs(dx * i.uz - dz * i.ux) > r) continue; if (abs(i.quota(s) - y) < r) return true } return false }
  /** In volo si guarda dove si sarà fra poco. */
  avvista(dt) {
    if ((this.ta = (this.ta ?? 0) - dt) > 0) return; this.ta = 0.35; const { M, R, volo: v } = this; if (v.durata < 1.5) return; let che = null
    for (let t = 1; t <= 6 && !che; t += 0.5) { const x = v.x + v.vx * t, z = v.z + v.vz * t, y = v.y + v.sale * t, h = y - M.altezza(x, z); if (h < -4) break; che = this.cavo(x, y, z, 9) ? 'Cavi davanti: gira!' : h < 24 && h < altoOstacolo(M, x, z) + 1.2 ? 'Ostacolo davanti: gira!' : h < 3.5 && t < 4 && R.gente?.(x, z, 3) ? 'Gente davanti: gira!' : null }
    if (che) { this.ta = 5; R.A?.avviso?.(che, 'occhio', 2600); vivo.manda('parapendio', { stato: 'pericolo', che, x: v.x, y: v.y, z: v.z }) }
  }

  // ───────── I comandi: stanno davanti a quelli dei mezzi, senza cambiarli
  aggancia() {
    const Z = this.M.mezzi; if (!Z || Z.parapendio) return; Z.parapendio = this; const tasti = Z.tasti.bind(Z), usa = Z.usa.bind(Z), cartello = Z.cartello.bind(Z)
    Z.tasti = (L, giu, premuti, lasciati) => {
      const mio = this.fase, che = this.pronto(), colpo = giu.has('usa') && !this.eraUsa, salta = giu.has('salto') && !this.eraSalto; this.eraUsa = giu.has('usa'); this.eraSalto = giu.has('salto'); if (!mio && !(che && !Z.puo && !Z.q)) return tasti(L, giu, premuti, lasciati)
      if (mio) { const c = this.c; c.gas = L.y; c.sterzo = L.x; c.su = giu.has('salto'); this.letto = true; if (salta) this.tira() } if (colpo) this.usa(); if (mio || this.fase) { for (const S of [premuti, lasciati]) for (const k of ['usa', 'salto', 'trick', 'parla', 'spara', 'mira', 'zaino', 'rifai']) S.delete(k); for (const k of ['usa', 'salto', 'trick', 'mira']) giu.delete(k) }
    }
    Z.usa = () => (this.fase || (this.pronto() && !Z.puo && !Z.q) ? this.usa() : usa()); Z.cartello = () => { if (this.fase || (this.pronto() && !Z.puo && !Z.q && !Z.cannone?.e)) this.cartello(Z); else { if (this.scritto) { this.scritto = ''; Z.scritto = null } cartello() } }
    Object.defineProperty(Z, 'spara', { configurable: true, get: () => Z._spara ?? (Z.puo ? null : this.aperta || this.sfusa ? this.R.S?.d : this.racco ? this.dove : this.puo), set: (v) => { Z._spara = v } }) // così «usa» vale anche sugli sci, come davanti a un cannone
  }
  usa() { if (!this.fase) { const c = this.pronto(); return c === 'apri' ? this.apri() : c === 'giu' ? this.riprendi() : c === 'puo' ? this.prendi(this.puo) : c === 'piega' && this.piegaQui() } if (this.fase === 'stesa') return this.riponi(); if (this.fase === 'vola' && this.volo.fase === 'giu') return this.riponi() }
  tira() { if (this.fase === 'stesa') { const no = this.vieta(this.q); if (no) { this.R.A?.avviso?.(no, 'occhio', 2200); return } const c = this.t > (this.detta ?? -1) + 8 || this.detta === undefined ? this.davanti(this.q) : null; if (c) { this.detta = this.t; this.R.A?.avviso?.(c, 'occhio', 3200); return } this.fase = 'vola'; this.ta = 0; this.staccato = false; this.volo.tira() } }
  riponi() { if (this.fase === 'ripone') return; this.fase = 'ripone'; this.t = 0; this.rac0 = this.rac }
  cartello(Z) {
    const f = this.fase, v = this.volo, stato = !f ? this.pronto() ?? '' : f === 'stesa' ? 'stesa' : f === 'vola' ? (v.fase === 'giu' ? 'giu' : v.fase === 'vola' ? 'vola' : 'corre') : '', cosa = `para${stato}${document.body.dataset.leva}`; if (cosa === this.scritto || !Z.box) return; this.scritto = cosa; Z.scritto = cosa; Z.box.classList.toggle('su', !!stato && stato !== 'corre'); const t = (k, n, f = '') => `<button type="button" ${k === 'usa' ? 'data-usa' : 'tabindex="-1"'} class="${f}">${Z.segno(k)}${n}</button>`
    Z.box.innerHTML = stato === 'puo' ? t('usa', 'Stendi la vela <small>Parapendio</small>', 'forte') : stato === 'stesa' ? t('salto', 'Tira le bretelle', 'forte') + t('usa', 'Riponi') : stato === 'vola' ? t('salto', 'Freni a fondo') : stato === 'giu' ? t('usa', 'Raccogli la vela', 'forte') : stato === 'apri' ? t('usa', 'Apri la vela', 'forte') : stato === 'piega' ? t('usa', 'Ripiega la vela') : ''
  }

  // ───────── Un passo: da Giro.passo mentre si vola
  passo(dt, m) {
    let appena = false; dt = min(dt, 0.1); const { d, volo: v, c } = this, Z = this.M.mezzi; if (!this.letto) { Z?.colCorpo(m, c); c.corpo = true } else c.corpo = false; this.letto = false; this.t += dt
    if (this.fase === 'stende') { const k = liscio(0, REGOLE.stende * 0.55, this.t); d.x = this.da[0] + (this.q.x - this.da[0]) * k; d.z = this.da[1] + (this.q.z - this.da[1]) * k; d.rotta = this.da[2] + gira(this.q.rotta - this.da[2]) * k; this.rac = 1 - liscio(0.8, REGOLE.stende, this.t); if (this.t >= REGOLE.stende) { this.fase = 'stesa'; this.t = 0; this.detta = undefined } d.y = this.M.altezza(d.x, d.z) }
    else if (this.fase === 'stesa') { if (c.corpo && this.t > 4 && (this.tc = (this.tc ?? 0) - dt) <= 0) { this.tc = 1; if (this.t > 16 || !this.davanti(this.q)) this.tira(); else if (this.detta === undefined) this.tira() } }
    else if (this.fase === 'ripone') {
      const a = this.ancora, tardi = a ? 0.8 : 0; v.passo(dt, {}); if (a) { const k = liscio(0, 0.9, this.t); v.x = this.da[0] + (a.x - this.da[0]) * k; v.z = this.da[1] + (a.z - this.da[1]) * k; v.rotta = this.da[2] + gira(a.rotta - this.da[2]) * k; v.y = this.M.altezza(v.x, v.z) }
      this.rac = max(this.rac0, liscio(tardi, tardi + REGOLE.raccoglie, this.t)); if (this.t > tardi + REGOLE.raccoglie + 0.2) { if (this.mia?.vela && !this.mia.piegata) { this.scrive({ piegata: 1 }); this.R.A?.avviso?.(this.tua ? 'La vela è tua: aprila in un tuffo' : 'Vela di nuovo nello zaino', 'bene', this.tua ? 3400 : 2000); this.tua = false } return this.lascia() }
    } else if (this.fase === 'urta' && this.cala(dt)) return
    else if (this.fase === 'apre') { if (this.strappo(dt)) return; appena = this.fase === 'vola' }
    if (this.fase === 'vola' && !appena) { // il fotogramma in cui finisce di aprirsi si è già mosso
      const terra = v.fase !== 'vola', giu = c.corpo ? c.gas : max(0, -c.gas), freno = terra ? (c.su && v.fase === 'corsa' && v.t > 1.2 || giu > 0.9 ? 1 : 0) : c.su ? 1 : giu * 0.82, spinta = !terra && !c.corpo ? max(0, c.gas) : 0
      v.passo(dt, { peso: terra ? c.sterzo : this.confine(c.sterzo), freno, spinta }); if (v.fase === 'vola' && v.h < 22 && v.durata > 1) { const u = this.M.urto?.(v.x, v.z); if (u && v.h < altoOstacolo(this.M, v.x, v.z)) this.sbatte(u) } // alberi, piloni e case fermano chi passa basso
      for (const e of v.eventi.splice(0)) if (this.fatto(e)) return
      if (v.fase === 'vola') { this.mira(dt); this.aquila(dt); this.meteo(dt); this.avvista(dt); if (d.trattieni) d.trattieni = false }
      if (v.fase === 'giu' && c.corpo && v.t > 3) this.riponi()
    }
    if (this.fase !== 'stende') { d.x = v.x; d.y = v.y; d.z = v.z; d.rotta = v.rotta }
    d.s = -d.z; d.v = this.fase === 'vola' || this.fase === 'apre' ? v.v : 0; d.max = max(d.max ?? 0, d.v); d.vy = d.aria = 0; d.spigolo = d.giro = d.piega = d.sbando = d.derapata = d.spazza = 0; d.corsa = undefined; d.immune = max(d.immune ?? 0, 0.5); d.rischio = 0; d.mezzo = this; d.caduta = null
    // le mani: alte da sole, giù con i freni; quella interna tira un po' mentre si gira
    for (const i of [0, 1]) { const vuole = limita(v.freno + max(0, (i ? 1 : -1) * v.peso) * 0.35 * (v.fase === 'vola' ? 1 : 0), 0, 1); this.fr[i] += (vuole - this.fr[i]) * (1 - exp(-dt * 12)) }
    this.voce(dt)
  }
  /** Al bordo della valle si torna indietro da soli, piano. */
  confine(x) { const { min: a, max: b } = this.M, v = this.volo; if (!a || !b) return x; const f = max(a[0] + 160 - v.x, v.x - b[0] + 160, a[1] + 160 - v.z, v.z - b[1] + 160); if (f <= 0) return x; const g = gira(atan2((a[0] + b[0]) / 2 - v.x, v.z - (a[1] + b[1]) / 2) - v.rotta), k = limita(f / 60, 0, 1); return x * (1 - k) + limita(g * 1.5, -1, 1) * k }
  /** Quel che succede in volo diventa avvisi, premi, neve e fatti per chi ascolta. Torna vero se il volo è finito qui. */
  fatto(e) {
    const { R, volo: v, d } = this, A9 = R.A, di = (t, k = 'info', ms = 2200) => A9?.avviso?.(t, k, ms), manda = (stato, q = {}) => vivo.manda('parapendio', { stato, x: v.x, y: v.y, z: v.z, ...q })
    if (e.tipo === 'sopra') { di('Corri!', 'bene', 1500); A9?.suono?.nota?.(294, 0.2, 0.08) }
    if (e.tipo === 'stacca') { if (!this.staccato) di('Si vola!', 'bene', 1800); this.staccato = true; manda('stacca') }
    if (e.tipo === 'ricade' || e.tipo === 'rinuncia') { di('La vela ricade: riprova', 'info', 2000); this.riponi() }
    if (e.tipo === 'stallo') { di('Stallo! Alza le mani', 'occhio', 2200); manda('stallo') } if (e.tipo === 'ripresa') di('Ripresa', 'bene', 1300); if (e.tipo === 'chiude') { di('Mezza vela chiusa: tieni un po’ di freno', 'occhio', 2600); manda('chiusa') } if (e.tipo === 'riapre') di('Riaperta', 'bene', 1300)
    if (e.tipo === 'atterra') {
      const f = limita(e.botta / 5, 0.1, 1); R.neve?.tonfo?.(v.x, v.y, v.z, 0.4 + 0.9 * f, f, v.vx * 0.4, v.vz * 0.4); this.sc?.colpo?.(f); this.M.urti?.suona?.('neve', 0.2 + 0.5 * f, v.x, v.z); const m = this.b ? hypot(this.b.x - v.x, this.b.z - v.z) : 1e9; manda('atterra', e)
      if (e.come === 'brutto') { di('Che botta!', 'occhio', 2200); this.lascia(); d.v = min(9, max(3, e.corre)); cadi(Object.assign(d, { immune: 0 }), 'scontro', e.storto > 0.2 ? (v.rollio < 0 ? -1 : 1) : 1, limita(e.botta / 9, 0.4, 1)); return true }
      if (this.q && !this.mia?.vela) { this.scrive({ vela: 1, piegata: 0 }); this.tua = true }
      let premio = REGOLE.premi[e.come] * limita(e.durata / 40, 0.2, 2.5); if (m < this.b?.r) { const giusto = 1 - m / this.b.r; premio += REGOLE.premi.centro * (0.35 + 0.65 * giusto); di(`${m < 1.8 ? 'Centro!' : `Sul bersaglio, a ${m.toFixed(1).replace('.', ',')} m`} +${Math.round(premio)}`, 'bene', 3200); manda('bersaglio', { metri: m }) } else if (m < 22) { premio += REGOLE.premi.centro * 0.25; di(`A ${Math.round(m)} m dal bersaglio +${Math.round(premio)}`, 'bene', 3200); manda('bersaglio', { metri: m }) } else di(`${COME[e.come]}: ${Math.round(e.durata)} s in volo +${Math.round(premio)}`, 'bene', 3000)
      if (premio > 0) A9?.moneta?.(Math.round(premio));
    }
    return false
  }
  /** L'aquila gira da sola sopra la cima; chi le sta vicino per un po' vola con lei. */
  aquila(dt) {
    const v = this.volo, O = this.oss; if (O.fatta) return; let b = null, m = 1e9; for (const u of this.M.animali?.uccelli ?? []) if (u.nome === 'aquila' && u.vivo) { const l = hypot(u.x - v.x, u.y - v.y, u.z - v.z); if (l < m) { m = l; b = u } } this.uc = b; this.ud = m; if (!b) return
    if (m < 260 && !O.vista) { O.vista = true; this.R.A?.avviso?.('Un’aquila! Seguila', 'info', 2400) } O.t = m < REGOLE.aquila ? O.t + dt : max(0, O.t - dt * 0.5); if (O.t > REGOLE.insieme) { O.fatta = true; const p = REGOLE.premi.aquila; this.R.A?.avviso?.(`Voli con l’aquila +${p}`, 'bene', 3200); this.R.A?.moneta?.(p); vivo.manda('parapendio', { stato: 'aquila', x: v.x, y: v.y, z: v.z }) }
  }
  meteo(dt) { if (this.oss.meteo || (this.tm = (this.tm ?? 0) - dt) > 0) return; this.tm = 1; const v = this.volo; if (this.brutto(v.x, v.z, v.y)) { this.oss.meteo = true; this.R.A?.avviso?.('Il tempo peggiora: scendi', 'occhio', 3000) } }
  /** Il vento nelle orecchie sale con la velocità; il vario canta quando si sale. */
  voce(dt) {
    if ((this.tv = (this.tv ?? 0) - dt) > 0) return; const v = this.volo, { G, A } = this.R; if (this.fase !== 'vola' || v.fase !== 'vola') { this.tv = 0.3; return } G?.soffio?.(380 + 55 * v.va, 300 + 50 * v.va, 0.7, limita(v.va / 60, 0.05, 0.3), { tipo: 'bandpass', attacco: 0.25 })
    if (v.sale > 0.35) A?.suono?.nota?.(620 + 170 * min(4, v.sale), 0.08, 0.05); this.tv = v.sale > 0.35 ? limita(0.62 - 0.1 * v.sale, 0.25, 0.6) : 0.6
  }

  // ───────── Quel che si vede ogni fotogramma (RegiaMontagna.passo): arredo, e la vela lasciata a terra dopo una caduta
  mondo(dt, k) {
    this.aggancia(); this.aria.passo(dt); const d = k.d; this.arreda(d, dt); this.offri(d, k); this.zaino(d, k); { const q = this.puo ?? (this.fase === 'stesa' ? this.q : null); if (q) this.annusa(q, dt) } this.racco = false; if (this.fase || !this.vela?.o.parent) return
    if (this.resta > 0) { const v = this.volo, o = this.dove ??= { x: v.x, y: v.y + REGOLE.petto, z: v.z, rotta: v.rotta }, c = this.sc?.c; if (this.rac < 1) { this.volo.passo(dt, {}); o.y += (this.M.altezza(o.x, o.z) + 0.3 - o.y) * (1 - exp(-dt * 5)); const l = hypot(d.x - o.x, d.z - o.z), stanca = l > 28 || (this.via = (this.via ?? 0) + dt) > REGOLE.aspetta; if (stanca) this.rac = min(1, this.rac + dt * 0.7); this.racco = !stanca && l < REGOLE.vela && !!k.interagisce && !d.caduta && (d.v ?? 0) < 3; if (this.racco && !this.detta2) { this.detta2 = true; this.R.A?.avviso?.('Raccogli la vela', 'info', 2400) } const D = c ? hypot(o.x - c.position.x, o.z - c.position.z) : 14; this.disponi(o, D); this.sbuffa(dt, o); this.getta(D) } else { this.detta2 = false; this.togli() } }
  }
  /** Con la vela in aria l'ombra è la sua sagoma disegnata sulla neve; stesa a terra è quella vera del sole. */
  getta(D) {
    const C = this.M.cielo, S = C?.sole, v = this.volo, W = this.vela, su = this.fase === 'stende' || this.fase === 'stesa' ? 0 : v.su, alta = su > 0.14 && this.rac < 0.3; let si = false
    if (alta) { this.ombra ??= new OmbraVela(); if (!this.ombra.s.m.parent) this.g.add(this.ombra.s.m); let s = null; if (S) { s = this.ss ??= { x: 0, y: 1, z: 0 }; const l = hypot(S.x, S.y, S.z) || 1; s.x = S.x / l; s.y = S.y / l; s.z = S.z / l } const M = this.M, lontana = D > 160; si = this.ombra.passo(W, s, s ? (1 - (C.T?.grigio ?? 0)) * liscio(0.10, 0.28, s.y) * (1 - (C.notte ?? 0)) : 0, (x, z) => (lontana ? M.grezza(x, z) : M.altezza(x, z)), D) } else this.ombra?.via()
    W.m.castShadow = W.funi.castShadow = !alta; return si
  }
  /** La neve che la stoffa muove: strisciando mentre la si tira, con uno sbuffo largo quando cade, un poco mentre la si raccoglie. o: dove è appesa. */
  sbuffa(dt, o) {
    const N = this.R.neve, v = this.volo; if (!N?.striscio || !o || !(dt > 0)) return; const su = this.fase === 'stende' || this.fase === 'stesa' ? 0 : v.su, prima = this.suP ?? su, rac = this.rac, primaR = this.racP ?? rac; this.suP = su; this.racP = rac
    const c = cos(o.rotta), s = sin(o.rotta), a = (x, z, f) => { const u = o.x + x * c - z * s, w = o.z + x * s + z * c; f(u, this.M.altezza(u, w), w) }, av = (k) => [s * k, -c * k]
    if (su > prima && su < 0.42 && v.fase === 'gonfia') { const k = 1 - liscio(0.25, 0.42, su), [x, z] = av(1.6 + v.v * 0.4); a(0, 7.2 - 3 * su, (u, y, w) => N.striscio(u, y, w, x, z, 8.6, 150 * k * dt)) } // il bordo di dietro striscia finché non si stacca
    if (prima > 0.2 && su <= 0.2 && rac < 0.3) for (const x of [-4, -2, 0, 2, 4]) a(x, 6.3 - 0.05 * x * x, (u, y, w) => N.tonfo(u, y, w, 1.1, 0.42, -s * 1.5, c * 1.5)) // tocca: l'aria sotto scappa e porta via la neve
    else if (su < prima && su < 0.2 && rac < 0.3) { const k = 70 * dt, [x, z] = av(-2.2); a(0, 7.6, (u, y, w) => N.striscio(u, y, w, x, z, 9, k)); for (const l of [-1, 1]) a(l * 4.9, 6.4, (u, y, w) => N.striscio(u, y, w, c * l * 1.8, s * l * 1.8, 2.6, k * 0.4)) }
    if (rac !== primaR && rac > 0.02 && rac < 0.85) { const [x, z] = av(rac > primaR ? 1.3 : -1.3); a(0, 6.4 - 5 * rac, (u, y, w) => N.striscio(u, y, w, x, z, 9 - 7.5 * rac, 34 * dt)) }
  }
  /** La vela attorno al punto a cui è appesa. dove: { x, y, z, rotta } del petto. */
  disponi(o, D) {
    if (!o) return; const v = this.volo, W = this.vela, g = W.o, su = this.fase === 'stende' || this.fase === 'stesa' ? 0 : v.su, alto = su >= 0.999; g.position.set(o.x, o.y, o.z); g.quaternion.setFromEuler(E.set(alto ? v.becco : 0, -o.rotta, alto ? -v.rollio : 0, 'YXZ'))
    const s = this.s ??= {}; s.su = su; s.a = alto ? (v.stato === 'stallo' ? 0.35 : v.stato === 'riprende' ? 0.5 + 0.5 * liscio(0, 1.2, v.ts) : 1) : liscio(0.04, 0.55, su); s.freni = this.fr; s.chiusa = v.stato === 'chiusa' ? v.chiusa : v.stato === 'stallo' ? 0.25 : 0; s.lato = v.lato; s.raccolta = this.rac; s.t = this.aria.t; s.apre = this.fase === 'apre' ? this.ap.larga : this.resta > 0 && !this.fase ? 1 : undefined; s.tesa = this.fase === 'apre' ? this.ap.tesa : undefined; s.mani = this.fase ? this.mani : null; s.molle = 1 - liscio(0.02, 0.2, su); s.scuote = limita(0.25 + this.aria.mossa + (v.stato === 'bene' ? 0 : 1.6) + (1 - s.a) * su * 2, 0, 2.4)
    s.sfatta = this.fase === 'stende' || this.fase === 'stesa' || (this.fase === 'vola' && v.fase !== 'giu') ? 0 : 1; W.aggiorna(s, D, alto ? null : this.neve(o))
  }
  /** La neve attorno, nel sistema della vela: letta a maglie di settanta centimetri e tenuta finché ci si sta sopra. */
  neve(o) {
    const N = 34, K = 0.7; let G = this.piatto; if (!G || hypot(G.x - o.x, G.z - o.z) > 4 || abs(gira(G.r - o.rotta)) > 0.4) { G = this.piatto = { x: o.x, z: o.z, r: o.rotta, H: G?.H ?? new Float32Array((N + 1) ** 2) }; const bx = o.x - sin(o.rotta) * 4, bz = o.z + cos(o.rotta) * 4; G.x0 = bx - N * K / 2; G.z0 = bz - N * K / 2; for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= N; i++) G.H[k++] = this.M.altezza(G.x0 + i * K, G.z0 + j * K) }
    const c = cos(o.rotta), s = sin(o.rotta), H = G.H; return (x, z) => { const u = limita((o.x + x * c - z * s - G.x0) / K, 0, N - 0.001), v = limita((o.z + x * s + z * c - G.z0) / K, 0, N - 0.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * (N + 1) + i; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + N + 1] * (1 - a) + H[k + N + 2] * a) * b - o.y }
  }

  // ───────── Chi vola, visto da fuori (da scena.scorri)
  scena(sc, dt, posaIdeale) {
    this.sc = sc; const v = this.volo, d = this.d, tu = sc.tu, tf = v.fase, urta = this.fase === 'urta', apre = this.fase === 'apre', aria = this.fase === 'vola' && tf === 'vola' || urta || apre, posa = this.scende = (this.scende ?? 0) + ((aria && !urta && v.durata > 8 && v.h < 7 && v.sale < 0.4 ? 1 : 0) - (this.scende ?? 0)) * (1 - exp(-dt * 2.4)), w = this.siede = (this.siede ?? 0) + ((aria && !urta && !apre && v.h > 0.9 && v.durata > 0.4 ? 1 - 0.82 * posa : 0) - (this.siede ?? 0)) * (1 - exp(-dt * (aria && !urta ? 2.4 : 6))), corre = this.fase === 'vola' && (tf === 'corsa' || tf === 'gonfia'); tu.chi = d; sc.saliva = false; sc.trAp.ult = null
    if (tu.zaino) { this.conZaino ??= tu.zaino.visible; tu.zaino.visible = false } // a ogni fotogramma: chi scende dagli sci se lo rimette
    const passo = this.passoT = (this.passoT ?? 0) + dt * (2.2 + v.v * 1.15), piedi = this.apiedi ? 1 : 0, f = v.freno, chino = this.fase === 'stende' ? sin(PI * limita(this.t / REGOLE.stende, 0, 1)) : this.fase === 'ripone' ? sin(PI * limita(this.t / REGOLE.raccoglie, 0, 1)) : 0
    const ripido = piedi ? 0 : this.ripido = (this.ripido ?? 0) + (max(0, -atan2(this.M.altezza(d.x + sin(d.rotta) * 0.8, d.z - cos(d.rotta) * 0.8) - this.M.altezza(d.x - sin(d.rotta) * 0.8, d.z + cos(d.rotta) * 0.8), 1.6)) * 57.3 - (this.ripido ?? 0)) * (1 - exp(-dt * 6)) // gli sci seguono il pendio, il busto no: chi tira la vela è chino verso valle, non sdraiato
    const p = { ...posaIdeale(0), rotta: 0, spigolo: 0, angolazione: v.peso * 24 * w, giroSpalle: v.peso * 14, bustoAvanti: max(-12, (corre ? 34 - 14 * v.su : 14) - 0.85 * ripido) * (1 - w) + (-17 - 7 * v.spinta + 9 * f) * w + 10 * posa + (urta ? 26 : 0) + 38 * chino, piega: (corre ? 34 : tf === 'giu' && this.fase === 'vola' ? 30 + 40 * exp(-v.t * 3) : 22) * (1 - w) + (96 - 42 * v.spinta) * w + 20 * chino, base: 1, larghi: [0.02, 0.02], scalzo: piedi, passi: piedi && corre ? [0.42 * sin(passo), -0.42 * sin(passo)] : [(0.13 * v.peso + 0.02 * sin(sc.t * 1.3)) * w, (-0.13 * v.peso - 0.02 * sin(sc.t * 1.3 + 0.7)) * w], alzaS: piedi && corre ? 0.16 * max(0, cos(passo)) : (0.26 + 0.07 * max(0, v.peso)) * w, alzaD: piedi && corre ? 0.16 * max(0, -cos(passo)) : (0.26 + 0.07 * max(0, -v.peso)) * w, sede: { w, y: 0.80, z: 0.36 - 0.14 * v.spinta, appesi: true }, sparisce: [1, 1], testaG: v.peso * 22 * w, testaS: aria ? -10 : corre && v.su < 0.9 ? 6 : 0, tempo: sc.t, vento: limita(v.va / 16, 0, 1) }
    // le mani: sulle bretelle mentre la vela sale, poi sui comandi
    const T = this.appigli(p, apre ? liscio(0.45, 0.95, this.ap.k) : corre || aria || this.fase === 'stesa' || tf === 'giu' ? 1 - chino : 0); if (tu.dita?.pronte) p.tiene = (t, petto) => { for (const i of [0, 1]) { this.presa(t, i, T[i], petto) } return TIENE }
    const X = d.x, Y = d.y ?? this.M.altezza(d.x, d.z), Z = d.z, P = REGOLE.petto; tu.gruppo.rotation.order = 'XYZ'; this.giro(X, Z, aria, piedi, dt, QT); if (apre) this.raddrizza(p, QT); tu.gruppo.quaternion.copy(QT); tu.applica(apre ? posaTuffo(p, this.T9) : p); Q.copy(QT); A.set(0, P * this.sospeso, 0).applyQuaternion(Q); tu.gruppo.quaternion.copy(Q); tu.gruppo.position.set(X - A.x, Y + P * this.sospeso - A.y, Z - A.z); if (apre) { if (!this.stacca) { const b = 0.86, da = B.set(0, b, 0).applyQuaternion(Q); this.stacca = V(X, Y + b, Z).sub(da).sub(tu.gruppo.position) } tu.gruppo.position.addScaledVector(this.stacca, 1 - liscio(0, 0.8, this.ap.k)) } if (piedi) d.piedi?.spoglia?.(tu, true); tu.gruppo.updateMatrixWorld(true); tu.gruppo.visible = true; sc.posaPrima = tu.posa
    // il petto vero di questo fotogramma: lì sono agganciate bretelle e vela
    const N = tu.punti; if (N?.petto) { tu.gruppo.localToWorld(TANA.copy(N.petto)) } else TANA.set(X, Y + P, Z); const o = this.dove ??= {}; o.x = TANA.x; o.y = TANA.y; o.z = TANA.z; o.rotta = d.rotta
    const D = sc.c.position.distanceTo(TANA); this.veste.g.visible = this.vela.o.visible = true; this.vesti(tu, N, o); const dv = this.ancora ? this.accosta(o) : o; this.disponi(dv, D); this.sbuffa(dt, dv); this.getta(D); this.inquadra(sc, dt, o, aria)
  }
  /** Chi torna alla vela non se la tira dietro: resta dov'era finché le si arriva accanto. */
  accosta(o) { const a = this.ancora, b = this.appo ??= {}, k = liscio(0.5, 1.3, this.t); for (const n of ['x', 'y', 'z']) b[n] = a[n] + (o[n] - a[n]) * k; b.rotta = a.rotta; return b }
  /** Come sta il corpo nel mondo: appeso alla vela in volo, in piano col pendio con gli sci a terra. Si passa dall'uno all'altro in un attimo, senza scatti; le mani si calcolano dopo, su questo. */
  giro(x, z, aria, piedi, dt, q) {
    const v = this.volo, a = this.d.rotta, k = this.sospeso = limita((this.sospeso ?? 0) + (aria ? 5 : -5) * dt, 0, 1), s = sin(a), c = -cos(a); if (aria) { this.pe = v.pendolo * 0.7 - v.becco * 0.1; this.ro = -v.rollio }
    const p = piedi ? 0 : atan2(this.M.altezza(x + s * 0.8, z + c * 0.8) - this.M.altezza(x - s * 0.8, z - c * 0.8), 1.6); return q.setFromEuler(E.set(p * (1 - k) + (this.pe ?? 0) * k, -a, (this.ro ?? 0) * k, 'YXZ'))
  }
  /** Mentre la vela si apre il corpo passa da steso ad appeso: l'assetto del tuffo si scioglie con la frenata. */
  raddrizza(p, q) {
    const T = this.T, k = 1 - liscio(0.04, 0.72, this.ap.k), F = this.T9 ??= {}; T.k = this.k0 * k; T.t += 1 / 60; Object.assign(F, { tuffo: T, vy: this.volo.vy, caduta: null, attrezzo: this.d.attrezzo, guardia: this.d.guardia, fakie: this.d.fakie }); q.multiply(Q1.setFromAxisAngle(ASSE, assetto(T) * PI / 180)); const vita = ((T.resto ?? 0) + (T.fianco ?? 0)) * k; if (vita) q.multiply(Q1.setFromAxisAngle(B.set(0, 1, 0), -vita)); void p
  }
  /** Dove vanno le mani, nel sistema del petto della vela. */
  appigli(p, k) {
    const v = this.volo, sale = this.fase === 'vola' && (v.fase === 'gonfia' || v.fase === 'giu') ? 1 - liscio(0.7, 1, v.su) : this.fase === 'stesa' || this.fase === 'ripone' ? 1 : 0, posa = this.fase === 'ripone' ? liscio(0, 0.35, this.t) : 0; // a terra le mani scendono con la vela, e chi raccoglie lascia le maniglie appoggiate agli spallacci
     for (const i of [0, 1]) { const l = i ? 1 : -1, f = this.fr[i], m = this.mani[i]; m.set(l * (0.27 + 0.06 * sin(PI * f)), 0.39 - 0.65 * f, -0.235 - 0.09 * sin(PI * f)); if (sale) m.lerp(this.fase === 'vola' && v.fase === 'gonfia' ? B.set(l * 0.31, 0.12 + 0.26 * v.su, -0.215) : B.set(l * 0.27, -0.06 + 0.34 * v.su, -0.20 - 0.04 * v.su), sale); if (posa) m.lerp(B.set(l * 0.20, -0.17, -0.12), posa); m.k = k } return this.mani
  }
  presa(tu, i, m, c) {
    const l = i ? 1 : -1, f = this.fr[i], T = TIENE[i]; // le nocche in su con le mani alte, in avanti quando si tira
    this.asse(i, m, BY).multiplyScalar(-l).applyQuaternion(this.storta(Q1)).applyQuaternion(QI.copy(tu.gruppo.quaternion).invert()); BZ.set(0, -0.94 + 1.25 * f, 0.35 + 0.55 * f); BZ.addScaledVector(BY, -BZ.dot(BY)).normalize(); BX.crossVectors(BY, BZ).normalize(); const y = c ? c.y : REGOLE.petto, z = c ? c.z : 0; QI.copy(tu.gruppo.quaternion).invert(); A.copy(m).applyQuaternion(this.storta(Q1)).applyQuaternion(QI); M4.makeBasis(BX, BY, BZ).setPosition((c?.x ?? 0) + A.x, y + A.y, z + A.z); tu.dita.per(i, 'freno', M4, T); T.k = m.k; T.polo.set(l * 0.62, -0.85 + 0.35 * f, 0.18 + 0.2 * f)
  }
  /** L'asse del manico, di traverso alla corda che sale alla puleggia: mano e maniglia usano lo stesso. dir, se c'è, riceve la direzione della corda. */
  asse(i, m, o, dir = B) { const l = i ? 1 : -1, sale = this.fase === 'vola' && this.volo.fase === 'vola' ? 1 : 0; dir.set(l * (FORMA.largo + 0.05), FORMA.bretelle * 0.92, 0.005).sub(m).multiplyScalar(sale); dir.y += 1 - sale; dir.normalize(); return o.set(1, 0, 0).addScaledVector(dir, -dir.x).normalize() }
  /** Come è girata la vela nel mondo: le mani stanno nel suo sistema. */
  storta(q) { const v = this.volo, alto = v.su >= 0.999 && this.fase === 'vola'; return q.setFromEuler(E.set(alto ? v.becco * 0.25 : 0, -this.d.rotta, alto ? -v.rollio : 0, 'YXZ')) }
  vesti(tu, N, o) {
    const W = this.veste, v = this.volo; W.g.position.set(o.x, o.y, o.z); W.g.quaternion.identity(); if (N?.petto) { BY.copy(N.petto).sub(N.anche).normalize(); BX.copy(N.assS).addScaledVector(BY, -N.assS.dot(BY)).normalize(); BZ.crossVectors(BX, BY); W.dorso.quaternion.copy(tu.gruppo.quaternion).multiply(Q1.setFromRotationMatrix(M4.makeBasis(BX, BY, BZ))); W.dorso.position.set(0, 0, -0.03 * (this.siede ?? 0)).applyQuaternion(W.dorso.quaternion); A.copy(N.anche).sub(N.petto).applyQuaternion(tu.gruppo.quaternion); W.seduta.position.copy(A); BZ.set(0, 0, 1); BX.copy(N.assB).normalize(); BY.crossVectors(BZ, BX).normalize(); BZ.crossVectors(BX, BY); W.seduta.quaternion.copy(tu.gruppo.quaternion).multiply(Q1.setFromRotationMatrix(M4.makeBasis(BX, BY, BZ))); W.lacci.position.copy(W.seduta.position); W.lacci.quaternion.copy(W.seduta.quaternion); const su = 1 - (this.siede ?? 0); W.seduta.quaternion.multiply(Q1.setFromAxisAngle(ASSE, -1.32 * su)); if (su > 0.001) { const china = su * liscio(0.12, 0.5, W.dorso.quaternion.angleTo(tu.gruppo.quaternion)); W.dorso.position.addScaledVector(B.set(0, 0, 1).applyQuaternion(W.dorso.quaternion), 0.035 * china) /* chinandosi il fondo della giacca si gonfia: l'imbrago gli fa posto */; A.set(0, -0.43 - 0.02 * china, 0.20 + 0.035 * china).applyQuaternion(W.dorso.quaternion).add(W.dorso.position).sub(B.set(0, -0.14, 0.15).applyQuaternion(W.seduta.quaternion)); W.seduta.position.lerp(A, su) } } // in piedi la seduta pende dal fondo dello schienale
    this.storta(Q); const sv = this.fase === 'stende' || this.fase === 'stesa' ? 0 : v.su, mb = 1 - liscio(0.02, 0.2, sv), quanto = sv * 4 + mb; if (this.piegate === undefined || Math.abs(quanto - this.piegate) > 0.002) { this.piegate = quanto; asseBretella((1 - sv) * PI / 2, mb, this.ab ??= new Float32Array((ASSE_B + 1) * 3)); for (const b of W.bret) piegaBretella(b, this.ab, mb) } for (const i of [0, 1]) { const b = W.bret[i], l = i ? 1 : -1; b.position.set(l * FORMA.largo, 0, 0).applyQuaternion(Q); b.quaternion.copy(Q); const h = W.man[i], m = this.mani[i]; h.position.copy(m).applyQuaternion(Q); this.asse(i, m, BX, BY); BZ.crossVectors(BX, BY); h.quaternion.copy(Q).multiply(Q1.setFromRotationMatrix(M4.makeBasis(BX, BY, BZ))); h.visible = this.rac < 0.5 && !(this.fase === 'ripone' && this.t > 0.3) }
  }
  /** La camera sta dietro e un poco sotto la vela: si vedono la persona, la stoffa e la valle. */
  inquadra(sc, dt, o, aria) {
    const v = this.volo, d = this.d, M = this.M, va = aria && v.v > 2 ? atan2(v.vx, -v.vz) : d.rotta, vai = d.rotta + gira(va - d.rotta) * 0.6; if (sc.salta || this.yaw === undefined) this.yaw = this.yaw ?? sc.yaw ?? vai; this.yaw += gira(vai - this.yaw) * (1 - exp(-dt * 2.1)); sc.yaw = this.yaw; const s = sin(this.yaw), c = -cos(this.yaw), lon = this.lon = (this.lon ?? 7) + ((aria ? 12.5 : v.fase === 'corsa' || v.fase === 'gonfia' ? 10.5 : 9.5) - (this.lon ?? 7)) * (1 - exp(-dt * (this.fase === 'apre' ? 2.8 : 0.9))), k = sc.verticale ? 1.35 : 1, terra = this.fase === 'stende' || this.fase === 'stesa' || (this.fase === 'vola' && v.fase === 'gonfia' && v.su < 0.72) // finché la vela sale si guarda di fianco: da dietro coprirebbe tutto
    const lato = terra ? 5.5 : 0, die = terra ? -5.5 : lon * k, px = o.x - s * die - c * lato, pz = o.z - c * die + s * lato, pos = A.set(px, max(o.y + (aria ? 1.7 : 1.5), M.altezza(px, pz) + 1.3), pz).clone(), mira = B.set(o.x + s * (terra ? -2.5 : 7), o.y + (terra ? 0 : aria ? 1.35 - limita(v.h / 160, 0, 1) * 1.1 : 1.1), o.z + c * (terra ? -2.5 : 7)).clone(); let cade = 0, k9 = 5; if (this.fase === 'apre') { cade = inquadraTuffo({ tuffo: { ...this.T, k: this.k0 * (1 - liscio(0, 0.62, this.ap.k)) }, vy: v.vy, caduta: null }, this.yaw, o.x, this.d.y, o.z, pos, mira, dt); k9 = 9 - 4 * this.ap.k; const w = liscio(0, 0.62, this.ap.k), f = 1 - exp(-dt * k9), resta = (a) => w * max(0, -v.vy) * dt * (1 - min(1, a)) / max(0.01, min(1, a)); mira.y += 1.6 * sin(PI * min(1, this.ap.k)); pos.y -= resta(f * 1.6); mira.y -= resta(f * 2.2) /* scende con chi cade: la vela che si gonfia resta nel quadro */; pos.y = max(pos.y, M.altezza(pos.x, pos.z) + 1.3) } sc.allarga(dt, aria ? v.va * 0.9 + cade * 0.5 : v.v); const giu = sc.molleggia(dt); sc.fissa = !!sc.d.ripresa?.(pos, mira); sc.inquadra(pos, mira, dt, terra ? 2.2 : k9, aria ? limita(-v.rollio * 0.28, -0.2, 0.2) : 0); const b = 0.012 * (aria ? this.aria.mossa : 0); sc.c.position.y += giu + b * sin(sc.t * 23); sc.c.position.x += b * sin(sc.t * 19 + 1); if (!sc.fissa) sc.libera?.applica(sc.c, TANA.clone(), (x, z) => M.altezza(x, z))
  }
  butta() { this.lascia(true); this.telo?.togli(); this.ombra?.togli(); this.vela?.togli(); this.g.removeFromParent() }
}
