// I lupi di riserva, per quando il mondo non ha ancora i suoi. Il corpo è scolpito in un pezzo solo e si muove sulle ossa, il pelo è fatto a
// strati, le zampe appoggiano dove dicono (cinematica inversa), gli occhi brillano nel buio.
// Stessi comandi di `mondo.animali.branco`: passo(dt), corre(x, z), attacca(), togli(), lupi.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { caso, rumore, nuvole, F, fondiForme, scolpisciPiano, tornio, pallina, poni } from './scultura.js'

const STRATI = 9, mesc = (a, b, k) => { k = Math.min(1, Math.max(0, k)); return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k) }, liscia = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
// ───────── Le ossa a riposo (davanti = +z, spalla a 0,8 m): nome, padre, perno, punta
const OSSA = [
  ['bacino', -1, [0, 0.7, -0.4], [0, 0.7, -0.1]], ['petto', 0, [0, 0.7, -0.06], [0, 0.72, 0.38]], ['collo', 1, [0, 0.76, 0.38], [0, 0.96, 0.6]], ['testa', 2, [0, 0.985, 0.63], [0, 0.97, 0.86]], ['mandibola', 3, [0, 0.935, 0.665], [0, 0.915, 0.82]],
  ['coda', 0, [0, 0.73, -0.53], [0, 0.55, -0.72]], ['coda2', 5, [0, 0.55, -0.72], [0, 0.32, -0.84]],
  ...[1, -1].flatMap((l, k) => { const b = 7 + k * 6; return [['spalla', 1, [l * 0.085, 0.63, 0.27], [l * 0.09, 0.45, 0.2]], ['avambraccio', b, [l * 0.09, 0.45, 0.2], [l * 0.087, 0.17, 0.27]], ['mano', b + 1, [l * 0.087, 0.17, 0.27], [l * 0.087, 0.02, 0.33]], ['coscia', 0, [l * 0.08, 0.64, -0.38], [l * 0.095, 0.44, -0.27]], ['stinco', b + 3, [l * 0.095, 0.44, -0.27], [l * 0.09, 0.24, -0.47]], ['piede', b + 4, [l * 0.09, 0.24, -0.47], [l * 0.09, 0.02, -0.4]]] }),
]
const ZAMPE = [{ o: 7, dietro: false, l: 1 }, { o: 13, dietro: false, l: -1 }, { o: 10, dietro: true, l: 1 }, { o: 16, dietro: true, l: -1 }]

