// La testa di chi gioca, quando si guarda coi suoi occhi: casco e capelli spariscono solo per quella camera. Il sole li vede ancora, così l'ombra ha la testa; e ogni altra camera pure.
/** Le maglie già preparate: la maglia → a chi appartiene. Le forme possono essere in comune con altre persone, quindi il taglio dura solo il disegno di questa maglia. */
const PRONTE = new WeakMap()
function prepara(o, stato) {
  if (!o.isMesh && !o.isPoints && !o.isLine || PRONTE.has(o)) return; PRONTE.set(o, stato); const prima = o.onBeforeRender, dopo = o.onAfterRender; let da = 0, quanti = null
  o.onBeforeRender = function (r, s, c, g, ...x) { prima.call(this, r, s, c, g, ...x); if (stato.occhio && c === stato.occhio) { da = g.drawRange.start; quanti = g.drawRange.count; g.setDrawRange(0, 0) } }
  o.onAfterRender = function (r, s, c, g, ...x) { if (quanti !== null) { g.setDrawRange(da, quanti); quanti = null } dopo.call(this, r, s, c, g, ...x) }
}
/** `occhio`: la camera che non deve vederla, null per rimetterla. */
export function nascondiTesta(tu, occhio) {
  const stato = tu.testaVia ??= { occhio: null }; stato.occhio = occhio; if (occhio) tu.testa.traverse((o) => prepara(o, stato))
}
