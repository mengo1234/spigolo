// Salire sul gatto delle nevi e scenderne, come lo farebbe un corpo vero: fin lì coi propri passi, le mani sulla pedana, un piede sulla ruota, su; la maniglia, la portiera,
// un piede oltre la soglia, chini sotto il tetto, seduti, la portiera che si chiude tirandola. Solo conti: dato il tempo dice dove stanno mani, piedi, bacino e portiera.
// Niente si accumula, quindi si può tornare indietro in ogni momento: scendere è la stessa strada all'incontrario. Si prova con prove/salita-gatto.mjs; in scena la mette salita-viva.js.
// Coordinate «di fianco», come in furto-auto.js: o metri verso l'esterno dal centro del gatto, y dal suolo, z verso il muso; ψ 0 guarda il muso, + si gira verso l'esterno.
import { addosso, ammorbidisci, busto, corona, liscio, piede, pista, risolvi } from './furto-auto.js'

const R = Math.PI / 180, limita = (v, a, b) => Math.min(b, Math.max(a, v)), tra = (a, b, k) => a + (b - a) * k
/** La portiera: cerniera davanti, soglia, bordi; `maniglia` è il tubo verticale in fondo. Le stesse misure servono al taglio della lamiera (portiere-gatto.js). */
export const PORTA = { o: 1.02, h: 0.68, soglia: 1.40, cima: 2.66, lunga: 0.75, aperta: 84 * R, maniglia: { r: 0.67, y: 1.90, fuori: 0.035 }, traversa: { r: 0.28, y: 1.93, fuori: -0.06 } }
export const DOVE = { terra: [2.50, -0.42], pedana: 1.135, ruota: [2.13, 0.63, -0.5], bordo: [1.93, 1.19], piano: 1.215, siede: [0, 1.625, 0.62], volante: { o: 0.10, y: 1.90, z: 1.10, r: 0.155, pende: 1.0 }, leva: [-0.385, 1.885, 0.96], largo: 2.9, stretto: 1.9, zona: 3.9, giro: [-4.9, 5.2] /* per girargli attorno */ }
export const suPorta = (a, r, y, fuori = 0) => [PORTA.o + r * Math.sin(a) + fuori * Math.cos(a) - (y - 1.5) * 0.11 * Math.cos(a), y, PORTA.h - r * Math.cos(a) + fuori * Math.sin(a)]

