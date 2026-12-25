// Il rilievo dei versanti fra cento metri e qualche chilometro. Il modello vero arriva a 5 m sulle piste e a 25 m sui monti: da solo, da lontano, è liscio.
// Una volta all'apertura la scheda grafica lo affina dentro una carta: canalini e costole che scendono lungo la pendenza vera, neve spianata nei fondi,
// accumuli sottovento, cornici sui crinali. Poi ogni versante la legge con una lettura sola.
//   R, G: pendenza verso est e verso sud, con la radice per non fare gradini · B: quanto si alza il terreno · A: 0 spazzato dal vento, 1 neve accumulata
import * as THREE from 'three'
import { ASPETTO, seCambia } from './aspetto.js'
import { GLSL_FINE } from './luce.js'

export const DIM = 8192, ALZA = 7 // lato della carta e dislivello massimo aggiunto, in metri
export const RILIEVO = { uRilievo: { value: null }, uRilDa: { value: new THREE.Vector2() }, uRilOk: { value: 0 } }

/** Per i vertici: quanto si alza qui il versante. Da vicino niente: lì il terreno è quello su cui si scia. */
export const GLSL_ALZA = /* glsl */`
  uniform sampler2D uRilievo; uniform vec2 uRilDa; uniform float uRilOk;
  float alza_(vec3 p){ if(uRilOk<.01) return 0.; vec2 u=(p.xz-uRilDa)/${DIM}.; vec2 b=abs(u-.5); if(max(b.x,b.y)>.499) return 0.;
    return (textureLod(uRilievo,u,1.).b-.5)*${(2 * ALZA).toFixed(1)}*uRilOk*smoothstep(260.,480.,distance(p,cameraPosition))*(1.-smoothstep(.47,.495,max(b.x,b.y))); }`
/** Per i punti: pendenza vera più rilievo fine, e la pelle ventata della neve che resta ugualmente nitida a ogni distanza. Vuole GLSL_NEVE e GLSL_ROCCIA prima. */
export const GLSL_RILIEVO = GLSL_FINE + /* glsl */`
  uniform sampler2D uRilievo; uniform vec2 uRilDa; uniform float uRilOk;
  // xy pendenza, z accumulo (−1…1), w quanto vale
  vec4 rilievo_(vec2 p){ vec2 u=(p-uRilDa)/${DIM}., b=abs(u-.5); float ok=uRilOk*(1.-smoothstep(.47,.495,max(b.x,b.y))); if(ok<.01) return vec4(0.);
    vec4 t=texture2D(uRilievo,u); vec2 g=(t.rg-.50196)*2.; return vec4(g*abs(g)*2.5,t.a*2.-1.,ok); }
  // la trama si allarga con la distanza, a raddoppi che si sfumano: mai sfocata, mai a retino
  // le creste del vento stanno a chiazze: fra una e l'altra la neve è a cuscini, se no diventa un retino di righe
  float chiazze_(vec2 p, float m){ return smoothstep(.50,.72,texture2D(uRumore,p/(m*3.1)+.17).g*.6+texture2D(uRumore,p.yx/(m*1.3)).a*.4); }
  vec2 ventata_(vec2 p, float dst, float soffice){
    float k=max(0.,log2(dst/34.)), a=floor(k), f=smoothstep(.25,.75,k-a), m=13.*exp2(a); soffice=1.-(1.-soffice)*.8*chiazze_(p,m); mat2 R=mat2(.956,.292,-.292,.956); vec2 q=p; if(mod(a,2.)>.5) q=R*q+31.; vec2 q2=mod(a,2.)>.5 ? p : R*p+31.;
    if(uFine<.5) f=step(.5,f);
    vec2 g=vec2(0.), h=vec2(0.); if(f<.995) g=neveTrama(q,m,soffice); if(f>.005) h=neveTrama(q2,m*2.,soffice); if(mod(a,2.)>.5) g=g*R; else h=h*R; return mix(g,h,f); }   // il secondo disegno si legge solo dove i due si sfumano`

