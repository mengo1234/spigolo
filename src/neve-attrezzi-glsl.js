// La neve sugli attrezzi dentro il materiale comune (attrezzi-materia.js): che zona è questo punto, quanto è coperto, com'è fatta la neve.
// uPezzoN: 0 come prima (uNeve per tutto) · 1 sci con la punta a −z · 2 sci con la punta a +z (gente) · 3 tavola · 4 attacco da tavola · 5 scarpone · 6 tavola della gente · 7 bastoncino.
// uPiede: 0 sinistro, 1 destro, −1 lo dice il numero della copia (chi scia intorno ha due sci in un disegno solo).
import * as THREE from 'three'
const v4 = (n) => ({ value: Array.from({ length: n }, () => new THREE.Vector4()) })
export const uniformiNeve = (pezzo = 0, piede = 0) => ({ uZone: v4(4), uStatoN: v4(2), uPezzoN: { value: pezzo }, uPiede: { value: piede } })

export const GRUMI = /* glsl */`
  float casoG(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5); }
  float grumoN(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0.,1.); return mix(mix(mix(casoG(i),casoG(i+e.yxx),f.x),mix(casoG(i+e.xyx),casoG(i+e.yyx),f.x),f.y),mix(mix(casoG(i+e.xxy),casoG(i+e.yxy),f.x),mix(casoG(i+e.xyy),casoG(i+e.yyy),f.x),f.y),f.z); }
  float sogliaN(float k, float su){ return 1.02-.86*k-.34*smoothstep(.05,.75,su)*smoothstep(0.,.3,k)+.34*(1.-smoothstep(-.1,.45,su))+.20*smoothstep(.2,.42,k)*(1.-smoothstep(.45,1.,k))*smoothstep(.05,.75,su); } // sui fianchi dritti scivola via: resta a chiazze`

export const VERTICE = /* glsl */`
  uniform vec4 uZone[4], uStatoN[2]; uniform float uPiede, uPezzoN; varying vec4 vNz;
  ${GRUMI}
  /** Quanta neve c'è qui, 0..1. */
  float zonaN(vec3 o, vec3 n, int pz, int i){
    vec4 A=uZone[i*2], B=uZone[i*2+1]; float q=0.;
    if(pz==1||pz==2){ float s=pz==1?-o.z:o.z, x=pz==1?o.x:-o.x;
      float sp=smoothstep(.48,.74,s), pu=smoothstep(.08,.15,s)*(1.-smoothstep(.24,.32,s)), ta=smoothstep(-.09,-.15,s)*(1.-smoothstep(-.31,-.39,s)), da=smoothstep(.24,.32,s)*(1.-sp), di=smoothstep(-.31,-.39,s), me=max(0.,1.-sp-pu-ta-da-di);
      q=A.x*sp+A.y*da+A.z*pu+A.w*ta+B.x*di+.6*(A.z+A.w)*.5*me; q*=1.+.6*uStatoN[i].x*clamp(x/.045,-1.,1.); }
    else if(pz==3||pz==6){ float s=pz==3?-o.z:o.z, x=pz==3?o.x:-o.x; vec4 C=(uZone[0]+uZone[2])*.5, D=(uZone[1]+uZone[3])*.5; float no=smoothstep(.36,.52,s), ta=smoothstep(-.36,-.52,s), fr=1.-smoothstep(.10,.19,abs(s)), at=max(0.,1.-no-ta-fr);
      q=C.x*no+D.x*ta+C.y*fr+C.z*at; if(pz==6&&o.y>.10) q=C.w; q*=1.+.5*(uStatoN[0].x+uStatoN[1].x)*.5*clamp(x/.12,-1.,1.); }
    else if(pz==4) q=mix(A.z,A.w,smoothstep(.10,.15,o.y));
    else if(pz==5){ q=B.z*(1.-.62*smoothstep(.10,.34,o.y))*(1.+.35*uStatoN[i].x*clamp(o.x/.05,-1.,1.)); q=mix(q,B.y,smoothstep(.034,.016,o.y)*smoothstep(.2,-.4,n.y)); q=max(q,.8*B.y*smoothstep(.05,.02,o.y)); }
    else if(pz==7) q=B.w*smoothstep(-.96,-1.0,o.y)*(1.-smoothstep(-1.055,-1.075,o.y));
    if(pz<4||pz==6) q*=mix(.52+.80*grumoN(o*vec3(13.,9.,7.5)+float(i)*4.),1.,smoothstep(.30,1.,q)); // il vento la lascia a lingue lunghe, non un velo uguale
    return clamp(q,0.,1.);
  }`
