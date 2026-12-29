// I sentieri nel bosco e la Serpentina: lanterne che segnano la via, dossi, il tronco sotto cui abbassarsi,
// la casa degli gnomi, il capriolo che scappa, la civetta, la neve che cade dai rami quando passi.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fondi, metti, pannello, scatola, solido, stampa, tinta, tinto, tubo, vela, zona } from './oggetti.js'
import { cumulo, lanterna, tronco } from './percorsi-porte.js'
import { appoggioCeppo, casaGnomo } from './casette-gnomi.js'
import { caso } from './pietra.js'
import { PALCO } from './animali-specie.js'
import { accendi } from './lumi.js'

const porta = (g, x, y, z, giro = 0, k = 1) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), giro), new THREE.Vector3(k, k, k)))
// le luci delle lanterne si spostano col pezzo che le porta
const portaLumi = (T, S, x, y, z, giro = 0, k = 1) => { for (const [a, b, c, r, ...altro] of S.lumi ?? []) { const p = new THREE.Vector3(a, b, c).multiplyScalar(k).applyAxisAngle(new THREE.Vector3(0, 1, 0), giro); (T.lumi ??= []).push([x + p.x, y + p.y, z + p.z, r * k, ...altro]) } }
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
function casetta(T, G, i, giro, x, quota, z, k, altezza) {
  // Casa, vetri e lanterna si alzano insieme se la soglia è a monte.
  const { y, fondo } = appoggioCeppo(x, quota, z, giro, k, altezza)
  G.add(casaGnomo(i, x, y, z, giro, k, fondo))
  const L = { solidi: [], teli: [] }
  lanterna(L, [.62, 1.12, 1.3], '#ffb347', .8); L.lumi = [[.62, 1.12, 1.34, 2.3, '#ffa94d', { forza: 1.5, trema: .2, presto: true }]] // arriva alla porta, ai gradini e alla neve davanti
  L.teli.length = 0 // i vetri li ha la casa, accesi anche di notte
  for (const g of [...L.solidi, ...L.teli]) porta(g, x, y, z, giro, k)
  portaLumi(T, L, x, y, z, giro, k)
  T.solidi.push(...L.solidi); T.teli.push(...L.teli)
}

const formaCivetta = () => [mergeGeometries([palla(0.17, [0, 0.19, 0], '#8c735a', [1, 1.25, 0.9], 14), palla(0.13, [0, 0.17, 0.07], '#d9c7a8', [0.9, 1.2, 0.8], 12), ...[-1, 1].map((l) => palla(0.1, [l * 0.14, 0.2, -0.02], '#6b5540', [0.45, 1.45, 0.9], 10))]),
  mergeGeometries([palla(0.16, [0, 0, 0], '#8c735a', [1.1, 0.9, 0.95], 14), ...[-1, 1].flatMap((l) => [palla(0.075, [l * 0.07, 0.01, 0.105], '#f0e4cc', [1, 1, 0.5], 12), palla(0.045, [l * 0.07, 0.01, 0.14], '#ffb31a', [1, 1, 0.5], 10), palla(0.024, [l * 0.07, 0.01, 0.16], '#14100a', [1, 1, 0.5], 8), tinto(metti(new THREE.ConeGeometry(0.035, 0.1, 5), [l * 0.1, 0.15, 0.02], [0, 0, -l * 0.35]), '#6b5540')]), tinto(metti(new THREE.ConeGeometry(0.022, 0.06, 5), [0, -0.03, 0.17], [Math.PI - 0.4, 0, 0]), '#3a2f22')])]