const VERTICE = 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }'
const FORMA = /* glsl */`
  precision highp float; precision highp int; varying vec2 vU;
  uniform sampler2D uAlte, uLarghe, uMappa, uBosco; uniform vec2 uRilDa, uAlteDa, uAlteDim, uLargheDim, uMappaDa, uMappaDim; uniform vec4 uFetta; uniform float uAltePasso, uLarghePasso, uLargheDa, uBoscoDa, uBoscoDim, uQuota0;
  vec2 h2(vec2 p){ uvec2 q=uvec2(ivec2(p)+32768); q=q*1664525u+1013904223u; q.x+=q.y*1664525u; q.y+=q.x*1664525u; q^=q>>16u; q.x+=q.y*1664525u; q.y+=q.x*1664525u; q^=q>>16u; return vec2(q&65535u)/65535.; }
  float rum(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y); }
  float fbm(vec2 p){ return rum(p)*.5+rum(p*2.07+7.3)*.27+rum(p*4.3+3.1)*.15+rum(p*8.7+1.7)*.08; }
  float due(vec2 p){ return rum(p)*.64+rum(p*2.13+5.7)*.36; }   // solo onde che la carta riesce a tenere: più fini farebbero righe
  vec4 pesi(float t){ vec4 n=vec4(1.,2.,3.,4.)-t, s=n*n*n; float x=s.x, y=s.y-4.*s.x, z=s.z-4.*s.y+6.*s.x; return vec4(x,y,z,6.-x-y-z)/6.; } // curva liscia: le quote non fanno faccette
  float legge(sampler2D T, vec2 u, vec2 dim){ vec2 i=floor(u), f=u-i; vec4 X=pesi(f.x), Y=pesi(f.y); float h=0.;
    for(int b=0;b<4;b++) for(int a=0;a<4;a++) h+=texelFetch(T,ivec2(clamp(i+vec2(a-1,b-1),vec2(0.),dim-1.)),0).r*X[a]*Y[b]; return h; }
  float dentro(vec2 p){ vec2 a=(p-uAlteDa)/(uAltePasso*(uAlteDim-1.)), b=min(a,1.-a)*uAltePasso*(uAlteDim-1.); return smoothstep(5.,40.,min(b.x,b.y)); }
  float larga(vec2 p){ return legge(uLarghe,(p-uLargheDa)/uLarghePasso,uLargheDim); }
  float base(vec2 p, float k){ float h=k<.999 ? larga(p) : 0.; if(k>.001) h=mix(h,legge(uAlte,(p-uAlteDa)/uAltePasso,uAlteDim),k); return h; }
  // un'onda storta per cella, tutte girate come dice «d»: di traverso alla pendenza fanno solchi che scendono
  vec3 solco(vec2 p, vec2 d){ vec2 i=floor(p), f=p-i; vec3 s=vec3(0.); float w=0.;
    for(int b=-1;b<=2;b++) for(int a=-1;a<=2;a++){ vec2 c=vec2(a,b), q=f-c-(h2(i+c)-.5)*.9; float k=exp(-dot(q,q)*2.), m=dot(q,d)*6.2832; s+=vec3(cos(m),-sin(m)*d)*k; w+=k; } return s/w; }
  // quota aggiunta (x) e accumulo (y)
  vec2 forma(vec2 p){
    float k=dentro(p), e=14.; vec2 g=vec2(base(p+vec2(e,0.),k)-base(p-vec2(e,0.),k),base(p+vec2(0.,e),k)-base(p-vec2(0.,e),k))/(2.*e);
    float pend=length(g), hq=base(p,k), E=60.; float conca=(base(p+vec2(E,0.),k)+base(p-vec2(E,0.),k)+base(p+vec2(0.,E),k)+base(p-vec2(0.,E),k))*.25-hq;
    vec4 carta=texture2D(uMappa,(p-uMappaDa)/uMappaDim); float libero=mix(1.,1.-smoothstep(-6.,-3.4,carta.g*10.-6.),k);
    float selva=smoothstep(.25,.7,texture2D(uBosco,(p-uBoscoDa)/uBoscoDim).r);
    // canalini: quattro ottave, ognuna segue la pendenza che le altre hanno già scavato
    vec2 lato=vec2(-g.y,g.x)/max(pend,.05), cu=p/118.+vec2(due(p/210.),due(p/210.+9.))*1.5; vec3 s=vec3(0.); float a=.55, f=1.;
    for(int o=0;o<4;o++){ float vive=smoothstep(.25,.7,rum(p/(190./f)+float(o)*17.)); vec2 d=lato*(.62+.5*rum(cu*f*.6+3.3))+vec2(-s.z,s.y)*.34; s+=solco(cu*f,d)*a*mix(.25,1.25,vive)*vec3(1.,f*.35,f*.35); a*=.5; f*=1.83; }
    float forte=smoothstep(.27,.66,pend)*(1.-.5*smoothstep(1.1,1.8,pend)), v=s.x, tana=.06;
    v=log(exp((v+.18)/.16)+1.)*.16-.18;                                             // i fondi si riempiono di neve e si spianano, le costole restano vive
    float macchie=.35+.65*smoothstep(.35,.62,fbm(p/420.+4.)), alto=mix(.35,1.,smoothstep(1500.,2150.,hq+uQuota0));
    float h=v*forte*macchie*alto*6.2;
    // il vento da ponente: dune basse di traverso, più mosse sui dossi, e l'orlo sporgente sui crinali
    vec2 vento=vec2(.8,-.6), q=vec2(dot(p,vento),dot(p,vec2(.6,.8))); float onda=due(vec2(q.x/58.,q.y/140.)+due(p/120.)*1.5)-.5, piccola=due(vec2(q.x/27.,q.y/64.)+due(p/70.)*1.3)-.5;
    h+=(onda*3.6+piccola*1.3)*(.45+.55*smoothstep(.06,.25,pend))*(1.-.6*forte);
    float cresta=smoothstep(1.5,7.,-conca)*smoothstep(1950.,2150.,hq+uQuota0), verso=dot(g,-vento)/max(pend,.02);   // sottovento il terreno scende nel verso del vento
    h+=cresta*smoothstep(-.1,.5,verso)*(1.6+2.*onda);
    float acc=clamp(.5-v*1.05*forte-onda*.55+conca*.035-cresta*.35*(1.-smoothstep(-.1,.5,verso)),0.,1.);
    return vec2(h*libero*(1.-.8*selva), mix(.5,acc,libero)); }
  vec2 stringi(vec2 g){ g=clamp(g/2.5,-1.,1.); return sign(g)*sqrt(abs(g))*.5+.50196; }
  void main(){ vec2 p=uRilDa+(uFetta.xy+vU*uFetta.zw)*${DIM}.; float e=3.2, k=dentro(p); vec2 c=forma(p), X=forma(p+vec2(e,0.)), Y=forma(p+vec2(0.,e));
    float t=2.5; vec2 g=vec2(base(p+vec2(t,0.),k)-base(p-vec2(t,0.),k),base(p+vec2(0.,t),k)-base(p-vec2(0.,t),k))/(2.*t);
    float ripido=smoothstep(.36,.62,length(g)); g+=vec2(X.x-c.x,Y.x-c.x)/e;
    vec2 r=h2(gl_FragCoord.xy+uFetta.xy*9973.); gl_FragColor=vec4(stringi(g)+(r-.5)/255.,.5+clamp(c.x*ripido/${(2 * ALZA).toFixed(1)},-.5,.5),c.y); }`

