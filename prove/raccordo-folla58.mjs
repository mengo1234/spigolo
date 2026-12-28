// node prove/raccordo-folla58.mjs [checkout precedente, per le sole misure]
// DATI può indicare il checkout che contiene public in una copia sparsa.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import * as THREE from 'three'
import { folla58 } from './folla58-copione.js'

const prima = process.argv[2], usa = nome => import(pathToFileURL(resolve(prima || '.', 'src', nome + '.js')))
const K = await usa('persone-corpo'), persone = await usa('persone')
const { correggiPresaSorso } = await usa('gesto-sorso')
const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile(resolve(process.env.DATI || prima || '.', 'public') + f))
  await K.caricaCorpi()
} finally { globalThis.fetch = rete }
const misti = [.016, .049, .032, .012, .090, .040, .019, .016, .057, .024]
const cifre = a => +a.toFixed(3)
const cambia = t => 5 + 145 * (.5 - .5 * Math.cos(t * Math.PI / 7.5))

function misura(azione, metri, fps, livello = 'media') {
  const { c, p, P, passo } = folla58(persone, K, THREE, azione, metri, livello)
  const J = c.posa.P, giunti = J.slice(), M = K.datiOssa.subarray(0, 12 * K.NOSSA), posa = M.slice()
  const R = c.posa.R, polso = K.INDICE.R_Hand * 4
  const orientamento = new THREE.Quaternion(), prossimo = new THREE.Quaternion()
  let gradi = 0
  const tazza = new THREE.Matrix4(), attesa = new THREE.Matrix4()
  for (let i = 0; i < 60; i++) passo(1 / 60, metri || cambia(0))
  const s0 = p.s
  let n = 0, fermi = 0, rigido = 0, dx = 0, ossa = 0, distacco = 0, ferme = 0, mano = 0
  for (let t = 0; t < 30 - 1e-8;) {
    const dt = Math.min(30 - t, fps === 'misti' ? misti[n % misti.length] : 1 / fps)
    giunti.set(J); posa.set(M)
    orientamento.fromArray(R, polso).normalize()
    const z = c.z
    if (p.cose.length) tazza.copy(p.cose[0].mondo)
    passo(dt, metri || cambia(t))
    gradi = Math.max(gradi, orientamento.angleTo(prossimo.fromArray(R, polso).normalize()) * 180 / Math.PI)
    dx = Math.max(dx, Math.abs(c.z - z))
    if (M.every((v, i) => v === posa[i])) fermi++
    let massimo = 0
    for (let i = 0; i < J.length; i += 3) massimo = Math.max(massimo, Math.hypot(J[i] - giunti[i], J[i + 1] - giunti[i + 1], J[i + 2] - giunti[i + 2]))
    if (massimo < 1e-7) rigido++
    ossa = Math.max(ossa, massimo)
    if (p.cose.length) {
      const q = p.cose[0], e = q.mondo.elements, v = tazza.elements
      if (q.mondo.equals(tazza)) ferme++
      mano = Math.max(mano, Math.hypot(e[12] - v[12], e[13] - v[13], e[14] - v[14]))
      P.presa(p, 'R', attesa, .052, .088)
      correggiPresaSorso(attesa, p.m, 'boccale')
      for (let j = 0; j < 16; j++) distacco = Math.max(distacco, Math.abs(attesa.elements[j] - e[j]))
    }
    t += dt; n++
  }
  const esito = { azione, livello, metri: metri || '5→150→5', fps, n, fermi, rigido, strada: cifre(p.s - s0), cm: cifre(dx * 100), ossa: cifre(ossa * 100), polso: cifre(gradi), ferme, bicchiere: cifre(mano * 100) }
  assert.ok(M.every(Number.isFinite) && distacco < 1e-6 && Number.isFinite(ossa + gradi), JSON.stringify(esito))
  if (!prima) {
    assert.equal(fermi + rigido + ferme, 0, JSON.stringify(esito))
    if (azione === 'passo') {
      assert.ok(Math.abs(p.s - s0 - 36) < 1e-6)
      assert.ok(dx <= 1.2 * (fps === 'misti' ? .09 : 1 / fps) + 1e-4)
    }
  }
  return esito
}

const dati = []
for (const fps of [60, 12, 'misti']) {
  for (const metri of [5, 20, 60, 150, 0]) {
    dati.push(misura('passo', metri, fps))
    dati.push(misura('balla', metri, fps))
  }
  dati.push(misura('brinda', 12, fps))
}
for (const livello of ['leggera', 'alta', 'ultra']) {
  dati.push(misura('passo', 150, 60, livello))
  dati.push(misura('balla', 150, 60, livello))
}
console.table(dati)

// Inquadratura avanti e indietro ogni 31 quadri. Durante il rientro
// il riferimento fisico deve essere di nuovo in sincrono col cammino.
{
  const { c, p, P, passo } = folla58(persone, K, THREE, 'passo', 150)
  let errore = 0
  for (let i = 0; i < 800; i++) {
    p.davanti = i % 62 < 31
    passo(misti[i % misti.length])
    if (p.davanti) {
      errore = Math.max(errore, Math.abs(p.s - 1.2 * P.t))
      assert.ok(Math.abs(p.rif.z - c.z) < 1e-5)
      assert.ok(c.posa.P.every(Number.isFinite))
    }
  }
  console.log('errore massimo in vista al rientro in metri', errore)
  if (!prima) assert.ok(errore < 1e-6)
}

// Ventiquattro persone. Stesse distanze e stessi ruoli prima e dopo.
// Il conteggio delle pose complete evita di confondere i tempi del
// sistema condiviso con il lavoro realmente assegnato alla CPU.
for (const mix of ['terrazza', 'lontani', 'spalle']) {
  let risolte = 0
  const folla = Array.from({ length: 24 }, (_, i) => {
    const azione = i < 4 ? 'passo' : i < 8 ? 'brinda' : 'balla'
    const d = mix === 'terrazza' ? [5, 12, 20, 60, 150][i % 5] : 150
    const a = folla58(persone, K, THREE, azione, d, 'media', i)
    a.p.davanti = mix !== 'spalle'
    const quadro = a.c.quadro.bind(a.c)
    a.c.quadro = (dt, riga) => { risolte++; quadro(dt, riga) }
    return a
  })
  const ms = [], cpu = process.threadCpuUsage || process.cpuUsage
  let inizio
  for (let i = 0; i < 360; i++) {
    if (i === 120) { risolte = 0; inizio = cpu() }
    const t = performance.now()
    for (const q of folla) q.passo(1 / 60)
    if (i >= 120) ms.push(performance.now() - t)
  }
  const costo = cpu(inizio)
  ms.sort((a, b) => a - b)
  const media = ms.slice(0, 228).reduce((a, b) => a + b) / 228
  console.log(mix, 'pose complete/quadro', cifre(risolte / 240), 'CPU ms', cifre((costo.user + costo.system) / 240000), 'mediana ms', cifre(ms[120]), 'media senza il 5% più lento', cifre(media), 'p95', cifre(ms[227]))
}
