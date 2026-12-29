// Quando chi gioca va addosso a qualcuno, e i corpi che si toccano mentre cadono. I conti sono in scontro-conti.js, le cadute della gente in panico.js.
import * as THREE from 'three'
import * as K from './persone-corpo.js'
import { ferisci } from './male.js'
import { protetto } from './armi.js'
import { calcolaUrto, contatto, incastro } from './scontro-conti.js'
import { limita } from './corpo.js'
import { qualita } from './qualita.js'

const V = new THREE.Vector3(), TU = 85, LUI = 74, SEGNI = [[0, 1, 0.155, 1], [1, 2, 0.12, 0.7], [0, 3, 0.08, 0.7], [0, 4, 0.08, 0.7], [3, 5, 0.06, 0.55], [4, 6, 0.06, 0.55]]
const PUNTI = [['Pelvis', 0.165], ['Spine2', 0.18], ['Head', 0.13], ['L_Calf', 0.085], ['R_Calf', 0.085], ['L_Foot', 0.08], ['R_Foot', 0.08]]
/** Lo stesso corpo quando da lontano non ha le ossa: [avanti, su] lungo la schiena, per come è caduto. */
const STESO = { indietro: [-0.35, -0.8, -1.08, 0.1, 0.1, 0.42, 0.42], avanti: [0.1, 0.55, 0.9, -0.3, -0.3, -0.65, -0.65], fianco: [0.28, 0.65, 0.92, 0, 0, -0.18, -0.18] }

export class Scontri {
  constructor(urti) { this.U = urti; this.dt = 1 / 60; this.legati = null; this.t = 0; this.orme = new WeakMap() }

