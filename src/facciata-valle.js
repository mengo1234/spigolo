// La stazione a valle dalla parte della strada, come si vede entrando: il negozio dietro le vetrine, la sala di sopra che si attraversa con lo
// sguardo (soffitto di abete, faretti tondi, colonne d'acciaio col materasso giallo, stuoie nere: panorami 31–39 del giro ufficiale) e il
// torrente fra i massi. I pezzi finiscono nelle maglie del cantiere di stazioni.js; quelli minuti ci sono solo da vicino.
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { griglia } from './veicoli.js'
import { aspro } from './pietra.js'

const PI = Math.PI, box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cil = (r, h, k = 12, r2 = r) => new THREE.CylinderGeometry(r, r2, h, k)
const sorte = (n) => { const v = Math.sin(n * 91.7 + 2.3) * 43758.5453; return v - Math.floor(v) }, morbido = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const T = (k, c) => ({ k, c }), LASTRA = T('cupola', 0x86a0b4), SCI = [0xc4242a, 0x1f62b0, 0xf0f0ec, 0x22262c, 0xf0b21c, 0x2a9fc4, 0xe06a1c, 0x3d8b52]

/** Uno sci in piedi, visto dal davanti: sciancrato, con la punta che si piega in fuori. Largo quanto basta a leggersi. */
const sci = (L) => griglia(6, 1, (i, j) => { const t = i / 6, w = 0.052 - 0.016 * Math.sin(t * PI) - (i === 6 ? 0.03 : 0); return [(j ? 1 : -1) * w, t * L, 0.10 * morbido(0.82, 1, t) ** 1.5 + 0.02] })
const scarpone = () => griglia(3, 6, (i, j) => { const a = j / 6 * 2 * PI, [y, rx, rz, z] = [[0, 0.055, 0.15, 0.03], [0.09, 0.058, 0.14, 0.02], [0.15, 0.052, 0.075, -0.05], [0.33, 0.05, 0.068, -0.03]][i]; return [Math.sin(a) * rx, y, Math.cos(a) * rz + z] })

/** La pelle della facciata sulla strada: finestre a nastro vere (imbotte di lamiera, telaio, vetro, tende a lamelle ognuna alla sua altezza, davanzale con la
 *  neve), zoccolo di pietra, giunti dell'intonaco, scossalina e luci sotto la soletta, gronda coi pluviali, lampade fra i portoni. `buchi` = [da, a] dove lo zoccolo si ferma. */
