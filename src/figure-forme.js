// Le forme della gente: quanto un capo sta largo sul corpo e che corporatura ha ognuno. Solo misure; le applica src/persone-corpo.js.
// I capi del file sono nati a botte: all'orlo la giacca stava a 9 cm dal bacino davanti e a 6 dietro, larga da qualunque parte la si guardasse. Qui cade dritta dal petto.
/** quota a riposo → [largo, davanti, dietro]: per quanto si moltiplica la distanza dal centro del corpo. Sopra l'ultima e sotto la prima quota vale l'estremo. */
const GIACCA = [[.78, .99, .86, .93], [.85, .98, .845, .905], [.90, .885, .775, .865], [.95, .835, .80, .885], [1.0, .82, .83, .858], [1.05, .885, .853, .853], [1.10, .98, .879, .834], [1.15, 1, .913, .855], [1.20, 1, .95, .897], [1.25, 1, .98, .936], [1.31, 1, 1, 1]]
// Il maglione è più corto e sta più vicino della giacca; la camicia infilata nei calzoni di cuoio segue il petto e la vita.
const MAGLIONE = GIACCA.map(([y, x, a, d]) => [y, x * .97, a * .95, d * .97]), CAMICIA = [[.98, .77, .70, .82], [1.05, .81, .72, .83], [1.085, .85, .735, .82], [1.12, .88, .75, .81], [1.20, .90, .82, .87], [1.25, .935, .88, .92], [1.31, .98, 1, 1], [1.335, 1, 1, 1]]
const LARGHI = {
  giacca: GIACCA, cappuccio: GIACCA, piumino: GIACCA, dotazione: GIACCA, maglione: MAGLIONE, camicia: CAMICIA,
  calzoni: [[.86, 1, 1, 1], [.90, .97, .97, .97], [.925, .93, .80, .92], [.95, .88, .66, .87]],
  cuoio: [[.74, 1, 1, 1], [.80, .985, .92, .98], [.85, .915, .76, .92], [.90, .885, .71, .89], [.96, .86, .70, .895], [1.0, .84, .705, .90], [1.02, .86, .715, .905], [1.04, .88, .73, .915], [1.06, .945, .745, .925]],
}
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
// una tabella al mezzo centimetro, raccordata senza spigoli (Hermite con le pendenze dei vicini)
const PASSO = .005, DA = .74, N = Math.round((1.34 - DA) / PASSO) + 1, TAGLI = {}
for (const [n, T] of Object.entries(LARGHI)) { const t = TAGLI[n] = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const y = DA + i * PASSO; let k = 0; while (k < T.length - 1 && T[k + 1][0] < y) k++; const b = T[k], c = T[Math.min(T.length - 1, k + 1)], a = T[Math.max(0, k - 1)], d = T[Math.min(T.length - 1, k + 2)], h = c[0] - b[0], u = h ? Math.min(1, Math.max(0, (y - b[0]) / h)) : 0, m = (q, w, j) => w[0] === q[0] ? 0 : h * (w[j] - q[j]) / (w[0] - q[0]); for (let j = 1; j < 4; j++) t[i * 3 + j - 1] = h ? (1 + 2 * u) * (1 - u) ** 2 * b[j] + u * (1 - u) ** 2 * m(a, c, j) + u * u * (3 - 2 * u) * c[j] - u * u * (1 - u) * m(b, d, j) : b[j] } }
// Le maniche: a metà avambraccio la giacca era larga 16 cm su un braccio di 9, il doppio del vero. [punto fra spalla e polso, quanto resta del raggio]
const MANICHE = { giacca: [[-.1, .97], [.12, .93], [.35, .84], [.55, .80], [.80, .83], [.93, .90], [1, 1]], piumino: [[-.1, .96], [.12, .92], [.35, .85], [.55, .83], [.80, .86], [.93, .93], [1, 1]], maglione: [[-.1, .97], [.12, .91], [.35, .80], [.55, .79], [.80, .82], [.93, .92], [1, 1]] }; MANICHE.dotazione = MANICHE.cappuccio = MANICHE.giacca; MANICHE.camicia = MANICHE.maglione.map(([t, k]) => [t, k * (t > .05 && t < .95 ? .95 : 1)]); MANICHE.dirndl = [[-.1, .95], [.15, .84], [.45, .84], [.6, .9], [1, 1]]
const SP = [.21, 1.428, -.020], AS = [.378, -.382, .101], LL = AS[0] ** 2 + AS[1] ** 2 + AS[2] ** 2
function manica(p, T) {
  const x = Math.abs(p[0]), s = p[0] < 0 ? -1 : 1, qx = x - SP[0], qy = p[1] - SP[1], qz = p[2] - SP[2], t = (qx * AS[0] + qy * AS[1] + qz * AS[2]) / LL; if (t > 1.02 || p[1] < .9) return
  // il confine col busto segue la cucitura dell'ascella: sopra la spalla entra piano, sotto il braccio non tira il fianco
  const w = S(.150, .235, x + .25 * Math.max(0, p[1] - 1.40)) * S(-.14, .02, t); if (!w) return
  let k = 1; while (k < T.length - 1 && T[k][0] < t) k++; const a = T[k - 1], b = T[k], f = 1 + (a[1] + (b[1] - a[1]) * S(a[0], b[0], t) - 1) * w, q = Math.max(0, t), ax = SP[0] + AS[0] * q, ay = SP[1] + AS[1] * q, az = SP[2] + AS[2] * q
  p[0] = s * (ax + (x - ax) * f); p[1] = ay + (p[1] - ay) * f; p[2] = az + (p[2] - az) * f
}
/** Porta un punto a riposo alla larghezza giusta. Il busto con le tabelle sopra, le maniche attorno al loro asse. */
export function sulCorpo(p, capo) {
  if (capo === 'calze' && p[1] > .50) { const k = 1 - .28 * S(.50, .66, p[1]), ax = Math.sign(p[0]) * .100; p[0] = ax + (p[0] - ax) * k; p[2] = -.012 + (p[2] + .012) * k; return } // sotto il cuoio la calza non deve gonfiare
  if (MANICHE[capo] && Math.abs(p[0]) > .145) manica(p, MANICHE[capo]); const t = TAGLI[capo]; if (!t || p[1] > 1.335) return
  if (capo === 'cuoio' && p[1] < .86) { const k = 1 - .17 * S(.86, .66, p[1]) * S(.03, .10, Math.abs(p[0])), ax = Math.sign(p[0]) * .107; p[0] = ax + (p[0] - ax) * k; p[2] = -.01 + (p[2] + .01) * (1 - .17 * S(.86, .66, p[1])) } // le gambe dei calzoni di cuoio scendono dritte, non a palloncino
  const x = Math.abs(p[0]), y = p[1], br = S(.165, .235, x - Math.min(.20, Math.max(0, 1.30 - y) * .9)); if (br >= 1) return
  const q = Math.min(N - 1.001, Math.max(0, (y - DA) / PASSO)), i = q | 0, f = q - i, v = (j) => t[i * 3 + j] * (1 - f) + t[i * 3 + 3 + j] * f, w = 1 - br
  p[0] *= 1 + (v(0) - 1) * w; const k = p[2] > 0 ? v(1) : v(2), c = S(0, .05, Math.abs(p[2])); p[2] *= 1 + (k - 1) * w * c
}
/** La corporatura di un adulto: vita, fianchi, sedere, petto e pancia da 0 a 1, ognuno per conto suo. d è un dado solo per questo, così il resto della persona non cambia. */
export function corporatura(d, donna, vecchio, dirndl = false) {
  if (donna) {
    const q = vecchio ? d.uno(['morbida', 'morbida', 'media', 'minuta']) : dirndl ? d.uno(['media', 'formosa', 'formosa', 'morbida']) : d.uno(['minuta', 'atletica', 'atletica', 'media', 'media', 'formosa', 'formosa', 'formosa', 'morbida', 'pera'])
    const [petto, vita, fianchi, sedere, robusto] = { minuta: [.08, .42, .05, .18, -.34], atletica: [.28, .38, .16, .55, -.02], media: [.48, .58, .42, .46, .04], formosa: [1, 1, .95, .95, .02], morbida: [.85, .22, .80, .70, .60], pera: [.36, .70, .95, .88, .14] }[q], v = (x, a) => Math.min(1, Math.max(0, x + d.fra(-a, a)))
    return { tipo: q, petto: v(petto, .10), vita: v(vita, .08) * (vecchio ? .55 : 1), fianchi: v(fianchi, .09), sedere: v(sedere, .09), robusto: robusto + d.fra(-.08, .08), pancia: (q === 'morbida' ? d.fra(.15, .4) : 0) + (vecchio ? .12 : 0), cala: vecchio ? 1 : 0, spalle: Math.max(vecchio ? -.28 : -.36, d.fra(-.25, .15) + ({ minuta: -.20, atletica: .55, formosa: -.20, pera: -.25 }[q] ?? 0)), statura: { minuta: .965, atletica: 1.02, morbida: .985 }[q] ?? 1 }
  }
  const q = vecchio ? d.uno(['pancia', 'robusto', 'massiccio', 'asciutto', 'medio']) : d.uno(['asciutto', 'asciutto', 'medio', 'medio', 'medio', 'atletico', 'atletico', 'robusto', 'pancia', 'massiccio'])
  const [robusto, spalle, pancia] = { asciutto: [-.24, -.25, 0], medio: [.06, 0, .05], atletico: [.12, .75, 0], robusto: [.46, .25, .55], pancia: [.12, -.10, .88], massiccio: [.62, .55, .16] }[q]
  const grosso = robusto + d.fra(-.08, .08), largo = spalle + d.fra(-.25, .25)
  return { tipo: q, robusto: grosso, spalle: grosso > .3 ? Math.min(largo, .92 - 1.3 * grosso) : Math.min(largo, .93) /* chi è già grosso di suo non allarga anche le spalle oltre misura */, pancia: Math.max(0, pancia + d.fra(-.12, .15) * (pancia ? 1 : 0)), petto: 0, vita: 0, fianchi: 0, sedere: 0, cala: 0 }
}
/** Le chiome erano una calotta dipinta sul cranio: il volume cresce dietro la fronte e in cima, all'attaccatura resta zero. */
export function chiomaPiena(p, f) {
  const d = (f.bambino ? .5 : f.donna || .25) * (f.volume ?? 1), y = p[1] - 1.70, z = p[2] - .010, r = Math.hypot(p[0], y, z); if (r < .06 || p[1] < 1.60) return
  const su = S(.045, .085, y) * S(.095, .045, z) , dietro = S(.01, -.06, z) * S(-.035, .02, y), h = .0085 * d * Math.min(1, su + .8 * dietro), k = 1 + h / r
  p[0] *= k; p[1] += y * (k - 1); p[2] += z * (k - 1)
}
/** Sotto la maglia l'orecchio si schiaccia sulla tempia, non buca la lana. */
export function orecchieSotto(p, lana, pressione) {
  const x = Math.abs(p[0]), g = (p[2] - .012) / .108, m = .083 * Math.sqrt(1 - Math.min(.45, g * g)); if (x < m || p[1] < 1.59 || p[1] > 1.73) return // il cranio si stringe andando verso la nuca, l'orecchio no
  const a = Math.atan2(x, p[2] - .012), t = lana === 'cappellino' || lana === 'tirolese' ? 0 : Math.max(pressione(lana, a, p[1]), pressione(lana, a, p[1] + .014), lana === 'fascia' || lana === 'norvegese' || lana === 'casco' ? S(1.600, 1.614, p[1]) * S(1.73, 1.71, p[1]) : 0); // un dito sotto l'orlo il lobo è ancora tirato in dentro: se no esce attraverso la lana
   if (t) p[0] = Math.sign(p[0]) * (x + (Math.min(x, m - .0015 + (x - m) * .06) - x) * t)
}
// Il cranio delle due teste e la prima, su cui sono disegnati i berretti (CRANIO in src/berretti.js), dal centro del berretto: fianco, fronte, nuca, cima.
const CRANI = [[.0855, .1075, .1170, .1040], [.0835, .1075, .1040, .1030]], PROVA = [.0855, .1024, .1171, .1040], ARIA = [.0015, .0005, .0010, .0015]
/** Come si calza un berretto su questa testa: scala nei tre versi e quanto va spostato avanti. K è src/persone-corpo.js. */
export function calzaLana(f, K, su) {
  const C = CRANI[f.maestra ? 1 : 0], o = K.scheletro(f), h = K.INDICE.Head * 3, m = f.bambino ? .0040 : 0, q = (x, y, z) => { const p = [x, y, z]; K.deforma(p, f); return p }
  const yc = o[h + 1] + su, zc = o[h + 2] + .010, fianco = q(C[0], 1.706, .008), davanti = q(0, 1.735, .018 + C[1] * .953), dietro = q(0, 1.706, .018 - C[2]), cima = q(0, 1.702 + C[3], .018)
  const a = davanti[2] - zc + ARIA[1] + m, b = zc - dietro[2] + ARIA[2] + m, kz = (a + b) / (PROVA[1] + PROVA[2])
  return { x: (fianco[0] + ARIA[0] + m) / PROVA[0], y: (cima[1] - yc + ARIA[3] + m) / PROVA[3], z: kz, dz: a - PROVA[1] * kz }
}
/** Quanto siede più su chi ha più fianchi e sedere, in metri: il bacino si alza sulla panca e la coda della giacca si allunga uguale, così l'orlo ci arriva ancora. */
export const rialzo = (f) => (f.bambino ? 0 : (f.donna || 0) * (.020 * (f.fianchi || 0) + .007 * (f.sedere || 0)) + .012 * Math.max(0, f.robusto || 0))
