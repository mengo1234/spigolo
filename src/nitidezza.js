// L'ingrandimento di qualità: la montagna si disegna a due terzi della finezza e l'immagine si ricostruisce intera. Va su ogni scheda, dentro il browser.
// Tre idee insieme. 1: a ogni fotogramma la camera si sposta di una frazione di punto e i dettagli si sommano nel tempo, riportando ogni punto dov'era prima (profondità + camera).
// 2: dove il passato non vale più (chi passa, neve che vola) si ricostruiscono i bordi dal solo fotogramma. 3: alla fine un filo di nitidezza.
//
// I passi 2 e 3 seguono EASU e RCAS di FidelityFX Super Resolution 1:
// Copyright (c) 2021 Advanced Micro Devices, Inc. All rights reserved. Licenza MIT:
// Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice
// and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF
// ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
// EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
// ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
import * as THREE from 'three'
import { PASSI_CORPO, PassiCorpo } from './passi-corpo.js'
import { NUMERI, PassiAltri } from './passi-altri.js'
import { GUARDA, MANOPOLE, PRIMO, SECONDO } from './rete-nitidezza.js'

const VERTICE = 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }'
const u = (value) => ({ value }), V2 = () => u(new THREE.Vector2())
const SVELTE = '#undef texture2D\n#define texture2D(t,p) textureLod(t,p,0.)\n' // carte senza mipmap: con texture2D il compilatore di Direct3D esegue anche i rami spenti, perché gli servono le derivate
const passata = (uniforms, defines, fragmentShader, vertexShader = VERTICE, o) => { const m = new THREE.ShaderMaterial({ uniforms, defines, vertexShader, fragmentShader: SVELTE + (vertexShader === VERTICE ? 'varying vec2 v;\n' : '') + fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, ...o }); m.userData.insieme = [0, 0]; return m }

/** I bordi: dodici punti attorno, si trova la direzione del bordo e si allunga il filtro lungo di lui. */
const BORDI = /* glsl */`uniform sampler2D tDa; uniform vec2 uIn;
  vec3 T(vec2 p){ return texelFetch(tDa,ivec2(clamp(p,vec2(0.),uIn-1.)),0).rgb; }
  float L(vec3 c){ return c.g+.5*(c.r+c.b); }
  void lato(inout vec2 dir,inout float len,float w,float A,float B,float C,float D,float E){
    float dc=D-C, cb=C-B, x=D-B, l=clamp(abs(x)/max(max(abs(dc),abs(cb)),1e-5),0.,1.); dir.x+=x*w; len+=l*l*w;
    float ec=E-C, ca=C-A, y=E-A; l=clamp(abs(y)/max(max(abs(ec),abs(ca)),1e-5),0.,1.); dir.y+=y*w; len+=l*l*w; }
  void goccia(inout vec3 aC,inout float aW,vec2 o,vec2 dir,vec2 len,float lob,float clp,vec3 c){
    vec2 q=vec2(o.x*dir.x+o.y*dir.y,o.y*dir.x-o.x*dir.y)*len; float d2=min(dot(q,q),clp), b=.4*d2-1., a=lob*d2-1.; b*=b; a*=a; b=1.5625*b-.5625; float w=b*a; aC+=c*w; aW+=w; }
  vec3 b_,c_,e_,f_,g_,h_,i_,j_,k_,l_,n_,o_; vec2 pp;
  vec3 bordi(vec2 dove){ vec2 p=dove-.5, fp=floor(p); pp=p-fp;
    b_=T(fp+vec2(0.,-1.)); c_=T(fp+vec2(1.,-1.)); e_=T(fp+vec2(-1.,0.)); f_=T(fp); g_=T(fp+vec2(1.,0.)); h_=T(fp+vec2(2.,0.));
    i_=T(fp+vec2(-1.,1.)); j_=T(fp+vec2(0.,1.)); k_=T(fp+vec2(1.,1.)); l_=T(fp+vec2(2.,1.)); n_=T(fp+vec2(0.,2.)); o_=T(fp+vec2(1.,2.));
    float bL=L(b_),cL=L(c_),eL=L(e_),fL=L(f_),gL=L(g_),hL=L(h_),iL=L(i_),jL=L(j_),kL=L(k_),lL=L(l_),nL=L(n_),oL=L(o_);
    vec2 dir=vec2(0.); float len=0.;
    lato(dir,len,(1.-pp.x)*(1.-pp.y),bL,eL,fL,gL,jL); lato(dir,len,pp.x*(1.-pp.y),cL,fL,gL,hL,kL); lato(dir,len,(1.-pp.x)*pp.y,fL,iL,jL,kL,nL); lato(dir,len,pp.x*pp.y,gL,jL,kL,lL,oL);
    float r=dot(dir,dir); if(r<1./32768.) dir=vec2(1.,0.); else dir*=inversesqrt(r);
    len*=.5; len*=len; float s=dot(dir,dir)/max(abs(dir.x),abs(dir.y)); vec2 len2=vec2(1.+(s-1.)*len,1.-.5*len); float lob=.5-.29*len, clp=1./lob; vec3 aC=vec3(0.); float aW=0.;
    goccia(aC,aW,vec2(0.,-1.)-pp,dir,len2,lob,clp,b_); goccia(aC,aW,vec2(1.,-1.)-pp,dir,len2,lob,clp,c_); goccia(aC,aW,vec2(-1.,1.)-pp,dir,len2,lob,clp,i_); goccia(aC,aW,vec2(0.,1.)-pp,dir,len2,lob,clp,j_);
    goccia(aC,aW,-pp,dir,len2,lob,clp,f_); goccia(aC,aW,vec2(-1.,0.)-pp,dir,len2,lob,clp,e_); goccia(aC,aW,vec2(1.,1.)-pp,dir,len2,lob,clp,k_); goccia(aC,aW,vec2(2.,1.)-pp,dir,len2,lob,clp,l_);
    goccia(aC,aW,vec2(2.,0.)-pp,dir,len2,lob,clp,h_); goccia(aC,aW,vec2(1.,0.)-pp,dir,len2,lob,clp,g_); goccia(aC,aW,vec2(1.,2.)-pp,dir,len2,lob,clp,o_); goccia(aC,aW,vec2(0.,2.)-pp,dir,len2,lob,clp,n_);
    return clamp(aC/aW,min(min(f_,g_),min(j_,k_)),max(max(f_,g_),max(j_,k_))); }`

