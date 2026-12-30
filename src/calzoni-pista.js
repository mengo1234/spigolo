// I calzoni di chi scia, visti da vicino: sette tagli diversi e, su tutti, quello che fa un pantalone tecnico vero: cucitura esterna e interna ribattute,
// riprese che modellano il ginocchio, carré dietro, tassello al cavallo, stoffa che si ammucchia sopra lo scarpone, ginocchio e seduta lisi.
// Tutto nel disegno, nello spazio di riposo (vRest, metri): nessun triangolo e nessuna immagine. La casella è gambe + 4: colore d'accento e modello.
export const TAGLI_CALZONI = 7
/** Il taglio dei calzoni della persona numero n: 0 tinta unita, 1 fianco a contrasto, 2 ginocchio scuro, 3 filetto a spirale, 4 due toni, 5 righe rétro, 6 schegge tono su tono. */
export const taglioCalzoni = (n) => { const x = Math.sin(n * 37.719 + 11.3) * 43758.5453; return Math.floor((x - Math.floor(x)) * TAGLI_CALZONI) }
const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16))
/** Il colore d'accento, '#rrggbb'. */
export function accentoCalzoni(persona) {
  // l'accento viene dalla giacca; se si confonde coi calzoni prende il bianco o il nero del filetto
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), p = rgb(persona.pantaloni)
  return [persona.giacca, persona.secondo, persona.terzo].find((c) => d(rgb(c), p) > 90) ?? '#d8dce0'
}
export function coloriCalzoni(s, persona, posto) {
  if (persona.divisa || persona.calzone === undefined) return
  s.num.push([posto.gambe + 4, ...rgb(accentoCalzoni(persona)).map((x) => x / 255), (persona.calzone + 1) / 255])
}
export const CALZONI = /* glsl */`
float caso(vec2 p); float onde(vec2 p); vec4 cella(int x); // definite più sotto in persone-corpo.js
// Una fila di cucitura: distanza in mm dalla linea, metri lungo la linea. Torna (filo, solco).
vec2 filaCalzone(float d, float lungo, float pmm){
  float vede = 1. - smoothstep(.8, 2.2, pmm), a = abs(d);
  return vec2(smoothstep(.55 + pmm * .5, .2, a) * step(.34, fract(lungo * 290.)) * vede, smoothstep(1.5 + pmm, .2, a) * (1. - smoothstep(2., 7., pmm)));
}
// Le cuciture sono in una ventina di posti e il compilatore ricopia la funzione in ognuno: chi cuce segna solo dove (la più vicina vince), e cuciVera la disegna una volta, alla fine (persone-corpo.js).
vec4 gCuci = vec4(99., 0., 1., 0.); // mm dalla linea, metri lungo la linea, mm per pixel, quanto si vede
void cuciCalzone(inout vec3 col, float d, float lungo, float pmm, float vic){ if (abs(d - 4.4) < abs(gCuci.x - 4.4)) gCuci = vec4(d, lungo, pmm, vic); }
// Le due file e i loro solchi si fanno insieme, quattro numeri alla volta. I conti sono quelli di filaCalzone.
void cuciVera(inout vec3 col, float d, float lungo, float pmm, float vic){ // cucitura ribattuta: il gradino e due file di punti
  vec3 vede = 1. - smoothstep(vec3(.8, 2., 2.5), vec3(2.2, 7., 9.), vec3(pmm)); vec2 q = abs(d - vec2(2.2, 6.6)); vec4 da = vec2(.55 + pmm * .5, 1.5 + pmm).xxyy, k = clamp((vec4(q, q) - da) / (.2 - da), 0., 1.); k = k * k * (3. - 2. * k);
  k.xy *= step(vec2(.34), fract((lungo + vec2(0., .0017)) * 290.)); float filo = max(k.x, k.y) * vede.x, solco = max(k.z, k.w) * vede.y, g = smoothstep(1.1 + pmm, .1, abs(d)) * vede.z;
  col *= 1. - .40 * g - .13 * solco; col = mix(col, min(vec3(.8), col * 1.5 + .035), filo * .8);
  gAlt += (.00042 * smoothstep(-.6, .6, d) * smoothstep(9., 7., d) - .00026 * solco + .00020 * filo) * vic;
}
// Il colore del taglio in questo punto. Lo usano anche toppe, patte e filetti cuciti sopra, così il disegno non si interrompe. bordo: metri dal confine.
vec3 taglioCalzone(vec3 col, vec3 acc, int modello, float px, out float bordo){
  vec3 p = vRest; float y = p.y; vec2 q = vec2(abs(p.x) - .088 - .029 * clamp((.895 - y) / .8, 0., 1.), p.z + .004); float r = max(length(q), .01), an = atan(q.x, q.y), aa = abs(an), dF = (an - 1.62) * r;
  vec3 scuro = mix(col * .42, vec3(.014, .017, .024), .35); float lu = dot(col, vec3(.3, .55, .15)); vec3 tono = lu < .03 ? col * 1.9 + .012 : col * .70;
  // i tagli: prima il colore, poi ci si cuce sopra
  bordo = 1e3;
  if (modello == 1) { float w = .030 + .020 * smoothstep(.30, .80, y), d = abs(dF) - w; col = mix(col, acc, smoothstep(px, -px, d)); bordo = d; }
  else if (modello == 2) { float d = max(abs(y - .485 - .02 * cos(an * 2.)) - .135, (aa - 1.02) * r); col = mix(col, scuro, smoothstep(px, -px, d) * .85); bordo = d; }
  else if (modello == 3) { float d = abs((an - mix(.30, 1.62, smoothstep(.76, .44, y))) * r) - .0042; col = mix(col, acc, smoothstep(px, -px, d) * step(y, .80)); float w = (an - mix(.30, 1.62, smoothstep(.76, .44, y))) * r; col = mix(col, scuro, smoothstep(-px, px, w - .0042) * smoothstep(px, -px, dF) * .8); } // un filetto che gira dalla tasca davanti al ginocchio di fuori, col fianco scuro
  else if (modello == 4) { float d = y - .440 - .030 * sin(an) - .014 * cos(an); /* chiude il giro: dietro faceva uno scalino */ col = mix(col, scuro, smoothstep(px, -px, d) * .9); col = mix(col, acc, smoothstep(px, -px, abs(d - .009) - .0045)); bordo = d; }
  else if (modello == 5) { float d = abs(abs(dF - .006) - .013) - .0062; col = mix(col, acc, smoothstep(px, -px, d) * smoothstep(.19, .20, y)); bordo = d; }
  else if (modello == 6) { vec2 g = vec2(an * r + p.x * .3, y) * 13.; g += .5 * vec2(onde(g * .5), onde(g * .5 + 7.)); vec2 i = floor(g), f = fract(g); float t = step(f.x * (caso(i) > .5 ? 1. : -1.) + (caso(i) > .5 ? 0. : 1.), f.y), k = caso(i + t * 17.); col = mix(col, tono, step(.45, k) * .75 + step(.82, k) * .25); }
  return col;
}
void calzoniNeve(inout vec3 col, vec3 base, vec3 acc, int modello, float pmm, float vic, float grana){
  vec3 p = vRest; float ax = abs(p.x), y = p.y, giu = clamp((.895 - y) / .8, 0., 1.); vec2 q = vec2(ax - .088 - .029 * giu, p.z + .004);
  float r = max(length(q), .01), an = atan(q.x, q.y), aa = abs(an), px = max(.0004, pmm * .0006); // 0 davanti, +1.57 fuori, -1.57 dentro
  float gamba = smoothstep(.80, .74, y), dF = (an - 1.62) * r, dD = (an + 1.62) * r, dav = smoothstep(1.35, .9, aa), die = smoothstep(1.75, 2.3, aa);
  float bordo; col = taglioCalzone(col, acc, modello, px, bordo);
  if (vic < .01) return; // oltre gli undici metri basta il colore
  // cuciture: fuori, dentro, bordo del taglio
  if (modello != 5) cuciCalzone(col, dF * 1000., y, pmm, vic);
  cuciCalzone(col, -dD * 1000., y, pmm, vic * gamba);
  if (abs(bordo) < .012 && modello != 5) cuciCalzone(col, bordo * 1000., modello == 1 ? y : an * r, pmm, vic);
  // il carré dietro scende al centro; il tassello a rombo sotto il cavallo
  if (aa > 1.5) cuciCalzone(col, (.846 - .030 * smoothstep(.10, .0, ax) - y) * 1000., p.x, pmm, vic);
  float ro = (abs(y - .715) * .55 + max(0., abs(p.z + .01) - .0) * 1. - .058) * 1000.; if (ax < .062 && abs(ro) < 12.) cuciCalzone(col, ro, p.z + y, pmm, vic);
  // le riprese: due per lato, partono dalle cuciture e muoiono prima della rotula
  for (int k = 0; k < 2; k++) { float s = k == 0 ? 1. : -1., t = (1.62 - aa) / .72; if (t < 0. || t > 1.) continue; float d = (y - .490 - s * (.052 - .026 * t)) * 1000. * s; float viv = 1. - smoothstep(.75, 1., t); vec2 c = filaCalzone(d - 2.4, aa * r, pmm); float g = smoothstep(1.2 + pmm, .1, abs(d)) * viv * (1. - smoothstep(2.5, 9., pmm)); col *= 1. - .36 * g; col = mix(col, min(vec3(.8), col * 1.5 + .035), c.x * viv * .75); gAlt += (-.0004 * g + .0011 * exp(-d * d * .006) * viv * step(0., -d)) * vic; }
  // la cucitura del sedere, al centro, e l'ombra del solco quando ci si accoscia
  float piegato = smoothstep(.25, 1.1, cella(p.x < 0. ? 195 : 194).w), seduto = smoothstep(.35, 1.45, cella(p.x < 0. ? 213 : 212).w);
  if (p.z < 0. && y > .68) { if (ax < .012) cuciCalzone(col, p.x * 1000., y, pmm, vic); float o = seduto * exp(-ax * ax / .0009) * smoothstep(.69, .74, y); col *= 1. - .07 * o; gOcc *= 1. - .10 * o; }
  { float sg = seduto * exp(-(y - .640 + .10 * (ax - .10)) * (y - .640 + .10 * (ax - .10)) / .00015) * smoothstep(2.0, 2.6, aa); col *= 1. - .07 * sg; } // la piega sotto il gluteo
  // la stoffa si ammucchia sopra lo scarpone e nel cavo del ginocchio: crinali storti, uno lungo e uno corto
  float st = onde(vec2(an * 2.1 + p.x * 9., y * 9.)), pi = (y + .020 * sin(an * 1.7 + st * 4.) + .016 * st) * 1.;
  float c1 = pow(.5 + .5 * sin(pi * 104. + st * 2.6), 1.7) * smoothstep(.215, .255, y) * smoothstep(.385, .29, y) * smoothstep(.25, .6, onde(vec2(an * 1.3 + 3., y * 26.)) + .25 * die);
  float c2 = pow(.5 + .5 * sin((y + .10 * abs(an - 3.14 * sign(an)) * r * sign(y - .485)) * 118. + st * 1.6), 1.8) * smoothstep(.085, .01, abs(y - .485)) * die * piegato;
  float c3 = pow(.5 + .5 * sin((y - ax * 1.1) * 92. + st * 2.2), 1.9) * smoothstep(.645, .70, y) * smoothstep(.80, .75, y) * dav * smoothstep(.17, .10, ax);
  float c4 = pow(.5 + .5 * sin(atan(ax - .012, y - .690) * 9. + st * 1.6), 2.) * smoothstep(1.9, 2.5, aa) * smoothstep(.16, .05, length(vec2(ax, y - .70))) * seduto * .35; // dal cavallo si aprono a raggiera sul gluteo
  float cr = c4 * .7 + c1 * .8 + c2 + c3 * .8, lontano = 1. - smoothstep(4., 14., pmm); gAlt += cr * .0021 * vic; col *= 1. + (.11 * cr - .055 * (c1 + c2 + c3 + c4 > .02 ? 1. : 0.) * smoothstep(.3, .0, cr)) * lontano;
  // liso su rotula e seduta: più chiaro e più liscio; polvere di neve nelle trame basse
  float liso = max(exp(-dot(vec2(an * r, y - .50), vec2(an * r, y - .50)) / .0032) * step(aa, 1.4), exp(-(y - .74) * (y - .74) / .0036) * die * .8) * (.4 + .6 * grana);
  col = mix(col, col * 1.18 + .008, liso * .55); gRuvido = clamp(gRuvido - .09 * liso, .55, .95);
}
`
