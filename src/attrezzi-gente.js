// Sci, tavole, bastoni e scarponi per tutti gli altri: chi scia intorno, chi li porta in spalla o sullo zaino, le rastrelliere e gli sci piantati.
// Gli stessi disegni e le stesse misure di chi gioca, più leggeri. Un foglio solo per tutti i disegni e un materiale solo.
//   attrezzo('laguna')                              → un paio di sci pronti da mettere dove si vuole (soletta contro soletta, con i bastoni se `bastoni`)
//   attrezzo('t-cresta', { livello: 'lontano', colori: { fianco, c1, c2 } })   → una tavola, più leggera, coi suoi colori
//   scarponi('s-brace') / scarponi('m-duna')        → un paio di scarponi in piedi
//   sceltaGente(n)                                  → che cosa usa la persona numero n (sempre uguale)
//   posati([{ id, m, livello }])                    → tanti attrezzi fermi in una maglia sola (rastrelliere)
import { qualita } from './qualita.js'
import { ordinaAttacchi } from './ordine-attacchi.js'
import { registraGente } from './registro-gente.js'
import { ganasce, fasce } from './agganci-sagome.js'
import * as THREE from 'three'
import { COSA, formaInScala, taglio, unite } from './attrezzi-forme.js'
import { SCI, TAVOLE, foglioAttrezzo, formaSci, formaTavola } from './attrezzi-grafiche.js'
import { materiaAttrezzi } from './attrezzi-materia.js'
import { SOTTOPIEDE, attaccoTavola, geometriaAttrezzo, geometriaBastone } from './attacchi.js'
import { stringiAttacco } from './attacco-morbido-pista.js'
import { SUOLA_SCI, DA_SCI, DA_TAVOLA, geometriaScarpone } from './scarponi.js'

export const DISEGNI = { sci: Object.keys(SCI), tavole: Object.keys(TAVOLE), scarponi: Object.keys(DA_SCI), morbidi: Object.keys(DA_TAVOLA) }
// i disegni girano: vicini di fila (n, n+1) e altri sciatori (che contano di cinque in cinque) li hanno sempre diversi
const uno = (l, n, s) => l[(Math.floor(n / 5) + (n % 5) * s) % l.length], eTavola = (id) => id.startsWith('t-')
/** Che cosa usa la persona numero n. Gli sci da bambino restano ai bambini. */
export function sceltaGente(n, bimbo = false) {
  if (bimbo) return { sci: DISEGNI.sci.find((k) => SCI[k].forma === 'bimbo') ?? 'cresta', tavola: DISEGNI.tavole.find((k) => TAVOLE[k].forma === 'bimba') ?? 't-cresta', scarponi: 's-folletto', morbidi: uno(DISEGNI.morbidi, n, 2) }
  return { sci: uno(DISEGNI.sci.filter((k) => SCI[k].forma !== 'bimbo'), n, 2), tavola: uno(DISEGNI.tavole.filter((k) => TAVOLE[k].forma !== 'bimba'), n, 5), scarponi: uno(DISEGNI.scarponi.filter((k) => k !== 's-folletto'), n + 1, 3), morbidi: uno(DISEGNI.morbidi, n + 3, 2) }
}

