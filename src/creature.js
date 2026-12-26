// Le creature delle vie nascoste, tutte nostre: la volpe di luce che corre davanti nel bosco, gli spiritelli di neve
// che ti vengono dietro in fila se li raccogli, la balena d'aurora che passa sotto la neve e ti lancia in aria.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { PALCO } from './animali-specie.js'
import { LUCE } from './luce.js'
import { VENTO } from './oggetti.js'
import { caso } from './pietra.js'
import { bastone, conCalma, pezzo, scolpisci, uovo } from './scolpito.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), verso = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
let macchia = null
const alone = (colore, r) => { if (!macchia) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(0.35, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); macchia = new THREE.CanvasTexture(c) } const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: macchia, color: colore, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(r); return s }
const RUMORE = `float caso3(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
  float rum(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(caso3(i),caso3(i+vec3(1,0,0)),f.x),mix(caso3(i+vec3(0,1,0)),caso3(i+vec3(1,1,0)),f.x),f.y),mix(mix(caso3(i+vec3(0,0,1)),caso3(i+vec3(1,0,1)),f.x),mix(caso3(i+vec3(0,1,1)),caso3(i+vec3(1,1,1)),f.x),f.y),f.z); }`

// ───────── La volpe di luce: è la volpe vera del gioco (pelo, ossa, galoppo) col manto acceso. Ti aspetta all'ingresso;
// più luci accendi, più le arrivi vicino
const SCIA = 44
export class Volpe {
  constructor(G, V, altezza, polvere) {
    Object.assign(this, { V, altezza, polvere, s: 7, l: 0, giro: 0, v: 0, salto: 0, gap: 15, prese: 0 }); this.g = new THREE.Group(); this.luce = alone('#ffab48', 5); this.luce.position.y = 0.7; this.g.add(this.luce); this.g.visible = false; G.add(this.g)
    this.pos = new Float32Array(SCIA * 3); this.eta = new Float32Array(SCIA).fill(9); this.i = 0; this.ogni = 0; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('eta', new THREE.BufferAttribute(this.eta, 1))
    this.scia = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: VENTO }, vertexShader: 'attribute float eta; varying float vE; uniform float uT; void main(){ vE=eta; vec3 p=position; p.y+=eta*.55; p.x+=.25*eta*sin(uT*2.+position.z*3.); vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=eta>1.6?0.:clamp(projectionMatrix[1][1]*170./-q.z*(1.-eta*.5),1.,60.); }', fragmentShader: 'varying float vE; void main(){ float r=length(gl_PointCoord-.5)*2., k=max(0.,1.-vE/1.6); gl_FragColor=vec4(mix(vec3(1.,.30,.10),vec3(1.,.78,.36),k)*(exp(-r*r*18.)*1.3+max(0.,1.-r)*.16)*k*k,1.); }' })); this.scia.frustumCulled = false; G.add(this.scia)
  }
  inizio() { this.gap = 15; this.prese = 0; this.salto = 0 }
  /** acceso: hai svegliato una luce (true), l'hai mancata (false). true se l'hai raggiunta. */
  passo(acceso) { this.gap = acceso ? this.gap - 1.25 : Math.min(19, this.gap + 0.8); if (this.gap > 3.2) return false; this.prese++; this.gap = 17; this.salto = 1; this.botto = true; return true }
  anima(t, dt, d, S) {
    const { V } = this, A = PALCO.animali; if (!S) { if (this.via !== false) { this.via = false; this.s = 7; this.l = 1.2; this.v = 0; this.giro = null } } else this.via = true
    const mira = S ? Math.min(V.lunga - 6, S.s + this.gap) : 7, v = S ? limita((mira - this.s) * 2.2 + d.v * 0.9, 0, 24) : 0; this.v = v; this.s += v * dt; if (S) this.l += ((V.linea?.(this.s + 3) ?? 0) * 0.8 - this.l) * Math.min(1, dt * 3)
    const p = V.posto(this.s, this.l), y = this.altezza(p.x, p.z), lontana = Math.hypot(d.x - p.x, d.z - p.z), vede = lontana < 150, g = this.g, dx = p.x - g.position.x, dz = p.z - g.position.z
    this.giro = this.giro === null ? Math.atan2(d.x - p.x, d.z - p.z) : verso(this.giro, v > 1 ? Math.atan2(dx, dz) : Math.atan2(d.x - p.x, d.z - p.z), Math.min(1, dt * (v > 1 ? 9 : 2)))
    if (!this.b && A && vede && (this.b = A.attore('volpe', p.x, p.z, this.giro))) { const b = this.b; b.k = b.C.k = 1.9; b.tinta = 2; b.magica = true } // tinta 2: il manto si accende (animali-disegno.js)
    g.visible = this.scia.visible = vede && !!this.b; if (this.b) A.guida(this.b, p.x, p.z, this.giro, v, dt, vede); g.position.set(p.x, y, p.z); this.luce.scale.setScalar(4.6 + 0.5 * Math.sin(t * 3)); this.luce.material.opacity = LUCE.uGiorno.value.w > 0.4 ? 0.8 : 0.32
    if (!g.visible) return
    if (this.botto) { this.botto = false; for (let k = 0; k < 30; k++) this.polvere?.lancia(p.x, y + 0.6, p.z, (Math.random() - 0.5) * 7, 1 + 4 * Math.random(), (Math.random() - 0.5) * 7, 0.34) }
    for (let i = 0; i < SCIA; i++) this.eta[i] += dt; if ((this.ogni -= dt) < 0) { this.ogni = v > 1 ? 0.036 : 0.16; const i = this.i = (this.i + 1) % SCIA; this.eta[i] = 0; this.pos.set([p.x - Math.sin(this.giro) * 0.7 + (Math.random() - 0.5) * 0.5, y + 0.35 + 0.7 * Math.random(), p.z - Math.cos(this.giro) * 0.7 + (Math.random() - 0.5) * 0.5], i * 3) }
    this.scia.geometry.attributes.position.needsUpdate = this.scia.geometry.attributes.eta.needsUpdate = true
  }
}

