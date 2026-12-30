// Una partita di paese sul ghiaccio: tre contro tre, porte piccole, niente portieri. Solo conti: disco, sponde, chi porta, chi tira, chi segna.
// Il disco scivola quasi senza fermarsi, rimbalza sulle sponde e resta basso: più alto delle sponde non può andare, quindi fuori dal campo non esce mai.
import { CAMPO, PICCOLI } from './lago-ghiaccio.js'
import { PORTA, VARCO, DISCO } from './lago-cose.js'
import { Pattinata } from './pattini-conti.js'
import { limita } from './corpo.js'

export const REGOLE = { gol: 5, tempo: 180, ingaggio: 2.6, festa: 3.4, fine: 14, tiro: 16.5 }
const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), caso = (a, b) => a + Math.random() * (b - a)
/** Distanza dalla sponda (negativa dentro) e il verso che porta fuori. */
export function sponda(x, z, o = {}) {
  const { a, b, angolo: r } = CAMPO, X = x - CAMPO.x, Z = z - CAMPO.z, sx = Math.sign(X) || 1, sz = Math.sign(Z) || 1, u = Math.abs(X) - (a - r), w = Math.abs(Z) - (b - r)
  if (u > 0 && w > 0) { const l = Math.hypot(u, w) || 1; o.d = l - r; o.nx = sx * u / l; o.nz = sz * w / l } else if (Math.abs(X) - a > Math.abs(Z) - b) { o.d = Math.abs(X) - a; o.nx = sx; o.nz = 0 } else { o.d = Math.abs(Z) - b; o.nx = 0; o.nz = sz } return o
}
export const nelVarco = (x, z) => x < CAMPO.x - CAMPO.a + 1 && Math.abs(z - VARCO.z) < VARCO.largo / 2 - 0.18
const Q = {}

export class Disco {
  constructor() { Object.assign(this, { x: CAMPO.x, z: CAMPO.z, vx: 0, vz: 0, y: 0, vy: 0, gira: 0, w: 0, colpi: 0 }) }
  metti(x, z) { this.x = x; this.z = z; this.vx = this.vz = this.vy = this.y = this.w = 0 }
  get v() { return Math.hypot(this.vx, this.vz) }
  /** Torna 0 o 1 se in questo passo è entrato in porta (0: quella a −z), se no −1. suona(che, x, z, forza). */
  passo(dt, suona) {
    let gol = -1; for (let n = Math.max(1, Math.ceil(this.v * dt / 0.03)), h = dt / n; n > 0 && gol < 0; n--) {
      const v = this.v, k = v > 0 ? Math.max(0, v - (0.30 + 0.0016 * v * v) * h) / v : 0; this.vx *= k; this.vz *= k; const x0 = this.x, z0 = this.z; this.x += this.vx * h; this.z += this.vz * h; this.gira += this.w * h; this.w *= 1 - 0.3 * h
      if (this.y > 0 || this.vy > 0) { this.vy -= 9.81 * h; this.y += this.vy * h; if (this.y <= 0) { this.y = 0; this.vy = this.vy < -1 ? -this.vy * 0.25 : 0 } }
      sponda(this.x, this.z, Q); if (Q.d > -DISCO.r) { this.x -= Q.nx * (Q.d + DISCO.r); this.z -= Q.nz * (Q.d + DISCO.r); const q = this.vx * Q.nx + this.vz * Q.nz; if (q > 0) { const t = -this.vx * Q.nz + this.vz * Q.nx; this.vx = -Q.nx * q * 0.68 - Q.nz * t * 0.9; this.vz = -Q.nz * q * 0.68 + Q.nx * t * 0.9; this.w += t * 6; this.colpi++; if (q > 0.6) suona?.('sponda', this.x, this.z, limita(q / 14, 0.08, 1)) } }
      const s = Math.sign(this.z - CAMPO.z) || 1, X = this.x - CAMPO.x, u = (this.z - CAMPO.z) * s - CAMPO.porta, u0 = (z0 - CAMPO.z) * s - CAMPO.porta, X0 = x0 - CAMPO.x, w = PORTA.largo / 2 - 0.03
      for (const p of [-1, 1]) { const dx = X - p * PORTA.largo / 2, l = Math.hypot(dx, u), R = 0.028 + DISCO.r; if (l < R && this.y < PORTA.alta) { const nx = dx / (l || 1), nz = u / (l || 1) * s, q = this.vx * nx + this.vz * nz; this.x += nx * (R - l); this.z += nz * (R - l); if (q < 0) { this.vx -= 1.7 * q * nx; this.vz -= 1.7 * q * nz; suona?.('palo', this.x, this.z, limita(-q / 12, 0.1, 1)) } } }
      if (u0 <= 0 && u > 0 && Math.abs(X) < w) { gol = s > 0 ? 1 : 0; this.vx *= 0.15; this.vz *= 0.15; suona?.('rete', this.x, this.z, 0.6) }
      else if (Math.abs(X) < PORTA.largo / 2 && u > 0 && u < PORTA.fonda && this.y < PORTA.alta) { // da dietro o di fianco: la rete lo ferma
        const fuoriX = Math.abs(X0) >= PORTA.largo / 2; if (fuoriX) { this.x = x0; this.vx *= -0.2; this.vz *= 0.6 } else if (u0 >= PORTA.fonda) { this.z = z0; this.vz *= -0.2; this.vx *= 0.6 } else { this.vx *= 1 - 6 * h; this.vz *= 1 - 6 * h } }
    } return gol
  }
}

