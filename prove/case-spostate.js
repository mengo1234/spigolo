// FAI=/prove/case-spostate.js: quali case del paese non stanno sulla loro impronta vera perché ci passa una pista, e di quanto. Dopo un cambio delle piste va riguardato.
export default function (M) {
  const L = M.improntePaese, o = L.map((q) => [Math.hypot(q.x - q.x0, q.z - q.z0), q]).filter(([d]) => d > 0.05).sort((a, b) => b[0] - a[0])
  console.warn(`SPOSTATE ${o.length} su ${L.length}\n` + o.map(([d, q]) => `${d.toFixed(1)} m · ${q.x0} ${q.z0} → ${q.x.toFixed(1)} ${q.z.toFixed(1)} · ${q.w}×${q.d} ${q.tipo}`).join('\n'))
}
