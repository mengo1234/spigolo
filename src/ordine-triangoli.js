// L'ordine dei triangoli. La scheda tiene a mente gli ultimi vertici che ha calcolato: se il triangolo dopo usa gli stessi, non li rifà. I vestiti della gente hanno un programma dei vertici
// lungo (ossa, pieghe, orli, neve), e coi triangoli in ordine sparso ogni vertice si rifaceva quasi due volte. Qui cambia solo l'ordine: stessi triangoli, stesso verso, stessa immagine.
//   (è il metodo «Tipsify» di Sander, Nehab e Barczak: si gira attorno a un vertice alla volta e poi si passa a un vicino ancora caldo)
export const MEMORIA = 14
/** Quanti vertici si calcolano per triangolo con quest'ordine: 3 = nessuno riusato, attorno a 0,6 = meglio di così non si può. */
export function rifatti(I, da = 0, m = I.length, k = MEMORIA) { const t = new Map(); let ora = 0, n = 0; for (let i = da; i < da + m; i++) { const v = I[i]; if (!(ora - (t.get(v) ?? -1e9) < k)) { t.set(v, ora++); n++ } } return n / (m / 3) }
/** I: indici; da, m: il pezzo; n: quanti vertici ha (gli indici del pezzo vanno da 0 a n-1). Torna gli indici nuovi. I triangoli ridotti a niente si buttano. */
export function ordina(I, da, m, n, k = MEMORIA) {
  const vivi = new Uint32Array(n), T = new Uint32Array(m); let q = 0
  for (let i = da; i < da + m; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; if (a === b || b === c || a === c) continue; T[q++] = a; T[q++] = b; T[q++] = c; vivi[a]++; vivi[b]++; vivi[c]++ }
  const dove = new Uint32Array(n + 1); for (let v = 0; v < n; v++) dove[v + 1] = dove[v] + vivi[v]
  const chi = new Uint32Array(q), pos = dove.slice(0, n), fatto = new Uint8Array(q / 3), quando = new Int32Array(n), pila = new Uint32Array(q); let alto = 0, ora = k + 1, giro = 0, o = 0; const out = new Uint32Array(q)
  for (let i = 0; i < q; i++) chi[pos[T[i]]++] = (i / 3) | 0
  let v = q ? T[0] : -1; const vicini = []
  while (v >= 0) {
    vicini.length = 0
    for (let j = dove[v]; j < dove[v + 1]; j++) { const t = chi[j]; if (fatto[t]) continue; fatto[t] = 1; for (let a = 0; a < 3; a++) { const w = T[t * 3 + a]; out[o++] = w; pila[alto++] = w; vicini.push(w); vivi[w]--; if (ora - quando[w] > k) quando[w] = ora++ } }
    let meglio = -1, voto = -1; for (const w of vicini) if (vivi[w] > 0) { const p = ora - quando[w] + 2 * vivi[w] <= k ? ora - quando[w] : 0; if (p > voto) { voto = p; meglio = w } }
    if (meglio < 0) { while (alto) { const w = pila[--alto]; if (vivi[w] > 0) { meglio = w; break } } while (meglio < 0 && giro < n) { if (vivi[giro] > 0) meglio = giro; giro++ } }
    v = meglio
  }
  return out
}
const pronti = new WeakMap()
/** Un capo (i, i0, m, n …) coi triangoli in ordine. Il conto si fa una volta sola per capo. */
export function inOrdine(z) {
  if (!z.m) return z; let q = pronti.get(z.i); if (!q) pronti.set(z.i, (q = new Map())); let I = q.get(z.i0); if (!I) q.set(z.i0, (I = ordina(z.i, z.i0, z.m, z.n))); return { ...z, i: I, i0: 0, m: I.length }
}
/** Via i triangoli ridotti a niente (quello che sta sotto la giacca): i loro vertici non si calcolano più. */
export function senzaNiente(I) { let q = 0; for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; if (a === b || b === c || a === c) continue; I[q++] = a; I[q++] = b; I[q++] = c } return q === I.length ? I : I.slice(0, q) }
