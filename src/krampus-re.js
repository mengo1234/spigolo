// Il re dei Krampus, quello che si vede solo quando scosta la tenda del balcone: un corpo come gli altri (krampus-corpo.js) con una scheda tutta sua, che in paese non ha nessuno, e una corona rubata un po' storta.
// Sta in una stanza e non all'aperto: la luce di fuori gli arriva poca, quella calda della lampada gli arriva da dietro e gli disegna pelo, corna e corona.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { KrampusCorpo } from './krampus-corpo.js'
import { compilaPrima } from './ombre.js'

const { sin, cos, min, max, PI, hypot, atan2 } = Math, liscio = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
/** Quattro corna (due dritte a vite, due d'ariete), pelo di fumo e una criniera d'oro vecchio: nessuno dei quattordici è così. */
export const RE = { maschera: 'muso', k: 1.06, forma: { petto: .8, robusto: .6, spalle: .9 }, corna: { tipo: 'girgentana', lunghe: .58, altre: { dove: [3.4, -2.6, -1.8], tipo: 'ariete', lunghe: 1.12, piega: .30 } }, pelo: { scuro: [.050, .042, .036], chiaro: [.48, .42, .33], macchie: .46, lungo: 1.45, seme: 149 }, crine: { scuro: [.26, .18, .085], chiaro: [.80, .64, .36], lungo: 1.35, folta: 1.4 }, campane: ['bronzo'], occhi: [.95, .50, .05], cuoio: [.030, .018, .013] }

/** Da oltre 25 metri il pelo degli altri è fatto di facce larghe: a lui, che si guarda fermo e in controluce, si vedevano come schegge. Fino a 45 metri resta di ciocche: è uno solo, per sei secondi. */
export const PELO = { come: 22, fino: 45 }
const ALTO = .07 // la cassa: quel tanto che gli porta la faccia sopra la ringhiera, vista da sotto; più alta gli taglia le corna nell'architrave (prove/krampus-re.mjs)
/** La corona, in centimetri della maschera: un cerchio col bordo in rilievo, otto punte con la pallina, le pietre. Una punta è piegata. Un disegno solo. */
function corona() {
  const L = [], su = (g, c, r) => { const h = g.index ? g.toNonIndexed() : g, n = h.attributes.position.count; h.deleteAttribute('uv'); h.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => c).flat(), 3)); h.setAttribute('ruvido', new THREE.Float32BufferAttribute(new Float32Array(n).fill(r), 1)); L.push(h); return h }, ORO = [.86, .53, .15], R = 10.6
  su(new THREE.LatheGeometry([[R - .25, 0], [R + .35, 0], [R + .55, .35], [R + .35, .75], [R + .12, .95], [R + .12, 3.0], [R + .38, 3.2], [R + .48, 3.55], [R + .3, 3.9], [R - .25, 3.9], [R - .25, 0]].map((p) => new THREE.Vector2(...p)), 56), ORO, .24)
  for (let k = 0; k < 8; k++) { const a = k * PI / 4, alta = k % 2 ? 4.6 : 7.4, forma = new THREE.Shape(); forma.moveTo(-3.3, 0); forma.quadraticCurveTo(-1.5, .9, -.95, alta * .55); forma.quadraticCurveTo(-.55, alta * .85, 0, alta); forma.quadraticCurveTo(.55, alta * .85, .95, alta * .55); forma.quadraticCurveTo(1.5, .9, 3.3, 0)
    const M = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 3.6, R - .1)).multiply(new THREE.Matrix4().makeRotationX(k === 5 ? .75 : .12)), g = new THREE.ExtrudeGeometry(forma, { depth: .42, bevelEnabled: true, bevelThickness: .12, bevelSize: .12, bevelSegments: 2, curveSegments: 7 })
    { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - p.getX(i) ** 2 / (2 * R)) } g.computeVertexNormals(); su(g.applyMatrix4(M), ORO, .22); su(new THREE.SphereGeometry(k % 2 ? .62 : .85, 14, 10).translate(0, alta + .5, .2).applyMatrix4(M), ORO, .16)
    su(new THREE.SphereGeometry(k % 2 ? .75 : 1.05, 12, 8).scale(1, 1.2, .55).translate(0, 1.95, R + .2).applyMatrix4(new THREE.Matrix4().makeRotationY(a)), [[.55, .015, .025], [.02, .20, .38], [.03, .30, .10]][k % 3], .10) }
  const g = mergeGeometries(L); g.computeBoundingSphere(); return g
}
const metallo = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: .25, side: THREE.DoubleSide }); m.name = 'krampus-corona'; m.customProgramCacheKey = () => 'krampus-corona'; m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ruvido; varying float vRuv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRuv=ruvido;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRuv;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vRuv;') }; return m }

