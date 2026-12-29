// L'acqua smossa: gocce che filano, lembi d'acqua che si strappano, anelli e schiuma sul pelo. Niente nuvole: quelle sono neve (spruzzi.js).
// Le gocce volano da sole sulla scheda grafica: qui si scrive solo quando e dove nascono, poi posizione, peso ed età li fa il disegno.
import * as THREE from 'three'
import { GLSL_ARIA } from './luce.js'

const caso = (a, b) => a + Math.random() * (b - a), GOCCIA = 0, LEMBO = 1, ANELLO = 2, CHIAZZA = 3, PASSO = 12
const RUMORE = /* glsl */`
  float cs_(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float ru_(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(cs_(i),cs_(i+vec2(1.,0.)),f.x),mix(cs_(i+vec2(0.,1.)),cs_(i+vec2(1.,1.)),f.x),f.y); }
  float fb_(vec2 p){ return ru_(p)*.5+ru_(p*2.13+7.1)*.3+ru_(p*4.57+3.3)*.2; }
  /* la schiuma è una rete di bolle: fili chiari attorno a buchi, che si aprono invecchiando */
  float rete_(vec2 p){ vec2 q=p+.35*vec2(ru_(p*1.7),ru_(p*1.7+9.)); vec2 i=floor(q),f=fract(q); float a=8.,b=8.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=vec2(float(x),float(y)); vec2 d=c+vec2(cs_(i+c),cs_(i+c+31.7))-f; float l=dot(d,d); if(l<a){b=a;a=l;}else if(l<b)b=l; } return 1.-smoothstep(.02,.32,sqrt(b)-sqrt(a)); }`

