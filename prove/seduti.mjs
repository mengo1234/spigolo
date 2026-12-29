// Chi parla seduto nella neve la tocca e guarda chi gli parla: bacino (6 cm, src/appoggi-caduta.js), scarponi e mani, sul piano e in pendenza. node prove/seduti.mjs   (niente browser)
import { readFileSync } from 'node:fs'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { Vector3 } from 'three'
import { posaCaduta } from '../src/caduta.js'
const src = readFileSync(new URL('../src/attori.js', import.meta.url), 'utf8'), SEDUTO = Function('return ' + src.match(/const SEDUTO = (\{.*?\})/)[1])(), SU = +src.match(/const TESTA_SU = (\d+)/)?.[1], giu = +(src.match(/p\.caduto\.a = \[p\.caduto\.a\[0\], ([\d.]+)/)?.[1] ?? NaN), P = new Vector3(); let no = 0, ora = 0
for (const pend of [0, 0.15, 0.3]) {
  const N = new Vector3(0, 1, pend).normalize(), h = (x, z) => -pend * z, q = posaCaduta({ ...posaIdeale(0), rotta: 0 }, SEDUTO), C = q.caduto; if (giu) C.a = [C.a[0], giu, C.a[2]]; C.te = [SU, 30]
  q.tempo = ora += 9; tu.applica(q); tu.colloca(0, 0, { altezza: h, normale: () => N.clone() }, 0); tu.gruppo.updateMatrixWorld(true)
  P.set(0, 0, -1).transformDirection(tu.testa.matrixWorld); const alto = Math.asin(P.dot(N)) * 57.3, lato = Math.atan2(P.x, -P.z) * 57.3
  const su = (v) => { P.set(...v).applyMatrix4(tu.gruppo.matrixWorld); return (P.y - h(P.x, P.z)) * 100 }, b = su(C.a), piedi = C.p.map(su), mani = C.m.map(su), ok = b > 3 && b < 9 && piedi.every((y) => y > 10 && y < 17) && mani.every((y) => y > 4 && y < 11) && C.su[1] / Math.hypot(...C.su) > 0.8 && alto > 3 && alto < 22 && lato > 18 && lato < 42
  if (!ok) no++; console.log(ok ? 'ok' : 'NO', 'pendenza', pend, '· bacino', b.toFixed(0), 'cm · caviglie', piedi.map((y) => y.toFixed(0)).join(' '), '· mani', mani.map((y) => y.toFixed(0)).join(' '), 'cm · sguardo in su', alto.toFixed(0) + '°, di lato', lato.toFixed(0) + '° (chiesti 30)')
}
console.log(no ? no + ' NON passate' : 'Tutte passate'); process.exit(no ? 1 : 0)
