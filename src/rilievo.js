// Il rilievo dei versanti fra cento metri e qualche chilometro. Il modello vero arriva a 5 m sulle piste e a 25 m sui monti: da solo, da lontano, è liscio.
// Una volta all'apertura la scheda grafica lo affina dentro una carta: canalini e costole che scendono lungo la pendenza vera, neve spianata nei fondi,
// accumuli sottovento, cornici sui crinali. Poi ogni versante la legge con una lettura sola.
//   R, G: pendenza verso est e verso sud, con la radice per non fare gradini · B: quanto si alza il terreno · A: 0 spazzato dal vento, 1 neve accumulata
// Le carte sono due, disegnate allo stesso modo: quella degli 8 km attorno alle piste e quella larga, fino all'orizzonte (lì B dice creste e canaloni).
import * as THREE from 'three'
import { ASPETTO, seCambia } from './aspetto.js'
import { GLSL_FINE } from './luce.js'
import { GLSL_SCARTO, pari } from './sfumature.js'
import { GLSL_FORME, VERTICE_CARTA } from './lontano.js'

export const DIM = 8192, ALZA = 7 // lato della carta e dislivello massimo aggiunto, in metri
export const RILIEVO = { uRilievo: { value: null }, uRilDa: { value: new THREE.Vector2() }, uRilOk: { value: 0 }, uLargo: { value: null }, uLargoDa: { value: new THREE.Vector3(0, 0, 1) } }

/** Per i vertici: quanto si alza qui il versante. Da vicino niente: lì il terreno è quello su cui si scia. */
export const GLSL_ALZA = /* glsl */`
  uniform sampler2D uRilievo; uniform vec2 uRilDa; uniform float uRilOk;
  float alza_(vec3 p){ if(uRilOk<.01) return 0.; vec2 u=(p.xz-uRilDa)/${DIM}.; vec2 b=abs(u-.5); if(max(b.x,b.y)>.499) return 0.;
    return (textureLod(uRilievo,u,1.).b-.5)*${(2 * ALZA).toFixed(1)}*uRilOk*smoothstep(260.,480.,distance(p,cameraPosition))*(1.-smoothstep(.47,.495,max(b.x,b.y))); }`
/** Per i punti: pendenza vera più rilievo fine, e la pelle ventata della neve che resta ugualmente nitida a ogni distanza. Vuole GLSL_NEVE e GLSL_ROCCIA prima. */
export const GLSL_RILIEVO = GLSL_FINE + GLSL_SCARTO + /* glsl */`
  uniform sampler2D uRilievo, uLargo; uniform vec2 uRilDa; uniform vec3 uLargoDa; uniform float uRilOk;
  // xy pendenza, z accumulo (−1…1), w quanto vale
  vec4 rilievo_(vec2 p, vec2 pX, vec2 pY){ vec2 u=(p-uRilDa)/${DIM}., b=abs(u-.5); float ok=uRilOk*(1.-smoothstep(.47,.495,max(b.x,b.y))); if(ok<.01) return vec4(0.);
    vec4 t=textureGrad(uRilievo,u,pX/${DIM}.,pY/${DIM}.); vec2 g=(t.rg-.50196)*2.; return vec4(g*abs(g)*2.5,t.a*2.-1.,ok); }
  vec4 rilievo_(vec2 p){ return rilievo_(p,${pari('p')}); }
  // come sopra ma fino all'orizzonte; w qui è la cresta: sopra lo zero i crinali, sotto i canaloni
  vec4 largo_(vec2 p, vec2 pX, vec2 pY){ vec4 t=textureGrad(uLargo,(p-uLargoDa.xy)/uLargoDa.z,pX/uLargoDa.z,pY/uLargoDa.z); vec2 g=(t.rg-.50196)*2.; vec4 L=vec4(g*abs(g)*2.5,t.a*2.-1.,t.b-.5); vec4 v=rilievo_(p,pX,pY); L.xyz=mix(L.xyz,v.xyz,v.w); return L; }
  // la trama si allarga con la distanza, a raddoppi che si sfumano: mai sfocata, mai a retino
  // le creste del vento stanno a chiazze: fra una e l'altra la neve è a cuscini, se no diventa un retino di righe
  float chiazze_(vec2 p, float m, vec2 pX, vec2 pY){ vec4 t=textureGrad(uRumore,p/(m*2.6)+.17,pX/(m*2.6),pY/(m*2.6)); return smoothstep(.50,.72,t.g*.62+t.a*.38); }
  float chiazze_(vec2 p, float m){ return chiazze_(p,m,${pari('p')}); }
  vec2 ventata_(vec2 p, float dst, float soffice, vec2 pX, vec2 pY){
    float k=max(0.,log2(dst*uPixel/34.)), a=floor(k), f=smoothstep(.25,.75,k-a), m=13.*exp2(a); soffice=1.-(1.-soffice)*.8*chiazze_(p,m,pX,pY); mat2 R=mat2(.956,.292,-.292,.956); vec2 q=p; if(mod(a,2.)>.5) q=R*q+31.; vec2 q2=mod(a,2.)>.5 ? p : R*p+31., aX=pX, aY=pY, bX=R*pX, bY=R*pY; if(mod(a,2.)>.5){ aX=bX; aY=bY; bX=pX; bY=pY; }
    if(uFine<.5) f=step(.5,f);
    vec2 g=vec2(0.), h=vec2(0.); if(f<.995) g=neveTrama(q,m,soffice,aX,aY); if(f>.005) h=neveTrama(q2,m*2.,soffice,bX,bY); if(mod(a,2.)>.5) g=g*R; else h=h*R; return mix(g,h,f); }
  vec2 ventata_(vec2 p, float dst, float soffice){ return ventata_(p,dst,soffice,${pari('p')}); }   // il secondo disegno si legge solo dove i due si sfumano`

