// Il villaggio costa quello che si vede. Ogni maglia arriva dal lavoratore già divisa in riquadri, con in coda al suo indice le copie leggere (krampus-snelle.js): qui si sceglie quale disegnare.
// Le copie leggere le usano l'ombra e chi guarda da dove l'errore è grande come un punto dello schermo; da vicino si disegna tutto, com'è. Niente punti nuovi: cambiano solo gli elenchi di triangoli.
import * as THREE from 'three'
import { POSTI } from './krampus-posti.js'
import { compilaPrima } from './ombre.js'
/** Da quanti metri vale ogni copia leggera; da INTERA in su un pezzo diviso a riquadri si disegna in un colpo solo. */
export const DA = [3.5, 8, 19, 42, 95], INTERA = 3, STANZE = [...POSTI.capanne, ...POSTI.altre.filter((c) => c.dentro)]
/** Oltre questa distanza paglia, pelo e chiodi (sotto i 2 cm) sono meno di un punto. */
export const MINUZIE = 17
/** Quello che sta sotto un tetto: da fuori si vede solo dalla porta e dalle finestre, quindi le copie leggere arrivano prima, e oltre l'ultima misura non si disegna. */
const DENTRO = [2, 3.5, 7, 13, 1e9], BUIO = 24
/** L'ultima copia per l'ombra di ogni pezzo: quella dopo è il solo guscio visto da fuori. */
const FONDO = 4
/** Quale copia fa l'ombra: quella che sbaglia di un centimetro, che sotto il sole basso non si distingue. */
const OMBRA = 3
/** I fogli di neve battuta stanno a quattro dita dal suolo: la loro ombra non si vede. */
const PIANI = new Set(['piazza', 'sentieri'])
/** Oltre questi metri la passata della sola forma non serve più: lì i pezzi sono grandi, e l'ordine basta. */
const SAGOMA = 22

/** Prima la forma, poi il colore: ogni parte si disegna una volta senza colore, che non costa quasi niente, e poi si colora solo quello che si vede davvero, dal più vicino in là. L'immagine è la stessa.
 *  `su`: acceso; `sempre`: solo per le prove, anche se la parte ha addosso un altro materiale. */
