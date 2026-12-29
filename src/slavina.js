// La valanga. Prima la crepa che corre di traverso sul pendio, poi la lastra si muove e davanti si gonfia un muro di polvere che rotola su sé stesso;
// ai suoi piedi blocchi veri, davanti il soffio che piega gli alberi, dietro il deposito che resta. Le ali del fronte corrono più avanti del centro,
// così la vedi arrivare ai due lati anche guardando a valle. In posizione la tieni lontana; se freni o cadi ti prende, ti copre, e ne esci scavando.
import * as THREE from 'three'
import { GLSL_ARIA } from './luce.js'
import { Nevischio } from './nevischio.js'
import { Spruzzi, GRANELLO, NUVOLA, SCURO, VELO } from './spruzzi.js'
import { SOLE } from './mondo.js'
import { Zolle, pezzo } from './zolle.js'
import { ARIA_BOSCO } from './alberi.js'
import { qualita } from './qualita.js'
import { Valanga, ala as alaDi } from './valanga.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, tra = (a, b) => a + (b - a) * Math.random()
const caso = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const grana = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }

// ───────── Il muro di polvere: una pelle sola, larga quanto il fronte, che si gonfia a cavolfiore e rotola
const LARGO = 30, NU = 84, NV = 40, GU = 15, GV = 11, LUNGA = 40 // metri per lato, punti; ossatura rada (quote vere) e pelle fitta
/** Il profilo da davanti a dietro: [quanto dietro al piede, quanto alto]. Il muso è ripido e un po' a sbalzo, la coda scende piano. */
const PROFILO = [[0, -0.12], [-0.03, 0.16], [-0.02, 0.42], [0.04, 0.7], [0.13, 0.9], [0.25, 1], [0.4, 0.94], [0.56, 0.76], [0.73, 0.5], [0.88, 0.22], [1, -0.12]]
const RUMORE = /* glsl */`
  float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  // il cavolfiore: palle fitte che si toccano. xyz: dal centro della palla più vicina (è già il verso della superficie), w: quanto si è in cima
  vec3 h33(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
  vec4 palla(vec3 y){ const mat3 M=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6); vec3 x=M*y; /* di sbieco: se no si vede la griglia */ vec3 i=floor(x-.5), m=vec3(0.); float S=1e-4; for(int k=0;k<8;k++){ vec3 g=i+vec3(float(k&1),float((k>>1)&1),float(k>>2)), v=x-g-.3-.4*h33(g); float w=exp(-14.*dot(v,v)); m+=v*w; S+=w; } return vec4((m/S)*M,clamp(1.+log(S)*.1,0.,1.)); }`

