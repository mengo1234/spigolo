// Quanti anni ha un bambino, e quanto è alto. Sta da solo e non importa niente: lo leggono guardaroba, pista e sagome, e passando da visi-bambini.js le importazioni farebbero un giro (visi-forme, visi-di, visi-bambini).
export const lim = (x, a, b) => Math.min(b, Math.max(a, x)), caso = (n, k) => { const x = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }
/** Una riga di numeri per età, e in mezzo si va diritti. */
export const lungo = (T, a) => { let i = 0; while (i < T.length - 2 && a > T[i + 1][0]) i++; const [x, y] = T[i], [u, v] = T[i + 1]; return y + (v - y) * lim((a - x) / (u - x), 0, 1) }
/** Quanti anni ha: quattro gruppi, dai quattro ai quindici. da, a: chi scia in classe non ha quindici anni. */
export function anniDi(seme, tipo = 0, [da, a] = [4, 15.9]) { const x = caso(seme * 3 + tipo, 1), y = caso(seme * 3 + tipo, 2), [m, n] = x < .26 ? [4, 6.9] : x < .60 ? [7, 9.9] : x < .84 ? [10, 12.9] : [13, 15.9], t = m + (n - m) * y; return t < da || t > a ? da + (a - da) * caso(seme * 3 + tipo, 3) : t }
/** Chi scia in pista: sci e mosse sono fatti per quella statura. Vale per il corpo (corpi-pista.js) e per la sagoma lontana (misure-sagome.js). */
export const ANNI_PISTA = [5, 9.6]
/** Il corpo: statura, quanto è da bambino (testa grande, spalle strette: 1 fino agli otto anni) e di quanto cambia da uno all'altro. Mai forme da adulto. */
export const corpoDi = (anni, k = .5) => ({ scala: lungo([[4, .62], [5, .645], [6, .67], [8, .735], [10, .795], [12, .86], [14, .915], [16, .94]], anni) * (.975 + .05 * k), bambino: lungo([[8, 1], [10, .80], [12, .58], [14, .46], [16, .45]], anni) })
