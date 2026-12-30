// I pezzi delle seggiole ad ammorsamento automatico, guardando le foto della Enzian vera: il giogo di lamiera saldata coi fori
// d'alleggerimento, i fianchi neri di plastica stampata, i poggiapiedi a manico, gli attacchi coi loro bulloni.
// Coordinate del veicolo (veicoli.js): origine sulla fune, +z il verso di marcia, +x fuori dalla linea.
import * as THREE from 'three'
import { smussata, tornito, asta, gomiti, griglia, fine } from './veicoli.js'

const PI = Math.PI, NERO = 0x14171b, FERRO = 0x5b636a, ACCIAIO = 0xb4bcc3
const V2 = ([x, y]) => new THREE.Vector2(x, y)
export const dolce = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }

/** Una piattina saldata di taglio lungo una linea del piano xy: larga `w` lungo z, spessa `s`. */
export function piattina(P, w, s) {
  const pos = [], giro = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * s / 2, (b[0] - a[0]) / l * s / 2]; return [[P[i][0] + n[0], P[i][1] + n[1], w / 2], [P[i][0] + n[0], P[i][1] + n[1], -w / 2], [P[i][0] - n[0], P[i][1] - n[1], -w / 2], [P[i][0] - n[0], P[i][1] - n[1], w / 2]] }
  const q = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d), G = P.map((_, i) => giro(i))
  for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < 4; k++) q(G[i][k], G[i + 1][k], G[i + 1][(k + 1) % 4], G[i][(k + 1) % 4])
  q(G[0][0], G[0][1], G[0][2], G[0][3]); q(G.at(-1)[3], G.at(-1)[2], G.at(-1)[1], G.at(-1)[0])
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g
}

/** Un dado con la sua rosetta, dall'asse y in su. */
export const bullone = (r = 0.016, h = 0.016) => [[tornito(r * 1.75, r * 1.75, h * 0.3, 12), ACCIAIO, h * 0.15], [tornito(r * 1.15, r * 1.15, h, 6), FERRO, h * 0.6]]
/** I bulloni su una faccia: asse 'x' o 'z', dalla parte `s`. */
export const bulloni = (punti, asse, s, r, h) => punti.flatMap(([x, y, z]) => bullone(r, h).map(([g, c, d]) => (asse === 'x' ? [g, c, x + s * d, y, z, 0, 0, -s * PI / 2] : asse === 'z' ? [g, c, x, y, z + s * d, s * PI / 2] : [g, c, x, y + s * d, z])))

