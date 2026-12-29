// node prove/volti-vicini.mjs [cartella-output] [cartella-prima]
import * as THREE from 'three'
import { writeFileSync, unlinkSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { join } from 'node:path'
import { conBocca, MOSSE } from '../src/volti.js'
import { dove, prima, modelli, cast, attore, magick, foto } from './volti-modello.mjs'

// Proiezione in software della geometria di Three.js, deformata con gli stessi
// nove pesi del dialogo. Il test di copertura distingue pelle, occhi e arcate.
function scatto(id, teste, stato, rot, nome) {
  const chi = cast[id], occhi = 'palpebre' in stato || 'guardaX' in stato
  const W = nome ? 1280 : 360, H = W * .4, k = W / (occhi ? .115 : .088)
  const Z = new Float32Array(W * H).fill(-10), parte = new Uint8Array(W * H)
  const pix = nome && Buffer.alloc(W * H * 3, 10), pelle = foto[chi.base]
  const sx = Math.sin(rot), cz = Math.cos(rot)
  for (const [j, o] of teste.entries()) {
    if (occhi && j) continue
    const g = o.geometry, I = g.index.array, { position: p, uv, color, normal: n } = g.attributes
    const V = []
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      for (const a in stato) {
        const d = g.morphAttributes.position[MOSSE[a]]
        x += stato[a] * d.getX(i)
        y += stato[a] * d.getY(i)
        z += stato[a] * d.getZ(i)
      }
      const u = uv ? uv.getX(i) * 1024 : 0, v = uv ? uv.getY(i) * 1024 : 0
      z -= occhi ? .112 : .123
      V.push({
        x: W / 2 + k * (x * cz - z * sx), y: H / 2 - k * (y - (occhi ? 1.686 : 1.61)),
        z: z * cz + x * sx, u, v,
        l: Math.sqrt(.22 + .78 * Math.max(0, (.2 * n.getX(i) + .5 * n.getY(i) + .84 * n.getZ(i)) * (j && n.getZ(i) < 0 ? -1 : 1))),
        c: color && [color.getX(i), color.getY(i), color.getZ(i)],
      })
    }
    for (let i = 0; i < I.length; i += 3) {
      const a = V[I[i]], b = V[I[i + 1]], c = V[I[i + 2]]
      const D = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
      if (!D || (!j && D > 0)) continue
      const x0 = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x))), x1 = Math.min(W - 1, Math.max(a.x, b.x, c.x))
      const y0 = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y))), y1 = Math.min(H - 1, Math.max(a.y, b.y, c.y))
      for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
        const t = ((X - a.x) * (c.y - a.y) - (Y - a.y) * (c.x - a.x)) / D
        const r = ((Y - a.y) * (b.x - a.x) - (X - a.x) * (b.y - a.y)) / D, s = 1 - r - t
        if (s < 0 || t < 0 || r < 0) continue
        const k = Y * W + X, z = a.z * s + b.z * t + c.z * r
        if (z <= Z[k]) continue
        const u = a.u * s + b.u * t + c.u * r, v = a.v * s + b.v * t + c.v * r
        if (!j && u < 200.7 && v > 614) continue
        Z[k] = z
        const occhio = u > 205 && u < 370 && v > 825
        parte[k] = j ? (a.c[1] + b.c[1] + c.c[1] > .45 ? 3 : 4) : occhio ? 2 : 1
        if (occhio && (u - 268.5) ** 2 + (v - 953) ** 2 < 20 ** 2) parte[k] = X < W / 2 ? 5 : 6
        if (!pix) continue
        const l = a.l * s + b.l * t + c.l * r
        const off = (Math.floor(u) + 1024 * Math.floor(v)) * 3
        for (let ch = 0; ch < 3; ch++) {
          const canale = j ? 255 * Math.sqrt(a.c[ch] * s + b.c[ch] * t + c.c[ch] * r) : pelle[off + ch]
          pix[3 * k + ch] = Math.min(255, canale * l)
        }
      }
    }
  }
  if (pix) {
    const temp = join(dove, 'ritratto-' + process.pid + '.rgb')
    writeFileSync(temp, pix)
    magick(['-size', W + 'x' + H, '-depth', '8', temp, '-resize', '50%', join(dove, nome + '.png')])
    unlinkSync(temp)
  }
  const copertura = [0, 0, 0, 0, 0, 0, 0]
  let centro = 0, fori = 0
  for (let i = 0; i < parte.length; i++) {
    const p = parte[i]
    copertura[p]++
    if (!p && Math.abs(i%W - W/2) < k*.005 && Math.abs(i/W-H/2) < k*.009) fori++
    if (p === 5 || p === 6) centro += i % W
  }
  copertura[2] += copertura[5] + copertura[6]
  copertura.centro = centro / W / (copertura[5] + copertura[6])
  copertura.fori = fori
  return copertura
}

