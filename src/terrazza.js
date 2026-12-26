import { appoggiaAsse } from './appoggio-rastrelliera.js'
// Le terrazze delle feste: assi consumate, neve sporca, tavoli, panche con le pelli, banco di neve, tinozza, braciere, sdraio…
// Ogni rifugio ha la sua: scatenata, di famiglia, da ristorante. Qui si decide anche chi c'è e cosa fa (i gesti stanno in movimenti.js).
import { dalTetto, tavoloCheCrolla, coperta, griglia, spruzza } from './follie.js'
import * as THREE from 'three'
import { Cantiere, materiali, tavolo, ombrellone, sciPiantati, bandiera, botte, legnaia, alberello, lavagna, caso } from './edile.js'
import { posa } from './fabbrica.js'
import { Via } from './persone.js'
const PI = Math.PI, C3 = new THREE.Color()
let MM
/** I materiali del cantiere più quelli che servono solo alla festa. */
function legni() {
  if (MM) return MM; const M = materiali(), T = M.T
  return (MM = { ...M, T, ...Object.fromEntries(Object.getOwnPropertyNames(M).map((n) => [n, M[n]])), assi: T('legno', 0xc0a284, { neve: 0, mosso: .2 }), assiB: T('legno', 0xa5876a, { neve: 0, mosso: .2 }), laccato: T('legno', 0xffc04a, { neve: 0, mosso: .08 }), pelle: T('tinta', 0xe6dcc8, { neve: 0, mosso: .06 }), pelleG: T('tinta', 0xa89c8c, { neve: 0 }), tela1: T('tinta', 0xb3202a, { neve: 0 }), tela2: T('tinta', 0xf0ebdd, { neve: 0 }), telaV: T('tinta', 0x2f5a44, { neve: 0 }), nero: T('tinta', 0x15171b, { neve: 0 }), cono: T('tinta', 0x34383f, { neve: 0 }), vetroV: T('tinta', 0x1f4d2a, { neve: 0 }), vetroB: T('tinta', 0x5a3414, { neve: 0 }), salsiccia: T('tinta', 0x7a2f1a, { neve: 0 }), acqua: T('lastra', 0x4f9aa8, { neve: .86 }), cenere: T('tinta', 0x2a2523, { neve: 0 }), quadri: T('tinta', 0xc23a3a, { neve: 0 }), tovaglia: T('tinta', 0xf3eee2, { neve: 0 }), banco: T('neve', 0xffffff) })
}
/** Una pelle di pecora sulla panca: bordo ondulato, pelo a ciuffi, un lembo che pende. */
function pelle(C, m, x, y, z, giro = 0, l = .95, p = .42, seme = 1) {
  C.entro(x, y, z, giro, () => { const n = 14, k = 9, P = (i, j) => { const u = i / n * 2 - 1, v = j / k * 2 - 1, o = 1 - .10 * Math.sin(u * 9 + seme) * Math.abs(v) - .16 * v * v * v * v, X = u * l / 2 * (1 - .10 * v * v), Z = v * p / 2 * o * 1.12, giu = Math.max(0, Math.abs(Z) - .165); return [X, .030 + .012 * Math.sin(i * 2.7 + seme + j * 1.9) * Math.sin(j * 2.3 + i) - giu * 1.3 - .018 * (Math.abs(u) > .95 || Math.abs(v) > .95 ? 1 : 0), Math.sign(Z) * Math.min(Math.abs(Z), .185 + giu * .2)] }; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const uv = [[0, 0], [0, 0], [0, 0], [0, 0]]; C.quad(m, P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), uv) } })
}
function bottiglia(C, M, x, y, z, m = M.vetroV, h = .29) { C.tondo([x, y, z], [x, y + h * .58, z], .036, m, 9); C.tondo([x, y + h * .58, z], [x, y + h * .74, z], .036, m, 9, .014, false); C.tondo([x, y + h * .74, z], [x, y + h, z], .0135, m, 8); C.tondo([x, y + h * .18, z], [x, y + h * .46, z], .0367, M.tovaglia, 9, .0367, false); C.tondo([x, y + h * .95, z], [x, y + h * 1.02, z], .0155, M.rosso, 8) }
function sdraio(C, M, x, z, giro, m) { C.entro(x, 0, z, giro, () => { for (const s of [-1, 1]) { C.asta([s * .29, .02, .62], [s * .29, .38, -.28], .035, .05, M.chiaro); C.asta([s * .29, .30, .55], [s * .29, .93, -.72], .035, .05, M.chiaro); C.asta([s * .32, .02, -.62], [s * .32, .62, -.16], .03, .045, M.chiaro) } C.asta([-.29, .33, .55], [.29, .33, .55], .04, .04, M.chiaro); C.asta([-.29, .93, -.72], [.29, .93, -.72], .04, .04, M.chiaro); const q = [[.33, .55], [.25, .28], [.235, 0], [.36, -.25], [.62, -.50], [.92, -.71]]; for (let i = 0; i + 1 < q.length; i++) { const [a, b] = q[i], [c, d] = q[i + 1], uv = [[0, 0], [0, 0], [0, 0], [0, 0]]; for (let k = 0; k < 4; k++) { const u0 = -.265 + k * .1325, u1 = u0 + .1325, mm = k % 2 ? M.tela2 : m; C.quad(mm, [u0, a, b], [u1, a, b], [u1, c, d], [u0, c, d], uv); C.quad(mm, [u1, a - .004, b], [u0, a - .004, b], [u0, c - .004, d], [u1, c - .004, d], uv) } } }) }
function cassa(C, M, x, y, z, giro = 0, s = 1) { C.entro(x, y, z, giro, () => { C.scatola(.62 * s, 1.02 * s, .50 * s, M.nero, 0, .52 * s, 0); for (const [dy, r] of [[.70, .215], [.27, .165]]) { C.tondo([0, dy * s, .252 * s], [0, dy * s, .262 * s], r * s * 1.08, M.ferro, 20); C.tondo([0, dy * s, .255 * s], [0, dy * s, .266 * s], r * s * .94, M.cono, 20, r * s * .5); C.tondo([0, dy * s, .262 * s], [0, dy * s, .285 * s], r * s * .36, M.zinco, 12, r * s * .2) } for (const u of [-1, 1]) for (const v of [.05, .98]) C.scatola(.05 * s, .05 * s, .52 * s, M.zinco, u * .30 * s, v * s, 0) }) }
/** Il braciere: catino di ferro su tre piedi, legna annerita e braci. */
function braciere(C, M, x, z) { C.entro(x, 0, z, 0, () => { for (let k = 0; k < 3; k++) { const a = k * 2 * PI / 3; C.asta([Math.sin(a) * .34, 0, Math.cos(a) * .34], [Math.sin(a) * .22, .40, Math.cos(a) * .22], .035, .035, M.ferro) } C.tondo([0, .34, 0], [0, .56, 0], .17, M.ferro, 18, .42, true); C.tondo([0, .55, 0], [0, .58, 0], .43, M.ferro, 18, .43, false); C.tondo([0, .50, 0], [0, .515, 0], .36, M.cenere, 14); for (let k = 0; k < 9; k++) C.metti(new THREE.DodecahedronGeometry(.045 + .03 * caso(k), 0), k % 3 ? M.brace : M.cenere, (caso(k * 3) - .5) * .42, .535, (caso(k * 5) - .5) * .42); for (let k = 0; k < 5; k++) { const a = k * 1.26 + .3; C.tondo([Math.sin(a) * .26, .54, Math.cos(a) * .26], [-Math.sin(a) * .03, .74, -Math.cos(a) * .03], .040, M.nero, 7, .034) } }) }
/** L'acqua della tinozza: torbida di bollicine, che si muove; una trama sola fatta qui e due strati che scorrono in versi opposti. */
function acquaCalda(x, z, r) {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d'); q.fillStyle = '#4f97a3'; q.fillRect(0, 0, N, N); for (let k = 0; k < 420; k++) { const a = caso(k * 3.1) * N, b = caso(k * 7.7) * N, s = .6 + caso(k * 1.3) ** 3 * 5; for (const [i, j] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) { q.beginPath(); q.arc(a + i, b + j, s, 0, 7); q.fillStyle = `rgba(232,248,250,${.10 + .30 * caso(k)})`; q.fill() } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.CircleGeometry(r - .02, 40, 0, 2 * PI).rotateX(-PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.2, uv.getY(i) * 2.2)
  const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2.2, roughness: .10, envMapIntensity: 1.2 })); o.position.set(x, .90, z); o.receiveShadow = true; let T = 0
  return { o, passo(_, dt) { T += dt; t.offset.set(T * .035 + .03 * Math.sin(T * .9), .04 * Math.sin(T * .7)); o.position.y = .90 + .006 * Math.sin(T * 1.7) } }
}
function tinozza(C, M, x, z, r = 1.05) { C.entro(x, 0, z, 0, () => { const n = 30; for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, w = 2 * PI * r / n; C.entro(Math.sin(a) * r, 0, Math.cos(a) * r, a, () => C.scatola(w * .99, 1.0, .055, k % 3 ? M.larice : M.rossiccio, 0, .5, 0)) } for (const y of [.16, .52, .86]) C.tondo([0, y, 0], [0, y + .045, 0], r + .043, M.ferro, 30, r + .043, false); for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, w = 2 * PI * r / n; C.entro(Math.sin(a) * r, 1.02, Math.cos(a) * r, a, () => C.scatola(w * 1.02, .04, .13, M.chiaro, 0, 0, 0)) } C.tondo([r + .28, 0, -.2], [r + .28, 1.9, -.2], .07, M.nero, 10); C.scatola(.42, .62, .42, M.nero, r + .28, .31, -.2); for (const [y, d] of [[.22, .34], [.44, .17]]) C.scatola(.62, .05, .26, M.larice, 0, y, r + d); for (const u of [-.28, .28]) C.asta([u, 0, r + .46], [u, .5, r + .05], .05, .05, M.scuro) }) }
/** Banco scavato nella neve: blocchi, bottiglie infilate, piano di legno. */
function banco(C, M, x, z, w = 2.6, giro = 0) { C.entro(x, 0, z, giro, () => { const g = new THREE.BoxGeometry(w, 1.04, .72, 40, 14, 10), P = g.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const a = x / (w / 2), b = z / .36, e = Math.max(0, Math.hypot(Math.max(0, Math.abs(a) - .86) / .14, Math.max(0, Math.abs(b) - .6) / .4) - .55), n = Math.sin(x * 7.1 + y * 5) * Math.sin(y * 9 + z * 6 + 1) * .022 + Math.sin(x * 19 + y * 13) * Math.sin(z * 17 + y * 21) * .008, piede = Math.max(0, -.1 - y) ** 2 * .55; x += a * (n - e * .05 + piede); z += b * (n - e * .05 + piede); P.setXYZ(i, x, y, z) } g.computeVertexNormals(); C.metti(g, M.banco, 0, .51, 0); C.scatola(w + .26, .065, .78, M.mieleP, 0, 1.045, 0); C.scatola(w + .28, .10, .05, M.scuro, 0, 1.02, .39); for (let k = 0; k < 9; k++) bottiglia(C, M, -w / 2 + .15 + k * .13, 1.08, -.22 + .03 * (k % 2), k % 3 === 0 ? M.vetroB : k % 3 === 1 ? M.vetroV : M.lastra, .26 + .06 * caso(k)); for (let k = 0; k < 4; k++) bottiglia(C, M, -w * .3 + k * .55, .62 + .12 * (k % 2), .36, M.vetroV, .28); C.tondo([-w * .40, 1.08, .18], [-w * .40, 1.36, .18], .12, M.inox, 16); C.tondo([-w * .40, 1.36, .18], [-w * .40, 1.39, .18], .128, M.inox, 16); C.scatola(.03, .03, .08, M.nero, -w * .40, 1.17, .31) }) }
function chitarraSci(C, M, x, z, giro) { C.entro(x, 0, z, giro, () => { for (const [d, i, m] of [[-.05, .07, 0], [.05, .06, 0], [.5, -.05, 3], [.6, -.06, 3]]) C.asta([d, 0, .12], [d + i, 1.72, -.05], .078, .018, M.sci[m], [0, 0, 1]) }) }
/** Le assi del pavimento, con le teste che scendono fino alla neve. */
function pavimento(C, M, W, D, suolo, assi) {
  const n = Math.round(W / .145); for (let i = 0; i < n; i++) { const w = W / n, x = -W / 2 + (i + .5) * w, m = assi[Math.floor(caso(i * 3.3) * assi.length)], t = (caso(i * 5.1) - .5) * D * .7; C.asta([x, -.022, -D / 2], [x, -.022, t], w - .009, .044, m); C.asta([x, -.022, t + .006], [x, -.022, D / 2], w - .009, .044, m) }
  for (const [a, b, L] of [[[-W / 2, D / 2], [W / 2, D / 2], W], [[W / 2, -D / 2], [-W / 2, -D / 2], W], [[W / 2, D / 2], [W / 2, -D / 2], D], [[-W / 2, -D / 2], [-W / 2, D / 2], D]]) { const k = Math.round(L / .9); C.asta([a[0], -.09, a[1]], [b[0], -.09, b[1]], .06, .19, M.scuro); for (let i = 0; i < k; i++) { const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [x0, z0] = p(i / k), [x1, z1] = p((i + 1) / k), giu = Math.min(-.35, Math.min(suolo(x0, z0), suolo(x1, z1)) - .3); for (let y = -.2, r = 0; y > giu; y -= .17, r++) C.asta([x0, y - .08, z0], [x1, y - .08, z1], .035, .155, r % 2 ? M.vecchio : M.scuro) } }
}
/** Neve pestata e sporca attorno, chiazze e pozze sulle assi: un disegno solo steso sopra. */
let sporcoM
function sporco() {
  if (sporcoM) return sporcoM; const N = 768, r = (n) => caso(n), L = 64, reti = [0, 1, 2].map((k) => Float32Array.from({ length: L * L }, (_, i) => caso(i * 1.731 + k * 91.7)))
  // rumore che si ripete ai bordi, così il disegno si affianca senza giunte
  const rum = (k, u, v, f) => { const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, q = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), g = (m, n) => reti[k][(((n % f) + f) % f) * L + (((m % f) + f) % f)]; return (g(i, j) * (1 - q) + g(i + 1, j) * q) * (1 - w) + (g(i, j + 1) * (1 - q) + g(i + 1, j + 1) * q) * w }
  const nuvola = (k, u, v, f) => rum(k, u, v, f) * .5 + rum((k + 1) % 3, u, v, f * 2) * .26 + rum((k + 2) % 3, u, v, f * 4) * .15 + rum(k, u, v, Math.min(L, f * 8)) * .09, sfuma = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  const fai = (punto, dopo) => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), I = x.createImageData(N, N), d = I.data, o = [0, 0, 0, 0]; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { punto(i / N, j / N, o); const q = (j * N + i) * 4; d[q] = o[0]; d[q + 1] = o[1]; d[q + 2] = o[2]; d[q + 3] = o[3] * 255 } x.putImageData(I, 0, 0); dopo(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
  const orma = (x, X, Y, a, col, k = 1) => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(k, k); x.fillStyle = col; for (let s = -11; s < 14; s += 4.2) { const w = s > 2 && s < 6 ? 3 : s < 0 ? 4.6 : 4; x.beginPath(); x.roundRect(-w, s, w * 2, 2.6, 1.2); x.fill() } x.restore() }
  const su = fai((u, v, o) => { // neve portata dagli scarponi, che si scioglie ai bordi e lascia il legno bagnato
    const n = nuvola(0, u, v, 7), t = nuvola(1, u, v, 5), g = rum(2, u, v, 60), neve = sfuma(.56, .66, n + (g - .5) * .10), bagnato = sfuma(.46, .60, n) * .34, birra = sfuma(.66, .70, t) * .30; const a = Math.max(neve * (.55 + .35 * g), bagnato, birra); if (neve > .12) { const k = 206 + 40 * g; o[0] = k; o[1] = k + 3; o[2] = k + 8 } else if (birra > bagnato) { o[0] = 92; o[1] = 54; o[2] = 18 } else { o[0] = 26; o[1] = 19; o[2] = 14 } o[3] = a
  }, (x) => { for (let k = 0; k < 190; k++) orma(x, r(k * 2.3) * N, r(k * 4.7) * N, r(k) * 6.3, k % 3 ? 'rgba(226,232,240,.34)' : 'rgba(30,22,16,.26)', .92) })
  const giu = fai((u, v, o) => { const n = nuvola(1, u, v, 6), t = nuvola(2, u, v, 4), g = rum(0, u, v, 62), terra = sfuma(.60, .74, t) * .30, k = 168 + 34 * g; o[0] = k - terra * 120; o[1] = k + 4 - terra * 150; o[2] = k + 14 - terra * 210; o[3] = .16 + .34 * sfuma(.40, .62, n) + terra * .6 }, (x) => { for (let k = 0; k < 900; k++) orma(x, r(k * 2.3) * N, r(k * 4.7) * N, r(k) * 6.3, `rgba(${104 + 36 * r(k)},${116 + 34 * r(k)},${140 + 24 * r(k)},.40)`, 1.25) })
  const m = (map) => new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: .82, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); return (sporcoM = { su: m(su), giu: m(giu) })
}
function stese(W, D, suolo) {
  const { su, giu } = sporco(), piano = new THREE.PlaneGeometry(W, D).rotateX(-PI / 2).translate(0, .004, 0); piano.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(16).fill(1), 4)); const uv = piano.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W / 8, uv.getY(i) * D / 8); for (const m of [su, giu]) m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping
  const a = new THREE.Mesh(piano, su); a.receiveShadow = true; const R = 5, nx = Math.ceil((W + 2 * R) / 1), nz = Math.ceil((D + 2 * R) / 1), p = [], u = [], c = [], idx = []
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = -W / 2 - R + i / nx * (W + 2 * R), z = -D / 2 - R + j / nz * (D + 2 * R), f = Math.hypot(Math.max(0, Math.abs(x) - W / 2), Math.max(0, Math.abs(z) - D / 2)); p.push(x, suolo(x, z) + .03, z); u.push(x / 5, z / 5); c.push(1, 1, 1, Math.max(0, 1 - f / R) ** 1.2 * .95) } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = -W / 2 - R + (i + .5) / nx * (W + 2 * R), z = -D / 2 - R + (j + .5) / nz * (D + 2 * R); if (Math.abs(x) < W / 2 - .6 && Math.abs(z) < D / 2 - .6) continue; const q = j * (nx + 1) + i; idx.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(idx); g.computeVertexNormals(); const b = new THREE.Mesh(g, giu); b.receiveShadow = true; return [a, b]
}

