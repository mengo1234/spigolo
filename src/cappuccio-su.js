// Il cappuccio che si tira su e il giubbotto che si infila, disegnati dalla scheda grafica sulla stoffa che la gente ha già addosso.
// Niente maglie in più e niente ricuciture: casella 221 della riga delle ossa = [cappuccio 0 giù … 1 su, giubbotto 0 tolto … 1 chiuso,
// neve addosso 0 … 1 (manto-gente.js), 1 = il giubbotto è quello portato apposta per la neve]. La tela è la stessa di cappuccio-giacca.js:
// s corre lungo l'apertura, t dall'apertura al colletto. Per alzarsi gira attorno al mento, come la capote di una carrozzina: prima il bordo,
// tirato dalle mani, poi il resto che lo segue. Coordinate di riposo della gente, +z verso il petto.
import { U0, V0, LARGO, FONDO } from './cappuccio-stoffa.js'
import { M, N, SU, GIU } from './cappuccio-forma.js'

export const CASELLA = 221, GIACCONE = 64, CAPPELLO = 35 // la casella (la scrive copri() in persone-corpo.js) e il posto delle tinte del giubbotto portato
/** Quanto un punto è già dentro il giubbotto (metri dal bordo che avanza, positivo = coperto): manica destra dal polso, schiena, manica sinistra, davanti. */
const COPERTO = /* glsl */`
float coperto(vec3 p, float g) {
  float ax = abs(p.x), lm = (ax - .21) * .695 - (p.y - 1.428) * .703, pd = (ax - .21) * .703 + (p.y - 1.428) * .695;
  bool braccio = lm > .015 && pd > -.115;
  if (braccio && p.x < 0.) return lm - .60 * (1. - smoothstep(.03, .30, g));
  if (braccio) return .62 * smoothstep(.46, .74, g) - lm - .02;
  float an = atan(p.x, -p.z), r = max(.10, length(p.xz)), zip = smoothstep(.86, 1., g), su = (p.y - .80) / .72;
  // davanti resta aperto finché la mano non porta su la cerniera
  float lembo = mix(.62, 0., smoothstep(su - .10, su + .22, zip * 1.25)) , fine = 3.1416 - lembo;
  if (an < 0.) return (an + mix(1.35, fine, smoothstep(.20, .42, g))) * r;
  return (mix(-.4, fine, smoothstep(.30, .84, g)) - an) * r;
}`

const GIROR = 40, ALTOR = 28, FORME = ['guscio', 'piumino'], TELA = (M + 1) * (N + 1) * 3 * FORME.length
/** Le righe che servono in fondo alla tabella delle tinte, larga `larga` caselle, due per punto. Lì chi sposta i punti legge già (le immagini per programma sono contate, 16 garantite: prove/gente-compila.mjs)
 *  e la tabella riparte solo quando qualcuno si veste; quella delle ossa partirebbe più pesante a ogni quadro. */
