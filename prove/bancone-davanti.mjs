// node prove/bancone-davanti.mjs — una rastrelliera fra i punti radi del vecchio controllo: il banco deve scegliere un altro posto, e scegliere sempre lo stesso.
import assert from 'node:assert/strict'
import { cercaPosto, davantiLibero } from '../src/bancone.js'
const mondo = (R) => ({ case: [], piste: { vicina: () => ({ margine: -12 }) }, altezza: () => 0, urto: (x, z) => R.some(([a, b, r]) => Math.hypot(a - x, b - z) < r) ? [0, 0] : null }), c = { n: 'Prova', p: [0, 0], rot: 0 }
const libero = cercaPosto(mondo([]), c), s = Math.sin(libero.rot), k = Math.cos(libero.rot), dove = (a, b) => [libero.x + a * k + b * s, libero.z - a * s + b * k]
const R = [-0.8, 0.8].map((a) => [...dove(a, 1.6), 0.5]); assert(!davantiLibero(mondo(R), libero), 'la rastrelliera davanti non si vede')
const altro = cercaPosto(mondo(R), c); assert(altro, 'nessun posto'); assert(davantiLibero(mondo(R), altro), 'il posto nuovo è occupato'); assert.deepEqual([cercaPosto(mondo(R), c).x, cercaPosto(mondo(R), c).z], [altro.x, altro.z])
console.log(`banco spostato di ${Math.hypot(altro.x - libero.x, altro.z - libero.z).toFixed(1)} m, davanti libero`)
