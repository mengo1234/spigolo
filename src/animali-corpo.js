import { SPECIE } from './animali-specie.js'

// Il corpo di un quadrupede che si muove davvero: niente animazioni registrate. Le zampe toccano la neve dove il terreno è,
// restano ferme finché portano il peso e poi vanno al passo dopo; schiena, collo e testa le seguono. Vale per tutte le specie:
// cambiano solo le misure (dal file del modello) e le andature. Qui non si crea memoria: solo numeri in tabelle già pronte.
export const OSSA = ['bacino', 'lombi', 'torace', 'collo1', 'collo2', 'testa', 'mascella', 'orecchioS', 'orecchioD', 'coda1', 'coda2', 'coda3',
  'scapolaS', 'omeroS', 'radioS', 'metaAS', 'piedeAS', 'scapolaD', 'omeroD', 'radioD', 'metaAD', 'piedeAD', 'femoreS', 'tibiaS', 'metaPS', 'piedePS', 'femoreD', 'tibiaD', 'metaPD', 'piedePD', 'corna', 'libero']
export const N_OSSA = 32
const I = Object.fromEntries(OSSA.map((n, i) => [n, i]))
const PADRE = new Int8Array([-1, 0, 1, 2, 3, 4, 5, 5, 5, 0, 9, 10, 2, 12, 13, 14, 15, 2, 17, 18, 19, 20, 0, 22, 23, 24, 0, 26, 27, 28, 5, 0])
const limita = (x, a, b) => (x < a ? a : x > b ? b : x)
const liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// Misure dalla letteratura (le fonti stanno in public/animali/LICENZE.md): la falcata cresce con la velocità come 1,85 · Fr^0,43 volte la
// gamba, il tempo a terra cala come 0,52 · Fr^−0,27; Fr = v²/(g·h). Al passo la zampa davanti tocca il 15–17% di ciclo dopo quella dietro.
export const falcata = (vr) => 1.85 * Math.pow(Math.max(vr, 0.05), 0.86)
export const aTerra = (vr) => limita(0.52 * Math.pow(Math.max(vr, 0.2), -0.54), 0.2, 0.7)
/** Le andature: a che punto del ciclo ogni zampa tocca (ant. sin., ant. des., post. sin., post. des.) e per quanto porta il peso. */
export const ANDATURE = {
  passo: { fasi: [0.17, 0.67, 0, 0.5], porta: 0.63, su: 0.012, onde: 2, becca: 0.008, schiena: 0.012, alza: 0.13 },
  agguato: { fasi: [0.21, 0.71, 0, 0.5], porta: 0.72, su: 0.003, onde: 2, becca: 0.003, schiena: 0.006, alza: 0.11 }, // il lupo che si avvicina: tre zampe sempre a terra, schiena ferma
  trotto: { fasi: [0.5, 0, 0, 0.5], porta: 0.44, su: 0.034, onde: 2, becca: 0.006, schiena: 0.015, alza: 0.24 },
  galoppo: { fasi: [0.46, 0.60, 0, 0.13], porta: 0.27, su: 0.06, onde: 1, becca: 0.10, schiena: 0.20, alza: 0.34 },
  carica: { fasi: [0.44, 0.60, 0, 0.15], porta: 0.34, su: 0.045, onde: 1, becca: 0.05, schiena: 0.10, alza: 0.22 }, // la mucca: galoppo pesante, falcate corte, zampe basse
  balzi: { fasi: [0.44, 0.50, 0, 0.05], porta: 0.22, su: 0.22, onde: 1, becca: 0.15, schiena: 0.17, alza: 0.52 }, // capriolo e camoscio: tutte insieme, e si vola
  lepre: { fasi: [0.52, 0.64, 0, 0.02], porta: 0.24, su: 0.20, onde: 1, becca: 0.20, schiena: 0.55, alza: 0.55 },
}
const NOMI = Object.keys(ANDATURE)

// Lo stambecco solleva bene lo zoccolo e tiene il busto stabile, la volpe
// sfiora il terreno. Il lupo conserva le pose del branco, la mucca la carica.
const APPOGGI = new Map([
  [SPECIE.cervo,     { alza: 1.08, peso: 1.06, traverso: .46 }],
  [SPECIE.capriolo,  { alza: 1.05, peso: .78, traverso: .44 }],
  [SPECIE.camoscio,  { alza: 1.14, peso: .71, traverso: .59 }],
  [SPECIE.stambecco, { alza: 1.18, peso: .87, traverso: .56 }],
  [SPECIE.lepre,     { alza: 1, peso: .55, traverso: .49 }],
  [SPECIE.volpe,     { alza: .84, peso: .63, traverso: .42 }],
  [SPECIE.marmotta,  { alza: .91, peso: 1.22, traverso: .52 }],
  [SPECIE.lupo,      { alza: .89, peso: .65, traverso: .48 }],
  [SPECIE.cane,      { alza: .96, peso: 1.12, traverso: .39 }],
])

