// Le cuciture del cappuccio abbassato, in GLSL: due filari fra i teli, orlo col cordino, etichetta. Le misure stanno in vUvp (cappuccio-giacca.js le scrive).
export const U0 = .2, V0 = .036, LARGO = .52, FONDO = .21
export const CAPPUCCIO = /* glsl */`
// ritorna il rilievo in metri; dentro > .5 = fodera
float cappuccio(inout vec3 col, float dentro, bool piuma, float vic) {
  float s = (vUvp.x - ${U0}) / ${LARGO}, t = (vUvp.y - ${V0}) / ${FONDO}, mmx = s * 660., mmy = t * 275., h = 0.;
  float telo = abs(abs(s - .5) - mix(.155, .10, t)) * 660., punto = step(.42, fract(mmy * .30)), puntoO = step(.42, fract(mmx * .30));
  float seta = piuma ? .25 : 1.; // sul raso del piumino i punti in rilievo brillavano come lustrini
  float fw = max(fwidth(mmx), fwidth(mmy)), fine = vic * (1. - smoothstep(.5, 1.6, fw));
  // fra i teli: un solco, la stoffa che si arriccia di qua e di là, due filari
  float solco = exp(-telo * telo / 1.6), spalla = exp(-pow((telo - 3.2) / 2.4, 2.));
  float filo = smoothstep(.75, .30, abs(telo - 4.2)) * punto;
  h += (-.0011 * solco + .0005 * spalla) + .00035 * filo * fine * seta; col *= 1. - .38 * solco * vic; col = mix(col, col * 1.5 + .02, filo * fine * .75);
  // l'orlo: il cordino corre dentro, a venti millimetri la sua cucitura
  float o = mmy - 21., ro = exp(-o * o / 1.5), fo = smoothstep(.75, .30, abs(o - 3.)) * puntoO, cord = exp(-pow((mmy - 9.) / 5., 2.));
  h += -.0009 * ro + .0009 * cord * (.85 + .15 * sin(mmx * .55 + 3. * onde(vec2(mmx * .04, 3.)))) + .00035 * fo * fine * seta; col *= 1. - .34 * ro * vic; col = mix(col, col * 1.5 + .02, fo * fine * .75);
  // le grinze corte che nascono dove il filo tira
  float gri = onde(vec2(mmy * .085, telo * .02 + 7.)) - .5, gro = onde(vec2(mmx * .095, mmy * .02)) - .5;
  h += mix(.45, 1., step(.9, seta)) * (.0016 * gri * exp(-telo / 11.) + .0014 * gro * exp(-abs(o) / 9.));
  // vicino alle punte il cordino esce dall'occhiello e pende lungo l'orlo, col suo fermacorda
  float capo = min(mmx, 660. - mmx);
  if (dentro < .5 && capo < 74. && mmy < 30.) {
    float cy = 9. + (62. - capo) * .15 + 1.1 * sin(capo * .19), cor = abs(mmy - cy), su = step(16., capo) * step(capo, 62.), cn = smoothstep(2.1, 1.3, cor) * su; vec2 fq = abs(vec2(capo - 33., mmy - 13.)) - vec2(4.6, 2.2); float fe = length(max(fq, 0.)) - 1.6, fer = smoothstep(.5, -.5, fe), oc = length(vec2(capo - 64., mmy - 9.)), an = smoothstep(.9, .3, abs(oc - 3.1)), nodo = smoothstep(3.2, 2.2, length(vec2(capo - 17., mmy - 16.)));
    float ombra = exp(-max(0., min(cor - 2., fe + .5) + 1.) / 1.8) * su; col *= 1. - .30 * ombra * vic; cn = max(cn, nodo);
    h += .0016 * sqrt(max(0., 1. - cor * cor / 4.4)) * cn + .0030 * fer + .0007 * an; col = mix(col, vec3(.05, .052, .056) * (.8 + .4 * step(.5, fract(capo * .5 + mmy * .35)) * fine), cn); col = mix(col, vec3(.016), fer); col = mix(col, vec3(.30, .31, .32), an); col = mix(col, vec3(.004), smoothstep(2.6, 2.0, oc) * (1. - cn));
  }
  if (dentro > .5) { col = mix(vec3(dot(col, vec3(.3, .5, .2))), col, .62) * .80 + .006; // la fodera: rete sottile e l'etichetta in alto, alla nuca
    vec2 r = vec2(mmx, mmy) * .55; col *= 1. - .10 * fine * sin(r.x * 6.283) * sin(r.y * 6.283); vec2 q = abs(vec2(mmx - 330., mmy - 236.)) - vec2(15., 8.); float e = smoothstep(.6, -.6, max(q.x, q.y)); col = mix(col, vec3(.035), e); col = mix(col, vec3(.55), e * fine * step(.5, onde(vec2(mmx * .9, floor(mmy * .28) * 9.))) * step(abs(mmy - 236.), 4.5) * step(abs(mmx - 330.), 11.));
  }
  return h * vic;
}
`