/** Il corpo, senza la testa. */
function corpo() {
  const L = [F.uovo([0, 0.7, -0.4], [0.115, 0.135, 0.15]), F.osso([0, 0.715, -0.36], [0, 0.72, 0.1], 0.115, 0.13), F.uovo([0, 0.665, 0.17], [0.125, 0.19, 0.26]), F.osso([0, 0.72, 0.28], [0, 0.93, 0.56], 0.155, 0.1), F.osso([0, 0.93, 0.56], [0, 0.985, 0.65], 0.1, 0.075), F.uovo([0, 0.64, 0.37], [0.1, 0.14, 0.09]), F.osso([0, 0.72, -0.5], [0, 0.56, -0.7], 0.04, 0.056), F.osso([0, 0.56, -0.7], [0, 0.3, -0.85], 0.056, 0.016)]
  for (const l of [1, -1]) L.push(F.osso([l * 0.075, 0.72, 0.28], [l * 0.095, 0.46, 0.2], 0.085, 0.05), F.osso([l * 0.092, 0.45, 0.2], [l * 0.087, 0.18, 0.268], 0.046, 0.028), F.osso([l * 0.087, 0.18, 0.268], [l * 0.087, 0.055, 0.31], 0.027, 0.026), F.uovo([l * 0.087, 0.034, 0.325], [0.034, 0.03, 0.042]), ...[-1.5, -0.5, 0.5, 1.5].map((d) => F.osso([l * 0.087 + d * 0.014, 0.03, 0.335], [l * 0.087 + d * 0.0175, 0.017, 0.376 - Math.abs(d) * 0.008], 0.014, 0.0125)),
    F.osso([l * 0.068, 0.67, -0.4], [l * 0.095, 0.47, -0.3], 0.112, 0.068), F.osso([l * 0.095, 0.45, -0.29], [l * 0.09, 0.26, -0.455], 0.058, 0.03), F.osso([l * 0.09, 0.25, -0.468], [l * 0.09, 0.06, -0.425], 0.029, 0.025), F.uovo([l * 0.09, 0.032, -0.412], [0.031, 0.028, 0.042]), ...[-1.5, -0.5, 0.5, 1.5].map((d) => F.osso([l * 0.09 + d * 0.013, 0.028, -0.4], [l * 0.09 + d * 0.016, 0.016, -0.362 - Math.abs(d) * 0.007], 0.013, 0.0115)))
  const grosso = L.filter((_, i) => i < 8 || (i - 8) % 8 < 3), fino = L.filter((f) => !grosso.includes(f)), A = fondiForme(grosso, 0.07), B = fondiForme(fino, 0.016)
  return (x, y, z) => { const a = A(x, y, z); if (y > 0.13) return a; const b = B(x, y, z), h = Math.max(0.022 - Math.abs(a - b), 0) / 0.022; return Math.min(a, b) - h * h * 0.0055 }
}
/** Il cranio: muso lungo, stop dolce, guance larghe, orbite scavate, orecchie a coppa. Attorno all'origine. */
function cranio() {
  const L = [F.uovo([0, 0.018, -0.005], [0.072, 0.066, 0.092]), F.osso([0, 0.004, 0.06], [0, -0.012, 0.185], 0.049, 0.031), F.uovo([0, 0.022, 0.085], [0.03, 0.024, 0.05]), F.uovo([0, -0.006, 0.205], [0.022, 0.018, 0.022])]
  for (const l of [1, -1]) L.push(F.uovo([l * 0.056, -0.016, -0.014], [0.048, 0.06, 0.058]), F.osso([l * 0.022, 0.05, 0.062], [l * 0.052, 0.038, 0.04], 0.016, 0.014), F.osso([l * 0.05, 0.058, -0.03], [l * 0.071, 0.142, -0.042], 0.038, 0.0085))
  return fondiForme(L, 0.032, [1, -1].flatMap((l) => [F.uovo([l * 0.043, 0.027, 0.077], [0.0125, 0.0095, 0.013]), F.osso([l * 0.06, 0.072, -0.003], [l * 0.073, 0.128, -0.022], 0.021, 0.005), F.uovo([l * 0.011, -0.004, 0.226], [0.0045, 0.0045, 0.008])]), 0.01)
}
const mandibola = () => fondiForme([F.osso([0, -0.042, 0.02], [0, -0.05, 0.165], 0.031, 0.0145), F.uovo([0, -0.045, -0.01], [0.05, 0.035, 0.05])], 0.03)

const GRIGIO = [0.105, 0.103, 0.108], NERO = [0.022, 0.022, 0.026], SABBIA = [0.36, 0.29, 0.21], PANNA = [0.62, 0.57, 0.49]
function manto(x, y, z) { // schiena scura, fianchi grigi, ventre e zampe chiari, punta della coda nera
  const n = nuvole(x * 9, y * 9, z * 9, 3) - 0.5, su = liscia(0.6, 0.86, y + n * 0.16 - Math.max(0, z - 0.3) * 0.42), zampa = 1 - liscia(0.36, 0.52, y); let c = mesc(SABBIA, GRIGIO, su + 0.25 * liscia(0.5, 0.7, y)); c = mesc(c, NERO, 0.75 * liscia(0.72, 0.9, su) * (0.55 + n)); c = mesc(c, PANNA, 0.75 * zampa + 0.5 * (1 - liscia(0.5, 0.62, y)) * (1 - zampa)); if (z < -0.5) c = mesc(mesc(GRIGIO, SABBIA, 0.4 + n), NERO, liscia(0.46, 0.33, y)); return c
}
function musoColore(x, y, z) { // maschera: fronte scura, sopracciglia e guance chiare, muso con la riga
  const n = nuvole(x * 30, y * 30, z * 30, 3) - 0.5, ax = Math.abs(x); let c = mesc(GRIGIO, NERO, 0.35 + n); c = mesc(c, PANNA, liscia(-0.002, -0.03, y + n * 0.02 - (z > 0.08 ? 0.012 : 0))); c = mesc(c, PANNA, 0.75 * liscia(0.016, 0.004, Math.hypot(ax - 0.03, y - 0.055, z - 0.066))); c = mesc(c, SABBIA, 0.7 * liscia(0.09, 0.14, z) * liscia(0.01, 0.022, ax)); if (y > 0.085) c = mesc(c, [0.16, 0.12, 0.09], 0.7); if (Math.hypot(ax - 0.043, (y - 0.027) * 1.3, z - 0.08) < 0.0165) c = NERO; if (z > 0.207 && y < 0.012) c = [0.006, 0.006, 0.007]; return c
}