// ───────── Chi c'è. Ogni attività occupa posti misurati: nessuno sta dentro un tavolo.
/** Rastrelliera di tronchi: gli sci appoggiati sono quelli veri di src/sci-fermi.js, ognuno col suo disegno, qualcuno manca e qua e là c'è una tavola. */
function rastrelliera(C, M, S, x, z, L = 4, seme = 3) {
  const quota = S.suolo(x, z + .2)
  C.entro(x, quota, z, 0, () => C.in(2, () => { for (const l of [-1, 1]) for (const s of [-1, 1]) { C.piede(l * L / 2, s * .42, .06); C.tondo([l * L / 2, -.2, s * .45], [l * L / 2, 1.05, s * .03], .06, M.vecchio, 8) } C.tondo([-L / 2 - .25, .98, 0], [L / 2 + .25, .98, 0], .065, M.vecchio, 9) }))
  const asse = (tipo, u, r, a) => S.fermi.push(appoggiaAsse(tipo, x + u, z, S.suolo, quota + .98, r, a))
  for (let u = -L / 2 + .3, k = 0; u < L / 2 - .2; k++) {
    const q = caso(k * 5 + seme)
    if (q > .82) { u += .3; continue }
    if (q < .14 && u < L / 2 - .5) {
      asse('tavola' + Math.floor(caso(k * 7 + seme) * 4), u + .06, (caso(k + seme) - .5) * .06)
      u += .42
      continue
    }
    const n = Math.floor(caso(k * 3 + seme) * 8), storto = (caso(k * 11 + seme) - .5) * .13
    for (const d of [-1, 1]) asse('sci' + n, u + d * .066, storto - d * .008, d * .006)
    // Ai bastoni spetta uno spazio proprio tra due paia di sci.
    if (k % 4 === 1 && u < L / 2 - .39) {
      const px = x + u + .24, y = S.suolo(px, z + .33)
      S.fermi.push({ tipo: 'bastoncini' + k % 3, x: px, y: y - .007,
        z: z + .075 + (quota + .98 - y) * Math.tan(.27), giro: PI, su: .27, rollio: (caso(k * 13 + seme) - .5) * .05 })
      u += .48
    } else u += .31
  }
}
class Copione {
  constructor() { this.gente = []; this.ostacoli = []; this.fermi = []; this.piani = []; this.mobili = []; this.fumi = []; this.quandoNasce = [] }
  uno(tipo, fa, x, z, giro = 0, o = {}) { this.gente.push({ tipo, fa, x, z, giro, ...o }); return this.gente.length - 1 }
  /** Un tavolo di edile.js coi suoi ingombri; torna i quattro posti a sedere (panca, verso). */
  tavolo(C, M, x, z, giro = 0, tipo = 'pesante', o = {}) {
    // le stoviglie di edile.js (gruppo 1) si saltano: qui ci sono quelle vere, coi bicchieri che si vuotano
    C.in = function (g, f) { if (g !== 1) Cantiere.prototype.in.call(this, g, f) }; C.fini = 2; tavolo(C, tipo === 'birra' ? { ...M, arancioP: M.laccato } : M, { x, z, y: 0, giro, tipo, gente: 0, seme: 900 + x, ...o }); delete C.in; delete C.fini; const d = tipo === 'birra' ? .55 : .78, k = Math.cos(giro), s = Math.sin(giro), L = tipo === 'birra' ? 2.2 : 2, P = (u, v) => [x + u * k + v * s, z - u * s + v * k]
    this.ostacoli.push({ x, z, w: L + .1, d: 2 * d + (tipo === 'birra' ? .3 : .56), giro }); this.piani.push({ x, z, w: L, d: tipo === 'birra' ? .52 : .82, giro, y: .783 }); for (const v of [-1, 1]) { const [px, pz] = P(0, v * d); this.piani.push({ x: px, z: pz, w: L, d: .36, giro, y: .472 }) }
    return { x, z, giro, P, d, posto: (u, v) => { const [px, pz] = P(u, v * (d - .02)); return { x: px, z: pz, giro: giro + (v < 0 ? 0 : PI) } }, su: (u, v = 0) => { const [px, pz] = P(u, v); return { x: px, z: pz, y: .783 } } }
  }
  seduto(T, u, v, tipo, fa2, o = {}) { const q = T.posto(u, v); return this.uno(tipo, 'siede', q.x, q.z, q.giro, { fa2, m: { quota: .472, tavolo: .783, centro: { x: T.x, y: 1.25, z: T.z }, ...o.m }, ...o, ...(o.m ? { m: { quota: .472, tavolo: .783, centro: { x: T.x, y: 1.25, z: T.z }, ...o.m } } : {}) }) }
  /** Cose ferme sul tavolo: [tipo, u, v, giro, pieno]. */
  sopra(T, lista) { for (const [tipo, u, v, g = 0, pieno = 1, dy = 0] of lista) { const [x, z] = T.P(u, v); this.fermi.push({ tipo, x, z, y: .783 + (ALTO[tipo] ?? 0) + dy, giro: T.giro + g, pieno }) } }
  /** Una giacca buttata sulla panca (v = -1 o 1) e un paio di bastoncini appoggiati alla testa del tavolo (l = -1 o 1). */
  lasciata(T, u, v, n = 0) { const [x, z] = T.P(u, v * T.d); this.fermi.push({ tipo: 'giacca' + n, x, z, y: .474, giro: T.giro + (v > 0 ? 0 : PI) + .12, pieno: 1 }) }
  bastoncini(T, l, n = 0, v = .1) { const L = T.d < .6 ? 1.1 : 1.0, [x, z] = T.P(l * (L + .27), v); this.fermi.push({ tipo: 'bastoncini' + n, x, z, y: 0, giro: T.giro + l * PI / 2 + PI, su: .32, pieno: 1 }) }
  /** Tavole da neve in piedi contro la rastrelliera: [tipo, x, z, storta]. */
  appoggia(lista) { for (const [tipo, x, z, r] of lista) this.fermi.push({ tipo, x, z, y: .72 + this.suolo(x, z + .3), giro: PI, su: -PI / 2 + .22, rollio: r, pieno: 1 }) }
  mangia(T, u, v, tipo, o = {}) { const i = this.seduto(T, u, v, tipo, 'mangia', { cose: [['R', 'forchetta'], ['L', 'coltello']], ...o }); this.sopra(T, [['piatto', u, v * .21, v < 0 ? 0 : PI, 1]]); return i }
  brindisi(x, z, tipi, r = .60, cosa = 'boccale') { const n = tipi.length, punto = { x, y: 1.42, z }, base = this.gente.length; tipi.forEach((t, i) => { const a = i / n * 2 * PI + .5; this.uno(t, 'brinda', x + Math.sin(a) * r, z + Math.cos(a) * r, a + PI, { m: { punto, centro: { x, y: 1.5, z }, bicchiere: 1 }, cose: [['R', cosa]], brindisi: base }) }) }
}
const ALTO = { casco0: .128, casco1: .128, casco2: .128, magnum: .16, boccale: .063, bombardino: .051, grappino: .031, vino: .091, piatto: 0 }

