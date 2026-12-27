// FAI=/prove/amalgama-chi.js: tinge la neve attorno alle case secondo chi la costruisce, per sapere dove mettere le mani guardando una foto.
const TINTE = { 'caduta-tetti': [1, 0.1, 0.1], neveSpalata: [0.1, 1, 0.1], neveAttorno: [0.15, 0.3, 1] }
export default function (M) {
  M.scena.traverse((o) => { const m = o.material; if (!m?.color) return; const t = TINTE[m.customProgramCacheKey?.()]; if (t) m.color.setRGB(...t); else if (o.isInstancedMesh && o.geometry.attributes.position.count < 60) m.color.setRGB(1, 1, 0.1) })
}
