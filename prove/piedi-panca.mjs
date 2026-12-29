// node prove/piedi-panca.mjs [--prima] [--studio]
// Usa i posti e i costumi della festa. Con --prima esclude solo il riferimento alla panca.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { carica, cuci, datiOssa as D } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { gestoTavola } from '../src/gesto-tavola.js'
import { calza } from '../src/scarpe-passo.js'
import { terrazza } from '../src/terrazza.js'
import { atletiPronti } from '../src/atleta.js'
await atletiPronti.catch(e=>{ if (!e.message.includes('BASE_URL')) throw e })
globalThis.Worker = class { postMessage() {} }
const dati = (w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const ctx = new Proxy({
  measureText:()=>({width:200}), createImageData:dati, getImageData:(x,y,w,h)=>dati(w,h),
},{get:(o,k)=>o[k]??(()=>ctx)})
globalThis.document = {createElementNS:()=>({addEventListener(){},removeEventListener(){}}),createElement:()=>({getContext:()=>ctx})}
const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await carica()
} finally { globalThis.fetch = rete }
const prima = process.argv.includes('--prima')
const studio = process.argv.includes('--studio') && await import('./piedi-panca-studio.mjs')
const a = new Vector3(), p = new Vector3(), asse = (k) => p.x * D[k] + p.y * D[k + 1] + p.z * D[k + 2] + D[k + 3]
const mm = n => +(n * 1000).toFixed(2)
let persone = 0, incroci = 0, dentro = 0, suola = 0, mezzeria = Infinity, urto = Infinity
function controlla(g, birra, cx, cz, lato, piccola) {
  const { position, ossa4, pesi4 } = g.attributes
  const quote = [Infinity, Infinity]
  let centro = Infinity, ferro = Infinity
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i)
    a.setScalar(0)
    for (let j = 0; j < 4; j++) {
      const w = pesi4.getComponent(i, j)
      if (!w) continue
      const k = ossa4.getComponent(i, j) * 12
      a.x += w * asse(k)
      a.y += w * asse(k + 4)
      a.z += w * asse(k + 8)
    }
    const x = Math.abs(a.x - cx), y = a.y, z = (a.z - cz) * lato
    quote[+(p.x > 0)] = Math.min(quote[+(p.x > 0)], y)
    centro = Math.min(centro, z)
    // edile.tavolo. Per ogni vertice, distanza con segno dalle facce
    // del sostegno inclinato o del piede largo con i due tacchi.
    if (birra) {
      const scarto = Math.abs(x - .82)
      const asta = Math.max(scarto - .0175, Math.abs(z - .22 + .05 * y / .725) - .0175)
      const barra = Math.max(scarto - .015, Math.abs(y - .30) - .015, Math.abs(z) - .20)
      ferro = Math.min(ferro, asta, barra)
    } else {
      const scarto = Math.abs(x - .72)
      const base = Math.max(scarto - .06, Math.abs(y - .075) - .045, Math.abs(z) - .36)
      const tacco = Math.max(scarto - .065, Math.abs(y - .015) - .015, Math.abs(z - .28) - .065)
      const ritto = Math.max(scarto - .05, Math.abs(z - .095) - .0425, .12 - y)
      ferro = Math.min(ferro, base, tacco, ritto)
    }
  }
  if (piccola === 'ospite') return [centro, ferro]
  if (piccola) assert(quote.every(h => h > 0 && h < .09))
  else suola = Math.max(suola, ...quote.map(Math.abs))
  urto = Math.min(urto, ferro)
  mezzeria = Math.min(mezzeria, centro)
  return [centro, ferro]
}
for (const nome of ["Ratschingser Stub'n", 'Saxnerhütte', 'Kalcheralm']) {
  const birra = nome.startsWith('Rat')
  const { S } = terrazza(nome, birra ? 15.5 : 10.5, birra ? 12.5 : 8.5, () => -.18)
  for (const [i, d] of S.gente.entries()) {
    if (d.fa !== 'siede') continue
    const seme = nome.length * 7 * 131 + i * 17 + 3
    const spec = vesti(d.tipo, seme, d)
    const c = new Corpo(new Posa(spec.forma, spec.scala * (d.scala ?? 1)), seme)
    calza(c, spec, {})
    c.x = d.x; c.z = d.z; c.giro = d.giro
    const m = { fa: d.fa2, b: 0, coro: false, bicchiere: -1, ...d.m }
    if (prima) delete m.panca
    const { x, z } = m.centro
    const lato = Math.sign(d.z - z)
    const capi = spec.capi.filter(c => c.n === 'scarponi' || c.n === 'pedule')
    const scarpe = [0,1,2,3].map(l => cuci([{ ...spec, capi, riga: 0 }], l))
    let pc = Infinity, pf = Infinity
    for (let frame = 0; frame < 60; frame++) {
      const t = (seme * 37 % 100) + frame / 20
      m.b = t * 2
      if (m.fa === 'mangia') gestoTavola(c, t, m)
      else AZIONI.siede(c, t, m)
      c.quadro(1 / 20, 0)
      if (frame % 10) continue
      for (const g of scarpe) {
        const [centro, ferro] = controlla(g, birra, x, z, lato, d.tipo === 'bambina')
        pc = Math.min(pc, centro)
        pf = Math.min(pf, ferro)
      }
      if (studio && frame === 40) studio.scatto(nome, spec, x, z)
    }
    incroci += +(pc < 0); dentro += +(pf < 0); persone++
    if (pc < 0 || pf < 0) console.log(nome, d.tipo, mm(d.x - x), lato, mm(pc), mm(pf))
  }
}
// ───────── Gli ospiti di tutti gli altri rifugi: i tavoli di edile.js, pesanti, da birra e tondi, coi posti che riempie festa.js
const { Cantiere, materiali, tavolo } = await import('../src/edile.js'), { aTavola } = await import('../src/festa.js')
const M = materiali(), ospiti = { pesante: [0, 0, Infinity], birra: [0, 0, Infinity], tondo: [0, 0, Infinity] }
/** Il piede di ghisa del tavolo tondo (arredi-fini.js): la colonna e le tre razze coi gommini. */
function sostegnoTondo(g) {
  const { position, ossa4, pesi4 } = g.attributes; let ferro = Infinity
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i); a.setScalar(0)
    for (let j = 0; j < 4; j++) { const w = pesi4.getComponent(i, j); if (!w) continue; const k = ossa4.getComponent(i, j) * 12; a.x += w * asse(k); a.y += w * asse(k + 4); a.z += w * asse(k + 8) }
    const r = Math.hypot(a.x, a.z); ferro = Math.min(ferro, r - (a.y < .10 ? .055 : .031))
    for (const o of [.4, 2.5, 4.6]) { const s = Math.sin(o + Math.PI / 3), c = Math.cos(o + Math.PI / 3), lungo = Math.min(.32, Math.max(0, a.x * s + a.z * c)); ferro = Math.min(ferro, Math.hypot(a.x - s * lungo, a.z - c * lungo, Math.max(0, a.y - .065)) - .026) }
  }
  return ferro
}
for (const tipo of ['pesante', 'birra', 'tondo']) for (let seme = 1; seme <= 8; seme++) {
  const C = new Cantiere(); tavolo(C, M, { x: 0, z: 0, y: 0, tipo, seme, gente: 1 })
  for (const d of aTavola(C.gente, 'Rifugio ' + seme)) {
    const spec = vesti(d.tipo, d.seme, d), c = new Corpo(new Posa(spec.forma, spec.scala * (d.scala ?? 1)), d.seme); calza(c, spec, {}); c.x = d.x; c.y = d.y; c.z = d.z; c.giro = d.giro
    const m = { fa: d.fa2, b: 0, coro: false, bicchiere: -1, ...d.m }, capi = spec.capi.filter((q) => q.n === 'scarponi' || q.n === 'pedule'), scarpe = [0, 1, 2, 3].map((l) => cuci([{ ...spec, capi, riga: 0 }], l)); let pf = Infinity
    for (let f = 0; f < 40; f++) { const t = (d.seme * 37 % 100) + f / 20; m.b = t * 2; if (m.fa === 'mangia') gestoTavola(c, t, m); else AZIONI.siede(c, t, m); c.quadro(1 / 20, 0); if (f % 13) continue; for (const g of scarpe) pf = Math.min(pf, tipo === 'tondo' ? sostegnoTondo(g) : controlla(g, tipo === 'birra', 0, 0, Math.sign(d.z), 'ospite')[1]) }
    const R = ospiti[tipo]; R[0]++; R[1] += +(pf < 0); R[2] = Math.min(R[2], pf)
  }
}
for (const [tipo, [n, dentro, min]] of Object.entries(ospiti)) { console.log(`rifugi, tavolo ${tipo}: ${n} ospiti, ${dentro} coi piedi nei sostegni, il più vicino a ${mm(min)} mm`); if (!prima) assert(!dentro && min > .004, `piedi nel tavolo ${tipo}`) }
if (studio) studio.salva(prima)
console.log({ persone, incroci, dentro, mezzeria_mm: mm(mezzeria), sostegni_mm: mm(urto), quota_mm: mm(suola) })
if (!prima) {
  assert.equal(persone, 25)
  assert(mezzeria > .01 && urto > .01 && suola < .003)
}