/** Le misure di una specie, ricavate una volta sola dalle articolazioni del modello. */
export class Ossatura {
  constructor(giunti, S, asse = null) {
    const r = this.r = new Float32Array(N_OSSA * 3), G = (n) => giunti[n]
    for (let i = 0; i < 31; i++) { const q = G(OSSA[i]); r.set(q, i * 3) }
    this.S = S; this.asse = asse; this.muso = Float32Array.from(G('muso')); this.codaF = Float32Array.from(G('codaF'))
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), v = (n) => G(n)
    this.gambe = [['A', 'S'], ['A', 'D'], ['P', 'S'], ['P', 'D']].map(([q, l], k) => {
      const C = q === 'A' ? ['omero', 'radio', 'metaA', 'piedeA', 'puntaA'] : ['femore', 'tibia', 'metaP', 'piedeP', 'puntaP'], P = C.map((n) => v(n + l)), ossa = C.slice(0, 4).map((n) => I[n + l])
      const seg = [0, 1, 2, 3].map((i) => [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1], P[i + 1][2] - P[i][2]]), lung = seg.map((s) => Math.hypot(...s))
      // terne di riposo di ogni segmento (lungo l'osso, di lato, avanti), per colonne
      const T0 = seg.map((s, i) => { const y = s.map((c) => c / lung[i]); let x = [1, 0, 0]; const d = x[0] * y[0]; x = [x[0] - y[0] * d, -y[1] * d, -y[2] * d]; const n = Math.hypot(...x); x = x.map((c) => c / n); return Float32Array.from([...x, ...y, x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]) })
      const ang = Math.atan2 // angolo interno fra il secondo e il terzo segmento, a riposo
      const u = seg[1], w = seg[2], piega = ang(u[1] * w[2] - u[2] * w[1], u[1] * w[1] + u[2] * w[2])
      return { ossa, lung, T0, piega, ant: q === 'A', lato: l === 'S' ? 1 : -1, scapola: q === 'A' ? I['scapola' + l] : -1, x: P[3][0], z: P[4][2] * 0.35 + P[3][2] * 0.65, zN: P[3][2] - (P[4][2] * 0.35 + P[3][2] * 0.65), yN: P[3][1], riposo: dist(P[0], P[3]), cima: P[0], tutto: lung[0] + lung[1] + lung[2] }
    })
    this.alto = G('bacino')[1]; this.passo = this.gambe[0].z - this.gambe[2].z // dalle zampe dietro a quelle davanti
    this.zA = this.gambe[0].z; this.zP = this.gambe[2].z; this.anca = this.gambe[2].cima[1]
  }
}

const A9 = new Float32Array(9), B9 = new Float32Array(9)
/** Rotazione: prima attorno a z (rollio), poi x (su/giù), poi y (verso). */
function terna(m, o, ry, rx, rz) {
  const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz) // colonne: x, y, z
  m[o] = cy * cz + sy * sx * sz; m[o + 1] = cx * sz; m[o + 2] = -sy * cz + cy * sx * sz
  m[o + 3] = -cy * sz + sy * sx * cz; m[o + 4] = cx * cz; m[o + 5] = sy * sz + cy * sx * cz
  m[o + 6] = sy * cx; m[o + 7] = -sx; m[o + 8] = cy * cx
}
/** m[o] = a[p] · b[q] (matrici 3×3 per colonne) */
function per(m, o, a, p, b, q) {
  for (let c = 0; c < 3; c++) { const x = b[q + c * 3], y = b[q + c * 3 + 1], z = b[q + c * 3 + 2]; m[o + c * 3] = a[p] * x + a[p + 3] * y + a[p + 6] * z; m[o + c * 3 + 1] = a[p + 1] * x + a[p + 4] * y + a[p + 7] * z; m[o + c * 3 + 2] = a[p + 2] * x + a[p + 5] * y + a[p + 8] * z }
}
const mix = (a, b, k) => a + (b - a) * k

