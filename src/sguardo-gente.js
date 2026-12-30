// Il pettine, gli occhi e la pelle sono nella maglia originale. Niente
// altri attributi o campionamenti di immagini. Sulla testa vCav è libero.
// Al bulbo passa il seno dell'angolo della palpebra. Intorno all'arcata
// passa lo spostamento verticale, in millimetri, delle ossa di espressione.
export const BATTITO = /* glsl */`
float gMimica = 0.;
void battito(inout vec4 a, inout vec4 b, inout vec4 c) {
  // Livello vicino della sola testa. Gli indici sono quelli di persone.bin.
  if (chi.w != 8. || position.z < .040 || position.y < 1.63) return;
  bool bulbo = uvp.x > .2 && uvp.y > .87;
  float pal = dot(pesi4, vec4(lessThan(abs(ossa4 - 55.5), vec4(.6))));
  int lato = position.x < 0. ? 3 : 0;
  if (bulbo || pal > 0.) {
    // Colonna Z della testa, colonna Y della palpebra. La misura
    // è locale anche a testa inclinata o con un personaggio piccolo.
    vec3 avanti = vec3(cella(39).z, cella(40).z, cella(41).z);
    vec3 su = vec3(cella(165+lato).y, cella(166+lato).y, cella(167+lato).y);
    float ang = dot(avanti, su) / max(.0001, dot(avanti, avanti));
    float chiudi = smoothstep(.19, .55, ang);
    if (bulbo) gMimica = ang;
    // Alla chiusura il bulbo rientra sotto il bordo. I due lembi
    // si incontrano senza la seconda apertura del cranio maestro.
    vec3 asse = bulbo ? avanti * .0016 : vec3(cella(39).y, cella(40).y, cella(41).y) * (.0024 * pal);
    a.w -= asse.x * chiudi;
    b.w -= asse.y * chiudi;
    c.w -= asse.z * chiudi;
  } else {
    float fronte = dot(pesi4, vec4(lessThan(abs(ossa4 - 58.5), vec4(.6))));
    float sorriso = dot(pesi4, vec4(lessThan(abs(ossa4 - 60.5), vec4(.6))));
    if (fronte + sorriso > .01) {
      int n = (fronte > sorriso ? 174 : 180) + lato;
      vec3 su = vec3(cella(39).y, cella(40).y, cella(41).y);
      vec3 sp = vec3(cella(n).w, cella(n+1).w, cella(n+2).w) - vec3(cella(39).w, cella(40).w, cella(41).w);
      gMimica = clamp(1000. * dot(sp, su) / max(.0001, dot(su, su)), -6., 8.) * max(fronte, sorriso);
    }
  }
}
`

