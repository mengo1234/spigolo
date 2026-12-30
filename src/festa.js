// L'après-ski: in tre rifugi si fa festa, ognuna a modo suo. Qui sta dove si fa, la musica, le luci e quello che si anima;
// gli arredi e chi c'è stanno in terrazza.js, i corpi in persone.js, i gesti in movimenti.js.
import { sciGrappa } from './sci-grappa.js'
import { rito } from './intenzioni.js'
import { lanterne, guardaSole } from './lanterne.js'
import { accendi } from './lumi.js'
import * as THREE from 'three'
import { aPiombo } from './a-piombo.js'
import { attese } from './folla.js'
import { fumetto, scrivi } from './fumetto.js'
import { Schlager, incidi, battito } from './schlager.js'
import { Persone, Via, eHey, eCoro } from './persone.js'
import { terrazzaAPassi, TEMI } from './terrazza.js'
import { vivo } from './vivo.js'
import { parlata } from './parlata.js'
import { corsaVassoi, GaraDiBallo } from './follie.js'
import { Mobili } from './mobili.js'
import { Brecce } from './breccia.js'
import { Crolli } from './crolli.js'
import { compilaPrima } from './ombre.js'
import { striscione, bandierine } from './striscione.js'
import { drappi } from './bandiere.js'
import { fondi, tinto } from './oggetti.js'
import { tronco } from './scorza.js'
import { berretto } from './legno-tondo.js'
import { LUCE } from './luce.js'

/** Quali rifugi fanno festa. La prima è quella grande, accanto alla cabinovia di partenza. */
const FESTE = [
  // retro: dove sta chi non si sente bene, dietro il muro vero della casa (coordinate del rifugio: lo Stub'n va indietro fino a -15,3)
  { nome: "Ratschingser Stub'n", grande: true, w: 15.5, d: 12.5, retro: [[8.4, -17.4], [-7, -21.5], [-10.6, -12], [13.6, -10.5], [14.5, -14]] },
  { nome: 'Saxnerhütte', w: 10.5, d: 8.5 },
  { nome: 'Kalcheralm', w: 10.5, d: 8.5 },
]
const VISTA = 380, MOSSA = 170, limita01 = (v) => Math.min(1, Math.max(0, v))
/** Un punto del mondo nel sistema della pedana. */
const nelPosto = (q, x, z) => { const c = Math.cos(q.rot), s = Math.sin(q.rot), dx = x - q.x, dz = z - q.z; return [dx * c - dz * s, dx * s + dz * c] }
const FRASI = { prost: ['Prost!'], fame: ['Buoni, i canederli.', 'Noch a Runde?'], male1: ['Ho bevuto troppo.'], male2: ['Un attimo… esco.'], male3: ['Adesso va meglio.'], ciao: ['Se vuoi, c’è posto.', 'Ciao.', 'Servus!'], paura: ['Sparano!', 'State giù!', 'Via, via!'] }
const PERCHE = { prost: 'brinda col suo tavolo', fame: 'sta mangiando', male1: 'ha bevuto troppo', male2: 'ha bevuto troppo', male3: 'ha bevuto troppo', ciao: 'ti sei avvicinato alla terrazza', paura: 'spari alla festa' }
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, frac = (x) => x - Math.floor(x)
const M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), P3 = new THREE.Vector3(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(1, 1, 1), SU = new THREE.Vector3(0, 1, 0), C = new THREE.Color(), EU = new THREE.Euler()

// ───────── Dove
/** Uno spiazzo libero accanto al rifugio: fuori pista, fuori dalle case, quasi in piano, con il davanti come il rifugio. */
function cercaPosto(mondo, c, w, d) {
  const [mezza, da, a] = c.piazzale ?? [10.5, -5, 11], s = Math.sin(c.rot), k = Math.cos(c.rot)
  const casa = (lx, lz) => [c.p[0] + lx * k + lz * s, c.p[1] - lx * s + lz * k]
  const nelRifugio = (x, z) => { const dx = x - c.p[0], dz = z - c.p[1], lx = dx * k - dz * s, lz = dx * s + dz * k; return Math.abs(lx) < mezza + 1 && lz > da - 1 && lz < a + 1 }
  let meglio = null
  const prova = (lx, lz, fatica) => {
    const [x, z] = casa(lx, lz)
    const rot = c.rot, cr = Math.cos(rot), sr = Math.sin(rot)
    let basso = 1e9, alto = -1e9
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 5; j++) {
      const u = (i / 6 - 0.5) * (w + 1), v = (j / 5 - 0.5) * (d + 1), px = x + u * cr + v * sr, pz = z - u * sr + v * cr
      if (mondo.piste.vicina(px, pz).margine > -1.2 || nelRifugio(px, pz) || mondo.paese?.occupato(px, pz)) return
      if (mondo.impianti.some((n) => Math.hypot(n.valle[0] - px, n.valle[1] - pz) < 17 || Math.hypot(n.monte[0] - px, n.monte[1] - pz) < 17 || n.annessi.some((q) => Math.hypot(q.x - px, q.z - pz) < Math.max(q.D.w, q.D.d) / 2 + 1) || n.piloni.some((q) => Math.hypot(q.x - px, q.z - pz) < 3))) return
      const h = mondo.altezza(px, pz); basso = Math.min(basso, h); alto = Math.max(alto, h)
    }
    const voto = Math.hypot(lx, lz) * 0.35 + (alto - basso) * 5 + fatica
    if (alto - basso < 3.6 && (!meglio || voto < meglio.voto)) meglio = { voto, x, z, rot, basso, alto }
  }
  for (let giro = 0; giro <= 12; giro += 1.5) for (let l = -6; l <= 12; l += 2) for (const lato of [-1, 1]) prova(lato * (mezza + w / 2 + 0.5 + giro), l, 0)
  for (let giro = 0; giro <= 12; giro += 2) for (let l = -12; l <= 12; l += 3) prova(l, a + d / 2 + 0.5 + giro, 1.5)
  return meglio && { ...meglio, y: meglio.alto + 0.12 }
}
/** Siamo sul torrente gelato? Lì la superficie sta più su della neve e i piedi ci finirebbero dentro. */
function gelato(mondo, x, z) {
  const P = mondo.paesaggio; if (!P?.greti) return false; const G = P.greti(), i = Math.floor(z / 80), j = Math.floor(x / 80)
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [tx, tz, w] of G.get((i + a) * 4096 + j + b) ?? []) if (Math.hypot(tx - x, tz - z) < w + 1.2) return true
  return false
}
/** La neve che si vede: attorno alle case i piazzali battuti stanno più su del terreno vero, e chi ci sta sopra affonderebbe.
 *  Le maglie lì attorno si proiettano dall'alto su una griglia di mezzo metro nel sistema della pedana; oltre, vale il terreno. */
