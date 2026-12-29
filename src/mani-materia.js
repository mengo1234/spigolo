// Di che cosa sono fatte le mani di src/mani.js: la pelle (pori, grinze, vene, unghie) e il guanto (softshell, cuoio, cuciture, pieghe che si aprono
// quando le dita si chiudono). Tutto disegnato nel punto a riposo della mano, così resta attaccato mentre si muove. Nessuna immagine da scaricare.
import * as THREE from 'three'
import { innevabile } from './attrezzi.js'

const VERTICE = [['#include <common>', `#include <common>
attribute vec4 cuci; attribute float giu; attribute vec4 ombra; varying vec4 vCu; flat varying float vTipo; varying vec3 vGOP; varying vec3 vNoR; varying float vLato;`], ['#include <begin_vertex>', `#include <begin_vertex>
vCu=cuci; vTipo=cuci.x; vCu.x=cuci.x>1.5&&cuci.x<6.5?1.:0.; vNoR=normal; vLato=ombra.y*2.-1.; { float pi=0.;
#ifdef USE_SKINNING
  int k=int(cuci.x+.5)-2; if(k>=0&&k<5){ int j=int(clamp(floor(cuci.y+.5),0.,2.)), b=1+k*3+j; mat4 A=getBoneMatrix(float(b)),Q=getBoneMatrix(float(j==0?0:b-1)); pi=degrees(acos(clamp((dot(A[0].xyz,Q[0].xyz)+dot(A[1].xyz,Q[1].xyz)+dot(A[2].xyz,Q[2].xyz))/dot(A[0].xyz,A[0].xyz)*.5-.5,-1.,1.))); } // quanto è piegato il dito, letto dalle ossa: apre e chiude le pieghe
#endif
  vGOP=vec3(giu,ombra.x,pi); }`]]
const COMUNE = /* glsl */`
varying vec4 vCu; flat varying float vTipo; varying vec3 vGOP; varying vec3 vNoR; varying float vLato;
float riga(float d,float w){ float f=fwidth(d)+1e-6; return 1.-smoothstep(w-f,w+f,abs(d)); }
float monte(float x,float s){ return exp(-x*x/(s*s)); }
float tratto(vec2 p,vec2 a,vec2 b){ vec2 v=b-a,q=p-a; return length(q-v*clamp(dot(q,v)/dot(v,v),0.,1.)); }
float ord2(vec2 i){ return fract(sin(dot(i,vec2(127.1,311.7)))*43758.5); }
/** celle irregolari: distanza dal bordo più vicino */
float celle(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=vec2(ord2(i+g),ord2(i+g+37.)); float d=length(g+o*.8+.1-f); if(d<a){ b=a; a=d; } else b=min(b,d); } return b-a; }
`
const RILIEVO = /* glsl */`{ vec3 pX=dFdx(-vViewPosition),pY=dFdy(-vViewPosition),r1=cross(pY,normal),r2=cross(normal,pX); float D=dot(pX,r1)*faceDirection;
  normal=normalize(abs(D)*normal-sign(D)*(dFdx(ril)*r1+dFdy(ril)*r2)); }
#include <normal_fragment_maps>`
const cambia = (q, L) => { for (const [a, b] of L) q.fragmentShader = q.fragmentShader.replace(a, b) }
const vertici = (q) => { for (const [a, b] of VERTICE) q.vertexShader = q.vertexShader.replace(a, b) }

