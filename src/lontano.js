// Le montagne attorno alle piste: un solo campo di quote e una sola maglia, senza anelli e senza giunture.
//   1. il rilievo vero, un punto ogni 25 m, per un quadrato di 25,6 km; più in là ci sono le catene di src/orizzonte.js;
//   2. quello che il dato non può avere (creste rotte, costole, canaloni) lo aggiunge una volta sola la scheda grafica;
//   3. la maglia si infittisce dove serve a chi guarda dalle piste: sui crinali e sulle pareti, non nei prati (triangoli a metà a metà, mai fessure).
import * as THREE from 'three'
import { ASPETTO } from './aspetto.js'

/** Pezzi comuni alle carte dei versanti (qui e in src/rilievo.js). */
export const GLSL_FORME = /* glsl */`
  precision highp float; precision highp int; varying vec2 vU;
  vec2 h2(vec2 p){ uvec2 q=uvec2(ivec2(p)+32768); q=q*1664525u+1013904223u; q.x+=q.y*1664525u; q.y+=q.x*1664525u; q^=q>>16u; q.x+=q.y*1664525u; q.y+=q.x*1664525u; q^=q>>16u; return vec2(q&65535u)/65535.; }
  float rum(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y); }
  float fbm(vec2 p){ return rum(p)*.5+rum(p*2.07+7.3)*.27+rum(p*4.3+3.1)*.15+rum(p*8.7+1.7)*.08; }
  float due(vec2 p){ return rum(p)*.64+rum(p*2.13+5.7)*.36; }   // solo onde che la carta riesce a tenere: più fini farebbero righe
  vec4 pesi(float t){ vec4 n=vec4(1.,2.,3.,4.)-t, s=n*n*n; float x=s.x, y=s.y-4.*s.x, z=s.z-4.*s.y+6.*s.x; return vec4(x,y,z,6.-x-y-z)/6.; } // curva liscia: le quote non fanno faccette
  float legge(sampler2D T, vec2 u, vec2 dim){ vec2 i=floor(u), f=u-i; vec4 X=pesi(f.x), Y=pesi(f.y); float h=0.;
    for(int b=0;b<4;b++) for(int a=0;a<4;a++) h+=texelFetch(T,ivec2(clamp(i+vec2(a-1,b-1),vec2(0.),dim-1.)),0).r*X[a]*Y[b]; return h; }
  // un'onda storta per cella, tutte girate come dice «d»: di traverso alla pendenza fanno solchi che scendono
  vec3 solco(vec2 p, vec2 d){ vec2 i=floor(p), f=p-i; vec3 s=vec3(0.); float w=0.;
    for(int b=-1;b<=2;b++) for(int a=-1;a<=2;a++){ vec2 c=vec2(a,b), q=f-c-(h2(i+c)-.5)*.9; float k=exp(-dot(q,q)*2.), m=dot(q,d)*6.2832; s+=vec3(cos(m),-sin(m)*d)*k; w+=k; } return s/w; }`
export const VERTICE_CARTA = 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }'