export function pelleFacciata(C, { x, w, davanti, su, buchi }) {
  const lam = T('lucido', 0x3a3f45), chiara = T('metallo', 0xaeb4b8), tenda = C.dentro(T('metallo', 0xb9bec2)), nero = C.dentro(T('opaco', 0x14181c)), pietra = T('cemento', 0x6f6d69), giunto = T('opaco', 0x9b9993), z0 = davanti
  const imbotti = [], vetri = [], telai = [], lamelle = [], fondi = [], soglie = [], neve = [], n = Math.floor((w - 5) / 5.4), p = 5.4, X0 = x - (n - 1) * p / 2, L = 4.5, H = 1.2, Y = 4.72
  for (let k = 0; k < n; k++) {
    const c = X0 + k * p, q = 4 // quattro ante per finestra
    for (const l of [-1, 1]) imbotti.push([box(L + 0.24, 0.09, 0.2), c, Y + l * (H / 2 + 0.045), z0 + 0.1], [box(0.09, H, 0.2), c + l * (L / 2 + 0.045), Y, z0 + 0.1])
    fondi.push([box(L, H, 0.02), c, Y, z0 + 0.012]); vetri.push([new THREE.PlaneGeometry(L, H), c, Y, z0 + 0.085])
    for (let i = 0; i <= q; i++) telai.push([box(i % q ? 0.075 : 0.06, H, 0.07), c - L / 2 + i * L / q, Y, z0 + 0.095]); for (const l of [-1, 1]) telai.push([box(L, 0.06, 0.07), c, Y + l * (H / 2 - 0.03), z0 + 0.095])
    for (let i = 0; i < q; i++) { const a = sorte(k * 7 + i * 3), giu = a > 0.72 ? 1 : a > 0.4 ? 0.2 + 0.5 * sorte(k + i * 11) : 0.12, m = Math.round(giu * 17), u = c - L / 2 + (i + 0.5) * L / q; for (let j = 0; j < m; j++) lamelle.push([box(L / q - 0.12, 0.012, 0.045), u, Y + H / 2 - 0.08 - j * (H - 0.14) / 17, z0 + 0.135, giu > 0.9 ? 0.95 : 0.35, 0, 0]); if (m) lamelle.push([box(L / q - 0.11, 0.03, 0.03), u, Y + H / 2 - 0.08 - m * (H - 0.14) / 17, z0 + 0.135]) }
    soglie.push([box(L + 0.34, 0.035, 0.3), c, Y - H / 2 - 0.1, z0 + 0.15, 0.08, 0, 0]); neve.push([mergiato(L + 0.2, 0.16, 0.075, k), c, Y - H / 2 - 0.082, z0 + 0.21])
  }
  C.add(fondi, nero, false); C.add(vetri, C.vetro, false); C.add(imbotti, lam); C.add(telai, C.dentro(lam), false); C.minuto(lamelle, tenda); C.add(soglie, lam, false); C.add(neve, C.neve, false)
  // lo zoccolo di lastre, con la sua fuga ogni metro e venti
  const lastre = []; let u = x - w / 2; while (u < x + w / 2 - 0.05) { const e = Math.min(u + 1.2, x + w / 2), m = (u + e) / 2, dentro = buchi.find(([a, b]) => m > a - 0.6 && m < b + 0.6); if (dentro) { if (dentro[0] - u > 0.25) lastre.push([box(dentro[0] - u - 0.012, 0.62, 0.05), (u + dentro[0]) / 2, 0.29, z0 + 0.022]); u = Math.max(e, dentro[1]); if (u < dentro[1] + 1e-3) u = dentro[1]; continue } lastre.push([box(e - u - 0.012, 0.62, 0.05), m, 0.29, z0 + 0.022]); u = e }
  C.add(lastre, pietra, false)
  // i giunti dell'intonaco: uno per travata, più quello orizzontale sopra i portoni
  const fughe = [[box(w - 0.2, 0.014, 0.008), x, 3.62, z0 + 0.002]]; for (let k = 0; k <= n; k++) { const c = X0 + (k - 0.5) * p; if (!buchi.some(([a, b]) => c > a - 0.1 && c < b + 0.1)) fughe.push([box(0.014, 3.0, 0.008), c, 2.12, z0 + 0.002]); fughe.push([box(0.014, 2.6, 0.008), c, 4.92, z0 + 0.002]) }
  C.minuto(fughe, giunto)
  // la soletta che sporge: scossalina di lamiera, gocciolatoio, gronda, pluviali e faretti incassati
  const bordo = z0 + 3.3, y = 3.82 + su, W = w + 1.2; C.add([[box(W + 0.06, 0.09, 0.07), x, y + 0.225, bordo + 0.02], [box(W + 0.02, 0.05, 0.03), x, y - 0.2, bordo + 0.012]], lam, false)
  C.minuto([[box(W - 0.3, 0.02, 0.03), x, y - 0.222, bordo - 0.16]], nero); const luci = [], ghiere = []; for (let k = 0; k < n * 2; k++) { const c = X0 - p / 4 + k * p / 2; luci.push([cil(0.07, 0.012, 14), c, y - 0.232, z0 + 1.7]); ghiere.push([cil(0.095, 0.02, 14), c, y - 0.228, z0 + 1.7]); if (k % 2) C.lume(c, y - 0.4, z0 + 1.5, 2.6, '#ffe6c4', { giu: 1, forza: 1.1 }) } C.minuto(ghiere, chiara); C.minuto(luci, C.luce)
  const mezzo = Array.from({ length: n - 1 }, (_, k) => X0 + (k + 0.5) * p).filter((c) => !buchi.some(([a, b]) => c > a - 0.8 && c < b + 0.8)).sort((a, b) => Math.abs(a - x - w * 0.3) - Math.abs(b - x - w * 0.3))[0] ?? x + w / 2 - 0.7 // fra due finestre e mai davanti a un portone
  const tubi = [], staffe = []; for (const c of [x - w / 2 + 0.35, x + w / 2 - 0.35, mezzo]) { tubi.push([cil(0.055, y - 0.25, 12), c, (y - 0.2) / 2 + 0.02, z0 + 0.12], [cil(0.055, 0.3, 12), c, 0.1, z0 + 0.2, 0.9, 0, 0]); for (const h of [0.7, 2.4, 4.0, 5.6]) staffe.push([cil(0.07, 0.035, 12), c, h, z0 + 0.12], [box(0.05, 0.03, 0.12), c, h, z0 + 0.06]) } C.add(tubi, chiara, false); C.minuto(staffe, lam)
  // le lampade a muro, che illuminano sopra e sotto
  const corpi = [], lumi = []; for (let k = 0; k < buchi.length; k++) for (const l of [-1, 1]) { const c = l < 0 ? buchi[k][0] - 0.55 : buchi[k][1] + 0.55; C.lume(c, 2.25, z0 + 0.42, 1.7, '#ffdcae', { forza: 1.2 }); corpi.push([box(0.13, 0.34, 0.13), c, 2.25, z0 + 0.09]); for (const s of [-1, 1]) lumi.push([box(0.1, 0.01, 0.1), c, 2.25 + s * 0.173, z0 + 0.09]) } C.add(corpi, lam, false); C.minuto(lumi, C.luce)
}
/** Il cuscino di neve su un davanzale: tondo, con l'orlo che ondeggia. */
const mergiato = (L, d, h, seme) => griglia(Math.round(L / 0.3), 5, (i, j) => { const t = i / Math.round(L / 0.3), v = j / 5, a = v * PI, e = Math.min(1, Math.min(t, 1 - t) * 9) ** 0.5, k = (0.75 + 0.35 * Math.sin(t * 13 + seme * 3) * Math.sin(t * 5 + seme)) * e; return [(t - 0.5) * L, h * k * Math.sin(a) ** 0.7, Math.cos(a) * d * (0.8 + 0.2 * k)] })