// ───────── Il foglio: 1024×512, due colonne. Ogni riga ha sopra il dorso e sotto la soletta, con la punta a destra
export const FOGLIO = [1024, 512]
const RIGA = { sci: [44, 26], tavola: [72, 42] }
/** Dove sta un disegno: x, y, largo, alto del dorso, alto della soletta (in punti del foglio). */
export function cella(id) {
  const t = eTavola(id), i = Math.max(0, (t ? DISEGNI.tavole : DISEGNI.sci).indexOf(id)), [h, d] = t ? RIGA.tavola : RIGA.sci
  return { x: (i % 2) * 512, y: (t ? 5 * RIGA.sci[0] : 0) + (i >> 1) * h, w: 512, d, s: h - d }
}
/** Il punto del foglio: per il lungo (0 coda, 1 punta), di traverso (0..1), dorso o soletta. In punti, dall'alto. */
export const suFoglio = (c, lungo, traverso, soletta = false) => [c.x + 1.5 + lungo * (c.w - 3), soletta ? c.y + c.d + 1 + traverso * (c.s - 2) : c.y + 1 + traverso * (c.d - 2)]
/** Disegna tutto in una tela, a partire da (x0, y0); respira fra un disegno e l'altro. */
export async function riempiFoglio(x, x0 = 0, y0 = 0, scala = 1) {
  let t0 = performance.now()
  for (const id of [...DISEGNI.sci, ...DISEGNI.tavole]) {
    const c = cella(id), f = foglioAttrezzo(id, (eTavola(id) ? 384 : 640) * scala), k = f.image; x.save(); x.imageSmoothingQuality = 'high'
    for (const [parte, y, h] of [[0, c.y, c.d], [1, c.y + c.d, c.s]]) { x.save(); x.translate(x0 + (c.x + c.w) * scala, y0 + y * scala); x.fillStyle = '#17191d'; x.fillRect(-c.w * scala, 0, c.w * scala, h * scala); x.rotate(Math.PI / 2); x.scale(1, 1); x.drawImage(k, parte * k.width / 2, 0, k.width / 2, k.height, 0, 0, h * scala, c.w * scala); x.restore() }
    x.restore(); f.dispose(); if (performance.now() - t0 > 6) { await new Promise((r) => setTimeout(r, 0)); t0 = performance.now() }
  }
}
let materia = null
/** Il materiale di tutti gli attrezzi degli altri: uno solo. */
export function materiaGente() {
  if (materia) return materia; const k = document.createElement('canvas'), S = 2, x = k.getContext('2d'); k.width = FOGLIO[0] * S; k.height = FOGLIO[1] * S; x.fillStyle = '#8c939b'; x.fillRect(0, 0, k.width, k.height); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  materia = materiaAttrezzi(t, { neve: 0.16, consumo: 0.7 })
  // Il foglio della folla è opaco. geometriaPaio rimuove le facce di stampa.
  // Escludere discard permette alla GPU di saltare i frammenti già coperti.
  materia.defines.ATTREZZI_OPACHI = 1
  materia.userData.pronta = document.fonts.load('italic 700 40px "Barlow Condensed"').catch(() => {}).then(() => riempiFoglio(x, 0, 0, S)).then(() => (t.needsUpdate = true)); return materia
}

