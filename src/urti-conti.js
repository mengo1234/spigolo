// I conti degli urti, senza grafica: chi colpisce, che cosa, quanto forte, e che cosa succede. Si provano a tavolino con `node prove/urti.mjs`.
// Tutto parte dall'energia: metà della massa per la velocità al quadrato. A 10 km/h uno sciatore ne porta 330 joule, a 30 tremila, a 60 dodicimila.
const limita = (v, a, b) => Math.min(b, Math.max(a, v))
export const SCIATORE = 85
/** Un corpo umano è morbido: chi viene colpito da lui parte alla sua velocità, non di più. */
export const MORBIDO = 0.05

/** Di che cosa è fatto: assorbe = quanta dell'energia che serve a piegarlo o romperlo la perde chi colpisce; molla = quanto rimbalza; attrito sulla neve; torna = quanto della piega si raddrizza. */
export const MATERIE = {
  plastica: { assorbe: 0.12, molla: 0.35, attrito: 0.44, torna: 1, smorza: 3.4 },
  legno: { assorbe: 0.35, molla: 0.22, attrito: 0.55, torna: 0.75, smorza: 5 },
  metallo: { assorbe: 0.45, molla: 0.18, attrito: 0.46, torna: 0.25, smorza: 4 },
  stoffa: { assorbe: 0.1, molla: 0.05, attrito: 0.5, torna: 1, smorza: 6 },
  gomma: { assorbe: 0.2, molla: 0.5, attrito: 0.6, torna: 1, smorza: 5 },
  neve: { assorbe: 0.6, molla: 0.02, attrito: 0.7, torna: 0, smorza: 9 },
  corpo: { assorbe: 0.2, molla: 0.12, attrito: 0.46, torna: 0, smorza: 6 },
  vetro: { assorbe: 0.05, molla: 0.34, attrito: 0.34, torna: 0, smorza: 3 },
  coccio: { assorbe: 0.05, molla: 0.26, attrito: 0.42, torna: 0, smorza: 3 },
  cibo: { assorbe: 0.5, molla: 0.06, attrito: 0.75, torna: 0, smorza: 8 },
}