const prove = !dove || !!prima
let comuni, estremi = 0, visibili = 0, smalto = 0, punti = 0
for (const [id, chi] of Object.entries(cast)) {
  const teste = attore(id), g = teste[0].geometry, arcate = teste[1].geometry
  const p = g.attributes.position, t = g.morphAttributes.position
  const campione = ['toni', 'milo', 'greta'].includes(id)
  const nome = s => dove && campione ? id + '-' + s : null
  const dx = scatto(id, teste, {palpebre: 0, guardaX: .8, guardaY: -.4}, .4, nome('aperti-destra'))
  const sx = scatto(id, teste, {palpebre: 0, guardaX: -.8, guardaY: -.4}, .4, nome('aperti-sinistra'))
  const aperti = scatto(id, teste, {palpebre: 0}, 0, nome('riposo'))
  const chiusi = scatto(id, teste, {palpebre: 1}, 0, nome('battito'))
  const lato = scatto(id, teste, {palpebre: .98, guardaX: .8, guardaY: -.4}, .4, nome('guarda'))
  const parlata = scatto(id, teste, {apri: .60, sorriso: .7}, -.12, nome('sorriso'))
  const labbra = scatto(id, teste, {apri: 0}, 0)
  visibili += lato[2] + chiusi[2]
  smalto += labbra[3]
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 1.65 && (t[MOSSE.guardaX].getX(i) || t[MOSSE.guardaY].getY(i))) punti++
  if (!prove) continue
  for (const lato of [-.94, .94]) {
    const profilo = scatto(id, teste, {apri: .28, sorriso: .72}, lato)
    assert.equal(profilo.fori, 0, id + ' attraverso le labbra')
  }
  comuni ??= arcate
  assert.equal(arcate, comuni)
  assert.equal(t.length, 9)
  const origine = modelli[chi.base].geometry, extra = g.userData.verticiProfilo
  assert(extra > 600 && extra < 1050, id + ' dettaglio dei contorni')
  assert.equal(p.count, origine.attributes.position.count + extra + 97)
  // Ogni lato interno diviso aggiunge due facce. Le labbra aggiungono
  // 32 triangoli sul bordo, 64 sulla parete e 16 in fondo alla bocca.
  assert.equal(g.index.count, origine.index.count + 3 * (2 * extra + 112))
  const lim = origine.attributes.position.count
  const occorrenze = new Map()
  for (let i=0; i<g.index.count; i+=3) for(let j=0; j<3; j++) {
    const a=g.index.getX(i+j), b=g.index.getX(i+(j+1)%3)
    if(a<lim || a>=lim+extra) continue
    assert.notEqual(a,b)
    const k=a*p.count+b
    occorrenze.set(k,(occorrenze.get(k)??0)+1)
    const h=a*p.count+g.index.getX(i+(j+2)%3)
    occorrenze.set(h,(occorrenze.get(h)??0)-1)
  }
  assert([...occorrenze.values()].every(v=>v===0), id+' bordi chiusi')
  for (const A of [...Object.values(g.attributes), ...t]) {
    assert.equal(A.count, p.count)
    assert(A.array.every(Number.isFinite))
  }
  for (let i = p.count - 97; i < p.count; i++) {
    assert.equal(teste[0].skeleton.bones[g.attributes.skinIndex.getX(i)].name, 'Head')
    assert.equal(g.attributes.skinWeight.getX(i), 1)
  }
  assert(aperti[2] > 2000 && parlata[3] > 2300, id)
  for (const s of [aperti, sx, dx]) {
    assert(s[5] > 220 && s[6] > 220, id + ' iride sinistra e destra sempre visibili')
  }
  const sorride = scatto(id, teste, {palpebre:0, sorriso:1, apri:.36}, 0)
  assert(sorride[5]>220 && sorride[6]>220, id + ' sorriso con entrambe le iridi visibili')
  assert(sorride[2]<aperti[2], id + ' la guancia si alza con il sorriso')
  const ride = scatto(id, teste, {palpebre:1, sorriso:1, apri:.5, guardaX:.7, guardaY:-.3}, .35)
  assert.equal(ride[2],0,id+' battito durante la risata')
  assert(dx.centro > sx.centro + .035, id + ' spostamento delle iridi')
  for (const [x, y, a] of [[-1, -.8, -.5], [1, -.8, .5], [1, .5, 0], [-1, .5, .5]]) {
    const esposto = scatto(id, teste, {palpebre:.96, guardaX:x, guardaY:y}, a)
    estremi += esposto[2]
    if (esposto[2]) console.log(id, x, y, a, esposto[2])
  }
}
console.log('Attori e passanti', Object.keys(cast).length, '· punti della bocca mossi dallo sguardo', punti)
console.log('Pixel visibili a palpebre chiuse', visibili, '· sguardi estremi', estremi, '· smalto a riposo', smalto)
if (prove) {
  assert.equal(punti, 0)
  assert.equal(visibili, 0)
  assert.equal(estremi, 0)
  assert.equal(smalto, 0)
  const t = comuni.morphAttributes.position
  for (const a of t) assert(a.array.every(Number.isFinite))
  for (let i = 0; i < 960; i++) {
    const giu = i >= 480
    if (giu) assert(t[MOSSE.apri].getY(i) < -.016)
    else assert.equal(t[MOSSE.apri].getY(i), 0)
  }
  for (const [base, originale] of Object.entries(modelli)) {
    const gruppo = new THREE.Group(), cui = originale.clone()
    gruppo.add(cui)
    const [testa, bocca] = conBocca({ atleta: { gruppo } }, base)
    assert.equal(testa.geometry.attributes.position.count, originale.geometry.attributes.position.count)
    assert.equal(bocca.geometry, comuni)
    console.log(base, 'triangoli a dialogo', originale.geometry.index.count / 3 + 112, 'bocca', comuni.index.count / 3)
  }
}
if (prima) {
  const riga = (label, dir, nome) => ['(', '-size', '640x40', '-background', '#192c43', '-fill', 'white', '-font', 'DejaVu-Sans', '-pointsize', '20', '-gravity', 'center', 'label:' + label, join(dir, nome + '.png'), '-append', ')']
  const nomi = [['Toni, occhi aperti', 'toni-aperti-destra'], ['Greta, battito laterale', 'greta-guarda'], ['Milo, battito laterale', 'milo-guarda'], ['Toni, sorriso', 'toni-sorriso']]
  const righe = nomi.flatMap(([label, nome]) => ['(', ...riga(label + '     /     prima', prima, nome), ...riga(label + '     /     dopo', dove, nome), '+append', ')'])
  magick([...righe, '-append', '-quality', '94', join(dove, 'volti-vicini.jpg')])
}
