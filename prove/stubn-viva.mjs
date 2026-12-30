// node prove/stubn-viva.mjs — la stanza vera dietro ai vetri della Stubn, senza browser: i vetri si trovano, il ritaglio dell'occhio torna,
// i programmi si traducono (se c'è glslangValidator), i file delle stanze sono interi e chi siede sta al suo posto.
import assert from 'node:assert/strict'
import { readFileSync, existsSync, writeFileSync, mkdtempSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import * as THREE from 'three'
const { StubnViva, FACCIATE, NOME, leggi, ospiti, luciDa, conStanza, VERTICE, FRAMMENTO } = await import('../src/stubn-viva.js')
const { costruisci } = await import('../src/officina-case.js')

// ── i vetri
const casa = costruisci({ tipo: 'rifugio', nome: NOME }), R = new THREE.Group()
for (const m of casa.maglie.filter((m) => m.tipo === 'vetro')) {
  const n = m.v.length / 39 * 3, p = new Float32Array(n * 3); for (let t = 0; t < n / 3; t++) for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) p[(t * 3 + k) * 3 + c] = m.v[t * 39 + k * (m.passo ?? 13) + c]
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const o = new THREE.Mesh(g); o.userData.tipo = 'vetro'; R.add(o)
}
assert(R.children.length, 'nessun vetro nella casa')
const finta = Object.assign(Object.create(StubnViva.prototype), { R, vetro: () => new THREE.MeshBasicMaterial() })
for (const F of FACCIATE) {
  const o = finta.lastra(F); assert(o, 'vetri non trovati: ' + F.nome); const b = new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position)
  const area = F.vetri.reduce((s, v) => s + v[3] * v[4], 0), p = o.geometry.attributes.position; let A = 0; const [a, c, d] = [0, 1, 2].map(() => new THREE.Vector3())
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); c.fromBufferAttribute(p, i + 1).sub(a); d.fromBufferAttribute(p, i + 2).sub(a); A += c.cross(d).length() / 2 }
  console.log(F.nome.padEnd(7), p.count / 3, 'triangoli, area', A.toFixed(2), 'su', area.toFixed(2), 'z', b.min.z.toFixed(3), b.max.z.toFixed(3), 'y', b.min.y.toFixed(2), b.max.y.toFixed(2)); assert(Math.abs(A - area) < area * 0.03, 'area dei vetri diversa: ' + F.nome)
}
// ── davanti ai vetri non c'è un muro: dal mezzo di ognuno, un metro e mezzo in fuori (il telaio sta entro 20 cm)
for (const F of FACCIATE) for (const [x0, y0, z0, w, h] of F.vetri) {
  const nz = Math.cos(F.giro); let liberi = 0; const O = new THREE.Vector3(), r = new THREE.Ray(O, new THREE.Vector3(0, 0, nz)), T = [0, 1, 2].map(() => new THREE.Vector3()), H = new THREE.Vector3()
  for (const u of [-0.31, 0.07, 0.36]) for (const v of [-0.27, 0.22]) { O.set(x0 + u * w, y0 + v * h, z0 + nz * 0.2); let chiuso = false
    for (const m of casa.maglie) { if (m.tipo === 'vetro' || chiuso) continue; const p = m.passo ?? 13; for (let i = 0; i + 3 * p <= m.v.length; i += 3 * p) { T.forEach((q, k) => q.fromArray(m.v, i + k * p)); if (r.intersectTriangle(...T, false, H) && H.distanceTo(O) < 1.3) { chiuso = true; break } } }
    if (!chiuso) liberi++ }
  assert(liberi >= 4, `vetro murato: ${F.nome} x ${x0}, liberi ${liberi} su 6`)
}
console.log('davanti ai vetri è libero')
// ── i programmi
const G = [process.env.GLSLANG, 'C:/VulkanSDK/1.4.357.0/Bin/glslangValidator.exe', '/usr/bin/glslangValidator'].find((f) => f && existsSync(f))
const dove = mkdtempSync(join(tmpdir(), 'stubn-')), traduci = (nome, testo) => { if (!G) return console.log('niente glslangValidator: programmi non controllati'); const f = join(dove, nome); writeFileSync(f, testo); try { execFileSync(G, [f], { encoding: 'utf8' }) } catch (e) { console.error(e.stdout); throw new Error('programma sbagliato: ' + nome) } console.log('programma a posto:', nome) }
const testa = '#version 300 es\nprecision highp float; precision highp int;\n'
traduci('stanza.vert', testa + '#define attribute in\n#define varying out\nuniform mat4 projectionMatrix, modelViewMatrix; in vec3 position, normal;\n' + VERTICE(48))
traduci('stanza.frag', testa + '#define varying in\nout vec4 fuori;\n#define gl_FragColor fuori\n' + FRAMMENTO(8))
{ const { disegni } = await import('../src/disegni.js').then((d) => ({ disegni: d })), f = readFileSync(new URL('../src/disegni.js', import.meta.url), 'utf8'), t = conStanza('uniform sampler2D stanze, tende;' + f.slice(f.indexOf('float riga=clamp'), f.indexOf('// il fuoco nel camino'))); assert(disegni.vetri); assert(!/textureGrad\(stanze/.test(t)); assert(/sviluppa\(textureLod\(portale/.test(t)); console.log('innesto nei vetri a posto') }
// ── le stanze
for (const k of [0, 1]) {
  const f = new URL(`../public/interni/stubn-${k}.bin`, import.meta.url); if (!existsSync(f)) { console.log('manca la stanza', k); process.exitCode = 1; continue }
  const crudo = readFileSync(f), b = gunzipSync(crudo), { g, testa: t } = await leggi(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), L = g.attributes.luce, p = g.attributes.position, I = g.index.array
  let m = 0, buio = 0; for (let i = 0; i < L.count; i++) { const l = L.getY(i) ** 2 * 16; m += l; if (l < 0.002) buio++ } let max = 0; for (const i of I) max = Math.max(max, i); assert(max < p.count); assert(t.solidi <= t.indici && t.solidi % 3 === 0)
  g.computeBoundingBox(); const q = g.boundingBox; console.log('stanza', k, (crudo.length / 1e6).toFixed(2), 'MB,', t.punti, 'punti,', t.indici / 3, 'triangoli,', t.materie.length, 'materie,', t.lampade.length, 'lampade; luce media', (m / L.count).toFixed(3), 'punti al buio', (buio / L.count * 100).toFixed(1) + '%', 'misure', q.min.multiplyScalar(8).toArray().map((x) => x.toFixed(2)).join(' '), '/', q.max.multiplyScalar(8).toArray().map((x) => x.toFixed(2)).join(' '))
  { const y = (i) => p.getY(i) * 8, x = (i) => p.getX(i) * 8, z = (i) => p.getZ(i) * 8; let A = 0; for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i], I[i + 1], I[i + 2]]; if (Math.max(Math.abs(y(a)), Math.abs(y(b)), Math.abs(y(c))) < 0.02) A += Math.abs((x(b) - x(a)) * (z(c) - z(a)) - (x(c) - x(a)) * (z(b) - z(a))) / 2 } console.log('   pavimento', A.toFixed(1), 'm²'); assert(A > 0.8 * (q.max.x - q.min.x) * (q.max.z - q.min.z), 'manca il pavimento') } // il min e il max sono già in metri
  assert(m / L.count > 0.02, 'stanza spenta'); assert(buio / L.count < 0.35, 'troppi punti al buio'); assert(crudo.length < 9e6)
  const O = ospiti(t.posti, k); assert(O.length >= 4 && O.length <= 12); const l = luciDa(t.cubo); assert([...l.verso, ...l.chiave, ...l.su, ...l.giu].every(Number.isFinite)); console.log('  ', O.map((o) => o.tipo + ':' + (o.fa2 ?? o.fa)).join(' '), 'chiave', l.chiave.map((x) => x.toFixed(2)).join(' '))
}