/** Si scolpisce a pezzetti: ogni `next()` è un lavoretto di qualche millisecondo. */
function* scolpisciLupo() {
  const pezzi = [], pesa = (x, y, z, dove) => { // ogni punto segue le due ossa più vicine
    if (dove !== null) return [dove, dove, 1]; let a = -1, b = -1, A = 1e9, B = 1e9
    OSSA.forEach(([n, , p, q], i) => { if (n === 'mandibola' || n === 'testa' || (i > 6 && Math.sign(p[0]) !== Math.sign(x) && Math.abs(x) > 0.004)) return; if (i > 6 && (n === 'spalla' || n === 'coscia') && y > 0.72) return; const r = n === 'petto' || n === 'bacino' ? 0.09 : n === 'collo' || n === 'coscia' || n === 'spalla' ? 0.045 : 0, d = Math.max(0.004, F.osso(p, q, r, r)(x, y, z)) + (i > 6 && y > 0.4 ? 1.6 * Math.max(0, 0.055 - Math.abs(x)) : 0); if (d < A) { b = a; B = A; a = i; A = d } else if (d < B) { b = i; B = d } })
    const u = 1 / A ** 2.2, v = 1 / B ** 2.2; return [a, b, u / (u + v)]
  }
  const aggiungi = (g, { osso = null, sposta = [0, 0, 0], colore, pelo }) => {
    const p = g.attributes.position, n = g.attributes.normal, N = p.count, C = new Float32Array(N * 3), W = new Float32Array(N * 4), J = new Uint16Array(N * 4), K = new Float32Array(N)
    for (let i = 0; i < N; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), c = colore(x, y, z), X = x + sposta[0], Y = y + sposta[1], Z = z + sposta[2]; C.set(c, i * 3); K[i] = pelo(x, y, z, n.getY(i)); const [a, b, w] = pesa(X, Y, Z, typeof osso === 'function' ? osso(x, y, z) : osso); J[i * 4] = a; J[i * 4 + 1] = Math.max(0, b); W[i * 4] = w; W[i * 4 + 1] = 1 - w; p.setXYZ(i, X, Y, Z) }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('pelo', new THREE.BufferAttribute(K, 1)); g.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); if (!g.index) g.setIndex(Array.from({ length: N }, (_, i) => i)); g.deleteAttribute('uv'); pezzi.push(g)
  }
  const T = [0, 0.985, 0.66]
  aggiungi(yield* scolpisciPiano(corpo(), [-0.24, -0.02, -0.96], [0.24, 1.16, 0.8], 0.0215), { colore: manto, pelo: (x, y, z, ny) => (y < 0.09 ? 0.009 : y < 0.4 ? 0.013 + 0.03 * liscia(0.2, 0.4, y) : z < -0.5 ? 0.052 : 0.036 + 0.03 * liscia(0.15, 0.5, z) + 0.018 * Math.max(0, ny) * liscia(-0.2, 0.3, z)) })
  aggiungi(yield* scolpisciPiano(cranio(), [-0.125, -0.09, -0.13], [0.125, 0.175, 0.245], 0.0098), { osso: 3, sposta: T, colore: musoColore, pelo: (x, y, z) => (z > 0.19 ? 0 : y > 0.08 ? 0.009 : z > 0.05 ? 0.009 : 0.012 + 0.03 * liscia(0.03, -0.09, z) * (1 + liscia(0.03, 0.07, Math.abs(x)))) })
  aggiungi(yield* scolpisciPiano(mandibola(), [-0.07, -0.1, -0.08], [0.07, 0.01, 0.2], 0.0105), { osso: 4, sposta: T, colore: (x, y, z) => (y > -0.041 && z > 0.02 ? [0.1, 0.012, 0.016] : PANNA), pelo: (x, y, z) => (y > -0.045 ? 0 : 0.006 + 0.014 * liscia(0.08, -0.03, z)) }); yield
  // denti, lingua, tartufo, occhi: lucidi e senza pelo
  const duro = (g, c, osso, dove, gira, s) => aggiungi(poni(g, dove, gira, s), { osso, sposta: T, colore: () => c, pelo: () => -1 }), dente = (h) => tornio([[0.0032 * h, 0], [0.0029 * h, 0.006 * h], [0.0016 * h, 0.013 * h], [0.0002, 0.0185 * h]], { lati: 10, giri: 10 }), AVORIO = [0.72, 0.66, 0.5]
  for (const l of [1, -1]) { duro(dente(1.25), AVORIO, 3, [l * 0.0185, -0.024, 0.186], [Math.PI, 0, l * 0.06]); duro(dente(1.1), AVORIO, 4, [l * 0.014, -0.043, 0.165], [0.1, 0, 0]); for (let i = 0; i < 4; i++) { duro(dente(0.62), AVORIO, 3, [l * (0.021 + i * 0.0035), -0.026, 0.16 - i * 0.021], [Math.PI, 0, 0], [1, 1, 1.7]); duro(dente(0.5), AVORIO, 4, [l * (0.017 + i * 0.003), -0.041, 0.142 - i * 0.02], [0, 0, 0], [1, 1, 1.7]) } for (let i = 0; i < 2; i++) duro(dente(0.42), AVORIO, 3, [l * (0.004 + i * 0.0065), -0.025, 0.2], [Math.PI, 0, 0])
    duro(pallina((x, y, z) => 0.0122, 20, 14), [0.9, 0.42, 0.03], 3, [l * 0.0405, 0.0265, 0.0705]); duro(pallina(() => 0.0052, 14, 10), [0.004, 0.004, 0.004], 3, [l * 0.0437, 0.0272, 0.0795], [0, 0, 0], [1, 1, 0.8]) }
  for (const l of [1, -1]) for (const [ox, oz, os, q] of [[0.087, 0.386, 9, 0.0175], [0.09, -0.352, 12, 0.016]]) for (const d of [-1.5, -0.5, 0.5, 1.5]) aggiungi(poni(tornio([[0.0045, 0], [0.004, 0.007], [0.0004, 0.018]], { lati: 8, giri: 8 }), [l * ox + d * q, 0.02, oz - Math.abs(d) * 0.008], [1.9, 0, 0]), { osso: l > 0 ? os : os + 6, colore: () => [0.02, 0.018, 0.016], pelo: () => -1 })
  duro(pallina((x, y, z) => 1, 26, 14), [0.42, 0.06, 0.07], 4, [0, -0.041, 0.1], [0, 0, 0], [0.014, 0.0045, 0.062]); yield
  const base = mergeGeometries(pezzi); yield
  // gli strati di pelo: la stessa pelle ripetuta, ognuna un po' più in fuori
  const vivi = [], idx = base.index.array, K = base.attributes.pelo.array; for (let t = 0; t < idx.length; t += 3) if (Math.min(K[idx[t]], K[idx[t + 1]], K[idx[t + 2]]) > 0.0075) vivi.push(idx[t], idx[t + 1], idx[t + 2])
  const g = new THREE.BufferGeometry(), N = base.attributes.position.count, tutti = vivi.length, I = new Uint32Array(tutti * STRATI); for (const [n, a] of Object.entries(base.attributes)) { const B = new a.array.constructor(a.array.length * STRATI); for (let s = 0; s < STRATI; s++) B.set(a.array, s * a.array.length); g.setAttribute(n, new THREE.BufferAttribute(B, a.itemSize)); yield }
  const q = new Float32Array(N * STRATI); for (let s = 0; s < STRATI; s++) { q.fill((s + 1) / STRATI, s * N, (s + 1) * N); for (let i = 0; i < tutti; i++) I[s * tutti + i] = vivi[i] + s * N } g.setAttribute('strato', new THREE.BufferAttribute(q, 1)); g.setIndex(new THREE.BufferAttribute(I, 1))
  return { base, pelo: g }
}
let fatto = null, lavoro = null
/** Da chiamare ogni tanto prima che servano: lavora qualche millisecondo e torna vero quando ha finito. */
export function preparaLupi(ms = 4) { if (fatto) return true; lavoro ??= scolpisciLupo(); const t = performance.now(); do { const r = lavoro.next(); if (r.done) { fatto = r.value; lavoro = null; return true } } while (performance.now() - t < ms); return false }

