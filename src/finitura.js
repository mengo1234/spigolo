// La finitura da macchina fotografica del mondo aperto, solo dove la scheda grafica ha margine (ASPETTO.passate): si disegna in alta gamma
// con i bordi lisciati, poi bagliore, ombra negli angoli, raggi di sole e, nelle pose ferme, lo sfondo sfocato. Tutto nello stesso fotogramma:
// nessun ritardo fra il corpo e lo sciatore. Con passate = 0 questo file non crea niente e non costa niente.
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { ASPETTO } from './aspetto.js'

const VERTICE = 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }'
const passata = (uniforms, fragmentShader) => { const m = new THREE.ShaderMaterial({ uniforms, vertexShader: VERTICE, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false }); m.userData.insieme = [0, 0]; return m }
const u = (value) => ({ value })
const PROFONDITA = `uniform highp sampler2D tFondo; uniform vec4 uLente; // vicino, lontano, tangenti di mezzo campo
  float metri(vec2 p){ float z=texture2D(tFondo,p).r; return uLente.x*uLente.y/(uLente.y-z*(uLente.y-uLente.x)); }`

export class Finitura {
  constructor(r) {
    this.r = r; this.fuoco = 0 // metri della cosa a fuoco nelle pose ferme; 0 = tutto nitido
    this.tela = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), null); this.tela.frustumCulled = false
    this.scena = new THREE.Scene(); this.scena.add(this.tela); this.occhio = new THREE.Camera(); this.w = 0
    const mezza = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o })
    this.foto = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.FloatType) })
    this.angoli = [mezza({ type: THREE.UnsignedByteType }), mezza({ type: THREE.UnsignedByteType })]; this.raggi = mezza(); this.giu = [0, 1, 2, 3, 4].map(() => mezza()); this.su = [0, 1, 2, 3].map(() => mezza())
    const lente = this.lente = u(new THREE.Vector4()), fondo = u(this.foto.depthTexture), passo = () => u(new THREE.Vector2())
    // ombra negli angoli: dieci letture a spirale attorno al punto, girate da un punto all'altro; poi si liscia senza passare sopra ai bordi
    this.mAngoli = passata({ tFondo: fondo, uLente: lente, uIntero: passo() }, `varying vec2 v; ${PROFONDITA}
      uniform vec2 uIntero; vec3 posto(vec2 p){ p=(floor(p*uIntero)+.5)/uIntero; float z=metri(p); // sul punto esatto: a cavallo di due verrebbero righe
         return vec3((p*2.-1.)*uLente.zw*z,z); }
      void main(){ vec3 P=posto(v); if(P.z>140.){ gl_FragColor=vec4(1.); return; }
        vec2 e=2./uIntero; vec3 a1=posto(v+vec2(e.x,0.))-P, a2=P-posto(v-vec2(e.x,0.)), b1=posto(v+vec2(0.,e.y))-P, b2=P-posto(v-vec2(0.,e.y)); vec3 n=normalize(cross(abs(a1.z)<abs(a2.z)?a1:a2,abs(b1.z)<abs(b2.z)?b1:b2)); if(n.z>0.) n=-n;
        float giro=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832, R=clamp(P.z*.10,.45,2.6), s=0.; vec2 q=R/(uLente.zw*P.z)*.5; q*=min(1.,.09/max(q.x,q.y));
        for(int k=0;k<10;k++){ float a=float(k)*2.39996+giro, r=sqrt((float(k)+.6)/10.); vec2 o=v+vec2(cos(a),sin(a))*r*q; if(min(o.x,o.y)<0. || max(o.x,o.y)>1.) continue; vec3 d=posto(o)-P; float l=dot(d,d); s+=max(0.,dot(d,n)-.012*P.z*.12)/(l+.03)*smoothstep(R*R*2.2,0.,l); }
        gl_FragColor=vec4(clamp(1.-s*.34*R*mix(1.,0.,smoothstep(70.,140.,P.z)),.0,1.)); }`)
    this.mLiscia = passata({ tFondo: fondo, uLente: lente, tCosa: u(null), uPasso: passo() }, `varying vec2 v; uniform vec2 uPasso; uniform sampler2D tCosa; ${PROFONDITA}
      void main(){ float z=metri(v), t=0., w=0.; for(int j=-2;j<2;j++) for(int i=-2;i<2;i++){ vec2 p=v+(vec2(float(i),float(j))+.5)*uPasso; float k=step(abs(metri(p)-z),.04*z+.05)+.001; t+=texture2D(tCosa,p).r*k; w+=k; } gl_FragColor=vec4(t/w); }`)
    // bagliore: solo quello che è più chiaro della neve al sole, allargato a mezze misure
    this.mGiu = passata({ tCosa: u(null), uPasso: passo(), uSoglia: u(0) }, `varying vec2 v; uniform sampler2D tCosa; uniform vec2 uPasso; uniform float uSoglia;
      vec3 l(vec2 o){ vec3 c=min(texture2D(tCosa,v+o*uPasso).rgb,vec3(60.)); if(uSoglia>0.){ float m=max(c.r,max(c.g,c.b)); c*=smoothstep(uSoglia,uSoglia*2.4,m)/(1.+m*.12/uSoglia); } return c; }
      void main(){ gl_FragColor=vec4(max(vec3(0.),(l(vec2(0.))*4.+l(vec2(1.,1.))+l(vec2(-1.,1.))+l(vec2(1.,-1.))+l(vec2(-1.,-1.)))/8.),1.); }`)
    this.mSu = passata({ tCosa: u(null), tFine: u(null), uPasso: passo() }, `varying vec2 v; uniform sampler2D tCosa,tFine; uniform vec2 uPasso;
      vec3 l(float x,float y){ return texture2D(tCosa,v+vec2(x,y)*uPasso).rgb; }
      void main(){ vec3 c=(l(-1.,0.)+l(1.,0.)+l(0.,1.)+l(0.,-1.))*2.+l(-.7,-.7)+l(.7,-.7)+l(-.7,.7)+l(.7,.7); gl_FragColor=vec4(texture2D(tFine,v).rgb+c/12.*.85,1.); }`)
    // raggi: la luce attorno al sole, stirata via dal sole e fermata da alberi e creste
    this.mRaggi = passata({ tFondo: fondo, tCosa: u(null), uSoleQui: u(new THREE.Vector3()) }, `varying vec2 v; uniform highp sampler2D tFondo; uniform sampler2D tCosa; uniform vec3 uSoleQui;
      void main(){ vec2 d=(uSoleQui.xy-v)/28.; float s=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec2 p=v+d*s; vec3 t=vec3(0.); float k=1.;
        for(int i=0;i<28;i++){ t+=step(.99999,texture2D(tFondo,p).r)*min(texture2D(tCosa,p).rgb,vec3(5.))*k; k*=.955; p+=d; } gl_FragColor=vec4(t/28.*uSoleQui.z,1.); }`)
    this.mFine = passata({ tFoto: u(this.foto.texture), tFondo: fondo, tAngoli: u(this.angoli[1].texture), tBagliore: u(this.su[0].texture), tRaggi: u(this.raggi.texture), uLente: lente, uQuanto: u(new THREE.Vector4()), uPasso: passo() }, `varying vec2 v; uniform sampler2D tFoto,tAngoli,tBagliore,tRaggi; uniform vec4 uQuanto; uniform vec2 uPasso; ${PROFONDITA}
      float cerchio(float z){ return clamp(abs(1./uQuanto.z-1./z)*uQuanto.z*uQuanto.w,0.,1.); }
      void main(){ vec3 c=min(texture2D(tFoto,v).rgb,vec3(60.));
        if(uQuanto.z>0.){ float z=metri(v), r=cerchio(z), w=1.; float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
          for(int k=1;k<30;k++){ float a=float(k)*2.39996+g, l=sqrt(float(k)/30.); vec2 p=v+vec2(cos(a),sin(a))*l*uPasso*11.; float zp=metri(p), rp=zp>z ? min(cerchio(zp),r) : cerchio(zp); float m=smoothstep(l-.12,l+.05,rp); c+=min(texture2D(tFoto,p).rgb,vec3(12.))*m; w+=m; } c/=w; }
        c*=mix(vec3(1.),vec3(texture2D(tAngoli,v).r),vec3(.72,.68,.62)*uQuanto.y); // negli angoli resta un filo di azzurro
        c+=texture2D(tBagliore,v).rgb*uQuanto.x*.10+texture2D(tRaggi,v).rgb;
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`); this.mFine.toneMapped = true
    this.A = new THREE.Vector3()
  }
  misura() {
    const D = this.r.getDrawingBufferSize(new THREE.Vector2()), w = D.x, h = D.y; if (w === this.w && h === this.h) return; this.w = w; this.h = h
    this.foto.setSize(w, h); for (const t of this.angoli) t.setSize(w >> 1, h >> 1); this.raggi.setSize(w >> 2, h >> 2)
    this.giu.forEach((t, k) => t.setSize(Math.max(2, w >> (k + 1)), Math.max(2, h >> (k + 1)))); this.su.forEach((t, k) => t.setSize(Math.max(2, w >> (k + 1)), Math.max(2, h >> (k + 1))))
  }
  fai(m, dove) { this.tela.material = m; this.r.setRenderTarget(dove); this.r.render(this.scena, this.occhio) }
  ritrae(scena, c) {
    const r = this.r, info = r.info.autoReset; this.misura(); r.setRenderTarget(this.foto); r.render(scena, c); r.info.autoReset = false
    const e = c.projectionMatrix.elements, S = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; this.lente.value.set(c.near, c.far, 1 / e[0], 1 / e[5])
    this.mAngoli.uniforms.uIntero.value.set(this.w, this.h); this.fai(this.mAngoli, this.angoli[0]); this.mLiscia.uniforms.tCosa.value = this.angoli[0].texture; this.mLiscia.uniforms.uPasso.value.set(2 / this.w, 2 / this.h); this.fai(this.mLiscia, this.angoli[1])
    const g = this.mGiu.uniforms, s = this.mSu.uniforms; let da = this.foto
    for (const t of this.giu) { g.tCosa.value = da.texture; g.uPasso.value.set(1 / da.width, 1 / da.height); g.uSoglia.value = da === this.foto ? 1.05 / r.toneMappingExposure : 0; this.fai(this.mGiu, t); da = t }
    for (let k = 3; k >= 0; k--) { s.tCosa.value = da.texture; s.tFine.value = this.giu[k].texture; s.uPasso.value.set(1 / da.width, 1 / da.height); this.fai(this.mSu, this.su[k]); da = this.su[k] }
    // il sole è nel quadro, o quasi?
    const A = this.A.copy(LUCE.uSoleV.value).transformDirection(c.matrixWorldInverse), z = -A.z, q = this.mRaggi.uniforms, x = A.x / Math.max(z, 1e-3) * e[0], y = A.y / Math.max(z, 1e-3) * e[5]
    q.uSoleQui.value.set(x * 0.5 + 0.5, y * 0.5 + 0.5, z > 0.1 ? 0.05 * (1 - THREE.MathUtils.smoothstep(Math.max(Math.abs(x), Math.abs(y)), 0.9, 1.7)) : 0); q.tCosa.value = this.giu[0].texture
    if (q.uSoleQui.value.z > 0) this.fai(this.mRaggi, this.raggi); else if (this.acceso) { r.setRenderTarget(this.raggi); r.clear() } this.acceso = q.uSoleQui.value.z > 0
    this.mFine.uniforms.uQuanto.value.set(ASPETTO.bagliore, 1, ASPETTO.sfocato ? this.fuoco : 0, 0.9 * ASPETTO.sfocato); this.mFine.uniforms.uPasso.value.set(this.h / this.w / 1000, 1 / 1000)
    this.fai(this.mFine, null); r.shadowMap.autoUpdate = S; r.info.autoReset = info
  }
  butta() { for (const t of [this.foto, ...this.angoli, this.raggi, ...this.giu, ...this.su]) t.dispose(); this.foto.depthTexture.dispose(); for (const k in this) if (/^m[A-Z]/.test(k)) this[k].dispose(); this.tela.geometry.dispose() }
}