/** Il piano terra: il muro di prima, con una nicchia vera dove stanno le vetrine del noleggio. */
export function negozio(C, { x, z, w, d, davanti, su = 0 }, scatola, intonaco, antracite) {
  const a = x - 8.2, b = x + 7.35, y0 = 0.14, y1 = 2.72, P = 2.6, m = (a + b) / 2, L = b - a, fondo = davanti - P, D = C.stanza, A = 3.6 + su
  C.add([[scatola(w, A, d - P, 0.05), x, A / 2, z - P / 2], [scatola(a - x + w / 2, A, P, 0.05), (a + x - w / 2) / 2, A / 2, davanti - P / 2], [scatola(x + w / 2 - b, A, P, 0.05), (b + x + w / 2) / 2, A / 2, davanti - P / 2],
    [box(L, A - y1, P), m, (A + y1) / 2, davanti - P / 2]], intonaco)
  C.add([[box(L, y0 + 0.4, P), m, (y0 - 0.4) / 2, davanti - P / 2]], C.cemento, false)
  C.add([[box(L, 0.03, P), m, y0 + 0.015, davanti - P / 2]], D(C.larice3), false); C.add([[box(L, y1 - y0, 0.05), m, (y0 + y1) / 2, fondo + 0.03]], D(T('legno', 0xd2a873)), false)
  // telai: montanti profondi, zoccolo, traverso; al centro la porta a due ante coi maniglioni
  for (const u of [0.2, 0.5, 0.8]) C.lume(a + L * u, 1.7, davanti + 0.5, 2.3, '#ffd7a2', { forza: 0.9 }) // la vetrina accesa rischiara il marciapiede
  const telai = [], vetri = [], n = 10, p = L / n, zt = davanti - 0.12, dp = 5
  for (let k = 0; k <= n; k++) telai.push([box(k === dp - 1 || k === dp + 1 ? 0.11 : 0.07, y1 - y0, 0.13), a + k * p, (y0 + y1) / 2, zt])
  for (const [y, h] of [[y0 + 0.05, 0.1], [y1 - 0.05, 0.1]]) telai.push([box(L, h, 0.13), m, y, zt]); telai.push([box(L, 0.05, 0.08), m, 2.18, zt])
  for (let k = 0; k < n; k++) vetri.push([new THREE.PlaneGeometry(p - 0.07, y1 - y0 - 0.2), a + (k + 0.5) * p, (y0 + y1) / 2, zt])
  C.add(telai, antracite); C.add(vetri, LASTRA, false)
  C.minuto([-1, 1].map((l) => [cil(0.016, 0.9, 8), a + dp * p + l * 0.09, 1.15, zt + 0.12]), C.chiaro); C.minuto([[box(L + 0.16, 0.03, 0.2), m, y0 - 0.005, davanti + 0.05]], C.chiaro); C.minuto([[box(2.6, 0.02, 1.0), a + dp * p, y0 + 0.035, davanti - 0.75]], D(C.nero))
  // dentro: le rastrelliere piene di sci contro la parete, le mensole cogli scarponi e i caschi, il banco
  const file = SCI.map(() => []), boot = [], caschi = [[], []], legno = [], ferri = []
  for (let u = a + 0.25, k = 0; u < b - 0.2; u += 0.125, k++) { const r = (u - a) / L; if (r > 0.33 && r < 0.66) continue; if (sorte(k * 3 + 1) < 0.12) continue; file[Math.floor(sorte(k >> 1) * SCI.length)].push([sci(1.55 + 0.25 * sorte(k)), u, y0 + 0.12, fondo + 0.16, -0.05]) }
  file.forEach((q, i) => C.minuto(q, T('lucidoS', SCI[i])))
  for (const [c, l] of [[a + L * 0.165, L * 0.33], [b - L * 0.17, L * 0.34]]) ferri.push([box(l, 0.05, 0.05), c, y0 + 1.25, fondo + 0.09], [box(l, 0.07, 0.3), c, y0 + 0.08, fondo + 0.2])
  for (let q = 0; q < 4; q++) { const y = y0 + 0.35 + q * 0.5; legno.push([box(L * 0.32, 0.03, 0.36), m, y, fondo + 0.23]); for (let k = 0; k < 11; k++) { const u = m - L * 0.15 + k * L * 0.03; if (q < 3) { for (const s of [-1, 1]) boot.push([scarpone(), u + s * 0.07, y + 0.015, fondo + 0.22]) } else caschi[k % 2].push([new THREE.SphereGeometry(0.115, 10, 6, 0, 2 * PI, 0, PI * 0.6), u, y + 0.03, fondo + 0.22]) } }
  C.minuto(boot, T('lucidoS', 0x2c3138)); C.minuto(caschi[0], T('lucidoS', 0xe9edf1)); C.minuto(caschi[1], T('lucidoS', 0xb3282a)); C.minuto(ferri, D(C.antracite))
  C.add([[box(2.6, 0.95, 0.6), a + 3.1, y0 + 0.5, davanti - 1.35], [box(2.2, 0.42, 0.42), b - 3.0, y0 + 0.24, davanti - 1.2]], D(C.larice2), false); legno.push([box(2.72, 0.05, 0.7), a + 3.1, y0 + 1.0, davanti - 1.35]); C.minuto(legno, D(C.larice3))
  C.minuto([[box(0.44, 0.28, 0.03), a + 2.7, y0 + 1.24, davanti - 1.35, 0, 0.3], [box(0.05, 0.12, 0.05), a + 2.7, y0 + 1.08, davanti - 1.35]], D(C.antracite))
  C.add([-0.36, 0, 0.36].map((k) => [box(L * 0.28, 0.03, 0.18), m + k * L * 0.92, y1 - 0.03, davanti - 1.3]), C.luce, false)
}