const SCELTE = { STRETTO: 1.35, GOCCIA: 1.9, PENA: 1.2, MINIMO: 0.045, FIDO: 1.8, TETTO: 14, SOGLIA: 0.1 }, numeri = (o) => Object.entries(o).map(([k, v]) => `#ifndef ${k}\n#define ${k} ${Number.isInteger(v) ? v + '.' : v}\n#endif\n`).join('')
// ───── i passi: per ogni punto disegnato, da dove viene. Prima su un foglio le cose che si muovono da sole (scatole di passi-altri.js, poi il corpo di chi scia), poi tutto insieme con la camera
const LENTE = /* glsl */`uniform highp sampler2D tFondo; uniform vec2 uIn,uSposta; uniform vec4 uLente;
  float Z(ivec2 p){ return texelFetch(tFondo,clamp(p,ivec2(0),ivec2(uIn)-1),0).r; }
  float metri(float z){ return uLente.x*uLente.y/(uLente.y-z*(uLente.y-uLente.x)); }
  vec3 occhio(vec2 u,float m){ return vec3((u*2.-1.)*uLente.zw*m,-m); }`
const SCATOLE_V = /* glsl */`attribute vec4 c0,c1,c2,a0,a1,a2,b0,b1,b2; attribute float chi; flat varying vec4 A0,A1,A2,B0,B1,B2; flat varying float suo;
  void main(){ vec4 p=vec4(position,1.); gl_Position=vec4(dot(c0,p),dot(c1,p),0.,dot(c2,p)); A0=a0; A1=a1; A2=a2; B0=b0; B1=b1; B2=b2; suo=chi; }`
const SCATOLE = /* glsl */`${LENTE} flat varying vec4 A0,A1,A2,B0,B1,B2; flat varying float suo;
  void main(){ float z=Z(ivec2(gl_FragCoord.xy)); if(z>=1.) discard; vec2 u=(gl_FragCoord.xy-uSposta)/uIn; vec4 p=vec4(occhio(u,metri(z)),1.); vec3 q=abs(vec3(dot(A0,p),dot(A1,p),dot(A2,p))); if(max(q.x,max(q.y,q.z))>1.) discard;
    float w=dot(B2,p); if(w<.05) discard; gl_FragColor=vec4(vec2(dot(B0,p),dot(B1,p))/w*.5+.5-u,w,suo); }`
