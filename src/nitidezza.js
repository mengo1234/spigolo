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

const VERTICE = 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }'
const u = (value) => ({ value }), V2 = () => u(new THREE.Vector2())
const passata = (uniforms, defines, fragmentShader) => { const m = new THREE.ShaderMaterial({ uniforms, defines, vertexShader: VERTICE, fragmentShader: 'varying vec2 v;\n' + fragmentShader, depthTest: false, depthWrite: false, toneMapped: false }); m.userData.insieme = [0, 0]; return m }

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

const TEMPO = /* glsl */`${BORDI}${PASSI_CORPO}
  uniform highp sampler2D tFondo; uniform sampler2D tPrima; uniform vec2 uOut,uSposta; uniform mat4 uPrimaDa; uniform vec4 uTu,uPassoTu,uLente; uniform vec3 uSu; uniform float uVale;
  vec3 y(vec3 c){ return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25))); }
  vec3 rgb(vec3 c){ float t=c.x-c.z; return vec3(t+c.y,c.x+c.z,t-c.y); }
  float Z(vec2 p){ return texelFetch(tFondo,ivec2(clamp(p,vec2(0.),uIn-1.)),0).r; }
  vec4 passato(vec2 p){ // Catmull-Rom in cinque letture: il passato non si ammorbidisce a ogni giro
    vec2 s=p*uOut, c=floor(s-.5)+.5, f=s-c, w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f), w=w1+w2, q=(c+w2/w)/uOut, a=(c-1.)/uOut, b=(c+2.)/uOut;
    float k0=w.x*w0.y,k1=w0.x*w.y,k2=w.x*w.y,k3=w3.x*w.y,k4=w.x*w3.y;
    vec4 t=texture2D(tPrima,vec2(q.x,a.y))*k0+texture2D(tPrima,vec2(a.x,q.y))*k1+texture2D(tPrima,q)*k2+texture2D(tPrima,vec2(b.x,q.y))*k3+texture2D(tPrima,vec2(q.x,b.y))*k4; return max(t/(k0+k1+k2+k3+k4),0.); }
  float fuori(vec3 c,vec3 m,vec3 s){ vec3 d=abs(c-m)/s; return max(d.x,max(d.y,d.z)); }
  void main(){
    vec2 dove=v*uIn+uSposta; vec3 solo=bordi(dove);
    // che colori ci sono qui attorno, adesso
    vec3 m=vec3(0.),q=vec3(0.),t; float w;
    #define SOMMA(c,k) t=y(c); m+=t*k; q+=t*t*k;
    SOMMA(f_,2.) SOMMA(g_,2.) SOMMA(j_,2.) SOMMA(k_,2.) SOMMA(b_,1.) SOMMA(c_,1.) SOMMA(e_,1.) SOMMA(h_,1.) SOMMA(i_,1.) SOMMA(l_,1.) SOMMA(n_,1.) SOMMA(o_,1.)
    m/=16.; vec3 s=sqrt(max(q/16.-m*m,0.))*1.35+.004;
    // il campione di questo giro, stretto attorno al punto: conta tanto se cade vicino, poco se cade lontano
    vec2 r=uOut/uIn; vec4 D=vec4(dot(pp*r,pp*r),dot((pp-vec2(1.,0.))*r,(pp-vec2(1.,0.))*r),dot((pp-vec2(0.,1.))*r,(pp-vec2(0.,1.))*r),dot((pp-1.)*r,(pp-1.)*r)), W=exp(-1.9*D);
    float peso=W.x+W.y+W.z+W.w; vec3 qui=(f_*W.x+g_*W.y+j_*W.z+k_*W.w)/max(peso,1e-4); peso=min(peso,1.);
    // dov'era: la cosa più vicina lì attorno, riportata nella camera di prima. Così i bordi si muovono con chi sta davanti
    vec2 fp=floor(dove-.5); float z=1.; for(int i=0;i<16;i++) z=min(z,Z(fp+vec2(float(i&3)-1.,float(i>>2)-1.))); float metri=uLente.x*uLente.y/(uLente.y-z*(uLente.y-uLente.x));
    bool corpo=false; vec4 p=uPrimaDa*vec4(v*2.-1.,z*2.-1.,1.); vec3 vedo=vec3((v*2.-1.)*uLente.zw*metri,-metri), d=vedo-uTu.xyz; float alto=dot(d,uSu); // chi scia: quello che sta sopra la neve, attorno ai suoi piedi
    if(uTu.w>0. && alto<2.6 && length(d-uSu*alto)<2.1){ vec4 suo; if(uParti>0 && delCorpo(vedo,suo)){ p=suo; corpo=true; } else if(uParti<1 && alto>.06 && length(d-uSu*alto)<1.7) p-=uPassoTu/metri; } // ogni parte del corpo col suo passo
    vec2 era=p.xy/p.w*.5+.5;
    float vale=uVale*step(0.,p.w)*step(0.,min(min(era.x,era.y),min(1.-era.x,1.-era.y)));
    vec4 h=passato(era); float f=fuori(y(h.rgb),m,s);
    ivec2 e0=ivec2(era*uOut), E=ivec2(uOut)-1; float n=mod(texelFetch(tPrima,clamp(e0,ivec2(0),E),0).a,16.)*vale; // nel passato è scritto anche di chi era il punto: 16 in più = del corpo
    #define SUO(x,y) texelFetch(tPrima,clamp(e0+ivec2(x,y),ivec2(0),E),0).a
    if(!corpo && max(SUO(0,0),max(max(SUO(-1,0),SUO(1,0)),max(SUO(0,-1),SUO(0,1))))>=16.) n*=.08; // qui c'era il corpo e se n'è andato: lo sfondo riparte da capo, senza aloni
    vec3 c=y(h.rgb), tenuto=rgb(m+(c-m)/max(1.,f)); n*=1./(1.+max(0.,f-1.)*1.2); // più il passato stona, meno pesa
    float a=max(peso/(n+peso+1e-4),.045*peso); vec3 somma=mix(tenuto,qui,a); float fido=smoothstep(.3,1.8,n);
    gl_FragColor=vec4(mix(solo,somma,fido),min(n+max(peso,.35),14.)+(corpo?16.:0.));
  }`

