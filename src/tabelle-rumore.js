// Il rumore delle stoffe già calcolato. Sta in fondo al foglio delle scritte, che il programma della gente legge già: una scheda ne legge al massimo 16 per programma, e la gente c'è quasi (con due immagini in più sui Mac il programma non nasceva e la gente spariva). Prima ogni punto rifaceva i conti dei quattro (o otto) angoli, e il compilatore di Windows ricopiava quei conti in ogni posto che li usa:
// il programma della gente ci metteva molto di più a prepararsi. Ogni casella porta già i suoi quattro angoli, quindi una lettura basta e il miscuglio fra gli angoli resta quello di prima, senza gradini.
import * as THREE from 'three'
const L = 512, T = 32, f = Math.fround, fr = (x) => f(x - Math.floor(x)), byte = (x) => Math.min(255, Math.round(x * 255))
/** La stessa caso() di persone-corpo.js, coi numeri corti della scheda. */
export function caso(x, y) { const a = fr(f(x * f(.1031))), b = fr(f(y * f(.1031))), d = f(a * f(b + f(33.33)) + b * f(a + f(33.33)) + a * f(a + f(33.33))); return fr(f(f(f(a + d) + f(b + d)) * f(a + d))) }
const quadra = (n, v) => { const d = new Uint8Array(n.reduce((a, b) => a * b) * 4), [l, , p = 1] = n; let o = 0; for (let z = 0; z < p; z++) for (let y = 0; y < l; y++) for (let x = 0; x < l; x++) { const u = (x + 1) % l, w = (y + 1) % l; d[o++] = v(x, y, z); d[o++] = v(u, y, z); d[o++] = v(x, w, z); d[o++] = v(u, w, z) } return d }
/** Dove stanno nel foglio (1024 × 2048): le scritte nelle prime 1024 righe, poi il volume (32 fette da 32 × 32 in fila) e il piano. In mezzo resta nero, così le miniature delle scritte non si sporcano. */
export const LARGO = 1024, ALTO = 2048, VOLUME = 1152, PIANO = 1536
/** Le due tabelle: il piano (512 caselle per lato, giuste da -256 a 255, poi si ripete) e il volume (32 per lato). */
export function tabelle() {
  const P = new Uint8Array(L * L); for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) P[y * L + x] = byte(caso(x < L / 2 ? x : x - L, y < L / 2 ? y : y - L))
  let s = 20261230; const V = new Uint8Array(T ** 3); for (let i = 0; i < V.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; V[i] = s >>> 24 }
  return { piano: quadra([L, L], (x, y) => P[y * L + x]), volume: quadra([T, T, T], (x, y, z) => V[(z * T + y) * T + x]) }
}
/** Il foglio col rumore già dentro e le scritte ancora nere: le mette scrivi() quando i caratteri sono arrivati. */
export function foglio() {
  const { piano, volume } = tabelle(), d = new Uint8Array(LARGO * ALTO * 4)
  for (let y = 0; y < L; y++) d.set(piano.subarray(y * L * 4, (y + 1) * L * 4), (PIANO + y) * LARGO * 4)
  for (let z = 0; z < T; z++) for (let y = 0; y < T; y++) d.set(volume.subarray((z * T + y) * T * 4, (z * T + y + 1) * T * 4), ((VOLUME + y) * LARGO + z * T) * 4)
  const t = new THREE.DataTexture(d, LARGO, ALTO, THREE.RGBAFormat, THREE.UnsignedByteType); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.unpackAlignment = 4; t.needsUpdate = true; return t
}
/** Le scritte (i punti di una tela di 1024 per lato, la prima riga in alto) al loro posto, capovolte come faceva la tela. */
export function scrivi(t, punti) { const d = t.image.data, r = LARGO * 4; for (let y = 0; y < LARGO; y++) d.set(punti.subarray(y * r, (y + 1) * r), (LARGO - 1 - y) * r); t.needsUpdate = true }
/** Per chi non ha già il foglio fra le sue immagini (l'ombra). */
export const FOGLIO = 'uniform sampler2D scritte;'
export const RUMORE_PIANO = /* glsl */`float onde(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); vec4 a = texelFetch(scritte, (ivec2(i) & ${L - 1}) + ivec2(0, ${PIANO}), 0); vec2 b = mix(a.xz, a.yw, f.x); return mix(b.x, b.y, f.y); }`
export const RUMORE_VOLUME = /* glsl */`float rumore3(vec3 p){ vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); ivec3 q = ivec3(i) & ${T - 1}; vec4 a = mix(texelFetch(scritte, ivec2(q.x + q.z * ${T}, q.y + ${VOLUME}), 0), texelFetch(scritte, ivec2(q.x + ((q.z + 1) & ${T - 1}) * ${T}, q.y + ${VOLUME}), 0), f.z); vec2 b = mix(a.xz, a.yw, f.x); return mix(b.x, b.y, f.y); }`