export function neveVista(...a) { const g = neveVistaAPassi(...a); let k = g.next(); while (!k.done) k = g.next(); return k.value }
/** La stessa, a passi di qualche migliaio di triangoli: attorno a un rifugio ce ne sono centinaia di migliaia. */
export function* neveVistaAPassi(mondo, q, oltre = 12) {
  const passo = .5, nx = Math.ceil((q.w + oltre * 2) / passo) + 1, nz = Math.ceil((q.d + oltre * 2) / passo) + 1, x0 = -(nx - 1) * passo / 2, z0 = -(nz - 1) * passo / 2, c = Math.cos(q.rot), s = Math.sin(q.rot)
  const terra = (u, v) => mondo.altezza(q.x + u * c + v * s, q.z - u * s + v * c) - q.y, H = new Float32Array(nx * nz), T = new Float32Array(nx * nz), A = new Float32Array(nx * nz)
  for (let j = 0; j < nz; j++) { if (j % 8 === 7) yield; for (let i = 0; i < nx; i++) T[j * nx + i] = H[j * nx + i] = A[j * nx + i] = terra(x0 + i * passo, z0 + j * passo) }
  const inv = new THREE.Matrix4().makeRotationY(q.rot).setPosition(q.x, q.y, q.z).invert(), m = new THREE.Matrix4(), palla = new THREE.Sphere(), centro = new THREE.Vector3(q.x, q.y, q.z), R = Math.hypot(nx, nz) * passo / 2
  yield; const tutte = [], vicine = []; let fatti = 0; mondo.scena.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.userData.condivisa && o.geometry.attributes.position && !o.material.transparent) tutte.push(o) }); yield
  let conto = 0; for (const o of tutte) { // le palle che mancano si calcolano a passi: arrivando in paese ne mancano a centinaia, mezzo secondo di fila
    if (conto > 40000) { conto = 0; yield } conto += 60; const g = o.geometry; if (!g.boundingSphere) { if (!g.attributes.position) continue; conto += g.attributes.position.count; g.computeBoundingSphere() }
    o.updateWorldMatrix(true, false); palla.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (palla.radius > 120 || palla.center.distanceTo(centro) > palla.radius + R) continue
    vicine.push(o)
  } yield
  for (const o of vicine) {
    const e = m.multiplyMatrices(inv, o.matrixWorld).elements, p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, V = new Float32Array(9)
    for (let t = 0; t + 2 < n; t += 3) {
      if (++fatti % 4000 === 0) yield
      for (let k = 0; k < 3; k++) { const i = ix ? ix.getX(t + k) : t + k, x = p.getX(i), y = p.getY(i), z = p.getZ(i); V[k * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; V[k * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; V[k * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14] }
      const [ax, ay, az, bx, by, bz, cx, cy, cz] = V, den = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (den > -1e-5 && den < 1e-5) continue
      const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - x0) / passo)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - x0) / passo)), j0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - z0) / passo)), j1 = Math.min(nz - 1, Math.floor((Math.max(az, bz, cz) - z0) / passo))
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = x0 + i * passo, z = z0 + j * passo, a = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / den, b = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / den; if (a < -1e-4 || b < -1e-4 || a + b > 1.0001) continue; const y = a * ay + b * by + (1 - a - b) * cy, k = j * nx + i; if (y > H[k] && y < T[k] + 1.3) H[k] = y; if (y > A[k] && y < T[k] + 16) A[k] = y }
    }
  }
  const legge = (Q) => (u, v) => { const a = (u - x0) / passo, b = (v - z0) / passo, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return terra(u, v); const f = a - i, g = b - j, k = j * nx + i; return (Q[k] * (1 - f) + Q[k + 1] * f) * (1 - g) + (Q[k + nx] * (1 - f) + Q[k + nx + 1] * f) * g }
  const neve = legge(H); neve.cima = legge(A); return neve // cima: la cosa più alta sopra quel punto (i tetti)
}
const matLuce = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), matFilo = new THREE.MeshStandardMaterial({ color: 0x1d2025, roughness: .8 }), matCose = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: THREE.DoubleSide })
// La lampadina: vetro dipinto acceso da dentro (chiaro in mezzo, colore pieno verso il bordo, un riflesso di cielo), portalampada nero. Di giorno non abbaglia, di notte sì
matLuce.onBeforeCompile = (s) => {
  s.uniforms.uGiornoL = LUCE.uGiorno; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNl,vPl; varying float vYl;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvNl=normalMatrix*mat3(instanceMatrix)*normal; vPl=mvPosition.xyz; vYl=position.y;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNl,vPl; varying float vYl; uniform vec4 uGiornoL;')
    .replace('#include <opaque_fragment>', `{ vec3 n=normalize(vNl), v=normalize(-vPl); float f=max(0.,dot(n,v)), su=max(0.,dot(n,normalize(mat3(viewMatrix)*vec3(.3,.9,.25)))); vec3 c=outgoingLight/1.7;
      vec3 vetro=c*mix(.34,.95,pow(f,1.3))+vec3(1.,.93,.80)*smoothstep(.80,1.,f)*.38; vetro*=mix(.92,1.75,uGiornoL.w); vetro+=(pow(su,26.)*.55+pow(1.-f,4.)*.16)*(1.-.8*uGiornoL.w);
      outgoingLight=mix(vetro,vec3(.018,.020,.024)+.05*su*(1.-.8*uGiornoL.w),smoothstep(.0255,.0275,vYl)); }\n#include <opaque_fragment>`)
}
matLuce.customProgramCacheKey = () => 'lampadina'
const LAMPADINA = new THREE.LatheGeometry([[0, -.047], [.013, -.045], [.025, -.036], [.032, -.022], [.0335, -.006], [.029, .010], [.021, .021], [.0165, .026], [.0175, .027], [.0175, .046], [.012, .052], [0, .053]].map(([a, b]) => new THREE.Vector2(a, b)), 14)
const COLORI_LUCE = ['#ff3b30', '#ffd21f', '#35e06a', '#2fa8ff', '#ff4fd0', '#ffffff'].map((c) => new THREE.Color(c).multiplyScalar(1.7)), CALDA = new THREE.Color('#ffd9a0').multiplyScalar(1.5), SCI = ['#d8232a', '#1668d0', '#f2b01e', '#10a37f', '#7b2d8e', '#ff6a1a', '#eef1f4']
/** Fili di lampadine e bandierine fra i pali: una maglia per i fili, una per le lampadine, una per le stoffe. */
function festoni(G, W, D, grande, tranquilla) {
  const filo = [], lembi = [], lampade = [], pali = []
  const X = W / 2 - .2, Z = D / 2 - .2, alto = grande ? 4.4 : 3.35; for (const [x, z] of [[-X, -Z], [X, -Z], [-X, Z], [X, Z]]) pali.push([x, z, alto + (grande ? .9 : .25)])
  const tira = (a, b, pancia, bandierine) => {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(4, Math.round(L / .42)), p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pancia * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L
    for (let i = 0; i < n; i++) { const u = p(i / n), v = p((i + 1) / n), m = p((i + .5) / n), r = .006; for (const [ox, oy, oz] of [[0, r, 0], [-dz * r, 0, dx * r]]) { filo.push(u[0] - ox, u[1] - oy, u[2] - oz, v[0] - ox, v[1] - oy, v[2] - oz, v[0] + ox, v[1] + oy, v[2] + oz, u[0] - ox, u[1] - oy, u[2] - oz, v[0] + ox, v[1] + oy, v[2] + oz, u[0] + ox, u[1] + oy, u[2] + oz) }
      if (bandierine) { C.set(SCI[(i * 3) % 7]); lembi.push({ p: m, d: [dx, dz], c: C.clone() }) } else lampade.push([m[0], m[1] - .045, m[2]]) }
  }
  if (grande) { tira([-X, 4.4, Z], [X, 4.4, Z], .7); tira([-X, 4.4, -Z], [-X, 4.4, Z], .45); tira([X, 4.4, -Z], [X, 4.4, Z], .45); tira([-X, 4.5, -Z], [X, 4.5, Z], .85); tira([X, 4.5, -Z], [-X, 4.5, Z], .85); tira([-X, 3.6, Z], [X, 3.6, Z], .35, true) }
  else { tira([-X, 3.35, Z], [X, 3.35, Z], .4); tira([-X, 3.35, -Z], [-X, 3.35, Z], .35); tira([X, 3.35, -Z], [X, 3.35, Z], .35); if (!tranquilla) { tira([-X, 3.2, -Z], [X, 3.3, Z], .55, true); tira([X, 3.2, -Z], [-X, 3.3, Z], .55, true) } else tira([-X, 3.25, -Z], [X, 3.3, Z], .5) }
  const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(filo, 3)); gf.computeVertexNormals(); const f = new THREE.Mesh(gf, matFilo); G.add(f)
  let stoffe = null; if (lembi.length) G.add(stoffe = bandierine(lembi))
  const luci = new THREE.InstancedMesh(LAMPADINA, matLuce, lampade.length); lampade.forEach((p, i) => { luci.setMatrixAt(i, M4.makeTranslation(...p)); luci.setColorAt(i, tranquilla ? CALDA : COLORI_LUCE[i % 6]) }); luci.frustumCulled = false; G.add(luci)
  // pali di larice con la corteccia, storti ognuno a modo suo, e la neve in testa
  const palo = fondi(pali.flatMap(([x, z, h], i) => [tronco([x, -.05, z], [x + .02 * Math.sin(i * 2.3), h, z], .056, i * 3 + 5, true, 10), tinto(berretto(.056, .06 + .02 * (i % 2), i + 2).translate(x + .02 * Math.sin(i * 2.3), h, z), '#eef3fa')])); palo.userData.urto = true; palo.geometry.setIndex(Array.from({ length: palo.geometry.attributes.position.count }, (_, i) => i)) /* gli appoggi leggono i triangoli dall'indice */; G.add(palo)
  return { luci, n: lampade.length, pali, lampade, stoffe }
}
/** La fisarmonica fra le mani del suonatore: il mantice si apre e si chiude con le mani. */
const LACCA = new THREE.MeshStandardMaterial({ color: 0xa31219, roughness: .22, metalness: .1 }), AVORIO = new THREE.MeshStandardMaterial({ color: 0xf1ece0, roughness: .35 }), PIEGA = [new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: .8 }), new THREE.MeshStandardMaterial({ color: 0x6b0e14, roughness: .7 })], ORO = new THREE.MeshStandardMaterial({ color: 0xc9a14a, roughness: .3, metalness: .9 })
function fisarmonica() {
  const f = new THREE.Group(), mantice = new THREE.Group(), lati = [], pz = (g, m, x, y, z, dove) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; dove.add(o); return o }
  for (let i = 0; i < 15; i++) pz(new THREE.BoxGeometry(.012, i % 2 ? .285 : .325, i % 2 ? .155 : .185), PIEGA[i % 2], (i - 7) * .0125, 0, 0, mantice)
  for (const l of [-1, 1]) { const e = new THREE.Group(); pz(new THREE.BoxGeometry(.075, .37, .20), LACCA, 0, 0, 0, e); pz(new THREE.BoxGeometry(.078, .012, .205), ORO, 0, .15, 0, e); pz(new THREE.BoxGeometry(.078, .012, .205), ORO, 0, -.15, 0, e); if (l < 0) { pz(new THREE.BoxGeometry(.045, .33, .028), AVORIO, -.015, 0, .115, e); for (let k = 0; k < 10; k++) pz(new THREE.BoxGeometry(.030, .015, .020), PIEGA[0], -.022, -.14 + k * .031, .128, e) } else for (let k = 0; k < 18; k++) pz(new THREE.SphereGeometry(.007, 6, 5), AVORIO, .038, -.13 + (k % 6) * .052, -.05 + Math.floor(k / 6) * .05, e); f.add(e); lati.push(e) }
  f.add(mantice); return { f, apri: (w) => { const m = .8 + .75 * w; mantice.scale.x = m; lati.forEach((e, i) => (e.position.x = (i ? 1 : -1) * (.094 * m + .036))) } }
}

