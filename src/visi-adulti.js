// La pelle da vicino di donne adulte, anziani e anziane: le foto con gli anni, il rilievo e i ritocchi di colore. Chi sono e che lineamenti hanno sta in visi-donne.js. Lo legge solo visi-vicini.js.
/** Le foto con gli anni (strumenti/volti-nuovi/rughe.py) e il loro colore lineare medio sulla guancia. Greta e Toni tengono f001v e m002v. */
export const FOTO_PRONTE = true, FOTO_ANNI = ['nonna', 'nonno'], MEDIE_ANNI = [[.549, .286, .194], [.529, .300, .216]]
/** Quanto conta il rilievo: con gli anni di più, ma solo per chi sta in visi-donne.js (riga 12, y). */
export const RILIEVO_ADULTI = 'mix(.9, 1.35, a0.w * suo(12).y)'
/** Dopo il rossetto. u: posto nella foto, q: metri dagli occhi, pe: la pelle sua. Riga 12: x trucco degli occhi, y uno di noi, z quanto è a chiazze, w dove cominciano. Solo colore: la luce la dà la scena. */
export const COLORE_ADULTI = /* glsl */`{ vec4 ad = suo(12); if (ad.y > .5) { vec2 w = vec2(abs(u.x * 1100. - 549.), u.y * 1100.), h = u * 1100. + ad.w * 37.; float ap = smoothstep(302., 296., w.y - 14. * pow((w.x - 76.) / 37., 2.));
  vec2 k1 = h / 23., k2 = h / 8.5, i1 = floor(k1), i2 = floor(k2), f1 = fract(k1), f2 = fract(k2); f1 *= f1 * (3. - 2. * f1); f2 *= f2 * (3. - 2. * f2);
  float n1 = mix(mix(cs(i1), cs(i1 + vec2(1., 0.)), f1.x), mix(cs(i1 + vec2(0., 1.)), cs(i1 + 1.), f1.x), f1.y), n2 = mix(mix(cs(i2), cs(i2 + vec2(1., 0.)), f2.x), mix(cs(i2 + vec2(0., 1.)), cs(i2 + 1.), f2.x), f2.y), n = n1 * .6 + n2 * .4;
  // la pelle viva non è di un colore solo: chiazze appena più rosse, e il freddo sulle guance che si rompe invece di fare un tondo
  diffuseColor.rgb *= 1. + (.5 - n) * vec3(.03, .12, .12) * (1. + ad.z); diffuseColor.rgb *= mix(vec3(1.), vec3(1.03, .80, .78), ad.z * smoothstep(.36, .66, n) * min(1., mc(w, vec2(106., 376.), vec2(44., 32.)) + .8 * mc(w, vec2(0., 372.), vec2(24., 20.))));
  // nella foto le palpebre sono truccate: chi non si trucca le ha di pelle
  diffuseColor.rgb = mix(diffuseColor.rgb, pe * vec3(.90, .80, .77), .62 * (1. - .8 * ad.x) * mc(w, vec2(76., 289.), vec2(39., 13.)) * ap);
  if (ad.x > .02) { float yl = 295. + 14. * pow((w.x - 74.) / 37., 2.); diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .62, .60), ad.x * .7 * mc(w, vec2(80., 284.), vec2(38., 11.)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.030, .020, .017), ad.x * .7 * smoothstep(3.4, .8, abs(w.y - yl)) * smoothstep(42., 58., w.x) * smoothstep(118., 108., w.x)); diffuseColor.rgb *= mix(vec3(1.), vec3(1.04, .84, .84), ad.x * .5 * mc(w, vec2(116., 366.), vec2(34., 18.))); }
} }`
/** Le caselle di questa persona (riga 12). */
export function pelleAdulti(D, o, spec) {
  if (spec.forma.tratti?.ricetta?.di !== 'donne') return; const seme = Math.abs(Math.round(spec.forma.naso * 1e4)) % 97, trucco = spec.forma.vecchio || !spec.donna ? 0 : (spec.num.find((t) => t[0] === 60)?.[2] ?? 0) // 60: trucco, da persone-guardaroba.js
  D[o] = Math.max(0, trucco - .15) * .5; D[o + 1] = 1; D[o + 2] = spec.forma.vecchio ? .55 : .10 + .30 * (seme % 7) / 7; D[o + 3] = seme
  if (!spec.capi.some((c) => c.n === 'busto')) D[o - 20] -= .022 // dentro una maglia il collo da vicino scende fin sotto l'orlo: più in basso quello del corpo è un'altra pelle, e la giunta si vedeva
}
/** Le mosse a riposo stanno in visi-donne.js (riposo): qui niente in più. */
export function mosseAdulti() { }
