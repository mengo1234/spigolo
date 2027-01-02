// La Stubn da dentro. Da lontano dietro ai vetri c'è l'immagine di sempre (disegni.js); da vicino la stanza vera, in 3D, con la gente seduta che si muove.
// Le due stanze (la stube con la stufa, la sala col bancone) sono le stesse dell'immagine: le costruisce e le illumina strumenti/stubn.py con gli stessi numeri
// di strumenti/stanze.py, quindi il passaggio dall'una all'altra non sposta niente.
//   dove       una scena a parte, che non ha niente a che fare col terreno e coi muri: si disegna in un'immagine grande quanto il riquadro dei vetri, e i vetri la mostrano
//   quando     solo se il vetro è nell'inquadratura, dal suo lato e a meno di FINO metri; se no non costa niente
//   chi        le persone del gioco (persone.js) coi loro gesti, in un motore loro: chi muove la terrazza non le vede, e loro non vedono spari, nevicate e feste
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { vetri } from './disegni.js'
import { inverno } from './ombre.js'
import { ADESSO } from './edifici-livelli.js'
import { sera } from './lanterne.js'
import { Persone } from './persone.js'
import { pallaDi } from './gente-campo.js'

/** Lo dice paese.js: il mondo aperto, da cui si prendono le righe delle ossa. `spenta` per le prove: resta l'immagine. */
export const STUBN = { mondo: null, spenta: false, viva: null }
export const NOME = "Ratschingser Stub'n"
const VICINO = 24, FINO = 32, CARICA = 60, LARGO = 1920, PASSO = 128 // metri: fin qui solo la stanza vera, da qui solo l'immagine; quando si scarica; punti
/** Le due facciate (sulla strada, a piano terra, c'è il negozio di sci: negozio-casa.js): verso fuori, le stanze dietro (quale, pavimento al centro del vetro) e i vetri [x, y, z, largo, alto], nelle misure della casa. */
export const FACCIATE = [
  { nome: 'casa', giro: 0, stanze: [[0, -4.3, 0.55, -3.36]], vetri: [[-7, 2.05, -3.36, 1.15, 1.15], [-1.55, 2.05, -3.36, 1.05, 1.15]] },
  { nome: 'bar', giro: 0, stanze: [[1, 4.75, 0.55, 1.44]], vetri: [[1.75, 1.96, 1.44, 1.25, 0.88], [3.8, 1.96, 1.44, 1.25, 0.88], [8.35, 1.96, 1.44, 0.95, 0.88]] },
]
const V = new THREE.Vector3(), W = new THREE.Vector4(), S = new THREE.Sphere(), D = new THREE.Vector2()

