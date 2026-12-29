// Come le cose piccole stanno nella neve: attorno a ogni tronco, masso, palo o cartello vicino a chi scia c'è una conca scavata
// dal vento, un cumulo sopravento e un'ombra morbida. Non è geometria: è una carta vista dall'alto che segue lo sciatore
// (rosso e verde: pendenza della neve, blu: ombra), e il materiale della neve la legge con una sola lettura.
import * as THREE from 'three'
import { NATURA } from './natura.js'

const LATO = 64, PUNTI = 1024, QUANTI = 1800, PASSO = 5
const TRONCO = 0, MASSO = 1, PALO = 2, ORMA = 3
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }

export const GLSL_CONTATTI = /* glsl */`
  uniform sampler2D uPiedi; uniform vec3 uPiediDove; // x, z del centro e lato del riquadro (0 = spento)
  // xy: pendenza della neve, z: quanta ombra (0 = niente)
  vec3 piede(vec2 p){
    if(uPiediDove.z<=0.) return vec3(0.);
    vec2 u=(p-uPiediDove.xy)/uPiediDove.z; float bordo=1.-smoothstep(.40,.49,max(abs(u.x),abs(u.y))); if(bordo<=0.) return vec3(0.);
    vec4 t=textureLod(uPiedi,u+.5,0.); return vec3((t.rg-.50196)*3.6,1.-t.b)*bordo; }`

