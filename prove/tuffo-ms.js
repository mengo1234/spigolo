// Quanto costa il tuffo: stesso salto da 110 m, con e senza tuffo, alternati nella stessa pagina. Il tempo è quello del fotogramma intero, scheda compresa.
//   node strumenti/turno-pc.mjs tuffo-ms --minuti 6 -- node prove/tuffo-ms.mjs
import './tuffo-scene.js'
import { misura } from '/src/comandi.js'
import { TUFFO } from '/src/tuffo.js'
const { passi, via, posto, scatto, D } = SCENE, soglia = TUFFO.aria
SCENE.altre['tuffo-ms'] = function* () {
  const s = __s.scena, gl = s.r.getContext(), px = new Uint8Array(4), P = posto('pista', [0.2, 0.42], 90), tutti = { con: [], senza: [] }, cpu = { con: [], senza: [] }
  __s.S.pilota = (d) => { d.carica = 0; return misura({ x: 0, y: d.aria > 1.7 ? 1 : 0 }, d, { t: performance.now(), carica: 0 }) }
  via(P, 13); for (let i = 0; i < 14; i++) { passi(2); scatto(''); yield { aspetta: 200 } }
  for (let giro = 0; giro < 5; giro++) {
    const quale = giro % 2 ? 'con' : 'senza', d = D(); TUFFO.aria = quale === 'con' ? soglia : 1e9; via(P, 13); passi(6); d.y += 110; d.vy = 0; d.aria = 1 / 60; d.alto = 0; s.salta = true
    window.__scatta = true; for (let n = 0; n < 400 && d.aria && d.aria < 3.6; n++) { const t0 = Date.now() * 0 + new Event('x').timeStamp; passi(1); const t1 = new Event('x').timeStamp; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t2 = new Event('x').timeStamp
      if (giro && d.aria > 2 && d.aria < 3.6) { tutti[quale].push(t2 - t0); cpu[quale].push(t1 - t0) } } window.__scatta = false; TUFFO.aria = soglia; yield { aspetta: 300 }
  }
  const q = (L, k) => [...L].sort((a, b) => a - b)[Math.floor(L.length * k)]?.toFixed(1)
  for (const n of ['senza', 'con']) yield scatto(`MS ${n}: ${tutti[n].length} fotogrammi, mediana ${q(tutti[n], 0.5)}, 90% ${q(tutti[n], 0.9)}, solo processore ${q(cpu[n], 0.5)}`)
}
window.TRICK_PRONTI = true
