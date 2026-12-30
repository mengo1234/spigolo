// Salire e scendere dall'autobus per davvero: la fila alla porta davanti, il gradino un piede alla volta, un cenno all'autista, il corridoio, il sedile; e chi arriva si alza,
// esce dalla porta di mezzo e riprende la sua giornata. Sono le persone di gente-paese.js, sempre le stesse: restano visibili anche mentre l'autobus se le porta via, nessuno appare o sparisce sulla porta.
// Coordinate a bordo come nel modello: X verso sinistra, Z verso il muso (mezzi-strada.js).
import { AUTOBUS } from './mezzi-strada.js'
import { pavimento as sotto, PORTE } from './autobus-misure.js'
import { AZIONI } from './movimenti.js'
import { plafoniere } from './autobus.js'
import { passatempo, riponi, vicini } from './passatempi-autobus.js'
const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), liscio = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) }
const [{ z: DAVANTI }, { z: MEZZO }] = PORTE, LATO = -AUTOBUS.largo / 2, CODA = -AUTOBUS.lungo / 2, SOSTA = 30, FINITO = 9 // la sosta più lunga di traffico.js; oltre questi secondi alla fine della sosta non si fa salire più nessuno
/** Quanto è alto il pavimento sopra la strada in un punto a bordo; 0 fuori. */
export const pavimento = (X, Z) => sotto(X, Z) ?? 0

const b0 = (p) => p.rif.dentroBus
/** La mezzeria del corridoio: davanti c'è posto a destra, dietro si passa in mezzo ai sedili. */
const asse = (Z) => (Z > -0.9 ? -0.18 : -0.05)

/** Quanta luce delle plafoniere prende chi sta a X dal centro dell'autobus: tutta dentro, metà sulla soglia, niente un passo fuori. Di notte è smorzata come sulle pareti (autobus-dentro.js),
 *  se no la gente verrebbe chiara il doppio dei sedili; e va a gradini, perché a ogni cambio lo sciatore rifà l'elenco dei suoi pezzi. */
