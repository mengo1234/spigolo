// Le sorprese viste da vicino: la stella alpina d'oro, il telaio delle Folate con le maniche a vento, il pupazzo di neve.
// Tutto con le sostanze di pista (oro, lana, neve, gomma, carta), costruito una volta sola.
import * as THREE from 'three'
import { GLSL_ATTORNO } from './monete.js'
import { LUCE } from './luce.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Banco } from './banco.js'
import { zolla } from './parco-neve.js'

const PI = Math.PI, PI2 = PI * 2, NEVE = '#eef2f9'
/** Una palla o un uovo irregolare: raggi [rx, ry, rz], ruvido 0–1. */
export function uovo(B, [x, y, z], [a, b, c], ruvido = 0, seme = 0, nu = 24, nv = 14) { return B.griglia(B.tondo(nu), B.tondo(nv), (u, v) => { const g = u * PI2, t = v * PI, X = Math.cos(g) * Math.sin(t), Y = Math.cos(t), Z = Math.sin(g) * Math.sin(t), k = 1 + ruvido * (0.5 * Math.sin(X * 4 + seme) * Math.sin(Y * 5 + Z * 3 + seme * 2) + 0.3 * Math.sin(X * 11 + Y * 7 + seme) * Math.sin(Z * 9 - Y * 4) + 0.2 * Math.sin(Z * 21 + X * 17 + seme) * Math.sin(Y * 19)); return [x + X * a * k, y + Y * b * k, z + Z * c * k] }, { giro: true, metri: [PI2 * a, PI * b] }) }

