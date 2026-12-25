// Seggiole e cabine come quelle vere di Racines (guardate nelle foto pubbliche degli impianti): morsa a molle sulla fune,
// braccio che gira all'esterno, giogo, telaio ad anello, sedili sagomati, poggiapiedi, cupola che si alza e si abbassa.
// Coordinate di un veicolo: l'origine è sulla fune, +z è il verso di marcia, +x guarda fuori dalla linea.
import * as THREE from 'three'
import { gruppoDiGente } from './folla.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const PI = Math.PI
const cil = (r1, r2, h, k = 8) => new THREE.CylinderGeometry(r1, r2, h, k)
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)
export const curvo = (v, e) => Math.sign(v) * Math.abs(v) ** e

function posa(geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const q = geo.index ? geo.toNonIndexed() : geo.clone()
  q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); return q
}
/** Tanti pezzi colorati in una maglia sola: [geometria, colore, x, y, z, rx, ry, rz]. Colore null: la geometria ha già i suoi. */
export function colorati(pezzi) {
  const col = new THREE.Color()
  return perGrandezza(pezzi.map(([geo, colore, ...p]) => {
    const g = posa(geo, ...p), n = g.attributes.position.count
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && !(k === 'color' && colore === null)) g.deleteAttribute(k)
    if (colore !== null) { const c = new Float32Array(n * 3); col.set(colore); for (let i = 0; i < n; i++) c.set([col.r, col.g, col.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)) }
    return g
  }))
}
const _mis = new THREE.Vector3()
/** Unisce maglie senza indice mettendo i pezzi in ordine di grandezza, e si segna in `userData.gradini` [misura, vertici fin lì]: così da lontano si smette di
 *  disegnare i bulloni accorciando la maglia, senza un'altra forma, senza un disegno in più e senza salti. Conta la seconda misura: un tubo è lungo ma sottile. */
export function perGrandezza(lista) {
  const P = []; for (const g of lista) { let da = 0; const pos = g.attributes.position; for (const [m, a] of g.userData.gradini ?? [[null, pos.count]]) { let q = m; if (q === null) { g.computeBoundingBox(); const s = g.boundingBox.getSize(_mis); q = [s.x, s.y, s.z].sort((x, y) => y - x)[1] } P.push([q, g, da, a]); da = a } }
  P.sort((a, b) => b[0] - a[0]); const out = new THREE.BufferGeometry(), tot = P.reduce((n, q) => n + q[3] - q[2], 0)
  for (const [k, a0] of Object.entries(lista[0].attributes)) { const c = a0.itemSize, v = new a0.array.constructor(tot * c); let n = 0; for (const [, g, da, a] of P) { v.set(g.attributes[k].array.subarray(da * c, a * c), n); n += (a - da) * c } out.setAttribute(k, new THREE.BufferAttribute(v, c, a0.normalized)) }
  let n = 0; out.userData.gradini = P.map(([m, , da, a]) => [m, n += a - da]); return out
}
/** Quanti vertici servono per i pezzi più grandi di `min` metri. */
export const finoA = (G, min) => { if (!(min > 0)) return Infinity; let a = 0, b = G.length; while (a < b) { const m = (a + b) >> 1; if (G[m][0] >= min) a = m + 1; else b = m } return a ? G[a - 1][1] : 0 }
/** Una maglia che si sfoltisce da sola: `o.userData.vicino` = metri dal pezzo più vicino. Nelle ombre i pezzi sotto i 4 cm non lasciano segno. */
export function sfoltisci(o, gradini = o.geometry.userData.gradini) {
  if (!gradini) return o; const g = o.geometry; o.userData.vicino = 0
  o.onBeforeRender = () => { const d = o.userData.vicino; g.setDrawRange(0, finoA(gradini, d < 9 ? 0 : d * 0.0018)) }; o.onBeforeShadow = () => g.setDrawRange(0, finoA(gradini, 0.042)); return o
}
const V3 = (p) => new THREE.Vector3(...p)
/** Un tubo piegato che passa per i punti. */
function tubo(punti, r, tratti = punti.length * 3, lati = 6) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map(V3), false, 'catmullrom', 0.25), tratti, r, lati)
}
/** Una spezzata con i gomiti arrotondati, come i tubi piegati a macchina. */
export function gomiti(punti, r, raggio = 0.2, lati = 7) {
  const P = punti.map(V3), giro = [P[0]]
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1].clone().sub(P[i]), b = P[i + 1].clone().sub(P[i]), q = Math.min(raggio, a.length() * 0.48, b.length() * 0.48)
    const A = P[i].clone().addScaledVector(a.normalize(), q), B = P[i].clone().addScaledVector(b.normalize(), q)
    for (let k = 0; k <= 4; k++) { const t = k / 4; giro.push(A.clone().multiplyScalar((1 - t) ** 2).addScaledVector(P[i], 2 * t * (1 - t)).addScaledVector(B, t * t)) }
  }
  giro.push(P.at(-1))
  const c = new THREE.CurvePath(); for (let i = 0; i + 1 < giro.length; i++) if (giro[i].distanceTo(giro[i + 1]) > 1e-4) c.add(new THREE.LineCurve3(giro[i], giro[i + 1]))
  // anelli proprio sui punti: niente tratti inutili sui rettilinei
  const Q = [giro[0]]; for (const p of giro) if (p.distanceTo(Q.at(-1)) > 1e-4) Q.push(p)
  return anelli(Q, r, lati)
}
function anelli(Q, r, lati) {
  const pos = [], nor = [], idx = [], t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(); let prima = null
  Q.forEach((p, i) => {
    t.subVectors(Q[Math.min(Q.length - 1, i + 1)], Q[Math.max(0, i - 1)]).normalize()
    if (!prima) { a.set(Math.abs(t.y) > 0.9 ? 1 : 0, Math.abs(t.y) > 0.9 ? 0 : 1, 0).cross(t).normalize() } else a.copy(prima).addScaledVector(t, -prima.dot(t)).normalize()
    prima = a.clone(); b.crossVectors(t, a)
    for (let k = 0; k <= lati; k++) { const g = k / lati * 2 * PI; n.set(0, 0, 0).addScaledVector(a, Math.cos(g)).addScaledVector(b, Math.sin(g)); nor.push(n.x, n.y, n.z); pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r) }
  })
  for (let i = 0; i + 1 < Q.length; i++) for (let k = 0; k < lati; k++) { const q = i * (lati + 1) + k, w = q + lati + 1; idx.push(q, q + 1, w, w, q + 1, w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g
}
/** Un'asta dritta da un punto all'altro. */
export function asta(da, a, r, lati = 6) {
  const A = V3(da), d = V3(a).sub(A), g = cil(r, r, d.length(), lati)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2); return g
}
/** Una lamiera sagomata nel piano xy, spessa `s`. */
function lamiera(punti, s, smusso = 0.008) {
  return new THREE.ExtrudeGeometry(new THREE.Shape(punti.map(([x, y]) => new THREE.Vector2(x, y))), { depth: s - 2 * smusso, bevelEnabled: true, bevelThickness: smusso, bevelSize: smusso, bevelSegments: 1, curveSegments: 1 }).translate(0, 0, -s / 2 + smusso)
}
/** Una superficie a griglia: f(i, j) dà il punto e, se serve, il colore. */
export function griglia(ni, nj, f) {
  const pos = [], col = [], idx = [], c = new THREE.Color()
  for (let i = 0; i <= ni; i++) for (let j = 0; j <= nj; j++) { const [x, y, z, tinta] = f(i, j); pos.push(x, y, z); if (tinta !== undefined) { c.set(tinta); col.push(c.r, c.g, c.b) } }
  for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const q = i * (nj + 1) + j, w = q + nj + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}

// ───────── La morsa: segue la pendenza della fune, quindi è una maglia a parte. Stringe la fune (l'origine) e sta tutta di fuori
const ACCIAIO = 0xb4bcc3, SCURO = 0x14171b, GIALLO_M = 0xe0b01c
/** Una molla a elica fra due quote, col filo tondo. */
function molla(x, y0, y1, z, R, r, giri) { const P = [], n = giri * 9; for (let i = 0; i <= n; i++) { const a = i / 9 * 2 * PI; P.push(new THREE.Vector3(x + Math.cos(a) * R, y0 + (y1 - y0) * Math.min(1, Math.max(0, (i - 5) / (n - 10))), z + Math.sin(a) * R)) } return anelli(P, r, 5) }
/** Perno della leva, quanto ruota quando la rotaia la preme, e dove appoggiano le molle. */
const LEVA = { x: 0.085, y: 0.035, giro: 0.3, molla: [0.055, 0.2] }
/** La morsa ad ammorsamento automatico: ganascia fissa sotto e di fianco alla fune, ganascia mobile sopra, tutt'uno con la leva; due molle la tengono chiusa.
 *  In stazione una rotaia preme il rullo della leva: le molle si schiacciano e la bocca si apre («apre», per istanza). Sopra, la piastra su cui spingono le gomme. */