const FINE = /* glsl */`
  ${GLSL_FORME}
  uniform sampler2D uLarghe; uniform vec2 uDa; uniform float uLato, uPasso, uQuota0; uniform vec4 uVicino;
  float Q(ivec2 c){ return texelFetch(uLarghe,clamp(c,ivec2(0),ivec2(int(uLato)-1)),0).r; }
  void main(){ ivec2 c=ivec2(gl_FragCoord.xy); vec2 p=uDa+vec2(c)*uPasso; float hq=Q(c), h=0.;
    int e=int(75./uPasso), E=int(200./uPasso); vec2 g=vec2(Q(c+ivec2(e,0))-Q(c-ivec2(e,0)),Q(c+ivec2(0,e))-Q(c-ivec2(0,e)))/(2.*float(e)*uPasso);
    float pend=length(g), conca=(Q(c+ivec2(E,0))+Q(c-ivec2(E,0))+Q(c+ivec2(0,E))+Q(c-ivec2(0,E)))*.25-hq;
    const float amp=13.;      // il dato a 25 m ha già quasi tutto
    vec2 v4=abs(p-uVicino.xy); float vale=smoothstep(uVicino.z,uVicino.w,max(v4.x,v4.y));                  // vicino ci pensa la carta fine
    if(vale>0.){
      vec2 lato=vec2(-g.y,g.x)/max(pend,.06), cu=p/540.+vec2(due(p/900.),due(p/900.+9.))*1.6; vec3 s=vec3(0.); float a=.55, f=1.;
      for(int o=0;o<4;o++){ float vive=smoothstep(.25,.7,rum(p/(800./f)+float(o)*17.)); vec2 d=lato*(.60+.5*rum(cu*f*.6+3.3))+vec2(-s.z,s.y)*.36; vec3 q=solco(cu*f,d); q=vec3(.62-2.3*abs(q.x),-2.3*sign(q.x)*q.yz); s+=q*a*mix(.3,1.25,vive)*vec3(1.,f*.35,f*.35); a*=.56; f*=1.87; }   // filo vivo sulle costole, fondo tondo nei canali
      float w=s.x; w=log(exp((w+.16)/.13)+1.)*.13-.16;                                                      // canaloni pieni di neve, costole vive
      float alto=mix(.05,1.,smoothstep(1750.,2450.,hq+uQuota0)), forte=smoothstep(.20,.62,pend), cresta=smoothstep(8.,55.,-conca);
      h=w*forte*alto*amp*1.9;
      float denti=1.-abs(2.*due(p/170.+due(p/310.)*1.2)-1.), guglie=1.-abs(2.*rum(p/78.+3.)-1.); h+=cresta*alto*amp*(denti*denti*1.5+guglie*guglie*.7-.75);   // il filo della cresta è rotto: denti, forcelle
    }
    float t=clamp((h*vale+128.)/256.,0.,1.)*65535.; gl_FragColor=vec4(floor(t/256.)/255.,mod(floor(t),256.)/255.,0.,1.); }`

