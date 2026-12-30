// I conti della prova del telefono (?provatelefono). node prove/prova-telefono.mjs
import assert from 'node:assert/strict'
import { riassumi } from '../src/prova-telefono.js'
const fermi = (n, t) => Array.from({ length: n }, () => ({ t, c: 8, g: 0 }))
{ const r = riassumi(fermi(300, 33.33)); assert(Math.abs(r.fps - 30) < 0.1 && r.scatti === 0 && Math.abs(r.uno - 30) < 0.5 && r.irregolari < 0.1); console.log('ok  trenta regolari') }
{ const r = riassumi([...fermi(290, 16.67), ...fermi(3, 120)]); assert(r.scatti === 3 && Math.round(r.lungo) === 120 && r.uno < 20 && r.fps < 60); console.log('ok  tre scatti si vedono, nel minimo e nel più lungo') }
{ const r = riassumi([]); assert(!Number.isNaN(r.scatti)); console.log('ok  niente fotogrammi, niente guasto') }