/** La luce della stanza addosso a lui, in coda a ogni suo materiale. `lampada` sta nel mondo. Nessuna luce di three.js: niente programmi rifatti alla gente. */
const STANZA = (occhio, pelo) => /* glsl */`
  #ifdef USE_FOG
  { vec3 reP=-vViewPosition, reV=normalize(vViewPosition), reN=normalize(${pelo ? 'vNormal' /* le ciocche sono foglietti a due facce: `normal` si rovescia su quelli visti da dietro, e uno su due si accendeva come se avesse la lampada davanti */ : 'normal'}), reD=(viewMatrix*vec4(uReLume,1.)).xyz-reP; float d2=dot(reD,reD); vec3 reL=reD/sqrt(d2+1e-4); float notte=uGiorno.w;
    vec3 calda=vec3(1.,.53,.20)*mix(1.75,1.75*uGiorno.y,notte); float contro=smoothstep(-.35,.55,dot(-reV,reL)), nl=max(0.,dot(reN,reL)*.94+.06), orlo=pow(1.-abs(dot(reN,reV)),2.2);
    outgoingLight*=mix(.42,.16,notte); // dentro ci arriva la luce di una finestra
    outgoingLight+=calda*(diffuseColor.rgb*nl*1.5+(.05+diffuseColor.rgb*1.3)*orlo*contro)/(.55+.45*d2);
    outgoingLight+=calda*diffuseColor.rgb*mix(.15,.018,notte); // il poco che torna dalle pareti
    outgoingLight+=calda*mix(vec3(.05),diffuseColor.rgb,metalnessFactor)*pow(max(0.,dot(reflect(-reV,reN),reL)),mix(48.,3.,roughnessFactor))*(1.2-roughnessFactor)*.9;
    ${occhio ? 'outgoingLight+=diffuseColor.rgb*vec3(1.,.62,.24)*mix(.34,.30*uGiorno.y,notte);' : ''} }
  #endif
  #include <opaque_fragment>`
function inStanza(m, lume) {
  const mio = !!m.userData.u, q = mio ? m : m.clone(), prima = m.onBeforeCompile, chiave = m.customProgramCacheKey.bind(m), occhio = m.name === 'krampus-occhio', pelo = m.name === 'krampus-pelo' || m.name === 'krampus-sagoma'
  q.onBeforeCompile = (s, r) => { prima.call(m, s, r); s.uniforms.uReLume = lume; s.fragmentShader = 'uniform vec3 uReLume;\n' + s.fragmentShader.replace('#include <opaque_fragment>', () => STANZA(occhio, pelo)) }; q.customProgramCacheKey = () => chiave() + 're'; return q
}