export const righeAlzate = (larga) => Math.ceil(TELA * 2 / larga)
export const VERTICE = /* glsl */`
uniform sampler2D tinteT; flat varying vec4 vCopre; flat varying float vPortato, vBianca;
${COPERTO}
// la forma del cappuccio alzato: la stoffa simulata sulla testa nuda, sulla papalina e sul casco. testa 0 … 1 … 2 passa dall'una all'altra
// xyz = la tela, una fila della griglia dopo l'altra; w, dall'inizio = quanto è lontana la stoffa dal centro della testa. Sedici bit l'uno, centesimi di millimetro, sotto l'ultima persona di tinteT
varying float vEsce;
vec4 alzata(int k) { ivec2 z = textureSize(tinteT, 0); k *= 2; int da = z.y - (${TELA * 2} + z.x - 1) / z.x; vec4 a = floor(texelFetch(tinteT, ivec2(k % z.x, da + k / z.x), 0) * 255. + .5), b = floor(texelFetch(tinteT, ivec2((k + 1) % z.x, da + (k + 1) / z.x), 0) * 255. + .5);
  vec4 v = vec4(a.xz + a.yw * 256., b.xz + b.yw * 256.); return vec4((v.xyz - 32768.) * 1e-5 + vec3(0., 1.60, -.10), v.w > 65534.5 ? 9. : v.w * 1e-5); }
float esce(vec3 p, float alto) { // di quanto un capello esce dalla tela alzata, in metri
  vec3 d = p - vec3(0., 1.66, -.01); float l = length(d) + 1e-5, fr = alto / .08; int k = int(clamp(fr / .22, 0., 1.) + smoothstep(.4, .6, fr) + .5);
  ivec2 q = ivec2(int(clamp((atan(d.x, d.z) / 6.28318 + .5) * ${GIROR}., 0., ${GIROR - 1}.)), int(clamp(acos(clamp(d.y / l, -1., 1.)) / 3.14159 * ${ALTOR}., 0., ${ALTOR - 1}.)) + k * ${ALTOR}); return l - alzata(q.y * ${GIROR} + q.x).w + .008; }
vec3 alzato(ivec2 q, int forma, float testa) {
  q = clamp(q, ivec2(0), ivec2(${M}, ${N})); int k = int(testa), r = ((forma * 3 + k) * ${N + 1} + q.y) * ${M + 1} + q.x; vec3 a = alzata(r).xyz; float f = testa - float(k);
  return f < .01 ? a : mix(a, alzata(r + ${(M + 1) * (N + 1)}).xyz, f); }
vec3 dove(float s, float t, vec3 giu, float su, vec3 a) {
  float k = clamp(su * 1.42 - .42 * t, 0., 1.); k = k * k * (3. - 2. * k);
  vec2 g = giu.yz - vec2(1.540, .016), h = a.yz - vec2(1.540, .016); float fg = atan(g.x, g.y), fh = atan(h.x, h.y); if (fg < .5) fg += 6.28318; if (fh < -.6) fh += 6.28318;
  float rg = length(g), rh = length(h), orlo = mix(smoothstep(0., .035, s) * smoothstep(1., .965, s), 1., smoothstep(.1, .6, su)) * smoothstep(1., .92, t);
  float f = mix(fg, fh, k), r = mix(rg, rh, k) + .030 * sin(3.14159 * k) * (1. - t); // a metà strada la stoffa si gonfia
  vec3 p = vec3(mix(giu.x, a.x, k), 1.540 + r * sin(f), .016 + r * cos(f)); return mix(giu, mix(mix(giu, a, k), p, smoothstep(.02, .16, min(s, 1. - s))), orlo); } // le punte vanno dritte al loro posto: girando attorno al mento la tela si strapperebbe
void copre(inout vec4 p, inout vec3 n, inout vec4 a, inout vec4 b, inout vec4 c) {
  int y = int(chi.y + .5); vec4 K = texelFetch(ossaT, ivec2(${CASELLA}, y), 0); vPortato = chi.x > 63.5 ? 1. : 0.; float portato = floor(K.w + .01), alto = (K.w - portato) * .08; vCopre = vec4(K.xy, alto, portato); vEsce = K.x > .45 ? esce(p.xyz, alto) : -1.;
  if (chi.x > 44.5 && chi.x < 49.5) {
    if (dot(a, a) < 1e-9) return; // figura spenta: resta tutta in un punto
    vCopre.z = K.x; if (K.x < .002) return;
    float s = clamp((uvp.x - ${U0}) / ${LARGO}, 0., 1.), t = clamp((uvp.y - ${V0}) / ${FONDO}, 0., 1.); bool dentro = mod(floor(chi.x + .5), 5.) > .5; vec3 giu = p.xyz;
    vec4 fo = texelFetch(tinteT, ivec2(58, y), 0); // donna e bambino: la testa di ognuno ha la sua misura
    float fr = K.w - portato, testa = clamp(fr / .22, 0., 1.) + smoothstep(.4, .6, fr); int forma = mod(chi.w, 32.) == 15. ? 1 : 0, passo = chi.w > 31.5 ? 4 : 1;
    ivec2 q0 = ivec2(s * ${M}. + .5, t * ${N}. + .5); vec3 Pu = alzato(q0, forma, testa), P0 = dove(s, t, giu, K.x, Pu);
    vec3 nn = cross(alzato(q0 + ivec2(passo, 0), forma, testa) - alzato(q0 - ivec2(passo, 0), forma, testa), alzato(q0 + ivec2(0, passo), forma, testa) - alzato(q0 - ivec2(0, passo), forma, testa));
    float l = length(nn); vec3 fuori = normalize(Pu - vec3(0., 1.66, -.01)); nn = l > 1e-8 ? nn / l : fuori; // il verso lo dà la griglia: nelle pieghe non è quello che va via dalla testa
    float k = smoothstep(.25, .9, K.x); P0 += nn * (dentro ? -1. : 1.) * (forma == 1 ? .0046 : .0020 + .0018 * smoothstep(.07, 0., t)) * smoothstep(0., .06, min(min(s, 1. - s) * 2., 1. - t)) * k; vCopre.z = K.x * (dentro ? .5 : 1.);
    float kb = 1. + .24 * fo.y, w = smoothstep(.05, .7, K.x); vec3 q = P0; q.x *= 1. - .045 * fo.x; q.y = 1.66 + (q.y - 1.66) * (1. - .035 * fo.x); q.xz *= kb; q.y = 1.55 + (q.y - 1.55) * kb - .05 * fo.y;
    p.xyz = mix(P0, q, w); n = normalize(mix(n, dentro ? -nn : nn, k) + 1e-4);
    // su, il cappuccio va con la testa; al colletto resta della giacca
    w *= smoothstep(1., .60, t) * smoothstep(0., .16, s) * smoothstep(1., .84, s); int o = 13 * 3; // la testa
    a = mix(a, texelFetch(ossaT, ivec2(o, y), 0), w); b = mix(b, texelFetch(ossaT, ivec2(o + 1, y), 0), w); c = mix(c, texelFetch(ossaT, ivec2(o + 2, y), 0), w);
  } else if (chi.x > 63.5 && K.y < .999) { // il giubbotto che si infila: largo e mosso finché non è chiuso
    float d = coperto(position, K.y); p.xyz += n * ((.012 + .010 * sin(position.y * 41. + position.x * 23.)) * smoothstep(.16, 0., d) + .006) * (1. - smoothstep(.93, 1., K.y)); }
}`

