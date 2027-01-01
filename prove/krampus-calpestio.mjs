// Chi arriva a piedi quando i pezzi veri dei Krampus non ci sono ancora: le copie lo fermano, nelle stanze chiuse non si entra, e appena arriva la casa vera calpestio.js sente quella.
// Prima: node prove/krampus-cotto.mjs 0/4 … 3/4. Poi: node prove/krampus-calpestio.mjs
import * as THREE from 'three'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { cotti } from './krampus-cotto.mjs'
process.on('unhandledRejection', (e) => { if (!/BASE_URL/.test(e?.message)) throw e })
const { lontano } = await import('../src/krampus-lontano.js'), { STANZE } = await import('../src/krampus-maglie.js'), { pezzi, suLaGriglia } = await import('../src/krampus-officina.js'), { Calpestio } = await import('../src/calpestio.js'), { nelMondo, versoLocale } = await import('../src/krampus-posti.js')
const T = { Float32Array, Int8Array, Uint8Array, Uint8ClampedArray, Uint16Array, Int16Array, Uint32Array, Int32Array }, k = cotti(), err = [], dico = (ok, t) => { console.log(ok ? 'ok  ' : 'NO  ', t); if (!ok) err.push(t) }; if (!k) { console.log('mancano i pezzi pronti: node prove/krampus-cotto.mjs'); process.exit(1) }
const apri = (id) => { const F = readFileSync(`prove/uscite/cotti/${k}-${id}.bin`), B = F.buffer.slice(F.byteOffset, F.byteOffset + F.length), n = new DataView(B).getUint32(4, true); return JSON.parse(new TextDecoder().decode(new Uint8Array(B, 8, n)), (q, v) => (v && v.$ ? new T[v.$](B, 8 + n + v.da, v.n) : v)) }
const L = pezzi(suLaGriglia(apri('neve').h)), mat = new THREE.MeshStandardMaterial(), vetro = new THREE.MeshStandardMaterial({ transparent: true }); mat.onBeforeCompile = () => {}; const fine = (g) => { let r; while (!(r = g.next()).done); return r.value }
const F = fine(lontano(new Uint8Array(gunzipSync(readFileSync('public/krampus/lontano.dat'))), L, (nome) => [nome === 'muratura' ? mat : vetro, null])), casa = new THREE.Group(); casa.add(F.G, ...F.copie); casa.updateMatrixWorld(true)
dico(F.copie.length === L.length, `una copia per ogni pezzo (${F.copie.length})`)
const vera = (p) => { const R = new THREE.Group(); R.name = p.id; R.position.set(p.x, p.y, p.z); R.rotation.y = p.giro; for (const m of apri(p.id).maglie) { if (m.tipo !== 'muratura') continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.p, 3)); g.setIndex(new THREE.BufferAttribute(m.i, 1)); const o = new THREE.Mesh(g, mat); o.userData.tipo = m.tipo; R.add(o) } return R }
const M = { krampus: casa }, prepara = (C, p) => { for (let i = 0; i < 4000; i++) { C.passo(p.x, p.z, p.y, 0, 0, 1000); if (C.ora && !C.dopo && i > 60) break } }
let entrati = [], senza = [], muri = 0, giri = 0
for (const c of STANZE) {
  const p = L.find((q) => q.id === c.id), C = new Calpestio(M), w = (c.w ?? c.r * 2) / 2, d = (c.d ?? c.r * 2) / 2; prepara(C, p); let dentro = 0
  for (let a = 0; a < 24; a++) { const g = a * Math.PI / 12, da = nelMondo(c, Math.cos(g) * (w + 3), Math.sin(g) * (d + 3)), q = { ...da }, v = { x: (c.x - da.x) / 200, z: (c.z - da.z) / 200 }; for (let i = 0; i < 200; i++) { q.x += v.x; q.z += v.z; if (C.spingi(q, p.y)) muri++ } const [x, z] = versoLocale(c, q.x, q.z); giri++; if (Math.abs(x) < w * 0.7 - 0.3 && Math.abs(z) < d * 0.7 - 0.3) dentro++ } if (dentro) entrati.push(`${c.id} ${dentro}`)
  const y = C.piano(p.x, p.z, p.y + 0.3)?.y; if (y === undefined || Math.abs(y - p.y) > 0.2) senza.push(`${c.id} ${y === undefined ? 'niente' : (y - p.y).toFixed(2)}`)
}
dico(!entrati.length, `${giri} camminate contro le ${STANZE.length} stanze chiuse, fermate ${muri} volte; entrati: ${entrati.join(', ') || 'nessuno'}`); dico(!senza.length, `chi si trova già dentro ha il pavimento sotto i piedi; senza: ${senza.join(', ') || 'nessuna'}`)
{ // arriva la casa vera
  for (const id of ['capo', 'lunga', 'palafitta', 'yurta']) { const p = L.find((q) => q.id === id), c = STANZE.find((q) => q.id === id), C = new Calpestio(M); prepara(C, p); const prima = C.ora.firma; casa.add(vera(p)); F.togli(id); casa.updateMatrixWorld(true); let n = 0, vuoto = 0; while (C.ora?.firma === prima && n < 400) { C.passo(p.x, p.z, p.y, 0, 0, 1.6); if (!C.ora) vuoto++; n++ } const y = C.piano(p.x, p.z, p.y + 0.3)?.y, porta = nelMondo(c, c.porta ?? 0, (c.d ?? 7) / 2 + 2)
    dico(C.ora && C.ora.firma !== prima && !vuoto && y !== undefined && Math.abs(y - p.y) < 0.2, `${id}: la casa vera si sente dopo ${n} quadri, senza un attimo di vuoto; pavimento a ${y === undefined ? '—' : ((y - p.y) * 100).toFixed(0) + ' cm'}`) } }
console.log(err.length ? err.length + ' da rifare' : 'tutto bene'); process.exit(err.length ? 1 : 0)
