// Il medesimo terreno in Node e in prova WebGL. In browser si passa
// la funzione a page.evaluate, anche quando il server espone il ramo prima.
export async function panorama(src = '../src/') {
  const { Aperto, Piste, scaricaRacines } = await import(src + 'aperto.js')
  const { Paesaggio } = await import(src + 'paesaggio.js')
  const { posaRifugi } = await import(src + 'paese.js')
  const { guardrail } = await import(src + 'paramassi.js')
  const { M, vicino, bosco, paesaggio } = await scaricaRacines()
  const impianti = M.impianti.map(d => {
    const x = d.monte[0] - d.valle[0], z = d.monte[1] - d.valle[1], L = Math.hypot(x, z)
    return { ...d, L, ux: x / L, uz: z / L }
  })
  const ap = Object.assign(Object.create(Aperto.prototype), {
    M, q: vicino, selva: bosco, min: [M.x0, M.z0], max: [M.x0 + (M.w - 1) * M.passo, M.z0 + (M.h - 1) * M.passo],
    piste: new Piste(M.piste), _p: {}, impianti,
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
  // Stessa spezzata di segnaPiste in bordi.js, piazzale a monte.
  const p = Array.from({ length: 10 }, (_, k) => {
    const u = -15 + k * 3.4
    return punto(u, -9.2 + Math.max(0, Math.abs(u) - 11) * .5)
  })
  const prova = { p, altezza, punto, c, s, guardrail, h0: M.h0 }
  if (typeof window !== 'undefined') window.panorama = prova
  else return prova
}
