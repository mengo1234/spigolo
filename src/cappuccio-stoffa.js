// Le cuciture del cappuccio abbassato, in GLSL: due filari fra i teli, orlo col cordino, etichetta. Le misure stanno in vUvp (cappuccio-giacca.js le scrive).
export const U0 = .2, V0 = .036, LARGO = .52, FONDO = .21
export const CAPPUCCIO = /* glsl */`
// ritorna il rilievo in metri; dentro > .5 = fodera
float cappuccio(inout vec3 col, float dentro, bool piuma, float vic) {
  float s = (vUvp.x - ${U0}) / ${LARGO}, t = (vUvp.y - ${V0}) / ${FONDO}, mmx = s * 660., mmy = t * 275., h = 0.;
  float telo = abs(abs(s - .5) - mix(.155, .10, t)) * 660., punto = step(.42, fract(mmy * .30)), puntoO = step(.42, fract(mmx * .30));
  float fw = max(fwidth(mmx), fwidth(mmy)), fine = vic * (1. - smoothstep(.5, 1.6, fw));
  // fra i teli: un solco, la stoffa che si arriccia di qua e di là, due filari
  float solco = exp(-telo * telo / 1.6), spalla = exp(-pow((telo - 3.2) / 2.4, 2.));
  float filo = smoothstep(.75, .30, abs(telo - 4.2)) * punto;
  h += (-.0011 * solco + .0005 * spalla) + .00035 * filo * fine; col *= 1. - .38 * solco * vic; col = mix(col, col * 1.5 + .02, filo * fine * .75);
  // l'orlo: il cordino corre dentro, a venti millimetri la sua cucitura
  float o = mmy - 21., ro = exp(-o * o / 1.5), fo = smoothstep(.75, .30, abs(o - 3.)) * puntoO, cord = exp(-pow((mmy - 9.) / 5., 2.));
  h += -.0009 * ro + .0009 * cord * (.85 + .15 * sin(mmx * .55 + 3. * onde(vec2(mmx * .04, 3.)))) + .00035 * fo * fine; col *= 1. - .34 * ro * vic; col = mix(col, col * 1.5 + .02, fo * fine * .75);
  // le grinze corte che nascono dove il filo tira
  float gri = onde(vec2(mmy * .085, telo * .02 + 7.)) - .5, gro = onde(vec2(mmx * .095, mmy * .02)) - .5;
  h += .0016 * gri * exp(-telo / 11.) + .0014 * gro * exp(-abs(o) / 9.);
  if (dentro > .5) { // la fodera: rete sottile e l'etichetta in alto, alla nuca
    vec2 r = vec2(mmx, mmy) * .55; col *= 1. - .10 * fine * sin(r.x * 6.283) * sin(r.y * 6.283); vec2 q = abs(vec2(mmx - 330., mmy - 236.)) - vec2(15., 8.); float e = smoothstep(.6, -.6, max(q.x, q.y)); col = mix(col, vec3(.035), e); col = mix(col, vec3(.55), e * fine * step(.5, onde(vec2(mmx * .9, floor(mmy * .28) * 9.))) * step(abs(mmy - 236.), 4.5) * step(abs(mmx - 330.), 11.));
  }
  return h * vic;
}
`
