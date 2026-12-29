// Chi parla seduto nella neve la tocca e guarda chi gli parla: bacino (6 cm, src/appoggi-caduta.js), scarponi e mani, sul piano e in pendenza. node prove/seduti.mjs   (niente browser)
import { readFileSync } from 'node:fs'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { Vector3 } from 'three'
import { posaCaduta } from '../src/caduta.js'
import { Impronta } from '../src/impronta.js'
import { Scene, MeshBasicMaterial } from 'three'
import { TALLONI, solcaSeduto } from '../src/solco-seduti.js'
import { SUOLA_SCI } from '../src/scarponi.js'
const src = readFileSync(new URL('../src/attori.js', import.meta.url), 'utf8'), SEDUTO = Function('return ' + src.match(/const SEDUTO = (\{.*?\})/)[1])(), SU = +src.match(/const TESTA_SU = (\d+)/)?.[1], giu = +(src.match(/p\.caduto\.a = \[p\.caduto\.a\[0\], ([\d.]+)/)?.[1] ?? NaN), GAMBE = Function('return ' + src.match(/const GAMBE_SEDUTE = (\{.*\})/)[1])(), P = new Vector3(); let no = 0, ora = 0
for (const pend of [0, 0.15, 0.3]) {
  const N = new Vector3(0, 1, pend).normalize(), h = (x, z) => -pend * z, q = posaCaduta({ ...posaIdeale(0), rotta: 0 }, SEDUTO), C = q.caduto; if (giu) C.a = [C.a[0], giu, C.a[2]]; C.m = C.m.map(([x, , z]) => [x, 0.06, z]); C.affonda = TALLONI.giu; C.te = [SU, 30]; Object.assign(C, structuredClone(GAMBE))
  q.tempo = ora += 9; tu.applica(q); tu.colloca(0, 0, { altezza: h, normale: () => N.clone() }, 0); tu.gruppo.updateMatrixWorld(true)
  P.set(0, 0, -1).transformDirection(tu.testa.matrixWorld); const alto = Math.asin(P.dot(N)) * 57.3, lato = Math.atan2(P.x, -P.z) * 57.3
  const dritti = tu.piedi.map((m) => [new Vector3(0, 0, -1).applyQuaternion(m.quaternion), new Vector3(1, 0, 0).applyQuaternion(m.quaternion).y]).map(([f, l]) => [Math.atan2(f.x, -f.z) * 57.3, Math.asin(l) * 57.3, Math.asin(f.y) * 57.3]) // piede in fuori, piede coricato di lato, punta in su: tutto rispetto alla neve
  const su = (v) => { P.set(...v).applyMatrix4(tu.gruppo.matrixWorld); return (P.y - h(P.x, P.z)) * 100 }, b = su(C.a), talloni = tu.piedi.map((m) => { P.set(0, SUOLA_SCI, 0.16).applyMatrix4(m.matrixWorld); return (P.y - h(P.x, P.z)) * 100 }), piedi = C.p.map(su), mani = C.m.map(su), ok = talloni.every((y) => y < -4 && y > -8) && b > 3 && b < 9 && piedi.every((y) => y > 4 && y < 12) && mani.every((y) => y > 4 && y < 11) && C.su[1] / Math.hypot(...C.su) > 0.8 && alto > 3 && alto < 22 && lato > 18 && lato < 42 && dritti[0][0] < 0 && dritti[1][0] > 0 && dritti.every(([f, l]) => Math.abs(f) < 24 && Math.abs(l) < 10) && dritti.every(([, , y]) => y > 20 && y < 70)
  // il solco: fondo sotto il tallone, più basso a metà della strada fatta, e la neve in più rialzata sull'orlo
  const I = new Impronta(new Scene(), new MeshBasicMaterial(), h, () => 3, 40), chi = {}; solcaSeduto(tu, chi, I); for (let n = 0; n < 60; n++) I.aggiorna(50)
  const buchi = tu.piedi.map((m) => { P.set(0, SUOLA_SCI, 0.16).applyMatrix4(m.matrixWorld); const x = P.x, z = P.z; let orlo = 0; for (const t of I.T) if (t) for (let q = 0; q < I.N.array.length / 3; q++) { const X = I.P.array[q * 3], Y = I.P.array[q * 3 + 1], Z = I.P.array[q * 3 + 2]; if (Math.hypot(X - x, Z - z) < 0.2) orlo = Math.max(orlo, Y - h(X, Z)) } return [I.fondo(x, z) * 100, I.fondo(x * 0.6 + P.set(...C.a).applyMatrix4(tu.gruppo.matrixWorld).x * 0.4, z * 0.6 + P.z * 0.4) * 100, orlo * 100] }), solco = buchi.every(([f, m, o]) => f > 4.5 && f < 11 && m > 1 && m < f && o > 0.3 && o < 8), due = solcaSeduto(tu, chi, I)
  console.log(solco && !due ? 'ok' : 'NO', '  solco: sotto il tallone', buchi.map(([f]) => f.toFixed(1)).join(' '), 'cm · a metà', buchi.map(([, m]) => m.toFixed(1)).join(' '), '· orlo alto', buchi.map(([, , o]) => o.toFixed(1)).join(' ')); if (!solco || due) no++
  if (!ok) no++; console.log(ok ? 'ok' : 'NO', 'pendenza', pend, '· bacino', b.toFixed(0), 'cm · talloni', talloni.map((y) => y.toFixed(1)).join(' '), '· caviglie', piedi.map((y) => y.toFixed(0)).join(' '), '· mani', mani.map((y) => y.toFixed(0)).join(' '), 'cm · sguardo in su', alto.toFixed(0) + '°, di lato', lato.toFixed(0) + '° (chiesti 30) · piedi in fuori', dritti.map(([f]) => f.toFixed(0)).join(' ') + '°, coricati', dritti.map(([, l]) => l.toFixed(0)).join(' ') + '°, punte su', dritti.map(([, , y]) => y.toFixed(0)).join(' ') + '°')
}
console.log(no ? no + ' NON passate' : 'Tutte passate'); process.exit(no ? 1 : 0)
