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

// ───── Il corpo intero visto da qualche metro
// Un corpo da vicino ha oltre centomila triangoli; a quindici metri è alto duecento punti dello schermo, e se ne disegnavano decine per punto. Qui dagli stessi vertici si ricavano elenchi di triangoli più corti,
// ognuno con un errore garantito in millimetri, e a ogni quadro si usa il più corto che sbaglia meno di un quarto di punto dello schermo. A schermi più fitti o avvicinandosi torna da solo quello pieno.
// La riduzione è di meshoptimizer (MIT, Arseny Kapoulkine), che sta dentro three.js. La fa il sarto, una volta sola per capo.
export const FASCE_MM = [0.8, 1.6, 3], OMBRA_MM = 5, QUARTO = 0.25, VISTA = { alto: 1440, piene: false } // alto: i punti dello schermo in altezza (li scrive scena.js); piene: per le prove
let M = null
export async function raffina() { if (!M) { const m = (await import('three/examples/jsm/libs/meshopt_simplifier.module.js')).MeshoptSimplifier; await m.ready; M = m } }
export const raffinato = () => !!M
/** z: un capo già in ordine; P: posizioni in metri, A: normale e posto sulla stoffa, 5 numeri a vertice. Torna un elenco di triangoli per ogni fascia. */
const brevi = new WeakMap()
export function semplici(z, dati, stretto = 1) { // stretto: quota dell'errore concesso (le ciocche sono strisce sottili: con tutto l'errore si assottigliano)
  let q = brevi.get(z.i); if (q) return q; const { P, A } = dati(), scala = M.getScale(P, 3); let I = z.i instanceof Uint32Array ? z.i : Uint32Array.from(z.i); q = []
  for (const mm of FASCE_MM) { const [r] = M.simplifyWithAttributes(z.i, P, 3, A, 5, [0.3, 0.3, 0.3, 0.5, 0.5], z.fermi ?? null, 0, mm * stretto / 1000 / scala, []); if (r.length < I.length) I = ordina(r, 0, r.length, z.n); q.push(I) }
  // l'ultimo elenco è solo per l'ombra: normali e stoffa non contano, conta la sagoma
  { const e = OMBRA_MM * stretto / 1000 / scala, [r] = z.fermi ? M.simplifyWithAttributes(I, P, 3, A, 5, [0, 0, 0, 0, 0], z.fermi, 0, e, []) : M.simplify(I, P, 3, 0, e, []); q.push(r.length < I.length ? ordina(r, 0, r.length, z.n) : I) }
  brevi.set(z.i, q); return q
}
const FASCE = new WeakMap()
/** Con la testa da vicino (visi-vicini.js) il viso cucito nel corpo non si disegna; nell'ombra resta. Torna falso se questo corpo non sa farlo. */
export function senzaViso(g, si) { const f = FASCE.get(g); if (!f || !f[0][3]) return false; f.senza = si; mostra(g, f, corrente(g, f)); return true }
/** Lo stesso per i capelli cuciti, che stanno in testa a ogni elenco (il quinto numero dice quanti sono): con la chioma da vicino (chiome-vicine.js) si comincia dopo di loro. Il viso e i capelli si spengono ognuno per conto suo. */
export function senzaChioma(g, si) { const f = FASCE.get(g); if (!f || !f[0][4]) return false; if (!!f.rasa !== si) { const k = corrente(g, f); f.rasa = si; mostra(g, f, k) } return true }
const corrente = (g, f) => { let k = 0; for (let i = 1; i < f.length; i++) if (g.drawRange.start >= f[i][0]) k = i; return k }
const mostra = (g, f, k) => { const via = f.rasa ? f[k][4] || 0 : 0, da = f[k][0] + via, n = (f.senza ? f[k][3] : f[k][1]) - via; if (g.drawRange.start !== da || g.drawRange.count !== n) g.setDrawRange(da, n) }
/** f: [[da, quanti indici, millimetri], …], la prima è quella piena. Non sta in userData: chi copia la geometria per tagliarla non se la porta dietro. */
export function conFasce(g, f) { if (f?.length > 1 || f?.[0]?.[3]) { FASCE.set(g, f); g.setDrawRange(f[0][0], f[0][1]) } return g }
export const fasceDi = (g) => FASCE.get(g)
/** Gli indici del corpo pieno, qualunque fascia si stia disegnando. */
export const indici = (g) => { const f = FASCE.get(g); return f ? g.index.array.subarray(f[0][0], f[0][0] + f[0][1]) : g.index.array }
/** perMetro: quanti punti dello schermo fa un metro a quella distanza. */
export function fascia(g, perMetro) {
  const f = FASCE.get(g); if (!f) return; let k = 0; if (!VISTA.piene) for (let i = 1; i < f.length; i++) if (f[i][2] / 1000 * perMetro < QUARTO * (g.drawRange.start >= f[i][0] ? 1 : 0.92)) k = i // per tornare al pieno aspetta un filo: sul confine non fa avanti e indietro
  mostra(g, f, k)
}
/** Nell'ombra basta sempre l'ultimo elenco, che si usa solo qui (come distanza dichiara Infinity: fascia() non lo sceglie mai). Un punto della carta delle ombre vicine è largo più di due centimetri, l'errore è di cinque millimetri e lo scarto contro le macchie (normalBias) è di due centimetri. */
export function ombraCorta(o) {
  const g = o.geometry, f = FASCE.get(g); if (!f) return o; let da = 0, n = 0; const u = f[f.length - 1]
  o.onBeforeShadow = () => { ({ start: da, count: n } = g.drawRange); if (!VISTA.piene && !VISTA.senzaOmbra) g.setDrawRange(u[0], u[1]) }
  o.onAfterShadow = () => g.setDrawRange(da, n); return o
}