const PELLE = /* glsl */`#include <color_fragment>
float ril=0., liscio=0., unghia=0.; vec3 om=pow(vec3(vGOP.y),vec3(.55,1.05,1.2));
{ vec3 b=diffuseColor.rgb, c=b; vec3 mm=vPz*1000.*vec3(vLato,1.,1.); float u=95.-mm.z, v=mm.y, palmo=smoothstep(-.35,.45,vCu.z), s=vCu.y; int t=int(vTipo+.5); bool dito=t>=2&&t<=6; float vic=1.-smoothstep(.00012,.0005,fwidth(vPz.x)+fwidth(vPz.y)+fwidth(vPz.z));
  float mac=nubeN(vPz*70.)*.6+nubeN(vPz*190.)*.4; c*=.93+.15*mac; c=mix(c,c*vec3(1.10,.86,.80),smoothstep(.45,.75,nubeN(vPz*95.+9.))*.45);
  c=mix(c,c*vec3(1.10,.94,.90),palmo*.75);
  if(dito){ float g=s-floor(s+.5), m=g*25., w=floor(s+.5), do_=1.-palmo, tes=1.-smoothstep(8.,55.,vGOP.z);
    c=mix(c,c*vec3(1.08,.74,.68),(monte(m,7.)*step(.5,w)*do_*.62+smoothstep(2.35,2.9,s)*.55));
    if(w>.5){ // le nocche: grinze ad arco sul dorso (spariscono a dito piegato), pieghe nette sul palmo
      float ar=m+1.1*vCu.w*vCu.w*sign(m), gr=0.; for(int i=-3;i<=3;i++){ float o=float(i)*(w<1.5?1.75:1.35)+.5*(nubeN(vPz*260.+float(i)*7.)-.5); gr+=monte(ar-o,.30)*(1.-abs(float(i))*.19); }
      gr*=do_*(w<1.5?1.:.7)*mix(.25,1.,tes)*smoothstep(.95,.5,abs(vCu.w)); ril-=.00022*gr; c*=1.-.24*gr;
      float pg=(w<1.5?monte(m-1.2,.34)+monte(m+1.3,.34)*.8:monte(m,.4))*palmo*(.8+.7*smoothstep(10.,60.,vGOP.z)); ril-=.00036*pg; c=mix(c,c*vec3(.86,.58,.50),clamp(pg,0.,1.)*.62); }
    else { float pg=monte((s-.44)*31.,.5)*palmo; ril-=.0003*pg; c=mix(c,c*vec3(.88,.62,.55),pg*.5); }
    // l'unghia
    float gi=vGOP.x, r=t==2?8.8:7.0, mez=t==2?6.6:(t==6?4.5:5.4), lun=t==2?14.:(t==6?9.6:11.8); vec2 q=vec2(asin(clamp(vCu.w,-1.,1.))*r,gi-.2-lun*.5); if(vCu.z<0.&&s>2.22){ vec2 e=abs(q)-vec2(mez,lun*.5)+2.6; float d=length(max(e,0.))+min(max(e.x,e.y),0.)-2.6, aa=fwidth(d)+.05;
      unghia=smoothstep(aa,-aa,d); float orlo=monte(d-.35,.55)*smoothstep(-lun*.5-.3,-lun*.5+2.,q.y); c=mix(c,c*vec3(.95,.66,.60),orlo*.6); ril-=.00016*monte(d-.2,.4); ril+=.00022*smoothstep(.35,-.5,d);
      vec3 un=mix(b*vec3(1.16,.94,.92),vec3(.80,.56,.50),.35); un*=.97+.05*nubeN(vec3(q.x*2.6,q.y*.12,3.)); float lu=length((q-vec2(0.,lun*.5+.4))/vec2(mez*.55,2.3)); un=mix(un,vec3(.80,.62,.56),smoothstep(1.1,.7,lu)*.25); float bi=q.y+lun*.5-1.25-.10*q.x*q.x/mez; un=mix(un,vec3(.78,.70,.61),smoothstep(.15,-.15,bi)*.8); c=mix(c,un,unghia); }
  } else if(t==1){
    float gi=0.; vec2 p=vec2(u,v); if(palmo<.9){ // nocche rosse, tendini chiari e vene azzurrine sul dorso
      float n=monte(length(p-vec2(95.,23.)),7.5)+monte(length(p-vec2(97.,0.)),7.5)+monte(length(p-vec2(91.,-22.)),7.5)+monte(length(p-vec2(82.,-40.)),7.); c=mix(c,c*vec3(1.08,.76,.70),min(n,1.)*.55*(1.-palmo)); float gn=0.; gn=n*(.5+.5*sin(u*2.6+3.*nubeN(vPz*300.)))*(1.-palmo); ril-=.00007*gn; c*=1.-.06*gn;
      #ifndef LEGGERA
      vec2 z=p+vec2(0.,5.*(nubeN(vPz*70.+4.)-.5)); float x=z.x; // quattro vene che si dividono, ognuna v=f(u)
      #define VENA(f,df,a,z_) ve=max(ve,monte((z.y-(f))/sqrt(1.+(df)*(df)),1.7)*smoothstep(a,a+9.,x)*smoothstep(z_,z_-12.,x));
      float ve=0.; VENA(10.+6.*sin(x*.045),.27*cos(x*.045),-95.,62.) VENA(-17.+4.*sin(x*.06+1.),.24*cos(x*.06+1.),-6.,92.) VENA(-19.+.56*(x-26.)+3.*sin(x*.09),.56+.27*cos(x*.09),24.,92.) VENA(-13.-.55*(x-48.)-2.5*sin((x-48.)*.1),-.55,46.,86.)
      float vv=ve*(1.-palmo); c=mix(c,c*vec3(.86,.95,1.02),vv*.55); ril+=.00016*vv;
      #endif
    }
    if(palmo>.05){ float w=1.6*(nubeN(vPz*150.)-.5)+.5*(nubeN(vPz*520.)-.5), a1=(u-79.6-.33*v-.0042*v*v)/1.06, a2=(u-59.3-.5*v+.0006*v*v)/1.12, x=u-16., f3=.0139*x-.026, a3=(v-3.+.0263*x-.00693*x*x)/sqrt(1.+f3*f3);
      float l=min(min(abs(a1+w)+9.*max(smoothstep(-32.,-41.,v),smoothstep(17.,25.,v)),abs(a2+w)+9.*max(smoothstep(-22.,-34.,v),smoothstep(28.,36.,v))),abs(a3+w)+9.*max(smoothstep(22.,6.,u),smoothstep(74.,84.,u))); float k=monte(l,.5)*palmo; ril-=.0003*k; c=mix(c,c*vec3(.85,.58,.50),k*.6); float wp=u+.012*v*v-2.6*(nubeN(vPz*110.)-.5), po=(monte(wp+1.,.45)+monte(wp-5.5,.45)*.6)*smoothstep(.2,.6,nubeN(vPz*140.+2.)+.25); ril-=.0002*po*palmo; c=mix(c,c*vec3(.9,.7,.62),po*palmo*.45); }
    // peli radi e chiari dell'avambraccio
  }
  // grana: losanghe della pelle sul dorso, creste dei polpastrelli sul palmo, pori
  #ifndef LEGGERA
  if(vic>0.){ vec2 q=abs(vNoR.x)>.6?vPz.yz:abs(vNoR.y)>.6?vPz.xz:vPz.xy; float ce=celle(q*vec2(1500.,1150.)), k=(1.-unghia)*vic; ril+=.000035*smoothstep(0.,.32,ce)*k*(1.-palmo*.6); c*=1.-.10*k*(1.-smoothstep(0.,.22,ce))*(1.-palmo*.5);
    if(dito&&palmo>.4&&s>2.05){ float a=length(vec2(vCu.w*7.,vGOP.x-9.)), im=sin(a*13.+4.*nubeN(vPz*300.)); ril+=.000018*im*k; } }
  #endif
  liscio=mix(.50+.10*mac+.04*palmo,.24,unghia); diffuseColor.rgb=c; }
`
/** La pelle. tinta: colore di fondo; neve: uniforme 0..1. */
export function pelle(tinta = 0xc49a84, neve = { value: 0 }) {
  const m = new THREE.MeshPhysicalMaterial({ color: tinta, roughness: 0.55, specularIntensity: 0.55, sheen: 0.12, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xff8a66) })
  return innevabile(m, neve, function pelleMano(q) {
    vertici(q); cambia(q, [['#include <common>', '#include <common>\n' + COMUNE], ['#include <color_fragment>', PELLE], ['#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=liscio;'], ['#include <normal_fragment_maps>', RILIEVO],
      ['#include <opaque_fragment>', `{ float vis=max(0.,dot(normal,normalize(vViewPosition))); outgoingLight*=mix(vec3(1.),om,.85); float quanta=dot(outgoingLight,vec3(.3,.5,.2))/max(dot(diffuseColor.rgb,vec3(.3,.5,.2)),.02); /* quanta luce arriva: di notte la pelle non deve brillare da sola */ outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*vec3(.30,.09,.06)*(.3+.7*pow(1.-vis,2.))*om*smoothstep(0.,.45,quanta); }
#include <opaque_fragment>`]])
  })
}
const GUANTO = /* glsl */`#include <color_fragment>
float ril=0., cuoio=0., gomma=0.;
{ vec3 b=diffuseColor.rgb*1.7+.014, scuroC=b*.10+vec3(.012,.013,.016), c=b; vec3 mm=vPz*1000.*vec3(vLato,1.,1.); float u=95.-mm.z, v=mm.y, s=vCu.y, ombraC=0., punto=0., palmo=vCu.z; int t=int(vTipo+.5); float px=(fwidth(vPz.x)+fwidth(vPz.y)+fwidth(vPz.z))*1000., vic=1.-smoothstep(.25,.9,px); vec2 q=abs(vNoR.x)>.6?vPz.yz:abs(vNoR.y)>.6?vPz.xz:vPz.xy;
  #define CUCI(d,lungo) { float dd=(d); ombraC+=.55*monte(dd,.42); ril-=.00035*monte(dd,.6); float e1=abs(abs(dd)-1.5); float pp=riga(e1,.26)*smoothstep(.08,.2,abs(fract((lungo)*.42)-.5))*vic; punto=max(punto,pp); ril+=.00018*pp; }
  if(t>=2&&t<=6){ float r=t==2?13.5:11.3, w=floor(s+.5), m=(s-w)*26., lat=abs(vCu.w), an=atan(lat,-palmo)*r, pol=r*1.62; // an: mm dal centro del dorso
    float cap=(2.52-s)*24.; cuoio=max(smoothstep(pol-.2,pol+.2,an),smoothstep(.2,-.2,cap)); float soff=smoothstep(r*.98-.15,r*.98+.15,an)*(1.-cuoio); c=mix(c,scuroC*1.5,soff);
    CUCI(an-pol,s*26.) if(an<pol) CUCI(cap,an) if(s<2.52) CUCI(an-r*.98,s*26.)
    if(w>.5&&s<2.5){ float sopra=smoothstep(r*1.2,r*.8,an), el=sopra*smoothstep(4.6,3.6,abs(m)); ril+=el*.00042*cos(m*2.9); ombraC+=el*.28*(.5-.5*cos(m*2.9)); // soffietto elastico sulla nocca
      float ch=smoothstep(6.,65.,vGOP.z), sotto=smoothstep(r*1.1,r*1.7,an), pg=(monte(m,.8)+.75*monte(m-3.2+.4*vCu.w,.7)+.75*monte(m+3.2-.4*vCu.w,.7))*sotto*(.35+1.1*ch); ril-=.0008*pg; ombraC+=.42*pg; }
    ril+=.0005*(nubeN(vPz*150.)-.5)*(1.-cuoio)+.0004*(nubeN(vPz*vec3(230.,120.,230.)+3.)-.5)*cuoio;
  } else if(t==1){ float d=(palmo-.12)*9.; cuoio=smoothstep(-.05,.05,palmo-.12); CUCI(d,u)
    if(cuoio>.5){ float te=min(min(tratto(vec2(u,v),vec2(84,26),vec2(66,11)),tratto(vec2(u,v),vec2(66,11),vec2(44,3))),tratto(vec2(u,v),vec2(44,3),vec2(18,6))); CUCI(te,u) float rin=tratto(vec2(u,v),vec2(80,14),vec2(72,-32))-9.; c=c; CUCI(rin,v) if(rin<0.) ril+=.00022*(sin(u*2.4+v*2.4)*sin(u*2.4-v*2.4))*vic; ril-=.0006*monte(u-88.+.12*v,1.)*.6+.0005*monte(u-52.+.35*v+4.*nubeN(vPz*60.),1.4); }
    else { float f1=u-74., f2=u-27.; CUCI(f1,v) CUCI(f2,v) float fa=abs(u-50.5-.10*(v+10.)); float lato_=step(v,25.), banda=step(fa,6.)*lato_; c=mix(c,uAccento,banda); if(v<25.) CUCI(fa-6.,v) if(u>27.&&u<74.) CUCI(v-25.,u) if(u>74.||u<27.) c=mix(c,scuroC*1.4,.88);
      vec2 p=vec2(-(v+10.),u-50.5-.10*(v+10.)); p=vec2(p.x,p.y); float mo=min(abs(p.y+3.2-max(0.,6.4-abs(p.x+2.2)*1.25)),abs(p.y+3.2-max(0.,4.-abs(p.x-3.4)*1.15))); float se=step(abs(p.x),9.)*riga(mo,.42); c=mix(c,vec3(.93),se*.95); ril+=.0002*se; // due cime ricamate
      ril+=.0009*(nubeN(vPz*vec3(60.,60.,110.))-.5); }
  } else if(t==9){ gomma=1.; float a=vCu.z*3.74+.12, g=abs(fract(a)-.5); c=vec3(.022,.024,.028); float bo=min(vCu.y,1.-vCu.y); c=mix(c,uAccento,smoothstep(.035,.02,abs(bo-.19))*step(.08,.5-g)); ril-=.0007*smoothstep(.06,.0,.5-g); ombraC+=.5*smoothstep(.07,.0,.5-g); ril-=.0004*monte((bo-.19)*20.,.5); }
  else if(t==10){ // manicotto: stoffa trapuntata a teli
    float a=vCu.w, d=abs(fract(a*4.+.125)-.5)*62.; CUCI(d-31.+31.*step(d,-1.),vCu.y) float te=fract(a*4.+.125); CUCI((min(te,1.-te))*78.,vCu.y) CUCI(vCu.y-46.,a*360.) if(vCu.y>46.) c=mix(c,scuroC*1.6,.9); ril+=.0011*(nubeN(vec3(a*34.,vCu.y*.16,2.))-.5)*smoothstep(26.,34.,vCu.y); }
  else if(t==11){ c=scuroC*1.1; float ne=vCu.w*360.; ril+=.00022*sin(ne*3.1)*vic; ombraC+=.2*(.5-.5*sin(ne*3.1))*vic; } // fettuccia
  else if(t==12){ c=uAccento; gomma=1.; } else if(t==13){ c=scuroC; gomma=1.; } else if(t==14) { c=scuroC*.8; ril+=.0004*sin(vCu.w*760.); ombraC+=.3*(.5-.5*sin(vCu.w*760.)); } else if(t==0) c=scuroC;
  if(t<=6&&t>0){ float bs=(vCu.x-.5)*3.; CUCI(bs*(1.-smoothstep(.9,1.2,abs(bs)))+9.*step(1.2,abs(bs)),v*3.) }
  // trame: softshell a spina, grana del cuoio
  c=mix(c,scuroC*1.35,cuoio); float grana_=0.;
  #ifndef LEGGERA
  if(vic>0.&&gomma<.5){ vec2 z=q*vec2(1900.,1900.); float te=sin(z.x+z.y)*sin((z.x-z.y)*.5); float ce=cuoio>.5?celle(q*900.):.5; ril+=vic*mix(.000045*te,.00009*smoothstep(0.,.35,ce),cuoio); c*=1.+vic*mix(.13*te,-.22*(1.-smoothstep(0.,.3,ce)),cuoio); }
  #endif
  float lisa=smoothstep(.52,.8,nubeN(vPz*85.)); c*=mix(1.,1.+.35*lisa,cuoio*.7); c=mix(c,b*2.2+.12,punto*.85); c*=1.-min(.8,ombraC); c*=mix(.42,1.,vGOP.y); diffuseColor.rgb=c; lisoG=lisa; }
`
/** Il guanto da sci sul materiale delle mani dello sciatore (lo stesso che si accende quando sono da correggere). */
export function stoffa(m, neve, accento = 0xf2601d) {
  m.userData.colore ??= m.color.getHex(); m.vertexColors = false; m.side = THREE.DoubleSide
  return innevabile(m, neve, function stoffaGuanto(q) {
    vertici(q); q.uniforms.uAccento = { value: new THREE.Color(accento) }; cambia(q, [['#include <common>', '#include <common>\n' + COMUNE + 'uniform vec3 uAccento; float lisoG;\n'], ['#include <color_fragment>', GUANTO], ['#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=gomma>.5?.42:mix(.86,.56-.16*lisoG,cuoio);'], ['#include <normal_fragment_maps>', RILIEVO],
      ['#include <opaque_fragment>', `{ float cielo=dot(normal,vec3(viewMatrix[1].x,viewMatrix[1].y,viewMatrix[1].z)), vis=max(0.,dot(normal,normalize(vViewPosition)));
      outgoingLight*=(.8+.45*smoothstep(-.6,.7,cielo)); outgoingLight+=diffuseColor.rgb*(.05+.12*vis)+(diffuseColor.rgb*.5+.02)*vec3(.45,.64,1.)*pow(1.-vis,3.)*smoothstep(-.3,.6,cielo)*(1.-gomma); }
#include <opaque_fragment>`]])
  })
}
