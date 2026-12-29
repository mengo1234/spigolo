// Quello che fa un colpo, tutto in un disegno solo: la nebbia, le lamine, le corone e le gocce del sangue, la neve che schizza, schegge,
// scintille, il tracciante con la sua scia, il chiarore sulla neve e i fori nei muri. La strada di ogni pezzo la calcola la scheda grafica
// (spinta, attrito, peso): il processore scrive solo quando qualcosa parte. Posti contati: i più vecchi lasciano il posto ai nuovi.
import * as THREE from 'three'
import { GLSL_ARIA } from './luce.js'
import { perLivello } from './qualita.js'

/** folto: quanti pezzi per ogni colpo, rispetto al disegno pieno. */
export const MISURE = { posti: 900, folto: 1 }
perLivello(MISURE, { leggera: { posti: 420, folto: 0.5 }, media: { posti: 620, folto: 0.72 }, ultra: { posti: 900, folto: 1 } })
export const NEBBIA = 0, GOCCIA = 1, LAMINA = 2, CORONA = 3, SCHEGGIA = 4, SCINTILLA = 5, TRACCIA = 6, VAPORE = 7, CHIARORE = 8, FORO = 9
const MASSIMO = 900, FORI = 36, PASSO = 20

/** La trama da cui nascono tutte le forme, che si ripete senza giunte: r nuvole larghe, g fini, b macchioline tonde, a fili. */
let trama = null
export function grana() {
  if (trama) return trama
  const L = 256, d = new Uint8Array(L * L * 4), h = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n) }, mod = (a, n) => ((a % n) + n) % n
  const r = (x, y, n, m, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, k) => h(mod(p, n), mod(k, m), s); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b }
  const onde = (u, v, n, m, s) => r(u * n, v * m, n, m, s) * 0.5 + r(u * n * 2, v * m * 2, n * 2, m * 2, s + 1) * 0.27 + r(u * n * 4, v * m * 4, n * 4, m * 4, s + 2) * 0.15 + r(u * n * 8, v * m * 8, n * 8, m * 8, s + 3) * 0.08, su = (x) => Math.max(0, Math.min(255, 255 * ((x - 0.5) * 1.7 + 0.5)))
  const gocce = new Float32Array(L * L); for (let k = 0; k < 150; k++) { const x = h(k, 1, 9) * L, y = h(k, 2, 9) * L, R = 2 + 8 * h(k, 3, 9) ** 3; for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) { const q = mod(Math.floor(y) + j, L) * L + mod(Math.floor(x) + i, L), l = Math.hypot(Math.floor(x) + i - x, Math.floor(y) + j - y) / R; if (l < 1) gocce[q] = Math.max(gocce[q], Math.sqrt(1 - l * l) * Math.min(1, 0.45 + R / 12)) } }
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const u = i / L, v = j / L, k = (j * L + i) * 4; d[k] = su(onde(u, v, 4, 4, 1)); d[k + 1] = su(onde(u, v, 12, 12, 11)); d[k + 2] = 255 * gocce[j * L + i]; d[k + 3] = su(onde(u, v, 22, 3, 21)) } // i fili: fitti di traverso, lunghi per il lungo
  const t = trama = new THREE.DataTexture(d, L, L); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
}
/** Il fuoco non segue la luce del giorno: esce dello stesso chiarore a qualunque esposizione. */
export const GLSL_FUOCO = /* glsl */`vec3 fuoco(vec3 c){ return uLineare>.5 ? pow(max(c,vec3(0.)),vec3(2.2))/max(.05,uEspo) : c; }`