export class Gocce {
  constructor(scena, n = 2200) {
    this.n = n; this.i = 0; this.t = 0; this.fino = 0; this.da = 1e9; this.a = -1; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3])
    this.D = new Float32Array(n * PASSO); this.buf = new THREE.InstancedInterleavedBuffer(this.D, PASSO); this.buf.setUsage(THREE.DynamicDrawUsage); for (const [k, da] of [['dove', 0], ['moto', 4], ['altro', 8]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(this.buf, 4, da)); g.instanceCount = n
    for (let i = 0; i < n; i++) this.D[i * PASSO + 3] = -99
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uOra: { value: 0 } },
      vertexShader: /* glsl */`
      attribute vec4 dove, moto, altro; uniform float uOra; varying vec2 vQ; varying float vK, vTipo, vSeme, vSu;
      void main(){
        float t=uOra-dove.w, dura=moto.w, tipo=altro.y, k=t/dura; vK=k; vTipo=tipo; vSeme=altro.z; vQ=position.xy; vSu=1.;
        if(k<0.||k>=1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
        float r=altro.x;
        if(tipo>1.5){ r*=tipo<2.5 ? .25+1.6*sqrt(k) : .45+.75*sqrt(k); float a=vSeme*6.283, c=cos(a), s=sin(a); vec3 p=dove.xyz+vec3(moto.x,0.,moto.z)*(1.-exp(-t*1.4))/1.4+vec3(c*vQ.x-s*vQ.y,.022+.004*vSeme,s*vQ.x+c*vQ.y)*r; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); return; }
        float at=tipo<.5?.35:1.1, f=(1.-exp(-at*t))/at; vec3 v=vec3(moto.xyz)*exp(-at*t)-vec3(0.,9.81*f,0.), p=dove.xyz+moto.xyz*f-vec3(0.,9.81*(t-f)/at,0.);
        vec4 mv=viewMatrix*vec4(p,1.); vec2 vv=(mat3(viewMatrix)*v).xy; float l=length(vv); vec2 asse=l>.05?vv/l:vec2(1.,0.), sc=vec2(r);
        if(tipo<.5) sc.x+=min(l*.006,r*2.5); else { r*=.55+1.1*sqrt(k); sc=vec2(r*(1.+min(l*.05,.45)),r*.9); }
        sc=min(sc,vec2(-mv.z*.2)); vec2 o=vQ*sc; o=vec2(asse.x*o.x-asse.y*o.y,asse.y*o.x+asse.x*o.y); vSu=p.y+(vec3(o,0.)*mat3(viewMatrix)).y-altro.w; gl_Position=projectionMatrix*(mv+vec4(o,0.,0.));
      }`,
      fragmentShader: /* glsl */`
      ${GLSL_ARIA}
      ${RUMORE}
      varying vec2 vQ; varying float vK, vTipo, vSeme, vSu;
      void main(){
        float d=length(vQ), a; vec3 c;
        if(vTipo<.5){ a=smoothstep(1.,.45,d)*.92; float luce=smoothstep(.55,.0,length(vQ-vec2(-.1,.35))); c=mix(vec3(.50,.64,.74),vec3(1.05,1.05,1.03),.35+.65*luce); }
        else if(vTipo<1.5){ float n=fb_(vQ*vec2(3.1,4.6)+vSeme*40.)*.62+ru_(vQ*vec2(11.,15.)+vSeme*90.)*.38; vec2 h=vQ*vec2(12.,12.)+vSeme*70.; float g=cs_(floor(h))*smoothstep(.5,.2,length(fract(h)-.5))*1.02; float s=mix(.34,.72,vK)+.34*d*d; a=smoothstep(s,s+.20,n)*.5+smoothstep(.78,.9,g)*(1.-d)*.8; a*=smoothstep(1.,.75,d)*(1.-vK*vK); c=mix(vec3(.60,.72,.80),vec3(.98,1.,1.01),smoothstep(s,s+.35,n)); }
        else if(vTipo<2.5){ float n=ru_(vQ*5.+vSeme*30.); a=smoothstep(.07,.0,abs(d-.90-.04*(n-.5)))*(1.-vK)*(1.-vK)*.09*(.4+.6*n); c=vec3(.90,.95,.98); }
        else { float n=fb_(vQ*2.4+vSeme*50.), s=.18+.62*vK; a=smoothstep(s,s+.3,n*(1.15-d*d))*mix(1.,rete_(vQ*7.+vSeme*20.),.35+.6*vK)*(1.-vK)*.85; c=vec3(.88,.93,.96); }
        a*=smoothstep(-.03,.03,vSu); if(a<.015) discard; gl_FragColor=vec4(ariaNeve(c),min(a,1.));
      }` }))
    this.m.frustumCulled = false; this.m.renderOrder = 4; this.m.visible = false; this.m.userData.senzaPiede = true; scena.add(this.m)
  }
  nasce(tipo, x, y, z, vx, vy, vz, r, dura, pelo) {
    const i = this.i, D = this.D, k = i * PASSO; this.i = (i + 1) % this.n; D[k] = x; D[k + 1] = y; D[k + 2] = z; D[k + 3] = this.t; D[k + 4] = vx; D[k + 5] = vy; D[k + 6] = vz; D[k + 7] = dura; D[k + 8] = r; D[k + 9] = tipo; D[k + 10] = Math.random(); D[k + 11] = pelo; this.fino = Math.max(this.fino, this.t + dura); this.da = Math.min(this.da, i); this.a = Math.max(this.a, i)
  }
  goccia(x, y, z, vx, vy, vz, r = caso(0.006, 0.02), pelo = y - 0.05) { this.nasce(GOCCIA, x, y, z, vx, vy, vz, r, Math.min(2.4, 0.15 + (vy + Math.sqrt(Math.max(0, vy * vy + 19.6 * Math.max(0.02, y - pelo)))) / 9.4), pelo) }
  lembo(x, y, z, vx, vy, vz, r = caso(0.14, 0.32), pelo = y - 0.05) { this.nasce(LEMBO, x, y, z, vx, vy, vz, r, caso(0.35, 0.6) + Math.max(0, vy) * 0.07, pelo) }
  anello(x, y, z, r, dura = 1.6) { this.nasce(ANELLO, x, y, z, 0, 0, 0, r, dura, y) }
  chiazza(x, y, z, vx, vz, r, dura = 3) { this.nasce(CHIAZZA, x, y, z, vx, 0, vz, r, dura, y) }
  /** Un tonfo: la corona che si apre, le gocce che la bucano, gli anelli e la schiuma che restano. */
  corona(x, y, z, vx, vz, n, forza, larga = 0.35, piatta = true) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = Math.sin(a), c = Math.cos(a), f = forza * caso(0.5, 1.15), r = larga * caso(0.5, 1.2); if (i % 3 === 0) this.lembo(x + s * r, y + 0.03, z + c * r, s * f * 1.3 + vx * 0.35, f * 2.5, c * f * 1.3 + vz * 0.35, caso(0.12, 0.24) * (0.7 + 0.5 * forza), y - 0.04); else this.goccia(x + s * r, y + 0.03, z + c * r, s * f * 1.8 + vx * 0.35, f * caso(1.8, 4), c * f * 1.8 + vz * 0.35, caso(0.005, 0.02), y - 0.04) }
    if (piatta) this.onda?.(x, z, 0.5 + 0.5 * forza); if (piatta && n > 8) { this.anello(x, y, z, 0.5 * (0.6 + 0.6 * forza) * (larga + 0.5), 0.8); for (let i = 0; i < Math.min(9, n / 5); i++) this.chiazza(x + caso(-1, 1) * larga * 1.6, y, z + caso(-1, 1) * larga * 1.6, vx * 0.3 + caso(-0.4, 0.4), vz * 0.3 + caso(-0.4, 0.4), larga * caso(0.7, 1.5), caso(2.2, 4.2)) }
  }
  passo(dt) {
    this.t += dt; if (!(this.m.visible = this.t < this.fino)) { if (this.t > 600) { this.t = 0; this.fino = 0; for (let i = 0; i < this.n; i++) this.D[i * PASSO + 3] = -99; this.da = 0; this.a = this.n - 1 } if (this.a < 0) return } // l'orologio riparte: coi secondi grandi i numeri perdono finezza
    this.m.material.uniforms.uOra.value = this.t; if (this.a >= 0) { this.buf.needsUpdate = true; this.da = 1e9; this.a = -1 }
  }
}