export const SGUARDO = /* glsl */`
// Diametro dell'iride misurato sulla maglia, circa 13 mm.
// I filamenti scompaiono prima di diventare più piccoli di un pixel.
vec3 irideGente(vec3 pe, vec3 iri, vec2 uv, float distanza, float palpebra) {
  vec2 q = uv - vec2(.2627, .9322);
  float r = length(q);
  float g = dot(pe, vec3(.33));
  float vicino = 1. - smoothstep(1.7, 5., distanza);
  vec3 colore = mix(vec3(dot(iri, vec3(.3, .55, .15))), iri, .86) * (g * 3.0 + .07);
  float px = max(length(fwidth(q)), .0001);
  if (vicino > .01 && r < .022) {
    float luce = .5 + .5 * clamp(q.y * 53., -1., 1.);
    float k = 1. - smoothstep(.00045, .0028, px);
    float a = atan(q.y, q.x + .000001);
    float fase = a * 41. + 2. * sin(11. * a + r * 360.);
    float filamenti = .19 * sin(fase) + .11 * sin(65. * a + r * 437.);
    float corona = 1. - smoothstep(.0003, .0021, abs(r - .011 + .0013 * sin(a * 14.)));
    colore *= 1. + vicino * ((luce - .5) * .34 + k * (filamenti + .11 * corona));
  }
  // Il bianco non è bianco: rosato verso gli angoli, dove si vedono i capillari.
  float angolo = smoothstep(.022, .060, abs(q.x));
  vec3 sclera = pe * mix(vec3(.94, .93, .92), vec3(.80, .62, .58), angolo);
  pe = mix(sclera, colore, 1. - smoothstep(.0175, .0205, r));
  pe = mix(pe, vec3(.004), 1. - smoothstep(.0064, .0078, r));
  pe *= mix(1., .49, smoothstep(.0165, .0195, r) * (1. - smoothstep(.0195, .0225, r)));
  // Palpebra e ciglia fanno ombra sulla metà alta del bulbo, anche da lontano: senza, l'occhio sembra acceso da dentro.
  pe *= mix(.40, 1., smoothstep(-.034, .002, q.y)) * mix(1., .72, angolo);
  return pe * (1. - .27 * vicino * smoothstep(.13, .50, palpebra));
}

// Posizioni sull'atlante condiviso delle tre pelli. Rilievo in metri,
// limitato a fronte e contorno occhi per lasciare inalterate le labbra.
void arcoGente(vec2 uv, float moto, float eta, float distanza,
               inout float alt, inout float ruvido, inout float occ) {
  vec2 p = vec2(abs(uv.x - .5), uv.y) * 1024.;
  float pixel = max(fwidth(p.x), fwidth(p.y));
  if (p.y < 192. || p.y > 338. || p.x > 153.) return;
  float vicino = (1. - smoothstep(1.4, 4.3, distanza)) * (1. - smoothstep(1.2, 4., pixel));
  if (vicino < .001) return;
  float laterale = smoothstep(13., 38., p.x) * (1. - smoothstep(95., 126., p.x));
  float dx = p.x - 71.;
  float arco = p.y - 253. - .006 * dx * dx;
  float ciglio = (1. - smoothstep(2., 10., abs(arco))) * laterale;
  float pal = p.y - 274. - .010 * dx * dx;
  float piega = (1. - smoothstep(.6, 3.2, abs(pal))) * laterale;
  float rughe = smoothstep(.25, 4., abs(moto));
  float f = p.x - 109.;
  float pelle = smoothstep(95., 114., p.x) * (1. - smoothstep(119., 150., p.x));
  float oc = p.y - 296.;
  float lato = pelle * (1. - smoothstep(.4, 2.2, min(abs(oc - .44*f), abs(oc + .24*f + 5.))));
  float corruga = (1. - smoothstep(1., 4., abs(p.x - 10. - (p.y - 239.) * .16))) *
                  smoothstep(208., 237., p.y) * (1. - smoothstep(247., 266., p.y)) * smoothstep(.1, 2., -moto);
  float incavo = .55 * piega + lato * (.36 * eta + .64 * rughe) + corruga * .82;
  alt += vicino * (.00032 * ciglio - .00024 * incavo);
  ruvido += vicino * (.076 * ciglio - .034 * piega);
  occ *= 1. - .08 * vicino * incavo;
}
`

// Riflessi di cielo e neve sul velo lacrimale, nel riferimento della
// camera. L'energia disponibile segue l'illuminazione effettiva del viso.
export const CORNEA = /* glsl */`
if (tipo == 8 && vUvp.x > .2 && vUvp.y > .87 && lont < 5.) {
  vec3 v = normalize(vViewPosition);
  vec3 su = (viewMatrix * vec4(0., 1., 0., 0.)).xyz, chiaro = su * .4;
  #if NUM_DIR_LIGHTS > 0
  chiaro += directionalLights[0].direction;
  #endif
  // il riflesso sta dalla parte chiara del cielo, non fermo davanti alla camera: col sole dietro la testa non c'è
  float cielo = dot(normal, normalize(v + normalize(chiaro)));
  float neve = dot(normal, normalize(v - su * .45));
  float k = (1. - smoothstep(1.8, 5., lont)) * (1. - smoothstep(.24, .45, vCav));
  float luce = clamp(dot(reflectedLight.indirectDiffuse + reflectedLight.directDiffuse, vec3(.333)) /
                     max(.003, dot(diffuseColor.rgb, vec3(.333))), 0., 1.4);
  reflectedLight.indirectSpecular += k * luce *
    (vec3(.98, 1.06, 1.13) * smoothstep(.9976, .9995, cielo) + vec3(.067, .077, .091) * smoothstep(.988, .999, neve));
}
`
