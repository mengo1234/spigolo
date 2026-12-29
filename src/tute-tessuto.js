// Coordinate di taglio comuni ai capi aggiunti dalla sartoria.
// Il passo longitudinale del filo è in millimetri sulla stoffa a riposo.
// Le file di impunture si fondono prima che la distanza le faccia scintillare.
export const IMPUNTURE = /* glsl */`
// 99 punti sul polsino da 355 mm, 150 sulla protezione da 540 mm.
float passoTuta(bool polso, bool anello) {
  return polso && anello ? 355./99. : 3.6;
}

// Filo da 0,60 mm. Copertura, dorso del punto e impronta dell'ago.
// A distanza si conserva la frazione di stoffa coperta dal filo.
vec3 puntoTuta(float d, float lungo, float passo, float px, float py) {
  float fase = abs(fract(lungo/passo)-.5);
  float leggibile = 1.-smoothstep(.16,.47,py/passo);
  float tratto = mix(.74, 1.-smoothstep(.31,.43,fase), leggibile);
  float raggio = .30 + .5*px;
  float striscia = (1.-smoothstep(max(0.,.60-raggio),raggio,d))*min(1.,.60/raggio);
  float filo = striscia*tratto*(1.-smoothstep(1.6,3.8,px));
  float dorso = filo*(1.-.55*smoothstep(.04,.39,fase)*leggibile);
  float ago = striscia*smoothstep(.36,.48,fase)*(1.-smoothstep(.18,.65,max(px,py)));
  return vec3(filo,dorso,ago);
}

// Saia della protezione, coste del polsino e ordito fine. Le frequenze
// sono fisiche anche sui nastri stretti. I due assi sfumano separatamente.
float intreccioTuta(float fase, float passoPixel) {
  return sin(fase*6.2831853)*(1.-smoothstep(.14,.46,passoPixel));
}

vec3 tessutoCucito(vec2 uvPezza, vec3 base, vec3 spalla, vec3 bordo, inout float rilievoPezza, out float ruvidoPezza) {
  float fascia = uvPezza.x * 8.;
  float pezzo = floor(fascia);
  float xP = clamp((fract(fascia) - .02) / .96, 0., 1.);
  float yP = uvPezza.y * 2000.;
  bool polso = pezzo==4., ginocchio = pezzo==5., lamina = pezzo==6.;
  // L'offset di 200 mm distingue la patta della tasca e la linguetta sul polso.
  bool patta = yP>180.;
  bool anello = lamina || (polso && !patta);
  yP -= patta ? 200. : 0.;
  float lunghezza = lamina ? 120. : ginocchio ? 154. : polso ? (patta ? 87. : 40.) : patta ? 44. : 130.;
  float larghezza = lamina ? 540. : ginocchio ? 180. : polso ? (patta ? 28. : 355.) : pezzo==3. ? 19. : 116.;
  float traverso = xP*larghezza;
  float daLato = anello ? 999. : min(traverso,larghezza-traverso);
  float daFondo = min(yP,lunghezza-yP);
  float distanza = min(daLato,daFondo);
  // Derivate sulle coordinate continue, prima di scegliere il lato:
  // la fase salta agli angoli e alle due pieghe del ginocchio.
  vec2 pixelTela = max(vec2(.08), fwidth(vec2(traverso,yP)));
  bool verticale = daLato<daFondo;
  vec3 telaP = polso ? spalla : base;
  if (lamina) telaP = mix(vec3(.029,.033,.042), base, .12);
  if (ginocchio) telaP = base*.90 + vec3(.005);
  // Due file parallele sul perimetro del ginocchio. Le pieghe fra i tre
  // pannelli restano morbide e sono fermate da una singola fila di punti.
  float dP = abs(distanza-(pezzo==3. ? 2.6 : 4.));
  if (ginocchio) {
    dP=min(dP,abs(distanza-8.));
    float snodo = min(abs(yP-46.),abs(yP-108.));
    if (snodo<dP && daLato>8.) { dP=snodo; verticale=false; }
  }
  float pixelP = verticale ? pixelTela.x : pixelTela.y;
  float pixelL = verticale ? pixelTela.y : pixelTela.x;
  float lungoFilo = verticale ? yP : traverso;
  vec3 punto = puntoTuta(dP,lungoFilo,passoTuta(polso,anello),pixelP,pixelL);
  float canale = (1.-smoothstep(.45,1.35+pixelP*.5,dP)) * (1.-smoothstep(1.45,4.,pixelP));
  float profilo = 1.-smoothstep(0.,2.8,distanza);
  telaP *= 1. - .21*canale - .17*profilo - .23*punto.z;
  float risvolto = 1.-smoothstep(.2,1.6,abs(distanza-1.6));
  telaP = mix(telaP, mix(telaP,bordo,.19), risvolto*(polso ? .76 : .24));
  vec3 filato = min(vec3(.78),telaP*1.52+vec3(.047,.052,.059));
  telaP = mix(telaP, filato, punto.x);
  rilievoPezza += .00026*risvolto - .00018*canale + .00033*punto.y - .00012*punto.z;
  float tramaP = yP*(polso ? .27 : .45) + traverso*(polso ? 0. : lamina ? .25 : .14);
  float filoP = intreccioTuta(tramaP, fwidth(tramaP));
  float orditoP = intreccioTuta(traverso,pixelTela.x)*(1.-punto.x);
  telaP *= 1.+filoP*(lamina || polso ? .13 : .055) + .048*orditoP;
  rilievoPezza += filoP*(polso ? .00027 : .00009) + .000035*orditoP;
  ruvidoPezza = (polso ? .91 : lamina ? .67 : ginocchio ? .85 : .81)
    - .085*punto.y + .035*filoP + .018*orditoP;
  return telaP;
}

// Il colore del davanti alla quota y, lungo la lampo: le stesse soglie di giaccaNeve() in giacche-pista.js. Senza modello, come prima.
vec3 davantiPista(float y, int modello, vec3 base, vec3 spalla, vec3 filo) {
  if (modello < 0) return mix(base, spalla, step(1.318, y));
  if (modello > 6) modello -= 7;
  if (modello == 1) return y > 1.383 ? spalla : y > 1.353 ? filo : base;
  if (modello == 2) return y > 1.304 ? filo : y > 1.178 ? spalla : base;
  if (modello == 3) return y > 1.383 ? spalla : base;
  if (modello == 4) return y > 1.304 ? base : spalla;
  if (modello == 5) return y > 1.304 ? base : y > 1.178 ? filo : spalla;
  if (modello == 6) return y > 1.353 && y < 1.383 ? filo : base;
  return base;
}

// Le rifiniture di rifiniture-pista.js. x di traverso 0..1, y in millimetri: ogni 200 mm cambia materiale (CORSIA), a volte ogni 100.
vec3 rifinituraTuta(float x, float y, vec3 base, vec3 spalla, vec3 bordo, vec3 davanti, float gamba,
                    inout float alto, out float ruvido, out float metallo, out float stoffa) {
  float c = floor(y / 100.), l = y - floor(y / 200.) * 200.; vec3 col;
  metallo = 0.; stoffa = 1.; ruvido = .82;
  if (c > 11.5 && c < 13.5) { // automatico brunito: cerchio lucido sul bordo, conca opaca
    float r = l / 10.; col = mix(vec3(.30,.31,.33), vec3(.16,.165,.18), smoothstep(.45,.8,r)); metallo = .85; stoffa = 0.; ruvido = mix(.30,.46,smoothstep(.5,.9,r)); return col; }
  if (c > 13.5 && c < 15.5) { col = vec3(.022,.024,.028); ruvido = .44; stoffa = 0.; return col; }
  if (c > 9.5 && c < 11.5) { // cordino intrecciato
    float t = fract(l / 1.7 + x * 2.), k = smoothstep(.05,.5,t) * smoothstep(1.,.55,t); col = mix(vec3(.018,.02,.025), mix(bordo, vec3(.5), .3) * .8, step(.72, fract(l / 5.1 - x))) * (.6 + .6 * k); ruvido = .78; return col; }
  if (c > 15.5 && c < 17.5) { // lo skipass: carta plastificata, banda di colore, righe e codice
    col = vec3(.80,.82,.84); col = mix(col, vec3(.03,.17,.42), step(48., l)); col = mix(col, vec3(.80,.20,.05), step(44., l) * step(l, 48.));
    float righe = step(12., l) * step(l, 26.) * step(.12, x) * step(x, .88) * step(.45, fract(x * 23. + .6 * sin(x * 61.))); col = mix(col, vec3(.03), righe);
    col = mix(col, vec3(.25), step(.12, x) * step(x, .30 + .25 * step(.5, fract(l * .083))) * step(31., l) * step(l, 41.) * step(.55, fract(l / 5.))); ruvido = .22; stoffa = 0.; return col; }
  if (c > 7.5 && c < 8.5) { // filetto rifrangente: tubolare grigio perla con la costa cucita
    float a = abs(x - .5) * 2.; col = mix(mix(bordo, vec3(.60,.62,.64), .72), base * .55, smoothstep(.62,.80,a)); ruvido = .40; stoffa = .3; alto += .00012 * (1. - a * a); return col; }
  if (c > 18.5) { // linguetta di velcro: nastro scuro, bordo cucito
    float a = min(x, 1. - x) * 20., p = max(.08, fwidth(l)); col = mix(vec3(.030,.033,.040), base, .10); float t = intreccioTuta(l / 1.6, p / 1.6); col *= 1. + .28 * t;
    vec3 u = puntoTuta(abs(a - 2.4), l, 3.4, max(.08, fwidth(x) * 20.), p); col = mix(col, vec3(.16,.17,.19), u.x * .8); alto += .00008 * t + .0003 * u.y; ruvido = .88; return col; }
  // Da qui stoffa: misura del pezzo, distanza dal bordo, due file di punti
  bool tasca = c < 3.5, patta = c > 3.5 && c < 5.5, pattina = c > 5.5 && c < 7.5, pass = c > 8.5 && c < 9.5, orlo = c > 17.5; if (pass || orlo) l = mod(y, 100.);
  float W = tasca ? 138. : patta ? 147. : pattina ? 46. : pass ? 68. : 560., H = tasca ? 150. : patta ? 45. : pattina ? 655. : pass ? 70. : 38.; if (pattina) l *= 3.447;
  vec2 q = vec2(x * W, l), px = max(vec2(.08), fwidth(q)); float dx = orlo ? 999. : min(q.x, W - q.x), dy = min(l, H - l), d = min(dx, dy); bool vert = dx < dy;
  col = orlo ? mix(gamba > .5 ? base : davanti, vec3(.020,.022,.027), gamba > .5 ? .30 : .52) : pass ? mix(davanti, spalla, .5) * .82 : gamba > .5 ? base : davanti * (tasca ? .92 : 1.);
  if (orlo) { float o = intreccioTuta(q.x / 3.1, px.x / 3.1); col *= 1. + .16 * o * (1. - gamba * .6); alto += .00030 * o * (1. - gamba * .6); }
  else if (pass) { // finestra trasparente: la tessera bianca sotto la plastica
    vec2 w = vec2(min(q.x - 10., W - 10. - q.x), min(l - 9., 52. - l)); float f = smoothstep(-.4, .6, min(w.x, w.y)); vec3 v = mix(vec3(.60,.64,.68), vec3(.03,.17,.42), step(38., l)); v = mix(v, vec3(.05), step(.5, fract(q.x / 4.3)) * step(l, 22.) * step(14., l)); col = mix(col, v, f); ruvido = mix(ruvido, .16, f); stoffa = 1. - f; alto -= .0005 * f; if (f > .5) return col; }
  float s1 = abs(d - 2.6), s2 = abs(d - 7.6), s = min(s1, s2); vec3 u = puntoTuta(s, vert ? l : q.x, 3.5, vert ? px.x : px.y, vert ? px.y : px.x);
  float largo = vert ? px.x : px.y, vede = 1. - smoothstep(1.4, 4., largo), canale = (1. - smoothstep(.45, 1.4 + largo * .5, s)) * vede, spigolo = 1. - smoothstep(0., 2.6, d);
  col *= 1. - .22 * canale - .20 * spigolo - .22 * u.z; col = mix(col, min(vec3(.8), col * 1.5 + vec3(.045,.05,.057)), u.x);
  float sa = (q.x + q.y) * .42, tr = intreccioTuta(sa, fwidth(sa)); col *= 1. + .06 * tr; alto += .00005 * tr - .00020 * canale + .00030 * u.y - .00010 * u.z + .0002 * smoothstep(.2, 1.6, d) * (1. - smoothstep(2., 5., d));
  ruvido = .81 + .03 * tr - .08 * u.y; return col;
}
`
