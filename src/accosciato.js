// Che forma prende il vestito di chi scia quando si accoscia. Le ossa piegano e la stoffa fa le pieghe (pieghe.js), ma il taglio restava quello di chi sta in piedi:
// ginocchio a palla, sedere vuoto, orlo della giacca aperto dietro come un tubo. Qui il volume si sposta dove lo porta il corpo.
// Solo il disegno: nessun triangolo in più, nessuna posa cambiata. In piedi non fa niente.
/** Nel vertice, dopo orla(). Vuole capoBase(), cella(), chi e le tre righe della matrice del vertice. */
export const ACCOSCIATO = /* glsl */`
void accoscia(vec4 a, vec4 b, vec4 c, inout vec3 nn, inout vec3 t){
  if (chi.w > 63.5 || dot(a, a) < 1e-9) return;
  float z8 = floor(chi.z + .5), strato = z8 > 254.5 ? 9. : capoBase(mod(z8, 16.));
  if (strato == 13. && ((chi.x >= 15. && chi.x < 20.) || chi.x >= 64.)) strato = 0.;
  bool giacca = strato < 2.5 && ((chi.x >= 15. && chi.x < 20.) || chi.x >= 64.), calzone = strato == 3. && chi.x >= 25. && chi.x < 30.;
  if (!giacca && !calzone) return;
  vec3 p = position, d = vec3(0.), g = vec3(0.); float is = p.x < 0. ? 1. : 0.;
  if (giacca) {
    if (p.y > 1.02 || abs(p.x) > .30) return;
    float anca = smoothstep(.35, 1.45, .5 * (cella(212).w + cella(213).w)), dietro = smoothstep(.03, -.09, p.z);
    d.z = anca * dietro * smoothstep(1.00, .80, p.y) * .046; // il lembo dietro torna ad appoggiarsi al sedere
    d.y = -anca * dietro * smoothstep(.92, .80, p.y) * .012;
  } else {
    vec4 gi = cella(is > .5 ? 195 : 194); float anca = smoothstep(.35, 1.45, cella(is > .5 ? 213 : 212).w), k = smoothstep(.40, 1.45, gi.w);
    if (max(anca, k) < .01) return;
    vec3 n0 = normalize(vec3(p.x - (p.x < 0. ? -.109 : .109), 0., p.z - .006) + 1e-6); /* a raggio dal centro della gamba, non dalla normale: tela, filetti, tasche e toppe si spostano insieme */ float l = p.y - gi.y, av = smoothstep(-.15, .65, n0.z), di = smoothstep(.15, -.65, n0.z);
    // rotula: la sporgenza si spiana e sotto la tela resta piena, se no il ginocchio è una palla infilata su un tubo
    float u = l / .060, v = (l + .115) / .055, eu = exp(-u * u), ev = exp(-v * v);
    d.z -= k * av * (.017 * eu - .010 * ev); g.y -= k * av * (-.017 * eu * u * 2. / .060 + .010 * ev * v * 2. / .055);
    d.x -= k * n0.x * .013 * eu;
    // polpaccio: la tela in eccesso si tende. Poco e solo sopra il gambale: più giù c'è lo scarpone e ci entrerebbe
    float q = (p.y - .372) / .052; d.z += k * di * .013 * exp(-q * q);
    // sedere: pieno, riempie la giacca
    float s = (p.y - .800) / .085, es = exp(-s * s); d.z -= anca * di * .017 * es;
  }
  t += vec3(dot(a.xyz, d), dot(b.xyz, d), dot(c.xyz, d));
  if (abs(g.y) > 1e-4) nn = normalize(normalize(nn) - normalize(vec3(a.y, b.y, c.y)) * g.y * .8);
}
`