// ───────── La stanza
/** Il file di strumenti/stubn.py, da numeri stretti a geometria. */
/** Nel file ogni numero è scritto come differenza da quello prima, un elenco per volta (strumenti/interni-gradini.mjs): qui tornano numeri, ognuno in un elenco suo. A fette, per non fermare chi scia. */
export async function leggi(b) {
  const n = new DataView(b).getUint32(0, true), testa = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), B = new Uint8Array(b, 4 + n), { punti: N, indici } = testa, g = new THREE.BufferGeometry(); if (!testa.piani) throw new Error('stanza da preparare: node strumenti/interni-gradini.mjs')
  let x = 0, t0 = performance.now(); const FETTA = 60000, pausa = async () => { if (performance.now() - t0 > 3) { await new Promise((f) => setTimeout(f)); t0 = performance.now() } }
  for (const [nome, T, q] of [['position', Int16Array, 3], ['materia', Uint8Array, 2], ['normal', Int8Array, 3], ['posto', Int16Array, 3], ['luce', Uint16Array, 3]]) {
    const v = new T(N * q), due = T.BYTES_PER_ELEMENT === 2; for (let c = 0; c < q; c++) { let era = 0; for (let da = 0; da < N; da += FETTA) { const a = Math.min(N, da + FETTA); if (due) for (let i = da; i < a; i++) { const z = B[x + i] | (B[x + N + i] << 8); v[i * q + c] = era = (era + ((z >> 1) ^ -(z & 1))) & 65535 } else for (let i = da; i < a; i++) v[i * q + c] = era = (era + B[x + i]) & 255; await pausa() } x += due ? N * 2 : N }
    g.setAttribute(nome, new THREE.BufferAttribute(v, q, true)) }
  const I = new Uint32Array(indici); let alto = 0; for (let da = 0; da < indici; da += FETTA) { for (let i = da, a = Math.min(indici, da + FETTA); i < a; i++) { const d = B[x + i] | (B[x + indici + i] << 8) | (B[x + 2 * indici + i] << 16); I[i] = alto - d; if (!d) alto++ } await pausa() }
  g.setIndex(new THREE.BufferAttribute(I, 1)); const [X, Y, Z] = testa.stanza; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, Z / 2, -Y / 2), Math.hypot(X, Y / 2, Z / 2)); return { g, testa }
}
const O_ = new THREE.Vector3(), INV = new THREE.Matrix4(), VISTA = new THREE.Vector4()
/** Quale gradino basta a chi guarda: l'errore resta sotto a sei decimi di un punto dello schermo. Conta quanto è grande sullo schermo, non i metri: con un mirino torna la stanza intera. */
export function gradino(errori, box, occhio, zoom, alta) { const d = Math.hypot(Math.max(box[0] - occhio.x, 0, occhio.x - box[3]), Math.max(box[1] - occhio.y, 0, occhio.y - box[4]), Math.max(box[2] - occhio.z, 0, occhio.z - box[5])), punto = 2 * d / (zoom * alta); let k = errori.length - 1; while (k && errori[k] > punto * 0.6) k--; return k }
/** La stanza montata: un pezzo per riquadro, col suo gradino, e i vetri. `prima(r, c, occhio)` si chiama prima di ogni pezzo, con l'occhio nelle misure della stanza. */
export function montaStanza({ g, testa }, [pieno, vetro], prima) {
  const G = new THREE.Group(), pezzo = (m, da, quanti, box, scegli) => {
    const h = new THREE.BufferGeometry(); for (const n in g.attributes) h.setAttribute(n, g.attributes[n]); h.setIndex(g.index); h.setDrawRange(da, quanti); h.boundingBox = new THREE.Box3(new THREE.Vector3(...box.slice(0, 3)), new THREE.Vector3(...box.slice(3))); h.boundingSphere = h.boundingBox.getBoundingSphere(new THREE.Sphere())
    const o = new THREE.Mesh(h, m); o.onBeforeRender = (r, s, c) => { O_.setFromMatrixPosition(c.matrixWorld).applyMatrix4(INV.copy(o.matrixWorld).invert()); if (scegli) h.setDrawRange(...scegli[gradino(testa.errori, box, O_, c.projectionMatrix.elements[5], r.getCurrentViewport(VISTA).w)]); prima?.(r, c, O_) }; G.add(o) }
  for (const q of testa.riquadri) pezzo(pieno, ...q.g[0], q.box, q.g); if (testa.vetri[1]) { const [X, Y, Z] = testa.stanza; pezzo(vetro, ...testa.vetri, [-X, 0, -Y, X, Z, 0.5]) } return G
}
const apri = async (quale) => { const r = await fetch(`${import.meta.env?.BASE_URL ?? '/'}interni/stubn-${quale}.bin`); if (!r.ok) throw new Error('manca la stanza ' + quale); let b = await r.arrayBuffer(); const q = new Uint8Array(b, 0, 2); if (q[0] === 0x1f && q[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return leggi(b) } // chi serve i file a volte li apre da solo

export const VERTICE = (N) => /* glsl */`
  attribute vec2 materia; attribute vec3 posto, luce; uniform vec4 matA[${N}], matB[${N}], matC[${N}];
  varying vec3 vP, vN, vQ, vLuce; flat varying vec4 vA, vB, vC; flat varying float vCaso;
  void main(){
    int k=int(materia.x*255.+.5); vA=matA[k]; vB=matB[k]; vC=matC[k]; vCaso=materia.y; vQ=posto*6.; vLuce=luce*luce*16.; vN=normal;
    vec3 p=position*8.; p.x-=sign(p.x)*.25*smoothstep(3.8,4.2,abs(p.x)); // le due sale sulla strada sono vicine: le pareti di lato si stringono di un palmo e non si toccano
    vP=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`
export const FRAMMENTO = (L) => /* glsl */`
  varying vec3 vP, vN, vQ, vLuce; flat varying vec4 vA, vB, vC; flat varying float vCaso;
  uniform vec3 occhio, cubo[6]; uniform vec4 lampade[${L}]; uniform float tempo, notte;
  float ca(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  float ru(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(ca(i),ca(i+vec3(1.,0.,0.)),f.x),mix(ca(i+vec3(0.,1.,0.)),ca(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(ca(i+vec3(0.,0.,1.)),ca(i+vec3(1.,0.,1.)),f.x),mix(ca(i+vec3(0.,1.,1.)),ca(i+vec3(1.)),f.x),f.y),f.z); }
  // quello che si specchia: la luce della sala da ogni parte, e le lampade accese
  vec3 attorno(vec3 r){ vec3 q=r*r; return q.x*(r.x>0.?cubo[0]:cubo[1])+q.y*(r.y>0.?cubo[2]:cubo[3])+q.z*(r.z>0.?cubo[4]:cubo[5]); }
  void main(){
    vec3 N=normalize(vN), E=occhio-vP; float d=length(E); E/=d; if(dot(N,E)<0.) N=-N;
    float cl=vA.w, liscio=vB.w, metallo=vC.y, vicino=1.-smoothstep(3.,9.,d); vec3 col=vA.rgb, luceQui=vLuce, piu=vec3(0.);
    if(cl==1.||cl==11.){ // legno: la vena corre lungo il pezzo, ogni asse ha il suo tono
      vec3 p=vQ+vCaso*vec3(37.,37.,11.); float storta=ru(p*vec3(1.1,5.,5.))*1.6, a=ru(vec3(p.x*1.3,p.yz*22.+storta)), b=ru(vec3(p.x*2.9,p.yz*51.+storta*2.)), v=a*.62+b*.38;
      col=mix(vA.rgb,vB.rgb,smoothstep(.30,.72,v))*mix(.74,1.2,vCaso);
      float larga=fwidth(vQ.y)+fwidth(vQ.z)+.2*fwidth(vQ.x), fine=(1.-smoothstep(.0015,.006,larga)); if(fine>0.){ float poro=ru(vec3(p.x*14.,p.yz*260.)), filo=ru(vec3(p.x*5.,p.yz*130.)); col*=1.+fine*((filo-.5)*.22-.28*smoothstep(.72,.9,poro)); liscio+=fine*(filo-.5)*.18;
        vec3 u=vec3(filo-.5,poro-.5,v-.5); N=normalize(N+fine*.05*(u-N*dot(u,N))); }
      if(cl==11.){ float usura=ru(vP*vec3(1.7,1.,1.7)); col*=mix(.90,1.06,usura); liscio+=.18*(usura-.5); }
    } else if(cl==2.||cl==4.){ float n=ru(vQ*(cl==2.?90.:14.))*.6+ru(vQ*(cl==2.?41.:47.))*.4; col=mix(vA.rgb,vB.rgb,n);
      if(cl==2.&&vicino>0.){ float t=sin(vQ.x*2600.)*sin((vQ.y+vQ.z)*2600.), k=1.-smoothstep(.0003,.0011,fwidth(vQ.x)+fwidth(vQ.y)+fwidth(vQ.z)); col*=1.+.10*t*k; } }
    else if(cl==3.){ // quadri: due righe che si incrociano, coi bordi lisci a ogni distanza
      float s=max(vC.z,.01); vec2 u=vQ.xy/s, w=max(fwidth(u),vec2(1e-4)), t=abs(mod(u,2.)-1.), f=clamp((t-.5)/w+.5,0.,1.); f=mix(f,vec2(.5),smoothstep(.5,1.5,w)); col=mix(vA.rgb,vB.rgb,(f.x+f.y)*.5); col*=.94+.12*ru(vQ*420.); }
    float nv=max(dot(N,E),0.), F0=mix(.045,.75,metallo), F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-.75*liscio); vec3 R=reflect(-E,N), riflesso=attorno(normalize(mix(R,N,liscio*liscio)));
    // il lampo di ogni lampada sulle cose lisce: ceramica, ottone, vetro, il piano lucido del tavolo
    float a2=pow(clamp(liscio,.08,1.),4.); vec3 lampo=vec3(0.);
    for(int i=0;i<${L};i++){ vec4 l=lampade[i]; if(l.w<=0.) continue; vec3 v=l.xyz-vP; float r2=dot(v,v)+.03; v/=sqrt(r2); vec3 h=normalize(v+E); float nh=max(dot(N,h),0.), nl=max(dot(N,v),0.), q=nh*nh*(a2+.0006-1.)+1.; lampo+=vec3(1.,.62,.28)*l.w/(12.57*r2)*nl*min((a2+.0006)/(12.57*q*q),60.)*.55; }
    vec3 lume=riflesso*mix(1.,.55,liscio)+lampo; float alfa=1.;
    if(cl==6.){ // vetro dei bicchieri: solo riflessi e il filo del bordo
      float bordo=pow(1.-nv,2.5); gl_FragColor=vec4(luceQui*.10+lume*(.10+.9*bordo),.07+.55*bordo); return; }
    if(cl==7.){ float bolle=smoothstep(.80,.93,ru(vP*vec3(520.,230.,520.)-vec3(0.,tempo*3.,0.)))*vicino; piu=vA.rgb*luceQui*(.55+.7*pow(1.-nv,1.5))+bolle*luceQui*.12; } // la birra: la luce ci passa attraverso, le bollicine salgono
    if(cl==10.){ col*=.55; piu=vA.rgb*luceQui*pow(1.-nv,2.)*.9; }                                                                               // bottiglie
    if(cl==8.){ float t=1.+.10*sin(tempo*11.+vP.x*9.)+.07*sin(tempo*17.3+vP.z*5.); gl_FragColor=vec4(mix(vA.rgb,vec3(1.,.78,.42),nv*.7)*vC.x*.42*t*mix(.45,1.,nv),1.); return; }
    if(cl==9.){ gl_FragColor=vec4(vA.rgb*vC.x*mix(vec3(1.),vec3(.018,.026,.05),notte),1.); return; }                                            // i monti fuori dall'altra finestra: di notte sono notte
    gl_FragColor=vec4(col*(1.-metallo)*luceQui+mix(vec3(1.),col,metallo)*lume*F+piu+vA.rgb*vC.x,alfa); }`
/** Lo sviluppo dell'immagine lontana (strumenti/stanze.py, `monta`): stessi conti, stessi colori. */
export const SVILUPPO = 'vec3 sviluppa(vec3 c){ c=max(c,vec3(0.)); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(vec3(l)+(c-vec3(l))*.86,vec3(0.))*.85; return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.); }'

function materiali({ materie, lampade, cubo }) {
  const N = materie.length, L = Math.max(1, lampade.length), u = { matA: { value: materie.map((m) => new THREE.Vector4(...m.col, m.cl)) }, matB: { value: materie.map((m) => new THREE.Vector4(...m.col2, m.ru)) }, matC: { value: materie.map((m) => new THREE.Vector4(m.em, m.me, m.sc ?? 0.035, 0)) },
    lampade: { value: Array.from({ length: L }, (_, i) => new THREE.Vector4(...(lampade[i] ?? [0, 0, 0, 0]))) }, cubo: { value: cubo.map((c) => new THREE.Vector3(...c)) }, occhio: { value: new THREE.Vector3() }, tempo: { value: 0 }, notte: { value: 0 } }
  const pieno = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTICE(N), fragmentShader: FRAMMENTO(L), toneMapped: false, side: THREE.DoubleSide }), vetro = pieno.clone(); vetro.uniforms = u
  Object.assign(vetro, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); return [pieno, vetro]
}

