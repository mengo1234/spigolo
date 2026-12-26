// Coordinate di taglio comuni ai capi aggiunti dalla sartoria.
// Il passo longitudinale del filo è in millimetri sulla stoffa a riposo.
// Le file di impunture si fondono prima che la distanza le faccia scintillare.
export const IMPUNTURE = /* glsl */`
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
  float lungoFilo = daLato<daFondo ? yP : traverso;
  float pixelP = max(.08,fwidth(distanza));
  float pixelL = max(.08,fwidth(lungoFilo));
  float vicinoP = 1.-smoothstep(.85,2.1,max(pixelL,pixelP));
  vec3 telaP = polso ? spalla : base;
  if (lamina) telaP = mix(vec3(.029,.033,.042), base, .12);
  if (ginocchio) telaP = base*.90 + vec3(.005);
  // Due file parallele sul perimetro del ginocchio. Le pieghe fra i tre
  // pannelli restano morbide e sono fermate da una singola fila di punti.
  float dP = abs(distanza-(pezzo==3. ? 2.6 : 4.));
  if (ginocchio) {
    dP=min(dP,abs(distanza-8.));
    float snodo = min(abs(yP-46.),abs(yP-108.));
    if (snodo<dP && daLato>8.) { dP=snodo; lungoFilo=traverso; }
  }
  float canale = (1.-smoothstep(.45,1.35+pixelP*.5,dP)) * (1.-smoothstep(1.45,4.,pixelP));
  float punto = (1.-smoothstep(.14,.46+pixelP*.35,dP)) * (1.-smoothstep(.22,.38,abs(fract(lungoFilo/3.6)-.5))) * vicinoP;
  float profilo = 1.-smoothstep(0.,2.8,distanza);
  telaP *= 1. - .21*canale - .17*profilo;
  float risvolto = 1.-smoothstep(.2,1.6,abs(distanza-1.6));
  telaP = mix(telaP, mix(telaP,bordo,.19), risvolto*(polso ? .76 : .24));
  vec3 filato = min(vec3(.78),telaP*1.52+vec3(.047,.052,.059));
  telaP = mix(telaP, filato, punto);
  rilievoPezza += .00026*risvolto - .00018*canale + .00033*punto;
  // Saia diagonale della toppa antitaglio, coste elastiche del polso.
  float tramaP = yP * (polso ? .27 : .45) + xP * (polso ? 0. : 17.);
  float visP = 1.-smoothstep(.14,.46,fwidth(tramaP));
  float filoP = sin(tramaP*6.2831853) * visP;
  telaP *= 1.+filoP*(lamina || polso ? .13 : .055);
  rilievoPezza += filoP*(polso ? .00027 : .00009);
  ruvidoPezza = (polso ? .91 : lamina ? .67 : ginocchio ? .85 : .81) - .11*punto + .035*filoP;
  return telaP;
}
`