// ───────── Una festa
/** A passi: con next(true) si finisce tutto adesso. */
function* monta(festa, q) {
  const { mondo, persone } = festa, suolo = yield* neveVistaAPassi(mondo, q), T = yield* terrazzaAPassi(q.nome, q.w, q.d, suolo), { G, S } = T, W = q.w, D = q.d, tranquilla = q.nome === 'Kalcheralm'
  G.position.set(q.x, q.y, q.z); G.rotation.y = q.rot; G.updateMatrixWorld(true)
  const cr = Math.cos(q.rot), sr = Math.sin(q.rot), mondoDa = (u, v) => [q.x + u * cr + v * sr, q.z - u * sr + v * cr], libero = (u, v, margine = -1) => { const [x, z] = mondoDa(u, v); return mondo.piste.vicina(x, z).margine < margine && !mondo.paese?.occupato(x, z) && Math.abs(suolo(u, v)) < 3.2 }
  yield
  const F = festoni(G, W, D, q.grande, tranquilla), bandiere = drappi((q.grande ? F.pali : F.pali.slice(2, 3)).map(([x, z, h], i) => ({ p: [x + .06, h - .12, z], w: 1.5, h: 1, d: ['tirolo', 'sudtirolo', 'italia', 'tirolo'][i] }))); G.add(bandiere)
  yield
  let telo = null
  yield
  if (S.cosa.insegna) { const [testo, sotto, largo] = S.cosa.insegna, x = W / 2 - .2, y = q.grande ? 5.16 : 3.5; telo = striscione({ testo, sotto: sotto || 'Griaß enk · Benvenuti', largo, pali: [[-x, y, -D / 2 + .2], [x, y, -D / 2 + .2]], tinte: { Kalcheralm: 'verde', Saxnerhütte: 'blu' }[q.nome] ?? 'rosso' }); G.add(telo) }
  // il lato libero dove stanno i bambini, l'angelo di neve e gli sci da infilare: fuori pista e in piano
  const inCasa = (x, z) => { const c = q.casa, [m, da, a] = c?.piazzale ?? [10.5, -5, 11]; if (!c) return false; const k = Math.cos(c.rot), n = Math.sin(c.rot), dx = x - c.p[0], dz = z - c.p[1], lx = dx * k - dz * n, lz = dx * n + dz * k; return Math.abs(lx) < m + .6 && lz > da - 1 && lz < a + .6 }
  const buono = (u, v) => { const [x, z] = mondoDa(u, v); return libero(u, v) && !gelato(mondo, x, z) && !inCasa(x, z) }
  const sgombro = (s, dx, dz) => { for (let a = 1.8; a < 6; a += .6) for (let b = .8; b < 5.8; b += .6) { const [x, z] = mondoDa(s * (W / 2 + a + dx), b + dz); if (mondo.urto?.(x, z)) return false } return true } // niente slittini o panchine in mezzo ai giochi
  yield
  let lato = 0, piuX = 0, piuZ = 0 // prima di fianco, poi davanti (oltre chi passa) o dietro la terrazza
  if (S.fuori) { const posti = []; for (const dx of [0, 2, 4]) for (const dz of [0, 2, -2, 4, -4, -7]) posti.push([dx, dz]); for (const dz of [D / 2 + 5, -D / 2 - 7.5, D / 2 + 8]) for (const dx of [-3, -6, -W / 2 - 3.5, 0, 3]) posti.push([dx, dz])
    cerca: for (const [dx, dz] of posti) for (const s of [1, -1]) if ([1.8, 3.6, 5.8].every((a) => [.8, 3, 5.4].every((b) => buono(s * (W / 2 + a + dx), b + dz))) && sgombro(s, dx, dz)) { lato = s; piuX = dx; piuZ = dz; break cerca } }
  yield
  if (lato && S.fuori) for (const [tipo, fa, fa2, dx, z, giro] of S.fuori) { const x = lato * (W / 2 + dx + piuX), zz = z + piuZ; S.uno(tipo, fa, x, zz, lato * giro, { fa2, y: suolo(x, zz), cose: fa2 === 'neve' ? [['R', 'palla']] : [] }) }
  yield
  if (lato && S.pupazzo) { const x = lato * (W / 2 + S.pupazzo[0] + piuX), z = S.pupazzo[1] + piuZ, y = suolo(x, z), neve = new THREE.MeshStandardMaterial({ color: 0xf1f5fb, roughness: .95 }), nero = PIEGA[0], P = new THREE.Group(); const o = (g, m, a, b, c) => { const k = new THREE.Mesh(g, m); k.position.set(a, b, c); k.castShadow = k.receiveShadow = true; P.add(k) }; o(new THREE.IcosahedronGeometry(.42, 3).scale(1, .86, 1), neve, 0, .30, 0); o(new THREE.IcosahedronGeometry(.29, 3).scale(1, .9, 1), neve, .01, .80, 0); o(new THREE.IcosahedronGeometry(.19, 3), neve, 0, 1.18, .01); for (const u of [-.06, .06]) o(new THREE.SphereGeometry(.018, 8, 6), nero, u, 1.23, .185); o(new THREE.ConeGeometry(.024, .18, 9).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe0701c }), 0, 1.17, .27); for (let k = 0; k < 3; k++) o(new THREE.SphereGeometry(.02, 8, 6), nero, 0, .70 + k * .10, .26 - .012 * k); P.position.set(x, y, z); P.rotation.y = -lato * 1.2; G.add(P); S.ostacoli.push({ x, z, w: .6, d: .6 }) }
  if (S.angelo) for (const s of [-1, 1]) { const x = s * (W / 2 + 2.3), z = S.angelo[1]; if (libero(x, z)) { S.uno('bagnante', 'angelo', x, z, s * .5, { y: suolo(x, z) + .02 }); break } }
  yield
  // chi va e viene sulla neve lungo la pedana, dove il pendio lo permette
  for (const [z, t, o] of [[D / 2 + 2.6, 'sciatore', 0], [D / 2 + 4.4, 'sciatrice', 9]]) { let ok = true; for (let u = -W / 2 - 1; u <= W / 2 + 1; u += 1) ok &&= libero(u, z, -.6); if (!ok) continue; const via = new Via([[-W / 2 - .5, z], [0, z + .15], [W / 2 + .5, z], [W / 2 + .7, z + .9], [0, z + 1.05], [-W / 2 - .7, z + .9]]); S.uno(t, 'cammina', 0, 0, 0, { via, s: o, v: .95 + o * .01, soste: [[W * .6, 3], [W * 1.5, 5]] }) }
  // chi si infila gli sci: seduto sul bordo della pedana, chino sugli scarponi
  for (const f of [-.22, .22, -.36, .36, 0]) { const x = W * f, giu = -suolo(x, D / 2 + .5); if (giu < .28 || !libero(x, D / 2 + .8, -.6)) continue; S.uno('sciatrice', 'siede', x, D / 2 - .16, 0, { fa2: 'scarponi', y: Math.max(-.42, -giu), m: { quota: Math.min(.42, giu), tavolo: .5 } }); break } // dove la neve arriva a filo non c'è bordo su cui sedersi
  // dietro il rifugio, uno che ha alzato troppo il gomito
  yield
  if (S.vassoiSi) corsaVassoi(S, W, suolo, (u, v) => libero(u, v, -.8))
  if (persone.Q.folla) riempi(S, W, D, q, tranquilla ? 0 : q.grande ? persone.Q.folla : persone.Q.folla >> 1)
  // chi arriva dalle piste il casco ce l'ha: in testa, non ai fornelli né nell'acqua
  S.gente.forEach((p, i) => { if (['sciatore', 'sciatrice', 'maestro', 'bambino', 'bambina'].includes(p.tipo) && !p.recita && p.fa !== 'sdraio' && !(p.cose ?? []).some((c) => c[0] === 'T') && (i * 7 + q.nome.length) % 10 < (/^bamb/.test(p.tipo) ? 5 : 3)) { p.cappello = 1; p.casco = true; p.cose = [...p.cose ?? [], ['T', 'casco' + (/^bamb/.test(p.tipo) ? 5 + i % 2 : i % 9 === 4 ? 9 + (i + q.nome.length) % 3 : [0, 7, 1, 8, 2, 3, 4][i % 7])]] } })
  yield
  let male = -1; if (q.grande && q.dietro) { const dx = q.dietro[0] - q.x, dz = q.dietro[1] - q.z, u = dx * cr - dz * sr, v = dx * sr + dz * cr; const yM = (yield* neveVistaAPassi(mondo, { x: q.dietro[0], z: q.dietro[1], y: q.y, rot: q.rot, w: 1, d: 1 }, 1.5))(0, 0); male = S.uno('sciatore', 'male', u, v, q.dietroYaw - q.rot, { y: yM, suolo: () => yM, m: { fase: 0 } }) }
  yield
  // lanterne: una per palo, verso l'interno, e una per tavolo dove il piano è libero e nessuno ci balla
  const appese = F.pali.map(([x, z]) => [x - Math.sign(x) * .16, 2.02, z - Math.sign(z) * .04, .4, 0]); for (const p of S.piani) if (p.y > .7 && p.d >= .5) for (const u of [0, .34, -.34, .62, -.62, .9, -.9]) { const x = p.x + u * Math.cos(p.giro), z = p.z - u * Math.sin(p.giro); if (Math.abs(u) < p.w / 2 - .08 && !S.fermi.some((f) => Math.hypot(f.x - x, f.z - z) < .19) && !S.gente.some((g) => g.sul && Math.hypot(g.x - p.x, g.z - p.z) < 1.3 || g.recita && Math.hypot(g.x - x, g.z - z) < 1)) { appese.push([x, .783, z, p.giro + .3, .783]); break } }
  accendi(G, [...(q.grande ? [[0, 3.5, -D / 2 + 2.6, 2.6, '#ffe0c0', { forza: 1.5, giu: 1 }]] : []), ...appese.filter((p) => p[1] > 1.3).map(([x, y, z]) => [x, y + .1, z, 1.7, '#ffca88', { forza: 1.6, trema: .35 }]), [0, 3.6, 0, 3.4, tranquilla ? '#ffd9a0' : '#ffd0b4', { forza: .75 }]]) // i lumi ai pali e, in mezzo, tutte le lampadine insieme
  yield
  const aloni = lanterne(G, appese, F.lampade, (i) => (tranquilla ? CALDA : COLORI_LUCE[i % 6]))
  yield
  const fisa = S.gente.findIndex((p) => p.fisarmonica), mantice = fisa >= 0 ? fisarmonica() : null; if (mantice) G.add(mantice.f)
  const brindisi = S.gente.map((p, i) => (p.fa === 'brinda' ? i : -1)).filter((i) => i >= 0), dentro = (x, z) => Math.abs(x) <= W / 2 + .02 && Math.abs(z) <= D / 2 + .02
  // dove si poggiano i piedi: pedana, palco, neve; chi balla su un tavolo o su una panca resta su quel piano
  const suoloDi = (x, z, p) => { if (p?.d.suolo && p.rif?.stato === 'festa') return p.d.suolo(x, z, p); if (p?.d.sul || p?.d.fa === 'dj' || p?.d.fa === 'fisa') { if (p.rif?.stato === 'festa' && !p.m.giu) return p.d.y ?? 0 } if (p?.d.fa === 'siede' && p.rif?.stato === 'festa') return p.d.y ?? 0; return dentro(x, z) ? 0 : suolo(x, z) }
  const bolle = new Map(); for (const [k, l] of Object.entries(FRASI)) { const L = []; for (const t of l) { const f = fumetto(t); f.visible = false; f.userData.bocca = 0.42; G.add(f); L.push(f); yield } bolle.set(k, L) }
  const scena = { G, S, telo, stoffe: F.stoffe, aloni, gente: S.gente, luci: F.luci, lampadine: F.n, bolle, battuta: -1, male, tranquilla, coriandoli: q.grande ? coriandoli(G) : null, mantice, sciTavola: null, fermi: null }
  yield
  scena.gruppo = persone.gruppo({
    G, nome: q.nome, gente: S.gente, suolo: suoloDi, ostacoli: S.ostacoli, musica: true, seme: q.nome.length * 7, scene: {
      serve: [...new Set([...S.fermi.filter((f) => !f.via).map((f) => f.tipo), ...(S.sci ? ['sci', 'grappino'] : [])])], // quello che nasce() prenderà dalle vasche
      nasce(g, P) { for (const f of S.quandoNasce) f(g); scena.fermi = g.posate = S.fermi.map((f) => { const h = f.via ? null : P.cose.prendi(f.tipo), m = new THREE.Matrix4().multiplyMatrices(G.matrixWorld, M4.compose(P3.set(f.x, f.y, f.z), Q.setFromEuler(EU.set(f.su ?? 0, f.giro, f.rollio ?? 0, 'YXZ')), S3)); EU.order = 'XYZ'; if (h) P.cose.apparecchia(h, m, f.pieno ?? 1); const e = m.elements; return { h, f, tipo: f.tipo, via: f.via, m, pieno: f.pieno ?? 1, x: e[12], y: e[13], z: e[14] } }); g.smosso = false; g.pedana = { w: W, d: D }; g.piani = S.piani; g.lumi = appese; if (S.sci) scena.sciTavola = { h: P.cose.prendi('sci'), b: S.sci.gente.map(() => P.cose.prendi('grappino')) } },
      muore(g, P) { for (const q of scena.fermi ?? []) if (q.h) P.cose.lascia(q.h); scena.fermi = g.posate = null; if (scena.sciTavola) { P.cose.lascia(scena.sciTavola.h); for (const b of scena.sciTavola.b) if (b) P.cose.lascia(b); scena.sciTavola = null } },
      passo(g, dt, b, P) { festa.regia(q, scena, g, dt, b, P, brindisi, fisa) },
      panico() { festa.grida(scena, 'paura', S.gente[2].x, 2.3, S.gente[2].z, 1.6, Math.random() * 3 | 0) },
    },
  })
  const casa = G.children.find((o) => o.userData.terra?.mobili); if (casa) { q.mobili = casa.userData.terra.mobili; q.casaPedana = casa }
  return scena
}
function coriandoli(G) {
  const N = 260, p = new Float32Array(N * 3).fill(-50), c = new Float32Array(N * 3), v = new Float32Array(N * 3), g = new THREE.PlaneGeometry(.05, .028), o = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .5 }), N)
  for (let i = 0; i < N; i++) o.setColorAt(i, C.set(SCI[i % 7])); o.frustumCulled = false; o.visible = false; G.add(o); void c; return { o, p, v, N, vivi: 0 }
}