const CORPO_V = 'uniform vec4 uDove; void main(){ gl_Position=vec4(mix(uDove.xy,uDove.zw,position.xy),0.,1.); }'
const CORPO = /* glsl */`${LENTE} ${PASSI_CORPO} uniform mat4 uPrimaDa; uniform vec4 uTu,uPassoTu; uniform vec3 uSu;
  void main(){ float z=Z(ivec2(gl_FragCoord.xy)); if(z>=1.) discard; float m=metri(z); vec2 u=(gl_FragCoord.xy-uSposta)/uIn; vec3 vedo=occhio(u,m), d=vedo-uTu.xyz; float alto=dot(d,uSu);
    if(alto>2.6 || length(d-uSu*alto)>2.1) discard; vec4 p; // chi scia: quello che sta sopra la neve, attorno ai suoi piedi
    if(uParti>0){ if(!delCorpo(vedo,p)) discard; } else { if(alto<.06 || length(d-uSu*alto)>1.7) discard; p=uPrimaDa*vec4(u*2.-1.,z*2.-1.,1.)*m-uPassoTu; } // ogni parte del corpo col suo passo; senza ossa, tutto insieme
    if(p.w<.05) discard; gl_FragColor=vec4(p.xy/p.w*.5+.5-u,p.w,1.); }`
/** xy: di quanto si era spostato; z: a che distanza sta; w: di chi è (0 la montagna, 1 chi scia, 2… gli altri) più quanto è appena venuto fuori da dietro qualcosa. */
const PASSI = /* glsl */`${numeri(SCELTE)}${LENTE} uniform highp sampler2D tMossi,tPassiPrima; uniform mat4 uPrimaDa; uniform vec2 uSpostaPrima; uniform float uMossi,uVale;
  void main(){ ivec2 p=ivec2(gl_FragCoord.xy), q=p; float z=Z(p), zc=z, giu=z; // la cosa più vicina lì attorno: così i bordi si muovono con chi sta davanti
    for(int i=0;i<9;i++){ if(i==4) continue; ivec2 o=p+ivec2(i%3-1,i/3-1); float t=Z(o); if(t<z){ z=t; q=o; } giu=max(giu,t); }
    float mc=metri(zc), m=metri(z); if(mc-m<SOGLIA*m){ m=mc; z=zc; q=p; } // …ma solo se è un bordo vero: su un pendio o fra gli aghi prendere sempre il più vicino fa scivolare indietro il passato
    vec2 u=(vec2(q)+.5-uSposta)/uIn; vec4 e=uPrimaDa*vec4(u*2.-1.,z*2.-1.,1.); vec2 passo=e.xy/e.w*.5+.5-u; float prima=e.w*m, chi=0.;
    if(uMossi>0.){ vec4 s=texelFetch(tMossi,clamp(q,ivec2(0),ivec2(uIn)-1),0); if(s.a>.5){ passo=s.xy; prima=s.z; chi=s.a; } }
    float via=0.; if(uVale>0.){ // quello che c'era lì stava più vicino, tutto attorno: è lo sfondo che si scopre
      vec2 k=(gl_FragCoord.xy-uSposta+passo*uIn+uSpostaPrima)-.5; ivec2 f=ivec2(floor(k)), M=ivec2(uIn)-1; float lontano=0., altri=1.;
      for(int i=0;i<4;i++){ vec4 s=texelFetch(tPassiPrima,clamp(f+ivec2(i&1,i>>1),ivec2(0),M),0); lontano=max(lontano,s.z); float c=floor(s.a); altri*=c>.5 && c!=chi?1.:0.; }
      float largo=.03+min(.2,(metri(giu)-m)/m*.5); via=max(smoothstep(largo,largo*2.,(prima-lontano)/prima),altri); }
    gl_FragColor=vec4(passo,m,chi+via*.875); }`

