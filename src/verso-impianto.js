// Dalla pista al sedile, senza stacchi: si entra nella corsia libera, si passa il varco, si va sul tappeto e si aspetta la propria seggiola.
// La seggiola è una di quelle vere del convoglio: si sceglie la prima vuota che passa quando ci sei, e ci si siede quando ti tocca le gambe.
// Chi ci arriva tardi prende quella dopo; se ti volti o freni prima del varco, lasci la fila e torni a sciare.
import { aggira, paliAttorno } from './camera-aggira.js'
import { attesa, CANCELLO, equipaggio, NASTRO } from './chi-sale.js'
import { imbarco } from './imbarco-npc.js'
import { interasse } from './varchi-skipass.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const VARCO = { 'Malga Calice': 7.4, Blosegg: 0 } // dov'è il varco, in metri prima del capolinea (stazioni.js, imbarco); Blosegg non ne ha
const LATO = 2.77, TOCCA = 0.3 // il tuo posto, e quanto la seggiola è dietro di te quando il sedile arriva alle gambe
const PASSO = 0.6, GIRO = 24 // la griglia su cui si cerca la strada, e quanto lontano si cerca

/** La strada da dove sei al punto `a`, girando attorno a steccati, reti, muri e tronchi. Tutto in coordinate di stazione [lato, avanti]. Null se non c'è. */
export function strada(M, W, da, a, dentro) {
  const B = M.barriere, tocca = (p, q) => !!B?.tocca(...W(p), ...W(q)), N = new Map(), cella = (i, j) => (i + 200) * 400 + j + 200, P = (i, j) => [a[0] + i * PASSO, a[1] + j * PASSO]
  const libero = (i, j) => { const k = cella(i, j); let v = N.get(k); if (v === undefined) { const [l, s] = P(i, j); v = !tocca([l - 0.45, s], [l + 0.45, s]) && !tocca([l, s - 0.45], [l, s + 0.45]) && !M.urto?.(...W([l, s])); N.set(k, v) } return v }
  const i0 = Math.round((da[0] - a[0]) / PASSO), j0 = Math.round((da[1] - a[1]) / PASSO), via = new Map([[cella(i0, j0), { g: 0, i: i0, j: j0, su: null }]]), chiusi = new Set(), aperti = [via.get(cella(i0, j0))]
  const manca = (n) => Math.hypot(n.i, n.j); aperti[0].f = manca(aperti[0]); let fine = null
  for (let giri = 0; aperti.length && giri < 4000; giri++) {
    let m = 0; for (let k = 1; k < aperti.length; k++) if (aperti[k].f < aperti[m].f) m = k
    const n = aperti[m]; aperti[m] = aperti[aperti.length - 1]; aperti.pop(); const kn = cella(n.i, n.j); if (chiusi.has(kn)) continue; chiusi.add(kn)
    if (!n.i && !n.j) { fine = n; break }
    for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) {
      if (!u && !v) continue; const i = n.i + u, j = n.j + v, k = cella(i, j); if (chiusi.has(k) || Math.hypot(i, j) * PASSO > GIRO || ((i || j) && !libero(i, j)) || tocca(P(n.i, n.j), P(i, j))) continue
      const g = n.g + Math.hypot(u, v) * (dentro(P(i, j)) ? 5 : 1), p = via.get(k); if (p && p.g <= g) continue; const q = { g, i, j, su: n }; q.f = g + manca(q); via.set(k, q); aperti.push(q)
    }
  }
  if (!fine) return null
  const punti = []; for (let n = fine; n; n = n.su) punti.unshift(P(n.i, n.j)); punti[0] = da
  // si tira il filo: restano solo i punti dove bisogna davvero girare, con mezzo metro per parte
  const dritto = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = (q[1] - p[1]) / L * 0.5, y = -(q[0] - p[0]) / L * 0.5; for (const k of [-1, 0, 1]) if (tocca([p[0] + x * k, p[1] + y * k], [q[0] + x * k, q[1] + y * k])) return false; for (let d = 0.6; d < L; d += 0.6) if (dentro([p[0] + (q[0] - p[0]) * d / L, p[1] + (q[1] - p[1]) * d / L]) || M.urto?.(...W([p[0] + (q[0] - p[0]) * d / L, p[1] + (q[1] - p[1]) * d / L]))) return false; return true }
  const out = [punti[0]]; for (let i = 0; i < punti.length - 1;) { let j = punti.length - 1; while (j > i + 1 && !dritto(punti[i], punti[j])) j--; out.push(punti[j]); i = j } return out
}