// ───────── Le forme leggere: facce a quattro angoli, punta verso +z, soletta a quota zero sotto il centro dello scarpone
const STAZIONI = [[-1, -0.985, -0.95, -0.86, -0.6, -0.3, 0, 0.25, 0.5, 0.7, 0.82, 0.9, 0.96, 0.99, 1], [-1, -0.95, -0.7, 0, 0.55, 0.82, 0.93, 1], [-1, -0.8, 0, 0.75, 1]]
const STAZIONI_T = [[-1, -0.985, -0.94, -0.85, -0.72, -0.4, 0, 0.4, 0.72, 0.85, 0.94, 0.985, 1], [-1, -0.95, -0.78, 0, 0.78, 0.95, 1]]
/** Le facce di uno sci o di una tavola: [quattro punti, che cos'è (COSA), quattro punti del foglio o null, quota sulla sezione]. fine: 0 vicino, 1, 2 lontano. */
export function facce(F, fine, tavola = false, stretto = 1) {
  // Mantieni il piano di appoggio fra i piedi anche sulle tavole corte con rocker.
  const stazioni = tavola && fine === 2 ? [-1, -.95, -.8, -.30/F.dietro, .30/F.avanti, .8, .95, 1] : (tavola ? STAZIONI_T : STAZIONI)[fine]
  const S = stazioni.map((u) => { const z = u * (u > 0 ? F.avanti : F.dietro), q = taglio(F, -z), y = q.y + (fine < 2 ? F.ponte * Math.max(0, 1 - (z / F.tocca[z > 0 ? 0 : 1]) ** 2) * 0.35 : 0); return { z, w: q.w * stretto, y, h: q.h, a: y + q.sp, l: (z + F.dietro) / (F.avanti + F.dietro) } })
  const o = [], Wm = Math.max(...F.larghi) / 2 / 0.965, T = (x) => 0.5 - x / Wm / 2, b = tavola ? 0.004 : 0.007
  for (let i = 0; i + 1 < S.length; i++) {
    const p = S[i], n = S[i + 1], xp = Math.max(p.w - b, p.w * 0.6), xn = Math.max(n.w - b, n.w * 0.6), B = (s, x, y) => [x, y, s.z], g = (x0, x1) => [[p.l, T(x0)], [p.l, T(-x0)], [n.l, T(-x1)], [n.l, T(x1)]]
    if (F.rondine && fine < 2 && (p.h > 0 || n.h > 0)) { // la coda a rondine: due metà col taglio in mezzo
      const d = (a, b, q, r) => { o.push([[B(p, a, p.a), B(p, b, p.a), B(n, r, n.a), B(n, q, n.a)], COSA.grafica, [[p.l, T(a)], [p.l, T(b)], [n.l, T(r)], [n.l, T(q)]], 0.3], [[B(p, b, p.y), B(p, a, p.y), B(n, q, n.y), B(n, r, n.y)], COSA.soletta, [[p.l, T(-b)], [p.l, T(-a)], [n.l, T(-q)], [n.l, T(-r)]], 0]) }
      d(xp, p.h, xn, n.h); d(-p.h, -xp, -n.h, -xn)
    } else if (fine < 2) o.push([[B(p, xp, p.a), B(p, -xp, p.a), B(n, -xn, n.a), B(n, xn, n.a)], COSA.grafica, g(xp, xn), 0.3]) // dorso
    if (fine < 2) {
      for (const s of [1, -1]) { // smusso che prende la luce, e fianco con la lamina
        const q = [B(p, s * p.w, p.a - 0.0035), B(p, s * xp, p.a), B(n, s * xn, n.a), B(n, s * n.w, n.a - 0.0035)], u = [[p.l, T(s * p.w)], [p.l, T(s * xp)], [n.l, T(s * xn)], [n.l, T(s * n.w)]], f = [B(p, s * p.w, p.y), B(p, s * p.w, p.a - 0.0035), B(n, s * n.w, n.a - 0.0035), B(n, s * n.w, n.y)]
        o.push([s > 0 ? q : [q[1], q[0], q[3], q[2]], COSA.grafica, s > 0 ? u : [u[1], u[0], u[3], u[2]], 0.98], [s > 0 ? f : [f[1], f[0], f[3], f[2]], COSA.fianco, null, 0.5])
      }
    } else {
      // Di taglio, a dorso e soletta quasi invisibili, serve la parete fra i due.
      if (tavola) for (const lato of [1, -1]) {
        const x0 = lato*p.w, x1 = lato*n.w
        const fianco = [B(p,x0,p.y), B(p,x0,p.a), B(n,x1,n.a), B(n,x1,n.y)]
        o.push([lato > 0 ? fianco : fianco.reverse(), COSA.fianco, null, .5])
      }
      o.push([[B(p, p.w, p.a), B(p, -p.w, p.a), B(n, -n.w, n.a), B(n, n.w, n.a)], COSA.grafica, g(p.w, n.w), 0.3])
    }
    if (!(F.rondine && fine < 2 && (p.h > 0 || n.h > 0))) o.push([[B(p, -p.w, p.y), B(p, p.w, p.y), B(n, n.w, n.y), B(n, -n.w, n.y)], COSA.soletta, [[p.l, T(p.w)], [p.l, T(-p.w)], [n.l, T(-n.w)], [n.l, T(n.w)]], 0]) // la soletta si legge da sotto
  }
  if (fine < 2 || tavola) for (const [s, v] of [[S[0], -1], [S.at(-1), 1]]) {
    const q = [[s.w, s.y, s.z], [-s.w, s.y, s.z], [-s.w, s.a, s.z], [s.w, s.a, s.z]]
    const coda = fine === 2 ? q : [q[1], q[0], q[3], q[2]]
    o.push([v < 0 ? coda : q.slice().reverse(), COSA.fianco, null, 0.5])
  }
  return o
}
/** Un blocco che si stringe in cima e davanti: puntale e talloniera. */
const blocco = (z0, z1, w0, w1, y0, h0, h1, stringe = 0.8) => {
  const P = [[w0, y0, z0], [-w0, y0, z0], [-w1, y0, z1], [w1, y0, z1], [w0 * stringe, h0, z0], [-w0 * stringe, h0, z0], [-w1 * stringe, h1, z1], [w1 * stringe, h1, z1]], f = (a, b, c, d) => [P[a], P[b], P[c], P[d]]
  return [f(4, 5, 6, 7), f(0, 4, 7, 3), f(1, 2, 6, 5), f(3, 7, 6, 2), f(0, 1, 5, 4)]
}
/** L'attacco da sci: puntale, talloniera con la leva, piastra. Il piede è lungo da −0,16 a 0,16 e la sua suola sta a `alto`. Colore 1 o 2. */
export function attacco(F, fine, alto = 0.05, calzato = false) {
  const o = [], di = (q, c) => q.forEach((f) => o.push([f, COSA.plastica, null, c]))
  if (fine > 1) return o
  ganasce(di, blocco, F, fine, alto, calzato)
  return o
}
/** Quanto è girato e dove sta ogni piede sulla tavola (metà passo). */
export const PIEDI_TAVOLA = 0.27
export const angoloPiede = (lato) => Math.PI / 2 - lato * 0.2
/** Altezza effettiva del battistrada rigido della gente. I tamponi della tavola
 * stanno 2 mm sotto il riferimento dello scarpone morbido di attacchi.js,
 * la gomma sotto la punta dell'attacco da salita è ribassata di 1,5 mm. */