/** Nasce da spento dentro `dove` (il gruppo della finestra: +z è fuori, y 0 il pavimento), con i programmi già pronti. `mondo.persone` tiene le righe delle ossa. Null se non c'è posto. */
export async function nasceRe(mondo, dove, lume) {
  const k = await KrampusCorpo.nasce(RE, mondo); if (!k) return null
  const G = k.gruppo, nuovi = new Map(), c = new THREE.Mesh(corona(), metallo()); G.name = 're'; G.visible = false; c.name = 'corona'; c.matrixAutoUpdate = false; c.frustumCulled = false; G.add(c)
  G.traverse((o) => { o.castShadow = false; if (o.isMesh) { let q = nuovi.get(o.material); if (!q) nuovi.set(o.material, (q = inStanza(o.material, lume))); o.material = q } }); dove.add(G); G.updateMatrixWorld(true)
  const cassa = new THREE.Mesh(new THREE.BoxGeometry(.86, ALTO, .56).translate(0, -ALTO / 2, 0), inStanza(new THREE.MeshStandardMaterial({ color: 0x4a2c17, roughness: .9 }), lume)); cassa.name = 'cassa'; G.add(cassa) // sta in piedi su una cassa: se no da sotto la ringhiera gli copre la faccia
  const STORTA = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-.10, .2, -.13)).setPosition(.4, 9.2, -1.2), M = new THREE.Matrix4(), T = new THREE.Vector3(), inv = new THREE.Matrix4(); let tx = 0, ty = .2
  /** s: secondi da quando la tenda si muove, `a` quanto è aperta, `lato` da che parte sta (−1 o 1), `occhi` chi guarda (nel mondo), `lontano` metri. */
  const posa = (dt, s, a, lato, occhi, lontano) => {
    const P = k.P, viene = liscio(.35, 1.7, s) * (1 - liscio(4.9, 5.9, s)), guarda = liscio(1.35, 2.1, s) * (1 - liscio(4.9, 5.5, s)), cerca = liscio(.5, .9, s) * (1 - liscio(1.4, 2.0, s)), fiato = sin(k.ora * 1.7), S = P.scala
    G.position.set(lato * (.12 + .24 * viene), ALTO, -1.02 + .46 * viene); G.updateMatrixWorld(true)
    if (occhi) { G.worldToLocal(T.copy(occhi)); T.y -= 1.62 * S; T.z -= .2; const l = 1 - Math.exp(-dt * 7); tx += (max(-62, min(62, atan2(T.x, max(.3, T.z)) * 180 / PI)) - tx) * l; ty += (max(-12, min(38, -atan2(T.y, hypot(T.x, T.z)) * 180 / PI)) - ty) * l }
    const X = guarda * ty + 9 * viene * (1 - guarda), Y = guarda * tx + cerca * 26 * sin((s - .5) * 5.2) * -lato, piega = 9 * liscio(2.7, 3.1, s) * (1 - liscio(3.9, 4.4, s)) * lato
    P.azzera(); P.by = -.02 * viene - .006 * fiato; P.gira('Spine', 5 * viene, Y * .10); P.gira('Spine1', 5 * viene + 1.1 * fiato, Y * .14); P.gira('Neck', X * .30, Y * .24); P.gira('Head', X * .58 - 4 * viene + 1.2 * sin(k.ora * .83), Y * .52 + 1.5 * sin(k.ora * .61), piega + 1.4 * sin(k.ora * .47)); P.avanti()
    P.piede('L', .17, 0, .06, 14); P.piede('R', -.17, 0, -.05, -14); const su = a * viene, sta = (l) => l * lato > 0 // una zampa tiene la tenda, l'altra pende
    for (const [n, l] of [['L', 1], ['R', -1]]) { const h = sta(l) ? su : 0; P.mano(n, l * (.40 + .22 * h), 1.02 + (.40 + .015 * fiato) * h, .14 + .15 * h); P.dita(n, .42 + .30 * h, .3 + .2 * h, .2) } P.avanti()
    k.passo(dt, lontano > PELO.fino ? lontano : min(PELO.come, max(3.6, lontano)), { apri: .55 * liscio(3.35, 3.5, s) * (1 - liscio(3.62, 3.95, s)) + .05 * liscio(2, 3, s) * (1 - liscio(4.8, 5.4, s)) }); if (k.L === 2 && lontano <= PELO.fino) { const g = k.crine.geometry, i = g.userData.idx[1]; if (g.index !== i) { g.setIndex(i); k.crine.material.userData.u.uLargo.value = 1.62 } } /* la criniera in controluce si vede ciocca per ciocca: con pochi nodi era spezzata */ c.matrix.multiplyMatrices(inv.copy(G.matrixWorld).invert(), M.multiplyMatrices(k.capo.matrixWorld, STORTA)); c.updateMatrixWorld(true)
  }
  posa(1 / 60, 0, 0, 1, null, 12); await compilaPrima(G).catch(() => {})
  // la maschera da vicino, anche lei con la luce della stanza: circa 100 MB sulla scheda, quindi la chiede e la lascia krampus-tenda.js. Se non arriva resta la leggera
  const piena = () => k.piena((g) => { g.traverse((o) => { o.castShadow = false; o.material = inStanza(o.material, lume) }); return compilaPrima(g) }).catch(() => false), leggera = () => k.leggera()
  return { piena, leggera, k, gruppo: G, corona: c, posa, libera() { for (const [m, q] of nuovi) if (q !== m) q.dispose(); k.libera() } }
}
