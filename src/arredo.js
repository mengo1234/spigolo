// Quello che sta intorno agli impianti: reti, portali all'imbarco, tornelli, cartelli sui piloni, cannoni da neve.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { colorati } from './veicoli.js'
import { doppio, fondi, foglio, pannello, scatola, tinto } from './oggetti.js'

const PI = Math.PI
const cil = (r1, r2, h, k = 8) => new THREE.CylinderGeometry(r1, r2, h, k)
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)
let _foglio = null
/** La tela dei cartelli di piste e impianti. */
export const cartoleria = () => (_foglio ??= foglio(2048, 1280))
const zona = (...a) => cartoleria().zona(...a)
function tela(w, h, disegna) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; disegna(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}

/** Il marchio a due cime di Ratschings-Jaufen, disegnato dentro un quadrato di lato `l`. */
export function marchio(x, px, py, l) {
  const forma = (colore, p) => { x.fillStyle = colore; x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](px + a * l, py + b * l)); x.fill() }
  forma('#d3222a', [[0, 1], [0.3, 0.1], [0.52, 0.1], [0.56, 1], [0.38, 1], [0.39, 0.45], [0.2, 1]])
  forma('#2076c8', [[0.58, 1], [0.6, 0.38], [0.82, 0.05], [1.1, 1], [0.88, 1], [0.76, 0.6], [0.74, 1]])
}

// ───────── Reti di protezione: maglia a rombi che si vede attraverso, funi sopra e sotto, pali che pendono un poco
const reti = new Map()
export function materialeRete(colore) {
  let m = reti.get(colore); if (m) return m
  const t = tela(128, 128, (x) => { // sotto la trama c'è la stessa tinta a zero: da lontano la rete si fa velo, non bordo nero
    const c = new THREE.Color(colore), rgb = `${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0}`; x.fillStyle = `rgba(${rgb},.05)`; x.fillRect(0, 0, 128, 128); x.strokeStyle = colore; x.lineWidth = 4.4
    for (let i = -128; i <= 256; i += 32) for (const v of [1, -1]) { x.beginPath(); x.moveTo(i, v > 0 ? 0 : 128); x.lineTo(i + 128, v > 0 ? 128 : 0); x.stroke() }
  })
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  reti.set(colore, (m = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.8, emissive: new THREE.Color(colore).multiplyScalar(0.08) })))
  return m
}
const sbalzo = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v) }
/** Un filo sottile fra due punti: tre facce bastano. */
function filo(a, b, r, colore, out) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), g = new THREE.CylinderGeometry(r, r, L, 3, 1, true)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(L || 1))); out.push([g, colore, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2])
}
/** Una rete lungo i punti [x, z]: restituisce la maglia, i pali e le funi (un gruppo). */
export function rete(punti, colore = '#e8581c', alto = 1.3, quota = () => 0) {
  const pos = [], uv = [], idx = [], ferri = [], SOTTO = 3 // fra un palo e l'altro la rete fa tre pezzi, con la pancia
  let lungo = 0, seme = punti[0][0] * 3.7 + punti[0][1]
  for (let i = 0; i + 1 < punti.length; i++) {
    const [ax, az] = punti[i], [bx, bz] = punti[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 2.6)), nx = (bz - az) / (L || 1), nz = -(bx - ax) / (L || 1)
    let prima = null
    for (let k = 0; k <= n * SOTTO; k++) {
      const f = k / (n * SOTTO), t = (k % SOTTO) / SOTTO, sag = 4 * t * (1 - t), gonfia = sag * 0.09 * (sbalzo(seme + (k / SOTTO | 0)) - 0.35), X = ax + (bx - ax) * f, Z = az + (bz - az) * f, y = quota(X, Z), x = X + nx * gonfia, z = Z + nz * gonfia
      const giu = [x, y + 0.1 - sag * 0.02, z], su = [x, y + alto - sag * 0.1 * alto * 0.7, z]
      if (!i || k) {
        const v = pos.length / 3; pos.push(...giu, ...su); const u = (lungo + L * f) / 0.34; uv.push(u, 0, u, (su[1] - giu[1]) / 0.34); if (v) idx.push(v - 2, v, v - 1, v - 1, v, v + 1)
      }
      if (prima) { filo(prima.su, su, 0.011, 0x7d1712, ferri); if (k % SOTTO === 0 || SOTTO < 3) filo(prima.palo.giu, giu, 0.009, 0x7d1712, ferri) }
      if (k % SOTTO === 0) {
        if (!i || k) { const h = alto + 0.32, a = 0.07 * (sbalzo(seme + k * 3.3) - 0.5), b = 0.07 * (sbalzo(seme + k * 7.7) - 0.5); ferri.push([new THREE.CylinderGeometry(0.02, 0.026, h + 0.3, 10, 1, true), 0xc3251c, X, y + h / 2 - 0.15, Z, a, 0, b], [cil(0.028, 0.024, 0.09, 6), 0xf2a316, X - b * h * 0.5, y + h + 0.02, Z + a * h * 0.5], [new THREE.ConeGeometry(0.2, 0.17, 7, 1, true), 0xe9eff7, X, y + 0.06, Z]) }
        prima = { su, palo: { giu } }
      } else prima = { su, palo: prima.palo }
    }
    lungo += L; seme += 13.1
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals()
  const G = new THREE.Group(), maglia = new THREE.Mesh(g, materialeRete(colore)); maglia.renderOrder = 1
  const f = new THREE.Mesh(colorati(ferri), palo()); f.castShadow = true; G.add(maglia, f); G.userData.muri = [{ p: punti, tipo: 'rete', alto: alto + 0.2, maglia }] // barriere.js
  return G
}
/** La corda gialla e nera coi fiocchi: qui la pista finisce, ma non si cade. */
export function corda(punti, quota = () => 0, colori = [0xd3231f, 0xf4f5f2]) {
  const p = [], fiocchi = []; let n = 0
  for (let i = 0; i < punti.length; i++) {
    const [x, z] = punti[i], y = quota(x, z), S = (q) => [q[0], quota(q[0], q[1]) + 0.92, q[1]]
    p.push([new THREE.CylinderGeometry(0.018, 0.024, 1.35, 9, 1, true), 0xb98a4e, x, y + 0.4, z, 0.1 * (sbalzo(x) - 0.5), 0, 0.1 * (sbalzo(z) - 0.5)], [new THREE.ConeGeometry(0.17, 0.14, 6, 1, true), 0xe9eff7, x, y + 0.04, z])
    if (i + 1 === punti.length) break
    const a = S(punti[i]), b = S(punti[i + 1]), q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.62 * t * (1 - t), a[2] + (b[2] - a[2]) * t], giro = Math.atan2(-(b[2] - a[2]), b[0] - a[0])
    for (let k = 0; k < 4; k++) { filo(q(k / 4), q((k + 1) / 4), 0.009, k % 2 ? 0x1b1e22 : 0xe6b81d, p); const c = q((k + 0.5) / 4), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.09, 0, 0, 0.09, 0, 0, 0, -0.27, 0.05, 0.09, 0, 0.001, -0.09, 0, 0.001, 0, -0.27, 0.051], 3)); g.computeVertexNormals(); fiocchi.push([g, colori[n++ % 2], ...c, 0.2 * (sbalzo(n) - 0.5), giro, 0]) }
  }
  const G = new THREE.Group(), o = new THREE.Mesh(colorati([...p, ...fiocchi]), palo()); o.castShadow = true; G.add(o); return G
}