export function pianoSuola(id) {
  if (eTavola(id)) return formaTavola(id).alto * 1.03 + SOTTOPIEDE - 0.002
  return SUOLA_SCI - (formaSci(id).attacco === 'alpinismo' ? 0.0015 : 0)
}
/** L'attacco da tavola leggero: base sotto la suola (che sta a `alto`), spoiler, cavigliera e puntale. */
export function attaccoMorbido(F, fine, z, gira, alto = F.alto + 0.018, chiuso = false) {
  if (fine > 2) return []
  const c = Math.cos(gira), s = Math.sin(gira), o = [], di = (q, k) => q.forEach((f) => o.push([f.map(([a, b, d]) => [a * c + d * s, b, z - a * s + d * c]), COSA.plastica, null, k]))
  fasce(di, blocco, F, fine, alto, chiuso)
  return o
}

/** I colori dei pezzi per chi li porta: 'sci' e 'tavola' (0 disegno, 1 fianco, 2 e 3 attacco), 'bastone' (0 asta), 'scarpa' (da sci: 0 guscio, 1 suola e fascia, 2 gambale, 3 leve, 4 ganci; da tavola: 5 tela, 6 imbottitura, 7 pelle, 8 lacci, 9 suola). */
export function coloriGente(A, che, k) {
  if (che === 'scarpa') { if (k < 5) { const D = DA_SCI[A.scarponi]; return [D.guscio, D.scuro, D.gambale, D.leva, 0xc4cad0][k] } const D = DA_TAVOLA[A.morbidi]; return [D.tela, D.imbottito, D.pelle, D.lacci ?? D.rotella[0], D.suola][k - 5] }
  if (che === 'bastone') return SCI[A.sci].asta; const D = che === 'sci' ? SCI[A.sci] : TAVOLE[A.tavola]; return [0xffffff, D.fianco, D.c1, D.c2][k]
}