// ───────── Gli spiritelli di neve: si raccolgono e ti vengono dietro, saltellando in fila
const formaSpirito = conCalma(() => {
  const N = '#f3f8ff', B = '#cfe4ff', R = '#5b4231', K = [uovo([0, 0.185, 0], [0.225, 0.165, 0.205], { colore: N }), uovo([0, 0.50, 0.01], [0.235, 0.20, 0.215], { colore: N, k: 0.045 }), bastone([0, 0.66, -0.02], [0.03, 0.75, -0.05], 0.075, 0.045, { colore: B, luce: 0.1, k: 0.07 }), bastone([0.03, 0.75, -0.05], [0.10, 0.785, -0.04], 0.042, 0.018, { colore: B, luce: 0.4, k: 0.03 })]
  for (const l of [-1, 1]) K.push(uovo([l * 0.115, 0.035, 0.07], [0.085, 0.05, 0.12], { colore: B, osso: l < 0 ? 3 : 4, k: 0.035 }), bastone([l * 0.20, 0.265, 0.03], [l * 0.315, 0.17, 0.09], 0.042, 0.050, { colore: N, osso: l < 0 ? 1 : 2, k: 0.05 }), uovo([l * 0.145, 0.43, 0.155], [0.05, 0.036, 0.04], { colore: '#ff9db2', luce: 0.05, k: 0.03 }))
  const P = [scolpisci(K, { da: [-0.46, -0.06, -0.36], a: [0.46, 0.92, 0.38], passo: [0.024, 0.024, 0.024], k: 0.08 })]
  for (const l of [-1, 1]) { // occhi grandi e lucidi, rametti con la gemma accesa
    P.push(pezzo(new THREE.SphereGeometry(1, 18, 14), '#101a33', 0, 5, [l * 0.088, 0.515, 0.196], [-0.05, l * 0.42, 0], [0.050, 0.066, 0.034]))
    const T = (a, b, r, s) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(s, r, D.length(), 7, 1, true); g.translate(0, D.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize())); return pezzo(g, R, 0, 6, a) }
    P.push(T([l * 0.10, 0.60, 0], [l * 0.19, 0.76, -0.02], 0.02, 0.015), T([l * 0.19, 0.76, -0.02], [l * 0.18, 0.89, 0], 0.015, 0.009), T([l * 0.19, 0.76, -0.02], [l * 0.29, 0.83, 0.01], 0.013, 0.008))
    for (const [x, y, r] of [[0.18, 0.905, 0.03], [0.30, 0.84, 0.024]]) P.push(pezzo(new THREE.SphereGeometry(r, 10, 8), '#ffd27a', 1, 6, [l * x, y, 0.005], [0, 0, 0], [1, 1.25, 1]))
  }
  P.push(pezzo(new THREE.TorusGeometry(0.178, 0.048, 10, 28), '#ffffff', 0, 7, [0, 0.325, 0.005], [Math.PI / 2 + 0.08, 0, 0], [1, 1, 1.15]), pezzo(new THREE.BoxGeometry(0.085, 0.20, 0.022, 2, 5, 1), '#ffffff', 0, 8, [0.10, 0.225, 0.232], [-0.12, 0.25, 0.18])) // la sciarpa: ognuno ha il suo colore
  return mergeGeometries(P)
})
const SCIARPE = ['#e4473f', '#2f86e0', '#f0a92c', '#35a66f', '#9a5bd0', '#ef6fa2']
const pelleNeve = () => new THREE.ShaderMaterial({ uniforms: { uT: VENTO, uGiorno: LUCE.uGiorno, uEspo: LUCE.uEspo, uLuce: { value: new THREE.Vector3(0.45, 0.75, 0.48).normalize() } },
  vertexShader: `attribute vec3 color; attribute vec2 dati; attribute vec4 vita; varying vec3 vC,vN,vV,vL,vW; varying vec2 vD; uniform float uT; mat2 gira(float a){ float s=sin(a),c=cos(a); return mat2(c,s,-s,c); }
    void main(){ vec3 p=position,n=normal; float o=dati.y, su=vita.x, fase=vita.w*9.;
      if(o>.5&&o<2.5){ float l=o<1.5?-1.:1., a=l*(vita.z*1.9+.18*sin(uT*(3.+9.*vita.z)+fase+l)); vec2 c=vec2(l*.22,.31); mat2 R=gira(a); p.xy=c+R*(p.xy-c); n.xy=R*n.xy; }   // le braccine: quando è felice le alza
      if(o>2.5&&o<4.5) { float l=o<3.5?-1.:1.; p.z+=.06*vita.z*sin(uT*13.+l*1.57); p.y+=.03*vita.z*max(0.,cos(uT*13.+l*1.57)); }
      if(o>4.5&&o<5.5) p.y=.515+(p.y-.515)*(1.-.93*vita.y);
      if(o>7.5){ float k=max(0.,.31-p.y)*5.; p.z+=k*(.05*sin(uT*5.+fase)-.05*vita.z); p.x+=k*.035*sin(uT*4.+fase+2.); }
      if(o>5.5&&o<6.5||p.y>.62){ float k=max(0.,p.y-.58); p.x+=k*.16*sin(uT*4.+fase)*(1.+vita.z); p.z-=k*(su-1.)*1.2; }
      p.y*=su; p.xz*=1./sqrt(max(.4,su)); n.y/=su;
      vC=o>6.5?instanceColor*(.9+.2*step(.5,fract(atan(position.x,position.z)*4.+position.y*22.))):color; vD=dati; vL=position; mat4 M=modelViewMatrix*instanceMatrix; vec4 q=M*vec4(p,1.); vN=normalize(mat3(M)*n); vW=normalize(mat3(instanceMatrix)*n); vV=-q.xyz; gl_Position=projectionMatrix*q; }`,
  fragmentShader: `varying vec3 vC,vN,vV,vL,vW; varying vec2 vD; uniform vec4 uGiorno; uniform vec3 uLuce; uniform float uEspo; ${RUMORE}
    void main(){ vec3 v=normalize(vV),n=normalize(vN),w=normalize(vW); float o=vD.y, notte=uGiorno.w; vec3 L=normalize((viewMatrix*vec4(uLuce,0.)).xyz), sole=mix(vec3(1.28,1.18,1.02),vec3(.10,.14,.25),notte), cielo=mix(vec3(.50,.66,.94),vec3(.10,.15,.30),notte), c;
      if(o>4.5&&o<5.5){ float f=pow(1.-max(0.,dot(n,v)),3.); vec3 r=reflect(-v,n); c=vC*.5+cielo*(f*.7+.10*smoothstep(-.2,.6,r.y))+vec3(.10,.30,.62)*smoothstep(.2,-.8,n.y)*.7; c+=vec3(1.)*(smoothstep(.90,.935,dot(n,normalize(vec3(-.42,.62,.75))))+.6*smoothstep(.955,.975,dot(n,normalize(vec3(.40,-.35,.85))))); }
      else { bool neve=o<4.5; if(neve){ float a=rum(vL*46.),b=rum(vL*46.+vec3(.8,0.,0.)),e=rum(vL*46.+vec3(0.,.8,0.)),g=rum(vL*15.),h=rum(vL*15.+vec3(0.,.7,.7)); n=normalize(n+vec3(a-b,a-e,0.)*.55+vec3(g-h,h-g,0.)*.35); }
        float d=dot(n,L), avvolge=smoothstep(-.55,1.,d), occlusa=.62+.38*smoothstep(-.9,.5,w.y); occlusa*=mix(1.,.72,smoothstep(.07,.0,abs(vL.y-.30))*step(.5,neve?1.:0.)*.8);
        c=vC*(sole*avvolge*.72+cielo*(.50+.50*w.y)*.62*occlusa+vec3(.12,.16,.22)*(1.-notte));
        if(neve){ float sotto=pow(max(0.,dot(v,-L)*.5+.5),3.)*.35+pow(1.-max(0.,dot(n,v)),2.2)*.42; c+=vec3(.42,.70,1.)*sotto*mix(.62,.34,notte)+vC*vec3(.22,.42,.75)*(.14+.10*notte); vec3 q=floor(vL*85.); float s=caso3(q); c+=vec3(1.)*step(.982,s)*pow(max(0.,sin(s*900.+dot(v,vec3(40.,60.,50.)))),6.)*.9; }
        c+=vC*vD.x*(1.+notte*.3); }
      gl_FragColor=vec4(c*mix(1.,1.15,notte)*.76/max(.5,uEspo),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })
export class Spiritelli {
  /** posti: [[s, l], …]. Ogni spiritello preso è un anello della fila; se cadi o ti colpiscono, l'ultimo scappa. */
  constructor(G, V, altezza, posti) {
    Object.assign(this, { G, V, altezza }); this.L = posti.map(([s, l], i) => { const p = V.posto(s, l); return { s, l, i, x: p.x, z: p.z, y: 0, casa: [p.x, p.z], preso: 0, giro: Math.atan2(-p.tx, -p.tz), t: 0, su: 1, vy: 0, h: 0, gioia: 0 } })
    this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; this.orme = Array.from({ length: 160 }, () => [0, 0]); this.k = 0; this.nuove = 0; this.fila = []
  }
  corpo() { const g = formaSpirito().clone(); this.vita = new THREE.InstancedBufferAttribute(new Float32Array(this.L.length * 4), 4); this.vita.setUsage(THREE.DynamicDrawUsage); g.setAttribute('vita', this.vita); this.I = new THREE.InstancedMesh(g, pelleNeve(), this.L.length); this.I.frustumCulled = false; const c = new THREE.Color(); this.L.forEach((q) => this.I.setColorAt(q.i, c.set(SCIARPE[q.i % SCIARPE.length]))); this.G.add(this.I) }
  inizio() { this.fila.length = 0; for (const q of this.L) { q.preso = 0; [q.x, q.z] = q.casa } this.k = 0; this.nuove = 0 }
  passo(dt, d, qui, out) {
    for (const q of this.L) if (!q.preso && Math.abs(q.s - qui.s) < 1.6 && Math.abs(q.l - qui.l) < 1.35) { q.preso = 1; q.t = 0; q.gioia = 1; q.vy = 5.5; this.fila.push(q); out.push({ tipo: 'spirito', n: this.fila.length }) }
    const a = this.orme[(this.k + 159) % 160]; if (this.nuove === 0 || Math.hypot(d.x - a[0], d.z - a[1]) > 0.45) { const o = this.orme[this.k]; o[0] = d.x; o[1] = d.z; this.k = (this.k + 1) % 160; this.nuove++ }
    if (d.caduta && !this.giu) this.perdi(out); this.giu = !!d.caduta
  }
  perdi(out) { const q = this.fila.pop(); if (!q) return; q.preso = 2; q.t = 0; out?.push({ tipo: 'scappa' }) }
  anima(t, dt, d) {
    if (!this.I) this.corpo(); const o = this.o
    for (const q of this.L) { // saltelli veri: si schiaccia, si allunga, ricade
      const px = q.x, pz = q.z, vicino = d ? Math.hypot(d.x - q.x, d.z - q.z) : 99, cammina = q.preso > 0; q.t += dt
      if (q.preso === 1) { const n = this.fila.indexOf(q), k = Math.min(this.nuove - 1, 5 + n * 3); if (k >= 0) { const e = this.orme[(this.k - 1 - k + 320) % 160], u = Math.min(1, dt * 9); q.x += (e[0] - q.x) * u; q.z += (e[1] - q.z) * u } } else if (q.preso === 2) { const p = this.V.posto(q.s, 0), l = Math.sign(q.l || 1); q.x += p.tz * l * dt * 5; q.z -= p.tx * l * dt * 5 }
      if (q.h <= 0) { q.h = 0; if (q.vy < -0.5) { q.piatto = Math.min(0.42, -q.vy * 0.10); q.vy = 0 } q.piatto = Math.max(0, (q.piatto ?? 0) - dt * (cammina ? 4.5 : 1.6)); if (q.piatto <= 0 && (cammina || (vicino < 26 ? caso(Math.floor(t * 2), q.i) > 0.5 : caso(Math.floor(t * 2), q.i) > 0.93))) q.vy = cammina ? 2.6 + 0.7 * caso(q.i, Math.floor(t * 5)) : vicino < 26 ? 2.4 : 1.6 }
      if (q.vy || q.h > 0) { q.h += q.vy * dt; q.vy -= 12 * dt } const mira = q.h > 0 ? 1 + limita(Math.abs(q.vy) * 0.06, 0, 0.26) : 1 - (q.piatto ?? 0) + 0.02 * Math.sin(t * 2.4 + q.i); q.su += (mira - q.su) * Math.min(1, dt * 22)
      q.gioia = Math.max(cammina || vicino < 26 ? 0.55 : 0, q.gioia - dt * 0.7); const a = Math.hypot(q.x - px, q.z - pz) > 0.02 ? Math.atan2(q.x - px, q.z - pz) : vicino < 40 && d ? Math.atan2(d.x - q.x, d.z - q.z) : q.giro; q.giro = verso(q.giro, a, Math.min(1, dt * 8))
      const k = q.preso === 2 ? Math.max(0, 1 - q.t / 1.6) : 1, capriola = q.preso === 1 && q.t < 0.8 ? q.t / 0.8 * Math.PI * 2 : 0, ciglio = (t * 0.27 + caso(q.i, 5)) % 1; o.position.set(q.x, this.altezza(q.x, q.z) + q.h, q.z); o.rotation.set(cammina ? 0.14 : 0, q.giro + capriola, 0.05 * Math.sin(t * 3 + q.i)); o.scale.setScalar(1.4 * k); o.updateMatrix(); this.I.setMatrixAt(q.i, o.matrix); this.vita.setXYZW(q.i, q.su, ciglio < 0.035 ? Math.sin(ciglio / 0.035 * Math.PI) : 0, q.gioia, caso(q.i, 8))
    } this.I.instanceMatrix.needsUpdate = this.vita.needsUpdate = true
  }
}

// ───────── La balena d'aurora: ti accompagna in alto; quando la scia è piena passa sotto la neve e ti lancia
const formaBalena = conCalma(() => {
  const D = '#1b2a78', P = '#7fe9ff', V = '#7a4bff', K = [uovo([0, 0.10, 3.7], [0.80, 0.50, 1.75], { colore: D }), bastone([0, 0.10, 3.1], [0, 0.05, 1.7], 0.72, 1.22, { colore: D }), bastone([0, 0.05, 1.7], [0, 0.04, -0.6], 1.22, 1.06, { colore: D }), bastone([0, 0.04, -0.6], [0, 0.16, -3.6], 1.06, 0.40, { colore: D }), bastone([0, 0.16, -3.6], [0, 0.22, -5.5], 0.40, 0.17, { colore: D }), uovo([0, -0.52, 2.7], [0.95, 0.72, 2.3], { colore: P, luce: 0.35, k: 0.5 }), uovo([0, 1.12, -1.1], [0.10, 0.36, 0.52], { giro: [-0.5, 0, 0], colore: D, k: 0.35 })]
  for (const l of [-1, 1]) K.push(bastone([l * 1.05, -0.50, 1.6], [l * 2.5, -0.95, 0.5], 0.24, 0.20, { colore: V, luce: 0.4, osso: 1, k: 0.35 }), uovo([l * 2.55, -0.96, 0.35], [1.05, 0.15, 0.50], { giro: [0.12, l * 0.62, -l * 0.26], colore: P, luce: 0.7, osso: 1, k: 0.25 }), uovo([l * 1.05, 0.22, -6.15], [1.35, 0.13, 0.50], { giro: [0, l * 0.48, 0], colore: P, luce: 0.7, k: 0.3 }), uovo([l * 0.86, 0.02, 2.95], [0.18, 0.14, 0.28], { colore: D, k: 0.2 }))
  return mergeGeometries([scolpisci(K, { da: [-4, -2, -7.4], a: [4, 1.9, 5.8], passo: [0.15, 0.10, 0.16], k: 0.42 }), ...[-1, 1].map((l) => pezzo(new THREE.SphereGeometry(0.105, 12, 10), '#ffffff', 1, 2, [l * 1.02, 0.03, 3.02]))])
})
const NUOTA = `uniform float uT; attribute vec2 dati; float colpo(float z){ float c=max(0.,1.5-z)/7.; return c*c*1.7*sin(uT*1.9+z*.42); }
  vec3 nuota(vec3 p){ if(dati.y>.5&&dati.y<1.5){ float k=max(0.,abs(p.x)-1.); p.y+=k*.46*sin(uT*1.9+.9-k*.5); p.z-=k*.12*cos(uT*1.9+.9); } p.y+=colpo(p.z)+.10*sin(uT*1.9+2.4)*max(0.,p.z)/5.; return p; }`
export class Balena {
  constructor(G, V, altezza, polvere) { Object.assign(this, { V, altezza, polvere, t: -1, riposo: 0, voli: 0, s: null }); this.m = new THREE.Group(); this.m.visible = false; this.m.rotation.order = 'YXZ'; G.add(this.m); this.U = { uT: VENTO, uSu: { value: 0 }, uEspo: LUCE.uEspo } }
  corpo() {
    const g = formaBalena(), fondo = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, colorWrite: false, vertexShader: `${NUOTA} void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(nuota(position),1.); }`, fragmentShader: 'void main(){ gl_FragColor=vec4(0.); }' })) // prima solo la profondità: così si vede la pelle davanti e non il groviglio dentro
    Object.assign(fondo.material, { transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 }); const pelle = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, depthFunc: THREE.LessEqualDepth, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec3 color; varying vec3 vC,vN,vV,vL; varying vec2 vD; ${NUOTA} void main(){ vec3 p=nuota(position), n=normal; float e=.05; n=normalize(n-vec3(0.,0.,n.y*(colpo(position.z+e)-colpo(position.z-e))/(2.*e))); vC=color; vD=dati; vL=position; vec4 q=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*n); vV=-q.xyz; gl_Position=projectionMatrix*q; }`,
      fragmentShader: `varying vec3 vC,vN,vV,vL; varying vec2 vD; uniform float uT,uSu,uEspo; ${RUMORE}
        float stelle(vec3 p,float s){ vec3 q=p*s,i=floor(q),f=fract(q)-.5; float a=caso3(i); return step(.90,a)*smoothstep(.34,.0,length(f+(vec3(caso3(i+1.),caso3(i+2.),caso3(i+3.))-.5)*.5))*(.45+.55*sin(uT*(1.+3.*a)+a*60.)); }
        void main(){ vec3 n=normalize(vN),v=normalize(vV); if(vD.y>1.5){ float e=max(0.,dot(n,v)); gl_FragColor=vec4(mix(vec3(1.,.86,.45)*.6,vec3(.02,.03,.10),smoothstep(.72,.80,e))+vec3(1.)*smoothstep(.93,.95,dot(n,normalize(vec3(-.4,.6,.7)))),1.); } else {
          float solchi=smoothstep(.0,-.55,vL.y)*smoothstep(.2,1.4,vL.z)*(1.-smoothstep(4.6,5.2,vL.z)); float riga=sin(vL.x*17.); n=normalize(n+vec3(cos(vL.x*17.)*.34*solchi,0.,0.));
          float f=1.-max(0.,dot(n,v)), orlo=pow(f,2.3), velo=rum(vec3(vL.x*.5+uT*.1,vL.y*.9-uT*.16,vL.z*.42+uT*.34)), fasce=pow(.5+.5*sin(vL.z*1.15+velo*7.-uT*1.5+vL.y*1.3),3.);
          vec3 aur=mix(vec3(.10,1.,.62),mix(vec3(.18,.72,1.),vec3(.68,.30,1.),smoothstep(-1.,-6.,vL.z)),smoothstep(3.5,-1.5,vL.z+velo*2.)), corpo=vC*(.16+.30*max(0.,n.y*.5+.5));
          vec3 c=corpo+aur*(orlo*.95+fasce*(.09+.20*f)*(1.-solchi*.5))+vC*vD.x*(.10+.22*fasce)+aur*solchi*(.10+.16*smoothstep(.3,1.,riga)); vec3 dentro=vL+v*vec3(.7);
          c+=vec3(.85,.95,1.)*(stelle(dentro,3.1)*.95+stelle(dentro+3.,6.3)*.5)*(1.-orlo)*(1.-solchi*.7); { float bocca=smoothstep(.07,.0,abs(vL.y+.06-.05*(vL.z-3.)))*smoothstep(2.9,3.3,vL.z); c*=1.-.75*bocca; } c*=(1.+uSu*.6)*.62/max(.76,uEspo); float a=mix(.90,.55,orlo); gl_FragColor=vec4(c,a); }
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }))
    fondo.renderOrder = 5; pelle.renderOrder = 6; fondo.frustumCulled = pelle.frustumCulled = false
    const n = 130, p = new Float32Array(n * 3), k = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const l = caso(i, 1) < 0.5 ? -1 : 1, pinna = caso(i, 2) < 0.45; p.set([l * (pinna ? 2.2 + 1.2 * caso(i, 3) : 1.8 * caso(i, 3)), pinna ? -1 : 0.2, pinna ? 0 : -6], i * 3); k.set([caso(i, 4), caso(i, 5)], i * 2) } const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(p, 3)); gp.setAttribute('k', new THREE.BufferAttribute(k, 2)) // la polvere di luce che perde da pinne e coda
    const polvere = new THREE.Points(gp, new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec2 k; uniform float uT; varying vec4 vC; void main(){ float e=fract(k.x+uT*.32), f=k.y*6.283; vec3 p=position+vec3(sin(f+e*5.)*1.1*e,cos(f*2.+e*4.)*.9*e-.6*e,-e*9.); vC=vec4(mix(vec3(.35,1.,.75),vec3(.62,.42,1.),e),(1.-e)*smoothstep(0.,.08,e)); vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=clamp(projectionMatrix[1][1]*(70.+90.*k.y)/-q.z,1.,30.); }', fragmentShader: 'varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vC.rgb*vC.a*(exp(-r*r*16.)*1.4+max(0.,1.-r)*.14),1.); }' })); polvere.frustumCulled = false; polvere.renderOrder = 7
    this.m.add(fondo, pelle, polvere)
  }
  inizio() { this.t = -1; this.riposo = 0; this.voli = 0; this.s = null }
  /** Quando la scia è piena: arriva, passa sotto e ti spinge su. Restituisce true quando ti lancia. */
  passo(dt, d, carica) {
    this.riposo = Math.max(0, this.riposo - dt); if (this.t < 0) { if (carica >= 0.999 && !this.riposo && !d.aria && !d.caduta) this.t = 0; return false }
    const era = this.t; this.t += dt; if (era < 1.5 && this.t >= 1.5 && !d.caduta && !d.aria) { d.spinta = 6.4; d.immune = Math.max(d.immune ?? 0, 3); this.voli++; for (let k = 0; k < 40; k++) this.polvere?.lancia(d.x + (Math.random() - 0.5) * 3, (d.y ?? 0) + 0.2, d.z + (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 6, 3 + 5 * Math.random(), (Math.random() - 0.5) * 6, 0.45); return true }
    if (this.t > 4) { this.t = -1; this.riposo = 7 } return false
  }
  anima(t, dt, d, S) {
    const { V, m } = this; if (!S) { m.visible = false; this.s = null; return } if (!m.children.length) this.corpo(); m.visible = true
    if (this.s === null) { this.s = S.s + 26; this.alto = 9; this.l = 5 } const T = this.t, tuffo = T >= 0 // prima di fianco in alto, poi giù sotto di te, poi su con te
    const ds = !tuffo ? 24 : T < 1.5 ? 24 - 23 * (T / 1.5) : 1 + (T - 1.5) * 9, alto = !tuffo ? 7 + 1.4 * Math.sin(t * 0.7) : T < 1.5 ? 7 - 9.7 * Math.sin(Math.min(1, T / 1.15) * Math.PI / 2) : -2.7 + 11.5 * Math.sin(Math.min(1, (T - 1.5) / 1.6) * Math.PI / 2), u = Math.min(1, dt * (tuffo ? 9 : 1.8))
    this.s += (Math.min(V.lunga + 10, S.s + ds) - this.s) * u; const era = this.alto; this.alto += (alto - this.alto) * u; this.l += ((tuffo ? S.l ?? 0 : 6 * Math.sin(t * 0.23)) - this.l) * Math.min(1, dt * (tuffo ? 5 : 1))
    const p = V.posto(this.s, this.l), q = V.posto(this.s + 5, this.l), y = this.altezza(p.x, p.z), giu = Math.atan2(this.altezza(q.x, q.z) - y, 5); m.position.set(p.x, y + this.alto, p.z); m.rotation.set(-giu - limita((this.alto - era) / Math.max(dt, 1e-3) * 0.07, -0.75, 0.75), Math.atan2(p.tx, p.tz), 0.16 * Math.sin(t * 0.9)); this.U.uSu.value += ((tuffo ? 1 : 0) - this.U.uSu.value) * Math.min(1, dt * 4)
  }
}