export const FORME = { su: true, sempre: false, colori: true /* il materiale leggero, qui sotto */, fusi: true /* una sola ombra per pezzo, e da fuori paese il villaggio in pochi disegni */, presto: 0.65 /* quanto prima passano le copie leggere: così l'errore è un punto di schermo a 1080 righe, con 1 era poco più di mezzo */ }
const PRIMA = -5, POI = -4 // dopo il cielo (−10), prima di tutto il resto: anche la neve che sta dietro le case non si colora
const sagoma = new THREE.MeshBasicMaterial({ colorWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }) // un pelo più in là: la forma vera ci passa sempre davanti
sagoma.name = 'krampus-sagoma'; sagoma.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float strato;').replace('#include <project_vertex>', '#include <project_vertex>\nif(strato>7.5&&strato<8.5) gl_Position=vec4(2.,2.,2.,1.);') } // i teli si muovono al vento: quelli no
/** Per chi fa solo ombra: due facce, così la fa intera anche il guscio, che del retro delle assi tiene solo quello che si vede. */
const soloOmbra = sagoma.clone(); soloOmbra.onBeforeCompile = sagoma.onBeforeCompile; soloOmbra.name = 'krampus-ombra'; soloOmbra.shadowSide = THREE.DoubleSide
const SOLA = { breccia: true, senzaUrto: true, fino: true, mio: true, sagoma: true }
function ombraSola(k, V) { const q = new THREE.Mesh(k, soloOmbra); q.name = 'sola-ombra'; q.renderOrder = PRIMA; q.castShadow = true; q.receiveShadow = false; q.raycast = () => {}; q.userData = { ...SOLA }; k.setDrawRange(0, -3); q.onBeforeShadow = () => k.setDrawRange(...V()); q.onAfterShadow = () => k.setDrawRange(0, -3); return q } // nell'immagine non ha triangoli
/** La sagoma di una maglia: stessa geometria, sempre quella di adesso. Se la maglia cambia materiale (stanze aperte da un botto, cose bruciate) si fa da parte. */
function forma(m) {
  const o = new THREE.Mesh(m.geometry, sagoma), suoi = coppia(m.material); o.name = 'sagoma'; o.position.copy(m.position); o.quaternion.copy(m.quaternion); o.scale.copy(m.scale); o.renderOrder = PRIMA; o.castShadow = o.receiveShadow = false; o.raycast = () => {}; o.userData = { breccia: true, senzaUrto: true, fino: true, mio: true, sagoma: true }
  Object.defineProperty(o, 'geometry', { get: () => m.geometry, set() {} }); Object.defineProperty(o, 'visible', { get: () => FORME.su && m.visible && (suoi.includes(m.material) || FORME.sempre) && (!FORME.fusi || (m.vicina ?? true)), set() {} }); return o
}
// ───────── Il materiale delle case, uguale ma più svelto. Macchie, colature e fibra del legno vengono da una dozzina di rumori per punto, ognuno rifatto da zero
// con otto sorteggi; qui gli stessi sorteggi stanno in un cubo da 64 e ogni rumore è una lettura sola. I rilievi, che vogliono numeri fini, restano calcolati.
// La neve al piede delle cose (src/luce.js) nel villaggio: sul legno sale di una spanna col bordo pulito, senza schizzi in diagonale; sulla neve battuta non fa macchie: il battuto resta battuto e si fonde solo sull'orlo.
const PIEDE = [
  ['P.y * 1.7 + P.x * .4 )', 'P.y * .35 + ( P.x - P.z ) * .2 )'],
  ['( .035 + .15 * g.r * g.r + .20 * contro * g.b ) * ( 1.0 + .6 * ( f.g - .5 ) )', '( .045 + .07 * g.r + .07 * contro * g.b ) * ( 1.0 + .25 * ( f.g - .5 ) )'],
  ['smoothstep( su * mix( .30, .72, steso ), su * mix( 1.25, 1.12, steso ), h + ( f.r - .5 ) * mix( .10, .06, steso ) )', 'smoothstep( su * .72, su * 1.14, h + ( f.r - .5 ) * .018 )'],
  ['neve = max( neve, schizzi ) * ( 1.0 - bianca );', 'neve *= ( 1.0 - steso ) * ( 1.0 - bianca );'],
  ['smoothstep( .40, .55, min( c.r, min( c.g, c.b ) ) )', 'smoothstep( mix( .40, .25, steso ), mix( .55, .75, steso ), min( c.r, min( c.g, c.b ) ) )'],
  ['smoothstep( .985, 1.0, c.r / max( c.b, .01 ) )', 'smoothstep( mix( .985, .95, steso ), mix( 1.0, 1.14, steso ), c.r / max( c.b, .01 ) )'],
  ['smoothstep( .03, .55, h )', 'smoothstep( mix( .03, .0, steso ), mix( .55, .07, steso ), h )'],
  ['smoothstep( .0, .42, h )', 'smoothstep( .0, mix( .42, .07, steso ), h )'],
]
/** Il pezzo comune di src/luce.js col piede del villaggio, o null se là è cambiato qualcosa. */
export function conPiede(f) { let c = THREE.ShaderChunk.fog_pars_fragment; for (const [a, b] of PIEDE) { if (c.split(a).length !== 2) return null; c = c.replace(a, () => b) } const capo = '#include <fog_pars_fragment>'; return f.includes(capo) ? f.replace(capo, () => c) : null }
let cubo = null
const sorteggi = () => { if (cubo) return cubo; const N = 64, D = new Uint8Array(N ** 3); let a = 0x9e3779b9; for (let i = 0; i < D.length; i++) { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; D[i] = a >>> 24 } cubo = new THREE.Data3DTexture(D, N, N, N); Object.assign(cubo, { format: THREE.RedFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, unpackAlignment: 1, needsUpdate: true }); return cubo }
/** Riscrive il programma: `in3` legge il cubo, `in3e` è quello di prima e serve solo ai rilievi. */
export function svelto(f) {
  const capo = 'float in3(vec3 p){', da = f.indexOf(capo), rilievo = f.indexOf('float qi=1.-smoothstep(4.,11.,lungi)'), fine = f.indexOf('normal=normalize(abs(d5)*normal-g5);'); if (da < 0 || rilievo < 0 || fine < rilievo) return null
  const g = f.slice(0, rilievo) + f.slice(rilievo, fine).replaceAll('in3(', 'in3e(') + f.slice(fine)
  return g.slice(0, da) + 'uniform mediump sampler3D uSorteggi; float in3(vec3 p){ vec3 f=fract(p); return textureLod(uSorteggi,(floor(p)+f*f*(3.-2.*f)+.5)/64.,0.).r; }\n float in3e(vec3 p){' + g.slice(da + capo.length)
}
/** I «se» che saltano davvero il lavoro. Su Windows un ramo con dentro una lettura che sceglie da sola la nitidezza (texture, dFdx, fwidth) viene eseguito per ogni punto, anche quando è spento:
 *  neve sui tetti, neve fresca, tela, intonaco e boccali si calcolavano su ogni asse. Qui la nitidezza si trova una volta sola in cima al programma, e i rami tornano veri. Null se il programma di partenza è cambiato. */