/** Chi gioca: S è la pattinata, `paletta` il punto della mazza sul ghiaccio. */
export class Giocatore {
  constructor(squadra, posto, seme) { Object.assign(this, { squadra, posto, seme, S: new Pattinata(), lato: seme % 4 === 0 ? -1 : 1, bravo: 0.82 + 0.3 * ((seme * 37 % 11) / 11), tu: false, fuori: false, freddo: 0, tiro: null, paletta: { x: 0, z: 0 }, mx: 0.42, mz: 0.95, pensa: 0, cmd: {}, gesto: 0 }) }
  casa() { const s = this.squadra ? 1 : -1, [x, z] = [[0, 1.0], [-4.6, 4.2], [4.2, 8.2]][this.posto]; return [CAMPO.x + x * s, CAMPO.z + z * s] } // all'ingaggio: uno al centro, uno di lato, uno dietro
  punta() { const { S } = this, s = Math.sin(S.rotta), c = Math.cos(S.rotta); this.paletta.x = S.x + c * this.mx + s * this.mz; this.paletta.z = S.z + s * this.mx - c * this.mz; const p = this.paletta, o = sponda(p.x, p.z, W); if (o.d > -0.06 && !nelVarco(p.x, p.z) && sponda(S.x, S.z, {}).d < 0) { const e = o.d + 0.06; p.x -= o.nx * e; p.z -= o.nz * e; const x = p.x - S.x, z = p.z - S.z; this.mx = c * x + s * z; this.mz = s * x - c * z } return p } // il legno la ferma
}