  /** Chi ha addosso gente.passo(): si aspetta che si tocchino davvero, poi si calcola. */
  persona(n, S) {
    if (protetto(n)) return // bambini, allievi e il loro maestro: prima cedi tu (urti.js, `cede`), e qui non succede niente
    const U = this.U, d = S.d, w = n.azione ? (n.azione.terra ? Math.hypot(n.azione.vx, n.azione.vz) : n.azione.v ?? 0) : n.stato === 'fermo' || n.stato === 'parte' ? 0 : n.vc ?? 0, terra = !!(n.giu || n.azione?.terra)
    if ((d.immune > 0 && !d.caduta) || (d.caduta && d.v < 1.5) || (terra && this.legati?.n === n)) return
    const rotta = d.caduta?.direzione ?? (d.moto !== undefined && d.attrezzo === 'tavola' ? d.moto : d.rotta), v = [Math.sin(rotta) * d.v, -Math.cos(rotta) * d.v], W = n.azione?.terra ? [n.azione.vx, n.azione.vz] : (w > 0 && this.corre(n)) || [Math.sin(n.yaw ?? 0) * w, Math.cos(n.yaw ?? 0) * w], c = contatto(n.x - d.x, n.z - d.z, v[0] - W[0], v[1] - W[1], this.dg ?? this.dt)
    if (!c || U.presoDaPoco(n, 1.2)) return
    const salvo = protetto(n), u = calcolaUrto({ v, w: W, b: c.b, su: d.aria ? Math.max(0, (d.y ?? n.y) - n.y) : 0, uovo: limita(((S.m?.piegaS ?? 40) - 45) / 45, 0, 1), ma: TU, mb: n.bimbo || n.bambino ? 34 : LUI, yaw: n.yaw ?? 0, stato: terra ? 'terra' : n.fai === 'seduto' && n.stato === 'fermo' ? 'seduto' : n.stato === 'fermo' ? 'fermo' : 'scia', scivola: !!d.caduta, innocuo: salvo })
    if (!terra) u.corre = Math.hypot(W[0], W[1]); this.addosso(n, u, S, salvo)
    if (!n.servizio) { this.offeso = { n, t: 0 }; if (!d.caduta || d.caduta.causa === 'scontro') S.gente.urtato(n) }
  }
  /** La velocità vera di chi scia, da quanto si è spostato: n.vc è quella lungo la pista, e chi curva largo va anche quasi al doppio. */
  corre(n) { const o = this.orme.get(n); return o?.v && o.giro >= this.giri - 1 ? o.v : null }
  guardaCorsa(n, d) {
    const dt = this.dg; if (!n || !(dt > 0) || Math.abs(n.x - d.x) > 15 || Math.abs(n.z - d.z) > 15) return; let o = this.orme.get(n); if (!o) this.orme.set(n, o = { x: n.x, z: n.z, giro: this.giri, v: null }); else {
      const fresco = o.giro === this.giri - 1, vx = (n.x - o.x) / dt, vz = (n.z - o.z) / dt; if (!fresco || Math.hypot(vx, vz) > 32) o.v = null; else if (o.v) { o.v[0] += (vx - o.v[0]) * 0.6; o.v[1] += (vz - o.v[1]) * 0.6 } else o.v = [vx, vz]; o.x = n.x; o.z = n.z; o.giro = this.giri } // oltre i 115 all'ora non è una corsa: l'hanno spostato
  }
  addosso(n, u, S, salvo) {
    const U = this.U, d = S.d, y = U.h(n.x, n.z), P = S.R?.extra?.azione?.panico, e = { x: n.x, y: y + 1, z: n.z, vx: u.spinta[0], vy: u.vy, vz: u.spinta[1], come: 'scontro', forza: limita(u.forza / 7, 0.3, 1.2), k: 0, urto: u, corre: u.corre }
    U.suona('corpo', limita(u.vn / 10, 0.08, 1), n.x, n.z); if (u.giu || u.forza > 1) U.sbuffo(n.x, y + 0.2, n.z, e.vx * 0.5, e.vz * 0.5, 3 + u.forza | 0)
    if (u.zona === 'terra') { if (n.azione) { n.azione.vx += e.vx; n.azione.vz += e.vz } }
    else if (u.giu) {
      if (salvo) U.ruzzola(n, e.vx, e.vz, S.gente); else if (P) { this.colpisci(n, e, S, P) } else S.gente.butta(n, u.giro < 0 ? -1 : 1, d.x, d.z)
      U.perde(n, e, u.forza)
    } else if (u.grado === 'barcolla' && !salvo && P && !n.servizio) { if (!P.barcolla(n, u)) n.tregua = Math.max(n.tregua ?? 0, 1.2) } else n.tregua = Math.max(n.tregua ?? 0, 1.2)
    this.accanto = { n, t: 0, lato: Math.sign(u.b) || (Math.random() < 0.5 ? -1 : 1) }; this.te(d, u, S); if (u.groviglio && !salvo && d.caduta) this.legati = { n, t: 0, dura: 0.7 + Math.random() * 1.1 }
  }
  colpisci(n, e, S, P) { const C = S.R?.extra?.azione?.carabinieri, u = n.servizio && C?.caccia.unita.find((q) => q.f === n); return u ? C.colpito(u, e, S) : P.colpito(n, e, S) }
  /** Quello che resta a chi gioca: la velocità persa nella direzione dell'urto, la botta, le ferite. */
  te(d, u, S) {
    const U = this.U, rotta = d.caduta?.direzione ?? (d.moto !== undefined && d.attrezzo === 'tavola' ? d.moto : d.rotta), via = limita(Math.sin(rotta) * u.n[0] - Math.cos(rotta) * u.n[1], 0, 1); if (d.caduta) { d.v = Math.max(0, d.v - u.persa * via); return }
    const prima = d.v
    d.v = Math.max(0.6, d.v - u.persa * via * 0.9); const come = U.suChi(d, u.persa, -u.n[0], -u.n[1], 'scontro', u.zona === 'gambe' || u.groviglio); if (come !== 'lancia' || !d.caduta) return
    // L'altro sciatore può anche investirti di lato mentre sei fermo.
    const vx = prima * Math.sin(rotta) - u.n[0] * u.persa
    const vz = -prima * Math.cos(rotta) - u.n[1] * u.persa
    d.v = Math.hypot(vx, vz)
    if (d.v > .01) d.caduta.direzione = Math.atan2(vx, -vz)
    const { dove, quanto } = u.tuo; if (quanto >= 0.12) ferisci(d, { dove, quanto, lato: Math.sign(-u.b) }) // la botta contro l'altro; quella contro la neve la conta caduta.js
  }