const TEMPO = /* glsl */`${numeri(SCELTE)}${BORDI}
  uniform highp sampler2D tPassi; uniform sampler2D tPrima; uniform vec2 uOut,uSposta; uniform mat4 uPrimaDa; uniform vec4 uLente; uniform float uVale;
  #ifdef RETE
  uniform sampler2D tManopole; uniform vec4 uFiltro; uniform vec2 uPiena; ${MANOPOLE}
  #endif
  vec3 y(vec3 c){ return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25))); }
  vec3 rgb(vec3 c){ float t=c.x-c.z; return vec3(t+c.y,c.x+c.z,t-c.y); }
  vec4 passato(vec2 p){ // Cubica in cinque letture. A mezzo pixel il filtro si riapplica a ogni giro.
    #ifdef RETE
    float k=uFiltro.x;
    #else
    const float k=.5; // Catmull-Rom
    #endif
    vec2 s=p*uOut, c=floor(s-.5)+.5, f=s-c, w0=f*(-k+f*(2.*k-k*f)), w1=1.+f*f*(k-3.+(2.-k)*f), w2=f*(k+f*(3.-2.*k+(k-2.)*f)), w3=f*f*(-k+k*f), w=w1+w2, q=(c+w2/w)/uOut, a=(c-1.)/uOut, b=(c+2.)/uOut;
    float k0=w.x*w0.y,k1=w0.x*w.y,k2=w.x*w.y,k3=w3.x*w.y,k4=w.x*w3.y;
    vec4 t=texture2D(tPrima,vec2(q.x,a.y))*k0+texture2D(tPrima,vec2(a.x,q.y))*k1+texture2D(tPrima,q)*k2+texture2D(tPrima,vec2(b.x,q.y))*k3+texture2D(tPrima,vec2(q.x,b.y))*k4; return max(t/(k0+k1+k2+k3+k4),0.); }
  float fuori(vec3 c,vec3 m,vec3 s){ vec3 d=abs(c-m)/s; return max(d.x,max(d.y,d.z)); }
  void main(){
    vec2 dove=v*uIn+uSposta; vec3 solo=bordi(dove);
    #ifdef RETE
    vec4 manopola=manopole(tManopole,dove/uPiena); float stretto=manopola.x, nuovo=manopola.y, concentrazione=GOCCIA+uFiltro.y; // le decide la rete, punto per punto
    #else
    float stretto=STRETTO, nuovo=1., concentrazione=GOCCIA;
    #endif
    // che colori ci sono qui attorno, adesso
    vec3 m=vec3(0.),q=vec3(0.),t; float tot=0.;
    #define SOMMA(c,k) t=y(c); m+=t*k; q+=t*t*k; tot+=k;
    SOMMA(f_,2.) SOMMA(g_,2.) SOMMA(j_,2.) SOMMA(k_,2.) SOMMA(b_,1.) SOMMA(c_,1.) SOMMA(e_,1.) SOMMA(h_,1.) SOMMA(i_,1.) SOMMA(l_,1.) SOMMA(n_,1.) SOMMA(o_,1.)
    m/=tot; vec3 s=sqrt(max(q/tot-m*m,0.))*stretto+.004;
    // il campione di questo giro, stretto attorno al punto: conta tanto se cade vicino, poco se cade lontano
    vec2 r=uOut/uIn; vec4 D=vec4(dot(pp*r,pp*r),dot((pp-vec2(1.,0.))*r,(pp-vec2(1.,0.))*r),dot((pp-vec2(0.,1.))*r,(pp-vec2(0.,1.))*r),dot((pp-1.)*r,(pp-1.)*r)), W=exp(-concentrazione*D);
    float peso=W.x+W.y+W.z+W.w; vec3 qui=(f_*W.x+g_*W.y+j_*W.z+k_*W.w)/max(peso,1e-4); peso=min(peso,1.);
    // dov'era
    vec4 P=texelFetch(tPassi,ivec2(clamp(floor(dove),vec2(0.),uIn-1.)),0); float via=fract(P.a)/.875; vec2 era; float davanti=1.;
    if(P.a<1.){ float z=(uLente.y-uLente.x*uLente.y/P.z)/(uLente.y-uLente.x); vec4 e=uPrimaDa*vec4(v*2.-1.,z*2.-1.,1.); era=e.xy/e.w*.5+.5; davanti=step(0.,e.w); } else era=v+P.xy;
    float vale=uVale*davanti*step(0.,min(min(era.x,era.y),min(1.-era.x,1.-era.y)));
    vec4 h=passato(era); float f=fuori(y(h.rgb),m,s), n=texelFetch(tPrima,clamp(ivec2(era*uOut),ivec2(0),ivec2(uOut)-1),0).a*vale;
    n*=1.-.92*via; // appena scoperto: riparte da capo, senza aloni
    vec3 c=y(h.rgb), tenuto=rgb(m+(c-m)/max(1.,f)); n*=1./(1.+max(0.,f-1.)*PENA); // più il passato stona, meno pesa
    float a=min(max(peso/(n+peso+1e-4),MINIMO*peso)*nuovo,1.); vec3 somma=mix(tenuto,qui,a);
    #ifdef RETE
    float fido=clamp((n-.3)/manopola.z,0.,1.); fido*=fido*(3.-2.*fido);
    #else
    float fido=smoothstep(.3,FIDO,n);
    #endif
    gl_FragColor=vec4(mix(solo,somma,fido),min(n+max(peso,.35),TETTO));
  }`