export function creaBosco({ V, G, altezza, polvere }) {
  const T = { solidi: [], teli: [] }, Y = (s, l) => { const p = V.posto(s, l); return [p.x, altezza(p.x, p.z), p.z, p] }, m = V.P.mezza, serpe = V.tipo === 'serpentina', vivi = {}
  const sulPosto = (S, s, l, giro = 0) => { const [x, y, z, p] = Y(s, l), a = Math.atan2(p.tx, p.tz) + giro; for (const g of [...S.solidi, ...S.teli]) porta(g, x, y, z, a); portaLumi(T, S, x, y, z, a); T.solidi.push(...S.solidi); T.teli.push(...S.teli) }
  // le lanterne, una per parte
  for (let s = 22, k = 0; s < V.lunga - 18; s += serpe ? 34 : 23, k++) {
    if (Math.abs(s - (V.tronco ?? -99)) < 8) continue
    const S = { solidi: [], teli: [] }, l = (k % 2 ? 1 : -1) * (m + (serpe ? 2 : 1.35)), v = -Math.sign(l)
    S.solidi.push(tronco([0, -0.5, 0], [0, 2.35, 0], 0.085, k, false, 7), tubo([0, 2.2, 0], [v * 0.45, 2.28, 0], 0.025, '#1c1f26', 10), cumulo(0.13, [0, 2.36, 0], 0.55, k), cumulo(0.34, [0, 0, 0], 0.45, k)); lanterna(S, [v * 0.45, 1.98, 0], serpe ? '#c9a2ff' : '#ffd27a', 1.05); sulPosto(S, s, l)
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
    for (let k = 0; k < 9; k++) { const x = -m + k * m / 4, y = 2.33 - 0.03 * k; S.solidi.push(tubo([x, y, 0], [x + 0.25, y + 0.55 + 0.3 * caso(k, 2), 0.6 * (caso(k, 1) - 0.5)], 0.035, '#4a2f1c', 9), tinto(metti(new THREE.ConeGeometry(0.045, 0.3 + 0.25 * caso(k, 5), 5), [x + 0.1, y - 0.5, 0], [Math.PI, 0, 0]), '#cfe6fb')) }
    S.teli.push(pannello(g, 1.7, 1.02, [0, 2.95, -0.36], Math.PI)); for (const x of [-0.6, 0.6]) S.solidi.push(tubo([x, 2.4, -0.3], [x, 3.4, -0.33], 0.03, '#3a2412', 10)); sulPosto(S, V.tronco, 0)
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
    const case3 = [[106, 1, 1], [182, -1, 1.15], [310, 1, 0.95]]
    for (const [i, [s, l, k]] of case3.entries()) {
      const [x, y, z, p] = Y(s, l * (m + 3.6))
      const giro = Math.atan2(-l * p.tz - p.tx * 0.7, l * p.tx - p.tz * 0.7), spalato = V.soglie?.some((q) => q[0] === s) // c'è lo spiazzo (percorsi-segreti.js): la soglia sta un gradino sopra la neve
      casetta(T, G, i, giro, x, spalato ? Math.max(y, altezza(x + 1.6 * k * Math.sin(giro), z + 1.6 * k * Math.cos(giro)) + 0.07 * k) : y, z, k, altezza)
      V.ostacoli.push([x, z, 1.9 * k])
    }
    const posti = [[99, 1, 2], [111, 1, 2.1], [113, -1, 1.7], [175, -1, 2], [188, -1, 2.2], [250, 1, 1.8], [303, 1, 2.1], [316, 1, 1.9], [400, -1, 1.7]].map(([s, l, f], i) => { const [x, y, z] = Y(s, l * (m + f - 0.6)); return { x, y, z, s, i } })
    const I = new THREE.InstancedMesh(formaGnomo(), solido(), posti.length); I.castShadow = true; G.add(I); vivi.gnomi = { I, posti, o: new THREE.Object3D() }
    I.boundingSphere = new THREE.Sphere(new THREE.Vector3(V.centro[0], posti[4].y, V.centro[1]), V.raggio + 60)
  }
  const animali = []
  if (V.id === 'capriolo') for (const [s0, l] of [[122, 1], [126, 1], [296, -1], [440, 1]]) { const [x, , z, p] = Y(s0, l * (m + 2.4)); animali.push({ s0, l0: l * (m + 2.4), x, z, via: 0, giro: Math.atan2(-l * p.tz, l * p.tx), rotta: 0, chi: null }) }
  const civette = []; { const F = formaCivetta(); for (const [s, l] of serpe ? [[90, 1]] : [[45, 1], [262, -1]]) { const [x, y, z, p] = Y(s, l * (m + 1.5)), S = { solidi: [tronco([0, -0.5, 0], [0, 2.1, 0], 0.13, s, false, 8), tronco([0, 1.7, 0], [0.5, 1.95, 0.1], 0.05, s + 1, true, 6)], teli: [] }; sulPosto(S, s, l * (m + 1.5)); const c = new THREE.Mesh(F[0], solido()), t = new THREE.Mesh(F[1], solido()); c.position.set(x, y + 2.08, z); c.rotation.y = Math.atan2(-p.tx, -p.tz); t.position.set(x, y + 2.52, z); G.add(c, t); civette.push(t) } }
  accendi(G, T.lumi); G.add(fondi(T.solidi), new THREE.Mesh(mergeGeometries(T.teli), stampa()))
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
      for (const q of animali) { // i caprioli veri (src/animali.js), qui guidati: attraversano davanti a te e spariscono fra gli alberi
        const A = PALCO.animali, l = Math.hypot(d.x - q.x, d.z - q.z); if (!q.chi) { if (A && l < 260) { q.chi = A.attore('capriolo', q.x, q.z, q.giro); q.rotta = q.giro } if (!q.chi) continue }
        if (!q.via) { A.guida(q.chi, q.x, q.z, q.rotta, 0, dt, l < 260); if (S && l < 25 + 4 * caso(q.s0, 1)) q.via = 0.001; continue }
        q.via += dt
        if (q.via > 9 && l > 70 && !S) { q.via = 0; const [x, , z] = Y(q.s0, q.l0); q.x = x; q.z = z; q.rotta = q.giro; continue }
        if (q.via > 5) { A.guida(q.chi, q.x, q.z, q.rotta, 0, dt, false); continue }
        const k = q.via, [x, , z] = Y(q.s0 + 7 * k + 1.5 * k * k, q.l0 - Math.sign(q.l0) * Math.min(2.2 * k + 1.2 * k * k, 40)), vx = x - q.x, vz = z - q.z, v = Math.hypot(vx, vz) / Math.max(dt, 1e-3)
        if (v > 0.5) q.rotta += Math.atan2(Math.sin(Math.atan2(vx, vz) - q.rotta), Math.cos(Math.atan2(vx, vz) - q.rotta)) * Math.min(1, dt * 9); q.x = x; q.z = z; A.guida(q.chi, x, z, q.rotta, Math.min(v, 14), dt)
      }
    },
  }
}
