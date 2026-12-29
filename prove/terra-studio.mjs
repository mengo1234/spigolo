// Una persona buttata a terra, disegnata in Node con la maglia e i vestiti veri: node prove/terra-studio.mjs <cartella> [semi 1,2,3] [istanti]
// Due righe per seme (di lato e da davanti); la spinta è quella di chi viene tirato fuori da un'auto. MISURE=1 stampa soltanto gli appoggi.
import { readFile } from 'node:fs/promises'
import { mkdirSync } from 'node:fs'
import { Vector3 } from 'three'
import { carica, cuci, OSSA, datiOssa as D } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { calza } from '../src/scarpe-passo.js'
import { spingi } from '../src/cadere.js'
import { rialzati } from '../src/rialzarsi.js'
import { atletiPronti } from '../src/atleta.js'
import { png, quadro } from './disegna-nodo.mjs'
await atletiPronti.catch((e) => { if (!e.message.includes('BASE_URL')) throw e })
globalThis.Worker = class { postMessage() {} }
const dati = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), ctx = new Proxy({ measureText: () => ({ width: 200 }), createImageData: dati, getImageData: (x, y, w, h) => dati(w, h) }, { get: (o, k) => o[k] ?? (() => ctx) })
globalThis.document = { createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }), createElement: () => ({ getContext: () => ctx }) }
const rete = globalThis.fetch; try { globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await carica() } finally { globalThis.fetch = rete }
const [cartella = 'prove/uscite/terra', semi = '1,2,3', quali] = process.argv.slice(2), I = quali ? quali.split(',').map(Number) : [.15, .35, .6, 1, 1.6, 2.6, 4, 4.5, 5, 5.5, 6, 6.6, 7.2, 8], w = 300, h = 250, dt = 1 / 60, FERMO = 4
const TINTE = [[/Head|Neck/, [.72, .45, .3]], [/Hand/, [.9, .75, .1]], [/Foot|Toe/, [.7, .05, .05]], [/Thigh|Calf/, [.05, .07, .12]], [/./, [.1, .3, .6]]]
mkdirSync(cartella, { recursive: true })
for (const seme of semi.split(',').map(Number)) {
  const spec = vesti(['piumino', 'montanaro', 'sciatore', 'sciatrice'][seme % 4], seme, {}), c = new Corpo(new Posa(spec.forma, spec.scala), seme), g = cuci([{ ...spec, riga: 0 }], 0), a = g.attributes, n = a.position.count
  calza(c, spec, { gente: [{ corpo: c, spec, liv: 0 }] }); c.suolo = () => 0; c.giro = 0
  for (let j = 0; j < 60; j++) { AZIONI.sta(c, j * dt, {}); c.quadro(dt, 0) }
  const an = seme * 2.1; spingi(c, { x: Math.sin(an), z: Math.cos(an), forza: 3.2, alto: 1.2 }) // ogni seme da una parte diversa
  const W = w * I.length, F = new Uint8Array(W * h * 2 * 3); let k = 0, su = false, peggio = 9, dove = ''
  for (let t = 0, j = 0; j < 900 && k < I.length; j++, t += dt) {
    if (c.cade) { c.cade.avanti(c, dt, c.suolo); if (t > FERMO && !su) { const m = c.cade.finita(c); c.cade = null; rialzati(c, m); su = true } } else AZIONI.sta(c, t, {})
    c.quadro(dt, 0); if (t < I[k]) continue
    const V = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const x = a.position.getX(i), y = a.position.getY(i), z = a.position.getZ(i); for (let q = 0; q < 4; q++) { const p = a.pesi4.getComponent(i, q); if (!p) continue; const o = 12 * a.ossa4.getComponent(i, q); for (let r = 0; r < 3; r++) V[i * 3 + r] += p * (D[o + r * 4] * x + D[o + r * 4 + 1] * y + D[o + r * 4 + 2] * z + D[o + r * 4 + 3]) } }
    const di = [], basso = {}; let mx = 0, mz = 0; for (let i = 0; i < n; i++) { let q = 0; for (let r = 1; r < 4; r++) if (a.pesi4.getComponent(i, r) > a.pesi4.getComponent(i, q)) q = r; const o = (OSSA[a.ossa4.getComponent(i, q)] ?? '?').replace(/Finger.*/, 'Hand'); basso[o] = Math.min(basso[o] ?? 9, V[i * 3 + 1]); di[i] = o; mx += V[i * 3] / n; mz += V[i * 3 + 2] / n }
    console.log(seme, t.toFixed(2), Object.entries(basso).filter(([o, y]) => /Pelvis|Spine2|Head|Hand|Calf|Foot|Forearm/.test(o)).map(([o, y]) => `${o} ${Math.round(y * 100)}`).join('  '))
    if (!process.env.MISURE) { const L = [{ V, I: g.index.array, da: 0, quanti: g.index.count, c: (i) => TINTE.find(([r]) => r.test(di[i]))[1] }], m = new Vector3(mx, .45, mz)
      for (const [r, az] of [[0, 90], [1, 20]]) { const q = (az * Math.PI / 180) + c.giro * 0, Q = quadro(L, { da: m.clone().add(new Vector3(Math.sin(q), .3, Math.cos(q)).multiplyScalar(3.4)), a: m, w, h }); for (let y = 0; y < h; y++) F.set(Q.subarray(y * w * 3, (y + 1) * w * 3), ((r * h + y) * W + k * w) * 3) } }
    k++
  }
  if (!process.env.MISURE) png(`${cartella}/${seme}.png`, F, W, h * 2)
}
process.exit(0)
