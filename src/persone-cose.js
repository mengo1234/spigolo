// Gli oggetti che la gente tiene in mano o posa sul tavolo: boccali col livello che scende, bombardini, bicchierini, posate, telefoni…
// Una maglia a istanze per tipo, un materiale opaco e uno di vetro per tutti. Schizzi e fumo stanno qui: sono due vasche sole.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ARANCIO, casco, occhiali } from './caschi.js'
import { copricapo } from './copricapi.js'
import { cappello } from './berretti.js'
import { zainoFermo, COLORI_ZAINI } from './zaini.js'
import { cuci, RIPOSO, INDICE } from './persone-corpo.js'
import { LANE, vesti } from './persone-guardaroba.js'
import { Banco } from './banco.js'
import { sostanza } from './sostanze.js'
const C = new THREE.Color(), PI = Math.PI
const opaco = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .05 }), metallo = new THREE.MeshStandardMaterial({ color: 0xd4d8dc, roughness: .22, metalness: .95 })
const vetro = new THREE.MeshPhysicalMaterial({ color: 0xf4fbff, roughness: .04, metalness: 0, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide, specularIntensity: 1, envMapIntensity: 1.6 })
const liquido = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .16, emissive: 0xffffff, emissiveIntensity: .0 })
const tinta = (g, hex) => { g = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); C.set(hex); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g }
const giro = (punti, lati = 18) => new THREE.LatheGeometry(punti.map(([r, y]) => new THREE.Vector2(r, y)), lati), cil = (r0, r1, h, y, lati = 16) => new THREE.CylinderGeometry(r1, r0, h, lati).translate(0, y + h / 2, 0), scatola = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z)
const ansa = (R, r, x, y) => new THREE.TorusGeometry(R, r, 6, 14, PI * 1.05).rotateZ(-PI / 2 - .08).translate(x, y, 0)
/** Caschi, mascherine e occhiali sono quelli di src/caschi.js, girati verso +z e portati sulla testa della gente (la differenza fra le due è 4 mm). */
const testa = (...gruppi) => gruppi.flatMap((G) => { const l = []; G.traverse((o) => { if (o.isMesh) l.push([o.geometry.clone().rotateY(PI).translate(0, .004, -.004), o.material, 0, true]) }); return l })
/** Il collo qui è nudo: il cinturino si chiude sotto il mento. */
const vestito = (tipo, colori, o, co, dove = 'occhi') => (d) => testa(casco(tipo, { mento: [0, -.148, -.058], ...colori }, d), occhiali(o, co, d, { casco: tipo, dove }))
/** Quello che alle feste si infila sopra il casco (src/copricapi.js): corna, pompon, punte. La corona pesa troppo per una folla. */
const buffo = (sopra, ...q) => { const V = vestito(...q); return (d) => [...V(d), ...testa(copricapo(sopra, d + 1))] }
/** Berretti e fasce di src/berretti.js: qui si scelgono solo i colori. */
const maglia = (tipo, base, secondo, terzo, seme = 1) => (d) => testa(cappello(tipo, { base, secondo, terzo, seme }, d))
const lana = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .97, side: THREE.DoubleSide })
const lucido = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .26, metalness: .08, side: THREE.DoubleSide })
/** Uno sci (o una tavola): lungo z, punta davanti che si alza, attacco al centro, origine sotto la suola. */
function asse(lungo, largo, sopra, sotto) {
  const g = new THREE.BoxGeometry(largo, .014, lungo, 2, 1, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getZ(i) / (lungo / 2), a = Math.abs(u); p.setX(i, p.getX(i) * (1 - .16 * Math.cos(u * 2.2)) * (a > .92 ? Math.sqrt(Math.max(.02, 1 - ((a - .92) / .08) ** 2)) : 1)); p.setY(i, p.getY(i) - .020 + Math.max(0, u - .78) ** 2 * 1.9 + Math.max(0, -u - .9) ** 2 * 1.4) } g.computeVertexNormals()
  return [[tinta(g, sopra), lucido], [tinta(new THREE.BoxGeometry(largo * .42, .003, lungo * .5).translate(0, -.0115, lungo * .02), sotto), lucido]]
}
/** Ogni oggetto: y = alto, x = verso delle dita, z = fuori dal palmo; origine dove lo si stringe. */
export const FORME = {
  boccale: () => [[giro([[.0, -.062], [.038, -.062], [.041, -.055], [.038, .02], [.041, .078], [.0385, .078], [.0355, .02], [.036, -.050], [0, -.050]], 14), vetro], [ansa(.034, .0065, .038, .005), vetro], [tinta(cil(.0352, .0362, .098, -.049), '#c97a12'), liquido, 1], [tinta(giro([[.0372, .046], [.0395, .062], [.037, .073], [.02, .080], [0, .081]], 14), '#fff4dc'), liquido, 1]],
  bombardino: () => [[giro([[0, -.05], [.028, -.05], [.031, .045], [.029, .045], [.026, -.044], [0, -.044]], 14), vetro], [ansa(.022, .005, .029, 0), vetro], [tinta(cil(.0255, .0275, .062, -.044), '#e8b23c'), liquido, 1], [tinta(giro([[.0285, .018], [.030, .036], [.020, .058], [.008, .070], [0, .073]], 14), '#fdf8ee'), liquido, 1], [tinta(new THREE.CylinderGeometry(.0028, .0028, .14, 6).rotateZ(.28).translate(.012, .05, .006), '#d3231f'), opaco]],
  grappino: () => [[giro([[0, -.03], [.014, -.03], [.0185, .032], [.017, .032], [.0125, -.02], [0, -.02]], 12), vetro], [tinta(cil(.0122, .0158, .036, -.02), '#e9d9a0'), liquido, 1]],
  vino: () => [[giro([[0, -.09], [.030, -.088], [.004, -.082], [.0035, -.01], [.020, .008], [.034, .040], [.030, .085], [.029, .085], [.0325, .040], [.018, .010], [0, .004]], 14), vetro], [tinta(giro([[0, .006], [.018, .012], [.0315, .036], [0, .037]], 14), '#6b0f1c'), liquido, 1]],
  forchetta: () => [[mergeGeometries([scatola(.135, .006, .0028, -.02), scatola(.028, .021, .0022, .062), ...[-.0078, -.0026, .0026, .0078].map((y) => scatola(.038, .0026, .0016, .092, y))]), metallo]],
  coltello: () => [[mergeGeometries([scatola(.10, .011, .006, -.02), scatola(.10, .015, .0016, .078, .002)]), metallo]],
  telefono: () => [[tinta(scatola(.152, .074, .0085), '#15171b'), opaco], [tinta(scatola(.144, .068, .0012, 0, 0, .0048), '#35506e'), liquido], [tinta(scatola(.026, .026, .0025, .054, .020, -.0052), '#2b2e34'), opaco]],
  vassoio: () => [[tinta(new THREE.CylinderGeometry(.205, .195, .016, 26).rotateX(PI / 2), '#5a3a22'), opaco], [tinta(new THREE.TorusGeometry(.203, .007, 6, 28).translate(0, 0, .010), '#3a2414'), opaco], ...[[.10, .02], [-.08, .09], [-.03, -.10], [.07, -.12], [-.13, -.03]].flatMap(([x, y], i) => { const q = (g) => g.rotateX(PI / 2).translate(x, y, .070); return i % 2 ? [[q(giro([[.028, -.05], [.031, .045], [.029, .045], [.026, -.044]], 10)), vetro], [q(tinta(cil(.0255, .0275, .06, -.044, 10), '#e8b23c')), liquido], [q(tinta(giro([[.0285, .016], [.030, .036], [.012, .062], [0, .066]], 10), '#fdf8ee')), liquido]] : [[q(giro([[.038, -.062], [.038, .02], [.041, .078], [.0385, .078], [.0355, -.05]], 10)), vetro], [q(tinta(cil(.0352, .0362, .098, -.049, 10), '#c97a12')), liquido], [q(tinta(giro([[.037, .046], [.039, .062], [.02, .080], [0, .081]], 10), '#fff4dc')), liquido]] })],
  sigaretta: () => [[tinta(new THREE.CylinderGeometry(.004, .004, .058, 7).rotateX(PI / 2).translate(0, 0, -.018), '#f3f0e8'), opaco], [tinta(new THREE.CylinderGeometry(.0042, .0042, .024, 7).rotateX(PI / 2).translate(0, 0, .022), '#c98a4a'), opaco], [tinta(new THREE.CylinderGeometry(.0043, .0043, .005, 7).rotateX(PI / 2).translate(0, 0, -.049), '#ff5a1c'), opaco]],
  palla: () => [[tinta(new THREE.IcosahedronGeometry(.045, 2), '#f4f8fd'), opaco]],
  sci: () => [[tinta(scatola(2.7, .014, .10), '#c0201c'), opaco], [tinta(scatola(2.2, .0155, .045, .1), '#f2ede0'), opaco], [tinta(new THREE.CylinderGeometry(.16, .16, .014, 18, 1, true, 0, 1.0).rotateX(PI / 2).scale(1, 1, 7).rotateZ(-PI / 2 - .5).translate(1.42, .155, 0), '#c0201c'), opaco]],
  cuffie: () => [[tinta(new THREE.TorusGeometry(.112, .010, 7, 22, PI).translate(0, .035, 0), '#17181c'), opaco], ...[-1, 1].map((s) => [tinta(new THREE.CylinderGeometry(.040, .042, .034, 16).rotateZ(PI / 2).translate(s * .108, .015, 0), '#22242a'), opaco]), ...[-1, 1].map((s) => [tinta(new THREE.CylinderGeometry(.026, .026, .038, 16).rotateZ(PI / 2).translate(s * .110, .015, 0), '#e0721a'), opaco])],
  piatto: () => [[tinta(giro([[0, 0], [.085, 0], [.132, .016], [.134, .020], [.085, .007], [0, .006]], 24), '#f0ede4'), opaco], [tinta(new THREE.SphereGeometry(.034, 12, 9).scale(1, .82, 1).translate(-.038, .030, .012), '#c98a3e'), opaco], [tinta(new THREE.SphereGeometry(.034, 12, 9).scale(1, .82, 1).translate(.026, .030, .038), '#b8782f'), opaco], [tinta(new THREE.CapsuleGeometry(.0125, .10, 4, 9).rotateZ(PI / 2).rotateY(.5).translate(.022, .020, -.036), '#7a2f1a'), opaco], [tinta(new THREE.SphereGeometry(.045, 9, 6).scale(1, .32, .8).translate(-.045, .012, -.045), '#8c9a3a'), opaco]],
  cucchiaio: () => [[mergeGeometries([scatola(.12, .006, .003, -.02), new THREE.SphereGeometry(.016, 9, 6).scale(1.4, 1, .35).translate(.058, 0, 0).toNonIndexed()].map((g) => { const q = g.index ? g.toNonIndexed() : g; return q })), metallo]],
  scio: () => [...asse(1.68, .098, '#16181d', '#e8402c'), [tinta(scatola(.055, .030, .10, 0, .004, .16), '#d8dade'), lucido], [tinta(scatola(.055, .042, .09, 0, .008, -.17), '#d8dade'), lucido]],
  snow: () => [...asse(1.54, .285, '#f2efe6', '#1f7fb8'), ...[-.24, .24].flatMap((z) => [[tinta(scatola(.25, .020, .12, 0, -.002, z), '#1b1d22'), opaco], [tinta(new THREE.TorusGeometry(.058, .013, 6, 14, PI).rotateY(PI / 2).translate(.06, .01, z), '#1b1d22'), opaco]])],
  slitta: () => [[tinta(giro([[0, .004], [.20, .004], [.235, .035], [.243, .034], [.205, -.004], [0, -.004]], 26).scale(1, 1, 1.12), '#d21f2b'), lucido], ...[-1, 1].map((s) => [tinta(new THREE.TorusGeometry(.036, .008, 6, 12).rotateX(PI / 2).translate(s * .245, .034, 0), '#8c1019'), lucido])],
  magnum: () => [[tinta(giro([[0, -.16], [.047, -.16], [.049, -.15], [.049, .02], [.017, .10], [.0145, .19], [.0175, .19], [.0175, .205], [0, .205]], 16), '#1c4a2a'), lucido], [tinta(giro([[.0497, -.12], [.0497, -.01]], 16), '#f0e6cc'), opaco], [tinta(giro([[.0182, .13], [.0166, .192], [.0190, .194], [.0190, .206], [0, .208]], 14), '#d2a63c'), lucido]],
  coperta: () => { // una coperta di lana sulle spalle, aperta davanti, a falde
    const nu = 34, nv = 14, pos = [], col = [], idx = [], R = [[.075, .17], [.13, .13], [.215, .06], [.232, -.05], [.225, -.25], [.255, -.50], [.285, -.72]]
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv * (R.length - 1), k = Math.min(R.length - 2, v | 0), f = v - k, r = R[k][0] + (R[k + 1][0] - R[k][0]) * f, y = R[k][1] + (R[k + 1][1] - R[k][1]) * f, a = (i / nu - .5) * 5.55 + PI, giu = Math.max(0, j / nv - .3), o = 1 + .10 * giu * Math.sin(i * .95) + .05 * giu * Math.sin(i * 2.3 + 1); pos.push(Math.sin(a) * r * o * 1.02, y + .02 * giu * Math.sin(i * .6), Math.cos(a) * r * o * .72 - .012); const st = Math.abs((j / nv * 9 + i * 0) % 3 - 1.5) < .42 ? '#e9dfc8' : j % 7 === 3 ? '#24406b' : '#a5282c'; C.set(st); col.push(C.r, C.g, C.b) }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return [[g, lana]] },
  scarpone: () => [-1, 1].flatMap((s) => [[tinta(new THREE.CapsuleGeometry(.048, .17, 5, 12).rotateX(PI / 2).scale(1, .82, 1).translate(s * .075, .044, .02), '#e9e6dc'), lucido], [tinta(scatola(.088, .022, .285, s * .075, .011, .02), '#1a1c20'), opaco], [tinta(new THREE.CylinderGeometry(.062, .056, .19, 14, 1, true).scale(1, 1, 1.18).rotateX(.24).translate(s * .078, .17, -.045), '#e9e6dc'), lucido], [tinta(new THREE.CylinderGeometry(.056, .050, .20, 14).scale(1, 1, 1.15).rotateX(.24).translate(s * .078, .178, -.043), '#22252b'), opaco], ...[.10, .16, .22].map((y) => [tinta(scatola(.05, .010, .012, s * .078, y, .030 + (y - .1) * .25 + (y < .12 ? .02 : 0)), '#c8232a'), lucido])]),
}
/** Gli zaini di src/zaini.js, cuciti sulla giacca della gente e portati con l'origine sull'osso della schiena. */
let giacca = null
function schiena() {
  if (giacca) return giacca; let capo = null; for (let i = 1; !capo; i++) capo = vesti('sciatore', i).capi.find((c) => c.n === 'giacca')
  const g = cuci([{ capi: [capo], forma: {}, riga: 0 }], 0), n = g.attributes.position.count, w = g.attributes.pesi4, p = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) p[i] = w.array[i] / 255
  giacca = new THREE.BufferGeometry(); for (const [k, a] of [['position', g.attributes.position], ['normal', g.attributes.normal], ['skinWeight', new THREE.BufferAttribute(p, 4)], ['skinIndex', new THREE.BufferAttribute(new Uint16Array(g.attributes.ossa4.array), 4)]]) giacca.setAttribute(k, a); return giacca
}
export function zainoGente(tipo, colori, d) { const { geometria, materiale } = zainoFermo(schiena(), tipo, colori, d), g = geometria.clone(), o = RIPOSO[INDICE.Spine2]; for (const k of ['skinIndex', 'skinWeight']) g.deleteAttribute(k); return [g.translate(-o[0], -o[1], -o[2]), materiale] }
const zaino = (tipo, colori) => (d) => [[...zainoGente(tipo, COLORI_ZAINI[colori], d), 0, true]]
/** Quelli addosso hanno due finezze (vicino, lontano): la funzione riceve il dettaglio di caschi.js. */
export const ADDOSSO = {
  zaino0: zaino('cresta', 'bosco'), zaino1: zaino('lampo', 'ghiaccio'), zaino2: zaino('vetta', 'sole'), zaino3: zaino('rullo', 'notte'),
  casco0: vestito('monte', { base: '#eef1f4', riga: '#c8232a', terzo: '#3b4653', finitura: 'lucida', adesivi: 1, seme: 3 }, 'cilindro', { fascia: '#17191d', filo: '#c8232a' }),
  casco1: vestito('parco', { base: '#23272e', riga: '#2fae9a', terzo: '#5d646e', finitura: 'opaca', grafica: 'schizzi', adesivi: 3, seme: 5 }, 'calamita', { fascia: '#17191d', filo: '#2fae9a' }, 'casco'),
  casco2: vestito('bosco', { base: '#1c4f8f', riga: '#eef1f4', terzo: '#8fb8dd', finitura: 'opaca', seme: 9 }, 'sfera', { fascia: '#f1f3f5', scritta: '#16191e', filo: '#1c4f8f' }),
  casco3: vestito('monte', { base: '#8f1f2c', riga: '#f0ede4', terzo: '#3a0c12', finitura: 'lucida', grafica: 'fascia', usura: .8, seme: 11 }, 'cilindro', { fascia: '#f0ede4', scritta: '#16191e', filo: '#8f1f2c' }, 'casco'),
  casco4: vestito('bosco', { base: '#5d6b58', riga: '#e08a2c', terzo: '#2d342b', finitura: 'opaca', adesivi: 2, seme: 14 }, 'aperta', { fascia: '#1b1f25', filo: '#e08a2c' }, 'casco'),
  casco7: vestito('jet', { base: '#eef0f2', riga: '#c8232a', seme: 31 }, 'cilindro', { telaio: '#c8232a', filo: '#c8232a', lente: ARANCIO }),
  casco8: vestito('jet', { base: '#23272e', riga: '#3fb7a4', finitura: 'opaca', seme: 33 }, 'cilindro', { telaio: '#3fb7a4', filo: '#3fb7a4', lente: ARANCIO }, 'casco'),
  casco9: buffo('stambecco', 'monte', { base: '#2f3a34', riga: '#e0a23c', terzo: '#7c8b6a', finitura: 'opaca', adesivi: 3, seme: 41 }, 'cilindro', { filo: '#e0a23c' }),
  casco10: buffo('pompon', 'monte', { base: '#c1121f', riga: '#f4f6f8', finitura: 'lucida', seme: 43 }, 'sfera', { fascia: '#f1f3f5', scritta: '#16191e', filo: '#c1121f' }),
  casco11: buffo('punte', 'monte', { base: '#1b1e26', riga: '#8fcf2a', finitura: 'opaca', grafica: 'schizzi', seme: 45 }, 'calamita', { filo: '#8fcf2a' }),
  casco5: vestito('bimbo', { base: '#f2b90f', riga: '#1c4f9c', finitura: 'lucida', seme: 21 }, 'cilindro', { fascia: '#1c4f9c', filo: '#f2b90f' }),
  casco6: vestito('bimbo', { base: '#e8578a', riga: '#eef1f4', finitura: 'lucida', seme: 24 }, 'cilindro', { fascia: '#f1f3f5', scritta: '#16191e', filo: '#e8578a' }),
  ...Object.fromEntries(Object.entries(LANE).map(([n, q]) => [n, maglia(...q)])),
  mascherina: (d) => testa(occhiali('sfera', { fascia: '#f0ede4', scritta: '#16191e', filo: '#c9602a' }, d, { casco: 'monte', dove: 'casco' })), // sopra il berretto
  sole0: (d) => testa(occhiali('sportivi', { telaio: '#15171a' }, d, { casco: null })), sole1: (d) => testa(occhiali('ghiacciaio', { telaio: '#7a4a22' }, d, { casco: null })),
  sole2: (d) => testa(occhiali('classici', { telaio: '#15171a' }, d, { casco: null })), sole3: (d) => testa(occhiali('classici', { telaio: '#6b3f1c', lente: { colori: ['#9a6a2c', '#c08a3e', '#e0b264'], fondo: '#3a2008' } }, d, { casco: null })),
}
const M = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0)
export class Cose {
  constructor(scena, posti = 96) { this.scena = scena; this.posti = posti; this.vasche = new Map(); this.fini = [1, 2]; this.fermi = [] }
  /** Un casco posato: sta fermo ma cambia finezza quando ci si avvicina. */
  posa(h, m) { this.metti(h, m, 1, true); this.fermi.push({ h, m: m.clone() }) }
  guarda(cp, vicino) { for (const f of this.fermi) { const e = f.m.elements, b = Math.hypot(e[12] - cp.x, e[13] - cp.y, e[14] - cp.z) > vicino * (f.h.banda ? 1 : 1.15) ? 1 : 0; if (b !== f.h.banda) this.metti(f.h, f.m, 1, b === 1) } }
  vasca(tipo) {
    let v = this.vasche.get(tipo); if (v) return v
    const gruppi = new Map(), T = ADDOSSO[tipo], parti = T ? [0, 1].flatMap((banda) => T(this.fini[banda]).map((q) => [...q, banda])) : FORME[tipo]() // banda: 0 da vicino, 1 da lontano
    for (const [g, m, pieno, intera, banda] of parti) { const k = m.uuid + (pieno ? 'p' : '') + (banda ?? '') + (intera ? Object.keys(g.attributes).sort().join() + !!g.index : ''); (gruppi.get(k) ?? gruppi.set(k, { m, pieno, intera, banda, l: [] }).get(k)).l.push(g) }
    const maglie = [...gruppi.values()].map(({ m, pieno, intera, banda, l }) => { if (!intera) l = l.map((g) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); if (m === vetro || m === metallo) g.deleteAttribute('color'); return g }); const o = new THREE.InstancedMesh(l.length > 1 ? mergeGeometries(l) : l[0], m, T ? Math.min(40, this.posti) : this.posti); o.frustumCulled = false; o.count = 0; o.castShadow = !m.transparent && banda !== 1; o.userData.condivisa = true; o.renderOrder = m.transparent ? 3 : 0; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scena.add(o); return { o, pieno, banda } })
    v = { maglie, liberi: [], n: 0, posti: maglie[0].o.instanceMatrix.count, bande: [0, 0] }; this.vasche.set(tipo, v); return v
  }
  /** Prende un oggetto dalla vasca; torna una maniglia da passare a metti() e lascia(). */
  prendi(tipo) { const v = this.vasca(tipo), i = v.liberi.pop() ?? (v.n < v.posti ? v.n++ : -1); if (i < 0) return null; const h = { v, i, visto: false }; if (v.accesi === undefined) { v.accesi = 0; for (const { o } of v.maglie) o.visible = false } for (const { o } of v.maglie) { o.count = v.n; o.setMatrixAt(i, ZERO); o.instanceMatrix.needsUpdate = true } return h }
  /** pieno 0..1: quanto liquido resta (il livello scende, l'oggetto no). lontano: per le cose addosso, la versione leggera. */
  metti(h, m, pieno = 1, lontano = false) {
    const v = h.v, banda = +lontano; if (!h.visto) { h.visto = true; h.banda = banda; v.bande[banda]++; v.accesi++; this.accendi(v) } else if (h.banda !== banda) { v.bande[h.banda]--; v.bande[banda]++; h.banda = banda; for (const q of v.maglie) if (q.banda !== undefined && q.banda !== banda) { q.o.setMatrixAt(h.i, ZERO); q.o.instanceMatrix.needsUpdate = true } this.accendi(v) }
    for (const { o, pieno: p, banda: b } of v.maglie) { if (b !== undefined && b !== banda) continue; if (p && pieno < .98) { M.copy(m); const e = M.elements, k = Math.max(.04, pieno), d = -.05 * (1 - k); e[12] += e[4] * d; e[13] += e[5] * d; e[14] += e[6] * d; e[4] *= k; e[5] *= k; e[6] *= k; o.setMatrixAt(h.i, M) } else o.setMatrixAt(h.i, m); o.instanceMatrix.needsUpdate = true }
  }
  accendi(v) { for (const { o, banda } of v.maglie) o.visible = banda === undefined ? v.accesi > 0 : v.bande[banda] > 0 }
  nascondi(h) { if (!h.visto) return; h.visto = false; h.v.accesi--; h.v.bande[h.banda]--; this.accendi(h.v); for (const { o } of h.v.maglie) { o.setMatrixAt(h.i, ZERO); o.instanceMatrix.needsUpdate = true } }
  lascia(h) { for (let i = this.fermi.length; i--;) if (this.fermi[i].h === h) this.fermi.splice(i, 1); this.nascondi(h); h.v.liberi.push(h.i) }
  togli() { for (const v of this.vasche.values()) for (const { o } of v.maglie) { this.scena.remove(o); o.geometry.dispose(); o.dispose() } this.vasche.clear() }
}
/** Gocce, coriandoli e neve che volano: una vasca sola, le piu' vecchie lasciano il posto. */
export class Schizzi {
  constructor(scena, N = 220) { this.N = N; this.p = new Float32Array(N * 3); this.v = new Float32Array(N * 3); this.t = new Float32Array(N); this.g = new Float32Array(N); this.r = new Float32Array(N); this.k = 0; this.vivi = 0; const o = this.o = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: .3 }), N); o.frustumCulled = false; o.castShadow = false; o.setColorAt(0, C.set(0xffffff)); for (let i = 0; i < N; i++) o.setMatrixAt(i, ZERO); o.visible = false; scena.add(o) }
  butta(x, y, z, vx, vy, vz, hex, r = .008, terra = y - 2, vita = 1.4) { const i = this.k++ % this.N; this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z; this.v[i * 3] = vx; this.v[i * 3 + 1] = vy; this.v[i * 3 + 2] = vz; this.t[i] = vita; this.g[i] = terra; this.r[i] = r; this.o.setColorAt(i, C.set(hex)); this.o.instanceColor.needsUpdate = true; this.vivi = Math.max(this.vivi, vita); this.o.visible = true }
  passo(dt) { if (this.vivi <= 0) return; this.vivi -= dt; const { p, v, t, g, r, o, N } = this, e = M.elements; for (let i = 0; i < N; i++) { if (t[i] <= 0) continue; t[i] -= dt; const j = i * 3; if (p[j + 1] > g[i]) { v[j + 1] -= 9.8 * dt; p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt } const k = t[i] <= 0 ? 0 : r[i] * Math.min(1, t[i] * 4); M.identity(); e[0] = e[10] = k; e[5] = k * (p[j + 1] > g[i] ? 1.5 : .35); e[12] = p[j]; e[13] = Math.max(p[j + 1], g[i]); e[14] = p[j + 2]; o.setMatrixAt(i, M) } o.instanceMatrix.needsUpdate = true; if (this.vivi <= 0) o.visible = false }
  togli() { this.o.parent?.remove(this.o); this.o.geometry.dispose(); this.o.material.dispose(); this.o.dispose() }
}
/** Fumo, vapore e fiato: sbuffi morbidi che salgono e si aprono. */
export class Fumo {
  constructor(scena, N = 160) {
    this.N = N; this.k = 0; this.t = new Float32Array(N); this.T = new Float32Array(N).fill(1); this.v = new Float32Array(N * 3); this.l = new Float32Array(N); this.a0 = new Float32Array(N); this.vivi = 0
    const g = new THREE.BufferGeometry(); this.p = new Float32Array(N * 3); this.d = new Float32Array(N * 2); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('dati', new THREE.BufferAttribute(this.d, 2).setUsage(THREE.DynamicDrawUsage))
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { alto: { value: 800 } }, vertexShader: 'attribute vec2 dati; varying float vA; uniform float alto; varying float vS; void main(){ vec4 q = modelViewMatrix * vec4(position, 1.); vA = dati.y; vS = position.x * 7. + position.z * 3.; gl_Position = projectionMatrix * q; gl_PointSize = min(220., dati.x * projectionMatrix[1][1] * alto * .5 / max(.3, -q.z)); }', fragmentShader: 'varying float vA; varying float vS; void main(){ vec2 p = gl_PointCoord * 2. - 1.; float r = length(p), n = sin(p.x * 4.1 + vS) * sin(p.y * 3.7 - vS) * .16; float a = vA * smoothstep(1., .15, r + n); if (a < .004) discard; gl_FragColor = vec4(vec3(.90, .92, .95), a); }' })
    this.o = new THREE.Points(g, m); this.o.frustumCulled = false; this.o.renderOrder = 4; this.o.visible = false; scena.add(this.o)
  }
  sbuffa(x, y, z, lato = .1, forza = .3, vita = 2, vy = .35, vx = 0, vz = 0) { const i = this.k++ % this.N, j = i * 3; this.p[j] = x; this.p[j + 1] = y; this.p[j + 2] = z; this.v[j] = vx; this.v[j + 1] = vy; this.v[j + 2] = vz; this.t[i] = this.T[i] = vita; this.l[i] = lato; this.a0[i] = forza; this.vivi = Math.max(this.vivi, vita); this.o.visible = true }
  passo(dt, vento = .12) { if (this.vivi <= 0) return; this.vivi -= dt; const { p, v, t, T, l, a0, d, N } = this; for (let i = 0; i < N; i++) { if (t[i] <= 0) { d[i * 2 + 1] = 0; continue } t[i] -= dt; const j = i * 3, u = 1 - Math.max(0, t[i]) / T[i], k = Math.exp(-dt * 1.2); v[j] = v[j] * k + vento * dt; v[j + 2] *= k; p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt; d[i * 2] = l[i] * (1 + u * 4.5); d[i * 2 + 1] = a0[i] * Math.min(1, u * 9) * (1 - u) } this.o.geometry.attributes.position.needsUpdate = this.o.geometry.attributes.dati.needsUpdate = true; if (this.vivi <= 0) this.o.visible = false }
  togli() { this.o.parent?.remove(this.o); this.o.geometry.dispose(); this.o.material.dispose() }
}
