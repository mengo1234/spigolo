// node prove/laccio-gente.mjs — il laccio del bastoncino contro il guanto vero della gente: destra, sinistra, adulti e bambini, da vicino e a media distanza.
import assert from 'node:assert/strict'
import { Matrix4, Vector3 } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { cuci, INDICE, POSTO } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { laccioGente, PIANO, GIRO } from '../src/laccio-gente.js'

const v = new Vector3(), q = new Vector3(), p = new Vector3(), M = new Matrix4()
const { cima, fondo } = PIANO, L = Math.hypot(fondo[0] - cima[0], fondo[1] - cima[1]), d = [(fondo[0] - cima[0]) / L, (fondo[1] - cima[1]) / L]
// Distanza con segno dal giro (positiva = dentro il laccio), in millimetri.
function dentro(x, t) {
  let D = Infinity, in_ = false
  for (let i = 0, j = GIRO.length - 1; i < GIRO.length; j = i++) {
    const [ax, at] = GIRO[j], [bx, bt] = GIRO[i], k = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (t - at) * (bt - at)) / ((bx - ax) ** 2 + (bt - at) ** 2)))
    D = Math.min(D, Math.hypot(x - ax - k * (bx - ax), t - at - k * (bt - at))); if ((at > t) !== (bt > t) && x < (bx - ax) * (t - at) / (bt - at) + ax) in_ = !in_
  }
  return in_ ? D : -D
}
let peggio = Infinity, largo = 0, visti = 0, appesi = Infinity, neve = Infinity
for (const [i, tipo] of [[1, 'sciatore'], [5, 'sciatore'], [8, 'sciatrice'], [3, 'bambino'], [4, 'bambina']]) {
  const { o, n, vai } = sciatore(i, 0, false, tipo), bimbo = tipo.startsWith('bamb'), spec = vesti(tipo, i * 7 + 3, { cappello: true, casco: true })
  o.k = bimbo ? .73 : 1; o.C.bimbo = bimbo; o.P = new Posa(spec.forma, spec.scala * (bimbo ? 1 : .96))
  const m = [new Matrix4(), new Matrix4()]; o.lacci = { m, setMatrixAt(j, A) { m[j].copy(A) }, instanceMatrix: {} }
  for (let f = 0; f < 20; f++) vai(1 / 60)
  for (const l of [0, 1]) {
    const g = cuci([{ ...spec, riga: 0 }], l), { position, ossa4, pesi4, chi } = g.attributes
    for (const lato of [0, 1]) {
      assert(o.prese[lato].attiva); assert(lato ? m[1].determinant() < 0 : m[0].determinant() > 0, 'la destra è allo specchio')
      M.copy(m[lato]).invert(); const mie = new Set(Object.entries(INDICE).filter(([k]) => k.startsWith(lato ? 'R_' : 'L_')).map((x) => x[1])); let giu = -Infinity, dorso = Infinity
      for (let j = 0; j < position.count; j++) {
        const c = chi.getX(j); if (c < POSTO.guanti || c >= POSTO.cappuccio || !mie.has(ossa4.getX(j))) continue
        p.set(0, 0, 0); let w = 0
        for (let a = 0; a < 4; a++) { const k = pesi4.array[4 * j + a] / 255, b = ossa4.array[4 * j + a]; if (!k) continue; q.fromBufferAttribute(position, j); o.P.punto(v, b, q.x - o.P.r[b * 3], q.y - o.P.r[b * 3 + 1], q.z - o.P.r[b * 3 + 2]); p.addScaledVector(v, k); w += k }
        p.divideScalar(w).applyMatrix4(M); const y = p.y - cima[0], z = p.z - cima[1], t = (y * d[0] + z * d[1]) * 1000, h = -y * d[1] + z * d[0]
        // Il pollice e l'indice passano sopra il nastro, come nella presa vera: si guardano dorso e polso.
        if (Math.abs(h) > .0062 || t < 20 || t > 150 || p.x > -.02) continue
        const s = dentro(p.x * 1000, t); peggio = Math.min(peggio, s); if (s < .3) assert.fail(`${tipo} ${i} livello ${l} lato ${lato}: il guanto esce di ${(-s).toFixed(1)} mm a ${t.toFixed(0)}`)
        giu = Math.max(giu, t); dorso = Math.min(dorso, p.x * 1000); visti++
      }
      largo = Math.max(largo, dorso + 66)
    }
    g.dispose()
  }
  // Mano aperta: il laccio resta appeso al fermo del suo bastone, pende e non entra nella neve; e ci arriva senza scatti.
  const quote = (j) => laccioGente(1, 0).attributes.position, prima = m.map((x) => x.clone())
  n.giu = 1; vai(1 / 60)
  for (const j of [0, 1]) for (let e = 0; e < 16; e++) assert(Math.abs(m[j].elements[e] - prima[j].elements[e]) < 1.2, 'scatto del laccio')
  for (let f = 0; f < 90; f++) {
    vai(1 / 60)
    for (const j of [0, 1]) {
      const fermo = v.set(0, ...cima).applyMatrix4(o.aste.m[j]).distanceTo(q.set(0, ...cima).applyMatrix4(m[j])); assert(fermo < .0005, `staccato dal fermo di ${(fermo * 1000).toFixed(1)} mm`)
      assert(j ? m[j].determinant() < 0 : m[j].determinant() > 0)
    }
  }
  for (const j of [0, 1]) {
    const P = quote(j); let giu = Infinity, sotto = 0; v.set(0, ...cima).applyMatrix4(m[j])
    for (let e = 0; e < P.count; e++) { p.fromBufferAttribute(P, e).applyMatrix4(m[j]); giu = Math.min(giu, p.y); sotto = Math.max(sotto, v.y - p.y) }
    appesi = Math.min(appesi, sotto); neve = Math.min(neve, giu); assert(giu > -.03, 'laccio sotto la neve ' + giu); assert(v.y < .2 || sotto > .09 * o.k, 'non pende: ' + sotto)
  }
}
assert(visti > 100 && largo < 14, 'laccio troppo largo: ' + largo)
for (const l of [0, 1]) {
  const g = laccioGente(l, 0xff8800), n = g.index.count / 3; assert(n < [2200, 320][l], 'triangoli ' + n)
  const { position: P, normal: N } = g.attributes; for (let i = 0; i < P.count; i++) assert(Number.isFinite(P.getX(i)) && Math.abs(Math.hypot(N.getX(i), N.getY(i), N.getZ(i)) - 1) < .02)
}
console.log('appeso: scende almeno', (appesi * 1000).toFixed(0), 'mm, quota minima', (neve * 1000).toFixed(0), 'mm')
console.log(visti, 'vertici del guanto; margine minimo', peggio.toFixed(1), 'mm; gioco sul dorso', largo.toFixed(1), 'mm; triangoli', [0, 1].map((l) => laccioGente(l, 0xff8800).index.count / 3).join(' / '))