function materie() {
  const pelle = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), pelo = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })
  pelle.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float pelo; varying float vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=pelo;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vP;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(1.,.42,smoothstep(.006,.016,vP));').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vP<.0005?.12:roughness;') }
  pelo.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float pelo, strato; varying float vS; varying vec3 vR;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vS=strato; vR=position; { vec3 pettine=vec3(0.,-.42,-1.); pettine-=normal*dot(pettine,normal); transformed+=(normal*(.5+.3*strato)*strato+pettine*strato*strato*.85)*pelo; }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vS; varying vec3 vR;
      float hh(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
      float ciuffo(vec3 p){ vec3 i=floor(p), f=fract(p)-.5; float a=hh(i); vec3 o=vec3(hh(i+17.),hh(i+31.),hh(i+53.))-.5; return a*(1.-smoothstep(.1,.62,length(f-o*.55))); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q=vR*vec3(1.,.8,.45); float c=max(ciuffo(q*150.),ciuffo(q*230.+9.)*.92), l=ciuffo(q*62.+4.); if(c*.8+l*.45<vS*.82) discard; diffuseColor.rgb*=mix(.42,1.45,vS)*(.75+.5*hh(floor(q*150.))); }`)
      .replace('#include <opaque_fragment>', `{ float b=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.); outgoingLight+=diffuseColor.rgb*vec3(.55,.75,1.1)*b*.9*vS; }\n#include <opaque_fragment>`)
  }
  return [pelle, pelo]
}

