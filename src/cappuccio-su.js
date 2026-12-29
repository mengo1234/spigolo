// Il cappuccio che si tira su e il giubbotto che si infila, disegnati dalla scheda grafica sulla stoffa che la gente ha già addosso.
// Niente maglie in più e niente ricuciture: casella 221 della riga delle ossa = [cappuccio 0 giù … 1 su, giubbotto 0 tolto … 1 chiuso,
// neve addosso 0 … 1 (manto-gente.js), 1 = il giubbotto è quello portato apposta per la neve]. La tela è la stessa di cappuccio-giacca.js:
// s corre lungo l'apertura, t dall'apertura al colletto. Per alzarsi gira attorno al mento, come la capote di una carrozzina: prima il bordo,
// tirato dalle mani, poi il resto che lo segue. Coordinate di riposo della gente, +z verso il petto.
import { U0, V0, LARGO, FONDO } from './cappuccio-stoffa.js'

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

export const VERTICE = /* glsl */`
uniform sampler2D tinteT; flat varying vec4 vCopre; flat varying float vPortato, vBianca;
${COPERTO}
// la forma del cappuccio alzato: un guscio attorno al mento, più stretto alle guance e alto dietro la corona
vec3 guscio(float s, float t, float alto) {
  float fi = mix(1.21, 3.42, t), be = 3.14159 * s, c = cos(be), q = max(sin(be), 0.);
  float R = mix(.284, .128, smoothstep(1.50, 3.52, fi)) + alto, W = mix(.108, .092, smoothstep(.45, 1., t)) + alto * .6 + .017 * smoothstep(0., .16, t) * smoothstep(.75, .30, t);
  W = mix(W, .084 + .048 * sin(3.14159 * min(t, 1.)), smoothstep(.55, .0, q)); float x = -W * sign(c) * pow(abs(c), .62), r = R * pow(q, .58);
  // la tela non è un uovo: tre teli tirati dalle cuciture, grinze alle guance e un cuscino d'aria sulla nuca
  float te = abs(s - .5), cu = te - mix(.155, .10, t);
  r += (-.0045 * exp(-cu * cu / .0007) + .0045 * exp(-te * te / .006) + .0040 * sin(t * 17. + te * 21.) * smoothstep(.16, .40, te) + .0030 * sin(t * 31. - te * 9.) * smoothstep(.35, .95, t)) * smoothstep(0., .10, t) * q;
  r += .014 * smoothstep(.12, 0., t) * smoothstep(.26, 0., te); // il becco sopra la fronte
  float giu = 1. - q; giu *= giu; return vec3(x, 1.540 + r * sin(fi) - .022 * giu, .016 + r * cos(fi) + giu * mix(.040, -.116, t)); } // i lembi si chiudono sotto il mento
vec3 dove(float s, float t, vec3 giu, float su, float alto) {
  float k = clamp(su * 1.42 - .42 * t, 0., 1.); k = k * k * (3. - 2. * k); vec3 a = guscio(s, t, alto);
  vec2 g = giu.yz - vec2(1.540, .016), h = a.yz - vec2(1.540, .016); float fg = atan(g.x, g.y), fh = atan(h.x, h.y); if (fg < .5) fg += 6.28318; if (fh < -.6) fh += 6.28318;
  float rg = length(g), rh = length(h), orlo = mix(smoothstep(0., .035, s) * smoothstep(1., .965, s), 1., smoothstep(.1, .6, su)) * smoothstep(1., .92, t);
  float f = mix(fg, fh, k), r = mix(rg, rh, k) + .030 * sin(3.14159 * k) * (1. - t); // a metà strada la stoffa si gonfia
  vec3 p = vec3(mix(giu.x, a.x, k), 1.540 + r * sin(f), .016 + r * cos(f)); return mix(giu, p, orlo); }
void copre(inout vec4 p, inout vec3 n, inout vec4 a, inout vec4 b, inout vec4 c) {
  int y = int(chi.y + .5); vec4 K = texelFetch(ossaT, ivec2(${CASELLA}, y), 0); vPortato = chi.x > 63.5 ? 1. : 0.; float portato = floor(K.w + .01), alto = (K.w - portato) * .08; vCopre = vec4(K.xy, alto, portato);
  if (chi.x > 44.5 && chi.x < 49.5) {
    if (dot(a, a) < 1e-9) return; // figura spenta: resta tutta in un punto
    vCopre.z = K.x; if (K.x < .002) return;
    float s = clamp((uvp.x - ${U0}) / ${LARGO}, 0., 1.), t = clamp((uvp.y - ${V0}) / ${FONDO}, 0., 1.); bool dentro = mod(floor(chi.x + .5), 5.) > .5; vec3 giu = p.xyz;
    vec4 fo = texelFetch(tinteT, ivec2(58, y), 0); // donna e bambino: la testa di ognuno ha la sua misura
    vec3 P0 = dove(s, t, giu, K.x, alto), Ps = dove(clamp(s + (s < .5 ? .012 : -.012), 0., 1.), t, giu, 1., alto), Pt = dove(s, t + (t < .5 ? .02 : -.02), giu, 1., alto), Pu = dove(s, t, giu, 1., alto);
    vec3 nn = cross(Ps - Pu, Pt - Pu) * (s < .5 ? 1. : -1.) * (t < .5 ? 1. : -1.); float l = length(nn); vec3 fuori = normalize(Pu - vec3(0., 1.66, -.01)); nn = l > 1e-8 ? nn / l : fuori; if (dot(nn, fuori) < 0.) nn = -nn;
    float k = smoothstep(.25, .9, K.x); P0 += nn * (dentro ? mix(.0030, -.0022, smoothstep(0., .05, t)) : .0022 + .0016 * smoothstep(.05, 0., t)) * k;
    float kb = 1. + .24 * fo.y, w = smoothstep(.05, .7, K.x); vec3 q = P0; q.x *= 1. - .045 * fo.x; q.y = 1.66 + (q.y - 1.66) * (1. - .035 * fo.x); q.xz *= kb; q.y = 1.55 + (q.y - 1.55) * kb - .05 * fo.y;
    p.xyz = mix(P0, q, w); n = normalize(mix(n, dentro ? -nn : nn, k) + 1e-4);
    // su, il cappuccio va con la testa; al colletto resta della giacca
    w *= smoothstep(1., .60, t) * smoothstep(0., .16, s) * smoothstep(1., .84, s); int o = 13 * 3; // la testa
    a = mix(a, texelFetch(ossaT, ivec2(o, y), 0), w); b = mix(b, texelFetch(ossaT, ivec2(o + 1, y), 0), w); c = mix(c, texelFetch(ossaT, ivec2(o + 2, y), 0), w);
  } else if (chi.x > 63.5 && K.y < .999) { // il giubbotto che si infila: largo e mosso finché non è chiuso
    float d = coperto(position, K.y); p.xyz += n * ((.012 + .010 * sin(position.y * 41. + position.x * 23.)) * smoothstep(.16, 0., d) + .006) * (1. - smoothstep(.93, 1., K.y)); }
}`

