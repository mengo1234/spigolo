// Quello che la pelle del viso ha di suo: sopracciglia, trucco, lentiggini, rughe, narici, orecchie. Tutto nelle coordinate della foto (1024 punti, dal mezzo in fuori), così segue la testa comunque sia scolpita (visi.js).
// Casella 60 delle tinte: lentiggini, trucco, colore delle labbra (0 niente, .25 naturale, .5 rosa, .75 rosso), quanto è vecchia la pelle.
export const PELLE_VISO = /* glsl */`
float macchia(vec2 q, vec2 c, vec2 l){ q = (q - c) / l; return exp(-dot(q, q)); }
float tratto(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, r = b - a; return length(q - r * clamp(dot(q, r) / dot(r, r), 0., 1.)); }
void pelleViso(inout vec3 col, vec3 base, vec3 pelo, float donna, float bimbo, float lont){
  vec2 q = vec2(abs(vUvp.x - .5), vUvp.y) * 1024.; if (q.x > 330. || q.y > 720.) return; vec4 k = grezza(60.); float eta = k.w, px = max(fwidth(q.x), fwidth(q.y)), fine = 1. - smoothstep(.8, 3., px), lei = step(.1, donna); base *= PELLE;
  // le narici della foto sono due buchi neri visti da sotto
  col = mix(col, base * vec3(.60, .46, .44), max(lei * .62, .35) * smoothstep(.25, .8, macchia(q, vec2(15., 364.), vec2(13., 7.))));
  // l'angolo dell'occhio: nella foto è una crosta gialla
  col = mix(col, base * vec3(1.02, .98, .97), .55 * (1. - .5 * eta) * macchia(q, vec2(36., 300.), vec2(17., 12.)));
  if (lei > .5) { // sopracciglia: pelle ombreggiata sotto i peli, piena in mezzo e sfumata ai bordi
    float x = q.x / 1.97, y = 99.5 - (q.y - 258. - 6. * smoothstep(45., 58., x)) * .5, ar = 96.5 + 6.2 * sin(clamp((x - 12.) / 43., 0., 1.) * 2.35) - 2.2 * smoothstep(40., 60., x), al = mix(3.5, 1.3, smoothstep(26., 57., x)) * (1. - .25 * bimbo);
    float s = (1. - smoothstep(al * .25, al * 1.15, abs(y - ar))) * smoothstep(10.5, 19., x) * (1. - smoothstep(49., 58., x)) * (.72 + .28 * onde(vec2(x * 3.1 - y * 1.6, y * .7) * 1.6)); col = mix(col, mix(pelo, base * .5, .30), s * mix(.62, .40, bimbo));
    // le palpebre dipinte della foto: chi non si trucca le ha del colore suo
    float om = macchia(q, vec2(76., 264.), vec2(44., 15.)); col = mix(col, base * vec3(.93, .85, .84), om * (1. - k.y) * .72); col *= mix(vec3(1.), vec3(.66, .54, .55), om * k.y * .60);
    float li = 1. - smoothstep(1.0, 3.2, min(tratto(q, vec2(47., 291.), vec2(72., 279.)), min(tratto(q, vec2(72., 279.), vec2(98., 288.)), tratto(q, vec2(98., 288.), vec2(111., 281.)) + 8. * step(k.y, .6)))); col = mix(col, vec3(.022, .015, .013), li * mix(.35, .85, k.y) * (1. - .75 * bimbo) * fine);
    col *= mix(vec3(1.), vec3(1.06, .82, .82), macchia(q, vec2(112., 338.), vec2(38., 24.)) * k.y * .55); }
  if (bimbo > .1) { col = mix(col, base * vec3(1.03, .80, .78), .72 * macchia(q, vec2(0., 413.), vec2(48., 20.)) * lei); col *= mix(vec3(1.), vec3(1.05, .83, .80), .75 * macchia(q, vec2(104., 366.), vec2(42., 32.))); } // guance rosse di freddo, labbra di bambina e basta
  if (k.x > .02) { float dove = macchia(q, vec2(52., 334.), vec2(74., 34.)) + .5 * macchia(q, vec2(0., 325.), vec2(34., 40.)) + .22 * macchia(q, vec2(40., 210.), vec2(90., 46.)), s = 0.; vec2 w = vUvp * 1024.; for (int i = 0; i < 2; i++) { float g = i == 0 ? 6.5 : 4.1; vec2 c = floor(w / g), f = fract(w / g) - .5 - (vec2(caso(c + 3.), caso(c + 9.)) - .5) * .7; float t = caso(c + 21.); s = max(s, step(t, dove * k.x * .75) * smoothstep(.34, .10, length(f)) * (.45 + .55 * caso(c + 31.))); }
    float md = dove * k.x * .10; s = mix(md, s, fine); col *= mix(vec3(1.), vec3(.74, .56, .44), s * .85); }
  if (eta > .3 && bimbo < .1) { // le rughe vere stanno in posti precisi: fronte, naso-bocca, bocca-mento, contorno occhi, collo
    float e = (eta - .3) / .7, r = 0., m = onde(vec2(q.x * .035 + 3., q.y * .06)), tr = 0.;
    float fr = q.y + 6. * sin(q.x * .035) - 5. * m; tr = 1. - smoothstep(.5, 3.4, abs(fract((fr - 176.) / 17.) - .5) * 17.); r += tr * smoothstep(168., 186., q.y) * (1. - smoothstep(236., 250., q.y)) * (1. - smoothstep(60., 105., q.x)) * (.35 + .65 * onde(vec2(q.x * .05, floor((fr - 176.) / 17.) * 3.)));
    float na = tratto(q, vec2(33., 352.), vec2(50., 378.)); na = min(na, tratto(q, vec2(50., 378.), vec2(61., 410.))); r += 1.25 * (1. - smoothstep(.8, 6., na)); r += .8 * (1. - smoothstep(.6, 4.5, tratto(q, vec2(54., 420.), vec2(60., 452.))));
    r += .7 * (1. - smoothstep(.5, 3.5, abs(q.y - 316. - .008 * (q.x - 70.) * (q.x - 70.) * -1. - 4. * m))) * smoothstep(36., 50., q.x) * (1. - smoothstep(92., 112., q.x)); // borsa sotto l'occhio
    float zv = 1. - smoothstep(.4, 2.6, abs(fract((q.y - 296. + (q.x - 108.) * .5 * sign(q.y - 296.)) / 9.) - .5) * 9.); r += .55 * zv * smoothstep(104., 114., q.x) * (1. - smoothstep(134., 152., q.x)) * (1. - smoothstep(18., 30., abs(q.y - 296.)));
    r += .5 * (1. - smoothstep(.4, 2., abs(fract(q.x / 7. + .12 * sin(q.y * .3)) - .5) * 7.)) * macchia(q, vec2(0., 394.), vec2(40., 7.)); // sopra il labbro
    float co = 1. - smoothstep(.6, 4., abs(fract((q.y + 7. * m + q.x * .05) / 24.) - .5) * 24.); r += .8 * co * smoothstep(545., 580., q.y) * (1. - smoothstep(120., 190., q.x)); r += .55 * (1. - smoothstep(2., 11., abs(q.x - 34. - (q.y - 560.) * .12))) * smoothstep(535., 575., q.y); // collo
    r *= e * mix(.4, 1., fine); gAlt -= min(r, 1.3) * .00042 * (1. - smoothstep(2., 5., lont)); col *= 1. - vec3(.20, .27, .28) * min(r, 1.3) * .8; gOcc *= 1. - .18 * min(r, 1.);
    float mac = smoothstep(.70, .82, onde(vUvp * 62.)) * .6 + smoothstep(.76, .86, onde(vUvp * 121. + 5.)) * .5; col *= mix(vec3(1.), vec3(.84, .74, .66), mac * e * .7); col = mix(col, vec3(dot(col, vec3(.35, .45, .2))), .16 * e); }
  if (q.x > 232. && q.x < 292. && q.y > 284. && q.y < 432.) { // le orecchie: le pieghe della foto diventano pieghe
    float w = smoothstep(232., 242., q.x) * smoothstep(292., 282., q.x) * smoothstep(284., 296., q.y) * smoothstep(432., 418., q.y), l = dot(col / max(base, vec3(.02)), vec3(.33)); gAlt += w * (clamp(l, 0., 1.5) - .8) * .0016 * (1. - smoothstep(1.5, 4., lont)); gOcc *= mix(1., clamp(.45 + .6 * l, .35, 1.), w); col = mix(col, base * mix(vec3(.62, .40, .36), vec3(1.05, .93, .90), smoothstep(.25, 1., l)) * mix(.8, 1.06, l), w * .5); }
}
`
