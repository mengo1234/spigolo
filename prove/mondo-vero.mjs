// Il mondo di Racines senza grafica, con tutto quello contro cui si va a sbattere: rilievo cucito, piste, alberi veri, rocce, piloni, stazioni, muri dei rifugi e terrazze.
// Per le prove di chi cammina (gente-sentieri.mjs). Le forme si calcolano, non si disegna niente.
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import * as THREE from 'three'

const tela = () => ({ width: 0, height: 0, style: {}, getContext: () => new Proxy({}, { get: (o, k) => o[k] ?? (k === 'measureText' ? () => ({ width: 100 }) : k === 'getImageData' || k === 'createImageData' ? (x, y, w, h) => { w ??= x; h ??= y; return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) } } : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => ((o[k] = v), true) }) })
globalThis.document ??= { createElement: tela, createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }), fonts: { load: () => new Promise(() => {}) }, body: { dataset: {} } }
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} })
const PUBBLICO = new URL('../public/', import.meta.url), vecchio = globalThis.fetch
globalThis.fetch = async (u, ...o) => { u = String(u?.url ?? u); if (!u.startsWith('/')) return vecchio(u, ...o); return new Response(readFileSync(new URL(u.slice(1), PUBBLICO))) }
registerHooks({ load(url, contesto, poi) { const f = poi(url, contesto); return /\/src\/[^/]+\.js$/.test(url) && f.source ? { ...f, source: f.source.toString().replaceAll('import.meta.env', "({ BASE_URL: '/', DEV: false, PROD: false })") } : f } })
process.on('unhandledRejection', (e) => { if (!/GLTF|Image|self|blob|atlet|document|fetch|URL/i.test(String(e?.message ?? e))) throw e })

const usa = (n) => import(new URL('../src/' + n, import.meta.url))
export async function mondoVero() {
  const { Aperto, Piste, scaricaRacines } = await usa('aperto.js'), { Paesaggio } = await usa('paesaggio.js'), { posaRifugi } = await usa('paese.js'), { Bosco } = await usa('alberi.js'), { costruisci } = await usa('officina-case.js'), { Terrazze } = await usa('terrazze-piedi.js')
  const { M, vicino, bosco, piante, paesaggio } = await scaricaRacines()
  const ap = Object.assign(Object.create(Aperto.prototype), { M, q: vicino, selva: bosco, rilevate: piante, min: [M.x0, M.z0], max: [M.x0 + (M.w - 1) * M.passo, M.z0 + (M.h - 1) * M.passo], piste: new Piste(M.piste), _p: {}, mossa: { quanto: () => 0 }, scena: new THREE.Scene(), stazioni: [], cannoni: [] })
  ap.nx = Math.ceil((ap.max[0] - ap.min[0]) / 160); ap.nz = Math.ceil((ap.max[1] - ap.min[1]) / 160)
  ap.impianti = M.impianti.map((d) => { const x = d.monte[0] - d.valle[0], z = d.monte[1] - d.valle[1], L = Math.hypot(x, z); return { ...d, L, ux: x / L, uz: z / L, piloni: [] } })
  ap.paesaggio = new Paesaggio(ap, paesaggio); ap.piazzaAnnessi(); posaRifugi(M.rifugi); for (const _ of ap.paesaggio.ricuci()) void _; ap.spiana(); ap.paesaggio.scava(); { const g = ap.paesaggio.carta(); if (g?.next) for (const _ of g) void _ } try { ap.paesaggio.massi() } catch (e) { console.log('[rocce]', e.message) }; ap.paesaggio.greti() /* nel gioco i torrenti li ha già divisi il primo giro dei massi, al caricamento */
  const B = ap.boschi = Object.assign(Object.create(Bosco.prototype), { M: ap, foreste: new Map(), piante: new Map(), carico: { spezzato: () => false } }); ap.foreste = B.foreste
  try { const { sostegni } = await usa('linea.js'), { inStazione } = await usa('impianti.js'); for (const i of ap.impianti) { const P = sostegni(i, (s) => ap.altezza(i.valle[0] + i.ux * s, i.valle[1] + i.uz * s), inStazione(i)).P; i.piloni = P.slice(1, -1).map(([s]) => ({ x: i.valle[0] + i.ux * s, z: i.valle[1] + i.uz * s })) } } catch (e) { console.log('[piloni]', e.message) }
  ap.rifugi(); ap.terrazze = new Terrazze(ap)
  /** La casa vera: muri, porte, terrazze, mobili (la base; i pezzi fini non servono a chi cammina). */
  ap.costruisciCasa = (c) => { if (c.terra) return c; const R = new THREE.Group(), y = ap.altezza(c.p[0], c.p[1]) - 0.15, d = costruisci({ tipo: 'rifugio', nome: c.n }); c.terra = d.terra; R.position.set(c.p[0], y, c.p[1]); R.rotation.y = c.rot; R.userData = { terra: d.terra }; const G = new THREE.Group(); G.add(R); G.updateMatrixWorld(true); c.o = G; c.neve = {}; return c }
  return ap
}