const V = new THREE.Vector3(), VV = new THREE.Vector3(), Q = new THREE.Quaternion(), SU = new THREE.Vector3(0, 1, 0)
const FASI = { galoppo: [0.08, 0, 0.5, 0.6], passo: [0, 0.5, 0.75, 0.25] }, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
class Lupo {
  constructor(i, x, z, yaw) {
    Object.assign(this, { i, x, z, yaw, v: 0, fase: caso(i), battito: caso(i * 5) * 4, stato: 'fermo', giu: 0.25, morso: 0, gira: 0, piede: ZAMPE.map(() => [0, 0]) })
    this.ossa = OSSA.map(([n]) => Object.assign(new THREE.Bone(), { name: n })); OSSA.forEach(([, padre, p], k) => { const b = this.ossa[k]; if (padre < 0) b.position.set(...p); else { const q = OSSA[padre][2]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); this.ossa[padre].add(b) } b.userData.riposo = b.position.clone() })
    this.G = new THREE.Group(); this.G.add(this.ossa[0]); this.G.updateMatrixWorld(true); this.scheletro = new THREE.Skeleton(this.ossa) // prima le ossa a riposo, poi la taglia
    this.G.scale.setScalar(0.97 + 0.16 * caso(i * 7 + 2))
  }
  vesti(mat) { this.maglie = [new THREE.SkinnedMesh(fatto.base, mat[0]), new THREE.SkinnedMesh(fatto.pelo, mat[1])]; for (const m of this.maglie) { m.frustumCulled = false; m.receiveShadow = true; this.G.add(m); m.bind(this.scheletro, new THREE.Matrix4()) } this.maglie[0].castShadow = true }

  passo(dt, t, mondo, voluta, vx, vz) {
    this.v += (voluta - this.v) * (1 - Math.exp(-dt * 4)); let dw = 0; if (vx || vz) { const M = 3.4 * dt; dw = Math.max(-M, Math.min(M, giro(Math.atan2(vx, vz) - this.yaw) * (1 - Math.exp(-dt * 6)))); this.yaw += dw } this.gira += (Math.max(-2.6, Math.min(2.6, dw / Math.max(dt, 1e-3))) - this.gira) * (1 - Math.exp(-dt * 6))
    this.x += Math.sin(this.yaw) * this.v * dt; this.z += Math.cos(this.yaw) * this.v * dt; const G = this.G, k = G.scale.x, H = (a, b) => mondo.altezza(a, b)
    G.position.set(this.x, H(this.x, this.z), this.z); V.set(H(this.x - 0.4, this.z) - H(this.x + 0.4, this.z), 0.8, H(this.x, this.z - 0.4) - H(this.x, this.z + 0.4)).normalize(); G.quaternion.setFromUnitVectors(SU, V).multiply(Q.setFromAxisAngle(SU, this.yaw))
    const corsa = liscia(2.6, 5.5, this.v), va = Math.min(1, this.v / 0.9), O = this.ossa, appoggio = 0.62 - 0.27 * corsa, ampia = (0.16 + 0.07 * Math.min(1.6, this.v)) * (1 - corsa) + 0.37 * corsa, f = Math.max(0.01, this.v / k * appoggio / (2 * ampia)); // chi tocca terra non scivola: la frequenza viene dalla falcata
    this.fase += f * dt
    const w = this.fase * 6.283, m = Math.min(1, this.morso * 3), strappo = m * Math.sin(t * 14 + this.i * 2) * (0.6 + 0.4 * Math.sin(t * 3.1 + this.i)), resp = Math.sin(t * (2.2 + 3 * corsa) + this.i)
    // schiena: al galoppo si piega e si distende, mordendo ci si puntella
    const salta = corsa * 0.075 * Math.sin(w + 0.6), acc = 0.05 * (1 - corsa) * (this.giu > 0.4 ? 1 : 0.3) + 0.1 * m; O[0].position.y = 0.7 + salta - acc * 0.7 - 0.13 * corsa - 0.035 * va * (1 - corsa) - 0.012 * va * (1 - corsa) * Math.abs(Math.sin(w)); O[0].position.z = -0.4 - 0.05 * m + 0.03 * strappo
    O[0].rotation.set(0.15 * corsa * Math.sin(w) + 0.05 * m, this.gira * -0.05 + 0.04 * va * (1 - corsa) * Math.sin(w), 0.05 * strappo); O[1].rotation.set(-0.27 * corsa * Math.sin(w + 0.35) + 0.06 * m, this.gira * 0.09 - 0.05 * va * (1 - corsa) * Math.sin(w), 0.07 * strappo); O[3].scale.setScalar(1.14); O[1].scale.set(1 + 0.012 * resp, 1 + 0.012 * resp, 1)
    const g = this.giu; O[2].rotation.set(0.62 * g + 0.8 * m - 0.1 * corsa * Math.sin(w), this.gira * 0.1 + 0.2 * strappo, 0); O[3].rotation.set(-0.28 * g + 0.22 * m + (this.v < 0.3 && !m ? 0.05 * Math.sin(t * 0.9 + this.i) : 0), 0.35 * strappo + (this.v < 0.3 && !m ? 0.22 * Math.sin(t * 0.6 + this.i * 2) : this.gira * 0.1), 0.4 * strappo)
    O[4].rotation.x = m ? 0.12 + 0.4 * Math.max(0, Math.sin(t * 9 + this.i)) : this.stato === 'fermo' ? 0.05 : 0.2 + 0.08 * resp; O[5].rotation.set(-0.2 + 0.5 * corsa + 0.15 * m + 0.08 * Math.sin(w), 0.2 * Math.sin(w * 0.5 + this.i) + 0.1 * strappo, 0); O[6].rotation.set(0.3 * corsa - 0.18 * Math.sin(w - 0.8) * va, 0.22 * Math.sin(w * 0.5 + this.i - 0.8), 0)
    O[0].updateMatrixWorld(true); G.updateMatrixWorld(true)
    // le zampe: il piede sta fermo a terra finché il corpo ci passa sopra, poi si alza e va avanti
    const F1 = corsa > 0.5 ? FASI.galoppo : FASI.passo 
    ZAMPE.forEach((Z, n) => {
      const u = ((this.fase + F1[n]) % 1 + 1) % 1, a = OSSA[Z.o], b = OSSA[Z.o + 1], c = OSSA[Z.o + 2], a0 = a[2], b0 = b[2], c0 = c[2], p0 = c[3]; let pz, py = 0
      if (u < appoggio) pz = ampia * va * (1 - 2 * u / appoggio); else { const s = (u - appoggio) / (1 - appoggio); pz = ampia * va * (-1 + 2 * liscia(0, 1, s)); py = (0.09 + (Z.dietro ? 0.11 : 0.07) * corsa) * Math.sin(Math.PI * s) * va }
      pz += Z.dietro ? -0.07 * m : 0.1 * m; const alza = py * 3.4, off = Z.dietro ? [0, 0.22 + 0.03 * alza, -0.07 - 0.35 * py] : [0, 0.15, -0.06 - 0.7 * py]
      // in coordinate del padre dell'osso alto
      const O1 = O[Z.o], O2 = O[Z.o + 1], O3 = O[Z.o + 2], padre = O1.parent; V.set(p0[0], py + 0.005, p0[2] + pz); G.localToWorld(V); if (u < appoggio || va < 0.05) V.y = H(V.x, V.z) + 0.02 * k; padre.worldToLocal(V); VV.set(...off); const ty = V.y + off[1], tz = V.z + off[2], hy = O1.position.y, hz = O1.position.z
      const dy = ty - hy, dz = tz - hz, L1 = Math.hypot(b0[1] - a0[1], b0[2] - a0[2]), L2 = Math.hypot(c0[1] - b0[1], c0[2] - b0[2]), D = Math.min(L1 + L2 - 0.002, Math.max((L1 + L2) * (Z.dietro ? 0.6 : 0.68), Math.hypot(dy, dz))), dir = Math.atan2(dz, -dy), A = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)))), verso = Z.dietro ? 1 : -1
      const r1 = dir + verso * A, kz = Math.sin(r1) * L1, ky = -Math.cos(r1) * L1, r2 = Math.atan2(Math.sin(dir) * D - kz, Math.cos(dir) * D + ky), z1 = Math.atan2(b0[2] - a0[2], -(b0[1] - a0[1])), z2 = Math.atan2(c0[2] - b0[2], -(c0[1] - b0[1])), z3 = Math.atan2(p0[2] - c0[2], -(p0[1] - c0[1])), r3 = Math.atan2(-off[2], off[1]) - (Z.dietro ? 0.2 : 0.9) * py * 4
      O1.rotation.set(-(r1 - z1), 0, 0); O2.rotation.set(-(r2 - z2) + (r1 - z1), 0, 0); O3.rotation.set(-(r3 - z3) + (r2 - z2), 0, 0)
    })
  }
}