// Tutto in giri e letture senza sfumatura: il compilatore di Windows srotola i giri, e così com'era ci metteva da dieci a cinquanta secondi; adesso uno e mezzo.
const FORMA = /* glsl */`
  ${GLSL_FORME}
  uniform sampler2D uAlte, uLarghe, uMappa, uBosco; uniform vec2 uCartaDa, uAlteDa, uAlteDim, uLargheDim, uLargheDa, uMappaDa, uMappaDim; uniform vec4 uFetta; uniform float uCartaDim, uAltePasso, uLarghePasso, uBoscoDa, uBoscoDim, uQuota0, uScala, uGiri, uPunto;
  float dentro(vec2 p){ vec2 a=(p-uAlteDa)/(uAltePasso*(uAlteDim-1.)), b=min(a,1.-a)*uAltePasso*(uAlteDim-1.); return smoothstep(5.,40.,min(b.x,b.y)); }
  float larga(vec2 p){ return legge(uLarghe,(p-uLargheDa)/uLarghePasso,uLargheDim); }
  float base(vec2 p, float k){ float h=k<.999 ? larga(p) : 0.; if(k>.001) h=mix(h,legge(uAlte,(p-uAlteDa)/uAltePasso,uAlteDim),k); return h; }
  // quota aggiunta (x) e accumulo (y)
  float cresta_=.5; vec2 verso_(int i){ i=i-(i/4)*4; return i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.); }
  vec2 forma(vec2 p){
    float k=dentro(p), e=14.;
 float E=60., hq=0., conca=0.; vec2 g=vec2(0.); for(int i=0;i<9;i++){ vec2 v=verso_(i); float l=i<4?e:i<8?E:0., b=base(p+v*l,k); if(i<4) g+=v*b/(2.*e); else if(i<8) conca+=b*.25; else hq=b; } conca-=hq; float pend=length(g);
    vec4 carta=textureLod(uMappa,(p-uMappaDa)/uMappaDim,0.); vec2 bu=(p-uBoscoDa)/uBoscoDim; float libero=mix(1.,1.-smoothstep(-6.,-3.4,carta.g*10.-6.),k);
    float selva=smoothstep(.25,.7,textureLod(uBosco,bu,0.).r)*step(max(abs(bu.x-.5),abs(bu.y-.5)),.498);
    // canalini: quattro ottave, ognuna segue la pendenza che le altre hanno già scavato
    vec2 lato=vec2(-g.y,g.x)/max(pend,.05), cu=p/(118.*uScala)+vec2(due(p/210.),due(p/210.+9.))*1.5; vec3 s=vec3(0.); float a=.55, f=1.;
    for(int o=0;o<4;o++){ if(float(o)>=uGiri) break; float vive=smoothstep(.25,.7,rum(p/(190./f)+float(o)*17.)); vec2 d=lato*(.62+.5*rum(cu*f*.6+3.3))+vec2(-s.z,s.y)*.34; vec3 q=solco(cu*f,d); if(uScala>1.) q=vec3(.62-2.3*abs(q.x),-2.3*sign(q.x)*q.yz); s+=q*a*mix(.25,1.25,vive)*vec3(1.,f*.35,f*.35); a*=.5; f*=1.83; }
    float forte=smoothstep(.27,.66,pend)*(1.-.5*smoothstep(1.1,1.8,pend)), v=s.x, tana=.06;
    v=log(exp((v+.18)/.16)+1.)*.16-.18;                                             // i fondi si riempiono di neve e si spianano, le costole restano vive
    float macchie=.35+.65*smoothstep(.35,.62,fbm(p/420.+4.)), alto=mix(uScala>1. ? .10 : .35,1.,smoothstep(uScala>1. ? 1750. : 1500.,2150.,hq+uQuota0));
    float h=v*forte*macchie*alto*6.2*uScala;
    // il vento da ponente: dune basse di traverso, più mosse sui dossi, e l'orlo sporgente sui crinali
    vec2 vento=vec2(.8,-.6), q=vec2(dot(p,vento),dot(p,vec2(.6,.8))); float onda=due(vec2(q.x/58.,q.y/140.)+due(p/120.)*1.5)-.5, piccola=due(vec2(q.x/27.,q.y/64.)+due(p/70.)*1.3)-.5;
    h+=(onda*3.6+piccola*1.3)*(.45+.55*smoothstep(.06,.25,pend))*(1.-.6*forte);
    float cresta=smoothstep(1.5,7.,-conca)*smoothstep(1950.,2150.,hq+uQuota0), verso=dot(g,-vento)/max(pend,.02);   // sottovento il terreno scende nel verso del vento
    h+=cresta*smoothstep(-.1,.5,verso)*(1.6+2.*onda);
    float acc=clamp(.5-v*1.05*forte-onda*.55+conca*.035-cresta*.35*(1.-smoothstep(-.1,.5,verso)),0.,1.);
    cresta_=.5-conca*.043; return vec2(h*libero*(1.-.8*selva), mix(.5,acc,libero)); }
  vec2 stringi(vec2 g){ g=clamp(g/2.5,-1.,1.); return sign(g)*sqrt(abs(g))*.5+.50196; }
  void main(){ vec2 p=uCartaDa+(uFetta.xy+vU*uFetta.zw)*uCartaDim; float e=max(3.2,uPunto*.6), k=dentro(p); vec2 c=vec2(0.),X=c,Y=c; float cr=.5; for(int i=0;i<3;i++){ vec2 r=forma(p+vec2(i==1?e:0.,i==2?e:0.)); if(i==0){ c=r; cr=cresta_; } else if(i==1) X=r; else Y=r; }
    float t=max(2.5,uPunto*.6); vec2 g=vec2(0.); for(int i=0;i<4;i++){ vec2 v=verso_(i); g+=v*base(p+v*t,k)/(2.*t); }
    float ripido=smoothstep(.36,.62,length(g)); g+=vec2(X.x-c.x,Y.x-c.x)/e;
    vec2 r=h2(gl_FragCoord.xy+uFetta.xy*9973.); gl_FragColor=vec4(stringi(g)+(r-.5)/255.,uCartaDim>${DIM + 1}. ? clamp(cr,0.,1.) : .5+clamp(c.x*ripido/${(2 * ALZA).toFixed(1)},-.5,.5),c.y); }`

