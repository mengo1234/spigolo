// Fra una lettura del corpo e la successiva lo schermo disegna due o quattro volte: si passa dall'una all'altra senza scalini.
/** a si avvicina a b della parte k, in tutte le misure. */
export function morbida(a, b, k) {
  if (!a) return structuredClone(b)
  for (const q in b) { if (typeof b[q] === 'number' && typeof a[q] === 'number') a[q] += (b[q] - a[q]) * k; else if (q === 'braccia') { for (const z in b.braccia) for (let i = 0; i < 3; i++) a.braccia[z][i] += (b.braccia[z][i] - a.braccia[z][i]) * k } else a[q] = b[q] }
  return a
}
export const quanto = (dt) => 1 - Math.exp(-dt * 50)