export class Festa {
  constructor(mondo) {
    this.mondo = mondo; this.audio = null; this.voce = null; this.musica = new Schlager(); this.prima = 0; this.tace = 0; this.pronta = true; this.terrazze = new Map()
    attese.attiva = true; attese.length = 0; this.persone = mondo.persone = new Persone(mondo); incidi().catch((e) => console.warn('[musica]', e)) // il disco si incide subito: quando si arriva suona già
    this.posti = FESTE.flatMap((f) => {
      const c = mondo.case.find((c) => c.n === f.nome); if (!c) return []
      const q = cercaPosto(mondo, c, f.w, f.d); if (!q) return []
      // il retro del rifugio, per chi non si sente bene
      let dietro = null
      if (f.grande) {
        const [mezza, da] = c.piazzale ?? [10.5, -5, 11], s = Math.sin(c.rot), k = Math.cos(c.rot)
        for (const [lx, lz] of f.retro ?? [[-mezza * 0.55, da - 0.6], [-mezza * 0.55, da - 2.5], [mezza * 0.5, da - 1], [-mezza - 1.5, da]]) {
          const x = c.p[0] + lx * k + lz * s, z = c.p[1] - lx * s + lz * k
          if (mondo.piste.vicina(x, z).margine < -2 && !mondo.paese?.occupato(x, z)) { dietro = [x, z]; break }
        }
      }
      return [{ ...f, ...q, dietro, dietroYaw: c.rot + Math.PI + 0.7, scena: null, casa: c }]
    })
    this.via = [vivo.su('sparo', () => (this.tace = 24)), vivo.su('paura', (e) => { if (e.perche !== 'rapina') this.tace = Math.max(this.tace, 12) })]
    // Piano ci si ferma al bordo; se si arriva forti si entra in mezzo alla festa e si porta via tutto (`sale`). Gli altri che sciano ci girano sempre attorno.
    mondo.festa = this; mondo.mobili = new Mobili(mondo); mondo.brecce = new Brecce(mondo, compilaPrima); mondo.crolli = new Crolli(mondo); this.dentro = null
    const urto = mondo.urto.bind(mondo), altezza = mondo.altezza.bind(mondo)
    mondo.altezza = (x, z) => { const q = this.dentro; if (q && Math.abs(x - q.x) < 14 && Math.abs(z - q.z) < 14) { const [u, v] = nelPosto(q, x, z); const o = this.salendo ? 1 : 0; if (Math.abs(u) < q.w / 2 + 0.55 * o && Math.abs(v) < q.d / 2 + 1.15 * o) return q.y } return altezza(x, z) }
    mondo.urto = (x, z) => {
      if (!mondo.aPiedi) for (const q of this.posti) { // chi cammina tocca le cose vere: calpestio.js
        if (Math.abs(x - q.x) > 14 || Math.abs(z - q.z) > 14) continue
        const [u, v] = nelPosto(q, x, z), c = Math.cos(q.rot), s = Math.sin(q.rot), fu = q.w / 2 + 0.5 - Math.abs(u), fv = q.d / 2 + 1.1 - Math.abs(v)
        if (fu <= 0 || fv <= 0) continue
        if (mondo.tu && this.dentro === q) { const o = this.fisso(q, u, v, x, z); if (o) return [q.x + o[0] * c + o[1] * s, q.z - o[0] * s + o[1] * c]; continue }
        const nu = fu < fv ? Math.sign(u) || 1 : 0, nv = fu < fv ? 0 : Math.sign(v) || 1
        return [x - (nu * c + nv * s) * 0.9, z - (-nu * s + nv * c) * 0.9]
      }
      return urto(x, z)
    }
    this.persone.lanterna = (x, z, r, si) => { for (const q of this.posti) if (q.scena?.aloni && Math.hypot(q.x - x, q.z - z) < 14) q.scena.aloni.userData.mostra(...nelPosto(q, x, z), r, si) }
  }

