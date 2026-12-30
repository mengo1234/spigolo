// Chi va al rifugio a piedi: coppie, famiglie, anziani, amici, uno col passo svelto. Salgono sul bordo battuto, si fermano a riprendere fiato, si aspettano, si salutano,
// lasciano passare, attraversano guardando a monte; arrivati leggono il menu, si sfilano i guanti, si siedono, chiacchierano, e dopo un po' scendono. Mai sugli sci.
// Le strade e i posti li trova sentieri.js; corpi, livelli, paura e cadute sono di persone.js, i fumetti di parlata.js. Qui c'è il copione: `passa` pensa per le comitive
// a ogni fotogramma, `recita` muove una persona. Sul sentiero ognuno è (s, l): metri dalla valle e di lato, così dalla traccia controllata non si esce mai.
import { suiSentieri } from './orari.js'
import * as THREE from 'three'
import { Sentiero, murato } from './sentieri.js'
import { AZIONI, B, vaga } from './movimenti.js'
import { traLaGente } from './passo-gente.js'
import { vialetti, disegnato } from './appoggio.js'
import { parlata } from './parlata.js'
import { CHIACCHIERE } from './frasi.js'
import { dice } from './gente-pista.js'
import { qualita } from './qualita.js'
import * as POSE from './pose-sentieri.js'

/** Chi sono, in ordine d'importanza: i primi ci sono anche sul telefono. forza: quanto si stancano; passo: metri al secondo in piano. */
const COMITIVE = [
  { nome: 'svelto', gente: [{ tipo: 'montanaro', passo: 1.5, bastoni: 0, zaino: 2 }], forza: 0.35 },
  { nome: 'coppia', chi: 'c', gente: [{ tipo: 'piumino', passo: 1.2, zaino: 0 }, { tipo: 'sciatrice', passo: 1.1 }], forza: 1 },
  { nome: 'anziani', chi: 'n', gente: [{ tipo: 'nonno', passo: 0.92, bastoni: 1 }, { tipo: 'nonna', passo: 0.98 }], forza: 1.7 },
  { nome: 'famiglia', chi: 'f', gente: [{ tipo: 'sciatore', passo: 1.1, zaino: 3 }, { tipo: 'bambina', passo: 1.12 }, { tipo: 'piumino', passo: 1.05 }, { tipo: 'bambino', passo: 1.2 }], forza: 0.9 },
  { nome: 'amici', chi: 'a', gente: [{ tipo: 'sciatrice', passo: 1.24, zaino: 1 }, { tipo: 'montanaro', passo: 1.16 }, { tipo: 'piumino', passo: 1.08 }, { tipo: 'sciatore', passo: 1.28, zaino: 0 }], forza: 1.05 },
  { nome: 'coppia', chi: 'c', gente: [{ tipo: 'tirolese', passo: 1.05 }, { tipo: 'sciatrice', passo: 1.15, zaino: 2 }], forza: 1.2 },
  { nome: 'sola', gente: [{ tipo: 'sciatrice', passo: 1.36, zaino: 3, bastoni: 1 }], forza: 0.5 },
  { nome: 'tedeschi', lingua: 'de', gente: [{ tipo: 'montanaro', passo: 1.12, zaino: 1 }, { tipo: 'nonna', passo: 1.02, bastoni: 0 }, { tipo: 'nonno', passo: 1 }], forza: 1.2 },
  { nome: 'nonno e nipote', chi: 'f', gente: [{ tipo: 'nonno', passo: 0.98, zaino: 0 }, { tipo: 'bambina', passo: 1.08 }], forza: 1.1 },
]
/** A che punto della giornata li si trova: fase e quota del sentiero. */
const INIZIO = [['sale', 0.12], ['sale', 0.62], ['scende', 0.55], ['rifugio', 1], ['sale', 0.36], ['rifugio', 1], ['scende', 0.9], ['scende', 0.24], ['sale', 0.85]]
const PREPARA = 380, SPEGNE = 460, FETTA = 2.2, RIGHE = 188 // metri da un rifugio: quando si comincia a cercargli il sentiero, quando si lascia perdere; millesimi a fotogramma; posti di persone.js
const CORPO = 0.5, DI_LATO = 0.38, FIANCO = 0.6, NASCOSTO = 75 // metri fra due corpi: mai meno; quando ci si passa di spalla in un punto stretto; per passare accanto senza toccarsi; da quanto lontano si può comparire
const { sin, cos, min, max, abs, hypot, PI } = Math, lim = (x, a, b) => min(b, max(a, x)), gira = (a) => Math.atan2(sin(a), cos(a)), fra = (a, b) => a + (b - a) * Math.random(), uno = (l) => l[Math.floor(Math.random() * l.length)], si = (p) => Math.random() < p
const QUI = {}, QUA = {}, QUO = {}, POSA = [{ bicchiere: -1 }, { mani: 'tasche', bicchiere: -1 }, { mani: 'conserte', bicchiere: -1 }], SEDUTA = { quota: 0.472, fa: 'parla', bicchiere: -1 }, M = new THREE.Matrix4(), VX = new THREE.Vector3(), VY = new THREE.Vector3(), VZ = new THREE.Vector3(), PALMO = new THREE.Vector3()

export class GenteSentieri {
  constructor(paese) { this.paese = paese; this.mondo = paese.mondo; this.fatti = new Map(); this.t = 0; this.poi = []; this.veloci = []; this.estranei = []; this.occhio = new WeakMap(); this.tu = { x: 0, z: 0, v: 0, vx: 0, vz: 0 }; this.comitive = [] }

  // ───────── A ogni fotogramma
  passa(t, x, z) {
    const N = this.mondo.persone, dt = lim(t - (this.ora ?? t), 0, 0.1); this.ora = t; if (!N) return; this.t += dt; const T = this.tu
    if (dt > 0) { const vx = (x - T.x) / dt, vz = (z - T.z) / dt, v = hypot(vx, vz); if (v < 60) { const k = min(1, dt * 8); T.vx += (vx - T.vx) * k; T.vz += (vz - T.vz) * k; T.v = hypot(T.vx, T.vz) } T.x = x; T.z = z }
    if ((this.scelta ?? -1) <= this.t) { this.scelta = this.t + 0.5; this.sceglie(x, z) }
    const S = this.sent; if (!S) return
    if (!S.finito) { const da = performance.now(); while (performance.now() - da < FETTA) if (S.lavoro.next().done) { S.finito = true; break } return }
    if (S.buono) this.rilegge(S, dt)
    if (!S.buono) return
    if (this.capo !== N || this.quanti !== qualita.ora.sentieri || this.gruppo === undefined || (this.gruppo === null && (this.ritenta ?? 0) <= this.t)) this.nasce(N)
    const g = this.gruppo; if (!g) return; if (!g.pronto) { if (!g.monta && g.visto < N.Q.d3 * 0.7 && (this.sfrattato = (this.sfrattato ?? 0) + dt) > 3) { this.lascia(); this.ritenta = this.t + 6 } return } this.sfrattato = 0
    if (dt > 0) this.pensa(dt)
  }
  /** Il rifugio di montagna più vicino, quando la sua casa è in piedi. I posti del paese hanno già la loro gente. */
  sceglie(x, z) {
    const { mondo } = this; let m = null, d0 = 1e9; for (const c of mondo.case ?? []) { if (/Stub|Sepp|Tenne/.test(c.n)) continue; const d = hypot(c.p[0] - x, c.p[1] - z) - (this.sent?.casa === c ? 40 : 0); if (d < d0) { d0 = d; m = c } }
    if (!m || d0 > SPEGNE) { if (this.sent) { this.lascia(); this.sent = null } return } if (this.sent?.casa === m || d0 > PREPARA || !m.terra || !m.neve || !m.o) return
    this.lascia(); this.gruppo = undefined; let S = this.fatti.get(m.n); if (!S || S.casa !== m) { S = new Sentiero(mondo, m); S.lavoro = this.lavora(S); this.fatti.set(m.n, S) } this.sent = S
  }
  /** Ogni paio di secondi guarda se attorno alla traccia è comparsa o sparita della neve ammucchiata, e se sì la rilegge a fette. */
  rilegge(S, dt) {
    if (S.lettura) { const da = performance.now(); while (performance.now() - da < FETTA * 0.6) if (S.lettura.next().done) { S.lettura = null; break } return }
    if ((S.guarda = (S.guarda ?? 0) - dt) > 0) return; S.guarda = 2.3; const L = S.mucchi(S.pesta); let f = L.length; for (const o of L) f = (f * 31 + o.geometry.id) % 1e9; if (f !== S.firma) { S.firma = f; if (L.length || S.riporto) S.lettura = S.leggiMucchi(L) }
  }
  * lavora(S) { yield * S.prepara(); if (S.buono) { yield * this.pestato(S); yield * this.intorno(S) } }
  /** La traccia battuta: la stessa neve pestata dei vialetti dei rifugi, a pezzi, interrotta sulle piste. */
  * pestato(S) {
    const V = S.via, G = (S.pesta = new THREE.Group()), q = disegnato(this.mondo, 1.25), alt = (x, z) => max(q(x, z), S.nelPiazzale(x, z) ? S.quota(x, z) : -1e9); let P = []; const chiude = () => { if (P.length > 6) { const m = vialetti([{ p: P, largo: 1.5 }], alt); if (m) G.add(m) } P = [] }
    for (let i = 0; i < V.P.length; i += 2) { const s = V.S[i], [x, z] = V.P[i]; if (V.mar[i] > -0.3 || (S.nelPiazzale(x, z) && this.mondo.terrazze?.trova(x, z))) { chiude(); continue } P.push([x, z]); if (P.length > 13) { const u = P.slice(-4); chiude(); P = u; yield } void s } chiude()
  }
  /** Tronchi e massi accanto alla traccia: servono a chi scappa. */
  * intorno(S) { const L = (S.ostacoli = []), V = S.via, F = this.mondo.foreste; if (!F) return; for (const f of F.values()) { for (let q = 0; q < f.length && L.length < 70; q += 5) { if (q % 500 === 0) yield; if (hypot(f[q] - S.approdo[0], f[q + 2] - S.approdo[1]) > 230) continue; let d = 1e9; for (let i = 0; i < V.P.length; i += 8) d = min(d, hypot(V.P[i][0] - f[q], V.P[i][1] - f[q + 2])); if (d < 7) L.push([f[q], f[q + 2]]) } } }
  lascia() { const g = this.gruppo; if (g) { for (const p of g.gente) if (p.u?.voce) { if (p.u.voce.fum) p.u.voce.fum.visible = false; p.u.voce.vivo = false; p.u.voce.g.removeFromParent() } g.via = true; if (g.pronto) g.spegni(); const L = this.capo.gruppi, i = L.indexOf(g); if (i >= 0) L.splice(i, 1); g.G.removeFromParent() } this.sent?.pesta?.removeFromParent(); this.gruppo = null; this.comitive = []; this.poi = [] }