const FILO = /* glsl */`uniform sampler2D tDa; uniform vec2 uOut; uniform float uForza,uRecupero,uTratto;
  #ifdef RETE
  uniform sampler2D tManopole; uniform vec4 uFiltro; uniform vec2 uIn,uSposta,uPiena; ${MANOPOLE}
  #endif
  void main(){ float forza=uForza;
    #ifdef RETE
    forza*=manopole(tManopole,(v*uIn+uSposta)/uPiena).w;
    #endif
    ivec2 p=ivec2(gl_FragCoord.xy), M=ivec2(uOut)-1;
    #define P(x,y) texelFetch(tDa,clamp(p+ivec2(x,y),ivec2(0),M),0).rgb
    vec3 e=P(0,0), b=P(0,-1), d=P(-1,0), f=P(1,0), h=P(0,1), mn=min(min(b,d),min(f,h)), mx=max(max(b,d),max(f,h));
    vec3 a=min(mn,e)/(4.*max(mx,1e-4)), g=(1.-max(mx,e))/min(4.*mn-4.,-1e-4), l=max(-a,g); float k=max(-.1875,min(max(l.r,max(l.g,l.b)),0.))*forza;
    const vec3 Y=vec3(.25,.5,.25); float B=dot(b,Y), D=dot(d,Y), F=dot(f,Y), H=dot(h,Y), E=dot(e,Y);
    #ifdef RETE
    k*=1.-float(PUNTINI)*clamp(abs((B+D+F+H)*.25-E)/(max(max(max(B,D),max(F,H)),E)-min(min(min(B,D),min(F,H)),E)+.01),0.,1.); // i puntini isolati (un rametto, un cristallo) non si incidono: se no diventano chiodi
    #endif
    // Forte poteva portare k sotto -1/4 e invertire il contrasto.
    k=max(k,-.1875);
    vec3 netto=clamp((k*(b+d+f+h)+e)/(4.*k+1.),0.,1.);
    // Un lato netto di un segno non deve disegnare una seconda riga
    // all’esterno. Il centro di un filo isolato ha gradiente nullo.
    float tratto=uTratto*min(1.,abs(abs(F-D)-abs(H-B))*12.);
    #ifdef RETE
    vec2 bordo=uFiltro.zw;
    #else
    const vec2 bordo=vec2(.65,.8);
    #endif
    netto=mix(netto,clamp(netto,min(mn,e),max(mx,e)),bordo.x*tratto);
    // Recupera la pendenza dei bordi morbidi senza creare un contorno
    // oltre gli estremi locali. Un punto già isolato rimane invariato.
    vec3 spazio=max(min(mx-netto,netto-mn),vec3(0.));
    vec3 correzione=(e-.25*(b+d+f+h))*uRecupero*(1.+bordo.y*tratto);
    gl_FragColor=vec4(netto+clamp(correzione,-spazio,spazio),1.); }`

const NIENTE = new Float32Array(4)
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r }