  /** La quota delle assi, se (x, z) sta su una terrazza; altrimenti null. */
  pedana(x, z) { return this.sotto(x, z)?.y ?? null }
  sotto(x, z, bordo = 0) { for (const q of this.posti) if (q.scena && Math.abs(x - q.x) < 14 && Math.abs(z - q.z) < 14) { const [u, v] = nelPosto(q, x, z); if (Math.abs(u) < q.w / 2 + bordo && Math.abs(v) < q.d / 2 + bordo) return q } return null }
  /** A piedi si sale e si scende dalla terrazza, se il gradino è umano; dove è più alto ci si arriva saltando. */
  cammina(d) {
    let q = this.dentro; const dove = (q, o) => { const [u, v] = nelPosto(q, d.x, d.z); return Math.abs(u) < q.w / 2 + 0.55 * o && Math.abs(v) < q.d / 2 + 1.15 * o }
    if (q) { if (dove(q, 0)) this.salendo = false; if (!q.scena || !dove(q, 1)) this.dentro = null; return }
    for (const p of this.posti) if (p.scena && Math.abs(p.x - d.x) < 14 && Math.abs(p.z - d.z) < 14 && dove(p, 1) && Math.abs(p.y - Math.max(d.y ?? -1e9, this.mondo.altezza(d.x, d.z))) < 0.65) { this.dentro = p; this.salendo = true; return }
  }
  /** Quello che sulla pedana non si sposta: palco, tinozza, banco, braciere, pali; e i bambini, che non si toccano mai. */
  fisso(q, u, v, x, z) {
    if (!q.scena) return null; const S = q.scena.S; q.fissi ??= S.ostacoli.filter((o) => !['tavolo', 'ombrellone', 'sdraio', 'cassa', 'alberello', 'lavagna'].some((t) => q.mobili?.some((m) => m.tipo === t && Math.hypot(m.e[12] - o.x, m.e[14] - o.z) < 0.5)))
    for (const o of q.fissi) { const k = Math.cos(o.giro ?? 0), n = Math.sin(o.giro ?? 0), a = (u - o.x) * k - (v - o.z) * n, b = (u - o.x) * n + (v - o.z) * k; if (Math.abs(a) < o.w / 2 + 0.15 && Math.abs(b) < o.d / 2 + 0.15) return [o.x, o.z] }
    for (const p of q.scena.gruppo.gente) if (p.rif.bambino && Math.hypot(p.rif.x - x, p.rif.z - z) < 0.75) return [u + (p.corpo.x - u), v + (p.corpo.z - v)]
    return null
  }
  /** Chi scia arriva sulla pedana, ci sta sopra o ne esce; e quelli che trova davanti li travolge. */
  sale(U, d, x0, z0, ux, uz) {
    let q = this.dentro; const sopra = (q, x, z) => { const [u, v] = nelPosto(q, x, z); return [Math.abs(u) < q.w / 2 && Math.abs(v) < q.d / 2, Math.abs(u) < q.w / 2 + 0.55 && Math.abs(v) < q.d / 2 + 1.15] }
    if (q) { const [su, zona] = sopra(q, d.x, d.z); if (su) this.salendo = false; if (!zona || !q.scena) this.dentro = q = null; else if (su && !sopra(q, x0, z0)[0] && !d.aria && q.y - this.mondo.altezza(x0, z0) > 0.6) { this.dentro = null; return } }
    else for (const p of this.posti) {
      if (!p.scena || Math.abs(p.x - d.x) > 14 || Math.abs(p.z - d.z) > 14 || !sopra(p, d.x, d.z)[1]) continue; const gradino = p.y - this.mondo.altezza(d.x + ux * 0.8, d.z + uz * 0.8)
      if (d.aria ? (d.y ?? 0) < p.y - 0.15 : d.v < 3.2 || gradino > 0.6) continue; this.dentro = q = p; this.salendo = true; d.via = null
      if (!d.aria) { d.y = Math.max(d.y ?? 0, p.y); d.sotto = p.y; d.vy = gradino * 1.6 } // il gradino dà un colpetto, non fa da trampolino
      if (!d.aria) { d.scossa = Math.max(d.scossa ?? 0, 0.12 + gradino * 0.5); d.v *= 1 - limita01(gradino) * 0.3; U.suona('legno', Math.min(1, d.v / 12), d.x, d.z) } this.persone.spavento(d.x, d.z, 7, 'scontro'); break
    }
    if (!q || d.aria && (d.y ?? 0) > q.y + 1.5 || d.v < 1.2) return; if (!d.aria && sopra(q, d.x, d.z)[0]) d.v = Math.max(d.caduta ? 0 : 1.2, d.v - 2.4 * (this.dt || 0.016)) // sul legno gli sci grattano
    for (const r of this.persone.vicine(d.x, d.z, 0.62)) {
      if (r.stato === 'giu' || r.bambino || U.presoDaPoco(r, 1.5)) continue; const l = Math.hypot(r.x - d.x, r.z - d.z) || 0.1, nx = (r.x - d.x) / l, nz = (r.z - d.z) / l, vn = d.v * (ux * nx + uz * nz); if (vn < 0.5) continue
      if (vn < 1.6) { d.v *= 0.6; this.persone.spavento(r.x, r.z, 1.5, 'scontro'); continue }
      const J = vn * 1.05 * 85 * 74 / 159, w = J / 74; this.persone.butta(r, { vx: nx * w * 0.7 + ux * w * 0.4, vy: 0.5 + vn * 0.1, vz: nz * w * 0.7 + uz * w * 0.4, come: 'scontro' }); d.v = Math.max(0.5, d.v - J / 85); U.suona('corpo', Math.min(1, vn / 10), r.x, r.z); U.suChi(d, J / 85, -nx, -nz, 'scontro', true)
    }
  }