/** Porte e paline hanno lo snodo e restano piantate (src/palo.js): si sradicano solo in pieno e a velocità da gara, 95 e 40 all'ora. */
/** cede: 'snodo' = il palo di ferro si piega alla base e si corica restando attaccato; solo oltre la terza soglia si strappa via, intero. Chi non ce l'ha si sradica, e oltre la terza si spezza. */
/** Le schede: massa in chili, soglie = i joule oltre cui si piega, cade, si rompe; pezzi = che cosa ne esce quando si rompe. `libero`: non è piantato, scivola e basta. */
export const SCHEDE = {
  palina: { massa: 2.2, soglie: [8, 5200, 14500], materia: 'plastica', pezzi: { tubo: 3 } },
  porta: { massa: 5, soglie: [8, 30000, 60000], materia: 'plastica', pezzi: { tubo: 2 } },
  bollo: { massa: 11, soglie: [60, 1300, 19000], materia: 'metallo', cede: 'snodo', pezzi: {} },
  avviso: { massa: 11, soglie: [60, 1300, 19000], materia: 'metallo', cede: 'snodo', pezzi: {} },
  paloBivio: { massa: 26, soglie: [150, 2600, 9500], materia: 'legno', pezzi: { asse: 5 } },
  'freccia+': { massa: 3, soglie: [1, 2, 9000], materia: 'legno', pezzi: { asse: 3 } },
  'freccia-': { massa: 3, soglie: [1, 2, 9000], materia: 'legno', pezzi: { asse: 3 } },
  insegna: { massa: 38, soglie: [150, 3000, 9000], materia: 'legno', pezzi: { asse: 7 } },
  cartellone: { massa: 60, soglie: [150, 4200, 60000], materia: 'metallo', cede: 'snodo', pezzi: {} },
  striscione: { massa: 16, soglie: [30, 1300, 60000], materia: 'stoffa', pezzi: {} },
  cestino: { massa: 13, soglie: [25, 420, 30000], materia: 'metallo', pezzi: { lamiera: 2 } },
  panchina: { massa: 42, soglie: [150, 1300, 7500], materia: 'legno', pezzi: { asse: 8 } },
  rastrelliera: { massa: 44, soglie: [150, 1900, 30000], materia: 'metallo', pezzi: {} },
  slittino: { massa: 6, soglie: [1, 3, 5200], materia: 'legno', pezzi: { asse: 6 }, libero: true },
  akja: { massa: 26, soglie: [1, 6, 30000], materia: 'plastica', pezzi: {}, libero: true },
  webcam: { massa: 48, soglie: [150, 4200, 60000], materia: 'metallo', cede: 'snodo', pezzi: {} },
  motoslitta: { massa: 260, soglie: [1, 4, 30000], materia: 'metallo', pezzi: { coccio: 5 }, libero: true, perde: 1800 },
  lancia: { massa: 420, soglie: [150, Infinity, Infinity], materia: 'metallo', pezzi: {} },
  ventola: { massa: 780, soglie: [150, Infinity, Infinity], materia: 'metallo', pezzi: {} },
  lanciaNuova: { massa: 440, soglie: [150, Infinity, Infinity], materia: 'metallo', pezzi: {} },
  ventolaNuova: { massa: 820, soglie: [150, Infinity, Infinity], materia: 'metallo', pezzi: {} },
  arco: { massa: 400, soglie: [1, Infinity, Infinity], materia: 'gomma', pezzi: {} },
}
/** Quanto si è larghi quando si va contro qualcosa: spalle, braccia e un po' di manica, perché beccare un palo deve venire facile. Entro il cuore il colpo è pieno. */
export const PRESA = 0.75, LARGO = 0.25, pienezza = (scarto) => Math.sqrt(Math.max(0.05, 1 - (Math.max(0, scarto - 0.35) / 0.42) ** 2))
export const GRADI = ['niente', 'piega', 'cade', 'rompe']

/**
 * Un urto. S: la scheda; v: metri al secondo di chi arriva rispetto alla cosa; pieno: 0 di striscio … 1 in pieno; massa: di chi arriva.
 * Esce: grado 0-3, energia (joule), dopo (velocità che resta a chi colpisce), via (velocità che prende la cosa, se si stacca), persa, piega (radianti).
 */
export function calcola(S, { v, pieno = 1, massa = SCIATORE }) {
  const M = MATERIE[S.materia], vn = Math.max(0, v * pieno), E = 0.5 * massa * vn * vn, [a, b, c] = S.soglie
  const grado = E >= c ? 3 : E >= b ? 2 : E >= a ? 1 : 0
  const spesa = grado === 3 ? c * M.assorbe : grado === 2 ? (S.libero ? 0 : b * M.assorbe) : E * M.assorbe * (grado ? 1 : 0.4) // quello che si mangia la cosa per piegarsi, sradicarsi, spezzarsi
  let n = Math.sqrt(Math.max(0, vn * vn - 2 * Math.min(E, spesa) / massa)), via = 0; const resta = n // quello che avanza dopo averla rotta: con questa velocità la si spinge
  if (grado >= 2) { via = n * (1 + MORBIDO) * massa / (massa + S.massa); n = Math.max(0, n - via * S.massa / massa) } // quantità di moto: quello che prende lei lo perdi tu
  const dopo = Math.sqrt(n * n + Math.max(0, v * v - vn * vn))
  return { grado, energia: E, dopo, via, resta, persa: Math.max(0, vn - n), piega: grado ? Math.min(1.35, 0.1 + 1.05 * Math.sqrt(E / b)) : 0.03 + 0.07 * Math.sqrt(E / a), materia: S.materia }
}

