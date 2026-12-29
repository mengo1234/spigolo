// Uno sci può passare dentro testa o busto mentre si cade? node prove/sci-e-corpo.mjs [modi]. Centimetri fra lo sci e la superficie di casco (raggio 14) e busto (raggio 15): negativo = dentro.
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { Vector3 } from 'three'
import { cadi, aTerra, posaCaduta } from '../src/caduta.js'
const MODI = process.argv[2]?.split(',') ?? ['tronco', 'fianco', 'faccia', 'spalla', 'tuffo', 'capriola', 'scivola', 'stella', 'inciampo', 'rotola', 'trottola', 'seduta', 'volo', 'schiaffo', 'botta', 'rimbalzo', 'anca', 'schienata', 'scorpione']
const N = new Vector3(0, 1, 0), mondo = { altezza: () => 0, normale: () => N.clone() }, p = new Vector3(), a = new Vector3(), su = new Vector3(), t0 = new Vector3()
for (const modo of MODI) for (const parte of ['staccato', 'al piede']) {
  let peggio = 99, dove = '', dentro = 0, tutti = 0
  for (const [seme, v, lato] of [[7919, 14, 1], [104729, 10, -1], [31337, 14, -1]]) {
    let s = seme; const caso = Math.random; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
    const d = { cade: true, v, rotta: 0, spigolo: 0, x: 0, z: 0, eventi: [], modo, fresca: .2, gelo: 0, mondo: { altezza: (x, z) => z * .3 } }; try { cadi(d, 'avanti', lato) } finally { Math.random = caso }
    for (let t = 0; d.caduta && t < 14;) {
      aTerra(d, 1 / 60); t += 1 / 60; if (!d.caduta) break
      const q = posaCaduta(posaIdeale(0), d.caduta), C = q.caduto; if (!C) continue; q.tempo = t; tu.applica(q); tu.colloca(0, 0, mondo, 0); tu.gruppo.updateMatrixWorld(true)
      a.set(...C.a); su.set(...C.su).normalize(); tutti++; let qui = 99, chi = ''
      for (const i of [0, 1]) if ((C.sganci[i] > 0) === (parte === 'staccato')) for (let z = -.95; z <= .8; z += .05) { p.set(0, 0, z); tu.piedi[i].userData.sci.localToWorld(p); for (const [h, r, n] of [[.8, .14, 'casco'], [.1, .15, 'busto'], [.25, .15, 'busto'], [.4, .15, 'busto'], [.55, .14, 'busto']]) { const l = p.distanceTo(t0.copy(a).addScaledVector(su, h)) - r; if (l < qui) { qui = l; chi = `${n} ${d.caduta.t.toFixed(2)}` } } }
      if (qui < 0) dentro++; if (qui < peggio) { peggio = qui; dove = chi }
    }
  }
  console.log(modo.padEnd(10), parte.padEnd(9), (peggio * 100).toFixed(0).padStart(4), 'cm', dove.padEnd(12), `${(100 * dentro / tutti).toFixed(1)}% dei fotogrammi`)
}