  /** Zitta con l'interruttore della voce. */
  get muta() { return !!this.voce && !this.voce.accesa }

  /** A ogni quadro del mondo aperto: la gente vicina si muove, la musica si sente secondo la distanza. */
  passo(camera, sciatore) {
    const ora = performance.now(), vero = (ora - this.prima) / 1000, dt = Math.min(0.1, vero); this.prima = ora; this.dt = dt
    const b = battito(); if (this.tace > 0) this.tace -= dt; if (attese.length) this.arrivano()
    if ((this.conta = (this.conta ?? 0) - dt) < 0) { this.conta = 1; for (const c of this.mondo.case) if (c.o && c.terra) this.mondo.mobili.aggiungi(c.o.children[0]); for (const q of this.posti) if (q.scena && q.casaPedana) this.mondo.mobili.aggiungi(q.casaPedana) } this.mondo.mobili.passo(dt, camera.position); this.mondo.brecce.passo(dt, camera.position); this.mondo.crolli.passo(dt, camera.position)
    const sera = guardaSole(this.mondo.sole, dt, this.sera ?? null); for (const q of this.posti) if (q.scena?.aloni) q.scena.aloni.visible = sera > .01 // festa.sera = 0..1 la decide da fuori
    let forza = 0, taglio = 600, lato = 0
    for (const q of this.posti) {
      const d = Math.hypot(q.x - sciatore.x, q.z - sciatore.z), dc = Math.hypot(q.x - camera.position.x, q.z - camera.position.z), vista = Math.min(d, dc)
      // la musica: piena sul posto, poi sempre più lontana e ovattata; al ristorante è solo un sottofondo
      const pieno = q.grande ? 18 : 11, zero = q.grande ? 140 : 80, f = (1 - liscio(pieno, zero, d)) ** 1.5 * TEMI[q.nome].volume
      if (f > forza) {
        forza = f; taglio = 450 + 9000 * (1 - liscio(pieno * 0.6, zero * 0.7, d)) ** 2
        const e = camera.matrixWorld.elements, rx = e[0], rz = e[2], l = Math.hypot(q.x - camera.position.x, q.z - camera.position.z) || 1
        lato = Math.max(-1, Math.min(1, ((q.x - camera.position.x) * rx + (q.z - camera.position.z) * rz) / l)) * 0.85 * liscio(3, 14, d)
      }
      if (!q.scena) { if (vista < VISTA && !this.monta && (q.casa.neve || this.aspetta(q, dt))) this.monta = { q, passi: monta(this, q) }; if (this.monta?.q !== q || this.monta.rotta || !this.avanza(vista, dt, vero)) continue }
      const S = q.scena; S.G.visible = vista < VISTA; S.S.distanza?.(dc)
      if (vista < MOSSA) this.anima(q, b, dt, dc)
    }
    this.persone.passo(dt, camera, sciatore)
    if (this.audio?.c) { this.musica.collega(this.audio.c, this.audio.g); this.musica.suona(this.muta || this.tace > 0 ? 0 : forza, taglio, lato) }
    this.forza = forza
  }
  /** Un po' della terrazza che si sta montando; vero quando è finita. Tutta insieme fermava il gioco 2,7 s arrivando in paese. Dietro al sipario, o nel nero di quando si entra, non la vede nessuno: lì si finisce subito. Da vicino un quarto del fotogramma: con 25 ms fissi, a tre fotogrammi al secondo, dopo tre quarti di minuto non c'era ancora (visto sui Mac). */
  avanza(vista, dt, vero = dt) {
    const D = globalThis.document, coperto = !D?.body || D.body.classList?.contains('sipario') || !!D.getElementById?.('nero')?.classList.contains('su'), { q, passi } = this.monta, stop = performance.now() + (vista < 60 ? Math.min(90, Math.max(25, 250 * vero)) : Math.min(16, Math.max(4, 150 * dt))); this.monta.rotta = true
    let k = passi.next(coperto); while (!k.done && (coperto || (k.value !== 'attesa' && performance.now() < stop))) k = passi.next(coperto)
    this.monta.rotta = false; if (!k.done) return false; q.scena = k.value; this.mondo.scena.add(q.scena.G); this.monta = null; return true
  }
  /** Si monta quando il rifugio accanto c'è già, altrimenti la neve del suo piazzale non si vede ancora né il tetto da cui si salta (ma non si aspetta per sempre). */
  aspetta(q, dt) { return (q.attesa = (q.attesa ?? 0) + dt) > 25 }

  anima(q, b, dt, dist) {
    const S = q.scena, B = Math.floor(b), zitta = this.tace > 0
    const ora = this.prima / 1000; S.telo?.userData.passo(ora); S.stoffe?.userData.passo(ora)
    if (B !== S.battuta) { // a ogni colpo di cassa le lucine cambiano colore
      S.battuta = B
      if (!S.tranquilla && !zitta) { for (let i = 0; i < S.lampadine; i++) S.luci.setColorAt(i, COLORI_LUCE[(i + B) % 6]); S.luci.instanceColor.needsUpdate = true; if (eHey(b)) this.spara(S) }
      if (dist < 45 && !zitta) this.parole(S, B, b, dist)
    }
    if (S.coriandoli?.vivi > 0) this.cadono(S.coriandoli, dt)
    for (const due of S.bolle.values()) for (const f of due) if (f.userData.fino > 0) { f.userData.fino -= dt; f.visible = f.userData.fino > 0 && dist < 18 } else f.visible = false   // da lontano sparisce: rimpicciolito non si leggeva e copriva la festa
  }

  /** Quello che un gruppo fa insieme: brindisi, sci dei bicchierini, mantice, fumo, chi sta male. La chiama il gruppo delle persone. */
  regia(q, S, g, dt, b, P, brindisi, fisa) {
    const t = P.t, T = S.S, vicina = g.visto < 60, w = g.G.matrixWorld
    for (const i of brindisi) { const p = g.gente[i], f = rito(S, 'brindisi' + p.d.brindisi, t, 9.6, 22, 60) /* si brinda ogni tanto, non a orologio */; p.m.fase = f; p.m.pieno = p.pieno; if (f > .135 && !p.toccato && p.rif.stato === 'festa') { p.toccato = true; if (g.visto < 20 && i === p.d.brindisi) for (let k = 0; k < 9; k++) { P3.set(p.m.punto.x, p.m.punto.y + .09, p.m.punto.z).applyMatrix4(w); P.schizzi.butta(P3.x, P3.y, P3.z, (Math.random() - .5) * 1.3, .9 + Math.random(), (Math.random() - .5) * 1.3, k % 2 ? '#fff4dc' : '#e0a040', .006 + Math.random() * .004, P3.y - 1.5) } } else if (f < .1) p.toccato = false }
    if (S.sciTavola && T.sci) sciGrappa(S, T, g, P.cose, t, vicina && P.Q.cose > 0 ? P.Q.casco : 0, S.sciTavola)
    if (S.mantice) { const p = g.gente[fisa], c = p.corpo, f = S.mantice.f, si = p.rif.stato === 'festa'; f.visible = g.visto < 120 && si; if (f.visible) { const k = c.k, sz = c.posa.punto(P3, 'Spine2', 0, .02, 0); void sz; f.position.set(P3.x + Math.sin(c.giro) * .235 * k, c.y + 1.13 * k, P3.z + Math.cos(c.giro) * .235 * k); f.rotation.set(0, c.giro, 0); f.scale.setScalar(k); S.mantice.apri(p.m.apre ?? .5) } }
    if (S.male >= 0) { const p = g.gente[S.male], f = p.m.fase = frac(t / 24); if (g.calma > 24 && f > .335 && f < .50 && Math.sin((f - .33) * 60) > .3 && vicina) { p.corpo.posa.punto(P3, 'Head', 0, .02, .11); P3.applyMatrix4(w); const a = p.corpo.giro + q.rot; for (let k = 0; k < 2; k++) P.schizzi.butta(P3.x, P3.y, P3.z, Math.sin(a) * (.5 + Math.random() * .4), -.3, Math.cos(a) * (.5 + Math.random() * .4), k ? '#a8b45a' : '#c9b26a', .009 + Math.random() * .006, w.elements[13] + p.d.y + .01, 2.4) } }
    for (const m of T.mobili) if (g.visto < 120) m.passo(g, dt, P)
    // braci, vapore della tinozza, la griglia
    S.sbuffo = (S.sbuffo ?? 0) - dt; if (S.sbuffo <= 0 && g.visto < 90) { S.sbuffo = .09; if (T.fuoco && g.visto < 25) { P3.set(T.fuoco.x, T.fuoco.y, T.fuoco.z).applyMatrix4(w); this.mondo.nevicata?.scrollata.calore(P3.x, P3.y - .95, P3.z, 1.05) } if (T.fuoco && Math.random() < .5) { P3.set(T.fuoco.x + (Math.random() - .5) * .3, T.fuoco.y + .1, T.fuoco.z + (Math.random() - .5) * .3).applyMatrix4(w); P.fumo.sbuffa(P3.x, P3.y, P3.z, .11, .16, 2.6, .75) } if (T.vapore) { const a = Math.random() * 6.3, r = Math.random() * T.vapore.r; P3.set(T.vapore.x + Math.sin(a) * r, T.vapore.y, T.vapore.z + Math.cos(a) * r).applyMatrix4(w); P.fumo.sbuffa(P3.x, P3.y, P3.z, .20, .22, 2.8, .40) } }
    S.arrosto = (S.arrosto ?? 0) - dt; if (S.arrosto <= 0 && g.visto < 110) { S.arrosto = .16; for (const f of T.fumi) { P3.set(f.x + (Math.random() - .5) * .3, f.y, f.z + (Math.random() - .5) * .3).applyMatrix4(w); P.fumo.sbuffa(P3.x, P3.y, P3.z, .13, .20, 3.4, .85) } }
    // il fiato di chi è vicino, nel freddo
    if (g.visto < 14) for (const p of g.gente) if (p.liv < 2 && p.dist < 9 && Math.random() < dt * .9) { p.corpo.posa.punto(P3, 'Head', 0, .02, .13); P3.applyMatrix4(w); const a = p.corpo.giro + q.rot; P.fumo.sbuffa(P3.x, P3.y, P3.z, .035, .13, .9, .10, Math.sin(a) * .45, Math.cos(a) * .45) }
  }