export class Contatti {
  constructor(ap) {
    this.ap = ap; this.n = 0; this.fissi = []; this.noti = new Map(); this.lavoro = null; this.centro = new THREE.Vector2(1e9, 0)
    this.U = { uPiedi: { value: null }, uPiediDove: { value: new THREE.Vector3(0, 0, 0) } }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3])
    this.A = new THREE.InstancedBufferAttribute(new Float32Array(QUANTI * 4), 4); this.B = new THREE.InstancedBufferAttribute(new Float32Array(QUANTI * 4), 4); for (const a of [this.A, this.B]) a.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('cosa', this.A); g.setAttribute('modo', this.B); g.instanceCount = 0; this.g = g
    const m = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, uniforms: { uDove: this.U.uPiediDove }, toneMapped: false,
      vertexShader: `attribute vec4 cosa, modo; uniform vec3 uDove; varying vec2 p; varying vec4 C, D; varying float R;
        void main(){ float r=cosa.z; R=cosa.w<.5 ? r+2.1 : cosa.w<1.5 ? r*3.1+.5 : cosa.w<2.5 ? r+.62 : r*2.6; p=position.xy*R; C=cosa; D=modo; gl_Position=vec4((cosa.xy+p-uDove.xy)/uDove.z*2.,0.,1.); }`,
      fragmentShader: /* glsl */`
        varying vec2 p; varying vec4 C, D; varying float R;
        const vec2 VENTO=vec2(.8,-.6);
        float hh(vec2 q){ q=fract(q*vec2(.1031,.1030)); q+=dot(q,q.yx+33.33); return fract((q.x+q.y)*q.x); }
        float nn(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
        float g2(float x){ return exp(-x*x); }
        // l'altezza della neve attorno alla cosa, in metri
        float alto(vec2 q){
          float r=C.z, l=max(length(q),1e-3), d=l-r*(.9+.35*nn(q*1.7/max(r,.3)+D.w*9.)); vec2 v=q/l; float contro=dot(v,-VENTO), monte=dot(v,D.xy);
          if(C.w<.5) return D.z*(-.34*g2(max(d,0.)/(.36+.5*r)) + .10*g2((d-.95)/.42) + .20*max(contro,0.)*g2((d-.35)/.6) + .42*monte*g2(max(d,0.)/.7));
          if(C.w<1.5){ float lungo=dot(q,VENTO), lat=dot(q,vec2(.6,.8));
            return D.z*r*(.30*(.35+.65*smoothstep(-.4,.9,contro)+.7*max(monte,0.))*exp(-max(d,0.)/(.42*r)) - .22*smoothstep(-.1,.8,-contro)*g2((d-.12*r)/(.30*r)) + .20*g2(lat/(.62*r))*smoothstep(.7*r,1.5*r,lungo)*exp(-max(0.,lungo-r)/(1.1*r))); }
          return D.z*(-.070*g2(max(d,0.)/.10) + .018*g2((d-.24)/.13) + .035*max(contro,0.)*g2((d-.14)/.16) + .08*monte*g2(max(d,0.)/.25));
        }
        void main(){
          if(C.w>2.5){ // un'orma: buca ovale lungo il cammino (D.xy), con il bordo smosso
            vec2 q=vec2(dot(p,D.xy)*.72,dot(p,vec2(-D.y,D.x)))/C.z; float f=length(q); if(f>1.8) discard; float g=exp(-f*f*1.6);
            vec2 s=normalize(p+1e-4)*(1.5*f*g-.55*exp(-(f-1.35)*(f-1.35)*9.)); gl_FragColor=vec4(clamp(s*D.z/3.6,-.5,.5)+.50196,1.-.62*g*D.z,1.-smoothstep(1.3,1.8,f)); return; }
          float l=length(p), a=1.-smoothstep(.62*R,.98*R,l); if(a<=0.) discard;
          float e=C.w>1.5 ? .03 : .07, h=alto(p); vec2 s=vec2(alto(p+vec2(e,0.))-h,alto(p+vec2(0.,e))-h)/e;
          float d=max(0.,l-C.z), k=C.w<.5 ? .55 : C.w<1.5 ? .34*C.z+.12 : .16, om=(C.w>1.5 ? .42 : .60)*D.z*exp(-d/k)*(1.+.25*dot(p/max(l,.01),VENTO));
          gl_FragColor=vec4(clamp(s/3.6,-.5,.5)+.50196,1.-om,a);
        }`,
      blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    })
    this.scena = new THREE.Scene(); const o = new THREE.Mesh(g, m); o.frustumCulled = false; this.scena.add(o); this.cam = new THREE.Camera()
  }

  /** Cose fisse che non si trovano da sole: [[x, z, raggio], …]. Si può chiamare da qualunque file. */
  aggiungi(lista) { this.fissi.push(...lista); this.penna = null; this.centro.x = 1e9 }

  // ───────── Le cose posate da altri file: si cercano i vertici che toccano la neve, un pezzetto per fotogramma
  * cerca(x, z) {
    const { ap } = this, v = new THREE.Vector3(), sfera = new THREE.Sphere(), M = new THREE.Matrix4(), CELLA = 0.36, R = LATO * 0.8, nostri = new Set([ap.gruppoNeve, ap.volta, ...ap.case.map((c) => c.o), ap.boschi.cascata.o, ...ap.boschi.modelli, ...ap.boschi.leggeri, ...ap.boschi.sotto, ...(ap.boschi.ricchi ?? []), ...(ap.paesaggio.gruppi ?? []), ...(ap.paesaggio.pezzi ?? [])])
    const pila = [...ap.scena.children]; let fatti = 0, visti = 0
    while (pila.length) {
      if (++visti % 4 === 0) yield
      const o = pila.pop(); if (!o || nostri.has(o) || o.isSkinnedMesh || o.isSprite || o.userData.senzaPiede) continue
      pila.push(...o.children); if (!o.isMesh || !o.geometry?.attributes.position || o.isInstancedMesh && o.instanceMatrix.usage === THREE.DynamicDrawUsage) continue
      if (!o.geometry.boundingSphere) { const e = o.matrixWorld.elements; if (Math.hypot(e[12] - x, e[14] - z) > R + 20) continue; o.geometry.computeBoundingSphere(); yield; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere() /* intanto la forma può essere cambiata */ } // calcolarla a tutti costerebbe millisecondi
      const e = o.matrixWorld.elements, firma = Math.round(e[0] * 1000) + Math.round(e[12] * 100) * 1.7 + Math.round(e[13] * 100) * 3.1 + Math.round(e[14] * 100) * 7.3 + o.geometry.id * 0.013 + (o.count ?? 0) * 0.00071, noto = this.noti.get(o)
      if (noto?.firma === firma && noto.punti) continue
      if (!o.isInstancedMesh) { sfera.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (!(Math.hypot(sfera.center.x - x, sfera.center.z - z) < R + sfera.radius)) continue }
      if (noto?.firma !== firma) { this.noti.set(o, { firma, punti: null }); continue } // la prima volta si guarda solo se sta fermo
      const p = o.geometry.attributes.position, celle = new Map(), quante = o.isInstancedMesh ? o.count : 1
      if (p.count * quante > 160000 || o.material?.transparent) { noto.punti = []; continue }
      for (let i = 0; i < quante; i++) {
        if (o.isInstancedMesh) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld) } else M.copy(o.matrixWorld)
        for (let k = 0; k < p.count; k++) {
          v.fromBufferAttribute(p, k).applyMatrix4(M); const c = Math.floor(v.x / CELLA) * 262144 + Math.floor(v.z / CELLA), q = celle.get(c)
          if (!q) celle.set(c, [v.x, v.z, v.y, v.y, 1]); else { q[0] += v.x; q[1] += v.z; q[2] = Math.min(q[2], v.y); q[3] = Math.max(q[3], v.y); q[4]++ }
          if (++fatti % 300 === 0) yield
        }
      }
      const punti = []
      for (const [a, b, y0, y1, n] of celle.values()) { if (y1 - y0 > 0.4) { const X = a / n, Z = b / n, h = ap.altezza(X, Z); if (y0 < h + 0.22 && y1 > h + 0.4) punti.push([X, Z, 0.1]) } if (++fatti % 12 === 0) yield }
      noto.punti = punti.length > 900 ? [] : punti; if (punti.length) this.sporco = true
    }
    if (this.noti.size > 3000) this.noti.clear()
  }

  metti(x, z, r, tipo, forza = 1) {
    if (this.n >= QUANTI) return
    const e = 0.9, ap = this.ap, i = this.n++, chiave = Math.round(x * 20) * 1048576 + Math.round(z * 20), note = (this.pendenze ??= new Map()); let g = note.get(chiave)
    if (!g) { if (note.size > 5000) note.clear(); note.set(chiave, (g = [(ap.altezza(x + e, z) - ap.altezza(x - e, z)) / (2 * e), (ap.altezza(x, z + e) - ap.altezza(x, z - e)) / (2 * e)])) }
    this.A.setXYZW(i, x, z, r, tipo); this.B.setXYZW(i, g[0], g[1], forza, (x * 0.37 + z * 0.71) % 1)
  }

  /** Le piste di lepri, volpi e caprioli in un riquadro di 80 m: [x, z, raggio, dx, dz, …]. Mai sulle piste da sci. */
  * orme(i, j) {
    const chiave = j * 4096 + i, note = (this.passi ??= new Map()); let f = note.get(chiave); if (f) return f
    const ap = this.ap, out = [], P = {}
    if (caso(i + 0.3, j + 0.7) < 0.42) {
      let x = (i + caso(i, j + 9)) * 80, z = (j + caso(i + 9, j)) * 80, a = caso(i + 4, j + 4) * 6.283; const lepre = caso(i + 2, j) < 0.5, n = 90
      for (let k = 0; k < n; k++) {
        yield
        a += 0.16 * Math.sin(k * 0.21 + i) + 0.10 * Math.sin(k * 0.083 + j); const passo = lepre ? 1.15 : 0.52, dx = Math.cos(a), dz = Math.sin(a); x += dx * passo; z += dz * passo
        ap.piste.vicina(x, z, P); if (P.margine > -2.5 || ap.paese?.occupato(x, z) || ap.paesaggio.riva(x, z) < 3 || ap.case.some((c) => Math.hypot(c.p?.[0] - x, c.p?.[1] - z) < 14)) continue
        // la lepre: due zampe davanti in fila, due dietro affiancate; volpe e capriolo quasi su una linea
        if (lepre) for (const [t, l, r] of [[0, 0.03, 0.075], [0.22, -0.04, 0.075], [0.55, 0.13, 0.115], [0.55, -0.13, 0.115]]) out.push(x + dx * t - dz * l, z + dz * t + dx * l, r, dx, dz)
        else out.push(x - dz * 0.07 * (k % 2 ? 1 : -1), z + dx * 0.07 * (k % 2 ? 1 : -1), 0.105, dx, dz)
      }
    }
    f = new Float32Array(out); if (note.size > 400) note.clear(); note.set(chiave, f); return f
  }

  /** Dopo un cambio di livello (src/natura.js). */
  regola() { this.penna = null; this.centro.x = 1e9 }

  /** Prepara la carta attorno a (x, z) un pezzetto per volta e alla fine la disegna: intanto resta buona quella di prima. */
  * disegna(x, z) {
    const ap = this.ap, R = LATO / 2 + 2, qui = (a, b) => Math.abs(a - x) < R && Math.abs(b - z) < R; this.n = 0; let g = 0
    const F = NATURA.contatti
    for (let j = Math.floor((z - R) / 80) - 1; j <= Math.floor((z + R) / 80) + 1; j++) for (let i = Math.floor((x - R) / 80) - 1; i <= Math.floor((x + R) / 80) + 1; i++) { const f = yield* this.orme(i, j); yield; for (let k = 0; k < f.length; k += 5) if (qui(f[k], f[k + 1]) && this.n < QUANTI * 0.5) { this.A.setXYZW(this.n, f[k], f[k + 1], f[k + 2], ORMA); this.B.setXYZW(this.n++, f[k + 3], f[k + 4], F, 0) } }
    const [buf, n] = ap.boschi.vicini; for (let k = 0; k < n; k++) { const o = k * 24, t = buf[o + 16], a = buf[o + 17], b = buf[o + 18]; if (!qui(a, b)) continue; if (++g % 3 === 0) yield; const h = buf[o + 5]; if (t < 6) this.metti(a, b, t === 4 ? 0.026 * h : 0.0165 * h, TRONCO, F * Math.min(1, h / 9)); else if (t === 6) this.metti(a, b, 0.3 * h, TRONCO, 0.45 * F); else if (t === 7) this.metti(a, b, 0.12, TRONCO, 0.4 * F); else if (t === 8) this.metti(a, b, 0.5 * h, TRONCO, 0.6 * F); else if (t === 10) this.metti(a, b, 0.22 * h, TRONCO, 0.3 * F) }
    if (ap.mughi) for (const [a, b, largo, ontano] of ap.mughi.qui(x, z, R)) { if (++g % 3 === 0) yield; this.metti(a, b, largo * (ontano ? 0.32 : 0.5), MASSO, F * (ontano ? 0.6 : 0.85)) }
    const P = ap.paesaggio; for (let j = Math.floor((z - R) / 80); j <= Math.floor((z + R) / 80); j++) for (let i = Math.floor((x - R) / 80); i <= Math.floor((x + R) / 80); i++) { const f = P.massiPer.get(j * 4096 + i); if (f) for (let k = 0; k < f.length; k += 7) if (qui(f[k], f[k + 2])) { if (++g % 3 === 0) yield; this.metti(f[k], f[k + 2], f[k + 3] * 0.95, MASSO, F) } }
    for (const i of ap.impianti) for (const p of i.piloni) if (qui(p.x, p.z)) this.metti(p.x, p.z, 0.75, TRONCO, F)
    for (const c of ap.cannoni) for (const p of c.lista) if (qui(p.x, p.z)) this.metti(p.x, p.z, 0.42, TRONCO, 0.8 * F)
    for (const q of ap.segni?.pali ?? []) if (qui(q.x, q.z)) { if (++g % 3 === 0) yield; this.metti(q.x, q.z, 0.045, PALO, F) }
    for (const [a, b, s] of this.fissi) if (qui(a, b)) this.metti(a, b, s, s > 0.9 ? MASSO : s > 0.35 ? TRONCO : PALO, F)
    for (const [o, { punti }] of this.noti) if (punti?.length && o.visible) for (const [a, b, s] of punti) if (qui(a, b)) { if (++g % 3 === 0) yield; this.metti(a, b, s, PALO, F) }
    yield; const r = ap.r
    const T = LATO / PUNTI; this.U.uPiediDove.value.set(Math.round(x / T) * T, Math.round(z / T) * T, LATO); this.centro.set(x, z)
    this.g.instanceCount = this.n; for (const a of [this.A, this.B]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true }
    if (!this.rt) { this.rt = new THREE.WebGLRenderTarget(PUNTI, PUNTI, { depthBuffer: false, generateMipmaps: false }); this.U.uPiedi.value = this.rt.texture }
    const col = r.getClearColor(new THREE.Color()), alfa = r.getClearAlpha(), prima = r.getRenderTarget(), auto = r.autoClear
    r.setRenderTarget(this.rt); r.setClearColor(new THREE.Color().setRGB(128 / 255, 128 / 255, 1, THREE.LinearSRGBColorSpace), 1); r.autoClear = false; r.clear(); if (this.n) r.render(this.scena, this.cam)
    r.setRenderTarget(prima); r.setClearColor(col, alfa); r.autoClear = auto
  }

  /** A ogni fotogramma. Con `subito` disegna adesso, senza aspettare che chi guarda si sposti. */
  aggiorna(x, z, subito) {
    if (!NATURA.contatti) { this.U.uPiediDove.value.z = 0; return }
    const via = performance.now(), tempo = () => performance.now() - via < 0.4, d = Math.hypot(x - this.centro.x, z - this.centro.y)
    if (subito) { this.penna = null; this.sporco = false; for (const _ of this.disegna(x, z)); return }
    if (!this.penna && (d > PASSO || (this.sporco && d > 1.5))) { this.sporco = false; this.penna = this.disegna(x, z) }
    if (this.penna) { do { if (this.penna.next().done) { this.penna = null; break } } while (tempo()); return } // un lavoro per volta
    if (this.pausa > 0) { this.pausa--; return }
    this.lavoro ??= this.cerca(x, z); do { if (this.lavoro.next().done) { this.lavoro = null; this.pausa = 90; break } } while (tempo())
  }
}
