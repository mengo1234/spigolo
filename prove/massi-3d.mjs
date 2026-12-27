// node prove/massi-3d.mjs [cartella-immagini] [cartella-prima]
// Lo stesso generatore del paesaggio. Con una cartella si producono tre
// viste in luce fissa, proiettate in software senza aprire il browser.
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import * as THREE from 'three'
import { Paesaggio } from '../src/paesaggio.js'
import { tramaGneiss } from '../src/pietra.js'
import { regolaNatura, NATURA } from '../src/natura.js'
import { LIVELLI } from '../src/qualita.js'
import { MANTO } from '../src/appoggio.js'

const [dove, prima] = process.argv.slice(2)
if (dove) mkdirSync(dove, { recursive: true })
const ap = {
  scena: new THREE.Scene(), min: [0, 0],
  materialeNeve: () => new THREE.MeshStandardMaterial(),
  piste: { vicina(x, z, p) { p.lat = 0; p.margine = -12 } },
}
const m = ap.paesaggio = Object.assign(Object.create(Paesaggio.prototype), {
  ap, U: {}, massiPer: new Map(), semina(i, j) { return this.massiPer.get(j * 4096 + i) ?? [] },
})
m.massi()
const nomi = ['lastra', 'blocco', 'spuntone']
const magick = args => execFileSync('magick', args, { stdio: 'inherit' })
const gneiss = dove && tramaGneiss(256).image.data

function disegna(pietra, cumulo, nome, angolo, elevazione, scala) {
  const H = 800, W = 1440, SC = 550 / scala
  const rgb = Buffer.alloc(W * H * 3), Z = new Float32Array(W * H).fill(-1e9)
  const front = new THREE.Vector3(Math.sin(angolo) * Math.cos(elevazione), Math.sin(elevazione), Math.cos(angolo) * Math.cos(elevazione))
  const destra = new THREE.Vector3(front.z, 0, -front.x).normalize()
  const su = new THREE.Vector3().crossVectors(front, destra), sole = new THREE.Vector3(-.6, .69, .41).normalize()
  const pos = new THREE.Vector3(), nor = new THREE.Vector3()
  for (let k = 0; k < W * H; k++) rgb.set([188, 206, 228], k * 3)
  for (const [g, sasso] of [[pietra, true], [cumulo, false]]) {
    const { position: p, normal: n, color, cappa } = g.attributes
    const V = []
    for (let i = 0; i < p.count; i++) {
      pos.fromBufferAttribute(p, i)
      const quota = pos.y - ap.altezza(pos.x, pos.z)
      pos.sub(new THREE.Vector3(40, scala * .23, 40))
      nor.fromBufferAttribute(n, i)
      V.push({
        x: W / 2 + SC * pos.dot(destra), y: H / 2 - SC * pos.dot(su), d: pos.dot(front),
        l: Math.sqrt(.30 + .69 * Math.max(0, nor.dot(sole))) * (sasso ? 1 : color.getX(i)),
        coperta: sasso ? cappa.getX(i) : 1, ny: nor.y, quota, alpha: sasso ? 1 : color.getW(i),
        u: pos.x * .31 + pos.z * .16, v: (pos.y + .34 * pos.x + .16 * pos.z) * .31,
      })
    }
    const I = g.index.array
    for (let j = 0; j < I.length; j += 3) {
      const a = V[I[j]], b = V[I[j + 1]], c = V[I[j + 2]]
      const D = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
      if (D >= 0) continue
      const x0 = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x))), x1 = Math.min(W - 1, Math.max(a.x, b.x, c.x))
      const y0 = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y))), y1 = Math.min(H - 1, Math.max(a.y, b.y, c.y))
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const t = ((x - a.x) * (c.y - a.y) - (y - a.y) * (c.x - a.x)) / D
        const r = ((y - a.y) * (b.x - a.x) - (x - a.x) * (b.y - a.y)) / D, s = 1 - r - t
        if (s < 0 || t < 0 || r < 0) continue
        const k = y * W + x, z = a.d * s + b.d * t + c.d * r
        if (z <= Z[k]) continue
        const h = a.quota * s + b.quota * t + c.quota * r
        if (h < 0) continue
        const L = a.l * s + b.l * t + c.l * r
        const alpha = a.alpha * s + b.alpha * t + c.alpha * r
        const U = Math.floor((s * a.u + t * b.u + r * c.u) * 256) & 255
        const V = Math.floor((s * a.v + t * b.v + r * c.v) * 256) & 255
        const i = (U + V * 256) * 4
        const cap = a.coperta * s + b.coperta * t + c.coperta * r
        const ny = s * a.ny + t * b.ny + r * c.ny
        const strato = THREE.MathUtils.smoothstep(cap, .36, .50)
        const neve = sasso ? Math.max(strato, THREE.MathUtils.smoothstep(ny, .66, .76)) : 1
        const bruno = .38 + gneiss[i] / 255 * .9 + gneiss[i + 3] / 255 * .26
        for (let chan = 0; chan < 3; chan++) {
          const colore = [132, 119, 106][chan] * bruno * (1 - neve) + [226, 236, 250][chan] * neve
          rgb[3 * k + chan] = Math.min(255, L * colore * alpha + rgb[3 * k + chan] * (1 - alpha))
        }
        Z[k] = z
      }
    }
  }
  const file = join(dove, nome + '-' + process.pid + '.rgb')
  writeFileSync(file, rgb)
  magick(['-size', W + 'x' + H, '-depth', '8', file, '-resize', '50%', join(dove, nome + '.png')])
  unlinkSync(file)
}