export function morsa() {
  const GHISA = 0x6f787f, MOLLA = 0xb8321f, LISCIO = 0xd3d9de, fermi = [], leva = [], molle = [], S = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), est = (pts, l, b = 0.006) => new THREE.ExtrudeGeometry(S(pts), { depth: l - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.6, bevelSegments: 1 }).translate(0, 0, -l / 2 + b)
  // ganascia fissa: il labbro sotto la fune, la gola e il corpo di ghisa con le nervature
  fermi.push([est([[-0.03, -0.044], [0.05, -0.052], [0.13, -0.085], [0.3, -0.085], [0.33, -0.05], [0.33, 0.035], [0.27, 0.05], [0.1, 0.045], [0.05, 0.02], [0.034, 0.002], [0.026, -0.018], [0, -0.031], [-0.022, -0.026]], 0.2), GHISA])
  for (const z of [-0.105, 0.105]) fermi.push([est([[0.07, -0.05], [0.14, -0.1], [0.36, -0.1], [0.38, 0.03], [0.24, 0.12], [0.13, 0.12], [0.06, 0.04]], 0.026, 0.004), GHISA, 0, 0, z])
  fermi.push([cil(0.024, 0.024, 0.27, 10), LISCIO, LEVA.x, LEVA.y, 0, PI / 2]); for (const z of [-0.138, 0.138]) fermi.push([cil(0.036, 0.036, 0.014, 6), ACCIAIO, LEVA.x, LEVA.y, z, PI / 2], [cil(0.02, 0.02, 0.02, 6), 0x5b636a, 0.3, -0.05, z * 0.9, PI / 2], [cil(0.02, 0.02, 0.02, 6), 0x5b636a, 0.2, -0.07, z * 0.9, PI / 2])
  // la piastra di spinta, lucidata dalle gomme, su due montanti
  fermi.push([est([[-0.29, 0], [0.29, 0], [0.25, 0.022], [-0.25, 0.022]], 0.12, 0.004).rotateY(PI / 2), LISCIO, 0.18, 0.325]); for (const z of [-0.2, 0.2]) fermi.push([est([[0.13, 0], [0.23, 0], [0.21, 0.24], [0.15, 0.24]], 0.03, 0.004), GHISA, 0, 0.085, z], [box(0.1, 0.05, 0.2), GHISA, 0.18, 0.06, z * 0.75])
  // i rulli di corsa sui loro assi e il perno del braccio
  for (const z of [-0.2, 0.2]) fermi.push([cil(0.022, 0.022, 0.2, 8), LISCIO, 0.4, 0.02, z * 0.55, 0, 0, PI / 2], [box(0.05, 0.05, 0.24), GHISA, 0.36, 0.02, z * 0.7], [cil(0.066, 0.066, 0.045, 16), 0xe6eaed, 0.47, 0.02, z, 0, 0, PI / 2], [cil(0.03, 0.03, 0.06, 8), SCURO, 0.47, 0.02, z, 0, 0, PI / 2], [cil(0.018, 0.018, 0.12, 6), LISCIO, 0.42, 0.02, z, 0, 0, PI / 2])
  fermi.push([cil(0.06, 0.06, 0.16, 14), ACCIAIO, 0.33, -0.02, 0, PI / 2], [cil(0.03, 0.03, 0.2, 6), 0x5b636a, 0.33, -0.02, 0, PI / 2])
  // le lingue: accompagnano la fune, così le ruote dei piloni salgono sulla morsa senza scalino
  for (const s of [-1, 1]) fermi.push([new THREE.CylinderGeometry(0.0285, 0.037, 0.3, 8, 1), 0x4a525a, 0, 0, s * 0.25, s * PI / 2])
  // ganascia mobile e leva, con la testa che schiaccia le molle e il rullo di comando
  leva.push([est([[-0.028, 0.03], [-0.012, 0.03], [0.004, 0.0275], [0.022, 0.012], [0.05, 0.02], [0.1, 0.01], [0.13, 0.06], [0.15, 0.17], [0.3, 0.2], [0.3, 0.232], [0.11, 0.232], [0.07, 0.1], [0.02, 0.046], [-0.024, 0.04]], 0.15), 0x838c94], [cil(0.02, 0.02, 0.1, 8), LISCIO, 0.33, 0.216, 0, 0, 0, PI / 2], [cil(0.048, 0.048, 0.04, 14), 0xe9edf0, 0.39, 0.216, 0, 0, 0, PI / 2], [box(0.04, 0.03, 0.1), GIALLO_M, 0.13, 0.247]) // la tacca gialla dice se è chiusa
  for (const z of [-0.055, 0.055]) { molle.push([molla(0.225, LEVA.molla[0], LEVA.molla[1], z, 0.036, 0.0085, 6), MOLLA]); fermi.push([cil(0.017, 0.017, 0.1, 7), LISCIO, 0.225, 0.09, z], [cil(0.05, 0.05, 0.014, 12), GHISA, 0.225, 0.052, z]); leva.push([cil(0.05, 0.05, 0.012, 12), GHISA, 0.225, 0.197, z]) }
  const dice = (g, tipo) => { const P = g.attributes.position, a = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { a[i * 2] = tipo; a[i * 2 + 1] = tipo === 2 ? Math.min(1, Math.max(0, (P.getY(i) - LEVA.molla[0]) / (LEVA.molla[1] - LEVA.molla[0]))) : 0 } g.setAttribute('leva', new THREE.BufferAttribute(a, 2)); return g }
  return perGrandezza([dice(colorati(fermi), 0), dice(colorati(leva), 1), dice(colorati(molle), 2)])
}
/** La vecchia morsa fissa della biposto: due ganasce strette coi bulloni, sempre chiuse. */
export function morsaFissa() {
  const g = colorati([[box(0.12, 0.1, 0.3), 0x7d868e, 0.05, 0], [box(0.05, 0.11, 0.24), 0x8b949c, -0.045, 0], [cil(0.06, 0.06, 0.2, 12), ACCIAIO, 0.2, 0, 0, 0, 0, PI / 2], [cil(0.075, 0.075, 0.1, 12), 0x5d666e, 0.31, 0, 0, PI / 2], ...[-0.09, 0, 0.09].flatMap((z) => [[cil(0.014, 0.014, 0.24, 6), 0xc3cad0, 0.0, 0.052, z, 0, 0, PI / 2], [cil(0.026, 0.026, 0.02, 6), 0xc3cad0, 0.115, 0.052, z, 0, 0, PI / 2], [cil(0.026, 0.026, 0.02, 6), 0xc3cad0, -0.076, 0.052, z, 0, 0, PI / 2]]), ...[-1, 1].map((s) => [new THREE.CylinderGeometry(0.0285, 0.04, 0.24, 8, 1), 0x3a424a, 0, 0, s * 0.26, s * PI / 2])])
  g.setAttribute('leva', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g
}
/** Il materiale delle morse: il ferro vissuto dei veicoli, con la leva e le molle che si muovono. */
function materialeMorsa(ferro) {
  const m = ferro.clone()
  m.onBeforeCompile = (s) => {
    ferro.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 leva; attribute float apre;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if(leva.x>.5&&apre>0.){ float al=-${LEVA.giro}*apre, cc=cos(al), kk=sin(al); vec2 pv=vec2(${LEVA.x},${LEVA.y}), dd=transformed.xy-pv, nuovo=pv+vec2(dd.x*cc-dd.y*kk,dd.x*kk+dd.y*cc); transformed.xy=mix(nuovo,mix(transformed.xy,nuovo,leva.y),step(1.5,leva.x)); }`)
  }
  m.customProgramCacheKey = () => 'morsa'; return m
}
/** Il braccio, dalla morsa al centro del giogo: esce, scende e rientra. */
const BRACCIO = (y1) => [[0.33, 0.02, 0], [0.38, -0.2, 0], [0.4, -0.52, 0], [0.36, -0.86, 0], [0.2, y1 + 0.24, 0], [0, y1, 0]]
function braccio(y1, colore, r = 0.05) {
  return [[tubo(BRACCIO(y1), r, 20, 8), colore], [box(0.13, 0.17, 0.11), ACCIAIO, 0.385, -0.3], [box(0.05, 0.12, 0.2), 0xe4e8ec, 0.46, -0.3], [box(0.12, 0.06, 0.13), SCURO, 0.4, -0.52],
    [cil(0.045, 0.045, 0.3, 10), SCURO, 0.3, y1 + 0.17], ...[-0.09, -0.03, 0.03, 0.09].map((k) => [cil(0.052, 0.052, 0.02, 10), 0x2a3037, 0.3, y1 + 0.17 + k])]
}

// ───────── Seggiole
export const STILI = {
  Enzian: { ferro: 0x1b1f24, giogo: 0x23272d, alto: 0.3, sedile: 0x14171b, inserto: 0x2f6db8, fascia: 0x14171b, pannello: 0.02, vetro: 0x2a3742, opacita: 0.4 },
  Rinneralm: { ferro: 0x9ca5ad, giogo: 0xdfe4e8, alto: 0.3, sedile: 0x14171b, inserto: 0x2b3038, fascia: 0xc9d0d6, pannello: 0.02, vetro: 0x33424d, opacita: 0.42 },
  Saxner: { ferro: 0x8f98a0, giogo: 0x3b4249, alto: 0.16, sedile: 0x161a20, inserto: 0x17646b, fascia: 0x0f7d80, pannello: -0.2, vetro: 0x1c2a31, opacita: 0.5 },
  Wasserfalleralm: { ferro: 0x8b949c, giogo: 0x9aa3ab, alto: 0.12, sedile: 0x15181c, inserto: 0x2a3138, fascia: 0x1a8a92, pannello: -0.42, vetro: 0x3a4a52, opacita: 0.42 },
  'Malga Calice': { ferro: 0x24282e, giogo: 0xaab3ba, alto: 0.12, sedile: 0x0f1218, inserto: 0x1647b4, alterno: true, fascia: 0x0b2f9e, pannello: -0.7, vetro: 0x0a3fc4, opacita: 0.62 },
  Blosegg: { ferro: 0xaeb6bd, giogo: 0xaeb6bd, sedile: 0xb3261f, inserto: 0xb3261f, semplice: true, senzaCupola: true },
}
export const PERNO = new THREE.Vector3(0, -2.2, -0.3), ALZATA = -1.75 // dove gira la cupola, e di quanto quando è alzata
export const BARRA = new THREE.Vector3(0, -2.4, -0.44), BARRA_SU = -1.72 // il perno della barra, e di quanto gira quando è su
/** Rettangoli per il numero del veicolo: [largo, alto, x, y, z, giro]. La cella giusta la sceglie l'istanza. */
const targhette = (lista) => mergeGeometries(lista.map(([w, h, x, y, z, g]) => new THREE.PlaneGeometry(w, h).rotateY(g).translate(x, y, z)))
export const largoPosto = (posti) => (posti > 6 ? 0.5 : posti > 4 ? 0.54 : 0.56)

/** Un sedile: guscio, fianchetti imbottiti, inserto colorato con le cuciture e poggiatesta. */
const PROFILO_SEDILE = [[0.2, -3.0], [0.225, -2.945], [0.18, -2.9], [0.06, -2.905], [-0.1, -2.895], [-0.19, -2.86], [-0.235, -2.78], [-0.255, -2.6], [-0.275, -2.44], [-0.285, -2.37], [-0.28, -2.31], [-0.29, -2.22], [-0.325, -2.18], [-0.37, -2.2], [-0.385, -2.34], [-0.375, -2.6], [-0.33, -2.88], [-0.22, -3.0], [0.05, -3.03], [0.2, -3.0]]
const FIANCHI = [-1, -0.9, -0.68, -0.62, 0.62, 0.68, 0.9, 1]
function sedile(largo, base, dentro) {
  const scuro = new THREE.Color(base).multiplyScalar(0.55).getHex(), filo = new THREE.Color(dentro).multiplyScalar(0.6).getHex(), n = PROFILO_SEDILE.length - 1
  return griglia(FIANCHI.length - 1, n, (i, j) => {
    const u = FIANCHI[i], [z, y] = PROFILO_SEDILE[j], davanti = j >= 2 && j <= 11, testa = j >= 10 && j <= 13, a = Math.abs(u)
    const gonfio = davanti && !testa && a > 0.65 && a < 0.95 ? 0.028 : 0, stretto = testa ? 0.72 : 1, orlo = a === 1 ? 0.8 : 1
    const zc = j < 5 || j > 16 ? 0 : -0.31, yc = j < 5 || j > 16 ? -2.95 : -2.5
    const su = j <= 5 ? 1 : 0
    return [u * largo / 2 * stretto, (yc + (y - yc) * (a === 1 && su ? orlo : 1)) + gonfio * su, zc + (z - zc) * (a === 1 && !su ? orlo : 1) + gonfio * (1 - su), a < 0.65 && davanti && !testa ? (j === 5 || j === 6 ? filo : dentro) : davanti || testa ? base : scuro]
  })
}

/** Seggiola a N posti di un impianto: telaio, sedili, cupola (vetro e cornice) e le versioni leggere per lontano. */
export function seggiola(posti, nome) {
  const C = STILI[nome] ?? STILI.Enzian, P = largoPosto(posti), L = posti * P, M = L / 2, F = C.ferro, X = M + 0.06, YG = -1.42
  const xs = Array.from({ length: posti }, (_, i) => -M + P / 2 + i * P), bordoZ = -0.3
  const ferro = [], barra = [] // la barra coi poggiapiedi si alza in stazione: è una maglia a parte
  if (C.semplice) { // la vecchia biposto: un braccio solo a manico d'ombrello, tubi in vista
    ferro.push([gomiti([[0.3, 0, 0], [0.34, -0.5, 0], [0.34, -1.2, 0], [0, -1.62, -0.1], [0, -1.85, -0.3]], 0.04, 0.3), F], [asta([-X, -1.85, -0.3], [X, -1.85, -0.3], 0.03, 7), F])
  } else {
    ferro.push(...braccio(YG, F))
    // il giogo di lamiera, alto al centro, con le due staffe imbottite che tengono l'anello
    const g = M * 0.72, h = C.alto
    ferro.push([lamiera([[-g, YG - 0.17], [g, YG - 0.17], [g, YG - 0.06], [0.14, YG - 0.12 + h], [-0.14, YG - 0.12 + h], [-g, YG - 0.06]], 0.1), C.giogo, 0, 0, -0.05], [cil(0.035, 0.035, 0.16, 8), SCURO, 0, YG - 0.02, -0.05, PI / 2])
    for (const s of [-1, 1]) ferro.push([box(0.17, 0.26, 0.17), C.giogo, s * g, -1.62, -0.09], [box(0.19, 0.05, 0.19), SCURO, s * g, -1.62, -0.09], [cil(0.016, 0.016, 0.2, 6), ACCIAIO, s * g + 0.05, -1.54, -0.09, PI / 2], [cil(0.016, 0.016, 0.2, 6), ACCIAIO, s * g - 0.05, -1.7, -0.09, PI / 2])
    for (const z of [-0.09, 0.09]) ferro.push([asta([0.34, -0.98, z], [M * 0.42, YG - 0.02 + h * 0.4, z * 0.7 - 0.05], 0.016, 6), ACCIAIO], [asta([0.34, -0.98, z], [0.34 + (M * 0.42 - 0.34) * 0.55, -0.98 + (YG + 0.96 + h * 0.4) * 0.55, z * 0.85 - 0.02], 0.027, 7), SCURO], [cil(0.03, 0.03, 0.05, 7), SCURO, 0.34, -0.98, z, PI / 2]) // i due ammortizzatori che frenano il dondolio
    ferro.push([tubo([[0.42, -0.4, 0.04], [0.5, -0.95, 0.06], [0.62, -1.3, 0.02], [g * 0.9, -1.34, -0.02], [X, -1.66, -0.12]], 0.011, 16, 4), SCURO]) // il cavo che comanda la cupola
  }
  // l'anello: su un fianco, sopra le teste, giù dall'altro, e i due tubi sotto i sedili
  const YA = C.semplice ? -1.85 : -1.68, R = 0.036, zA = C.semplice ? -0.3 : -0.1
  if (!C.semplice) ferro.push([gomiti([[-X, -2.98, -0.38], [-X, -2.45, -0.46], [-X, YA, zA], [X, YA, zA], [X, -2.45, -0.46], [X, -2.98, -0.38]], R, 0.32, 8), F])
  else for (const s of [-1, 1]) ferro.push([gomiti([[s * X, -1.85, -0.3], [s * X, -2.5, -0.42], [s * X, -3.0, -0.36]], R * 0.8, 0.2), F])
  ferro.push([asta([-X, -3.05, -0.08], [X, -3.05, -0.08], 0.045, 8), 0x1b1f25], [asta([-X, -2.62, -0.41], [X, -2.62, -0.41], 0.03, 7), 0x1b1f25])
  for (const s of [-1, 1]) {
    const x = s * X
    ferro.push([gomiti([[x, -2.98, -0.38], [x, -3.05, -0.1], [x, -2.98, 0.2]], R * 0.9, 0.12), F],
      [box(0.05, 0.09, 0.09), SCURO, x, BARRA.y, BARRA.z])
    barra.push([gomiti([[x, BARRA.y, BARRA.z], [x, -2.46, -0.1], [x, -2.62, 0.3], [x - s * 0.1, -2.66, 0.34]], 0.024, 0.12), F], [box(0.06, 0.06, 0.3), SCURO, x, -2.49, -0.02, 0.32])
    if (!C.semplice) ferro.push([box(0.05, 0.36, 0.42), 0x1a1e23, s * (M + 0.03), -2.78, -0.12], [cil(0.05, 0.05, 0.08, 12), SCURO, x, PERNO.y, PERNO.z - 0.06, 0, 0, PI / 2]) // fianchetto e perno della cupola
  }
  barra.push([asta([-X + 0.1, -2.66, 0.34], [X - 0.1, -2.66, 0.34], 0.026, 8), F], [asta([-X + 0.16, -2.66, 0.34], [X - 0.16, -2.66, 0.34], 0.036, 8), SCURO])
  // un poggiapiedi per posto: l'asta scende fra le ginocchia, la traversa sta sotto gli sci
  const passi = C.semplice ? [0] : xs
  for (const x of passi) barra.push([gomiti([[x, -2.66, 0.34], [x, -3.0, 0.37], [x, -3.36, 0.28], [x, -3.47, 0.1]], 0.017, 0.16, 5), F], [asta([x - (C.semplice ? 0.5 : 0.19), -3.47, 0.09], [x + (C.semplice ? 0.5 : 0.19), -3.47, 0.09], 0.02, 6), C.semplice ? F : SCURO])
  const sedili = []
  if (C.semplice) { // doghe rosse
    for (let k = 0; k < 5; k++) sedili.push([box(L - 0.02, 0.028, 0.085), C.sedile, 0, -2.905 - 0.012 * Math.abs(k - 2), 0.17 - k * 0.095], [box(L - 0.02, 0.085, 0.028), C.sedile, 0, -2.76 + k * 0.095, -0.275 - k * 0.018, -0.18])
  } else xs.forEach((x, i) => { const pieno = C.alterno && i % 2 === 0; sedili.push([sedile(P - 0.012, C.sedile, C.alterno && !pieno ? 0x1b2028 : C.inserto), null, x]) })
  if (!C.semplice) { // un filo di neve sul tubo alto e sul giogo, e lo strato consumato sul bordo dei sedili
    const NEVE = 0xeef3f9; sedili.push([asta([-X + 0.3, YA + 0.03, zA], [X - 0.3, YA + 0.03, zA], 0.03, 5), NEVE], [box(M * 0.5, 0.035, 0.1), NEVE, -M * 0.4, YG - 0.02 + C.alto * 0.36, -0.05, 0, 0, Math.atan2(C.alto - 0.06, M * 0.72) * 0.95], [box(M * 0.5, 0.035, 0.1), NEVE, M * 0.4, YG - 0.02 + C.alto * 0.36, -0.05, 0, 0, -Math.atan2(C.alto - 0.06, M * 0.72) * 0.95])
  }
  // il numero sta sul giogo, davanti e dietro (sulla biposto, sul tubo)
  const yn = C.semplice ? -1.42 : YG - 0.09, xn = C.semplice ? 0.24 : 0, zn = C.semplice ? 0.06 : 0.058
  const out = { barra: colorati(barra), numero: targhette([[0.3, 0.17, xn, yn, zn - 0.05, 0], [0.3, 0.17, xn, yn, -zn - 0.05, PI]]), telaio: colorati(ferro), sedili: colorati(sedili), stile: C, semplice: !!C.semplice }
  if (!C.senzaCupola) Object.assign(out, cupola(posti, C, M))

  // da lontano: poche facce, ma la stessa sagoma: braccio, giogo, anello, sedili, gente e cupola alzata o chiusa
  const poco = [[box(0.32, 0.3, 0.32), 0x6f787f, 0.2, 0.05], ...(C.semplice ? [] : [[box(0.12, 0.03, 0.58), 0xc3c9ce, 0.18, 0.335]]), [asta([0.36, 0, 0], [0.38, -0.8, 0], 0.05, 4), F], [asta([0.38, -0.8, 0], [0, C.semplice ? -1.85 : YG, C.semplice ? -0.3 : 0], 0.05, 4), F],
    [box(L, 0.72, 0.09), C.sedile, 0, -2.56, -0.32, -0.1], [box(L, 0.09, 0.42), C.inserto, 0, -2.94, 0], [box(L, 0.04, 0.04), F, 0, -2.66, 0.34], [box(L, 0.04, 0.05), F, 0, -3.47, 0.09]]
  if (!C.semplice) poco.push([lamiera([[-M * 0.72, YG - 0.2], [M * 0.72, YG - 0.2], [0.14, YG - 0.1 + C.alto], [-0.14, YG - 0.1 + C.alto]], 0.1, 0.004), C.giogo, 0, 0, -0.05])
  poco.push([gomiti([[-X, -2.98, -0.38], [-X, -2.45, -0.46], [-X, YA, zA], [X, YA, zA], [X, -2.45, -0.46], [X, -2.98, -0.38]], 0.045, 0.32, 3), F])
  const gente = occupati(posti).flatMap((i) => { const x = seduto(posti, i), c = GIACCHE[(i * 7 + posti) % GIACCHE.length]; return [[box(0.36, 0.52, 0.24), c, x, -2.58, -0.12], [new THREE.OctahedronGeometry(0.15, 1), GIACCHE[(i * 5 + 3) % GIACCHE.length], x, -2.17, -0.1], [box(0.3, 0.15, 0.44), 0x20262d, x, -2.8, 0.1], [box(0.28, 0.5, 0.15), 0x2a3037, x, -3.12, 0.28], [box(0.24, 0.03, 1.3), 0x1b56a8, x, -3.4, 0.25]] })
  if (C.senzaCupola) { out.lontanoSu = colorati([...poco, ...gente]); out.lontanoGiu = colorati(poco) } else {
    const scuro = new THREE.Color(C.vetro).lerp(new THREE.Color(0x8aa0b4), nome === 'Malga Calice' ? 0.06 : 0.3).getHex(), W = M + 0.11
    const volta = (alzata) => griglia(6, 8, (i, j) => { // la cupola come guscio pieno
      const g = APRE + (CHIUDE - APRE) * j / 8, [t, k] = [[-1, 0.8], [-0.96, 0.97], [-0.5, 1], [0, 1], [0.5, 1], [0.96, 0.97], [1, 0.8]][i], [z, y] = arco(g - (alzata ? ALZATA : 0), k)
      return [t * W, PERNO.y + y, PERNO.z + z, g < C.pannello ? C.fascia : scuro]
    })
    out.lontanoSu = colorati([...poco, ...gente, [volta(true), null]]); out.lontanoGiu = colorati([...poco, [volta(false), null]])
  }
  return out
}
const GIACCHE = [0xc72a22, 0x1b56a8, 0x14161b, 0xd9a016, 0x2f8f5b, 0xe9edf0, 0x7a2f86, 0xe06a1c]

const APRE = 1.66, CHIUDE = -0.86 // angoli (radianti) del bordo alto e di quello basso, visti dal perno
const arco = (g, k = 1) => [0.92 * k * Math.cos(g), 0.85 * k * Math.sin(g)] // [z, y] rispetto al perno

/** La cupola chiusa, attorno al perno: vetro fumé con gli spigoli tondi, pannello pieno in basso, guarnizioni e maniglia. */
function cupola(posti, C, M) {
  const W = M + 0.11, T = [-1, -0.988, -0.955, -0.88, 0, 0.88, 0.955, 0.988, 1], K = [0.8, 0.9, 0.962, 0.992, 1, 0.992, 0.962, 0.9, 0.8]
  const guscio = (g0, g1, n, f = 1, tinta) => griglia(T.length - 1, n, (i, j) => { const [z, y] = arco(g0 + (g1 - g0) * j / n, K[i] * f); return [T[i] * W, PERNO.y + y, PERNO.z + z, tinta] })
  const fianco = (s, g0, g1, n, f = 1, tinta) => griglia(1, n, (i, j) => { const [z, y] = arco(s > 0 ? g0 + (g1 - g0) * j / n : g1 + (g0 - g1) * j / n, i ? 0.8 * f : 0.05); return [s * W, PERNO.y + y, PERNO.z + z, tinta] })
  const nudo = (g) => { const q = g.toNonIndexed(); return q }
  const vetro = mergeGeometries([guscio(APRE, C.pannello, 14), fianco(-1, APRE, C.pannello, 10), fianco(1, APRE, C.pannello, 10)].map(nudo))
  const bordo = [], luce = new THREE.Color(C.fascia).lerp(new THREE.Color(0xffffff), 0.12).getHex()
  // il pannello pieno, doppio: fuori il colore, dentro il nero
  bordo.push([guscio(C.pannello, CHIUDE, 8, 1.006, C.fascia), null], [fianco(-1, C.pannello, CHIUDE, 6, 1.006, C.fascia), null], [fianco(1, C.pannello, CHIUDE, 6, 1.006, C.fascia), null])
  const riga = (g, r, colore, f = 1.004) => bordo.push([anelli(T.map((t, i) => { const [z, y] = arco(g, K[i] * f); return new THREE.Vector3(t * W, PERNO.y + y, PERNO.z + z) }), r, 6), colore])
  riga(APRE, 0.024, SCURO); riga(CHIUDE, 0.026, SCURO); riga(C.pannello, 0.012, SCURO); riga(0.95, 0.007, SCURO)
  if (C.pannello > -0.1) { riga(C.pannello - 0.1, 0.006, luce); riga(CHIUDE + 0.13, 0.006, luce) } // le nervature del pannello
  for (const s of [-1, 1]) {
    const x = s * (W + 0.004), P = (g, k) => { const [z, y] = arco(g, k); return [x, PERNO.y + y, PERNO.z + z] }
    bordo.push([anelli(Array.from({ length: 12 }, (_, i) => V3(P(APRE + (CHIUDE - APRE) * i / 11, 0.8))), 0.016, 5), SCURO], [asta(P(0, 0.02), P(CHIUDE, 0.8), 0.02, 6), C.ferro], [asta(P(0, 0.02), P(APRE, 0.8), 0.014, 5), C.ferro], [cil(0.06, 0.06, 0.05, 12), SCURO, x, PERNO.y, PERNO.z, 0, 0, PI / 2])
  }
  { const [z, y] = arco(CHIUDE + 0.1, 1.05); bordo.push([gomiti([[-0.35, PERNO.y + y - 0.02, PERNO.z + z - 0.05], [-0.35, PERNO.y + y, PERNO.z + z], [0.35, PERNO.y + y, PERNO.z + z], [0.35, PERNO.y + y - 0.02, PERNO.z + z - 0.05]], 0.012, 0.05, 5), ACCIAIO]) }
  return { vetro, bordo: colorati(bordo) }
}

export const occupati = (posti) => Array.from({ length: posti }, (_, i) => i).filter((i) => posti <= 2 || (i * 5 + posti) % 3 !== 0)
export const seduto = (posti, i) => (i + 0.5 - posti / 2) * largoPosto(posti)
/** Sciatori seduti, rivolti dove va la seggiola. */
export function genteSeduta(F, posti) {
  return gruppoDiGente(F, occupati(posti).map((i) => ({ posa: 'sospeso', giacca: i * 7 + posti, x: seduto(posti, i), y: -3.38, z: -0.08, giro: (i % 3 - 1) * 0.08, scala: posti > 6 ? 0.93 : 0.97 })))
}
/** I loro sci, appesi agli scarponi con le punte avanti. */
export function sciSeduti(posti) {
  const p = []
  for (const i of occupati(posti)) for (const l of [-1, 1]) {
    const x = seduto(posti, i) + l * 0.115, colore = [0x1b56a8, 0xc72a22, 0x14161b, 0xd9a016][(i * 3 + posti) % 4]
    p.push([box(0.085, 0.022, 1.3), colore, x, -3.395, 0.26, 0.02], [box(0.082, 0.02, 0.14), colore, x, -3.39, 0.96, -0.2], [box(0.07, 0.018, 0.11), colore, x, -3.35, 1.07, -0.55], [box(0.05, 0.05, 0.3), 0x22262c, x, -3.365, 0.24])
  }
  return colorati(p)
}

/** Gli sci di chi sta in piedi, a terra: posti = [[x, z]...]. */
export const sciAiPiedi = (posti = [[0, 0]]) => colorati(posti.flatMap(([X, Z]) => [-0.11, 0.11].flatMap((x) => [[box(0.085, 0.022, 1.5), 0x1657b8, X + x, -0.005, Z + 0.1], [box(0.08, 0.02, 0.15), 0x1657b8, X + x, 0.022, Z + 0.92, -0.32], [box(0.07, 0.035, 0.3), 0x1d2126, X + x, 0.02, Z]])))

// ───────── La cabina da otto: più larga a metà che in cima, montanti chiari, grandi vetri scuri, porte sui fianchi
// Ogni riga del profilo: [quota, mezza larghezza, mezza profondità, raggio degli spigoli]
const PROFILO = [[-3.68, 0.6, 0.62, 0.12], [-3.62, 0.79, 0.8, 0.12], [-3.46, 0.87, 0.87, 0.11], [-2.86, 1.05, 1.0, 0.1], [-2.76, 1.06, 1.01, 0.1], [-2.3, 0.976, 0.965, 0.1], [-1.86, 0.87, 0.9, 0.1], [-1.74, 0.82, 0.86, 0.12], [-1.65, 0.72, 0.77, 0.16], [-1.6, 0.5, 0.56, 0.2], [-1.585, 0.2, 0.26, 0.15]]
/** Il giro della scocca a una quota: p da 0 a 8, i tratti pari sono le facce (+x, +z, −x, −z), i dispari gli spigoli. */
function giro(y, p, f = 0) {
  let i = 0; while (i < PROFILO.length - 2 && y > PROFILO[i + 1][0]) i++
  const A = PROFILO[i], B = PROFILO[i + 1], t = Math.min(1, Math.max(0, (y - A[0]) / (B[0] - A[0]))), [, w0, d0, r0] = A.map((v, k) => v + (B[k] - v) * t)
  const w = w0 + f, d = d0 + f, r = Math.max(0.01, r0 + f), q = ((p % 8) + 8) % 8, k = Math.floor(q), u = q - k, cx = w - r, cz = d - r
  const tonda = 0.045 * Math.min(1, Math.max(0, (y + 3.6) / 0.5)) * Math.min(1, Math.max(0, (-1.6 - y) / 0.25)) * (1 - (2 * u - 1) ** 2) // vetri e lamiere non sono mai piani: tirano in fuori verso il mezzo
  const angolo = (sx, sz, a) => [sx * cx + Math.cos(a) * r, y, sz * cz + Math.sin(a) * r]
  switch (k) {
    case 0: return [w + tonda, y, cz * (2 * u - 1)]
    case 1: return angolo(1, 1, u * PI / 2)
    case 2: return [cx * (1 - 2 * u), y, d + tonda]
    case 3: return angolo(-1, 1, PI / 2 + u * PI / 2)
    case 4: return [-w - tonda, y, cz * (1 - 2 * u)]
    case 5: return angolo(-1, -1, PI + u * PI / 2)
    case 6: return [cx * (2 * u - 1), y, -d - tonda]
    default: return angolo(1, -1, 1.5 * PI + u * PI / 2)
  }
}
/** Un lembo della scocca fra due quote e due punti del giro, sporgente di `f` metri. Le righe cadono sui cambi di piega. */
function lembo(y0, y1, p0, p1, f = 0, fitto = 4) {
  const ys = [y0, ...PROFILO.map((r) => r[0]).filter((y) => y > y0 + 1e-3 && y < y1 - 1e-3), y1], ps = [p0]
  for (let k = Math.floor(p0); k < p1; k++) { const n = k % 2 ? fitto : fitto < 2 ? 2 : y1 - y0 > 0.3 ? 6 : 4; for (let j = 0; j <= n; j++) { const q = k + j / n; if (q > ps.at(-1) + 1e-4 && q < p1 - 1e-4) ps.push(q) } }
  ps.push(p1)
  const g = griglia(ys.length - 1, ps.length - 1, (i, j) => giro(ys[i], ps[j], f)), uv = []
  for (let i = 0; i < ys.length; i++) for (let j = 0; j < ps.length; j++) uv.push(1 - (ps[j] - p0) / (p1 - p0), (ys[i] - y0) / (y1 - y0))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g
}
/** Gli angoli tondi di un vetro: la gomma riempie lo spigolo fra montante e traversa. */
function angoli(p0, p1, y0, y1, f, r = 0.09) {
  const g = []; for (const [y, su] of [[y0, 1], [y1, -1]]) { const A = giro(y, p0), B = giro(y, p1), perM = (p1 - p0) / Math.hypot(A[0] - B[0], A[2] - B[2])
    for (let k = 0; k < 5; k++) { const a = k / 5 * r, b = (k + 1) / 5 * r, l = (r - Math.sqrt(r * r - (r - (a + b) / 2) ** 2)) * perM, [ya, yb] = [y + su * a, y + su * b].sort((m, n) => m - n); g.push([lembo(ya, yb, p0, p0 + l, f, 1), 0x12151a], [lembo(ya, yb, p1 - l, p1, f, 1), 0x12151a]) } } return g
}
const SOTTO = -3.06, SOPRA = -1.8 // dove cominciano e finiscono i vetri

/** Il vano della porta sul lato +x (quello del marciapiede): fra questi due punti del giro la scocca è aperta. */
const VANO = [0.985, 8.015], ANTE = [[0.015, 0.497], [0.503, 0.985]], BASSO = -3.6
export function cabina() {
  const CHIARO = 0xe6eaee, NERO = 0x12151a, ARG = 0xa7b0b8, TETTO = -1.6
  const ferro = [...braccio(-1.42, 0x8d959d, 0.055), [box(0.24, 0.12, 0.3), 0x6b747c, 0, -1.45], [cil(0.05, 0.05, 0.34, 10), SCURO, 0, -1.45, 0, PI / 2],
    // il castelletto sul tetto: due staffe, le longherine e gli ammortizzatori
    [box(0.1, 0.2, 0.09), 0x7d868e, 0, -1.54, 0.2], [box(0.1, 0.2, 0.09), 0x7d868e, 0, -1.54, -0.2], [box(1.2, 0.05, 0.1), 0x9aa3ab, 0, TETTO + 0.03, 0.2], [box(1.2, 0.05, 0.1), 0x9aa3ab, 0, TETTO + 0.03, -0.2]]
  for (const s of [-1, 1]) ferro.push([gomiti([[s * 0.6, -1.7, -0.72], [s * 0.6, -1.56, -0.6], [s * 0.6, -1.56, 0.6], [s * 0.6, -1.7, 0.72]], 0.024, 0.12), ARG], [cil(0.032, 0.032, 0.26, 8), SCURO, s * 0.32, -1.52, 0, 0, 0, s * 0.9])
  const guscio = [[lembo(-3.68, BASSO, 0, 8), CHIARO], [lembo(BASSO, SOTTO, ...VANO), CHIARO], [lembo(SOPRA, -1.585, 0, 8), CHIARO], [box(0.4, 0.006, 0.5), CHIARO, 0, -1.584], [box(1.24, 0.02, 1.26), 0x4d545b, 0, -3.675]]
  // dentro: il rivestimento di plastica dei montanti e la fascia grigia sotto i vetri
  for (const c of [1, 3, 5, 7]) guscio.push([lembo(SOTTO, SOPRA, c - 0.03, c + 1.03, -0.028), 0xaab1b7]); guscio.push([lembo(BASSO, SOTTO - 0.03, 1.02, 6.98, -0.03, 2), 0x7f878e])
  // montanti sugli spigoli e sui lati delle porte
  for (const c of [1, 3, 5, 7]) guscio.push([lembo(SOTTO - 0.02, SOPRA + 0.02, c - 0.045, c + 1.045, 0.014), CHIARO])
  for (const c of [4]) for (const u of [0.27, 0.73]) guscio.push([lembo(SOTTO, SOPRA, c + u - 0.014, c + u + 0.014, 0.012), CHIARO])
  const nero = [], ante = [[], []]
  // guarnizioni di gomma: sopra, sotto, attorno ai montanti, in mezzo alle porte; fughe della scocca
  nero.push([lembo(SOTTO - 0.035, SOTTO + 0.02, ...VANO, 0.006), NERO], [lembo(SOPRA - 0.02, SOPRA + 0.03, 0, 8, 0.006), NERO], [lembo(-3.5, -3.485, ...VANO, 0.004), 0x3a4148], [lembo(-1.752, -1.74, 0, 8, 0.004), 0x3a4148])
  for (const c of [1, 3, 5, 7]) nero.push([lembo(SOTTO, SOPRA, c - 0.062, c + 1.062, 0.007), NERO])
  for (const c of [2, 6]) nero.push(...angoli(c + 0.062, c + 0.938, SOTTO + 0.018, SOPRA - 0.018, 0.008, 0.13)); nero.push(...angoli(4.01, 4.27, SOTTO + 0.018, SOPRA - 0.018, 0.008), ...angoli(4.73, 4.99, SOTTO + 0.018, SOPRA - 0.018, 0.008))
  for (const c of [0, 4]) {
    const s = c ? -1 : 1, A = (z) => (c ? nero : ante[z < 0 ? 0 : 1]) // quello che sta sulla porta del marciapiede si muove con le ante
    if (c) nero.push([lembo(-3.6, SOPRA, c + 0.485, c + 0.515, 0.013), NERO]); for (const u of [0.02, 0.98]) nero.push([lembo(-3.6, SOTTO, c + u - 0.006, c + u + 0.006, 0.006), 0x3a4148])
    nero.push([box(0.05, 0.035, 1.5), ARG, s * 0.86, -1.79], [box(0.05, 0.05, 1.6), 0x5d656d, s * 0.88, -3.52]) // le guide delle porte
    // il portasci su ogni anta: vaschetta, pettine e archetto
    for (const z of [-0.45, 0.45]) {
      A(z).push([box(0.15, 0.03, 0.62), 0x5d656d, s * 1.0, -3.42, z], [box(0.02, 0.09, 0.62), ARG, s * 1.075, -3.38, z], [box(0.02, 0.34, 0.6), ARG, s * 1.0, -3.23, z, 0, 0, s * 0.28])
      for (let k = 0; k < 5; k++) A(z).push([box(0.13, 0.05, 0.018), ARG, s * 1.075, -3.1, z - 0.29 + k * 0.145], [box(0.14, 0.05, 0.018), ARG, s * 1.03, -3.36, z - 0.29 + k * 0.145])
    }
    for (const z of [-0.1, 0.1]) A(z).push([box(0.03, 0.26, 0.035), ARG, s * 1.06, -2.62, z]) // maniglie
  }
  // i paracolpi tondi nel punto più largo e lo zoccolo
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) nero.push([new THREE.SphereGeometry(0.088, 12, 8).scale(0.55, 0.9, 1).rotateY(-sx * sz * PI / 4), SCURO, sx * 1.082, -2.78, sz * 1.034], [box(0.2, 0.06, 0.2), 0x8d959d, sx * 0.66, -3.67, sz * 0.68])
  // le due ante: pannello, cornice chiara attorno al vetro, gomma sullo spigolo che chiude
  ANTE.forEach(([p, q], k) => {
    const o = k ? p : q, e = k ? q : p, S = (u, f) => [Math.min(u, u + f), Math.max(u, u + f)], v = k ? 1 : -1
    ante[k].push([lembo(BASSO, SOTTO, p, q, 0.004), CHIARO], [lembo(SOTTO - 0.035, SOTTO + 0.02, p, q, 0.012), NERO], [lembo(SOPRA - 0.035, SOPRA, p, q, 0.012), NERO], [lembo(SOTTO, SOPRA, ...S(o, v * 0.022), 0.014), NERO], [lembo(SOTTO, SOPRA, ...S(e, -v * 0.02), 0.012), NERO], [lembo(BASSO, SOTTO, ...S(e, -v * 0.03), 0.012), CHIARO], ...angoli(p + 0.012, q - 0.012, SOTTO + 0.015, SOPRA - 0.03, 0.013, 0.12),
      [lembo(BASSO + 0.07, SOTTO - 0.05, p, q, -0.03, 2), 0x8b939a], [lembo(BASSO + 0.02, SOPRA, k ? p - 0.007 : q - 0.004, k ? p + 0.004 : q + 0.007, k ? 0.001 : -0.002), NERO], // dentro il pannello grigio, in mezzo le due gomme che si toccano
      [box(0.05, 0.1, 0.05), 0x6b747c, 0.875, -1.79, v * 0.2], [box(0.05, 0.1, 0.05), 0x6b747c, 0.875, -1.79, v * 0.55], [cil(0.024, 0.024, 0.05, 8), SCURO, 0.86, -1.755, v * 0.2, 0, 0, PI / 2], [cil(0.024, 0.024, 0.05, 8), SCURO, 0.86, -1.755, v * 0.55, 0, 0, PI / 2],
      [lembo(BASSO + 0.02, BASSO + 0.05, p, q, 0.008), 0x3a4148], [lembo(SOTTO - 0.2, SOTTO - 0.185, p + 0.03, q - 0.03, 0.007), 0xb9c1c8]) // la fuga in basso e la piega della lamiera
  })
  // dentro: due panche coi cuscini uno per posto, schienali, pavimento di gomma chiara a righe, il palo in mezzo e la plafoniera
  for (const z of [-1, 1]) {
    nero.push([box(1.66, 0.05, 0.42), 0x59626a, 0, -3.08, z * 0.66], [box(1.5, 0.5, 0.04), 0x737c84, 0, -3.32, z * 0.84], [box(1.72, 0.03, 0.04), ARG, 0, -2.52, z * 0.93])
    for (let k = 0; k < 4; k++) nero.push([box(0.385, 0.08, 0.38), 0x23406e, -0.6 + k * 0.4, -3.02, z * 0.66], [box(0.385, 0.4, 0.06), 0x23406e, -0.6 + k * 0.4, -2.77, z * 0.9, z * 0.1])
  }
  nero.push([box(1.62, 0.02, 1.62), 0x6a7178, 0, -3.56], [box(1.0, 0.025, 0.09), 0xfffaf0, 0, -1.665], [box(1.08, 0.02, 0.16), ARG, 0, -1.65])
  for (let k = -3; k <= 3; k++) nero.push([box(1.5, 0.012, 0.03), 0x3f454b, 0, -3.546, k * 0.13])
  // il corrimano sopra i sedili, le cornici interne dei vetri, le bocchette dell'aria, l'interfono col bottone, la fuga della gomma a terra
  for (const z of [-1, 1]) {
    nero.push([gomiti([[-0.66, -1.72, z * 0.62], [-0.66, -1.86, z * 0.62], [0.66, -1.86, z * 0.62], [0.66, -1.72, z * 0.62]], 0.016, 0.07, 6), ARG], [box(1.34, 0.05, 0.05), 0x9aa2a9, 0, -3.055, z * 0.905])
    for (const x of [-0.42, 0.42]) { nero.push([box(0.3, 0.012, 0.12), 0x3a4148, x, -1.7, z * 0.5]); for (let k = -2; k <= 2; k++) nero.push([box(0.28, 0.008, 0.008), ARG, x, -1.708, z * 0.5 + k * 0.022]) }
    for (let k = 0; k < 4; k++) nero.push([box(0.3, 0.012, 0.012), 0x162c4e, -0.6 + k * 0.4, -2.63, z * 0.862], [box(0.3, 0.012, 0.012), 0x162c4e, -0.6 + k * 0.4, -2.77, z * 0.868])
  }
  nero.push([box(0.11, 0.2, 0.03), 0xd7dce0, -0.83, -2.22, 0.83, 0, 3 * PI / 4], [box(0.04, 0.04, 0.012), 0xc81e1e, -0.815, -2.18, 0.815, 0, 3 * PI / 4], [box(0.07, 0.05, 0.012), 0x22272c, -0.815, -2.26, 0.815, 0, 3 * PI / 4])
  // il finestrino scorrevole in alto, sul lato chiuso
  nero.push([lembo(-2.13, -2.11, 4.28, 4.72, 0.01), NERO], [lembo(-2.13, SOPRA, 4.49, 4.51, 0.01), NERO], [box(0.03, 0.05, 0.07), ARG, -0.965, -2.06, 0.05])
  // sopra la porta la trave del meccanismo coi due bracci; sul tetto l'antenna, il faretto a led, la botola e le prese d'aria
  ferro.push([box(0.07, 0.07, 1.5), 0x6b747c, 0.83, -1.735], [cil(0.03, 0.03, 0.22, 8), ACCIAIO, 0.8, -1.7, 0, PI / 2]); for (const z of [-0.32, 0.32]) ferro.push([asta([0.8, -1.69, z * 0.3], [0.88, -1.7, z], 0.012, 5), ACCIAIO], [cil(0.022, 0.022, 0.03, 8), SCURO, 0.885, -1.715, z])
  nero.push([cil(0.005, 0.009, 0.42, 5), SCURO, -0.56, -1.36, -0.5, 0.12], [cil(0.03, 0.035, 0.05, 8), SCURO, -0.56, -1.575, -0.5], [box(0.34, 0.05, 0.1), 0x3a4148, 0, -1.665, 0.74, 0.5], [box(0.28, 0.012, 0.06), 0xf4f8ff, 0, -1.67, 0.79, 0.5 + PI / 2], [box(0.36, 0.04, 0.36), 0xcfd5da, -0.3, -1.575, 0.46], [cil(0.05, 0.05, 0.03, 8), SCURO, -0.3, -1.55, 0.46])
  // la neve che viaggia sul tetto: più alta in mezzo, mangiata dove passa il castelletto
  nero.push([griglia(10, 10, (i, j) => { const u = i / 5 - 1, v = j / 5 - 1, m = Math.max(Math.abs(u), Math.abs(v)), k = Math.max(0, 1 - m ** 6); return [-u * 0.73, -1.655 + 0.15 * k ** 0.5 + 0.012 * Math.sin(u * 7 + v * 5), v * 0.78, 0xeff4fa] }), null])
  const vetro = lembo(SOTTO, SOPRA, ...VANO, -0.006)
  const numero = mergeGeometries([[2.38, 2.62], [6.38, 6.62], [4.42, 4.58]].map(([a, b]) => lembo(-3.4, -3.2, a, b, 0.006)))
  const lontano = colorati([[box(0.32, 0.3, 0.32), 0x6f787f, 0.2, 0.05], [box(0.12, 0.03, 0.58), 0xc3c9ce, 0.18, 0.335], [asta([0.36, 0, 0], [0.38, -0.85, 0], 0.055, 4), 0x8d959d], [asta([0.38, -0.85, 0], [0, -1.5, 0], 0.055, 4), 0x8d959d], [lembo(-3.68, SOTTO, 0, 8, 0, 1), CHIARO], [lembo(SOTTO, SOPRA, 0, 8, -0.004, 1), 0x1a2530], [lembo(SOPRA, -1.585, 0, 8, 0, 1), CHIARO], [box(0.4, 0.006, 0.5), CHIARO, 0, -1.584],
    ...[1, 3, 5, 7].map((c) => [lembo(SOTTO, SOPRA, c - 0.05, c + 1.05, 0.012, 1), CHIARO]), ...[0, 4].flatMap((c) => [0.27, 0.73].map((u) => [lembo(SOTTO, SOPRA, c + u - 0.016, c + u + 0.016, 0.01, 1), CHIARO])), ...[-1, 1].map((s) => [box(0.12, 0.36, 1.5), 0x7d868e, s * 1.02, -3.25])])
  return { ferro: colorati(ferro), guscio: colorati(guscio), vetro, nero: colorati(nero), ante: ante.map(colorati), vetriAnte: ANTE.map(([a, b]) => lembo(SOTTO, SOPRA, a, b, -0.004)), numero, lontano }
}
/** Il marchio della skiarea in basso sulle due testate vetrate, come sulle cabine vere. */
export function targaCabina() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d')
  const forma = (colore, ...p) => { x.fillStyle = colore; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.fill() }
  x.fillStyle = 'rgba(8,11,15,.82)'; x.fillRect(0, 0, 512, 256)
  forma('#d3222a', 60, 128, 92, 36, 124, 36, 128, 128, 100, 128, 104, 72, 84, 128); forma('#2076c8', 132, 128, 136, 58, 188, 36, 240, 128, 202, 128, 178, 78, 162, 128)
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '700 46px "Barlow Condensed", sans-serif'; x.fillText('Ratschings-Jaufen', 60, 168, 420); x.fillText('Racines-Giovo', 60, 214, 420)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const g = mergeGeometries([lembo(-3.04, -2.62, 2.02, 2.98, 0.002), lembo(-3.04, -2.62, 6.02, 6.98, 0.002)].map((q) => q.toNonIndexed()))
  return { g, m: new THREE.MeshStandardMaterial({ map: t, roughness: 0.25, metalness: 0.2, side: THREE.DoubleSide, transparent: true }) }
}
/** Quattro persone sedute in cabina, due per panca, faccia a faccia. */
export const genteCabina = (F) => gruppoDiGente(F, [[-0.42, -0.6, 0, 1], [0.42, -0.6, 0, 3], [-0.42, 0.6, PI, 4], [0.42, 0.6, PI, 6]].map(([x, z, giro, giacca]) => ({ posa: 'sospeso', giacca, x, y: -3.54, z, giro, scala: 0.88 })))
/** Uno sci visto per bene: sciancrato, con la spatola che si alza, lamine e attacco. Sta lungo y, la soletta guarda −x. */
function sciVero(lungo, tinta, seme) {
  const largo = (v) => 0.034 + 0.017 * Math.abs(2 * v - 1) ** 2 - (v > 0.93 ? 0.05 * ((v - 0.93) / 0.07) ** 2 : 0) - (v < 0.03 ? 0.01 : 0), alza = (v) => (v > 0.86 ? 0.075 * ((v - 0.86) / 0.14) ** 2 : 0) + 0.008 * Math.sin(v * PI), scuro = new THREE.Color(tinta).multiplyScalar(0.3).getHex(), V = [0, 0.02, 0.2, 0.36, 0.42, 0.62, 0.78, 0.88, 0.94, 0.98, 1]
  const faccia = (x, col, verso) => griglia(V.length - 1, 2, (i, j) => [x + alza(V[i]), (V[i] - 0.5) * lungo, verso * (j - 1) * largo(V[i]), col(V[i], j)])
  return [[faccia(0.016, (v) => ((v * 7 + seme) % 2.2 < 0.8 ? scuro : v > 0.8 ? 0xe9edf0 : tinta), -1), null], [faccia(0, () => 0x1a1d21, 1), null], [box(0.03, 0.09, 0.055), 0x22262c, 0.034, 0.1 * lungo, 0], [box(0.04, 0.12, 0.05), 0x22262c, 0.038, -0.08 * lungo, 0], [box(0.02, 0.2, 0.045), 0x8d959d, 0.026, 0.01 * lungo, 0]]
}
/** Gli sci di chi è dentro, infilati a coppie nei portasci della porta chiusa, soletta contro soletta. */
export function sciCabina() {
  const p = []; [[-0.55, 0xc72a22], [-0.405, 0x1b56a8], [-0.26, 0x1c8a5e], [0.33, 0xd9a016], [0.475, 0x14161b]].forEach(([z, c], k) => { const h = 1.6 + 0.07 * (k % 3); for (const s of [-1, 1]) { const y = -3.4 + h / 2; for (const [g, col] of sciVero(h, c, k)) p.push([g, col, -1.085 + (s > 0 ? 0.012 : -0.012) + (y + 2.6) * 0.0, y, z, 0, s > 0 ? 0 : PI, -0.09]) } })
  return colorati(p)
}

const RUMORE = `float hV(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float gV(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hV(i),hV(i+vec2(1,0)),f.x),mix(hV(i+vec2(0,1)),hV(i+vec2(1,1)),f.x),f.y); }`

/** Quanto si apre la porta (0–1) per l'anta 0 o 1: prima esce di qualche centimetro, poi scorre lungo la cabina. */
export const antaAperta = (m, k, u) => { const fuori = Math.min(1, u * 5), va = Math.max(0, (u - 0.12) / 0.88); return m.makeTranslation(0.075 * fuori, 0, (k ? 1 : -1) * 0.66 * va * va * (3 - 2 * va)) }
export const barraMossa = (m, u) => { const a = BARRA_SU * u, c = Math.cos(a), s = Math.sin(a), { y, z } = BARRA; return m.set(1, 0, 0, 0, 0, c, -s, y - c * y + s * z, 0, s, c, z - s * y - c * z, 0, 0, 0, 1) }

/** Il vetro vero riflette di più di taglio: lì diventa quasi pieno, di fronte si guarda dentro. */
export function vetrata(o, brina = false) {
  const m = new THREE.MeshStandardMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, ...o })
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ float taglio=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.5); diffuseColor.a=mix(diffuseColor.a,.94,taglio); }\n#include <opaque_fragment>')
    if (brina) { // il vetro delle cabine: brina negli angoli bassi, aloni, qualche riga di sci
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMio;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMio=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMio; ${RUMORE}`).replace('#include <color_fragment>', `#include <color_fragment>
        vec2 vq=vec2(vMio.x*1.3+vMio.z,vMio.y); float gelo=smoothstep(-2.62,-3.06,vMio.y-.3*(gV(vq*7.)-.5))*(.35+.65*gV(vq*34.)), alone=smoothstep(.55,.9,gV(vq*vec2(3.1,2.3)))*.12, riga=smoothstep(.95,.985,gV(vec2(vq.x*4.+vq.y*31.,vq.y*2.)))*.22;
        float sporco=clamp(gelo*.62+alone+riga,0.,.8); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.92),sporco); diffuseColor.a=mix(diffuseColor.a,.9,sporco);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.8,sporco);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-sporco;')
    }
  }
  m.customProgramCacheKey = () => 'vetrata' + brina; return m
}
export const vetroCabina = () => vetrata({ color: 0x2c4654, roughness: 0.05, metalness: 0.7, opacity: 0.3, envMapIntensity: 1.5 }, true)

/** Materiali comuni dei veicoli: il colore sta sui vertici, quindi bastano pochi. */
export function materialiVeicoli() {
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o })
  // la vernice di chi sta fuori tutto l'inverno: lucida in alto, velo di sale e graffi in basso, qualche colatura
  const vissuta = (m) => {
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMio;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMio=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vMio; ${RUMORE}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float giroV=vMio.x*1.3+vMio.z, sale=smoothstep(-2.75,-3.7,vMio.y)*(.35+.65*gV(vec2(giroV*7.,vMio.y*5.))), cola=smoothstep(.62,.9,gV(vec2(giroV*16.,vMio.y*.9)))*.5, graffio=smoothstep(.93,.97,gV(vec2(giroV*3.+vMio.y*22.,vMio.y*3.)))*smoothstep(-2.6,-3.1,vMio.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.63,.66),clamp(sale*.5+cola*.1,0.,1.)); diffuseColor.rgb*=1.-graffio*.35;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+sale*.4+cola*.12,0.,1.);')
    }
    m.customProgramCacheKey = () => 'vissuta'; return m
  }
  // sedili e ferri: la finta pelle ha grana, pieghe e punti lisi; il ferro zincato non è mai di un grigio solo
  const usata = (m, pelle) => {
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMio;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMio=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMio; ${RUMORE}`).replace('#include <color_fragment>', `#include <color_fragment>
        vec2 uq=vMio.xz*vec2(1.,1.2)+vMio.y*vec2(.73,1.31); float uv0=1.-smoothstep(3.,13.,length(vViewPosition)), u1=gV(uq*5.), u2=gV(uq*${pelle ? '150.' : '62.'}), liso=smoothstep(.62,.95,gV(uq*vec2(13.,4.)+9.))*uv0;
        diffuseColor.rgb*=.88+.2*u1+(u2-.5)*${pelle ? '.26' : '.2'}*uv0; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.55+vec3(${pelle ? '.09,.095,.1' : '.1,.095,.085'}),liso*${pelle ? '.3' : '.4'});`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(u1-.5)*.26+liso*.2${pelle ? '-.12*uv0*u2' : ''},.1,1.);`)
      if (pelle) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(uv0>.02){ float e=.02, h0=gV(uq*11.); vec3 pz=vec3(gV((uq+vec2(e,0.))*11.)-h0,(u2-.5)*.12,gV((uq+vec2(0.,e))*11.)-h0); normal=normalize(normal-pz*.75*uv0); }')
    }
    m.customProgramCacheKey = () => 'usata' + pelle; return m
  }
  const ferro = usata(std({ metalness: 0.6, roughness: 0.4 }), false)
  return {
    lontano: std({ metalness: 0.15, roughness: 0.5, side: THREE.DoubleSide }), ferro, morsa: materialeMorsa(ferro), sedile: usata(std({ metalness: 0.05, roughness: 0.62 }), true), scocca: vissuta(std({ metalness: 0.12, roughness: 0.22, envMapIntensity: 1.25, side: THREE.DoubleSide, shadowSide: THREE.BackSide })), numeri: numeri(),
    vetri: new Map(),
    cupola(C) { // una per impianto: ognuno ha il suo colore
      let m = this.vetri.get(C.vetro); if (!m) this.vetri.set(C.vetro, (m = vetrata({ color: C.vetro, roughness: 0.05, metalness: 0.65, opacity: C.opacita, envMapIntensity: 1.6 })))
      return m
    },
  }
}

/** I numeri da 1 a 100 su una tela sola: ogni istanza dice la sua cella (attributo «cella»). */
function numeri() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), L = 102.4
  for (let k = 0; k < 100; k++) {
    const u = (k % 10) * L, v = Math.floor(k / 10) * L; x.fillStyle = '#14181d'; x.fillRect(u, v, L, L); x.fillStyle = '#f4f6f8'; x.fillRect(u + 5, v + 8, L - 10, L - 16)
    x.fillStyle = '#10151b'; x.font = '800 86px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(u + L / 2, v + L / 2 + 4); x.scale(k > 98 ? 0.72 : 1, 1); x.fillText(String(k + 1), 0, 0); x.restore()
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 })
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float cella;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=vec2((mod(cella,10.)+clamp(uv.x,.03,.97))/10.,1.-(floor(cella/10.)+1.-clamp(uv.y,.03,.97))/10.);') }
  m.customProgramCacheKey = () => 'numeri'; return m
}
