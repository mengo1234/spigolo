// I sentieri nel bosco e la Serpentina: lanterne che segnano la via, dossi, il tronco sotto cui abbassarsi,
// la casa degli gnomi, il capriolo che scappa, la civetta, la neve che cade dai rami quando passi.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fondi, grumo, metti, pannello, scatola, solido, stampa, tinta, tinto, tubo, vela, zona } from './oggetti.js'
import { cumulo, lanterna, tronco } from './percorsi-porte.js'
import { caso } from './pietra.js'

const porta = (g, x, y, z, giro = 0, k = 1) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), giro), new THREE.Vector3(k, k, k)))
const palla = (r, dove, colore, s = null, k = 12) => tinto(metti(new THREE.SphereGeometry(r, k, Math.round(k * 0.7)), dove, [0, 0, 0], s), colore)

function formaGnomo() {
  return mergeGeometries([
    tinto(metti(new THREE.CylinderGeometry(0.13, 0.24, 0.42, 14), [0, 0.27, 0]), '#2d5fa8'), tinto(metti(new THREE.TorusGeometry(0.2, 0.03, 6, 16), [0, 0.22, 0], [Math.PI / 2, 0, 0]), '#3a2412'), scatola(0.07, 0.06, 0.03, '#ffc21a', [0, 0.22, 0.215]),
    palla(0.15, [0, 0.56, 0], '#eebd98'), palla(0.048, [0, 0.55, 0.155], '#e08a72'), palla(0.02, [-0.055, 0.6, 0.135], '#14181f', null, 8), palla(0.02, [0.055, 0.6, 0.135], '#14181f', null, 8),
    tinto(metti(new THREE.ConeGeometry(0.155, 0.36, 12), [0, 0.36, 0.085], [Math.PI + 0.16, 0, 0], [1, 1, 0.62]), '#f4f6fb'), palla(0.06, [-0.055, 0.505, 0.135], '#ffffff', [1.3, 0.6, 0.7], 8), palla(0.06, [0.055, 0.505, 0.135], '#ffffff', [1.3, 0.6, 0.7], 8),
    tinto(metti(new THREE.ConeGeometry(0.185, 0.5, 14), [0, 0.88, -0.02], [-0.1, 0, 0.06]), '#d3231f'), tinto(metti(new THREE.TorusGeometry(0.168, 0.035, 7, 16), [0, 0.655, 0], [Math.PI / 2, 0, 0]), '#b01a17'), palla(0.045, [-0.015, 1.13, -0.045], '#ffffff', null, 8),
    ...[-1, 1].flatMap((l) => [tubo([l * 0.15, 0.42, 0.02], [l * 0.3, 0.5, 0.1], 0.05, '#2d5fa8', 7), palla(0.055, [l * 0.32, 0.52, 0.11], '#7a4a24', null, 8), palla(0.085, [l * 0.1, 0.05, 0.05], '#3a2412', [1, 0.7, 1.5], 8)]),
  ])
}
/** La casa nel ceppo: porta tonda, finestre accese, tetto a fungo carico di neve. */
function casetta(T, giro, x, y, z, k) {
  const S = [], E = [], porticina = zona('gnporta', 96, 128, (c) => { c.fillStyle = '#2e1b0c'; c.fillRect(0, 0, 96, 128); c.fillStyle = '#8c2f1f'; c.beginPath(); c.moveTo(10, 126); c.lineTo(10, 50); c.arc(48, 50, 38, Math.PI, 0); c.lineTo(86, 126); c.fill(); c.strokeStyle = '#5b1c12'; c.lineWidth = 3; for (const a of [29, 48, 67]) { c.beginPath(); c.moveTo(a, 18); c.lineTo(a, 126); c.stroke() } c.fillStyle = '#ffd86b'; c.beginPath(); c.arc(48, 46, 13, 0, 7); c.fill(); c.fillStyle = '#ffc21a'; c.beginPath(); c.arc(74, 82, 5, 0, 7); c.fill() })
  const finestra = zona('gnfin', 64, 64, (c) => { c.fillStyle = '#2e1b0c'; c.fillRect(0, 0, 64, 64); const g = c.createRadialGradient(32, 36, 2, 32, 32, 34); g.addColorStop(0, '#fff6c4'); g.addColorStop(1, '#ff9d2e'); c.fillStyle = g; c.beginPath(); c.arc(32, 32, 26, 0, 7); c.fill(); c.strokeStyle = '#2e1b0c'; c.lineWidth = 5; c.beginPath(); c.moveTo(32, 4); c.lineTo(32, 60); c.moveTo(4, 32); c.lineTo(60, 32); c.stroke() })
  S.push(tronco([0, -0.6, 0], [0, 1.75, 0], 0.98, 3, false, 16)); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.5; S.push(tronco([Math.cos(a) * 0.75, 0.35, Math.sin(a) * 0.75], [Math.cos(a) * 1.65, -0.35, Math.sin(a) * 1.65], 0.2, i, true, 7)) }
  S.push(tinto(metti(new THREE.SphereGeometry(1.62, 22, 9, 0, 6.2832, 0, Math.PI / 2), [0, 1.6, 0], [0.06, 0, 0.05], [1, 0.78, 1]), '#b8322a'), tinto(metti(grumo(1.6, 0.05, 3, 22), [0, 1.86, 0], [0, 0, 0], [1, 0.68, 1]), (a, b) => (b < 1.75 ? '#cbd9ef' : '#f6f9fe')), tinto(metti(new THREE.CircleGeometry(1.58, 20), [0, 1.62, 0], [Math.PI / 2, 0, 0]), '#e9d3b0'))
  S.push(tronco([0.75, 2.1, -0.4], [0.8, 3.25, -0.4], 0.17, 9, false, 8), cumulo(0.22, [0.8, 3.28, -0.4], 0.5, 2), scatola(0.95, 0.09, 0.5, '#6b472b', [0, 0.04, 1.2]))
  E.push(pannello(porticina, 0.72, 0.98, [0, 0.55, 1.03])); for (const a of [-0.85, 0.85, 2.6]) E.push(pannello(finestra, 0.42, 0.42, [Math.sin(a) * 1.02, 1.12, Math.cos(a) * 1.02], a))
  const L = { solidi: [], teli: [] }; S.push(tubo([0.62, 1.55, 1.0], [0.62, 1.3, 1.3], 0.02, '#1c1f26', 4)); lanterna(L, [0.62, 1.12, 1.3], '#ffb347', 0.8); S.push(...L.solidi); E.push(...L.teli)
  for (const g of S) porta(g, x, y, z, giro, k); for (const g of E) porta(g, x, y, z, giro, k); T.solidi.push(...S); T.teli.push(...E)
}
/** Il capriolo: corpo, e le zampe davanti e dietro che si muovono. */
function formaCapriolo() {
  const p = '#8a5a34', s = '#a8754a', b = '#f3ead9', nero = '#1c1712'
  const corpo = [palla(0.3, [0, 0.98, 0], p, [0.72, 0.8, 1.6], 18), palla(0.24, [0, 0.96, -0.36], p, [0.85, 0.95, 1], 14), palla(0.14, [0, 0.98, -0.57], b, [0.9, 1, 0.5], 12), palla(0.2, [0, 0.85, 0.04], s, [0.75, 0.7, 1.9], 14),
    tubo([0, 1.05, 0.38], [0, 1.48, 0.62], 0.1, p, 10), palla(0.12, [0, 1.53, 0.68], p, [0.8, 0.85, 1.15], 14), palla(0.075, [0, 1.49, 0.82], s, [0.8, 0.75, 1.3], 12), palla(0.03, [0, 1.5, 0.92], nero, null, 8), palla(0.05, [0, 1.36, 0.58], b, [1, 1.6, 1], 10)]
  for (const l of [-1, 1]) corpo.push(palla(0.021, [l * 0.083, 1.57, 0.74], nero, null, 8), palla(0.06, [l * 0.13, 1.66, 0.6], s, [0.55, 1.5, 0.35], 10), tubo([l * 0.045, 1.62, 0.64], [l * 0.1, 1.86, 0.58], 0.014, '#4a3524', 5), tubo([l * 0.085, 1.78, 0.6], [l * 0.15, 1.86, 0.7], 0.011, '#4a3524', 5), tubo([l * 0.1, 1.85, 0.58], [l * 0.09, 2.0, 0.5], 0.011, '#4a3524', 5))
  const zampe = (z, piega) => mergeGeometries([-1, 1].flatMap((l) => [tubo([l * 0.11, 0, 0], [l * 0.11, -0.42, piega], 0.055, p, 8), tubo([l * 0.11, -0.42, piega], [l * 0.11, -0.84, 0], 0.032, s, 7), tubo([l * 0.11, -0.84, 0], [l * 0.11, -0.92, 0.03], 0.038, nero, 6)]))
  return [mergeGeometries(corpo), zampe(0, 0.03), zampe(0, -0.09)]
}
const formaCivetta = () => [mergeGeometries([palla(0.17, [0, 0.19, 0], '#8c735a', [1, 1.25, 0.9], 14), palla(0.13, [0, 0.17, 0.07], '#d9c7a8', [0.9, 1.2, 0.8], 12), ...[-1, 1].map((l) => palla(0.1, [l * 0.14, 0.2, -0.02], '#6b5540', [0.45, 1.45, 0.9], 10))]),
  mergeGeometries([palla(0.16, [0, 0, 0], '#8c735a', [1.1, 0.9, 0.95], 14), ...[-1, 1].flatMap((l) => [palla(0.075, [l * 0.07, 0.01, 0.105], '#f0e4cc', [1, 1, 0.5], 12), palla(0.045, [l * 0.07, 0.01, 0.14], '#ffb31a', [1, 1, 0.5], 10), palla(0.024, [l * 0.07, 0.01, 0.16], '#14100a', [1, 1, 0.5], 8), tinto(metti(new THREE.ConeGeometry(0.035, 0.1, 5), [l * 0.1, 0.15, 0.02], [0, 0, -l * 0.35]), '#6b5540')]), tinto(metti(new THREE.ConeGeometry(0.022, 0.06, 5), [0, -0.03, 0.17], [Math.PI - 0.4, 0, 0]), '#3a2f22')])]