function muro() {
  const g = new THREE.BufferGeometry(), n = NU * NV, a = (nome, k) => { const b = new THREE.BufferAttribute(new Float32Array(n * k), k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, b); return b }
  a('position', 3); a('fuori', 3); a('dove', 3) // dove.z: quanto è alta qui la nuvola
  const I = []; for (let v = 0; v < NV - 1; v++) for (let u = 0; u < NU - 1; u++) { const k = v * NU + u; I.push(k, k + 1, k + NU, k + 1, k + NU + 1, k + NU) } g.setIndex(I)
  const m = new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, uniforms: { uTempo: { value: 0 }, uSole: { value: SOLE }, uScuro: SCURO, uVia: { value: 1 }, uMoto: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */`${RUMORE}
      attribute vec3 fuori, dove; uniform vec3 uMoto; varying vec3 vN, vP, vQ; varying float vAlto;
      void main(){
        // palle vere nello spazio: il fronte ci passa dentro più in fretta di quanto si muovano loro, e intanto salgono: la polvere rotola su sé stessa
        vec3 q=position-uMoto; float k=smoothstep(.2,4.,dove.z), h=palla(q*.16).w*2.7+palla(q*.37+7.3).w*1.3+palla(q*.85+3.1).w*.5; vec3 p=position+fuori*(h-2.6)*k;
        vN=fuori; vP=p; vQ=q; vAlto=dove.z; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader: /* glsl */`${GLSL_ARIA}${RUMORE}
      uniform vec3 uScuro, uSole; uniform float uVia; varying vec3 vN, vP, vQ; varying float vAlto;
      void main(){
        vec3 V=cameraPosition-vP; float d=length(V); V/=d; vec3 N=normalize(vN);
        // il verso di ogni palla, dalla grande alla piccola: è quello che la fa sembrare gonfia
        float vicino=1.-smoothstep(20.,65.,d); vec4 a1=palla(vQ*.16), a2=palla(vQ*.37+7.3), a3=palla(vQ*.85+3.1), a4=palla(vQ*2.1+1.7);
        vec3 n=normalize(N*.75+a1.xyz*1.7+a2.xyz*1.35+a3.xyz*(.55+.45*vicino)+a4.xyz*.55*vicino);
        float bordo=dot(N,V), sfr=.5*a3.w+.5*a4.w, a=smoothstep(-.08,.55,bordo+.6*(sfr-.58))*uVia*smoothstep(3.,15.,d)*smoothstep(-.2,2.6,vAlto+2.4*(sfr-.62)); if(a<.015) discard;
        float cavo=(.3+.7*smoothstep(.55,.92,a1.w))*(.45+.55*smoothstep(.55,.92,a2.w))*(.7+.3*smoothstep(.55,.92,a3.w)), sole=dot(n,normalize(uSole)), cielo=.5+.5*n.y;
        vec3 c=mix(vec3(.5,.59,.77),vec3(.78,.86,.97),cielo)*(.7+.3*cavo); // in ombra: azzurra, e più scura nelle pieghe
        c=mix(c,vec3(1.,.985,.95),smoothstep(-.1,.95,sole)*(.3+.7*cavo));
        c+=vec3(1.,.86,.62)*pow(max(0.,dot(-V,normalize(uSole))),5.)*(1.-abs(bordo))*.45;
        gl_FragColor=vec4(ariaNeve(c*uScuro),a);
      }`,
  })
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; o.matrixAutoUpdate = false; return o
}

/** La polvere sugli occhi: un velo che copre lo schermo, a folate. */
function velo() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const m = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { uQuanto: { value: 0 }, uTempo: { value: 0 }, uScuro: SCURO },
    vertexShader: 'varying vec2 vU; void main(){ vU=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: /* glsl */`${GLSL_ARIA}${RUMORE}
      uniform vec3 uScuro; uniform float uQuanto, uTempo; varying vec2 vU;
      void main(){
        float r=length(vU*vec2(1.,.8)), a=atan(vU.y,vU.x); vec3 q=vec3(vU*1.6/(.35+r),uTempo*2.2); // le folate arrivano da dietro e ti passano ai lati
        float n=n3(q*1.3)*.6+n3(q*3.1+vec3(0.,0.,uTempo))*.4, k=clamp(uQuanto*(1.05+.55*r)-(1.-uQuanto)*(1.-n)*.9,0.,.97); if(k<.01) discard;
        gl_FragColor=vec4(ariaNeve(mix(vec3(.72,.8,.94),vec3(.97,.98,1.),n)*uScuro),k);
      }`,
  })
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 95; o.visible = false; return o
}

// ───────── Il deposito: una coltre a gobbe e blocchi, larga come la via, che il fronte lascia dietro di sé
const CU = 51, CV = 118, MAGLIA = 0.72, MASSI = 320, MM = new THREE.Matrix4(), MQ = new THREE.Quaternion(), ME = new THREE.Euler(), MP = new THREE.Vector3(), MS = new THREE.Vector3()

/** La neve che si rompe prima di essere presa: lastre storte, ognuna alta e inclinata a modo suo, con le spaccature in mezzo. */
function lastra(x, z) {
  const L = 2.3, i = Math.floor(x / L), j = Math.floor(z / L); let d1 = 9, d2 = 9, a = 0, b = 0, X = 0, Z = 0
  for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const p = i + u, q = j + v, cx = (p + 0.15 + 0.7 * caso(p, q)) * L, cz = (q + 0.15 + 0.7 * caso(q + 7, p)) * L, d = Math.hypot(x - cx, z - cz); if (d < d1) { d2 = d1; d1 = d; a = p; b = q; X = x - cx; Z = z - cz } else if (d < d2) d2 = d }
  return (0.18 + 0.9 * caso(a + 3, b) + X * (caso(a, b + 5) - 0.5) * 1.05 + Z * (caso(b, a + 9) - 0.5) * 1.05 + 0.16 * (grana(x * 2.1, z * 2.1) - 0.5)) * liscio(0.02, 0.5, d2 - d1) - 0.05
}

// ───────── Le crepe: non una riga dipinta ma una spaccatura. Di traverso: neve intatta, labbro chiaro rialzato, parete in ombra, fondo scuro, orlo basso sbriciolato, neve intatta.
const SEZIONE = [[-2.6, 0.02, 0.93, 0.95, 0.98, 0], [-1.12, 0.075, 1, 1, 1, 0.95], [-0.9, 0.06, 0.62, 0.72, 0.88, 1], [-0.25, 0.045, 0.2, 0.29, 0.45, 1], [0.55, 0.045, 0.13, 0.2, 0.33, 1], [0.95, 0.055, 0.7, 0.79, 0.92, 1], [1.35, 0.06, 0.97, 0.98, 1, 0.85], [2.8, 0.02, 0.9, 0.93, 0.98, 0]], SZ = SEZIONE.length // [scarto in larghezze, alzata, colore, quanto copre]
function fessura(tagli, passi, colori) {
  const g = new THREE.BufferGeometry(), n = tagli * (passi + 1) * SZ, I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4))
  for (let r = 0; r < tagli; r++) for (let i = 0; i < passi; i++) for (let j = 0; j < SZ - 1; j++) { const p = colori ? colori(i, passi) : i, k = (r * (passi + 1) + p) * SZ + j; I.push(k, k + SZ, k + 1, k + 1, k + SZ, k + SZ + 1) } g.setIndex(I); return g
}
/** Una sezione della crepa in (s, l): (ds, dl) è il verso di traverso, w mezza larghezza. Ogni orlo si rompe per conto suo. */
function sezione(g, k, V, altezza, s, l, ds, dl, w, seme) {
  const P = g.attributes.position, C = g.attributes.color, forte = limita(w / 0.03, 0, 1), punto = (t) => { const a = V.posto(Math.max(1, s + ds * t), l + dl * t); return [a.x, altezza(a.x, a.z), a.z] }, T = 2.8 * w + 0.04, A0 = punto(-T), B0 = punto(T)
  for (let j = 0; j < SZ; j++) { const [e, su, R, G, B, A] = SEZIONE[j], rotto = 1 + (grana(seme * 0.37, j > 3 ? 7 : 3) - 0.5) * 0.7, t = e * w * rotto + Math.sign(e) * (j === 0 || j === SZ - 1 ? 0.04 : 0), f = limita((t + T) / (2 * T), 0, 1); P.setXYZ(k + j, A0[0] + (B0[0] - A0[0]) * f, A0[1] + (B0[1] - A0[1]) * f + su, A0[2] + (B0[2] - A0[2]) * f); C.setXYZW(k + j, R, G, B, A * forte) }
}
const tintaCrepa = () => new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
/** Il verso dei triangoli dipende da dove corre la crepa: senza, metà si illuminava da sotto. */
function dritta(g, da, quanti) { const P = g.attributes.position, N = g.attributes.normal, p = (k, c) => P.array[k * 3 + c], a = da, b = da + SZ, c = da + SZ - 1, y = (p(b, 2) - p(a, 2)) * (p(c, 0) - p(a, 0)) - (p(b, 0) - p(a, 0)) * (p(c, 2) - p(a, 2)), v = y < 0 ? -1 : 1; if (N.array[da * 3 + 1] === v) return; for (let i = 0; i < quanti; i++) N.array[(da + i) * 3 + 1] = v; N.needsUpdate = true }

export class Slavina {
  constructor({ V, G, altezza, mondo }) {
    Object.assign(this, { V, altezza, mondo }); this.L = null; this.f = null; this.quieta = 0; this.quote = new Map()
    this.o = new THREE.Group(); this.o.visible = false; G.add(this.o); this.muro = muro(); this.velo = velo(); this.o.add(this.muro, this.velo)
    const quota = (x, z) => this.suolo(x, z)
    this.blocchi = new Zolle(G, quota, 260, { geometria: pezzo(11, 4), ombra: true }); this.blocchi.m.visible = false
    this.fumo = new Nevischio(G, mondo, 1100); this.fumo.m.material.uniforms.uAvanti.value = 8; this.p = new THREE.Vector3()
    // la crepa: una spaccatura principale e due che si diramano, nastro scuro che si apre dal centro
    this.crepa = new THREE.Mesh(fessura(3, 60, (i) => i % 2 ? 30 + (i + 1) / 2 - 1 : 29 - i / 2), tintaCrepa())
    this.crepa.frustumCulled = false; this.crepa.visible = false; G.add(this.crepa)
    const g = this.gc = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'dati']) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(CU * CV * 3), 3).setUsage(THREE.DynamicDrawUsage))
    { const I = []; for (let v = 0; v < CV - 1; v++) for (let u = 0; u < CU - 1; u++) { const k = v * CU + u; I.push(k, k + CU, k + 1, k + 1, k + CU, k + CU + 1) } g.setIndex(I) }
    this.coltre = new THREE.Mesh(g, mondo.matNeve ?? new THREE.MeshStandardMaterial({ color: 0xf3f7fd, roughness: 1 })); this.coltre.receiveShadow = this.coltre.castShadow = true; this.coltre.frustumCulled = false; this.coltre.visible = false; G.add(this.coltre)
    this.massi = new THREE.InstancedMesh(this.blocchi.m.geometry, this.blocchi.m.material, MASSI); this.massi.count = 0; this.massi.receiveShadow = this.massi.castShadow = true; this.massi.frustumCulled = false; this.massi.visible = false; G.add(this.massi); this.dove = new Float32Array(MASSI * 2); this.nm = 0
    this.alte = new Float32Array(CU * CV); this.basi = new Float32Array(CU * CV); this.lastre = new Float32Array(CU * CV); this.lati = new Float32Array(CU); this.righe = this.posate = 0; this.capo = 0
  }
  /** La quota della neve, a maglia di 2,5 m tenuta da parte: qui se ne chiedono centinaia a ogni fotogramma. */
  suolo(x, z) {
    const L = 2.5, u = x / L, v = z / L, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, Q = this.quote
    const h = (I, J) => { const k = I * 65536 + J; let q = Q.get(k); if (q === undefined) { if (Q.size > 9000) Q.clear(); Q.set(k, (q = this.altezza(I * L, J * L))) } return q }
    return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b
  }
  /** Lungo La Slavina la muove valanga.js; nelle missioni il fronte lo porta la storia (scenografia.js) e L non c'è. */
  inizio(A) { this.L ??= new Valanga({ V: this.V, altezza: this.altezza }); this.L.inizio(A?.s ?? 0); this.ferma = false; this.f = null; this.quieta = 0; this.o.visible = false; this.pulisci(); this.segni?.azzera() }
  /** Le ali del fronte: nelle missioni si vedono arrivare ai due lati, qui lasciano aperta l'uscita. */
  ala(l) { return this.L ? alaDi(l) : alaDi(l, 0.16, 38) }
  /** u da −1 a 1 (oltre, un po' fuori) → metri di lato: il fronte è stretto dove il fianco sale. */
  lato(u, s, metri = LARGO) { return this.L ? u * (this.L.bordo(s, Math.sign(u) || 1) + 4) * metri / LARGO : u * metri }
  fine() { if (this.f !== null && !this.quieta) this.quieta = 0.001 }
  /** Via quello che è rimasto della valanga di prima. */
  /** Tutto quello che la valanga mostrerà, segni compresi: chi lo prepara prima lo vede al momento giusto (guardia.js). */
  daPreparare() { this.segni ??= new Segni(this); return [this.segni.m, this.crepa, this.coltre, this.massi, this.velo, this.muro, this.blocchi?.m, this.fumo?.m].filter((o) => o?.material) }
  pulisci() { this.nata = undefined; this.blocchi.azzera(); this.blocchi.m.visible = this.crepa.visible = this.coltre.visible = this.massi.visible = this.velo.visible = false; this.righe = this.posate = this.capo = this.nm = this.massi.count = 0; this.coda = 1; this.gira = 0; this.offusca = 0; this.ferme = false; ARIA_BOSCO.uSoffio.value.w = 0; for (const m of [this.blocchi.m, this.massi, this.coltre]) m.frustumCulled = false }

  passo(dt, d, S) {
    const L = this.L, era = L.f, E = L.passo(dt, d); S.fase = L.fase; S.esito = L.esito; S.L = L
    for (const e of E) if (e.tipo === 'crepe' || e.tipo === 'tonfo' || e.tipo === 'cede') { this.segni ??= new Segni(this); this.segni.apri(e.tipo, L.s, L.l) }
    if (L.f === null) return E
    if (era === null) { S.preso = false; this.o.visible = true; S.sguardo = 0.001 }
    if (!this.quieta && !this.ferma) { this.f = L.f; this.v = L.v }
    S.gap = L.gap; S.preso = L.fase === 'preso' || L.fase === 'sotto'
    if (L.fermo && !this.quieta && !this.ferma) this.fine()
    if (L.esito === 'schivata' || L.esito === 'galla') { d.v *= Math.exp(-dt * 1.2); if (d.v < 2.8 && !d.caduta) d.trattieni = true } // fuori dalla neve ci si ferma a guardare
    const forza = L.fase === 'sotto' ? 0 : S.preso ? 0.7 : L.fermo ? 0 : limita(1.15 - Math.abs(L.s - L.f) / 40, 0.12, 1) * (L.esito ? 0.6 : 1); S.forza = forza
    if (!d.aria && !this.quieta && !this.ferma) d.scossa = Math.max(d.scossa ?? 0, forza * 0.85)
    if (L.tocca(d) && !this.data) { this.data = true; const p = this.V.posto(L.lei.s, L.lei.l); E.push({ tipo: 'ricerca', x: p.x, z: p.z }) } else if (!L.lei || L.lei.stato !== 'sotto') this.data = false
    return E
  }
  get impegna() { return !!this.L?.impegna }
  /** Chi ha scelto un lato viene accompagnato fuori; chi va dritto lo decide percorsi-segreti.js. undefined = non dico niente. */
  mira(x, z, rotta) {
    const L = this.L; if (L?.rientra && Math.abs(L.l) > 6) { const a = this.V.posto(L.s + 16, L.l * 0.4); return Math.atan2(a.x - x, z - a.z) }
    if (!L?.corre || L.fase !== 'corsa' || L.fermo) return undefined; if (L.esito) return rotta; if (Math.abs(L.l) < 4.5) return undefined
    const v = Math.sign(L.l), a = this.V.posto(L.s + 9, L.l + v * 10); return Math.atan2(a.x - x, z - a.z)
  }
  /** Dov'è il piede del fronte a l metri di lato: mai una riga, a lingue che scattano avanti e restano indietro. */
  piede(l, F, corre) { const t = this.nata ?? 0; return F + (this.ala(l) + (grana(l * 0.13 + 50, t * 0.55) - 0.5) * 7 + (grana(l * 0.42 + 90, t * 1.3) - 0.5) * 3.2) * corre }
  scritta(S) { return this.f === null || S.preso || S.esito || this.quieta ? null : `valanga a ${Math.max(1, Math.round(S.gap ?? 24))} m` }

  /** Ogni fotogramma: il muro rotola dov'è il fronte, poi si affloscia, la polvere si posa e il deposito resta. */
  anima(t, dt, d, S) {
    this.segni?.passo(dt, d); if (this.f === null) return
    if (this.nata === undefined) { this.pulisci(); this.nata = 0; this.f0 = this.f; this.v ??= 7; this.segni?.via(); this.spacca(); this.o.visible = true }
    this.nata += dt; let k = 1
    if (this.quieta) { this.quieta += dt; k = 1 - liscio(0.2, 4.2, this.quieta); this.v *= Math.exp(-dt * 1.6); this.f += this.v * dt; if (this.quieta > 4.4) return this.posata(d) }
    const V = this.V, forza = S?.forza ?? 0.3, preso = d.caduta?.causa === 'valanga', q0 = S?.sguardo ?? 0, sbalzo = q0 ? 11 * Math.min(1, q0 / 0.35) * limita((1.95 - q0) / 0.5, 0, 1) : 0 // mentre la guardi ti piomba quasi addosso
    const nasce = liscio(0.4, 2, this.nata), alta = (2 + 8.5 * nasce) * (0.35 + 0.65 * k) * (0.8 + 0.2 * Math.min(1, this.v / 14)), F = this.f + sbalzo, corre = Math.min(1, this.v / 12) * nasce
    this.crepa.geometry.setDrawRange(0, 6 * (SZ - 1) * Math.min(180, 60 * Math.floor(this.nata / 0.5) + Math.floor(60 * limita(this.nata / 0.5, 0, 1)))); this.crepa.visible = this.nata < 9
    this.coda = preso ? Math.max(0, (this.coda ?? 1) - dt * 0.5) : this.quieta ? k : 1; this.pelle(F, alta, corre, nasce)
    const U = this.muro.material.uniforms; U.uTempo.value = t; { const q = V.posto(Math.max(1, F), 0), w = this.v * dt * k; if (!this.gira) { this.gira = 1; U.uMoto.value.set(q.x, this.suolo(q.x, q.z), q.z) } U.uMoto.value.x += q.tx * w * 0.6; U.uMoto.value.z += q.tz * w * 0.6; U.uMoto.value.y += dt * (0.6 + this.v * 0.22) * k } U.uVia.value = Math.min(1, nasce * 3) * liscio(0, 0.6, k)
    this.muro.visible = this.nata > 0.4
    const p01 = qualita.ora.particelle ?? 1, ritmo = (n) => Math.floor(n * dt * Math.min(1.1, p01) + Math.random()); this.fumo.max = 2.6 + 1.8 * Math.min(1, p01)
    // la polvere nasce al piede, bassa e larga, e davanti si apre; sopra la cresta il vento la strappa
    if (this.nata > 0.15 && k > 0.1) for (let n = ritmo(230 * k * Math.max(nasce, liscio(0.1, 0.9, this.nata))); n > 0; n--) {
      const l = this.lato(tra(-1, 1), F, 27), piede = Math.random() < 0.78, s = this.piede(l, F, corre) + (piede ? tra(-1, 5) : -tra(4, 14)); if (s < 3) continue
      const q = V.posto(s, l), y = this.suolo(q.x, q.z), w = this.v * (piede ? tra(0.9, 1.35) : tra(0.4, 0.8))
      this.sbuffa(q.x, y + (piede ? tra(0.2, 1.6) : alta * tra(0.75, 1.05)), q.z, q.tx * w + tra(-2, 2), piede ? tra(0.6, 3.4) : tra(0.5, 2), q.tz * w + tra(-2, 2), (piede ? tra(1.3, 2.9) : tra(1.4, 3.2)) * (0.45 + 0.55 * nasce), y - 0.8, 0.5)
    }
    // davanti al piede la neve non resta ferma: lingue di polvere che corrono rasoterra, e colpi che la fanno saltare per aria
    if (corre > 0.15 && !this.quieta) {
      const L = Spruzzi.prototype.lancia
      for (let n = ritmo(110 * corre); n > 0; n--) { const l = this.lato(tra(-1, 1), F, 24), q = V.posto(this.piede(l, F, corre) + tra(-1, 7 * Math.random()), l), y = this.suolo(q.x, q.z), w = this.v * tra(1.1, 1.9), e = tra(-3, 3), q2 = V.posto(this.piede(l, F, corre) + w * 0.5, l); L.call(this.fumo, q.x, y + tra(0.1, 0.9), q.z, q.tx * w - q.tz * e, (this.suolo(q2.x, q2.z) - y) * 2 + tra(0.2, 1.6), q.tz * w + q.tx * e, tra(0.9, 2.4), VELO, y - 1.5, 2.3, 1.4) }
      this.botti = (this.botti ?? 0) - dt
      if (this.botti < 0) { this.botti = tra(0.05, 0.2); const l = this.lato(tra(-1, 1), F, 23), q = V.posto(this.piede(l, F, corre) + tra(0, 3.5), l), y = this.suolo(q.x, q.z), k2 = tra(0.5, 1.2) * corre, a0 = tra(-0.5, 0.5)
        for (let i = 0; i < 26 * p01; i++) { const w = this.v * tra(0.7, 1.4) * k2, e = a0 * w + tra(-2.5, 2.5); L.call(this.fumo, q.x + tra(-0.7, 0.7), y + 0.1, q.z + tra(-0.7, 0.7), q.tx * w - q.tz * e, tra(2, 8.5) * k2, q.tz * w + q.tx * e, tra(0.03, 0.1), GRANELLO, y - 2, 1, 0.6) }
        for (let i = 0; i < 7; i++) { const w = this.v * tra(1.2, 2.6), su = tra(4, 15) * k2; this.sbuffa(q.x, y + 0.3, q.z, q.tx * w + tra(-2, 2), su, q.tz * w + tra(-2, 2), tra(0.8, 1.7) * k2, y - 0.5, 0.62) }
        for (let i = 0; i < 5; i++) { const w = this.v * tra(0.9, 1.5); this.blocchi.lancia(q.x + tra(-1, 1), y + 0.3, q.z + tra(-1, 1), q.tx * w + tra(-3, 3), tra(2, 7) * k2, q.tz * w + tra(-3, 3), tra(0.05, 0.2), 9) } }
    }
    // i blocchi: schizzano dal piede, rotolano avanti, il fronte li riprende
    const B = this.blocchi; B.m.visible = true
    if (corre > 0.2 && !this.quieta) for (let n = ritmo(62 * corre); n > 0; n--) { const l = this.lato(tra(-1, 1), F, 22); if (S && this.nata > 1.5 && Math.abs(l - (S.l ?? 0)) < 3.2) continue; const q = V.posto(this.piede(l, F, corre) + tra(-1, 3), l), y = this.suolo(q.x, q.z), w = this.v * tra(0.85, 1.6); B.lancia(q.x, y + tra(0.3, 1.8), q.z, q.tx * w + tra(-2.5, 2.5), tra(1, 5), q.tz * w + tra(-2.5, 2.5), 0.05 + 0.62 * Math.random() ** 3.2, 14) }
    if (S && forza > 0.4 && !d.caduta && !this.quieta) for (let n = ritmo(7 * forza); n > 0; n--) { const l = (S.l ?? 0) + (Math.random() < 0.5 ? -1 : 1) * tra(3.2, 8), q = V.posto(S.s - 6, l), w = d.v + tra(3, 8); B.lancia(q.x, this.suolo(q.x, q.z) + 0.6, q.z, q.tx * w, tra(1, 4), q.tz * w, tra(0.08, 0.34), 60) } // qualcuno ti sorpassa
    B.aggiorna(dt, 0.12, (x, z, r, v) => { if (r > 0.16) { const y = this.suolo(x, z); for (let i = 0; i < 3; i++) this.sbuffa(x, y + 0.1, z, tra(-1.5, 1.5), tra(0.3, 1.6), tra(-1.5, 1.5), r * tra(0.7, 1.3), y - 0.1, 0.9) } })
    // il soffio: piega gli alberi che ha davanti e li fa scaricare
    { const q = V.posto(F + 9, 0), W = ARIA_BOSCO; W.uSoffio.value.set(q.x, q.z, 42, corre * k); W.uSoffioV.value.set(q.tx, q.tz)
      if ((this.colpo = (this.colpo ?? 0) - dt) < 0 && corre * k > 0.3) { this.colpo = 0.22; const l = this.lato(tra(-1, 1), F, 28), a = V.posto(F + this.ala(l) + 5, l); this.mondo.boschi?.scrolla?.(a.x, this.suolo(a.x, a.z), a.z, 8, 0.9, null, 1) } }
    this.stendi(d, preso, F, corre)
    // quando ti è addosso la polvere ti sorpassa e copre la vista; se ti prende è tutto bianco, poi si dirada
    if (S && forza > 0.5 && !d.caduta) for (let n = ritmo(44 * forza); n > 0; n--) { const q = V.posto(S.s - 5 + 4 * Math.random(), (S.l ?? 0) + (Math.random() < 0.5 ? -1 : 1) * tra(2, 6)), y = this.suolo(q.x, q.z); this.sbuffa(q.x, y + tra(0.3, 2.4), q.z, q.tx * (d.v + 7), 0.8, q.tz * (d.v + 7), tra(0.4, 1), y - 0.3, 0.8) }
    const giu = this.L?.fase === 'preso', sotto = this.L?.fase === 'sotto', mira = sotto ? 0 : giu ? (this.L.airbag ? 0.12 : 0.3) + 0.5 * liscio(0.35, 1, grana(this.nata * 2.6, 3)) * (this.L.airbag ? 0.6 : 1) : preso && !this.L ? 0.96 * (1 - liscio(0.9, 2.4, d.caduta.t)) : d.caduta ? 0 : liscio(0.62, 1.05, forza) * 0.42 * k * (S ? 1 : 0); this.offusca += (mira - this.offusca) * (1 - Math.exp(-dt * (mira > this.offusca ? 9 : 2.6)))
    this.velo.visible = this.offusca > 0.02; this.velo.material.uniforms.uQuanto.value = this.offusca; this.velo.material.uniforms.uTempo.value = t
    d.rombo = Math.max(forza, 0.25 * nasce) * k // lo sentono le mani: comandi.js
    this.fumo.passo(dt, d)
  }
  sbuffa(x, y, z, vx, vy, vz, dim, suolo, svelta) { Spruzzi.prototype.lancia.call(this.fumo, x, y, z, vx, vy, vz, dim, NUVOLA, suolo, 1.35, svelta) }
  /** Finita: il muro e la polvere se ne vanno, blocchi e coltre restano dove sono fino alla prossima. */
  posata(d) { this.ferma = true; this.f = null; this.quieta = 0; this.nata = undefined; this.offusca = 0; this.o.visible = this.fumo.m.visible = this.crepa.visible = this.velo.visible = false; ARIA_BOSCO.uSoffio.value.w = 0; d.rombo = 0; this.fumo.azzera(); for (const m of [this.blocchi.m, this.massi, this.coltre]) { m.computeBoundingSphere ? m.computeBoundingSphere() : m.geometry.computeBoundingSphere(); m.frustumCulled = true } }

  /** Prima di tutto la neve si spacca: una linea a zig zag di traverso, dove la lastra si stacca. */
  spacca() {
    const g = this.crepa.geometry, grande = (l) => { const i = (l / 25 + 1) * 30; return -((l * 3 / 25) ** 2) * 0.5 + (grana(i * 0.42, 0) - 0.5) * 2 + (grana(i * 1.3, 3) - 0.5) * 0.7 } // le due di lato nascono accanto alla grande e non la tagliano mai
    for (let r = 0; r < 3; r++) { for (let i = 0; i <= 60; i++) {
      const u = i / 30 - 1, l = r ? (r > 1 ? 1 : -1) * 9 + u * 7 : u * 25, zig = (grana(i * 0.42, r * 9) - 0.5) * (r ? 1.1 : 2) + (grana(i * 1.3, r + 3) - 0.5) * (r ? 0.3 : 0.7), s = this.f0 + 12 + (r ? Math.max(2.2 + (r > 1 ? 1 : -1) * u * 2.4 + zig, grande(l) + 0.95) : grande(l)), w = (r ? 0.07 : 0.22) * (1 - u * u) * (0.55 + 0.9 * grana(i * 0.7, r + 20)) + 0.004
      sezione(g, (r * 61 + i) * SZ, this.V, this.altezza, Math.max(2, s), l, 1, 0, w, i + r * 70) } dritta(g, r * 61 * SZ, 61 * SZ) }
    const P = g.attributes.position; g.attributes.color.needsUpdate = true
    P.needsUpdate = true; for (let i = 0; i < 26; i++) { const a = this.V.posto(this.f0 + 12, tra(-18, 18)), y = this.suolo(a.x, a.z); this.sbuffa(a.x, y + 0.1, a.z, tra(-0.6, 0.6), tra(0.6, 2.2), tra(-0.6, 0.6), tra(0.15, 0.4), y - 0.05, 0.8) }
  }

  /** L'ossatura del muro (rada, con le quote vere) e la pelle fitta sopra; le bolle le aggiunge la scheda. */
  pelle(F, alta, corre, nasce) {
    const O = this.oss ??= new Float32Array(GU * GV * 4), V = this.V, g = this.muro.geometry.attributes, P = g.position.array, N = g.fuori.array, W = g.dove.array, A = this.p, lunga = LUNGA * (0.3 + 0.7 * nasce) * (0.35 + 0.65 * (this.coda ?? 1))
    for (let i = 0; i < GU; i++) {
      const u = i / (GU - 1) * 2 - 1, l = this.lato(u, F), lato = 1 - liscio(0.72, 1, Math.abs(u)), testa = this.piede(l, F, corre), h = alta * (0.62 + 0.76 * grana(l * 0.11 + 20, (this.nata ?? 0) * 0.35)) * (0.75 + 0.5 * Math.min(1, Math.abs(l) / 18)) * (this.L ? lato : 0.25 + 0.75 * lato) // di lato si vede dove finisce: va a zero
      for (let j = 0; j < GV; j++) { const [dietro, su] = PROFILO[j], s = testa - dietro * lunga, a = V.posto(Math.max(1, s), l), k = (j * GU + i) * 4, vivo = liscio(-4, 6, s); O[k] = a.x; O[k + 1] = this.suolo(a.x, a.z) + su * h * vivo; O[k + 2] = a.z; O[k + 3] = h * vivo * liscio(-0.12, 0.35, su) }
    }
    for (let v = 0; v < NV; v++) { const y = v / (NV - 1) * (GV - 1), j = Math.min(GV - 2, Math.floor(y)), b = y - j
      for (let u = 0; u < NU; u++) { const x = u / (NU - 1) * (GU - 1), i = Math.min(GU - 2, Math.floor(x)), a = x - i, k = (j * GU + i) * 4, q = (v * NU + u) * 3
        for (let c = 0; c < 4; c++) { const z = (O[k + c] * (1 - a) + O[k + 4 + c] * a) * (1 - b) + (O[k + GU * 4 + c] * (1 - a) + O[k + GU * 4 + 4 + c] * a) * b; if (c < 3) P[q + c] = z; else W[q + 2] = z }
      } }
    for (let v = 0; v < NV; v++) for (let u = 0; u < NU; u++) {
      const q = (v * NU + u) * 3, a = (v * NU + Math.max(0, u - 1)) * 3, b = (v * NU + Math.min(NU - 1, u + 1)) * 3, c = (Math.max(0, v - 1) * NU + u) * 3, e = (Math.min(NV - 1, v + 1) * NU + u) * 3
      let vx = P[e] - P[c], vy = P[e + 1] - P[c + 1], vz = P[e + 2] - P[c + 2]; const l = 1 / (Math.hypot(vx, vy, vz) || 1); vx *= l; vy *= l; vz *= l
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2]; A.set(vy * uz - vz * uy, vz * ux - vx * uz, vx * uy - vy * ux).normalize(); if (this.verso === undefined && v === 12) this.verso = A.y < 0 ? -1 : 1
      N[q] = A.x * (this.verso ?? 1); N[q + 1] = A.y * (this.verso ?? 1); N[q + 2] = A.z * (this.verso ?? 1)
    }
    for (const n of ['position', 'fuori', 'dove']) g[n].needsUpdate = true
  }

  /** La coltre si allunga dove il fronte è già passato (sotto la polvere: non si vede nascere). Chi ne esce si scava la strada. */
  stendi(d, preso, F, corre) {
    const G = this.gc.attributes, P = G.position.array, H = this.alte, Y = this.basi, da = this.f0 + 14, A = this.lastre, avanti = 15, fin = this.f + (this.quieta ? 0 : avanti + 5); let tocca = 1e9, ultima = -1
    while (da + this.righe * MAGLIA < fin && this.righe < 4000) { // l'anello non serve: quando è piena si riparte da più avanti, il pezzo vecchio è alle spalle nella polvere
      if (this.righe - this.capo >= CV) { this.capo += 30; P.copyWithin(0, 30 * CU * 3); H.copyWithin(0, 30 * CU); A.copyWithin(0, 30 * CU); Y.copyWithin(0, 30 * CU); tocca = 0; ultima = CV - 1 }
      const v = this.righe - this.capo, s = da + this.righe * MAGLIA, inizio = liscio(0, 7, this.righe)
      for (let u = 0; u < CU; u++) { const l = (u / (CU - 1) * 2 - 1) * (CU - 1) / 2 * MAGLIA, a = this.V.posto(s, l), k = v * CU + u, orlo = 1 - liscio(12.5, 17.6, Math.abs(l)), n1 = grana(a.x * 0.31, a.z * 0.31), n2 = grana(a.x * 0.95 + 9, a.z * 0.95), n3 = caso(Math.round(a.x * 3), Math.round(a.z * 3))
        H[k] = (0.14 + 0.95 * n1 * n1 + 0.85 * Math.max(0, n2 - 0.35) + 0.34 * n3) * orlo * inizio - (1 - orlo * inizio) * 0.25; Y[k] = this.suolo(a.x, a.z); A[k] = lastra(a.x, a.z) * orlo * inizio; P[k * 3] = a.x; P[k * 3 + 2] = a.z }
      tocca = Math.min(tocca, v - 1); ultima = Math.max(ultima, v); this.righe++
    }
    for (; this.posate < this.righe && da + this.posate * MAGLIA < F - 4; this.posate++) { const v = this.posate - this.capo // i blocchi si posano quando il fronte è passato
      if (v >= 0 && this.posate > 3) for (let i = 0; i < 4; i++) { const u = 3 + Math.floor(Math.random() * (CU - 6)), k = v * CU + u, r = 0.07 + 0.4 * Math.random() ** 3; if (H[k] < 0.1) continue // i blocchi restano mezzi sepolti
        const n = this.nm++ % MASSI, x = P[k * 3], z = P[k * 3 + 2]; this.dove[n * 2] = x; this.dove[n * 2 + 1] = z; this.massi.setMatrixAt(n, MM.compose(MP.set(x, Y[k] + H[k] + r * tra(-0.2, 0.45), z), MQ.setFromEuler(ME.set(tra(0, 6), tra(0, 6), tra(0, 6))), MS.set(r * tra(0.8, 1.35), r * tra(0.65, 1), r * tra(0.85, 1.15)))); this.massi.count = Math.min(MASSI, this.nm); this.massi.instanceMatrix.needsUpdate = true; this.massi.visible = true }
    }
    const n = this.righe - this.capo; if (n < 3) return
    // la buca di chi si tira fuori: segue chi si muove, e resta aperta
    const raggio = this.L?.fase === 'preso' ? 2 : this.L?.fase === 'sotto' ? 0.75 * liscio(0.5, 1, this.L.sotto.luce) : d.caduta && preso ? 1.5 * liscio(1.1, 2.1, d.caduta.t) : d.caduta || d.piedi ? 0 : 1.35
    if (raggio > 0.05) for (let v = 0; v < n; v++) { const m = (v * CU + (CU >> 1)) * 3; if (Math.abs(P[m] - d.x) > 18 || Math.abs(P[m + 2] - d.z) > 18) continue
      for (let u = 0; u < CU; u++) { const k = v * CU + u, r = Math.hypot(P[k * 3] - d.x, P[k * 3 + 2] - d.z); if (r > raggio + 0.9) continue; const giu = r < raggio ? -0.12 : -0.12 + (r - raggio) / 0.9 * 1.3; const passato = da + (this.capo + v) * MAGLIA < F - 3; if (passato && giu < H[k] || giu < A[k]) { if (passato) H[k] = Math.min(H[k], giu); A[k] = Math.min(A[k], giu); tocca = Math.min(tocca, v - 1); ultima = Math.max(ultima, v + 1) } } }
    const E = preso && this.blocchi.occhio; if (raggio > 0.05 || E) for (let n = 0; n < this.massi.count; n++) if (Math.hypot(this.dove[n * 2] - d.x, this.dove[n * 2 + 1] - d.z) < raggio + 0.25 || E && Math.hypot(this.dove[n * 2] - E.x, this.dove[n * 2 + 1] - E.z) < 3) { // né addosso a chi scava né davanti agli occhi
      this.dove[n * 2] = 1e9; this.massi.setMatrixAt(n, MM.makeScale(0, 0, 0)); this.massi.instanceMatrix.needsUpdate = true }
    if (preso && !this.L && d.caduta.t > 1.1 && d.caduta.t < 1.9 && Math.random() < 0.5) for (let i = 0; i < 2; i++) { const y = this.suolo(d.x, d.z) + 0.8, a = tra(0, 6.28); this.blocchi.lancia(d.x, y, d.z, Math.cos(a) * tra(1, 3), tra(2, 4), Math.sin(a) * tra(1, 3), tra(0.05, 0.16), 200); for (let j = 0; j < 4; j++) this.fumo.lancia(d.x, y, d.z, tra(-2.5, 2.5), tra(1, 4), tra(-2.5, 2.5), 0.2) }
    // le file davanti al fronte e sotto il muso si muovono ancora: le lastre si alzano, si inclinano e vengono travolte
    const viva = Math.max(0, Math.floor((F - 12 - da) / MAGLIA) - this.capo); if (viva < n && !this.quieta) { tocca = Math.min(tocca, viva); ultima = n - 1 } else if (this.quieta && !this.ferme) { this.ferme = true; tocca = 0; ultima = n - 1 }
    for (let u = 0; u < CU; u++) this.lati[u] = this.piede((u / (CU - 1) * 2 - 1) * (CU - 1) / 2 * MAGLIA, F, corre)
    if (ultima < 0) return
    const N = G.normal.array, D = G.dati.array; tocca = Math.max(0, tocca); ultima = Math.min(n - 1, ultima)
    for (let v = tocca; v <= ultima; v++) for (let u = 0; u < CU; u++) { const k = v * CU + u; const x = da + (this.capo + v) * MAGLIA - this.lati[u], su = 1 - liscio(0.5, avanti * (0.55 + 0.45 * caso(u >> 2, (this.capo + v) >> 2)), x), giu = 1 - liscio(-9, -2, x); P[k * 3 + 1] = Y[k] + (v === n - 1 ? -0.3 : su < 1e-3 ? -0.3 : (A[k] * su * (0.8 + 0.2 * Math.sin(this.nata * 17 + k)) - 0.12 * (1 - su)) * (1 - giu) + H[k] * giu); D[k * 3] = 0.013; D[k * 3 + 1] = 6; D[k * 3 + 2] = limita(0.35 - H[k] * 0.4, 0, 0.3) }
    this.cuci(tocca, ultima, n)
    this.gc.setDrawRange(0, (n - 1) * (CU - 1) * 6); this.coltre.visible = true
  }
  /** Le normali delle file da tocca a ultima, e il mandarle alla scheda. */
  cuci(tocca, ultima, n) {
    const G = this.gc.attributes, P = G.position.array, N = G.normal.array
    for (let v = tocca; v <= ultima; v++) for (let u = 0; u < CU; u++) {
      const q = (v * CU + u) * 3, a = (v * CU + Math.max(0, u - 1)) * 3, b = (v * CU + Math.min(CU - 1, u + 1)) * 3, c = (Math.max(0, v - 1) * CU + u) * 3, e = (Math.min(n - 1, v + 1) * CU + u) * 3
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[e] - P[c], vy = P[e + 1] - P[c + 1], vz = P[e + 2] - P[c + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = (y < 0 ? -1 : 1) / (Math.hypot(x, y, z) || 1); N[q] = x * l; N[q + 1] = y * l; N[q + 2] = z * l
    }
    for (const a of ['position', 'normal', 'dati']) { G[a].addUpdateRange(tocca * CU * 3, (ultima - tocca + 1) * CU * 3); G[a].needsUpdate = true }
  }

  // ───────── Il deposito quando tutto è fermo: ci si cammina sopra, e si scava
  /** Quanto è alta la neve portata qui, smussata: serve ai piedi. */
  sopra(x, z) {
    const n = this.righe - this.capo; if (!this.L || n < 3 || this.f !== null && !this.quieta || !this.coltre.visible) return 0
    const q = this.L.proietta(x, z, this.passato ?? this.L.s), r = (q.s - this.f0 - 14) / MAGLIA - this.capo, c = q.l / MAGLIA + (CU - 1) / 2; if (r < 0 || r > n - 2 || c < 0 || c > CU - 2) return 0; this.passato = q.s
    const i = Math.floor(r), j = Math.floor(c), a = r - i, b = c - j, H = this.alte, h = (I, J) => { let t = 0, k = 0; for (const [o, w] of [[0, 2], [-CU, 1], [CU, 1], [-1, 1], [1, 1]]) { const v = H[I * CU + J + o]; if (v !== undefined) { t += v * w; k += w } } return t / k }
    return Math.max(0, (h(i, j) * (1 - b) + h(i, j + 1) * b) * (1 - a) + (h(i + 1, j) * (1 - b) + h(i + 1, j + 1) * b) * a - 0.05)
  }
  /** Cambia la coltre entro r metri: f(distanza, altezza di adesso) → altezza nuova. */
  modella(x, z, r, f) {
    const n = this.righe - this.capo, P = this.gc.attributes.position.array, H = this.alte; let a = 1e9, b = -1; if (n < 3) return
    for (let v = 0; v < n; v++) { const m = (v * CU + (CU >> 1)) * 3; if (Math.hypot(P[m] - x, P[m + 2] - z) > CU * MAGLIA / 2 + r + 1) continue
      for (let u = 0; u < CU; u++) { const k = v * CU + u, D = Math.hypot(P[k * 3] - x, P[k * 3 + 2] - z); if (D > r) continue; H[k] = f(D, H[k], k, P[k * 3], P[k * 3 + 2]); P[k * 3 + 1] = this.basi[k] + H[k]; a = Math.min(a, v - 1); b = Math.max(b, v + 1) } }
    if (b >= 0) this.cuci(Math.max(0, a), Math.min(n - 1, b), n)
  }
  /** Sopra chi è sepolto la neve è alta e senza massi. */
  copri(x, z, alta) { this.modella(x, z, 3.4, (D, h) => { const w = 1 - liscio(1, 3.4, D); return h * (1 - w) + (alta + 0.12 * (grana(D * 3 + x, z) - 0.5)) * w }); this.sgombra(x, z, 1.7); this.prima = null }
  sgombra(x, z, r) { for (let n = 0; n < this.massi.count; n++) if (Math.hypot(this.dove[n * 2] - x, this.dove[n * 2 + 1] - z) < r) { this.dove[n * 2] = 1e9; this.massi.setMatrixAt(n, MM.makeScale(0, 0, 0)); this.massi.instanceMatrix.needsUpdate = true } }
  /** La buca che si apre scavando, k da 0 a 1, con la neve tolta ammucchiata attorno. */
  scava(x, z, k) { const E = this.prima ??= new Map(); this.modella(x, z, 2.6, (D, h, i, X, Z) => { if (!E.has(i)) E.set(i, h); const h0 = E.get(i), giu = 1 - liscio(0.7, 1.35, D), orlo = liscio(1.1, 1.7, D) * (1 - liscio(1.7, 2.6, D)); return h0 * (1 - k * giu) - 0.05 * k * giu + 0.2 * k * orlo * (0.7 + 0.6 * grana(X * 0.8, Z * 0.8)) }) }
}

// ───────── I segni prima del distacco: crepe che si aprono, il tonfo della placca che si siede
const TAGLI = 9, PASSI = 96
class Segni {
  constructor(S) {
    this.S = S; this.m = new THREE.Mesh(fessura(TAGLI, PASSI), tintaCrepa()); this.m.frustumCulled = false; this.m.visible = false; S.crepa.parent.add(this.m); this.L = []
  }
  azzera() { this.L = []; this.m.visible = false; this.m.geometry.attributes.position.array.fill(0); this.m.geometry.attributes.color.array.fill(0) }
  via() { this.finita = 5 }
  /** Un taglio: parte da (s, l), corre verso `a` (0 = di traverso) per `lungo` metri, in `dura` secondi. */
  apri(che, s, l) {
    const T = (s1, l1, a, lungo, largo, dura, dopo = 0) => { if (this.L.length < TAGLI) this.L.push({ s: s1, l: l1, a, lungo, largo, dura, t: -dopo, seme: this.L.length + 1 }) }; this.finita = undefined
    if (che === 'crepe') { T(s + 14, l - 1.5, 0.12, 9, 0.17, 0.9); T(s + 20, l + 1.8, Math.PI - 0.2, 11, 0.2, 1.1, 0.25); T(s + 27, l - 2.4, 0.3, 8, 0.18, 0.8, 0.6) }
    else if (che === 'tonfo') { T(s + 7, l, 0.18, 15, 0.2, 0.38); T(s + 7, l, Math.PI - 0.18, 15, 0.2, 0.38); this.polvere(s + 3, l, 13, 26) } // la crepa parte dalle punte degli sci e scappa ai due lati
    else { T(s - 5, l, 0.05, 21, 0.2, 0.7); T(s - 5, l, Math.PI - 0.05, 21, 0.2, 0.7); T(s + 6, l + 3, 0.5, 9, 0.12, 0.6, 0.2); T(s + 6, l - 3, Math.PI - 0.5, 9, 0.12, 0.6, 0.3); this.polvere(s - 5, l, 20, 40) }
    this.m.visible = true
  }
  polvere(s, l, largo, n) { const S = this.S; S.fumo.max = 3; for (let i = 0; i < n; i++) { const a = S.V.posto(Math.max(1, s + tra(-0.6, 0.6)), l + tra(-largo, largo)), y = S.suolo(a.x, a.z); S.sbuffa(a.x, y + 0.08, a.z, tra(-0.5, 0.5), tra(0.5, 1.6), tra(-0.5, 0.5), tra(0.12, 0.34), y - 0.05, 0.9) } this.fumo = 3 }
  passo(dt, d) {
    if (this.fumo > 0) { this.fumo -= dt; if (this.S.f === null) { this.S.fumo.passo(dt, d); this.S.fumo.m.visible = this.fumo > 0 } }
    if (!this.m.visible) return; if (this.finita !== undefined && (this.finita -= dt) < 0) { this.azzera(); return }
    const P = this.m.geometry.attributes.position, S = this.S; let mosso = false
    this.L.forEach((q, r) => { if (q.fatto) return; q.t += dt; const k = liscio(0, 1, q.t / q.dura); if (q.t < 0) return; mosso = true; if (k >= 1) q.fatto = true
      const ds = Math.cos(q.a), dl = -Math.sin(q.a), g = this.m.geometry, base = r * (PASSI + 1) * SZ
      for (let i = q.da ?? 0; i <= PASSI; i++) { const m = Math.min(i / PASSI, k) * q.lungo, fronte = k * q.lungo - m, oltre = i / PASSI > k; if (!oltre && fronte > 1.2 && i === (q.da ?? 0)) q.da = i + 1 /* quella parte è già aperta: non si rifà */; const zig = ((grana(m * 0.35 + q.seme * 7, q.seme) - 0.5) * 1.6 + (grana(m * 1.4 + q.seme * 3, q.seme + 5) - 0.5) * 0.5 + (grana(m * 4.5 + q.seme, q.seme + 9) - 0.5) * 0.14) * Math.min(1, m / 1.2), w = 0.62 * q.largo * (1 - (m / q.lungo) ** 2 * 0.9) * (0.3 + 1.2 * grana(m * 0.9 + 40, q.seme + 3)) * Math.min(1, 0.55 + m) * Math.min(1, Math.min(fronte, q.lungo - m) + 0.02)
        sezione(g, base + i * SZ, S.V, S.altezza, q.s + Math.sin(q.a) * m + zig * ds, q.l + Math.cos(q.a) * m + zig * dl, ds, dl, oltre ? 0 : w, i + q.seme * 101); if (oltre) break /* la punta si chiude qui */ } dritta(g, base, (PASSI + 1) * SZ) })
    if (mosso) P.needsUpdate = this.m.geometry.attributes.color.needsUpdate = true
  }
}
