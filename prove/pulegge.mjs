// node prove/pulegge.mjs. Le coordinate e le velocità sono quelle locali
// della stazione. Non richiede Vite, canvas o contesto WebGL.
import * as THREE from 'three'
import assert from 'node:assert/strict'
import { Giranti, puleggia, giriPuleggia, rotaia, rulli, motoreABasso, salaMacchine } from '../src/meccanica.js'

const PI = Math.PI, TAU = 2 * PI
const quasi = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`)
const V = a => new THREE.Vector3(...a)
const punto = new THREE.Vector3()

function stazione(vFune, motrice, cabina = false) {
  const parti = new Giranti(), fissi = [], rotori = [], nastri = []
  const minimo = cabina ? .9 : 1.2
  const C = {
    vFune, motrice, rampa: cabina ? 11.86 : 8.4,
    suolo: () => 0, fune: () => 3.51,
    corda: z => 3.62 + .18 * Math.max(0, -z - 7),
    passo: z => Math.min(vFune, Math.sqrt(minimo ** 2 + 2.76 * Math.max(0, -1.2 - z))),
    gira(pezzi, centro, asse, w) {
      assert.ok(Number.isFinite(w))
      rotori.push({ pezzi, centro, asse, w })
      parti.metti(pezzi, centro, asse, w)
    },
    cinghia(g, c, asse, v) {
      if (!g.userData.fine) nastri.push({ a: rotori.at(-2), b: rotori.at(-1), v, geos: [] })
      nastri.at(-1).geos.push(g)
      parti.cinghia(g, c, asse, v)
    },
    dentro: m => m, avvisi() {}, blocco() {}, plinto() {},
    minuto(l) { fissi.push(...l) }, add(l) { fissi.push(...l) }
  }
  return { C, parti, fissi, rotori, nastri }
}

// Controllo conservativo per tutti gli angoli di rotazione: la pinza
// non entra nei volumi di rivoluzione di disco, razze e distanziali.
function giochi({ C, fissi }) {
  const y0 = C.fune(-3.4)
  let minimo = 1
  for (const [g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of fissi) {
    const P = g.attributes.position, e = new THREE.Euler(rx, ry, rz)
    for (let i = 0; i < P.count; i++) {
      punto.fromBufferAttribute(P, i).applyEuler(e)
      const r = Math.hypot(punto.x + x, punto.z + z + 3.4), h = punto.y + y - y0
      if (h > 0) continue
      assert.ok(h < -.17)
      if (r >= 1.31 && r <= 1.86) minimo = Math.min(minimo, Math.max(h + .288, -.322 - h))
      if (r <= 1.48) assert.ok(h < -.36)
    }
  }
  assert.ok(minimo > .002)
  return minimo
}

function denti(rotore) {
  return rotore.pezzi.filter(([g]) => g.parameters?.width === 1).map(([g, , x, , z, , a]) => {
    const P = g.attributes.position, p = []
    for (let i = 0; i < P.count; i++) {
      const u = P.getX(i), v = P.getZ(i)
      if (!p.some(q => q[0] === u && q[1] === v)) p.push([u, v])
    }
    p.sort(([u, v], [r, s]) => Math.atan2(v, u) - Math.atan2(s, r))
    return t => {
      const ang = t * rotore.w
      const cx = rotore.centro[0] + x * Math.cos(ang) + z * Math.sin(ang)
      const cz = rotore.centro[2] + z * Math.cos(ang) - x * Math.sin(ang)
      const c = Math.cos(ang + a), s = Math.sin(ang + a)
      return p.map(([u, v]) => [cx + c * u + s * v, cz + c * v - s * u])
    }
  })
}
function separati(A, B) {
  for (const Q of [A, B]) for (let i = 0; i < Q.length; i++) {
    const [u, v] = Q[i], [x, z] = Q[(i + 1) % Q.length]
    const proietta = ([a, b]) => (v - z) * a + (x - u) * b
    const a = A.map(proietta), b = B.map(proietta)
    if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return true
  }
  return false
}
function ingranamento({ rotori: [pignone, ruota] }) {
  const corona = denti(ruota), piccoli = denti(pignone)
  assert.equal(corona.length, 84); assert.equal(piccoli.length, 12)
  quasi(ruota.w * 84, -pignone.w * 12)
  if (!ruota.w) return
  const [x, , z] = pignone.centro
  for (let j = 0; j <= 180; j++) {
    const t = TAU * j / (180 * 84 * Math.abs(ruota.w))
    const b = piccoli.map(f => f(t))
    for (const f of corona) {
      const a = f(t)
      if (Math.hypot(a[0][0] - x, a[0][1] - z) > .3) continue
      for (const p of b) assert.ok(separati(a, p), 'denti sovrapposti al campione ' + j)
    }
  }
}

function cinghie({ nastri }, tipo) {
  for (const { a, b, geos, v } of nastri) {
    const { w: wa } = a, { w: wb } = b
    const [ra, rb] = tipo === 'motore' ? [.30, .12] : tipo === 'sala' ? [.17, .085]
      : wa && wb ? [.062 * Math.sqrt(wb / wa), .062 * Math.sqrt(wa / wb)] : [.062, .062]
    quasi(wa * ra, wb * rb)
    const d = V(a.centro).distanceTo(V(b.centro)), t = Math.acos((ra - rb) / d)
    const l = Math.sqrt(d * d - (ra - rb) ** 2)
    const giro = l * 2 + 2 * (rb * t + ra * (PI - t))
    const passo = Math.round(giro * 25) / (giro * 25)
    quasi(v / passo, (tipo === 'sala' ? 1 : -1) * wa * ra)
    const valori = geos.flatMap(g => Array.from(g.attributes.percorso.array))
    quasi(Math.min(...valori), 0)
    quasi(Math.max(...valori) * 25, Math.round(giro * 25), .00001)
    // La cinghia e le due gole hanno lo stesso punto di tangenza. Sulla
    // curva la sezione è orientata secondo l'asse della sua ruota.
    const P = geos[0].attributes.position
    for (const [k, ruota, r] of [[0, a, ra], [2, b, rb]]) {
      const centro = new THREE.Vector3().fromBufferAttribute(P, k)
        .add(new THREE.Vector3().fromBufferAttribute(P, k + 1)).multiplyScalar(.5)
        .sub(V(ruota.centro))
      quasi(centro.dot(V(ruota.asse)), 0)
      quasi(centro.length(), r + (tipo === 'rotaia' ? .009 : .010))
    }
  }
}

function costo(s) {
  const o = s.parti.maglia(), g = o.geometry
  const p = g.attributes.position
  assert.ok(p.count < 65535 ? g.index.array instanceof Uint16Array : g.index.array instanceof Uint32Array)
  const shader = { ...THREE.ShaderLib.standard, uniforms: {} }
  o.material.onBeforeCompile(shader)
  assert.equal(shader.uniforms.uTempo, o.material.userData.tempo)
  assert.ok(shader.vertexShader.includes('giri.y>1.5?perno.x'))
  assert.ok(g.index && g.index.array.every(i => i < p.count))
  for (const a of Object.values(g.attributes)) assert.ok(a.count === p.count && a.array.every(Number.isFinite))
  const n = g.attributes.asse, w = g.attributes.giri
  for (let i = 0; i < n.count; i++) {
    quasi(punto.fromBufferAttribute(n, i).length(), 1, .00003)
    if (!s.C.vFune) quasi(w.getX(i), 0)
  }
  const bytes = Object.values(g.attributes).reduce((a, b) => a + b.array.byteLength, g.index.array.byteLength)
  const triangoli = []
  for (const d of [0, 8, 15, 28, 40, 65]) {
    o.userData.vicino = d; o.onBeforeRender()
    const { start, count } = g.drawRange
    assert.ok(count > 0 && start + count <= g.index.count)
    assert.equal((start + count) % 3, 0)
    if (triangoli.length) assert.ok(count / 3 <= triangoli.at(-1))
    triangoli.push(count / 3)
  }
  o.userData.vicino = 2; o.onBeforeRender()
  assert.equal(g.drawRange.start, 0)
  assert.equal(g.drawRange.count, triangoli[0] * 3)
  g.dispose(); o.material.dispose()
  return { KiB: Math.round(bytes / 1024), triangoli }
}

for (const v of [0, 2.3, 4.6, 5.5]) {
  const s = stazione(v, true)
  puleggia(s.C)
  quasi(giriPuleggia(s.C) * 2.5, -v)
  ingranamento(s)
  const gioco = giochi(s)
  if (v === 4.6) console.log('gioco pattini', gioco * 1000, 'mm')
  for (const tipo of ['puleggia', 'rinvio', 'rotaia', 'rulli', 'motore', 'sala']) {
    const q = tipo === 'puleggia' ? s : stazione(v, tipo !== 'rinvio', v === 5.5)
    if (tipo === 'rinvio') puleggia(q.C)
    if (tipo === 'rotaia') {
      rotaia(q.C, v === 5.5 ? 6.4 : 2.6)
      const pneumatici = q.rotori.filter(o => o.pezzi.length > 1)
      assert.equal(q.nastri.length, pneumatici.length - 1)
      for (const o of pneumatici) quasi(o.w * .2, q.C.passo(o.centro[2]))
    }
    if (tipo === 'rulli') {
      rulli(q.C, -8.2, 10)
      for (const r of q.rotori) quasi(r.w * .17, v)
    }
    if (tipo === 'motore') motoreABasso(q.C)
    if (tipo === 'sala') salaMacchine(q.C, 4.6)
    cinghie(q, tipo)
    const budget = costo(q)
    if (v === 4.6) console.log(tipo, budget)
    if (tipo === 'rotaia') assert.ok(budget.KiB < (v === 5.5 ? 5500 : 3600))
  }
}

// Come in cantiere(), la motrice, la rotaia, i rulli e il motore sono
// riuniti nello stesso oggetto. La maglia completa richiede indici a 32 bit.
for (const v of [4.6, 5.5]) {
  const q = stazione(v, true, v === 5.5)
  puleggia(q.C)
  rotaia(q.C, v === 4.6 ? 2.6 : 6.4)
  rulli(q.C, -8.2, 10)
  salaMacchine(q.C, 4.6)
  const { KiB, triangoli } = costo(q)
  console.log('insieme', v, KiB, 'KiB', triangoli)
  assert.ok(KiB < (v === 4.6 ? 5600 : 7400))
  assert.ok(triangoli[1] < (v === 4.6 ? 55588 : 75556))
}