export function branco(mondo, { x, z, quanti = 5 }) {
  while (!preparaLupi(50)); const S = mondo.scena, mat = materie()
  const occhi = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.); float l=length(instanceMatrix[0].xyz)*max(1.,-c.z*.13); gl_Position=projectionMatrix*(c+vec4(position.xy*l,.03,0.)); }', fragmentShader: 'varying vec2 v; uniform float k; void main(){ float r=length(v), a=smoothstep(1.,0.,r); gl_FragColor=vec4(vec3(1.,.74,.2)*(pow(a,3.)*.6+smoothstep(.27,.1,r)*1.5)*k,1.); }' }), quanti * 2)
  occhi.frustumCulled = false; occhi.renderOrder = 2000; occhi.instanceMatrix.setUsage(THREE.DynamicDrawUsage); S.add(occhi)
  // si parte dal bosco: la direzione con più alberi, a una trentina di metri
  let dove = 0, folto = -1; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; let q = 0; for (const r of [18, 26, 34]) q += mondo.coperto?.(x + Math.sin(a) * r, z + Math.cos(a) * r) ?? 0; if (q > folto) { folto = q; dove = a } }
  const lupi = Array.from({ length: quanti }, (_, i) => { const a = dove + (i - (quanti - 1) / 2) * 0.25, r = 21 + 7 * caso(i * 3 + 1), l = new Lupo(i, x + Math.sin(a) * r, z + Math.cos(a) * r, a + Math.PI); l.vesti(mat); S.add(l.G); return l })
  const M = { stato: 'fermo', meta: null, t: 0, luce: 0 }, m4 = new THREE.Matrix4(), uno = new THREE.Vector3(), nullo = new THREE.Quaternion()
  return {
    lupi, dove,
    corre(a, b) { M.stato = 'corre'; M.meta = [a, b]; for (const l of lupi) l.stato = 'corre' },
    attacca() { M.stato = 'attacca'; for (const l of lupi) l.stato = 'attacca' },
    togli() { for (const l of lupi) { S.remove(l.G); l.scheletro.dispose() } S.remove(occhi); occhi.dispose(); occhi.geometry.dispose(); occhi.material.dispose(); for (const m of mat) m.dispose() },
    passo(dt) {
      M.t += dt; M.luce = Math.min(1, M.luce + dt * 0.9); occhi.material.uniforms.k.value = M.luce
      for (const l of lupi) {
        let vx = 0, vz = 0, voluta = 0, giu = 0.35
        if (l.stato !== 'fermo' && M.meta) {
          const dx = M.meta[0] - l.x, dz = M.meta[1] - l.z, d = Math.hypot(dx, dz) || 1, verso = l.i % 2 ? 1 : -1
          if (l.stato === 'corre') { const anello = 4.6 + 1.5 * caso(l.i * 11), k = Math.max(-1, Math.min(1, (d - anello) / 3.5)), t = 1 - Math.abs(k); vx = dx / d * k + dz / d * t * verso; vz = dz / d * k - dx / d * t * verso; voluta = k > 0.5 ? 8.4 : 1.5; giu = k > 0.5 ? 0.3 : 0.85 } else {
            const a = l.i / lupi.length * 6.283 + 0.4, tx = M.meta[0] + Math.sin(a) * 1.15, tz = M.meta[1] + Math.cos(a) * 1.15, ex = tx - l.x, ez = tz - l.z, e = Math.hypot(ex, ez)
            if (e > 0.3 && !l.morso) { vx = ex / e; vz = ez / e; voluta = Math.min(7.5, 1 + e * 3) } else { vx = dx / d; vz = dz / d; l.morso += dt } giu = l.morso > 0 ? 1.05 : 0.5
          }
          for (const o of lupi) if (o !== l) { const ox = l.x - o.x, oz = l.z - o.z, od = Math.hypot(ox, oz); if (od < 0.95 && od > 0.01) { l.x += ox / od * dt * 0.8; l.z += oz / od * dt * 0.8 } }
        }
        l.giu += (giu - l.giu) * (1 - Math.exp(-dt * 3)); l.passo(dt, M.t, mondo, voluta, vx, vz)
        l.G.updateMatrixWorld(true); const apre = (M.t + l.battito) % 4.3 < 0.12 ? 0.02 : 1; for (const k of [0, 1]) { V.set(k ? 0.0445 : -0.0445, 0.0272, 0.113).applyMatrix4(l.ossa[3].matrixWorld); occhi.setMatrixAt(l.i * 2 + k, m4.compose(V, nullo, uno.setScalar(0.07 * apre))) }
      }
      occhi.instanceMatrix.needsUpdate = true
    },
  }
}

