// Che forma prende il vestito di chi scia quando si accoscia. Le ossa piegano e la stoffa fa le pieghe (pieghe.js), ma il taglio restava quello di chi sta in piedi:
// ginocchio a palla, sedere vuoto, orlo della giacca aperto dietro come un tubo. Qui il volume si sposta dove lo porta il corpo.
// Solo il disegno: nessun triangolo in più, nessuna posa cambiata. In piedi non fa niente.
/** Nel vertice, dopo orla(). Vuole capoBase(), cella(), chi e le tre righe della matrice del vertice. */
export const ACCOSCIATO = /* glsl */`
// Il punto o del calzone attorno all'anca J: sopra sta col bacino, sotto con la coscia (osso), in mezzo ruota un po' alla volta restando alla stessa distanza dall'anca.
// sopra: 0 il calzone; se no quanto sta staccato chi lo copre (la giacca). n: la normale a riposo; m: quella girata, tenendo conto di quanto la tela si tende.
vec3 girAnca(int coscia, vec3 J, vec3 o, vec3 n, float sopra, out vec3 m){
  // a riposo fra le due metà c'è una valle di 2-5 cm: piegati la tela si tende e la scavalca. Resta un avvallamento dolce, che si apre solo verso il cavallo
  if (sopra <= 0.) { float ponte = smoothstep(.3, 1.2, max(cella(212).w, cella(213).w)) * smoothstep(.095, .070, abs(o.x)) * smoothstep(.600, .720, o.y) * smoothstep(.90, .84, o.y) * smoothstep(-.005, -.035, o.z);
    float fuori = -.099 + .006 * exp(-o.x * o.x / .0016); n = normalize(mix(n, vec3(o.x * 2., 0., -1.), ponte)); o.z = mix(o.z, min(o.z, fuori), ponte); }
  int y = int(chi.y + .5); int k3 = coscia * 3; vec4 c0 = texelFetch(ossaT, ivec2(k3, y), 0), c1 = texelFetch(ossaT, ivec2(k3 + 1, y), 0), c2 = texelFetch(ossaT, ivec2(k3 + 2, y), 0);
  mat3 B = transpose(mat3(bA.xyz, bB.xyz, bC.xyz)), C = transpose(mat3(c0.xyz, c1.xyz, c2.xyz));
  mat3 R = transpose(B) * C / max(length(B[1]) * length(C[1]), 1e-6); // la coscia vista dal bacino
  vec4 q = vec4(R[1][2] - R[2][1], R[2][0] - R[0][2], R[0][1] - R[1][0], 0.); q.w = .5 * sqrt(max(1. + R[0][0] + R[1][1] + R[2][2], 1e-4)); q.xyz /= 4. * q.w;
  float seno = max(length(q.xyz), 1e-5), th = 2. * atan(seno, q.w); vec3 asse = q.xyz / seno, r = o - J;
  const float SU = .855, GIU = .60; float u = clamp((SU - o.y) / (SU - GIU), 0., 1.), k = th * u * u * (3. - 2. * u), dk = -th * 6. * u * (1. - u) / (SU - GIU);
  // la tela tesa stringe; il volume sta in mezzo alla natica e gira verso il fianco: se no è un tubo piegato
  // a riposo il dietro è una scatola (piatto fino a 10 cm, poi uno spigolo): teso diventa una natica, un ovale col colmo a 8 cm dal centro. Profilo e luce vengono dallo stesso ovale
  float ax = abs(o.x), pieno = (1. - step(1e-4, sopra)) * smoothstep(.2, 1.6, th) * smoothstep(.22, .55, u) * smoothstep(1., .60, u) * smoothstep(.02, -.095, o.z), v = (ax - .080) / (ax < .080 ? .300 : .135) /* in mezzo la stoffa imbottita fa ponte: il solco è appena accennato */, E = sqrt(max(1. - v * v, .25)), solco = .003 * exp(-ax * ax / .0004);
  vec3 lungo = asse * dot(asse, r), giro = r - lungo; float raggio = max(length(giro), .05), tondo = length(vec2(o.y - J.y, .100)) * E - solco;
  r = lungo + giro * ((sopra > 0. ? 1. + sopra / raggio : 1. - .13 * smoothstep(.2, 1.3, k)) * mix(1., tondo / raggio, pieno)); r.x -= sign(o.x) * .13 * (ax - .080) * pieno;
  vec3 ar = cross(asse, r), sp = ar * dk; float co = cos(k), si = sin(k);
  n = normalize(mix(n, normalize(vec3(sign(o.x) * (v / E * raggio / (ax < .080 ? .300 : .135) - solco * ax / .0002), 0., -1.)), .85 * pieno));
  n -= vec3(0., dot(sp, n) / max(1. + sp.y, .25), 0.);
  m = normalize(B * (n * co + cross(asse, n) * si + asse * dot(asse, n) * (1. - co)));
  return dalBacino(J + r * co + ar * si + asse * dot(asse, r) * (1. - co));
}
// Le due anche insieme: in mezzo si passa da una all'altra
vec3 curvaAnca(vec3 o, vec3 n, float sopra, out vec3 m){
  vec3 n1, n2, q1, q2; float lato = smoothstep(-.05, .05, o.x);
  if (lato > .001) q1 = girAnca(2, vec3(.0905, .895, 0.), o, n, sopra, n1); if (lato < .999) q2 = girAnca(6, vec3(-.0905, .895, 0.), o, n, sopra, n2);
  if (lato <= .001) { m = n2; return q2; } if (lato >= .999) { m = n1; return q1; }
  m = normalize(mix(n2, n1, lato)); return mix(q2, q1, lato);
}
bool daBagno(); // definita in persone-corpo.js, dopo la tabella delle tinte
void accoscia(vec4 a, vec4 b, vec4 c, inout vec3 nn, inout vec3 t){
  if (chi.w > 63.5 || dot(a, a) < 1e-9) return;
  float z8 = floor(chi.z + .5), strato = z8 > 254.5 ? 9. : capoBase(mod(z8, 16.));
  if (strato == 13. && ((chi.x >= 15. && chi.x < 20.) || chi.x >= 64.)) strato = 0.;
  bool giacca = strato < 2.5 && ((chi.x >= 15. && chi.x < 20.) || chi.x >= 64.), calzone = strato == 3. && chi.x >= 25. && chi.x < 30.;
  if (!giacca && !calzone) return;
  bool bagno = calzone && daBagno(); // i pantaloncini da bagno: sopra c'è la pelle, non la giacca, quindi la cintola non rientra
  vec3 p = position, d = vec3(0.), g = vec3(0.), cO, cN, oT, oN, oM; float is = p.x < 0. ? 1. : 0., cS = 0., cW = 0., oF = 0., oW = 0.; bool curva = false, orlo = false; // la curva dell'anca, che è il conto più lungo, si scrive una volta sola in fondo: giacca (orlo) e calzoni le passano i loro numeri. Scritta due volte, Windows ci metteva il doppio
  if (giacca) {
    if (p.y > 1.02 || abs(p.x) > .30) return;
    float g0 = cella(212).w, g1 = cella(213).w, anca = smoothstep(.35, 1.45, mix(.5 * (g0 + g1), max(g0, g1), .6)), tanto = smoothstep(1.0, 1.55, .5 * (g0 + g1)), fondo = smoothstep(.93, .79, p.y);
    d.y = tanto * fondo * .064 * smoothstep(-.03, .06, p.z); // davanti l'orlo si ammucchia in grembo: se no pende fra le gambe
    // L'orlo gira tutto sul bacino, non un po' qua e un po' sulle cosce: dove il peso cambiava faceva le punte. Davanti sale a posarsi sulla coscia, calcolando dove passa, e di lato scende morbido.
    float th = max(mix(g1, g0, smoothstep(-.10, .10, p.x)), .8 * min(g0, g1)); th = mix(th, max(g0, g1), .85 * smoothstep(1.95, 2.4, max(g0, g1))); /* seduti a terra sale tutto il davanti: se no spunta sotto la coscia distesa */ float tiene = smoothstep(.45, 1.15, max(g0, g1)) * smoothstep(1.08, .90, p.y);
    if (tiene > .001) {
      float fr = smoothstep(-.01, .15, p.z), sopra = .915 + (.095 - .13 * cos(th)) / max(sin(min(th, 2.2)), .62), cima = .165 + .06 * smoothstep(1.95, 2.5, th), su = cima * tanh(max(sopra - .80, 0.) / cima) * fr * smoothstep(.45, 1.15, th);
      float s = clamp((p.y - .80) / .32, 0., 1.), ramo = (1. - s) * (1. - s) * (1. + s);
      // ogni giacca ha il suo orlo: piegati si raccoglie per tutte attorno a quota .80, sui fianchi un po' di più, se no ci pende una punta
      float corsa = .050 - .024 * smoothstep(.10, .17, abs(p.x)) * smoothstep(-.09, -.03, p.z), alto = mix(p.y, p.y < .85 ? .85 - corsa * tanh((.85 - p.y) / corsa) : p.y, smoothstep(.75, 1.45, max(g0, g1)));
      vec3 q = p; q.y = mix(alto, p.y, smoothstep(.04, .12, p.z)); q.x *= 1. + .05 * fondo * fr; q.y += su * ramo; q.z -= su * .10 * ramo; q.y += .075 * smoothstep(2.45, 2.85, max(g0, g1)) * smoothstep(-.02, .05, p.z) * smoothstep(.93, .80, p.y); // gamba tutta al petto: la punta davanti usciva dietro la coscia
      float solo = max(smoothstep(.4, 1.1, p.x > 0. ? g1 - g0 : g0 - g1), .7 * smoothstep(.8, 1.4, .5 * (g0 + g1))) * smoothstep(1.06, .86, p.y) * smoothstep(.05, .13, abs(p.x)); // una gamba al petto e l'altra distesa: dal lato della distesa il fianco sporgeva oltre la coscia e pendeva a punta, qui si accosta e sale. Con tutte e due piegate (uovo) lo stesso, un po' meno
      float entra = sign(p.x) * max(abs(p.x) - .10, 0.) * .50 * solo * smoothstep(-.12, -.04, p.z); q.x -= entra; q.y += .045 * solo * smoothstep(.93, .80, p.y);
      vec3 qo = dalBacino(q), nr = normalize(normal.xyz), nq = vec3(dot(bA.xyz, nr), dot(bB.xyz, nr), dot(bC.xyz, nr)), mo = cella(216).xyz * .4;
      if (fr < .999) { curva = true; cO = vec3(p.x - entra, alto + .045 * solo * smoothstep(.93, .80, p.y) * smoothstep(-.10, -.01, p.z), p.z); cN = nr; cS = .007 * tanto * fondo + 2e-4; } // dietro e di fianco l'orlo segue la stessa curva dei calzoni: a riposo li copre senza toccarli, quindi li copre anche piegati
      orlo = true; oT = qo; oN = nq; oF = fr; oW = tiene; oM = mo * min(1., .012 / max(length(mo), 1e-5)) * ramo;
    }
  } else {
    vec4 gi = cella(is > .5 ? 195 : 194); float anca = smoothstep(.35, 1.45, cella(is > .5 ? 213 : 212).w), k = bagno ? 0. : smoothstep(.40, 1.45, gi.w);
    if (max(anca, k) < .01) return;
    vec3 n0 = normalize(vec3(p.x - (p.x < 0. ? -.109 : .109), 0., p.z - .006) + 1e-6); /* a raggio dal centro della gamba, non dalla normale: tela, filetti, tasche e toppe si spostano insieme */ float l = p.y - gi.y, av = smoothstep(-.15, .65, n0.z), di = smoothstep(.15, -.65, n0.z);
    // rotula: la sporgenza si spiana e sotto la tela resta piena, se no il ginocchio è una palla infilata su un tubo
    float u = l / .060, v = (l + .115) / .055, eu = exp(-u * u), ev = exp(-v * v);
    d.z -= k * av * (.017 * eu - .010 * ev); g.y -= k * av * (-.017 * eu * u * 2. / .060 + .010 * ev * v * 2. / .055);
    d.x -= k * n0.x * .013 * eu; d.z += k * (1. - n0.z * n0.z) * .030 * exp(-l * l / .0070); // sul fianco la stoffa gira larga: la cucitura fa una curva, non uno spigolo
    // polpaccio: la tela in eccesso si tende. Poco e solo sopra il gambale: più giù c'è lo scarpone e ci entrerebbe
    float q = (p.y - .372) / .052; d.z += k * di * .013 * exp(-q * q);
    // sedere: due glutei tondi col solco in mezzo, e il cavallo che sale fra le cosce invece di fare un ponte piatto
    float ax = abs(p.x), s = (p.y - .775) / .095, es = exp(-s * s), dietro = smoothstep(.0, -.06, p.z), lobo = (ax - .090) / .052, el = exp(-lobo * lobo), solco = exp(-ax * ax / .0011);
    d.z += anca * dietro * es * (.004 * solco - .006 * el); g.x += anca * dietro * es * sign(p.x) * (.004 * solco * 2. * ax / .0011 - .005 * el * 2. * lobo / .052);
    if (!bagno) d.z += anca * smoothstep(.04, -.04, p.z) * (.022 * smoothstep(.855, .90, p.y) + .026 * smoothstep(.785, .855, p.y)); // la cintola sotto la giacca rientra: non deve toccarla da dentro
  }
  if (!orlo) {
  t += vec3(dot(a.xyz, d), dot(b.xyz, d), dot(c.xyz, d));
  if (calzone && !bagno && p.y > .84) { // la cintola resta tutta sul bacino e rientra: a coscia alzata una parte la seguiva e sbucava a scheggia fra giacca e gamba
    float su = smoothstep(.75, 1.25, max(cella(212).w, cella(213).w)) * smoothstep(.86, .93, p.y); if (su > .001) { vec3 q = p; q.xz *= .84 - .22 * smoothstep(.90, 1., p.y); q.y -= .85 * max(p.y - .91, 0.); q.z -= .035 * smoothstep(.90, .98, p.y); t = mix(t, dalBacino(q), su); }
  }
  if (calzone && p.y > .46) { // coscia al petto: la piega viva all'interno, davanti, si arrotonda
    float viva = smoothstep(1.95, 2.35, cella(is > .5 ? 213 : 212).w) * exp(-pow((abs(p.x) - .025) / .035, 2.)) * smoothstep(-.01, .06, p.z) * smoothstep(.46, .60, p.y) * smoothstep(.73, .65, p.y);
    vec3 e = vec3(sign(p.x) * .020, 0., -.034) * viva; t += vec3(dot(a.xyz, e), dot(b.xyz, e), dot(c.xyz, e));
  }
  if (calzone && p.y > .62) { // coscia al petto (chi è finito a terra): il sedere resta sul bacino, se no gira via con la gamba e da dietro si vede dentro la giacca
    float su = smoothstep(1.95, 2.45, max(cella(212).w, cella(213).w)) * mix(smoothstep(.76, .90, p.y), smoothstep(.66, .80, p.y), smoothstep(.075, -.02, p.z));
    if (su > .001) { vec3 q = p; q.xz *= 1. - .22 * smoothstep(.80, .90, p.y); q.z -= .012 * smoothstep(.95, .80, p.y); t = mix(t, dalBacino(q), su); }
    float cav = smoothstep(1.95, 2.45, max(cella(212).w, cella(213).w)) * smoothstep(-.06, .08, p.z) * smoothstep(.24, .05, abs(p.x)) * smoothstep(.66, .84, p.y); // il cavallo davanti rientra fra le cosce: se no pende sotto a grinze
    if (cav > .001) t = mix(t, dalBacino(vec3(p.x * .95, p.y + .03, p.z * .55)), .7 * cav);
  }
  if (abs(g.y) + abs(g.x) > 1e-4) nn = normalize(normalize(nn) - normalize(vec3(a.y, b.y, c.y)) * g.y * .8 - normalize(vec3(a.x, b.x, c.x)) * g.x * .8);
  if (calzone && p.y > .46) { // il sedere: una curva vera attorno all'anca, non la media fra bacino e coscia, che lo schiacciava e faceva punte
    float th = max(cella(212).w, cella(213).w), w = smoothstep(.30, .85, th) * smoothstep(.46, .58, p.y) * smoothstep(.055, -.015, p.z);
    if (w > .001) { curva = true; cO = p + d; cN = normalize(normalize(normal.xyz) - vec3(g.x, g.y, 0.) * .8); cW = w; }
  }
  }
  if (curva) { vec3 m, q = curvaAnca(cO, cN, cS, m); if (orlo) { oT = mix(q, oT, oF); oN = mix(m, normalize(oN), oF); } else { t = mix(t, q, cW); nn = normalize(mix(normalize(nn), m, cW)); } }
  if (orlo) { t = mix(t, oT + oM, oW); nn = normalize(mix(normalize(nn), oN, oW)); }
}
`
/** Nel disegno, dopo normal_fragment_begin: dietro, nel cavallo, la tela tesa rovescia qualche triangolo e la luce lo prendeva dal lato sbagliato (macchie scure). La stoffa lì guarda sempre in fuori. */
export const DRITTA = /* glsl */`
  if (vChi.x > 24.5 && vChi.x < 29.5 && vRest.z < .01 && vRest.y > .60 && vRest.y < .90 && abs(vRest.x) < .12) normal *= faceDirection;
`