  /** Un fumetto in un punto della festa (già disegnato, si accende e si sposta). I muri lo coprono. */
  grida(S, chiave, x, y, z, secondi, quale = 0) { const f = S.bolle.get(chiave)?.[quale]; if (!f || (chiave === 'paura' && !parlata.urlo())) return; const chi = f.userData.chi ??= { ruolo: 'festa', fum: f }; chi.x = x; chi.z = z; if (!parlata.chiede(chi, FRASI[chiave][quale], secondi, chiave === 'paura' ? 3 : chiave === 'ciao' ? 2 : 1, PERCHE[chiave])) return; { const peso = chiave === 'paura' ? 3 : 1; scrivi(f, FRASI[chiave][quale], { peso, tono: 'piano' }) } f.position.set(x, y, z); f.visible = true; f.userData.fino = secondi
    vivo.manda('fumetto', { n: chi, testo: FRASI[chiave][quale] })
  }
  parole(S, B, b, dist) {
    const g = S.gruppo; if (!g.pronto || g.spaventati) return; const sopra = (p) => p.corpo.y + (p.corpo.siede ? 1.55 : 2.05) * p.corpo.k, trova = (f) => g.gente.filter((p) => f(p) && p.rif.stato === 'festa'), dice = (p, k, s, n = 0) => p && this.grida(S, k, p.corpo.x, sopra(p), p.corpo.z, s, n)
    if (B % 24 === 0) { const l = trova((p) => p.d.fa === 'brinda'); const p = l[(B / 24) % (l.length || 1) | 0]; if (p?.m.fase < 1) dice(p, 'prost', 1.4) }
    else if (B % 48 === 12) { const l = trova((p) => p.d.fa2 === 'mangia' && !p.spec.bambino); dice(l[((B / 24) | 0) % (l.length || 1)], 'fame', 2, S.tranquilla ? 0 : (B / 48 | 0) % 2) }
    const chi = dist < 12 && B % 6 === 3 && trova((p) => p.saluta > 1)[0]; if (chi) dice(chi, 'ciao', 1.8, chi.seme % 3)
    if (S.male >= 0) { const p = g.gente[S.male], f = p.m.fase; if (p.dist < 14 && p.rif.stato === 'festa') { if (f > .2 && f < .24) dice(p, 'male1', 1.2); else if (f > .33 && f < .37) dice(p, 'male2', 1.6); else if (f > .62 && f < .67) dice(p, 'male3', 2.6) } }
  }

  spara(S) {
    const c = S.coriandoli; if (!c) return
    for (let i = 0; i < c.N; i++) { const lato = i % 2 ? 1 : -1, j = i * 3; c.p[j] = lato * 3.4; c.p[j + 1] = 2.7; c.p[j + 2] = -4.6; c.v[j] = -lato * (0.6 + Math.random() * 3); c.v[j + 1] = 1.5 + Math.random() * 3.5; c.v[j + 2] = Math.random() * 5 }
    c.vivi = 4.2; c.o.visible = true
  }
  cadono(c, dt) {
    c.vivi -= dt; const { p, v, N, o } = c
    for (let i = 0; i < N; i++) { const j = i * 3, a = p[j + 1] > .03; if (a) { v[j] *= 1 - dt * 1.4; v[j + 2] *= 1 - dt * 1.4; v[j + 1] = Math.max(-1.1, v[j + 1] - 6 * dt); p[j] += (v[j] + .3 * Math.sin(i + c.vivi * 9)) * dt; p[j + 2] += v[j + 2] * dt; p[j + 1] = Math.max(.02, p[j + 1] + v[j + 1] * dt) } EU.set(a ? c.vivi * 9 + i : -Math.PI / 2, i, a ? c.vivi * 5 : 0); o.setMatrixAt(i, M4.compose(P3.set(p[j], p[j + 1], p[j + 2]), Q.setFromEuler(EU), S3)) }
    o.instanceMatrix.needsUpdate = true; if (c.vivi <= 0) o.visible = false
  }

  /** La gente seduta alle terrazze degli altri rifugi (folla.js la mette in attesa): stesso motore, stessi corpi. */
  arrivano() {
    for (let i = attese.length - 1; i >= 0; i--) { const a = attese[i]; let su = a.G; while (su.parent) su = su.parent; if (su !== this.mondo.scena) continue; attese.splice(i, 1); a.G.updateWorldMatrix(true, false); const e = a.G.matrixWorld.elements, c = this.mondo.case.find((c) => Math.hypot(c.p[0] - e[12], c.p[1] - e[14]) < 26), nome = c?.n ?? 'rifugio', gente = aTavola(a.posti, nome); this.terrazze.set(nome, gente.map((p) => ({ x: p.x, z: p.z, giro: p.giro, quota: p.y + e[13] }))); this.persone.gruppo({ G: a.G, nome, gente, piani: pianiDi(gente), seme: nome.length * 11 + 5, suolo: (x, z, p) => (p && Math.hypot(x - p.d.x, z - p.d.z) < 2.5 ? (p.d.fa === 'siede' ? p.d.y : sottoIPiedi(this.mondo, c, e, p)) : pavimento(this.mondo, c, e[12] + x * e[0] + z * e[8], e[14] + x * e[2] + z * e[10]) - e[13]) }) }
  }

