// Il medesimo terreno in Node e in prova WebGL. In browser si passa
// la funzione a page.evaluate, anche quando il server espone il ramo prima.
export async function panorama(src = '../src/') {
  const { Aperto, Piste, scaricaRacines } = await import(src + 'aperto.js')
  const { Paesaggio } = await import(src + 'paesaggio.js')
  const { posaRifugi } = await import(src + 'paese.js')
  const { guardrail, CIGLIO_GIOVO } = await import(src + 'paramassi.js')
  const { M, vicino, bosco, paesaggio } = await scaricaRacines()
  const impianti = M.impianti.map(d => {
    const x = d.monte[0] - d.valle[0], z = d.monte[1] - d.valle[1], L = Math.hypot(x, z)
    return { ...d, L, ux: x / L, uz: z / L }
  })
  const ap = Object.assign(Object.create(Aperto.prototype), {
    M, q: vicino, selva: bosco, min: [M.x0, M.z0], max: [M.x0 + (M.w - 1) * M.passo, M.z0 + (M.h - 1) * M.passo],
    piste: new Piste(M.piste), _p: {}, mossa: { quanto: () => 0 }, impianti,
  })
  ap.paesaggio = new Paesaggio(ap, paesaggio)
  ap.piazzaAnnessi()
  posaRifugi(M.rifugi)
  for (const _ of ap.paesaggio.ricuci()) void _
  ap.spiana()
  ap.paesaggio.scava()
  const hut = M.rifugi.find(r => r.n === 'Panorama-Hütte')
  const c = Math.cos(hut.rot), s = Math.sin(hut.rot)
  const punto = (u, v) => [hut.p[0] + u * c + v * s, hut.p[1] - u * s + v * c]
  const altezza = (x, z) => ap.altezza(x, z)
  const p = CIGLIO_GIOVO
  const prova = { p, altezza, punto, c, s, guardrail, h0: M.h0 }
  if (typeof window !== 'undefined') window.panorama = prova
  else return prova
}
