// Il davanti della giacca quando ci si piega: dalla cintura in giù la stoffa scende, incontra le cosce e ci si stende sopra.
// Ogni riga di stoffa sa quanti centimetri ha sotto la cintura e quelli percorre: così le righe restano in ordine, l'orlo arriva per ultimo e
// niente si accartoccia. La stessa regola sposta la cintura dello zaino (zaini.js), che resta sopra la stoffa invece di sparirci sotto.
// Vuole le ossa di three (getBoneMatrix) e gli uniformi uCosce (anca e ginocchio sinistri, poi destri) e uFletti, che atleta.js muove a ogni quadro.
export const SOPRA_COSCE = /* glsl */`
const float CINTA=.985; // la quota di riposo del bordo di sotto della cintura
float sale(float x,float k){ return x<=-k?0.:x>=k?x:(x+k)*(x+k)/(4.*k); }
/** r: il punto a riposo; P: dov'è adesso, si corregge qui; largo: mezza larghezza del busto; torna la normale della stoffa stesa (xyz) e quanto vale (w). */
vec4 sopraCosce(vec3 r,inout vec3 P,float largo,float fuori){
  float x=abs(r.x), lato=smoothstep(-.10,.10,r.x), piega_=mix(uFletti.y,uFletti.x,lato);
  float W=smoothstep(-.03,.06,r.z)*(1.-smoothstep(largo-.045,largo-.005,x))*smoothstep(.02,.40,piega_)*(1.-smoothstep(CINTA+.10,CINTA+.26,r.y));
  if(W<=0.) return vec4(0.);
  mat4 B=bindMatrixInverse*getBoneMatrix(0.)*bindMatrix, S=bindMatrixInverse*getBoneMatrix(1.)*bindMatrix, C=B*.25+S*.75;
  float scala=length(B[1].xyz), h=max(0.,CINTA-r.y)*scala;
  vec3 su0=normalize(C[1].xyz), av=normalize(B[2].xyz), giu=-normalize(mix(su0,normalize(B[1].xyz),smoothstep(0.,.12,h)));
  vec3 base=mix(P,(C*vec4(r.x,max(r.y,CINTA),r.z,1.)).xyz,1.-smoothstep(CINTA-.02,CINTA+.07,r.y));
  vec3 a=mix(uCosce[2],uCosce[0],lato), b=mix(uCosce[3],uCosce[1],lato), e=normalize(b-a), n=av-giu; n=normalize(n-e*dot(n,e)); vec3 l=normalize(cross(e,n));
  vec3 d=base-a; float t=dot(d,e), s=dot(d,n), q=dot(d,l), ge=dot(giu,e), gs=min(dot(giu,n),0.);
  float strato=clamp((length(vec2(r.x/.186,r.z/.172))-1.)*.15,-.022,.016); // la fodera resta sotto la stoffa, le tasche sopra
  float cade_=smoothstep(.03,.16,h), c=max(0.,x-.095)/.105, R=mix(.120,.104,clamp((t+h)/.40,0.,1.))*sqrt(max(.12,1.-.8*c*c))-(.012+.042*cade_)*exp(-r.x*r.x/.0017)-cade_*(.013+.015*min(1.,c))+fuori+strato; // la coscia è tonda di fuori; in mezzo la stoffa cala fra le gambe, e verso l'orlo si piega in giù e segue la coscia invece di restare tesa come una mensola
  float l0=sale(R-s,.02), l1=sale(R-s-gs*h,.025), steso=clamp((l1-l0)/max(-gs,.10),0.,h);
  P=mix(P,a+e*(t+ge*h+(1.-ge)*steso)+n*(s+gs*h+l1)+l*q+(n+e*1.3)*1.8*cade_*min(strato,0.),W); // dove la stoffa scende ripida la fodera arretra anche lungo la coscia, se no attraversa l'orlo
  return vec4(normalize(n+l*sign(q)*min(1.2,c*.9)),W*smoothstep(.0,.03,l1));
}
`
/** I calzoni sotto l'orlo steso: la coscia si stringe attorno al suo asse dove la giacca la copre, così la tela non buca la stoffa che ci cade sopra. */
export const SOTTO_ORLO = /* glsl */`if(disegno.w<.5){ float c_=exp(-disegno.x*disegno.x/.0036), f_=mix(mix(uFletti.y,uFletti.x,smoothstep(-.03,.03,disegno.x)),max(uFletti.x,uFletti.y),c_); // in mezzo, davanti al cavallo, rientrano di più: lì la giacca scende tesa fra le due cosce
float p_=smoothstep(.02,.40,f_)*smoothstep(.655,.745,disegno.y)*smoothstep(-.03,.05,disegno.z); float a_=clamp(disegno.x*3.,-.09,.09); transformed.x=mix(transformed.x,a_+(transformed.x-a_)*.74,p_*(1.-c_)); transformed.z*=1.-p_*(.26+.32*c_); }`