/** Chi non ha ancora il giubbotto non lo disegna affatto, e nemmeno il suo cappuccio. */
export const NASCOSTO = /* glsl */`{ if (chi.x > 63.5 || chi.x > 44.5 && chi.x < 49.5) { vec4 K = texelFetch(ossaT, ivec2(${CASELLA}, y), 0); if (chi.x > 63.5 ? K.y < .005 : K.w > .5 && K.y < .52) a = b = c = vec4(0.); } }`

export const FRAMMENTO = /* glsl */`
flat varying vec4 vCopre; flat varying float vPortato, vBianca;
${COPERTO}
void copreVia(int strato, int tipo) {
  if (vPortato > .5) { if (vCopre.y < .999 && coperto(vRest, vCopre.y) < .006 * sin(vRest.y * 60.)) discard; return; }
  // quello che sta sotto il giubbotto non serve, e muovendosi spunterebbe
  if (vCopre.y > .01 && vCopre.w > .5 && tipo != 8 && tipo != 20 && tipo != 6 && strato != 3 && strato != 12 && !(vChi.x > 24.5 && vChi.x < 44.5) && !(vChi.x > 44.5 && vChi.x < 49.5)) {
    float ax = abs(vRest.x), lm = (ax - .21) * .695 - (vRest.y - 1.428) * .703, pd = (ax - .21) * .703 + (vRest.y - 1.428) * .695; bool br = lm > .015 && pd > -.115;
    if ((br ? lm < .46 : vRest.y > .90 && (vRest.y < 1.425 || ax > .105 && vRest.y < 1.53)) && coperto(vRest, vCopre.y) > mix(.035, -.02, step(.995, vCopre.y))) discard; }
  // quello che uscirebbe dalla tela (pompon, ciuffi, trecce raccolte) resta dentro: qui si taglia sulla forma del guscio
  if (vCopre.x > .75 && (tipo == 20 || vChi.x > float(${CAPPELLO}) - .5 && vChi.x < float(${CAPPELLO}) + 4.5) && vRest.y > 1.52) {
    vec2 d = vRest.yz - vec2(1.540, .016); float fi = atan(d.x, d.y), c = pow(min(1., abs(vRest.x) / (.108 + vCopre.z * .6)), 1.613), R = (mix(.284, .128, smoothstep(1.50, 3.52, fi)) + vCopre.z) * pow(max(0., 1. - c * c), .29); if (fi < -.6) fi += 6.28318;
    if (fi > 1.26 && length(d) > R - .007) discard; }
  // sotto il cappuccio alzato i capelli dietro non si vedono: tolti, non bucano la tela
  if (vCopre.x > .82 && tipo == 20 && vChi.x < 9.5 && vRest.z < mix(.062, .030, smoothstep(1.66, 1.74, vRest.y)) + .060 * smoothstep(1.765, 1.80, vRest.y) && vRest.y > 1.40) discard;
}`