export class Nitidezza {
  constructor(r) {
    this.prima62 = false
    this.r = r; this.pronta = false; this.filo = 1; /* quanto incidere, dalle impostazioni */ this.i = 0; this.vale = false; this.w = this.h = this.W = this.H = 0
    this.tela = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), null); this.tela.frustumCulled = false
    this.scena = new THREE.Scene(); this.scena.add(this.tela); this.occhio = new THREE.Camera(); this.mezzi = !!r.getContext().getExtension('EXT_color_buffer_float') || !!r.getContext().getExtension('EXT_color_buffer_half_float')
    const da = u(null), uIn = V2(), uOut = V2(), tFondo = u(null), uSposta = V2(), uPrimaDa = u(new THREE.Matrix4()), uLente = u(new THREE.Vector4()), uVale = u(0), lente = { tFondo, uIn, uSposta, uLente }; this.passi = new PassiCorpo(); this.altri = new PassiAltri()
    this.mSolo = passata({ tDa: da, uIn }, {}, `${BORDI} void main(){ gl_FragColor=vec4(bordi(v*uIn),1.); }`)
    this.mTempo = passata({ tDa: da, uIn, uOut, uSposta, uPrimaDa, uLente, uVale, tPassi: u(null), tPrima: u(null), tManopole: u(null), uFiltro: u(new THREE.Vector4(.5, 0, 0, 0)), uPiena: V2() }, { RETE: 1 }, TEMPO); this.mTempoNativo = passata(this.mTempo.uniforms, {}, TEMPO)
    const TRE = { glslVersion: THREE.GLSL3 }, tA = u(null), tB = u(null), uRete = V2(), uPiena = this.mTempo.uniforms.uPiena; this.mGuarda = passata({ tDa: da, tPrima: this.mTempo.uniforms.tPrima, tPassi: this.mTempo.uniforms.tPassi, uIn, uSposta, uPrimaDa, uLente, uVale }, {}, GUARDA, VERTICE, TRE); this.mPrimo = PRIMO && passata({ tA, tB, uIn: uRete }, {}, PRIMO, VERTICE, TRE); this.mSecondo = passata({ tA, tB, uIn: uRete }, {}, SECONDO, VERTICE, TRE)
    this.mPassi = passata({ ...lente, uPrimaDa, uVale, tMossi: u(null), tPassiPrima: u(null), uSpostaPrima: V2(), uMossi: u(0) }, {}, PASSI)
    this.mCorpo = passata({ ...lente, uPrimaDa, uDove: u(new THREE.Vector4()), uTu: u(new THREE.Vector4()), uPassoTu: u(new THREE.Vector4()), uSu: u(new THREE.Vector3()), uParteA: u(this.passi.a), uParteB: u(this.passi.b), uParteM: u(this.passi.m), uParti: u(0) }, {}, CORPO, CORPO_V, { side: THREE.DoubleSide })
    this.mScatole = passata({ ...lente }, {}, SCATOLE, SCATOLE_V, { side: THREE.BackSide }) // le facce di dietro: valgono anche con l'occhio dentro la scatola
    const g = new THREE.InstancedBufferGeometry(), cubo = new THREE.BoxGeometry(2, 2, 2), D = this.scatole = new THREE.InstancedInterleavedBuffer(this.altri.dati, NUMERI).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', cubo.attributes.position); g.setIndex(cubo.index); ['c0', 'c1', 'c2', 'a0', 'a1', 'a2', 'b0', 'b1', 'b2'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(D, 4, i * 4))); g.setAttribute('chi', new THREE.InterleavedBufferAttribute(D, 1, 36)); g.instanceCount = 0
    const quadro = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0], 3))
    this.loro = new THREE.Mesh(g, this.mScatole); this.mio = new THREE.Mesh(quadro, this.mCorpo); this.mio.renderOrder = 1; this.mosse = new THREE.Scene(); for (const o of [this.loro, this.mio]) { o.frustumCulled = false; this.mosse.add(o) }
    this.mFilo = passata({ tDa: u(null), uOut, uRecupero: u(0), uTratto: u(1), uForza: u(0.7) }, {}, FILO); this.mFiloRete = passata({ tDa: this.mFilo.uniforms.tDa, uOut, uRecupero: this.mFilo.uniforms.uRecupero, uTratto: this.mFilo.uniforms.uTratto, uForza: u(1), tManopole: this.mTempo.uniforms.tManopole, uFiltro: this.mTempo.uniforms.uFiltro, uIn, uSposta, uPiena }, { RETE: 1, PUNTINI: 1 }, FILO); this.rete = true
    this.PV = new THREE.Matrix4(); this.M = new THREE.Matrix4(); this.occhioPrima = new THREE.Vector3(1e9, 0, 0); this.tuPrima = new THREE.Vector3(); this.A = new THREE.Vector3(); this.B = new THREE.Vector3(); this.E = [0, 0]
  }
  /** I programmi si preparano prima: finché non ci sono si disegna alla maniera di sempre. */
  prepara() {
    return (this.programmi ??= (async () => {
      const r = this.r, p = r.getRenderTarget(), rt = this.bersaglio(4, 4), compila = (l, dove) => { r.setRenderTarget(dove); return r.compileAsync({ traverse: (f) => l.forEach((m) => f(new THREE.Mesh(this.tela.geometry, m))), traverseVisible() {} }, this.occhio, this.scena) }
      const tutte = [compila([this.mSolo, this.mTempo, this.mTempoNativo, this.mPassi, this.mGuarda, ...(this.mPrimo ? [this.mPrimo] : []), this.mSecondo], rt), compila([this.mFilo, this.mFiloRete], null)]; r.setRenderTarget(rt); tutte.push(r.compileAsync(this.mosse, this.occhio)); r.setRenderTarget(p); await Promise.all(tutte); rt.dispose(); this.pronta = true
    })())
  }
  bersaglio(w, h, o = {}) { return new THREE.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { depthBuffer: false, ...o }) }
  comeSchermo(t) { t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'RGBA8'; t.isXRRenderTarget = true; return t } // three.js ci scrive come sullo schermo: stessi programmi
  /** w, h: come si disegna; W, H: come si mostra; tempo: si sommano i fotogrammi. */
  misura(w, h, W, H, tempo) {
    tempo &&= this.mezzi; if (this.foto && w === this.w && h === this.h && W === this.W && H === this.H && tempo === this.tempo) return
    const stessa = this.passati && W === this.W && H === this.H && tempo === this.tempo // cambia solo la finezza di partenza: il passato resta buono
    if (!stessa) { this.passati?.forEach((t) => t.dispose()); this.passati = null; this.vale = false } this.liberaFoto(); Object.assign(this, { w, h, W, H, tempo })
    this.foto = this.comeSchermo(this.bersaglio(w, h, { depthBuffer: true, samples: 4 })); this.foto.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.quadro = this.comeSchermo(this.bersaglio(w, h))
    this.passati ??= [0, 1].map(() => this.bersaglio(W, H, tempo ? { type: THREE.HalfFloatType } : {})); this.passo = tempo ? [0, 1, 2].map(() => this.bersaglio(w, h, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })) : null; this.passoVale = false; this.conRete = tempo && this.rete && W / w > 1.2 /* allenata per ingrandire: a finezza piena restano i numeri scelti a mano */; const wr = Math.ceil(w / 2), hr = Math.ceil(h / 2); this.strati = this.conRete ? [2, 1, 2].slice(0, this.mPrimo ? 3 : 2).map((count) => this.bersaglio(wr, hr, { count, type: THREE.HalfFloatType })) : null; this.mTempo.uniforms.uPiena.value.set(wr * 2, hr * 2); this.mSecondo.uniforms.uIn.value.set(wr, hr) // due fogli dei passi che si danno il cambio, e quello delle cose che si muovono da sole
  }
  liberaFoto() { if (!this.foto) return; this.foto.depthTexture.dispose(); this.foto.dispose(); this.quadro.dispose(); this.passo?.forEach((t) => t.dispose()); this.strati?.forEach((t) => t.dispose()); this.foto = this.quadro = this.passo = this.strati = null }
  libera() { this.liberaFoto(); this.passati?.forEach((t) => t.dispose()); this.passati = null; this.vale = false; this.w = 0 }
  fai(m, dove) { this.tela.material = m; this.r.setRenderTarget(dove); this.r.render(this.scena, this.occhio) }

  /** Prima di disegnare: la camera si sposta di meno di un punto. */
  sposta(c) {
    const e = c.projectionMatrix.elements; this.E[0] = e[8]; this.E[1] = e[9]; const S = this.mTempo.uniforms.uSposta.value; if (!this.tempo) return S.set(0, 0)
    const giro = Math.max(8, Math.round(8 * (this.W / this.w) ** 2)); this.i = (this.i + 1) % giro; S.set(halton(this.i + 1, 2) - 0.5, halton(this.i + 1, 3) - 0.5)
    e[8] -= 2 * S.x / this.w; e[9] -= 2 * S.y / this.h
  }
  /** Il riquadro dello schermo dove può stare chi scia. */
  attorno(e) {
    const T = this.mCorpo.uniforms, C = this.B.copy(T.uSu.value).multiplyScalar(1.1).add(T.uTu.value), q = 2.5, m = -C.z, D = T.uDove.value; if (m < q + 0.3) return D.set(-1, -1, 1, 1)
    const lato = (x, k) => [Math.max(-1, Math.min((x - q) / (m - q), (x - q) / (m + q)) * k), Math.min(1, Math.max((x + q) / (m - q), (x + q) / (m + q)) * k)], [a, b] = lato(C.x, e[0]), [c, d] = lato(C.y, e[5]); D.set(a, c, Math.max(a, b), Math.max(c, d))
  }
  /** Dopo: la camera torna al suo posto, e il fotogramma (colori pronti per lo schermo, più la profondità) diventa grande. tu: i piedi di chi scia; su: la normale della neve lì sotto; corpo: lo sciatore, con le sue ossa; scena: dove cercare gli altri che si muovono. */
  mostra(c, colori, fondo, tu = null, su = null, corpo = null, scena = null) {
    const r = this.r, info = r.info.autoReset, O = r.shadowMap.autoUpdate, e = c.projectionMatrix.elements, U = this.mTempo.uniforms; e[8] = this.E[0]; e[9] = this.E[1]
    r.info.autoReset = r.shadowMap.autoUpdate = false; U.tDa.value = colori; U.uIn.value.set(this.w, this.h); U.uOut.value.set(this.W, this.H); const [prima, dopo] = this.passati
    if (this.tempo) {
      const VP = this.M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse), A = this.A.setFromMatrixPosition(c.matrixWorld); const mosso = A.distanceTo(this.occhioPrima); if (mosso > 8) this.vale = false // un taglio: si ricomincia
      const K = this.mCorpo.uniforms, S = this.mPassi.uniforms; K.uTu.value.w = 0; K.uParti.value = tu && corpo ? this.passi.passo(corpo, c, this.PV, this.vale) : 0; const loro = scena ? this.altri.passo(scena, c, this.PV, this.vale, corpo?.gruppo) : 0
      if (tu) { const B = this.B.subVectors(tu, this.tuPrima); if (this.vale && B.length() < 5) { K.uPassoTu.value.set(B.x, B.y, B.z, 0).applyMatrix4(this.PV); B.copy(tu).applyMatrix4(c.matrixWorldInverse); K.uTu.value.set(B.x, B.y, B.z, 1); K.uSu.value.copy(su).transformDirection(c.matrixWorldInverse) } this.tuPrima.copy(tu) }
      const F = this.mFilo.uniforms.uForza; F.value += (Math.min(1, (mosso > 0.01 ? 0.9 : 0.7) * this.filo) - F.value) * 0.1 // andando i fotogrammi sommati si ammorbidiscono un filo: si incide un po' di più
      U.uPrimaDa.value.copy(VP).invert().premultiply(this.PV); this.PV.copy(VP); this.occhioPrima.copy(A); U.uLente.value.set(c.near, c.far, 1 / e[0], 1 / e[5]); K.tFondo.value = fondo
      const [passo, passoPrima, mossi] = this.passo, io = K.uTu.value.w > 0
      S.uMossi.value = io || loro ? 1 : 0; if (S.uMossi.value) {
        this.mio.visible = io; if (io) this.attorno(e); this.loro.visible = loro > 0; this.loro.geometry.instanceCount = loro; if (loro) { this.scatole.clearUpdateRanges(); this.scatole.addUpdateRange(0, loro * NUMERI); this.scatole.needsUpdate = true }
        const auto = r.autoClear; r.autoClear = false; r.setRenderTarget(mossi); r.state.buffers.color.setMask(true); r.getContext().clearBufferfv(r.getContext().COLOR, 0, NIENTE); r.render(this.mosse, this.occhio); r.autoClear = auto
      }
      U.uVale.value = this.vale && this.passoVale ? 1 : 0; S.tMossi.value = mossi.texture; S.tPassiPrima.value = passoPrima.texture; this.fai(this.mPassi, passo); S.uSpostaPrima.value.copy(U.uSposta.value); this.passo[0] = passoPrima; this.passo[1] = passo; this.passoVale = true
      U.uVale.value = this.vale ? 1 : 0; U.tPassi.value = passo.texture; U.tPrima.value = prima.texture
      if (this.conRete) { const [a, k, b] = this.strati, L = this.mSecondo.uniforms, da = (t) => { L.tA.value = t.textures[0]; L.tB.value = t.textures[1] }; this.fai(this.mGuarda, a); da(a); if (b) { this.fai(this.mPrimo, b); da(b) } this.fai(this.mSecondo, k); U.tManopole.value = k.texture }
      if (this.conRete) {
        // La rete già incide i dettagli. Su scritte e aghi in movimento
        // conviene recuperarli in ricostruzione e contenere il bordo finale.
        // Tarato per Qualità (1,5×). A 1,7× e 2× tende a creare un
        // alone sui tratti della cartina, perciò lì rimane il filtro 55.
        const scarto = Math.abs(this.W / this.w - 1.5)
        const t = this.prima62 || this.prima || this.filo < .5 ? 0 : Math.min(1, Math.max(0, (.18 - scarto) / .12))
        U.uFiltro.value.set(.5 + .034 * t, .09 * t, .26 * t, .08 * t)
      }
      this.fai(this.conRete ? this.mTempo : this.mTempoNativo, dopo); this.vale = true
    } else {
      this.mFilo.uniforms.uForza.value = Math.min(1,.7*this.filo)
      this.fai(this.mSolo, dopo)
    }
    this.mFilo.uniforms.uTratto.value = this.prima62 || this.prima || this.filo < .5 || (this.tempo && !this.conRete) ? 0 : 1
    this.mFilo.uniforms.uRecupero.value = this.prima || this.filo < .5 ? 0 : this.filo > 1 ? .92 : .6
    this.mFilo.uniforms.tDa.value = dopo.texture; this.mFiloRete.uniforms.uForza.value = this.filo; this.fai(this.conRete ? this.mFiloRete : this.mFilo, null); this.passati.reverse(); r.shadowMap.autoUpdate = O; r.info.autoReset = info
  }
}