  /** Quanti ce ne stanno senza togliere il posto a nessuno: la festa e le terrazze vengono prima. */
  posti(N) { let presi = 0; for (const g of N.gruppi) if (g !== this.gruppo && (g.pronto || g.monta || g.visto < N.Q.d3)) presi += g.dati?.length ?? g.gente.length; return RIGHE - presi - 4 }
  nasce(N) {
    this.lascia(); this.capo = N; this.quanti = qualita.ora.sentieri; const S = this.sent, V = S.via, quanti = min(this.quanti, this.posti(N)); this.entrati = quanti; if (quanti < 2) { this.ritenta = this.t + 5; return }
    const righe = [], C = this.comitive = []; for (const [n, k] of COMITIVE.entries()) { if (righe.length + k.gente.length > quanti) break; const com = { ...k, n, id: n, membri: [], fase: 'nuova', dir: 1, visti: new Map(), t: 0 }; C.push(com); k.gente.forEach((q, i) => righe.push([com, q, i])) }
    V.a(V.lunga * 0.62, 0, QUI); this.ox = QUI.x; this.oz = QUI.z; this.oy = this.mondo.altezza(QUI.x, QUI.z); const G = new THREE.Object3D(); G.position.set(this.ox, this.oy, this.oz); this.mondo.scena.add(G); if (S.pesta) this.mondo.scena.add(S.pesta); V.a(0, 0, QUA); const { ox, oz, oy } = this
    this.gruppo = N.gruppo({ G, nome: 'sentiero', seme: 113 + S.casa.n.length * 7, suolo: (a, b) => S.quota(a + ox, b + oz) - oy, ostacoli: S.ostacoli.map(([x, z]) => ({ x: x - ox, z: z - oz, w: 0.7, d: 0.7, giro: 0 })), gente: righe.map(([com, q, k]) => ({
      tipo: q.tipo, pedule: true, x: QUA.x - ox, z: QUA.z - oz, y: S.quota(QUA.x, QUA.z) - oy, fa: 'sta', sul: true, com, k, dati: q, recita: (p, h, eng) => this.recita(p, h, eng), assente: (p, h) => this.assente(p, h),
      cose: [...(q.zaino !== undefined ? [['Z', 'zaino' + q.zaino]] : []), ...(q.bastoni !== undefined ? [['X', 'racchetta' + q.bastoni], ['X', 'racchetta' + q.bastoni]] : []), ...(k === 0 && (com.gente.length > 2 || com.nome === 'coppia') ? [['R', 'telefono']] : [])] })) })
    // se i posti finiscono, il primo a lasciarli è questo gruppo: conta come più lontano di quello che è
    let v = this.gruppo.visto ?? 0; Object.defineProperty(this.gruppo, 'visto', { get: () => v + 45, set: (x) => (v = x), configurable: true })
  }

  // ───────── Le persone
  prepara(p) {
    const { com, k, dati } = p.d, bimbo = /^bambin/.test(p.d.tipo), u = (p.u = { com, k, bimbo, bastoni: dati.bastoni !== undefined, passo: dati.passo * (0.95 + 0.1 * ((p.seme * 13) % 10) / 10), dir: 1, s: 0, l: 0, v: 0, dove: 'via', stanco: 0.35 * Math.random(), f: 0, ferma: null, riparte: 0, fuori: true, stile: dati.bastoni !== undefined ? 'libere' : ['spallacci', 'cosce', 'tasche', 'cosce'][dati.zaino !== undefined ? 0 : 1 + p.seme % 3], posa: POSA[p.seme % 3], vispo: bimbo ? fra(3, 9) : 1e9 }); com.membri.push(p)
    const vecchio = /^nonn/.test(p.d.tipo); u.voce = { g: new THREE.Object3D(), x: 0, z: 0, i: `a piedi ${com.n}.${k}`, vivo: true, bimbo, persona: p, tipo: vecchio ? 'testardo' : undefined, gruppo: com.lingua ? { lingua: com.lingua } : com.chi === 'f' && !vecchio ? { tipo: 'famiglia' } : {} }; this.mondo.scena.add(u.voce.g); return u
  }
  get presenti() { return this.gruppo.gente.filter((p) => p.u && p.rif.stato === 'festa' && !p.u.fuori) }
  mondoDi(p) { return [p.corpo.x + this.ox, p.corpo.z + this.oz] }
  lontanoDaTe(x, z) { return hypot(this.tu.x - x, this.tu.z - z) }
  /** Lì può comparire o sparire qualcuno senza che si veda? */
  coperto(p, x, z) { const d = this.lontanoDaTe(x, z); return d > max(45, NASCOSTO - (p.u.fermoDa ?? 0)) || (d > 22 && p.dist > 22 && !p.davanti) }
  tra(sec, fa) { this.poi.push([this.t + sec, fa, this.gruppo]) }
  recita(p, dt, eng) {
    const c = p.corpo, d = p.d; if (!p.u) { this.prepara(p); this.via(p); return } const u = p.u; if (u.fuori) return this.via(p)
    u.f += dt; if (u.x !== undefined && hypot(c.x - u.x, c.z - u.z) > 0.35) this.ritrova(p); const n = u.n = (u.n ?? 0) + 1; void n
    if (this.sgroviglia(p, dt)) void 0; else if (u.dove === 'via') this.sulSentiero(p, dt); else this.alRifugio(p, dt)
    if (p.rif.stato !== 'festa') return; this.gesti(p, dt); if (u.bastoni) this.bastoni(p, dt, eng); const tel = (u.tel ??= p.cose.find((q) => q.tipo === 'telefono') ?? 0); if (tel) { tel.via = !u.telefono; if (tel.via) eng?.cose?.nascondi?.(tel.h) }
    u.x = d.x = c.x; u.z = d.z = c.z; d.y = c.y; d.giro = c.giro
  }
  /** Uno spavento o una caduta l'hanno portato altrove: si rimette sulla traccia da dov'è. */
  ritrova(p) { const u = p.u, [x, z] = this.mondoDi(p), V = this.sent.via; u.v = 0; u.tr = null; u.siedo = 0; u.ferma = null; u.gesto = null; if (u.dove === 'casa' && this.sent.nelPiazzale(x, z)) { this.molla(u); u.passoCasa = null; return } u.dove = 'via'; this.proietta(x, z, u); u.s = lim(u.s, 0, V.lunga) }
  proietta(x, z, o, da = 0) { const V = this.sent.via; let m = 1e9, k = 0; for (let i = V.dove(max(0, da)); i < V.P.length; i++) { const d = (V.P[i][0] - x) ** 2 + (V.P[i][1] - z) ** 2; if (d < m) { m = d; k = i } } V.a(V.S[k], 0, QUA); const a = x - QUA.x, b = z - QUA.z; o.s = lim(V.S[k] + a * QUA.tx + b * QUA.tz, 0, V.lunga); V.a(o.s, 0, QUA); o.l = (x - QUA.x) * QUA.tz - (z - QUA.z) * QUA.tx; return o }
  /** Esce di scena in un colpo: a metà dissolvenza persone.js scambia chi è «via» per uno impaurito, e lo rimanda al suo posto. */
  sparisce(p) { p.u.fuori = true; p.u.v = 0; p.u.gesto = p.u.ferma = null; this.via(p) }
  via(p) { p.rif.stato = 'via'; p.ritorno = false; p.liv = p.prima = 4; p.mix = 1; p.nuovo = false }
  appare(p, x, z, giro) { const c = p.corpo, u = p.u; c.x = x - this.ox; c.z = z - this.oz; c.y = c.suolo(c.x, c.z); c.giro = giro; c.vx = c.vz = 0; c.nuovo = true; u.x = c.x; u.z = c.z; u.v = 0; u.f = 0; u.siedo = 0; u.fuori = false; p.allarme = null; p.rif.stato = 'festa'; p.d.x = c.x; p.d.z = c.z; p.d.y = c.y; p.d.giro = giro; u.tr = null }
  suVia(p, s, l, dir) { const u = p.u, V = this.sent.via; u.dove = 'via'; u.s = lim(s, 0, V.lunga); u.l = lim(l, -V.leggi(V.dx, u.s), V.leggi(V.sx, u.s)); u.dir = dir; V.a(u.s, u.l, QUI); this.appare(p, QUI.x, QUI.z, Math.atan2(QUI.tx * dir, QUI.tz * dir)) }
  libero(x, z, r = 0.75, tranne = null) { return this.presenti.every((q) => q === tranne || hypot(q.corpo.x + this.ox - x, q.corpo.z + this.oz - z) > r) && this.lontanoDaTe(x, z) > r }
  assente(p, dt) {
    const u = p.u; if (!u?.fuori) return !u; if (this.gruppo.calma < 24) return true; const { com } = u, V = this.sent.via
    if (u.dentro !== undefined) { u.dentro -= dt; if (u.dentro > 0 && com.fase === 'rifugio') return true; const q = u.porta; this.porta(q, 1.2); if (u.dentro > -1 || !this.libero(q.x, q.z, 0.9)) return true; u.dentro = undefined; const [a, b] = this.sent.fuori(q.u + q.nu, q.v + q.nv); this.appare(p, q.x, q.z, Math.atan2(a - q.x, b - q.z)); u.dove = 'casa'; u.passoCasa = null; return true }
    if (com.fase !== 'sale' || !com.entra) return true
    V.a(0, 0, QUI); if (!this.coperto(p, QUI.x, QUI.z) && !com.entrata) return true; if (com.membri.some((q) => q.u.k < u.k && q.u.fuori) || this.presenti.some((q) => q.u.dove === 'via' && q.u.s < 1.1)) return true
    com.entrata = true; this.suVia(p, 0, u.k % 2 ? 0.2 : -0.5, 1); return true
  }