/** Contro una cosa che non si sposta (un tronco grosso): si torna indietro un poco, di striscio si scivola via. */
export function controFermo({ v, pieno }) { const vn = v * pieno, vt = v * Math.sqrt(Math.max(0, 1 - pieno * pieno)); return { vn, vt: vt * (1 - 0.25 * pieno), persa: vn * 1.12, indietro: vn * 0.12 } }

/** Primo contatto del segmento col cerchio dilatato dalle spalle.
 * La normale è quella all'ingresso, indipendente dalla durata del fotogramma.
 * Se il centro è già dentro, separa senza dare impulso a chi si allontana. */
export function toccaCerchio(x0, z0, x, z, px, pz, r) {
  const dx = x - x0, dz = z - z0, ax = x0 - px, az = z0 - pz
  const a = dx * dx + dz * dz, b = dx * ax + dz * az, c = ax * ax + az * az - r * r
  let t = 0
  if (c >= 0) {
    if (b >= 0 || !a) return null
    const delta = b * b - a * c
    if (delta <= 0) return null
    t = c / (Math.sqrt(delta) - b)
    if (t > 1) return null
  } else if (b >= 0 && a + 2 * b + c >= 0) return null
  const rx = ax + t * dx, rz = az + t * dz, l = Math.hypot(rx, rz), L = Math.sqrt(a)
  const nx = l ? rx / l : L ? dx / L : 1, nz = l ? rz / l : L ? dz / L : 0
  return { t, nx, nz, pieno: L ? Math.min(1, Math.max(0, -(dx * nx + dz * nz) / L)) : 0 }
}

export function datiUrto(nx, nz, vx, vz, persa) {
  const l = Math.hypot(nx, nz)
  if (l) { nx /= l; nz /= l }
  else { const v = Math.hypot(vx, vz); nx = v ? -vx / v : 1; nz = v ? -vz / v : 0 }
  return { nx, nz, vx, vz, vn: Math.max(0, -vx * nx - vz * nz), vt: vx * nz - vz * nx, persa }
}

/** Due che si scontrano e hanno tutti e due un peso: quanta velocità passa dall'uno all'altro lungo la linea dell'urto. */
export const scambio = (ma, mb, v, molla = 0.12) => ({ a: v * mb * (1 + molla) / (ma + mb), b: v * ma * (1 + molla) / (ma + mb) })

/** Che cosa sente chi scia, da quanta velocità ha perso di colpo. `aiuto` 0-1: ai principianti si perdona di più. */
export function effetto(persa, aiuto = 0) { const k = 1 + 0.6 * aiuto; return persa < 0.5 * k ? 'niente' : persa < 2.2 * k ? 'sbilancia' : persa < 4.4 * k ? 'gira' : 'lancia' }

/** Quanta neve viene giù da un albero: la parte del carico che si stacca (0-1), dall'energia e dall'altezza. */
export const scarico = (E, alto) => 1 - Math.exp(-E / (26 * alto * alto))

