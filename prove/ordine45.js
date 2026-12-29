// Leve sull'ordine di disegno degli oggetti opachi. three.js li ordina per numero del materiale, cioè per data di nascita: la neve, nata fra i primi e cara per punto, si colora anche dove poi la coprono gente e muri.
// L'immagine deve restare la stessa: cambia solo chi arriva prima. Le trasparenze non si toccano.
globalThis.__altre ??= []; globalThis.__altre.push((S) => {
  const R = S.r, neve = S.ap.matNeve, base = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder, solito = (a, b) => a.material.id - b.material.id || a.materialVariant - b.materialVariant || a.z - b.z || a.id - b.id
  const con = (f) => () => { R.setOpaqueSort(f); return () => R.setOpaqueSort(null) }, n = (a) => (a.material === neve ? 1 : 0)
  // z è già in metri davanti alla camera (three.js non divide per w); dietro è negativa
  const fascia = (a) => Math.floor(Math.log2(Math.max(1, a.z)) * 2)
  return {
    'neve per ultima': con((a, b) => base(a, b) || n(a) - n(b) || solito(a, b)),
    'dal vicino': con((a, b) => base(a, b) || n(a) - n(b) || a.z - b.z || solito(a, b)),
    'dal vicino a fasce': con((a, b) => base(a, b) || n(a) - n(b) || fascia(a) - fascia(b) || solito(a, b)),
  }
})
globalThis.__leveNuove = (S) => Object.assign({}, ...globalThis.__altre.map((f) => f(S)))