  // ───────── La testa delle comitive
  pensa(dt) {
    const g = this.gruppo, V = this.sent.via, tutti = g.gente; if (this.poi.length) { const L = this.poi; this.poi = L.filter(([t, , q]) => t > this.t && q === g); for (const [t, fa, q] of L) if (t <= this.t && q === g) fa() }
    for (const p of tutti) if (p.u) { const w = p.u.voce; [w.x, w.z] = this.mondoDi(p); if (w.parla > 0) { w.g.position.set(w.x, p.corpo.y + this.oy - (p.u.bimbo ? 0.55 : 0), w.z); if ((w.parla -= dt) <= 0 && w.fum) w.fum.visible = false; if (p.rif.stato !== 'festa' && w.fum) w.fum.visible = false } }
    if (tutti.some((p) => !p.u)) return; for (const p of tutti) if (p.u.fuori && p.rif.stato !== 'via' && p.rif.stato !== 'giu') this.via(p)
    if ((this.vede ?? 0) <= this.t) { this.vede = this.t + 0.15; this.guardaPista(); this.guardaAltri() }
    const P = this.sulla = this.presenti.filter((p) => p.u.dove === 'via'); const T = this.tu, q = this.tuSu; q.p = null; this.proietta(T.x, T.z, q); this.tuVicino = abs(q.l) < 3 && q.s > 0 && q.s < V.lunga
    // chi gira nel piazzale sull'ultimo pezzo della traccia è un ostacolo come gli altri
    for (const p of this.presenti) if (p.u.dove === 'casa' && !p.corpo.siede) { const [a, b] = this.mondoDi(p), o = (p.u.ombra ??= { u: { v: 0, dir: 0, k: 99, com: p.u.com, chi: p } }); this.proietta(a, b, o.u, V.lunga - 24); if (abs(o.u.l) < 2.2) P.push(o) }
    for (const com of this.comitive) this.pensaPer(com, dt)
    if (this.t > (this.incontro ?? 0)) { this.incontro = this.t + 0.2; this.incontri() }
  }
  /** A quest'ora e con questo tempo quella comitiva è in giro? (orari.js) Chi è già per strada finisce il suo giro. */
  tocca(com) { const C = this.mondo.cielo, L = this.comitive; return (L.indexOf(com) + 0.5) / L.length < suiSentieri(C?.h ?? 11, C?.nome) }
  tuSu = { s: 0, l: 0, v: 0, dir: 1 }
  pensaPer(com, dt) {
    const V = this.sent.via, L = com.membri; com.t += dt
    if (com.fase === 'nuova' && !this.tocca(com)) { com.fase = 'fuori'; com.t = 0; com.torna = fra(5, 60); com.entra = false; return }
    if (com.fase === 'nuova') { const [f, k] = INIZIO[com.n % INIZIO.length]; com.t = 0; com.fase = f; com.dir = f === 'scende' ? -1 : 1; if (f === 'rifugio') { com.fino = fra(25, 90); L.forEach((p) => this.appareAlRifugio(p)) } else { com.entra = true; com.entrata = true; L.forEach((p, i) => this.suVia(p, V.lunga * k - com.dir * i * 0.95, (i % 2 ? 0.15 : -0.6) * com.dir, com.dir)) } return }
    if (com.fase === 'fuori') { if (com.t > com.torna && this.tocca(com)) { com.fase = 'sale'; com.dir = 1; com.entra = true; com.entrata = false; com.t = 0; com.foto = com.panorama = false; com.visti.clear(); com.sosta = com.passa = null; for (const p of L) Object.assign(p.u, { ferma: null, stanco: 0.1, attende: false, dir: 1, dove: 'via', dentro: undefined }) } return }
    const qui = L.filter((p) => p.rif.stato === 'festa' && !p.u.fuori), via = qui.filter((p) => p.u.dove === 'via'), guai = L.find((p) => p.rif.stato !== 'festa' && !p.u.fuori)
    if (com.fase === 'sale' && qui.some((p) => p.u.dove === 'casa')) { com.fase = 'rifugio'; com.t = 0; com.fino = fra(70, 170); com.giro = null; if (qui.length) this.parla(uno(qui), 'sentieroArrivo', 1) }
    if (com.fase === 'rifugio' && (via.some((p) => p.u.dir > 0) || guai)) com.t = min(com.t, com.fino - 30) // si conta da quando ci sono tutti
    if (com.fase === 'rifugio' && com.t > com.fino) { com.fase = 'scende'; com.dir = -1; com.t = 0; com.visti.clear(); com.sosta = com.passa = null; com.foto = false; for (const p of L) { p.u.va = this.t + fra(0.3, 5) + (p.u.bimbo ? 1 : 0); if (p.u.dove === 'via') p.u.dir = -1 } const p = uno(qui); if (p) this.parla(p, 'sentieroRitorno', 1) }
    if (com.fase === 'scende' && L.every((p) => p.u.fuori && p.u.dentro === undefined)) { com.fase = 'fuori'; com.t = 0; com.torna = fra(35, 110); com.entra = false; return }
    this.conversa(com, qui); if (!via.length) return
    // ci si aspetta: chi è davanti si ferma sul bordo e si volta; con un compagno a terra o scappato non si va da nessuna parte
    const dir = com.dir, ord = via.filter((p) => p.u.dir === dir).sort((a, b) => (b.u.s - a.u.s) * dir), ultimo = ord.at(-1), passa = this.prossimo(com, ord)
    for (const p of ord) { const u = p.u, lontano = ultimo ? (u.s - ultimo.u.s) * dir : 0; if (guai) { u.attende = this.t > (u.stufo ?? 0) && guai; continue } if (u.attende && (u.attende.u.fuori || u.attende.u.dove !== 'via' || (u.attende.rif.stato === 'festa' && lontano < 1.5 + 0.5 * u.k) || p === ultimo)) { u.attende = false; u.riparte = this.t + fra(0.25, 1.5) } else if (u.attende === guai) u.attende = false; else if (!u.attende && this.t > (u.stufo ?? 0) && !com.sosta && !passa && p !== ultimo && lontano > (u.pazienza ??= fra(3.2, 5.6))) { u.attende = ultimo; u.pazienza = fra(3.2, 6); if (si(0.4)) this.tra(fra(1.2, 2.5), () => u.attende && this.parla(p, 'sentieroAspetta', 1)) } }
    if (guai) return
    if (com.sosta) return this.sosta(com, ord); if (passa || !ord.length || this.inPassaggio(ord[0].u.s, 7)) return
    // il fiato: si ferma chi non ce la fa più, e con lui tutti
    const stanco = ord.find((p) => p.u.stanco > 1); if (this.inStretta(ord[0].u.s, 4)) return; if (stanco && ord.every((p) => !this.inPassaggio(p.u.s, 5))) return this.comincia(com, ord, 'fiato', stanco, fra(7, 15))
    const capo = ord[0].u; if (!com.panorama && capo.s > V.lunga * (0.38 + 0.09 * (com.n % 5)) && com.dir > 0) { com.panorama = true; if (si(0.55)) return this.comincia(com, ord, 'panorama', uno(ord.filter((p) => !p.u.bimbo).concat(ord[0])), fra(7, 12)) }
    if (!com.foto && ord.length > 1 && (ord.length > 2 || com.nome === 'coppia') && ord.length === L.length && L[0].u.dove === 'via' && !L[0].u.bimbo && V.foto && abs(capo.s - V.foto) < 1.2 && (ord[0].u.s - ultimo.u.s) * dir < 5) { com.foto = true; if (si(0.75) && this.sulla.every((q) => q.u.com === com || abs(q.u.s - V.foto) > 14)) this.comincia(com, ord, 'foto', L[0], 30) }
  }
  inPassaggio(s, m = 0) { return this.sent.via.passaggi.find((q) => s > q.a - m && s < q.b + m) }
  /** Il bordo dove ci si mette per non dare fastidio: lontano dalla pista, o alla propria destra. */
  bordo(s, dir) { const V = this.sent.via, k = V.lato[V.dove(s)] || dir; return k > 0 ? -max(0, V.leggi(V.dx, s) - 0.05) : max(0, V.leggi(V.sx, s) - 0.05) }
  comincia(com, ord, motivo, chi, T) {
    const V = this.sent.via, dir = com.dir, S = (com.sosta = { motivo, chi, da: this.t, T, s: motivo === 'foto' ? V.foto : ord[0].u.s + dir * 0.4 })
    if (motivo === 'foto') { const altri = ord.filter((p) => p !== chi), a = V.leggi(V.dx, S.s + 1), b = V.leggi(V.sx, S.s + 1), n = max(1, min(altri.length, Math.floor((a + b) / 0.68) + 1)); chi.u.ferma = { s: S.s - 1.5, l: lim((b - a) / 2, -0.3, 0.3) }; altri.sort((p, q) => p.u.l - q.u.l).forEach((p, i) => { const r = Math.floor(i / n), m = min(n, altri.length - r * n); p.u.ferma = { s: S.s + 1.1 + r * 0.85, l: lim((b - a) / 2 + (i % n - (m - 1) / 2) * 0.68, -a, b) } }); S.fase = 0; S.t = this.t; return }
    ord.forEach((p, i) => { const s = lim(S.s - dir * 0.92 * i, 0.5, V.lunga - 0.3); p.u.ferma = { s, l: this.bordo(s, dir), dopo: fra(0, 0.8) }; p.u.voltato = si(0.6); p.u.chino = p.u.stanco > 0.75 && !p.u.bimbo && si(0.75) })
    this.tra(fra(1.5, 3), () => com.sosta === S && this.parla(motivo === 'panorama' ? chi : uno(ord), motivo === 'panorama' ? 'sentieroPanorama' : 'sentieroFiato', 1)); if (motivo === 'panorama') this.tra(fra(2, 3), () => com.sosta === S && this.gesto(chi, 'indica', fra(3, 4.5), this.panorama(chi)))
  }
  /** Un punto lontano giù in valle, nel sistema del gruppo. */
  panorama(p, giro = 0) { const V = this.sent.via, a = V.P[0], b = V.P.at(-1), g = Math.atan2(a[0] - b[0], a[1] - b[1]) + giro; return { x: p.corpo.x + sin(g) * 160, y: p.corpo.y - 26, z: p.corpo.z + cos(g) * 160 } }
  sosta(com, ord) {
    const S = com.sosta, fine = () => { com.sosta = null; for (const p of com.membri) { p.u.ferma = null; p.u.telefono = false; p.u.riparte = this.t + fra(0.2, 2.2) } }
    if (S.motivo !== 'foto') { if (this.t - S.da > S.T) fine(); return }
    const fermi = ord.every((p) => p.u.ferma && abs(p.u.s - p.u.ferma.s) < 0.25 && p.u.v < 0.1); if (S.fase === 0 && (fermi || this.t - S.t > 11)) { S.fase = 1; S.t = this.t; S.chi.u.telefono = true; this.tra(0.9, () => com.sosta === S && this.parla(S.chi, 'sentieroFoto', 1)); for (const p of ord) if (p !== S.chi) p.u.sorride = this.t + fra(0.3, 1.8) }
    else if (S.fase === 1 && this.t - S.t > 5.5 + com.n % 3) { S.fase = 2; S.t = this.t; S.chi.u.telefono = false; for (const p of ord) p.u.sorride = 0 } else if (S.fase === 2 && this.t - S.t > 1.4) fine()
  }
  /** La pista da attraversare che viene adesso: ci si raduna sul bordo, si guarda su, si passa quando non scende nessuno. */
  prossimo(com, ord) {
    const V = this.sent.via, dir = com.dir; if (com.passa) { const q = com.passa, fuori = dir > 0 ? q.b : q.a; if (ord.every((p) => (p.u.s - fuori) * dir > 0.3) && (ord.length === com.membri.length || this.t - com.passaDa > 60)) com.passa = null; return q } if (!ord.length) return null
    const q = V.passaggi.find((q) => { const a = dir > 0 ? q.prima : q.dopo, d = (a - ord[0].u.s) * dir; return d > -0.6 && d < 9 }); if (!q) return null; if (com.sosta) { com.sosta = null; for (const p of ord) p.u.ferma = null }
    const a = dir > 0 ? q.prima : q.dopo, avvio = abs(a - (dir > 0 ? q.a : q.b)); ord.forEach((p, i) => { const s = lim(a - dir * (0.35 + 0.93 * i), 0.2, V.lunga - 0.2); p.u.ferma ??= { s, l: this.lembo(s, dir) * (0.85 + 0.1 * (i % 2)), monte: q } })
    if (!ord.every((p) => p.u.v < 0.12 && abs(p.u.s - a) < 5.5)) { com.guarda = this.t; return q } if (this.t - com.guarda < 2.2) return q; if (!com.avvisa) { com.avvisa = true; if (!this.sgombra(q, 9 + avvio)) this.parla(uno(ord), 'sentieroAttento', 1) }
    if (this.sgombra(q, (this.t - com.guarda > 50 ? 7 : 11) + avvio * 0.7)) { com.passa = q; com.passaDa = this.t; com.avvisa = false; this.parla(ord.find((p) => !p.u.bimbo) ?? ord[0], 'sentieroVia', 1); ord.forEach((p) => { p.u.ferma = null; p.u.attende = false; p.u.riparte = this.t + fra(0.1, 0.7) }) }
    return q
  }
  /** Nessuno arriva da monte entro `sec` secondi sulla riga che si attraversa. */
  sgombra(q, sec) { const V = this.sent.via, A = V.P[V.dove(q.a)], Z = V.P[V.dove(q.b)]; for (const n of this.veloci) { if (n.v < 1) continue; for (let k = 0; k <= 4; k++) { const x = A[0] + (Z[0] - A[0]) * k / 4 - n.x, z = A[1] + (Z[1] - A[1]) * k / 4 - n.z, t = (x * n.vx + z * n.vz) / (n.v * n.v); if (t > -0.4 && t < sec && hypot(x - n.vx * t, z - n.vz * t) < 5 + 1.6 * t) return false } } return true }

