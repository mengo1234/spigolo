// I capelli lunghi pesano. Sotto la nuca le ciocche seguivano solo testa, collo e schiena: a testa china restavano dritte come una tavola. Qui, da dove lasciano la testa, girano verso il basso del mondo,
// scendono ai due lati del collo invece di attraversarlo e si appoggiano sulle spalle. A testa dritta non cambia niente (piega = 0). Vale per il disegno e per l'ombra, a ogni distanza.
// Serve osso() e uvp, chi, position del programma della gente (persone-corpo.js). prove/caduta-chioma.mjs fa gli stessi conti e controlla che scendano e non buchino il collo.
export const LIBERA = 1.60 // da questa altezza, a riposo, il capello non poggia più sulla testa
/** Dietro la testa rientra verso la nuca: lì la ciocca comincia a girare prima (NUCA) e si accosta alla testa (RIENTRA), se no andava dritta fino in fondo e faceva uno spigolo, come un tetto. */
export const NUCA = .015, RIENTRA = .024
export const CADUTA = /* glsl */`
// d: il punto visto dal perno; asse: del collo o delle spalle; r: quanto è grosso; dx: il lato della testa. Sopra il collo si va di lato (il capello scivola giù ai due fianchi), se il collo è dritto si va in fuori.
vec3 scansa(vec3 t, vec3 da, vec3 A, vec3 B, float ra, float rb, vec3 lato, float s){
  vec3 u = B - A; float h = clamp(dot(t - A, u) / dot(u, u), 0., 1.), r = mix(ra, rb, h); vec3 d = t - A - u * h; float l = length(d); u = normalize(u);
  vec3 su = vec3(0., 1., 0.) - u * u.y; float q = length(su); vec3 fuori = l < r ? d / max(l, 1e-4) * (r - l) : vec3(0.); if (q < .2) return t + fuori;
  su /= q; vec3 e = normalize(lato - u * dot(lato, u)); e = normalize(e - su * dot(e, su) + 1e-5) * s; float y = dot(d, su), x = dot(d, e), largo = y > 0. ? sqrt(max(0., r * r - y * y)) : r * smoothstep(-r * 4., -r * 2., y);
  float sopra = smoothstep(-.4, .3, dot(da - A - u * dot(da - A, u), su) / r); /* chi nasce già sotto (testa all'indietro) pende libero: va solo tenuto fuori */
  return t + mix(fuori, e * max(0., largo - x), smoothstep(.2, .6, q) * sopra); }
void cadeChioma(inout vec3 t, inout vec3 nn){
  if (abs(mod(chi.w + .1, 32.) - 20.1) > .5 || chi.w > 95.5 || uvp.y * 16. < 4. || chi.x > 9.5 && chi.x < 14.5) return; // solo le ciocche lunghe: barba e tagli corti hanno la loro piega
  int y = int(chi.y + .5); vec3 g = osso(13, y, vec3(0., -1., 0.)) - osso(13, y, vec3(0.)); float k = length(g); if (k < 1e-4) return; g /= k;
  float avanti = (osso(13, y, vec3(0., 0., 1.)).y - osso(13, y, vec3(0.)).y) / k, piega = smoothstep(.03, .30, 1. + g.y) * (1. - smoothstep(.08, .35, avanti)) /* a testa all'indietro cadono già sulla schiena da soli */, dietro = smoothstep(-.035, -.085, position.z), entra = ${RIENTRA.toFixed(3)} * dietro * piega * smoothstep(1.70, 1.60, position.y), lib = ${LIBERA.toFixed(2)} - .045 * smoothstep(.90, .70, k) + ${NUCA.toFixed(3)} * dietro, L = lib - position.y; t += (osso(13, y, vec3(0., 0., 1.)) - osso(13, y, vec3(0.))) * entra; if (piega < .002 || L < .002) return;
  float s = position.x < 0. ? -1. : 1.; vec3 lato = (osso(13, y, vec3(1., 0., 0.)) - osso(13, y, vec3(0.))) / k, dir = normalize(mix(g, vec3(0., -1., 0.), smoothstep(0., mix(.07, .10, dietro), L) * .96) + vec3(0., -1e-3, 0.));
  vec3 da = osso(13, y, vec3(position.x, lib, position.z + entra)), v = da + dir * L * k * .94;
  v = scansa(v, da, osso(13, y, vec3(0., 1.66, -.005)), osso(11, y, vec3(0., 1.44, -.02)), .072 * k, .088 * k, lato, s); // il collo
  v = scansa(v, da, osso(11, y, vec3(s * .05, 1.43, -.01)), osso(11, y, vec3(s * .19, 1.40, -.01)), .085 * k, .080 * k, vec3(0., 0., 1.), 1.); // la spalla di quel lato
  float w = piega * smoothstep(0., .025, L); vec3 x = cross(g, dir); float c = dot(g, dir); vec3 gira = nn * c + cross(x, nn) + x * dot(x, nn) / max(.05, 1. + c);
  t = mix(t, v, w); nn = mix(nn, gira, w); }
`
