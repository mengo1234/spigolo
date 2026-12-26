// I pezzi che volano via: tubi, assi, lamiere, cocci, e quello che perde chi cade (sci, bastone, cappello). Forme pronte all'avvio, un disegno per tipo.
// Ogni pezzo è un corpo rigido (src/urti-conti.js): rimbalza, scivola, si ferma e resta lì. Quando i posti finiscono si riusa il più vecchio.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Corpo } from './urti-conti.js'
import { perLivello } from './qualita.js'
import { materiaRamo, ramoStaccato } from './alberi.js'

export const MISURE = { posti: 20, svegli: 26 }
perLivello(MISURE, { leggera: { posti: 10, svegli: 12 }, media: { posti: 16, svegli: 20 }, ultra: { posti: 36, svegli: 44 } })
const MASSIMO = 36, Q = new THREE.Quaternion(), M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color(), tra = (a, b) => a + (b - a) * Math.random()

const caso = (i) => { const n = Math.sin(i * 91.7) * 43758.5; return n - Math.floor(n) }
/** Il capo spezzato: i punti in fondo vanno su e giù a denti. */
const spezza = (g, asse, quanto) => { const p = g.attributes.position, k = 'xyz'.indexOf(asse), m = Math.max(...Array.from({ length: p.count }, (_, i) => Math.abs(p.array[i * 3 + k]))); for (let i = 0; i < p.count; i++) if (Math.abs(p.array[i * 3 + k]) > m * 0.98) { const j = p.array[i * 3 + (k + 1) % 3] * 71 + p.array[i * 3 + (k + 2) % 3] * 133; p.array[i * 3 + k] -= Math.sign(p.array[i * 3 + k]) * quanto * caso(Math.round(j * 9)) } g.computeVertexNormals(); return g }
const tinta = (g, hex) => { C.set(hex); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g }
/** Uno sci: la punta curva, più stretto in mezzo, con lo scarpone vuoto dell'attacco. */
function sci() { const n = 18, pos = [], idx = []; for (let i = 0; i <= n; i++) { const t = i / n, z = (t - 0.5) * 1.62, w = (0.034 + 0.018 * (2 * t - 1) ** 2) * (t > 0.95 ? 0.6 : 1), y = 0.075 * Math.max(0, (t - 0.86) / 0.14) ** 1.8 + 0.012 * Math.max(0, (0.05 - t) / 0.05), s = 0.004 + 0.007 * Math.sin(Math.PI * t); for (const [x, h] of [[-w, -s], [w, -s], [w, s], [-w, s]]) pos.push(x, y + h, z) } for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; idx.push(a, b, a + 4, b, b + 4, a + 4) } idx.push(0, 2, 1, 0, 3, 2); const e = n * 4; idx.push(e, e + 1, e + 2, e, e + 2, e + 3)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const G = g.toNonIndexed(); G.computeVertexNormals(); G.deleteAttribute('uv'); return mergeGeometries([tinta(G, '#ffffff'), ...[[0.052, 0.034, 0.075, 0.115], [0.05, 0.026, 0.05, -0.135]].map(([x, y, z, k]) => { const b = new THREE.BoxGeometry(x, y, z).translate(0, 0.024, k).toNonIndexed(); b.deleteAttribute('uv'); return tinta(b, '#2a2d31') })]) }
const nudo = (g, hex = '#ffffff') => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return tinta(q, hex) }
const FORME = {
  tubo: () => ({ g: nudo(spezza(new THREE.CylinderGeometry(0.024, 0.024, 1, 10, 4, true), 'y', 0.09)), mezzi: [0.024, 0.5, 0.024], due: true }),
  asse: () => ({ g: nudo(spezza(new THREE.BoxGeometry(1, 0.03, 0.115, 6, 1, 4), 'x', 0.16)), mezzi: [0.5, 0.015, 0.057] }),
  lamiera: () => { const g = new THREE.PlaneGeometry(0.42, 0.34, 6, 5).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.05 * Math.sin(x * 9 + 1) + 0.09 * Math.max(0, x + z - 0.1)) } g.computeVertexNormals(); return { g: nudo(g), mezzi: [0.2, 0.03, 0.16], due: true } },
  coccio: () => ({ g: nudo(spezza(new THREE.OctahedronGeometry(0.075, 0).scale(1.2, 0.35, 0.8), 'x', 0.05)), mezzi: [0.07, 0.02, 0.05] }),
  sci: () => ({ g: sci(), mezzi: [0.045, 0.018, 0.8] }),
  bastone: () => ({ g: mergeGeometries([nudo(new THREE.CylinderGeometry(0.0075, 0.006, 1.12, 7)), nudo(new THREE.CylinderGeometry(0.017, 0.014, 0.13, 8).translate(0, 0.54, 0), '#17191c'), nudo(new THREE.CylinderGeometry(0.036, 0.030, 0.009, 10).translate(0, -0.49, 0), '#17191c')]), mezzi: [0.03, 0.58, 0.03] }),
  cappello: () => ({ g: mergeGeometries([nudo(new THREE.SphereGeometry(0.115, 14, 8, 0, 6.2832, 0, 1.75).scale(1, 1.05, 1)), nudo(new THREE.TorusGeometry(0.112, 0.019, 7, 16).rotateX(Math.PI / 2).translate(0, -0.018, 0), '#d8d4ca'), nudo(new THREE.IcosahedronGeometry(0.036, 1).translate(0, 0.135, 0), '#efece4')]), mezzi: [0.11, 0.07, 0.11], due: true }),
  // i rami spezzati (src/rami-rotti.js): lunghi 1, la scala li fa grandi quanto quello che manca all'albero
  ramo: () => ({ g: ramoStaccato('ramo'), mezzi: [0.44, 0.028, 0.15], frasca: true }), ramoNudo: () => ({ g: ramoStaccato('nudo'), mezzi: [0.44, 0.022, 0.13], frasca: true }), ramoCiuffo: () => ({ g: ramoStaccato('ciuffo'), mezzi: [0.46, 0.06, 0.16], frasca: true }), stecco: () => ({ g: ramoStaccato('secco'), mezzi: [0.48, 0.02, 0.09], frasca: true }),
  ciocco: () => ({ g: ramoStaccato('tronco'), mezzi: [0.5, 0.1, 0.1], frasca: true }), // il fusto schiacciato dal gatto (src/sotto-cingoli.js): la scala fa lunghezza e grossezza
}
const MATERIA = { tubo: 'plastica', asse: 'legno', lamiera: 'metallo', coccio: 'plastica', sci: 'plastica', bastone: 'metallo', cappello: 'stoffa', ramo: 'legno', ramoNudo: 'legno', ramoCiuffo: 'legno', stecco: 'legno', ciocco: 'legno' }, MASSA = { tubo: 0.5, asse: 1.4, lamiera: 1.1, coccio: 0.12, sci: 2.4, bastone: 0.25, cappello: 0.12, ramo: 2, ramoNudo: 1.6, ramoCiuffo: 4, stecco: 0.12, ciocco: 9 }