/** Il nastro di schiuma dietro a chi scivola o nuota: denso e mosso appena passato, poi due creste che si allargano e si sfilacciano. */
export class Scia {
  constructor(scena, y, n = 110) {
    this.n = n; this.y = y; this.punti = []; const g = this.g = new THREE.BufferGeometry(), I = []; this.P = new Float32Array(n * 6); this.C = new Float32Array(n * 6); for (let i = 0; i < n - 1; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('dati', new THREE.BufferAttribute(this.C, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I)
    this.o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: /* glsl */`attribute vec3 dati; varying vec3 vD; varying vec2 vP; void main(){ vD=dati; vP=position.xz; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
      fragmentShader: /* glsl */`
      ${GLSL_ARIA}
      ${RUMORE}
      varying vec3 vD; varying vec2 vP;
      void main(){ // vD: di traverso −1..1, età 0..1, forza
        float u=abs(vD.x), t=vD.y, n=fb_(vP*2.6), m=fb_(vP*9.+4.), orlo=u+.62*(n-.5)+.30*(m-.5);
        float dentro=(1.-smoothstep(.15,.85,orlo))*(1.-smoothstep(.0,.24,t)), cresta=smoothstep(.42,.70,orlo)*(1.-smoothstep(.74,.95,orlo))*(1.-.6*t), denso=max(dentro,cresta)*vD.z;
        float bolle=mix(1.,rete_(vP*6.5),.45+.55*smoothstep(.0,.25,t)), s=.30+.5*t, a=smoothstep(s,s+.42,denso*(.45+.75*n)+.30*(m-.5))*mix(.80,.5,t)*bolle*(1.-smoothstep(.55,1.,t));
        a*=1.-smoothstep(.93,1.,u); if(a<.012) discard; gl_FragColor=vec4(ariaNeve(mix(vec3(.55,.68,.76),vec3(.93,.97,.99),smoothstep(.15,.75,a*(.5+.8*m)))),a);
      }` })); this.o.frustumCulled = false; this.o.renderOrder = 2; this.o.visible = false; this.o.userData.senzaPiede = true; scena.add(this.o)
  }
  passo(dt, x, z, larga, forza) {
    const L = this.punti, DURA = 5; for (const p of L) { p.t += dt; p.l += dt * 1.15 * Math.exp(-p.t * 0.6) } while (L.length && L[L.length - 1].t > DURA) L.pop()
    if (forza > 0) { const u = L[0]; if (u?.testa) Object.assign(u, { x, z, l: larga * 0.5, k: forza, t: 0 }); else L.unshift({ x, z, l: larga * 0.5, k: forza, t: 0, testa: true }); if (!L[1] || Math.hypot(L[1].x - x, L[1].z - z) > 0.4) { L[0].testa = false; L[0].l = larga; L.unshift({ x, z, l: larga * 0.5, k: forza, t: 0, testa: true }); if (L.length > this.n) L.pop() } } else if (L[0]?.testa) { L[0].testa = false; L[0].k = 0; L[0].l = larga } // la testa del nastro segue chi passa: niente scatti, e la punta è stretta; finito il passaggio si chiude sfumando
    if (!(this.o.visible = L.length > 1)) return
    const { P, C, y } = this, n = L.length; for (let i = 0; i < n; i++) {
      const p = L[i], a = L[i ? i - 1 : 0], b = L[i + 1 < n ? i + 1 : i], dx = b.x - a.x, dz = b.z - a.z, m = Math.sqrt(dx * dx + dz * dz) || 1, nx = -dz / m * p.l, nz = dx / m * p.l, o = i * 6
      P[o] = p.x - nx; P[o + 1] = P[o + 4] = y + 0.016; P[o + 2] = p.z - nz; P[o + 3] = p.x + nx; P[o + 5] = p.z + nz; C[o] = -1; C[o + 3] = 1; C[o + 1] = C[o + 4] = p.t / DURA; C[o + 2] = C[o + 5] = i < n - 1 ? p.k : 0
    }
    this.g.setDrawRange(0, (n - 1) * 6)
    this.g.attributes.position.needsUpdate = this.g.attributes.dati.needsUpdate = true
  }
}