  // ───────── Chi scia, chi gioca
  guardaPista() {
    const L = this.veloci = [], t = this.t, P = this.presenti, cx = this.ox, cz = this.oz, su = (o, x, z, tu) => { let q = this.occhio.get(o); if (!q) this.occhio.set(o, (q = { x, z, t, vx: 0, vz: 0 })); const dt = t - q.t; if (dt > 0.02) { const a = (x - q.x) / dt, b = (z - q.z) / dt; if (hypot(a, b) < 45 && dt < 1) { q.vx = a; q.vz = b } else q.vx = q.vz = 0; q.x = x; q.z = z; q.t = t } L.push({ x, z, vx: q.vx, vz: q.vz, v: hypot(q.vx, q.vz), tu, chi: o }) }
    for (const n of this.mondo.sciatori?.lista ?? []) if (n.vivo !== false && hypot(n.x - cx, n.z - cz) < 260) su(n, n.x, n.z, false); su(this.tu, this.tu.x, this.tu.z, true)
    for (const n of L) { if (n.v < 4.2) continue; for (const p of P) { const u = p.u, [px, pz] = this.mondoDi(p), a = px - n.x, b = pz - n.z, d = hypot(a, b); if (d > 14) continue; const tca = (a * n.vx + b * n.vz) / (n.v * n.v), passa = hypot(a - n.vx * tca, b - n.vz * tca)
      if (u.dove === 'via' && tca > 0 && tca < 1.7 && passa < 4.8 && !(u.scatto?.chi === n.chi && t < u.scatto.fino)) { u.scatto = { chi: n.chi, n: this.occhio.get(n.chi), da: t + fra(0, 0.25), fino: t + fra(1.6, 2.4), passa }; if (!this.inPassaggio(u.s)) u.scansa = { l: this.bordo(u.s, u.dir), fino: t + 2 + Math.random() } }
      else if (tca <= 0 && tca > -0.6 && passa < 2.3 && !u.bimbo && t > (u.com.brontolato ?? 0) && p.rif.stato === 'festa') { u.com.brontolato = t + fra(20, 45); const o = this.occhio.get(n.chi); this.tra(fra(0.15, 0.5), () => { this.gesto(p, 'brontola', 2.1, { segue: o }); this.parla(p, 'sentieroBrontola', n.tu ? 3 : 2) }) } } }
    // chi gioca passa piano, o è fermo lì: ogni tanto un saluto
    const T = this.tu; if (T.v < 4) for (const com of this.comitive) { if (t < (com.salutaTe ?? 0)) continue; const p = com.membri.find((q) => q.rif.stato === 'festa' && !q.u.fuori && hypot(q.corpo.x + cx - T.x, q.corpo.z + cz - T.z) < 6.5); if (!p) continue; com.salutaTe = t + fra(80, 160); const o = { segue: T }; for (const q of com.membri) if (q !== p && !q.u.fuori) this.tra(fra(0.2, 1.4), () => this.gesto(q, 'occhiata', fra(1.2, 2.6), o)); if (si(0.7)) this.tra(fra(0.1, 0.6), () => { this.gesto(p, uno(['saluto', 'saluto', 'cenno']), fra(1.5, 2.2), o); this.parla(p, 'sentieroSalutaTe', 2) }) }
  }
  /** Chi sta in giro sul piazzale e non è dei nostri: ogni tanto si guarda dov'è. */
  guardaAltri() { const L = this.estranei = [], [ax, az] = this.sent.approdo; if (!this.presenti.some((p) => p.u.dove === 'casa')) return; for (const g of this.capo.gruppi) { if (g === this.gruppo || !g.pronto || !g.G) continue; const e = g.G.matrixWorld.elements; if (hypot(e[12] - ax, e[14] - az) > 90) continue; for (const p of g.gente) { if (p.rif.stato === 'via') continue; const c = p.corpo, x = e[0] * c.x + e[8] * c.z + e[12], z = e[2] * c.x + e[10] * c.z + e[14]; if (hypot(x - ax, z - az) < 40) L.push({ x, z, vx: 0, vz: 0, pri: 1e6, stretto: !!c.siede }) } } }

  // ───────── Fra loro
  incontri() {
    const C = this.comitive; for (const A of C) if (A.fase === 'sale') for (const Z of C) { if (Z.fase !== 'scende' || A.visti.has(Z)) continue; const a = A.membri.filter((p) => p.rif.stato === 'festa' && !p.u.fuori && p.u.dove === 'via').sort((p, q) => q.u.s - p.u.s)[0], z = Z.membri.filter((p) => p.rif.stato === 'festa' && !p.u.fuori && p.u.dove === 'via').sort((p, q) => p.u.s - q.u.s)[0]; if (!a || !z) continue; const d = z.u.s - a.u.s; if (d < 1 || d > 8.5) continue
      A.visti.set(Z, 1); const occupati = A.sosta || Z.sosta || this.inPassaggio(a.u.s, 9) || this.inPassaggio(z.u.s, 9) || this.inStretta(a.u.s, 6) || this.inStretta(z.u.s, 6), n = Math.random(), P = (p, o) => ({ corpo: o.corpo })
      if (!occupati && !a.u.bimbo && !z.u.bimbo && n < 0.4 && A.nome !== 'svelto') { this.chiede(A, a, Z, z); continue }
      this.gesto(a, uno(['saluto', 'cenno', 'cenno']), fra(1.3, 2), P(a, z)); if (d < 7) this.parla(a, 'sentieroSaluto', 1); this.tra(fra(0.5, 1.2), () => { this.gesto(z, uno(['cenno', 'saluto']), fra(1.2, 1.9), P(z, a)); if (occupati || n > 0.8) this.parla(z, 'sentieroSaluto', 2) })
      for (const [L, o] of [[A.membri, z], [Z.membri, a]]) for (const p of L) if (p !== a && p !== z && !p.u.fuori && si(0.5)) this.tra(fra(0.8, 3), () => this.gesto(p, si(0.3) ? 'saluto' : 'cenno', fra(1.1, 1.8), P(p, o)))
      if (!occupati && n < 0.8) this.cede(Z, z, A, a)
    }
  }
  /** Chi scende si mette sul bordo e lascia passare chi sale. */
  cede(Z, z, A, a) {
    const da = this.t, fermi = Z.membri.filter((p) => p.rif.stato === 'festa' && !p.u.fuori && p.u.dove === 'via' && p.u.dir < 0 && !this.inPassaggio(p.u.s, 3)).sort((p, q) => p.u.s - q.u.s); fermi.forEach((p, i) => { const s = max(p.u.s - 0.7, z.u.s - 0.9 + 0.92 * i); p.u.ferma = { s, l: this.lembo(s, -1), cede: a, dopo: 0 } })
    Z.sosta = { motivo: 'cede', da, T: 16 }; const S = Z.sosta; this.tra(fra(0.9, 1.6), () => Z.sosta === S && this.parla(z, 'sentieroPrego', 2)); this.tra(fra(2.2, 3.2), () => { this.gesto(a, 'cenno', 1.3, { corpo: z.corpo }); this.parla(a, 'sentieroGrazie', 2) })
    const guarda = () => { if (Z.sosta !== S) return; const passati = A.membri.every((p) => p.u.fuori || p.u.dove !== 'via' || p.rif.stato !== 'festa' || p.u.s > max(...fermi.map((q) => q.u.s)) + 0.8); if (passati) S.T = this.t - S.da + 0.2; else this.tra(0.5, guarda) }; this.tra(1.5, guarda)
  }
  /** Il bordo alla propria destra, anche se è quello verso la pista: si sta lì solo un momento. */
  lembo(s, dir) { const V = this.sent.via; return dir > 0 ? -max(0, V.leggi(V.dx, s) - 0.05) : max(0, V.leggi(V.sx, s) - 0.05) }
  /** «Quanto manca?»: si fermano tutti e due, uno indica su, si ringrazia, ognuno riprende. */
  chiede(A, a, Z, z) {
    const V = this.sent.via, m = (a.u.s + z.u.s) / 2, metti = (L, dir, s0) => L.filter((p) => p.rif.stato === 'festa' && !p.u.fuori && p.u.dove === 'via').sort((p, q) => (q.u.s - p.u.s) * dir).forEach((p, i) => { const s = lim(s0 - dir * 0.95 * i, 0.3, V.lunga - 0.2); p.u.ferma = { s, l: this.lembo(s, dir) * (i ? 1 : 0.8), verso: dir > 0 ? z : a, dopo: 0 } })
    metti(A.membri, 1, m - 0.45); metti(Z.membri, -1, m + 0.45); const S = (A.sosta = { motivo: 'chiede', da: this.t, T: 20 }), R = (Z.sosta = { motivo: 'chiede', da: this.t, T: 20 }), ok = () => A.sosta === S && Z.sosta === R && a.rif.stato === 'festa' && z.rif.stato === 'festa'
    const parte = () => { if (!ok()) return; if (hypot(a.corpo.x - z.corpo.x, a.corpo.z - z.corpo.z) > 2.6 && this.t - S.da < 7) return this.tra(0.3, parte); const resta = V.lunga - a.u.s, o = resta < 45 ? 'sentieroMancaPoco' : resta < 105 ? 'sentieroMancaMedio' : 'sentieroMancaTanto'
      this.parla(a, 'sentieroManca', 2, 2.8, true); this.gesto(z, 'cenno', 1.2, { corpo: a.corpo }); this.tra(2.5, () => { if (!ok()) return; const [x, y] = this.sent.approdo; this.gesto(z, 'indica', 2.8, { x: x - this.ox, y: this.sent.quota(x, y) - this.oy + 4, z: y - this.oz }); this.parla(z, o, 2, 2.8, true) })
      this.tra(5.4, () => { if (!ok()) return; this.gesto(a, uno(['cenno', 'saluto']), 1.5, { corpo: z.corpo }); this.parla(a, 'sentieroGrazie', 2, 2, true) }); this.tra(6.6, () => { if (ok()) { S.T = this.t - S.da + fra(0, 0.5); R.T = this.t - R.da + fra(0.4, 1.2) } }) }; this.tra(1, parte)
  }
  /** Chi è vicino si parla, camminando o fermi: uno dice, l'altro lo guarda e risponde. */
  conversa(com, qui) {
    if (qui.length < 2 || this.t < (com.chiacchiera ??= this.t + fra(2, 9))) return; com.chiacchiera = this.t + fra(6, 17); const L = qui.filter((p) => !p.u.scatto && !p.u.siedeTra && (!com.sosta || com.sosta.motivo === 'fiato')), a = uno(L), b = a && L.filter((q) => q !== a && hypot(q.corpo.x - a.corpo.x, q.corpo.z - a.corpo.z) < 2.9)[0]; if (!b) return
    const T = fra(2, 4.2), U = fra(1.6, 3.6); this.dici(a, b, T); this.tra(T + fra(0.1, 0.7), () => { if (b.rif.stato === 'festa' && !b.u.fuori) this.dici(b, a, U) }); if (a.dist > 32 || !com.chi) return
    const dove = com.fase === 'rifugio' ? 'rifugio' : com.dir > 0 ? 'salita' : 'discesa', S = CHIACCHIERE[dove].filter((q) => q[0] === com.chi && !parlata.detta(q[1])); if (!S.length) return; const s = uno(S), [x, y] = com.chi === 'f' ? [a.u.bimbo ? b : a, a.u.bimbo ? a : b] : [a, b]; if (com.chi === 'f' && !y.u.bimbo) return; if (dice(x.u.voce, s[1], 2.8, 2.35, 1, 'sentieroChiacchiera')) this.tra(2.4, () => dice(y.u.voce, s[2], 2.8, 2.35, 2, 'sentieroChiacchiera'))
  }
  dici(p, a, T) { p.u.dice = { da: this.t, T, a }; a.u.ascolta = { da: this.t + fra(0.1, 0.5), T, chi: p } }
  parla(p, motivo, peso, sec = 2.6, forte = false) { if (!p || p.rif.stato !== 'festa' || p.u.fuori || p.dist > 45) return false; const f = parlata.frase(motivo, p.u.voce, 1, forte); if (!f || !dice(p.u.voce, f, sec, 2.35, peso, motivo)) return false; p.u.dice = { da: this.t, T: sec * 0.8, a: null }; return true }
  /** Un gesto per volta; se ne sta già facendo uno, quello nuovo non parte. o: dove guarda: un punto, { corpo } di qualcuno, o { segue } qualcosa nel mondo. */
  gesto(p, tipo, T, o) { const u = p.u; if (p.rif.stato !== 'festa' || u.fuori || (u.gesto && this.t - u.gesto.da < u.gesto.T)) return false
    const era = (this.ultimi ??= {}); if (this.t - (era[tipo] ?? -9) < 0.12) { this.tra(fra(0.16, 0.7), () => this.gesto(p, tipo, T, o)); return true } era[tipo] = this.t; u.gesto = { tipo, T, o, da: this.t }; this.registro?.push([this.t, u.voce.i, tipo]); return true }
  punto(o) { if (o.corpo) return [o.corpo.x, o.corpo.y + 1.55 * o.corpo.k, o.corpo.z]; if (o.segue) return [o.segue.x - this.ox, this.mondo.altezza(o.segue.x, o.segue.z) - this.oy + 1.3, o.segue.z - this.oz]; return [o.x, o.y, o.z] }