/** Stub'n: la festa scatenata. */
function scatenata(C, M, S, W, D, cosa) {
  const f = -D / 2, y = .55
  C.scatola(7.4, .06, 2.7, M.mieleP, 0, y - .03, f + 1.45); for (let k = 0; k < 9; k++) C.scatola(.80, y - .06, .05, k % 2 ? M.scuro : M.vecchio, -3.3 + k * .825, (y - .06) / 2, f + 2.78); for (const s of [-1, 1]) C.scatola(.05, y - .06, 2.6, M.scuro, s * 3.68, (y - .06) / 2, f + 1.45); C.scatola(1.1, y / 2, .32, M.vecchioP, 2.9, y / 4, f + 2.98); S.ostacoli.push({ x: 0, z: f + 1.45, w: 7.5, d: 2.8 }); S.piani.push({ x: 0, z: f + 1.45, w: 7.4, d: 2.7, y })
  C.entro(-1.3, y, f + 1.95, 0, () => { C.scatola(1.95, .92, .58, M.nero, 0, .46, 0); for (let k = 0; k < 6; k++) C.scatola(.30, .80, .02, k % 2 ? M.scuro : M.vecchio, -.80 + k * .32, .46, .30); C.scatola(2.02, .05, .66, M.inox, 0, .945, 0); for (const u of [-.55, .55]) { C.scatola(.44, .05, .40, M.nero, u, .995, .02); C.tondo([u, 1.02, .02], [u, 1.032, .02], .165, M.cono, 26); C.tondo([u, 1.032, .02], [u, 1.035, .02], .055, u < 0 ? M.giallo : M.azzurro, 16); C.asta([u + .19, 1.03, -.13], [u + .10, 1.045, .06], .012, .012, M.zinco) } C.scatola(.34, .06, .38, M.cono, 0, 1.0, .02); for (let k = 0; k < 12; k++) C.scatola(.018, .022, .018, [M.rosso, M.giallo, M.bianco][k % 3], -.12 + (k % 4) * .08, 1.035, -.10 + Math.floor(k / 4) * .10) })
  for (const x of [-3.2, 3.2]) { cassa(C, M, x, y, f + 1.0, x > 0 ? -.25 : .25); cassa(C, M, x, y + 1.04, f + 1.0, x > 0 ? -.25 : .25) }
  S.uno('dj', 'dj', -1.3, f + 1.42, 0, { y, m: { tavolo: 1.03 }, cose: [['T', 'cuffie']], fisso: true }); S.uno('tirolese', 'fisa', 1.35, f + 1.75, -.15, { y, fisso: true, fisarmonica: true })
  const T1 = S.tavolo(C, M, -5.35, -.9, PI / 2, 'pesante'), F = S.suolo
  tavoloCheCrolla(C, M, S, 5.35, -.9, PI / 2, ['bagnante', 'leopardo']); dalTetto(C, M, S, F, W); coperta(C, M, S, 4.35, -4.4, [4.45, 1.75]); griglia(C, M, S, -7.34, -1.15, PI / 2, 'cameriere')
  for (const [T, a, b, s] of [[T1, 'anni80', 'tirolese', 1]]) { S.uno(a, 'balla', T.su(-.52).x, T.su(-.52).z, s * 1.2, { y: .783, sul: true, energia: .8, m: { bicchiere: s > 0 ? -1 : 1 }, cose: s > 0 ? [] : [['R', 'boccale']] }); S.uno(b, 'balla', T.su(.50).x, T.su(.50).z, s * 1.6, { y: .783, sul: true, energia: .9 }) }
  { const [x, z] = T1.P(.1, .78); S.uno('mucca', 'instabile', x, z, PI / 2, { y: .472, sul: true, energia: .9, m: { x0: x, z0: z, y0: .472, dx: x > -5.35 ? .36 : -.36, dz: .1 } }) }
  const piste = [['sciatore', -1.7, -2.5], ['dirndl', -.4, -2.2], ['sciatrice', 1.1, -2.5], ['anni80', 2.1, -1.5], ['piumino', -2.3, -1.1], ['montanaro', -.9, -.8], ['maestro', .5, -.9], ['marmotta', 1.4, -.1], ['sciatrice', -.4, .4]]
  piste.forEach(([t, x, z], i) => S.uno(t, 'balla', x, z, (caso(i * 7) - .5) * 2.6 + (i % 3 ? PI : 0), { energia: .45 + .5 * caso(i * 3), m: { bicchiere: i % 4 === 1 ? 1 : -1 }, cose: i % 4 === 1 ? [['R', 'boccale']] : [] }))
  // la fila che balla gira attorno alla pista
  const giro = new Via([[-3.05, -2.9], [-3.05, 1.5], [3.4, 1.5], [3.4, -2.9]], true, 1.4); let prima = -1
  ;['anni80', 'sciatrice', 'tirolese', 'bagnante', 'dirndl', 'piumino'].forEach((t, i) => { prima = S.uno(t, 'trenino', 0, 0, 0, { via: giro, s: 12 - i * .60, v: .72, senzaFila: true, ...(i ? { davanti: prima } : {}) }) })
  const T3 = S.tavolo(C, M, -5.3, 4.3, 0, 'birra'), T4 = S.tavolo(C, M, 5.3, 4.3, 0, 'birra')
  S.mangia(T3, -.55, -1, 'sciatore'); S.mangia(T3, .5, -1, 'piumino'); S.mangia(T3, -.3, 1, 'montanaro'); S.seduto(T3, .6, 1, 'sciatrice', 'parla', { m: { bicchiere: 1 }, cose: [['R', 'bombardino']] })
  S.seduto(T4, -.6, -1, 'montanaro', 'canta', { m: { bicchiere: 1 }, cose: [['R', 'boccale']] }); S.seduto(T4, .1, -1, 'dirndl', 'canta', { m: { bicchiere: 1 }, cose: [['R', 'boccale']] }); S.seduto(T4, -.45, 1, 'tirolese', 'canta', { m: { bicchiere: 0 }, cose: [['L', 'boccale']] }); S.seduto(T4, .55, 1, 'sciatore', 'dorme')
  S.sopra(T3, [['boccale', -.15, -.05, 1, .7], ['boccale', .85, .1, 2, .4], ['bombardino', -.8, .1, 0, 1]]); S.sopra(T4, [['boccale', .75, .05, 2, .15], ['boccale', .62, -.12, 1, .1], ['grappino', .3, .05, 0, 1], ['grappino', .22, .12, 0, .1], ['grappino', .38, .12, 0, .1], ['boccale', -.1, 0, 1, .8], ['guanti0', -.48, .065, .6, 1, -.0155], ['posacenere', .02, .16]]); S.lasciata(T4, .98, 1, 0); S.bastoncini(T4, 1, 0); S.lasciata(T3, -.95, 1, 1); S.bastoncini(T3, -1, 1, -.1); S.sopra(T3, [['guanti1', .195, .065, 2.4, 1, -.0155], ['posacenere', -.42, .16]])
  S.brindisi(-1.9, 3.85, ['sciatore', 'sciatrice', 'montanaro', 'piumino'])
  const tre = [0, 1, 2].map((i) => S.uno(['dirndl', 'montanaro', 'sciatore'][i], 'abbraccio', 1.15 + (i - 1) * .52, 2.75, PI, { m: { catena: true, bicchiere: i === 0 ? 0 : i === 2 ? 1 : -1 }, cose: i === 0 ? [['L', 'boccale']] : i === 2 ? [['R', 'boccale']] : [] }))
  // a braccetto: guardano il palco, quindi la sinistra di ciascuno sta verso −x
  tre.forEach((k, i) => { S.gente[k].vicini = [i > 0 ? tre[i - 1] : null, i < 2 ? tre[i + 1] : null]; S.gente[k].m.bicchiere = i === 0 ? 0 : i === 2 ? 1 : -1 })
  S.sci = { x: 1.65, z: 5.15, y: 1.2, gente: ['sciatore', 'sciatrice', 'maestro', 'anni80'].map((t, i) => S.uno(t, 'scigrappa', 1.65 + (i - 1.5) * .57, 5.0, 0, { m: { fase: 0 }, fisso: true })) }
  banco(C, M, -6.05, -4.35); S.ostacoli.push({ x: -6.05, z: -4.35, w: 2.9, d: .9 }); S.piani.push({ x: -6.05, z: -4.35, w: 2.8, d: .7, y: 1.08 }); ombrellone(C, M, -7.1, -5.3, { y: 0, aperto: true, m: M.tela1, m2: M.tela2, r: 1.5, h: 2.7 })
  S.uno('cameriere', 'parla', -6.1, -5.25, 0, {}); S.uno('sciatore', 'beve', -6.8, -3.45, PI + .3, { m: { bicchiere: 1 }, cose: [['R', 'bombardino']] }); S.uno('sciatrice', 'parla', -5.95, -3.4, PI - .5, { m: { bicchiere: 1 }, cose: [['R', 'bombardino']] }); spruzza(S, 'bagnante', -5.15, -4.35, .3, 1.08, [-1.5, -1.2])
  tinozza(C, M, 5.95, -4.45); S.mobili.push(acquaCalda(5.95, -4.45, 1.02)); S.ostacoli.push({ x: 5.95, z: -4.45, w: 2.3, d: 2.3 }); for (const [a, t, b] of [[.5, 'bagnante', 1], [2.7, 'bagnina', -1], [4.6, 'bagnante', 1]]) S.uno(t, 'bagno', 5.95 + Math.sin(a) * .68, -4.45 + Math.cos(a) * .68, a + PI, { y: .12, m: { bicchiere: b, centro: { x: 5.95, y: 1.3, z: -4.45 } }, cose: b > 0 ? [['R', 'boccale']] : [], fisso: true })
  S.vapore = { x: 5.95, y: .95, z: -4.45, r: .8 }
  braciere(C, M, -6.2, 1.75); S.ostacoli.push({ x: -6.2, z: 1.75, w: .9, d: .9 }); S.fuoco = { x: -6.2, y: .6, z: 1.75 }; [['montanaro', .7], ['sciatrice', 2.6], ['anni80', 4.4]].forEach(([t, a]) => S.uno(t, 'scalda', -6.2 + Math.sin(a) * .86, 1.75 + Math.cos(a) * .86, a + PI))
  const s1 = S.uno('sciatrice', 'selfie', 3.55, 5.45, .1, { m: { tiene: 1, obiettivo: { x: 3.3, y: 1.75, z: 6.1 } }, cose: [['R', 'telefono']] }), s2 = S.uno('leopardo', 'selfie', 4.0, 5.38, -.15, { m: { tiene: 0, obiettivo: { x: 3.3, y: 1.75, z: 6.1 } }, vicino: s1 }); S.gente[s1].vicino = s2
  S.uno('cameriera', 'vassoio', 0, 0, 0, { via: new Via([[-3.80, -2.9], [-3.80, 2.6], [-3.75, 5.4], [-3.05, 5.4], [-3.05, 2.6], [-3.62, 2.2], [-3.62, -2.9]]), v: .85, soste: [[8.2, 3], [16, 4]], cose: [['L', 'vassoio']] })
  S.uno('piumino', 'fuma', -7.2, 3.4, .9, { cose: [['R', 'sigaretta']] }); S.uno('piumino', 'sta', 6.9, 1.7, -1.9, { m: { mani: 'conserte' } }); S.uno('maestro', 'parla', 6.2, 2.25, 1.6, { m: { bicchiere: 1 }, cose: [['R', 'boccale']] })
  S.uno('tirolese', 'parla', -.25, 5.62, 0, { m: { bicchiere: 1 }, cose: [['R', 'boccale']], ospite: true }); S.vassoiSi = true; S.sopra(T3, [['casco0', .55, -.08, .4], ['casco1', -.95, -.12, -.7]]); S.sopra(T4, [['casco2', -.88, .1, 1.1]]); S.appoggia([['snow', -6.9, D / 2 + .94, .1], ['snow', -6.5, D / 2 + .94, -.08], ['snow', 7.1, D / 2 + 1.04, .05]]); S.fermi.push({ tipo: 'scarpone', x: -6.95, y: 0, z: 5.6, giro: .4 }, { tipo: 'scarpone', x: 6.9, y: 0, z: 5.75, giro: -.6 }, { tipo: 'scarpone', x: 7.2, y: 0, z: 3.4, giro: -1.9 }, { tipo: 'magnum', x: -5.2, y: 1.25, z: -4.6, giro: 0 }, { tipo: 'magnum', x: -6.95, y: 1.25, z: -4.5, giro: 1 }); S.angelo = [-W / 2 - 2.4, 2.6]; botte(C, M, -7.3, -3.1, 0, M.vecchio); botte(C, M, 7.3, -5.9, 0, M.vecchio); S.ostacoli.push({ x: -7.3, z: -3.1, w: .7, d: .7 }, { x: 7.3, z: -5.9, w: .7, d: .7 })
  pelle(C, M.pelle, -5.3, .47, 3.75, 0, .9, .3, 3); rastrelliera(C, M, S, -4.4, D / 2 + 1.2, 5, 11); rastrelliera(C, M, S, 4.6, D / 2 + 1.3, 4, 23); cosa.insegna = ['APRÈS-SKI', 'Heute Party · Stimmung bis Liftschluss', 6.6]
}
/** Saxnerhütte: la domenica in famiglia. I bambini giocano sulla neve, lontano dai bicchieri. */
function famiglia(C, M, S, W, D, cosa) {
  const f = -D / 2, T1 = S.tavolo(C, M, -3.3, -.9, 0, 'pesante'), T2 = S.tavolo(C, M, .5, -.9, 0, 'pesante')
  S.mangia(T1, -.5, -1, 'nonno'); S.mangia(T1, .45, -1, 'nonna'); S.mangia(T1, -.45, 1, 'bambina', { scala: 1 }); S.seduto(T1, .5, 1, 'sciatrice', 'parla', { m: { bicchiere: -1 } }); S.mangia(T2, -.45, -1, 'sciatore'); S.seduto(T2, .5, -1, 'piumino', 'ride'); S.mangia(T2, 0, 1, 'sciatrice'); S.sopra(T1, [['vino', .1, -.12, 0, 0.02], ['bombardino', .55, -.05, 0, 1]]); S.sopra(T2, [['bombardino', -.1, -.15, 0, .8], ['boccale', .4, -.05, 1, .6], ['guanti2', -.805, .20, .8]]); S.bastoncini(T1, -1, 1); S.lasciata(T2, .82, 1, '1L')
  for (const [T, u] of [[T1, .5], [T2, .1]]) { const [x, z] = T.P(u, .78); pelle(C, M.pelle, x, .47, z, 0, .8, .34, u) } const [qx, qz] = T2.P(-.4, -.78); pelle(C, M.pelleG, qx, .47, qz, 0, .8, .34, 5)
  ;[[-3.6, 2.75, .12], [-2.55, 2.85, -.02], [-1.5, 2.75, -.1]].forEach(([x, z, g], i) => { sdraio(C, M, x, z, g, [M.tela1, M.azzurro, M.telaV][i]); S.ostacoli.push({ x, z, w: .75, d: 1.4 }); S.uno(['sciatrice', 'piumino', 'sciatore'][i], 'sdraio', x, z + .02, g, { m: { quota: .22, fa: i === 1 ? 'nuca' : '' } }) })
  S.uno('tirolese', 'fisa', 3.4, f + 1.5, -.35, { fisso: true, fisarmonica: true }); cassa(C, M, 4.7, 0, f + .6, -.4, .8); S.ostacoli.push({ x: 4.7, z: f + .6, w: .7, d: .6 })
  S.uno('marmotta', 'balla', 3.3, .3, PI * .85, { energia: .5 }); S.uno('dirndl', 'balla', 2.3, 1.15, 2.4, { energia: .35 }); S.uno('nonno', 'gioca', 4.4, 1.2, -2.4, { fa2: 'batte', scala: .98 }); S.uno('bambina', 'gioca', 3.0, 1.55, PI, { fa2: 'batte' }); S.uno('bambino', 'gioca', 3.75, 1.6, PI, { fa2: 'batte' })
  braciere(C, M, 1.2, 2.75); S.ostacoli.push({ x: 1.2, z: 2.75, w: .9, d: .9 }); S.fuoco = { x: 1.2, y: .6, z: 2.75 }; S.uno('piumino', 'scalda', 1.2 - .85, 2.6, 1.4); S.uno('sciatrice', 'scalda', 1.65, 3.5, PI + .5)
  S.uno('cameriera', 'vassoio', 0, 0, 0, { via: new Via([[-4.75, -2.6], [-4.75, .65], [-1.4, .65], [-1.4, -2.25], [1.9, -2.25], [1.9, -2.6]]), v: .8, soste: [[3.8, 4], [12, 3]], cose: [['L', 'vassoio']] })
  S.fuori = [['bambino', 'gioca', 'neve', 3.2, 1.2, 1.9], ['bambina', 'gioca', 'neve', 5.6, 2.6, -1.4], ['bambino', 'gioca', 'costruisce', 3.45, 4.2, .9], ['bambina', 'gioca', 'costruisce', 4.7, 5.05, -2.1]]; S.pupazzo = [4.05, 4.65]; S.uno('maestro', 'parla', -.25, 3.72, 0, { m: { bicchiere: 1 }, cose: [['R', 'bombardino']], ospite: true }); griglia(C, M, S, -4.6, -3.3, PI / 2, 'montanaro'); S.sopra(T1, [['casco1', -.02, .16, .5]]); S.sopra(T2, [['casco0', .82, .12, -1.2]]); S.appoggia([['snow', .1, D / 2 + .9, -.1]]); S.fermi.push({ tipo: 'scarpone', x: -4.25, y: 0, z: 2.3, giro: .5 }, { tipo: 'scarpone', x: -.75, y: 0, z: 3.5, giro: -.4 })
  rastrelliera(C, M, S, -2.6, D / 2 + 1.2, 4, 31); alberello(C, M, -4.7, 3.6, 0, 1.3); lavagna(C, M, 4.6, 3.5, 0, -.4); ombrellone(C, M, -1.4, -3.45, { y: 0, aperto: true, m: M.telaV, m2: M.tela2, r: 1.7, h: 2.7 }); cosa.insegna = ['Familienhütte', '', 3.6]
}
/** Kalcheralm: tovaglie, vino, si parla piano. */
function ristorante(C, M, S, W, D, cosa) {
  const T = [[-3.2, -1.9, 0], [.4, -1.9, 0], [-3.2, 1.9, 0], [.4, 1.9, 0]].map(([x, z, g], i) => { const q = S.tavolo(C, M, x, z, g, 'pesante', { m: M.mieleP }); C.entro(x, 0, z, g, () => { C.scatola(2.02, .008, .50, i % 2 ? M.tovaglia : M.quadri, 0, .787, 0); for (const s of [-1, 1]) C.scatola(.006, .16, .50, i % 2 ? M.tovaglia : M.quadri, s * 1.012, .71, 0); C.tondo([0, .79, 0], [0, .86, 0], .035, M.vetroV, 9); C.tondo([.0, .86, 0], [0, .93, 0], .012, M.tovaglia, 6); bottiglia(C, M, .16, .79, .05, M.vetroV, .31) }); for (const v of [-1, 1]) { const [px, pz] = q.P(v * .4, v * .78); pelle(C, i % 2 ? M.pelle : M.pelleG, px, .47, pz, g, 1.1, .34, i + v) } return q })
  S.mangia(T[0], -.45, -1, 'nonno'); S.mangia(T[0], -.45, 1, 'nonna'); S.sopra(T[0], [['vino', -.1, -.1, 0, 1], ['vino', -.1, .12, 0, .7]]); S.seduto(T[0], .5, -1, 'montanaro', 'beve', { m: { bicchiere: 1 }, cose: [['R', 'vino']] })
  S.seduto(T[1], -.35, -1, 'sciatrice', 'parla', { m: { bicchiere: 1 }, cose: [['R', 'vino']] }); S.mangia(T[1], -.3, 1, 'sciatore'); S.mangia(T[1], .55, 1, 'piumino'); S.sopra(T[1], [['vino', .3, .1, 0, .6]]); S.mangia(T[2], .4, -1, 'sciatrice'); S.mangia(T[2], .4, 1, 'maestro'); S.sopra(T[1], [['casco2', -.85, .02, 2.2]]); S.appoggia([['snow', .2, D / 2 + .9, .1]]); S.sopra(T[2], [['vino', .1, .05, 0, .8], ['bombardino', .75, -.1, 0, 1]])
  S.seduto(T[3], -.3, -1, 'piumino', 'parla', { m: { bicchiere: 1 }, cose: [['R', 'bombardino']] }); S.seduto(T[3], .5, 1, 'nonno', 'dorme'); S.sopra(T[3], [['bombardino', .45, -.05, 0, .1], ['bombardino', -.5, -.12, 0, 1]])
  S.uno('cameriere', 'vassoio', 0, 0, 0, { via: new Via([[-4.7, -3.5], [2.5, -3.5], [2.5, 0], [-4.7, 0]]), v: .8, soste: [[7.6, 2], [12.5, 5], [18, 3]], cose: [['L', 'vassoio']] })
  const s1 = S.uno('sciatore', 'abbraccio', 3.95, 2.9, .55, { m: { bicchiere: -1 } }), s2 = S.uno('sciatrice', 'abbraccio', 4.4, 2.63, .55, {}); S.gente[s1].vicini = [s2, null]; S.gente[s2].vicini = [null, s1]
  sdraio(C, M, 4.2, -.6, .3, M.telaV); S.ostacoli.push({ x: 4.2, z: -.6, w: .75, d: 1.4 }); S.uno('piumino', 'sdraio', 4.2, -.58, .3, { m: { quota: .22, fa: 'nuca' } }); S.uno('montanaro', 'fisa', 3.7, -2.4, -.7, { fisso: true, fisarmonica: true }); S.uno('sciatrice', 'sta', 3.2, 3.4, .5, { m: { mani: 'tasche' } })
  ombrellone(C, M, -1.4, -2.9, { y: 0, aperto: true, m: M.tela2, m2: M.tela2, r: 1.8, h: 2.7 }); ombrellone(C, M, -1.4, 3.0, { y: 0, aperto: true, m: M.tela2, m2: M.tela2, r: 1.8, h: 2.7 }); for (const [x, z] of [[-4.8, 3.7], [4.85, -3.85]]) alberello(C, M, x, z, 0, 1.5); lavagna(C, M, 3.0, -3.7, 0, .2); legnaia(C, M, 0, -D / 2 - .1, 3, 1, 0, 0); S.lanterne = [[-W / 2 + .3, -1], [-W / 2 + .3, 2.4], [W / 2 - .3, 1], [W / 2 - .3, -2.4]]; rastrelliera(C, M, S, -2.4, D / 2 + 1.2, 4, 51); cosa.insegna = null
}
export const TEMI = { "Ratschingser Stub'n": { fai: scatenata, volume: 1 }, 'Saxnerhütte': { fai: famiglia, volume: .5 }, Kalcheralm: { fai: ristorante, volume: .22 } }
/** Monta la terrazza di `nome`: { G, S } con dentro tutto quello che serve a festa.js. suolo(x, z) = neve vista, nel sistema della pedana. */
export function terrazza(nome, W, D, suolo) {
  const C = new Cantiere(), M = legni(), S = new Copione(), cosa = {}, tema = TEMI[nome]; S.suolo = suolo
  pavimento(C, M, W, D, suolo, nome === 'Kalcheralm' ? [M.mieleP, M.laricePP ?? M.lariceP] : [M.assi, M.assi, M.assiB]); tema.fai(C, M, S, W, D, cosa)
  const G = new THREE.Group(), R = posa(C, { lato: .6, voxel: .2, suolo: 0 }); G.add(R, ...stese(W, D, suolo)); for (const m of S.mobili) G.add(m.o); S.distanza = R.userData.distanza
  const pav = { w: W / 2, d: D / 2 }; S.dentro = (x, z) => Math.abs(x) < pav.w && Math.abs(z) < pav.d; S.cosa = cosa; return { G, S }
}
