// Quanto il corpo vero (tuta, scarponi, guanti, zaino) sta sopra o dentro la neve durante la caduta: node prove/contatto-cadute.mjs [modo,modo]. Millimetri.
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { Vector3 } from 'three'
import { cadi, aTerra, posaCaduta } from '../src/caduta.js'
import { vertici } from './disegna-nodo.mjs'
const MODI = process.argv[2]?.split(',') ?? ['tronco', 'fianco', 'faccia', 'spalla', 'tuffo', 'capriola', 'scivola', 'stella', 'inciampo'], ISTANTI = [.31, .46, .56, .68, .85, 1.05, 1.3, 1.52, 1.75, 1.95, 2.1, 2.3, 2.5, 2.7, 2.9, 3.1]
console.log('punto più basso del corpo, mm sopra la neve (negativo: dentro); fra parentesi il pezzo\n| modo | ' + ISTANTI.join(' | ') + ' |')
for (const modo of MODI) {
  const pend = .3, N = new Vector3(0, 1, -pend).normalize(), mondo = { altezza: (x, z) => z * pend, normale: () => N.clone() }; let s = 7919; const caso = Math.random; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
  const d = { cade: true, v: 13, rotta: 0, spigolo: 0, x: 0, z: 0, eventi: [], modo, fresca: .2, gelo: 0, mondo }; try { cadi(d, 'avanti', 1) } finally { Math.random = caso }
  const R = []; let k = 0, t = 0
  for (let j = 0; j < 1500 && d.caduta && k < ISTANTI.length; j++) {
    aTerra(d, 1 / 60); t += 1 / 60; d.z -= d.v / 60; if (!d.caduta) break
    const p = posaCaduta(posaIdeale(0), d.caduta); p.tempo = t; tu.applica(p); tu.colloca(d.x, d.z, mondo, d.rotta)
    if (d.caduta.t < ISTANTI[k]) continue
    tu.gruppo.updateMatrixWorld(true); let b = 9, chi = ''
    tu.gruppo.traverse((o) => { for (let q = o; q; q = q.parent) if (!q.visible) return; const a = o.isMesh && o.geometry.attributes, n = a && (a.disegno ? 'tuta' : a.tipo ? 'zaino' : a.strato && o.isSkinnedMesh ? 'scarpone' : a.cuci ? 'guanto' : a.grana ? 'casco' : ''); if (!n) return; o.skeleton?.update(); const V = vertici(o); for (let i = 0; i < V.length; i += 3) { const y = (V[i + 1] - pend * V[i + 2]) * N.y; if (y < b) { b = y; chi = n } } })
    while (k < ISTANTI.length && d.caduta.t >= ISTANTI[k]) { R.push(`${(b * 1000).toFixed(0)} ${chi}`); k++ }
  }
  console.log('|', modo, '|', R.join(' | '), '|')
}