  // ───────── Sul sentiero
  sulSentiero(p, dt) {
    const u = p.u, c = p.corpo, V = this.sent.via, { com } = u, t = this.t, passo = this.inPassaggio(u.s), dentro = !!passo; let dir = u.dir, f = dentro ? null : u.ferma
    if (u.scansa && t > u.scansa.fino) u.scansa = null; const sx = V.leggi(V.sx, u.s), dx = V.leggi(V.dx, u.s), g0 = V.leggi(V.su, u.s)
    // nessuno aspetta all'infinito: due comitive che aspettano ognuna il proprio ultimo si bloccherebbero a vicenda. E chi è fermo da un pezzo senza ragione fa qualche passo indietro e riprova
    if (!u.attende) u.attesaDa = t; else if (t - u.attesaDa > 38) { u.attende = false; u.stufo = t + 24 }
    if (u.incanto > 24 && t > (u.riprova ?? 0)) { u.riprova = t + fra(8, 15); u.arretra = t + fra(1.5, 4.5); u.stufo = t + 20 }
    // quanto vorrebbe andare, e dove di lato
    let lv = -dir * (0.5 + 0.12 * vaga(t * 0.13, p.seme)), vuole; const g = g0 * dir, stanco = min(1, u.stanco); vuole = u.passo * 1.12 * Math.exp(-2.4 * abs(g + 0.05)) * (1 + 0.08 * vaga(p.t * 0.35, p.seme)) * (1 - 0.22 * stanco * min(1, max(0, g) * 5)); if (u.v < 0.2) vuole = max(vuole, 0.4)
    if (u.bimbo && t > u.vispo) { u.corre = t + fra(1.5, 3.2); u.vispo = t + fra(12, 30) } if (u.bimbo && t < (u.corre ?? 0)) vuole *= 1.45; if (dentro) vuole = max(1.1, vuole)
    let conto = 0; for (const q of this.sulla ?? []) if (q !== p && (q.u.s - u.s) * dir < 11 && (q.u.s - u.s) * dir > -1.5 && q.u.dir !== dir) conto++
    if (u.k % 2 && !conto && sx + dx > 1.7) lv = dir * (0.22 + 0.1 * vaga(t * 0.17, p.seme)) // in due ci si cammina di fianco, finché non arriva nessuno
    if (conto) lv = this.lembo(u.s, dir) * 0.7; if (t < (u.fila ?? 0)) lv = this.lembo(u.s, dir); if (u.scansa) lv = u.scansa.l
    const indietro = (u.s - (dir > 0 ? 0 : V.lunga)) * dir; if (!dentro && (u.attende || t < u.riparte) && !this.inStretta(u.s, 3)) { vuole = 0; if (indietro > 0.6) lv = this.bordo(u.s, dir) }
    if (f) { const d = f.s - u.s; lv = u.scansa ? u.scansa.l : f.l; if (abs(d) > 0.1) { dir = Math.sign(d); vuole = min(max(0.32, vuole), 0.12 + abs(d) * 1.1) } else vuole = 0 }
    // strettoie: chi scende aspetta che chi sale sia passato
    if (!f && !dentro && conto && this.stretto(p, dir)) { vuole = 0; lv = this.lembo(u.s, dir) } if (dentro) { const k = this.occhioAMonte(p, dir); if (k < 0) dir = -dir; vuole = abs(k) * vuole }
    if (!dentro && dir === u.dir && !this.inPassaggio(u.s, 3) && (t < (u.arretra ?? 0) || this.contromano(p))) { f = u.ferma = null; dir = -dir; vuole = 0.7; lv = this.lembo(u.s, u.dir); for (const q of this.sulla) if (q !== p && q.u.dir === u.dir && (q.u.s - u.s) * dir > 0 && (q.u.s - u.s) * dir < 1.4) q.u.arretra = max(q.u.arretra ?? 0, t + 1.2) } // chi torna indietro fa arretrare chi ha alle spalle
    // la fine: in cima si entra nel piazzale, in fondo si sparisce solo se non si vede
    if (!f && dir > 0 && (u.s > V.lunga - 0.25 || (u.s > V.lunga - 5 && u.incanto > 4 && this.sent.libero(...this.mondoDi(p))))) { u.incanto = 0; u.attende = false; u.dove = 'casa'; u.passoCasa = null; u.tr = null; return this.alRifugio(p, dt) }
    if (!f && dir < 0 && u.s < 0.4) { const [x, z] = this.mondoDi(p); if (this.coperto(p, x, z)) return this.sparisce(p); vuole = 0; u.infondo = t } else if (!f && dir < 0 && u.s < 3.4 && u.k) { const [x, z] = this.mondoDi(p); if (this.coperto(p, x, z)) return this.sparisce(p); if (u.s < 0.4 + 0.95 * u.k) { vuole = 0; u.infondo = t } }
    lv = lim(lv, -dx, sx); const vorrei = vuole; [vuole, lv] = this.scansa(p, dir, vuole, lv, dx, sx)
    // parte e si ferma con calma
    const a = vuole > u.v ? 1.3 : 2.6; u.v += lim(vuole - u.v, -a * dt, a * dt); if (u.v < 0.03 && vuole < 0.03) u.v = 0; const vl = lim((lv - u.l) * 1.4, -1, 1) * min(0.42, 0.16 + u.v * 0.5), s1 = lim(u.s + dir * u.v * dt, 0, V.lunga), m1 = -V.leggi(V.dx, s1), n1 = V.leggi(V.sx, s1); let l1 = abs(lv - u.l) < 0.04 ? u.l : u.l + vl * dt; if (u.l > m1 - 0.3 && u.l < n1 + 0.3) l1 = lim(l1, m1, n1) // dove il passaggio si stringe ci si sta dentro
    let ok = null; for (const [s, l] of [[s1, l1], [s1, u.l], [u.s, l1]]) { V.a(s, l, QUI); if (this.sta(p, QUI.x, QUI.z)) { ok = [s, l]; break } }
    if (!ok) { ok = [u.s, u.l]; u.v = 0; V.a(u.s, u.l, QUI) } u.bloccato = vorrei > 0.1 && u.v < 0.08 ? (u.bloccato ?? 0) + dt : 0; if (u.bloccato > 1.8) this.permesso(p, dir)
    let X = QUI.x - this.ox, Z = QUI.z - this.oz; const mosso = hypot(X - c.x, Z - c.z), limite = max(0.02, 2.2 * dt), k = mosso > limite ? limite / mosso : 1, fuori = k < 1; if (mosso > 1e-4 && !this.sta(p, c.x + this.ox + (X - c.x) * k, c.z + this.oz + (Z - c.z) * k)) { X = c.x; Z = c.z } else if (!fuori) [u.s, u.l] = ok
    c.vx = (X - c.x) * k / dt; c.vz = (Z - c.z) * k / dt; const v = hypot(c.vx, c.vz); c.x += c.vx * dt; c.z += c.vz * dt; const y = c.suolo(c.x, c.z); c.sale(y, dt, 2.4)
    // rete di sicurezza: un ingorgo che non si scioglie e che nessuno vede si scioglie da sé, tutta la comitiva insieme
    if (u.infondo > t - 0.3 || u.ferma || com.sosta || abs(u.s - (u.ancora ?? -9)) > 0.5) { u.ancora = u.s; u.incanto = 0 } else u.incanto += dt; if (u.incanto > 50 && com.membri.every((q) => q.u.fuori || ((q.u.dove === 'via' || com.fase === 'scende') && q.rif.stato === 'festa' && this.coperto(q, ...this.mondoDi(q))))) { this.sciolti = (this.sciolti ?? 0) + 1; for (const q of com.membri) { q.u.incanto = 0; if (!q.u.fuori) this.sparisce(q) } return }
    if (u.incanto > 4 && u.dir < 0 && u.s > V.lunga - 6) { u.striscia = t + 1; for (const q of this.presenti) if (q !== p && q.u.dove === 'casa' && !q.corpo.siede && hypot(q.corpo.x - c.x, q.corpo.z - c.z) < 1.4) this.spostati(q) } // chi gli sta davanti gli fa posto e lui passa di spalla
    if (u.incanto > 9 && u.dir < 0 && u.s > V.lunga - 5 && this.sent.libero(...this.mondoDi(p))) { u.incanto = 0; u.attende = false; u.dove = 'casa'; u.passoCasa = u.tr = null; return } // appena partiti e già in un groviglio: si torna in piazzale e si riprova
    // il fiato
    u.stanco = max(0, u.stanco + dt * (v > 0.15 ? max(0, g - 0.05) * 0.085 * com.forza * (u.bimbo ? 0.7 : 1) - 0.002 : -0.055))
    if (v > 0.09) { u.fermoDa = 0; if (v > 0.16 || u.v > 0.12) c.giro += gira(Math.atan2(c.vx, c.vz) - c.giro) * min(1, dt * 5); AZIONI.cammina(c, p.t, p.m); const q = min(1, u.v / 0.4); POSE.pendio(c, g0 * dir, stanco, q); if (u.striscia > t) c.T[B.sy] += (u.scansa?.l > u.l ? 24 : -24) * POSE.dura(4 - (u.striscia - t), 4, 0.5); if (!u.bastoni) POSE.maniInSalita(c, u.stile, g0 * dir, q * (u.dice || u.gesto ? 0.3 : 1)) }
    else { c.vx = c.vz = 0; u.fermoDa = (u.fermoDa ?? 0) + dt; this.fermo(p, dt) }
  }
  /** Un mucchietto che si tocca e nessuno riesce a partire: ognuno fa un passo indietro dal mezzo, e poi si riparte uno per volta. */
  sgroviglia(p, dt) {
    const u = p.u, c = p.corpo, t = this.t, vuole = !u.ferma && !u.com.sosta && !u.attende && !(u.siedo > 0) && !(u.infondo > t - 0.3) && t > (u.riparte || 0) && (u.dove === 'via' || !!u.tr)
    if (!u.qui || !vuole || hypot(c.x - u.qui[0], c.z - u.qui[1]) > 0.6) u.qui = [c.x, c.z, t]
    if (t - u.qui[2] > 10) { u.sciogli = t + 1.8; u.qui[2] = t - 3 } if (!(u.sciogli > t)) return false
    let a = 0, b = 0, m = 9; for (const q of this.gruppo.gente) { if (q === p || q.rif.stato === 'via') continue; const x = c.x - q.corpo.x, z = c.z - q.corpo.z, d = hypot(x, z); if (d > 1.1) continue; m = min(m, d); a += x / (d * d || 1); b += z / (d * d || 1) }
    const l = hypot(a, b), S = this.sent; let fatto = false
    if (m < 0.85 && l > 1e-3) for (const g of [0, 0.6, -0.6, 1.1, -1.1]) { const k = cos(g), s = sin(g), e = (a * k + b * s) / l, f = (b * k - a * s) / l, X = c.x + e * 0.45 * dt + this.ox, Z = c.z + f * 0.45 * dt + this.oz; if ((S.nelPiazzale(X, Z) && !S.libero(X, Z) && S.libero(...this.mondoDi(p))) || murato(this.mondo, X + e * 0.3, Z + f * 0.3, true) || !this.sta(p, X, Z)) continue; c.vx = e * 0.45; c.vz = f * 0.45; c.x += c.vx * dt; c.z += c.vz * dt; fatto = true; break }
    if (!fatto) { u.sciogli = 0; return false }
    c.sale(c.suolo(c.x, c.z), dt, 2.4); u.v = 0.3; AZIONI.cammina(c, p.t, p.m); if (u.dove === 'via') { this.proietta(...this.mondoDi(p), u); u.riparte = t + 0.5 + ((p.seme * 7) % 10) * 0.45 } return true
  }
  /** Lì ci stanno già i piedi di un altro? Avvicinarsi no, allontanarsi sì. */
  sta(p, x, z) { const c = p.corpo, a = x - this.ox, b = z - this.oz; for (const q of this.gruppo.gente) { if (q === p || q.rif.stato === 'via') continue; const o = q.corpo, d = hypot(o.x - a, o.z - b); if (d < (p.u.striscia > this.t ? DI_LATO : CORPO) && d < hypot(o.x - c.x, o.z - c.z) - 1e-5) return false; const g = q.u?.siedo > 0 && q.u.siedo < 1 && q.u.posto?.giu; if (g && hypot(g[0] - x, g[1] - z) < CORPO && hypot(g[0] - x, g[1] - z) < hypot(g[0] - c.x - this.ox, g[1] - c.z - this.oz)) return false } const T = this.tu, d = hypot(T.x - x, T.z - z); return d > 0.62 || d >= hypot(T.x - c.x - this.ox, T.z - c.z - this.oz) }
  /** Una strettoia fra i tronchi, una persona per volta: chi scende aspetta chi sta salendo, chi sale aspetta solo chi c'è già dentro. */
  stretto(p, dir) {
    const V = this.sent.via, s = p.u.s; if (this.inStretta(s)) return false; for (const [a, b] of V.strette) { const d = dir > 0 ? a - s : s - b; if (d < 0 || d > 2.8) continue; return this.sulla.some((q) => q !== p && q.u.dir === -dir && q.u.s > a - (dir < 0 ? 5 : 0.4) && q.u.s < b - (dir > 0 ? 0.4 : -0.4)) } return false
  }
  /** In una strettoia in due sensi: chi scende esce da dove è entrato. */
  contromano(p) { const u = p.u, z = u.dir < 0 && this.sent.via.strette.find(([a, b]) => u.s > a - 0.3 && u.s < b + 1); return !!z && this.sulla.some((q) => q.u.dir > 0 && q.u.s > z[0] - 0.5 && q.u.s < u.s) }
  inStretta(s, m = 0) { return this.sent.via.strette.some(([a, b]) => s > a - m && s < b + m) }
  /** In mezzo alla pista e arriva qualcuno: se passa davanti ci si ferma, se passa dietro si allunga il passo. */
  occhioAMonte(p, dir) { QUI.x = 0; const V = this.sent.via, u = p.u, [x, z] = this.mondoDi(p); V.a(u.s, u.l, QUI); let k = 1.15; for (const n of this.veloci) { if (n.v < 2) continue; const a = x - n.x, b = z - n.z, t = (a * n.vx + b * n.vz) / (n.v * n.v); if (t < -0.15 || t > 3.6) continue; const e = ((n.x + n.vx * t - x) * QUI.tx + (n.z + n.vz * t - z) * QUI.tz) * dir; if (u.bloccato > 0.15 && t > 0 && e > -0.7 && e < 1.3) return -1.5 /* davanti è chiuso e gli arriva addosso: torna indietro */; const corsa = max(0, t - 0.25) * 1.5 + min(t, 0.5) * u.v; if (e > 0.35 && e < 1.9 + 1.3 * t && corsa - e < 1.5) return e < 1.3 ? -1.4 : 0 /* non ce la farebbe a passargli davanti con un metro e mezzo d'avanzo: si ferma e lo lascia andare, e se è già quasi sulla sua linea fa un passo indietro */; if (e < corsa && e > -3) k = 1.6 } return k }
  /** Chi c'è davanti: si tiene il passo, si passa di fianco se c'è posto, se no si aspetta. */
  scansa(p, dir, vuole, lv, dx, sx) {
    const u = p.u; let davanti = null, dd = 1e9; const L = this.sulla ?? [], altri = this.tuVicino ? [...L, { u: this.tuSu }] : L
    for (const q of altri) { if (q === p) continue; const o = q.u, ds = (o.s - u.s) * dir; if (ds < -1.1 || ds > 4.6) continue; const vo = o.ferma || !o.dir ? 0 : o.v * o.dir * dir, accanto = abs(o.l - u.l), poi = abs(o.l - lv); if (ds > -0.75 && ds < 0.8 && accanto >= CORPO && poi < FIANCO) { lv = o.l + Math.sign(u.l - o.l || 1) * max(FIANCO, min(accanto, 0.8)); if (u.k > (o.k ?? 0) || o.com !== u.com) vuole *= 0.72 } if (ds > 0 && min(accanto, max(poi, ds > 2.4 ? 0 : accanto)) < (u.striscia > this.t ? DI_LATO + 0.03 : FIANCO) && ds < dd) { dd = ds; davanti = [o, ds, vo, accanto] } }
    lv = lim(lv, -dx, sx); if (!davanti || !vuole) return [vuole, lv]; const [o, ds, vo, accanto] = davanti; if (vo > 0.15 && vuole < vo + 0.12) return [ds < 1.1 ? min(vuole, max(0, vo + (ds - 0.95) * 1.3)) : vuole, lv]
    const lato = [o.l + 0.7, o.l - 0.7].filter((l) => l <= sx + 0.02 && l >= -dx - 0.02 && !altri.some((q) => { if (q === p || q.u === o) return false; const e = (q.u.s - u.s) * dir, w = (q.u.v ?? 0) * (q.u.dir ?? 1) * dir; return e > -0.9 && e < (w < -0.1 ? 6 : ds + 1.2) && abs(q.u.l - l) < 0.56 })).sort((a, b) => abs(a - u.l) + (a * dir > 0 ? 0.25 : 0) - abs(b - u.l) - (b * dir > 0 ? 0.25 : 0))
    if (lato.length) { lv = lato[0]; return [accanto < 0.56 ? min(vuole, max(0.06, (ds - 0.62) * 1.1 + max(0, vo))) : vuole, lv] } return [min(vuole, max(0, max(0, vo) + (ds - 0.95) * 1.3)), lv]
  }
  /** Bloccato: chi ha davanti, se è fermo, si fa più in là. */
  permesso(p, dir) { const u = p.u, V = this.sent.via, t = this.t
    // due file che si incontrano: ognuno si stringe dalla parte dove è già, di spalla; se non basta, chi scende torna indietro due passi e si mette in fila sul suo bordo
    const o = this.sulla.filter((q) => q !== p && q.u.dir === -u.dir && !q.u.ferma && abs(q.u.s - u.s) < 1.5 && abs(q.u.l - u.l) < 0.9).sort((a, b) => hypot(a.u.s - u.s, a.u.l - u.l) - hypot(b.u.s - u.s, b.u.l - u.l))[0]
    if (o) { u.bloccato = 0; const su = u.l > o.u.l || (u.l === o.u.l && u.dir < 0), w = o.u; u.scansa = { l: su ? V.leggi(V.sx, u.s) : -V.leggi(V.dx, u.s), fino: t + 3 }; w.scansa = { l: su ? -V.leggi(V.dx, w.s) : V.leggi(V.sx, w.s), fino: t + 3 }; u.striscia = w.striscia = t + 4; u.nodi = t - (u.nodo ?? -99) < 25 ? (u.nodi ?? 0) + 1 : 1; u.nodo = t; if (u.nodi < 3) return; const lungo = 1.6 * min(6, u.nodi - 1); for (const q of this.sulla) { const o = q.u; if (!o.dir || abs(o.s - u.s) > 8) continue; o.fila = t + 7; if (o.dir < 0 && o.s > u.s - 1.5) { o.arretra = t + lungo; o.scansa = o.ferma = null } } return }
    for (const q of this.sulla) { const o = q.u; if (o.chi) { if (abs(o.s - u.s) < 1.6 && abs(o.l - u.l) < 0.9) this.spostati(o.chi); continue } if (q === p || o.scansa || (o.s - u.s) * dir < -0.3 || (o.s - u.s) * dir > 1.6 || abs(o.l - u.l) > 0.9) continue; const a = V.leggi(V.sx, o.s), b = V.leggi(V.dx, o.s); o.scansa = { l: abs(a - u.l) > abs(-b - u.l) ? a : -b, fino: this.t + 4 }; u.scansa ??= { l: abs(a - u.l) > abs(-b - u.l) ? -V.leggi(V.dx, u.s) : V.leggi(V.sx, u.s), fino: this.t + 4 }; u.bloccato = 0; return } u.bloccato = 0 }
  volta(c, giro, dt, k = 2.4) { const d = gira(giro - c.giro); if (abs(d) > 0.02) c.giro += lim(d * min(1, dt * 3), -k * dt, k * dt) }
  versoP(c, x, z) { return Math.atan2(x - c.x, z - c.z) }
  /** Fermo sul sentiero: riprende fiato, aspetta, guarda la valle, sta in posa, guarda a monte. */
  fermo(p, dt) {
    const u = p.u, c = p.corpo, t = this.t, { com } = u, S = com.sosta, f = u.ferma, V = this.sent.via; V.a(u.s, 0, QUI); const avanti = Math.atan2(QUI.tx * u.dir, QUI.tz * u.dir); AZIONI.sta(c, p.t, u.bastoni ? POSA[0] : u.fermoDa > 2 ? u.posa : POSA[0])
    // in fondo al sentiero, finché li si guarda, restano lì a chiacchierare prima di andare ognuno per la sua strada
    if (u.infondo > t - 0.3) { const L = this.presenti.filter((q) => q !== p && q.u.infondo > t - 1 && q.u.com === com), o = L[Math.floor(p.t * 0.11 + p.seme) % (L.length || 1)]?.corpo; if (o) { this.volta(c, this.versoP(c, o.x, o.z), dt, 1.8); AZIONI.parla(c, p.t, u.bastoni ? POSA[0] : u.posa); c.guarda(o.x, o.y + 1.55 * o.k, o.z, 0.8) } else { const q = this.panorama(p, 0.5 * sin(p.t * 0.13)); this.volta(c, this.versoP(c, q.x, q.z), dt, 1.2); c.guarda(q.x, q.y, q.z, 0.6) } return }
    if (u.attende) { const o = u.attende.corpo; this.volta(c, this.versoP(c, o.x, o.z), dt); c.guarda(o.x, o.y + 1.5, o.z, 0.8); if (!u.bastoni && p.seme % 3 === 1) POSE.fianchi(c, min(1, u.fermoDa * 0.7), 1 + p.seme % 2); return }
    if (f?.monte) { const q = f.monte, a = p.t * 0.55 + p.seme, su = sin(a) > -0.35, k = su ? 1 : 0.7, m = q.monte, x = q.x + (su ? m[0] : -m[0] * 0.6) * 45 - this.ox, z = q.z + (su ? m[1] : -m[1] * 0.6) * 45 - this.oz; this.volta(c, avanti, dt); c.guarda(x, c.y + (su ? 6 : -4), z, k); return }
    if (f?.cede) { const o = f.cede.corpo, d = hypot(o.x - c.x, o.z - c.z); this.volta(c, this.versoP(c, o.x, o.z), dt, 1.6); if (d < 9) c.guarda(o.x, o.y + 1.5, o.z, 0.8); return }
    if (f?.verso) { const o = f.verso.corpo; this.volta(c, this.versoP(c, o.x, o.z), dt); c.guarda(o.x, o.y + 1.5 * o.k, o.z, 0.85); return }
    if (S?.motivo === 'foto') { const o = p === S.chi ? com.membri.find((q) => q !== p)?.corpo : S.chi.corpo; V.a(S.s, 0, QUI); this.volta(c, p === S.chi ? Math.atan2(QUI.tx, QUI.tz) : Math.atan2(-QUI.tx, -QUI.tz), dt); if (p === S.chi) { if (S.fase === 1) POSE.scatta(c, p.t, POSE.dura(t - S.t, 5.5 + com.n % 3, 0.7)) } else { c.guarda(o.x, o.y + 1.5, o.z, 0.9); if (S.fase === 1 && t > u.sorride) POSE.inFoto(c, p.t, min(1, (t - u.sorride) * 1.3)) } return }
    if (S && (S.motivo === 'fiato' || S.motivo === 'panorama')) { const k = u.fermoDa - (f?.dopo ?? 0), P = this.panorama(p, 0.35 * sin(p.seme)); if (S.motivo === 'fiato' && k > 0 && (u.chino || p === S.chi) && k < 6.5 + p.seme % 3) { if (u.bastoni) this.appoggiato(c, p.t, POSE.dura(k, 6 + p.seme % 3, 0.8)); else POSE.fiato(c, p.t, POSE.dura(k, 6.2 + p.seme % 3, 0.8), p === S.chi ? p.seme % 3 !== 0 : true); return } if (u.voltato || S.motivo === 'panorama' || p === S.chi) { this.volta(c, this.versoP(c, P.x, P.z), dt, 1.7); c.guarda(P.x + 60 * sin(p.t * 0.21 + p.seme), P.y, P.z, 0.6); if (!u.bastoni && p.seme % 2) POSE.fianchi(c, lim(k - 1.5, 0, 1), 1 + p.seme % 3) } else { const o = S.chi.corpo; if (p !== S.chi) { this.volta(c, this.versoP(c, o.x, o.z), dt); c.guarda(o.x, o.y + 1.5, o.z, 0.6) } } return }
    if (u.fermoDa > 1.2) c.guarda(c.x + sin(avanti) * 9, c.y + 1.4, c.z + cos(avanti) * 9, 0.5)
  }
  appoggiato(c, t, k) { const T = c.T, r = sin(t * 3.1 + c.s); T[B.sx] += k * (20 - 2.4 * r); T[B.tx] += k * 7; T[B.brx] += 6 * k; T[B.bz] -= 0.05 * k; T[B.bocca] = max(T[B.bocca], k * (0.25 + 0.15 * r)) }