// Ogni lato compare esattamente due volte, in versi opposti. La superficie
// di un cumulo rimane aperta solo sul bordo che sfuma nel terreno.
function maglia(g, cumulo) {
  const { position: p, normal: n, cappa: w } = g.attributes, I = g.index.array
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    assert(Math.abs(a.fromBufferAttribute(n, i).length() - 1) < 1e-5)
    if (!cumulo) assert(w.getX(i) >= 0 && w.getX(i) <= 1)
  }
  const lati = new Set()
  for (let j = 0; j < I.length; j += 3) {
    a.fromBufferAttribute(p, I[j])
    b.fromBufferAttribute(p, I[j + 1]).sub(a)
    c.fromBufferAttribute(p, I[j + 2]).sub(a)
    const verso = b.cross(c)
    assert((cumulo ? verso.y : verso.dot(a)) > 1e-9, 'Faccia capovolta o schiacciata')
    for (let d = 0; d < 3; d++) {
      const k = I[j + d] * p.count + I[j + (d + 1) % 3]
      assert(!lati.has(k), 'Lato doppio')
      lati.add(k)
    }
  }
  let aperti = 0
  for (const k of lati) {
    const i = Math.floor(k / p.count), j = k % p.count
    if (lati.has(j * p.count + i)) continue
    aperti++
    assert(cumulo && g.attributes.color.getW(i) === 0 && g.attributes.color.getW(j) === 0, 'Foro nel manto')
  }
  assert.equal(aperti, cumulo ? MANTO.lati : 0)
}
const verifica = !dove || !!prima
if (verifica) {
  assert.equal(m.gruppi.length, 9)
  for (const [j, o] of m.gruppi.entries()) {
    assert(o.isInstancedMesh)
    assert.equal(o.material, m.gruppi[0].material)
    maglia(o.geometry, false)
    assert(o.geometry.index.count / 3 <= [2880, 320, 80][Math.floor(j / 3)])
  }
  console.log('Triangoli per i nove stampi', m.gruppi.map(o => o.geometry.index.count / 3).join(' '))
}

const asse = new THREE.Vector3(0, 1, 0), punto = new THREE.Vector3()
const raggio = new THREE.Raycaster(), mat = new THREE.Matrix4()
const render = new THREE.Mesh()
let aperti = 0, totale = 0
for (const [tipo, nome] of nomi.entries()) {
  for (const [s, gx, gz, rot] of [[1.8, .07, -.02, .44], [.6, 0, 0, 2.4], [1.5, .45, .2, 1.3], [3.2, -.6, .25, 4.1]]) {
    ap.altezza = (x, z) => (x - 40) * gx + (z - 40) * gz
    m.piedi?.clear()
    m.piani?.clear()
    m.massiPer.set(0, Float32Array.of(40, -.3 * s, 40, s, rot, .09, tipo))
    m.aggiornaMassi(40, 40, true)
    m.aggiornaPiedi(40, 40)
    const o = m.gruppi[tipo]
    assert.equal(o.count, 1)
    o.getMatrixAt(0, mat)
    const pietra = o.geometry.clone().applyMatrix4(mat)
    const cumulo = m.piedi.get(0)[0].geometry
    if (verifica) maglia(cumulo, true)
    render.geometry = pietra
    for (let i = 0; i < MANTO.lati; i++) {
      punto.fromBufferAttribute(cumulo.attributes.position, i)
      raggio.set(punto, asse)
      // Una faccia posteriore sopra al punto indica che si trova nella roccia.
      render.material.side = THREE.BackSide
      if (!raggio.intersectObject(render).length) aperti++
      totale++
    }
    if (dove && s === 1.8) disegna(pietra, cumulo, nome, [1.2, -.8, .2][tipo], .24, s)
  }
}
console.log('Punti del bordo interno esposti', aperti, '/', totale)
if (verifica) {
  assert.equal(aperti, 0)
  // Attraversa le due soglie di ciascun profilo. Le tre istanze devono
  // migrare di gruppo senza salti di quota, rotazione o scala.
  const copie = []
  for (const [nome, livello] of Object.entries(LIVELLI)) {
    regolaNatura(ap, livello.natura)
    const V = NATURA.massiVicini
    m.massiPer.set(0, Float32Array.from(nomi.flatMap((_, t) => [40, -.3, 40, 1, .6, .05, t])))
    for (const [gruppo, fattore] of [.45, .47, 1.21].entries()) {
      m.aggiornaMassi(40 + fattore * V, 40, true)
      m.gruppi.forEach((o, j) => {
        assert.equal(o.count, Math.floor(j / 3) === gruppo ? 1 : 0, nome)
        if (!o.count) return
        o.getMatrixAt(0, mat)
        copie[j % 3] ??= mat.clone()
        assert(mat.equals(copie[j % 3]), nome)
      })
    }
  }
  console.log('Maglie chiuse, normali, distanze e appoggio verificati nei quattro profili')
}
if (prima) {
  const riga = (label, dir, nome) => ['(', '-size', '720x44', '-background', '#192c43', '-fill', 'white', '-font', 'DejaVu-Sans', '-pointsize', '21', '-gravity', 'center', 'label:' + label, join(dir, nome + '.png'), '-append', ')']
  const righe = nomi.flatMap(nome => ['(', ...riga(nome + '     /     prima', prima, nome), ...riga(nome + '     /     dopo', dove, nome), '+append', ')'])
  magick([...righe, '-append', '-quality', '94', join(dove, 'natura-massi.jpg')])
}