const FATTE = new Map(), c0 = new THREE.Color()
/** Da facce a geometria con gli attributi di materiaAttrezzi. */
function cuci(ff, id, colori) {
  const P = [], N = [], U = [], C = [], T = [], I = [], c = cella(id), tinta = { [COSA.fianco]: [colori.fianco], [COSA.plastica]: [0, colori.c1, colori.c2] }, v = [0, 0, 0]
  for (const [q, cosa, u, k] of ff) {
    const a = P.length / 3, [p0, p1, p2, p3] = q, e = p1.map((x, i) => x - p0[i]), f = p3.map((x, i) => x - p0[i]); v[0] = e[1] * f[2] - e[2] * f[1]; v[1] = e[2] * f[0] - e[0] * f[2]; v[2] = e[0] * f[1] - e[1] * f[0]; let l = Math.hypot(...v); if (l < 1e-12) { const g = p2.map((x, i) => x - p0[i]); v[0] = e[1] * g[2] - e[2] * g[1]; v[1] = e[2] * g[0] - e[0] * g[2]; v[2] = e[0] * g[1] - e[1] * g[0]; l = Math.hypot(...v) || 1 }
    c0.set(cosa === COSA.plastica ? tinta[cosa][k] : tinta[cosa]?.[0] ?? 0xffffff)
    for (const [i, p] of q.entries()) { P.push(...p); N.push(v[0] / l, v[1] / l, v[2] / l); const [x, y] = u ? suFoglio(c, u[i][0], u[i][1], cosa === COSA.soletta) : [0, 0]; U.push(x / FOGLIO[0], 1 - y / FOGLIO[1]); C.push(c0.r, c0.g, c0.b); T.push(cosa, cosa === COSA.plastica ? 0.5 : k) }
    I.push(a, a + 1, a + 2, a, a + 2, a + 3)
  }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3], ['strato', T, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(I); return g
}
// Lo scarpone del giocatore è inclinato. Quello della folla è piano.
// Si raddrizzano insieme piastra e righe di gomma, prima di registrare
// le ganasce, anche per gli sci che verranno lasciati a terra.
function adattaPiastra(g, salita) {
  const { position:p, normal:n, strato:t } = g.attributes
  const c=Math.cos(.052), s=Math.sin(.052)
  for(let i=0;i<p.count;i++){
    if(t.getY(i)<7)continue
    const z=p.getZ(i), y=p.getY(i), materiale=t.getX(i)
    if(salita){
      if(z>=-.139 && z<=-.117 && y>.047 && y<.057 &&
          [COSA.plastica,COSA.gomma].includes(materiale)) p.setY(i,y-.00192)
    }else if(materiale===COSA.gomma && z>-.186 && z<-.176 && y>.075 && y<.077){
      // I due tamponi elastici si comprimono contro i risalti.
      p.setY(i,y+.0018)
    }else if(materiale===COSA.gomma && z>.147 && z<.161 && y>.086 && y<.089){
      p.setY(i,y+.0006)
    }else if(Math.abs(p.getX(i))<.032 && z>-.179 && z<-.137 && y>.049 && y<.059 &&
        (materiale===COSA.metallo || (materiale===COSA.plastica && y>.055))){
      const a=y-.05428, b=z+.158, ny=n.getY(i), nz=n.getZ(i)
      p.setY(i,SUOLA_SCI-.00316+a*c+b*s)
      p.setZ(i,-.158+b*c-a*s)
      n.setY(i,ny*c+nz*s)
      n.setZ(i,nz*c-ny*s)
    }
  }
}

/** Lo scarpone è uscito: talloniera ribaltata e bracci dello ski-stopper giù nella neve. È la forma «aperto» di attacchi.js, fissata nella maglia. */
function apri(g) {
  const p = g.attributes.position, n = g.attributes.normal, m = g.morphAttributes.position?.[2]; if (!m) return
  const mossi = new Set(); for (let i = 0; i < p.count; i++) { const x = m.getX(i), y = m.getY(i), z = m.getZ(i); if (Math.abs(x) + Math.abs(y) + Math.abs(z) > 1e-5) { mossi.add(i); p.setXYZ(i, p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z) } }
  const c = pulita(g); c.setAttribute('normal', n.clone()); c.computeVertexNormals(); const v = c.attributes.normal; for (const i of mossi) n.setXYZ(i, v.getX(i), v.getY(i), v.getZ(i))
}

/** La geometria piena (attacchi.js) coi punti del foglio comune: gira la punta verso +z e, se si vuole, cambia i colori. */
function piena(id, livello, colori, registro, suPersona, aperto = false) {
  const D = (eTavola(id) ? TAVOLE : SCI)[id], g = geometriaAttrezzo(id, livello, suPersona), c = cella(id), U = g.attributes.uv, T = g.attributes.strato, C = g.attributes.color
  if (!livello && !eTavola(id)) adattaPiastra(g, formaSci(id).attacco === 'alpinismo')
  if (registro) registraGente(g, registro)
  if (aperto) apri(g)
  g.morphAttributes = {}
  const cambi = ['fianco', 'c1', 'c2'].filter((k) => colori[k] !== D[k]).map((k) => [new THREE.Color(D[k]), new THREE.Color(colori[k])])
  for (let i = 0; i < U.count; i++) {
    const k = T.getX(i); if (k === COSA.grafica || k === COSA.soletta) { const s = k === COSA.soletta, [x, y] = suFoglio(c, U.getY(i), s ? (U.getX(i) - 0.5) * 2 : U.getX(i) * 2, s); U.setXY(i, x / FOGLIO[0], 1 - y / FOGLIO[1]) }
    for (const [da, a] of cambi) if (Math.abs(C.getX(i) - da.r) + Math.abs(C.getY(i) - da.g) + Math.abs(C.getZ(i) - da.b) < 0.004) C.setXYZ(i, a.r, a.g, a.b)
  }
  return g.rotateY(Math.PI)
}
// Il primo piano Ultra condivide lo stampo del giocatore. La chiave
// distingue gli stampi anche quando si cambia qualità dalla cartina.
const primoPiano = livello => livello === 'vicino' && qualita.ora.finezza >= 2
const LIVELLI = { compatto: -2, trasporto: -1, calzato: -1, vicino: -1, medio: 0, lontano: 1, puntino: 2 }
/** La geometria di uno sci solo o di una tavola, punta verso +z. livello: 'vicino' (tutti i particolari), 'calzato' (gli stessi pezzi ai piedi, con meno facce), 'compatto' (stesso stampo alleggerito), 'medio' (circa 230 triangoli), 'lontano', 'puntino'. Non si modifica: è in comune. */
export function geometriaGente(id, livello = 'medio', colori = {}, calzato = false) {
  return costruisciAttrezzo(id, livello, colori, calzato, false)
}