  // ───────── Al rifugio
  appareAlRifugio(p) { const S = this.sent, L = S.posti.filter((q) => (q.tipo === 'vista' || q.tipo === 'giro' || q.tipo === 'menu') && !q.chi && this.libero(q.x, q.z, 0.8)), q = L.length ? L[(p.u.k + p.u.com.n * 3) % L.length] : null; p.u.dove = 'casa'; if (!q) { this.suVia(p, S.via.lunga - 1 - p.u.k, 0, 1); return } this.appare(p, q.x, q.z, Math.atan2(q.verso[0] - q.x, q.verso[1] - q.z)); q.chi = p; p.u.posto = q; p.u.passoCasa = { tipo: q.tipo, T: fra(5, 20) } }
  molla(u) { if (u.posto) { u.posto.chi = null; u.posto = null } }
  libera(q, p) { return !q.chi && !(q.siede && this.estranei.some((e) => hypot(e.x - q.siede[0], e.z - q.siede[1]) < 0.6)) && this.presenti.every((o) => o === p || hypot(o.corpo.x + this.ox - q.x, o.corpo.z + this.oz - q.z) > 0.7) && this.estranei.every((e) => hypot(e.x - q.x, e.z - q.z) > 0.7) }
  /** Che cosa fa adesso: prima il menu, poi un po' di tutto, in compagnia. */
  prossimaTappa(p) {
    const u = p.u, { com } = u, S = this.sent, [x, z] = this.mondoDi(p); this.molla(u); u.siedo = 0
    if (com.fase === 'scende' && this.t > (u.va ?? 0)) { const P = S.tragitto('approdo', x, z); u.passoCasa = { tipo: 'via', T: 0 }; u.tr = P ?? [[x, z], S.approdo.slice()]; u.i = 0; return }
    const n = (u.tappa = (u.tappa ?? -1) + 1), adulto = !u.bimbo, scelte = n === 0 && u.k === 0 ? ['menu', 'giro'] : n === 0 ? [si(0.5) ? 'vista' : 'giro', 'menu'] : uno([['panca', 'giro'], ['vista', 'giro'], ['giro', 'vista'], adulto && com.gente.length < 4 ? ['porta', 'giro'] : ['panca', 'menu'], ['menu', 'panca']])
    for (const tipo of [...scelte, 'giro', 'vista', 'menu']) { if ((tipo === 'panca' && u.bastoni) || (tipo === 'porta' && com.fino - com.t < 30)) continue; if (tipo === 'giro' && com.gente.length < 2) continue
      if (tipo === 'giro') { const G = (com.giro ??= S.posti.find((q) => q.tipo === 'giro' && !this.comitive.some((o) => o !== com && o.giro === q && o.fase === 'rifugio'))); if (!G) continue; const m = com.gente.length, a = com.n * 1.7 + u.k / m * 2 * PI, r = 0.42 + 0.13 * m, q = [G.x + sin(a) * r, G.z + cos(a) * r]; if (!S.libero(...q) || !this.libero(...q, 0.62, p)) continue; const P = S.tragitto(G.nome, x, z); if (!P) continue; while (P.length > 1 && hypot(P.at(-1)[0] - q[0], P.at(-1)[1] - q[1]) < r + 0.25 && hypot(P.at(-1)[0] - G.x, P.at(-1)[1] - G.z) < r + 0.1) P.pop(); P.push(q); u.tr = P; u.i = 0; u.passoCasa = { tipo, T: fra(12, 40), centro: [G.x, G.z] }; return }
      const L = S.posti.filter((q) => q.tipo === tipo && this.libera(q, p)).map((q) => [hypot(q.x - x, q.z - z) + 5 * Math.random(), q]).sort((a, b) => a[0] - b[0]); for (const [, q] of L.slice(0, 4)) { const P = S.tragitto(q.nome, x, z); if (!P) continue; q.chi = p; u.posto = q; u.tr = P; u.i = 0; u.passoCasa = { tipo, T: tipo === 'menu' ? fra(7, 15) : tipo === 'panca' ? fra(25, 60) : fra(8, 26) }; return } }
    u.passoCasa = { tipo: 'sta', T: fra(4, 9) }; u.tr = null
  }
  alRifugio(p, dt) {
    const u = p.u, c = p.corpo, S = this.sent; if (!u.passoCasa) { this.prossimaTappa(p); u.f = 0 } const w = u.passoCasa
    if (u.tr) { if (w.tipo !== 'via' && w.tipo !== 'cede' && u.com.fase === 'scende' && this.t > (u.va ?? 0) && !(u.siedo > 0)) { u.passoCasa = null; u.tr = null; return this.alRifugio(p, dt) } if (this.cammina(p, dt)) { u.tr = null; u.f = 0 } if (u.tr || w.tipo !== 'via') return; const [x, z] = this.mondoDi(p); u.dove = 'via'; u.passoCasa = null; u.ferma = null; u.attende = false; u.dir = -1; this.proietta(x, z, u); return }
    c.vx = c.vz = 0; u.v = 0; u.fermoDa = u.f; const via = u.com.fase === 'scende' && this.t > (u.va ?? 0), finito = u.f > w.T || via, q = u.posto, gelo = w.tipo !== 'menu' && w.tipo !== 'porta' && !u.bastoni && !u.guanti && !u.bimbo
    if (w.tipo === 'panca' && q) return this.siede(p, dt, finito)
    if (w.tipo === 'porta' && q) { this.volta(c, this.versoP(c, q.verso[0] - this.ox, q.verso[1] - this.oz), dt); AZIONI.sta(c, p.t, POSA[0]); this.porta(q, 0.7); if (u.f > 1.4) { u.dentro = fra(18, 45); u.porta = q; this.molla(u); u.passoCasa = null; this.sparisce(p) } return }
    if (finito) { u.passoCasa = null; return AZIONI.sta(c, p.t, POSA[0]) }
    const y = c.suolo(c.x, c.z); c.sale(y, dt, 2.4)
    if (w.tipo === 'menu') { const [mx, mz] = q.verso, x = mx - this.ox, z = mz - this.oz; this.volta(c, this.versoP(c, x, z), dt); AZIONI.sta(c, p.t, POSA[0]); if (!u.bastoni) POSE.legge(c, p.t, min(1, u.f), x, c.y + 0.35, z); else c.guarda(x, c.y + 0.8, z, 0.9); if (!w.detto && u.f > 3 + p.seme % 4) { w.detto = true; this.parla(p, 'sentieroMenu', 1) } return }
    if (gelo && u.f > 1 + p.seme % 3) { u.guanti = true; this.gesto(p, 'guanti', fra(4.6, 6.4), null) }
    if (w.tipo === 'giro' && w.centro) { const x = w.centro[0] - this.ox, z = w.centro[1] - this.oz; this.volta(c, this.versoP(c, x, z), dt); const altri = u.com.membri.filter((o) => o !== p && !o.u.fuori && hypot(o.corpo.x - c.x, o.corpo.z - c.z) < 2.6); AZIONI[altri.length ? 'parla' : 'sta'](c, p.t, u.bastoni ? POSA[0] : u.posa); const o = altri[Math.floor(p.t * 0.13 + p.seme) % (altri.length || 1)]; if (o) c.guarda(o.corpo.x, o.corpo.y + 1.55 * o.corpo.k, o.corpo.z, 0.7); return }
    if (q) this.volta(c, this.versoP(c, q.verso[0] - this.ox, q.verso[1] - this.oz), dt); AZIONI.sta(c, p.t, u.bastoni ? POSA[0] : u.posa); if (q) c.guarda(q.verso[0] - this.ox + 9 * sin(p.t * 0.23 + p.seme), c.y + 0.6, q.verso[1] - this.oz + 9 * cos(p.t * 0.19), 0.5); if (q && !w.detto && u.f > 4) { w.detto = true; const o = u.com.membri.find((o) => o !== p && !o.u.fuori && hypot(o.corpo.x - c.x, o.corpo.z - c.z) < 3.5); if (o && si(0.5)) { this.gesto(p, 'indica', fra(2.6, 3.8), { x: q.verso[0] - this.ox, y: c.y - 3, z: q.verso[1] - this.oz }); this.parla(p, 'sentieroPanorama', 1) } }
  }
  /** Si volta, si cala sulla panca, riposa, si rialza. */
  siede(p, dt, finito) {
    const u = p.u, c = p.corpo, q = u.posto, [sx, sz] = q.siede, [gx, gz] = q.giu, verso = Math.atan2(gx - sx, gz - sz); u.siedo ??= 0
    if (!finito && u.siedo === 0 && abs(gira(verso - c.giro)) > 0.2) { this.volta(c, verso, dt, 3); return AZIONI.sta(c, p.t, POSA[0]) }
    if (finito && u.siedo === 1 && !this.libero(gx, gz, 0.56, p)) finito = false // davanti alla panca c'è qualcuno: si aspetta che passi
    if (!finito && u.siedo === 0 && !this.libero(sx, sz, 0.55, p)) return AZIONI.sta(c, p.t, POSA[0])
    u.siedo = lim(u.siedo + (finito ? -dt : dt) / 1.05, 0, 1); const k = u.siedo * u.siedo * (3 - 2 * u.siedo), x = gx + (sx - gx) * k - this.ox, z = gz + (sz - gz) * k - this.oz; const m = min(1, dt * 7), e = max(1e-6, hypot(x - c.x, z - c.z)), n = min(m, 1.3 * dt / e), X = c.x + (x - c.x) * n, Z = c.z + (z - c.z) * n; if (this.sta(p, X + this.ox, Z + this.oz)) { c.x = X; c.z = Z } else u.siedo = lim(u.siedo + (finito ? dt : -dt) / 1.05, 0.02, 1); c.giro += gira(verso - c.giro) * m
    if (u.siedo > 0.35) { AZIONI.siede(c, p.t, SEDUTA); POSE.riposa(c, p.t, SEDUTA.quota) } else AZIONI.sta(c, p.t, POSA[0]); if (finito && u.siedo === 0) { if (hypot(gx - this.ox - c.x, gz - this.oz - c.z) < 0.08) u.passoCasa = null; else u.siedo = 0.02 } // ci si alza del tutto, e solo allora si va
  }
  porta(q, k) { const A = this.capo.riparo?.vive?.vicina?.(q.x, q.z); if (A) A.vuole = max(A.vuole ?? 0, k) }
  /** Chi sta fermo in un passaggio e intralcia: finisce quello che fa e va da un'altra parte. */
  spostati(p) { if (p.u.dove === 'casa' && !p.u.tr && p.u.passoCasa && !(p.u.siedo > 0)) p.u.f = 1e6 }
  /** Muso contro muso fra i tavoli: uno dei due torna indietro fin dove c'è posto, aspetta un momento e riprova. */
  cediPosto(p) {
    const u = p.u, c = p.corpo, S = this.sent, [x, z] = this.mondoDi(p); let b = null, m = 1.25; for (const q of this.presenti) { if (q === p || q.corpo.siede) continue; const d = hypot(q.corpo.x - c.x, q.corpo.z - c.z); if (d < m) { m = d; b = q } } if (!b) return false; if (!b.u.tr && b.u.dove === 'casa') { this.spostati(b); return false } if (b.u.cede > this.t || (b.u.dove === 'casa' && p.seme > b.seme && !(u.cede > this.t - 14))) return false
    const ex = b.corpo.x - c.x, ez = b.corpo.z - c.z, L = S.posti.map((q) => [hypot(q.x - x, q.z - z), q]).filter(([d, q]) => d > 1.3 && d < 14 && !q.chi && (q.x - x) * ex + (q.z - z) * ez < 0.3 * m * d).sort((a, b) => a[0] - b[0]); for (const [, q] of L.slice(0, 5)) { const P = S.tragitto(q.nome, x, z); if (!P || P.length < 4) continue; const g = P[min(3, P.length - 1)]; if ((g[0] - x) * ex + (g[1] - z) * ez > 0) continue; this.molla(u); q.chi = p; u.posto = q; u.tr = P; u.i = 0; u.passoCasa = { tipo: 'cede', T: fra(1.5, 4) }; u.cede = this.t + 9; return true } return false
  }
  /** Cammina sulla sua strada nel piazzale, in mezzo agli altri. Vero quando è arrivato. */
  cammina(p, dt) {
    const u = p.u, c = p.corpo, P = u.tr, S = this.sent, x = c.x + this.ox, z = c.z + this.oz; let i = u.i ?? 0; while (i < P.length - 1 && hypot(P[i][0] - x, P[i][1] - z) < 0.5) i++; u.i = i; let dx = P[i][0] - x, dz = P[i][1] - z; const d = hypot(dx, dz), ultimo = i === P.length - 1, resta = d + (P.length - 1 - i) * 0.3, V = S.via; dx /= d || 1; dz /= d || 1
    if (u.passoCasa.tipo === 'via') { this.proietta(x, z, QUO, V.lunga - 16); if (QUO.s < V.lunga - 0.6 && QUO.s > V.lunga - 15 && QUO.l < V.leggi(V.sx, QUO.s) - 0.1 && QUO.l > -V.leggi(V.dx, QUO.s) + 0.1) return true } // la traccia passa già di qui
    if ((u.incaglio ?? 0) > 2.4 && this.t > (u.prova ?? 0)) { u.prova = this.t + 1.5; if (this.cediPosto(p)) { u.incaglio = 0; return false } }
    if (ultimo && (d < 0.14 || (u.incaglio ?? 0) > 5 && d < 0.7)) { u.incaglio = 0; if (u.v < 0.25) return true } if ((u.incaglio ?? 0) > 9) { u.incaglio = 0; if (u.passoCasa.tipo === 'via') { if (hypot(S.approdo[0] - x, S.approdo[1] - z) < 2.5) return true; u.tr = S.tragitto('approdo', x, z) ?? P; u.i = 0 } else { u.passoCasa = null; u.tr = null; this.molla(u) } return false }
    const L = [...this.estranei]; for (const q of this.gruppo.gente) if (q !== p && q.rif.stato !== 'via') L.push({ x: q.corpo.x + this.ox, z: q.corpo.z + this.oz, vx: q.corpo.vx || 0, vz: q.corpo.vz || 0, pri: q.seme, stretto: !!q.corpo.siede }); L.push({ x: this.tu.x, z: this.tu.z, vx: 0, vz: 0, pri: 1e9 }); const posto = (a, b) => !S.nelPiazzale(a, b) || S.libero(a, b)
    const v0 = min(u.passo * 0.82, ultimo || resta < 1 ? 0.14 + resta * 1.1 : 9), R = traLaGente({ x, z, pri: p.seme }, dx, dz, v0, L, (l) => !posto(x + dx * 0.5 + dz * l, z + dz * 0.5 - dx * l), { fine: resta }); u.piega = (u.piega ?? 0) + (R.lato - (u.piega ?? 0)) * min(1, dt * 5); let vuole = R.v; if ((u.incaglio ?? 0) > 3) vuole = max(vuole, 0.35)
    const a = vuole > u.v ? 1.4 : 3; u.v += lim(vuole - u.v, -a * dt, a * dt); let ux = dx + dz * u.piega * 1.5, uz = dz - dx * u.piega * 1.5; const m = hypot(ux, uz) || 1; ux /= m; uz /= m; const passo = min(u.v * dt, max(0.004, ultimo ? d : 9)), era = posto(x, z); let vx = 0, vz = 0
    for (const [e, f] of [[ux, uz], [dx, dz], [dx * 0.8 + dz * 0.6, dz * 0.8 - dx * 0.6], [dx * 0.8 - dz * 0.6, dz * 0.8 + dx * 0.6]]) { const X = x + e * passo, Z = z + f * passo; if ((era && !posto(X, Z) && !(ultimo && d < 0.6)) || !this.sta(p, X, Z)) continue; vx = e * passo / dt; vz = f * passo / dt; break }
    const v = hypot(vx, vz); u.incaglio = v < 0.12 && resta > 0.2 ? (u.incaglio ?? 0) + dt : max(0, (u.incaglio ?? 0) - dt * 2); if (!v) u.v = 0; c.vx = vx; c.vz = vz; c.x += vx * dt; c.z += vz * dt; const y = c.suolo(c.x, c.z); c.sale(y, dt, 2.4)
    if (v > 0.1) { c.giro += gira(Math.atan2(vx, vz) - c.giro) * min(1, dt * 5); AZIONI.cammina(c, p.t, p.m) } else { c.vx = c.vz = 0; AZIONI.sta(c, p.t, POSA[0]) } return false
  }