export function ramiVeri(f) {
  let ok = true; const c = (a, b) => { if (f.split(a).length !== 2) { ok = false; console.warn('[krampus] rami: manca', a.slice(0, 60)); return } f = f.replace(a, () => b) }
  c('texture2D(uNeveSopra,vec2(dot(p,vec2(.8,-.6)),dot(p,vec2(.6,.8)))/m)', 'textureLod(uNeveSopra,vec2(dot(p,vec2(.8,-.6)),dot(p,vec2(.6,.8)))/m,orma_+9.-log2(m))')
  for (const [a, k] of [['q * .37', .37], ['q * vec2( 1.9, .16 ) + .31', .9], ['Q.xz * .83 + Q.y * vec2( .64, -.61 )', .83], ['Q.xz * 4.7 + Q.y * vec2( 3.7, -3.5 )', 4.7], ['P.xz * 5.3', 5.3], ['q * .43', .35], ['q * 2.7', 2.2]]) c(`texture2D( uPolvere, ${a} )`, `textureLod( uPolvere, ${a}, orma_ + ${(8 + Math.log2(k)).toFixed(3)} )`)
  { const a = f.indexOf('if(st==3&&lungi<11.){'), b = f.indexOf('if(st>=13&&lungi<14.){'); if (a < 0 || b < a) ok = false; else f = f.slice(0, a) + f.slice(b) } // l'intonaco qui non c'è
  c('vec2 fw=fwidth(vUvM)*430.;', 'vec2 fw=largo_*430.;'); c('float px=fwidth(cuc)+1e-5', 'bool sx_=abs(vUvM.x)<abs(vUvM.y); float px=(sx_?largo_.x:largo_.y)+1e-5'); c('fwidth(lungo)*3.', '(sx_?largo_.y:largo_.x)*3.')
  { const a = f.indexOf('if(st>=13&&lungi<14.){ float hh;'), b = f.indexOf('vec3 r5=cross(q1,normal)', a); if (a < 0 || b < 0) ok = false; else f = f.slice(0, a) + 'if(st>=13&&lungi<14.){ float hh=grinze_(st,vPm,vUvM,lungi);\n' + f.slice(b) }
  c('dFdx(hh)*r5+dFdy(hh)*r6', '(grinze_(st,vPm+dPx_,vUvM+dUx_,lungi)-hh)*r5+(grinze_(st,vPm+dPy_,vUvM+dUy_,lungi)-hh)*r6')
  c('uniform mediump sampler3D uSorteggi;', 'float orma_=0.; vec2 largo_=vec2(0.), dUx_, dUy_; vec3 dPx_, dPy_; uniform mediump sampler3D uSorteggi;')
  c('void main() {', `float grinze_(int st, vec3 P, vec2 U, float lungi){
    if(st==13){ float cu=min(abs(U.x),abs(U.y)); return (1.-smoothstep(5.,14.,lungi))*(.012*in3e(P*vec3(6.,2.,6.))+.0022*in3e(P*vec3(17.,7.,17.)))+(1.-smoothstep(1.5,4.,lungi))*.0008*smoothstep(.028,.016,cu); }
    if(st==14) return -.0028*fossetta(U).z; return .0022*in3e(vec3(U*170.,5.))+.0007*in3e(vec3(U*520.,2.)); }
  void main() { dPx_=dFdx(vPm); dPy_=dFdy(vPm); dUx_=dFdx(vUvM); dUy_=dFdy(vUvM); largo_=abs(dUx_)+abs(dUy_); orma_=log2(max(1e-5,sqrt(length(dPx_)*length(dPy_))));`)
  return ok ? f : null
}
const coppie = new Map()
/** Il materiale com'è e quello svelto, da uno qualsiasi dei due. */
function coppia(m) {
  let q = coppie.get(m); if (q) return q; const c = m.clone(); c.name = 'krampus-lieve'
  c.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); s.fragmentShader = conPiede(s.fragmentShader) ?? (console.warn('[krampus] la neve al piede è cambiata: resta quella comune'), s.fragmentShader); const f = svelto(s.fragmentShader); if (f) { s.uniforms.uSorteggi = { value: sorteggi() }; s.fragmentShader = ramiVeri(f) ?? f } else console.warn('[krampus] il materiale delle case è cambiato: resta quello di prima') }
  c.customProgramCacheKey = () => m.customProgramCacheKey() + 'lieve'; q = [m, c]; coppie.set(m, q); coppie.set(c, q); return q
}
/** Un botto (breccia.js) o il fuoco (krampus-rogo.js) ci hanno messo mano: bordi nuovi, o triangoli tolti dall'elenco. */
const rotta = (s) => s.m.children.length > 0 || s.h.index.version > 0
const piena = (m) => m.userData.tipo === 'muratura' && !m.material.transparent