/** Il numero della prima seggiola vuota che arriva all'imbarco fra `fra` secondi del convoglio o più, e quando ci arriva. */
export function prossima(imp, s, fra) {
  const K = imp.corsa, t0 = K.quando(Math.max(0, s - K.da)); let n = Math.ceil((imp.tempo + fra - t0) / K.ogni)
  // Chi è già in scena ha la precedenza. Una squadra che nessuno ha ancora visto arrivare, invece, non viene: quella seggiola è tua.
  const lontana = (n) => { const fra = t0 + n * K.ogni - imp.tempo; return fra > (imp.tipo === 'cabinovia' ? 2 * K.ogni : ((CANCELLO[imp.nome] ?? 9.9) + imbarco(K)) / NASTRO + attesa(imp, n, K.ogni)) + 0.5 }
  for (let k = 0; k < 8 && equipaggio(imp, n); k++) { if (lontana(n)) { (imp.tue ??= new Set()).add(n); break } n++ }
  return { n, quando: t0 + n * K.ogni }
}

export const soletta = (l, z) => 0.02 + 0.18 * liscio(3.85, 4.15, l) * liscio(5.25, 4.98, l) * liscio(5.85, 5.55, z)
export class VersoImpianto {
  /** Via: la classe di salita.js. `ok` è falso se da qui non c'è una strada: allora si sale con la dissolvenza di sempre. */
  constructor(imp, M, d, Via) {
    const K = imp.corsa; if (!K?.dove || imp.tempo === undefined || !imp.nastro && imp.nome !== 'Blosegg' && imp.tipo !== 'cabinovia' || !M?.altezza) return
    const cab = this.cabina = imp.tipo === 'cabinovia'
    const { ux, uz } = imp, [vx, vz] = imp.valle, W = ([l, s]) => [vx + ux * s + uz * l, vz + uz * s - ux * l], dx = d.x - vx, dz = d.z - vz, qui = [dx * uz - dz * ux, dx * ux + dz * uz]
    this.imp = imp; this.M = M; this.W = W; this.fermo = cab ? -0.35 : Math.max(0.5, K.da + 0.35); this.sedile = this.fermo - (cab ? 0.15 : TOCCA)
    const zV = cab ? 10.4 : VARCO[imp.nome] ?? 9.4, n = Math.max(3, Math.min(8, imp.posti)), p = interasse(n); let c = (Math.floor(n / 2) + 0.5 - n / 2) * p; if (c < 0.5) c += p
    const lV = cab ? 6.72 : 2.5 - c, prima = cab ? [lV, -12.7] : zV ? [lV, -zV - 1.8] : [LATO, this.fermo - 3.4], resto = cab ? [[lV, -11.2], [lV, -9.3], [6.1, -7.2], [5.9, -2.6], [5.3, -1.2], [4.6, -0.6], [4.2, this.fermo]] /* corsia di mezzo, fra la colonna e la rete, poi il marciapiede */ : zV ? [[lV, -zV - 0.6], [lV, -zV + 0.7], [LATO - 0.12, this.fermo - 3], [LATO, this.fermo - 1.2], [LATO, this.fermo]] : [[LATO, this.fermo - 1.2], [LATO, this.fermo]]
    const dentro = ([l, s]) => Math.abs(l) < (cab ? 9 : 5.4) && s > prima[1] + 0.5 && s < 14
    const S = qui[1] > prima[1] && Math.abs(qui[0] - prima[0]) < 0.8 && qui[1] < prima[1] + 1 ? [qui] : strada(M, W, qui, prima, dentro); if (!S) return
    // chi arriva lanciato non gira sul posto: il primo metro e mezzo è ancora dalla sua parte
    const avanti = [S[0][0] + 1.4 * (Math.sin(d.rotta) * uz + Math.cos(d.rotta) * ux), S[0][1] + 1.4 * (Math.sin(d.rotta) * ux - Math.cos(d.rotta) * uz)]
    const avvio = !cab && d.v > 1.5 && S.length > 1 && Math.hypot(S[1][0] - S[0][0], S[1][1] - S[0][1]) > 4 && !M.barriere?.tocca(...W(S[0]), ...W(avanti)) ? [avanti] : []
    this.via = new Via([S[0], ...avvio, ...S.slice(1), ...resto].map(W)); if (this.via.L > 46) return
    this.q = 0; this.v = Math.max(1.2, d.v); this.qV = zV ? this.metri(W([lV, -zV])) : 0; this.rot0 = d.rotta; this.linea = Math.atan2(ux, -uz); if (cab) this.linea = Math.atan2(-uz + 0.3 * ux, -ux - 0.3 * uz); /* in cabina ci si volta verso la porta */ this.t = 0; this.attesa = 0; this.vicina = 99
    this.lato = Math.random() < 0.5 ? 1 : -1; this.svelto = 0.9 + 0.2 * Math.random(); this.ok = true; this.scegli()
  }
  metri([x, z]) { let m = 1e9, k = 0; this.via.p.forEach(([a, b], i) => { const d = Math.hypot(a - x, b - z); if (d < m) { m = d; k = i } }); return k * 0.25 }
  /** Il passo che si tiene lì: svelti in piazzale, al passo nel varco, piano sul tappeto, fermi alla riga. */
  passoA(q) { const L = this.via.L, curva = Math.abs(this.via.a(Math.min(q, L - 0.1)).curva), v = this.cabina ? (q < this.qV - 1.5 ? 2.1 : 1.75) : q < this.qV ? Math.min(6, Math.sqrt(3.2 + 3.4 * (this.qV - q))) : 2.3; return Math.min(v, 2.2 / (curva + 0.12), Math.sqrt(0.05 + (this.cabina ? 3 : 2.1) * Math.max(0, L - q))) * this.svelto }
  quanto() { let t = 0; for (let q = this.q; q < this.via.L - 0.15; q += 0.3) t += 0.3 / this.passoA(q); return t }
  scegli(fra = this.quanto() * 0.92) { Object.assign(this, prossima(this.imp, this.sedile, fra)) }
  /** Un passo. 'sali' quando il sedile ti tocca le gambe, 'via' se hai cambiato idea, se no null. `m` sono i tuoi comandi. */
  passo(dt, d, m) {
    const { imp, M, via } = this, L = via.L; this.t += dt; if (dt <= 0) return null
    if (this.attesa > 0 && imp.tempo >= this.quando) return 'sali'
    // ci ripensi: freni a fondo o ti giri, prima del varco
    this.no = this.q < this.qV - 0.4 && m && (Math.abs(m.sterzo ?? 0) > 0.75 || (m.largo ?? 1) > 1.5 && m.leva) ? (this.no ?? 0) + dt : 0; if (this.no > 0.55) return 'via'
    const eta = this.quanto(), va = Math.max(0.2, imp.va ?? 1), manca = (this.quando - imp.tempo) / va
    if (manca < 0 || manca < eta * 0.66 - 0.4) this.scegli(eta * 0.9 * va) // non ci arrivi più: la prossima
    const f = manca > 0.1 ? limita(eta / Math.max(0.4, manca - 0.8), 0.8, 1.22) : 1, chiusa = imp.vento && imp.vento.stato !== 'aperto'
    if (!chiusa && dt < 0.2 && manca > eta + 1.2) imp.va = Math.min(1.45, (imp.va ?? 1) + 0.5 * dt) // la stazione vede che arrivi e dà un po' di passo alla fune
    this.v += limita(this.passoA(this.q) * f - this.v, -5.5 * dt, 2.4 * dt); this.q = Math.min(L, this.q + Math.max(0, this.v) * dt); const fermo = L - this.q < 0.06; if (fermo) { this.v = 0; this.attesa += dt }
    const P = via.a(this.q), k = liscio(0, 1.6, this.q), rot = this.rot0 + gira(P.rot - this.rot0) * k, fine = liscio(L - 1.2, L, this.q), verso = rot + gira(this.linea - rot) * fine, g = this.v * P.curva * k * (1 - fine)
    this.chi = d; d.metti(P.x, P.z, verso); d.v = this.v; d.giro = g; d.spigolo = d.piega = limita(Math.atan(this.v * g / 9.81) * 57.3 * 1.5, -22, 22); d.y = M.altezza(P.x, P.z) + (this.cabina ? this.soletta(P.x, P.z) : this.gomma(P.x, P.z)); this.verso = verso
    this.vicina = Math.max(0, (this.quando - imp.tempo) / va); imp.tuoZ = -((P.x - imp.valle[0]) * imp.ux + (P.z - imp.valle[1]) * imp.uz); return null
  }
  /** Il tappeto alza gli sci (figuranti.js, pavimento). */
  gomma(x, z) {
    const N = this.imp.nastro; if (!N) return 0; const s = -((x - this.imp.valle[0]) * this.imp.ux + (z - this.imp.valle[1]) * this.imp.uz), su = Math.max(0.133 * liscio(N.zN + 0.95, N.zN + 0.25, s), 0.064 * liscio(N.zN + 2.6, N.zN + 1.9, s)) * liscio(-0.5, 0.1, s)
    return su ? Math.max(0, N.y + su - this.M.altezza(x, z)) : 0
  }
  /** Il marciapiede di cemento della cabinovia (imbarco-npc.js, allaPorta). */
  soletta(x, z) { const { ux, uz, valle: [a, b] } = this.imp; return soletta((x - a) * uz - (z - b) * ux, -((x - a) * ux + (z - b) * uz)) }
  /** Alla riga: ci si gira a guardare chi arriva, le ginocchia pronte, e all'ultimo ci si siede incontro al sedile. */
  posa(p) {
    const k = liscio(this.via.L - 2.4, this.via.L - 0.3, this.q), a = k * liscio(6.5, 4, this.vicina) * (1 - liscio(0.55, 0.15, this.vicina)), pronto = k * liscio(1.3, 0.1, this.vicina); if (k <= 0) return p
    p.testaG = (p.testaG ?? 0) * (1 - a) + 66 * this.lato * a; p.giroSpalle = (p.giroSpalle ?? 0) * (1 - a) + 30 * this.lato * a; p.piega += (38 - p.piega) * k * 0.7 + 22 * pronto; p.bustoAvanti += (16 - p.bustoAvanti) * k + 12 * pronto; return p
  }
  /** La camera passa di lato e davanti, dalla parte aperta: la seggiola che arriva da dietro non la attraversa. Cambia posto ogni volta. */
  camera(scena, pos, mira) {
    this.accanto(scena, pos, mira)
    // nelle svolte strette la camera ti gira attorno senza frustate: mai più di dieci metri al secondo rispetto a te
    const d = this.chi, ora = this.t; if (!d) return
    for (const [n, p, c] of [['cP', pos, scena.pos], ['cM', mira, scena.mira]]) {
      const E = this[n] ??= c ? [c.x - d.x, c.y, c.z - d.z] : [p.x - d.x, p.y, p.z - d.z], x = p.x - d.x - E[0], y = p.y - E[1], z = p.z - d.z - E[2], D = Math.hypot(x, y, z), f = Math.min(1, (n === 'cM' ? 15 : 10) * Math.max(0, ora - (this.tC ?? ora)) / (D || 1))
      E[0] += x * f; E[1] += y * f; E[2] += z * f; p.set(d.x + E[0], E[1], d.z + E[2])
    }
    const passo = Math.max(0, ora - (this.tC ?? ora)); this.tC = ora; if (this.q > this.via.L - 8) this.dentroCasa(pos)
    if (this.q > Math.max(this.qV, this.via.L - 9)) { // dal varco in poi c'è gente attorno: si scosta di lato, e se non basta sale
      const gente = [], E = this.passi ??= new Map(); for (const n of this.imp.vivi?.persone?.chi?.values() ?? []) {
        if (!n.vivo || Math.hypot(n.x - d.x, n.z - d.z) > 8) { E.delete(n); continue }
        const e = E.get(n) ?? { x: n.x, z: n.z, vx: 0, vz: 0 }; if (passo > 0) { const k = Math.min(1, passo * 8), c = (a) => limita(a / passo, -4, 4); e.vx += (c(n.x - e.x) - e.vx) * k; e.vz += (c(n.z - e.z) - e.vz) * k } e.x = n.x; e.z = n.z; E.set(n, e); gente.push(e)
      }
      aggira(this.scansa ??= { pali: paliAttorno(this.M, d, 18) }, this.M, d, pos, passo, gente); this.dentroCasa(pos)
      const c = this.cD, x = pos.x - d.x, z = pos.z - d.z; if (c) { const a = x - c[0], b = z - c[1], D = Math.hypot(a, b), f = Math.min(1, 11 * passo / (D || 1)); pos.x = d.x + c[0] + a * f; pos.z = d.z + c[1] + b * f } // gira svelta, non a scatti
      this.cD = [pos.x - d.x, pos.z - d.z]
    }
    // ti si vede sempre: mai più vicina di due metri e mezzo, e lo sguardo non ti lascia ai bordi
    if (this.q > this.via.L - 9) {
      let x = d.x - pos.x, z = d.z - pos.z, D = Math.hypot(x, z) || 0.01; const min = Math.min(2.5 * Math.min(1, this.scansa?.r ?? 1), this.fianco(d, pos) - 0.05) /* dove è stretto passa più vicina */; if (D < min) { pos.x -= x / D * (min - D); pos.z -= z / D * (min - D); x = d.x - pos.x; z = d.z - pos.z }
      const mx = mira.x - pos.x, mz = mira.z - pos.z, da = Math.atan2(mx, mz), a = Math.atan2(x, z), fuori = gira(da - a), q = limita(fuori, -0.2, 0.2) - fuori; if (q) { const L = Math.hypot(mx, mz); mira.x = pos.x + Math.sin(da + q) * L; mira.z = pos.z + Math.cos(da + q) * L }
    }
    this.sopraLaFila(pos, passo); this.sopraSteccati(pos, passo)
  }
  /** Chi sta in coda ti può coprire: allora la camera sale piano, quanto basta per vederti il petto da sopra la sua testa. */
  sopraLaFila(pos, dt) {
    const d = this.chi, x = d.x - pos.x, z = d.z - pos.z, L = Math.hypot(x, z) || 1, suolo = this.M.altezza(d.x, d.z), petto = suolo + 1.1; let serve = 0
    for (const n of this.imp.vivi?.persone?.chi?.values() ?? []) {
      if (!n.vivo) continue; const a = ((n.x - pos.x) * x + (n.z - pos.z) * z) / L, l = Math.abs((n.x - pos.x) * z - (n.z - pos.z) * x) / L, manca = L - a
      if (a > -0.6 && manca > 0.4 && l < 0.75) serve = Math.max(serve, (petto + (n.y + 1.9 - petto) * L / manca - pos.y) * (1 - liscio(0.4, 0.75, l)))
    }
    serve = limita(serve, 0, Math.max(0, suolo + 3.1 - pos.y)) // sotto le tettoie ci sta ancora
    this.su2 = (this.su2 ?? 0) + (serve - (this.su2 ?? 0)) * (1 - Math.exp(-dt * 2.6)); pos.y += this.su2
  }
  /** Steccati e reti bassi non fermano lo sguardo, ma la camera non ci deve entrare: quando ci passa accanto sta mezzo metro più su. Dai pali alti si tiene di lato. */
  sopraSteccati(pos, dt) {
    let serve = 0; for (const q of this.bassi ??= (this.M.barriere?.lista ?? []).filter((q) => q.alto <= 2 && Math.hypot(q.ax - this.chi.x, q.az - this.chi.z) < 40)) {
      const ex = q.bx - q.ax, ez = q.bz - q.az, k = limita(((pos.x - q.ax) * ex + (pos.z - q.az) * ez) / (ex * ex + ez * ez || 1), 0, 1), x = q.ax + ex * k, z = q.az + ez * k, D = Math.hypot(pos.x - x, pos.z - z); if (D < 2.2) serve = Math.max(serve, (this.M.altezza(x, z) + q.alto + 0.6 - pos.y) * (1 - liscio(1, 2.2, D)))
    }
    // pali alti e muri dei casotti non si scavalcano: ci si tiene di lato, sempre verso l'esterno, e ci si sposta svelti ma non di colpo
    let sx = pos.x, sz = pos.z; const X0 = sx, Z0 = sz
    for (const q of this.fusti ??= (this.M.barriere?.lista ?? []).filter((q) => q.alto > 2 && !q.maglia && Math.hypot(q.ax - this.chi.x, q.az - this.chi.z) < 40)) {
      const ex = q.bx - q.ax, ez = q.bz - q.az, k = limita(((sx - q.ax) * ex + (sz - q.az) * ez) / (ex * ex + ez * ez || 1), 0, 1), x = sx - q.ax - ex * k, z = sz - q.az - ez * k, D = Math.hypot(x, z), L = ex * ex + ez * ez > 1.44 ? 0.8 : 1; if (D < 0.01 || D > L) continue
      const lato = (X, Z) => (X - q.ax) * ez - (Z - q.az) * ex, v = q.giro && k > 0 && k < 1 && lato(q.giro.x, q.giro.z) * lato(sx, sz) > 0 ? -L - D : L - D; sx += x / D * v; sz += z / D * v
    }
    const P = this.scosto ??= [0, 0], f = 1 - Math.exp(-dt * 30); P[0] += (sx - X0 - P[0]) * f; P[1] += (sz - Z0 - P[1]) * f; pos.x += P[0]; pos.z += P[1]
    this.su3 = (this.su3 ?? 0) + (serve - (this.su3 ?? 0)) * (1 - Math.exp(-dt * 8)); pos.y += this.su3
  }
  /** Quanto si può stare larghi di fianco alle seggiole prima del casotto o di un muro, metro per metro: la camera non ci entra. */
  spazio(s) {
    const S0 = -13, P = 0.5; if (!this.larghi) {
      const { M, W } = this, B = M.barriere, L = Array.from({ length: 60 }, (_, i) => { const v = S0 + i * P; for (let l = this.cabina ? 6.9 : LATO + 0.8; l < 10; l += 0.4) { const m = B?.tocca(...W([l, v]), ...W([l + 0.4, v])); if (m && (m.s.alto ?? 0) > 1.5) return l - 0.55 } return 10 })
      this.larghi = L.map((_, i) => L.reduce((m, q, j) => Math.min(m, q + 0.6 * Math.max(0, Math.abs(i - j) - 1)), 10))
    }
    const u = limita((s - S0) / P, 0, 58.99), i = Math.floor(u), q = this.larghi[i] + (this.larghi[i + 1] - this.larghi[i]) * (u - i)
    return this.imp.nome === 'Malga Calice' ? Math.min(q, 4.3 + 6 * liscio(10, 14, s) + 6 * liscio(-3.2, -9, s)) : q // la casa di legno: resta di qua dallo stipite
  }
  /** Quanto si può allargare la camera di fianco a `d`, all'altezza di `p` lungo la linea. */
  fianco(d, p) { const { ux, uz, valle: [a, b] } = this.imp; return Math.max(1.5, this.spazio((p.x - a) * ux + (p.z - b) * uz) - ((d.x - a) * uz - (d.z - b) * ux)) }
  /** La casa di legno di Malga Calice è stretta: finché la camera è dentro, resta di qua dallo stipite. */
  dentroCasa(p) {
    const { ux, uz, valle: [a, b] } = this.imp, l = (p.x - a) * uz - (p.z - b) * ux, s = (p.x - a) * ux + (p.z - b) * uz, piu = Math.max(0, l - this.spazio(s)); p.x -= uz * piu; p.z += ux * piu
  }
  /** La camera ti passa davanti solo quando chi è prima di te è partito: se no si trova sul suo percorso. Negli ultimi secondi gira comunque. */
  quandoGira(k) {
    const d = this.chi, dt = Math.max(0, this.t - (this.tG ?? this.t)); this.tG = this.t; if (!d) return k
    const { ux, uz } = this.imp; let libero = this.vicina < 4.5; if (!libero) { libero = true; for (const n of this.imp.vivi?.persone?.chi?.values() ?? []) { if (!n.vivo) continue; const x = n.x - d.x, z = n.z - d.z, s = x * ux + z * uz; if (s > 0.6 && s < 8 && Math.abs(x * uz - z * ux) < 2.2) { libero = false; break } } }
    const G = this.giraK ??= 0; return (this.giraK = k < G ? k : G + (libero ? Math.min(k - G, dt * 0.55) : 0))
  }
  accanto(scena, pos, mira) {
    const k = this.quandoGira(liscio(this.via.L - 7.5, this.via.L - 1.5, this.q)); if (k <= 0) return; const { M, W } = this, largo = this.imp.posti * 0.27
    if (!this.dove) { const B = M.barriere, occhi = W([LATO, this.fermo]), prova = this.cabina ? [[6.7, this.fermo + 2.3], [6.9, this.fermo + 1.1], [6.3, this.fermo + 3.1]] : [[2.6, 2.9], [3.1, 1.7], [2.2, 3.9], [2.9, 3.4], [1.6, 4.6]].map(([l, s]) => [this.imp.nome === 'Malga Calice' ? 4.3 : 2.5 + largo + l - 0.9, this.fermo + s + (this.imp.nome === 'Malga Calice' ? 1.3 : 0)]); const i = Math.floor(Math.random() * 3); this.dove = [...prova.slice(i), ...prova.slice(0, i)].find((q) => !B?.tocca(...W(q), ...occhi) && !M.urto?.(...W(q))) ?? [LATO + 0.6, this.fermo + 5.4]; this.su = 1.35 + 0.5 * Math.random() }
    const [x, z] = W(this.dove), y = M.altezza(x, z) + this.su, [a, b] = W([this.cabina ? 3.7 : LATO + 0.15, this.fermo - 0.5 - 0.9 * liscio(5, 2, this.vicina) * (1 - liscio(1.2, 0.2, this.vicina))])
    // da dietro a davanti si passa ad arco, dalla parte aperta: mai attraverso di te
    const c = this.chi; if (!c) return; const { ux, uz } = this.imp, polare = (X, Z) => { const l = X * uz - Z * ux, v = X * ux + Z * uz; let g = Math.atan2(l, v); if (g < -Math.PI / 2) g += 2 * Math.PI; return [g, Math.hypot(l, v)] }
    const [g0, r0] = polare(pos.x - c.x, pos.z - c.z), [g1, r1] = polare(x - c.x, z - c.z), g = g0 + (g1 - g0) * k, r = Math.max(2.7, r0 + (r1 - r0) * k), v = Math.cos(g) * r, l = Math.min(Math.sin(g) * r, this.fianco(c, { x: c.x + ux * v, z: c.z + uz * v }))
    pos.x = c.x + ux * v + uz * l; pos.z = c.z + uz * v - ux * l; pos.y += (y - pos.y) * k
    const d = this.chi, j = d ? liscio(this.via.L - 2.2, this.via.L - 0.2, this.q) : 1, km = Math.min(1, k * 2.2), mx = d ? d.x + (a - d.x) * j : a, mz = d ? d.z + (b - d.z) * j : b // si guarda te finché non sei alla riga, poi anche chi arriva
    mira.x += (mx - mira.x) * km; mira.z += (mz - mira.z) * km; mira.y += (M.altezza(mx, mz) + 1.1 - mira.y) * km
  }
}
