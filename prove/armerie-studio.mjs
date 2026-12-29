// PORTA=5449 node prove/armerie-studio.mjs cartella [viste]   I muri con le armi in vendita, da 3,4 m e da dove si arriva, con le armi e i cartellini veri.
import { riprendi } from './rifugi-studio.mjs'
import { MURI, inVendita } from '../src/scorte-monte.js'
const scene = {}
for (const [casa, L] of Object.entries(MURI)) {
  const visti = L.filter((q) => inVendita(q.id)), pareti = Object.values(Object.groupBy(visti, (q) => q.n.toFixed(2)))
  for (const [i, P] of pareti.entries()) {
    const x = P.reduce((a, q) => a + q.x, 0) / P.length, z = P.reduce((a, q) => a + q.z, 0) / P.length, { n, su = 0 } = P[0], y = 1.52 + su, l = 1.9 + P.length * 1.1
    const da = (d, lato, h) => [x + Math.sin(n) * d + Math.cos(n) * lato, y + h, z + Math.cos(n) * d - Math.sin(n) * lato], nome = `${casa.split(/[ -]/).at(casa.startsWith('Berg') || casa.startsWith('Pizz') ? -1 : 0).toLowerCase()}${i || ''}`
    scene[nome] = [casa, da(l, .5, .15), [x, y + .1, z], 42]; scene[nome + '-lontano'] = [casa, da(9, 5, .5), [x, y + .3, z], 50]
  }
}
await riprendi(scene, (p) => p.evaluate(async () => {
  const S = await import('/src/scorte-monte.js'), F = await import('/src/scorte-forme.js'), { modello } = await import('/src/armi-modelli.js'), { LANCI } = await import('/src/granate.js'), { ARMI } = await import('/src/armi.js')
  window.arreda = async (casa, R) => { for (const m of S.MURI[casa].filter((q) => S.inVendita(q.id))) {
    const lancio = !!LANCI[m.id], g = F.costruisciScorta(lancio ? 'mensola' : m.id), L = S.LISTINO[m.id], M = modello(m.id); await M.userData.pronto
    g.position.set(m.x, 1.52 + (m.su ?? 0), m.z); g.rotation.y = m.n
    const a = lancio ? F.fila(M) : F.esposizione(M, m.id); a.position.set(0, a.userData.quota ?? 0, .24); g.add(a)
    const c = F.cartellino((LANCI[m.id] ?? ARMI[m.id]).nome, L.costo, lancio ? 'al pezzo' : 'Munizioni ' + L.colpi); c.position.set(0, .75, .18); c.scale.set(1.38, 1.38 * 144 / 768, 1); g.add(c); R.add(g)
  } }
}))