export class Schegge {
  constructor(scena) {
    this.tipi = {}; this.svegli = new Set()
    for (const [nome, fa] of Object.entries(FORME)) { const { g, mezzi, due, frasca } = fa(), metallo = MATERIA[nome] === 'metallo', m = frasca ? (this.frasca ??= materiaRamo()) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: nome === 'cappello' ? 0.95 : metallo ? 0.42 : nome === 'asse' ? 0.86 : 0.5, metalness: metallo ? 0.55 : 0, side: due ? THREE.DoubleSide : THREE.FrontSide }), o = new THREE.InstancedMesh(g, m, MASSIMO)
      m.userData.insieme ??= [1, 0] /* pezzi appena volati: niente neve sopra */; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.setColorAt(0, C.set('#fff')); o.count = 0; o.visible = false; o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; o.userData.senzaPiede = true; o.renderOrder = -29; scena.add(o); this.tipi[nome] = { o, mezzi, k: 0, pezzi: [] } }
  }
  /** Un pezzo in (x, y, z) che parte a (vx, vy, vz). scala: [di traverso, lungo l'altezza, in lunghezza]. */
  lancia(nome, x, y, z, vx, vy, vz, { colore = '#ffffff', scala = [1, 1, 1], q = null, gira = 1, massa = MASSA[nome] } = {}) {
    const T = this.tipi[nome], i = T.k++ % Math.min(MASSIMO, MISURE.posti); let p = T.pezzi[i]; if (p) this.svegli.delete(p)
    if (this.svegli.size >= MISURE.svegli) { const primo = this.svegli.values().next().value; primo.c.dorme = true; this.svegli.delete(primo) }
    Q.set(tra(-1, 1), tra(-1, 1), tra(-1, 1), tra(-1, 1)).normalize(); const v = Math.hypot(vx, vy, vz), g = gira * (1.5 + v * 0.55)
    p = T.pezzi[i] = { T, i, scala, c: new Corpo({ p: [x, y, z], q: q ?? [Q.x, Q.y, Q.z, Q.w], v: [vx, vy, vz], w: [tra(-g, g), tra(-g, g), tra(-g, g)], mezzi: T.mezzi.map((m, k) => m * scala[k]), massa, materia: MATERIA[nome], aria: nome === 'cappello' ? 1.1 : nome === 'lamiera' ? 0.4 : nome.startsWith('ramo') ? 0.9 : 0.12 }) }
    T.o.setColorAt(i, C.set(colore)); T.o.instanceColor.needsUpdate = true; T.o.count = Math.max(T.o.count, i + 1); T.o.visible = true; this.svegli.add(p); this.scrivi(p); return p
  }
  scrivi(p) { const { c, T, i, scala } = p; T.o.setMatrixAt(i, M.compose(P.fromArray(c.p), Q.fromArray(c.q), S.fromArray(scala))); T.o.instanceMatrix.needsUpdate = true }
  /** Chi scia ci passa sopra: i pezzi per terra saltano via. */
  calcia(x, y, z, vx, vz) { for (const k in this.tipi) for (const p of this.tipi[k].pezzi) if (p?.c.dorme && Math.abs(p.c.p[0] - x) < 0.5 && Math.abs(p.c.p[2] - z) < 0.5 && Math.abs(p.c.p[1] - y) < 0.6) { const c = p.c, v = Math.hypot(vx, vz); c.dorme = false; c.quieto = 0; c.v = [vx * tra(0.15, 0.5) + tra(-0.7, 0.7), 0.3 + v * 0.05, vz * tra(0.15, 0.5) + tra(-0.7, 0.7)]; c.w = [tra(-v, v), tra(-v, v), tra(-v, v)].map((w) => w * 0.5); this.svegli.add(p) } }
  passo(dt, altezza, neve) { for (const p of this.svegli) { p.c.passo(dt, altezza, neve); this.scrivi(p); if (p.c.dorme) this.svegli.delete(p) } }
  togli() { for (const k in this.tipi) { const T = this.tipi[k]; T.o.count = 0; T.o.visible = false; T.pezzi.length = 0; T.k = 0 } this.svegli.clear() }
}
