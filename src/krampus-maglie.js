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
/** L'ultima copia buona per l'ombra: quella dopo sbaglia di sette centimetri, le assi perdono il retro e la casa resta senza ombra. */
const FONDO = 4
/** Quale copia fa l'ombra: quella che sbaglia di un centimetro, che sotto il sole basso non si distingue. */
const OMBRA = 3

/** Prima la forma, poi il colore: ogni parte si disegna una volta senza colore, che non costa quasi niente, e poi si colora solo quello che si vede davvero, dal più vicino in là. L'immagine è la stessa.
 *  `su`: acceso; `sempre`: solo per le prove, anche se la parte ha addosso un altro materiale. */
export const FORME = { su: true, sempre: false, colori: true /* il materiale leggero, qui sotto */, presto: 0.65 /* quanto prima passano le copie leggere: così l'errore è un punto di schermo a 1080 righe, con 1 era poco più di mezzo */ }
const PRIMA = -5, POI = -4 // dopo il cielo (−10), prima di tutto il resto: anche la neve che sta dietro le case non si colora
const sagoma = new THREE.MeshBasicMaterial({ colorWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }) // un pelo più in là: la forma vera ci passa sempre davanti
sagoma.name = 'krampus-sagoma'; sagoma.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float strato;').replace('#include <project_vertex>', '#include <project_vertex>\nif(strato>7.5&&strato<8.5) gl_Position=vec4(2.,2.,2.,1.);') } // i teli si muovono al vento: quelli no
/** La sagoma di una maglia: stessa geometria, sempre quella di adesso. Se la maglia cambia materiale (stanze aperte da un botto, cose bruciate) si fa da parte. */
function forma(m) {
  const o = new THREE.Mesh(m.geometry, sagoma), suoi = coppia(m.material); o.name = 'sagoma'; o.position.copy(m.position); o.quaternion.copy(m.quaternion); o.scale.copy(m.scale); o.renderOrder = PRIMA; o.castShadow = o.receiveShadow = false; o.raycast = () => {}; o.userData = { breccia: true, senzaUrto: true, fino: true, mio: true, sagoma: true }
  Object.defineProperty(o, 'geometry', { get: () => m.geometry, set() {} }); Object.defineProperty(o, 'visible', { get: () => FORME.su && m.visible && (suoi.includes(m.material) || FORME.sempre), set() {} }); return o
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
const coppie = new Map()
/** Il materiale com'è e quello svelto, da uno qualsiasi dei due. */
function coppia(m) {
  let q = coppie.get(m); if (q) return q; const c = m.clone(); c.name = 'krampus-lieve'
  c.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); s.fragmentShader = conPiede(s.fragmentShader) ?? (console.warn('[krampus] la neve al piede è cambiata: resta quella comune'), s.fragmentShader); const f = svelto(s.fragmentShader); if (f) { s.uniforms.uSorteggi = { value: sorteggi() }; s.fragmentShader = f } else console.warn('[krampus] il materiale delle case è cambiato: resta quello di prima') }
  c.customProgramCacheKey = () => m.customProgramCacheKey() + 'lieve'; q = [m, c]; coppie.set(m, q); coppie.set(c, q); return q
}
const piena = (m) => m.userData.tipo === 'muratura' && !m.material.transparent