  // ───────── I corpi a terra si toccano
  passo(dt, d, gente, S) {
    this.dt = dt; this.t += dt; if (this.offeso) this.discuti(dt, S); if (this.accanto && d) this.scansa(dt, d, gente); const A = S?.R?.extra?.azione; if (!A) return; if (d && !d.caduta && A.carabinieri.caccia.unita.length) this.guardie(d, S, A)
    if (d && gente) { const tg = gente.t; this.dg = this.tg == null ? null : Math.min(0.25, tg - this.tg); this.tg = tg; this.giri = (this.giri ?? 0) + 1 // il tempo della gente: quello degli urti si ferma a 0,05 s, e coi fotogrammi lenti gonfierebbe le velocità
      for (const n of gente.lista) if (n.vivo) this.guardaCorsa(n, d); for (const u of A.carabinieri.caccia.unita) this.guardaCorsa(u.f, d) }
    const L = this.lista ??= []; L.length = 0; const ossa = 26 * qualita.ora.gente
    const metti = (n) => { const a = n.azione; if (!n.vivo && !n.servizio || !a?.terra) return; const l = Math.hypot(n.x - d.x, n.z - d.z); if (l > ossa) return; L.push({ n, a, l, m: LUI, S: this.sfere(n, a) }) }
    if (gente) for (const n of gente.lista) metti(n); for (const u of A.carabinieri.caccia.unita) if (u.f && u.terra) metti(u.f)
    const tu = L.length && d.caduta && !d.aria && this.mie(d); if (this.legati) this.lega(dt, d)
    for (let i = 0; i < L.length; i++) { const p = L[i]; if (tu && p.l < 3) this.scosta(tu, p, d); for (let j = i + 1; j < L.length; j++) if (Math.hypot(p.n.x - L[j].n.x, p.n.z - L[j].n.z) < 3) this.scosta(p, L[j], d) }
    if (!d.caduta && !d.aria && !d.salita) for (const p of L) if (p.l < 2.2) this.gira(dt, d, p.n, 1, gente) // chi è in piedi non passa sopra chi è a terra
    for (const p of L) this.segna(p)
  }
  /** Se si ferma a parlarne (incontri.js) lo fa da in piedi: prima si rialza. Chi si è fatto male non discute, chiede aiuto e se ne va zoppicando. */
  discuti(dt, S) {
    const O = this.offeso, { n } = O, a = n.azione; O.t += dt; if (!n.vivo || O.t > 14 || a?.male) { this.offeso = null; return }
    if (O.t < 0.3 || a?.terra || n.giu || a?.fa === 'barcolla') return; this.offeso = null; S?.R?.extra?.vivi?.H.urtato(n)
  }
  /** Chi resta in piedi dopo una botta non passa attraverso l'altro: gli scivola di fianco, e se è a terra gli incespica accanto. */
  scansa(dt, d, gente) {
    const L = this.accanto; L.t += dt; if (L.t > 2.5 || d.caduta || d.aria || !L.n.vivo && !L.n.servizio) { this.accanto = null; return }
    if (!L.n.azione?.terra) this.gira(dt, d, L.n, L.lato, gente)
  }
  gira(dt, d, n, lato, gente) {
    const a = n.azione
    const rotta = d.caduta?.direzione ?? (d.moto !== undefined && d.attrezzo === 'tavola' ? d.moto : d.rotta), ux = Math.sin(rotta), uz = -Math.cos(rotta); let dx = n.x - d.x, dz = n.z - d.z
    if (a?.terra) { const q = this.sfere(n, a); for (const p of q) if (Math.hypot(p[0] - d.x, p[2] - d.z) < Math.hypot(dx, dz)) { dx = p[0] - d.x; dz = p[2] - d.z } }
    const largo = a?.terra ? 0.42 : 0.56, lungo = dx * ux + dz * uz, b = dx * uz - dz * ux, manca = Math.sqrt(Math.max(0, largo * largo - Math.min(largo, Math.max(0, Math.abs(lungo) - 0.12)) ** 2)) - Math.abs(b); if (manca <= 0) return
    const s = Math.min(manca, (1.4 + 0.42 * d.v) * dt), l = Math.abs(b) > 0.06 ? Math.sign(b) : lato, mia = a?.terra ? 0.8 : 0.55; d.x -= uz * l * s * mia; d.z += ux * l * s * mia; if (lungo > 0) d.v = Math.max(0.6, d.v * (1 - Math.min(0.5, 1.6 * dt)))
    const x = uz * l * s * (1 - mia), z = -ux * l * s * (1 - mia); if (a?.terra) { a.x += x; a.z += z } else if (a?.pianta) gente?.posa(n, n.x + x, n.z + z, n.yaw, n.tavola ? 0.065 : 0.035); else if (a?.linea !== undefined) a.linea += x * Math.cos(n.yaw) - z * Math.sin(n.yaw)
  }
  /** I punti del corpo di chi è caduto: dalle ossa se ci sono, altrimenti stesi come è caduto. */
  sfere(n, a) {
    const o = n.ossuto ?? n.corpoVero, Q = a.sfere ??= PUNTI.map(([, r]) => [0, 0, 0, r]); if (o?.P) { const M = o.g.matrixWorld; PUNTI.forEach(([nome], i) => { o.P.punto(V, K.INDICE[nome], 0, 0, 0); V.applyMatrix4(M); Q[i][0] = V.x; Q[i][1] = V.y; Q[i][2] = V.z }); if (Math.hypot(Q[0][0] - n.x, Q[0][2] - n.z) < 1.6) return Q }
    const D = STESO[a.come] ?? STESO.indietro, g = (a.yaw ?? n.yaw) + (a.come === 'fianco' ? Math.PI / 2 * (a.lato ?? 1) : 0), sx = Math.sin(g), cx = Math.cos(g); D.forEach((l, i) => { const f = i > 2 ? (i % 2 ? 0.17 : -0.17) : 0; Q[i][0] = n.x + sx * l + cx * f; Q[i][2] = n.z + cx * l - sx * f; Q[i][1] = this.U.h(Q[i][0], Q[i][2]) + 0.14 + Math.max(0, a.h ?? 0) }); return Q
  }
  mie(d) {
    const tu = this.U.M.fx?.corpo, J = tu?.punti; if (!J?.petto) return null; const Q = this.mieSfere ??= PUNTI.map(([, r]) => [0, 0, 0, r]); [J.anche, J.petto, J.testa, J.ginocchia[0], J.ginocchia[1], J.cav[0], J.cav[1]].forEach((p, i) => { V.copy(p); tu.gruppo.localToWorld(V); Q[i][0] = V.x; Q[i][1] = V.y; Q[i][2] = V.z })
    return Math.hypot(Q[0][0] - d.x, Q[0][2] - d.z) < 2 ? { d, m: TU, S: Q } : null
  }
  velocita(p) { if (p.d) { const r = p.d.caduta?.direzione ?? p.d.rotta; return [Math.sin(r) * p.d.v, -Math.cos(r) * p.d.v] } return [p.a.vx, p.a.vz] }
  spingi(p, x, z) {
    if (p.d) {
      const [vx, vz] = this.velocita(p)
      p.d.v = Math.hypot(vx + x, vz + z)
      if (p.d.caduta && p.d.v > .01) p.d.caduta.direzione = Math.atan2(vx + x, -vz - z)
    } else { p.a.vx += x; p.a.vz += z }
  }
  sposta(p, x, z) { if (p.d) { p.d.x += x; p.d.z += z } else { p.a.x += x; p.a.z += z } for (const q of p.S) { q[0] += x; q[2] += z } }
  /** Uno non entra nell'altro: si allontanano secondo il peso, si scambiano la velocità, e chi è preso di lato gira. */
  scosta(p, q) {
    const c = incastro(p.S, q.S); if (!c) return; let nx = c.x, nz = c.z, l = Math.hypot(nx, nz); if (l < 0.35) { nx = q.S[0][0] - p.S[0][0]; nz = q.S[0][2] - p.S[0][2]; l = Math.hypot(nx, nz) || 1 } nx /= l; nz /= l
    const s = c.s > 0.08 ? Math.min(0.09, c.s * 0.6) : c.s * 0.45, M = p.m + q.m; this.sposta(p, -nx * s * q.m / M, -nz * s * q.m / M); this.sposta(q, nx * s * p.m / M, nz * s * p.m / M)
    const A = this.velocita(p), B = this.velocita(q), vn = (A[0] - B[0]) * nx + (A[1] - B[1]) * nz; if (vn <= 0.05) return
    const J = 1.1 * vn * p.m * q.m / M; this.spingi(p, -nx * J / p.m, -nz * J / p.m); this.spingi(q, nx * J / q.m, nz * J / q.m); if (vn > 1.2) this.U.suona('corpo', limita(vn / 14, 0.05, 0.5), c.px, c.pz)
    for (const [o, v] of [[p, -1], [q, 1]]) if (o.a) o.a.giro = limita((o.a.giro ?? 0) + v * ((c.pz - o.S[0][2]) * nx - (c.px - o.S[0][0]) * nz) * J / 30, -9, 9)
  }
  /** Aggrovigliati: per un po' scivolano insieme, ognuno trascina l'altro. */
  lega(dt, d) {
    const L = this.legati, a = L.n.azione; L.t += dt; if (!d.caduta || !a?.terra || L.t > L.dura || Math.hypot(L.n.x - d.x, L.n.z - d.z) > 2.6) { this.legati = null; return }
    const k = Math.min(1, dt * 6), p = { d }, A = this.velocita(p), M = TU + LUI, mx = (A[0] * TU + a.vx * LUI) / M, mz = (A[1] * TU + a.vz * LUI) / M; this.spingi(p, (mx - A[0]) * k, (mz - A[1]) * k); a.vx += (mx - a.vx) * k; a.vz += (mz - a.vz) * k
    const dx = L.n.x - d.x, dz = L.n.z - d.z, l = Math.hypot(dx, dz) || 1; if (l > 1.05) { const t = Math.min(3, (l - 1.05) * 5) * dt; a.x -= dx / l * t * 0.55; a.z -= dz / l * t * 0.55; d.x += dx / l * t * 0.45; d.z += dz / l * t * 0.45 }
  }
  /** Il segno nella neve di chi scivola e di chi resta giù. */
  segna(p) {
    const { a, n, S } = p, I = this.U.M.fx?.impronta; if (!I || a.h > 0.05 || a.t < 0.25 || p.l > 16 * qualita.ora.particelle) return; const q = S[0], prima = a.segnato; if (prima && Math.hypot(prima[0] - q[0], prima[1] - q[2]) < 0.08 && !(a.quieto === undefined && Math.hypot(a.vx, a.vz) < 0.4)) return
    if (prima && Math.hypot(a.vx, a.vz) < 0.4) a.quieto = 1; const fresca = this.U.neve(n.x, n.z), cede = 0.035 + 0.07 * fresca, fondo = 0.07 + 0.3 * fresca
    for (const [i, j, r, peso] of SEGNI) { const u = S[i], w = S[j]; I.premi(u[0], u[1], u[2], w[0], w[1], w[2], r, cede * peso, fondo) } a.segnato = [q[0], q[2]]; this.U.premuto = true
  }
  /** I carabinieri a piedi sugli sci: anche a loro si può finire addosso. In motoslitta pesano, e vai giù tu. */
  guardie(d, S, A) {
    if (d.immune > 0 || d.v < 2 || A.carabinieri.arresto) return
    for (const u of A.carabinieri.caccia.unita) {
      const n = u.f; if (u.tipo === 'eli' || !n || u.terra || Math.abs(u.x - d.x) > 1.6 || Math.abs(u.z - d.z) > 1.6) continue; if (u.tipo !== 'moto') { Object.assign(n, { x: u.x, z: u.z, yaw: u.yaw, vc: u.v, vivo: true, stato: 'scia' }); this.persona(n, S); continue }
      const v = [Math.sin(d.rotta) * d.v, -Math.cos(d.rotta) * d.v], w = [Math.sin(u.yaw) * u.v, Math.cos(u.yaw) * u.v], c = contatto(u.x - d.x, u.z - d.z, v[0] - w[0], v[1] - w[1], this.dt); if (!c || this.U.presoDaPoco(u, 1.5)) continue
      const q = calcolaUrto({ v, w, b: c.b, mb: 320, yaw: u.yaw }); this.U.suona('metallo', limita(q.vn / 13, 0.1, 1), u.x, u.z); u.v = Math.max(0, u.v - q.forza); this.te(d, q, S); if (q.forza > 3.2) A.carabinieri.colpito(u, { x: u.x, y: this.U.h(u.x, u.z) + 1, z: u.z, vx: q.spinta[0], vy: 1, vz: q.spinta[1], come: 'scontro', forza: 0.7, k: 0, urto: { ...q, giu: true } }, S)
    }
  }
}
