// Le passate sull'immagine finita, solo ai livelli alti: ombra di contatto dove le cose toccano la neve, un filo di
// bagliore su sole e cristalli, fasci di luce controsole. Lavora sui colori già pronti per lo schermo, così la scena usa
// gli stessi programmi di quando si disegna dritta: accendere e spegnere non ricompila niente.
import * as THREE from 'three'

const VERT = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }'
const PROFONDO = /* glsl */`uniform sampler2D tProf; uniform vec2 uPiani;
  float metri(vec2 q){ float z=texture2D(tProf,q).r; return uPiani.x*uPiani.y/(uPiani.y-z*(uPiani.y-uPiani.x)); }`
const passata = (uniforms, frammento, altro = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms, vertexShader: VERT, fragmentShader: 'varying vec2 v;\n' + frammento, ...altro })

export class Pellicola {
  constructor(r) {
    this.r = r; this.w = this.h = 0; this.programmi = null
    this.cam = new THREE.Camera(); this.sc = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.BufferGeometry(), null); this.q.frustumCulled = false; this.sc.add(this.q)
    this.q.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)); this.q.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2))
    const U = this.U = { tScena: { value: null }, tProf: { value: null }, uPiani: { value: new THREE.Vector2() }, uCampo: { value: new THREE.Vector2() }, uPunto: { value: new THREE.Vector2() }, tAo: { value: null }, tLuce: { value: null }, tLuce2: { value: null }, tRaggi: { value: null }, uSole: { value: new THREE.Vector3() }, uQuanto: { value: new THREE.Vector3() }, tDa: { value: null }, uVerso: { value: new THREE.Vector2() }, uGiri: { value: 8 } }
    // ───── quanto cielo si vede da ogni punto, a mezza finezza: la normale si ricava dalla profondità
    this.mAo = passata(U, /* glsl */`${PROFONDO} uniform vec2 uCampo,uPunto; uniform float uGiri;
      vec3 qui(vec2 q){ float d=metri(q); return vec3((q*2.-1.)*uCampo*d,-d); }
      void main(){
        vec3 p=qui(v); float d=-p.z; if(d>95.){ gl_FragColor=vec4(1.); return; }
        vec3 dx=qui(v+vec2(uPunto.x,0.))-p, sx=p-qui(v-vec2(uPunto.x,0.)), dy=qui(v+vec2(0.,uPunto.y))-p, sy=p-qui(v-vec2(0.,uPunto.y));
        vec3 n=normalize(cross(abs(dx.z)<abs(sx.z)?dx:sx, abs(dy.z)<abs(sy.z)?dy:sy));
        float R=mix(.55,2.2,smoothstep(8.,60.,d)), giro=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283, chiuso=0.;
        vec2 raggio=min(vec2(.12),R/(d*uCampo*2.));
        for(int i=0;i<14;i++){ if(float(i)>=uGiri) break;
          float k=(float(i)+.6)/uGiri, a=giro+float(i)*2.39996; vec3 q=qui(v+vec2(cos(a),sin(a))*raggio*k)-p;
          float l=length(q)+1e-4; chiuso+=max(0.,dot(q/l,n)-.12-.0006*d)*smoothstep(R*1.6,R*.4,l); }
        float o=clamp(1.-chiuso/uGiri*2.5,0.,1.);
        gl_FragColor=vec4(mix(o,1.,smoothstep(55.,95.,d)), floor(d*2.)/255., fract(d*2.), 1.);
      }`)
    this.mSfoca = passata({ tDa: U.tDa, uVerso: U.uVerso }, /* glsl */`uniform sampler2D tDa; uniform vec2 uVerso;
      float m(vec4 t){ return (t.g*255.+t.b)*.5; }
      void main(){ vec4 t=texture2D(tDa,v); float d=m(t), s=t.r, w=1.;
        for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 q=texture2D(tDa,v+uVerso*float(i)); float k=max(0.,1.-abs(m(q)-d)/(.12+d*.025)); s+=q.r*k; w+=k; }
        gl_FragColor=vec4(s/w,t.gb,1.); }`)
    // ───── le luci forti: il disco del sole e i cristalli accesi, non tutta la neve
    this.mForti = passata(U, /* glsl */`uniform sampler2D tScena; uniform vec2 uPunto;
      vec3 f(vec2 q){ vec3 c=texture2D(tScena,q).rgb; return c*smoothstep(.945,1.,min(c.r,c.g)); }
      void main(){ vec2 o=uPunto*2.; gl_FragColor=vec4((f(v)*2.+f(v+vec2(o.x,o.y))+f(v+vec2(-o.x,o.y))+f(v+vec2(o.x,-o.y))+f(v-o))/6.,1.); }`)
    this.mMorbida = passata({ tDa: U.tDa, uVerso: U.uVerso }, /* glsl */`uniform sampler2D tDa; uniform vec2 uVerso;
      void main(){ vec3 c=texture2D(tDa,v).rgb*.227; for(int i=0;i<2;i++){ float o=i==0?1.3846:3.2308, k=i==0?.3162:.0703; c+=(texture2D(tDa,v+uVerso*o).rgb+texture2D(tDa,v-uVerso*o).rgb)*k; } gl_FragColor=vec4(c,1.); }`)
    // ───── i fasci: il cielo vicino al sole, tirato via dal sole; dove c'è una cima o un albero resta l'ombra
    this.mCielo = passata(U, /* glsl */`${PROFONDO} uniform vec3 uSole; uniform vec2 uCampo;
      void main(){ vec2 q=(v-uSole.xy)*uCampo; float l=length(q); gl_FragColor=vec4(vec3(1.,.86,.64)*step(9000.,metri(v))*(exp(-l*5.)*.8+exp(-l*l*160.)*.6),1.); }`)
    this.mTira = passata({ tDa: U.tDa, uSole: U.uSole, uVerso: U.uVerso }, /* glsl */`uniform sampler2D tDa; uniform vec3 uSole; uniform vec2 uVerso;
      void main(){ vec2 passo=(uSole.xy-v)*uVerso.x; vec3 c=vec3(0.); float w=0., k=1.; vec2 q=v; for(int i=0;i<8;i++){ c+=texture2D(tDa,q).rgb*k; w+=k; k*=.93; q+=passo; } gl_FragColor=vec4(c/w,1.); }`)
    // ───── tutto insieme
    this.mFine = passata(U, /* glsl */`uniform sampler2D tScena,tAo,tLuce,tLuce2,tRaggi; ${PROFONDO} uniform vec3 uQuanto; uniform vec2 uPunto;
      float m(vec4 t){ return (t.g*255.+t.b)*.5; }
      void main(){ vec3 c=texture2D(tScena,v).rgb;
        if(uQuanto.x>0.){ float d=metri(v);
          if(d<95.){ vec2 o=uPunto; float s=0., w=1e-4;                                       // fra i quattro vicini conta chi sta alla stessa distanza: niente aloni sui bordi
            for(int i=0;i<4;i++){ vec4 t=texture2D(tAo,v+o*vec2(i<2?-.5:.5, (i==0||i==2)?-.5:.5)); float k=1./(.02+abs(m(t)-d)/d*12.); s+=t.r*k; w+=k; }
            float o1=mix(1.,s/w,uQuanto.x), l=dot(c,vec3(.3,.6,.1));
            c*=mix(vec3(1.),mix(vec3(.50,.60,.80),vec3(1.),o1),1.-.45*smoothstep(.7,.95,l)); } } // la neve in pieno sole si scurisce meno, e verso l'azzurro
        vec3 b=(texture2D(tLuce,v).rgb*.6+texture2D(tLuce2,v).rgb*.9)*uQuanto.y+texture2D(tRaggi,v).rgb*uQuanto.z;
        c=1.-(1.-c)*(1.-clamp(b,0.,1.));
        c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
        gl_FragColor=vec4(c,1.); }`)
    const nero = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); nero.needsUpdate = true; this.nero = nero
  }

  /** I programmi si preparano prima, a parte: finché non sono pronti si disegna senza passate. */
  prepara() {
    return (this.programmi ??= (async () => {
      const tutti = [this.mAo, this.mSfoca, this.mForti, this.mMorbida, this.mCielo, this.mTira, this.mFine]
      const s = { traverse: (f) => tutti.forEach((material) => f(Object.assign(new THREE.Mesh(this.q.geometry, material)))), traverseVisible() {} }
      for (const rt of [this.bersaglio(4, 4), null]) { const p = this.r.getRenderTarget(); this.r.setRenderTarget(rt); const pr = this.r.compileAsync(s, this.cam, this.sc); this.r.setRenderTarget(p); await pr; rt?.dispose() }
      this.pronta = true
    })())
  }

  bersaglio(w, h, o = {}) { return new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { depthBuffer: false, ...o }) }

  /** Le immagini di lavoro, della misura giusta; si rifanno solo se cambia. */
  misura(w, h) {
    if (w === this.w && h === this.h && this.scena) return
    this.libera(); this.w = w; this.h = h
    const s = this.scena = this.bersaglio(w, h, { depthBuffer: true, samples: 4, minFilter: THREE.LinearFilter })
    s.texture.internalFormat = 'RGBA8'; s.texture.colorSpace = THREE.SRGBColorSpace; s.isXRRenderTarget = true // così three ci scrive come sullo schermo: stessi colori, stessi programmi
    s.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType)
    this.ao = [0, 1].map(() => this.bersaglio(w / 2, h / 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }))
    this.l1 = [0, 1].map(() => this.bersaglio(w / 4, h / 4)); this.l2 = [0, 1].map(() => this.bersaglio(w / 12, h / 12)); this.rg = [0, 1].map(() => this.bersaglio(w / 4, h / 4))
  }
  libera() { if (!this.scena) return; this.scena.depthTexture.dispose(); for (const t of [this.scena, ...this.ao, ...this.l1, ...this.l2, ...this.rg]) t.dispose(); this.scena = null; this.w = 0 }

  fai(m, dove) { this.q.material = m; this.r.setRenderTarget(dove); this.r.render(this.sc, this.cam) }

  /** Q: { ao: 0-2, bagliore, raggi }; sole: da dove viene la luce. */
  disegna(scena, c, Q, sole) {
    const r = this.r, U = this.U, auto = r.shadowMap.autoUpdate
    r.setRenderTarget(this.scena); r.render(scena, c)
    r.shadowMap.autoUpdate = false
    const e = c.projectionMatrix.elements; U.tScena.value = this.scena.texture; U.tProf.value = this.scena.depthTexture; U.uPiani.value.set(c.near, c.far); U.uCampo.value.set(1 / e[0], 1 / e[5]); U.uPunto.value.set(1 / this.ao[0].width, 1 / this.ao[0].height)
    U.tAo.value = U.tLuce.value = U.tLuce2.value = U.tRaggi.value = this.nero; U.uQuanto.value.set(0, 0, 0)
    if (Q.ao) {
      U.uGiri.value = Q.ao > 1 ? 14 : 8; this.fai(this.mAo, this.ao[0])
      U.tDa.value = this.ao[0].texture; U.uVerso.value.set(U.uPunto.value.x, 0); this.fai(this.mSfoca, this.ao[1])
      U.tDa.value = this.ao[1].texture; U.uVerso.value.set(0, U.uPunto.value.y); this.fai(this.mSfoca, this.ao[0])
      U.tAo.value = this.ao[0].texture; U.uQuanto.value.x = 0.9
    }
    if (Q.bagliore) {
      this.fai(this.mForti, this.l1[0])
      const sfoca = (a, b, da, k) => { U.tDa.value = da.texture; U.uVerso.value.set(k / a.width, 0); this.fai(this.mMorbida, b); U.tDa.value = b.texture; U.uVerso.value.set(0, k / a.height); this.fai(this.mMorbida, a) }
      sfoca(this.l2[0], this.l2[1], this.l1[0], 1.4); sfoca(this.l1[0], this.l1[1], this.l1[0], 1)
      U.tLuce.value = this.l1[0].texture; U.tLuce2.value = this.l2[0].texture; U.uQuanto.value.y = 0.55
    }
    if (Q.raggi) {
      const s = (this.v ??= new THREE.Vector3()).copy(sole).multiplyScalar(1000).add(c.position).project(c), davanti = (this.d ??= new THREE.Vector3()).copy(sole).applyMatrix4((this.g ??= new THREE.Matrix4()).extractRotation(c.matrixWorldInverse)).z < -0.15
      const dentro = davanti ? 1 - THREE.MathUtils.smoothstep(Math.max(Math.abs(s.x), Math.abs(s.y)), 1, 1.7) : 0
      if (dentro > 0.01) {
        U.uSole.value.set(s.x / 2 + 0.5, s.y / 2 + 0.5, 0); this.fai(this.mCielo, this.rg[0])
        U.tDa.value = this.rg[0].texture; U.uVerso.value.x = 0.11; this.fai(this.mTira, this.rg[1])
        U.tDa.value = this.rg[1].texture; U.uVerso.value.x = 0.016; this.fai(this.mTira, this.rg[0])
        U.tRaggi.value = this.rg[0].texture; U.uQuanto.value.z = 0.42 * dentro
      }
    }
    this.fai(this.mFine, null); r.shadowMap.autoUpdate = auto
  }
}
