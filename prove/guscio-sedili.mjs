// node prove/guscio-sedili.mjs — dietro ai sedili c'è un guscio solo: nessuna fessura, niente che buca il vetro, imbottiture sempre davanti.
import assert from 'node:assert/strict'
import * as T from 'three'
import { cabina, giro, seggiola, sgrossata, STILI, colorati, largoPosto } from '../src/veicoli.js'
import { pancaIntera, pancaMedia, RETRO_ALTO, RETRO_BASSO, RETRO_LONTANO, vascaSeggiola } from '../src/guscio-sedili.js'
const raggi = new T.Raycaster(), p = new T.Vector3(), v = new T.Vector3(), mat = new T.MeshBasicMaterial({ side: T.DoubleSide }), tri = (g) => (g.index?.count ?? g.attributes.position.count) / 3
const maglia = (g) => { g.computeBoundingSphere(); const o = new T.Mesh(g, mat); o.updateMatrixWorld(); return o }
const spara = (o, da, verso) => { raggi.set(p.set(...da), v.set(...verso).normalize()); return raggi.intersectObject(o)[0] }
const volume = (g) => { let s = 0; const q = g.index ? g.toNonIndexed() : g, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), P = q.attributes.position; for (let i = 0; i < P.count; i += 3) s += a.fromBufferAttribute(P, i).dot(b.fromBufferAttribute(P, i + 1).cross(c.fromBufferAttribute(P, i + 2))) / 6; return s }
// fitte dove due posti si toccano e contro la parete, rade in mezzo
const fitto = (L, giunti, passo = 0.1) => { const X = giunti.flatMap((g) => [-0.012, -0.006, 0, 0.006, 0.012].map((d) => g + d)); for (let x = -L; x <= L + 1e-6; x += passo) X.push(x); return X.filter((x) => Math.abs(x) <= L + 1e-6) }
const XX = fitto(0.86, [-0.8, -0.4, 0, 0.4, 0.8])
const conta = {}
const forme = { intera: (l) => pancaIntera(l), leggera: null, media: (l) => pancaMedia(l) }
forme.leggera = (l) => { let P; sgrossata(() => { P = pancaIntera(l); return new T.BoxGeometry() }); return P } // la seconda volta sgrossata costruisce la leggera
for (const [nome, fa] of Object.entries(forme)) for (const lato of [-1, 1]) {
  const P = fa(lato), g = colorati(P), o = maglia(g), guscio = P[0][0], G = maglia(guscio), c = maglia(colorati(P.slice(1, 5)))
  conta[nome] = tri(g)
  // chiuso e con le facce in fuori: un volume vero, positivo, fra 40 e 160 litri
  const litri = volume(guscio) * 1000; assert(litri > 40 && litri < 160, `${nome} ${lato}: volume ${litri.toFixed(0)} litri`)
  // da dentro verso il vetro e da fuori verso dentro: da una parete all'altra c'è sempre il guscio
  for (const x of XX) for (let y = -3.02; y <= -2.53; y += 0.07) {
    assert(spara(G, [x, y, 0], [0, 0, lato]), `${nome}: fessura a x ${x.toFixed(2)} y ${y.toFixed(2)}`)
    const f = spara(G, [x, y, lato * 1.6], [0, 0, -lato]); assert(f && f.face.normal.z * lato > 0, `${nome}: retro girato a x ${x.toFixed(2)} y ${y.toFixed(2)}`)
  }
  for (const x of XX) if (Math.abs(x) <= 0.8) for (let d = 0.52; d < 0.84; d += 0.1) { const s = spara(o, [x, -2.2, lato * d], [0, -1, 0]); assert(s && s.point.y > -3.17, `${nome}: seduta aperta a x ${x.toFixed(2)} d ${d.toFixed(2)}`) }
  // le imbottiture stanno davanti al guscio, e fra una e l'altra si vede il canale
  for (let k = 0; k < 4; k++) for (let u = -0.9; u <= 0.91; u += 0.3) for (let y = -3.0; y <= -2.6; y += 0.08) {
    const da = [-0.6 + k * 0.4 + u * 0.196, y, 0], a = spara(c, da, [0, 0, lato]), b = spara(G, da, [0, 0, lato]); assert(a && a.distance < b.distance - 0.004, `${nome}: il guscio buca l'imbottitura ${k} a u ${u.toFixed(2)} y ${y.toFixed(2)}`) }
  for (const x of [-0.4, 0, 0.4]) { const a = spara(o, [x, -2.8, 0], [0, 0, lato]), b = spara(o, [x + 0.1, -2.8, 0], [0, 0, lato]); assert(a.distance - b.distance > 0.012, `${nome}: manca il canale a x ${x}`) }
  // niente passa la parete o il vetro
  const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const [x, y, z] = [q.getX(i), q.getY(i), q.getZ(i) * lato]; if (y < -3.5) continue; const cx = giro(y, 2)[0], fondo = giro(y, 2 + Math.min(1, Math.max(0, (1 - x / cx) / 2)), -0.008)[2], fianco = giro(y, 1, -0.008)[0]; assert(z < fondo && Math.abs(x) < fianco, `${nome}: esce dalla cabina in ${x.toFixed(3)} ${y.toFixed(3)} ${z.toFixed(3)}`) }
}
const F = sgrossata(cabina); conta.cabina = tri({ attributes: { position: { count: F.nero.userData.magri[0] } } })
assert(conta.intera < 5200 && conta.media < 700, JSON.stringify(conta))
{ // da lontano il guscio si vede ancora: la striscia chiara c'è sulle due testate, alla quota giusta
  const { position: q, color: c } = F.lontano.attributes, k = new T.Color(), lati = new Set(); for (let i = 0; i < q.count; i++) if (k.fromBufferAttribute(c, i).getHex() === RETRO_LONTANO) { assert(q.getY(i) > RETRO_BASSO - 1e-4 && q.getY(i) < RETRO_ALTO + 1e-4); lati.add(Math.sign(q.getZ(i))) }
  assert.equal(lati.size, 2, 'manca il guscio sulla sagoma lontana') }