export class Rilievo {
  constructor(ap) {
    this.ap = ap; this.fatte = 0; this.LATI = 8
    seCambia(() => { if (this.rt && this.rt.width !== ASPETTO.rilievo || !this.rt && ASPETTO.rilievo) { this.rt?.dispose(); this.rt = null; this.fatte = 0; RILIEVO.uRilOk.value = 0 } })
  }
  comincia() {
    const { ap } = this, P = ap.paesaggio, M = ap.M, F = (d, w, h) => { const t = new THREE.DataTexture(d, w, h, THREE.RedFormat, THREE.FloatType); t.needsUpdate = true; return t }, n = ASPETTO.rilievo
    const cx = Math.round((ap.min[0] + ap.max[0]) / 2), cz = Math.round((ap.min[1] + ap.max[1]) / 2); RILIEVO.uRilDa.value.set(cx - DIM / 2, cz - DIM / 2)
    this.alte = F(Float32Array.from(ap.q), M.w, M.h); this.larghe = F(P.lon, P.LW, P.LW)
    const U = { uRilDa: RILIEVO.uRilDa, uFetta: { value: new THREE.Vector4() }, uAlte: { value: this.alte }, uAlteDa: { value: new THREE.Vector2(M.x0, M.z0) }, uAlteDim: { value: new THREE.Vector2(M.w, M.h) }, uAltePasso: { value: M.passo }, uLarghe: { value: this.larghe }, uLargheDim: { value: new THREE.Vector2(P.LW, P.LW) }, uLarghePasso: { value: P.LP }, uLargheDa: { value: P.L0 } }
    for (const k of ['uMappa', 'uMappaDa', 'uMappaDim', 'uBosco', 'uBoscoDa', 'uBoscoDim', 'uQuota0']) U[k] = P.U[k]
    this.scena = new THREE.Scene(); this.cam = new THREE.Camera(); this.maglia = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: VERTICE, fragmentShader: FORMA, uniforms: U, depthTest: false, depthWrite: false, toneMapped: false })); this.maglia.frustumCulled = false; this.scena.add(this.maglia)
    this.rt = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 }); RILIEVO.uRilievo.value = this.rt.texture
  }
  /** Una fetta per fotogramma, o tutto quando si sta ancora aprendo il mondo. */
  aggiorna(subito) {
    if (!ASPETTO.rilievo) { RILIEVO.uRilOk.value = 0; return }
    const N = this.LATI * this.LATI, ok = RILIEVO.uRilOk
    if (this.fatte >= N) { if (ok.value < 1) ok.value = subito ? 1 : Math.min(1, ok.value + 0.02); return }
    if (!this.rt) this.comincia()
    const r = this.ap.r, prima = r.getRenderTarget(), n = this.rt.width, l = n / this.LATI, auto = r.autoClear; r.autoClear = false
    do {
      const i = this.fatte % this.LATI, j = Math.floor(this.fatte / this.LATI); this.maglia.material.uniforms.uFetta.value.set(i / this.LATI, j / this.LATI, 1 / this.LATI, 1 / this.LATI)
      this.rt.viewport.set(i * l, j * l, l, l); this.rt.scissor.set(i * l, j * l, l, l); this.rt.scissorTest = true; this.fatte++
      if (this.fatte === N) this.rt.texture.generateMipmaps = true
      r.setRenderTarget(this.rt); r.render(this.scena, this.cam)
    } while (subito && this.fatte < N)
    r.setRenderTarget(prima); r.autoClear = auto
    if (this.fatte >= N) { this.rt.texture.generateMipmaps = false; this.maglia.material.dispose(); this.maglia.geometry.dispose(); this.alte.dispose(); this.larghe.dispose(); this.scena = this.maglia = null; if (subito) ok.value = 1 }
  }
}
