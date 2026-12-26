// node prove/natura-studio.mjs prove/uscite/natura [cartella-prima]
// Studio della geometria senza WebGL. Rasterizza le maglie del gioco, con
// l'atlante vero e una luce fissa. ImageMagick 7 legge e scrive le immagini.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { Vector3 } from 'three'
import { FORME_BOSCO as F } from '../src/alberi.js'

const [dove = 'prove/uscite/natura', prima] = process.argv.slice(2)
mkdirSync(dove, { recursive: true })
const W = 1440, H = 880, sole = new Vector3(-.57, .72, .47).normalize()
const magick = args => execFileSync('magick', args, { stdio: 'inherit' })
const grezzo = join(dove, 'atlante-' + process.pid + '.rgba')
magick(['public/alberi/atlante.webp', '-depth', '8', grezzo])
const atl = readFileSync(grezzo)
unlinkSync(grezzo)
const alberi = [0, 1, 2].map(k => F.abete(k, false, false, true)).concat(F.larice(false), F.cembro(false), F.alberello())
const viste = [
  ['abete', 0, .45, .29, .28, .18],
  ['stretto', 1, .52, .33, .28, -.16],
  ['largo', 2, 1.24, .20, .32, .14],
  ['larice', 3, 1.1, .46, .28, -.03],
  ['cirmolo', 4, .57, .53, .42, .11],
  ['alberello', 5, -.31, .49, .85, .09],
  ['punta', 0, 1.5, .82, .29, .18],
]
for (const [nome, tipo, angolo, quota, altezza, alzo] of viste) {
  const g = alberi[tipo], { position, uv, color, normal, fronda } = g.attributes
  const diFronte = new Vector3(Math.sin(angolo) * Math.cos(alzo), Math.sin(alzo), Math.cos(angolo) * Math.cos(alzo))
  const destra = new Vector3(diFronte.z, 0, -diFronte.x).normalize()
  const su = new Vector3().crossVectors(diFronte, destra)
  const punti = [], v = new Vector3(), n = new Vector3()
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i)
    const f = fronda.getX(i)
    if (f > 1 && f < 1.5) v.y -= (f - 1) * .1
    v.y -= quota
    n.fromBufferAttribute(normal, i)
    punti.push({
      x: W / 2 + destra.dot(v) * H / altezza, y: H / 2 - su.dot(v) * H / altezza, z: diFronte.dot(v),
      l: color.getX(i) * (.35 + .69 * Math.max(0, sole.dot(n))), u: uv.getX(i), v: uv.getY(i), f,
    })
  }
  const fondo = new Float32Array(W * H).fill(-1e9), rgb = Buffer.alloc(W * H * 3)
  for (let k = 0; k < W * H; k++) {
    const t = Math.floor(k / W) / H
    rgb[k * 3] = 123 + 63 * t
    rgb[k * 3 + 1] = 159 + 51 * t
    rgb[k * 3 + 2] = 192 + 37 * t
  }
  const I = g.index.array
  for (let i = 0; i < I.length; i += 3) {
    const a = punti[I[i]], b = punti[I[i + 1]], c = punti[I[i + 2]]
    // I piani di riempimento spariscono a distanza ravvicinata.
    if (a.f < 0 || a.f === 3.5) continue
    const det = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
    if (Math.abs(det) < 1e-8) continue
    const x0 = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x))), x1 = Math.min(W - 1, Math.max(a.x, b.x, c.x))
    const y0 = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y))), y1 = Math.min(H - 1, Math.max(a.y, b.y, c.y))
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = ((x - a.x) * (c.y - a.y) - (y - a.y) * (c.x - a.x)) / det
      const r = ((y - a.y) * (b.x - a.x) - (x - a.x) * (b.y - a.y)) / det, s = 1 - t - r
      if (s < 0 || t < 0 || r < 0) continue
      const k = y * W + x, z = a.z * s + b.z * t + c.z * r
      if (z <= fondo[k]) continue
      const u = a.u * s + b.u * t + c.u * r, v = a.v * s + b.v * t + c.v * r
      const sotto = det > 0 && a.f > .5 && a.f < 1.5 && u < .313
      const px = Math.min(2047, Math.floor(u * (sotto ? 1024 : 2048)))
      const py = Math.min(1535, Math.floor(1536 * (1 - (sotto ? (v - 1 / 3) * .5 : v))))
      const h = (py * 2048 + px) * 4
      if (atl[h + 3] < (sotto ? 145 : 87)) continue
      const l = Math.sqrt((a.l * s + b.l * t + c.l * r) * (sotto ? .66 : 1))
      fondo[k] = z
      for (let d = 0; d < 3; d++) rgb[k * 3 + d] = Math.min(255, l * (a.f >= 4 ? [226, 234, 246][d] : atl[h + d]))
    }
  }
  const file = join(dove, nome + '-' + process.pid + '.rgb')
  writeFileSync(file, rgb)
  magick(['-size', W + 'x' + H, '-depth', '8', file, '-resize', '50%', join(dove, nome + '.png')])
  unlinkSync(file)
}
if (prima) {
  const file = (d, nome) => join(d, nome + '.png')
  const riga = (label, a, b) => ['(', '-size', '720x44', '-background', '#192c43', '-fill', 'white', '-font', 'DejaVu-Sans', '-pointsize', '21', '-gravity', 'center', 'label:' + label, file(a, b), '-append', ')']
  for (const [pagina, specie] of [['rami', ['abete', 'larice', 'cirmolo']], ['cime', ['stretto', 'largo', 'alberello']]]) {
    const righe = specie.flatMap(nome => ['(', ...riga(nome + '     /     prima', prima, nome), ...riga(nome + '     /     dopo', dove, nome), '+append', ')'])
    magick([...righe, '-append', '-quality', '94', join(dove, 'natura-' + pagina + '.jpg')])
  }
}