const VERTICI = /* glsl */`
  attribute vec4 posto,moto,come,tinta,altro; uniform float uT; uniform vec3 uSole;
  varying vec2 vU; varying float vE,vS,vK,vM; varying vec4 vC; varying vec3 vL; varying vec2 vG;
  void main(){
    float t=uT-posto.w, e=t/come.z; vK=come.x; vE=clamp(e,0.,1.); vS=come.w; vC=tinta; vM=altro.w; vU=position.xy; vG=vec2(1.,0.); vL=normalize(mat3(viewMatrix)*uSole);
    if(t<0.||e>=1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
    float k=max(moto.w,.02), q=(1.-exp(-k*t))/k, g=altro.x, T=come.x; vec3 p=posto.xyz, v=moto.xyz;
    if(T<5.5&&T!=2.&&T!=3.){ p+=v*q; p.y+=g*(q-t)/k; v=v*exp(-k*t); v.y-=g*q; }
    float D=max(.2,distance(cameraPosition,p)), dim=come.y*mix(1.,altro.y,1.-exp(-vE*4.)), lontano=1.+.9*smoothstep(12.,55.,D); // da lontano un colpo deve leggersi lo stesso
    vec4 m=viewMatrix*vec4(p,1.); vec2 s=position.xy;
    if(T<.5||T==3.){ if(T==3.) dim*=1.-exp(-vE*7.); float a=vS*6.283+(T<.5?vE*(vS-.5)*1.4:0.); vec2 c=vec2(cos(a),sin(a)); vG=c; m.xyz*=1.-min(.5,.14/D); m.xy+=vec2(s.x*c.x-s.y*c.y,s.x*c.y+s.y*c.x)*dim*lontano; }
    else if(T==1.||T==5.){ // tirata lungo la corsa, come la vede un occhio (o una macchina da presa)
      vec3 w=mat3(viewMatrix)*v; float l=length(w.xy), fino=max(dim,D*.0011); vec2 a=l>.02?w.xy/l:vec2(1.,0.); vC.a*=min(1.,dim/fino*1.6); float lungo=fino+l*(T==1.?.0085:.013); m.xy+=a*s.x*lungo+vec2(-a.y,a.x)*s.y*fino; vG=vec2(fino/lungo,0.); }
    else if(T==4.){ float a=vS*40.+vE*come.z*altro.z, b=vS*17.+vE*come.z*altro.z*.7; vec2 c=vec2(cos(a),sin(a)); s*=vec2(1.,.12+.88*abs(cos(b)))*vec2(1.,altro.y); dim=max(come.y,D*.0009); m.xy+=vec2(s.x*c.x-s.y*c.y,s.x*c.y+s.y*c.x)*dim; vG=vec2(cos(b),sin(b)); }
    else if(T==8.){ vec3 a=normalize(vec3(1.,moto.x,0.)), b=normalize(vec3(0.,moto.z,1.)); m=viewMatrix*vec4(posto.xyz+(a*s.x+b*s.y)*dim+vec3(0.,.02,0.),1.); m.xyz*=1.-min(.3,.05/length(m.xyz)); }
    else if(T==9.){ vec3 n=moto.xyz, a=normalize(abs(n.y)>.9?cross(n,vec3(1.,0.,0.)):cross(n,vec3(0.,1.,0.))), b=cross(n,a); m=viewMatrix*vec4(posto.xyz+(a*s.x+b*s.y)*dim+n*.004,1.); m.xyz*=1.-min(.3,.02/length(m.xyz)); }
    else { // un nastro da A a B, sempre di taglio verso chi guarda
      vec3 A,B; float x=s.x*.5+.5;
      if(T==2.){ float L=altro.z*(1.-exp(-vE*6.)); vec3 u=normalize(moto.xyz); A=p+u*L*.32*vE*vE; B=p+u*L; float cala=g*t*t*.5; A.y-=cala*.35; B.y-=cala; }
      else if(T==6.){ float L=length(moto.xyz), testa=min(1.,e*1.25), coda=clamp(e*1.25-altro.z/L,0.,1.); A=p+moto.xyz*coda; B=p+moto.xyz*testa; }
      else { A=p; B=p+moto.xyz; A.y+=t*.05; B.y+=t*.05; }
      vec3 a=(viewMatrix*vec4(A,1.)).xyz, b=(viewMatrix*vec4(B,1.)).xyz; if(a.z>-.1) a=mix(b,a,clamp((b.z+.1)/(b.z-a.z),0.,1.)); vec3 c=mix(a,b,x), lato=cross(b-a,-c); float ll=length(lato); lato=ll>1e-5?lato/ll:vec3(0.,1.,0.);
      float w=T==2.?dim*lontano:max(dim,-c.z*(T==6.?.0016:.0012)); if(T!=2.) vC.a*=min(1.,dim/w*2.); m=vec4(c+lato*s.y*w,1.); if(T==2.){ m.xyz*=1.-min(.4,.10/D); vG=normalize(b.xy-a.xy+vec2(1e-5,0.)); vC.a*=smoothstep(.12,.45,length((b-a).xy)/max(.01,length(b-a))); } // visto d'infilata un nastro sparisce: lì ci pensa la corona
    }
    gl_Position=projectionMatrix*m;
  }`