/** Un viaggio: da dove si è [o, z, ψ] fino alla portiera, con passi lunghi quanto serve. `terra(o, z)`: la neve, vista dal gatto. Se si è dall'altra parte (o < 0) si gira attorno. */
export function viaggio([o, z, psi], terra = () => 0, caso = 0.5, D = DOVE) {
  const fine = [D.terra[0], D.terra[1] + (caso - 0.5) * 0.08], P = [[o, z]]; if (o < D.stretto) { if (o < 0 && Math.abs(z) < D.zona) { const zz = z < 0.4 ? D.giro[0] : D.giro[1]; P.push([-D.largo, zz], [D.largo, zz]) } else P.push([D.largo, z]) } P.push(fine)
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const lunga = L.at(-1), n = lunga < 0.12 ? 0 : Math.max(1, Math.round(lunga / 0.66)), punto = (s) => { let i = 1; while (i < P.length - 1 && s > L[i]) i++; const k = limita((s - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1); return [tra(P[i - 1][0], P[i][0], k), tra(P[i - 1][1], P[i][1], k), Math.atan2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / R] }
  // i piedi: [istante in cui arriva, posto, verso]; il sinistro è 0
  const dritto = (a, v) => { while (a - v > 180) a -= 360; while (a - v < -180) a += 360; return a }, metti = (x, q, a, i) => { const l = i ? -0.11 : 0.11, c = Math.cos(a * R), s = Math.sin(a * R), X = x + l * c, Z = q - l * s; return [X, terra(X, Z), Z, a] }
  const passi = [[], []], RITMO = 0.43, DURA = 0.60; let verso = psi; for (const i of [0, 1]) passi[i].push({ t: 0, a: metti(o, z, psi, i) })
  let t = 0.05, i = caso > 0.5 ? 1 : 0; const arrivo = dritto(-90, psi)
  for (let k = 1; k <= n + 1; k++, i = 1 - i) { const s = Math.min(lunga, lunga * (k - 0.5) / Math.max(1, n)), [x, q, a] = punto(s), resta = (lunga - s) / 0.9; verso = dritto(a, verso); const v = tra(dritto(-90, verso), verso, limita(resta, 0, 1) * (lunga > 0.5 ? 1 : 0)); if (n) { passi[i].push({ da: t, t: t + DURA, a: metti(k > n ? fine[0] : x, k > n ? fine[1] : q, v, i) }); t += RITMO } }
  if (n) { const a = dritto(-90, verso); for (let k = 0; k < 2; k++, i = 1 - i) { const d = metti(...fine, a, i), u = passi[i].at(-1).a; if (Math.hypot(u[0] - d[0], u[2] - d[2]) > 0.04 || Math.abs(u[3] - a) > 4) { passi[i].push({ da: Math.max(t, passi[i].at(-1).t + 0.02), t: Math.max(t, passi[i].at(-1).t + 0.02) + 0.46, a: d }); t += 0.4 } } }
  const dura = Math.max(...passi.map((q) => q.at(-1).t), 0.02), gira = (passi[0].at(-1).a[3] + 90); void arrivo
  return { passi, dura, giri: Math.round(gira / 360) * 360, suolo: terra(...fine), fine, terra }
}
/** Le fasi, dopo il cammino. `sci`: bisogna prima posarli sulla pedana. */
export function tempi(V) { const T = { cammina: V.dura }; let t = V.dura; const f = (n, d) => { T[n] = t += d }; f('posa', V.sci ? 0.92 : 0); f('appoggia', 0.35); f('ruota', 0.50); f('pedana', 0.98); f('ritto', 0.80); f('maniglia', 0.42); f('apre', 0.95); f('soglia', 0.80); f('dentro', 0.70); f('gira', 0.62); f('siede', 0.90); f('chiude', 0.50); f('mani', 0.60); T.tutto = t; return T }
/** Quanto è aperta la portiera: la tira la mano fino a metà corsa, poi va da sola contro il fermo; da dentro la si tira a sé. */
export const porta = (t, T) => pista([[0, 0], [T.maniglia, 0], [T.maniglia + 0.42, 34 * R], [T.apre - 0.08, PORTA.aperta], [T.gira - 0.14, PORTA.aperta], [T.gira + 0.28, 46 * R], [T.siede - 0.1, 20 * R], [T.chiude - 0.08, 0]], t)[0]

const lungo = (P) => [[0, P[0].t, ...P[0].a], ...P.slice(1).map((q) => [q.da, q.t, ...q.a])]
/** Il piede di `piede()` ha gli appoggi come [da, a, …]: qui ogni appoggio comincia quando il piede è arrivato e finisce quando riparte. */
export function appoggi(P) { const L = lungo(P); return L.map((q, i) => [i ? q[1] : 0, L[i + 1]?.[0] ?? 1e9, ...q.slice(2)]) }

/** Tutto al tempo t: { porta, p, psi, lean, fianco, B, piedi, mani, guarda }. */
export function scena(t, V, off = null, T = V.T ??= tempi(V)) {
  const g = V.giri, [fo, fz] = V.fine, s0 = V.suolo, W = DOVE.volante, a = porta(t, T), ped = DOVE.pedana, S = DOVE.siede
  // i piedi: quelli del cammino, poi la ruota, la pedana, la soglia, il pavimento
  const P = [V.passi[0].slice(), V.passi[1].slice()], A = P.map(appoggi), via = (i, da, arriva, o, y, z, psi, alto) => { const L = A[i], u = L.at(-1); u[1] = Math.min(u[1], da); L.push([arriva, 1e9, o, y, z, psi + g, alto]) }
  via(1, T.appoggia - 0.12, T.ruota, ...DOVE.ruota, -90, 0.10); via(0, T.ruota + 0.34 + limita(s0 * 0.7, -0.24, 0.1), T.pedana, 1.74, ped, -0.24, -88, 0.13); via(1, T.pedana + 0.22, T.ritto, 1.62, ped, -0.52, -84, 0.12)
  via(0, T.apre - 0.30, T.apre + 0.14, 1.46, ped, 0.12, -74, 0.06); via(1, T.apre + 0.10, T.soglia - 0.12, 1.34, ped, 0.02, -62, 0.06); via(0, T.soglia - 0.16, T.soglia + 0.14, 1.33, ped, 0.36, -56, 0.05)
  via(1, T.soglia + 0.10, T.dentro - 0.04, 0.66, DOVE.piano, 0.50, -34, 0.40); via(0, T.dentro, T.gira - 0.06, 0.62, DOVE.piano, 0.90, -6, 0.46); via(1, T.gira - 0.10, T.siede - 0.14, -0.10, DOVE.piano, 1.05, -4, 0.10); via(0, T.siede - 0.24, T.chiude - 0.1, 0.11, DOVE.piano, 1.05, 6, 0.08)
  const piedi = [piede(A[0], t, 0.085), piede(A[1], t, 0.085)]
  // il bacino: camminando sta sopra i due piedi, poi segue la strada
  const K = [[T.cammina, fo, s0 + 0.93, fz, -90, 4, 0]]; if (T.posa > T.cammina) K.push([T.cammina + 0.4, fo - 0.20, s0 + 0.86, fz + 0.06, -84, 32, 4], [T.posa, fo - 0.10, s0 + 0.91, fz + 0.02, -88, 14, 0])
  K.push([T.appoggia, fo - 0.06, s0 + 0.90, fz, -90, 30, 0], [T.ruota, fo - 0.10, s0 + 0.95, fz - 0.03, -90, 32, 0], [T.ruota + 0.72, 2.12, 1.46, -0.42, -89, 38, 0], [T.pedana, 2.02, 1.60, -0.36, -88, 40, 0], [T.ritto - 0.05, 1.72, 2.00, -0.38, -84, 16, 0], [T.maniglia, 1.56, 2.02, -0.32, -72, 20, 0]
    , [T.maniglia + 0.42, 1.60, 2.03, -0.34, -66, 12, 0], [T.apre, 1.54, 2.04, -0.14, -72, 8, 0], [T.soglia, 1.34, 2.00, 0.18, -66, 16, 0], [T.soglia + 0.36, 1.12, 1.94, 0.30, -58, 46, 0], [T.dentro, 0.76, 1.85, 0.46, -44, 54, 0], [T.gira - 0.14, 0.62, 1.88, 0.68, -14, 42, 16], [T.gira + 0.12, 0.58, 1.89, 0.74, -6, 38, 20], [T.siede - 0.28, 0.24, 1.84, 0.80, 4, 28, 20], [T.siede, 0.17, 1.66, 0.68, 14, 12, 22], [T.chiude, 0.13, 1.64, 0.65, 10, 4, 17], [T.tutto, ...S, 0, -5, 0])
  let q; if (t < T.cammina) { const [x, y] = piedi, k = liscio(0, 0.25, t) * (1 - liscio(T.cammina - 0.3, T.cammina, t)), h = (V.terra(x.p[0], x.p[2]) + V.terra(y.p[0], y.p[2])) / 2; q = [(x.p[0] + y.p[0]) / 2, h + 0.93 - 0.035 * k, (x.p[2] + y.p[2]) / 2, (x.psi + y.psi) / 2, 4 + 3 * k, 0] } else { q = pista(K, t); q[3] += g }
  if (V.off && t > V.da) { const w = V.off(t - V.da); for (let k = 0; k < 3; k++) q[k] += w[k] } else if (off) for (let k = 0; k < 3; k++) q[k] += off[k]
  const b = { p: q.slice(0, 3), psi: q[3], lean: q[4], fianco: q[5], piedi, porta: a }, B = b.B = busto(b), M = PORTA.maniglia, X = PORTA.traversa
  // le mani. 0 la sinistra (verso il muso), 1 la destra
  const passo = t < T.cammina ? liscio(0, 0.3, t) * (1 - liscio(T.cammina - 0.4, T.cammina, t)) : 0, lib = (i) => addosso(b, B, (i ? -1 : 1) * 0.27, -0.02 + 0.05 * passo, 0.07 + passo * limita(-((piedi[i].p[0] - b.p[0]) * B.fr[0] + (piedi[i].p[2] - b.p[2]) * B.fr[2]), -0.3, 0.3) * 0.7)
  const mano = (i, L) => { let p = lib(i), k = 0, dove = ''; for (const [da, pieno, fino, molla, x, nome] of L) { const w = liscio(da, pieno, t) * (1 - liscio(fino, molla, t)); if (w > 0) { p = p.map((n, j) => tra(n, x[j], w)); if (w > 0.999) { k = 1; dove = nome } else k = Math.max(k, w * 0.99) } } return { p, k, dove } }
  const bordo = (z) => [DOVE.bordo[0], DOVE.bordo[1], z], man = suPorta(a, M.r, M.y, M.fuori), dentro = suPorta(a, X.r, X.y, X.fuori), sci = [1.96, 1.27, 0.12], montante = [0.96, 2.02, -0.06]
  const LS = [], LD = []; if (T.posa > T.cammina) LS.push([T.cammina - 0.1, T.cammina + 0.38, T.posa - 0.25, T.posa + 0.28, sci, 'sci'])
  LS.push([T.posa + 0.02, T.appoggia, T.ruota + 0.45, T.pedana + 0.15, bordo(-0.06), 'bordo'], [T.ritto - 0.15, T.maniglia - 0.04, T.maniglia + 0.46, T.maniglia + 0.80, man, 'maniglia'], [T.dentro - 0.10, T.gira - 0.16, T.chiude - 0.03, T.chiude + 0.50, dentro, 'porta'], [T.chiude - 0.02, T.tutto - 0.03, 1e9, 2e9, corona(W, 74 * R, 0), 'volante'])
  LD.push([T.posa + 0.06, T.appoggia, T.pedana - 0.10, T.ritto - 0.25, bordo(-0.78), 'bordo'], [T.soglia - 0.25, T.soglia + 0.08, T.dentro - 0.34, T.gira - 0.20, montante, 'montante'], [T.siede - 0.1, T.siede + 0.3, 1e9, 2e9, DOVE.leva, 'leva'])
  b.mani = [mano(0, LS), mano(1, LD)]; risolvi(b); b.guarda = t < T.posa ? [1.4, 1.5, 0] : t < T.pedana ? [1.5, 1.3, -0.3] : t < T.apre ? man : t < T.dentro ? [0.5, 1.4, 0.6] : t < T.siede ? [0.1, 1.7, 1.0] : t < T.chiude ? dentro : [-0.1, 2.1, 5]; return b
}

/** Il bacino che segue mani e piedi senza scatti: i conti si fanno a bocconi mentre si cammina (`for (const _ of liscia(V))`), e `scena` da lì in poi li usa. */
export function* liscia(V) { const T = V.T ??= tempi(V), da = Math.max(0, T.cammina - 0.1), off = yield* ammorbidisci((u, o) => scena(da + u, V, o), T.tutto - da); V.da = da; V.off = off }

/** Il tempo che passa: ci si può ripensare quando si vuole, e il verso cambia senza strappi. s: { t, v, verso (1 su, −1 giù), svelto, aspetta, esito }. */
export function avanza(s, dt, T) {
  if (s.esito) return s; const vuole = s.aspetta ? 0 : s.verso * (s.svelto ? 1.4 : 1); s.v += limita(vuole - s.v, -dt * 5, dt * 5); s.t = limita(s.t + dt * s.v, 0, T.tutto)
  if (s.verso > 0 && s.t >= T.tutto - 1e-6) s.esito = 'dentro'; else if (s.verso < 0 && s.t <= (s.terra ?? 0) + 1e-6) s.esito = 'fuori'; return s
}
/** C'è posto da questa parte? libero(o, z): ci si può stare in piedi; terra(o, z): la neve vista dal gatto. Torna quanto è buono (0 no). */
export function posto(libero, terra) {
  for (const [o, z] of [[2.5, -0.42], [2.75, -0.42], [2.45, 0.1]]) if (!libero(o, z)) return 0
  const h = terra(...DOVE.terra); if (h > 0.62 || h < -0.55) return 0; for (const [o, z] of [[1.5, 0.6], [1.7, 0.6], [1.7, 0.1]]) if (!libero(o, z) || terra(o, z) > 1.3) return 0; return 1 - Math.abs(h) * 0.5
}