export const POSTO = /* glsl */`
  { int pzN=int(uPezzoN+.5); vNz=vec4(0.); if(pzN>0){ int iN=uPiede<-.5?min(gl_InstanceID,1):int(uPiede+.5); float qN=zonaN(position,normal,pzN,iN); vNz=vec4(qN,uStatoN[iN].yzw);
    if(pzN>=4&&pzN!=6&&qN>.05&&strato.x!=2.&&strato.x!=3.){ // grumi veri su cinghie, scarponi e rotelle: la superficie si alza
      vec3 o=position*31.; float g=.5*grumoN(o)+.3*grumoN(o*2.42+5.)+.2*grumoN(o*6.1+9.), c=smoothstep(-.03,.22,g-sogliaN(qN,normal.y)); transformed+=normal*c*(.0012+.0062*qN*(.55+.9*(g-.3)))*(.45+.55*smoothstep(-.4,.7,normal.y)); } } }`

/** Nel colore, dopo che si sa di che cosa è fatto il pezzo. */
export const COLORE = /* glsl */`
  if(uPezzoN>.5&&cosa!=2&&cosa!=3){ float qN=vNz.x*(1.+.45*aderisce), crosta=vNz.y, umida=vNz.z, bagnata=vNz.w; if(cosa==1) qN*=.18; else if(int(uPezzoN+.5)==5&&cosa!=8&&cosa!=9) qN*=.84; /* il guscio liscio ne tiene meno di stoffa e cuoio */
    vec3 tN=mix(mix(vec3(.84,.885,.955),vec3(.67,.735,.82),umida*.75),vec3(.60,.70,.79),crosta*.8);
    #ifndef LEGGERA
    float px=length(fwidth(vO)), su=vNo.y; vec3 o=vO*31.; float g2=.5, g3=.5, g=.5, n=0.;
    if(px<.02&&qN>.004){ float fine=1.-smoothstep(.0006,.003,px); g2=grumoN(o*2.42+5.); g3=mix(.5,grumoN(o*6.1+9.),1.-smoothstep(.002,.008,px)); float g4=mix(.5,grumoN(o*23.+3.),fine); g=.5*grumoN(o)+.3*g2+.2*g3+.09*(g4-.5); float so=sogliaN(min(qN,1.),su); n=smoothstep(-.012-px*6.,.02+px*6.,g-so); 
      float orlo=n*(1.-smoothstep(.03,.13,g-so)); // il bordo è più sottile: si intravede sotto e fa un filo d'ombra
      tN*=1.-.16*orlo*fine; gPende=mix(gPende,vec2(g2-.5,g3-.5)*(.9-.5*crosta)+vec2(g4-.5,g3-g4)*.5*fine,n*vic); tN*=.93+.10*g2+.08*(g4-.5)*fine; }
    float media=smoothstep(.03,.95,qN+.24*smoothstep(.05,.75,su)*smoothstep(0.,.3,qN))*mix(.28,1.,smoothstep(-.1,.45,su)); n=mix(n,media,smoothstep(.004,.018,px));
    if(vic>0.&&bagnata+umida*qN>.02){ // si scioglie: velo d'acqua attorno alle chiazze, e gocce
      float bg=max(bagnata*smoothstep(.2,.55,us.g+.25*bagnata),umida*qN*smoothstep(.10,.0,abs(g-.45)))*(1.-n)*vic, h1; vec2 gc=p*190., gi=floor(gc); h1=fract(sin(dot(gi,vec2(127.1,311.7)))*43758.5453); float h2=fract(h1*57.31), r=.10+.32*h2*h2; vec2 gd=fract(gc)-.5-(vec2(h2,fract(h1*91.7))-.5)*(.9-2.*r)*.9;
      float gg=(1.-smoothstep(r*.82,r,length(gd)))*step(h1,(bagnata*.62+bg*.3)*smoothstep(-.3,.6,su))*(1.-n)*(1.-smoothstep(.25,.7,max(fwidth(gc.x),fwidth(gc.y))));
      base*=1.-.28*bg; gRuv=mix(gRuv,.15,bg); gSma=max(gSma,bg); gPende+=gd/r*.75*gg; base=mix(base,base*.78+.03,gg); gRuv=mix(gRuv,.06,gg); gSma=max(gSma,gg); gMet*=1.-gg; }
    #else
    float n=smoothstep(.03,.95,qN)*smoothstep(-.2,.7,vNo.y);
    #endif
    base=mix(base,tN,n); gRuv=mix(gRuv,mix(mix(.92,.5,umida),.24,crosta),n); gMet*=1.-n; gSma=mix(gSma,max(.75*crosta,.3*umida),n); gNeve=n; }`
