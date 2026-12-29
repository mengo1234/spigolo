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
    float g0 = cella(212).w, g1 = cella(213).w, anca = smoothstep(.35, 1.45, mix(.5 * (g0 + g1), max(g0, g1), .6)), dietro = smoothstep(.03, -.09, p.z);
    float tanto = smoothstep(1.0, 1.55, .5 * (g0 + g1)); vec3 av = vec3(cella(0).z, cella(1).z, cella(2).z); float chino = smoothstep(.02, .38, -av.y / max(length(av), 1e-4)); /* il lembo si stacca solo se il bacino è chinato in avanti: a busto dritto è già a posto */
    d.z = chino * dietro * smoothstep(1.00, .80, p.y) * (anca * .046 + tanto * .030) * (1. - .20 * exp(-p.x * p.x / .0040) * tanto); // il lembo dietro torna ad appoggiarsi al sedere
    float fondo = smoothstep(.93, .79, p.y), lato = exp(-(p.z + .005) * (p.z + .005) / .0170) * smoothstep(.055, .15, abs(p.x)) * fondo;
    d.y = anca * (.012 * lato - .009 * dietro * fondo) + tanto * fondo * (.006 * lato + (.064 + .006 * smoothstep(.02, .13, abs(p.x))) * smoothstep(-.03, .06, p.z)); /* davanti l'orlo si ammucchia in grembo: se no pende fra le gambe */ d.x = -sign(p.x) * anca * .014 * lato;
    // L'orlo gira tutto sul bacino, non un po' qua e un po' sulle cosce: dove il peso cambiava faceva le punte. Davanti sale a posarsi sulla coscia, calcolando dove passa, e di lato scende morbido.
    float th = max(mix(g1, g0, smoothstep(-.10, .10, p.x)), .8 * min(g0, g1)); th = mix(th, max(g0, g1), .85 * smoothstep(1.95, 2.4, max(g0, g1))); /* seduti a terra sale tutto il davanti: se no spunta sotto la coscia distesa */ float tiene = smoothstep(.45, 1.15, max(g0, g1)) * smoothstep(1.08, .90, p.y);
    if (tiene > .001) {
      float fr = smoothstep(-.01, .15, p.z), sopra = .915 + (.095 - .13 * cos(th)) / max(sin(min(th, 2.2)), .62), cima = .165 + .06 * smoothstep(1.95, 2.5, th), su = cima * tanh(max(sopra - .80, 0.) / cima) * fr * smoothstep(.45, 1.15, th);
      float s = clamp((p.y - .80) / .32, 0., 1.), ramo = (1. - s) * (1. - s) * (1. + s);
      vec3 q = p; q.x *= 1. + .05 * fondo - .11 * lato * ramo * smoothstep(.9, 1.6, max(g0, g1)); q.y += su * ramo + .040 * lato * ramo * (1. - fr) * smoothstep(.9, 1.5, th); q.z += (d.z) - su * .10 * ramo; q.y += .075 * smoothstep(2.45, 2.85, max(g0, g1)) * smoothstep(-.02, .05, p.z) * smoothstep(.93, .80, p.y); /* gamba tutta al petto: la punta davanti usciva dietro la coscia */ q.y += .070 * smoothstep(1.95, 2.4, max(g0, g1)) * smoothstep(1.35, 2., min(g0, g1)) * exp(-(p.z + .040) * (p.z + .040) / .0060) * smoothstep(.09, .145, abs(p.x)) * ramo; q.y += .034 * smoothstep(1.65, 2.2, min(g0, g1)) * smoothstep(.15, .07, abs(p.x)) * smoothstep(.02, -.06, p.z) * ramo; /* seduti, l'angolo dell'orlo sul fianco non buca i calzoni */ { float sotto = smoothstep(.875, .79, p.y) * smoothstep(.07, -.10, p.z); q.z += .010 * sotto * chino; q.y += .021 * sotto * sotto * ramo * chino; } /* dietro l'elastico gira sotto il sedere: dritto faceva una punta */
      vec3 qo = osso(0, int(chi.y + .5), q), o0 = osso(0, int(chi.y + .5), vec3(0.)), nq = osso(0, int(chi.y + .5), normalize(normal.xyz)) - o0, mo = cella(216).xyz * .4;
      t = mix(t, qo + mo * min(1., .012 / max(length(mo), 1e-5)) * ramo, tiene); nn = normalize(mix(normalize(nn), nq, tiene)); return;
    }
  } else {
    vec4 gi = cella(is > .5 ? 195 : 194); float anca = smoothstep(.35, 1.45, cella(is > .5 ? 213 : 212).w), k = smoothstep(.40, 1.45, gi.w);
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
    d.z += anca * dietro * es * (.013 * solco - .027 * el); g.x += anca * dietro * es * sign(p.x) * (.013 * solco * 2. * ax / .0011 - .021 * el * 2. * lobo / .052);
    d.z += anca * smoothstep(.04, -.04, p.z) * (.022 * smoothstep(.855, .90, p.y) + .026 * smoothstep(.785, .855, p.y)); // la cintola sotto la giacca rientra: non deve toccarla da dentro
    // sotto il gluteo la coscia riparte più stretta: la piega che c'è in chi si siede
    float pg = (p.y - .640) / .034; d.z += anca * dietro * .010 * exp(-pg * pg) * smoothstep(.02, .07, ax);
    // e il dietro della coscia è tondo: senza questo, vista da dietro, fa una punta
    float cr = (ax - .112) / .034, cy = (p.y - .690) / .075; d.z += anca * dietro * .020 * exp(-cr * cr - cy * cy); g.x += anca * dietro * sign(p.x) * .020 * exp(-cr * cr - cy * cy) * 2. * cr / .034;
  }
  t += vec3(dot(a.xyz, d), dot(b.xyz, d), dot(c.xyz, d));
  if (calzone && p.y > .84) { // la cintola resta tutta sul bacino e rientra: a coscia alzata una parte la seguiva e sbucava a scheggia fra giacca e gamba
    float su = smoothstep(.75, 1.25, max(cella(212).w, cella(213).w)) * smoothstep(.86, .93, p.y); if (su > .001) { vec3 q = p; q.xz *= .84 - .22 * smoothstep(.90, 1., p.y); q.y -= .85 * max(p.y - .91, 0.); q.z -= .035 * smoothstep(.90, .98, p.y); t = mix(t, osso(0, int(chi.y + .5), q), su); }
  }
  if (calzone && p.y > .46) { // coscia al petto: la piega viva all'interno, davanti, si arrotonda
    float viva = smoothstep(1.95, 2.35, cella(is > .5 ? 213 : 212).w) * exp(-pow((abs(p.x) - .025) / .035, 2.)) * smoothstep(-.01, .06, p.z) * smoothstep(.46, .60, p.y) * smoothstep(.73, .65, p.y);
    vec3 e = vec3(sign(p.x) * .020, 0., -.034) * viva; t += vec3(dot(a.xyz, e), dot(b.xyz, e), dot(c.xyz, e));
  }
  if (calzone && p.y > .62) { // coscia al petto (chi è finito a terra): il sedere resta sul bacino, se no gira via con la gamba e da dietro si vede dentro la giacca
    float su = smoothstep(1.95, 2.45, max(cella(212).w, cella(213).w)) * mix(smoothstep(.76, .90, p.y), smoothstep(.66, .80, p.y), smoothstep(.075, -.02, p.z));
    if (su > .001) { vec3 q = p; q.xz *= 1. - .22 * smoothstep(.80, .90, p.y); q.z -= .012 * smoothstep(.95, .80, p.y); { float due = smoothstep(1.35, 2., min(cella(212).w, cella(213).w)) /* solo con tutte e due le cosce al petto */, alto = due * smoothstep(.71, .83, p.y), fianco = smoothstep(.07, .165, abs(p.x)); q.z += (.080 + .030 * smoothstep(.03, .08, abs(p.x))) * smoothstep(.05, -.07, p.z) * alto; q.x *= 1. - (.14 + .16 * fianco) * alto; q.y += due * (.004 + .072 * fianco) * smoothstep(.87, .75, p.y); } /* il dietro sale dentro la giacca: se no l'orlo spuntava fuori come una coppa vuota */ t = mix(t, osso(0, int(chi.y + .5), q), su); }
    float cav = smoothstep(1.95, 2.45, max(cella(212).w, cella(213).w)) * smoothstep(-.06, .08, p.z) * smoothstep(.24, .05, abs(p.x)) * smoothstep(.66, .84, p.y); // il cavallo davanti rientra fra le cosce: se no pende sotto a grinze
    if (cav > .001) t = mix(t, osso(0, int(chi.y + .5), vec3(p.x * .95, p.y + .03, p.z * .55)), .7 * cav);
  }
  if (calzone && p.y > .50 && p.y < .92) { // sedere e dietro coscia: fra bacino e coscia la stoffa tagliava dritto e la natica si sgonfiava a punta. Ogni punto resta lontano dall'anca quanto a riposo: la piega è tonda
    float tondo = smoothstep(1.65, 2.2, min(cella(212).w, cella(213).w)) * smoothstep(.01, -.055, p.z) * smoothstep(.50, .60, p.y) * smoothstep(.79, .71, p.y) * smoothstep(.015, .075, abs(p.x)) * smoothstep(.195, .125, abs(p.x));
    if (tondo > .001) {
      int riga = int(chi.y + .5), coscia = is > .5 ? 6 : 2; // R_Thigh, L_Thigh
      vec3 h = vec3(clamp(p.x, -.10, .10), .80, .0), H = osso(0, riga, h), v = t - H, sotto = normalize(osso(coscia, riga, vec3(0., 0., -1.)) - osso(coscia, riga, vec3(0.))); float misura = length(osso(0, riga, h + vec3(0., .1, 0.)) - H) / .1;
      float manca = max(.092 * misura - dot(v, sotto), 0.) * exp(-pow((p.y - .695) / .075, 2.)); // la natica pende sotto la coscia piegata, non sporge indietro
      t += sotto * manca * tondo; nn = normalize(mix(normalize(nn), normalize(v / max(length(v), 1e-4) + sotto), .5 * tondo));
    }
  }
  if (abs(g.y) + abs(g.x) > 1e-4) nn = normalize(normalize(nn) - normalize(vec3(a.y, b.y, c.y)) * g.y * .8 - normalize(vec3(a.x, b.x, c.x)) * g.x * .8);
}
`
