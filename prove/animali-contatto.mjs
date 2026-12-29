// node prove/animali-contatto.mjs [cartella prima]. Si misura la superficie
// trasformata, non la posizione nominale dell'impronta. Unità di gioco in metri.
import assert from 'node:assert/strict'
import { Ombre } from '../src/animali-tracce.js'
import { officina } from './animali-officina.mjs'

const oggi = await officina(), ieri = process.argv[2] ? await officina(process.argv[2]) : null
const zero = () => 0
function contatti(Corpo, { F, S, O }, hz, pendenza, velocita, andatura) {
  const C = Object.assign(new Corpo(O), { t: .6, fase: .25 })
  const M = new Float32Array(384), A = F.attributi, usati = [...new Set(F.indici[0].array)]
  const piedi = O.gambe.map(G => usati.filter(i => A.osso.array[4 * i] === G.ossa[3]).map(i => {
    const p = [0, 1, 2].map(j => A.position.getComponent(i, j) * F.scala + F.da[j])
    const pesi = []
    for (let j = 0; j < 4; j++) if (A.peso.array[i * 4 + j]) {
      const o = 12 * A.osso.array[i * 4 + j], w = A.peso.array[i * 4 + j] / 255
      pesi.push([o, w * p[0], w * p[1], w * p[2], w])
    }
    return pesi
  }))
  const suolo = (x, z) => pendenza * (z + .12 * x)
  let max = -Infinity, min = Infinity, tot = 0, campioni = 0, impronte = 0
  for (let i = 0; i < hz * 3; i++) {
    C.muovi(1 / hz, 0, velocita * i / hz, 0, velocita, andatura, suolo, zero)
    if (i < hz) continue
    C.scrivi(M, 0, 0, 0, 0)
    assert.ok(M.every(Number.isFinite), F.nome)
    for (let j = 0; j < 4; j++) {
      if (C.piedi[j].su) continue
      if (C.piedi[j].tocca) impronte++
      let h = Infinity
      for (const vertice of piedi[j]) {
        let y = 0
        for (const [o, X, Y, Z, W] of vertice) {
          y += M[o + 4] * X + M[o + 5] * Y + M[o + 6] * Z + M[o + 7] * W
          if (pendenza) y -= suolo(M[o] * X + M[o + 1] * Y + M[o + 2] * Z + M[o + 3] * W, M[o + 8] * X + M[o + 9] * Y + M[o + 10] * Z + M[o + 11] * W)
        }
        h = Math.min(h, y)
      }
      max = Math.max(max, h); min = Math.min(min, h)
      tot += Math.abs(h); campioni++
    }
  }
  assert.ok(campioni && (!velocita || impronte), F.nome + ' appoggi')
  return { max, min, media: tot / campioni, impronte }
}