export class Corpo {
  /** suolo(x, z) → quota della neve; affonda(x, z) → quanto ci sprofonda la zampa. */
  constructor(ossatura, scala = 1) {
    this.appoggio = APPOGGI.get(ossatura.S)
    this.O = ossatura; this.k = scala; this.R = new Float32Array(N_OSSA * 9); this.P = new Float32Array(N_OSSA * 3); this.muso = new Float32Array(3); this.L = new Float32Array(9)
    this.fase = Math.random(); this.t = Math.random() * 50; this.respiro = this.strizza = 0; this.piedi = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, z: 0, x0: 0, y0: 0, z0: 0, su: false, u: 0, inizio: 0, fase: 0, tocca: false, alto: 0 }))
    this.a = { ...ANDATURE.passo, fasi: [...ANDATURE.passo.fasi] }; this.y = 0; this.beccheggio = 0; this.rollio = 0; this.bruca = 0; this.brucaA = 0; this.gYaw = 0; this.gSu = 0; this.piegaS = 0; this.peso = [1, 1, 1, 1]; this.zoppa = -1
    this.inclina = this.spinta = this.fuga = 0
    this.orecchie = [0, 0]; this.scodinzola = 0; this.bocca = 0; this.accucciato = 0; this.siede = 0; this.corna = 1; this.collo = 1; this.volo = 0; this.acqua = 0; this.salta = true; this.ansima = 0; this.coda = 0; this.ulula = 0; this.ringhio = 0; this.agguato = 0; this.rumina = 0; this.pende = [0, 0]; this.steso = false /* la mucca: mascella che rumina a testa alta, campana che dondola */ // ringhio: labbro su e orecchie indietro; agguato: basso, testa in linea con la schiena, scapole che sporgono
  }
  posa(x, z, rotta) { this.salta = true; this.x = x; this.z = z; this.rotta = rotta }

  /** Un passo. v: velocità (m/s); rotta: dove guarda il corpo (0 = +z); andatura: nome. Torna quante zampe hanno toccato adesso (bit). */
  muovi(dt, x, z, rotta, v, andatura, suolo, affonda) {
    const O = this.O, k = this.k, a = this.a, A = ANDATURE[andatura] ?? ANDATURE.passo, S = O.S, sn = Math.sin(rotta), cs = Math.cos(rotta); this.t += dt
    const q = 1 - Math.exp(-dt * 7); for (const n of ['porta', 'su', 'becca', 'schiena', 'alza']) a[n] += (A[n] - a[n]) * q
    a.porta = Math.min(a.porta, aTerra(v / Math.sqrt(9.81 * O.anca * k)) + 0.03)
    if (a.onde !== A.onde) a.onde = A.onde
    for (let i = 0; i < 4; i++) { let d = A.fasi[i] - a.fasi[i]; d -= Math.round(d); a.fasi[i] += d * q }
    const h = O.anca * k, vr = v / Math.sqrt(9.81 * h), lambda = Math.max(0.5 * h, (S.falcata ?? 1) * h * falcata(vr) * (a.onde === 1 ? 1.12 : 1)), T = Math.max(0.16, lambda / Math.max(Math.abs(v), 0.12)), fermo = Math.abs(v) < 0.06 /* v negativa: cammina all'indietro */
    // Al galoppo la falcata è molto più lunga della zampa. La parte in
    // appoggio non può superarne la portata, neanche a velocità di fuga.
    const libero = S !== SPECIE.lupo, rapido = libero ? liscio(.86, 1.55, vr) : 0, veloce = liscio(1.05, 2.2, vr)
    a.porta = Math.min(a.porta, Math.max(libero ? .055 : .105, h * (1.22 - (libero ? .44 : .28) * veloce) / (T * Math.max(.12, v))))
    const giri = this.salta ? 0 : giro(rotta - this.rotta) / Math.max(dt, 1e-3); this.gira = (this.gira ?? 0) + (giri - (this.gira ?? 0)) * Math.min(1, dt * 6)
    this.piegaS += (limita(this.gira * 0.16, -0.35, 0.35) - this.piegaS) * Math.min(1, dt * 5)
    // Il branco ha la propria posa nelle sequenze guidate. Per gli altri
    // il peso entra nella curva dopo la testa e si scarica frenando.
    if (libero) {
      const accelerazione = this.salta ? 0 : (v - this.v) / Math.max(dt, .001)
      const risposta = this.salta ? 1 : 1 - Math.exp(-dt * 9)
      this.spinta += (limita(accelerazione * .006, -.06, .055) * liscio(.15, .95, vr) - this.spinta) * risposta
      this.inclina += (limita(this.gira * v * .021, -.23, .23) * rapido - this.inclina) * risposta
      this.fuga += ((a.onde === 1 ? 1 : 0) - this.fuga) * risposta
    }
    const moto = this.moto = (this.moto ?? 0) + ((fermo ? 0 : 1) - (this.moto ?? 0)) * Math.min(1, dt * 6)
    if (!fermo) this.fase = (this.fase + dt / T) % 1
    const stile = this.appoggio
    const arresto = stile && fermo && !this.fermo
    this.fermo = fermo
    let toccate = 0, sostegno = 0
    for (let i = 0; i < 4; i++) {
      const p = this.piedi[i], G = O.gambe[i], stretto = G.x * k * (S.corsa === 'lepre' ? (i > 1 ? 1.35 : 0.6) : 1 - 0.45 * liscio(1.2, 4, v)), lz = G.z * k, vx = sn * v, vz = cs * v
      // dove starebbe la zampa se il corpo fosse fermo qui
      const nx = x + cs * stretto + sn * lz, nz = z - sn * stretto + cs * lz; p.tocca = false
      if (this.salta) { p.x = p.x0 = nx; p.z = p.z0 = nz; p.y = p.y0 = suolo(nx, nz) - affonda(nx, nz); p.su = false; p.u = 0; p.alto = 0; p.fase = (this.fase + 1 - a.fasi[i]) % 1; continue }
      if (!fermo) {
        const f = (this.fase + 1 - a.fasi[i]) % 1, zoppica = this.zoppa === i, porta = zoppica ? a.porta * 0.55 : a.porta
        // La compressione inizia prima del contatto, finisce dopo lo stacco.
        const distanza = Math.max(0, Math.min(1 - f, f - porta))
        sostegno = Math.max(sostegno, 1 - liscio(0, .13, distanza))
        // Se l'appoggio dura meno di un fotogramma, la fase ha già
        // superato lo stacco. Registra ugualmente l'impronta una volta.
        const passa = rapido > 0 && p.fase - f > Math.max(.05, .80 - dt / T)
        p.fase = f
        if (rapido > 0 && (passa || f < porta)) {
          if (p.su || passa) {
            const passo = Math.min(.78 * h, porta * T * v)
            const lungo = (.5 - (f < porta ? f / porta : .5)) * passo + (G.ant ? .065 : .01) * h
            p.x = mix(p.x, nx + sn * lungo, rapido); p.z = mix(p.z, nz + cs * lungo, rapido)
            p.y = suolo(p.x, p.z) - affonda(p.x, p.z)
            p.su = false; p.tocca = true; toccate |= 1 << i
          }
          p.alto = 0; p.u = 0
          sostegno = 1
          continue
        }
        if (f < porta) { // porta il peso: sta dov'è
          if (p.su) { p.su = false; p.tocca = true; toccate |= 1 << i; p.y = suolo(p.x, p.z) - affonda(p.x, p.z) }
          const fuori = Math.hypot(p.x - nx, p.z - nz); if (fuori > G.tutto * k * 0.95) { p.su = true; p.x0 = p.x; p.z0 = p.z; p.y0 = p.y; p.u = 0 } // rimasta indietro (svolta stretta): si stacca prima
          p.alto = 0
        }
        if (f >= porta || p.su) {
          if (!p.su) { p.su = true; p.x0 = p.x; p.y0 = p.y; p.z0 = p.z }
          const u = limita((f - porta) / (1 - porta), 0, 1), resta = (1 - u) * (1 - porta) * T, avanti = resta + porta * T * .5 + (G.ant ? .09 : .025) * h * veloce / v, ex = nx + vx * avanti, ez = nz + vz * avanti
          const s = u * u * (3 - 2 * u)
          // In volo la zampa segue il corpo anche in curva. Il carpo si
          // ripiega prima di stendersi, il garretto passa sotto il bacino.
          // L'arco resta proporzionato all'arto anche a falcate molto lunghe.
          const passo = Math.min(.78 * h, porta * T * v)
          const lungo = (s - .5) * passo + h * ((G.ant ? .065 : .01) + u * (1 - u) * (2.6 * (u - .5) + (G.ant ? -.34 : .42)))
          p.x = mix(mix(p.x0, ex, s), nx + sn * lungo, rapido)
          p.z = mix(mix(p.z0, ez, s), nz + cs * lungo, rapido)
          const ax = mix(ex, p.x, rapido), az = mix(ez, p.z, rapido)
          const quota = mix(p.y0, suolo(ax, az) - affonda(ax, az), mix(s, 1, rapido))
          p.u = u
          const arco = Math.sin(Math.PI * Math.pow(u, 0.8)); p.alto = a.alza * (stile?.alza ?? 1) * h * arco * (zoppica ? 1.5 : 1) * (i > 1 && a.onde === 1 ? 0.55 : 1) * limita(0.55 + v * 0.25, 0, 1.15)
          p.y = quota + p.alto + affonda(p.x, p.z) * arco * 0.8
        }
      } else { // fermo: si aggiusta una zampa per volta
        const d = Math.hypot(p.x - nx, p.z - nz)
        if (p.su) {
          // Frenata a metà falcata: scendi dalla posa corrente, senza tornare
          // al vecchio punto di stacco né ricominciare a piegare il carpo.
          if (arresto) {
            p.x0 = p.x; p.y0 = p.y; p.z0 = p.z; p.inizio = p.u
          }
          p.u = Math.min(1, p.u + dt / (stile ? limita(.32 * Math.sqrt(h), .14, .34) : .34))
          const inizio = stile ? p.inizio : 0
          const u = p.u === 1 ? 1 : (p.u - inizio) / (1 - inizio)
          // A fine falcata manca il tempo per riportare il piede sotto il
          // corpo. Atterra vicino alla verticale e riassetta poi una zampa
          // alla volta. Se è già fuori portata deve rientrare subito.
          const posa = liscio(.65, .95, inizio) * (1 - liscio(.55, .85, Math.hypot(p.x0 - nx, p.z0 - nz) / h))
          const ex = mix(nx, p.x0, posa), ez = mix(nz, p.z0, posa)
          const s = u * u * (3 - 2 * u), ey = suolo(ex, ez) - affonda(ex, ez)
          p.x = mix(p.x0, ex, s); p.z = mix(p.z0, ez, s)
          p.alto = Math.sin(Math.PI * u) * .07 * h * (1 - inizio)
          p.y = mix(p.y0, ey, s) + p.alto
          if (p.u >= 1) { p.su = false; p.alto = 0; p.tocca = true; toccate |= 1 << i }
        } else if (d > .14 * h && !this.piedi.some((q) => q.su)) {
          p.su = true; p.u = p.inizio = 0; p.x0 = p.x; p.y0 = p.y; p.z0 = p.z
        }
      }
    }
    // il corpo sta sopra le zampe: pendenza lungo e di traverso, più il dondolio dell'andatura
    const xa = x + sn * O.zA * k, za = z + cs * O.zA * k, xp = x + sn * O.zP * k, zp = z + cs * O.zP * k, lx = cs * 0.22 * k, lz = -sn * 0.22 * k
    const ya = suolo(xa, za) - affonda(xa, za), yp = suolo(xp, zp) - affonda(xp, zp), pend = Math.atan2(ya - yp, O.passo * k), lati = Math.atan2(suolo(x + lx, z + lz) - suolo(x - lx, z - lz), 0.44 * k)
    // In discesa il ritardo verticale non deve superare la portata
    // delle zampe corte: risposta in base a quante altezze si coprono.
    const m = this.salta ? 1 : 1 - Math.exp(-dt * (11 + (stile ? Math.min(18, Math.abs(v) / h) : 0))), quota = (ya + yp) / 2
    this.y += (quota - this.y) * (this.salta ? 1 : 1 - Math.exp(-dt * (9 + v * (1.5 + 2.4 * rapido / h)))); this.beccheggio += (pend * 0.86 - this.beccheggio) * m; this.rollio += (lati * (stile?.traverso ?? .35) - this.rollio) * m
    const w = this.fase * Math.PI * 2, fuga = libero ? this.fuga : a.onde === 1 ? 1 : 0
    const balzo = -Math.cos(w + .75), forza = limita(v / 2.2, .35, 1) * moto
    this.volo = fuga * Math.max(0, balzo) * a.su
    this.fx = x; this.fz = z; this.x = x; this.z = z; this.rotta = rotta; this.v = v
    const zop = this.zoppa >= 0 ? Math.max(0, Math.sin((this.fase - a.fasi[this.zoppa]) * Math.PI * 2 + 0.6)) * moto : 0
    const onda = a.su * mix(-Math.cos(2 * w + .4), .62 * balzo + .30, fuga)
    const carico = liscio(.68, 1.32, vr) * sostegno
    const su = h * mix(onda, -.085, carico) * forza - 0.03 * h * zop - this.accucciato * h * 0.30 - this.agguato * h * 0.20
    const p2 = a.becca * mix(Math.sin(2 * w), Math.sin(w + .35), fuga) * forza + (this.zoppa >= 0 ? (this.zoppa < 2 ? -0.05 : 0.05) * zop : 0)
    // da fermo il peso passa piano da una zampa all'altra; al passo il bacino e le spalle vanno sopra la zampa che porta
    const calma = (1 - moto) * (1 - this.accucciato), pesa = calma * (stile?.peso ?? 1) * (0.62 * Math.sin(this.t * 0.31) + 0.38 * Math.sin(this.t * 0.73 + 1.3)), lente = (1 - fuga) * moto * (1 - 0.55 * liscio(1.4, 3.6, v)), sposta = h * (.22 * this.inclina + 0.034 * pesa + 0.022 * Math.sin(w + 0.5) * lente)
    this.serpe = 0.055 * Math.sin(w - 0.4) * lente
    this.scheletro(x + cs * sposta, this.y + su - h * 0.010 * Math.abs(pesa), z - sn * sposta, rotta, this.beccheggio + p2 + this.spinta, this.rollio - this.inclina + 0.030 * Math.sin(w) * lente + 0.030 * pesa, a.schiena * Math.sin(w - 0.55) * forza * fuga, dt)
    this.salta = false; return toccate
  }

  /** Dalle misure di posa alle ossa. y: quota sotto le zampe; becca: naso in su positivo; arco: schiena che si raccoglie (+) o si stende (−). */
  scheletro(x, y, z, rotta, becca, rollio, arco, dt = 0) {
    const { O, R, P, k, S = O.S } = this, r = O.r, t = this.t, sied = this.siede
    // il perno del corpo sta a mezza via fra le spalle e le anche
    const c = Math.cos(becca), s = Math.sin(becca), sn = Math.sin(rotta), cs = Math.cos(rotta), mezzo = (O.zA + O.zP) / 2
    // seduto (lepre, marmotta, lupo che ulula): il bacino scende e il busto si alza
    const b0 = becca + sied * (S.siede ?? 0.5)
    const by = r[1] * k - sied * O.anca * k * (S.siedeGiu ?? 0.45), bz = (r[2] - mezzo) * k, lat = 0
    terna(R, 0, rotta, -b0 - arco * 0.55, rollio)
    const yy = by * c + bz * s, zz = bz * c - by * s * 0.35 + mezzo * k; P[0] = x + sn * zz; P[1] = y + yy; P[2] = z + cs * zz
    const osso = (i, ry, rx, rz) => { const p = PADRE[i] * 9, o = i * 9, q = PADRE[i] * 3; terna(A9, 0, ry, rx, rz); per(R, o, R, p, A9, 0); const dx = (r[i * 3] - r[q]) * k, dy = (r[i * 3 + 1] - r[q + 1]) * k, dz = (r[i * 3 + 2] - r[q + 2]) * k; P[i * 3] = P[q] + R[p] * dx + R[p + 3] * dy + R[p + 6] * dz; P[i * 3 + 1] = P[q + 1] + R[p + 1] * dx + R[p + 4] * dy + R[p + 7] * dz; P[i * 3 + 2] = P[q + 2] + R[p + 2] * dx + R[p + 5] * dy + R[p + 8] * dz }
    // Il ritmo cambia con lo sforzo, ma non la fase già raggiunta a metà respiro.
    if (this.salta) this.respiro = t * 1.6
    this.respiro = (this.respiro + dt * (1.6 + 9 * this.ansima)) % (Math.PI * 2)
    const g = this.piegaS, fiato = Math.sin(this.respiro) * (0.5 + this.ansima)
    const se = this.serpe ?? 0; osso(1, g * 0.4 + se, arco * 0.55 + 0.006 * fiato, 0); osso(2, g * 0.5 + se * 0.8, arco * 0.55, -se * 0.5)
    // collo e testa: brucare, guardare, bilanciare il galoppo
    const B = this.bruca, U = this.ulula, gy = this.gYaw * (1 - .72 * U), gs = this.gSu * (1 - U)
    const onda = this.v > 0.1 ? Math.sin(this.fase * Math.PI * 4 + 0.8) * 0.035 * this.moto : 0, corsa = liscio(2.5, 7, this.v ?? 0) * (S.colloCorsa ?? 0.30)
    const giu = B * (S.brucaCollo ?? 1.05) + this.brucaA * B + corsa - becca * (1 - B) * 0.45 - gs * 0.45 + onda - U * 0.30 - sied * (S.siede ?? 0.5) * 0.25 + this.agguato * 0.40 + this.ringhio * 0.10
    osso(3, gy * 0.34 + g * 0.35 - se * 0.9, giu, 0); osso(4, gy * 0.30 + g * 0.35 - se * 0.6, giu * 0.62 - U * 0.25, 0)
    osso(5, gy * 0.36, -giu * (B > 0.02 ? mix(1.0, S.brucaTesta ?? 0.55, B) : 1.0) - becca * 0.3 * (1 - B) + arco * 0.2 - gs * 0.55 - U * 0.75 + onda * -1.2 + sied * (S.siede ?? 0.5) * 0.95 * (1 - U), gy * 0.10 * (1 - B) + this.inclina * .65)
    // La mandibola del lupo è scolpita aperta. Accompagna tutto l'ululato,
    // anche se il branco è fermo e non c'è ancora l'ordine di mordere.
    const mastica = liscio(.28, .75, B) * (.05 + .05 * Math.sin(t * 9)) + this.rumina * (.055 + .055 * Math.sin(t * 7.4))
    const apertura = Math.min(1, this.bocca + this.ansima * (.38 + .14 * Math.sin(this.respiro - .42)))
    const gola = U * (.92 + .06 * Math.sin(t * 7.3) + .02 * Math.sin(t * 19))
    const mascella = S.chiudi ? S.chiudi + .195 * Math.max(apertura, gola) : -.12 * this.bocca
    osso(6, mastica * .26 + this.rumina * .13 * Math.sin(t * 7.4 + 1.2), mascella + mastica, 0)
    // Battito più rapido in chiusura, intervallo irregolare. Le orecchie si
    // orientano sempre verso il bersaglio, lo scatto muscolare si esaurisce
    // con gradualità anziché passare da fermo a quattordici gradi in un quadro.
    const battito = (t + .25 * Math.sin(t * 1.11) + .34 * Math.sin(t * .48)) % 4.7
    this.strizza = Math.max(liscio(0, .076, battito) * (1 - liscio(.108, .233, battito)), .46 * U, .14 * this.ringhio, .09 * this.agguato)
    const vO = liscio(5, 9, this.v ?? 0) * .5
    for (let i = 0; i < 2; i++) {
      const l = i ? -1 : 1, scatto = liscio(.93, 1, Math.sin(t * .9 + i * 2.1))
      const ascolta = .18 * Math.sin(t * 23 + i) * scatto * (1 - .83 * this.ringhio)
      const richiamo = .25 * U + .75 * this.ringhio + .18 * this.agguato
      osso(7 + i, l * this.orecchie[i] * .9, (S.orecchieSu ?? 0) * (1 - vO * 2) - vO - .10 * Math.abs(this.orecchie[i]) - richiamo, l * (-vO * .3 + ascolta))
    }
    const cW = this.scodinzola, cc = this.coda, frusta = (1 - .85 * Math.max(U, this.agguato, this.ringhio)) * 0.55 * liscio(0.90, 0.98, Math.sin(t * 0.61))
    for (let i = 9; i < 12; i++) {
      const rimbalzo = S.codaCorsa ? .13 * Math.sin(2 * Math.PI * this.fase - (i - 9) * .8) : 0
      osso(i, cW * Math.sin(t * (S.codaFreq ?? 3) - i * 0.6) * 0.5 - g * 0.3 - se * 1.6 + frusta * Math.sin(t * 15 - i * 0.8), cc * (i === 9 ? 0.9 : 0.35) + (S.codaCorsa ?? 0) * vO * ((i === 9 ? 1.4 : 0.2) + rimbalzo), 0)
    }
    osso(30, 0, 0, 0)
    if (this.collo !== 1) for (let i = 3; i < 5; i++) for (let j = 0; j < 3; j++) R[i * 9 + j] *= this.collo // la femmina ha il collo sottile
    const ko = this.corna; for (let j = 270; j < 279; j++) R[j] *= ko
    const gonfia = 1 + 0.017 * fiato; for (let j = 0; j < 3; j++) { R[18 + j] *= gonfia; R[9 + j] *= 1 + 0.013 * fiato; R[12 + j] *= 1 + 0.008 * fiato }
    for (let i = 0; i < 4; i++) this.gamba(i)
    const o = 45, m = O.muso, a = r[15], b = r[16], d = r[17], dx = (m[0] - a) * k, dy = (m[1] - b) * k, dz = (m[2] - d) * k
    this.muso[0] = P[15] + R[o] * dx + R[o + 3] * dy + R[o + 6] * dz; this.muso[1] = P[16] + R[o + 1] * dx + R[o + 4] * dy + R[o + 7] * dz; this.muso[2] = P[17] + R[o + 2] * dx + R[o + 5] * dy + R[o + 8] * dz
  }

  /** La zampa arriva dove deve: tre ossa e il piede, piegate come le piega quell'animale. */
  gamba(i) {
    const { O, R, P, k } = this, G = O.gambe[i], p = this.piedi[i], r = O.r, [o0, o1, o2, o3] = G.ossa, pad = G.ant ? 2 : 0
    // il piede: a terra segue il pendio, in aria pende
    const cs = Math.cos(this.rotta), sn = Math.sin(this.rotta), vola = p.su ? Math.sin(Math.PI * Math.min(1, p.u * 1.15)) * Math.min(1, 0.35 + (this.v ?? 0) * 0.3) : 0, incl = this.beccheggio * 1.05 - vola * (G.ant ? 1.25 : 0.95) - (p.su ? 0 : 0)
    const ci = Math.cos(incl), si = Math.sin(incl), zn = G.zN * k, yn = G.yN * k, nz = zn * ci - yn * si, ny = zn * si + yn * ci, tx = p.x + sn * nz, ty = p.y + ny, tz = p.z + cs * nz
    // la scapola scorre sul torace
    if (G.ant) {
      const sc = G.scapola, q = pad * 9, dx0 = tx - this.x, dz0 = tz - this.z, avanti = (dx0 * sn + dz0 * cs - G.z * k) / (O.anca * k), ry = -limita(avanti * 0.42, -0.32, 0.32)
      terna(A9, 0, 0, ry, 0); per(R, sc * 9, R, q, A9, 0); this.attacca(sc, pad); if (this.agguato > 0.01) P[sc * 3 + 1] += this.agguato * O.anca * k * 0.075 * (p.su ? 1 - 1.4 * Math.sin(Math.PI * p.u) : 1); this.attacca(o0, sc)
    } else this.attacca(o0, pad)
    const ax = P[o0 * 3], ay = P[o0 * 3 + 1], az = P[o0 * 3 + 2]; let ex = tx - ax, ey = ty - ay, ez = tz - az, D = Math.hypot(ex, ey, ez) || 1e-3; const corta = G.riposo * k * (G.ant ? 0.50 : 0.80 - 0.34 * this.accucciato - 0.3 * this.siede); if (p.su && D < corta) { ey -= (corta - D) * 0.8; ex -= sn * (corta - D) * 0.5; ez -= cs * (corta - D) * 0.5; D = Math.hypot(ex, ey, ez) } const [La, Lb, Lc] = G.lung, a = La * k, b = Lb * k, c = Lc * k
    // quanto si chiude il carpo o il garretto
    let f = G.piega; const tirata = limita((D / k - G.riposo) / G.riposo, -0.6, 0.25)
    if (G.ant) f = f * (1 + tirata * 2) + (p.su ? 1.45 * vola : 0) * (O.S.piegaCarpo ?? 1) + Math.max(0, -tirata - 0.12) * 1.2
    else f = f * (1 - tirata * 1.15) 
    f = G.ant ? limita(f, -0.02, 2.3) : limita(f, G.piega < 0 ? -2.4 : 0.1, G.piega < 0 ? -0.1 : 2.4)
    // Se il piede è piantato, apri prima il garretto o il carpo. Accorciare
    // direttamente il vettore fino al piede faceva scivolare la zampa visibile
    // anche se la sua impronta non si muoveva.
    let bc = Math.sqrt(b * b + c * c + 2 * b * c * Math.cos(f))
    if (this.appoggio && !p.su && D > (a + bc) * .998) {
      bc = Math.min(b + c, D / .998 - a)
      f = Math.sign(f) * Math.acos(limita((bc * bc - b * b - c * c) / (2 * b * c), -1, 1))
    }
    const Dm = (a + bc) * 0.998, Dn = Math.abs(a - bc) * 1.02 + 1e-3; if (D > Dm) { const q = Dm / D; ex *= q; ey *= q; ez *= q; D = Dm } else if (D < Dn) { const q = Dn / D; ex *= q; ey *= q; ez *= q; D = Dn }
    // terna del piano della zampa: e1 verso il piede, e2 in avanti, e3 di lato
    const x1 = ex / D, y1 = ey / D, z1 = ez / D; let x2 = sn, y2 = 0, z2 = cs, q = x2 * x1 + z2 * z1; x2 -= x1 * q; y2 -= y1 * q; z2 -= z1 * q; q = 1 / (Math.hypot(x2, y2, z2) || 1); x2 *= q; y2 *= q; z2 *= q
    // davanti il gomito sta indietro, dietro il ginocchio sta avanti
    const verso = G.ant ? -1 : 1, al = Math.acos(limita((a * a + D * D - bc * bc) / (2 * a * D), -1, 1)) * verso, be = Math.acos(limita((bc * bc + D * D - a * a) / (2 * bc * D), -1, 1)) * -verso
    const ga = Math.atan2(c * Math.sin(f), b + c * Math.cos(f)) // fra il secondo osso e la corda
    const an = [al, be + ga, be + ga - f], L3 = this.L
    // f > 0: il terzo osso va indietro rispetto al secondo (carpo); f < 0: va in avanti (garretto)
    for (let j = 0; j < 3; j++) { const s = Math.sin(an[j]), o = Math.cos(an[j]), ux = x1 * o + x2 * s, uy = y1 * o + y2 * s, uz = z1 * o + z2 * s; this.orienta(G.ossa[j], G.T0[j], ux, uy, uz, x1, y1, z1, x2, y2, z2); if (j < 2) this.attacca(G.ossa[j + 1], G.ossa[j]) }
    // il piede
    this.attacca(o3, o2); terna(R, o3 * 9, this.rotta + (G.ant ? 0 : 0), -incl, this.rollio * 0.6)
  }
  /** Gira un osso in modo che punti verso u, col fianco perpendicolare al piano della zampa. */
  orienta(i, T0, ux, uy, uz, x1, y1, z1, x2, y2, z2) {
    let lx = y1 * z2 - z1 * y2, ly = z1 * x2 - x1 * z2, lz = x1 * y2 - y1 * x2; lx = -lx; ly = -ly; lz = -lz
    if (lx * Math.cos(this.rotta) - lz * Math.sin(this.rotta) < 0) { lx = -lx; ly = -ly; lz = -lz }
    const n = 1 / (Math.hypot(lx, ly, lz) || 1); lx *= n; ly *= n; lz *= n
    const fx = ly * uz - lz * uy, fy = lz * ux - lx * uz, fz = lx * uy - ly * ux, R = this.R, o = i * 9 // nuova terna: lato, osso, avanti; R = N · T0ᵀ
    for (let c = 0; c < 3; c++) { const a = T0[c], b = T0[3 + c], d = T0[6 + c]; R[o + c * 3] = lx * a + ux * b + fx * d; R[o + c * 3 + 1] = ly * a + uy * b + fy * d; R[o + c * 3 + 2] = lz * a + uz * b + fz * d }
  }
  attacca(i, q) { const { R, P, k } = this, r = this.O.r, p = q * 9, dx = (r[i * 3] - r[q * 3]) * k, dy = (r[i * 3 + 1] - r[q * 3 + 1]) * k, dz = (r[i * 3 + 2] - r[q * 3 + 2]) * k; P[i * 3] = P[q * 3] + R[p] * dx + R[p + 3] * dy + R[p + 6] * dz; P[i * 3 + 1] = P[q * 3 + 1] + R[p + 1] * dx + R[p + 4] * dy + R[p + 7] * dz; P[i * 3 + 2] = P[q * 3 + 2] + R[p + 2] * dx + R[p + 5] * dy + R[p + 8] * dz }

  /** La campana pende dal punto più basso della cinghia, che segue la pelle del collo (`campanaPesi`: gli stessi pesi). Si scosta dal collo dove questo
   *  le starebbe contro, dondola con `pende` (avanti, di lato) e, quando la bestia è a terra, si corica sulla neve. */
  campana(out, da, ox, oy, oz) {
    const { R, P, k } = this, r = this.O.r, { campana: c, campanaPesi: Q, campanaFuori: f } = this.O.S, w = da + 372; let px = 0, py = 0, pz = 0, nx = 0, ny = 0, nz = 0
    for (const [i, p] of Q) { const o = i * 9, q = i * 3, x = (c[0] - r[q]) * k, y = (c[1] - r[q + 1]) * k, z = (c[2] - r[q + 2]) * k; px += p * (P[q] + R[o] * x + R[o + 3] * y + R[o + 6] * z); py += p * (P[q + 1] + R[o + 1] * x + R[o + 4] * y + R[o + 7] * z); pz += p * (P[q + 2] + R[o + 2] * x + R[o + 5] * y + R[o + 8] * z); nx += p * (R[o + 3] * f[0] + R[o + 6] * f[1]); ny += p * (R[o + 4] * f[0] + R[o + 7] * f[1]); nz += p * (R[o + 5] * f[0] + R[o + 8] * f[1]) }
    const sn = Math.sin(this.rotta), cs = Math.cos(this.rotta), a = this.pende[0], l = this.pende[1]; let dx = -sn * a + cs * l, dy = -1, dz = -cs * a - sn * l // giù, e dove la porta il dondolio
    const m = Math.hypot(nx, nz); if (m > 0.02) { const s = Math.max(0, 0.42 * m - (dx * nx + dz * nz) / m) / m; dx += nx * s; dz += nz * s } // via dalla gola
    if (this.steso) { const su = limita((py - (this.terra ?? this.y) - 0.055 * k) / (0.20 * k), 0, 1), o = Math.sqrt(1 - su * su) / (m || 1); dx = nx * o; dy = -su; dz = nz * o }
    let n = 1 / Math.hypot(dx, dy, dz); dx *= n; dy *= n; dz *= n; let fx = sn, fz = cs, fy = 0; n = fx * dx + fz * dz; fx -= n * dx; fy -= n * dy; fz -= n * dz; n = 1 / (Math.hypot(fx, fy, fz) || 1); fx *= n; fy *= n; fz *= n
    B9[0] = -(dy * fz - dz * fy); B9[1] = -(dz * fx - dx * fz); B9[2] = -(dx * fy - dy * fx); B9[3] = -dx; B9[4] = -dy; B9[5] = -dz; B9[6] = fx; B9[7] = fy; B9[8] = fz
    for (let j = 0; j < 3; j++) { const m0 = B9[j] * k, m1 = B9[3 + j] * k, m2 = B9[6 + j] * k; out[w + j * 4] = m0; out[w + j * 4 + 1] = m1; out[w + j * 4 + 2] = m2; out[w + j * 4 + 3] = (j === 0 ? px - ox : j === 1 ? py - oy : pz - oz) - m0 * c[0] - m1 * c[1] - m2 * c[2] }
  }

  /** Scrive le 32 matrici (3×4, per righe) nella tabella che legge la scheda grafica, a partire da (ox, oy, oz). */
  scrivi(out, da, ox, oy, oz) {
    const { R, P, k } = this, r = this.O.r
    for (let i = 0; i < 31; i++) {
      const o = i * 9, q = i * 3, w = da + i * 12, a = r[q], b = r[q + 1], c = r[q + 2], X = P[q] - ox, Y = P[q + 1] - oy, Z = P[q + 2] - oz
      for (let j = 0; j < 3; j++) { const m0 = R[o + j] * k, m1 = R[o + 3 + j] * k, m2 = R[o + 6 + j] * k; out[w + j * 4] = m0; out[w + j * 4 + 1] = m1; out[w + j * 4 + 2] = m2; out[w + j * 4 + 3] = (j === 0 ? X : j === 1 ? Y : Z) - m0 * a - m1 * b - m2 * c }
    }
    if (this.O.S.campana) return this.campana(out, da, ox, oy, oz)
    const M = this.O.asse; if (!M) return // il labbro di sopra: segue la testa, a riposo copre i denti, nel ringhio si arriccia in su e indietro
    const g = this.ringhio, su = -0.011 + g * (0.0195 + 0.0018 * Math.sin(this.t * 41)), av = -0.006 * g, ly = su * M[2] + av * M[0], lz = su * M[3] + av * M[1], w = da + 372, v = da + 60
    for (let j = 0; j < 12; j++) out[w + j] = out[v + j]
    for (let j = 0; j < 3; j++) out[w + j * 4 + 3] += out[v + j * 4 + 1] * ly + out[v + j * 4 + 2] * lz
  }
}
export { I as OSSO, limita, liscio, giro, NOMI, terna, per }
