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

function discesa(tipo, frequenza, scarto, attesa = false) {
  const C = CLASSI[tipo], dt = tempi[frequenza]
  const G = { t: 0, dove: (_, s) => [0, s] }
  const m = { vivo: true, x: 0, z: 50, v: C.v, vc: C.v, s: 50, qi: 0, q: {}, stato: 'scia' }
  const A = Array.from({ length: 4 }, (_, i) => ({ vivo: true, i, liv: C.liv }))
  G.lista = [m, ...A]
  const K = new Classe({ G }, tipo, m, A)
  K.avvia()
  for (const n of A) n.fuori = 0 // stessa linea per tutte le ripetizioni
  const esce = A[1]
  esce.x += scarto
  esce.vc = 1.5 // limite al rialzo di un allievo in gente-pista.js
  const d = attesa ? { x: 0, z: A[0].z + 2.2 } : { x: 50, z: 0 }
  let primo, limite = 0, massimo = 0, minimo = Infinity, fermata = Infinity
  for (let i = 0; G.t < 30 - 1e-8; i++) {
    const h = Math.min(30 - G.t, dt[i % dt.length])
    G.t += h
    if (attesa && G.t >= 2.5) d.x = 50
    m.z += m.vc * h; m.s = m.z
    K.punto(m.x, m.z, m.s)
    let sopra = m
    for (const n of A) {
      const o = K.segue(n, h, d), passo = distanza(n, o)
      assert.ok(Number.isFinite(passo + o.yaw + o.curva))
      assert.equal(o.plow, tipo === 'bimbi' ? 1 : 0)
      massimo = Math.max(massimo, passo)
      limite = Math.max(limite, passo / ((n.vc + 1.5) * h))
      if (n === esce && i === 0) primo = passo
      Object.assign(n, o)
      minimo = Math.min(minimo, distanza(n, sopra))
      fermata = Math.min(fermata, distanza(n, d))
      sopra = n
    }
  }
  assert.ok(minimo >= C.fermi - .05 - 1e-6, 'fila ' + minimo)
  if (attesa) assert.ok(fermata > 1, 'frenata ' + fermata)
  assert.ok(Math.abs(esce.x) < 1e-6 && K.L - A.at(-1).d < C.passo * A.length + 1, 'fila non ricomposta')
  if (!prima) assert.ok(limite <= 1 + 1e-8, 'superato il margine di recupero ' + limite)
  return { primo, limite, massimo, minimo, fermata }
}

const esiti = [], cm = n => +(n * 100).toFixed(2)
for (const tipo of ['bimbi', 'grandi']) for (const hz of Object.keys(tempi)) {
  const passi = [2.40, 2.49, 2.50, 2.51, 4].flatMap(x => [discesa(tipo, hz, x), discesa(tipo, hz, -x)])
  const stop = discesa(tipo, hz, 0, true)
  if (!prima) assert.ok(Math.abs(passi[2].primo - passi[6].primo) < 1e-6)
  esiti.push({ tipo, hz, '249 cm →': cm(passi[2].primo), '251 cm →': cm(passi[6].primo),
    'massimo cm': cm(Math.max(...passi.map(q => q.massimo))), 'min fila cm': cm(Math.min(...passi.map(q => q.minimo))),
    'fermata cm': cm(stop.fermata) })
}
console.table(esiti)