/** L'orlo alto e quello basso del giogo a `x` dal centro: alto al mozzo, scende curvo verso le due staffe. */
export const orliGiogo = (g, Y, h) => ({
  su: (x) => { const t = Math.min(1, Math.max(0, (Math.abs(x) - 0.15) / (g - 0.15))); return Y - 0.035 + h * (1 - t) ** 1.8 },
  giu: (x) => Y - 0.19 + 0.045 * (1 - (x / g) ** 2),
})
/** Il giogo: anima di lamiera coi fori in fila, piattine saldate sopra e sotto, fazzoletto che lo lega al braccio. */
export function giogo(g, Y, h, tinta, z0) {
  const { su, giu } = orliGiogo(g, Y, h), F = fine(), n = F ? 22 : 8, X = Array.from({ length: n + 1 }, (_, i) => -g + 2 * g * i / n), forma = new THREE.Shape([...X.map((x) => [x, giu(x)]), ...[...X].reverse().map((x) => [x, su(x)])].map(V2)), p = []
  if (F) { const foro = (x, y, r) => forma.holes.push(new THREE.Path().absarc(x, y, r, 0, 2 * PI, true)), passo = 0.115
    for (let x = -g + 0.13; x < g - 0.1; x += passo) { const a = su(x), b = giu(x), alto = a - b; if (Math.abs(x) < 0.19 || Math.abs(x + 0.33) < 0.19) continue; if (alto > 0.17) { foro(x, a - 0.05, 0.015); foro(x, b + 0.05, 0.015); if (alto > 0.27) foro(x + passo / 2, (a + b) / 2, 0.026) } else foro(x, (a + b) / 2, 0.018) } }
  p.push([new THREE.ExtrudeGeometry(forma, { depth: 0.05, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -0.025), tinta, 0, 0, z0])
  p.push([piattina(X.map((x) => [x, su(x)]), 0.105, 0.012), tinta, 0, 0, z0], [piattina(X.map((x) => [x, giu(x)]), 0.105, 0.012), tinta, 0, 0, z0])
  // il fazzoletto fra braccio e giogo, col suo cordone di saldatura, e le due guance del perno
  const D = 0.052, I = z0 - 0.044
  for (const z of [D, I]) p.push([new THREE.ExtrudeGeometry(new THREE.Shape([[-0.14, giu(0) + 0.05], [0.4, su(0.4) - 0.03], [0.40, su(0.4) + 0.02], [0.335, Y + 0.42], [0.24, Y + 0.36], [0.02, su(0) + 0.05], [-0.14, su(0) - 0.02]].map(V2)), { depth: 0.012, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1 }), tinta, 0, 0, z - 0.006])
  p.push(...bulloni([[-0.08, giu(0) + 0.1], [0.02, su(0) - 0.05], [0.26, Y + 0.31], [0.32, Y + 0.31]].map(([x, y]) => [x, y, D + 0.009]), 'z', 1, 0.014, 0.014), ...bulloni([[-0.08, giu(0) + 0.1], [0.02, su(0) - 0.05], [0.26, Y + 0.31], [0.32, Y + 0.31]].map(([x, y]) => [x, y, I - 0.009]), 'z', -1, 0.014, 0.014))
  return p
}
/** La staffa che stringe il tubo alto dell'anello in capo al giogo: due gusci di ghisa, l'anello di gomma, quattro bulloni passanti. */
export function staffa(x, y, z, tinta, s) {
  const p = [[smussata(0.19, 0.135, 0.19, 0.022), tinta, x, y + 0.078, z], [smussata(0.19, 0.12, 0.19, 0.022), tinta, x, y - 0.072, z], [smussata(0.215, 0.024, 0.205, 0.006), NERO, x, y, z], [tornito(0.066, 0.066, 0.245, 20), NERO, x, y, z, 0, 0, PI / 2]]
  for (const a of [-0.068, 0.068]) for (const b of [-0.068, 0.068]) p.push(...bulloni([[x + a, y + 0.146, z + b]], 'y', 1, 0.013, 0.016), ...bulloni([[x + a, y - 0.132, z + b]], 'y', -1, 0.013, 0.016))
  p.push([smussata(0.03, 0.19, 0.15, 0.006), tinta, x - s * 0.105, y + 0.06, z]); return p
}

/** Un guscio di plastica stampata: il contorno (punti [z, y], stellato attorno al centro) e il profilo [scala, sporgenza]. */
function stampato(contorno, profilo, verso, tinta) {
  const c = new THREE.CatmullRomCurve3(contorno.map(([z, y]) => new THREE.Vector3(0, y, z)), true, 'catmullrom', 0.5), n = fine() ? 44 : 20, P = c.getPoints(n), m = contorno.reduce((q, [z, y]) => [q[0] + z / contorno.length, q[1] + y / contorno.length], [0, 0])
  return griglia(n, profilo.length - 1, (i, j) => { const q = P[verso > 0 ? i : n - i], [k, x, t] = profilo[j]; return [verso * x, m[1] + (q.y - m[1]) * k, m[0] + (q.z - m[0]) * k, t ?? tinta] })
}
const FIANCO = [[0.285, -3.045], [0.325, -2.965], [0.27, -2.885], [0.13, -2.80], [-0.02, -2.695], [-0.17, -2.545], [-0.31, -2.475], [-0.425, -2.525], [-0.45, -2.70], [-0.435, -2.90], [-0.37, -3.035], [-0.12, -3.085], [0.12, -3.085]]
/** Il fianco della seduta: nero, stampato, col bracciolo che scende in avanti, l'incavo e tre nervature. `s` è il lato, `x` il suo piano. */
export function fianco(s, x) {
  const T = 0x1a1d21, B = 0x101316, p = [[stampato(FIANCO, [[1, 0], [0.985, 0.022], [0.94, 0.036], [0.83, 0.04], [0.8, 0.026, B], [0.76, 0.024, B], [0.4, 0.028], [0, 0.03]], s, T), null, x], [stampato(FIANCO, [[1, 0], [0.98, 0.014], [0.9, 0.02], [0, 0.022]], -s, T), null, x]]
  if (fine()) for (const [z, y, l] of [[0.02, -2.87, 0.2], [-0.10, -2.83, 0.25], [-0.22, -2.79, 0.28]]) p.push([smussata(0.016, l, 0.024, 0.006), T, x + s * 0.028, y, z, -0.62])
  p.push(...bulloni([[x + s * 0.037, -3.02, 0.235], [x + s * 0.037, -3.03, -0.33], [x + s * 0.037, -2.56, -0.36]], 'x', s, 0.015, 0.012)); return p
}

/** Un poggiapiedi: il manico piegato grigio che scende fra le ginocchia, il collare sulla barra, la pedana di plastica rigata coi tappi. */
export function poggiapiedi(x, tinta, mezza = 0.17) {
  const p = [[gomiti([[x, -2.655, 0.34], [x, -2.98, 0.375], [x, -3.34, 0.295], [x, -3.452, 0.12]], 0.019, 0.18, 10), tinta], [tornito(0.05, 0.05, 0.062, 16), NERO, x, -2.66, 0.34, 0, 0, PI / 2], [tornito(0.026, 0.024, 0.05, 12), NERO, x, -3.40, 0.215, 1.02]]
  if (!fine()) p.push([smussata(mezza * 2, 0.026, 0.056, 0.01), NERO, x, -3.462, 0.095, -0.22])
  else { // un rullo di gomma piena su cui poggiano gli sci: ovale, coi denti di traverso e il collare che lo stringe al manico
    const l = 2 * mezza, D = 11, n = D * 4, m = 12; p.push([griglia(n, m, (i, j) => { const u = i / n, a = -j / m * 2 * PI, q = u * D % 1, sopra = Math.max(0, Math.sin(a)), dente = q > 0.12 && q < 0.62 && u > 0.03 && u < 0.97 ? 1 : 0, capo = Math.min(1, Math.min(u, 1 - u) / 0.03) ** 0.5, r = (0.0125 + 0.003 * dente * (0.35 + 0.65 * sopra)) * (0.55 + 0.45 * capo), y = Math.sin(a) * r, z = Math.cos(a) * r * 1.9; return [x + (u - 0.5) * l, -3.462 + y - z * 0.22, 0.095 + z + y * 0.22, dente && sopra > 0.35 ? 0x343a41 : 0x15181c] }), null])
    p.push([tornito(0.031, 0.031, 0.044, 20), FERRO, x, -3.459, 0.098, 0, 0, PI / 2]) }
  for (const e of [-1, 1]) p.push([tornito(0.021, 0.021, 0.026, 12), 0x23282e, x + e * (mezza + 0.006), -3.462, 0.095, 0, 0, PI / 2]); return p
}

/** L'ammortizzatore a soffietto fra il braccio e quello che porta: canna, soffietto di gomma, due occhielli col perno. */
export function soffietto(da, a, r = 0.043) {
  const A = new THREE.Vector3(...da), d = new THREE.Vector3(...a).sub(A), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), n = fine() ? 7 : 3, P = [[0.018, 0.02], [r * 0.8, 0.03]]
  for (let i = 0; i < n; i++) { const y0 = 0.035 + (l - 0.07) * i / n, y1 = 0.035 + (l - 0.07) * (i + 1) / n; P.push([r * 0.74, y0], [r, y0 + (y1 - y0) * 0.35], [r, y0 + (y1 - y0) * 0.65], [r * 0.74, y1]) } P.push([r * 0.8, l - 0.03], [0.018, l - 0.02])
  const g = new THREE.LatheGeometry(P.map(V2), fine() ? 18 : 9); g.applyQuaternion(q); g.translate(...da)
  const p = [[g, NERO], [asta(da, a, 0.014, 10), ACCIAIO]]; for (const c of [da, a]) p.push([tornito(0.03, 0.03, 0.05, 14), FERRO, ...c, PI / 2], [tornito(0.013, 0.013, 0.09, 6), ACCIAIO, ...c, PI / 2]); return p
}
/** La morsettiera sul braccio: collare in due metà, scatola dei contatti col pressacavo e la targhetta. */
export function morsettiera(x, y) {
  return [[tornito(0.069, 0.069, 0.05, 24), FERRO, x, y + 0.075], [tornito(0.069, 0.069, 0.05, 24), FERRO, x, y - 0.075], ...[-1, 1].flatMap((s) => [[smussata(0.03, 0.045, 0.052, 0.006), FERRO, x, y + s * 0.075, 0.078], [tornito(0.009, 0.009, 0.07, 6), ACCIAIO, x, y + s * 0.075, 0.09, 0, 0, PI / 2]]),
    [smussata(0.05, 0.21, 0.11, 0.012), 0x2a3037, x + 0.082, y], [smussata(0.012, 0.17, 0.085, 0.005), 0x3b424a, x + 0.111, y], [smussata(0.004, 0.045, 0.06, 0.001), 0xd9dde0, x + 0.119, y + 0.035], [tornito(0.013, 0.013, 0.035, 10), NERO, x + 0.082, y - 0.12, 0.02], ...bulloni([[x + 0.116, y - 0.07, 0.03], [x + 0.116, y - 0.07, -0.03], [x + 0.116, y + 0.075, 0.03], [x + 0.116, y + 0.075, -0.03]], 'x', 1, 0.006, 0.005)]
}

