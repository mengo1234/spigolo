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
`