/** Monta le parti di un pezzo e torna { passo(a, b, chiuso) }: la chiama il villaggio con dove si è, nelle coordinate del pezzo. */
export function* snellisci(R) {
  const L = [], gruppi = [], sagome = [], vesti = new Map(), vesti_ = (m) => { const a = vesti.get(m); if (!a) return; const q = FORME.colori ? a[1] : a[0]; if (m.material !== q && a.includes(m.material)) m.material = q }
  { const o = R.children.find((q) => q.userData.parti && piena(q)); if (o && !coppie.has(o.material)) { const p = new THREE.Mesh(o.geometry, coppia(o.material)[1]); p.receiveShadow = true; let pronto = false; const fine = () => { pronto = true }, limite = performance.now() + 4000; compilaPrima(p).then(fine, fine); while (!pronto && performance.now() < limite) yield } } // il programma nuovo si prepara prima, senza fermare il gioco
  const geo = (g, { T, V, box: b }) => { const h = new THREE.BufferGeometry(); for (const a in g.attributes) h.setAttribute(a, g.attributes[a]); h.setIndex(new THREE.BufferAttribute(T, 1)); h.setDrawRange(...V[0]); h.boundingBox = new THREE.Box3(new THREE.Vector3(b[0], b[1], b[2]), new THREE.Vector3(b[3], b[4], b[5])); h.boundingSphere = h.boundingBox.getBoundingSphere(new THREE.Sphere()); return h }
  const ombra = (m, h, V, i) => { m.onBeforeShadow = () => h.setDrawRange(...V[i(true)]); m.onAfterShadow = () => h.setDrawRange(...V[i(false)]) }
  for (const o of [...R.children]) {
    const { parti, lontana } = o.userData; if (!parti) continue; delete o.userData.parti; delete o.userData.lontana; const g = o.geometry, minuzia = o.userData.gruppo === 1, G = { L: [], m: null }
    for (const [n, q] of parti.entries()) {
      const m = n ? o.clone() : o, h = geo(g, q), V = q.V; m.geometry = h; h.userData = { ...g.userData, vero: V[0][1] } /* chi cammina o sfonda sente solo la forma vera */; if (n) { m.userData = o.userData; R.add(m) }
      const s = { m, h, V, i: 0, minuzia, dentro: q.dentro, B: [q.box[0], q.box[2], q.box[3], q.box[5]] }; if (q.dentro) m.castShadow = false; if (m.castShadow) ombra(m, h, V, (o) => (!o ? s.i : m.children.length ? 0 : Math.min(V.length - 1, FONDO, Math.max(OMBRA, s.i + 1)))); L.push(s); if (!q.dentro) G.L.push(s); if (piena(m)) { if (!minuzia) sagome.push(forma(m)); vesti.set(m, coppia(m.material)); vesti_(m) }
    }
    if (lontana) { const m = o.clone(), h = geo(g, lontana), V = lontana.V; if (piena(o)) { sagome.push(forma(m)); vesti.set(m, coppia(m.material)); vesti_(m) } m.geometry = h; m.userData = { breccia: true, senzaUrto: true }; m.visible = false; G.m = m; G.V = V; G.h = h; G.i = 0; if (m.castShadow) ombra(m, h, V, (o) => (o ? Math.min(V.length - 1, FONDO - INTERA, G.i + 1) : G.i)); R.add(m); gruppi.push(G) } yield
  }
  for (const o of sagome) R.add(o)
  return {
    /** Quanto dista (a, b), nelle coordinate del pezzo, dal riquadro. */
    lontano: (s, a, b) => Math.hypot(Math.max(s.B[0] - a, 0, a - s.B[2]), Math.max(s.B[1] - b, 0, b - s.B[3])),
    /** `chiuso`: chi guarda sta dentro un'altra casa e di qui vede solo quello che passa dalla porta. */
    passo(a, b, chiuso = false) {
      if (vesti.colori !== FORME.colori) { vesti.colori = FORME.colori; for (const m of vesti.keys()) vesti_(m) }
      for (const s of L) {
        const d = this.lontano(s, a, b), D = s.dentro ? DENTRO : DA; if (s.minuzia) s.m.visible = !chiuso && d < (s.dentro ? 6 : MINUZIE) + (s.m.visible ? 1 : 0); else s.m.visible = !s.dentro || (!chiuso && d < BUIO + (s.m.visible ? 2 : 0)); s.d = d; s.m.renderOrder = FORME.su ? POI + Math.min(d, 900) / 1000 : 0; if (!s.m.visible) continue
        let i = 0; for (let j = 0; j < D.length; j++) if (d > D[j] * FORME.presto - (s.i > j ? (1 + j) * FORME.presto : 0)) i = j + 1; if (chiuso) i = Math.max(i, d > 11 ? 4 : 3); i = s.m.children.length ? 0 /* aperta da un botto (breccia.js attacca qui i bordi del buco): le copie leggere il buco non ce l'hanno */ : Math.min(i, s.V.length - 1); if (i !== s.i) { s.i = i; s.h.setDrawRange(...s.V[i]) }
      }
      for (const G of gruppi) { let i = 9; let d = 900; for (const s of G.L) { if (s.i < i) i = s.i; if (s.d < d) d = s.d } G.m.renderOrder = FORME.su ? POI + d / 1000 : 0; const insieme = i >= INTERA; if (insieme && i - INTERA !== G.i) { G.i = i - INTERA; G.h.setDrawRange(...G.V[G.i]) } G.m.visible = insieme; if (insieme) for (const s of G.L) s.m.visible = false }
    },
    conto: () => L.filter((s) => !s.minuzia).map((s) => s.V.map((v) => v[1] / 3)), pezzi: L, gruppi,
  }
}