/** Scrive le forme alzate in D (byte) da `da` in poi, otto byte per punto: per ogni forma, per ogni testa, la griglia della tela; nella quarta casella le distanze. Il giaccone e la felpa si alzano con la forma del guscio. */
export function scriviAlzate(D, da) {
  const Q = (M + 1) * (N + 1), due = (o, v) => { D[o] = v & 255; D[o + 1] = v >> 8 }
  FORME.forEach((f, q) => (SU[f] ?? SU.guscio).forEach((testo, h) => { const o = numeri(testo), d = da + (q * 3 + h) * Q * 8; for (let k = 0; k < Q; k++) for (let e = 0; e < 3; e++) due(d + k * 8 + e * 2, o[k * 3 + e] + 32768) }))
  distanze().forEach((v, k) => due(da + k * 8 + 6, v > 8 ? 65535 : Math.round(v * 1e5)))
}

const numeri = (testo) => new Int16Array(Uint8Array.from(atob(testo), (c) => c.charCodeAt(0)).buffer), ORLI = {}, S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const GR = GIROR, AR = ALTOR
/** Quanto è lontana la stoffa alzata dal centro della testa, direzione per direzione (la più vicina fra le forme): serve a tagliare i capelli che uscirebbero. 9 = lì non c'è tela. */
function distanze() {
  const o = new Float32Array(GR * AR * 3).fill(9), V = [0, 0, 0]
  for (const f of Object.keys(SU)) SU[f].forEach((t, k) => { if (!t) return; const a = numeri(t), W = M + 1
    for (let j = 0; j < N * 4; j++) for (let i = 0; i < M * 4; i++) { const u = i / 4, v = j / 4, x = u | 0, y = v | 0, p = u - x, q = v - y, A = (y * W + x) * 3; for (let e = 0; e < 3; e++) V[e] = ((a[A + e] * (1 - p) + a[A + 3 + e] * p) * (1 - q) + (a[A + W * 3 + e] * (1 - p) + a[A + W * 3 + 3 + e] * p) * q) * 1e-5
      const dx = V[0], dy = V[1] + 1.60 - 1.66, dz = V[2] - .10 + .01, l = Math.hypot(dx, dy, dz), c = Math.min(GR - 1, (Math.atan2(dx, dz) / (2 * Math.PI) + .5) * GR | 0), r = Math.min(AR - 1, Math.acos(dy / l) / Math.PI * AR | 0), n = (k * AR + r) * GR + c; if (l < o[n]) o[n] = l } })
  return o
}
/** Dove passa l'orlo mentre il cappuccio sale: lo stesso conto di dove() qui sopra, per le mani che lo tengono. forma: guscio, piumino…; su 0 … 1; s: 0 punta destra … .5 fronte … 1 punta sinistra; testa 0 nuda, 1 papalina. */
export function orlo(forma, su, s, testa = 0, out = []) {
  const o = ORLI[forma] ??= [numeri(GIU[forma][0]), ...SU[forma].map(numeri)], i = Math.round(s * M), g = i * 4, h = i * 3, a = o[1 + testa], G = [o[0][g] * 1e-5, 1.42 + o[0][g + 1] * 1e-5, -.10 + o[0][g + 2] * 1e-5], A = [a[h] * 1e-5, 1.60 + a[h + 1] * 1e-5, -.10 + a[h + 2] * 1e-5]
  const k = S(0, 1, su * 1.42), y0 = 1.540, z0 = .016; let fg = Math.atan2(G[1] - y0, G[2] - z0), fh = Math.atan2(A[1] - y0, A[2] - z0); if (fg < .5) fg += 6.28318; if (fh < -.6) fh += 6.28318
  const f = fg + (fh - fg) * k, r = Math.hypot(G[1] - y0, G[2] - z0) * (1 - k) + Math.hypot(A[1] - y0, A[2] - z0) * k + .030 * Math.sin(Math.PI * k); out[0] = G[0] + (A[0] - G[0]) * k; out[1] = y0 + r * Math.sin(f); out[2] = z0 + r * Math.cos(f); return out
}

