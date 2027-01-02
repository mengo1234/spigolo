// Il lancio della palla di neve, come lo fa una persona: ci si gira di fianco col braccio dietro la testa, il piede sinistro fa un passo, poi partono
// una dopo l'altra anche, spalle, gomito e mano; la palla lascia le dita in alto e davanti, e il braccio finisce la corsa sul fianco opposto.
// Solo conti sul fotogramma del corpo (x a destra, y in su, −z avanti). u: secondi dall'inizio; u < 0: la palla è in mano e si aspetta.
import { liscio, misto } from './posa-piedi.js'

/** Il tempo del gesto: punti [secondi veri, secondi con cui sono scritte le strade qui sotto]. Passa per tutti, non torna mai indietro e non ha scalini di velocità. */
export function ritmo(K, u) {
  const n = K.length; if (u <= K[0][0]) return K[0][1]; if (u >= K[n - 1][0]) return K[n - 1][1]
  let i = 0; while (u > K[i + 1][0]) i++; const p = (j) => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]), v = (j) => (j < 1 || j > n - 2 ? p(Math.min(j, n - 2)) : 2 / (1 / p(j - 1) + 1 / p(j)))
  const h = K[i + 1][0] - K[i][0], t = (u - K[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * h * v(i) + (3 * t2 - 2 * t3) * K[i + 1][1] + (t3 - t2) * h * v(i + 1)
}
/** Ci si carica con calma, così il braccio dietro la testa si vede; la frustata resta svelta; il braccio finisce la corsa senza fretta. */
const TEMPO = [[0, 0], [0.42, 0.11], [0.57, 0.23], [1.3, 0.74]], CORTO = 0.74
/** parte: quando la palla lascia la mano; passo: quanto dura e quanto è lungo il passo avanti (secondi, metri); fine: si è tornati fermi. */
export const LANCIO = { carico: 0.42, parte: 0.57, passo: 0.5, lungo: 0.44, fine: 1.3 }
const TIENE = [0.24, 0.16, -0.26], RAD = Math.PI / 180
/** La strada della mano destra: [secondi, x, altezza sul bacino, z]. Il busto va avanti con la mano: se lei non va più in là della spalla il gomito si chiude e pare una spinta. */
const MANO = [[0, ...TIENE], [0.05, 0.42, 0.34, 0.06], [0.11, 0.4, 0.78, 0.4], [0.165, 0.42, 0.86, 0.18], [0.23, 0.18, 0.86, -0.8], [0.28, 0.02, 0.48, -0.98], [0.36, -0.2, 0.06, -0.8], [0.48, -0.27, -0.02, -0.46], [0.74, -0.02, 0.04, -0.2]]
/** Fra un punto e l'altro si passa senza fermarsi: la velocità in ogni punto è quella fra il prima e il dopo. */
export function strada(K, u, out = [0, 0, 0]) {
  const n = K.length; if (u <= K[0][0]) return out[0] = K[0][1], out[1] = K[0][2], out[2] = K[0][3], out; if (u >= K[n - 1][0]) return out[0] = K[n - 1][1], out[1] = K[n - 1][2], out[2] = K[n - 1][3], out
  let i = 0; while (u > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], t = (u - a[0]) / h, p = K[i - 1], q = K[i + 2], t2 = t * t, t3 = t2 * t
  for (let k = 1; k < 4; k++) { const va = p ? (b[k] - p[k]) / (b[0] - p[0]) : 0, vb = q ? (q[k] - a[k]) / (q[0] - a[0]) : 0; out[k - 1] = (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * h * va + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * h * vb } return out
}

const M = [0, 0, 0], G = [0, 0, 0]
/** forza (anche da sola, come numero): 1 lancio lungo, tutto il corpo; 0 due passi più in là, di braccio. largo: quanto ci si carica; stretto: 1 con un muro dietro la spalla, e il braccio non va indietro. */
export function lancia(F, u, O = {}) {
  const { largo = 1, stretto = 0, forza = 1 } = typeof O === 'number' ? { forza: O } : O
  if (u > 0) u = ritmo(TEMPO, u)
  const a = F.a[1]; if (u < 0) { misto(F.m[1], [TIENE[0], a + TIENE[1], TIENE[2]], 1); misto(F.g[1], [0.7, -0.6, 0.3], 1); return 0 }
  const torna = liscio(0.46, CORTO, u), dopo = 1 - liscio(0.33, 0.62, u) /* il busto si raddrizza mentre il braccio sta ancora scendendo */, q = 0.45 + 0.55 * forza, c = liscio(0, 0.1, u) * (1 - liscio(0.11, 0.21, u)) * q * largo * (1 - 0.7 * stretto), anca = liscio(0.1, 0.21, u) * dopo * q, spalla = liscio(0.13, 0.26, u) * dopo * q, via = liscio(0.17, 0.25, u) * dopo, giu = liscio(0.24, 0.42, u) * dopo * q
  // il peso: indietro sul destro, poi tutto sul sinistro che si piega
  F.a[2] += 0.07 * c - 0.13 * anca; F.a[1] -= 0.03 * c + 0.075 * anca + 0.03 * giu; F.a[0] += 0.035 * c - 0.05 * anca
  const base = Math.atan2(F.fr[0], -F.fr[2]), g = base + 0.95 * c - 0.62 * spalla - 0.2 * giu, l = Math.hypot(F.su[1], F.su[2]) || 1, p = Math.atan2(-F.su[2], F.su[1]) - 0.13 * c + 0.24 * via + 0.2 * giu
  F.su[0] += 0.1 * c - 0.17 * via; F.su[1] = l * Math.cos(p); F.su[2] = -l * Math.sin(p); F.fr[0] = Math.sin(g); F.fr[1] = -Math.sin(p); F.fr[2] = -Math.cos(g)
  F.te[1] -= (g - base) / RAD * 0.88; F.te[0] += p / RAD * 0.7 - 6 * c // la testa resta sul bersaglio
  // il piede dietro spinge e si alza sulla punta, poi ripoggia
  const di = F.p[0][2] > F.p[1][2] ? 0 : 1, su = anca * (1 - 0.5 * giu); F.p[di][1] += 0.075 * su; F.p[di][2] -= 0.04 * su; misto(F.sc[di], [di ? -0.2 * su : 0.2 * su, -0.62 * su, -1], 0.9 * su)
  strada(MANO, u, M); for (let k = 0; k < 3; k++) M[k] = TIENE[k] + (M[k] - TIENE[k]) * (0.72 + 0.28 * forza); if (stretto && u < 0.23) { M[0] -= 0.16 * stretto * liscio(0, 0.1, u) * (1 - liscio(0.16, 0.23, u)); M[2] = Math.min(M[2], M[2] - 0.34 * stretto * liscio(0.02, 0.1, u) * (1 - liscio(0.16, 0.23, u))) } M[1] += a; misto(F.m[1], M, liscio(0, 0.03, u) * (1 - liscio(0.56, CORTO, u))); const e = liscio(0.02, 0.1, u) // il gomito: alto e fuori dietro la testa, davanti alla mano nella frustata, poi scende
  G[0] = 0.7 + 0.35 * e - 0.45 * giu; G[1] = -0.6 + 0.5 * e - 0.5 * via - 0.25 * giu; G[2] = 0.3 + 0.1 * c - 0.45 * via; misto(F.g[1], G, 1 - torna)
  // la sinistra mira, poi tira indietro e fa girare le spalle
  misto(F.m[0], [-0.17, a + 0.5, -0.5], liscio(0, 0.09, u) * (1 - liscio(0.13, 0.24, u))); misto(F.m[0], [-0.52, a + 0.14, 0.2], spalla * 0.95); misto(F.m[0], [-0.56, a + 0.3, -0.16], liscio(0.24, 0.36, u) * (1 - torna)); /* poi torna avanti a tenere l'equilibrio: fermo sul fianco sembrava incollato */ misto(F.g[0], [-0.8, -0.35, 0.5], c); misto(F.g[0], [-0.35, -0.9, 0.3], spalla)
  return via
}
