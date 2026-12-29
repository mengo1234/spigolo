// Il sangue sulla neve e in volo. Le macchie tingono la neve vera (si moltiplica, non si copre), crescono e si imbevono: orlo rosa, corpo
// rosso, cuore scuro e lucido finché è fresco. I disegni stanno in public/sangue.webp (strumenti/sangue.py); quello addosso è in ferite.js.
// Tutto a numero chiuso: le più vecchie lasciano il posto alle nuove. Si spegne dal menu.
import * as THREE from 'three'
import { doveOra, tocca } from './ferite.js'
import { INDICE } from './persone-corpo.js'
import { carnale, forma } from './carne.js'
import { MISURE as MURI, SangueMuri } from './sangue-muri.js'
import { CORONA, GOCCIA, LAMINA, NEBBIA, SCHEGGIA, Spari } from './spari.js'

const QUANTE = 200, GOCCE = 170, a = (l) => l[Math.random() * l.length | 0], fra = (x, y) => x + Math.random() * (y - x)
export const DISEGNI = { pozza: 0, spruzzo: 1, strisciata: 2, gocce: 3, nebbia: 4, mano: 5, fila: 6 }
const RIQUADRI = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13], [14], [15]]
let foglio = null
const caricato = () => { if (!foglio) { foglio = new THREE.TextureLoader().load(`${import.meta.env?.BASE_URL ?? '/'}sangue.webp`); foglio.format = THREE.RedFormat; foglio.anisotropy = 8 } return foglio }

const VERTICI = 'attribute vec4 dove,piano,come; varying vec2 vU; varying vec4 C; varying vec3 W; varying vec2 G; void main(){ C=come; vec2 q=position.xz*piano.zw; float c=cos(dove.w),s=sin(dove.w); G=vec2(c,s); q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); vU=uv; W=vec3(dove.x+q.x,dove.y+q.x*piano.x+q.y*piano.y+.012,dove.z+q.y); vec4 p=viewMatrix*vec4(W,1.); p.xyz*=1.-min(.4,.045/length(p.xyz)); gl_Position=projectionMatrix*p; }'
const COMUNE = `varying vec2 vU; varying vec4 C; varying vec3 W; varying vec2 G; uniform sampler2D uF; uniform float uT; uniform vec3 uSole;
  float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float rn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  float campo(vec2 u){ float q=floor(C.x+.5), y=floor(q*.25+.01); vec2 o=vec2(q-4.*y,3.-y); return texture2D(uF,(clamp(u,.004,.996)+o)*.25).r; }
  // f: il disegno coi granelli di neve; soglia: dove passa il bordo adesso
  void misura(out float eta, out float f, out float soglia, out float vicino){ eta=max(0.,uT-C.z); float D=distance(cameraPosition,W); vicino=1.-smoothstep(6.,26.,D); vec2 p=mod(W.xz,97.), p1=mat2(.8,.6,-.6,.8)*p*23.+3., p2=mat2(.45,.893,-.893,.45)*p*61.;
    f=campo(vU)+((rn(p1+rn(p2)*.7)-.5)*.13+(rn(p2+rn(p1)*1.3)-.5)*.055)*vicino; /* la grana della neve, a due scale storte fra loro */ soglia=mix(.93,.40,1.-exp(-eta/max(.03,C.w)))+(1.-min(1.,C.y))*.34; }`

const ROSSO = [0.40, 0.014, 0.016], VELO = [0.36, 0.028, 0.030], PIUMA = [0.93, 0.92, 0.90]