// ───────── I ponti da neve: le file di traverse d'acciaio che tengono fermo il manto sui pendii ripidi sopra le piste
export function pontiNeve({ altezza, vicina, bosco, occupato, impianti, piste }) {
  const pend = (x, z) => { const e = 5; return [(altezza(x + e, z) - altezza(x - e, z)) / (2 * e), (altezza(x, z + e) - altezza(x, z - e)) / (2 * e)] }, buoni = []
  const lontano = (x, z) => impianti.every((i) => { const dx = x - i.valle[0], dz = z - i.valle[1], L = Math.hypot(i.monte[0] - i.valle[0], i.monte[1] - i.valle[1]), ux = (i.monte[0] - i.valle[0]) / L, uz = (i.monte[1] - i.valle[1]) / L, t = dx * ux + dz * uz; return t < -60 || t > L + 60 || Math.abs(dx * uz - dz * ux) > 34 })
  for (const p of piste) for (let i = 2; i + 1 < p.p.length; i += 3) for (const l of [-1, 1]) {
    const [x, z] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - x, bz - z) || 1, d = (p.l?.[i] ?? p.w) / 2 + 34, X = x - (bz - z) / L * l * d, Z = z + (bx - x) / L * l * d
    const [gx, gz] = pend(X, Z), s = Math.hypot(gx, gz); if (s < 0.55 || s > 1.15 || altezza(X, Z) < altezza(x, z) + 9 || bosco(X, Z) > 0.12 || vicina(X, Z).margine > -20 || !lontano(X, Z)) continue
    buoni.push([s - Math.abs(s - 0.8), X, Z])
  }
  buoni.sort((a, b) => b[0] - a[0]); const scelti = []; for (const q of buoni) if (scelti.length < 2 && scelti.every((r) => Math.hypot(r[1] - q[1], r[2] - q[2]) > 160)) scelti.push(q)
  const posti = []
  for (const [, x0, z0] of scelti) for (let r = -1; r <= 1; r++) {
    const [gx, gz] = pend(x0, z0), g = Math.hypot(gx, gz), ux = gx / g, uz = gz / g; let cx = x0 + ux * r * 13, cz = z0 + uz * r * 13
    for (const v of [-1, 1]) { let x = cx, z = cz; for (let k = 0; k < 5; k++) { const [a, b] = pend(x, z), s = Math.hypot(a, b); if (s > 0.42 && vicina(x, z).margine < -12 && !occupato(x, z) && (k || v > 0)) posti.push([x, altezza(x, z), z, Math.atan2(-a, -b), s]); x += -b / s * v * 4.1; z += a / s * v * 4.1 } }
  }
  if (posti.length < 6) return null
  const p = [], F = 0x7d6a5b, Z = 0x9aa0a4 // acciaio che ha preso ruggine e zinco: la faccia guarda a valle (+z), la neve sta dietro
  for (const x of [-1.2, 1.2]) p.push([box(0.16, 3.7, 0.12), F, x, 1.45, -0.55, 0.32], [box(0.1, 3.2, 0.1), Z, x, 1.0, 0.75, -0.62], [box(0.4, 0.16, 0.4), Z, x, -0.1, 1.55])
  for (let k = 0; k < 6; k++) p.push([box(3.9, 0.17, 0.06), k % 2 ? F : 0x89745f, 0, 0.45 + k * 0.52, -0.92 + k * 0.17 + 0.1, 0.32])
  p.push([box(3.8, 0.22, 0.5), 0xeaf0f8, 0, 3.22, -0.2, 0.2], [box(4, 1.0, 1.7), 0xe6edf6, 0, 0.1, -1.55, 0.35])
  const o = new THREE.InstancedMesh(colorati(p), palo(), posti.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), su = new THREE.Vector3(0, 1, 0), uno = new THREE.Vector3(1, 1, 1)
  posti.forEach(([x, y, z, g], i) => o.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(su, g), uno))); o.castShadow = true; o.computeBoundingSphere()
  const c = o.boundingSphere
  return { o, x: c.center.x, z: c.center.z, r: c.radius, urto(x, z) { if (Math.abs(x - c.center.x) > c.radius || Math.abs(z - c.center.z) > c.radius) return null; for (const [a, , b] of posti) if (Math.abs(a - x) < 1.9 && Math.abs(b - z) < 1.9) return [a, b]; return null } }
}

