// Come frena il corpo di chi scia. Gli sci li girano fisica e frenata.js; qui ci si siede sopra: di traverso si affonda verso monte
// e il petto resta rivolto a valle, a spazzaneve le ginocchia si piegano, i talloni spingono e le mani restano larghe davanti.
// Si somma alla posa già fatta, dopo la misura: i comandi del corpo non aspettano niente. L'ordine dei segni: + = destra.
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** o: dove tenere la memoria; d: la fisica; p: la posa da disegnare, cambiata sul posto. */
export function corpoFrena(o, d, p, dt) {
  const q = o.frena ??= { giu: 0, vg: 0, pizza: 0, t: 0 }, via = d.aria || d.caduta || d.attrezzo === 'tavola', der = via ? 0 : Math.max(-1, Math.min(1, d.derapata ?? 0)), v = d.v ?? 0
  const w = Math.abs(der) * (.35 + .65 * liscio(.6, 6, v)), sp = via ? 0 : (d.spazza ?? 0) * (1 - Math.abs(der)), h = Math.min(.05, dt); if (!w && !sp && q.giu < .003 && q.pizza < .003) return
  // si affonda con una molla: prima si molleggia, poi si sta bassi; chi arriva più forte affonda di più
  for (let n = Math.ceil(h / .017) || 1, k = h / n; n--;) { q.vg += ((w - q.giu) * 95 - q.vg * 13) * k; q.giu += q.vg * k } q.pizza += (sp - q.pizza) * (1 - Math.exp(-h * 9)); q.t += h
  const g = Math.max(0, q.giu), s = Math.sign(der) || q.lato || 1, z = q.pizza, forte = liscio(3, 13, v), libero = 1 - (p.uovo ?? 0), trema = (Math.sin(q.t * 41) + Math.sin(q.t * 29 + 1)) * .5 * g * forte; q.lato = s
  p.spigolo = Math.max(-62, Math.min(62, (p.spigolo ?? 0) + s * g * (15 + 15 * forte)))
  p.angolazione = (p.angolazione ?? 0) + s * g * (13 + 9 * forte); p.giroSpalle = (p.giroSpalle ?? 0) - s * g * 34; p.testaG = (p.testaG ?? 0) - s * g * 24
  const base = p.piega; p.piega = Math.min(104, Math.max(base, Math.min(98, base + g * (20 + 16 * forte) + z * (25 + 6 * forte))) + trema * 1.6); p.bustoAvanti += g * 9 + z * 7; p.avanti = (p.avanti ?? 0) - 4 * g - 2 * z
  for (const [l, f] of [['S', -1], ['D', 1]]) {
    const a = p.braccia?.['sopra' + l], b = p.braccia?.['sotto' + l]; if (!a) continue; const valle = f === -s ? 1 : 0 // la mano a valle va avanti e resta bassa, quella a monte si apre
    const m = g * libero; a[0] += f * (.30 - .08 * valle) * m; a[1] += (.10 + .20 * (1 - valle)) * m; a[2] += (valle ? .26 : -.05) * m; b[1] += (.16 - .10 * valle) * m; b[0] += f * .16 * m
    const r = z * libero; a[0] += f * .20 * r; a[2] += .20 * r; b[1] -= .06 * r; b[2] += .12 * r
  }
}