/** Un corpo rigido che tocca la neve: una scatola, col terreno che sotto di lei è un piano. `p` centro, `q` giro [x,y,z,w], `v` e `w` velocità. */
export class Corpo {
  constructor({ p, q = [0, 0, 0, 1], v = [0, 0, 0], w = [0, 0, 0], mezzi, massa = 5, materia = 'legno', aria = 0.05 }) {
    Object.assign(this, { p: [...p], q: [...q], v: [...v], w: [...w], mezzi, massa, aria, m: MATERIE[materia], materia, quieto: 0, dorme: false, botta: 0 })
    const [a, b, c] = mezzi; this.I = [massa * (b * b + c * c) / 3, massa * (a * a + c * c) / 3, massa * (a * a + b * b) / 3].map((i) => Math.max(i, massa * 0.004))
    this.raggio = Math.hypot(a, b, c)
  }
  gira(x, y, z) { const [a, b, c, w] = this.q, i = w * x + b * z - c * y, j = w * y + c * x - a * z, k = w * z + a * y - b * x, l = -a * x - b * y - c * z; return [i * w - l * a - j * c + k * b, j * w - l * b - k * a + i * c, k * w - l * c - i * b + j * a] }
  torna(x, y, z) { const q = this.q; this.q = [-q[0], -q[1], -q[2], q[3]]; const r = this.gira(x, y, z); this.q = q; return r }
  /** L'inverso dell'inerzia applicato a un vettore del mondo. */
  inverso(x, y, z) { const l = this.torna(x, y, z), I = this.I; return this.gira(l[0] / I[0], l[1] / I[1], l[2] / I[2]) }
  /** Una spinta (chili per metri al secondo) in un punto del mondo. */
  spingi(J, x, y, z) { const { p, v, w, massa } = this, a = x - p[0], b = y - p[1], c = z - p[2], r = this.inverso(b * J[2] - c * J[1], c * J[0] - a * J[2], a * J[1] - b * J[0]); for (let i = 0; i < 3; i++) { v[i] += J[i] / massa; w[i] += r[i] } this.dorme = false; this.quieto = 0 }
  /** La velocità di un suo punto. */
  punto(x, y, z) { const { p, v, w } = this, a = x - p[0], b = y - p[1], c = z - p[2]; return [v[0] + w[1] * c - w[2] * b, v[1] + w[2] * a - w[0] * c, v[2] + w[0] * b - w[1] * a] }
  /** Quanto pesa davvero il corpo se lo si spinge in quel punto lungo N (di spigolo gira, e pesa meno): l'inverso, in 1/kg. */
  leggero(P, N) { const r = P.map((q, i) => q - this.p[i]), y = this.inverso(r[1] * N[2] - r[2] * N[1], r[2] * N[0] - r[0] * N[2], r[0] * N[1] - r[1] * N[0]); return 1 / this.massa + (y[1] * r[2] - y[2] * r[1]) * N[0] + (y[2] * r[0] - y[0] * r[2]) * N[1] + (y[0] * r[1] - y[1] * r[0]) * N[2] }
  /**
   * Un contatto vero nel punto P: l'altro va a V e pesa `massa` (Infinity: non si sposta); N va dall'altro verso di me.
   * Si scambia la spinta che serve perché i due punti non si entrino dentro, più l'attrito. Torna la spinta in chili per metri al secondo.
   */
  urta(P, N, V = [0, 0, 0], massa = Infinity, molla = 0.1, attrito = 0.3) {
    const u = this.punto(...P), R = [u[0] - V[0], u[1] - V[1], u[2] - V[2]], un = R[0] * N[0] + R[1] * N[1] + R[2] * N[2]; if (un >= 0) return 0
    const altro = massa === Infinity ? 0 : 1 / massa, j = -(1 + molla) * un / (this.leggero(P, N) + altro), J = N.map((n) => n * j), T = R.map((q, i) => q - un * N[i]), t = Math.hypot(...T)
    if (t > 1e-3) { const D = T.map((q) => q / t), g = Math.min(attrito * j, t / (this.leggero(P, D) + altro)); for (let i = 0; i < 3; i++) J[i] -= D[i] * g }
    this.spingi(J, ...P); return j
  }
  /** Il suo asse lungo, come segmento con uno spessore: serve per gli urti contro tronchi, persone e altri pezzi. */
  asse() { const M = this.mezzi, k = M[0] > M[1] ? (M[0] > M[2] ? 0 : 2) : M[1] > M[2] ? 1 : 2, r = Math.min(Math.max(M[(k + 1) % 3], M[(k + 2) % 3]), M[k]), l = Math.max(0, M[k] - r), a = this.gira(k === 0 ? l : 0, k === 1 ? l : 0, k === 2 ? l : 0); return { r, l, a } }
  /** neve(x, z): quanto è soffice lì, 0 pista battuta … 1 fresca alta; −1 non è neve: legno o pietra, non si affonda e si rimbalza. La neve non fa rimbalzare: si scava, si ammucchia davanti e frena. */
  passo(dt, altezza, neve = null) {
    if (this.dorme) return
    dt = Math.min(dt, 0.05); const e = 0.35, { p, v, w, mezzi, m } = this, h = altezza(p[0], p[2]), gx = (altezza(p[0] + e, p[2]) - altezza(p[0] - e, p[2])) / (2 * e), gz = (altezza(p[0], p[2] + e) - altezza(p[0], p[2] - e)) / (2 * e), L = Math.hypot(gx, 1, gz), N = [-gx / L, 1 / L, -gz / L]
    const n = Math.max(1, Math.ceil(dt / 0.009)), H = dt / n, x0 = p[0], z0 = p[2]; this.botta = 0; let tocca = 0
    const quanta = neve ? neve(p[0], p[2]) : 0, duro = quanta < 0, soffice = Math.max(0, quanta), [M0, M1, M2] = [...mezzi].sort((a, b) => b - a), peso = this.massa * 9.81 / (4 * M0 * M1), posato = duro ? 0 : Math.min(0.75 * (M1 + M2), limita(peso / 45000, 0.004, 0.03) * (1 - soffice) + limita(peso / 4200, 0.03, 0.26) * soffice) // quanto affonda da fermo: il suo peso su quello che poggia
    this.scavo = this.scavo === undefined ? 0 : this.scavo + (posato - this.scavo) * Math.min(1, dt * (0.6 + 0.5 * Math.hypot(v[0], v[2])))
    for (let k = 0; k < n; k++) {
      v[1] -= 9.81 * H; const f = Math.exp(-H * this.aria); for (let i = 0; i < 3; i++) { v[i] *= f; p[i] += v[i] * H; w[i] *= Math.exp(-H * 0.25) }
      const W = Math.hypot(...w); if (W > 28) for (let i = 0; i < 3; i++) w[i] *= 28 / W
      const [a, b, c, d] = this.q, s = H / 2, q = this.q; q[0] = a + s * (w[0] * d + w[1] * c - w[2] * b); q[1] = b + s * (w[1] * d + w[2] * a - w[0] * c); q[2] = c + s * (w[2] * d + w[0] * b - w[1] * a); q[3] = d - s * (w[0] * a + w[1] * b + w[2] * c); const l = Math.hypot(...q); for (let i = 0; i < 4; i++) q[i] /= l
      const giuNeve = this.scavo / N[1], piano = h - giuNeve + gx * (p[0] - x0) + gz * (p[2] - z0); if ((p[1] - piano) * N[1] > this.raggio + 0.02) continue
      let fondo = 0
      for (let i = 0; i < 8; i++) {
        const r = this.angoli ? this.gira(...this.angoli[i]) : this.gira(i & 1 ? mezzi[0] : -mezzi[0], i & 2 ? mezzi[1] : -mezzi[1], i & 4 ? mezzi[2] : -mezzi[2]), y = p[1] + r[1] - (h - giuNeve + gx * (p[0] + r[0] - x0) + gz * (p[2] + r[2] - z0)), giu = -y * N[1]; if (giu < 0) continue
        tocca++; fondo = Math.max(fondo, giu)
        const u = [v[0] + w[1] * r[2] - w[2] * r[1], v[1] + w[2] * r[0] - w[0] * r[2], v[2] + w[0] * r[1] - w[1] * r[0]], un = u[0] * N[0] + u[1] * N[1] + u[2] * N[2]; if (un >= 0) continue
        this.botta = Math.max(this.botta, -un); if (un < -0.8 && !duro) this.scavo = Math.min(posato + 0.03 + 0.22 * soffice, Math.max(this.scavo, posato - un * (0.004 + 0.028 * soffice) * Math.min(1.6, 0.6 + this.massa / 25))) // la botta apre una buca
        const spinta = (D) => { const x = [r[1] * D[2] - r[2] * D[1], r[2] * D[0] - r[0] * D[2], r[0] * D[1] - r[1] * D[0]], y = this.inverso(...x); return 1 / this.massa + (y[1] * r[2] - y[2] * r[1]) * D[0] + (y[2] * r[0] - y[0] * r[2]) * D[1] + (y[0] * r[1] - y[1] * r[0]) * D[2] }
        const j = -(1 + (duro ? (un < -0.5 ? m.molla : 0) : un < -2.2 ? m.molla * 0.3 * (1 - soffice) : 0)) * un / spinta(N), T = [u[0] - un * N[0], u[1] - un * N[1], u[2] - un * N[2]], t = Math.hypot(...T), J = [N[0] * j, N[1] * j, N[2] * j]
        if (t > 1e-3) { const D = T.map((x) => x / t), g = Math.min(m.attrito * j, t / spinta(D)); for (let i = 0; i < 3; i++) J[i] -= D[i] * g }
        const x = this.inverso(r[1] * J[2] - r[2] * J[1], r[2] * J[0] - r[0] * J[2], r[0] * J[1] - r[1] * J[0]); for (let i = 0; i < 3; i++) { v[i] += J[i] / this.massa; w[i] += x[i] }
      }
      if (fondo > 0.012) { const su = (fondo - 0.012) * 0.35; for (let i = 0; i < 3; i++) p[i] += N[i] * su }
      if (tocca && duro) { const f = Math.exp(-H * 1.6), s = Math.hypot(...v), g = s > 1e-4 ? Math.max(0, 1 - 0.5 * H / s) : 0; for (let i = 0; i < 3; i++) { w[i] *= f; v[i] *= g } } else if (tocca) { const scava = this.scavo * 22, f = Math.exp(-H * (1.4 + 0.9 * scava)), s = Math.hypot(...v), g = s > 1e-4 ? Math.max(0, 1 - (0.9 + 0.22 * s) * (1 + scava) * H / s) : 0; for (let i = 0; i < 3; i++) { w[i] *= f; v[i] *= g } } // la neve si scava e frena
      tocca = Math.min(tocca, 1)
    }
    this.aTerra = tocca > 0; const Z = this.posa ??= [p[0], p[1], p[2], [0, 0, 0, 0], 0]; Z[4] += dt // se in mezzo secondo non ha fatto cinque centimetri e non si sta ribaltando piano, dorme
    if (Z[4] > 0.5) { const f = this.aTerra && Math.hypot(p[0] - Z[0], p[1] - Z[1], p[2] - Z[2]) < 0.05 && 1 - Math.abs(Z[3].reduce((s, a, i) => s + a * this.q[i], 0)) < 0.0004; Z[3] = [...this.q]; Z[0] = p[0]; Z[1] = p[1]; Z[2] = p[2]; Z[4] = 0; if (f) { this.dorme = true; v.fill(0); w.fill(0) } }
  }
}