/** Monta le parti di un pezzo e torna { passo(a, b, chiuso) }: la chiama il villaggio con dove si è, nelle coordinate del pezzo. */
export function* snellisci(R) {
  const L = [], gruppi = [], sagome = [], remote = [], vesti = new Map(), vesti_ = (m) => { const a = vesti.get(m); if (!a) return; const q = FORME.colori ? a[1] : a[0]; if (m.material !== q && a.includes(m.material)) m.material = q }
  { const o = R.children.find((q) => q.userData.parti && piena(q)); if (o && !coppie.has(o.material)) { const p = new THREE.Mesh(o.geometry, coppia(o.material)[1]); p.receiveShadow = true; let pronto = false; const fine = () => { pronto = true }, limite = performance.now() + 4000; compilaPrima(p).then(fine, fine); while (!pronto && performance.now() < limite) yield } } // il programma nuovo si prepara prima, senza fermare il gioco
  const geo = (g, { T, V, box: b }) => { const h = new THREE.BufferGeometry(); for (const a in g.attributes) h.setAttribute(a, g.attributes[a]); h.setIndex(new THREE.BufferAttribute(T, 1)); h.setDrawRange(...V[0]); h.boundingBox = new THREE.Box3(new THREE.Vector3(b[0], b[1], b[2]), new THREE.Vector3(b[3], b[4], b[5])); h.boundingSphere = h.boundingBox.getBoundingSphere(new THREE.Sphere()); return h }
  const ombra = (m, h, V, i) => { m.onBeforeShadow = () => h.setDrawRange(...V[i(true)]); m.onAfterShadow = () => h.setDrawRange(...V[i(false)]) }
  for (const o of [...R.children]) {
    const { parti, lontana } = o.userData; if (!parti) continue; delete o.userData.parti; delete o.userData.lontana; const g = o.geometry, minuzia = o.userData.gruppo === 1; if (parti[0]?.remota && piena(o)) remote.push([g, parti[0].remota]); const G = { L: [], m: null }
    for (const [n, q] of parti.entries()) {
      const m = n ? o.clone() : o, h = geo(g, q), V = q.V; m.geometry = h; h.userData = { ...g.userData, vero: V[0][1] } /* chi cammina o sfonda sente solo la forma vera */; if (n) { m.userData = o.userData; R.add(m) }
      const s = { m, h, V, i: 0, ombra: o.castShadow && !q.dentro && !PIANI.has(R.name), minuzia, dentro: q.dentro, B: [q.box[0], q.box[2], q.box[3], q.box[5]] }; if (q.dentro) m.castShadow = false; if (m.castShadow) ombra(m, h, V, (o) => (!o ? s.i : m.children.length ? 0 : Math.min(V.length - 1, FONDO, Math.max(OMBRA, s.i + 1)))); L.push(s); if (!q.dentro) G.L.push(s); if (piena(m)) { if (!minuzia) sagome.push(forma(m)); vesti.set(m, coppia(m.material)); vesti_(m) }
    }
    if (lontana) { const m = o.clone(), h = geo(g, lontana), V = lontana.V; if (piena(o)) { sagome.push(forma(m)); vesti.set(m, coppia(m.material)); vesti_(m) } m.geometry = h; m.userData = { breccia: true, senzaUrto: true }; m.visible = false; G.m = m; G.V = V; G.h = h; G.i = 0; if (m.castShadow) ombra(m, h, V, (o) => (o ? Math.min(V.length - 1, FONDO - INTERA, G.i + 1) : G.i)); R.add(m); gruppi.push(G)
      if (o.castShadow && piena(o) && !PIANI.has(R.name)) { const k = geo(g, lontana); G.o = ombraSola(k, () => V[Math.min(V.length - 1, G.vista ?? 0)]); R.add(G.o) } }
  }
  for (const o of sagome) R.add(o)
  const presi = new Set(gruppi.flatMap((G) => G.L)), soli = L.filter((s) => !presi.has(s))
  return {
    /** Quanto dista (a, b), nelle coordinate del pezzo, dal riquadro. */
    lontano: (s, a, b) => Math.hypot(Math.max(s.B[0] - a, 0, a - s.B[2]), Math.max(s.B[1] - b, 0, b - s.B[3])),
    /** `chiuso`: chi guarda sta dentro un'altra casa e di qui vede solo quello che passa dalla porta. */
    passo(a, b, chiuso = false) {
      if (vesti.colori !== FORME.colori) { vesti.colori = FORME.colori; for (const m of vesti.keys()) vesti_(m) }
      for (const s of L) {
        const d = this.lontano(s, a, b), D = s.dentro ? DENTRO : DA; if (s.minuzia) s.m.visible = !chiuso && d < (s.dentro ? 6 : MINUZIE) + (s.m.visible ? 1 : 0); else s.m.visible = !s.dentro || (!chiuso && d < BUIO + (s.m.visible ? 2 : 0)); s.d = d; s.m.renderOrder = FORME.su ? POI + Math.min(d, 900) / 1000 : 0; if (!s.m.visible) continue
        s.m.vicina = d < SAGOMA; let i = 0; for (let j = 0; j < D.length; j++) if (d > D[j] * FORME.presto - (s.i > j ? (1 + j) * FORME.presto : 0)) i = j + 1; if (chiuso) i = Math.max(i, d > 11 ? 4 : 3); i = s.m.children.length ? 0 /* aperta da un botto (breccia.js attacca qui i bordi del buco): le copie leggere il buco non ce l'hanno */ : Math.min(i, s.V.length - 1); if (i !== s.i) { s.i = i; s.h.setDrawRange(...s.V[i]) }
      }
      for (const G of gruppi) { let i = 9; let d = 900; for (const s of G.L) { if (s.i < i) i = s.i; if (s.d < d) d = s.d } G.m.renderOrder = FORME.su ? POI + d / 1000 : 0; const insieme = i >= INTERA; if (insieme && i - INTERA !== G.i) { G.i = i - INTERA; G.h.setDrawRange(...G.V[G.i]) } G.m.visible = insieme; G.m.vicina = d < SAGOMA; if (insieme) for (const s of G.L) s.m.visible = false; const una = FORME.fusi && !!G.o && !G.L.some(rotta); if (G.o) { G.o.visible = una; G.vista = Math.max(0, i - INTERA + 1) } G.m.castShadow = !una && !!G.L[0]?.ombra; for (const s of G.L) s.m.castShadow = !una && s.ombra }
      for (const s of soli) s.m.castShadow = s.ombra
    },
    conto: () => L.filter((s) => !s.minuzia).map((s) => s.V.map((v) => v[1] / 3)), pezzi: L, gruppi, remote,
    /** Qualcosa si è rotto o ha cambiato materiale: la copia fusa non lo sa. */
    toccato: () => L.some((s) => rotta(s) || (vesti.has(s.m) && !vesti.get(s.m).includes(s.m.material))),
    /** Quello che la copia fusa sostituisce: [geometria, triangoli all’errore di tre centimetri, triangoli del guscio]. */
    fondi: () => { const F = []; for (const G of gruppi) if (vesti.has(G.m)) F.push([G.h, G.V[Math.min(G.V.length - 1, FONDO - INTERA)], G.V.at(-1)]); for (const s of soli) if (vesti.has(s.m) && !s.minuzia && !s.dentro) F.push([s.h, s.V[Math.min(s.V.length - 1, FONDO)], s.V.at(-1)]); return F },
    /** Vetri e neve pestata, che hanno un materiale loro: [maglia, geometria, triangoli]. */
    altri: () => { const F = []; for (const G of gruppi) if (!vesti.has(G.m)) F.push([G.m, G.h, G.V.at(-1)]); for (const s of soli) if (!vesti.has(s.m) && !s.minuzia && !s.dentro) F.push([s.m, s.h, s.V.at(-1)]); return F },
    nascondi: () => { for (const G of gruppi) { G.m.visible = false; if (G.o) G.o.visible = false } for (const s of L) s.m.visible = false }, veste: () => [...vesti.values()][0],
  }
}