const mm = x => Math.round(1000 * x)
for (const nome of oggi.TERRA) {
  const animale = await oggi.carica(nome), { F, S, O, posa } = animale, A = F.attributi
  for (const a of Object.values(A)) assert.equal(a.count, F.n, nome)
  for (const [j, idx] of F.indici.entries()) {
    assert.equal(idx.count, F.lod[j] * 3)
    assert.ok(idx.array.every(i => i < F.n))
  }
  const vicini = F.indici[0].array
  const primo = vicini.findIndex(i => A.pelo.array[4 * i + 3] && A.pelo.array[4 * i + 1] === 100)
  assert.ok(primo > 0 && (vicini.length - primo) / 3 <= 4350)
  const base = vicini[primo]
  for (const idx of F.indici.slice(1)) assert.ok(idx.array.every(i => i < base), nome + ' volume del pelo')
  let palpebre = 0, muso = 0
  for (let i = 0; i < F.n; i++) {
    const b = i * 4
    assert.equal(A.peso.array[b] + A.peso.array[b + 1] + A.peso.array[b + 2] + A.peso.array[b + 3], 255)
    if (A.pelo.array[b + 1] === 180 && A.pelo.array[b + 2]) palpebre++
    if (i >= base) {
      const n = Math.hypot(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i))
      assert.ok(n > .98 && n < 1.02, nome + ' normale ' + i)
    }
    // La pelle di fronte alle orbite deve seguire il cranio, senza rimanere attaccata al petto.
    const z = A.position.getZ(i) * F.scala + F.da[2], y = A.position.getY(i) * F.scala + F.da[1]
    if (nome === 'lupo' && z > .565 && z < .61 && y > .8 && y < .85 && !A.pelo.array[b + 1]) {
      let testa = 0
      for (let j = b; j < b + 4; j++) if (A.osso.array[j] === 5) testa += A.peso.array[j]
      assert.equal(testa, 255, 'orbita')
      muso++
    }
  }
  assert.ok(palpebre > 100)
  const campo = new oggi.Disegno(new oggi.three.Scene()), X = campo.aggiungi(F, S)
  campo.comincia(0, 0, 0)
  const { C } = posa({ ulula: nome === 'lupo' ? 1 : 0 })
  const q = []
  for (const d of [1, 1.5, 400]) {
    assert.ok(campo.metti(X, C, d))
    q.push(C.strizza)
  }
  campo.finisci()
  const ombre = new Ombre(new oggi.three.Scene(), (x, z) => .32 * z + .08 * x)
  ombre.comincia(); ombre.animale(C, 2); ombre.finisci()
  assert.equal(ombre.g.instanceCount, 5)
  for (let j = 0; j < 5; j++) {
    assert.ok(Math.abs(ombre.B.getZ(j) - .08) < .0001)
    assert.ok(Math.abs(ombre.B.getW(j) - .32) < .0001)
  }
  ombre.comincia(); ombre.animale(C, 83); ombre.finisci()
  assert.equal(ombre.g.instanceCount, 0)
  assert.ok(X.livelli[0].o.castShadow && X.livelli[0].o.customDepthMaterial && X.livelli[1].o.castShadow)
  assert.equal(X.livelli[0].g.instanceCount, 2)
  assert.equal(X.livelli[0].chi.getX(1), Math.fround(1 + .25 * q[1]))
  assert.equal(X.livelli[2].chi.getX(0), 2)
  if (nome === 'lupo') {
    radici(F, oggi.three)
    assert.ok(muso > 15 && C.muso[1] > 1 && C.strizza > .3)
    const mascella = c => Math.acos(Math.min(1, c.R[48] * c.R[57] + c.R[49] * c.R[58] + c.R[50] * c.R[59]))
    assert.ok(mascella(posa().C) - mascella(C) > .12)
    const lento = posa().C
    let ampio = 0
    for (let f = 0; f < 420; f++) {
      lento.ansima = f / 420
      const prima = lento.respiro
      lento.muovi(1 / 60, 0, 0, 0, 0, 'passo', zero, zero)
      assert.ok((lento.respiro - prima + Math.PI * 2) % (Math.PI * 2) < .18)
      ampio = Math.max(ampio, lento.strizza)
    }
    assert.ok(ampio > .97)
  }
  const corsa = contatti(oggi.Corpo, animale, 60, 0, S.corre, S.corsa)
  const vecchio = ieri && contatti(ieri.Corpo, await ieri.carica(nome), 60, 0, S.corre, S.corsa)
  const passo = contatti(oggi.Corpo, animale, 60, .32, S.passo, 'passo')
  const trotto = contatti(oggi.Corpo, animale, 60, 0, S.trotta, 'trotto')
  const lento = contatti(oggi.Corpo, animale, 30, 0, S.corre, S.corsa)
  const valori = [corsa, passo, trotto, lento].map(q => mm(q.max) + '/' + mm(q.min))
  console.log(nome, (vicini.length - primo) / 3, 'triangoli aggiunti · distacco/affondo mm · corsa, pendio, trotto, 30 Hz', ...valori, vecchio ? '· prima in corsa ' + mm(vecchio.max) : '')
  assert.ok(trotto.max < .01 && lento.max < .01 && corsa.max < .01 && corsa.min > -.01 && passo.max < .01 && passo.min > -.01)
}

// Ricuce le copie dei vertici separate dai tagli UV, individua ogni dente
// e ne interseca i triangoli con la gengiva che segue lo stesso osso.
function radici(F, THREE) {
  const A = F.attributi, I = F.indici[0].array, p = A.position
  const punti = new Map(), denti = [], gengive = []
  function punto(i) {
    const k = p.array.slice(3 * i, 3 * i + 3).join('/')
    if (!punti.has(k)) punti.set(k, new THREE.Vector3().fromBufferAttribute(p, i).multiplyScalar(F.scala).add(new THREE.Vector3(...F.da)))
    return punti.get(k)
  }
  for (let j = 0; j < I.length; j += 3) {
    const i = I[j], m = A.pelo.array[4 * i + 1]
    if (m !== 120 && !(m === 160 && A.pelo.array[4 * i + 3])) continue
    const t = [punto(i), punto(I[j + 1]), punto(I[j + 2])]
    t.osso = A.osso.array[4 * i]
    if (m === 120) denti.push(t)
    else gengive.push(t)
  }
  const ray = new THREE.Ray(), hit = new THREE.Vector3()
  let coppie = 0
  while (denti.length) {
    const parte = [denti.pop()], vertici = new Set(parte[0])
    for (let n = 0; n < parte.length; n++) for (let j = denti.length - 1; j >= 0; j--) if (denti[j].some(v => vertici.has(v))) {
      parte.push(denti[j]); for (const v of denti[j]) vertici.add(v)
      denti.splice(j, 1)
    }
    const incontra = (a, b) => a.some((v, i) => {
      ray.origin.copy(v); ray.direction.subVectors(a[(i + 1) % 3], v)
      const l = ray.direction.lengthSq()
      ray.direction.normalize()
      return ray.intersectTriangle(...b, false, hit) && v.distanceToSquared(hit) <= l + 1e-12
    })
    const ok = parte.some(t => gengive.some(g => t.osso === g.osso && (incontra(t, g) || incontra(g, t))))
    if (ok) coppie++
    else assert.fail('dente fuori dalla gengiva')
  }
  assert.equal(coppie, 18)
}
