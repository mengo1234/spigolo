// Gli interni usati ogni giorno: polvere, ditate, graffi di scarponi, pelle lucidata e piegata, macchie sulla stoffa, sale e neve sciolta sul pavimento.
// Un pezzo di programma solo, in metri: lo usano l'abitacolo delle auto, i pezzi veri (materie-dentro.js) e la cabina dei gatti (sostanze.js).
// Tutto sparisce da lontano prima di sfarfallare, e costa solo a chi guarda da vicino.
import * as THREE from 'three'

let R = null
/** Il rumore in una tabella 64×64×64 che si ripete (uniform tRumV): una lettura al posto di otto conti. Coi conti, su Windows i programmi ci mettevano minuti a prepararsi. */
export function rumore() {
  if (R) return R; const n = 64, D = new Uint8Array(n ** 3); let s = 90210; for (let i = 0; i < D.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; D[i] = s >>> 24 }
  R = new THREE.Data3DTexture(D, n, n, n); R.format = THREE.RedFormat; R.minFilter = R.magFilter = THREE.LinearFilter; R.wrapS = R.wrapT = R.wrapR = THREE.RepeatWrapping; R.unpackAlignment = 1; R.needsUpdate = true; return R
}
export const VISSUTO = /* glsl */`
uniform highp sampler3D tRumV;
float aV(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float nV(vec3 p){ vec3 i=floor(p), f=fract(p); return textureLod(tRumV,(i+f*f*(3.-2.*f)+.5)*.015625,0.).r; }
/* il piano che guarda meglio: le coordinate in metri sulla faccia */
vec2 facciaV(vec3 p, vec3 n){ n=abs(n); return n.x>n.y&&n.x>n.z?p.zy:n.y>n.z?p.xz:p.xy; }
/* graffi: un segno per casella, ognuno col suo verso e la sua lunghezza */
float graffiV(vec2 q, float px){ vec2 i=floor(q), f=fract(q)-.5; float h=aV(vec3(i,3.7)), g=aV(vec3(i,8.1)), a=(h-.5)*1.9; vec2 d=vec2(cos(a),sin(a)), r=vec2(dot(f,d),dot(f,vec2(-d.y,d.x))+(g-.5)*.3); r.y+=r.x*r.x*(h-.5)*.7; float s=.011+px; return smoothstep(s,s*.35,abs(r.y))*smoothstep(.12+.28*g,.05,abs(r.x))*step(.42,fract(g*57.3))*min(1.,.012/s); }
/* ditate: ovali con le righe del polpastrello */
float ditateV(vec2 q, float px){ vec2 i=floor(q), f=fract(q)-.5; float h=aV(vec3(i,1.3)), g=aV(vec3(i,5.9)), a=(h-.5)*1.6; f+=(vec2(g,h)-.5)*.4; f=mat2(cos(a),-sin(a),sin(a),cos(a))*f; float d=length(f*vec2(1.5,1.)), rig=.5+.5*sin(length(f*vec2(1.,.75)+vec2(0.,.13))*150.); return smoothstep(.27,.19,d)*mix(rig,.5,smoothstep(.004,.02,px))*step(.55,fract(g*91.7)); }
/* cosa: 0 plastica, 1 stoffa, 2 lucido, 3 pelle, 4 moquette, 5 tappetino, 7 cielo di stoffa.  su: quanto la faccia guarda in alto.  basso: quanto sta dove arrivano i piedi.  vic: 1 da vicino, 0 lontano.  px: quanto è grande un punto dello schermo, length(fwidth(P)), preso fuori da ogni scelta. */
float vissutoV(inout vec3 c, inout float ruv, float cosa, vec3 P, vec3 n, float su, float basso, float vic, float px){
  vec2 q=facciaV(P,n); float largo=nV(P*2.7+1.7), medio=nV(P*9.3), alt=0.;
  if(cosa<.5){ // plastica
    float passata=smoothstep(.35,.62,nV(vec3(P.x*3.1,P.y*9.,P.z*7.)+4.)); /* dove è passato lo straccio la polvere manca */
    float po=smoothstep(.45,.95,su)*(1.-.65*passata)*(.55+.9*medio), pelucco=smoothstep(.80,.86,nV(P*420.))*smoothstep(.0022,.0006,px);
    c=mix(c,vec3(.34,.325,.30),clamp(po*.20+po*pelucco*.35,0.,.6)); ruv=mix(ruv,.93,clamp(po*.6,0.,1.));
    float unto=smoothstep(.52,.75,nV(P*5.1+9.))*(1.-po); ruv-=.17*unto*(.6+.4*medio); /* le mani lucidano */
    float gr=(graffiV(q*13.,px*13.)+graffiV(q.yx*29.+7.3,px*29.)*.7)*vic, dove=clamp(basso*1.3+.30*smoothstep(.55,.8,largo),0.,1.);
    c=mix(c,vec3(.26,.262,.27),clamp(gr*dove,0.,1.)*.55); alt-=gr*dove*.00025;
    float strisciata=smoothstep(.60,.74,nV(vec3(q.x*6.,q.y*42.,2.)))*basso; c=mix(c,vec3(.17,.165,.155),strisciata*.42); ruv=mix(ruv,.9,strisciata*.5);
    float sale=basso*smoothstep(.45,.8,medio*.6+largo*.5); c=mix(c,vec3(.44,.43,.41),sale*.20); }
  else if(cosa<1.5||(cosa>2.5&&cosa<3.5)){ bool pelle=cosa>2.; // sedili
    float m=nV(P*4.3+2.), o1=nV(P*4.3+2.05), alone=smoothstep(.03,.0,abs(m-.63))*.5+smoothstep(.63,.70,m); /* una macchia ha l'orlo più scuro */
    if(pelle){ float lisa=smoothstep(.42,.72,nV(P*3.3+6.))*(.4+.6*medio); ruv=mix(ruv,.27,lisa*.62); c=mix(c,c*1.35+.012,lisa*.45);
      float pg=nV(vec3(P.x*13.,P.y*70.,P.z*70.)+nV(P*17.)*1.6), dovePg=smoothstep(.62,.95,largo*.6+medio*.6), piega=smoothstep(.16,.0,abs(pg-.5))*dovePg; alt+=(pg-.5)*.0011*dovePg; c*=1.-.13*piega*vic; /* pieghe morbide, non incise */
      float crepa=smoothstep(.035,.0,abs(nV(P*150.)-.5))*lisa*vic*smoothstep(.0016,.0005,px); c=mix(c,c*1.9+.03,crepa*.35); c*=1.-.14*alone; }
    else { c*=(1.-.20*alone)*(.88+.24*largo); float lisa=smoothstep(.5,.75,o1); c=mix(c,vec3(dot(c,vec3(.33)))*1.18+.012,lisa*.32); float pelo=smoothstep(.79,.85,nV(vec3(P.x*160.,P.y*520.,P.z*300.)))*smoothstep(.002,.0006,px); c=mix(c,vec3(.52,.51,.49),pelo*.35);
      float onda=nV(vec3(P.x*9.,P.y*24.,P.z*24.)+largo*3.); alt+=onda*.0016*smoothstep(.35,.7,largo); }
    c=mix(c,vec3(.36,.345,.32),smoothstep(.6,1.,su)*smoothstep(.5,.8,medio)*.09); }
  else if(cosa<2.5){ // nero lucido: ditate e polvere
    float di=max(ditateV(q*42.,px*42.),ditateV(q*31.+5.7,px*31.))*vic; float velo=smoothstep(.45,.8,nV(P*17.)); ruv+=.24*di+.10*velo; c+=.022*di+.007*velo;
    float po=smoothstep(.76,.83,nV(P*650.))*smoothstep(.0014,.0004,px)*(.3+.7*su); c+=.12*po; ruv+=.4*po; c+=.05*graffiV(q*37.,px*37.)*vic; }
  else if(cosa<5.5){ // pavimento
    float w=nV(P*6.1+3.)*.65+nV(P*17.)*.35, bagnato=smoothstep(.50,.60,w), orlo=smoothstep(.34,.50,w)*(1.-bagnato); if(cosa>4.5) c=max(c,vec3(.030,.031,.032)); ruv=mix(ruv,cosa>4.5?.16:.60,bagnato*.8); c*=1.-.22*bagnato; c=mix(c,vec3(.20,.195,.185),.10+.22*medio*largo); /* polvere pestata dappertutto */
    c=mix(c,vec3(.44,.43,.41),orlo*.30*(.3+.7*medio)); c=mix(c,vec3(.155,.125,.095),smoothstep(.50,.72,nV(P*8.7+11.))*(1.-bagnato)*.5);
    float gh=smoothstep(.77,.82,nV(P*230.))*smoothstep(.004,.001,px)*su; c=mix(c,mix(vec3(.10,.09,.08),vec3(.42,.40,.37),aV(floor(P*230.))),gh*.8); alt+=gh*.0012;
    float ne=smoothstep(.62,.72,nV(P*38.+7.)*.55+nV(P*110.)*.45)*smoothstep(.58,.74,nV(P*4.7+2.))*su; c=mix(c,vec3(.60,.61,.62),ne*.9); ruv=mix(ruv,.45,ne); alt+=ne*.003; }
  else { c*=.92+.12*largo; float al=smoothstep(.66,.78,nV(P*3.7+13.)); c=mix(c,c*vec3(.84,.80,.72),al*.55); }
  ruv=clamp(ruv,.05,1.); return alt; }
`
/** Il rilievo di quello che vissutoV ha segnato: \`alt\` in metri, sulla normale già pronta. */
export const RILIEVO_VISSUTO = (alt, vic) => /* glsl */`if(${vic}>0.){ vec3 sxV=dFdx(-vViewPosition), syV=dFdy(-vViewPosition), r1V=cross(syV,normal), r2V=cross(normal,sxV); float deV=dot(sxV,r1V); vec2 dhV=vec2(dFdx(${alt}),dFdy(${alt})); normal=normalize(abs(deV)*normal-sign(deV)*(dhV.x*r1V+dhV.y*r2V)*${vic}); }`