/** La stella alpina: brattee di lana bianca sopra una corona d'oro, i capolini a grappolo in mezzo. Guarda in su (y). */
function stella(fine) {
  const B = new Banco(2), petalo = (L, W, y, alza, k, n, sfasa, spesso, oro) => B.qui([0, y, 0], [0, (k + sfasa) / n * PI2, 0], () => B.qui([0, 0, 0], [-alza, 0, 0], () => {
    // il petalo vero: canale in mezzo, due nervature, labbro tondo che si arriccia, punta che piega ognuna a modo suo
    const q1 = Math.sin(k * 5.1 + sfasa * 9), q2 = Math.sin(k * 3.3 + 1 + sfasa * 4), l = L * (1 + 0.08 * q1), larga = (v) => (W * Math.sin(PI * Math.min(1, 0.12 + 0.88 * v ** 0.86)) ** 0.72 + 0.005) * (1 + (oro ? 0 : 0.035 * Math.sin(v * 23 + k * 2) + 0.02 * Math.sin(v * 47 + k)))
    B.griglia(fine ? (oro ? 28 : 24) : 10, fine ? 14 : 6, (u, v) => {
      const a = u * PI2, w = larga(v), c = Math.cos(a), s = c, t = Math.sin(a), su = t > 0 ? 1 : 0.55, m = Math.sqrt(Math.max(0, 1 - s * s)), canale = Math.exp(-((s / 0.26) ** 2)), costa = Math.exp(-(((Math.abs(s) - 0.55) / 0.2) ** 2))
      const spess = spesso * (0.09 + 0.91 * (1 - v) ** 0.6) * (Math.sign(t) * m ** 0.55) * su, pelle = t > 0 ? spesso * (1 - v * 0.8) * (-0.95 * canale + 0.42 * costa) * (0.3 + 0.7 * Math.min(1, v * 6)) : 0
      return [s * w + 0.05 * q2 * l * v ** 3, spess + pelle + (oro ? 0.17 : 0.24) * W * s * s * (1 - 0.35 * v) - (0.05 - 0.07 * q2) * L * v * v + 0.02 * L * q1 * s * v, 0.05 + v * l]
    }, { giro: true, metri: [W * 3, L] })
  }))
  B.con('#e8a01e', 'oro'); for (let k = 0; k < 9; k++) petalo(0.80, 0.15, -0.03, 0.06, k, 9, 0, 0.022, true)
  B.con('#f4efe0', 'neve'); for (let k = 0; k < 9; k++) petalo(k % 2 ? 0.55 : 0.67, 0.105, 0.03, 0.13, k, 9, 0.5, 0.034); for (let k = 0; k < 7; k++) petalo(0.40, 0.078, 0.075, 0.30, k, 7, 0.2, 0.028)
  for (let k = 0; k < 7; k++) { const a = k / 6 * PI2, r = k === 6 ? 0 : 0.105, x = r * Math.cos(a), z = r * Math.sin(a), y = 0.11 + (k === 6 ? 0.035 : 0); B.con('#e9c24a', 'tessuto'); uovo(B, [x, y, z], [0.062, 0.05, 0.062], 0.1, k, fine ? 12 : 7, fine ? 8 : 5); B.con('#ffb51c', 'oro'); for (let j = 0; j < (fine ? 9 : 0); j++) { const g = j * 2.399, q = 0.05 * Math.sqrt(j / 9); uovo(B, [x + Math.cos(g) * q, y + 0.044 - q * 0.35, z + Math.sin(g) * q], [0.0125, 0.0125, 0.0125], 0, 0, 7, 5) } }
  return B.forma()
}
/** La stella intera e, in coda allo stesso buffer, quella per lontano: `stellaVera` sceglie quale disegnare. */
export function formaStella() { const a = stella(true), b = stella(false), g = mergeGeometries([a, b]); g.userData.tratti = [a, b].map((q) => q.index?.count ?? q.attributes.position.count); g.setDrawRange(0, g.userData.tratti[0]); return g }
const _qui = new THREE.Vector3()
/** Alla materia comune aggiunge, solo dove è oro, il riflesso del posto. */
function indora(m) {
  if (m.userData.indorata) return; m.userData.indorata = true; const prima = m.onBeforeCompile, chiave = m.customProgramCacheKey
  m.onBeforeCompile = function (s, r) {
    prima.call(this, s, r); s.uniforms.uLuceG = LUCE.uGiorno; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFiore;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFiore=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec4 uLuceG; varying vec3 vFiore;${GLSL_ATTORNO}`).replace('#include <opaque_fragment>', `if(metalnessFactor>.5){ vec3 vv=inverseTransformDirection(normalize(vViewPosition),viewMatrix), nn=inverseTransformDirection(normal,viewMatrix); float an=atan(vFiore.z,vFiore.x), ra=length(vFiore.xz), ve=an*70.+3.*sin(ra*9.), fv=1.-smoothstep(.5,1.8,fwidth(ve)), solco=pow(.5+.5*cos(ve),6.)*fv; vec2 mg=vFiore.xz*17.; nn=normalize(nn+vec3(rM(mg)-.5,0.,rM(mg+40.)-.5)*.85+vec3(-sin(an),0.,cos(an))*sin(ve)*.30*fv); // battuto a martello, con le nervature incise
      vec3 e=attorno(reflect(-vv,nn),.12)*uLuceG.x*(1.-.55*solco)*mix(.55,1.15,smoothstep(.45,.85,ra)), au=vec3(1.,.47,.07); outgoingLight=outgoingLight*vec3(.42,.33,.25)+(e*1.05+.07*uLuceG.x)*au; }\n#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = function () { return chiave.call(this) + 'indorata' }; m.needsUpdate = true
}
export function stellaVera(o) {
  indora(o.material)
  const g = o.geometry, [a, b] = g.userData.tratti; o.onBeforeRender = (r, s, cam) => { const vicina = _qui.setFromMatrixPosition(o.matrixWorld).distanceToSquared(cam.position) < 144; g.setDrawRange(vicina ? 0 : a, vicina ? a : b) }
  o.onBeforeShadow = () => g.setDrawRange(a, b); return o
}

export { formaPacco, formaGhiaccio, formaScheggia, materialeGhiaccio } from './ghiaccio.js'
/** Il piede di neve pressata sotto una cosa posata sulla pista (segue la pendenza da sé). */
export function formaPiede(r = 0.75) { const B = new Banco(1); B.cumulo(0, 0, r, 0.09, 0.3, 2); return B.forma() }

/** Il telaio delle Folate: salsicciotti di gomma imbullonati agli angoli, picchetti, neve che ci si è accumulata. */
export function formaTelaio(largo, lungo, vicina = true) { // vicina = false: la stessa sagoma con un sesto dei triangoli
  const B = new Banco(vicina ? 2 : 0), k1 = vicina ? 1 : 0.4, sp = (n) => Math.max(1, Math.round(n * k1)), w = largo / 2, l = lungo / 2, sez = [[0.27, -0.10], [0.235, 0.02], [0.205, 0.075], [0.16, 0.118], [0.10, 0.137], [0.052, 0.140], [0.046, 0.128], [-0.046, 0.128], [-0.052, 0.140], [-0.085, 0.134], [-0.115, 0.105], [-0.125, 0.05]]
  // due longheroni verniciati, bassi e tesi: la punta scende nella neve, in cima la gola della striscia di luce
  for (const q of [-1, 1]) {
    const punta = (z) => { const d = Math.min(1, (l + 0.42 - Math.abs(z)) / 0.75); return Math.sin(Math.max(0, d) * PI / 2) ** 0.8 }
    B.con('#23272b', 'gomma', 0.5).griglia(sp(30), sez.length - 1, (u, v) => { const z = (u - 0.5) * 2 * (l + 0.42), k = punta(z), [x, y] = sez[Math.round(v * (sez.length - 1))]; return [q * (w + 0.12 + x * (0.45 + 0.55 * k)), -0.05 + (y + 0.05) * k, z] }, { rovescia: q > 0, metri: [lungo, 0.4] })
    if (vicina) for (const z of [-l + 0.12, -l / 2, 0, l / 2, l - 0.12]) { // le staffe d'alluminio coi loro bulloni
      B.con('#c9d0d6', 'alluminio', 0.25).griglia(1, 3, (u, v) => { const [x, y] = [[0.243, 0.0], [0.212, 0.080], [0.165, 0.124], [0.112, 0.142]][Math.round(v * 3)]; return [q * (w + 0.12 + x), y + 0.004, z + (u - 0.5) * 0.11] }, { rovescia: q > 0 }); B.bullone(q * (w + 0.12 + 0.19), 0.104, z, 0.014, [0, 0, -q * 0.72])
    }
    // la turbina che soffia a valle: gondola, tre razze, il mozzo, il supporto piantato nella neve
    B.qui([q * (w + 0.92), 0.70, -l + 0.55], [0, -q * 0.10, 0], () => {
      B.con('#c9541a', 'vernice', 0.4).tornio([[0.330, 0.240], [0.340, 0.247], [0.352, 0.243], [0.355, 0.232], [0.349, 0.222], [0.346, 0.215], [0.346, -0.195], [0.350, -0.205], [0.372, -0.225], [0.384, -0.232], [0.386, -0.245], [0.376, -0.254], [0.360, -0.248], [0.338, -0.215], [0.330, -0.17], [0.328, 0.0], [0.328, 0.22], [0.330, 0.240]].map(([r, y]) => [r, -y]), 44, [0, 0, 0], [PI / 2, 0, 0])
      B.con('#c9d0d6', 'alluminio', 0.2).tornio([[0.3465, -0.022], [0.3515, -0.020], [0.3515, 0.020], [0.3465, 0.022]], 44, [0, 0, 0], [PI / 2, 0, 0]); if (vicina) for (let k = 0; k < 16; k++) for (const z of [-0.12, 0.12]) { const a = (k + 0.5) / 16 * PI2; B.con('#c9d0d6', 'zinco', 0.1).griglia(6, 2, (u, v) => { const b = u * PI2, c = 0.0075 * v; return [Math.cos(a) * (0.350 - 0.003 * v) - Math.sin(a) * Math.cos(b) * c, Math.sin(a) * (0.350 - 0.003 * v) + Math.cos(a) * Math.cos(b) * c, z + Math.sin(b) * c] }, { giro: true }) }
      B.con('#23262a', 'zinco'); for (let k = 0; k < 3; k++) { const a = k / 3 * PI2 + PI / 2; B.tubo([[Math.cos(a) * 0.05, Math.sin(a) * 0.05, -0.13], [Math.cos(a) * 0.33, Math.sin(a) * 0.33, -0.16]], 0.013, 7) }
      if (vicina) for (const r of [0.13, 0.21, 0.28]) B.anello(r, 0.0045, [0, 0, -0.20], null, 32, 5)
      B.con('#30383f', 'vernice').tornio([[0.05, -0.02], [0.066, 0.0], [0.066, 0.10], [0.045, 0.15], [0, 0.165]], 18, [0, 0, -0.02], [-PI / 2, 0, 0])
      B.con('#1b2733', 'vernice', 0.3); for (const r of [-1, 1]) { B.curvo([[r * 0.375, 0, 0], [r * 0.372, -0.26, 0], [r * 0.23, -0.47, 0], [0, -0.52, 0]], 0.026, 9, 5); B.con('#c3c8cc', 'zinco').tornio([[0.045, 0], [0.045, 0.018], [0.03, 0.03], [0, 0.034]], 14, [r * 0.372, 0, 0], [0, 0, -r * PI / 2]); B.con('#1b2733', 'vernice', 0.3) }
      B.tubo([[0, -0.50, 0], [0, -1.15, 0]], 0.036, 12)
      // il ghiaccio: ghiaccioli storti sotto i due labbri e la forcella, una crosta in cima al cilindro
      B.con('#cfe2ee', 'ghiaccio'); for (let k = 0; k < (vicina ? 15 : 0); k++) { const c = (n) => { const v = Math.sin(k * 91.7 + n * 37.1 + q * 5) * 43758.5; return v - Math.floor(v) }, a = -PI / 2 + (c(1) - 0.5) * 1.9, dietro = k % 3 === 0, r = dietro ? 0.372 : 0.350, L = (0.05 + 0.17 * c(2) ** 1.6) * (0.5 + 0.5 * Math.cos((a + PI / 2) * 1.2)), x = Math.cos(a) * r, y = Math.sin(a) * r, z = dietro ? 0.24 : -0.235, g = 0.007 + 0.008 * c(3); B.tubo([[x, y + 0.012, -z], [x + 0.002, y - L * 0.35, -z + 0.003], [x + (c(4) - 0.5) * 0.012, y - L * 0.7, -z + 0.006], [x + (c(4) - 0.5) * 0.016, y - L, -z + 0.010]], (t) => g * (1 - t) ** 0.8 * (1 + 0.18 * Math.sin(t * 21 + k)) + 0.0008, 8) }
      B.con('#dfe9f2', 'ghiaccio', 0.6).griglia(sp(18), sp(8), (u, v) => { const a = PI / 2 + (u - 0.5) * 1.7, e = Math.sin(u * PI) ** 0.6 * Math.sin(v * PI) ** 0.5, R = 0.343 + 0.020 * e * (0.8 + 0.35 * Math.sin(u * 17 + v * 5) * Math.sin(v * 11 + q)); return [Math.cos(a) * R, Math.sin(a) * R, 0.20 - v * 0.38] }, { metri: [0.6, 0.4] })
    })
    B.con('#17191c', 'gomma').curvo([[q * (w + 0.92), 0.13, -l + 0.52], [q * (w + 0.78), 0.05, -l + 0.42], [q * (w + 0.55), 0.035, -l + 0.50], [q * (w + 0.34), 0.03, -l + 0.42]], 0.014, 7, 5); B.cumulo(q * (w + 0.92), -l + 0.55, 0.34, 0.09, 0.03, q + 3)
    // la neve soffiata contro i lati, a dune
    B.con('#e4eaf4', 'neve').griglia(sp(5), sp(34), (u, v) => { const z = (v - 0.5) * (lungo + 0.9), k = 0.55 + 0.45 * Math.sin(v * 15 + q * 2) * Math.sin(v * 6.3 + 1), f = Math.sin(v * PI) ** 0.4; return [q * (w + 0.30 + u * (0.30 + 0.18 * k)), 0.10 * k * f * (1 - u) ** 1.7 - 0.05 * u, z] }, { rovescia: q > 0, metri: [0.5, lungo] })
    // le soglie: lamiera a dente di sega che entra nella neve
    B.con('#aab3ba', 'alluminio', 0.45).griglia(1, 5, (u, v) => { const t = [0, 0.18, 0.7, 0.9, 0.96, 1][Math.round(v * 5)]; return [(u - 0.5) * largo, -0.06 + 0.140 * Math.sin(t * PI / 2), q * (l + 0.30 - 0.34 * t)] }, { rovescia: q < 0, metri: [largo, 0.4] })
    B.con('#1a1d21', 'gomma', 0.3); for (let k = 0; k < (vicina ? 17 : 0); k++) B.scatola([0.12, 0.012, 0.055], [(k - 8) * 0.205, 0.066, q * (l + 0.09)], [q * 0.30, 0, 0], 0.005)
  }
  return B.forma()
}
/** Dove stanno le due turbine nel disegno della pedana. */
export const TURBINE = (largo, lungo) => [-1, 1].map((q) => ({ q, x: q * (largo / 2 + 0.92), y: 0.70, z: -lungo / 2 + 0.55, giro: -q * 0.10 }))
/** La ventola: sette pale svergolate e l'ogiva. Gira attorno a z. */
export function formaPale() {
  const B = new Banco(1)
  for (let k = 0; k < 7; k++) B.qui([0, 0, 0], [0, 0, k / 7 * PI2], () => { for (const f of [false, true]) B.con('#3a444d', 'vernice', 0).griglia(3, 4, (u, v) => { const r = 0.05 + v * 0.255, c = 0.085 + 0.05 * v, g = 1.05 - 0.55 * v, x = (u - 0.5) * c; return [r, x * Math.cos(g) + 0.03 * v * v, x * Math.sin(g) + 0.012 * (1 - 4 * (u - 0.5) ** 2) + (f ? -0.003 : 0.003)] }, { rovescia: f }) })
  B.con('#c9d0d6', 'alluminio', 0).tornio([[0.058, 0], [0.056, 0.04], [0.040, 0.085], [0.018, 0.11], [0, 0.115]], 18, [0, 0, 0], [PI / 2, 0, 0]); return B.forma()
}
/** La manica a vento, dritta sul suo palo: cinque anelli di stoffa che sbattono, soffia verso +z. */
export function formaManica() {
  const B = new Banco(2), alto = 2.75; B.con('#cdd3d8', 'alluminio', 0.15).tubo([[0, -0.4, 0], [0, 1.45, 0], [0, alto + 0.12, 0]], (t) => 0.027 - 0.006 * t, 10); B.con('#8b9297', 'zinco').tornio([[0.03, 1.3], [0.034, 1.305], [0.034, 1.36], [0.024, 1.365]], 12); B.con('#23262a', 'gomma').tornio([[0.024, 0], [0.03, 0.01], [0.02, 0.05], [0, 0.055]], 10, [0, alto + 0.12, 0])
  B.con('#23262a', 'zinco'); B.anello(0.205, 0.011, [0, alto, 0.10], null, 26, 7); for (const a of [0.6, 2.54, 4.71]) B.tubo([[0.02 * Math.cos(a), alto + 0.02 * Math.sin(a), 0], [0.205 * Math.cos(a), alto + 0.205 * Math.sin(a), 0.10]], 0.006, 5)
  const L = 1.5, vento = (x, y, z) => { const k = Math.max(0, (z - 0.1) / L); return [0.17 * k * k, 0.09 * k * k, 0, 0.6 - k * 0.24] }
  for (let j = 0; j < 5; j++) B.con(j % 2 ? '#ece9e0' : '#e0561a', 'tessuto', 0, { vento }).griglia(22, 5, (u, v) => { const a = u * PI2, t = (j + v) / 5, r = 0.205 - 0.115 * t - 0.006 * Math.cos(v * PI2) * (1 - t) + 0.006 * Math.sin(a * 5 + t * 9) * t; return [Math.cos(a) * r, alto - 0.20 * t * t + Math.sin(a) * r * (1 - 0.12 * t), 0.10 + t * L] }, { giro: true, metri: [1.2, 0.3] })
  B.con('#d9541a', 'tessuto', 0, { vento: (x, y) => { const k = Math.max(0, 1.33 - y) / 0.42; return [0.05 * k, 0, 0.1 * k, 0.4] } }).griglia(2, 5, (u, v) => [0.028 + 0.02 * Math.sin(v * 5), 1.33 - v * 0.42, (u - 0.5) * 0.05], { metri: [0.05, 0.4] }); B.cumulo(0, 0, 0.36, 0.09, 0.03, 5); return B.forma()
}

/** I pezzi del pupazzo di neve, ognuno col suo posto: quando ci vai dentro volano via separati. Guarda verso +z. */
export function formaPupazzo() {
  const fa = (f) => { const B = new Banco(2); f(B); return B.forma() }, carbone = (B, x, y, z, r) => { B.con('#1a1b1e', 'gomma'); uovo(B, [x, y, z], [r, r * 0.92, r * 0.8], 0.5, x * 40 + y * 31, 9, 7) }
  const palla = (B, r, s) => { B.con('#e9eef7', 'neve'); uovo(B, [0, 0, 0], [r, r * 0.95, r], 0.085, s, 40, 26) }
  const lana = (B, c, R, r, y, g, z = 0) => { B.con(c, 'tessuto'); B.qui([0, y, z], [PI / 2 + g, 0, 0], () => B.tubo(Array.from({ length: 33 }, (_, i) => [Math.cos(i / 32 * PI2) * R, Math.sin(i / 32 * PI2) * R, 0.012 * Math.sin(i / 32 * PI2 * 3)]), (t) => r * (1 + 0.05 * Math.sin(t * PI2 * 26)), 12, { tappi: false })) }
  const base = fa((B) => { palla(B, 0.52, 1); B.con('#e4eaf4', 'neve').griglia(26, 5, (u, v) => { const a = u * PI2, R = 0.30 + v * (0.42 + 0.09 * Math.sin(a * 3)); return [Math.cos(a) * R, -0.38 + 0.13 * (1 - v) ** 1.5 - 0.09 * v, Math.sin(a) * R] }, { giro: true, metri: [2, 0.5] }) })
  const petto = fa((B) => { palla(B, 0.37, 2); carbone(B, 0.01, 0.16, 0.335, 0.034); carbone(B, -0.006, 0.02, 0.372, 0.036); carbone(B, 0.006, -0.12, 0.35, 0.034) })
  const testa = fa((B) => {
    palla(B, 0.26, 3); carbone(B, -0.088, 0.055, 0.236, 0.034); carbone(B, 0.09, 0.062, 0.234, 0.032); for (const k of [-2, -1, 0, 1, 2]) carbone(B, k * 0.044, -0.1 + k * k * 0.012, 0.236 - k * k * 0.007, 0.0165)
    B.con('#d8621c', 'liscio').tubo(Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [0.02 * t * t, -0.005 - 0.03 * t * t, 0.22 + 0.32 * t] }), (t) => 0.043 * (1 - t) ** 0.75 * (1 + 0.05 * Math.sin(t * 41)) + 0.003, 14)
    // il berretto di lana a coste, il risvolto e il pon pon
    B.qui([0, 0.10, -0.02], [-0.16, 0, 0.09], () => {
      B.con('#1d4f9c', 'tessuto').griglia(72, 12, (u, v) => { const a = u * PI2, t = v * PI / 2, r = 0.247 * Math.cos(t) ** 0.8 * (1 + 0.022 * Math.sin(a * 24)); return [Math.cos(a) * r, 0.05 + 0.27 * Math.sin(t), Math.sin(a) * r] }, { giro: true, rovescia: true, metri: [1.5, 0.4] })
      B.con('#ece9e0', 'tessuto').griglia(72, 8, (u, v) => { const a = u * PI2, t = v * PI2, r = 0.252 + 0.028 * Math.cos(t) + 0.006 * Math.sin(a * 24); return [Math.cos(a) * r, 0.045 + 0.05 * Math.sin(t), Math.sin(a) * r] }, { giro: true, metri: [1.5, 0.2] })
      B.con('#ece9e0', 'tessuto'); uovo(B, [0, 0.36, 0], [0.078, 0.074, 0.078], 0.35, 6, 20, 14); for (let k = 0; k < 60; k++) { const a = k * 2.399, t = Math.acos(1 - 2 * (k + 0.5) / 60), d = [Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t)]; B.tubo([[d[0] * 0.06, 0.36 + d[1] * 0.06, d[2] * 0.06], [d[0] * 0.103, 0.36 + d[1] * 0.1, d[2] * 0.103]], (q) => 0.010 - 0.006 * q, 4) }
      B.con(NEVE, 'neve').griglia(14, 5, (u, v) => { const a = u * PI2, r = 0.17 * v; return [Math.cos(a) * r - 0.05, 0.05 + 0.27 * Math.sqrt(Math.max(0, 1 - ((Math.hypot(Math.cos(a) * r - 0.05, Math.sin(a) * r)) / 0.25) ** 2)) + 0.022 * (1 - v * v) - 0.008 * v, Math.sin(a) * r] }, { giro: true, metri: [0.4, 0.2] })
    })
  })
  const sciarpa = fa((B) => { lana(B, '#a81d2a', 0.215, 0.062, 0, 0.06); const lembo = (x, L, g) => B.qui([x, -0.01, 0.245], [-0.52, 0.2 * g, 0.1 * g], () => { for (const [c, a, b] of [['#a81d2a', 0, 0.62], ['#ece9e0', 0.62, 0.70], ['#a81d2a', 0.70, 0.80], ['#ece9e0', 0.80, 0.88], ['#a81d2a', 0.88, 1]]) B.con(c, 'tessuto').griglia(12, 4, (u, v) => { const t = u * PI2, w = 0.068 * (1 + 0.12 * Math.sin((a + v) * 6)); return [Math.cos(t) * w, -(a + (b - a) * v) * L, Math.sin(t) * 0.022 + 0.012 * Math.sin((a + (b - a) * v) * 7)] }, { giro: true, metri: [0.3, (b - a) * L] }); for (let k = 0; k < 8; k++) B.tubo([[-0.058 + k * 0.0166, -L + 0.005, 0], [-0.062 + k * 0.0176, -L - 0.055, 0.008 * Math.sin(k * 3)]], 0.005, 4) }); lembo(0.12, 0.42, 1); })
  const braccio = (l) => fa((B) => {
    B.con('#5b4632', 'legno').curvo([[-l * 0.08, -0.03, 0], [l * 0.18, 0.08, 0.02], [l * 0.36, 0.14, -0.01], [l * 0.62, 0.26, 0.03]], (t) => 0.027 - 0.012 * t, 8, 4); B.curvo([[l * 0.34, 0.135, 0], [l * 0.42, 0.27, 0.03], [l * 0.45, 0.38, 0.02]], (t) => 0.014 - 0.007 * t, 6, 3); B.curvo([[l * 0.46, 0.185, 0], [l * 0.55, 0.15, 0.05], [l * 0.63, 0.10, 0.06]], (t) => 0.011 - 0.006 * t, 6, 3); B.con(NEVE, 'neve'); uovo(B, [l * 0.27, 0.133, 0.008], [0.075, 0.014, 0.022], 0.3, 3, 12, 7)
    B.con('#a81d2a', 'tessuto'); B.qui([l * 0.65, 0.28, 0.03], [0, 0, l * 0.4 - 0.2 * l], () => { uovo(B, [0, 0.03, 0], [0.078, 0.10, 0.045], 0.08, 4, 18, 12); uovo(B, [-l * 0.07, 0.0, 0.01], [0.03, 0.055, 0.03], 0.05, 2, 12, 8); B.con('#ece9e0', 'tessuto').tornio([[0.045, -0.105], [0.058, -0.10], [0.06, -0.06], [0.05, -0.05]], 16) })
  })
  return [[base, [0, 0.44, 0]], [petto, [0, 1.1, 0]], [testa, [0, 1.57, 0]], [braccio(-1), [-0.3, 1.14, 0]], [braccio(1), [0.3, 1.14, 0]], [sciarpa, [0, 1.37, 0]]]
}