const sorte = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
/** La neve rimasta sopra una trave o un tubo: segue la linea (punti [x, y]), larga `w`, alta fino ad `h`; gobbe, tratti già caduti, orlo che sporge appena. */
export function neveSopra(P, z, w, h, seme = 1) {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const tot = L.at(-1), n = Math.max(6, Math.round(tot / 0.05))
  const onda = (u, k) => { const i = Math.floor(u), f = u - i; return sorte(i, seme + k) * (1 - f * f * (3 - 2 * f)) + sorte(i + 1, seme + k) * f * f * (3 - 2 * f) }
  return griglia(n, 7, (i, j) => { const d = tot * i / n; let k = 0; while (k < L.length - 2 && d > L[k + 1]) k++; const t = (d - L[k]) / (L[k + 1] - L[k] || 1), x = P[k][0] + (P[k + 1][0] - P[k][0]) * t, y = P[k][1] + (P[k + 1][1] - P[k][1]) * t
    const capo = Math.min(1, Math.min(d, tot - d) / 0.1) ** 0.5, vivo = dolce(onda(d * 4.5, 0), 0.2, 0.45), q = capo * vivo * (0.65 + 0.35 * onda(d * 11, 3)), a = -Math.PI * (j / 7), e = w / 2 * (0.6 + 0.4 * capo) * (0.35 + 0.65 * vivo) * (0.9 + 0.2 * onda(d * 14, 5))
    return [x, y - 0.004 + h * q * Math.sin(-a) ** 0.7, z + e * -Math.cos(-a) * -1, j === 0 || j === 7 ? 0xd3dde9 : 0xf2f6fb] })
}