// le seggiole: lungo tutta la fila, all'altezza della schiena, non passa più luce
for (const nome of Object.keys(STILI)) for (const posti of [2, 6, 8]) {
  const S = seggiola(posti, nome); if (S.semplice) continue
  const o = maglia(S.sedili), L = posti * largoPosto(posti)
  for (const x of fitto(L / 2 - 0.03, Array.from({ length: posti - 1 }, (_, i) => (i + 1) * L / posti - L / 2), 0.4)) for (const y of [-2.9, -2.75, -2.6, -2.45, -2.40]) if (y < -2.5 || Math.abs(x) < L / 2 - 0.12) assert(spara(o, [x, y, 1], [0, 0, -1]), `${nome} ${posti}: fessura a x ${x.toFixed(2)} y ${y}`)
  const vasca = spara(o, [0.013, -2.6, -2], [0, 0, 1]); assert(vasca && vasca.face.normal.z < 0, `${nome} ${posti}: retro girato`)
  // il bordo segue le sedute: più alto dietro i posti che fra l'uno e l'altro, e gli angoli in alto sono tondi
  let magra; sgrossata(() => { magra = vascaSeggiola(L - 0.02, 0x20262d, posti)[0]; return new T.BoxGeometry() })
  for (const G of [vascaSeggiola(L - 0.02, 0x20262d, posti)[0], magra]) { // da vicino e da lontano
  const V = maglia(colorati([G])), orlo = (x) => { const s = spara(V, [x, -1.5, -0.36], [0, -1, 0]); return s ? s.point.y : -9 }, P = L / posti
  if (posti > 2) for (let k = 1; k < posti - 2; k++) assert(orlo(-L / 2 + (k + 0.5) * P) > orlo(-L / 2 + (k + 1) * P) + 0.09, `${nome} ${posti}: bordo dritto al posto ${k}`)
  assert(orlo(-L / 2 + 0.12) > orlo(-L / 2 + 0.035) + 0.05, `${nome} ${posti}: angolo vivo`) }
  for (const [q] of vascaSeggiola(L - 0.02, 0x20262d, posti).slice(1, 1 + 2 * posti)) { q.computeVertexNormals(); assert(q.attributes.normal.getZ(5) < -0.5, `${nome} ${posti}: nervatura girata, da dietro non si vede`) }
  conta[`${nome} ${posti}`] = tri(S.sedili)
}

console.log('guscio unico: nessuna fessura', conta)