export function creaBosco({ V, G, altezza, polvere }) {
  const T = { solidi: [], teli: [] }, Y = (s, l) => { const p = V.posto(s, l); return [p.x, altezza(p.x, p.z), p.z, p] }, m = V.P.mezza, serpe = V.tipo === 'serpentina', vivi = {}
  const sulPosto = (S, s, l, giro = 0) => { const [x, y, z, p] = Y(s, l), a = Math.atan2(p.tx, p.tz) + giro; for (const g of [...S.solidi, ...S.teli]) porta(g, x, y, z, a); T.solidi.push(...S.solidi); T.teli.push(...S.teli) }
  // le lanterne, una per parte
  for (let s = 22, k = 0; s < V.lunga - 18; s += serpe ? 34 : 23, k++) {
    if (Math.abs(s - (V.tronco ?? -99)) < 8) continue
    const S = { solidi: [], teli: [] }, l = (k % 2 ? 1 : -1) * (m + (serpe ? 2 : 1.35)), v = -Math.sign(l)
    S.solidi.push(tronco([0, -0.5, 0], [0, 2.35, 0], 0.085, k, false, 7), tubo([0, 2.2, 0], [v * 0.45, 2.28, 0], 0.025, '#1c1f26', 5), cumulo(0.13, [0, 2.36, 0], 0.55, k), cumulo(0.34, [0, 0, 0], 0.45, k)); lanterna(S, [v * 0.45, 1.98, 0], serpe ? '#c9a2ff' : '#ffd27a', 1.05); sulPosto(S, s, l)
  }
  // i dossi: due bandierine al ciglio e il tronco che li regge
  for (const [c] of V.dossi ?? []) {
    const S = { solidi: [], teli: [] }; for (const l of [-1, 1]) vela(S, [l * (m - 0.35), 0, 0], { alto: 1.9, largo: 0.5, verso: l, fondo: '#ff7a1a', sopra: '#ffffff' }); S.solidi.push(tronco([-m + 0.5, -0.32, 1.35], [m - 0.5, -0.32, 1.35], 0.2, c, true)); for (const g of S.teli) g.attributes.vento.array.fill(0); sulPosto(S, c, 0, 0)
    for (const [d, alto] of [[-9, 0.9], [-5, 0.9], [2, 1.9], [6, 2.2], [10, 1.6]]) V.monete.push([c + d, 0, alto])
  }
  // il tronco caduto di traverso: ci si passa solo rannicchiati
  if (V.tronco) {
    const S = { solidi: [], teli: [] }, g = zona('giu', 160, 96, (x) => { x.fillStyle = '#ffd24a'; x.fillRect(0, 0, 160, 96); x.strokeStyle = '#10233c'; x.lineWidth = 8; x.strokeRect(4, 4, 152, 88); x.fillStyle = '#10233c'; x.font = '800 66px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GIÙ!', 66, 52); x.beginPath(); x.moveTo(120, 30); x.lineTo(142, 30); x.lineTo(142, 52); x.lineTo(152, 52); x.lineTo(131, 76); x.lineTo(110, 52); x.lineTo(120, 52); x.fill() })
    S.solidi.push(tronco([-m - 2.6, 2.55, 0.3], [m + 3, 2.1, -0.3], 0.33, 8, true, 14)); for (const [x, r] of [[-m - 1.6, 1.15], [m + 1.9, 1.05]]) S.solidi.push(cumulo(r * 1.25, [x, 0.6, 0], 1.25, 4), tronco([x, -0.4, 0.2], [x, 2.05, 0], 0.4, x, false))
    for (let k = 0; k < 9; k++) { const x = -m + k * m / 4, y = 2.33 - 0.03 * k; S.solidi.push(tubo([x, y, 0], [x + 0.25, y + 0.55 + 0.3 * caso(k, 2), 0.6 * (caso(k, 1) - 0.5)], 0.035, '#4a2f1c', 5), tinto(metti(new THREE.ConeGeometry(0.045, 0.3 + 0.25 * caso(k, 5), 5), [x + 0.1, y - 0.5, 0], [Math.PI, 0, 0]), '#cfe6fb')) }
    S.teli.push(pannello(g, 1.7, 1.02, [0, 2.95, -0.36], Math.PI)); for (const x of [-0.6, 0.6]) S.solidi.push(tubo([x, 2.4, -0.3], [x, 3.4, -0.33], 0.03, '#3a2412', 5)); sulPosto(S, V.tronco, 0)
    for (const l of [-1, 1]) { const p = V.posto(V.tronco, l * (m + 2)); V.ostacoli.push([p.x, p.z, 1.5]) }
    for (let k = 0; k < 6; k++) V.monete.push([V.tronco - 5 + k * 3.4, 0, 0.75])
  }
  if (serpe) for (let i = 14, prima = 0; i < V.n - 8; i++) { // sulle curve la sponda di tronchi, dal lato di fuori
    const k = V.K[i]; if (Math.abs(k) < 0.011) { prima = 0; continue } const l = Math.sign(k) * (m + 1.9); if (prima && Math.sign(prima) === Math.sign(l) && i % 2 === 0) { const [ax, ay, az] = Y(i * 2 - 4, l), [bx, by, bz] = Y(i * 2, l); for (const h of [0.1, 0.42, 0.74]) T.solidi.push(tronco([ax, ay + h, az], [bx, by + h, bz], 0.17, i + h * 9, h > 0.7, 7)); if (i % 6 === 0) { const S = { solidi: [], teli: [] }; vela(S, [0, 0, 0], { alto: 3, largo: 0.7, verso: Math.sign(l), fondo: V.colore, sopra: '#ffd21f' }); for (const g of S.teli) g.attributes.vento.array.fill(0); sulPosto(S, i * 2, l + Math.sign(l) * 0.5, Math.PI) } } prima ||= l }
  // archi di rami intrecciati con i lumini
  for (const s of V.id === 'gnomi' ? [62, 70, 78, 336, 344] : V.id === 'capriolo' ? [92, 100, 330] : [150, 262]) {
    const S = { solidi: [], teli: [] }, w = m + 0.9, h = 4.5, c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w, -0.4, 0), new THREE.Vector3(0, h * 2 - 0.4, 0), new THREE.Vector3(w, -0.4, 0)), P = c.getPoints(14)
    for (const z of [-0.16, 0.16]) for (let i = 0; i < 14; i++) S.solidi.push(tronco([P[i].x, P[i].y, z * (i % 2 ? 1 : -1)], [P[i + 1].x, P[i + 1].y, z * (i % 2 ? -1 : 1)], 0.075, i + s, true, 6))
    for (let i = 2; i < 13; i++) { const q = tinta(['#ffd27a', '#ff8f6b', '#9dffb0', '#8ad4ff'][i % 4]); for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) S.teli.push(pannello(q, 0.14, 0.17, [P[i].x + Math.sin(a) * 0.07, P[i].y - 0.24, Math.cos(a) * 0.07], a)) } sulPosto(S, s, 0)
  }
  for (let s = 34; s < V.lunga - 26; s += 6.5) if (Math.floor(s / 6.5) % 10 < 5 && !(V.dossi ?? []).some(([c]) => Math.abs(s - c) < 16) && Math.abs(s - (V.tronco ?? -99)) > 14) V.monete.push([s, (m - 1.6) * Math.sin(s / 11), 0.9])

  // gli abitanti
  if (V.id === 'gnomi') {
    const case3 = [[106, 1, 1], [182, -1, 1.15], [310, 1, 0.95]]; for (const [s, l, k] of case3) { const [x, y, z, p] = Y(s, l * (m + 3.6)); casetta(T, Math.atan2(-l * p.tz - p.tx * 0.7, l * p.tx - p.tz * 0.7), x, y, z, k); V.ostacoli.push([x, z, 1.9 * k]) }
    const posti = [[99, 1, 2], [111, 1, 2.1], [113, -1, 1.7], [175, -1, 2], [188, -1, 2.2], [250, 1, 1.8], [303, 1, 2.1], [316, 1, 1.9], [400, -1, 1.7]].map(([s, l, f], i) => { const [x, y, z] = Y(s, l * (m + f - 0.6)); return { x, y, z, s, i } })
    const I = new THREE.InstancedMesh(formaGnomo(), solido(), posti.length); I.castShadow = true; G.add(I); vivi.gnomi = { I, posti, o: new THREE.Object3D() }
    I.boundingSphere = new THREE.Sphere(new THREE.Vector3(V.centro[0], posti[4].y, V.centro[1]), V.raggio + 60)
  }
  const animali = []
  if (V.id === 'capriolo') { const F = formaCapriolo(); for (const [s, l, k] of [[122, 1, 1], [126, 1, 0.8], [296, -1, 1.05], [440, 1, 0.95]]) {
    const g = new THREE.Group(), [x, y, z, p] = Y(s, l * (m + 2.4)), corpo = new THREE.Mesh(F[0], solido()), a = new THREE.Mesh(F[1], solido()), b = new THREE.Mesh(F[2], solido()); a.position.set(0, 0.94, 0.3); b.position.set(0, 0.94, -0.34); for (const o of [corpo, a, b]) o.castShadow = true; g.add(corpo, a, b); g.scale.setScalar(k); g.position.set(x, y, z); g.rotation.y = Math.atan2(-l * p.tz, l * p.tx); G.add(g); animali.push({ g, a, b, s, l, s0: s, l0: l * (m + 2.4), via: 0, giro: g.rotation.y }) } }
  const civette = []; { const F = formaCivetta(); for (const [s, l] of serpe ? [[90, 1]] : [[45, 1], [262, -1]]) { const [x, y, z, p] = Y(s, l * (m + 1.5)), S = { solidi: [tronco([0, -0.5, 0], [0, 2.1, 0], 0.13, s, false, 8), tronco([0, 1.7, 0], [0.5, 1.95, 0.1], 0.05, s + 1, true, 6)], teli: [] }; sulPosto(S, s, l * (m + 1.5)); const c = new THREE.Mesh(F[0], solido()), t = new THREE.Mesh(F[1], solido()); c.position.set(x, y + 2.08, z); c.rotation.y = Math.atan2(-p.tx, -p.tz); t.position.set(x, y + 2.52, z); G.add(c, t); civette.push(t) } }
  G.add(fondi(T.solidi), new THREE.Mesh(mergeGeometries(T.teli), stampa()))
  const scariche = (V.id === 'gnomi' ? [152, 362] : V.id === 'capriolo' ? [196, 350] : [204]).map((s) => ({ s, t: 0 }))

  return {
    inizio(S) { for (const q of scariche) q.t = 0; S.dono = false; S.tr = 0 },
    passo(dt, d, S, qui) {
      const out = []; if (!qui) return out
      if (V.tronco) {
        if (S.tr === 0 && qui.s > V.tronco - 34) { S.tr = 1; out.push({ tipo: 'giu' }) }
        else if (S.tr === 1 && qui.s > V.tronco - 0.4) { S.tr = 2; if (qui.a < m + 2 && !d.caduta) { const basso = (d.pieg ?? 45) > 57; out.push({ tipo: basso ? 'sotto' : 'testata' }); if (!basso) { d.v *= 0.5; const [x, y, z] = Y(V.tronco, qui.l); for (let k = 0; k < 40; k++) polvere.lancia(x + (Math.random() - 0.5) * 2, y + 2.2, z + (Math.random() - 0.5), Math.sin(d.rotta) * d.v * Math.random(), Math.random() - 1, -Math.cos(d.rotta) * d.v * Math.random(), 0.5) } } }
      }
      for (const q of scariche) if (!q.t && qui.s > q.s - 5) { q.t = 0.001; out.push({ tipo: 'neve' }) }
      if (vivi.gnomi && !S.dono && qui.s > 398) { S.dono = true; out.push({ tipo: 'dono' }) }
      return out
    },
    anima(t, dt, d, S) {
      for (const q of scariche) if (q.t && q.t < 1.1) { q.t += dt; for (let n = 0; n < 70 * dt + Math.random() - 0.5; n++) { const [x, y, z, p] = Y(q.s + 3 + (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 7); polvere.lancia(x, y + 6.5 - 3 * Math.random(), z, 0, -2.5, 0, 0.42) } }
      const gn = vivi.gnomi
      if (gn) { const o = gn.o; for (const q of gn.posti) { const l = Math.hypot(d.x - q.x, d.z - q.z); if (l > 160) { o.scale.setScalar(1.15) } const eccitato = l < 24 ? 1 : 0; o.position.set(q.x, q.y + eccitato * 0.3 * Math.abs(Math.sin(t * 7 + q.i)), q.z); o.rotation.set(0, Math.atan2(d.x - q.x, d.z - q.z), 0.09 * Math.sin(t * (2 + 5 * eccitato) + q.i * 2)); o.scale.setScalar(1.2); o.updateMatrix(); gn.I.setMatrixAt(q.i, o.matrix) } gn.I.instanceMatrix.needsUpdate = true }
      for (const c of civette) { const v = Math.atan2(d.x - c.position.x, d.z - c.position.z), a = Math.atan2(Math.sin(v - c.rotation.y), Math.cos(v - c.rotation.y)); c.rotation.y += a * Math.min(1, dt * 5); c.scale.y = (t * 0.31 + c.position.x) % 1 < 0.03 ? 0.86 : 1 }
      for (const q of animali) {
        const l = Math.hypot(d.x - q.g.position.x, d.z - q.g.position.z)
        if (!q.via) { q.g.visible = l < 260; if (S && l < 25 + 4 * caso(q.s0, 1)) q.via = 0.001; else continue }
        q.via += dt
        if (q.via > 9 && l > 70 && !S) { q.via = 0; q.s = q.s0; const [x, y, z] = Y(q.s0, q.l0); q.g.position.set(x, y, z); q.g.rotation.y = q.giro; q.a.rotation.x = q.b.rotation.x = 0; q.g.visible = true; continue }
        if (q.via > 5) { q.g.visible = false; continue }
        // attraversa davanti a te a balzi e sparisce fra gli alberi dall'altra parte
        const k = q.via, s = q.s0 + 7 * k + 1.5 * k * k, lat = q.l0 - Math.sign(q.l0) * Math.min(2.2 * k + 1.2 * k * k, 40), [x, , z] = Y(s, lat), f = (k * 2.1) % 1, alto = Math.sin(Math.PI * Math.min(1, f / 0.72)) * 0.95 * (f < 0.72 ? 1 : 0)
        const vx = x - q.g.position.x, vz = z - q.g.position.z; if (Math.hypot(vx, vz) > 0.01) q.g.rotation.y = Math.atan2(vx, vz); q.g.position.set(x, altezza(x, z) + alto, z); q.g.rotation.x = 0; q.a.rotation.x = -1.1 * Math.cos(f * 6.28); q.b.rotation.x = 1.1 * Math.cos(f * 6.28 + 0.4)
        if (f < 0.1 && Math.random() < 0.5) polvere.lancia(x, altezza(x, z) + 0.1, z, 0, 1.4, 0, 0.35)
      }
    },
  }
}