/** Il piano alto: due sale lunghe quanto la facciata, davanti e dietro, divise dal corpo dei servizi. */
export function salaAlta(C, { px, pw, zc, pd, su = 0 }, scatola) {
  const D = C.stanza, y0 = 4.05 + su, y1 = 7.35 + su, P = 5.2, Y = (y0 + y1) / 2, H = y1 - y0
  C.add([[scatola(pw - 1.2, H + 0.3, pd - 2 * P), px, Y + 0.15, zc]], D(T('legno', 0xd9b483))); C.add([[box(pw, 0.05, pd), px, y0 + 0.03, zc]], D(C.cemento2), false)
  C.add([1, -1].map((l) => [new THREE.PlaneGeometry(pw, H), px, Y, zc + l * (pd / 2 - 0.03), 0, l > 0 ? 0 : PI]).concat([1, -1].map((l) => [new THREE.PlaneGeometry(pd, H), px + l * (pw / 2 - 0.03), Y, zc, 0, l * PI / 2])), LASTRA, false)
  const colonne = [], gialli = [], luci = [], stuoie = [], tavoli = [], gambe = [], sedie = [], porte = [], assi = []
  for (const l of [1, -1]) {
    const v = zc + l * (pd / 2 - 1.7), f = zc + l * (pd / 2 - P)
    for (let u = -pw / 2 + 2.4, k = 0; u < pw / 2 - 1; u += 5.1, k++) { colonne.push([cil(0.13, H + 0.3, 14), px + u, Y + 0.15, v]); if (k % 2) gialli.push([cil(0.21, 1.7, 14), px + u, y0 + 0.9, v]) }
    for (let u = -pw / 2 + 1.2; u < pw / 2; u += 1.7) for (const e of [0.9, 2.6, 4.3]) luci.push([cil(0.13, 0.03, 12), px + u, y1 + 0.24, zc + l * (pd / 2 - e)])
    stuoie.push([box(pw - 3, 0.02, 2.0), px, y0 + 0.07, v - l * 1.5])
    // tavoli tondi e sgabelli lungo il vetro, porte chiare sulla parete di fondo
    for (let u = -pw / 2 + 4.6, k = 0; u < pw / 2 - 3; u += 3.4, k++) { const c = px + u, q = v + l * 0.75; tavoli.push([cil(0.36, 0.035, 18), c, y0 + 1.08, q]); gambe.push([cil(0.028, 1.04, 8), c, y0 + 0.56, q], [cil(0.24, 0.02, 14), c, y0 + 0.07, q]); for (let s = 0; s < 3; s++) { const g = s * 2.1 + k; sedie.push([cil(0.16, 0.05, 12), c + Math.sin(g) * 0.62, y0 + 0.74, q + Math.cos(g) * 0.55]); gambe.push([cil(0.02, 0.7, 6), c + Math.sin(g) * 0.62, y0 + 0.38, q + Math.cos(g) * 0.55]) } }
    for (let u = -pw / 2 + 6; u < pw / 2 - 4; u += 9.3) porte.push([box(1.0, 2.15, 0.05), px + u, y0 + 1.13, f + l * 0.02], [box(1.6, 1.0, 0.04), px + u + 3.2, y0 + 1.75, f + l * 0.02])
    for (let u = -pw / 2 + 0.9; u < pw / 2 - 0.6; u += 0.62) assi.push([box(0.012, H, 0.012), px + u, Y, f + l * 0.004])
  }
  C.add(colonne, D(C.chiaro), false); C.add(gialli, D(T('stoffa', 0xe0a91a)), false); C.add(luci, C.luce, false); C.add(stuoie, D(C.nero), false)
  C.minuto(tavoli, D(C.larice3)); C.minuto(gambe, D(C.scuro)); C.minuto(sedie, D(C.antracite)); C.minuto(porte, D(C.bianco)); C.minuto(assi, D(T('legno', 0x8d6a45)))
}