/** Più maglie dello stesso materiale in una sola, ferma, coi punti già al loro posto. [[pezzo, geometria, [da, quanti]], …] */
function* salda(Q, O) {
  const H = Q[0][1].attributes, nomi = Object.keys(H), usati = []; let n = 0, t = 0
  for (const [, h, [da, q]] of Q) { const I = h.index.array, u = new Map(); for (let i = da; i < da + q; i++) if (!u.has(I[i])) u.set(I[i], n++); usati.push(u); t += q; yield 'fusione' }
  const T = new Uint32Array(t), g = new THREE.BufferGeometry(), misti = new Map(); let j = 0; for (const [k, [, h, [da, q]]] of Q.entries()) for (let i = da; i < da + q; i++) T[j++] = usati[k].get(h.index.array[i]); yield 'fusione'
  for (const a of nomi) { const { data, itemSize: w, offset, normalized, array } = H[a], chi = data ?? a; if (!misti.has(chi)) { const passo = data?.stride ?? w, Y = new array.constructor(n * passo); for (const [k, [, h]] of Q.entries()) { const X = h.attributes[a].array; for (const [v, o] of usati[k]) for (let e = 0; e < passo; e++) Y[o * passo + e] = X[v * passo + e]; if (k % 8 === 7) yield 'fusione' } misti.set(chi, data ? new THREE.InterleavedBuffer(Y, passo) : Y) } const B = misti.get(chi); g.setAttribute(a, data ? new THREE.InterleavedBufferAttribute(B, w, offset, normalized) : new THREE.BufferAttribute(B, w, normalized)) }
  const P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(); for (const [k, [R]] of Q.entries()) { for (const o of usati[k].values()) { P.setXYZ(o, ...v.fromBufferAttribute(P, o).applyMatrix4(R.matrix).sub(O).toArray()); if (N) N.setXYZ(o, ...v.fromBufferAttribute(N, o).applyQuaternion(R.quaternion).clampLength(0, 1) /* non sono lunghe uno: girate uscirebbero dalla scala */.toArray()) } yield 'fusione' }
  g.setIndex(new THREE.BufferAttribute(T, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g
}
const fumoso = (o) => o.isMesh && !!(o.geometry.attributes.pennac || o.geometry.attributes.vampa) && !Array.isArray(o.material)
/** Vetri, neve pestata, fumi e fiamme di un posto: un disegno per materiale invece di uno per casa. Fumi e fiamme (disegni.js, fiamme.js) si piegano da sé partendo dal posto nel mondo: insieme sono identici. */
export function* fusiAltri(pezzi) {
  const O = pezzi[0].R.position.clone(), per = new Map(), fumi = [], out = []; for (const { R } of pezzi) R.updateMatrix()
  const metti = (m, R, h, V) => { const k = m.material.uuid + Object.keys(h.attributes); if (!V[1] || !h.index) return false; if (!per.has(k)) per.set(k, { m, Q: [] }); per.get(k).Q.push([R, h, V]); return true }
  for (const { R, magre } of pezzi) { for (const [m, h, V] of magre.altri()) metti(m, R, h, V); for (const o of R.children) if (fumoso(o)) { o.updateMatrix(); if (o.matrix.equals(DRITTA) && metti(o, R, o.geometry, [0, o.geometry.index.count])) fumi.push(o) } yield }
  for (const { m, Q } of per.values()) { const aria = fumoso(m), g = yield* salda(Q, O), o = new THREE.Mesh(g, m.material); if (aria) g.boundingSphere.radius += 9 /* il pennacchio esce dal camino */; o.name = 'krampus-fusi'; o.position.copy(O); o.renderOrder = aria ? m.renderOrder : POI + 0.95; o.receiveShadow = m.receiveShadow; if (Object.hasOwn(m, 'onBeforeRender')) o.onBeforeRender = m.onBeforeRender; o.visible = false; o.raycast = () => {}; o.userData = { breccia: true, senzaUrto: true, fino: true, mio: true, aria }; out.push(o); yield }
  return { L: out, /** I fumi delle case si spengono coi loro strati: `visible` lo comanda già fabbrica.js. */ spegni: (via) => { for (const o of fumi) via ? o.layers.disableAll() : o.layers.set(0) } }
}
const DRITTA = new THREE.Matrix4()
/** Oltre centocinquanta metri: tutto il villaggio in un disegno solo, senza ombra né vetri. */
export function* intero(pezzi) {
  const O = pezzi[0].R.position.clone(), Q = []; for (const { R, magre } of pezzi) { R.updateMatrix(); for (const [g, T] of magre.remote) if (T.length) Q.push([R, { attributes: g.attributes, index: { array: T } }, [0, T.length]]) } if (!Q.length) return null
  const m = new THREE.Mesh(yield* salda(Q, O), pezzi[0].magre.veste()[1]); m.name = 'krampus-intero'; m.position.copy(O); m.receiveShadow = true; m.visible = false; m.raycast = () => {}; m.userData = { breccia: true, senzaUrto: true, fino: true, mio: true }; return m
}
/** Da qui la copia fusa più leggera; e da qui niente ombra, vetri e veli di neve smossa: sono sotto il punto. */
const REMOTA = 115
export const NIENTE = 150
/** Chi guarda: la camera, che il villaggio passa a ogni controllo. L'ombra di un paese tutto alle spalle non cade nell'immagine: nessun disegno. Si decide a ogni quadro, girandosi c'è già. */
export const VISTA = { occhio: null }
export function davanti(b, largo = 25) { const c = VISTA.occhio; if (!c) return true; const e = c.matrixWorld.elements, dx = -e[8], dy = -e[9], dz = -e[10]; return Math.max(dx * (b.min.x - largo - e[12]), dx * (b.max.x + largo - e[12])) + Math.max(dy * (b.min.y - largo - e[13]), dy * (b.max.y - e[13])) + Math.max(dz * (b.min.z - largo - e[14]), dz * (b.max.z + largo - e[14])) > 0 }
/** Fonde le case di un posto in una maglia sola, con le stesse tinte: { m, box }. `pezzi`: [{ R, magre }]; un po' per volta. */
export function* fuso(pezzi) {
  const Q = []; for (const { R, magre } of pezzi) for (const [h, , B] of magre.fondi()) if (B[1]) Q.push([R, h, B, [0, 0]]) /* il guscio va bene già da trenta metri: gli mancano solo i triangoli che da fuori non si vedono */; if (!Q.length) return null
  // in fondo, la copia per chi sta oltre cento metri: maglie coi loro punti
  let tc = 0; for (const { R, magre } of pezzi) for (const [g, T] of magre.remote) if (T.length) { Q.push([R, { attributes: g.attributes, index: { array: T } }, [0, 0], [0, 0], [0, T.length]]); tc += T.length }
  const nomi = Object.keys(Q[0][1].attributes), usati = []; let n = 0, t = 0, tb = 0
  for (const [, h, ...VV] of Q) { const I = h.index.array, u = new Map(); for (const [da, q] of VV) for (let i = da; i < da + q; i++) if (!u.has(I[i])) u.set(I[i], n++); usati.push(u); t += VV[0][1]; tb += VV[1][1]; yield }
  const O = Q[0][0].position.clone(), T = new Uint32Array(t + tb + tc), passo = (a) => a.data?.stride ?? a.itemSize, capo = new Map(nomi.map((k) => [Q[0][1].attributes[k].data ?? k, k])), blocchi = [...capo.values()] /* strato e ombra negli angoli stanno intrecciati: il blocco si copia intero, una volta */, A = Object.fromEntries(blocchi.map((k) => { const a = Q[0][1].attributes[k]; return [k, new a.array.constructor(n * passo(a))] })), D = new THREE.Vector3(), box = new THREE.Box3(); let j = 0, jb = t, jc = t + tb
  for (const [k, [R, h, [da, q], [db, qb], tre]] of Q.entries()) {
    const I = h.index.array, u = usati[k], c = Math.cos(R.rotation.y), s = Math.sin(R.rotation.y); for (let i = da; i < da + q; i++) T[j++] = u.get(I[i]); for (let i = db; i < db + qb; i++) T[jb++] = u.get(I[i]); if (tre) for (let i = 0; i < tre[1]; i++) T[jc++] = u.get(I[i])
    for (const a of blocchi) { const X = h.attributes[a].array, w = passo(h.attributes[a]), Y = A[a]; for (const [v, o] of u) for (let e = 0; e < w; e++) Y[o * w + e] = X[v * w + e] }
    for (const o of u.values()) { const P = A.position, N = A.normal, w = h.attributes.normal.itemSize, x = P[o * 3], z = P[o * 3 + 2], nx = N[o * w], nz = N[o * w + 2], giro = N.BYTES_PER_ELEMENT < 4 ? Math.round : (v) => v; P[o * 3] = c * x + s * z + R.position.x - O.x; P[o * 3 + 1] += R.position.y - O.y; P[o * 3 + 2] = c * z - s * x + R.position.z - O.z; const fuori = giro === Math.round ? Math.max(1, Math.hypot(nx, N[o * w + 1], nz) / (2 ** (8 * N.BYTES_PER_ELEMENT - 1) - 1)) : 1 /* le normali non sono lunghe uno: girate uscirebbero dalla scala */; N[o * w] = giro((c * nx + s * nz) / fuori); N[o * w + 1] = giro(N[o * w + 1] / fuori); N[o * w + 2] = giro((c * nz - s * nx) / fuori); box.expandByPoint(D.set(P[o * 3], P[o * 3 + 1], P[o * 3 + 2])) } yield
  }
  const g = new THREE.BufferGeometry(); const misti = new Map(); for (const a of nomi) { const { itemSize, normalized, gpuType, data, offset } = Q[0][1].attributes[a]; if (data && !misti.has(data)) misti.set(data, new THREE.InterleavedBuffer(A[capo.get(data)], data.stride)); const b = data ? new THREE.InterleavedBufferAttribute(misti.get(data), itemSize, offset, normalized) : new THREE.BufferAttribute(A[a], itemSize, normalized); if (gpuType) b.gpuType = gpuType; g.setAttribute(a, b) } g.setIndex(new THREE.BufferAttribute(T, 1)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); const go = g.clone(); for (const a of nomi) go.setAttribute(a, g.attributes[a]); go.setIndex(g.index) // stessi punti, altro tratto di triangoli
  const m = new THREE.Mesh(g, pezzi[0].magre.veste()[1]); m.name = 'krampus-fuso'; m.position.copy(O); m.renderOrder = POI + 0.9; m.castShadow = false; m.receiveShadow = true; m.visible = false; m.raycast = () => {}; m.userData = { breccia: true, senzaUrto: true, fino: true, mio: true }; const o = ombraSola(go, () => (m.remoto ? [t + tb, tc] : [0, t])); m.add(o); g.setDrawRange(0, t)
  const dove = box.clone().translate(O); let acceso = true; Object.defineProperty(o, 'visible', { get: () => acceso && davanti(dove), set(v) { acceso = v } })
  return { m, /** da quanto lontano si guarda */ da: (d) => { m.remoto = d > REMOTA - (m.remoto ? 4 : 0); o.visible = d < NIENTE; if (m.remoto) g.setDrawRange(t + tb, tc); else g.setDrawRange(0, t) }, box: dove, triangoli: t / 3, remoti: tc / 3 }
}