/** L'istanza del corpo in pista applica già la scala della persona. */
export function geometriaPista(id, livello) {
  return costruisciAttrezzo(id, livello, {}, true, true)
}
/** Lo sci rimasto senza piede: gli stessi pezzi di geometriaPista, con l'attacco scattato. Cambiano solo posizioni e normali. */
export function geometriaPersa(id, livello) {
  return costruisciAttrezzo(id, livello, {}, true, true, true)
}

function costruisciAttrezzo(id, livello, colori, calzato, suPersona, aperto = false) {
  const chiuso = aperto && costruisciAttrezzo(id, livello, colori, calzato, suPersona)
  // Gli attrezzi portati conservano l'assetto da trasporto. Quando sono ai piedi,
  // spoiler alzato e attacchi aperti verso le punte anche cambiando distanza.
  const indosso = calzato && (eTavola(id) || livello === 'medio' || livello === 'vicino' || livello === 'calzato')
  const junior = suPersona && SCI[id]?.forma === 'bimbo'
  const t = eTavola(id), D = (t ? TAVOLE : SCI)[id] ?? SCI.cresta, K = { fianco: D.fianco, c1: D.c1, c2: D.c2, ...colori }, base = `${junior ? "junior," : ""}${id},${livello},${Number(primoPiano(livello))},${K.fianco},${K.c1},${K.c2},`, k = base + Number(indosso) + (aperto ? ',aperto' : ''); if (FATTE.has(k)) return FATTE.get(k)
  const F = t ? formaTavola(id) : junior ? formaInScala(formaSci(id)) : formaSci(id), l = LIVELLI[livello] ?? 0
  let g
  if (l < 0) {
    const stampo = primoPiano(livello) ? 0 : -l
    // La tavola indossata mantiene le due chiusure complete, ma la
    // lamina sotto i piedi usa il profilo vicino anche in Ultra.
    g = piena(id, t && indosso ? -l : stampo, K, !t && indosso && F.attacco, junior, aperto)
    if (t) g = unite([pulita(g), ...[1, -1].map((s) => {
      const su = pianoSuola(id) - F.alto * 1.03
      const a = attaccoTavola(s, stampo, K.c1, K.c2, F.alto < .01, su)
      a.morphAttributes = {}
      if (indosso) stringiAttacco(a, D.forma === 'bimba', su)
      return pulita(a.rotateY(indosso ? angoloPiede(s) - Math.PI : -Math.PI / 2 + s * 0.2).translate(0, F.alto * 1.03, s * PIEDI_TAVOLA))
    })])
  }
  else g = cuci([...facce(F, l, t), ...(t ? [1, -1].flatMap((s) => attaccoMorbido(F, l, s * PIEDI_TAVOLA, angoloPiede(s), indosso ? pianoSuola(id) : undefined, !indosso)) : attacco(F, l, indosso ? pianoSuola(id) : undefined, indosso))], id, K)
  // Quando lo stesso sci compare a terra e calzato, soltanto posizione
  // e normale cambiano. Indice, disegno e materiali condividono i buffer.
  const gemello = chiuso || !t && livello === 'vicino' && FATTE.get(base + Number(!indosso))
  if (!t && !gemello && primoPiano(livello)) ordinaAttacchi(g)
  if (gemello) {
    g.setIndex(gemello.index)
    for (const nome of ['uv', 'color', 'strato']) g.setAttribute(nome, gemello.attributes[nome])
  }
  g.computeBoundingSphere(); FATTE.set(k, g); return g
}
/** Solo gli attributi che servono, con l'indice. */
function pulita(g) { const o = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv', 'color', 'strato']) o.setAttribute(n, g.attributes[n]); o.setIndex(g.index ?? [...Array(g.attributes.position.count).keys()]); return o }
const spostata = (g, m) => { const o = pulita(g); o.setAttribute('position', g.attributes.position.clone()); o.setAttribute('normal', g.attributes.normal.clone()); return o.applyMatrix4(m) }
const M = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))
/** Quello che si porta: una tavola, oppure i due sci soletta contro soletta (con i bastoni accanto). Punta verso +z, le solette nel piano x = 0. */
export function portata(id, { livello = 'medio', colori, bastoni = false } = {}) {
  // Due sci accostati nel vano usano lo stampo intermedio anche in
  // Ultra. Il dettaglio massimo resta sul singolo sci ai piedi.
  const taglio = !eTavola(id) && livello === 'vicino' ? 'trasporto' : livello
  const k = `portata,${id},${taglio},${Number(primoPiano(taglio))},${JSON.stringify(colori ?? 0)},${bastoni}`
  if (FATTE.has(k)) return FATTE.get(k)
  const g = geometriaGente(id, taglio, colori)
  let o = g
  if (!eTavola(id)) { const p = [spostata(g, M(0.004, 0, 0, 0, 0, -Math.PI / 2)), spostata(g, M(-0.004, 0, 0, 0, 0, Math.PI / 2))]; if (bastoni) { const b = pulita(geometriaBastone(id, livello === 'vicino' ? 1 : 2)); for (const s of [1, -1]) p.push(spostata(b, M(s * 0.03, 0.075, 0.55, Math.PI / 2 + s * 0.012))) } o = unite(p) }
  o.computeBoundingSphere(); FATTE.set(k, o); return o
}
const maglia = (g) => { const o = new THREE.Mesh(g, materiaGente()); o.castShadow = o.receiveShadow = true; o.userData.condivisa = true; return o }
/** Un paio di sci (o una tavola) pronto: si mette, si gira, si attacca a uno zaino. inPiedi: punta in alto, code a quota zero. */
export function attrezzo(id, { livello = 'medio', colori, bastoni = false, inPiedi = false } = {}) {
  const F = eTavola(id) ? formaTavola(id) : formaSci(id), o = maglia(portata(id, { livello, colori, bastoni })); if (!inPiedi) return o
  const G = new THREE.Group(); o.rotation.x = -Math.PI / 2; o.position.y = F.dietro; G.add(o); return G
}
/** Una forma con meno triangoli: i vertici uguali che cadono nello stesso dado di lato `passo` diventano uno. Sostanze e tinte restano separate; `stacca`: di quanti metri si allontanano gli strati, che così sgrossati si mangerebbero a vicenda (quelli di fuori sono fatti dopo). */
function sfoltita(g, passo, stacca = 0) {
  const A = g.attributes, n = A.position.count, dadi = new Map(), di = new Uint32Array(n), nomi = Object.keys(A), somme = nomi.map(() => []), quanti = [], P = A.position, ordine = []
  for (let i = 0; i < n; i++) {
    const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v / passo)).join() + '|' + (A.strato ? A.strato.getX(i) : 0) + '|' + (A.color ? [0, 1, 2].map((c) => A.color.getComponent(i, c).toFixed(2)).join() : '')
    let q = dadi.get(k); if (q === undefined) { dadi.set(k, q = quanti.length); quanti.push(0); ordine.push(i % (n / 2) / n); nomi.forEach((m, a) => { for (let c = 0; c < A[m].itemSize; c++) somme[a].push(0) }) }
    di[i] = q; quanti[q]++; nomi.forEach((m, a) => { const l = A[m].itemSize; for (let c = 0; c < l; c++) somme[a][q * l + c] += A[m].getComponent(i, c) })
  }
  const o = new THREE.BufferGeometry(), I = [], visti = new Set(), J = g.index
  nomi.forEach((m, a) => { const l = A[m].itemSize, v = somme[a].map((x, i) => x / quanti[Math.floor(i / l)]); if (m === 'normal') for (let i = 0; i < v.length; i += 3) { const d = Math.hypot(v[i], v[i + 1], v[i + 2]) || 1; for (let c = 0; c < 3; c++) v[i + c] /= d } o.setAttribute(m, new THREE.Float32BufferAttribute(v, l)) })
  for (let i = 0; i < J.count; i += 3) { const t = [di[J.getX(i)], di[J.getX(i + 1)], di[J.getX(i + 2)]]; if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue; const k = [...t].sort((a, b) => a - b).join(); if (visti.has(k)) continue; visti.add(k); I.push(...t) }
  if (stacca) for (let q = 0, p = o.attributes.position, v = o.attributes.normal; q < p.count; q++) p.setXYZ(q, p.getX(q) + v.getX(q) * stacca * ordine[q], p.getY(q) + v.getY(q) * stacca * ordine[q], p.getZ(q) + v.getZ(q) * stacca * ordine[q])
  o.setIndex(I); return o
}
/** Un paio di scarponi in piedi, uno accanto all'altro, punta verso +z. */
export function geometriaPaio(id, livello = 'medio') {
  const k = `paio,${id},${livello}`; if (FATTE.has(k)) return FATTE.get(k); const l = { vicino: 0, medio: 1 }[livello] ?? 2
  const p = [1, -1].map((s) => { const g = pulita(geometriaScarpone(id, s, l, false)), T = g.attributes.strato, I = [], J = g.index.array ?? g.index; for (let i = 0; i < J.length; i += 3) if (T.getX(J[i]) !== COSA.stampa) I.push(J[i], J[i + 1], J[i + 2]); g.setIndex(I); return spostata(g, M(-s * 0.075, 0, 0, 0, Math.PI - s * 0.09)) }) // la scritta sta su un foglio suo: qui si salta
  const g = l ? sfoltita(unite(p), l > 1 ? 0.017 : 0.0115, l > 1 ? 0.014 : 0) : unite(p); FATTE.set(k, g); return g
}
export const scarponi = (id, livello) => maglia(geometriaPaio(id, livello))
/** Tanti attrezzi fermi in una maglia sola: [{ id, m: Matrix4, livello, colori, coppia }]. */
export function posati(lista) { return maglia(unite(lista.map((q) => spostata(q.coppia ? portata(q.id, q) : geometriaGente(q.id, q.livello, q.colori), q.m)))) }
/** La sagoma senza disegno, coi colori sui vertici: per chi ha già il suo materiale (seggiolini, cabine). Triangoli sciolti. */
export function sagoma(id, fine = 1) {
  const D = SCI[id] ?? TAVOLE[id], F = eTavola(id) ? formaTavola(id) : formaSci(id), P = [], N = [], C = [], t = eTavola(id)
  for (const [q, cosa, , k] of [...facce(F, fine, t), ...(t ? [] : attacco(F, fine))]) { c0.set(cosa === COSA.plastica ? (k === 1 ? D.c1 : D.c2) : cosa === COSA.soletta ? 0x16181c : cosa === COSA.fianco ? D.fianco : (D.c2 ?? D.fianco)); const a = new THREE.Vector3(...q[0]), n = new THREE.Vector3(...q[1]).sub(a).cross(new THREE.Vector3(...q[2]).sub(a)).normalize(); for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i]); N.push(n.x, n.y, n.z); C.push(c0.r, c0.g, c0.b) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g
}

/** In piedi nella neve o contro una rastrelliera: matrice per `posati`. x, y, z = le code; `inclina` (indietro, di lato) in radianti; `giro` 0 = il dorso guarda di lato, π/2 = verso +z. */
export const piantato = (id, x, y, z, { indietro = 0, fianco = 0, giro = Math.PI / 2 } = {}) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-indietro, 0, -fianco)).setPosition(x, y, z)
  .multiply(new THREE.Matrix4().makeRotationY(eTavola(id) ? giro - Math.PI / 2 : giro)).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)).multiply(new THREE.Matrix4().makeTranslation(0, 0, (eTavola(id) ? formaTavola(id) : formaSci(id)).dietro))
/** Gli attrezzi lasciati in fila da gente diversa: chi è il numero `n` ha quasi sempre gli sci, a volte la tavola. */
export const lasciati = (n) => { const G = sceltaGente(n); return n % 6 === 4 ? { id: sceltaGente(Math.floor(n / 6)).tavola, coppia: true, livello: 'lontano' } : { id: G.sci, coppia: true, livello: 'lontano', bastoni: n % 4 === 1 } }
