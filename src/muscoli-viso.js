// I muscoli del viso della gente comune. Le ossa del viso sono dieci: da sole tirano un angolo della bocca e il resto resta di cera, e un sorriso così fa paura.
// Qui ogni muscolo è una macchia morbida che spinge la pelle: zigomo, guancia, palpebra di sotto, labbra, ali del naso, fronte. Una tabella sola, letta dallo shader (persone-corpo.js) e dalle prove.
// Riga: [x, y, larghezza, altezza, { mossa: [dx, dy, dz] }] in millimetri, dal lato sinistro (x > 0: in fuori); il destro è lo specchio. y parte da 1600.
// riso: sorriso a bocca aperta. pena: broncio e stupore insieme. ira: broncio da solo.
export const MOSSE = ['sorriso', 'riso', 'pena', 'ira']
export const MUSCOLI = [
  [25, 18, 11, 10, { sorriso: [5.0, 5.2, -3.2], riso: [2.0, 0.4, -1.2], pena: [2.6, -1.8, -1.4], ira: [-0.6, -1.4, 0] }], // angolo della bocca: in fuori e indietro prima che in su
  [13, 17, 9, 9, { sorriso: [2.2, 1.0, -1.0], pena: [1.0, 0, -0.5] }],
  [0, 17, 10, 9, { sorriso: [0, -0.7, -0.8] }], // al centro le labbra si tendono e restano giù: la curva è di tutta la bocca, non degli angoli
  [0, 23, 14, 6, { riso: [0, 3.4, -1.4], ira: [0, -1.2, -0.7] }], // labbro di sopra
  [0, 9, 14, 7, { riso: [0, 0.9, -1.2], ira: [0, 1.4, -0.8] }], // labbro di sotto
  [42, 50, 15, 14, { sorriso: [1.2, 4.2, 3.6], riso: [0, 1.2, 1.0] }], // zigomo: sale e si gonfia
  [31, 33, 4.5, 11, { sorriso: [0, 0, -1.3], riso: [0, 0, -0.4] }], // la piega fra naso e bocca
  [15, 42, 6, 7, { sorriso: [1.2, 0.8, 0], riso: [0.4, 0.5, 0] }], // ali del naso
  [33, 74, 13, 6, { sorriso: [0, 1.9, 0.7], riso: [0, 0.8, 0.3], ira: [0, 1.1, 0.3] }], // palpebra di sotto: senza questa gli occhi non sorridono
  [7, 98, 7, 9, { ira: [-1.8, -1.6, 1.0], pena: [-0.8, 1.6, 0.6] }], // fra le sopracciglia
  [0, -2, 14, 9, { sorriso: [0, 0.8, 0.3], ira: [0, 1.0, 0.8] }], // mento
]
const lis = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Dove il viso si muove: davanti, fra mento e fronte. */
export const davanti = (y, z) => lis(0.045, 0.085, z) * lis(1.572, 1.590, y) * (1 - lis(1.735, 1.755, y))
/** Ogni faccia ha le sue misure: [1/larghezza, 1/altezza, quota] che portano bocca e occhi di quella persona dove li aspetta la tabella. angolo e occhio: ossa a riposo [x, y]. */
export function misuraViso(angolo, occhio, o) { const h = (occhio[1] - angolo[1]) / 0.067; o[0] = 0.0245 / Math.abs(angolo[0]); o[1] = 1 / h; o[2] = angolo[1]; return o }
const U = [1, 1, 1.619]
/** Le due caselle della riga della persona tenute per il viso, in fondo e di nessun altro (216-219 sono le molle di orli.js). */
export const VISO = 222
/** Lo spostamento (metri) del punto a riposo x, y, z. e: i valori nell'ordine di MOSSE. m: misuraViso. */
export function spinta(x, y, z, e, o, m = U) {
  o[0] = o[1] = o[2] = 0; x *= m[0]; y = 1.619 + (y - m[2]) * m[1]; z *= m[1]; const k = davanti(y, z); if (k <= 0) return o; const mx = x * 1000, my = (y - 1.6) * 1000
  for (const [cx, cy, lx, ly, q] of MUSCOLI) for (const l of cx ? [1, -1] : [1]) { const g = Math.exp(-(((mx - l * cx) / lx) ** 2) - ((my - cy) / ly) ** 2) * k / 1000; for (let i = 0; i < MOSSE.length; i++) { const v = q[MOSSE[i]]; if (v && e[i]) { o[0] += g * v[0] * e[i] * l; o[1] += g * v[1] * e[i]; o[2] += g * v[2] * e[i] } } }
  return o
}
const f = (x) => { const s = String(+x); return /[.e]/.test(s) ? s : s + '.' }
const riga = ([cx, cy, lx, ly, q]) => { const A = f((1 / lx).toFixed(5)), B = f((1 / ly).toFixed(5)), macchia = (segno, v) => `dx = (p.x ${segno} ${f(cx)}) * ${A}; w = ${v} * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * ${A}); py -= w * (2. * dy * ${B});`
  return `{ vec3 w, v = ${MOSSE.map((n, i) => q[n] && `e.${'xyzw'[i]} * vec3(${q[n].map(f).join(', ')})`).filter(Boolean).join(' + ')}; float dy = (p.y - ${f(cy)}) * ${B}, ${macchia('-', cx ? 'v' : 'v * vec3(0., 1., 1.)')}${cx ? ' ' + macchia('+', 'v * vec3(-1., 1., 1.)') : ''} }`.replace(/, dx = /, ', dx; dx = ') }
