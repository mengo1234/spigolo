// La neve per aria: granelli lanciati, nuvole di farina che si gonfiano, veli spinti dal vento.
// Un solo disegno per tutto: quadrati sempre rivolti a te, con la forma e il rilievo presi da un'immagine
// calcolata all'avvio, così ogni sbuffo ha un lato al sole e uno in ombra.
import * as THREE from 'three'
import { GLSL_ARIA, LUCE } from './luce.js'

export const GRANELLO = 0, NUVOLA = 1, VELO = 2
// Quanto schermo possono coprire le nuvole tutte insieme (circa quattro volte, in media molto trasparenti): sul
// telefono ogni strato si paga, e oltre questo se ne aggiungono solo poche.
const TETTO = 2.6

/** Quattro forme: due batuffoli, un grappolo di granelli, un velo stirato. RG = verso del rilievo, A = quanta neve. */
function atlante(L = 128) {
  const caso = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n) }
  const rumore = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }
  const fbm = (x, y) => rumore(x, y) * 0.55 + rumore(x * 2.1 + 9, y * 2.1) * 0.28 + rumore(x * 4.6, y * 4.6 + 5) * 0.17
  const liscio = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
  // quattro manciate diverse di grani staccati, pochi grossi e tanti fini, sparse a caso (non a grappolo): ogni granello ne prende una, specchiata: sedici disegni invece di uno solo
  const granelli = [7, 13, 5, 10].map((n, m) => Array.from({ length: n }, (_, k) => { const a = 6.283 * caso(k * 1.7 + m * 31, 4.1), r = 0.84 * Math.pow(caso(k + m * 17, 8.3), 0.7); return [Math.cos(a) * r, Math.sin(a) * r, 0.05 + 0.15 * caso(k + m * 11, 3) ** 3] }))
  // uno sbuffo è un mucchio di batuffoli tondi, fitti in mezzo e piccoli all'orlo, mangiati da un rumore girato e storto: mai un lato dritto
  const giro = (x, y) => [x * 0.8 - y * 0.6, x * 0.6 + y * 0.8], fumo = (x, y) => { let q = 0, a = 0.52, k = 1; for (let o = 0; o < 4; o++) { [x, y] = giro(x, y); q += a * rumore(x * k + o * 17.3, y * k + o * 9.1); a *= 0.5; k *= 2.03 } return q }
  const sbuffo = (s) => {
    const B = Array.from({ length: 30 }, (_, k) => { const a = 2.39996 * k + s + 0.7 * caso(k + s, 5.1), r = 0.66 * Math.sqrt((k + 0.5 * caso(k + s, 7.7)) / 30); return [Math.cos(a) * r, Math.sin(a) * r, (0.46 - 0.42 * r) * (0.65 + 0.7 * caso(k + s, 2.9))] })
    return (x, y) => {
      const wx = x + 0.20 * (fumo(x * 2.3 + s, y * 2.3) - 0.5), wy = y + 0.20 * (fumo(x * 2.3 + 31, y * 2.3 + s) - 0.5); let vuoto = 1; for (const [bx, by, r] of B) { const d = ((wx - bx) ** 2 + (wy - by) ** 2) / (r * r); if (d < 1) vuoto *= 1 - 0.55 * (1 - d) * (1 - d) }
      return (1 - vuoto) * (0.48 + 0.72 * liscio(0.22, 0.72, fumo(x * 3.6 + s * 2, y * 3.6))) * liscio(1, 0.7, Math.hypot(x, y))
    }
  }
  const forme = [
    sbuffo(3), sbuffo(41),
    (x, y) => { let q = 0; const i = x < 0 ? 0 : 1, j = y < 0 ? 0 : 1; x = x * 2 + (i ? -1 : 1); y = y * 2 + (j ? -1 : 1); for (const [gx, gy, r] of granelli[j * 2 + i]) q = Math.max(q, liscio(r, r * 0.4, Math.hypot(x - gx, y - gy))); return q },
    (x, y) => liscio(1, 0.1, Math.hypot(x, y * 1.25)) * liscio(0.3, 0.85, fbm(x * 1.6 + 40, y * 7 + 3)),
  ]
  const d = new Uint8Array(L * 2 * L * 2 * 4)
  forme.forEach((f, n) => {
    const A = new Float32Array(L * L)
    for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) A[j * L + i] = Math.min(1, f((i + 0.5) / L * 2 - 1, (j + 0.5) / L * 2 - 1))
    // il rilievo è la neve un po' sfocata: la pendenza fa da verso della superficie
    const sf = (i, j) => { let q = 0; for (let v = -14; v <= 14; v += 7) for (let u = -14; u <= 14; u += 7) q += A[Math.min(L - 1, Math.max(0, j + v)) * L + Math.min(L - 1, Math.max(0, i + u))]; return q / 25 }
    for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
      const x = (i + 0.5) / L * 2 - 1, y = (j + 0.5) / L * 2 - 1
      const m = n === 2 ? 0.3 : 1, gx = ((sf(i - 9, j) - sf(i + 9, j)) * 1.5 + x * 0.65) * m, gy = ((sf(i, j - 9) - sf(i, j + 9)) * 1.5 + y * 0.65) * m // largo: il rilievo dello sbuffo intero, non di ogni fiocco
      const k = ((n >> 1) * L + j) * L * 2 + (n & 1) * L + i, q = k * 4
      d[q] = 127.5 + 127 * Math.max(-1, Math.min(1, gx)); d[q + 1] = 127.5 + 127 * Math.max(-1, Math.min(1, gy)); d[q + 2] = 0; d[q + 3] = 255 * A[j * L + i]
    }
  })
  const t = new THREE.DataTexture(d, L * 2, L * 2); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true
  return t
}
let forma = null