// ───────── La gente
const TIPI = [['montanaro', 'dirndl', 'nonno', 'tirolese', 'nonna', 'montanaro', 'dirndl', 'piumino'], ['cameriera', 'tirolese', 'nonna', 'montanaro', 'dirndl', 'cameriere', 'nonno', 'montanaro']]
/** Dai posti della stanza (dove Blender ha fatto cadere le ombre) alle persone del gioco. La posa è quella dell'immagine: 6 in piedi al banco, 7 seduto, 8 mangia, 9 alza il boccale. */
export function ospiti(posti, quale) {
  return posti.map((p, i) => {
    const seme = 311 + quale * 97 + i * 41, base = { x: p.x, y: 0, z: p.z, giro: p.giro, seme }, s = Math.sin(p.giro), c = Math.cos(p.giro)
    if (p.posa === 6) return { ...base, tipo: i % 2 ? 'cameriere' : 'cameriera', fa: 'parla', m: { bicchiere: -1 } }
    const fa2 = p.posa === 8 ? 'mangia' : p.posa === 9 ? 'beve' : ['parla', 'ride', 'parla', 'beve'][i % 4], beve = fa2 === 'beve' || fa2 === 'parla' && i % 4 === 2, panca = Math.abs(p.giro) < 1.5
    return { ...base, tipo: TIPI[quale][i % 8], fa: 'siede', fa2, m: { quota: panca ? 0.505 : 0.462, tavolo: 0.768, panca: null, bicchiere: beve ? 1 : -1, centro: { x: p.x + s * 1.3 + c * 0.2, y: 1.2, z: p.z + c * 1.3 - s * 0.2 } }, cose: fa2 === 'mangia' ? [['R', 'forchetta'], ['L', 'coltello']] : beve ? [['R', 'boccale']] : [] }
  })
}
const nulla = () => {}, FERMI = { passo: nulla, nasce: nulla, gesto: nulla, entra: nulla, esce: nulla, sparisce: nulla, piedi: nulla, orma: nulla, portaAddosso: nulla, togli: nulla, via: nulla, travolge: nulla, addosso: nulla, pensa: () => false, vicina: () => null, M: {}, svegli: new Set() }
class GenteStanza extends Persone {
  constructor(mondo, scena) {
    const P = mondo.persone; super(Object.create(mondo, { scena: { value: scena }, sole: { value: null }, mobili: { value: null } }), P.livello)
    for (const f of this.via) f(); this.via = []; this.vera = P; this.mat.m.dispose(); this.mat.d.dispose(); this.mat = P.mat // gli stessi programmi della gente fuori: nessuno da preparare
    this.riparo = this.orme = this.sfuse = this.lanciNeve = FERMI; this.righe = []
    this.Q = { ...this.Q, vicini: ADESSO.nome === 'ultra' ? 4 : 2, d0: ADESSO.nome === 'ultra' ? 5.5 : 4, medi: 10, d1: 18, d2: 34, d3: CARICA, cose: 20, ombre: 30, folla: 0, ms: 2.5 }
  }
  qualita(q) { super.qualita(q) }
  /** Le righe delle ossa sono contate e le usano tutti. Se ne prendono solo quando nessun gruppo fuori si sta montando (conta le righe una volta sola, poi le toglie una alla volta), se ne resta un margine e se non le aspetta già qualcuno. */
  prendi(n) {
    const da = this.vera.righe, manca = n - this.righe.length; if (manca <= 0) return true
    if (da.length < manca + 12 || this.vera.gruppi.some((g) => g.monta && !g.pronto || this.aspetta(g) && g.dati.length > da.length - manca)) return false
    while (this.righe.length < n) this.righe.push(da.pop()); return true
  }
  aspetta(g) { return !g.pronto && !g.monta && g.dati.length > 0 && g.visto > 0 && g.visto < this.vera.Q.d3 * 0.8 }
  /** Un gruppo vicino non si monta perché mancano proprio le nostre? Allora prima lui. */
  servono(nostre) { const da = this.vera.righe.length; return this.vera.gruppi.some((g) => this.aspetta(g) && g.dati.length > da && g.dati.length <= da + nostre) }
  rendi() { this.vera.righe.push(...this.righe.splice(0)) }
  costruisci() {
    super.costruisci()
    for (const p of this.ordine) for (const o of p.maglie) if (o && !o.userData.stanza) { o.userData.stanza = true; const palla = pallaDi(p); o.intersectsFrustum = (f) => { if (palla(S) === false) return true; S.radius = 1.3; return f.intersectsSphere(S) } }
  }
}
/** Una luce dall'alto con l'ombra e quella che rimbalza dalle pareti, ricavate da quello che Blender ha misurato attorno a chi siede. */
export function luciDa(cubo) {
  const n = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], l = cubo.map((c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722), v = [0, 0, 0]; n.forEach((q, k) => q.forEach((a, i) => { v[i] += a * l[k] }))
  v[1] = Math.max(v[1], 0.35 * Math.max(...l)); const m = Math.hypot(...v) || 1, verso = v.map((a) => a / m), forza = Math.min(m, Math.max(...l)) * 0.8, tinta = [0, 1, 2].map((i) => cubo.reduce((s, c) => s + c[i], 0)), t = tinta[0] * 0.2126 + tinta[1] * 0.7152 + tinta[2] * 0.0722 || 1
  const resta = (k) => cubo[k].map((c, i) => Math.max(0.35 * c, c - forza * Math.max(0, n[k][0] * verso[0] + n[k][1] * verso[1] + n[k][2] * verso[2]) * tinta[i] / t)), meta = (a, b) => a.map((x, i) => (x + b[i]) / 2), lati = [0, 1, 4, 5].map(resta).reduce((a, b) => a.map((x, i) => x + b[i] / 4), [0, 0, 0])
  return { verso, chiave: tinta.map((x) => x / t * forza), su: meta(resta(2), lati), giu: meta(resta(3), lati) }
}

