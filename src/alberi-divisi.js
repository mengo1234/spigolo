// Il materiale del bosco è un programma solo che sa fare lame, cuscini di neve, corteccia, colletto e sagome, e la scheda lo esegue tutto per ogni punto.
// Qui i triangoli di ogni albero si raccolgono per specie (l'indice si riordina, i vertici no) e le due specie che riempiono lo schermo, lame e cuscini,
// hanno lo stesso programma con i confronti già decisi: i conti che restano sono gli stessi, l'immagine anche. Il resto tiene il programma intero.
// Le misure sulla 890M sono in diario/claude-fluido-45.md.

const EPS = 1e-4
/** Fino a dove arrivano gli attributi in una specie. Il vertice riceve .5 e lo passa come -.03 (materialeBosco). */
const vuoti = () => ({ vFronda: [9, -9], 'vMapUv.x': [9, -9], 'vMapUv.y': [9, -9] })
const allarga = (r, x) => { r[0] = Math.min(r[0], x - EPS); r[1] = Math.max(r[1], x + EPS) }

/** Sostituisce i confronti che hanno la stessa risposta su tutto l'intervallo. Quelli incerti, e quelli scritti in un modo che non riconosce, restano. */
export function decidi(testo, limiti) {
  const n = '(-?\\d*\\.?\\d+)(?![\\w.])', certo = (op, v, [a, b]) => op === '>' ? (a > v ? 'true' : b <= v ? 'false' : null) : (b < v ? 'true' : a >= v ? 'false' : null)
  for (const k in limiti) {
    const N = k.replace('.', '\\.'), [a, b] = limiti[k], modulo = a >= 0 ? [a, b] : b <= 0 ? [-b, -a] : [0, Math.max(-a, b)]
    testo = testo.replace(new RegExp(`abs\\(${N}\\)([<>])${n}`, 'g'), (t, op, v) => certo(op, +v, modulo) ?? t).replace(new RegExp(`(?<![\\w.])${N}([<>])${n}`, 'g'), (t, op, v) => certo(op, +v, limiti[k]) ?? t)
  }
  return testo
}

const LAMA = 0, CUSCINO = 1, RESTO = 2
/** Riordina l'indice: lame, cuscini, resto. La parte che fa ombra (da userData.ombra in poi) resta in coda, intera e nel suo ordine. */
export function raccogli(g) {
  const F = g.attributes.fronda.array, U = g.attributes.uv.array, I = g.index.array, ombra = g.userData.ombra || I.length, liste = [[], [], []], limiti = [vuoti(), vuoti()]
  for (let t = 0; t < I.length; t += 3) {
    let q = RESTO
    if (t < ombra) { const tutti = (vale) => vale(I[t]) && vale(I[t + 1]) && vale(I[t + 2]); if (tutti((i) => F[i] > 2.85 && F[i] < 3.35 && U[i * 2] > 1.9)) q = LAMA; else if (tutti((i) => F[i] > 3.9)) q = CUSCINO }
    for (let j = 0; j < 3; j++) { const i = I[t + j]; liste[q].push(i); if (q !== RESTO) { allarga(limiti[q].vFronda, F[i]); allarga(limiti[q]['vMapUv.x'], U[i * 2]); allarga(limiti[q]['vMapUv.y'], U[i * 2 + 1]) } }
  }
  g.index.array.set(liste.flat()); g.index.needsUpdate = true; g.clearGroups()
  let da = 0; liste.forEach((l, q) => { if (l.length) g.addGroup(da, l.length, q); da += l.length })
  return limiti
}

/** Le maglie che dividono un materiale dividono anche i programmi: i limiti sono quelli di tutte insieme. */
export function dividi(maglie) {
  const per = new Map(); for (const o of maglie) { const L = per.get(o.material) ?? per.set(o.material, [vuoti(), vuoti()]).get(o.material); raccogli(o.geometry).forEach((l, q) => { for (const k in l) { L[q][k][0] = Math.min(L[q][k][0], l[k][0]); L[q][k][1] = Math.max(L[q][k][1], l[k][1]) } }) }
  const divisi = new Map([...per].map(([m, L]) => [m, [...L.map((limiti, q) => {
    const c = m.clone(), chiave = `|${q ? 'cuscino' : 'lama'}${JSON.stringify(limiti)}`; c.name = q ? 'cuscino' : 'lama'; c.userData = m.userData // gli stessi numeri, non una copia: distanze e neve li cambia chi li cambiava prima
    c.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); s.fragmentShader = decidi(s.fragmentShader, limiti) }; c.customProgramCacheKey = () => m.customProgramCacheKey() + chiave; return c
  }), m]]))
  for (const o of maglie) o.material = divisi.get(o.material)
}