/**
 * Quanto si ammacca, in metri, un materiale preso con quell'energia: la lamiera tiene la forma del colpo; gomma e materassi si schiacciano e tornano
 * (`torna` = quanto in fretta, al secondo); la stoffa si affloscia; legno e plastica dura non si ammaccano: o tengono o si spaccano.
 */
export const AMMACCA = {
  metallo: { quanto: (E) => limita(0.05 + 0.17 * Math.sqrt(E / 8000), 0, 0.24), largo: 0.30, torna: 0 }, gomma: { quanto: (E) => limita(0.05 + 0.2 * Math.sqrt(E / 5000), 0, 0.26), largo: 0.34, torna: 2.6 }, stoffa: { quanto: () => 0.34, largo: 0.95, torna: 0 },
}

/** Una molla che si piega e torna, o resta a metà: angolo `a`, velocità `w`, riposo `resta`. */
export function molla(o, dt, dura = 95, smorza = 3.4) { const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let k = 0; k < n; k++) { o.w += (((o.resta ?? 0) - o.a) * dura - o.w * smorza) * h; o.a = limita(o.a + o.w * h, -1.5, 1.5); if (Math.abs(o.a) >= 1.5) o.w *= -0.2 } return Math.abs(o.w) < 0.02 && Math.abs(o.a - (o.resta ?? 0)) < 0.004 }