const LATI = 8, FETTE = LATI * LATI
export class Rilievo {
  constructor(ap) {
    const M = ap.M, cx = Math.round((ap.min[0] + ap.max[0]) / 2), cz = Math.round((ap.min[1] + ap.max[1]) / 2); this.ap = ap; RILIEVO.uRilDa.value.set(cx - DIM / 2, cz - DIM / 2)
    this.vicina = { dove: 'uRilievo', lato: () => ASPETTO.rilievo, da: RILIEVO.uRilDa.value, dim: DIM, scala: 1, giri: 4, fatte: 0 }
    this.larga = { dove: 'uLargo', lato: () => Math.max(512, ASPETTO.rilievoLargo), scala: 1.35, giri: 3, fatte: 0 }
    seCambia((Q, ferma) => { if (ferma) for (const c of [this.larga, this.vicina]) if (c.rt ? c.rt.width !== c.lato() : c.lato()) { c.rt?.dispose(); c.rt = null; c.fatte = 0; if (c === this.vicina) RILIEVO.uRilOk.value = 0 } })
  }
  /** Il programma si prepara da solo mentre la montagna cresce: chi lo aspetta non ferma la pagina. */
  scalda() {
    const r = this.ap.r, rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), prima = r.getRenderTarget(), s = new THREE.Scene(), g = new THREE.PlaneGeometry(2, 2); this.provino = this.materiale({}); s.add(new THREE.Mesh(g, this.provino))
    r.setRenderTarget(rt); this.pronto = r.compileAsync(s, new THREE.Camera()).then(() => { rt.dispose(); g.dispose() }); r.setRenderTarget(prima)
  }
  materiale(uniforms) { return new THREE.ShaderMaterial({ vertexShader: VERTICE_CARTA, fragmentShader: FORMA, uniforms, depthTest: false, depthWrite: false, toneMapped: false }) }
  prepara(c) {
    const { ap } = this, P = ap.paesaggio, M = ap.M, n = c.lato(), F = (d, w, h) => { const t = new THREE.DataTexture(d, w, h, THREE.RedFormat, THREE.FloatType); t.needsUpdate = true; return t }
    const L = P.lontano.ritaglio(); if (c === this.larga) { c.da = L.da; c.dim = (L.n - 1) * L.passo; RILIEVO.uLargoDa.value.set(L.da.x, L.da.y, c.dim) }
    c.alte = F(Float32Array.from(ap.q), M.w, M.h); c.larghe = L.t
    const V = (v) => ({ value: v }), U = { uCartaDa: V(c.da), uCartaDim: V(c.dim), uScala: V(c.scala), uGiri: V(c.giri), uPunto: V(c.dim / n), uFetta: V(new THREE.Vector4()), uAlte: V(c.alte), uAlteDa: V(new THREE.Vector2(M.x0, M.z0)), uAlteDim: V(new THREE.Vector2(M.w, M.h)), uAltePasso: V(M.passo), uLarghe: V(c.larghe), uLargheDim: V(new THREE.Vector2(L.n, L.n)), uLarghePasso: V(L.passo), uLargheDa: V(L.da) }
    for (const k of ['uMappa', 'uMappaDa', 'uMappaDim', 'uBosco', 'uBoscoDa', 'uBoscoDim', 'uQuota0']) U[k] = P.U[k]
    c.scena = new THREE.Scene(); c.maglia = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.materiale(U)); c.maglia.frustumCulled = false; c.scena.add(c.maglia); this.cam ??= new THREE.Camera()
    c.rt = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 }); RILIEVO[c.dove].value = c.rt.texture
  }
  /** Una fetta per fotogramma, o tutto quando si sta ancora aprendo il mondo. */
  aggiorna(subito) {
    const ok = RILIEVO.uRilOk; if (!ASPETTO.rilievo) ok.value = 0
    const c = this.larga.fatte < FETTE ? this.larga : ASPETTO.rilievo && this.vicina.fatte < FETTE ? this.vicina : null
    if (!c) { if (ASPETTO.rilievo && ok.value < 1) ok.value = subito ? 1 : Math.min(1, ok.value + 0.02); return }
    if (!c.rt) this.prepara(c)
    const r = this.ap.r, prima = r.getRenderTarget(), l = c.rt.width / LATI, auto = r.autoClear, tutto = subito || c === this.larga; r.autoClear = false // la carta larga serve subito: è tutto l'orizzonte
    do {
      const i = c.fatte % LATI, j = Math.floor(c.fatte / LATI); c.maglia.material.uniforms.uFetta.value.set(i / LATI, j / LATI, 1 / LATI, 1 / LATI)
      c.rt.viewport.set(i * l, j * l, l, l); c.rt.scissor.set(i * l, j * l, l, l); c.rt.scissorTest = true; c.fatte++
      if (c.fatte === FETTE) c.rt.texture.generateMipmaps = true
      r.setRenderTarget(c.rt); r.render(c.scena, this.cam)
    } while (tutto && c.fatte < FETTE)
    r.setRenderTarget(prima); r.autoClear = auto
    if (c.fatte >= FETTE) { c.rt.texture.generateMipmaps = false; c.maglia.material.dispose(); c.maglia.geometry.dispose(); c.alte.dispose(); c.larghe.dispose(); c.scena = c.maglia = c.alte = c.larghe = null; if (subito) this.aggiorna(true) }
  }
}