// ───────── Tutto insieme
export class StubnViva {
  constructor(R) { this.R = R; this.scena = new THREE.Scene(); this.scena.fog = new THREE.FogExp2(0x000000, 0); this.stanze = {}; this.lastre = []; this.occhio = new THREE.PerspectiveCamera(); this.occhio.matrixAutoUpdate = false; this.lato = null; this.conti = { giri: 0, ms: 0 }; this.pronti = new Set(); this.casa = new THREE.Group(); this.casa.matrixAutoUpdate = false; this.scena.add(this.casa); STUBN.viva = this }
  /** d: metri dal rifugio. Vicino si carica tutto, lontano si rende quello che si è preso. */
  distanza(d) {
    const si = !STUBN.spenta && d < CARICA && (ADESSO.nome === 'alta' || ADESSO.nome === 'ultra') && STUBN.mondo
    if (si && !this.lavoro && !this.rotta) this.lavoro = this.prepara().catch((e) => { console.warn('[stubn]', e); this.rotta = true })
    if (!si) { for (const l of this.lastre) l.visible = false; if (d > CARICA * 1.4 || STUBN.spenta) this.riposa() } else for (const l of this.lastre) l.visible = true
  }
  async prepara() {
    const [a, b] = await Promise.all([apri(0), apri(1)]); this.stanze = [a, b].map((q) => ({ ...q, m: materiali(q.testa) }))
    for (const F of FACCIATE) {
      const G = F.gruppo = new THREE.Group(); G.visible = false; this.casa.add(G)
      F.dentro = F.stanze.map(([k, x, y, z]) => { const T = new THREE.Group(); T.position.set(x, y, z); T.rotation.y = F.giro; T.add(montaStanza(this.stanze[k], this.stanze[k].m, (r, c, occhio) => this.stanze[k].m[0].uniforms.occhio.value.copy(occhio))); G.add(T); return { k, T } })
      const l = this.lastra(F); if (l) { l.userData.senzaUrto = true; this.R.add(l); this.lastre.push(l) } else console.warn('[stubn] vetri non trovati:', F.nome)
    }
  }
  inv = new THREE.Matrix4()
  /** I vetri della facciata, copiati pari pari da quelli della casa e messi tre millimetri più in fuori. */
  lastra(F) {
    const pezzi = []; let esempio = null, nz = Math.cos(F.giro)
    this.R.traverse((o) => { if (!o.isMesh || o.userData.tipo !== 'vetro') return; const g = o.geometry, p = g.attributes.position, i = g.index, n = i ? i.count : p.count
      for (let t = 0; t < n; t += 3) { const q = [0, 1, 2].map((k) => (i ? i.getX(t + k) : t + k)), c = [0, 1, 2].map((a) => (p.getComponent(q[0], a) + p.getComponent(q[1], a) + p.getComponent(q[2], a)) / 3); if (F.vetri.some(([x, y, z, w, h]) => Math.abs(c[0] - x) < w / 2 && Math.abs(c[1] - y) < h / 2 && Math.abs(c[2] - z) < 0.12)) { pezzi.push([g, q]); esempio ??= o } } })
    if (!pezzi.length) return null
    const g = new THREE.BufferGeometry(), A = pezzi[0][0].attributes
    for (const n of Object.keys(A)) { const a = A[n], q = a.itemSize, v = new Float32Array(pezzi.length * 3 * q); pezzi.forEach(([h, t], k) => t.forEach((j, l) => { for (let c = 0; c < q; c++) v[(k * 3 + l) * q + c] = h.attributes[n].getComponent(j, c) + (n === 'position' && c === 2 ? nz * 0.003 : 0) })); g.setAttribute(n, new THREE.BufferAttribute(v, q)) }
    const m = this.vetro(F, !!A.ao), o = new THREE.Mesh(g, m); g.computeBoundingSphere(); o.userData = { vetro: true, gruppo: 0, tipo: 'viva', senzaUrto: true }; o.receiveShadow = true; o.renderOrder = -1; o.matrixAutoUpdate = esempio.matrixAutoUpdate
    F.angoli = []; const p = g.attributes.position; for (let i = 0; i < p.count; i++) F.angoli.push(new THREE.Vector3().fromBufferAttribute(p, i)); F.lastra = o
    o.onBeforeRender = (r, s, c) => this.guarda(F, r, s, c); return o
  }
  /** Il vetro di sempre (tende, brina, riflessi), con la stanza vera al posto dell'immagine. Il passaggio è a puntini, uno sì e uno no. */
  vetro(F, ao) { // uno per facciata, coi numeri suoi: il programma è lo stesso
    const m = inverno(vetri(), ao), era = m.onBeforeCompile, chiave = m.customProgramCacheKey, U = F.U = { portale: { value: null }, quadro: { value: new THREE.Vector4() }, vivaQuanto: { value: 0 } }
    Object.defineProperty(m, 'onBeforeCompile', { configurable: true, value: (s, r) => { era(s, r); Object.assign(s.uniforms, U); s.fragmentShader = conStanza(s.fragmentShader) } }); Object.defineProperty(m, 'customProgramCacheKey', { configurable: true, value: () => chiave.call(m) + 'viva' })
    m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1; return m
  }
  /** Le luci di fuori, una per una, con altri numeri: stesso conto, stessi programmi. */
  luci(scena) {
    let quali = ''; for (const l of scena.children) if (l.isLight && l.visible) quali += l.type + +l.castShadow // di notte si aggiunge il faretto: si rifanno
    if (this.quali === quali) return; for (const l of this.lumi ?? []) { l.target && this.scena.remove(l.target); this.scena.remove(l); l.dispose?.() } this.quali = quali; this.chiave = null; this.lumi = []; const { verso, chiave, su, giu } = luciDa(this.stanze[1].testa.cubo); let prima = true
    for (const l of scena.children) { if (!l.isLight || !l.visible) continue; let q
      if (l.isHemisphereLight) q = new THREE.HemisphereLight(new THREE.Color(...su), new THREE.Color(...giu), Math.PI)
      else if (l.isDirectionalLight) { q = new THREE.DirectionalLight(new THREE.Color(...chiave), prima ? Math.PI : 0); q.castShadow = l.castShadow; if (!prima) { q.shadow.autoUpdate = q.shadow.needsUpdate = false; q.shadow.intensity = 0 } else { this.chiave = q; this.verso = new THREE.Vector3(...verso); q.shadow.mapSize.set(1536, 1536); q.shadow.radius = 2.5; q.shadow.bias = -0.0006; q.shadow.normalBias = 0.012; Object.assign(q.shadow.camera, { left: -9.5, right: 9.5, top: 4.5, bottom: -4.5, near: 1, far: 26 }) } prima = false; this.scena.add(q.target) }
      else if (l.isSpotLight) { q = new THREE.SpotLight(0, 0); q.castShadow = l.castShadow } else continue
      this.scena.add(q); this.lumi.push(q) }
    this.scena.environment = scena.environment; this.scena.environmentIntensity = 0.12
  }
  /** Prima che la scheda disegni il vetro: da qui si vede dentro? Allora si disegna la stanza. */
  guarda(F, r, scena, c) {
    const U = F.U, M = STUBN.mondo, o = F.lastra; U.vivaQuanto.value = 0
    if (this.dentro || STUBN.spenta || !M?.persone || c.userData.occhio || !c.isPerspectiveCamera || scena !== M.scena) return
    V.setFromMatrixPosition(c.matrixWorld).applyMatrix4(this.inv.copy(o.matrixWorld).invert()); let d = 1e9; for (const [x, y, z, w, h] of F.vetri) d = Math.min(d, Math.hypot(Math.max(0, Math.abs(V.x - x) - w / 2), Math.max(0, Math.abs(V.y - y) - h / 2), V.z - z))
    const davanti = (V.z - F.vetri[0][2]) * Math.cos(F.giro); if (davanti < 0.02 || d > FINO) return
    const t0 = performance.now(); this.vista = F; this.dentro = true; try { if (this.disegna(F, r, scena, c, d)) U.vivaQuanto.value = Math.min(1, Math.max(0, (FINO - d) / (FINO - VICINO))) } finally { this.dentro = false }
    this.conti.giri++; this.conti.ms = performance.now() - t0; this.conti.d = d
  }
  /** Chi siede dietro alle facciate di questo lato: davanti alla terrazza sono due, e si vedono insieme. */
  gente(F) {
    const P = (this.persone ??= new GenteStanza(STUBN.mondo, this.scena)); if (this.lato !== F.giro || this.nuovi && P.servono(P.righe.length + P.gruppi.reduce((s, g) => s + g.gente.length, 0))) { this.svuota(P); this.lato = F.giro; if (!P.gruppi.length) P.rendi() }
    P.gruppi = P.gruppi.filter((g) => !g.via || g.monta || g.pronto); if (!this.nuovi && !P.gruppi.length && P.righe.length && P.servono(P.righe.length)) { P.rendi(); return P } if (!this.nuovi && !P.gruppi.length) {
      const L = FACCIATE.filter((q) => q.giro === F.giro && q.lastra).flatMap((q) => q.dentro.map(({ k, T }) => ({ q, T, k, chi: ospiti(this.stanze[k].testa.posti, k) }))); if (!P.prendi(L.reduce((s, q) => s + q.chi.length, 0))) return P
      this.nuovi = L.map(({ q, T, k, chi }) => { const G = new THREE.Group(); G.visible = false; T.add(G); const g = P.gruppo({ G, nome: 'dentro la Stubn', gente: chi, seme: 7 + k }); g.campo = { pronto: true, ripari: [] } /* da qui non scappa nessuno: niente ripari da cercare */; g.facciata = q; return g })
    }
    return P
  }
  svuota(P) { for (const g of P.gruppi) { if (g.pronto) g.spegni(); else g.via = true; g.G.removeFromParent() } P.gruppi = P.gruppi.filter((g) => g.monta); P.ordine.length = P.coda.length = 0; P.fette.length = 0; this.nuovi = null }
  disegna(F, r, scena, c, d) {
    this.luci(scena); this.casa.matrix.copy(this.R.matrixWorld); this.casa.matrixWorldNeedsUpdate = true; const P = this.gente(F), ora = performance.now(), dt = Math.min(0.1, Math.max(0.001, (ora - (this.ora ?? ora - 16)) / 1000)); this.ora = ora
    // il riquadro dei vetri sullo schermo, coi bordi arrotondati perché l'immagine non cambi misura a ogni passo
    for (const q of FACCIATE) if (q.gruppo) q.gruppo.visible = q === F && !!F.pronta
    const E = r.getCurrentViewport(W), Lx = E.z, Ly = E.w; let x0 = 1, y0 = 1, x1 = -1, y1 = -1, largo = false
    for (const a of F.angoli) { V.copy(a).applyMatrix4(F.lastra.matrixWorld).applyMatrix4(c.matrixWorldInverse); if (V.z > -0.06) { largo = true; break } V.applyMatrix4(c.projectionMatrix); x0 = Math.min(x0, V.x); x1 = Math.max(x1, V.x); y0 = Math.min(y0, V.y); y1 = Math.max(y1, V.y) }
    if (largo) x0 = y0 = -1, x1 = y1 = 1; const px = (v, l) => (v * 0.5 + 0.5) * l, X0 = Math.max(0, Math.floor(px(x0, Lx) - 2)), Y0 = Math.max(0, Math.floor(px(y0, Ly) - 2)), X1 = Math.min(Lx, Math.ceil(px(x1, Lx) + 2)), Y1 = Math.min(Ly, Math.ceil(px(y1, Ly) + 2)), w = X1 - X0, h = Y1 - Y0; if (w < 4 || h < 4) return false
    const k = Math.min(1, LARGO / Math.max(w, h * 1.6)), a = Math.ceil(w * k), b = Math.ceil(h * k), A = Math.ceil(a / PASSO) * PASSO, B = Math.ceil(b / PASSO) * PASSO; let T = this.tela
    if (!T || T.width < A || T.height < B) { const l = Math.max(A, T?.width ?? 0), g = Math.max(B, T?.height ?? 0); T?.dispose(); T = this.tela = new THREE.WebGLRenderTarget(l, g, { type: THREE.HalfFloatType, samples: 4, depthBuffer: true }); T.texture.colorSpace = THREE.SRGBColorSpace; T.isXRRenderTarget = true /* come lo schermo: stessi programmi (finitura.js) */; T.scissorTest = true }
    T.viewport.set(0, 0, a, b); T.scissor.set(0, 0, a, b); F.U.portale.value = T.texture; F.U.quadro.value.set(E.x + X0, E.y + Y0, a / w / T.width, b / h / T.height)
    // lo stesso occhio, ritagliato sul riquadro; il vicino e il lontano sono quelli della sala
    const O = this.occhio, e = O.projectionMatrix.copy(c.projectionMatrix).elements, sx = Lx / w, sy = Ly / h, ox = 1 - 2 * (X0 + w / 2) / Lx, oy = 1 - 2 * (Y0 + h / 2) / Ly, vicino = Math.max(0.05, (F.lastra && d) * 0.5), lontano = d + 30
    for (let i = 0; i < 4; i++) { const q = e[i * 4 + 3]; e[i * 4] = sx * (e[i * 4] + ox * q); e[i * 4 + 1] = sy * (e[i * 4 + 1] + oy * q) } e[10] = -(lontano + vicino) / (lontano - vicino); e[14] = -2 * lontano * vicino / (lontano - vicino)
    O.projectionMatrixInverse.copy(O.projectionMatrix).invert(); O.matrixWorld.copy(c.matrixWorld); O.matrixWorldInverse.copy(c.matrixWorldInverse); O.position.setFromMatrixPosition(c.matrixWorld); O.quaternion.setFromRotationMatrix(c.matrixWorld); O.near = vicino; O.far = lontano; O.matrixWorldAutoUpdate = false
    for (const q of this.stanze) { const u = q.m[0].uniforms; u.tempo.value = (ora / 1000) % 3600; u.notte.value = LUCE.uGiorno.value.w }
    if (this.chiave) { V.set(0, 1.2, -2.5); F.dentro[0].T.updateWorldMatrix(true, false); V.applyMatrix4(F.dentro[0].T.matrixWorld); if (F.dentro[1]) { F.dentro[1].T.updateWorldMatrix(true, false); D.set(F.dentro[1].T.matrixWorld.elements[12] - F.dentro[0].T.matrixWorld.elements[12], F.dentro[1].T.matrixWorld.elements[14] - F.dentro[0].T.matrixWorld.elements[14]).multiplyScalar(0.5); V.x += D.x; V.z += D.y } this.chiave.target.position.copy(V); this.chiave.position.copy(this.verso).transformDirection(F.dentro[0].T.matrixWorld).multiplyScalar(12).add(V) }
    const L = LUCE, prima = [L.uInsieme.value, L.uLineare.value, L.uSpecchia.value, sera.value, r.getRenderTarget(), r.shadowMap.autoUpdate, r.shadowMap.needsUpdate, r.autoClear, r.info.autoReset, r.getClearAlpha(), r.xr.enabled], tinta = r.getClearColor(this.tinta ??= new THREE.Color()).clone(), t = P.vera.t
    try {
      L.uInsieme.value = 0; L.uLineare.value = 1; L.uSpecchia.value = 0; sera.value = 0; r.info.autoReset = false; r.xr.enabled = false
      this.scena.updateMatrixWorld(true); if (this.tempo !== t || ora - this.quando > 12) { P.t = t - dt; P.passo(dt, O, O.position); this.tempo = t; this.quando = ora } /* una volta a fotogramma, anche con due facciate in vista */ this.compila(F, P, r, O)
      r.setRenderTarget(T); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = d < 14; r.autoClear = true; r.setClearColor(0x120b06, 1); r.render(this.scena, O)
    } finally { [L.uInsieme.value, L.uLineare.value, L.uSpecchia.value, sera.value] = prima; r.setRenderTarget(prima[4]); [r.shadowMap.autoUpdate, r.shadowMap.needsUpdate, r.autoClear, r.info.autoReset] = prima.slice(5, 9); r.setClearColor(tinta, prima[9]); r.xr.enabled = prima[10] }
    return !!F.pronta
  }
  /** Quello che la scheda non ha mai disegnato si prepara da parte: la stanza e la gente compaiono solo quando non fermano il gioco. */
  compila(F, P, r, O) {
    const fai = (chiave, G, fine) => { if (this.pronti.has(chiave)) return; this.pronti.add(chiave); const era = r.getRenderTarget(), v = G.visible; r.setRenderTarget(this.tela); G.visible = true; r.compileAsync(G, O, this.scena).then(fine, fine); G.visible = v; r.setRenderTarget(era) }
    fai(F, F.gruppo, () => { F.pronta = true })
    for (const g of P.gruppi) if (g.pronto && !g.G.visible && !this.pronti.has(g)) { const cose = [...P.cose.vasche.values()].flatMap((v) => v.maglie.map((m) => m.o)); for (const [i, o] of cose.entries()) fai('cosa' + o.uuid, o, nulla); fai(g, g.G, () => { g.G.visible = true }) }
  }
  /** Per le prove: tutto montato e nei corpi fini? */
  get finita() { const P = this.persone; return !!(P && FACCIATE.some((F) => F.pronta) && this.nuovi?.every((g) => g.pronto && g.G.visible) && !P.coda.length && !P.fette.length) }
  riposa() { const P = this.persone; if (this.lato !== null) { this.svuota(P); this.lato = null } if (P) { P.gruppi = P.gruppi.filter((g) => g.monta || g.pronto); if (P.righe.length && !P.gruppi.length) P.rendi() }; this.tela?.dispose(); this.tela = null }
}
/** Nel disegno dei vetri: via i passi dentro l'immagine, al loro posto la stanza vera letta dallo schermo. */
export function conStanza(f) {
  const a = f.indexOf('vec2 K=riga<2.?'), z = 'dentro=textureGrad(stanze,FOGLIO(h),gx,gy).rgb*exp(-1.1*oltre);', b = f.indexOf(z); if (a < 0 || b < a) throw new Error('i vetri sono cambiati (disegni.js)')
  f = f.slice(0, a) + 'vec2 h=l; if(vivaQuanto<.999 && fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=vivaQuanto) discard; dentro=sviluppa(textureLod(portale,(gl_FragCoord.xy-quadro.xy)*quadro.zw,0.).rgb);' + f.slice(b + z.length)
  return f.replace('uniform sampler2D stanze, tende;', () => 'uniform sampler2D portale, tende; uniform vec4 quadro; uniform float vivaQuanto; ' + SVILUPPO)
}