const COLORI = /* glsl */`${GLSL_ARIA} ${GLSL_FUOCO}
  varying vec2 vU; varying float vE,vS,vK,vM; varying vec4 vC; varying vec3 vL; varying vec2 vG; uniform sampler2D uN;
  // un liquido (o una polvere) spesso s: sottile è acceso e lascia passare la luce, spesso è scuro; il bordo si piega verso il sole
  vec4 corpo(float s,float a){ vec3 n=normalize(vec3(-dFdx(s),-dFdy(s),0.)*(vM>.5?9.:5.)+vec3(0.,0.,1.)*(vM>.5?.30:.55)); float l=dot(n,vL)*.5+.5; vec3 c;
    if(vM>.5){ c=mix(vC.rgb,vC.rgb*vec3(.34,.12,.14),smoothstep(.04,.42,s))*(.72+.5*l); c+=vec3(1.,.86,.80)*pow(max(0.,dot(n,normalize(vL+vec3(0.,0.,1.)))),70.)*.75; }
    else c=vC.rgb*mix(vec3(.50,.60,.80),vec3(1.07,1.04,1.),smoothstep(.2,.85,l));
    return vec4(ariaNeve(c)*a,a); }
  void main(){
    float T=floor(vK+.5), r=length(vU); vec4 o=vec4(0.);
    if(T<.5){ vec2 u=vU*.21+vec2(vS*7.1,vS*3.7); float n=texture2D(uN,u+vec2(0.,vE*.03)).r*.62+texture2D(uN,u*2.3-vec2(vE*.05,0.)).g*.38, f=(1.-r)*1.35+(n-.52)*1.7-vE*.55; float a=smoothstep(0.,vM>.5?.75:.95,f)*min(1.,(1.-r)*5.)*vC.a*min(1.,vE*14.)*pow(1.-vE,1.15); if(a<.008) discard;
      vec3 c=vC.rgb*mix(vec3(.55,.63,.80),vec3(1.06,1.02,.97),clamp((vG.x*vU.x*vL.x+vU.y*vL.y)*.5+.5+(n-.5)*.6,0.,1.)); o=vec4(ariaNeve(c)*a,a); }
    else if(T<1.5){ vec2 u=vU; float x=u.x*.5+.5, w=mix(.35,1.,smoothstep(0.,.8,x))*sqrt(max(0.,1.-pow(abs(u.x),mix(6.,2.,vG.x)))); float q=1.-abs(u.y)/max(.02,w); if(q<=0.) discard; float a=smoothstep(0.,.7,q)*vC.a*(1.-smoothstep(.9,1.,vE)); vec3 c=mix(vC.rgb*.95,vC.rgb*vec3(.42,.16,.18),smoothstep(.2,1.,q)*vM); c+=vec3(1.,.85,.8)*smoothstep(.72,.95,q)*smoothstep(.62,.8,x)*.55*vM; if(vM<.5) c=vC.rgb; o=vec4(ariaNeve(c)*a,a); }
    else if(T<3.5){ // lamina e corona: la stessa pelle di liquido che si strappa in fili e poi in gocce, una vista di fianco e una di fronte
      float x,y,lati; if(T<2.5){ x=vU.x*.5+.5; float apre=mix(.20,1.,pow(x,.75)); y=vU.y/apre; lati=1.-y*y; y=y*.19; } else { x=r; y=atan(vU.y,vU.x)/6.28318; lati=1.; }
      if(lati<=0.||x>=1.) discard; float storce=texture2D(uN,vU*.23+vec2(vS*2.3,vS*6.1)).r-.5, storce2=texture2D(uN,vU*.6+vec2(vS*4.1,vS)).g-.5; y+=(storce*.11+storce2*.035)*smoothstep(.05,.8,x)*(T<2.5?.8:1.); /* i fili non sono mai diritti */ float giri=1., z=x*.24-vE*.10+vS*5.3, f1=texture2D(uN,vec2(y*giri+vS*3.1,z)).a, f2=texture2D(uN,vec2(y*giri*2.+vS*1.7,z*1.6+.3)).a, n=texture2D(uN,vec2(y*giri+vS,x*.5+vS*2.)).r, s=f1*.46+f2*.24+n*.46;
      float punta=texture2D(uN,vec2(y*giri+vS*9.,.37+vS)).a, fine=mix(.42,1.05,punta); // ogni filo arriva dove arriva
      float soglia=.40+.46*pow(x/fine,1.7)+.95*vE*vE*vE-.30*(1.-smoothstep(0.,.42,x))*(1.-vE)+.30*(1.-smoothstep(0.,.25,lati)); float h=s-soglia, a=smoothstep(0.,.055,h);
      float b=texture2D(uN,vec2(y*giri*(T<2.5?2.6:3.)+vS*4.,x*1.1-vE*.22+vS)).b*smoothstep(.25,.55,x)*smoothstep(1.,.8,x)*smoothstep(0.,.3,lati); float ab=smoothstep(.30,.5,b-vE*vE*vE*.6); if(ab>a){ a=ab; h=b*.28; }
      a*=vC.a*(1.-smoothstep(.86,1.,vE)); if(a<.01) discard; o=corpo(max(0.,h),a); }
    else if(T<4.5){ float a=1.-smoothstep(.78,1.,max(abs(vU.x+vU.y*(vS-.5)),abs(vU.y)))*1.; a*=vC.a*(1.-smoothstep(.8,1.,vE)); if(a<.02) discard; o=vec4(ariaNeve(vC.rgb*(.62+.5*abs(vG.x*vL.z+vG.y*vL.y)))*a,a); }
    else if(T<5.5){ float x=vU.x*.5+.5, q=max(0.,1.-abs(vU.y))*smoothstep(0.,.6,x)*(1.-smoothstep(.9,1.,x)), a=q*vC.a*(1.-vE*vE); if(a<.01) discard; o=vec4(fuoco(mix(vC.rgb,vec3(1.,.95,.8),q*q*(1.-vE))*1.5)*a,a*.9); }
    else if(T<6.5){ float x=vU.x*.5+.5, q=1.-abs(vU.y), a=smoothstep(0.,.9,q)*pow(x,1.6)*(1.-smoothstep(.97,1.,x))*vC.a; if(a<.01) discard; o=vec4(fuoco(mix(vC.rgb,vec3(1.,.97,.86),smoothstep(.45,1.,q)*x)*1.7)*a,a*.85); }
    else if(T<7.5){ float x=vU.x*.5+.5, n=texture2D(uN,vec2(x*3.+vS,vU.y*.08+vE*.1+vS)).r, a=(1.-abs(vU.y))*smoothstep(.25,.7,n+.25*(1.-vE))*pow(1.-vE,1.6)*vC.a*smoothstep(0.,.06,x)*(1.-smoothstep(.7,1.,x)); if(a<.006) discard; o=vec4(ariaNeve(vC.rgb)*a,a); }
    else if(T<8.5){ float a=pow(max(0.,1.-r),2.2)*mix(1.,.05,clamp(uNeveLuce.g*uInsieme,0.,1.))*vC.a*(1.-vE)*(1.-vE); if(a<.004) discard; o=vec4(fuoco(vC.rgb)*a*.55,0.); }
    else { float n=texture2D(uN,vU*.12+vS).r, m=texture2D(uN,vU*.3+vS*2.).g, buco=1.-smoothstep(.16,.24,r+(m-.5)*.10), cratere=1.-smoothstep(.38,.62,r+(n-.5)*.55+(m-.5)*.3), alone=(1.-smoothstep(.35,1.,r))*.38; float a=max(max(buco,cratere*.92),alone)*vC.a*(1.-smoothstep(.93,1.,vE)); if(a<.02) discard;
      vec3 c=mix(vec3(.12,.11,.10),vC.rgb*(.78+.5*clamp(dot(normalize(vU+1e-4),vL.xy)*(r>.24?1.:-1.)*.5+.5,0.,1.)),cratere); c=mix(c,vec3(.03,.028,.026),buco); o=vec4(ariaNeve(c)*a,a); }
    gl_FragColor=o;
  }`