export const sottoLePlafoniere = (X) => { const z = plafoniere(), k = Math.min(z, 0.35) + 0.35 * Math.max(0, z - 0.35); return Math.round(k * liscio((Math.abs(LATO) + 0.35 - Math.abs(X)) / 0.7) * 64) / 64 }
export class Bordo {
  constructor(io) { this.io = io; this.dentro = []; this.fila = []; this.bus = null; this.posti = []; this.saliti = this.scesi = 0; this.rastrelliera = 0 }
  // ───────── Dove
  /** L'autobus com'è disegnato in questo quadro. Il traffico lo sposta dopo, e le persone si siedono dopo ancora: con c.x starebbero un fotogramma avanti (a 30 km/h anche 27 cm davanti allo schienale). */
  fissa(c) { const q = this.qui ??= { e: new Float64Array(16) }; q.c = c; q.x = c.x; q.z = c.z; q.fx = c.fx; q.fz = c.fz; q.y = c.y; const e = c.posa?.m?.elements; q.m = !!e; if (e) q.e.set(e) }
  dove(c) { return this.qui?.c === c ? this.qui : c }
  fuori(c, X, Z) { c = this.dove(c); return [c.x + c.fx * Z + c.fz * X, c.z + c.fz * Z - c.fx * X] }
  nel(c, x, z) { c = this.dove(c); const a = x - c.x, b = z - c.z; return [a * c.fz - b * c.fx, a * c.fx + b * c.fz] }
  quota(c, X, Z, y) { const q = this.dove(c), e = q === c ? c.posa?.m?.elements : q.m && q.e; return e ? e[13] + e[1] * X + e[5] * y + e[9] * Z : (c.y ?? 0) + y }
  /** La gente del paese passa di qui: le mosse dell'autobus sono nostre, il resto della giornata è suo. */
  adatta(G) {
    this.G = G; const piano = G.piano?.bind(G); if (piano) G.piano = (p) => { const L = []; for (const s of piano(p)) if (s.k === 'assente' && s.da === 'bus') L.push({ k: 'bordo' }); else L.push(s); return L }
    const bus = G.bus.bind(G), segue = G.segue?.bind(G), sci = G.sci?.bind(G), assente = G.assente?.bind(G), sgombera = G.sgombera?.bind(G)
    G.bus = (p, s, dt) => { const c = this.bus; if (p.m.bus || (c?.porte && c.v < 0.1 && this.accoglie(c))) { p.m.via = null; return this.passo(p, c, dt) } this.lascia(p); if (c?.porte) { p.m.via = null; return G.bus.fermo?.(p, dt) ?? this.sta(p, dt) } return bus(p, s, dt) }
    G.bordo = (p, s, dt) => (p.m.bus ? this.passo(p, this.bus, dt) : G.sparisce(p))
    if (segue) G.segue = (p, dt) => { const q = p.gruppo.gente[p.d.capo]; if (q?.m.bus && !p.m.bus && ['fila', 'sci', 'sale'].includes(q.m.bus.f)) this.prendi(p); if (p.m.bus) { this.passo(p, this.bus, dt); return } return segue(p, dt) }
    if (assente) G.assente = (p, dt) => { const k = p.m.piano?.[p.m.n]?.k; if (k === 'bordo' && !p.m.attende) return true; return assente(p, dt) }
    if (sgombera) G.sgombera = (p, dt) => (p.m.bus ? false : sgombera(p, dt))
    if (sci) G.sci = (p, eng, dt) => { const via = !!p.m.bus?.senzaSci; for (const q of p.cose) if (q.tipo === 'scio' && !!q.via !== via) { q.via = via; if (via) eng.cose.nascondi(q.h) } if (!via) sci(p, eng, dt) }
    if (G.passa) { const passa = G.passa.bind(G); G.passa = (...a) => { const L = passa(...a), c = this.bus; return c ? L.filter(([x, z]) => !this.sagoma(c, x, z)) : L } } // chi viaggia non è un pedone in mezzo alla strada: il sedile davanti sta a un metro dal muso, e l'autobus aspettava per sempre il suo stesso passeggero
    for (const p of G.gruppo.gente) this.veste(p)
  }
  /** Un punto del mondo dentro la carrozzeria. */
  sagoma(c, x, z) { const [X, Z] = this.nel(c, x, z); return Math.abs(X) < AUTOBUS.largo / 2 + 0.05 && Math.abs(Z) < AUTOBUS.lungo / 2 + 0.05 }
  veste(p) { const c = p.corpo; if (c.aBordo) return; c.aBordo = true; const s = c.suolo; c.suolo = (x, z) => { const b = this.bus; if (p.m.bus && b) { const [X, Z] = this.nel(b, x + this.G.ox, z + this.G.oz), h = pavimento(X, Z); if (h) return this.quota(b, X, Z, h) - (this.G.oy ?? 0) } return s(x, z) } }
  // ───────── A ogni fotogramma
  segui(c, dt, d) {
    if (c) this.fissa(c); else if (this.qui) this.qui.c = null
    const G = this.io.M.paese.gente; if (!G?.gruppo?.pronto) return; if (this.G !== G || this.gruppo !== G.gruppo) { if (this.G !== G) this.adatta(G); else for (const p of G.gruppo.gente) this.veste(p); this.gruppo = G.gruppo; this.dentro = []; this.fila = [] }
    if (this.bus !== c) { for (const p of [...this.dentro, ...this.fila]) { const b = p.m.bus; p.m.bus = null; p.interno = 0; if (b && p.rif.stato === 'festa') G.sparisce(p) } this.dentro = []; this.fila = []; this.bus = c; this.posti = (this.io.vive?.mezzi.bus?.posti ?? []).filter((q) => q.corridoio).map((q) => ({ ...q, chi: null })); this.aperto = 0; if (c) this.porta(c, d) } if (!c) return
    for (const L of [this.dentro, this.fila]) for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; if (!p.m.bus || p.rif.stato !== 'festa' && p.rif.stato !== 'via') { if (p.m.bus?.posto) p.m.bus.posto.chi = null; p.m.bus = null; L.splice(i, 1) } }
    for (const p of G.gruppo.gente) { const b = p.m.bus, su = !!b && b.f !== 'fila'; if (p.rif.suBus !== !!b) p.rif.suBus = !!b; if (su !== !!b0(p)) p.rif.aBordo = p.rif.dentroBus = su; if (su) p.interno = sottoLePlafoniere(this.nel(c, p.corpo.x + G.ox, p.corpo.z + G.oz)[0]); else if (p.interno) p.interno = 0; if (p.telBus && b?.f !== 'seduto') riponi(p, G.gruppo.capo?.cose); if (su) p.m.vuole = null } // chi è a bordo non è per strada: niente spinte prese da chi passa (guida-auto.js, vicine)
    this.ora = (this.ora ?? 0) + dt; if ((this.accanto = (this.accanto ?? 0) - dt) < 0) { this.accanto = 1; const L = this.dentro.filter((p) => p.m.bus.f === 'seduto').map((p) => ({ p, x: p.m.bus.posto.x, z: p.m.bus.posto.z })), V = vicini(L); L.forEach(({ p }, i) => { p.m.bus.amico = V[i] }) }
    if (c.porte) { if (!this.aperto) for (const p of this.dentro) if (p.m.bus.f === 'seduto' && p.m.bus.arriva) p.m.bus.scende = true; this.aperto += dt } else this.aperto = 0
    if (this.aperto > 75) { for (const p of [...this.dentro]) { const b = p.m.bus; if (b.f === 'sale' || b.f === 'scende' && b.fuori === undefined && (b.k ?? 0) < 3) { b.posto.chi = p; b.scende = false; b.arriva = true; b.f = 'siede'; b.t = 0; b.k = 0; b.off = undefined } } for (const p of [...this.fila]) if (!p.m.bus.senzaSci) this.lascia(p); this.aperto = 60 } // qualunque cosa sia andata storta, dopo più di un minuto ci si siede e si parte
    // chi scende si alza uno per volta, dal più vicino alla porta; finché c'è qualcuno in piedi l'autobus aspetta
    if (c.porte && this.aperto > 1.1 && (this.turno = (this.turno ?? 0) - dt) < 0) { const L = this.dentro.filter((p) => p.m.bus.scende && p.m.bus.f === 'seduto').sort((a, b) => Math.abs(a.m.bus.posto.z - MEZZO) - Math.abs(b.m.bus.posto.z - MEZZO)); if (L[0]) { L[0].m.bus.f = 'alza'; L[0].m.bus.t = 0; this.turno = 1.5 } }
    const inPiedi = this.dentro.some((p) => p.m.bus.f !== 'seduto'); c.trattieni = this.fila.length > 0 || inPiedi || this.dentro.some((p) => p.m.bus.scende); if (c.ferma && (inPiedi || this.fila.some((p) => p.m.bus.senzaSci))) c.ferma.t = Math.min(c.ferma.t, SOSTA - 1)
    if (Math.hypot(c.x - d.x, c.z - d.z) > 320) for (const p of [...this.dentro]) if (p.m.bus.f === 'seduto' && !p.m.bus.arriva) this.via(p)
  }
  accoglie(c) { return !c.ferma || c.ferma.t < SOSTA - FINITO }
  via(p) { const b = p.m.bus; if (b?.posto) b.posto.chi = null; p.m.bus = null; this.dentro = this.dentro.filter((q) => q !== p); this.G.sparisce(p) }
  lascia(p) { const i = this.fila.indexOf(p); if (i >= 0) this.fila.splice(i, 1); p.m.bus = null }
  /** Un autobus che arriva non è mai vuoto: chi era via torna in paese con quello, già seduto al suo posto. */
  porta(c) {
    const G = this.G, L = G.gruppo.gente.filter((p) => p.rif.stato === 'via' && p.d.capo === undefined && p.m.piano && !p.m.attende && ['bordo', 'assente'].includes(p.m.piano[p.m.n]?.k) && p.m.piano[p.m.n].da !== 'auto' && p.m.piano[p.m.n].da !== 'scala').sort((a, b) => (b.m.piano[b.m.n].k === 'bordo') - (a.m.piano[a.m.n].k === 'bordo')).slice(0, 5), S = [...this.posti].sort((a, b) => ((a.z * 7.3 + a.x * 3.1) % 1) - ((b.z * 7.3 + b.x * 3.1) % 1))
    L.forEach((p, i) => { const q = S[i]; if (!q) return; if (p.m.piano[p.m.n].k !== 'bordo') { p.m.piano = [{ k: 'bordo' }, ...(G.piano(p).filter((s) => s.k !== 'bus' && s.k !== 'bordo'))]; p.m.n = 0 } const [x, z] = this.fuori(c, q.x, q.z); G.appare(p, x, z, Math.atan2(c.fx, c.fz)); q.chi = p; p.m.bus = { f: 'seduto', t: 9, posto: q, arriva: i < 4, senzaSci: !!p.d.sci }; this.dentro.push(p) })
  }
  prendi(p) { p.m.bus = { f: 'fila', t: 0 }; this.fila.push(p) }
  get sci() { return this.dentro.filter((p) => p.m.bus.senzaSci && p.d.sci).length + this.fila.filter((p) => p.m.bus.senzaSci && p.d.sci).length }

  // ───────── Le mosse
  sta(p, dt, v) { const c = p.corpo; c.vx = c.vz = 0; p.m.v = 0; if (v !== undefined) this.volta(c, v, dt); this.alza(p, dt); AZIONI.sta(c, p.t, (p.m.posa ??= { mani: p.d.sci ? undefined : ['tasche', 'conserte'][p.seme % 2] })) }
  /** Si gira con calma: parte piano e finisce piano, mai di scatto. */
  volta(c, a, dt) { const e = gira(a - c.giro), w = Math.max(-2.8, Math.min(2.8, e * 4.5)); c.wg = (c.wg ?? 0) + Math.max(-14 * dt, Math.min(14 * dt, w - (c.wg ?? 0))); c.giro += Math.abs(c.wg * dt) > Math.abs(e) ? e : c.wg * dt }
  /** Il corpo sale e scende con una molla: i piedi trovano il gradino da soli, il busto li segue senza strappi. */
  alza(p, dt) { const c = p.corpo, y = c.suolo(c.x, c.z), m = p.m; m.vy = (m.vy ?? 0) + ((y - c.y) * 70 - (m.vy ?? 0) * 15) * dt; m.vy = Math.max(-1.35, Math.min(1.35, m.vy)); c.y += m.vy * dt; if (Math.abs(y - c.y) > 0.6) { c.y = y; m.vy = 0 } }
  /** Un passo verso (X, Z) a bordo: la direzione gira con garbo, la velocità cresce e cala. Vero quando è arrivato. */
  verso(p, c, X, Z, dt, { v = p.d.passo * 0.82, ultimo = true, soglia = ultimo ? 0.07 : 0.24 } = {}) {
    const b = p.corpo, m = p.m, G = this.G, [tx, tz] = this.fuori(c, X, Z), dx = tx - b.x - G.ox, dz = tz - b.z - G.oz, l = Math.hypot(dx, dz); if (l < soglia) return true
    const a = Math.atan2(dx, dz); m.dir = (m.v ?? 0) < 0.12 || m.dir === undefined ? a : m.dir + Math.max(-dt * (l < 0.5 ? 14 : 6), Math.min(dt * (l < 0.5 ? 14 : 6), gira(a - m.dir))); const storto = Math.abs(gira(a - b.giro)), vuole = Math.min(v, ultimo ? 0.18 + l * 1.7 : 9) * Math.max(0.12, Math.cos(Math.min(1.45, storto * 0.9)))
    m.v = (m.v ?? 0) + Math.max(-4 * dt, Math.min(2.4 * dt, vuole - (m.v ?? 0))); const k = Math.min(m.v * dt, l), s = l < 0.12 ? [dx / l, dz / l] : [Math.sin(m.dir), Math.cos(m.dir)]; b.vx = s[0] * m.v; b.vz = s[1] * m.v; b.x += s[0] * k; b.z += s[1] * k; { const g = b.giro; b.giro += Math.max(-3.6 * dt, Math.min(3.6 * dt, gira(a - b.giro) * Math.min(1, dt * 6))); b.wg = (b.giro - g) / dt } this.alza(p, dt); AZIONI.cammina(b, p.t, m); return false
  }
  strada(p, c, dt, P) { const b = p.m.bus, i = b.k ?? 0, [X, Z] = P[i]; if (this.verso(p, c, X, Z, dt, { ultimo: i === P.length - 1 })) { b.k = i + 1; if (b.k >= P.length) { b.k = 0; return true } } return false }
  /** C'è qualcuno in piedi davanti a me, da quella parte? */
  davanti(p, c, r = 0.72) { const b = p.corpo, s = Math.sin(b.giro), k = Math.cos(b.giro); return [...this.dentro, ...this.fila].some((q) => q !== p && q.m.bus && q.m.bus.f !== 'seduto' && q.m.bus.f !== 'siede' && Math.hypot(q.corpo.x - b.x, q.corpo.z - b.z) < r && (q.corpo.x - b.x) * s + (q.corpo.z - b.z) * k > 0.15) }
  /** Il giocatore in piedi a bordo: dove sta, o null. */
  tu(c) { const V = this.io.vive?.viaggio; return V?.c === c && V.stato && V.stato !== 'seduto' && V.stato !== 'siede' ? V : null }
  /** Ce l'ho davanti: gli lascio due secondi e mezzo per farsi da parte, poi passo lo stesso. L'autobus non resta mai fermo per questo. */
  permesso(p, c, dt) {
    const V = this.tu(c), b = p.m.bus; if (!V) return false; const [X, Z] = this.nel(c, p.corpo.x + this.G.ox, p.corpo.z + this.G.oz), r = p.corpo.giro - Math.atan2(c.fx, c.fz), dx = V.x - X, dz = V.z - Z
    if (Math.hypot(dx, dz) > 0.7 || dx * Math.sin(r) + dz * Math.cos(r) < 0.1) { b.chiede = Math.max(0, (b.chiede ?? 0) - dt * 0.3); return false } b.chiede = (b.chiede ?? 0) + dt; return b.chiede < 2.5
  }
  /** Il posto in fila: lungo la fiancata dietro la porta davanti, poi una seconda riga più in fuori, mai davanti alla porta di chi scende. */
  coda(n) { return n === 0 ? [LATO - 0.62, DAVANTI] : n < 3 ? [LATO - 0.86 - 0.10 * (n % 2), DAVANTI - 0.1 - 0.82 * n] : [LATO - 1.72 - 0.10 * (n % 2), DAVANTI + 0.4 - 0.82 * (n - 3)] }
  passo(p, c, dt) {
    const m = p.m, G = this.G, corpo = p.corpo; if (!c) { this.via(p); return } if (!m.bus) this.prendi(p); const b = m.bus, Q = this.dove(c), avanti = Math.atan2(Q.fx, Q.fz), dentro = Math.atan2(Q.fz, -Q.fx); b.t += dt
    if (b.f === 'fila') {
      if (!c.porte) { this.lascia(p); return this.sta(p, dt) } let n = this.fila.indexOf(p); if (n < 0) { this.fila.push(p); n = this.fila.length - 1 }
      if (p.d.sci && !b.senzaSci) { if (!b.gira) { b.gira = true; b.k = 0 } const giu = [[LATO - 0.75, CODA + 0.3], [LATO - 0.55, CODA - 0.62], [-0.55, CODA - 0.78]]; if (!b.la && this.strada(p, c, dt, giu)) { b.la = true; b.t = 0 } if (b.la) { this.sta(p, dt, avanti); this.posa(p, liscio(b.t / 0.8) * (1 - liscio((b.t - 1.2) / 0.6))); if (b.t > 1.0) { b.senzaSci = true; b.torna = [[LATO - 0.55, CODA - 0.62], [LATO - 0.75, CODA + 0.3], [LATO - 1.3, -1.0]]; b.k = 0; b.t = 0 } } return } // prima gli sci nella gerla, dietro
      if (b.torna) { if (b.t < 0.7) { this.sta(p, dt); this.posa(p, 1 - liscio(b.t / 0.6)); return } if (!this.strada(p, c, dt, b.torna)) return; b.torna = null }
      n = this.fila.filter((q) => !(q.d.sci && !q.m.bus?.senzaSci) && !q.m.bus?.torna).indexOf(p); const [X, Z] = this.coda(Math.max(0, n)); if (this.verso(p, c, X, Z, dt, { soglia: 0.12 }) || (n > 0 && this.davanti(p, c, 0.55))) { this.sta(p, dt, n === 0 ? dentro + Math.PI : avanti)
        const V = this.tu(c), q = this.posti.filter((s) => !s.chi).sort((u, v) => (V ? (Math.abs(u.z + 0.34 - V.z) < 0.6) - (Math.abs(v.z + 0.34 - V.z) < 0.6)   : 0) || ((u.z * 13.7 + p.seme) % 1 + 1) % 1 - ((v.z * 13.7 + p.seme) % 1 + 1) % 1)[0], libero = !this.dentro.some((o) => o.m.bus.f === 'sale' && (o.m.bus.k ?? 0) < 3 && !o.m.bus.oltre); if (n === 0 && q && libero && Math.abs(gira(dentro + Math.PI - corpo.giro)) < 0.5) { this.fila.splice(this.fila.indexOf(p), 1); this.dentro.push(p); q.chi = p; b.posto = q; b.f = 'sale'; b.k = 0; b.t = 0; m.via = null; if (m.piano?.[m.n]?.k === 'bus') G.avanti(p); this.saliti++ } else if (!q) this.lascia(p) } return
    }
    if (b.f === 'sale') { // su per il gradino, un cenno a chi guida, poi il corridoio
      const q = b.posto; if (!b.pagato) { if (this.verso(p, c, -0.52, DAVANTI - 0.06, dt)) { b.f2 ??= b.t; this.sta(p, dt, dentro + Math.PI - 0.12); const u = b.t - b.f2; if (u < 1.1) { const k = liscio(u / 0.35) * (1 - liscio((u - 0.75) / 0.3)); corpo.mano(1, -0.22 + 0.04 * k, 0.98 + 0.34 * k, 0.12 + 0.26 * k); corpo.dita(1, 0.3) } else { b.pagato = true; b.k = 0 } } return }
      b.via ??= [[-0.22, 2.95], [-0.12, 2.35], [-0.18, 1.45], [asse(q.z + 0.34), q.z + 0.34]].filter(([, z], i) => i === 3 || z > q.z + 0.6); if ((b.k ?? 0) > 1) b.oltre = true
      const [, Z] = this.nel(c, corpo.x + G.ox, corpo.z + G.oz); if (Z > 1.1 && Z < 1.9 && q.z < 1 && this.dentro.some((o) => o.m.bus.f === 'alza' || o.m.bus.f === 'scende') || this.davanti(p, c) || this.permesso(p, c, dt)) return this.sta(p, dt); if (this.strada(p, c, dt, b.via)) { b.f = 'siede'; b.t = 0; b.da = [corpo.x, corpo.z] } return
    }
    if (b.f === 'siede' || b.f === 'alza') { // un passo di lato davanti al sedile e giù; e il contrario
      const giu = b.f === 'siede', T = 2.3, u = Math.min(1, b.t / T), w = giu ? u : 1 - u, q = b.posto, s = Math.sign(q.x), A = asse(q.z + 0.34), X = A + (s * 0.40 - A) * liscio(w / 0.5) + (q.x - s * 0.40) * liscio((w - 0.4) / 0.5), Z = q.z + 0.34 - 0.30 * liscio((w - 0.42) / 0.5), [x, z] = this.fuori(c, X, Z), o = (b.off ??= [corpo.x - x + G.ox, corpo.z - z + G.oz]), r = 1 - liscio(u / 0.45), nx = x - G.ox + o[0] * r, nz = z - G.oz + o[1] * r; corpo.vx = (nx - corpo.x) / Math.max(dt, 1e-3); corpo.vz = (nz - corpo.z) / Math.max(dt, 1e-3); corpo.x = nx; corpo.z = nz; this.volta(corpo, avanti, dt); this.alza(p, dt)
      if (w > 0.5) this.seduta(p); else { corpo.vx = corpo.vz = 0; AZIONI.sta(corpo, p.t, m.posa ?? {}) } if (u === 1) { b.t = 0; b.k = 0; b.f = giu ? 'seduto' : 'scende'; b.off = undefined; m.v = 0; if (giu) corpo.y = corpo.suolo(corpo.x, corpo.z) } return
    }
    if (b.f === 'seduto') { const q = b.posto, [x, z] = this.fuori(c, q.x, q.z + 0.04); corpo.x = x - G.ox; corpo.z = z - G.oz; if (c.v > 0.05) corpo.giro = avanti; else this.volta(corpo, avanti, dt); corpo.y = corpo.suolo(corpo.x, corpo.z); corpo.vx = corpo.vz = 0; m.v = 0; passatempo(p, { t: this.ora ?? 0, lato: Math.sign(q.x), amico: b.amico?.m.bus?.f === 'seduto' ? b.amico : null, fa: b.fa, v: c.v, cose: G.gruppo.capo?.cose }); if (c.v > 0.05 || corpo.nuovo) corpo.pianta?.(); return }
    if (b.f === 'scende') { // il corridoio fino alla porta di mezzo, il gradino, e un paio di metri sul marciapiede
      if (b.fuori === undefined) { b.via ??= [[asse(b.posto.z + 0.34), b.posto.z + 0.34], [asse(MEZZO), MEZZO + 0.12 * Math.sign(b.posto.z - MEZZO)], [-0.62, MEZZO], [LATO - 0.62, MEZZO], [LATO - 1.55, MEZZO - 0.35 + 0.7 * ((p.seme * 0.37) % 1)]]; if (b.posto.chi === p && (b.k ?? 0) > 0) b.posto.chi = null; if ((this.davanti(p, c, 0.8) || this.permesso(p, c, dt)) && (b.k ?? 0) < 3) return this.sta(p, dt); if (!this.strada(p, c, dt, b.via)) return; b.fuori = true; b.k = 0; b.t = 0; this.scesi++ }
      if (p.d.sci && b.senzaSci && Math.hypot(c.v ?? 0) < 0.1 && c.porte) { const P = [[LATO - 0.9, CODA + 0.3], [LATO - 0.55, CODA - 0.62], [-0.55, CODA - 0.78]]; if (!b.la) { if (this.strada(p, c, dt, P)) { b.la = true; b.t = 0 } return } this.sta(p, dt, avanti); this.posa(p, liscio(b.t / 0.6)); if (b.t < 0.9) return; b.senzaSci = false; b.torna = [[LATO - 0.55, CODA - 0.62], [LATO - 1.0, CODA + 0.4]]; b.k = 0 } b.senzaSci = false
      if (b.torna) { if (!this.strada(p, c, dt, b.torna)) return } m.bus = null; m.via = null; m.uscita = null; this.dentro = this.dentro.filter((q) => q !== p); if (m.piano?.[m.n]?.k === 'bordo') G.avanti(p)
    }
  }
  /** Le due mani alla gerla. */
  posa(p, k) { const c = p.corpo; c.mano(1, -0.20, 1.0 + 0.32 * k, 0.12 + 0.34 * k); c.palmo(1, 0.2, 0.2, 0.9, 0.6, 0, -0.6); c.dita(1, 0.7, 0.5); if (p.m.bus?.senzaSci) { c.mano(0, 0.20, 1.0 + 0.22 * k, 0.12 + 0.32 * k); c.dita(0, 0.5) } }
  seduta(p) { const c = p.corpo; AZIONI.siede(c, p.t, (p.m.sedile ??= { fa: 'sta', bicchiere: 1, tavolo: 0.545, quota: 0.45 })); c.panca = null }
}