// ───────── Le voci: tutto fatto al momento, come gli altri suoni del gioco
/** Un ululato: la nota sale, resta, scivola giù; l'eco delle montagne lo ripete. lontano 0..1. */
export function ulula(suono, quando = 0, nota = 1, lontano = 0.5) {
  const c = suono.c; if (!c) return
  const t = c.currentTime + quando, dura = 2.9 + 0.7 * Math.random(), o = c.createOscillator(), s = c.createOscillator(), vib = c.createOscillator(), vg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain(), eco = c.createDelay(1), ritorno = c.createGain(), pan = c.createStereoPanner()
  o.type = 'sawtooth'; s.type = 'sine'; for (const q of [o, s]) { q.frequency.setValueAtTime(265 * nota, t); q.frequency.exponentialRampToValueAtTime(545 * nota, t + 0.55); q.frequency.setValueAtTime(545 * nota, t + dura * 0.5); q.frequency.exponentialRampToValueAtTime(455 * nota, t + dura * 0.8); q.frequency.exponentialRampToValueAtTime(290 * nota, t + dura) }
  vib.frequency.value = 5.2; vg.gain.value = 7; vib.connect(vg); vg.connect(o.frequency); vg.connect(s.frequency); f.type = 'bandpass'; f.frequency.value = 780 - 260 * lontano; f.Q.value = 1.1
  const vol = 0.2 * (1 - 0.6 * lontano); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.4); g.gain.setValueAtTime(vol, t + dura * 0.7); g.gain.exponentialRampToValueAtTime(0.0006, t + dura)
  eco.delayTime.value = 0.42; ritorno.gain.value = 0.34 + 0.2 * lontano; pan.pan.value = Math.random() * 1.4 - 0.7; o.connect(f); s.connect(f); f.connect(g); g.connect(pan); g.connect(eco); eco.connect(ritorno); ritorno.connect(eco); ritorno.connect(pan); pan.connect(suono.g)
  for (const q of [o, s, vib]) { q.start(t); q.stop(t + dura + 0.05) } setTimeout(() => { pan.disconnect(); ritorno.disconnect() }, (quando + dura + 4) * 1000)
}
/** Un ringhio basso che gorgoglia. */
export function ringhia(suono, quando = 0, dura = 0.9, vol = 0.2) {
  const c = suono.c; if (!c) return
  const t = c.currentTime + quando, o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(), f = c.createBiquadFilter(), base = 72 + 26 * Math.random()
  o.type = 'sawtooth'; o.frequency.setValueAtTime(base, t); o.frequency.linearRampToValueAtTime(base * 1.35, t + dura * 0.6); o.frequency.linearRampToValueAtTime(base * 0.8, t + dura); m.frequency.value = 27 + 8 * Math.random(); mg.gain.value = vol * 0.5; f.type = 'lowpass'; f.frequency.value = 900
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.08); g.gain.setValueAtTime(vol, t + dura * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + dura); m.connect(mg); mg.connect(g.gain); o.connect(f); f.connect(g); g.connect(suono.g); o.start(t); m.start(t); o.stop(t + dura); m.stop(t + dura)
}
/** Il cuore che rallenta. */
export function cuore(suono, vol = 0.3) { if (!suono.c) return; suono.nota(52, 0.16, vol); suono.nota(44, 0.2, vol * 0.8, 0.22) }