const FILO = /* glsl */`uniform sampler2D tDa; uniform vec2 uOut; uniform float uForza;
  void main(){ ivec2 p=ivec2(gl_FragCoord.xy), M=ivec2(uOut)-1;
    #define P(x,y) texelFetch(tDa,clamp(p+ivec2(x,y),ivec2(0),M),0).rgb
    vec3 e=P(0,0), b=P(0,-1), d=P(-1,0), f=P(1,0), h=P(0,1), mn=min(min(b,d),min(f,h)), mx=max(max(b,d),max(f,h));
    vec3 a=min(mn,e)/(4.*max(mx,1e-4)), g=(1.-max(mx,e))/min(4.*mn-4.,-1e-4), l=max(-a,g); float k=max(-.1875,min(max(l.r,max(l.g,l.b)),0.))*uForza;
    gl_FragColor=vec4(clamp((k*(b+d+f+h)+e)/(4.*k+1.),0.,1.),1.); }`

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r }

export class Nitidezza {
  constructor(r) {
    this.r = r; this.pronta = false; this.filo = 1; /* quanto incidere, dalle impostazioni */ this.i = 0; this.vale = false; this.w = this.h = this.W = this.H = 0
    this.tela = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), null); this.tela.frustumCulled = false
    this.scena = new THREE.Scene(); this.scena.add(this.tela); this.occhio = new THREE.Camera(); this.mezzi = !!r.getContext().getExtension('EXT_color_buffer_float') || !!r.getContext().getExtension('EXT_color_buffer_half_float')
    const da = u(null), uIn = V2(), uOut = V2(); this.passi = new PassiCorpo()
    this.mSolo = passata({ tDa: da, uIn }, {}, `${BORDI} void main(){ gl_FragColor=vec4(bordi(v*uIn),1.); }`)
    this.mTempo = passata({ tDa: da, uIn, uOut, tFondo: u(null), tPrima: u(null), uSposta: V2(), uPrimaDa: u(new THREE.Matrix4()), uTu: u(new THREE.Vector4()), uPassoTu: u(new THREE.Vector4()), uSu: u(new THREE.Vector3()), uLente: u(new THREE.Vector4()), uVale: u(0), uParteA: u(this.passi.a), uParteB: u(this.passi.b), uParteM: u(this.passi.m), uParti: u(0) }, {}, TEMPO)
    this.mFilo = passata({ tDa: u(null), uOut, uForza: u(0.7) }, {}, FILO)
    this.PV = new THREE.Matrix4(); this.M = new THREE.Matrix4(); this.occhioPrima = new THREE.Vector3(1e9, 0, 0); this.tuPrima = new THREE.Vector3(); this.A = new THREE.Vector3(); this.B = new THREE.Vector3(); this.E = [0, 0]
  }
  /** I programmi si preparano prima: finché non ci sono si disegna alla maniera di sempre. */
  prepara() {
    return (this.programmi ??= (async () => {
      const r = this.r, p = r.getRenderTarget(), rt = this.bersaglio(4, 4), compila = (l, dove) => { r.setRenderTarget(dove); return r.compileAsync({ traverse: (f) => l.forEach((m) => f(new THREE.Mesh(this.tela.geometry, m))), traverseVisible() {} }, this.occhio, this.scena) }
      const tutte = [compila([this.mSolo, this.mTempo], rt), compila([this.mFilo], null)]; r.setRenderTarget(p); await Promise.all(tutte); rt.dispose(); this.pronta = true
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
    this.passati ??= [0, 1].map(() => this.bersaglio(W, H, tempo ? { type: THREE.HalfFloatType } : {}))
  }
  liberaFoto() { if (!this.foto) return; this.foto.depthTexture.dispose(); this.foto.dispose(); this.quadro.dispose(); this.foto = this.quadro = null }
  libera() { this.liberaFoto(); this.passati?.forEach((t) => t.dispose()); this.passati = null; this.vale = false; this.w = 0 }
  fai(m, dove) { this.tela.material = m; this.r.setRenderTarget(dove); this.r.render(this.scena, this.occhio) }

  /** Prima di disegnare: la camera si sposta di meno di un punto. */
  sposta(c) {
    const e = c.projectionMatrix.elements; this.E[0] = e[8]; this.E[1] = e[9]; const S = this.mTempo.uniforms.uSposta.value; if (!this.tempo) return S.set(0, 0)
    const giro = Math.max(8, Math.round(8 * (this.W / this.w) ** 2)); this.i = (this.i + 1) % giro; S.set(halton(this.i + 1, 2) - 0.5, halton(this.i + 1, 3) - 0.5)
    e[8] -= 2 * S.x / this.w; e[9] -= 2 * S.y / this.h
  }
  /** Dopo: la camera torna al suo posto, e il fotogramma (colori pronti per lo schermo, più la profondità) diventa grande. tu: i piedi di chi scia; su: la normale della neve lì sotto; corpo: lo sciatore, con le sue ossa. */
  mostra(c, colori, fondo, tu = null, su = null, corpo = null) {
    const r = this.r, info = r.info.autoReset, O = r.shadowMap.autoUpdate, e = c.projectionMatrix.elements, U = this.mTempo.uniforms; e[8] = this.E[0]; e[9] = this.E[1]
    r.info.autoReset = r.shadowMap.autoUpdate = false; U.tDa.value = colori; U.uIn.value.set(this.w, this.h); U.uOut.value.set(this.W, this.H); const [prima, dopo] = this.passati
    if (this.tempo) {
      const VP = this.M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse), A = this.A.setFromMatrixPosition(c.matrixWorld); const mosso = A.distanceTo(this.occhioPrima); if (mosso > 8) this.vale = false // un taglio: si ricomincia
      U.uTu.value.w = 0; U.uParti.value = tu && corpo ? this.passi.passo(corpo, c, this.PV, this.vale) : 0; if (tu) { const B = this.B.subVectors(tu, this.tuPrima); if (this.vale && B.length() < 5) { U.uPassoTu.value.set(B.x, B.y, B.z, 0).applyMatrix4(this.PV); B.copy(tu).applyMatrix4(c.matrixWorldInverse); U.uTu.value.set(B.x, B.y, B.z, 1); U.uSu.value.copy(su).transformDirection(c.matrixWorldInverse) } this.tuPrima.copy(tu) }
      const F = this.mFilo.uniforms.uForza; F.value += (Math.min(1, (mosso > 0.01 ? 0.9 : 0.7) * this.filo) - F.value) * 0.1 // andando i fotogrammi sommati si ammorbidiscono un filo: si incide un po' di più
      U.uPrimaDa.value.copy(VP).invert().premultiply(this.PV); this.PV.copy(VP); this.occhioPrima.copy(A)
      U.tFondo.value = fondo; U.tPrima.value = prima.texture; U.uVale.value = this.vale ? 1 : 0; U.uLente.value.set(c.near, c.far, 1 / e[0], 1 / e[5]); this.fai(this.mTempo, dopo); this.vale = true
    } else this.fai(this.mSolo, dopo)
    this.mFilo.uniforms.tDa.value = dopo.texture; this.fai(this.mFilo, null); this.passati.reverse(); r.shadowMap.autoUpdate = O; r.info.autoReset = info
  }
}
