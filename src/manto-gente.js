// La neve che si posa addosso alla gente mentre nevica: cappuccio, spalle, berretti, tutto quello che guarda in su. Ognuno ha la sua: chi sta fermo si imbianca,
// chi si muove la perde a grumi (lo dice l'accelerazione vera della testa e delle spalle), chi va forte se la fa portare via dal vento. Nessuna maglia in più:
// il quanto sta nella terza casella di cappuccio-su.js, la forma la fa la scheda grafica.
import { U0, V0, LARGO, FONDO } from './cappuccio-stoffa.js'
export const NEVICATA = { cade: 0, fondo: 0 } // quanto nevica adesso, e quanta ne ha addosso chi non si vede
const SALE = .020, limita = (v) => v < 0 ? 0 : v > 1 ? 1 : v
/** Una volta per fotogramma. */
export function nevica(cade, dt) { const N = NEVICATA; N.cade = cade; N.fondo = limita(cade > .05 ? N.fondo + (.72 - N.fondo) * SALE * 1.6 * cade * dt : N.fondo - .012 * dt) }
/** s = lo stato della persona (orli.js), scossa = accelerazione di testa e spalle (m/s²), aria = vento addosso (m/s). In s.persa resta quella che è caduta, da disegnare. */
export function deposita(s, scossa, aria, dt, nuova) {
  if (nuova || s.neve === undefined) { s.neve = NEVICATA.fondo * .9; s.persa = 0; return s.neve }
  const c = NEVICATA.cade, via = s.neve * Math.min(.5, dt * (.010 * Math.max(0, scossa - 3) + .05 * Math.max(0, scossa - 16) + .0011 * aria * aria))
  s.neve = limita(s.neve - via + dt * (c > .05 ? SALE * c * (1.15 - s.neve) : -.006)); s.persa += via; return s.neve
}
/** Una parte cade di colpo: ci si scrolla, o il cappuccio va giù. */
export function scuoti(s, parte) { if (!s?.neve) return; const via = s.neve * Math.min(1, parte); s.neve -= via; s.persa += via }

/** Nel vertice, per ultima: la neve ha uno spessore. n e t come sono nel gruppo. */
export const SPESSORE = /* glsl */`
void imbianca(vec3 n, inout vec3 t) { float q = texelFetch(ossaT, ivec2(221, int(chi.y + .5)), 0).z, tipo = mod(chi.w + .1, 32.) - .1; vBianca = q; if (q < .02 || chi.w > 63.5 || tipo > 6.5 && tipo < 9.5 || tipo > 19.5) return;
  float su = normalize(n).y, g = .5 + .5 * sin(position.x * 61. + chi.y) * sin(position.z * 53. + position.x * 17.); t.y += smoothstep(.42, .95, su) * smoothstep(.10, .9, q) * (.0045 + .0075 * g); }`
/** Rumore pieno, in tre dimensioni: sulla stoffa in piedi non fa righe. */
export const GRUMI = /* glsl */`
float cas3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float grumi(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.);
  return mix(mix(mix(cas3(i), cas3(i + e.yxx), f.x), mix(cas3(i + e.xyx), cas3(i + e.yyx), f.x), f.y), mix(mix(cas3(i + e.xxy), cas3(i + e.yxy), f.x), mix(cas3(i + e.xyy), cas3(i + e.yyy), f.x), f.y), f.z); }
// i fiocchi: uno per cubetto, tondo, di misura diversa
float fiocco(vec3 p, float quanti) { vec3 i = floor(p), f = fract(p) - .5; float c = cas3(i + 7.); vec3 o = (vec3(cas3(i + 11.), cas3(i + 23.), cas3(i + 37.)) - .5) * .5; return c < quanti ? smoothstep(.12 + .26 * c / max(quanti, .01), .06, length(f - o)) : 0.; }`
/** Nel colore, dopo tutto il resto. */
export const BIANCO = /* glsl */`
  if (vBianca > .01 && !(tipo >= 7 && tipo <= 9) && !(vCopre.x > .5 && (tipo == 20 || tipo == 6))) {
    vec3 cie = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float su = dot(normalize(vNormal), cie), alto = smoothstep(.12, .88, su), vi = 1. - smoothstep(10., 34., lont);
    vec3 q = vChi.x > 44.5 && vChi.x < 49.5 ? vec3((vUvp.x - ${U0}) / ${LARGO} * .62, (vUvp.y - ${V0}) / ${FONDO} * .36, 0.) : vRest; float a = grumi(q * 30. + vChi.y * 7.), b = grumi(q * 85. + 3.), c = vi > .01 ? grumi(q * 420.) : .5, h = vBianca * 1.55 * alto - .16 - .80 * (a * .58 + b * .42), f = smoothstep(-.012, .085, h);
    // prima i fiocchi uno per uno, poi si uniscono in un velo, poi in un cuscino
    float fi = vi < .01 ? 0. : max(fiocco(q * 95. + b * .6, (.10 + .42 * vBianca) * smoothstep(-.10, .75, su)), .8 * fiocco(q * 170. + a, (.08 + .40 * vBianca) * smoothstep(-.25, .6, su))) * smoothstep(0., .10, vBianca) * vi; f = max(f, fi * .9); if (tipo == 20) f *= .75;
    col = mix(col, vec3(.84, .885, .95) * (.93 + .09 * c), f * .97); gAlt = mix(gAlt, (.0034 * smoothstep(0., .42, h) + .0011 * b * step(0., h) + fi * .0009 + c * .00025) * vi, f); gNorm = mix(gNorm, vec3(.5, .5, 1.), f); gRuvido = mix(gRuvido, .86, f); gOcc = mix(gOcc, 1., f); gVello *= 1. - f; gMetallo *= 1. - f; }
`
