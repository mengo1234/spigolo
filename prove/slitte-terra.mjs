// Neve e piazzale sotto le due slitte che non sono su un terrazzo.
// Si usano la maglia di appoggio del rifugio e il parcheggio di Paese.
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import * as T from 'three'

export async function suoli() {
  const gancio = registerHooks({ load(url, contesto, poi) {
    const r = poi(url, contesto)
    if (url.endsWith('/atleta.js')) return { ...r, source: r.source.toString().replace(/^export const atletiPronti = .*$/m, 'export const atletiPronti = Promise.resolve()') }
    if (url.endsWith('/appoggio.js')) return { ...r, source: r.source.toString().replace("materiale('orme')", 'new THREE.MeshBasicMaterial()') }
    if (url.endsWith('/paese.js')) return { ...r, source: r.source.toString() + '\nexport { PIAZZE }' }
    if (url.endsWith('/aperto.js')) return { ...r, source: r.source.toString().replaceAll('import.meta.env.BASE_URL', "''") }
    return r
  } })
  const { Aperto, Piste, scaricaRacines } = await import('../src/aperto.js')
  const { Paesaggio } = await import('../src/paesaggio.js')
  const { posaRifugi, Paese, PIAZZE } = await import('../src/paese.js')
  const { appoggia } = await import('../src/appoggio.js')
  gancio.deregister()
  const fetchPrima = globalThis.fetch
  globalThis.fetch = async nome => new Response(await readFile(new URL('../public/' + nome, import.meta.url)))
  const { M, vicino, bosco, paesaggio } = await scaricaRacines().finally(() => { globalThis.fetch = fetchPrima })
  const impianti = M.impianti.map(d => {
    const x = d.monte[0] - d.valle[0], z = d.monte[1] - d.valle[1], L = Math.hypot(x, z)
    return { ...d, L, ux: x / L, uz: z / L }
  })
  const opaco = new T.MeshBasicMaterial({ side: T.DoubleSide })
  const ap = Object.assign(Object.create(Aperto.prototype), {
    M, q: vicino, selva: bosco, min: [M.x0, M.z0], max: [M.x0 + (M.w - 1) * M.passo, M.z0 + (M.h - 1) * M.passo],
    piste: new Piste(M.piste), _p: {}, mossa: { quanto: () => 0 }, impianti, matAttorno: opaco,
  })
  ap.paesaggio = new Paesaggio(ap, paesaggio)
  ap.piazzaAnnessi()
  posaRifugi(M.rifugi)
  for (const _ of ap.paesaggio.ricuci()) void _
  ap.spiana()
  ap.paesaggio.scava()
  const asfalto = new Set()
  const paese = ap.paese = Object.assign(Object.create(Paese.prototype), {
    mondo: ap, asfalto, _p: {}, celle: new Set(), zone: new Map(), macchine: { aggiungi() {} },
  })
  const terra = { p: [], c: [] }
  for (const [x, z, w, d, g] of PIAZZE) {
    const a = g * Math.PI / 180, c = Math.cos(a), s = Math.sin(a)
    for (let u = -w / 2 + 1; u <= w / 2 - 1; u += 2) for (let v = -d / 2 + 1; v <= d / 2 - 1; v += 2) {
      asfalto.add(Math.floor((x + u * c + v * s) / 4) * 8192 + Math.floor((z - u * s + v * c) / 4))
    }
    paese.parcheggio(terra, x, z, w, d, g, 0, true)
  }
  const piazza = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(terra.p, 3)), opaco)
  return (nome, dati) => {
    const { p: [x, z], rot } = M.rifugi.find(r => r.n === nome), y = ap.altezza(x, z) - .15
    const fondo = appoggia(ap, { x, y, z, rot }, dati)
    fondo.add(piazza)
    fondo.updateMatrixWorld()
    const r = new T.Raycaster(), giu = new T.Vector3(0, -1, 0)
    return (u, v) => {
      const X = x + u * Math.cos(rot) + v * Math.sin(rot), Z = z - u * Math.sin(rot) + v * Math.cos(rot)
      r.set(new T.Vector3(X, y + 3, Z), giu)
      return Math.max(ap.altezza(X, Z), r.intersectObject(fondo)[0]?.point.y ?? -Infinity) - y
    }
  }
}