export class Sangue {
  constructor(scena, quota) {
    Object.assign(this, { scena, quota, acceso: true, k: 0, t: 0, vive: new Set(), volo: [], attese: [], getti: [], dopo: [], spari: new Spari(scena) })
    const g = new THREE.InstancedBufferGeometry(), n = 5, P = [], U = [], I = []
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { P.push(i / n - 0.5, 0, j / n - 0.5); U.push(i / n, 1 - j / n) }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; I.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2) }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I)
    const attr = (nome) => { const q = new THREE.InstancedBufferAttribute(new Float32Array(QUANTE * 4), 4); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, q); return q }
    this.A = attr('dove'); this.H = attr('piano'); this.D = attr('come') // dove: x y z giro · piano: pendenza x z, larga, lunga · come: riquadro, forza, nascita, secondi per crescere
    g.instanceCount = 0; this.g = g; const comuni = this.U = { uF: { value: null }, uT: { value: 0 }, uSole: { value: new THREE.Vector3(0.4, 0.5, 0.4) } }, base = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -5, uniforms: comuni, vertexShader: VERTICI }
    const tinge = new THREE.ShaderMaterial({ ...base, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, fragmentShader: COMUNE + `
      void main(){ float eta,f,s,v; misura(eta,f,s,v); float lontano=1.-smoothstep(90.,170.,distance(cameraPosition,W)), beve=1.-exp(-eta/14.);
        float corpo=smoothstep(s-.075,s+.085,f), alone=smoothstep(s-.12-.16*beve,s+.02,f), denso=smoothstep(s+.05,s+.44,f);
        vec3 c=mix(vec3(1.),vec3(.96,.66,.64),alone*.75); vec3 r=mix(vec3(.58,.052,.046),vec3(.27,.008,.010),denso); r*=mix(vec3(1.),vec3(.80,.72,.74),smoothstep(6.,60.,eta)); c=mix(c,r,corpo);
        // il sangue caldo scioglie la neve: il bordo è un gradino, in luce da una parte e in ombra dall'altra
        vec2 e=vec2(.007,0.), d=vec2(campo(vU+e.xy)-campo(vU-e.xy),-(campo(vU+e.yx)-campo(vU-e.yx))); d=vec2(d.x*G.x-d.y*G.y,d.x*G.y+d.y*G.x); c*=1.+clamp(dot(d,normalize(uSole.xz))*2.6,-.30,.22)*alone*v;
        gl_FragColor=vec4(mix(vec3(.5),c*.5,lontano),1.); }` })
    const lucida = new THREE.ShaderMaterial({ ...base, blending: THREE.AdditiveBlending, fragmentShader: COMUNE + `
      void main(){ float eta,f,s,v; misura(eta,f,s,v); float denso=smoothstep(s+.04,s+.22,f)*v*exp(-eta/45.); if(denso<.01) discard; vec2 p=mod(W.xz,97.); vec3 n=normalize(vec3((rn(p*17.)-.5)*.34+(rn(p*52.)-.5)*.2,1.,(rn(p*17.+9.)-.5)*.34+(rn(p*52.+5.)-.5)*.2)), o=normalize(cameraPosition-W);
        float b=pow(max(0.,dot(n,normalize(o+uSole))),340.), cielo=.03+.4*pow(1.-max(0.,dot(n,o)),5.); gl_FragColor=vec4((vec3(1.,.74,.62)*b*.34+vec3(.34,.5,.8)*cielo*.14)*denso /* riflessi piccoli e netti: larghi e forti lo farebbero rosa */,1.); }` })
    this.m = new THREE.Group(); for (const [i, m] of [tinge, lucida].entries()) { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3 + i * 0.1; this.m.add(o) } this.m.visible = false; scena.add(this.m)
    this.o = new THREE.Object3D(); this.muri = new SangueMuri(scena, comuni.uF)
  }
  /** Una macchia sulla neve: disegno (0 pozza, 1 spruzzo, 2 strisciata, 3 gocce, 4 nebbia, 5 mano, 6 fila), misure in metri, verso, forza, in quanti secondi cresce. */
  macchia(x, z, disegno, larga, lunga = larga, giro = Math.random() * 6.28, forza = 1, cresce = 0.05) {
    if (!this.acceso) return; this.U.uF.value ??= caricato()
    const i = this.k++ % QUANTE, e = 0.35, y = this.quota(x, z)
    this.A.setXYZW(i, x, y, z, giro); this.H.setXYZW(i, (this.quota(x + e, z) - this.quota(x - e, z)) / (2 * e), (this.quota(x, z + e) - this.quota(x, z - e)) / (2 * e), larga, lunga); this.D.setXYZW(i, a(RIQUADRI[disegno]), forza, this.t, cresce)
    for (const q of [this.A, this.H, this.D]) { q.addUpdateRange(i * 4, 4); q.needsUpdate = true } this.g.instanceCount = Math.min(QUANTE, this.k); this.m.visible = true
  }
  /** Prima che serva: il disegno delle macchie e i loro programmi, senza mostrare niente. */
  scalda() { if (!this.acceso) return; this.U.uF.value ??= caricato(); this.spari.scalda(); this.muri.scalda(); this.m.visible = true }
  /** Una goccia che vola: la disegna src/spari.js, qui si segue solo per sapere dove cade. */
  versa(q) { if (this.volo.length >= GOCCE) return; this.volo.push(q); this.muri.segue(q); this.spari.lancia(GOCCIA, q.x, q.y, q.z, q.vx, q.vy, q.vz, 0.0052 * q.r, 2.4, ROSSO, 1, { peso: 9.81, bagnato: 1 }) }
  /**
   * Il colpo che va a segno. Dove entra: una corona piccola che torna verso chi spara. Dove esce: la nebbia che si apre, le lamine che si strappano
   * in fili, le gocce tirate dalla corsa; poi, quando arrivano a terra, il ventaglio sulla neve. dal: { entra, esce } sul corpo vero, se si sanno.
   */
  schizzo(x, y, z, dx, dy, dz, forza = 1, parte = 'busto', dal = null) {
    if (!this.acceso) return; const h = Math.max(0.2, y - this.quota(x, z)), giro = Math.atan2(-dx, dz), poco = parte === 'braccio' ? 0.6 : 1, K = this.spari, f = forza * poco, g = 0.7 + 0.3 * f, E = dal?.entra ?? { x: x + dx * 0.2, y: y + dy * 0.2, z: z + dz * 0.2 }, X = dal?.esce ?? { x: E.x + dx * 0.22, y: E.y + dy * 0.22, z: E.z + dz * 0.22 }
    const via = (P, tipo, v, largo, su, dim, dura, c, a, o) => K.lancia(tipo, P.x, P.y, P.z, dx * v + fra(-largo, largo), dy * v + su, dz * v + fra(-largo, largo), dim, dura, c, a, o), umido = { bagnato: 1 }; this.U.uF.value ??= caricato(); const muro = this.muri.getta(E, { x: dx, y: dy, z: dz }, f) // quanto è lontano il muro (o il tronco) dietro, o null
    via(E, CORONA, 0, 0, 0, 0.13 * g, 0.13, ROSSO, 0.9, umido); for (let k = K.quanti(4); k--;) via(E, NEBBIA, fra(-2.6, -0.6), 0.5, fra(0, 0.8), fra(0.05, 0.10) * g, fra(0.28, 0.6), VELO, 0.40, { attrito: 6, cresce: 3, bagnato: 1 })
    for (let k = K.quanti(24 * f); k--;) via(E, GOCCIA, fra(-4.2, -0.4), 1.2, fra(-0.3, 2.2), 0.0016 + 0.0055 * Math.random() ** 2, fra(0.5, 1), ROSSO, 1, { peso: 9.81, attrito: 0.6, bagnato: 1 })
    via(X, CORONA, 0, 0, 0, 0.20 * g, 0.15, ROSSO, 0.9, { bagnato: 1, dopo: 0.008 })
    for (let k = K.quanti(4); k--;) via(X, LAMINA, 1, 0.30, fra(-0.12, 0.38), fra(0.10, 0.20) * g, fra(0.22, 0.38), ROSSO, 0.92, { bagnato: 1, lungo: fra(0.5, 1.15) * g, peso: fra(4, 8), dopo: k * 0.008 })
    for (let k = K.quanti(14 * g); k--;) via(X, NEBBIA, fra(0.4, 8), 0.8, fra(-0.2, 1.1), fra(0.06, 0.15) * g, fra(0.45, 1.3), VELO, fra(0.22, 0.5), { attrito: 5.5, cresce: 3.4, peso: 0.4, bagnato: 1 })
    for (let k = K.quanti(120 * f); k--;) { const v = fra(0.6, 10) * Math.min(1.3, g), l = 0.12 + 0.2 * Math.random(); via(X, GOCCIA, v, v * l, fra(-0.6, 2.8), 0.0014 + 0.0085 * Math.random() ** 3.2, fra(0.7, 1.5), ROSSO, 1, { peso: 9.81, attrito: 0.5, bagnato: 1 }) }
    if (dal && parte !== 'testa') for (let k = K.quanti(9); k--;) via(k % 3 ? X : E, SCHEGGIA, k % 3 ? fra(0.5, 4) : fra(-2.5, -0.5), 0.9, fra(0.2, 1.5), fra(0.006, 0.014), fra(1, 2.2), PIUMA, 0.95, { attrito: 4.5, peso: 1.1, cresce: 0.55, lungo: fra(3, 9) }) // il piumino della giacca
    for (let k = 0; k < 15 * f + (muro === null ? 0 : MURI.gocce); k++) { const v = fra(1.4, 7) * Math.min(1.3, g), l = 0.1 + 0.2 * Math.random(); this.versa({ x: X.x, y: X.y, z: X.z, vx: dx * v + fra(-1, 1) * v * l, vy: dy * v + fra(-0.3, 2.2), vz: dz * v + fra(-1, 1) * v * l, r: fra(0.9, 2.2), segna: true, piccola: k % 3 > 0 }) }
    const da = Math.min(0.25 + 0.35 * h, muro === null ? 9 : muro * 0.5), spazio = muro === null ? 9 : Math.max(0.3, (muro - da) * 1.2), L = Math.min(spazio, (0.9 + 1.0 * forza) * (0.7 + 0.35 * h) * poco), met = (d, l, w, q, t) => this.attese.push([this.t + t, x + dx * (da + l * 0.39), z + dz * (da + l * 0.39), d, w, l, giro + fra(-0.12, 0.12), q, 0.09])
    met(1, L, L * 0.72, 0.95, 0.07 + 0.09 * h); if (forza > 0.7 && spazio > 2) met(4, L * 1.7, L * 1.5, 0.9, 0.12 + 0.11 * h)
  }
  /** Uno zampillo: quante gocce dense dal punto p, nel verso d, tutte nello stesso filo. */
  getto(p, d, forza = 1, quante = 2) { if (!this.acceso) return; for (let k = 0; k < quante; k++) { const v = forza * fra(1.1, 2.6); this.versa({ x: p.x, y: p.y, z: p.z, vx: d.x * v + fra(-0.16, 0.16), vy: d.y * v + fra(0, 0.5), vz: d.z * v + fra(-0.16, 0.16), r: fra(0.8, 1.9), segna: Math.random() < 0.6, piccola: Math.random() < 0.5 }) } }
  /** La ferita f che per un paio di secondi esce a battiti, nel verso d. */
  zampilla(f, d, forza = 1) { if (this.acceso) { this.getti.push({ f, d, forza, t: 0 }); if (this.getti.length > 3) this.getti.shift() } }
  /** Dove il colpo entra e dove esce, nel mondo: { entra, esce }. */
  punti(f, d) { const P = (i) => { const o = new THREE.Vector3(); this.dove({ ...f, i, j: -1, riserva: f.riserva && { ...f.riserva, j: -1 } }, o); return o }; const entra = P(f.i), esce = f.j >= 0 ? P(f.j) : entra.clone().addScaledVector(d, 0.2); return Number.isFinite(entra.x + esce.x) ? { entra, esce } : null }
  preparaPezzi() { if (this.pezzi) return; this.pezzi = new THREE.InstancedMesh(forma('lembo'), carnale(), 40); this.pezzi.count = 0; this.pezzi.frustumCulled = false; this.pezzi.castShadow = this.pezzi.receiveShadow = true; this.scena.add(this.pezzi); this.kp = 0 }
  /** Brandelli: pezzetti scuri che volano, cadono e restano lì, a numero chiuso. */
  brandelli(p, vx, vy, vz, quanti = 8) {
    if (!this.acceso) return; this.preparaPezzi()
    for (let k = 0; k < quanti && this.volo.length < GOCCE + 40; k++) this.muri.segue(this.volo[this.volo.push({ x: p.x, y: p.y, z: p.z, vx: vx * fra(0.2, 0.9) + fra(-1.3, 1.3), vy: Math.max(0, vy) + fra(0.4, 3), vz: vz * fra(0.2, 0.9) + fra(-1.3, 1.3), r: fra(0.5, 1.5), lembo: this.kp++ % 40, gira: fra(-14, 14), a: fra(0, 6) }) - 1]); this.pezzi.count = Math.min(40, this.kp)
  }
  posato(q) { const o = this.o; o.position.set(q.x, this.quota(q.x, q.z) + 0.004, q.z); o.rotation.set(0, q.a, 0); o.scale.setScalar(q.r * 0.024); o.updateMatrix(); this.pezzi.setMatrixAt(q.lembo, o.matrix); this.pezzi.instanceMatrix.needsUpdate = true }
  /** Una goccia che cade da una ferita. */
  gocciola(p, vx = 0, vz = 0) { if (this.acceso) this.versa({ x: p.x, y: p.y, z: p.z, vx: vx + fra(-0.15, 0.15), vy: 0, vz: vz + fra(-0.15, 0.15), r: fra(0.6, 1.3), segna: true, piccola: true }) }
  /** Chi scivola lascia la striscia: si chiama a ogni quadro con il punto della ferita. All'inizio piena, poi sbava a tratti, in fondo gocce. */
  striscia(S, x, z, forza) {
    if (!this.acceso) return
    if (S.sx === undefined) { S.sx = x; S.sz = z; return }
    const dx = x - S.sx, dz = z - S.sz, l = Math.hypot(dx, dz); if (l < 0.5) return
    const L = S.lunga = (S.lunga ?? 0) + l, resta = 0.14 + 0.86 * Math.exp(-L / 6), g = Math.atan2(-dx, dz), onda = 0.5 + 0.5 * Math.sin(L * 1.7 + (S.voglia ??= Math.random() * 6)) * Math.sin(L * 0.63 + 1)
    if (l < 3 && forza > 0.05) { if (onda * resta > 0.17) this.macchia(x - dx / 2 + fra(-0.04, 0.04), z - dz / 2, 2, (0.2 + 0.34 * forza * resta) * (0.7 + 0.5 * onda), l * 2.1, g + fra(-0.08, 0.08), Math.min(1, 0.28 + 0.9 * resta * onda + 0.2 * forza)); else if (Math.random() < 0.3) this.macchia(x + fra(-0.16, 0.16), z + fra(-0.16, 0.16), 3, fra(0.22, 0.42), undefined, undefined, 0.85) }
    S.sx = x; S.sz = z
  }

  // ───────── Addosso
  /** Un punto del viso, a caso: il naso, il labbro, lo zigomo: sotto la maschera, dove si vede. P: la posa, M: dove sta il corpo. */
  alViso(P, M, o) { const [x, y, z] = [[0, 0.03, 0.13], [0, 0.03, 0.13], [0.03, -0.01, 0.11], [-0.03, -0.01, 0.11], [0.055, 0.02, 0.08]][Math.random() * 5 | 0]; P.punto(o, INDICE.Head, x, y, z); return o.applyMatrix4(M) }
  /** Una sbucciatura sulla pelle vera, nel punto più vicino a `q` (mondo): poco sangue, che cola. */
  sbuccia(carne, q, raggio = 0.045, cola = 0.14) { const T = carne?.vicino?.(q); if (!T) return null; this.segna(carne, T.p, raggio, 0, cola); return { parte: T.parte, f: { m: carne, g: T.g, i: T.i, j: -1 } } }
  /** Trova dove passa il colpo e macchia lì (e dove esce). Torna { parte, f } — f si dà a `dove`. */
  ferisci(maglia, o, dir, { raggio = 0.1, esce = true, cola = 0.3 } = {}) {
    const T = maglia.tocca ? maglia.tocca(o, dir) : tocca(maglia, o, dir); if (!T) return null; const R = raggio * (T.parte === 'braccio' ? 0.62 : T.parte === 'testa' ? 0.7 : T.parte === 'gamba' ? 0.85 : 1), giu = cola * (T.parte === 'gamba' ? 1.2 : T.parte === 'braccio' ? 0.5 : 1)
    this.segna(maglia, T.entra.p, R, 0, giu); if (esce && T.esce) this.segna(maglia, T.esce.p, R * 1.25, 1, giu * 1.2); return { parte: T.parte, f: { m: maglia, g: T.g, i: T.entra.i, j: esce && T.esce ? T.esce.i : -1 } }
  }
  segna(maglia, p, raggio, tipo, cola) { const F = maglia?.ferite ?? maglia?.material?.userData?.sangue; if (!F || !this.acceso) return; let i = F.posti.findIndex((q) => !q.w); if (i < 0) i = F.giro = ((F.giro ?? -1) + 1) % F.posti.length; F.posti[i].set(p.x, p.y, p.z, raggio); F.tempi[i].set(0, Math.random() * 40, 0, tipo); (F.nati ??= [])[i] = { t: this.t, cola: cola * fra(0.7, 1.3) }; this.vive.add(F); F.scrivi?.() }
  dove(f, o) { return doveOra(f, o) }
  pulisci(maglia) { const F = maglia?.material?.userData?.sangue; if (F) { for (const v of F.posti) v.w = 0; this.vive.delete(F) } }
  accendi(si) { this.acceso = si; if (!si) { this.k = 0; this.g.instanceCount = 0; this.m.visible = false; this.volo = []; this.attese.length = this.getti.length = this.dopo.length = 0; this.spari.via(); this.muri.via(); if (this.pezzi) this.pezzi.count = this.kp = 0; for (const F of this.vive) { for (const v of F.posti) v.w = 0; F.scrivi?.() } this.vive.clear() } }

  /** Da fare fra un fotogramma, quando i corpi hanno preso la posa del colpo. */
  poi(f) { this.dopo.push([2, f]) }
  passo(dt) {
    for (let i = this.dopo.length - 1; i >= 0; i--) if (--this.dopo[i][0] <= 0) this.dopo.splice(i, 1)[0][1]()
    this.t += dt; this.U.uT.value = this.t; this.spari.passo(dt, this.sole); if (this.acceso) this.muri.passo(dt, this.t)
    for (let i = this.attese.length - 1; i >= 0; i--) if (this.attese[i][0] <= this.t) this.macchia(...this.attese.splice(i, 1)[0].slice(1))
    for (let i = this.getti.length - 1; i >= 0; i--) { const q = this.getti[i], batte = Math.max(0, Math.sin(q.t * 8.5)) ** 2 * Math.exp(-q.t * 0.9); q.t += dt; if (q.t > 2.4) { this.getti.splice(i, 1); continue } if (Math.random() < dt * 60 * batte) this.getto(this.dove(q.f, this.pz ??= new THREE.Vector3()), q.d, q.forza * (0.5 + 0.7 * batte), 1 + (batte > 0.5)) }
    if (this.sole && this.m.visible) this.U.uSole.value.subVectors(this.sole.position, this.sole.target.position).normalize()
    for (const F of this.vive) { let vivo = false; F.posti.forEach((v, i) => { if (!v.w) return; const eta = this.t - F.nati[i].t, T = F.tempi[i]; T.x = 1 - 0.74 * Math.exp(-eta / 2.3); T.z = F.nati[i].cola * (1 - Math.exp(-Math.max(0, eta - 0.4) / 5)); if (eta < 30) vivo = true }); F.scrivi?.(); if (!vivo) this.vive.delete(F) }
    if (this.pezzi) { let m = false; for (const q of this.volo) if (q.lembo !== undefined) { const o = this.o; o.position.set(q.x, q.y, q.z); q.a += q.gira * dt; o.rotation.set(q.a, q.a * 0.7, 0); o.scale.setScalar(q.r * 0.024); o.updateMatrix(); this.pezzi.setMatrixAt(q.lembo, o.matrix); m = true } if (m) this.pezzi.instanceMatrix.needsUpdate = true }
    const V = this.volo; if (!V.length) return
    for (let i = V.length - 1; i >= 0; i--) { const q = V[i]; q.vy -= 9.81 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.muore !== undefined && (q.muore -= dt) <= 0) { if (q.lembo === undefined) { V[i] = V.at(-1); V.pop(); continue } q.vx *= -0.08; q.vz *= -0.08; q.muore = undefined } /* battuta sul muro: la macchia è già lì */ if (q.y < this.quota(q.x, q.z)) { if (q.lembo !== undefined) { this.macchia(q.x, q.z, 3, 0.2 * q.r); this.posato(q) } else if (q.segna) { const v = Math.hypot(q.vx, q.vz), L = q.piccola ? fra(0.12, 0.26) : 0.14 + 0.15 * q.r; if (v > 2 && Math.random() < 0.55) this.macchia(q.x, q.z, 6, L * 0.8, L * (1.2 + v * 0.28), Math.atan2(-q.vx, q.vz), 0.95); else this.macchia(q.x, q.z, 3, L, undefined, undefined, 0.95) }; V[i] = V.at(-1); V.pop() } }
  }
}