export class Partita {
  constructor(suona) {
    this.suona = suona; this.disco = new Disco(); this.G = []; for (const q of [0, 1]) for (let i = 0; i < 3; i++) this.G.push(new Giocatore(q, i, 11 + q * 7 + i * 5)); this.t = 0; this.nuova()
  }
  nuova() { this.punti = [0, 0]; this.tempo = REGOLE.tempo; this.eventi = []; this.fase = 'ingaggio'; this.da = 0; this.porta = null; this.ultimo = null; this.disco.metti(CAMPO.x, CAMPO.z); this.partite = (this.partite ?? 0) + 1; for (const g of this.G) { g.tiro = null; if (!g.tu) { const [x, z] = g.casa(); if (this.partite === 1) { g.S.x = x; g.S.z = z; g.S.rotta = g.squadra ? 0 : Math.PI } } } }
  dice(che, o = {}) { this.eventi.push({ che, ...o }); this.suona?.(che, this.disco.x, this.disco.z, 1, o) }
  /** Il verso (z) in cui attacca una squadra. */
  static verso(q) { return q ? -1 : 1 }
  passo(dt) {
    this.t += dt; this.da += dt; const D = this.disco, F = this.fase; if (F === 'gioca') this.tempo = Math.max(0, this.tempo - dt)
    for (const g of this.G) { g.freddo = Math.max(0, g.freddo - dt); if (!g.tu && !g.fuori) this.pensa(g, dt); g.punta() }
    this.scontri(dt)
    for (const g of this.G) if (g.tiro) { const T = g.tiro, era = T.t; T.t += dt; if (era < T.colpo && T.t >= T.colpo) this.colpisce(g, T); if (T.t > T.fine) g.tiro = null }
    if (F === 'gioca') this.possesso(dt); else this.porta = null
    if (F === 'ingaggio') { D.metti(CAMPO.x, CAMPO.z); if (this.da > REGOLE.ingaggio && this.pronti()) { this.fase = 'gioca'; this.da = 0; const s = caso(-1, 1); D.vx = 1.2 * s; D.vz = caso(-1.4, 1.4); this.dice('ingaggio') } }
    const gol = D.passo(dt, this.suona); if (gol >= 0 && F === 'gioca') { const q = gol === 1 ? 0 : 1; this.punti[q]++; const chi = this.ultimo?.squadra === q ? this.ultimo : null; this.segna = { squadra: q, chi }; this.porta = null; this.fase = 'gol'; this.da = 0; this.dice('gol', { squadra: q, tu: !!chi?.tu, punti: [...this.punti] }) }
    if (this.fase === 'gioca' && this.tempo <= 0 && this.punti[0] !== this.punti[1]) this.finisce(); else if (this.fase === 'gol' && this.da > REGOLE.festa) { if (Math.max(...this.punti) >= REGOLE.gol || (this.tempo <= 0 && this.punti[0] !== this.punti[1])) this.finisce(); else { this.fase = 'ingaggio'; this.da = 0 } } else if (this.fase === 'fine' && this.da > REGOLE.fine) this.nuova()
  }
  finisce() { this.fase = 'fine'; this.da = 0; this.vince = this.punti[0] > this.punti[1] ? 0 : 1; this.dice('fine', { vince: this.vince, punti: [...this.punti] }) }
  pronti() { return this.da > 9 || this.G.every((g) => g.tu || g.fuori || Math.hypot(g.S.x - g.casa()[0], g.S.z - g.casa()[1]) < 0.9) }
  /** Chi ha il disco sulla paletta, e chi glielo porta via. */
  possesso(dt) {
    const D = this.disco; let g = this.porta
    if (g) {
      const l = Math.hypot(D.x - g.paletta.x, D.z - g.paletta.z); if (l > 0.75 || g.fuori || g.freddo > 0) g = this.porta = null; else {
        const k = 15, vx = g.S.vx + (g.paletta.x - D.x) * k, vz = g.S.vz + (g.paletta.z - D.z) * k, q = 1 - Math.exp(-dt * 26); D.vx += (vx - D.vx) * q; D.vz += (vz - D.vz) * q; D.w *= 1 - 4 * dt; this.ultimo = g; this.tiene = (this.tiene ?? 0) + dt
        for (const a of this.G) if (a.squadra !== g.squadra && !a.fuori && a.freddo <= 0 && this.tiene > 0.35) { const v = Math.hypot(a.paletta.x - D.x, a.paletta.z - D.z); if (v < 0.42 && Math.random() < dt * (a.tu ? 7 : g.tu ? 1.5 : 2.4) * a.bravo) { const b = a.S.rotta + caso(-0.9, 0.9); D.vx = Math.sin(b) * caso(2, 4); D.vz = -Math.cos(b) * caso(2, 4); g.freddo = 0.7; this.porta = null; this.ultimo = a; this.suona?.('ruba', D.x, D.z, 0.5); break } }
      }
    }
    if (!this.porta) { this.tiene = 0; let m = null, d = 0.40; for (const a of this.G) { if (a.fuori || a.freddo > 0 || D.y > 0.2) continue; const l = Math.hypot(a.paletta.x - D.x, a.paletta.z - D.z), r = Math.hypot(D.vx - a.S.vx, D.vz - a.S.vz); if (l < d && r < (a.tu ? 15 : 10)) { d = l; m = a } } if (m) { this.porta = m; const r = Math.hypot(D.vx - m.S.vx, D.vz - m.S.vz); if (r > 2) this.suona?.('stop', D.x, D.z, limita(r / 12, 0.1, 1)) } }
  }
  /** Comincia il gesto; il disco parte quando la paletta lo tocca. */
  tira(g, angolo, v, su = 0) { if (g.tiro) return false; g.tiro = { t: 0, a: angolo, v, su, colpo: v > 11 ? 0.2 : 0.1, fine: v > 11 ? 0.62 : 0.4 }; return true }
  colpisce(g, T) { const D = this.disco; if (this.fase !== 'gioca' || Math.hypot(D.x - g.S.x, D.z - g.S.z) > 1.55 || (this.porta && this.porta !== g)) return; D.vx = Math.sin(T.a) * T.v + g.S.vx * 0.35; D.vz = -Math.cos(T.a) * T.v + g.S.vz * 0.35; D.vy = Math.min(1.7, T.su); D.w = caso(-30, 30); this.porta = null; this.ultimo = g; g.freddo = 0.45; this.suona?.(T.v > 11 ? 'tiro' : 'passa', D.x, D.z, limita(T.v / 17, 0.2, 1)) }
  /** Nessuno passa attraverso un altro. */
  scontri(dt) { const G = this.G; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const a = G[i], b = G[j]; if (a.fuori || b.fuori) continue; const dx = b.S.x - a.S.x, dz = b.S.z - a.S.z, l = Math.hypot(dx, dz) || 0.01; if (l > 0.72) continue; const nx = dx / l, nz = dz / l, q = (0.72 - l) * Math.min(1, dt * 14); const pa = a.tu ? 0.25 : b.tu ? 0.75 : 0.5; a.S.x -= nx * q * pa; a.S.z -= nz * q * pa; b.S.x += nx * q * (1 - pa); b.S.z += nz * q * (1 - pa); const c = a.S.rimbalza(-nx, -nz, 0.1) + b.S.rimbalza(nx, nz, 0.1); if (c > 2.4) this.suona?.('spalla', a.S.x, a.S.z, limita(c / 9, 0.1, 1)) }
    for (const g of G) if (!g.fuori && !g.tu) fermaCampo(g.S, g.S.x + (CAMPO.x - g.S.x) * 0.05, g.S.z + (CAMPO.z - g.S.z) * 0.05, 0.1, 0.3, false) }

  // ───────── La testa di chi gioca
  pensa(g, dt) {
    const D = this.disco, S = g.S, s = Partita.verso(g.squadra), pz = CAMPO.z + s * CAMPO.porta, mz = CAMPO.z - s * CAMPO.porta; let tx, tz, corri = false, quanto = 1, frena = false, guarda = null
    if (this.fase === 'gol' || this.fase === 'fine') { const fest = this.fase === 'gol' ? this.segna.squadra : this.vince, c = this.segna?.chi && !this.segna.chi.tu ? this.segna.chi.S : { x: CAMPO.x, z: CAMPO.z + (fest ? 5 : -5) }; if (g.squadra === fest) { const a = g.posto * 2.1 + this.t * 0.35; tx = c.x + Math.cos(a) * 1.5; tz = c.z + Math.sin(a) * 1.5; g.gesto = 1 } else { [tx, tz] = g.casa(); quanto = 0.45 } } else if (this.fase === 'ingaggio') { [tx, tz] = g.casa(); g.gesto = 0; quanto = 0.75; guarda = g.squadra ? 0 : Math.PI } else {
      g.gesto = 0; const mio = this.porta === g, nostro = this.porta?.squadra === g.squadra, altri = this.G.filter((q) => q.squadra === g.squadra && !q.fuori), avv = this.G.filter((q) => q.squadra !== g.squadra && !q.fuori)
      if (mio) {
        // verso la porta, scansando chi viene incontro; quando si apre uno spiraglio si tira, se si è chiusi si passa
        tx = CAMPO.x + 1.6 * Math.sin(this.t * 0.7 + g.seme); tz = pz - s * 1.5; const vicino = avv.reduce((m, q) => Math.min(m, Math.hypot(q.S.x - S.x, q.S.z - S.z)), 9); for (const q of avv) { const dx = S.x - q.S.x, dz = S.z - q.S.z, l = Math.hypot(dx, dz); if (l < 3.4 && (q.S.z - S.z) * s > -0.5) tx += (Math.abs(dx) > 0.2 ? Math.sign(dx) : g.lato) * (3.4 - l) * 1.5 } corri = vicino > 2; const m = (pz - S.z) * s
        g.pensa -= dt; if (g.pensa <= 0 && !g.tiro) { g.pensa = caso(0.16, 0.34); const a = Math.atan2(CAMPO.x - S.x, -(pz - S.z)), chiuso = avv.some((q) => { const dx = q.S.x - S.x, dz = q.S.z - S.z, l = Math.hypot(dx, dz); return l < Math.hypot(CAMPO.x - S.x, pz - S.z) && Math.abs(giro(Math.atan2(dx, -dz) - a)) * l < 0.55 }), gira = Math.abs(giro(a - S.rotta))
          if (m > 1.2 && m < 9.5 && gira < 0.8 && !chiuso && this.tiene > 0.4 && Math.random() < 0.6) this.tira(g, a + caso(-0.13, 0.13) / g.bravo, caso(10, 14.5), caso(0, 0.8)); else if (vicino < 1.9 && this.tiene > 0.7) { let b = null, voto = 0.9; for (const q of altri) { if (q === g) continue; const dx = q.S.x - S.x, dz = q.S.z - S.z, l = Math.hypot(dx, dz), r = Math.atan2(dx, -dz); if (l < 3 || l > 15 || Math.abs(giro(r - S.rotta)) > 1.5) continue; const lib = avv.reduce((m, o) => { const ox = o.S.x - S.x, oz = o.S.z - S.z, u = (ox * dx + oz * dz) / l; return u < 0 || u > l ? m : Math.min(m, Math.abs(ox * dz - oz * dx) / l) }, 3), y = lib + 0.05 * dz * s + (q.tu ? 0.5 : 0); if (y > voto) { voto = y; b = q } } if (b) { const l = Math.hypot(b.S.x - S.x, b.S.z - S.z), T = l / 9.5; this.tira(g, Math.atan2(b.paletta.x + b.S.vx * T - S.x, -(b.paletta.z + b.S.vz * T - S.z)) + caso(-0.05, 0.05), Math.min(10.5, 5.5 + l * 0.45)) } } }
      } else {
        // uno solo va sul disco, gli altri si aprono o tornano
        const arrivo = (q) => { const T = Math.min(1.1, Math.hypot(D.x - q.S.x, D.z - q.S.z) / 6); return Math.hypot(D.x + D.vx * T * 0.7 - q.S.x, D.z + D.vz * T * 0.7 - q.S.z) + (q === this['caccia' + g.squadra] ? -0.7 : 0) }, primo = altri.filter((q) => !(nostro && q === this.porta)).reduce((m, q) => (arrivo(q) < arrivo(m) ? q : m)); if (primo === g) this['caccia' + g.squadra] = g
        if (!nostro && primo === g) { const T = Math.min(1.1, Math.hypot(D.x - S.x, D.z - S.z) / 6.5), X = D.x + D.vx * T * 0.8, Z = D.z + D.vz * T * 0.8, r = Math.atan2(X - S.x, -(Z - S.z)), l = Math.hypot(X - S.x, Z - S.z); tx = X - Math.cos(r) * g.mx * 0.8 * Math.min(1, l); tz = Z - Math.sin(r) * g.mx * 0.8 * Math.min(1, l); corri = l > 3; if (this.porta && l < 1.3) quanto = 0.7 }
        else if (nostro) { const p = this.porta.S, l = g.posto === 2 ? -1 : 1; if (g.posto === 2) { tx = CAMPO.x + (p.x > CAMPO.x ? -2.5 : 2.5); tz = p.z - s * 5.5 } else { tx = CAMPO.x + (p.x > CAMPO.x ? -4.6 : 4.6) * l; tz = p.z + s * 4.2 } if ((pz - tz) * s < 2.5) tz = pz - s * 2.5 } else { const k = g.posto === 2 ? 0.72 : 0.4; tx = D.x + (CAMPO.x - D.x) * k + (g.posto === 2 ? 0 : 2.2 * g.lato); tz = D.z + (mz + s * 1.6 - D.z) * k; if (Math.hypot(tx - S.x, tz - S.z) < 1) guarda = Math.atan2(D.x - S.x, -(D.z - S.z)) }
      }
    }
    tx = limita(tx, CAMPO.x - CAMPO.a + 0.7, CAMPO.x + CAMPO.a - 0.7); tz = limita(tz, CAMPO.z - CAMPO.b + 0.8, CAMPO.z + CAMPO.b - 0.8)
    // dietro la porta ci si gira attorno
    for (const q of [-1, 1]) { const u = (S.z - CAMPO.z) * q - CAMPO.porta, w = (tz - CAMPO.z) * q - CAMPO.porta; if (Math.abs(S.x - CAMPO.x) < 1.5 && (u > -0.6) !== (w > 0) && Math.abs(u) < 2.5) tx = CAMPO.x + (S.x >= CAMPO.x ? 1 : -1) * 1.9 }
    const dx = tx - S.x, dz = tz - S.z, l = Math.hypot(dx, dz), v = S.v; if (l < 0.35 && !(this.porta === g)) { quanto = 0; if (v > 1.2) frena = true } else if (l < v * v / 7 && this.fase !== 'gioca') quanto *= 0.25
    g.cmd.verso = Math.atan2(dx, -dz); g.cmd.quanto = quanto * Math.min(1, 0.35 + l / 2); g.cmd.corri = corri; g.cmd.frena = frena; g.cmd.tetto = (corri ? 6.6 : 5.2) * g.bravo; g.cmd.guarda = guarda; const x0 = S.x, z0 = S.z; S.passo(dt, g.cmd); fermaCampo(S, x0, z0, 0.15, 0.3, false)
    this.mazza(g, dt)
  }
  /** Dove tiene la paletta: sul disco quando ce l'ha, palleggiando; davanti e bassa quando lo cerca. */
  mazza(g, dt) {
    const D = this.disco, S = g.S, s = Math.sin(S.rotta), c = Math.cos(S.rotta); let x = 0.4 * g.lato, z = 0.98; if (this.porta === g) { const p = Math.sin(this.t * (g.tu ? 5.2 : 6.4) + g.seme); x = 0.24 * g.lato + 0.24 * p * limita(S.v / 3, 0.25, 1); z = 1.0 } else { const dx = D.x - S.x, dz = D.z - S.z, a = dx * c + dz * s, b = dx * s - dz * c, l = Math.hypot(a, b); if (l < 2.1 && b > -0.3) { const k = limita(2.1 - l, 0, 1); x += (limita(a, -0.75, 0.75) - x) * k; z += (limita(b, 0.45, 1.25) - z) * k } }
    const T = g.tiro; if (T) { const u = T.t / T.colpo; if (T.t < T.colpo) { x = (0.5 + 0.25 * Math.sin(Math.min(1, u) * Math.PI)) * g.lato; z = 0.95 - (T.v > 11 ? 0.85 : 0.35) * Math.sin(Math.min(1, u) * Math.PI) } else { const w = Math.min(1, (T.t - T.colpo) / 0.14), r = giro(T.a - S.rotta); x = 0.4 * g.lato + (Math.sin(r) * 0.6 - 0.35 * g.lato) * w; z = 0.95 + 0.3 * w } } let to = 0, sf = 0; if (T) { const w = T.v > 11 ? 1 : 0.55; if (T.t < T.colpo) { to = 0.62 * w * g.lato * Math.sin(Math.min(1, T.t / T.colpo) * Math.PI * 0.62); sf = w * T.t / T.colpo } else { const q = (T.t - T.colpo) / (T.fine - T.colpo); to = -0.6 * w * g.lato * Math.sin(Math.PI * limita(0.35 + q * 0.65, 0, 1)); sf = w * (1 - limita(q, 0, 1)) } } const kt = 1 - Math.exp(-dt * (T ? 16 : 6)); S.torce += (to - S.torce) * kt; S.sforzo += (sf - S.sforzo) * kt // il tiro parte dalle gambe e dal busto, le braccia arrivano dopo
    // la lama non passa le sponde: contro il legno si porta di fianco
    { const px = c * x + s * z, pz = s * x - c * z, o = sponda(S.x + px, S.z + pz, W), e = o.d + 0.14; if (e > 0 && !nelVarco(S.x + px, S.z + pz) && sponda(S.x, S.z, {}).d < 0) { const { nx, nz } = o; let qx = px - nx * e, qz = pz - nz * e; const l = Math.hypot(qx, qz); if (l < 0.72) { const n = qx * nx + qz * nz, t = qz * nx - qx * nz, v = (Math.abs(t) > 0.12 ? Math.sign(t) : Math.sign(-c * nz * g.lato + s * nx * g.lato) || 1) * Math.sqrt(Math.max(0, 0.52 - n * n)); qx = nx * n - nz * v; qz = nz * n + nx * v } x = qx * c + qz * s; z = Math.max(0.1, qx * s - qz * c) } }
    const k = 1 - Math.exp(-dt * (T ? 40 : 13)); g.mx += (x - g.mx) * k; g.mz += (z - g.mz) * k; g.my = T && T.t > T.colpo ? 0.32 * Math.sin(Math.PI * limita((T.t - T.colpo) / (T.fine - T.colpo), 0, 1)) * (T.v / 16) : T && T.v > 11 ? 0.3 * Math.sin(Math.PI * Math.min(1, T.t / T.colpo)) : 0
  }
}
/** Il muretto dei piccoli: si entra solo dall'apertura (verso il campo, sul lato della riva) e solo piano. Nessuno ci arriva addosso di corsa. */
export function fermaPiccoli(S, x0, z0, largo = 0.3) {
  const X = S.x - PICCOLI.x, Z = S.z - PICCOLI.z, l = Math.hypot(X, Z) || 0.01, R = PICCOLI.r, fuori = Math.hypot(x0 - PICCOLI.x, z0 - PICCOLI.z) >= R; if (Math.abs(l - R) > 1.6) return 0
  const v = Math.hypot(S.vx, S.vz), aperto = Z < 0 && Math.abs(X) < 1.35 && (v < 2.2 || !fuori); if (aperto) return 0; const nx = X / l, nz = Z / l, s = fuori ? 1 : -1, d = fuori ? R + 0.45 + largo - l : l - (R - 0.5 - largo); if (d <= 0) return 0
  S.x += nx * s * d; S.z += nz * s * d; S.tocca?.(nx * s, nz * s); const q = (S.vx * nx + S.vz * nz) * s; if (q >= 0) return 0; S.vx -= nx * s * q * 1.1; S.vz -= nz * s * q * 1.1; return -q * 0.6 // la neve ammortizza
}
const W = {}
/** Sponde e porte per un corpo: dentro o fuori, dalla parte dove si era. Torna quanto forte si è urtato (m/s). S ha x, z, vx, vz. */
export function fermaCampo(S, x0, z0, resta = 0.2, largo = 0.3, varco = true) {
  if (varco && Math.abs(S.x - VARCO.x) < 1.1) { const u = S.z - VARCO.z, l = Math.abs(u), m = VARCO.largo / 2 - 0.2; if (l > m && l < 1.3 && Math.abs(S.vx) > 0.2) { S.z -= Math.sign(u) * Math.min(l - m, Math.abs(S.x - x0) * 0.9 + 0.012); if (S.vz * u > 0) S.vz *= 0.8 } } // gli stipiti sono tondi: chi punta al varco un po' storto ci scivola dentro
  let colpo = 0; const via = (nx, nz, q) => { S.x += nx * q; S.z += nz * q; S.tocca?.(nx, nz); const v = S.vx * nx + S.vz * nz; if (v < 0) { S.vx -= nx * v * (1 + resta); S.vz -= nz * v * (1 + resta); colpo = Math.max(colpo, -v) } }
  sponda(S.x, S.z, W); if (Math.abs(W.d) < largo + 1.6 && !(varco && nelVarco(S.x, S.z))) { const dentro = sponda(x0, z0, { }).d < 0, { nx, nz, d } = W; if (dentro && d > -largo) via(-nx, -nz, d + largo); else if (!dentro && d < largo + 0.12) via(nx, nz, largo + 0.12 - d) }
  for (const s of [-1, 1]) { const X = S.x - CAMPO.x, u = (S.z - CAMPO.z) * s - CAMPO.porta, a = PORTA.largo / 2 + largo - Math.abs(X), b = u + largo * 0.6, c = PORTA.fonda + largo - u; if (a > 0 && b > 0 && c > 0) { const m = Math.min(a, b, c); if (m === a) via(Math.sign(X) || 1, 0, a); else if (m === b) via(0, -s, b); else via(0, s, c) } } return colpo
}
