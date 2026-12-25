// La linea di un impianto: dove stanno i piloni e quanto è alta la fune. Le posizioni sono quelle vere (vertici delle linee di
// OpenStreetMap, © collaboratori OSM, ODbL; tabella fatta da strumenti/piloni.py), come frazione della lunghezza da valle a monte.
// Le altezze non sono scritte da nessuna parte: si calcolano, così la gente passa a distanza giusta dalla neve.
export const PILONI = {
  'Racines-Giovo': [0.0414, 0.1395, 0.2684, 0.3567, 0.4475, 0.521, 0.5959, 0.6887, 0.7868, 0.8437, 0.9281, 0.9785],
  Wasserfalleralm: [0.0461, 0.1206, 0.1718, 0.2266, 0.3183, 0.4191, 0.5108, 0.5777, 0.6578, 0.7206, 0.7779, 0.8414, 0.9104, 0.9828],
  Saxner: [0.0575, 0.1526, 0.2496, 0.274, 0.3697, 0.4046, 0.5104, 0.6273, 0.6819, 0.7945, 0.8636, 0.9779],
  'Malga Calice': [0.0911, 0.2186, 0.3746, 0.5393, 0.7108, 0.8101, 0.9651],
  Rinneralm: [0.0137, 0.0884, 0.1819, 0.2801, 0.4336, 0.5204, 0.6452, 0.7789, 0.8727, 0.974],
  Enzian: [0.0198, 0.1057, 0.2282, 0.3705, 0.4844, 0.5531, 0.6485, 0.8495, 0.9448, 0.9719],
  Blosegg: [0.0244, 0.0919, 0.2167, 0.2973, 0.4563, 0.6065, 0.8209, 0.9324],
}
const TESTA = 19 // il sostegno a meno di tanti metri dal capolinea è quello che la stazione disegna già da sé («uscita»)
const PIU_ALTO = 27
/** Di quanto la fune si abbassa in mezzo a una campata. */
export const pancia = (l) => Math.min(5, l * 0.018)
export function quotaFune(P, curve, s) {
  let i = 0; while (i < P.length - 2 && s > P[i + 1][0]) i++
  const a = P[i], b = P[i + 1], t = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0])))
  let y = a[1] + (b[1] - a[1]) * t - pancia(b[0] - a[0]) * 4 * t * (1 - t)
  for (const c of [curve?.[i], curve?.[i + 1]]) if (c) { const d = c.w - Math.abs(s - c.s); if (d > 0) y += c.delta * d * d / (4 * c.w) } // sulle rulliere la fune gira tonda, senza spigolo
  return y
}
/** Quanto cambia pendenza la fune su ogni appoggio: da qui la curva sulle rulliere e l'inclinazione delle teste. */
export const curveDi = (P) => P.map((p, i) => {
  if (!i || i === P.length - 1) return null
  const a = P[i - 1], b = P[i + 1], l1 = p[0] - a[0], l2 = b[0] - p[0]
  return { s: p[0], delta: (b[1] - p[1]) / l2 - 4 * pancia(l2) / l2 - (p[1] - a[1]) / l1 - 4 * pancia(l1) / l1, w: Math.min(3.2, l1 / 2, l2 / 2) }
})
/** Gli appoggi della fune [s, quota, vero]. `h0` è la quota della fune in stazione, `suolo(s)` il terreno lungo l'asse. */
export function sostegni(imp, suolo, h0) {
  const { L } = imp, cabine = imp.tipo === 'cabinovia', libero = cabine ? 7.4 : 6.4, fissa = imp.posti <= 2
  const veri = (PILONI[imp.nome] ?? []).map((f) => f * L).filter((s) => s > TESTA && s < L - TESTA)
  const lontano = (s) => Math.min(s, L - s), smorza = (s) => Math.min(1, Math.max(0, (lontano(s) - 9) / 38))
  const posa = (s, vero) => ({ s, g: suolo(s), h: (fissa ? 7.6 : cabine ? 11 : 9.4) * (0.72 + 0.28 * smorza(s)), vero })
  const capo = (s, h) => ({ s, g: suolo(s), h, fermo: true })
  let N = [capo(0, h0), capo(9, h0 + 0.12), ...veri.map((s) => posa(s, true)), capo(L - 9, h0 + 0.12), capo(L, h0)]
  if (!veri.length) for (let s = 68; s < L - 40; s += 68) N.splice(-2, 0, posa(s, false))
  const serve = (s) => h0 - 0.15 + (libero - h0) * smorza(s) // vicino alle stazioni si passa bassi
  for (let giro = 0; giro < 160; giro++) {
    const P = N.map((n) => [n.s, n.g + n.h]); let peggio = 0.05, dove = null
    for (let s = 18; s < L - 18; s += 3) { const v = suolo(s) + serve(s) - quotaFune(P, null, s); if (v > peggio) { peggio = v; dove = s } }
    if (dove === null) break
    let k = 0; while (N[k + 1].s < dove) k++
    const a = N[k], b = N[k + 1], t = (dove - a.s) / (b.s - a.s), va = !a.fermo && a.h < PIU_ALTO, vb = !b.fermo && b.h < PIU_ALTO
    if (va || vb) { // si alzano i due piloni vicini, di più quello che ha il dosso accanto
      const pa = va ? 1 - t : 0, pb = vb ? t : 0, q = pa * pa + pb * pb
      if (q > 0.04) { a.h = Math.min(PIU_ALTO, a.h + Math.min(3, peggio * pa / q)); b.h = Math.min(PIU_ALTO, b.h + Math.min(3, peggio * pb / q)); if (!va) a.h = P[k][1] - a.g; if (!vb) b.h = P[k + 1][1] - b.g; continue }
    }
    N.splice(k + 1, 0, posa(dove, false)) // dove proprio non basta, un sostegno in più (calcolato)
  }
  // nelle conche la fune tirerebbe in su il pilone: dove basta poco si alza lui, altrimenti la passa sotto la rulliera
  for (let giro = 0; giro < 24; giro++) { const c = curveDi(N.map((n) => [n.s, n.g + n.h])); N.forEach((n, i) => { if (!n.fermo && c[i]?.delta > -0.01 && n.h < 17) n.h += 0.4 }) }
  // sull'uscio delle stazioni non si aggiungono sostegni: si alza il pilone più vicino finché gli sci di chi passa restano fuori dalla neve
  for (const [da, a, n] of [[9, 18, N[2]], [L - 18, L - 9, N.at(-3)]]) for (let giro = 0; giro < 60 && !n.fermo && n.h < PIU_ALTO; giro++) {
    const P = N.map((q) => [q.s, q.g + q.h]); let manca = 0
    for (let s = da; s <= a; s += 1.5) manca = Math.max(manca, suolo(s) + h0 + 0.03 - quotaFune(P, curveDi(P), s))
    if (manca < 0.02) break; n.h += 0.25
  }
  const P = N.map((n) => [n.s, n.g + n.h])
  return { P, curve: curveDi(P), veri: N.filter((n) => n.vero).length, calcolati: N.filter((n) => !n.fermo && !n.vero).length, altezze: N.filter((n) => !n.fermo).map((n) => +n.h.toFixed(1)) }
}