const STATO = 13, IST = 11 // numeri per particella: nello stato e nel disegno

/** Di notte anche la polvere degli sci si abbassa (src/notturna.js). */
export const SCURO = { value: new THREE.Color(1, 1, 1) }
/** L'aria che si muove (m/s), la scrive vento.js: la polvere rallenta rispetto all'aria, non rispetto al suolo, e la folata se la porta via. */
export const ARIA_VIVA = { x: 0, z: 0, forza: 0, campo: null } // campo: src/flusso.js, l'aria punto per punto
export class Spruzzi {
  constructor(scena, sole, n = 2600) {
    this.n = n; this.i = 0; this.s = new Float32Array(n * STATO); this.vivi = 0; this.pieno = 0; this.max = TETTO
    const g = this.g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3])
    this.buf = new THREE.InstancedInterleavedBuffer(new Float32Array(n * IST), IST); this.buf.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('centro', new THREE.InterleavedBufferAttribute(this.buf, 4, 0)) // x y z, mezzo lato
    g.setAttribute('moto', new THREE.InterleavedBufferAttribute(this.buf, 4, 4)) // velocità, opacità
    g.setAttribute('altro', new THREE.InterleavedBufferAttribute(this.buf, 3, 8)) // seme, tipo, quota della neve
    g.instanceCount = 0
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { mappa: { value: (forma ??= atlante()) }, uSole: { value: sole }, uEroe: { value: new THREE.Vector3(0, -1e6, 0) }, uAvanti: { value: 0 }, uPiede: { value: new THREE.Vector3() }, uPiano: { value: new THREE.Vector3(0, 1, 0) } },
      vertexShader: /* glsl */`
      attribute vec4 centro, moto; attribute vec3 altro; uniform vec3 uSole, uEroe, uPiede, uPiano; uniform float uAvanti;
      varying vec2 vUv, vGiro, vCella; varying float vA, vH, vContro, vTipo, vEta; varying vec3 vL;
      void main(){
        vec4 mv=viewMatrix*vec4(centro.xyz,1.); float d=max(.05,-mv.z), tipo=floor(altro.y+.001), seme=altro.x; vEta=fract(altro.y+.001)*2.;
        float nuvola=step(.5,tipo)*step(tipo,1.5), lato=min(centro.w, d*mix(.2,.12,nuvola)); // mai un batuffolo che copre lo schermo: ogni pixel coperto si paga
        vec2 q=position.xy, asse=vec2(cos(seme*6.283),sin(seme*6.283)), sc=vec2(lato);
        if(tipo<.5){ vec2 vv=(mat3(viewMatrix)*moto.xyz).xy; float l=length(vv); if(l>4.*seme+.5){ asse=vv/l; sc.x+=min(l*.008,lato*1.2); } } // i granelli veloci lasciano la scia
        else if(tipo>1.5){ vec2 vv=(mat3(viewMatrix)*moto.xyz).xy; asse=normalize(vv+vec2(1e-3,0.)); sc=vec2(lato*2.2,lato*.55); }
        vec2 o=q*sc; o=vec2(asse.x*o.x-asse.y*o.y, asse.y*o.x+asse.x*o.y);
        vec3 lontano=vec3(o,0.)*mat3(viewMatrix); vH=centro.y+lontano.y-altro.z;
        if(nuvola>.5) vH+=dot(lontano.xz,uPiano.xz)/max(uPiano.y,.4)*(1.-smoothstep(8.,16.,distance(centro.xyz,uPiede))); // sul pendio la neve sale verso chi guarda: senza, tagliava lo sbuffo in basso con una riga dritta
        float cella=tipo<.5?2.:(tipo>1.5?3.:(seme<.5?0.:1.));
        vCella=vec2(mod(cella,2.),floor(cella/2.)); vUv=q*(tipo<.5?vec2(fract(seme*7.)<.5?1.:-1.,fract(seme*13.)<.5?1.:-1.):vec2(1.))*.5+.5; if(tipo<.5) vUv=(vUv*.97+.015+vec2(fract(seme*29.)<.5?0.:1.,fract(seme*53.)<.5?0.:1.))*.5; vGiro=asse; vTipo=tipo;
        vA=moto.w*smoothstep(mix(.5,1.5,nuvola),mix(2.2,3.5,nuvola),d);
        vec4 io=viewMatrix*vec4(uEroe,1.); float di=-io.z; // la neve fra te e lo sciatore si fa trasparente: ti devi sempre vedere
        if(di>0.){ float sopra=1.-smoothstep(.04,.2, length((mv.xy/d-io.xy/di)*vec2(1.3,.7))-lato/d*.5); sopra*=1.-smoothstep(.07,.15,io.y/di-mv.y/d); vA*=1.-.82*sopra*smoothstep(-.3,.7,di-d); } // solo il busto: attorno a gambe e sci la neve si vede tutta
        vL=normalize(mat3(viewMatrix)*uSole);
        vContro=pow(max(0.,dot(normalize(centro.xyz-cameraPosition),uSole)),5.);
        gl_Position=projectionMatrix*(mv+vec4(o*step(.025,vA),0.,0.)); // quello che non si vedrebbe non si disegna affatto
        if(uAvanti>0.){ vec4 q=projectionMatrix*vec4(mv.xy,mv.z+min(uAvanti,d*.5),1.); gl_Position.z=q.z/q.w*gl_Position.w; } // la polvere della valanga: esce dal muro invece di restarci chiusa dentro
      }`,
      fragmentShader: /* glsl */`
      ${GLSL_ARIA}
      uniform vec3 uScuro; uniform float uAvanti; uniform sampler2D mappa; varying vec2 vUv, vGiro, vCella; varying float vA, vH, vContro, vTipo, vEta; varying vec3 vL;
      void main(){
        vec4 t=texture2D(mappa,(vCella+vUv*.984+.008)*.5);
        if(vTipo>.5&&vTipo<1.5){ float b=mix(0.,.42,vEta); t.a=smoothstep(b,b+mix(.95,.6,vEta),t.a); } // invecchiando la nuvola si sfilaccia: restano i fiocchi densi, l'orlo si scioglie
        float nube=step(.5,vTipo)*step(vTipo,1.5), a=t.a*vA*mix(smoothstep(-.06,.2,vH+.05),smoothstep(-.01,.14,vH),nube); if(a<.012) discard; // si spegne dove tocca la neve, senza tagli netti
        vec2 g=t.rg*2.-1.; if(vTipo>.5&&vTipo<1.5) g=vec2(vGiro.x*g.x-vGiro.y*g.y, vGiro.y*g.x+vGiro.x*g.y);
        vec3 n=vec3(g, sqrt(max(.05,1.-dot(g,g))));
        float luce=clamp(dot(n,vL)*.72+.46,0.,1.);
        vec3 c=mix(mix(vec3(.79,.85,.96),vec3(.70,.775,.91),nube*smoothstep(.15,.8,t.a)), vec3(1.03,1.015,.985), luce);   // dov'è fitta il lato in ombra è azzurro: bianca su bianco non si vedrebbe
        if(vTipo<.5) c=mix(c,vec3(.93,.95,1.),.2);
        if(uAvanti>0.) c=mix(vec3(.75,.82,.94),vec3(1.,.985,.955),luce)+vec3(.1,.08,.05)*vContro; else // tante nuvole una sull'altra: niente bordi accesi, farebbero una ragnatela
        c+=vec3(1.,.86,.62)*vContro*(1.-t.a*.6)*.7; // controsole la polvere si accende
        c*=uLineare>.5 ? vec3(.972,.992,1.028) : vec3(.985,1.,1.02); // la stessa tinta della neve a terra: in alta gamma lo sviluppo finale scalda i bianchi
        gl_FragColor=vec4(ariaNeve(c*uScuro),a);
      }`,
    })
    m.uniforms.uScuro = SCURO; this.eroe = m.uniforms.uEroe.value; this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 4; scena.add(this.m)
    // l'ombra dello sbuffo sulla neve: gli stessi batuffoli, stesi sul pendio lungo il sole. Senza, il bianco sul bianco non ha peso
    const o = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      uniforms: { mappa: { value: forma }, uSole: { value: sole }, uPiede: m.uniforms.uPiede, uPiano: m.uniforms.uPiano, uGrigio: LUCE.uGrigio, uScuro: SCURO },
      vertexShader: /* glsl */`
      attribute vec4 centro, moto; attribute vec3 altro; uniform vec3 uSole, uPiede, uPiano; uniform float uGrigio; varying vec2 vUv; varying float vA;
      void main(){
        float tipo=floor(altro.y+.001), giu=dot(uSole,uPiano), t=dot(centro.xyz-uPiede,uPiano)/max(giu,.05); vec3 p=centro.xyz-uSole*t;
        vA=moto.w*smoothstep(.12,.3,giu)*(1.-uGrigio)*(1.-smoothstep(1.5,5.,t))*(1.-smoothstep(7.,14.,distance(p,uPiede)))*step(-.1,t);
        if(tipo<.5 || tipo>1.5 || vA<.03){ gl_Position=vec4(2.,2.,2.,1.); return; }
        vec3 a=normalize(cross(uPiano,vec3(0.,0.,1.))), b=cross(uPiano,a); vUv=(vec2(altro.x<.5?0.:1.,0.)+(position.xy*.5+.5)*.984+.008)*.5;
        gl_Position=projectionMatrix*viewMatrix*vec4(p+(a*position.x+b*position.y)*min(centro.w,.6)*1.25+uPiano*.05,1.);
      }`,
      fragmentShader: /* glsl */`uniform sampler2D mappa; uniform vec3 uScuro; varying vec2 vUv; varying float vA; void main(){ float a=texture2D(mappa,vUv).a*vA*.34*uScuro.r; if(a<.004) discard; gl_FragColor=vec4(mix(vec3(1.),vec3(.52,.64,.86),min(a,1.)),1.); }`,
    })
    this.piano = o.uniforms; this.ombra = new THREE.Mesh(g, o); this.ombra.frustumCulled = false; this.ombra.renderOrder = 3; this.ombra.visible = false; scena.add(this.ombra)
  }

  /** dim: mezzo lato in metri. suolo: quota della neve sotto, per non tagliare i batuffoli. */
  lancia(x, y, z, vx, vy, vz, dim = 0.05, tipo = GRANELLO, suolo = y - 0.06, forza = 1, svelta = 1) { // svelta: quanto in fretta svanisce (0.4 = resta appesa a lungo e ricade)
    if (tipo !== GRANELLO && Math.random() < Math.min(0.95, (this.pieno / this.max - 0.6) * 1.7)) return // si dirada man mano che lo schermo si riempie: mai a scatti
    const i = this.i = (this.i + 1) % this.n, s = this.s, k = i * STATO, F = this.flusso; let eta = 0
    if (F) { const u = Math.random(), t = eta = u * F.dt; x += vx * t - F.x * u; y += vy * t - F.y * u; z += vz * t - F.z * u; suolo -= F.y * u } // nata lungo la strada fatta in questo fotogramma, non tutta in un punto: il getto è continuo a ogni velocità
    s[k] = x; s[k + 1] = y; s[k + 2] = z; s[k + 3] = vx; s[k + 4] = vy; s[k + 5] = vz
    s[k + 6] = 1 - eta * svelta; s[k + 7] = dim * (0.7 + 0.6 * Math.random()); s[k + 8] = Math.random(); s[k + 9] = tipo; s[k + 10] = suolo; s[k + 11] = forza; s[k + 12] = svelta
    if (this.vivi < i + 1) this.vivi = i + 1
  }

  /** Da qui in poi le particelle nascono sparse sulla strada fatta in questo fotogramma (x, y, z metri, dt secondi); `scorre()` senza numeri smette. */
  scorre(x, y, z, dt) { this.flusso = dt > 0 && Math.hypot(x, y, z) < 6 ? { x, y, z, dt } : null }

  /** Il tetto dello schermo coperto, secondo il livello di qualità. */
  tetto(k) { this.max = TETTO * Math.min(1.2, k); this.conOmbra = k >= 0.6 }

  /** Il piano della neve sotto chi scia: lì cade l'ombra dello sbuffo. n: la normale del pendio. */
  posa(x, y, z, n) { this.piano.uPiede.value.set(x, y, z); this.piano.uPiano.value.copy(n); this.posata = true }

  azzera() { this.s.fill(0); this.vivi = 0; this.pieno = 0; this.g.instanceCount = 0 }

  /** occhio: dove sta la macchina da presa, per sapere quanto schermo si sta coprendo. */
  aggiorna(dt, occhio) {
    this.contatto?.aggiorna(occhio)
    const s = this.s, o = this.buf.array; let n = 0, ultimo = 0, pieno = 0
    // per tipo: caduta, attrito, quanto dura
    const fg = Math.exp(-dt * 1.3), fn = Math.exp(-dt * 2.7), fv = Math.exp(-dt * 0.2), wx = ARIA_VIVA.x, wz = ARIA_VIVA.z, giro = this.giro = ((this.giro ?? 0) + dt * 2.6) % 6283, campo = ARIA_VIVA.campo, fl = Math.exp(-dt * 0.9), mulina = (1.5 + 2.5 * ARIA_VIVA.forza) * dt
    const e = this.eroe, guarda = occhio && e.y > -1e5, gx = guarda ? e.x - occhio.x : 0, gy = guarda ? e.y - occhio.y : 0, gz = guarda ? e.z - occhio.z : 0
    for (let i = 0; i < this.vivi; i++) {
      const k = i * STATO; if (s[k + 6] <= 0) continue
      const tipo = s[k + 9], f = tipo === GRANELLO ? fg : tipo === NUVOLA ? fn : fv
      let ax, ay = 0, az; const h = s[k + 1] - s[k + 10] // rasoterra l'aria è quasi ferma
      if (campo) { const o = campo.soffio(s[k], s[k + 2], campo.sopra(s[k], s[k + 1], s[k + 2]) ?? h); ax = o[0]; ay = o[1]; az = o[2] } else { const alto = Math.min(1, 0.25 + h * 0.8); ax = wx * alto; az = wz * alto }
      const fa = tipo === VELO ? fl : f
      s[k + 3] = ax + (s[k + 3] - ax) * fa; s[k + 5] = az + (s[k + 5] - az) * fa
      if (tipo === NUVOLA) { const g = giro + s[k + 8] * 19 + s[k + 1] * 2.3; s[k + 3] += Math.sin(g + s[k + 2] * 1.7) * mulina; s[k + 5] += Math.cos(g * 1.13 + s[k] * 1.7) * mulina; s[k + 4] += Math.sin(g * 0.9 + s[k] * 2.1) * mulina * 0.2 } // i vortici lasciati da chi passa
      s[k + 4] = ay + (s[k + 4] - ay) * f - (tipo === GRANELLO ? 9 : tipo === NUVOLA ? 1.1 : 0) * dt
      s[k] += s[k + 3] * dt; s[k + 1] += s[k + 4] * dt; s[k + 2] += s[k + 5] * dt
      s[k + 6] -= dt * s[k + 12] * (tipo === GRANELLO ? 1.25 : tipo === NUVOLA ? 0.8 + s[k + 8] * 0.5 : 0.45)
      if (s[k + 1] < s[k + 10]) { if (tipo === GRANELLO && s[k + 4] < 0) s[k + 6] = 0; else { s[k + 1] = s[k + 10]; s[k + 4] = Math.max(0, s[k + 4]) } }
      const v = s[k + 6]; if (v <= 0) continue
      ultimo = i + 1
      const eta = 1 - v, q = n++ * IST
      o[q] = s[k]; o[q + 1] = s[k + 1]; o[q + 2] = s[k + 2]
      o[q + 3] = tipo === NUVOLA ? s[k + 7] * (1 + 3.1 * Math.sqrt(eta)) : tipo === VELO ? s[k + 7] * (0.7 + eta) : s[k + 7]
      o[q + 4] = s[k + 3]; o[q + 5] = s[k + 4]; o[q + 6] = s[k + 5]
      o[q + 7] = s[k + 11] * (tipo === NUVOLA ? 0.62 * Math.min(1, 0.4 + eta * 14) * v * (0.4 + 0.6 * v) : tipo === VELO ? 0.34 * Math.min(1, eta * 4) * Math.min(1, v * 2.5) : 0.82 * Math.min(1, v * 1.7))
      o[q + 8] = s[k + 8]; o[q + 9] = tipo + Math.min(0.49, eta * 0.5); o[q + 10] = s[k + 10]
      if (tipo !== GRANELLO && occhio) { const dx = s[k] - occhio.x, dy = s[k + 1] - occhio.y, dz = s[k + 2] - occhio.z; if (dx * gx + dy * gy + dz * gz >= 0) { const d = Math.sqrt(dx * dx + dy * dy + dz * dz + 0.01), l = Math.min(tipo === NUVOLA ? 0.24 : 0.4, 2 * o[q + 3] / d); pieno += l * l * Math.min(1, Math.max(0, (d - 1.7) / 1.5)) } } // solo quelle che si vedono: non quelle già alle spalle, né quelle sciolte addosso all'occhio
    }
    this.vivi = ultimo; this.pieno = pieno
    this.g.instanceCount = n; this.ombra.visible = !!(this.posata && this.conOmbra !== false && pieno > 0.002)
    this.buf.clearUpdateRanges(); if (n) { this.buf.addUpdateRange(0, n * IST); this.buf.needsUpdate = true }
  }
}