  /** La gara di ballo e il bicchiere offerto a chi si ferma davanti alla festa. d: la discesa del giocatore; A: le azioni di main.js. Una riga in avventura.js. */
  ospite(d, dt, A) {
    const P = this.persone; let q = null, vicino = 7; for (const f of this.posti) { if (!f.scena?.gruppo.pronto) continue; const e = f.scena.gruppo.eroe, a = Math.max(Math.abs(e.x) - f.w / 2, Math.abs(e.z) - f.d / 2); if (a < vicino) { vicino = a; q = f } }
    const calma = q && this.tace <= 0 && !q.scena.gruppo.spaventati, g = q?.scena.gruppo, piano = Math.abs(d.v) < 1.2
    this.offerto = (this.offerto ?? 0) - dt
    if (calma && piano && this.offerto <= 0) for (const p of g.gente) if (p.d.ospite && p.saluta > 0 && p.saluta < 1.8 && Math.hypot(p.corpo.x - g.eroe.x, p.corpo.z - g.eroe.z) < 5.4) { this.offerto = 70; p.pieno = .12; A.suono?.nota?.(2350, .10); A.suono?.nota?.(3140, .16, .09, .05); A.avviso?.('Prost! Offre la casa', 'bene', 2200); vivo.manda('brindisi', { rifugio: q.nome, rif: p.rif }); for (let i = 0; i < 9; i++) P.schizzi.butta(p.rif.x, p.rif.y + 1.4, p.rif.z, (Math.random() - .5) * 1.6, 1 + Math.random(), (Math.random() - .5) * 1.6, i % 2 ? '#fff4dc' : '#e0a040', .008, p.rif.y + .02); break }
    for (const e of (this.ballo ??= new GaraDiBallo()).passo(dt, calma && piano && !!q.grande && vicino < 6 && this.forza > .1, d.spigolo ?? 0, battito())) {
      if (e.tipo === 'invito') A.avviso?.('Gara di ballo! Ondeggia a tempo', 'info', 3200)
      else if (e.tipo === 'via') { A.avviso?.('Vai! A tempo!', 'bene', 1400); this.tifo(q) }
      else if (e.tipo === 'tempo') A.avviso?.(e.voto > .6 ? 'Che ritmo!' : e.voto > .3 ? 'Così!' : 'Senti la cassa…', e.voto > .3 ? 'bene' : 'info', 1300)
      else if (e.tipo === 'fine') { A.avviso?.(`${e.voto > .72 ? 'Re della pista!' : e.voto > .45 ? 'Bravo!' : 'Un ballo è un ballo'} +${e.premio}`, 'bene', 2600); A.moneta?.(e.premio); this.tifo(q); this.spara(q.scena); vivo.manda('ballo', { rifugio: q.nome, voto: e.voto }) }
    }
  }
  /** Quelli vicini al bordo si girano e fanno il tifo. */
  tifo(q) { for (const p of q.scena.gruppo.gente) if (!p.d.via && !p.d.sul && !p.d.recita && p.rif.stato === 'festa' && ['balla', 'parla', 'sta'].includes(p.d.fa) && Math.hypot(p.corpo.x - q.scena.gruppo.eroe.x, p.corpo.z - q.scena.gruppo.eroe.z) < 13) { p.saluta = 3 + p.seme % 3; p.m.saluto = p.seme % 3 ? 'acclama' : 'saluta' } }

  togli() { attese.attiva = false; for (const f of this.via) f(); this.persone.togli(); if (this.mondo.persone === this.persone) this.mondo.persone = null; for (const q of this.posti) if (q.scena) { this.mondo.scena.remove(q.scena.G); q.scena = null } this.musica.chiudi() }
}
/** Dove la macchina lo regge la festa è più fitta: gente in più solo nei posti davvero liberi, lontana da tavoli, percorsi e altri. */
function riempi(S, W, D, q, quanti) {
  const presi = S.gente.map((p) => [p.x, p.z]), vie = S.gente.filter((p) => p.via).map((p) => p.via.p); let r = q.nome.length * 7919
  const caso = () => (r = (r * 16807 + 11) % 2147483647) / 2147483647, TIPI = ['sciatore', 'sciatrice', 'piumino', 'tirolese', 'dirndl', 'montanaro', 'maestro', 'anni80', 'sciatrice', 'mucca']
  for (let prova = 0, n = 0; prova < 500 && n < quanti; prova++) {
    const x = (caso() - .5) * (W - 1.4), z = (caso() - .5) * (D - 1.4); if (presi.some(([a, b]) => Math.hypot(a - x, b - z) < 1.02)) continue
    if (S.ostacoli.some((o) => { const c = Math.cos(o.giro ?? 0), s = Math.sin(o.giro ?? 0), u = (x - o.x) * c - (z - o.z) * s, v = (x - o.x) * s + (z - o.z) * c; return Math.abs(u) < o.w / 2 + .6 && Math.abs(v) < o.d / 2 + .6 })) continue
    if (vie.some((p) => { for (let i = 0; i < p.length; i += 4) if (Math.hypot(p[i] - x, p[i + 1] - z) < .95) return true; return false })) continue
    const beve = n % 3 === 1, tipo = TIPI[n % (q.grande ? 10 : 7)]; presi.push([x, z]); n++
    S.uno(tipo, beve || !q.grande ? 'parla' : 'balla', x, z, Math.atan2(-x, -D / 2 - z) + (caso() - .5) * 1.2, beve ? { m: { bicchiere: 1 }, cose: [['R', 'boccale']] } : {})
  }
}
/** Chi sta in piedi fuori dalla terrazza poggia su quello che c'è davvero: la neve, il lastricato, il mucchio spalato. Si misura una volta (due, se il piazzale arriva dopo). */
const RAGGIO = new THREE.Raycaster(), GIU = new THREE.Vector3(0, -1, 0)
/** Il piano su cui si cammina in un punto del mondo: la neve, o la terrazza e le soglie del rifugio se lì sotto ci sono. */
export function pavimento(mondo, c, X, Z) {
  let y = mondo.altezza(X, Z); const R = c?.o?.children[0]; if (!R || !c.terra) return y; const k = Math.cos(c.rot), s = Math.sin(c.rot), dx = X - c.p[0], dz = Z - c.p[1], u = dx * k - dz * s, v = dx * s + dz * k
  for (const r of c.terra.terrazze ?? []) if (u > r.x0 - .1 && u < r.x1 + .1 && v > r.z0 - .1 && v < r.z1 + .1) y = Math.max(y, R.position.y + r.y); return y
}
function sottoIPiedi(mondo, c, e, p) {
  const d = p.d, fatto = c?.neve ? 2 : 1; if (d.misurato >= fatto) return d.y; d.misurato = fatto
  const X = e[12] + d.x * e[0] + d.z * e[8], Z = e[14] + d.x * e[2] + d.z * e[10], Y = e[13] + d.y; let y = mondo.altezza(X, Z)
  if (c?.o) { RAGGIO.set(P3.set(X, Y + 1.7, Z), GIU); RAGGIO.far = 3.4; const l = []; c.o.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.isSprite && o.geometry.attributes.position?.count > 100 && !o.geometry.attributes.chi) aPiombo(o, RAGGIO, l) }); for (const h of l) y = Math.max(y, h.point.y) }
  if (Math.abs(y - Y) < 2) { d.y = y - e[13]; if (p.rif.stato === 'festa') p.corpo.y = d.y } return d.y
}
/** I tavoli davanti a chi è seduto: dove si ferma quello che gli scappa di mano. */
export const pianiDi = (gente) => gente.filter((p) => p.fa === 'siede' && p.m?.tavolo).map((p) => ({ x: p.x + Math.sin(p.giro ?? 0) * .66, z: p.z + Math.cos(p.giro ?? 0) * .66, w: 1, d: .74, giro: p.giro ?? 0, y: (p.y ?? 0) + p.m.tavolo }))
const SEDUTI = ['mangia', 'parla', 'beve', 'mangia', 'ride', 'parla', 'mangia', 'dorme'], GENTE = ['sciatore', 'sciatrice', 'piumino', 'montanaro', 'sciatrice', 'nonno', 'maestro', 'piumino', 'nonna', 'sciatore', 'tirolese', 'dirndl']
/** Da «posti a tavola» di edile.js a persone con qualcosa da fare. */
export function aTavola(posti, nome) {
  return posti.map((p, i) => { const n = Math.abs(Math.round(p.giacca * 7 + i * 5 + nome.length)), seduto = p.posa === 'seduto' || p.posa === 'curvo', base = { tipo: GENTE[n % GENTE.length], x: p.x, y: p.y, z: p.z, giro: p.giro ?? 0, scala: p.scala, seme: n * 13 + i }
    if (seduto) { const fa2 = SEDUTI[(n + i * 3) % SEDUTI.length], beve = fa2 === 'beve' || fa2 === 'parla' && n % 2; return { ...base, fa: 'siede', fa2, m: { quota: .472, tavolo: .783, panca: p.posto?.tondo ? null : p.posto, bicchiere: beve ? 1 : -1, centro: { x: p.x + Math.sin(p.giro ?? 0) * 1.3, y: p.y + 1.25, z: p.z + Math.cos(p.giro ?? 0) * 1.3 } }, cose: fa2 === 'mangia' ? [['R', 'forchetta'], ['L', 'coltello']] : beve ? [['R', ['boccale', 'bombardino', 'vino'][n % 3]]] : [] } }
    return { ...base, fa: p.posa === 'parla' ? 'parla' : 'sta', m: { mani: n % 2 ? 'tasche' : 'conserte', bicchiere: -1 } } })
}