/** Lo stesso per lo shader: caselle VISO (le mosse) e VISO + 1 (le misure) della riga di chi è. La normale segue la pelle, se no le guance gonfie restano piatte. Bulbi, denti e lingua non si spostano. */
export const MIMICA = /* glsl */`
float gradino(float a, float b, float x, out float s){ float t = clamp((x - a) / (b - a), 0., 1.); s = 6. * t * (1. - t) / (b - a); return t * t * (3. - 2. * t); }
// Lo spostamento e quanto cambia lungo x, y e z (metri per metro), in una passata: prima per la normale si rifaceva tutto tre volte
vec3 spinta(vec3 p, vec4 e, vec3 m, out vec3 px, out vec3 py, out vec3 pz){ px = py = pz = vec3(0.); p *= vec3(m.x, 1., m.y); p.y = 1.619 + (p.y - m.z) * m.y;
  float sz, s1, s2, kz = gradino(.045, .085, p.z, sz), k1 = gradino(1.572, 1.590, p.y, s1), k2 = 1. - gradino(1.735, 1.755, p.y, s2), k = kz * k1 * k2; if (k <= 0.) return vec3(0.); p = vec3(p.x, p.y - 1.6, p.z) * 1000.; vec3 d = vec3(0.);
  ${MUSCOLI.map(riga).join('\n  ')}
  d *= .001; px *= k * m.x; py = (py * k + d * (kz * (s1 * k2 - k1 * s2))) * m.y; pz = d * (sz * k1 * k2 * m.y); return d * k; }
void mimica(inout vec3 p, inout vec3 n){
  if (chi.w > 63.5 || p.y < 1.5 || p.z < .03) return; float tipo = mod(chi.w + .1, 32.); if (tipo > 8. && tipo < 9. && uvp.x < .36 && uvp.y > .6) { if (p.y < 1.65) p.z -= .0025; return; } /* denti un filo più indietro: quelli di sotto bucavano il labbro */ if (!(tipo > 8. && tipo < 9. || tipo > 20. && tipo < 21.)) return;
  int y = int(chi.y + .5); vec4 e = texelFetch(ossaT, ivec2(${VISO}, y), 0); if (dot(e, e) < 1e-4) return; vec3 m = texelFetch(ossaT, ivec2(${VISO + 1}, y), 0).xyz, px, py, pz, d = spinta(p, e, m, px, py, pz); if (dot(d, d) < 1e-11) return;
  if (chi.w < 31.5) { vec3 t = normalize(abs(n.y) < .9 ? vec3(n.z, 0., -n.x) : vec3(1., 0., 0.)), b = cross(n, t); vec3 q = cross(t + px * t.x + py * t.y + pz * t.z, b + px * b.x + py * b.y + pz * b.z); n = normalize(q); }
  p += d; }
`