/** Un masso di torrente e la neve che ci sta sopra: la stessa forma, gonfia dove guarda in su. Dove non nevica la coltre entra nella pietra, così
 *  il bordo è l'incontro di due superfici e non una fila di triangoli tagliati. Al filo dell'acqua la pietra è bagnata, quindi più scura. */
function masso(r, seme, d) {
  const g = mergeVertices(new THREE.IcosahedronGeometry(r, d).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position, S = [0, 1, 2, 3, 4].map((k) => { const a = sorte(seme + k * 3.1) * 2 * PI, b = (sorte(seme + k * 7.7) - 0.35) * 1.6; return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), 0.62 + 0.24 * sorte(seme + k)] })
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r; const o = 1 + 0.13 * Math.sin(x * 3.1 + seme) * Math.cos(z * 2.7 - seme * 2) + 0.08 * Math.sin(y * 5 + seme * 3); x *= o; y *= o; z *= o
    for (const [a, b, c, q] of S) { const e = x * a + y * b + z * c - q; if (e > 0) { const t = 0.85 * e * e / (e + 0.05); x -= a * t; y -= b * t; z -= c * t } } // le facce spaccate, con lo spigolo consumato dall'acqua
    if (d > 3) { const k = 1 + 0.05 * (aspro(x * 2.1 + seme, y * 2.1, z * 2.1) - 0.5); x *= k; y *= k; z *= k } // creste e scheggiature, solo sulla pietra che si guarda da vicino
    p.setXYZ(i, x * r * 1.25, y * r * 0.98, z * r)
  }
  g.computeVertexNormals(); const c = g.clone(), q = c.attributes.position, n = g.attributes.normal, h = new Float32Array(q.count), tieni = [], col = new Float32Array(q.count * 3), base = new THREE.Color(0x7b786f), y0 = -r * 0.25
  for (let i = 0; i < q.count; i++) {
    const w = 0.42 + 0.58 * morbido(y0 + 0.06, y0 + 0.24, p.getY(i)); col[i * 3] = base.r * w; col[i * 3 + 1] = base.g * w; col[i * 3 + 2] = base.b * w
    const k = h[i] = morbido(0.36, 0.74, n.getY(i)); q.setXYZ(i, q.getX(i) * (0.95 + 0.09 * k), q.getY(i) + r * (0.27 * Math.sqrt(k) - 0.07), q.getZ(i) * (0.95 + 0.09 * k))
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const I = c.index.array; for (let i = 0; i < I.length; i += 3) if (h[I[i]] + h[I[i + 1]] + h[I[i + 2]] > 0) tieni.push(I[i], I[i + 1], I[i + 2])
  c.setIndex(tieni); c.computeVertexNormals(); return [g, c]
}
export function torrente(C, { x, lungo, zf, bx }) {
  // l'acqua corre scura in mezzo, si increspa dove passa fra i sassi e gela lungo le rive
  const nu = 120, nv = 10, A = new THREE.Color(0x17343c), B = new THREE.Color(0x3a6872), S = new THREE.Color(0xc4d6df), c = new THREE.Color()
  C.add([[griglia(nv, nu, (j, i) => {
    const u = (i / nu - 0.5) * lungo, v = (j / nv - 0.5) * 4.2, riva = Math.abs(v) / 2.1, filo = Math.sin(u * 0.9 + Math.sin(v * 2.1) * 1.4) * Math.sin(v * 3.3 + u * 0.35), gela = morbido(0.62, 0.86, riva + 0.16 * Math.sin(u * 0.83) * Math.sin(u * 0.31 + v))
    c.copy(A).lerp(B, 0.5 + 0.5 * filo).lerp(S, Math.max(gela * 0.85, 0.5 * morbido(0.72, 0.95, filo))); return [u, 0.03 * filo * (1 - gela) + 0.035 * gela, v, c.getHex()]
  }), x, 0.465, zf]], C.acqua, false)
  const PASSO = 8, tratti = new Map(), ROCCIA = T('roccia', 0x7b786f) // le rive a tratti di otto metri: massi fini in quello dove si è, radi negli altri
  const posa = (r, u, y, v, k) => {
    const i = Math.floor((u - x) / PASSO), giro = sorte(k) * 6.28, grosso = r > 0.3; let q = tratti.get(i); if (!q) tratti.set(i, (q = [[], [], [], []]))
    ;[grosso ? 7 : 4, grosso ? 2 : 1].forEach((d, j) => { const [g, n] = masso(r, k * 1.7, d); q[j * 2].push([g, u, y, v, 0, giro]); if (sorte(k * 5) > 0.1) q[j * 2 + 1].push([n, u, y, v, 0, giro]) })
  }
  for (let u = -lungo / 2, k = 0; u < lungo / 2; u += 1.15, k++) for (const l of [-1, 1]) {
    if (Math.abs(x + u - bx) < 3.6) continue // passaggio sgombro fra le spalle del ponte
    const s = k * 2 + (l > 0 ? 1 : 0), r = 0.42 + 0.44 * Math.abs(Math.sin(k * 7.3 + l)); posa(r, x + u, 0.36 + r * 0.25, zf + l * (2.3 + 0.35 * Math.sin(k * 3.1)), s)
    if (sorte(s * 9) > 0.55) posa(0.16 + 0.14 * sorte(s), x + u + 0.5, 0.46, zf + l * (1.45 + 0.3 * sorte(s * 2)), s + 400) // qualche sasso piccolo nell'acqua
  }
  for (const [i, [a, b, c, d]] of tratti) C.tratto(x + (i + 0.5) * PASSO, zf, 9, [[a, ROCCIA], [b, C.neve]], [[c, ROCCIA], [d, C.neve]])
}
