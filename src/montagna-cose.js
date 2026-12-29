// Le cose di legno e di metallo degli eventi piccoli: slittino, banco da festa, vassoio, bicchiere.
import { anelloDi, asta, bandierina, cuci, di, forma, giro, palla, scatola } from './aereo-materia.js'
const { PI, sin, max } = Math

/** Uno slittino di frassino: pattini curvati col ferro sotto, traverse, assicelle con un po' di neve, la corda per tirarlo. */
export const slitta = forma('slitta', () => {
  const P = [], F2 = '#a8733f'; for (const l of [-1, 1]) {
    const Q = []; for (let i = 0; i <= 12; i++) { const u = i / 12; Q.push([l * (0.26 - 0.03 * max(0, u - 0.7)), 0.045 + 0.26 * max(0, u - 0.66) ** 1.7 / 0.16, -0.55 + 1.24 * u]) } di('legno'); for (let i = 0; i < 12; i++) P.push(asta(Q[i], Q[i + 1], 0.024, F2, 1, 8)); di('zinco'); for (let i = 0; i < 11; i++) P.push(asta([Q[i][0], Q[i][1] - 0.026, Q[i][2]], [Q[i + 1][0], Q[i + 1][1] - 0.026, Q[i + 1][2]], 0.008, '#aeb5ba', 1, 5))
    di('legno'); for (const z of [0.25, -0.35]) P.push(asta([l * 0.26, 0.05, z], [l * 0.23, 0.20, z], 0.018, F2, 1, 8)); di('corda'); P.push(asta([l * 0.25, 0.27, 0.68], [0, 0.17, 0.98], 0.008, '#c23a2e', 1, 6))
  }
  di('legno'); for (const z of [0.25, -0.35]) P.push(scatola(0.52, 0.03, 0.04, F2, [0, 0.185, z])); di('legno', 0.45); for (let i = 0; i < 5; i++) P.push(scatola(0.095, 0.018, 0.98, i % 2 ? '#c08f58' : '#cb9c66', [-0.23 + i * 0.115, 0.21, -0.05], [0, 0, 0], 0.006)); return cuci(P)
})
/** Un banco da festa: assi con la neve sul bordo, cavalletti incrociati, un telo con le bandierine. */
export const banco = forma('banco', () => {
  const P = [], C = ['#c08f58', '#cb9c66', '#b38250']; di('legno', 0.12); for (let i = 0; i < 4; i++) P.push(scatola(1.15 + 0.012 * sin(i * 4), 0.032, 0.126, C[i % 3], [0.005 * sin(i * 7), 0.98, -0.2 + i * 0.133], [0, 0, 0], 0.008))
  di('legno'); for (const x of [-0.48, 0.48]) { P.push(asta([x, -0.12, 0.30], [x, 0.96, -0.12], 0.024, '#8c6238', 1, 10), asta([x, -0.12, -0.30], [x, 0.96, 0.12], 0.024, '#8c6238', 1, 10), scatola(0.05, 0.05, 0.50, '#8c6238', [x, 0.94, 0])) } P.push(asta([-0.48, 0.42, 0], [0.48, 0.42, 0], 0.018, '#8c6238'))
  di('zinco'); for (const x of [-0.42, 0.42]) for (let i = 0; i < 4; i++) P.push(palla(0.007, '#8f959a', [x, 0.997, -0.2 + i * 0.133], [1, 0.4, 1], 8)); di('corda'); for (let i = 0; i < 10; i++) { const y = (u) => 0.93 - 0.22 * u * (1 - u), a = i / 10, b = (i + 1) / 10; P.push(asta([-0.54 + a * 1.08, y(a), 0.272], [-0.54 + b * 1.08, y(b), 0.272], 0.005, '#e6dcc2', 1, 6)) }
  di('tessuto'); for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7; P.push(bandierina(0.17, 0.13, ['#e8762a', '#17606b', '#f0b92f', '#efe6cf'][i % 4], [-0.54 + u * 1.08, 0.93 - 0.22 * u * (1 - u), 0.272], 0, true)) } return cuci(P)
})
export const piatto = forma('piatto', () => { di('alluminio'); const P = [giro([[0.001, 0], [0.20, 0], [0.222, 0.004], [0.236, 0.020], [0.240, 0.020], [0.226, 0.001], [0.205, -0.005], [0.001, -0.005]], '#dfe3e6', [0, 0.006, 0], [0, 0, 0], 44)]; for (const l of [-1, 1]) P.push(anelloDi(0.034, 0.006, '#c9ced4', [l * 0.262, 0.024, 0], [PI / 2, 0, 0], 18)); return cuci(P) })
export const bicchiere = forma('bicchiere', () => { di('liscio'); const P = [giro([[0.001, 0.004], [0.029, 0.004], [0.030, 0.012], [0.036, 0.100], [0.038, 0.102], [0.036, 0.104], [0.033, 0.090]], '#e8762a', [0, 0, 0], [0, 0, 0], 24), giro([[0.001, 0.112], [0.012, 0.113], [0.024, 0.104], [0.034, 0.094]], '#fff4dc', [0, 0, 0], [0, 0, 0], 20), anelloDi(0.022, 0.005, '#f0b92f', [0.036, 0.112, 0], [0, 0.4, 0], 18)]; di('pvc'); P.push(asta([-0.012, 0.09, 0.004], [-0.034, 0.165, 0.012], 0.0028, '#c23a2e', 1, 6)); return cuci(P) })
