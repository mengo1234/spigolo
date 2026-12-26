// La forma di un cingolo teso fra due ruote, per gatti e motoslitte: quelli fermi e quelli che girano.
const PI = Math.PI
/** I punti di un cingolo teso fra due ruote: [y, z] in senso orario, con la normale. */
export function cingolo(z0, z1, y0, y1, passo) {
  const r = (y1 - y0) / 2, cy = (y0 + y1) / 2, R = r * 0.86, P = [], piano = z1 - z0; let resto = 0
  const giro = [[piano, (s) => [y0, z0 + s, -1, 0]], [PI * r, (s) => { const a = -PI / 2 + s / r; return [cy + Math.sin(a) * r, z1 + Math.cos(a) * R, Math.sin(a), Math.cos(a)] }], [piano, (s) => [y1 - 0.045 * Math.sin(PI * s / piano) - 0.02 * Math.abs(Math.sin(PI * 3 * s / piano)), z1 - s, 1, 0]], [PI * r, (s) => { const a = PI / 2 + s / r; return [cy + Math.sin(a) * r, z0 + Math.cos(a) * R, Math.sin(a), Math.cos(a)] }]]
  for (const [L, f] of giro) { let s = resto; for (; s < L; s += passo) P.push(f(s)); resto = s - L } return P
}