  // ───────── Gesti, voce, bastoncini
  gesti(p, dt) {
    const u = p.u, c = p.corpo, t = this.t, mano = u.bastoni ? 1 : p.seme & 1
    if (u.scatto) { const s = u.scatto, o = this.punto({ segue: s.n }); if (t > s.fino) u.scatto = null; else if (t > s.da) POSE.trasale(c, POSE.dura(t - s.da, s.fino - s.da, 0.18, 0.6) * (s.passa < 3 ? 1 : 0.7), ...o) }
    const G = u.gesto; if (G) { const q = t - G.da, k = POSE.dura(q, G.T, 0.35, 0.45); if (q > G.T) u.gesto = null; else { const o = G.o ? this.punto(G.o) : null; if (G.tipo === 'saluto') { if (o) c.guarda(...o, 0.85 * k); POSE.alzaMano(c, p.t, k, mano) } else if (G.tipo === 'cenno') { if (o) c.guarda(...o, 0.8 * k); POSE.cenno(c, q / G.T) } else if (G.tipo === 'occhiata') c.guarda(...o, 0.8 * k); else if (G.tipo === 'indica') POSE.indica(c, p.t, k, ...o); else if (G.tipo === 'brontola') POSE.brontola(c, p.t, q / G.T, ...o); else if (G.tipo === 'guanti' && !u.v && !c.siede) POSE.sfilaGuanti(c, q / G.T) } }
    const D = u.dice; if (D) { const q = t - D.da; if (q > D.T || D.a?.u?.fuori) u.dice = null; else { const k = POSE.dura(q, D.T, 0.25), zitte = u.bastoni || u.gesto || c.siede || u.telefono || (p === u.com.sosta?.chi && u.com.sosta.motivo === 'fiato'); const w = c.T.slice(B.L, B.R + 14); POSE.parlando(c, p.t, k, mano); if (zitte) c.T.set(w, B.L); if (D.a && !G) c.guarda(D.a.corpo.x, D.a.corpo.y + 1.55 * D.a.corpo.k, D.a.corpo.z, k * (u.v > 0.2 ? 0.55 * (0.6 + 0.4 * sin(p.t * 1.1)) : 0.8)) } }
    const A = u.ascolta; if (A && t > A.da) { const q = t - A.da; if (q > A.T || A.chi.u.fuori) u.ascolta = null; else if (!G && !D) { const o = A.chi.corpo; c.guarda(o.x, o.y + 1.55 * o.k, o.z, POSE.dura(q, A.T, 0.4) * (u.v > 0.2 ? 0.55 : 0.8)); if (frac(q * 0.6 + p.seme * 0.37) < 0.3) c.T[B.tx] += 4 * sin(q * 9) } } void dt
  }
  /** Due bastoncini: ognuno si pianta davanti quando parte il piede opposto e resta fermo nella neve finché lo si supera. */
  bastoni(p, dt, eng) {
    const u = p.u, c = p.corpo, H = (u.H ??= p.cose.filter((q) => q.tipo.startsWith('racchetta'))), S = (u.aste ??= [{ x: 0, y: 0, z: 0, t: 1 }, { x: 0, y: 0, z: 0, t: 1 }]), s = sin(c.giro), k = cos(c.giro), v = hypot(c.vx, c.vz), mano = u.gesto && /saluto|indica|brontola/.test(u.gesto.tipo) ? 1 : -1
    for (const i of [0, 1]) {
      const a = S[i], lato = i ? -1 : 1, largo = 0.31 * c.k, meta = (av) => [c.x + s * av + k * lato * largo, c.z + k * av - s * lato * largo], piede = c.piedi[1 - i]
      const av0 = (a.x - c.x) * s + (a.z - c.z) * k, la0 = (a.x - c.x) * k * lato - (a.z - c.z) * s * lato; if (c.nuovo || a.nuova === undefined || hypot(a.x - c.x, a.z - c.z) > 1.3) { [a.x, a.z] = meta(0.18); a.y = c.suolo(a.x, a.z); a.t = 1; a.nuova = false }
      else if (a.t >= 1 && (v > 0.12 ? (piede.t < 0.3 && av0 < 0.05) || av0 < -0.4 : abs(av0 - 0.18) > 0.3 || abs(la0 - largo) > 0.2)) { a.t = 0; a.x0 = a.x; a.y0 = a.y; a.z0 = a.z; a.T = v > 0.12 ? lim(piede.T * 1.05, 0.35, 0.75) : 0.45 }
      if (a.t < 1) { a.t = min(1, a.t + dt / a.T); const [x, z] = meta(v > 0.12 ? 0.20 + v * (0.16 + 0.5 * (1 - a.t) * 0) : 0.18), q = a.t * a.t * (3 - 2 * a.t); a.x = a.x0 + (x - a.x0) * q; a.z = a.z0 + (z - a.z0) * q; a.y = a.y0 + (c.suolo(x, z) - a.y0) * q + 0.09 * sin(PI * a.t) }
      const av = (a.x - c.x) * s + (a.z - c.z) * k, su = c.suolo(a.x, a.z) - c.y; if (i !== mano) { POSE.impugna(c, i, lim(av / 0.42, -0.9, 1)); c.T[(i ? B.R : B.L) + 1] += lim(su, -0.2, 0.2) * 0.6 }
      const q = H[i]; if (!q || q.via || !eng?.cose || p.dist > eng.Q.cose) continue; const P = c.posa, l = i ? 'R' : 'L'; if (c.nuovo) { const [x, z] = meta(0.2); VX.set(x, c.y + 1.04 * c.k, z) } else { P.punto(VX, l + '_Hand', 0, 0, 0); if (P.M?.[l]) { eng.presa(p, l, M, 0.02, 0.085); VX.setFromMatrixPosition(M) } VX.x += c.x - P.x; VX.z += c.z - P.z }
      VY.set(VX.x - a.x, VX.y - a.y, VX.z - a.z); if (i === mano) VY.set(-s * 0.18, 1, -k * 0.18); VY.normalize(); VZ.set(s, 0, k); PALMO.crossVectors(VY, VZ).normalize(); VZ.crossVectors(PALMO, VY); const e = M.elements, w = c.k, giu = 1.03 * w; e[0] = PALMO.x * w; e[1] = PALMO.y * w; e[2] = PALMO.z * w; e[3] = 0; e[4] = VY.x * w; e[5] = VY.y * w; e[6] = VY.z * w; e[7] = 0; e[8] = VZ.x * w; e[9] = VZ.y * w; e[10] = VZ.z * w; e[11] = 0; e[12] = VX.x - VY.x * giu; e[13] = VX.y - VY.y * giu; e[14] = VX.z - VY.z * giu; e[15] = 1
      eng.cose.metti(q.h, (q.mondo ??= new THREE.Matrix4()).multiplyMatrices(this.gruppo.G.matrixWorld, M), 1, false)
    }
  }
}
const frac = (x) => x - Math.floor(x)