/** Chi non ha ancora il giubbotto non lo disegna affatto, e nemmeno il suo cappuccio. */
export const NASCOSTO = /* glsl */`{ if (chi.x > 63.5 || chi.x > 44.5 && chi.x < 49.5) { vec4 K = texelFetch(ossaT, ivec2(${CASELLA}, y), 0); if (chi.x > 63.5 ? K.y < .005 : K.w > .5 && K.y < .52) a = b = c = vec4(0.); } }`

export const FRAMMENTO = /* glsl */`
varying float vEsce;
flat varying vec4 vCopre; flat varying float vPortato, vBianca;
${COPERTO}
void copreVia(int strato, int tipo) {
  if (vPortato > .5) { if (vCopre.y < .999 && coperto(vRest, vCopre.y) < .006 * sin(vRest.y * 60.)) discard; return; }
  // quello che sta sotto il giubbotto non serve, e muovendosi spunterebbe
  if (vCopre.y > .01 && vCopre.w > .5 && tipo != 8 && tipo != 20 && tipo != 6 && strato != 3 && strato != 12 && !(vChi.x > 24.5 && vChi.x < 44.5) && !(vChi.x > 44.5 && vChi.x < 49.5)) {
    float ax = abs(vRest.x), lm = (ax - .21) * .695 - (vRest.y - 1.428) * .703, pd = (ax - .21) * .703 + (vRest.y - 1.428) * .695; bool br = lm > .015 && pd > -.115;
    if ((br ? lm < .46 : vRest.y > .90 && (vRest.y < 1.425 || ax > .105 && vRest.y < 1.53)) && coperto(vRest, vCopre.y) > mix(.035, -.02, step(.995, vCopre.y))) discard; }
  // quello che uscirebbe dalla tela (ricci, pompon, ciuffi, trecce raccolte) resta dentro: si taglia alla distanza vera della stoffa in quella direzione
  if (vEsce > max(0., .70 - vCopre.x) * .15 && vCopre.x > .45 && (tipo == 20 || vChi.x > float(${CAPPELLO}) - .5 && vChi.x < float(${CAPPELLO}) + 4.5) && vRest.y > 1.50) discard;
  // sotto il cappuccio alzato i capelli dietro non si vedono: tolti, non bucano la tela
  if (vCopre.x > .82 && tipo == 20 && vChi.x < 9.5 && vRest.z < mix(.062, .030, smoothstep(1.66, 1.74, vRest.y)) + .060 * smoothstep(1.765, 1.80, vRest.y) && vRest.y > 1.40) discard;
}`