export class Lontano {
  constructor(P) {
    this.P = P; this.passo = P.LP; this.N = P.LW; this.o = P.L0; this.H = P.lon; this.vale = new Uint8Array(this.N * this.N).fill(1)
    this.spezza(P.ap)
  }
  /** Le quote come le leggono le carte dei versanti. */
  ritaglio() {
    if (this.tenute) { const { d, n, passo, da } = this.tenute, t = new THREE.DataTexture(d, n, n, THREE.RedFormat, THREE.FloatType); t.needsUpdate = true; return { t, n, passo, da } }
    const { passo, o, N: n, H: d } = this
    const t = new THREE.DataTexture(d, n, n, THREE.RedFormat, THREE.FloatType); t.needsUpdate = true; return { t, d, n, passo, da: new THREE.Vector2(o, o) }
  }
  spezza(ap) {
    const { H, passo } = this, R = this.ritaglio(), n = R.n, cx = Math.round((ap.min[0] + ap.max[0]) / 2), cz = Math.round((ap.min[1] + ap.max[1]) / 2)
    const m = new THREE.ShaderMaterial({ vertexShader: VERTICE_CARTA, fragmentShader: FINE, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uLarghe: { value: R.t }, uDa: { value: R.da }, uLato: { value: n }, uPasso: { value: passo }, uQuota0: { value: ap.M.h0 }, uVicino: { value: new THREE.Vector4(cx, cz, 3800, 4600) } } })
    const rt = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), s = new THREE.Scene(), g = new THREE.PlaneGeometry(2, 2), q = new THREE.Mesh(g, m), r = ap.r, prima = r.getRenderTarget(), d = new Uint8Array(n * n * 4); q.frustumCulled = false; s.add(q)
    r.setRenderTarget(rt); r.render(s, new THREE.Camera()); r.readRenderTargetPixels(rt, 0, 0, n, n, d); r.setRenderTarget(prima)
    let letto = false; for (let k = 0; k < 4000 && !letto; k++) letto = d[k * 4] > 0 // se la scheda non ha risposto restano le quote del dato
    // La lettura è conclusa. Geometria, terreno e carte dei versanti usano le stesse quote.
    if (letto) for (let k = 0; k < H.length; k++) H[k] += (d[k * 4] * 256 + d[k * 4 + 1]) / 65535 * 256 - 128
    rt.dispose(); m.dispose(); g.dispose(); R.t.dispose()
  }
  /** Quanto sbaglierebbe la maglia lasciando fuori ogni punto, rispetto a quello che si nota da dove si scia; i punti più fini riportano ai più larghi. */
  *scarti() {
    const { N, H, vale: V, passo, o, P } = this, { min, max } = P.ap, E = new Float32Array(N * N), F = 1e9
    const proprio = (x, z, a, b, k, s) => {
      const n = V[a] + V[b] + V[k]; if (n < 3) return n ? F : 0
      const X = o + x * passo, Z = o + z * passo, d = Math.hypot(Math.max(min[0] - X, 0, X - max[0]), Math.max(min[1] - Z, 0, Z - max[1])); if (d < 130 || s * passo > 60 + d * 0.05) return F
      const e = H[k] - (H[a] + H[b]) / 2; return (e > 0 ? e : -0.45 * e) / Math.max(0.4, d * ASPETTO.scartoMonti) // un crinale tagliato si vede contro il cielo, un fosso no
    }
    for (let s = 1; s < N - 1; s *= 2) {
      yield; const m = s >> 1
      for (let z = 0, zi = 0; z < N; z += s, zi++) { if (zi % 64 === 63) yield; for (let x = zi & 1 ? 0 : s; x < N; x += 2 * s) {
        const k = z * N + x; let e = zi & 1 ? proprio(x, z, k - s * N, k + s * N, k, s) : proprio(x, z, k - s, k + s, k, s)
        if (m) for (const dz of [-m, m]) for (const dx of [-m, m]) if (x + dx >= 0 && z + dz >= 0 && x + dx < N && z + dz < N) e = Math.max(e, E[k + dz * N + dx])
        E[k] = e
      } }
      for (let z = s, zi = 0; z < N; z += 2 * s, zi++) for (let x = s, xi = 0; x < N; x += 2 * s, xi++) {
        const k = z * N + x, d = (zi + xi) & 1 ? s * N - s : s * N + s; E[k] = Math.max(proprio(x, z, k - d, k + d, k, s * 1.41), E[k - s], E[k + s], E[k - s * N], E[k + s * N])
      }
    }
    return E
  }
  /** La maglia, a riquadri di qualche chilometro (quelli dietro le spalle non si disegnano). */
  *maglie(m) {
    const { N, H, passo, o, P } = this, { min, max } = P.ap, V = this.vale
    const profondo = (x, z) => Math.min(x - min[0], max[0] - x, z - min[1], max[1] - z)
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; if (V[k] && profondo(o + i * passo, o + j * passo) > 60) V[k] = 0 } // lì c'è la neve vicina
    const E = yield* this.scarti(), Q = 4000, pezzi = new Map(), pila = [0, 0, N - 1, N - 1, N - 1, 0, N - 1, N - 1, 0, 0, 0, N - 1]
    let giri = 0; while (pila.length) {
      if (++giri % 16384 === 0) yield
      const cz = pila.pop(), cx = pila.pop(), bz = pila.pop(), bx = pila.pop(), az = pila.pop(), ax = pila.pop(), mx = (ax + bx) >> 1, mz = (az + bz) >> 1
      if (Math.abs(ax - cx) + Math.abs(az - cz) > 1 && E[mz * N + mx] > 1) { pila.push(cx, cz, ax, az, mx, mz, bx, bz, cx, cz, mx, mz); continue }
      if (!V[az * N + ax] || !V[bz * N + bx] || !V[cz * N + cx]) continue
      const X = o + mx * passo, Z = o + mz * passo, chiave = Math.floor(X / Q) * 64 + Math.floor(Z / Q); let g = pezzi.get(chiave); if (!g) pezzi.set(chiave, (g = { pos: [], nor: [], idx: [], nodo: new Map() }))
      const v = (i, j) => {
        const k = j * N + i; let n = g.nodo.get(k); if (n !== undefined) return n
        const x = o + i * passo, z = o + j * passo, d = profondo(x, z), h = (a, b) => H[Math.min(N - 1, Math.max(0, b)) * N + Math.min(N - 1, Math.max(0, a))], A = h(i - 1, j) - h(i + 1, j), B = h(i, j - 1) - h(i, j + 1), l = Math.hypot(A, B, 2 * passo)
        n = g.pos.length / 3; g.nodo.set(k, n); g.pos.push(x, H[k] - (d > 30 ? 45 : d > 0 ? 5 : 0), z); g.nor.push(A / l, 2 * passo / l, B / l); return n // sotto la neve vicina non deve spuntare
      }
      const a = v(ax, az), b = v(bx, bz), c = v(cx, cz); (bx - ax) * (cz - az) - (bz - az) * (cx - ax) < 0 ? g.idx.push(a, b, c) : g.idx.push(a, c, b)
    }
    for (const g of pezzi.values()) {
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(g.nor, 3)); G.setIndex(g.idx); G.computeBoundingSphere()
      const M = new THREE.Mesh(G, m); M.matrixAutoUpdate = false; yield M
    }
    this.tenute = this.ritaglio(); this.tenute.t = null; this.vale = this.H = null
  }
}
