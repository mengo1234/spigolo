// Quanto costa il bivio a ogni fotogramma, senza schermo: node prove/bivio-costo.mjs
// Si misura quello che gira davvero mentre si scia lì dentro: passo, guida, quota della neve sotto gli sci, campanacci, lumi e ghiandaia.
import * as THREE from 'three'
import { campo } from './bivio-guida.mjs'
import { creaBivio } from '../src/bivio-arredo.js'
import { Progressi } from '../src/progressi.js'
const { V, ap, P } = campo(); new Progressi({ record: {}, voti: {} }); V.monete = []; V.ostacoli = []; const G = new THREE.Group(); let t0 = performance.now(); V.vivo = creaBivio({ V, G, altezza: (x, z) => ap.altezza(x, z), mondo: ap }); const nasce = performance.now() - t0
const prova = (nome, f, tetto) => { const L = []; for (let g = 0; g < 7; g++) { const a = performance.now(); for (let i = 0; i < 2000; i++) f(i); L.push((performance.now() - a) / 2000) } const ms = L.sort((a, b) => a - b)[3]; console.log(`${ms < tetto ? 'ok ' : 'KO '} ${nome}: ${(ms * 1000).toFixed(1)} µs (tetto ${tetto * 1000})`); return ms < tetto }
const d = { x: 0, z: 0, y: 0, v: 12, rotta: 0, caduta: null }, va = (i) => { const s = (i * 0.2) % 440 + 5, p = V.su(i & 1024 ? 'tecnica' : 'morbida', s); d.x = p.x; d.z = p.z; d.rotta = Math.atan2(p.tx, -p.tz); return p }
let ok = prova('una quota della neve dentro la rete', (i) => { const p = va(i); ap.altezza(p.x, p.z) }, 0.06); ok = prova('la guida', (i) => { va(i); P.mira(d.x, d.z, d.rotta) }, 0.1) && ok
ok = prova('il passo intero, con campanacci e ghiandaia', (i) => { va(i); P.passo(1 / 60, d) }, 0.25) && ok; P.lascia(); ok = prova('chi scia altrove', () => { d.x = 900; d.z = -900; P.passo(1 / 60, d) }, 0.06) && ok
console.log(`costruzione dell'arredo: ${nasce.toFixed(0)} ms, una volta`); console.log(ok ? 'tutto ok' : 'KO'); process.exit(ok ? 0 : 1)
