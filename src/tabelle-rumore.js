// Il rumore delle stoffe già calcolato, in due immagini piccole. Prima ogni punto rifaceva i conti dei quattro (o otto) angoli, e il compilatore di Windows ricopiava quei conti in ogni posto che li usa:
// il programma della gente ci metteva molto di più a prepararsi. Ogni casella porta già i suoi quattro angoli, quindi una lettura basta e il miscuglio fra gli angoli resta quello di prima, senza gradini.
import * as THREE from 'three'
const L = 512, T = 32, f = Math.fround, fr = (x) => f(x - Math.floor(x)), byte = (x) => Math.min(255, Math.round(x * 255))
/** La stessa caso() di persone-corpo.js, coi numeri corti della scheda. */
export function caso(x, y) { const a = fr(f(x * f(.1031))), b = fr(f(y * f(.1031))), d = f(a * f(b + f(33.33)) + b * f(a + f(33.33)) + a * f(a + f(33.33))); return fr(f(f(f(a + d) + f(b + d)) * f(a + d))) }
const quadra = (n, v) => { const d = new Uint8Array(n.reduce((a, b) => a * b) * 4), [l, , p = 1] = n; let o = 0; for (let z = 0; z < p; z++) for (let y = 0; y < l; y++) for (let x = 0; x < l; x++) { const u = (x + 1) % l, w = (y + 1) % l; d[o++] = v(x, y, z); d[o++] = v(u, y, z); d[o++] = v(x, w, z); d[o++] = v(u, w, z) } return d }
const pronta = (t) => { t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 4; t.needsUpdate = true; return t }
/** Le due immagini: il piano (512 caselle per lato, giuste da -256 a 255, poi si ripete) e il volume (32 per lato). */
export function tabelle() {
  const P = new Uint8Array(L * L); for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) P[y * L + x] = byte(caso(x < L / 2 ? x : x - L, y < L / 2 ? y : y - L))
  let s = 20261230; const V = new Uint8Array(T ** 3); for (let i = 0; i < V.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; V[i] = s >>> 24 }
  return { piano: pronta(new THREE.DataTexture(quadra([L, L], (x, y) => P[y * L + x]), L, L)), volume: pronta(new THREE.Data3DTexture(quadra([T, T, T], (x, y, z) => V[(z * T + y) * T + x]), T, T, T)) }
}
export const RUMORE_PIANO = /* glsl */`uniform sampler2D casoT;
float onde(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); vec4 a = texelFetch(casoT, ivec2(i) & ${L - 1}, 0); vec2 b = mix(a.xz, a.yw, f.x); return mix(b.x, b.y, f.y); }`
export const RUMORE_VOLUME = /* glsl */`uniform sampler3D rumoreT;
float rumore3(vec3 p){ vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); ivec3 q = ivec3(i) & ${T - 1}; vec4 a = mix(texelFetch(rumoreT, q, 0), texelFetch(rumoreT, ivec3(q.xy, (q.z + 1) & ${T - 1}), 0), f.z); vec2 b = mix(a.xz, a.yw, f.x); return mix(b.x, b.y, f.y); }`
