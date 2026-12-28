// node prove/fila59.mjs  ·  git show 09c0057d:src/scuola-sci.js | node prove/fila59.mjs --prima
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

const prima = process.argv[2] === '--prima'
if (prima) {
  const source = readFileSync(0)
  registerHooks({ load(url, ctx, next) {
    const r = next(url, ctx)
    return url.endsWith('/src/scuola-sci.js') ? { ...r, source } : r
  } })
}
const { Classe, CLASSI } = await import('../src/scuola-sci.js')
const tempi = { 12: [1 / 12], 60: [1 / 60], misti: [.016, .049, .032, .012, .090, .040, .019, .016, .057, .024] }
const distanza = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

function discesa(tipo, frequenza, scarto, attesa = false, curva = false) {
  const C = CLASSI[tipo], dt = tempi[frequenza]
  const onda = 2 * Math.PI / C.onda
  const x = s => curva ? 4 * Math.sin(onda * (s - 50)) : 0
  const G = { t: 0, dove: (_, s) => [x(s), s] }
  const m = { vivo: true, x: 0, z: 50, v: C.v, vc: C.v, s: 50, qi: 0, q: {}, stato: 'scia' }
  const A = Array.from({ length: 4 }, (_, i) => ({ vivo: true, i, liv: C.liv }))
  G.lista = [m, ...A]
  const K = new Classe({ G }, tipo, m, A)
  K.avvia()
  for (const n of A) n.fuori = 0 // stessa linea per tutte le ripetizioni
  const esce = A[1]
  esce.x += scarto * Math.cos(esce.yaw)
  esce.z -= scarto * Math.sin(esce.yaw)
  esce.vc = 1.5 // limite al rialzo di un allievo in gente-pista.js
  const d = attesa ? { x: 0, z: A[0].z + 2.2 } : { x: 50, z: 0 }
  let traverso = 0, lato = 0, angolo = 0, primo, limite = 0, massimo = 0, minimo = Infinity, fermata = Infinity
  for (let i = 0; G.t < 30 - 1e-8; i++) {
    const h = Math.min(30 - G.t, dt[i % dt.length])
    G.t += h
    if (attesa && G.t >= 2.5) d.x = 50
    const pendenza = curva ? 4 * onda * Math.cos(onda * (m.s - 50)) : 0
    m.z += m.vc * h / Math.hypot(1, pendenza); m.s = m.z; m.x = x(m.s)
    K.punto(m.x, m.z, m.s)
    let sopra = m
    for (const n of A) {
      const o = K.segue(n, h, d), passo = distanza(n, o)
      assert.ok(Number.isFinite(passo + o.yaw + o.curva))
      assert.equal(o.plow, tipo === 'bimbi' ? 1 : 0)
      massimo = Math.max(massimo, passo)
      limite = Math.max(limite, passo / ((n.vc + 1.5) * h))
      if (n === esce && i === 0) primo = passo
      if (n === esce && passo > .001) {
        const rotta = Math.atan2(o.x - n.x, o.z - n.z), delta = rotta - o.yaw
        const errore = Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta)))
        if (errore > Math.PI / 3) traverso += passo
        lato = Math.max(lato, errore * 180 / Math.PI)
        angolo = Math.max(angolo, Math.abs(o.yaw - n.yaw) / h)
      }
      Object.assign(n, o)
      minimo = Math.min(minimo, distanza(n, sopra))
      fermata = Math.min(fermata, distanza(n, d))
      sopra = n
    }
  }
  assert.ok(minimo >= C.fermi - .05 - 1e-6, 'fila ' + minimo)
  if (attesa) assert.ok(fermata > 1, 'frenata ' + fermata)
  const [a,b,u] = K.su(esce.d)
  assert.ok(distanza(esce, { x: a.x + u * (b.x-a.x), z: a.z + u * (b.z-a.z) }) < 1e-6 && K.L - A.at(-1).d < C.passo * A.length + 1, 'fila non ricomposta')
  if (!prima) assert.ok(limite <= 1 + 1e-8, 'superato il margine di recupero ' + limite)
  return { traverso, lato, angolo, primo, limite, massimo, minimo, fermata }
}

const esiti = [], cm = n => +(n * 100).toFixed(2)
for (const tipo of ['bimbi', 'grandi']) for (const hz of Object.keys(tempi)) {
  const passi = [2.40, 2.49, 2.50, 2.51, 4].flatMap(x => [discesa(tipo, hz, x), discesa(tipo, hz, -x)])
  const curve = [-4,-2.51,2.51,4].map(v => discesa(tipo, hz, v, false, true))
  if (!prima) for (const q of curve) {
    assert.equal(q.traverso, 0)
    assert.ok(q.lato < 25, 'slittamento in curva ' + q.lato)
    assert.ok(q.angolo <= 2.8 + 1e-8, 'rotazione al secondo ' + q.angolo)
  }
  const stop = discesa(tipo, hz, 0, true)
  if (!prima) assert.ok(Math.abs(passi[2].primo - passi[6].primo) < 1e-6)
  esiti.push({ tipo, hz, '249 cm →': cm(passi[2].primo), '251 cm →': cm(passi[6].primo),
    'massimo cm': cm(Math.max(...passi.map(q => q.massimo))), 'min fila cm': cm(Math.min(...passi.map(q => q.minimo))),
    'scarto gradi': cm(Math.max(...curve.map(q => q.lato))) / 100, 'min curva cm': cm(Math.min(...curve.map(q => q.minimo))), 'fermata cm': cm(stop.fermata) })
}
console.table(esiti)

// Tra due decisioni a distanza il gioco anticipa la posizione visibile.
// Se appare un ostacolo, la decisione deve partire dalla posizione simulata.
for (const h of [.066, .2, .25]) for (const tipo of ['grandi', 'bimbi']) {
  function frena(anticipa) {
    const C = CLASSI[tipo], m = { vivo: true, x: 0, z: 50, v: C.v, vc: C.v, s: 50, qi: 0, q: {}, stato: 'scia' }
    const n = { vivo: true, i: 0, liv: C.liv }, G = { t: 0, dove: (_, s) => [0, s], lista: [m, n] }
    const K = new Classe({ G }, tipo, m, [n])
    K.avvia()
    n.fuori = 0
    n.ostacolo = true
    n.vc = 6
    if (anticipa) {
      n.va = [0, n.vc, 0, n.x, n.z]
      n.z += n.vc * h
    }
    return K.segue(n, h, { x: 50, z: 0 })
  }
  const scarto = distanza(frena(false), frena(true))
  console.log(tipo, h, 'scarto dopo la frenata in cm', cm(scarto))
  if (!prima) assert.ok(scarto < 1e-8)
}
