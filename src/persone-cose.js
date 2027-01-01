// Gli oggetti che la gente tiene in mano o posa sul tavolo: boccali col livello che scende, bombardini, bicchierini, posate, telefoni…
// Una maglia a istanze per tipo, un materiale opaco e uno di vetro per tutti. Schizzi e fumo stanno qui: sono due vasche sole.
import { disegnabile } from './guardia.js'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { soloPiene } from './istanze-piene.js'
import { serieNelCampo } from './fuori-dal-campo.js'
import { ARANCIO, casco, impronta, occhiali } from './caschi.js'
import { Calzate, lana as superficie, pelleDi, premi, testaDi } from './mascherine.js'
import { copricapo } from './copricapi.js'
import { cappello, cappelloPiano } from './berretti.js'
import { zainoFermo, COLORI_ZAINI } from './zaini.js'
import { cuci, RIPOSO, INDICE } from './persone-corpo.js'
import { LANE, vesti } from './persone-guardaroba.js'
import { lunghezzaAsse } from './appoggio-rastrelliera.js'
import { graficaRastrelliera, sci, tavola, QUANTI_SCI, QUANTE_TAVOLE } from './sci-fermi.js'
import { Banco } from './banco.js'
import { sostanza } from './sostanze.js'
import { copertaVicina, preparaCoperta, giaccaPosata } from './tessili.js'
import { guantiPosati } from './guanti-posati.js'
import { ACCESSORI, puntaLontana } from './accessori-vicini.js'
import { modellata } from './folla.js'
import { materiaAttrezzi } from './attrezzi-materia.js'
import { crauti, porcellana, senape, wurstel } from './piatto-vicino.js'
import { impasto } from './boccone-tavola.js'
import { caliciVicini, abbassa } from './calici-vicini.js'
import { pallaVicina } from './neve-npc.js'
import { BRACI } from './braci.js'
import { boccaliTanti } from './bevute.js'
import { POSATE } from './posate-vicine.js'
import { telefono } from './telefono-vicino.js'
import { scarponiPosati } from './scarponi-posati.js'
import { sera } from './lanterne.js'
import { rotti } from './rotti.js'
const C = new THREE.Color(), PI = Math.PI
const opaco = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .05 }), metallo = new THREE.MeshStandardMaterial({ color: 0xd4d8dc, roughness: .22, metalness: .95 })
const vetro = new THREE.MeshPhysicalMaterial({ color: 0x4c585c, roughness: .04, metalness: 0, transparent: true, opacity: .20, depthWrite: false, side: THREE.DoubleSide, specularIntensity: .42 })
/** Birra e bombardino lasciano passare la luce: il lato in ombra resta acceso del loro colore, mai grigio (si spegne la sera). */
const liquido = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, specularIntensity: 0 }); liquido.onBeforeCompile = (S) => { S.uniforms.sera = sera; S.fragmentShader = 'uniform float sera;\n' + S.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vColor.rgb * mix(.34, .10, sera);') }
const tinta = (g, hex) => { g = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); C.set(hex); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g }
const giro = (punti, lati = 18) => new THREE.LatheGeometry(punti.map(([r, y]) => new THREE.Vector2(r, y)), lati), cil = (r0, r1, h, y, lati = 16) => new THREE.CylinderGeometry(r1, r0, h, lati).translate(0, y + h / 2, 0), scatola = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z)
const ansa = (R, r, x, y) => new THREE.TorusGeometry(R, r, 6, 14, PI * 1.05).rotateZ(-PI / 2 - .08).translate(x, y, 0)
/** Caschi, mascherine e occhiali sono quelli di src/caschi.js, girati verso +z e portati sulla testa della gente (la differenza fra le due è 4 mm). */
const testa = (...gruppi) => gruppi.flatMap((G) => { const l = []; G.traverse((o) => { if (o.isMesh) l.push([o.geometry.clone().rotateY(PI).translate(0, .004, -.004), o.material, 0, true]) }); return l })
/** Il collo qui è nudo: il cinturino si chiude sotto il mento. */
const vestito = (tipo, colori, o, co, dove = 'occhi', misura = 'media') => Object.assign((d) => testa(casco(tipo, { mento: [0, -.148, -.058], ...colori }, d), occhiali(o, co, d, { casco: tipo, dove, misura })), { piano: function* (d) { const a = casco(tipo, { mento: [0, -.148, -.058], ...colori }, d); yield; const b = occhiali(o, co, d, { casco: tipo, dove, misura }); yield; return testa(a, b) }, calza: () => dove === 'occhi' ? impronta(o, { casco: tipo, misura }) : null, capo: { casco: { tipo, colori }, occhiali: { tipo: o, colori: co, dove } } }) // capo: le stesse cose a parole, per chi le porta via (refurtiva.js)
/** Quello che alle feste si infila sopra il casco (src/copricapi.js): corna, pompon, punte. La corona pesa troppo per una folla. */
const buffo = (sopra, ...q) => { const V = vestito(...q); return Object.assign((d) => [...V(d), ...testa(copricapo(sopra, d + 1))], { piano: function* (d) { const l = yield* V.piano(d); yield; return [...l, ...testa(copricapo(sopra, d + 1))] }, calza: V.calza, capo: V.capo }) }
/** Berretti e fasce di src/berretti.js: qui si scelgono solo i colori. */
const maglia = (tipo, base, secondo, terzo, seme = 1) => Object.assign((d) => testa(cappello(tipo, { base, secondo, terzo, seme }, d)), { piano: function* (d) { const G = yield* cappelloPiano(tipo, { base, secondo, terzo, seme }, d); yield; return testa(G) } })
/** Le mascherine alzate sui berretti: una per ogni berretto di lana, col modello e i colori suoi. 'mascherina3' va sopra 'berretto3m', che è lo stesso berretto schiacciato lì sotto. */
const SU = [
  ['sfera', 'media', { fascia: '#f0ede4', scritta: '#16191e', filo: '#c9602a' }], ['cilindro', 'piccola', { fascia: '#5b3a2a', filo: '#d9b45a', lente: ARANCIO }], ['aperta', 'larga', { fascia: '#1b1f25', filo: '#2aa7c9' }], ['calamita', 'media', { telaio: '#eef1f4', fascia: '#b3262e', filo: '#f0ede4' }], ['gara', 'media', { fascia: '#17191d', filo: '#8fcf2a' }],
  ['sopra', 'larga', { fascia: '#2d342b', filo: '#e08a2c' }], ['sfera', 'larga', { telaio: '#eef1f4', fascia: '#16191e', filo: '#e0721a', lente: { colori: ['#a8641a', '#e0a52c', '#ffe08a'] } }], ['cilindro', 'media', { fascia: '#12806a', filo: '#f2b90f' }], ['aperta', 'media', { fascia: '#7b2d8e', filo: '#eef1f4' }], ['calamita', 'piccola', { fascia: '#1c4f9c', filo: '#eef1f4', lente: { colori: ['#1565ff', '#23c4ff', '#b46bff'] } }],
]
const alzata = (n, d) => { const [tipo, , , , seme = 1] = LANE['berretto' + n], [o, misura, c] = SU[n % SU.length]; return occhiali(o, c, d, { lana: superficie(tipo, seme), dove: 'casco', misura }) }
const lana = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .97, side: THREE.DoubleSide })
const stoffaGiacca = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: THREE.DoubleSide })
const lucido = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .26, metalness: .08, side: THREE.DoubleSide })
/** Il vetro in pezzi si vede di più di un bicchiere intero: ha gli spigoli vivi. */
const vetroRotto = new THREE.MeshPhysicalMaterial({ color: 0xb9ccd2, roughness: .05, metalness: 0, transparent: true, opacity: .46, depthWrite: false, side: THREE.DoubleSide, specularIntensity: 1 })
/** Una pallina storta: canederli, crauti. */
const gnocco = (r, s, storta = .16) => { const g = new THREE.SphereGeometry(r, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, k = 1 + storta * (Math.sin(x * 5.1 + s) * Math.sin(y * 4.3 + s * 2) + .5 * Math.sin(z * 9.7 + x * 7 + s)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .84, p.getZ(i) * k) } g.computeVertexNormals(); return g }
/** Un pezzo di parete di bicchiere: curvo, con l'orlo spezzato. */
const scheggia = (r, h, apre, i) => { const g = new THREE.CylinderGeometry(r, r, h, 4, 1, true, -apre / 2, apre), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getX(k), p.getZ(k)), su = p.getY(k) > 0; p.setY(k, p.getY(k) + (su ? 1 : -1) * h * .42 * Math.sin(a * (5 + i) + i * 2 + (su ? 0 : 1.7))); p.setZ(k, p.getZ(k) - r * .9) } g.computeVertexNormals(); return g }
/** Ogni oggetto: y = alto, x = verso delle dita, z = fuori dal palmo; origine dove lo si stringe. */
export const FORME = {
  boccale: () => [[giro([[.0, -.062], [.038, -.062], [.041, -.055], [.038, .02], [.041, .078], [.0385, .078], [.0355, .02], [.036, -.050], [0, -.050]], 14), vetro], [ansa(.034, .0065, .038, .005), vetro], [tinta(cil(.0352, .0362, .108, -.049), '#e08a08'), liquido, 1], [tinta(giro([[.0372, .058], [.0398, .068], [.037, .078], [.02, .084], [0, .085]], 14), '#fbf0d8'), liquido, 1]],
  bombardino: () => [[giro([[0, -.05], [.028, -.05], [.031, .045], [.029, .045], [.026, -.044], [0, -.044]], 14), vetro], [ansa(.022, .005, .029, 0), vetro], [tinta(cil(.0255, .0275, .062, -.044), '#e8b23c'), liquido, 1], [tinta(giro([[.0285, .018], [.030, .036], [.020, .058], [.008, .070], [0, .073]], 14), '#fdf8ee'), liquido, 1], [tinta(new THREE.CylinderGeometry(.0028, .0028, .14, 6).rotateZ(.28).translate(.012, .05, .006), '#d3231f'), opaco]],
  grappino: () => [[giro([[0, -.03], [.014, -.03], [.0185, .032], [.017, .032], [.0125, -.02], [0, -.02]], 12), vetro], [tinta(cil(.0122, .0158, .036, -.02), '#e9d9a0'), liquido, 1]],
  vino: () => [[giro([[0, -.09], [.030, -.088], [.004, -.082], [.0035, -.01], [.020, .008], [.034, .040], [.030, .085], [.029, .085], [.0325, .040], [.018, .010], [0, .004]], 14), vetro], [tinta(giro([[0, .006], [.018, .012], [.0315, .036], [0, .037]], 14), '#6b0f1c'), liquido, 1]],
  forchetta: () => [[mergeGeometries([scatola(.135, .006, .0028, -.02), scatola(.028, .021, .0022, .062), ...[-.0078, -.0026, .0026, .0078].map((y) => scatola(.038, .0026, .0016, .092, y))]), metallo]],
  coltello: () => [[mergeGeometries([scatola(.10, .011, .006, -.02), scatola(.10, .015, .0016, .078, .002)]), metallo]],
  telefono: () => [[tinta(scatola(.152, .074, .0085), '#15171b'), opaco], [tinta(scatola(.144, .068, .0012, 0, 0, .0048), '#35506e'), liquido], [tinta(scatola(.026, .026, .0025, .054, .020, -.0052), '#2b2e34'), opaco]],
  vassoio: () => [[tinta(new THREE.CylinderGeometry(.205, .195, .016, 26).rotateX(PI / 2), '#5a3a22'), opaco], [tinta(new THREE.TorusGeometry(.203, .007, 6, 28).translate(0, 0, .010), '#3a2414'), opaco], ...[[.10, .02], [-.08, .09], [-.03, -.10], [.07, -.12], [-.13, -.03]].flatMap(([x, y], i) => { const q = (g) => g.rotateX(PI / 2).translate(x, y, .008 + (i % 2 ? .050 : .062)); return i % 2 ? [[q(giro([[.028, -.05], [.031, .045], [.029, .045], [.026, -.044]], 10)), vetro], [q(tinta(cil(.0255, .0275, .06, -.044, 10), '#e8b23c')), liquido], [q(tinta(giro([[.0285, .016], [.030, .036], [.012, .062], [0, .066]], 10), '#fdf8ee')), liquido]] : [[q(giro([[.038, -.062], [.038, .02], [.041, .078], [.0385, .078], [.0355, -.05]], 10)), vetro], [q(tinta(cil(.0352, .0362, .108, -.049, 10), '#e08a08')), liquido], [q(tinta(giro([[.037, .058], [.039, .068], [.02, .084], [0, .085]], 10), '#fbf0d8')), liquido]] })],
  sigaretta: () => [[tinta(new THREE.CylinderGeometry(.004, .004, .058, 7).rotateX(PI / 2).translate(0, 0, -.018), '#f3f0e8'), opaco], [tinta(new THREE.CylinderGeometry(.0042, .0042, .024, 7).rotateX(PI / 2).translate(0, 0, .022), '#c98a4a'), opaco], [tinta(new THREE.CylinderGeometry(.0043, .0043, .005, 7).rotateX(PI / 2).translate(0, 0, -.049), '#ff5a1c'), opaco]],
  palla: () => [[tinta(new THREE.IcosahedronGeometry(.045, 2), '#f4f8fd'), opaco]],
  sci: () => [[tinta(scatola(2.55, .014, .10, -.075), '#c0201c'), opaco], [tinta(scatola(2.2, .0155, .045, .1), '#f2ede0'), opaco], [tinta(puntaLontana(), '#c0201c'), opaco]],
  cuffie: () => [[tinta(new THREE.TorusGeometry(.112, .010, 7, 22, PI).translate(0, .035, 0), '#17181c'), opaco], ...[-1, 1].map((s) => [tinta(new THREE.CylinderGeometry(.040, .042, .034, 16).rotateZ(PI / 2).translate(s * .108, .015, 0), '#22242a'), opaco]), ...[-1, 1].map((s) => [tinta(new THREE.CylinderGeometry(.026, .026, .038, 16).rotateZ(PI / 2).translate(s * .110, .015, 0), '#e0721a'), opaco])],
  boccone: () => [[impasto('boccone'), opaco]],
  piatto: () => [[porcellana(), lucido], [impasto('tagliato'), opaco], [impasto('intero'), opaco], [wurstel().rotateY(.5).translate(.022, .0205, -.040), lucido], ...crauti().map((g) => [g.translate(-.050, .0058, -.046), opaco]), [senape().translate(.076, .0058, -.012), lucido]],
  // quello che resta quando cadono (sfuse.js): il piatto e il vassoio vuoti, il cibo, i cocci
  piattovuoto: () => [[porcellana(), lucido]],
  vassoiovuoto: () => [[tinta(new THREE.CylinderGeometry(.205, .195, .016, 26).rotateX(PI / 2), '#5a3a22'), opaco], [tinta(new THREE.TorusGeometry(.203, .007, 6, 28).translate(0, 0, .010), '#3a2414'), opaco]],
  ...Object.fromEntries(['#c98a3e', '#b8782f'].map((c, i) => ['knodel' + i, () => [[tinta(gnocco(.034, 1.9 + i), c), opaco]]])),
  wurstel: () => [[wurstel(), lucido]],
  crauti: () => crauti().map((g) => [g.translate(0, -.011, 0).scale(1, 1.7, 1), opaco]), // centrati e alti quattro centimetri: più sottili passerebbero attraverso le assi
  ...Object.fromEntries([0, 1, 2].map((i) => ['scheggiav' + i, () => [[scheggia(.037, .030 + .016 * i, .9 + .35 * i, i), vetroRotto]]])),
  fondov: () => [[giro([[0, 0], [.038, 0], [.041, .008], [.0385, .030], [.0355, .026], [.036, .012], [0, .011]], 11), vetroRotto]],
  manicov: () => [[ansa(.034, .0065, 0, 0), vetroRotto]],
  ...Object.fromEntries([0, 1, 2].map((i) => ['coccio' + i, () => { const g = new THREE.LatheGeometry([[.012 + .02 * i, .006], [.085, .007], [.134, .020], [.132, .016], [.085, 0], [.012 + .02 * i, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 4, 0, .62 + .22 * i); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); return [[tinta(g.translate(-c.x, -c.y, -c.z), '#f0ede4'), lucido]] }])),
  cucchiaio: () => [[mergeGeometries([scatola(.12, .006, .003, -.02), new THREE.SphereGeometry(.016, 9, 6).scale(1.4, 1, .35).translate(.058, 0, 0).toNonIndexed()].map((g) => { const q = g.index ? g.toNonIndexed() : g; return q })), metallo]],
  scio: () => [sci(0)], ...Object.fromEntries(Array.from({ length: QUANTI_SCI }, (_, i) => ['sci' + i, () => [sci(i, lunghezzaAsse('sci' + i))]])), ...Object.fromEntries(Array.from({ length: QUANTE_TAVOLE }, (_, i) => ['tavola' + i, () => [tavola(i)]])),
  snow: () => [tavola(0)],
  // le cose lasciate in giro, come sui tavoli veri: guanti, posacenere, giacche buttate sulla panca, bastoncini
  ...Object.fromEntries(['#17191e', '#8e1f2c', '#24425e'].map((c, i) => ['guanti' + i, () => [-1, 1].flatMap((s) => { const g = (q) => q.rotateY(s * .35 + .2).translate(s * .062, .020 + (s > 0 ? .012 : 0), s * .018), dito = (x, a, l) => new THREE.CapsuleGeometry(.0115, l, 3, 8).rotateX(PI / 2).rotateY(a).translate(x, 0, .088); return [[tinta(g(new THREE.SphereGeometry(.052, 12, 8).scale(.86, .40, 1.15)), c), opaco], ...[[-.030, -.16, .040], [-.010, -.04, .052], [.011, .06, .050], [.030, .18, .036]].map(([x, a, l]) => [tinta(g(dito(x, a, l)), c), opaco]), [tinta(g(new THREE.CapsuleGeometry(.0125, .036, 3, 8).rotateX(PI / 2).rotateY(s * .85).translate(s * .050, -.002, .022)), c), opaco], [tinta(g(new THREE.CylinderGeometry(.040, .050, .070, 12, 1, true).scale(1, 1, .46).rotateX(-PI / 2).translate(0, 0, -.078)), '#2a2d33'), lana], [tinta(g(scatola(.058, .006, .016, 0, .021, -.045)), '#c9ccd2'), opaco]] })])),
  posacenere: () => [[tinta(giro([[0, .004], [.048, .004], [.058, .030], [.064, .030], [.060, 0], [0, 0]], 18), '#5b3216'), lucido], [tinta(cil(.040, .046, .004, .005), '#4a4644'), opaco], ...[[.4, .02], [2.1, .03], [3.9, .015]].map(([a, d]) => [tinta(new THREE.CylinderGeometry(.004, .004, .026, 6).rotateZ(1.35).rotateY(a).translate(Math.sin(a) * d, .013, Math.cos(a) * d), '#e2c39a'), opaco])],
  ...Object.fromEntries([['#5a1f24', '#1a1b1f'], ['#26384c', '#15181d'], ['#6a6152', '#2c2a26']].map(([a, b], i) => ['giacca' + i, () => { // buttata di traverso sulla panca: grinze strette sopra, falde lunghe dove pende, una manica che penzola
    const G = [], A = new THREE.Color(a), F = new THREE.Color(b), k = i * 2.1, cresta = (x) => 1 - 2 * Math.abs(Math.sin(x)) ** .7
    const telo = (n, m, P, col) => { const p = [], c = [], I = []; for (let j = 0; j <= m; j++) for (let q = 0; q <= n; q++) { const u = q / n * 2 - 1, v = j / m * 2 - 1; p.push(...P(u, v)); const e = col(u, v); c.push(e.r, e.g, e.b) } for (let j = 0; j < m; j++) for (let q = 0; q < n; q++) { const w = j * (n + 1) + q; I.push(w, w + n + 1, w + 1, w + 1, w + n + 1, w + n + 2) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeVertexNormals(); G.push([g, stoffaGiacca]) }
    telo(56, 40, (u, v) => { const z0 = v * (.33 + .05 * Math.sin(u * 2.7 + k)), oltre = Math.max(0, Math.abs(z0) - .128), lato = Math.sign(z0), falda = Math.min(1, oltre * 7), x = u * (.29 + .035 * Math.sin(v * 3.1 + k) - .05 * falda) + .022 * Math.sin(v * 5 + k), g1 = .011 * cresta(u * 5.2 + v * 2.2 + k) + .008 * cresta(u * 3.1 - v * 6.4 + k * 2) + .004 * cresta(v * 13 + u * 5), g2 = .016 * Math.sin(u * 11 + k + v) + .007 * Math.sin(u * 23 + v * 3); return [x, .046 + g1 * (1 - falda) - oltre * 1.02 + .010 * (1 - u * u), lato * (Math.min(.128, Math.abs(z0)) + .016 * falda + g2 * falda + oltre * .10)] }, (u, v) => Math.abs(u + .04 * Math.sin(v * 4)) < .022 ? F : v > .93 || v < -.94 ? F : A)
    telo(12, 22, (u, v) => { const a = u * PI, t = (v + 1) / 2, R = .052 * (1 - .22 * t) * (1 + .09 * cresta(t * 9 + k)), scende = Math.max(0, t - .22); return [.17 + Math.cos(a) * R * 1.05 + .03 * t, .060 - scende * .50 + Math.sin(a) * R * (t < .22 ? .62 : .9) * (1 - Math.min(1, scende * 5) * .75), .02 + Math.min(.22, t) * .62 + Math.min(1, scende * 5) * (.022 + Math.sin(a) * R * .55)] }, (u, v) => v > .84 ? F : A); return G }])),
  ...Object.fromEntries([['#1c1f24', '#ff8a1c'], ['#d9dde2', '#1f7fb8'], ['#b3202a', '#f2efe6']].map(([a, b], i) => ['bastoncini' + i, () => [-1, 1].flatMap((s) => { const g = (q) => q.rotateZ(s * .022).translate(s * .035, 0, s * .012); return [[tinta(g(cil(.0055, .0085, 1.08, .06, 8)), a), lucido], [tinta(g(cil(.0088, .0088, .22, .70, 8)), b), lucido], [tinta(g(cil(.013, .016, .13, 1.10, 10)), '#15171b'), opaco], [tinta(g(giro([[.004, .085], [.040, .078], [.044, .084], [.004, .096]], 12)), b), opaco], [tinta(g(cil(.002, .005, .06, 0, 6)), '#c9ccd2'), lucido], [tinta(g(new THREE.TorusGeometry(.052, .0045, 5, 16).scale(.45, 1.85, 1).rotateZ(.19).rotateY(-.33).translate(.038, 1.068, .013).rotateY(s > 0 ? 0 : PI)), '#22252b'), opaco]] })])),
  // un bastoncino da escursione, uno solo: l'origine è la punta, l'asse è y (gente-sentieri.js lo pianta nella neve)
  ...Object.fromEntries([['#23272d', '#c8432b'], ['#8f959c', '#2d6f8f']].map(([a, b], i) => ['racchetta' + i, () => [[tinta(cil(.0022, .0055, .07, 0, 6), '#c9ccd2'), lucido], [tinta(giro([[.004, .078], [.024, .070], [.028, .076], [.005, .092]], 12), '#15171b'), opaco], [tinta(cil(.0062, .0068, .42, .06, 8), a), lucido], [tinta(cil(.0082, .0082, .052, .46, 8), '#15171b'), opaco], [tinta(cil(.0080, .0086, .46, .48, 8), b), lucido], [tinta(cil(.0100, .0100, .045, .92, 8), '#15171b'), opaco], [tinta(giro([[.0085, .955], [.0140, .965], [.0125, 1.000], [.0145, 1.035], [.0130, 1.075], [.0185, 1.090], [.0190, 1.104], [0, 1.112]], 12), '#1b1d21'), opaco], [tinta(new THREE.TorusGeometry(.046, .0042, 5, 16).scale(.42, 1.7, 1).rotateY(.4).translate(.018, 1.02, .014), '#22252b'), opaco]]])),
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
export function schiena() {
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
  casco2: vestito('bosco', { base: '#1c4f8f', riga: '#eef1f4', terzo: '#8fb8dd', finitura: 'opaca', seme: 9 }, 'sfera', { fascia: '#f1f3f5', scritta: '#16191e', filo: '#1c4f8f' }, 'occhi', 'larga'),
  casco3: vestito('monte', { base: '#8f1f2c', riga: '#f0ede4', terzo: '#3a0c12', finitura: 'lucida', grafica: 'fascia', usura: .8, seme: 11 }, 'cilindro', { fascia: '#f0ede4', scritta: '#16191e', filo: '#8f1f2c' }, 'casco'),
  casco4: vestito('bosco', { base: '#5d6b58', riga: '#e08a2c', terzo: '#2d342b', finitura: 'opaca', adesivi: 2, seme: 14 }, 'aperta', { fascia: '#1b1f25', filo: '#e08a2c' }, 'casco'),
  casco7: vestito('jet', { base: '#eef0f2', riga: '#c8232a', seme: 31 }, 'cilindro', { telaio: '#c8232a', filo: '#c8232a', lente: ARANCIO }),
  casco8: vestito('jet', { base: '#23272e', riga: '#3fb7a4', finitura: 'opaca', seme: 33 }, 'cilindro', { telaio: '#3fb7a4', filo: '#3fb7a4', lente: ARANCIO }, 'casco'),
  casco9: buffo('stambecco', 'monte', { base: '#2f3a34', riga: '#e0a23c', terzo: '#7c8b6a', finitura: 'opaca', adesivi: 3, seme: 41 }, 'cilindro', { filo: '#e0a23c' }),
  casco10: buffo('pompon', 'monte', { base: '#c1121f', riga: '#f4f6f8', finitura: 'lucida', seme: 43 }, 'sfera', { fascia: '#f1f3f5', scritta: '#16191e', filo: '#c1121f' }, 'occhi', 'piccola'),
  casco11: buffo('punte', 'monte', { base: '#1b1e26', riga: '#8fcf2a', finitura: 'opaca', grafica: 'schizzi', seme: 45 }, 'calamita', { filo: '#8fcf2a' }),
  casco5: vestito('bimbo', { base: '#f2b90f', riga: '#1c4f9c', finitura: 'lucida', seme: 21 }, 'cilindro', { fascia: '#1c4f9c', filo: '#f2b90f' }, 'occhi', 'bimbo'),
  casco6: vestito('bimbo', { base: '#e8578a', riga: '#eef1f4', finitura: 'lucida', seme: 24 }, 'cilindro', { fascia: '#f1f3f5', scritta: '#16191e', filo: '#e8578a' }, 'occhi', 'bimbo'),
  ...Object.fromEntries(Object.entries(LANE).map(([n, q]) => [n, maglia(...q)])),
  mascherina: (d) => testa(alzata(0, d)),
  ...Object.fromEntries(Object.keys(LANE).filter((n) => /^berretto\d+$/.test(n)).flatMap((k) => { const n = +k.slice(8), [tipo, base, secondo, terzo, seme = 1] = LANE[k]; return [['mascherina' + n, (d) => testa(alzata(n, d))], [k + 'm', Object.assign((d) => testa(premi(cappello(tipo, { base, secondo, terzo, seme }, d), alzata(n, 2))), { piano: function* (d) { const b = cappello(tipo, { base, secondo, terzo, seme }, d); yield; const m = alzata(n, 2); yield; return testa(premi(b, m)) } })]] })),
  sole0: (d) => testa(occhiali('sportivi', { telaio: '#15171a' }, d, { casco: null })), sole1: (d) => testa(occhiali('ghiacciaio', { telaio: '#7a4a22' }, d, { casco: null })),
  sole2: (d) => testa(occhiali('classici', { telaio: '#15171a' }, d, { casco: null })), sole3: (d) => testa(occhiali('classici', { telaio: '#6b3f1c', lente: { colori: ['#9a6a2c', '#c08a3e', '#e0b264'], fondo: '#3a2008' } }, d, { casco: null })),
}
const M = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0)
const calici = { ...caliciVicini(liquido, opaco), boccale: boccaliTanti }
const vicine = { coperta: copertaVicina, ...BRACI, ...calici, ...POSATE, ...ACCESSORI, telefono, palla: pallaVicina }
let smalto
async function rastrelliera(tipo) {
  const g = await modellata('rastrelliera', tipo)
  g.morphAttributes = {}
  smalto ??= materiaAttrezzi(graficaRastrelliera(), { neve: .2, consumo: .76 })
  return [[g, smalto, 0, true]]
}
function modelloVicino(tipo) {
  if (tipo === 'scarpone') return scarponiPosati
  if (/^giacca([0-2]|1L)$/.test(tipo)) return giaccaPosata
  if (/^guanti[0-2]$/.test(tipo)) return guantiPosati
  if (/^(snow|scio|sci[0-7]|tavola[0-3]|bastoncini[0-2])$/.test(tipo)) return rastrelliera
}


/** La lana sotto il cappuccio alzato: chi mette il berretto (persone.js) lo accorcia un poco, e da lì cima e pompon si schiacciano sulla testa. La fascia resta intera. */
const premuti = new Map()
function sottoCappuccio(m) {
  let c = premuti.get(m); if (c) return c; c = m.clone(); const era = m.onBeforeCompile, chiave = m.customProgramCacheKey?.() ?? ''
  c.onBeforeCompile = (S, r) => { era?.call(m, S, r); S.vertexShader = S.vertexShader.replace('#include <project_vertex>', '#ifdef USE_INSTANCING\nfloat preme = smoothstep(.0, .1, 1. - length(instanceMatrix[1].xyz) / max(1e-6, length(instanceMatrix[0].xyz)));\nif (preme > .001) { float su = max(0., transformed.y - .085); transformed.y -= preme * su * (1. - .030 / (.030 + su)); transformed.xz *= 1. - preme * .35 * smoothstep(.12, .20, position.y); }\n#endif\n#include <project_vertex>') }
  c.customProgramCacheKey = () => chiave + 'premuto'; premuti.set(m, c); return c
}
// Si disegnano solo i posti pieni, e solo se uno almeno sta nel campo visivo. La coperta no: la sua piega è legata al numero del posto.
const vascaDi = (o, tipo) => { if (tipo !== 'coperta') soloPiene(serieNelCampo([o], { largo: 1.4, piu: 0.3 })[0]); return o }
/** Tutti i pezzi di quel livello si possono già disegnare? Li mette in fila tutti insieme. */
const pronto = (v, banda) => { let si = true; for (const q of v.maglie) if (q.banda === banda && !disegnabile(q.o)) si = false; return si }
export class Cose {
  constructor(scena, posti = 96) { this.scena = scena; this.posti = posti; this.vasche = new Map(); this.fini = [1, 2]; this.fermi = []; this.calzate = new Calzate() }
  // Scelta identica all'apertura e quando si riapparecchia dopo un urto.
  // Registriamo soltanto gli oggetti con più livelli o il modello in arrivo.
  apparecchia(h, m, pieno = 1) {
    if (h.v.maglie.some(q => q.banda !== undefined)) this.posa(h, m, pieno)
    else this.metti(h, m, pieno)
  }
  /** Gli oggetti fermi restano in posizione anche quando cambia il livello di dettaglio. */
  posa(h, m, pieno = 1) { this.metti(h, m, pieno, true); this.fermi.push({ h, m: m.clone(), pieno }) }
  guarda(cp, vicino) {
    for (const { h, m, pieno } of this.fermi) {
      const e = m.elements, d = Math.hypot(e[12] - cp.x, e[13] - cp.y, e[14] - cp.z)
      if (h.v.inAttesa) {
        // Anticipa di qualche passo la consegna del modello. Il profilo leggero non lo chiede.
        if (vicino > 0 && d < vicino + 8) h.v.pronta ??= this.preparaVicino(h.v)
        continue
      }
      const b = vicino <= 0 || d > vicino * (h.banda ? 1 : 1.15) ? 1 : 0
      if (b !== h.banda) this.metti(h, m, pieno, b === 1)
    }
  }
  // Solo i rifugi con questo oggetto richiedono il modello. Nel frattempo
  // resta visibile la forma semplice, anche se la risposta arriva dopo una partenza.
  preparaVicino(v) {
    return v.carica(v.tipo).then(([[g, m]]) => {
      if (this.vasche.get(v.tipo) !== v) { g.dispose(); return }
      const o = new THREE.InstancedMesh(g, m, v.posti)
      o.castShadow = o.receiveShadow = o.userData.condivisa = true
      o.visible = o.frustumCulled = false
      o.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      vascaDi(o, v.tipo).userData.presi = v.n
      this.scena.add(o)
      // Finché la scheda non sa disegnarlo resta la forma leggera: se no la persona vicina restava con le mani a mezz'aria e niente sci.
      const entra = (n = 0) => {
        if (this.vasche.get(v.tipo) !== v) return
        if (n < 600 && !disegnabile(o)) return void setTimeout(entra, 100, n + 1)
        o.userData.presi = v.n
        v.maglie.push({o, banda: 0})
        v.inAttesa = false
      }
      entra()
    }).catch(e => console.warn(v.tipo + ' in versione leggera', e.message))
  }
  vasca(tipo) { const pronta = this.vasche.get(tipo); if (pronta) return pronta; const g = this.vascaPiano(tipo); let q = g.next(); while (!q.done) q = g.next(); return q.value }
  /** La stessa vasca a passi: modellare un berretto o uno zaino costa anche due decimi di secondo. */
  * vascaPiano(tipo) {
    let v = this.vasche.get(tipo); if (v) return v
    if (tipo.includes('/')) { // un pezzo rotto (rotti.js): le maglie dell'oggetto intero, senza la lente o con lo schermo crepato
      const posti = Math.min(16, this.posti), maglie = rotti(this, tipo).map(({ g, m, banda, ombra, ordine }) => { if (g.attributes.rigaI) { const q = new THREE.BufferGeometry(); for (const n in g.attributes) if (n !== 'rigaI') q.setAttribute(n, g.attributes[n]); q.setIndex(g.index); g = q } const o = new THREE.InstancedMesh(g, m, posti); o.frustumCulled = o.visible = false; o.count = 0; o.castShadow = ombra; o.userData.condivisa = true; o.renderOrder = ordine; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scena.add(vascaDi(o, tipo)); this.sposta(o); return { o, banda } })
      v = { maglie, calza: ADDOSSO[tipo.split('/')[1]]?.calza, fine: true, liberi: [], n: 0, posti, bande: [0, 0], accesi: 0 }; this.vasche.set(tipo, v); return v
    }
    const gruppi = new Map(), T = ADDOSSO[tipo], vicina = vicine[tipo], carica = modelloVicino(tipo)
    const pezzi = banda => T ? T(this.fini[banda]) : !banda && vicina ? vicina() : FORME[tipo === 'giacca1L' ? 'giacca1' : tipo]()
    const conBanda = function* (banda) { return (T?.piano ? yield* T.piano(this.fini[banda]) : !T && !banda && vicina?.piano ? yield* vicina.piano() : pezzi(banda)).map(q => [q[0], q[1], q[2], q[3], banda]) }.bind(this)
    const parti = []; if (T || vicina) { parti.push(...yield* conBanda(0)); yield; parti.push(...yield* conBanda(1)); yield } else parti.push(...(carica ? yield* conBanda(1) : pezzi()))
    if ((v = this.vasche.get(tipo))) return v // nel frattempo è servita a qualcun altro, che l'ha finita subito
    if (T?.calza) for (const [g, m] of parti) if (!g.attributes.spugna && parti.some(([q, n]) => n === m && q.attributes.spugna)) g.setAttribute('spugna', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)) // casco e maschera restano una maglia sola
    for (const [g, m, pieno, intera, banda] of parti) { const k = m.uuid + (pieno ? 'p' : '') + (banda ?? '') + (intera ? Object.keys(g.attributes).sort().join() + !!g.index : ''); (gruppi.get(k) ?? gruppi.set(k, { m, pieno, intera, banda, l: [] }).get(k)).l.push(g) }
    const maglie = [...gruppi.values()].map(({ m, pieno, intera, banda, l }) => { if (!intera) l = l.map((g) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); if (m === vetro || m === metallo) g.deleteAttribute('color'); return g }); const o = new THREE.InstancedMesh(l.length > 1 ? mergeGeometries(l) : l[0], m, T ? Math.min(40, this.posti) : this.posti); o.frustumCulled = false; o.count = 0; o.castShadow = !m.transparent && banda !== 1; o.userData.condivisa = true; o.renderOrder = m.transparent ? 3 : 0; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scena.add(vascaDi(o, tipo)); return { o, pieno, banda } })
    if (T?.calza) for (const { o } of maglie) if (o.geometry.attributes.spugna) o.material = this.calzate.materiale(o.material)
    for (const { o } of maglie) this.sposta(o)
    if (tipo.startsWith('berretto')) for (const { o } of maglie) o.material = sottoCappuccio(o.material)
    if (tipo === 'coperta') preparaCoperta(maglie[0].o)
    v = { maglie, calza: T?.calza, addosso: !!T, fine: !!vicina, liberi: [], n: 0, posti: maglie[0].o.instanceMatrix.count, bande: [0, 0] }; this.vasche.set(tipo, v)
    if (calici[tipo]) v.calice = tipo
    if (carica) Object.assign(v, { tipo, carica, inAttesa: true })
    return v
  }
  /** Le maglie con la spugna: ogni istanza sa quale riga di Calzate è la sua. */
  sposta(o) {
    if (!o.geometry.attributes.spugna) return; const n = o.instanceMatrix.count, a = new THREE.InstancedBufferAttribute(new Float32Array(n), 1), di = o.userData.righe = new Uint16Array(n); o.geometry.setAttribute('rigaI', a)
    o.userData.segue = (chi, quanti) => { for (let k = 0; k < quanti; k++) a.array[k] = di[chi[k]]; a.needsUpdate = true }
  }
  /** La mascherina h sulla faccia di p (una Persona). I conti di una faccia si tengono. */
  calza(h, p, capo) {
    const I = h.v.impronta ??= h.v.calza?.(); this.nascondi(h); this.sfila(h); h.di = p; if (!I) return; h.riga = this.calzate.prende(I, pelleDi(p.spec.forma, testaDi(p.spec), capo)); for (const { o } of h.v.maglie) if (o.userData.righe) o.userData.righe[h.i] = h.riga
  }
  sfila(h) { if (!h.riga) return; this.calzate.lascia(h.riga); h.riga = 0; for (const { o } of h.v.maglie) if (o.userData.righe) o.userData.righe[h.i] = 0 }
  /** Prende un oggetto dalla vasca; torna una maniglia da passare a metti() e lascia(). */
  prendi(tipo) { const v = this.vasca(tipo), i = v.liberi.pop() ?? (v.n < v.posti ? v.n++ : -1); if (i < 0) return null; const h = { v, i, visto: false }; if (v.accesi === undefined) { v.accesi = 0; for (const { o } of v.maglie) o.visible = false } for (const { o } of v.maglie) { if ('presi' in o.userData) o.userData.presi = v.n; else o.count = v.n; o.setMatrixAt(i, ZERO); o.instanceMatrix.needsUpdate = true } return h }
  /** pieno 0..1: quanto liquido resta (il livello scende, l'oggetto no). lontano: per le cose addosso, la versione leggera. */
  metti(h, m, pieno = 1, lontano = false) {
    const v = h.v; if (v.tarda) this.accendi(v); const banda = v.inAttesa || !lontano && v.addosso && !pronto(v, 0) ? 1 : +lontano; if (!h.visto) { h.visto = true; h.banda = banda; v.bande[banda]++; v.accesi++; this.accendi(v) } else if (h.banda !== banda) { v.bande[h.banda]--; v.bande[banda]++; h.banda = banda; for (const q of v.maglie) if (q.banda !== undefined && q.banda !== banda) { q.o.setMatrixAt(h.i, ZERO); q.o.instanceMatrix.needsUpdate = true } this.accendi(v) }
    for (const { o, pieno: p, banda: b } of v.maglie) {
      if (b !== undefined && b !== banda) continue
      o.setMatrixAt(h.i, p && pieno < .98 ? abbassa(M.copy(m), v.calice, pieno, banda) : m)
      o.instanceMatrix.needsUpdate = true
    }
  }
  /** Un cappello compare tutto insieme: finché manca un pezzo alla scheda grafica non se ne vede nessuno, se no il pennacchio galleggia sopra la testa. */
  accendi(v) { v.tarda = false; for (const { o, banda } of v.maglie) { o.visible = banda === undefined ? v.accesi > 0 : v.bande[banda] > 0; if (o.visible && v.addosso && !pronto(v, banda)) { o.visible = false; v.tarda = true } } }
  /** Si vede davvero, se la si tiene in mano? Finché la scheda grafica prepara la sua forma no: chi la porta tiene le braccia lungo i fianchi, non la posa vuota. */
  siVede(h) {
    if (!h) return false; if (h.pronta) return true; const banda = h.v.inAttesa ? 1 : h.banda; let si = true
    for (const { o, banda: b } of h.v.maglie) if ((b === undefined || banda === undefined || b === banda) && !disegnabile(o)) si = false
    return (h.pronta = si)
  }
  /** La scheda lo sa disegnare, da vicino o nella forma leggera? */
  siDisegna(h) { return [0, 1, undefined].some((b) => h.v.maglie.some((q) => q.banda === b) && pronto(h.v, b)) }
  nascondi(h) { if (!h.visto) return; h.visto = false; h.v.accesi--; h.v.bande[h.banda]--; this.accendi(h.v); for (const { o } of h.v.maglie) { o.setMatrixAt(h.i, ZERO); o.instanceMatrix.needsUpdate = true } }
  lascia(h) { for (let i = this.fermi.length; i--;) if (this.fermi[i].h === h) this.fermi.splice(i, 1); this.nascondi(h); this.sfila(h); h.v.liberi.push(h.i) }
  togli() { for (const v of this.vasche.values()) for (const { o } of v.maglie) { this.scena.remove(o); o.geometry.dispose(); o.dispose() } this.vasche.clear(); this.fermi.length = 0 }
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
