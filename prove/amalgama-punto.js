// FAI='/prove/amalgama-punto.js?0.64,0.62': chi disegna quel punto della foto (0–1 da sinistra e dall'alto)? Spegne metà degli oggetti per volta e guarda quando il colore cambia.
export default function (M, sc, c) {
  const [u, v] = new URL(import.meta.url).search.slice(1).split(',').map(Number), tela = sc.r.domElement, due = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); due.canvas.width = due.canvas.height = 1
  const colore = () => { sc.ritrae ? sc.ritrae() : sc.r.render(M.scena, c); due.drawImage(tela, u * tela.width, v * tela.height, 1, 1, 0, 0, 1, 1); return [...due.getImageData(0, 0, 1, 1).data.slice(0, 3)] }
  const base = colore(), diverso = () => colore().some((q, i) => Math.abs(q - base[i]) > 12), detto = []
  let L = []; M.scena.traverseVisible((o) => { if (o.isMesh || o.isPoints || o.isSprite || o.isLine) L.push(o) })
  const strato = (lista) => { for (const o of lista) o.layers.disable(0) }, torna = (lista) => { for (const o of lista) o.layers.enable(0) }
  for (let giro = 0; giro < 2; giro++) { // il primo che copre, poi quello dietro
    let A = L; strato(A); const cambia = diverso(); torna(A); if (!cambia) break
    while (A.length > 1) { const m = A.slice(0, A.length >> 1); strato(m); const si = diverso(); torna(m); A = si ? m : A.slice(A.length >> 1) }
    const o = A[0], via = []; for (let q = o; q; q = q.parent) via.push(q.name || q.type); L = L.filter((q) => q !== o)
    detto.push(`${via.join('<')} · ${o.material?.type} ${(o.material?.customProgramCacheKey?.() ?? '').slice(0, 40)} · ${o.geometry?.attributes.position?.count} punti · ${JSON.stringify(Object.keys(o.material?.uniforms ?? {})).slice(0, 200)}`)
  }
  console.warn('PUNTO', u, v, base.join(), '\n' + detto.join('\n'))
}