// ───────── Attorno alle stazioni: la cartina delle piste, il tabellone luminoso e le frecce di legno
const TINTE_PISTA = { blu: '#1160c2', rossa: '#d3231f', nera: '#16191d' }, FONT = '"Barlow Condensed", "Arial Narrow", sans-serif'
/** La cartina disegnata dai dati del gioco: rilievo ombreggiato, piste coi numeri, impianti. */
function cartina(altezza, piste, impianti) {
  return zona('cartina', 512, 320, (x, w, h) => {
    const X = [], Z = []; for (const p of piste) for (const [a, b] of p.p) { X.push(a); Z.push(b) } const x0 = Math.min(...X) - 130, x1 = Math.max(...X) + 130, z0 = Math.min(...Z) - 60, z1 = Math.max(...Z) + 60
    const H = h - 40, k = Math.min(w / (x1 - x0), H / (z1 - z0)), ox = (w - (x1 - x0) * k) / 2, P = (a, b) => [ox + (a - x0) * k, 36 + (z1 - b) * k] // la valle in basso, come sulle cartine vere
    for (let i = 0; i < 128; i++) for (let j = 0; j < 71; j++) { const a = x0 + (i * 4 - ox) / k, b = z1 - j * 4 / k, e = 14, l = (altezza(a + e, b) - altezza(a - e, b)) / (2 * e), m = (altezza(a, b + e) - altezza(a, b - e)) / (2 * e), q = Math.max(0, Math.min(1, 0.72 + l * 0.5 - m * 0.25)); x.fillStyle = `rgb(${150 + 95 * q | 0},${176 + 74 * q | 0},${205 + 48 * q | 0})`; x.fillRect(i * 4, 36 + j * 4, 4.5, 4.5) }
    x.lineCap = x.lineJoin = 'round'
    for (const [spesso, bianco] of [[6.5, true], [3.8, false]]) for (const p of piste) { x.strokeStyle = bianco ? '#fff' : TINTE_PISTA[p.c]; x.lineWidth = spesso; x.beginPath(); p.p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](...P(a, b))); x.stroke() }
    x.font = `700 14px ${FONT}`; x.textBaseline = 'middle'
    for (const i of impianti) { const a = P(...i.valle), b = P(...i.monte); x.strokeStyle = '#14181d'; x.lineWidth = 2; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); x.fillStyle = '#14181d'; for (const q of [a, b]) x.fillRect(q[0] - 3.5, q[1] - 3.5, 7, 7) }
    x.textAlign = 'center'; for (const p of piste) if (p.r) { const [a, b] = P(...p.p[p.p.length >> 1]); x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, 8.5, 0, 7); x.fill(); x.fillStyle = TINTE_PISTA[p.c]; x.beginPath(); x.arc(a, b, 7.2, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `800 ${String(p.r).length > 1 ? 10 : 12}px ${FONT}`; x.fillText(p.r, a, b + 0.8) }
    for (const i of impianti) { const [a, b] = P(...i.monte); x.font = `700 13px ${FONT}`; x.textAlign = a > w * 0.75 ? 'right' : 'left'; const u = a + (a > w * 0.75 ? -7 : 7); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; x.strokeText(i.nome, u, b - 7); x.fillStyle = '#101820'; x.fillText(i.nome, u, b - 7) }
    x.fillStyle = '#0d2f66'; x.fillRect(0, 0, w, 36); x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = `800 25px ${FONT}`; x.fillText('Racines-Giovo', 44, 19); marchio(x, 10, 6, 24); x.textAlign = 'right'; x.font = `600 14px ${FONT}`; x.fillText('Cartina delle piste · Pistenplan', w - 12, 19)
  })
}
const tabellone = (impianti) => zona('tabellone', 256, 224, (x, w, h) => {
  x.fillStyle = '#070a0d'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffb52e'; x.font = `800 27px ${FONT}`; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('IMPIANTI', 12, 20); x.textAlign = 'right'; x.fillText(`${impianti.length}/${impianti.length}`, w - 12, 20); x.fillStyle = '#5b3d0c'; x.fillRect(10, 38, w - 20, 2)
  impianti.forEach((i, k) => { const y = 55 + k * 25; x.fillStyle = '#25e05c'; x.beginPath(); x.arc(20, y, 7, 0, 7); x.fill(); x.textAlign = 'left'; x.fillStyle = '#ffd98a'; x.font = `700 21px ${FONT}`; x.fillText(i.nome, 38, y + 1, 150); x.textAlign = 'right'; x.fillStyle = '#25e05c'; x.fillText('aperto', w - 12, y + 1) })
  x.globalAlpha = 0.28; x.fillStyle = '#000'; for (let y = 0; y < h; y += 3) x.fillRect(0, y, w, 1); for (let a = 0; a < w; a += 3) x.fillRect(a, 0, 1, h) // i punti dei led
})
/** [{ o, x, z, r, d }] — un gruppo per stazione, dove c'è posto: a valle rivolto a chi arriva, in cima a chi scende dal seggiolino. */
export function arrediImpianti({ altezza, impianti, piste, vicina, occupato }) {
  if (!impianti.length) return []
  const mappa = cartina(altezza, piste, impianti), led = tabellone(impianti), fuori = [], LEGNO = '#7a5230', CHIARO_ = '#a87a49', NEVE_ = '#eef3fa'
  const inizi = piste.filter((p) => p.n).map((p) => { const a = p.p[0], b = p.p.at(-1), giu = altezza(...a) > altezza(...b); return { p, da: giu ? a : b, poi: giu ? p.p[Math.min(p.p.length - 1, 3)] : p.p[Math.max(0, p.p.length - 4)] } })
  for (const imp of impianti) for (const capo of ['valle', 'monte']) {
    const L = Math.hypot(imp.monte[0] - imp.valle[0], imp.monte[1] - imp.valle[1]), v = capo === 'valle' ? -1 : 1, g = Math.atan2((imp.monte[0] - imp.valle[0]) / L * v, (imp.monte[1] - imp.valle[1]) / L * v), c = Math.cos(g), s = Math.sin(g), [ox, oz] = imp[capo], W = (a, b) => [ox + a * c + b * s, oz - a * s + b * c]
    const h0 = altezza(ox, oz), usati = [], trova = (largo, lati, righe) => {
      for (const b of righe) for (const a of lati) {
        const Q = [-largo / 2, 0, largo / 2].map((d) => W(a + d, b)), h = Q.map((q) => altezza(...q)); if (Math.max(...h) - Math.min(...h) > 0.8 || Math.abs(h[1] - h0) > 1.3 || Q.some((q) => occupato(...q)) || [[-1.6, 0], [1.6, 0], [0, 1.6], [0, -1.6]].some(([e, f]) => occupato(...W(a + e, b + f)))) continue
        if (usati.some(([q, r, m]) => Math.abs(q - a) < (m + largo) / 2 + 0.6 && Math.abs(r - b) < 4)) continue
        usati.push([a, b, largo]); const [x, z] = W(a, b); return { x, z, y: h[1], a, b }
      }
      return null
    }
    const solidi = [], teli = [], luci = [], N = capo === 'valle' ? 0 : PI // il davanti guarda chi arriva
    const mettiA = (q, giro, S, T, Lu) => { const m = new THREE.Matrix4().makeRotationY(g + giro).setPosition(q.x, q.y, q.z); for (const [da, a] of [[S, solidi], [T, teli], [Lu ?? [], luci]]) for (const e of da) a.push(e.applyMatrix4(m)) }
    const m = trova(3.6, capo === 'valle' ? [9.5, -10.5, 12, -13, 15, -16] : [-8, 8.5, -11, 11, -14, 14], capo === 'valle' ? [15, 18, 21, 12] : [19, 22, 25, 16])
    if (m) { // la bacheca di legno col tettuccio
      const S = [], T = [pannello(mappa, 3.1, 1.94, [0, 1.95, 0.075])]
      for (const l of [-1, 1]) S.push(scatola(0.15, 3.7, 0.15, LEGNO, [l * 1.72, 1.35, 0]), scatola(0.1, 0.1, 1.0, LEGNO, [l * 1.72, 3.08, 0.12]), tinto(new THREE.ConeGeometry(0.42, 0.26, 8, 1, true).translate(l * 1.72, 0.05, 0), NEVE_))
      S.push(scatola(3.34, 2.16, 0.06, CHIARO_, [0, 1.95, 0]), scatola(3.4, 0.1, 0.14, LEGNO, [0, 0.9, 0.03]), scatola(3.4, 0.1, 0.14, LEGNO, [0, 3.0, 0.03]), scatola(4.0, 0.07, 1.05, LEGNO, [0, 3.24, 0.12], [0.16, 0, 0]), scatola(3.92, 0.2, 0.98, NEVE_, [0, 3.37, 0.12], [0.16, 0, 0]))
      mettiA(m, N - Math.sign(m.a) * 0.25 * (capo === 'valle' ? 1 : -1), S, T)
    }
    if (capo === 'valle') { const q = trova(2, [7.5, -8.5, 13.5, -14.5, 17, -18], [16, 19, 13, 22]); if (q) mettiA(q, -Math.sign(q.a) * 0.3, [scatola(0.2, 4.4, 0.2, '#6d757c', [0, 1.8, -0.12]), scatola(1.9, 1.7, 0.2, '#14181c', [0, 3.15, 0]), scatola(1.9, 0.12, 0.28, NEVE_, [0, 4.05, 0]), scatola(2.0, 0.04, 0.34, '#2a2f35', [0, 4.0, 0.03]), tinto(new THREE.CylinderGeometry(0.26, 0.28, 1.4, 10).translate(0, 0.7, -0.12), '#e05a1a'), tinto(new THREE.ConeGeometry(0.7, 0.34, 9, 1, true).translate(0, 0.06, -0.12), NEVE_)], [], [pannello(led, 1.76, 1.54, [0, 3.15, 0.106])]) } else {
      // le piste che partono di qui, ognuna con la sua freccia
      const visti = new Set(), Q = inizi.filter((i) => Math.hypot(i.da[0] - ox, i.da[1] - oz) < 170 && i).sort((a, b) => (b.p.r ? 1 : 0) - (a.p.r ? 1 : 0)).filter((i) => !visti.has(i.p.n) && visti.add(i.p.n)).slice(0, 5), q = Q.length && trova(1.8, [6.5, -6.5, 9, -9, 12, -12], [15, 18, 21, 24])
      if (q) {
        const S = [scatola(0.17, 3.9, 0.17, LEGNO, [0, 1.6, 0]), tinto(new THREE.ConeGeometry(0.16, 0.16, 4).rotateY(PI / 4).translate(0, 3.62, 0), NEVE_), tinto(new THREE.ConeGeometry(0.5, 0.3, 9, 1, true).translate(0, 0.06, 0), NEVE_)], T = []
        Q.forEach(({ p, poi }, k) => {
          const dx = poi[0] - q.x, dz = poi[1] - q.z, destra = -(dx * c - dz * s) > 0 ? 1 : -1, y = 3.2 - k * 0.46 // chi legge guarda verso +z: la sua destra è la −x della stazione
          const r = zona(`f${p.n}${p.r}${p.c}${destra}`, 256, 48, (x, w, h) => { x.save(); if (destra < 0) { x.translate(w, 0); x.scale(-1, 1) } x.fillStyle = '#c79a63'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w - 26, 0); x.lineTo(w, h / 2); x.lineTo(w - 26, h); x.lineTo(0, h); x.fill(); x.strokeStyle = 'rgba(90,55,25,.35)'; for (let i = 6; i < h; i += 7) { x.beginPath(); x.moveTo(0, i); x.lineTo(w - 20, i + 2 * Math.sin(i)); x.stroke() } x.restore()
            const u = destra > 0 ? 26 : w - 26; x.fillStyle = '#fff'; x.beginPath(); x.arc(u, h / 2, 20, 0, 7); x.fill(); x.fillStyle = TINTE_PISTA[p.c]; x.beginPath(); x.arc(u, h / 2, 17.5, 0, 7); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 22px ${FONT}`; x.fillText(p.r || '', u, h / 2 + 1); x.fillStyle = '#2b1707'; x.font = `800 27px ${FONT}`; x.textAlign = destra > 0 ? 'left' : 'right'; x.fillText(p.n, destra > 0 ? 54 : w - 54, h / 2 + 1, w - 92) })
          T.push(...doppio(r, 1.95, 0.36, [destra * 0.35, y, 0.11], 0.012)); S.push(scatola(1.5, 0.03, 0.05, NEVE_, [destra * 0.25, y + 0.19, 0.11]))
        })
        mettiA(q, N, S, T)
      }
    }
    if (!solidi.length) continue
    const G = new THREE.Group(); G.add(fondi(solidi)); if (teli.length) G.add(new THREE.Mesh(mergeGeometries(teli), cartoleria().stampa)); if (luci.length) G.add(new THREE.Mesh(mergeGeometries(luci), (_led ??= Object.assign(new THREE.MeshBasicMaterial({ map: cartoleria().mappa, color: 0xffffff }), { userData: { acceso: true } }))))
    fuori.push({ o: G, x: ox, z: oz, r: 26, d: 'cartelloni' })
  }
  return fuori
}
let _led = null
let _palo = null
export const palo = () => (_palo ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.25 }))

// ───────── Il portale d'imbarco: il nome dell'impianto e i cartelli blu con i pittogrammi
function pittogramma(x, cx, cy, r, tipo) {
  x.fillStyle = tipo === 3 ? '#fff' : '#1456b8'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill()
  if (tipo === 3) { x.strokeStyle = '#d3222a'; x.lineWidth = r * 0.22; x.beginPath(); x.arc(cx, cy, r * 0.88, 0, 7); x.stroke() }
  x.strokeStyle = x.fillStyle = tipo === 3 ? '#14171c' : '#fff'; x.lineWidth = r * 0.14; x.lineCap = 'round'
  const riga = (...p) => { x.beginPath(); x.moveTo(cx + p[0] * r, cy + p[1] * r); for (let i = 2; i < p.length; i += 2) x.lineTo(cx + p[i] * r, cy + p[i + 1] * r); x.stroke() }
  const testa = (a, b) => { x.beginPath(); x.arc(cx + a * r, cy + b * r, r * 0.13, 0, 7); x.fill() }
  if (tipo === 0) { testa(-0.05, -0.5); riga(-0.05, -0.3, -0.15, 0.1, 0.25, 0.1, 0.3, 0.45); riga(-0.6, 0.62, 0.6, 0.5) } // seduti, sci in su
  else if (tipo === 1) { riga(-0.5, -0.3, 0.5, -0.3); riga(-0.3, -0.3, -0.3, 0.35); riga(0.3, -0.3, 0.3, 0.35); riga(-0.5, 0.45, 0.5, 0.45) } // chiudere la barra
  else if (tipo === 2) { testa(-0.25, -0.45); testa(0.28, -0.3); riga(-0.25, -0.25, -0.25, 0.5); riga(0.28, -0.1, 0.28, 0.5); riga(-0.25, 0, 0.28, 0.1) } // bambini accompagnati
  else if (tipo === 4) { riga(-0.5, 0.45, 0.5, 0.45); riga(0, 0.2, 0, -0.5); riga(-0.25, -0.25, 0, -0.52, 0.25, -0.25) } // alzare la barra e uscire
  else { testa(0, -0.45); riga(0, -0.25, 0, 0.15, -0.3, 0.5); riga(0, 0.15, 0.3, 0.5); riga(-0.55, 0.55, 0.55, -0.55) }
}
export function portale(nome, sotto) {
  const G = new THREE.Group()
  const insegna = tela(1024, 192, (x) => {
    x.fillStyle = '#f4f6f9'; x.fillRect(0, 0, 1024, 192); x.fillStyle = '#0d3f86'; x.fillRect(0, 176, 1024, 16); marchio(x, 34, 34, 112)
    x.fillStyle = '#0d2f66'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = 'italic 800 112px "Barlow Condensed", sans-serif'; x.fillText(nome, 188, 80, 800); x.font = '600 40px "Barlow Condensed", sans-serif'; x.fillText(sotto, 190, 146, 800)
  })
  const fila = tela(128, 512, (x) => { x.fillStyle = '#0d3f86'; x.fillRect(0, 0, 128, 512); for (let i = 0; i < 4; i++) pittogramma(x, 64, 66 + i * 126, 50, [3, 0, 1, 2][i]) })
  const m = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.45 })
  const su = new THREE.Mesh(box(8.2, 0.95, 0.09), [null, null, null, null, m(insegna), m(insegna)].map((q) => q ?? new THREE.MeshStandardMaterial({ color: 0x8d959d, metalness: 0.6, roughness: 0.4 })))
  su.position.y = 3.35; G.add(su)
  const lati = []
  for (const s of [-1, 1]) { const q = box(0.46, 1.84, 0.07); q.translate(s * 3.86, 1.9, 0.02); lati.push(q) }
  const facce = mergeGeometries(lati)
  G.add(new THREE.Mesh(facce, m(fila)))
  const ferro = []
  for (const s of [-1, 1]) ferro.push([cil(0.07, 0.07, 3.85, 10), 0x9aa4ae, s * 4.16, 1.92, 0])
  ferro.push([cil(0.04, 0.04, 8.3, 14), 0x9aa4ae, 0, 3.86, 0, 0, 0, PI / 2])
  const o = new THREE.Mesh(colorati(ferro), palo()); o.castShadow = true; G.add(o); su.castShadow = true
  return G
}

/** I tornelli davanti all'imbarco: colonnine con il lettore, la spia e il braccio che si apre. */
export function tornelli(z = 7.6) {
  const p = []
  for (const x of [-3.1, -1.9, -0.6, 0.6, 1.9, 3.1]) {
    p.push([box(0.2, 1.02, 0.36), 0x8b949c, x, 0.51, z], [box(0.22, 0.2, 0.4), 0x1a2029, x, 1.1, z], [box(0.08, 0.05, 0.02), 0x35e06a, x, 1.12, z + 0.21], [box(0.14, 0.09, 0.02), 0x2f7fd6, x, 0.86, z + 0.19])
    if (x < 3) for (const y of [0.55, 0.85]) p.push([cil(0.022, 0.022, 0.8, 10), 0xd7dde3, x + 0.5, y, z - 0.1, 0, 0.25, PI / 2])
  }
  const o = new THREE.Mesh(colorati(p), palo()); o.castShadow = o.receiveShadow = true; return o
}

// ───────── Numeri e divieti sui piloni: tutti quelli di un impianto in una maglia sola
let _atlante = null
const atlante = () => (_atlante ??= new THREE.MeshStandardMaterial({ roughness: 0.5, alphaTest: 0.5, map: tela(1024, 1024, (x) => {
  for (let k = 0; k < 55; k++) { const u = (k % 8) * 128, v = Math.floor(k / 8) * 128
    x.fillStyle = '#f4f5f2'; x.fillRect(u + 6, v + 18, 116, 92); x.fillStyle = '#14171c'; x.fillRect(u + 12, v + 24, 104, 80); x.fillStyle = '#fff'; x.font = '800 74px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(k + 1), u + 64, v + 68) }
  for (let k = 55; k < 59; k++) { // gli avvisi delle macchine: corrente, organi in moto, vietato entrare, arresto
    const u = (k % 8) * 128 + 64, v = Math.floor(k / 8) * 128 + 64; x.lineJoin = 'round'; x.lineCap = 'round'
    if (k < 57) { x.beginPath(); x.moveTo(u, v - 50); x.lineTo(u + 54, v + 44); x.lineTo(u - 54, v + 44); x.closePath(); x.fillStyle = '#15171a'; x.strokeStyle = '#15171a'; x.lineWidth = 14; x.stroke(); x.fillStyle = '#f2c21a'; x.fill(); x.fillStyle = '#15171a'
      if (k === 55) { x.beginPath(); for (const [i, [a, b]] of [[8, -28], [-16, 12], [-2, 12], [-10, 38], [18, 0], [4, 0], [14, -28]].entries()) i ? x.lineTo(u + a, v + b) : x.moveTo(u + a, v + b); x.fill() }
      else { x.save(); x.translate(u, v + 14); for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.fillRect(-5, -27, 10, 12) } x.beginPath(); x.arc(0, 0, 19, 0, 7); x.arc(0, 0, 8, 0, 7, true); x.fill('evenodd'); x.restore() }
    } else if (k === 57) { x.fillStyle = '#c81e1e'; x.beginPath(); x.arc(u, v, 56, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(u - 38, v - 11, 76, 22) }
    else { x.fillStyle = '#f2c21a'; x.fillRect(u - 54, v - 54, 108, 108); x.fillStyle = '#c81e1e'; x.beginPath(); x.arc(u, v - 8, 32, 0, 7); x.fill(); x.fillStyle = '#15171a'; x.font = '800 26px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.fillText('STOP', u, v + 42) }
  }
  for (const [k, tipo] of [[59, 1], [60, 0], [61, 4], [62, 2], [63, 3]]) pittogramma(x, (k % 8) * 128 + 64, Math.floor(k / 8) * 128 + 64, 58, tipo)
}) }))
const riquadro = (g, cella) => { const uv = g.attributes.uv, u = cella % 8, v = Math.floor(cella / 8); for (let i = 0; i < uv.count; i++) uv.setXY(i, (u + uv.getX(i)) / 8, 1 - (v + 1 - uv.getY(i)) / 8); return g }
/** Cartelli singoli attorno alle stazioni: [{ tipo (cella dell'atlante), x, y, z, ry, lato }], una maglia sola. */
export const quadretti = (lista) => new THREE.Mesh(mergeGeometries(lista.map((q) => riquadro(new THREE.PlaneGeometry(q.lato, q.lato), q.tipo).rotateY(q.ry).translate(q.x, q.y, q.z))), atlante())
/** piloni: [{ m: Matrix4 alla base, n: numero }]. Il cartello sta sul lato da cui si sale (−z). */
export function cartelliPiloni(piloni) {
  const quadro = (cella, lato, y) => {
    const g = new THREE.PlaneGeometry(lato, lato).rotateY(PI).translate(0, y, -0.66), uv = g.attributes.uv, u = cella % 8, v = Math.floor(cella / 8)
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (u + uv.getX(i)) / 8, 1 - (v + 1 - uv.getY(i)) / 8)
    return g
  }
  const pezzi = []
  for (const { m, n } of piloni) for (const q of [quadro((n - 1) % 55, 0.62, 2.95), quadro(63, 0.46, 3.55)]) pezzi.push(q.applyMatrix4(m))
  if (!pezzi.length) return null
  const g = mergeGeometries(pezzi); g.computeBoundingSphere()
  return new THREE.Mesh(g, atlante())
}

// ───────── Innevamento: lance alte e cannoni a ventola, con i materassi attorno al piede
export function cannoni() {
  const ALU = 0xb8c0c8, BLU = 0x1657b8, GIALLO = 0xe8b216, NERO = 0x14171b, CALCE = 0x8f8f8a
  const lancia = colorati([[cil(0.45, 0.55, 0.5, 10), CALCE, 0, 0, 0], [cil(0.11, 0.13, 1.7, 14), ALU, 0, 1.05, 0], [cil(0.34, 0.36, 1.35, 12), BLU, 0, 0.95, 0],
    [cil(0.045, 0.085, 8.2, 14), ALU, 0, 5.55, 1.25, 0.31], [cil(0.02, 0.02, 4.4, 9), ALU, 0, 3.45, 0.2, 0.19], [cil(0.1, 0.07, 0.34, 16), NERO, 0, 9.45, 2.52, 0.31],
    [box(0.34, 0.5, 0.26), GIALLO, 0.34, 0.6, -0.14], [cil(0.02, 0.02, 1.1, 8), NERO, 0.3, 0.3, -0.1, 0, 0, 1.1]])
  const ventola = colorati([[cil(0.5, 0.6, 0.5, 10), CALCE, 0, 0, 0], [cil(0.14, 0.18, 2.7, 10), ALU, 0, 1.5, 0], [cil(0.42, 0.45, 1.7, 12), BLU, 0, 1.05, 0],
    [box(0.16, 0.5, 0.16), NERO, -0.6, 3.0, 0], [box(0.16, 0.5, 0.16), NERO, 0.6, 3.0, 0], [box(1.36, 0.14, 0.2), NERO, 0, 2.78, 0],
    [new THREE.CylinderGeometry(0.56, 0.6, 1.15, 16, 1, true), GIALLO, 0, 3.22, 0.05, 1.38], [new THREE.TorusGeometry(0.57, 0.05, 6, 18), NERO, 0, 3.33, 0.62, -0.19], [new THREE.TorusGeometry(0.6, 0.045, 6, 18), GIALLO, 0, 3.11, -0.52, -0.19],
    [new THREE.CircleGeometry(0.55, 16), 0x2a3038, 0, 3.27, 0.3, -0.19], [new THREE.CircleGeometry(0.55, 16), 0x14171b, 0, 3.13, -0.42, -0.19 + PI], [cil(0.14, 0.14, 0.3, 8), GIALLO, 0, 3.29, 0.4, 1.38],
    [box(0.5, 0.62, 0.34), GIALLO, 0.5, 1.25, -0.2], [box(0.1, 0.1, 0.02), 0x35e06a, 0.5, 1.4, -0.38]])
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.4, side: THREE.DoubleSide })
  return { lancia, ventola, m }
}