export class Spari {
  constructor(scena) {
    this.t = 0; this.i = FORI; this.f = 0; this.fine = 0; this.alto = 0; this.usa = MISURE.posti; this.da = 1e9; this.a = -1; this.prova = 0
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0
    this.s = new Float32Array(MASSIMO * PASSO).fill(-1e6); this.B = new THREE.InstancedInterleavedBuffer(this.s, PASSO, 1); this.B.setUsage(THREE.DynamicDrawUsage); ['posto', 'moto', 'come', 'tinta', 'altro'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(this.B, 4, i * 4)))
    this.U = { uT: { value: 0 }, uN: { value: null }, uSole: { value: new THREE.Vector3(-0.56, 0.47, 0.68).normalize() } }
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: VERTICI, fragmentShader: COLORI, side: THREE.DoubleSide, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }))
    this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; scena.add(this.m)
  }
  /** Prima del primo colpo: qualche secondo in scena senza niente da disegnare, così il programma è già pronto (src/guardia.js). */
  scalda(s = 8) { this.U.uN.value ??= grana(); this.prova = Math.max(this.prova, s) }
  /** Quanti ne partono di n, al livello di adesso. */
  quanti(n) { return Math.max(1, Math.round(n * MISURE.folto)) }
  /**
   * Un pezzo che parte da (x, y, z) con velocità (vx, vy, vz). dim: mezza misura in metri; dura: secondi; c: [r, g, b]; a: quanto copre.
   * o: attrito, peso (m/s²), cresce (quante volte più grande alla fine), lungo (le lamine in metri, i traccianti; per le schegge quanto girano), bagnato, dopo (parte più tardi).
   */
  lancia(tipo, x, y, z, vx, vy, vz, dim, dura, c, a = 1, { attrito = 0, peso = 0, cresce = 1, lungo = 0, bagnato = 0, dopo = 0 } = {}) {
    this.U.uN.value ??= grana(); this.usa = Math.min(MASSIMO, MISURE.posti); let i; if (tipo === FORO) i = this.f = (this.f + 1) % FORI; else { i = this.i; if (++this.i >= this.usa) this.i = FORI }
    const t = this.t + dopo; this.s.set([x, y, z, t, vx, vy, vz, attrito, tipo, dim, dura, Math.random(), c[0], c[1], c[2], a, peso, cresce, lungo, bagnato], i * PASSO)
    if (i < this.da) this.da = i; if (i > this.a) this.a = i; this.alto = Math.max(this.alto, i + 1); this.fine = Math.max(this.fine, t + dura)
  }
  passo(dt, sole = null) {
    this.t += dt; if (this.prova > 0) this.prova -= dt; const vivo = this.t < this.fine; this.m.visible = vivo || this.prova > 0
    if (!vivo) { if (this.alto) { this.s.fill(-1e6, 0, this.alto * PASSO); this.da = 0; this.a = this.alto - 1; this.alto = 0; this.i = FORI } /* si azzera anche sulla scheda, alla prossima partenza */ this.t = this.fine = 0; this.g.instanceCount = 0; return }
    if (sole) this.U.uSole.value.subVectors(sole.position, sole.target.position).normalize(); this.U.uT.value = this.t; this.g.instanceCount = this.alto
    if (this.a >= 0) { for (const u of this.B.updateRanges) { this.da = Math.min(this.da, u.start / PASSO); this.a = Math.max(this.a, (u.start + u.count) / PASSO - 1) } /* quello che la scheda non ha ancora preso: fra due disegni possono passare più passi */ this.B.clearUpdateRanges(); this.B.addUpdateRange(this.da * PASSO, (this.a - this.da + 1) * PASSO); this.B.needsUpdate = true; this.da = 1e9; this.a = -1 }
  }
  via() { this.fine = 0 }
}
