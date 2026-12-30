// Le teste nuove: forma dal modello di teste scansionate di Google (GNM Head, Apache 2.0), pelle dalle foto Rocketbox (MIT), capelli a ciocche. Si fanno con strumenti/volti-nuovi/.
// Tutte hanno la stessa maglia: triangoli, mosse del viso e ossa stanno in comune.bin una volta sola, ognuno porta solo la sua forma e i suoi capelli.
//   const t = await TestaNuova.nasce('ragazza') · t.segui(posa) mette le ossa · t.viso({ apri, sorriso, … }) · t.guarda(gradiX, gradiY) · t.livello(0..2)
import * as THREE from 'three'
import { PORTA, PeloNuovo } from './barbe-nuove.js'
import { MODELLI } from './barbe-forme.js'
import { conSole } from './luce-pelle.js'
import { pellicola } from './pellicole.js'
import { trame, muovi } from './mosse-comuni.js'
import { PEZZI, RISPOSTA, VERTICE, numeri as diPelle, segni } from './pelle-dodici.js'
import { TRATTI, punti as riferimenti, scolpisci } from './tratti-dodici.js'

export let DOVE = `${import.meta.env?.BASE_URL ?? '/'}gente/teste/`
export const dove = (d) => { DOVE = d }
const TIPI = { i2: Int16Array, u2: Uint16Array, i1: Int8Array, u1: Uint8Array, f4: Float32Array, u4: Uint32Array }, FONDO = { i2: 32767, u2: 65535, i1: 127, u1: 255 }
const prende = async (n) => { const [J, b] = await Promise.all([fetch(DOVE + n + '.json').then((r) => { if (!r.ok) throw new Error('testa ' + n + ': ' + r.status); return r.json() }), fetch(DOVE + n + '.bin').then((r) => r.arrayBuffer())]); return { J, b } }
/** I numeri di una voce del file: q = { t tipo, o dove, n quanti, s scala }. Quelli interi (indici) restano com'erano. */
const crudi = (b, q) => new TIPI[q.t](b, q.o, q.n)
const numeri = (b, q) => { const a = crudi(b, q); if (q.t === 'f4') return a; const k = (q.t === 'u1' && q.s === 2) ? 1 : (q.s < 1.00001 && q.s > 1 ? 1 : q.s) / FONDO[q.t], o = new Float32Array(q.n); for (let i = 0; i < q.n; i++) o[i] = a[i] * k; return o }

// ───────── Le trame e i materiali
const TL = new THREE.TextureLoader(), FOTO = {}
const foto = (n, colore) => FOTO[n] ??= n.endsWith('.jpg') ? pellicola(DOVE + n, colore ? 'colore' : 'rilievo') : /* le ciocche hanno la trasparenza: restano intere */ TL.loadAsync(DOVE + n).then((t) => { t.flipY = false; t.anisotropy = 8; t.colorSpace = colore ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t })
/** Entra nella luce di three: sostituisce la risposta alla luce diretta e lascia al loro posto ombre, nebbia e luce del cielo. */
const luce = (sh, testa, corpo) => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${testa}\nvoid Mia(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight){ ${corpo} }\n#undef RE_Direct\n#define RE_Direct Mia`) }
const vertici = (sh) => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ext; attribute vec3 tan3; varying vec4 vE; varying vec3 vTg; varying vec2 vU; varying vec3 vNg;')
    .replace('#include <fog_vertex>', '#include <fog_vertex>\nvE = ext; vec3 tg_ = tan3;\n#ifdef USE_SKINNING\ntg_ = (skinMatrix * vec4(tan3, 0.)).xyz;\n#endif\nvTg = normalize(normalMatrix * tg_); vU = uv; vNg = normalize(normalMatrix * objectNormal);')
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vE; varying vec3 vTg; varying vec2 vU; varying vec3 vNg;')
}
// Neve che schiarisce da sotto, cielo e lampade li dà la scena (luce-pelle.js): qui la luce non si aggiunge e non si moltiplica, viso e vestiti hanno la stessa.
function pelle(col, nor, J, tono, nome, T, pesi) {
  const m = new THREE.MeshPhysicalMaterial({ map: col, normalMap: nor, normalScale: new THREE.Vector2(.9, .9), roughness: .5, specularIntensity: 1, color: new THREE.Color(...tono) }); m.name = 'testa-nuova'; m.customProgramCacheKey = () => 'testa-nuova-pelle-4'
  m.onBeforeCompile = (sh) => {
    vertici(sh); muovi(sh, T, pesi, { norme: true }); Object.assign(sh.uniforms, diPelle(nome)); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERTICE.testa).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERTICE.corpo).replace('#include <shadowmap_vertex>', VERTICE.ombra); sh.uniforms.radice = { value: new THREE.Color(...J.tinta.slice(0, 3)) }; sh.uniforms.pelo = { value: new THREE.Color(...(J.tintaBarba ?? J.tinta).slice(0, 3)).lerp(new THREE.Color(...(J.tintaBarba ?? J.tinta).slice(3)), .3) }
    luce(sh, '', RISPOSTA)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
${PEZZI.testa}
uniform vec3 radice, pelo;
      // i peli di un paio di giorni: tratti sottili, uno per casella, con la punta fina. Da lontano diventano la loro ombra media, senza brulicare
      float pelini(vec2 u, vec2 du, float a, float quanti) { float c = cos(a), s = sin(a); mat2 R = mat2(c, -s, s, c); vec2 k = vec2(1250., 430.), p = R * u * k.yy * vec2(k.x / k.y, 1.), i = floor(p), f = p - i; vec3 h = fract(sin(vec3(dot(i, vec2(12.9, 78.2)), dot(i, vec2(39.3, 11.1)), dot(i, vec2(73.1, 52.2)))) * 43758.5);
        float px = max(.02, max(du.x, du.y) * k.x), t = clamp((f.y - .12 * h.x) / .85, 0., 1.), w = .21 * (1. - t * .8) * step(.0, f.y - .12 * h.x), d = abs(f.x - .25 - .5 * h.y - (h.x - .5) * .5 * (f.y - .5)); float q = clamp((w - d) / px + .5, 0., 1.) * min(1., 2. * w / px); return mix(q * step(h.z, quanti), .17 * quanti, smoothstep(.45, 1.1, px)); }`).replace('#include <map_fragment>', `#include <map_fragment>
      vec2 du = fwidth(vU); float rad = smoothstep(.50, .95, vE.y), corta = smoothstep(.03, .34, vE.y) * (1. - rad); diffuseColor.rgb = mix(diffuseColor.rgb, radice * .75, rad * .86);
      if (corta > .001) { float ap = (.499 - vU.x) * 1.6; /* il verso del pelo: in fuori man mano che ci si allontana dal mento */ float q = 1. - (1. - pelini(vU, du, .16 + ap, corta)) * (1. - pelini(vU + .37, du, ap - .34, corta * .85)) * (1. - pelini(vU * 1.13 + .71, du, ap + .62, corta * .6)); diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .76, .80), corta * .55); diffuseColor.rgb = mix(diffuseColor.rgb, pelo, q * .80); }
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.56, .31, .25), max(vE.z * .42, 0.)); ${PEZZI.colore} diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.10, .018, .014), vE.w);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + PEZZI.ruvido).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + PEZZI.rilievo)
      .replace('#include <aomap_fragment>', PEZZI.passa + `float ao = mix(1., vE.x, .66); vec3 aoc = pow(vec3(ao), vec3(.92, 1.0, 1.04)); float dentro = 1. - vE.w; reflectedLight.indirectDiffuse *= aoc * mix(.10, 1., dentro); reflectedLight.indirectSpecular *= ao * ao * (1. - .8 * rad) * dentro; reflectedLight.directSpecular *= smoothstep(.2, .7, vE.x) * (1. - .85 * rad) * dentro; reflectedLight.directDiffuse *= mix(vec3(1.), aoc, .35);`); sh.fragmentShader = conSole(sh.fragmentShader)
  }
  return m
}
/** corti: i peli delle sopracciglia, piu' radi e piu' scuri dei capelli. */
function capelli(t, J, ciglia, corti, taglio = '', mosse = null) {
  const m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, roughness: .55, alphaTest: 0, alphaToCoverage: !ciglia, color: 0xffffff }); if (!ciglia) m.map = t; m.name = ciglia ? 'ciglia-nuove' : corti ? 'sopracciglia-nuove' : 'capelli-nuovi' + taglio; m.customProgramCacheKey = () => m.name + (mosse ? '-mosse' : '') + 4
  m.onBeforeCompile = (sh) => {
    vertici(sh); if (mosse) muovi(sh, mosse.T, mosse.pesi, { figlio: true }); if (ciglia) { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb = vec3(.012, .008, .006);').replace('#include <aomap_fragment>', 'reflectedLight.indirectSpecular *= .15;'); return }
    sh.uniforms.scuro = { value: new THREE.Color(...J.tinta.slice(0, 3)) }; sh.uniforms.chiaro = { value: new THREE.Color(...J.tinta.slice(3)) }
    luce(sh, 'float gT_ = 0., gO_ = 1.; vec3 gC_ = vec3(0.);', `
      vec3 T = normalize(vTg + geometryNormal * gT_), L = directLight.direction, V = geometryViewDir, H = normalize(L + V); float tl = dot(T, L), s_ = sqrt(max(0., 1. - tl * tl)), nl = dot(geometryNormal, L);
      float avvolto = clamp((nl + .45) / 1.45, 0., 1.); reflectedLight.directDiffuse += directLight.color * BRDF_Lambert(material.diffuseColor) * mix(s_, 1., .3) * avvolto * gO_;
      float a1 = dot(normalize(T + geometryNormal * .10), H), a2 = dot(normalize(T - geometryNormal * .16), H), p1 = pow(max(0., 1. - a1 * a1), 60.), p2 = pow(max(0., 1. - a2 * a2), 14.);
      reflectedLight.directSpecular += directLight.color * gO_ * smoothstep(-.1, .45, nl) * (vec3(.032) * p1 + gC_ * .26 * p2);
      reflectedLight.directDiffuse += directLight.color * gC_ * .10 * pow(saturate(dot(-V, L)), 5.) * gO_;`)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 scuro, chiaro;').replace('#include <map_fragment>', `vec4 tt = texture2D(map, vU); float lod = max(0., log2(max(length(dFdx(vU * 1024.)), length(dFdy(vU * 1024.)))));
      diffuseColor.a = ${taglio === '-barba-corta' ? '.92' : `tt.a * (1. + lod * ${taglio || corti ? '.12' : '.30'})`} * smoothstep(0., .11, vE.x + .02 + (tt.r - .7) * .22); diffuseColor.a = clamp((diffuseColor.a - .20) * ${corti ? '1.05' : taglio ? '1.3' : '1.7'} + (fract(vE.y * 7.31 + vE.z * 3.7) - .5) * .22, 0., 1.); if (diffuseColor.a < .06) discard;
      float fondo = clamp(vE.w, 0., 1.); vec3 cc = mix(scuro, chiaro, clamp(tt.r * .75 + (vE.y - .5) * .30 + (vE.z - .5) * .35 + vE.x * .14 - .12, 0., 1.)${corti ? ' * .45' : ''}); cc *= mix(.62, 1.1, tt.g); diffuseColor.rgb = cc;`)
      .replace('#include <lights_fragment_begin>', 'gT_ = (tt.r - .7) * .25; gO_ = mix(.62, 1., smoothstep(0., .7, fondo)) * mix(.65, 1., smoothstep(0., .2, vE.x)); gC_ = diffuseColor.rgb;\n#include <lights_fragment_begin>')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= gO_; reflectedLight.indirectSpecular *= gO_ * .22;')
  }
  return m
}
function semplice(che, t, mosse = null) {
  if (che === 'cornea') {
    const c = new THREE.MeshPhysicalMaterial({ color: 0, transparent: true, roughness: .03, blending: THREE.AdditiveBlending, depthWrite: false, specularIntensity: 1, envMapIntensity: .55 }) /* ciglia, fronte e naso coprono mezzo cielo */; c.name = 'cornea-nuova'; c.customProgramCacheKey = () => 'cornea-nuova-scena5'
    // la luce viva negli occhi: il sole (con la sua ombra) e il cielo li riflette three.js, qui le lampade vere della scena. In ombra piena resta solo il cielo
    c.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
      reflectedLight.indirectSpecular *= .03; // chi guarda copre il cielo proprio lì in mezzo: senza, la pupilla veniva grigia
      #ifdef USE_FOG
      if (uInsieme > .5 && uLumi[0].w > 0.) { vec3 r_ = reflect(-normalize(vViewPosition), normal) * mat3(viewMatrix), P_ = cameraPosition + vFoschiaDir;
        for (int i = 0; i < 8; i++) { vec4 l = uLumi[i]; if (l.w <= 0.) break; vec3 v = l.xyz - P_; float d2 = dot(v, v), q = d2 / (l.w * l.w); if (q > 30.) continue; float f = 1. - q / 30.; // una lampada larga una spanna, vista di riflesso sull'occhio
          reflectedLight.indirectSpecular += uLumiC[i].rgb * (f * f / (1. + q * (1. + q * .35)) * .9 * smoothstep(.985, .996, dot(r_, v * inversesqrt(d2 + .004)))); } }
      #endif`) }
    return c
  }
  const m = new THREE.MeshPhysicalMaterial(che === 'occhio' ? { map: t, roughness: .4, specularIntensity: .3 } : { roughness: .22, color: 0xffffff }); m.name = che + '-nuovo'; m.customProgramCacheKey = () => m.name + 7 + (mosse ? mosse.T.n : '')
  m.onBeforeCompile = (sh) => {
    vertici(sh); if (mosse) muovi(sh, mosse.T, mosse.pesi)
    if (che === 'occhio') { // la palpebra e le ciglia fanno ombra sulla parte alta dell'occhio, dovunque guardi: l'altezza si misura sulla testa, non sull'occhio che gira
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAl;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvAl = 0.;\n#ifdef USE_SKINNING\nvAl = dot(normalize((skinMatrix * vec4(normal, 0.)).xyz), normalize((getBoneMatrix(2.) * vec4(0., 1., 0., 0.)).xyz));\n#endif')
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAl;').replace('#include <aomap_fragment>', 'float ci_ = 1. - .62 * smoothstep(.02, .36, vAl) - .22 * smoothstep(-.16, -.36, vAl); reflectedLight.directDiffuse *= ci_; reflectedLight.indirectDiffuse *= ci_ * ci_ * .78; /* incassato fra naso e arcata vede meno cielo della guancia: in ombra non deve sembrare acceso */ reflectedLight.indirectSpecular = vec3(0.); reflectedLight.directSpecular = vec3(0.); /* il riflesso lo fa la cornea: qui sotto, largo com\'era, copriva la pupilla di grigio e gli occhi sembravano ciechi */') }
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', che === 'occhio' ? '#include <map_fragment>\n{ float bi_ = smoothstep(.30, .55, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))); diffuseColor.rgb *= vE.x * mix(vec3(.52, .47, .44), vec3(.47, .41, .375), bi_); } /* il bianco dell\'occhio non è bianco: poco più chiaro della pelle */' : 'diffuseColor.rgb = (vE.y < .5 ? vec3(.72, .62, .47) : vE.y < 1.5 ? vec3(.40, .11, .09) : vec3(.42, .12, .10)) * mix(.35, 1., vE.x);')
    if (che === 'bocca') sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vec3(1., .82, .70) * vE.x; reflectedLight.indirectSpecular *= .10 * vE.x;') // in bocca il cielo non si specchia
  }
  return m
}

// ───────── La maglia
let COMUNE = null
const comune = () => COMUNE ??= prende('comune').then(({ J, b }) => {
  const C = { J, pezzi: {} }
  for (const [n, q] of Object.entries(J.pezzi)) C.pezzi[n] = { v: q.v, che: q.che, da: q.da && crudi(b, q.da), idx: q.idx.map((x) => x && new THREE.BufferAttribute(crudi(b, x), 1)), uv: q.uv && new THREE.BufferAttribute(crudi(b, q.uv), 2, true), ext2: q.ext2 && crudi(b, q.ext2), oi: q.oi && new THREE.BufferAttribute(crudi(b, q.oi), 4), op: q.op && new THREE.BufferAttribute(crudi(b, q.op), 4, true), mosse: q.mosse?.map((x) => numeri(b, x)), mosseN: q.mosseN?.map((x) => numeri(b, x)) }
  return C
}).catch((e) => { COMUNE = null; throw e })
const fisso = (v, osso) => { const i = new Uint8Array(v * 4), w = new Uint8Array(v * 4); for (let k = 0; k < v; k++) { i[k * 4] = osso; w[k * 4] = 255 } return [new THREE.BufferAttribute(i, 4), new THREE.BufferAttribute(w, 4, true)] }
const zeri = {}, tre = (v) => zeri[v] ??= new THREE.BufferAttribute(new Float32Array(v * 3), 3), due = (v) => zeri['d' + v] ??= new THREE.BufferAttribute(new Float32Array(v * 2), 2)
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Le normali solo dove la pelle si è mossa, sempre sui triangoli della forma piena: con quelli del livello da lontano i punti saltati restano a zero, e da vicino la faccia esce a macchie. I doppioni delle cuciture fanno un punto solo. */
function rifaiNormali(g, idx, mossa) {
  const p = g.attributes.position.array, N = g.attributes.normal, T = idx.array, uno = new Map(), q = new Int32Array(mossa.length), S = new Float32Array(mossa.length * 3)
  for (let i = 0; i < q.length; i++) if (mossa[i]) { const k = `${Math.round(p[i * 3] * 2e4)},${Math.round(p[i * 3 + 1] * 2e4)},${Math.round(p[i * 3 + 2] * 2e4)}`; if (!uno.has(k)) uno.set(k, i); q[i] = uno.get(k) } else q[i] = -1
  for (let t = 0; t < T.length; t += 3) { const a = T[t], b = T[t + 1], c = T[t + 2]; if (q[a] < 0 && q[b] < 0 && q[c] < 0) continue
    const x1 = p[b * 3] - p[a * 3], y1 = p[b * 3 + 1] - p[a * 3 + 1], z1 = p[b * 3 + 2] - p[a * 3 + 2], x2 = p[c * 3] - p[a * 3], y2 = p[c * 3 + 1] - p[a * 3 + 1], z2 = p[c * 3 + 2] - p[a * 3 + 2], n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]
    for (const v of [a, b, c]) if (q[v] >= 0) for (let k = 0; k < 3; k++) S[q[v] * 3 + k] += n[k] }
  for (let i = 0; i < q.length; i++) if (q[i] >= 0) { const o = q[i] * 3, l = Math.hypot(S[o], S[o + 1], S[o + 2]); if (l > 1e-12) N.setXYZ(i, S[o] / l, S[o + 1] / l, S[o + 2] / l) }
  N.needsUpdate = true
}
/** Numeri fra 0 e 1 (o −1 e 1) in un byte o due invece di quattro; tre alla volta diventano quattro, come vuole la scheda. Se qualcuno esce dai limiti restano com'erano. */
function piccoli(a, n, Tipo) { const segno = Tipo === Int8Array, max = segno ? 127 : Tipo === Uint8Array ? 255 : 65535; for (const x of a) if (x > 1.0001 || x < (segno ? -1.0001 : -.0001)) return new THREE.BufferAttribute(a, n); const k = n === 3 ? 4 : n, v = a.length / n, o = new Tipo(v * k); for (let i = 0; i < v; i++) for (let j = 0; j < n; j++) o[i * k + j] = Math.round(a[i * n + j] * max); return new THREE.BufferAttribute(o, k, true) }
/** Una mano di ciocche: dalle linee del file ai nastri, tre livelli di triangoli. base: il centro della testa, per sapere dove i capelli lunghi passano dal capo alle spalle. */
function nastri(b, q, C, base) {
  const { m, q: n } = q, [tondo, punta] = q.forma, P = numeri(b, q.P), NN = numeri(b, q.NN), larg = numeri(b, q.larg), col = numeri(b, q.col), alfa = numeri(b, q.alfa), tinta = numeri(b, q.tinta), strato = numeri(b, q.strato), v = m * n * 2, c = C.J.centro
  const pos = new Float32Array(v * 3), nor = new Float32Array(v * 3), tan = new Float32Array(v * 3), uv = new Float32Array(v * 2), ext = new Float32Array(v * 4), oi = new Uint8Array(v * 4), op = new Uint8Array(v * 4), corta = q.che === 'barba' && base.barba < .009, e = punta < .9 ? 2 : 1.3
  if (q.che === 'barba') for (let i = 0; i < m; i++) { const a = i * n * 3, z = a + (n - 1) * 3, l = Math.hypot(P[z] - P[a], P[z + 1] - P[a + 1], P[z + 2] - P[a + 2]); larg[i] = base.barba < .009 ? .00034 + .00016 * tinta[i * 2] : larg[i] * (.45 + .55 * liscio(.008, .020, l)) } // la barba di due giorni è fatta di peli, non di trattini
  // la barba scurisce la cute, e i capelli ci nascevano sopra come fosse testa: sotto le basette diventano peli di barba, lunghi e fini come gli altri
  if (q.che === 'capelli' && (base.barba || base.rasa)) for (let i = 0; i < m; i++) { const a = i * n * 3, z = a + (n - 1) * 3, basso = liscio(-.022, -.045, P[a + 1] + c[1] - base[1]) * liscio(-.012, -.002, P[a + 2] + c[2]); if (!basso) continue
    const l = Math.hypot(P[z] - P[a], P[z + 1] - P[a + 1], P[z + 2] - P[a + 2]), k = base.barba ? 1 + (Math.min(1, base.barba * 1.1 / l) - 1) * basso : 1, fuori = base.rasa ? basso * Math.max(liscio(-.002, .008, P[a + 2] + c[2] - base[2]), liscio(-.045, -.056, P[a + 1] + c[1] - base[1]) * liscio(-.034, -.020, P[a + 2] + c[2] - base[2])) : 0 /* davanti all'orecchio la barba la fa barbe-nuove.js: i ciuffi nati lì per sbaglio spariscono */; larg[i] *= (1 - fuori) * (base.barba ? 1 + ((base.barba < .009 ? .35 : .7) - 1) * basso : 1); for (let j = 3; j < n * 3; j++) P[a + j] = P[a + j % 3] + (P[a + j] - P[a + j % 3]) * k }
  // tempie e basette dei tagli corti: ciocche strette, o da vicino sono macchie
  if (q.che === 'capelli' && n < 9) for (let i = 0; i < m; i++) { const a = i * n * 3; larg[i] *= 1 - .42 * liscio(.030, -.010, P[a + 1] + c[1] - base[1]) * liscio(.040, .058, Math.abs(P[a] + c[0] - base[0])) }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const k = i * n + j, a = (i * n + Math.max(0, j - 1)) * 3, z = (i * n + Math.min(n - 1, j + 1)) * 3; let tx = P[z] - P[a], ty = P[z + 1] - P[a + 1], tz = P[z + 2] - P[a + 2], l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l
    const nx = NN[k * 3], ny = NN[k * 3 + 1], nz = NN[k * 3 + 2]; let bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx; l = Math.hypot(bx, by, bz) || 1; bx /= l; by /= l; bz /= l
    const ox = by * tz - bz * ty, oy = bz * tx - bx * tz, oz = bx * ty - by * tx, t = j / (n - 1), w = larg[i] * (q.che === 'capelli' && n < 9 ? .74 : q.che === 'ciglio' ? .62 : q.che === 'ciglia' ? 1.35 : 1) * (1 - (corta ? .92 : punta) * t ** e) * Math.min(1, .6 + t * 4) * .5, y = P[k * 3 + 1] + c[1], giu = q.che !== 'capelli' ? 0 : .72 * (1 - liscio(base[1] - .26, base[1] - .12, y))
    for (const s of [0, 1]) { const o = k * 2 + s, d = s ? 1 : -1; pos[o * 3] = P[k * 3] + c[0] + bx * w * d; pos[o * 3 + 1] = y + by * w * d; pos[o * 3 + 2] = P[k * 3 + 2] + c[2] + bz * w * d; const px = ox + bx * tondo * d, py = oy + by * tondo * d, pz = oz + bz * tondo * d, h = Math.hypot(px, py, pz) || 1; nor[o * 3] = px / h; nor[o * 3 + 1] = py / h; nor[o * 3 + 2] = pz / h; tan[o * 3] = tx; tan[o * 3 + 1] = ty; tan[o * 3 + 2] = tz
      uv[o * 2] = col[i] / 4 + (s ? .244 : .006); uv[o * 2 + 1] = t * alfa[i]; ext[o * 4] = t; ext[o * 4 + 1] = tinta[i * 2]; ext[o * 4 + 2] = tinta[i * 2 + 1]; ext[o * 4 + 3] = strato[i]; oi[o * 4] = 2; oi[o * 4 + 1] = 0; op[o * 4 + 1] = Math.round(giu * 255); op[o * 4] = 255 - op[o * 4 + 1] }
  }
  const g = new THREE.BufferGeometry(), idx = []; for (const [k, A] of [['position', new THREE.BufferAttribute(pos, 3)], ['normal', piccoli(nor, 3, Int8Array)], ['tan3', piccoli(tan, 3, Int8Array)], ['uv', piccoli(uv, 2, Uint16Array)], ['ext', piccoli(ext, 4, Uint8Array)], ['skinIndex', new THREE.BufferAttribute(oi, 4)]]) g.setAttribute(k, A); g.setAttribute('skinWeight', new THREE.BufferAttribute(op, 4, true))
  // da lontano meno nodi: fitti vicino alla cute, dove il capo è curvo, e la prima mano resta intera perché copre
  const nodi = [[...Array(n).keys()], n > 8 ? [0, 1, 2, 4, 6, 9, n - 1] : [...Array(n).keys()].filter((j) => j % 2 === 0 || j === n - 1), n > 8 ? [0, 2, 4, 8, n - 1] : [0, n >> 1, n - 1]]
  for (const l of [0, 1, 2]) { const I = [], N = nodi[l]; if (q.che === 'ciglia' ? l < 2 : q.che !== 'capelli' || !(l === 2 && strato[0] >= .6)) for (let i = 0; i < m; i++) { if (q.che === 'ciglia' ? l && i % 2 : l === 2 && (q.che !== 'capelli' || strato[0] >= .3) && i % 2) continue; for (let x = 0; x + 1 < N.length; x++) { const a = (i * n + N[x]) * 2, z = (i * n + N[x + 1]) * 2; I.push(a, a + 1, z, a + 1, z + 1, z) } } if (q.che === 'ciglia') { const F = [...Array(m).keys()].sort((x, y) => P[x * n * 3] - P[y * n * 3]); for (let x = 0; x + 1 < m; x++) { const a = F[x] * n * 2, z = F[x + 1] * n * 2; if (Math.abs(P[F[x] * n * 3] - P[F[x + 1] * n * 3]) < .003) I.push(a, z, a + 2, z, z + 2, a + 2) } } // le ciglia nascono fitte: alla radice fanno una riga scura, che si vede anche da lontano
    idx.push(I.length ? new THREE.BufferAttribute(v > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1) : null) }
  if (q.da) { const da = numeriDa(b, q.da), F = new Uint16Array(v * 2); for (let i = 0; i < v; i++) F[i * 2] = da[Math.floor(i / (n * 2))]; g.setAttribute('figlio', new THREE.BufferAttribute(F, 2)) } // di quale punto della pelle segue le mosse
  return { g, idx }
}
/** Il sorriso del modello alza di 12 mm tutta la metà di fuori delle labbra: la bocca resta una riga dritta e sembra una smorfia. Qui il centro sta fermo e gli angoli salgono in curva, poi le guance e la palpebra di sotto.
 *  Le mosse sono in comune, si fa una volta sola: i punti di riferimento sono gli stessi in tutte le teste. */
function sorridi(C, P) {
  const c = C.J.centro, M = C.pezzi.pelle0.mosse, n = C.J.mosse, A = M[n.indexOf('apri')], g = (d, r) => Math.exp(-((d / r) ** 2))
  for (const [nome, l] of [['sorrisoS', 1], ['sorrisoD', -1], ['riso', 0]]) { const D = M[n.indexOf(nome)]; if (!D) continue
    let xc = 0, yc = 0, alto = 0; for (let i = 0; i < P.length; i += 3) { const x = (P[i] + c[0]) * (l || 1); if (x > .015 && P[i + 2] + c[2] > .10 && A[i + 1] > -.007 && A[i + 1] < -.003 && D[i + 1] > alto) { alto = D[i + 1]; xc = x; yc = P[i + 1] + c[1] } } if (!xc) continue // l'angolo della bocca
    for (let i = 0; i < P.length; i += 3) { const x = P[i] + c[0], y = P[i + 1] + c[1], z = P[i + 2] + c[2], a = Math.abs(x), lato = x > 0 ? 1 : -1; if (z < .04 || l && l !== lato || y < yc - .06 || y > yc + .09) continue
      if (l) { const q = Math.min(1, a / xc), m = Math.exp(-(((y - yc) / .016) ** 4)) * (1 - liscio(xc * .90, xc * 1.15, a)), su = .0152 * q ** 2.2 - .0008; D[i + 1] += (su - D[i + 1]) * m; D[i] += (lato * .0052 * q - D[i]) * m * .6; D[i + 2] += (-.0062 * q * q - D[i + 2]) * m * .7 }
      else { const k = g(a - xc, .012) * g(y - yc, .012); D[i + 1] += .004 * k }
      const u = g(a - .038, .017) * g(y - yc - .026, .016); D[i + 1] += .0042 * u; D[i + 2] += .0034 * u // la guancia
      const p = g(a - .031, .015) * Math.exp(-(((y - yc - .058) / .0075) ** 4)); D[i + 1] += .0019 * p; D[i + 2] += .0004 * p // la palpebra di sotto: il sorriso arriva agli occhi
    } }
}
const numeriDa = (b, q) => crudi(b, q)
const OMBRA = {}

/** Di quanto scendono testa, collo e spalle della testa nuova: com'era cucita, dal mento alle spalle c'erano 12 cm invece di 9. Il cappello scende con lei (testaGiu in sciatore.js). */
export const GIU = .021
export class TestaNuova {
  /** nome: il file. tono: moltiplica la pelle [r, g, b]; occhi e tinta (6 numeri: capelli scuri e chiari) al posto di quelli del file. */
  /** Le teste che si stanno usando: chi non serve più rende la sua memoria e la riprende quando torna. I conti li fa prove/testa-nuova-memoria.mjs. */
  static vive = new Set()
  sveglia() { TestaNuova.vive.add(this) }
  riposa() {
    if (!TestaNuova.vive.delete(this)) return; for (const m of this.maglie) m.geometry.dispose()
    const serve = new Set(); for (const t of TestaNuova.vive) for (const x of t.foto) serve.add(x); for (const x of this.foto) if (!serve.has(x)) x.dispose() // le pelli sono in comune: si lascia quella che non usa più nessuno
  }
  static async nasce(nome, { tono = [1, 1, 1], occhi, tinta, pelo = PORTA[nome] } = {}) {
    const [C, { J, b }] = await Promise.all([comune(), prende(nome)]); if (occhi) J.occhi = occhi; if (tinta) J.tinta = tinta
    const [c, n, ci, oc] = await Promise.all([foto(J.foto + '_c.jpg', 1), foto(J.foto + '_n.jpg'), foto('ciocche.png'), foto('occhio_' + J.occhi + '.jpg', 1)]); const t = new TestaNuova(nome, C, J, b, { c, n, ci, oc }, tono, pelo); if (pelo) await t.cresce(pelo); return t
  }
  constructor(nome, C, J, b, T, tono, pelo = null) {
    this.nome = nome; this.J = J; this.C = C; const G = this.gruppo = new THREE.Group(); G.name = 'testa-nuova:' + nome; this.maglie = []; this.foto = [T.c, T.n, T.ci, T.oc]; this.mosse = Object.fromEntries(C.J.mosse.map((n, i) => [n, i])); this.L = -1; this.w = new Float32Array(C.J.mosse.length); const pesi = { value: this.w }, TP = C.tramaMosse ??= trame(C.pezzi.pelle0), figli = { T: TP, pesi }
    // sette ossa sue: le prime cinque seguono la persona, le ultime due sono gli occhi
    this.ossa = C.J.ossa.map((n) => { const o = new THREE.Bone(); o.name = n; o.matrixAutoUpdate = false; G.add(o); return o }); this.scheletro = new THREE.Skeleton(this.ossa, this.ossa.map(() => new THREE.Matrix4()))
    const base = [...J.base], ba = (base.rasa = !!pelo, !pelo) && J.strisce.find((q) => q.che === 'barba'), Mb = MODELLI[pelo?.barba]; if (Mb?.folta.basetta) base.barba = Mb.lungo.basetta * .001 * (pelo.corta ?? 1); else if (ba && !(ba.m < 600)) { const P = numeri(b, ba.P), l = []; for (let i = 0; i < ba.m; i++) { const a = i * ba.q * 3, z = a + (ba.q - 1) * 3; l.push(Math.hypot(P[z] - P[a], P[z + 1] - P[a + 1], P[z + 2] - P[a + 2])) } base.barba = l.sort((x, y) => x - y)[l.length >> 1] } // la lunghezza della barba; i soli baffi non contano
    const M = { pelle: null, capelli: capelli(T.ci, J, false, false, J.strisce.find((q) => q.che === 'capelli')?.q < 9 ? '-corti' : ''), ciglia: capelli(null, J, true, false, '', figli), barba: capelli(T.ci, { tinta: J.tintaBarba ?? J.tinta }, false, false, base.barba < .009 ? '-barba-corta' : '-barba', figli), ciglio: capelli(T.ci, { tinta: J.tintaBarba ?? J.tinta }, false, true, '', figli), occhio: semplice('occhio', T.oc), cornea: semplice('cornea'), bocca: null }; M.pelle = pelle(T.c, T.n, J, tono, nome, TP, pesi); for (const n in J.pezzi) if (n.startsWith('bocca')) M[n] = semplice('bocca', null, { T: trame(C.pezzi[n]), pesi }); M.bocca = M.bocca0; this.materiali = M
    const cen = C.J.centro, metti = (che, g, idx, mosse = null, mat = M[che]) => {
      g.setIndex(idx[0]); const m = new THREE.SkinnedMesh(g, mat); m.name = che; m.frustumCulled = false; m.castShadow = che === 'pelle' || che === 'capelli' || che === 'barba'; m.receiveShadow = che !== 'cornea'; mat.shadowSide = THREE.DoubleSide; m.renderOrder = che === 'cornea' ? 5 : 0; m.userData.idx = idx; m.userData.finito = true; if (mosse) m.userData.mosse = mosse /* per prove e strumenti: la scheda le legge da mosse-comuni.js */; if (mosse || g.attributes.figlio) m.onBeforeRender = () => { mat.uniformsNeedUpdate = true }
      if (che === 'pelle') { const d = m.customDepthMaterial = M.ombraPelle = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.customProgramCacheKey = () => 'testa-nuova-ombra-mosse'; d.onBeforeCompile = (sh) => muovi(sh, TP, pesi); m.onBeforeShadow = () => { d.uniformsNeedUpdate = true } }
      if (che === 'capelli' || che === 'barba') m.customDepthMaterial = OMBRA.capelli ??= new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: T.ci, alphaTest: .5 }); m.bind(this.scheletro, new THREE.Matrix4()); G.add(m); this.maglie.push(m)
    }
    if (!C.sorride && J.pezzi.pelle0) { C.sorride = true; sorridi(C, numeri(b, J.pezzi.pelle0.pos)) }
    for (const [n, q] of Object.entries(J.pezzi)) {
      const p = C.pezzi[n], v = p.v, P = numeri(b, q.pos), g = new THREE.BufferGeometry(), che = n.slice(0, -1), lato = +n.at(-1); for (let i = 0; i < P.length; i++) P[i] += cen[i % 3]
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(crudi(b, q.nor), 3, true)); g.setAttribute('uv', p.uv ?? (q.uv ? new THREE.BufferAttribute(crudi(b, q.uv), 2, true) : due(v))); g.setAttribute('tan3', tre(v))
      const E = new Float32Array(v * 4), e = q.ext && crudi(b, q.ext); for (let i = 0; i < v; i++) if (che === 'pelle') { E[i * 4] = e[i * 2] / 255; E[i * 4 + 1] = e[i * 2 + 1] / 255; E[i * 4 + 2] = p.ext2[i * 2] / 255; E[i * 4 + 3] = p.ext2[i * 2 + 1] / 255 } else if (che === 'occhio') E[i * 4] = e[i] / 255; else if (che === 'bocca') { E[i * 4 + 1] = p.che; E[i * 4] = .25 + .75 * liscio(base2(J) + .015, base2(J) + .05, P[i * 3 + 2]) }
      g.setAttribute('ext', piccoli(E, 4, Uint8Array)); const [oi, op] = p.oi ? [p.oi, p.op] : fisso(v, che === 'occhio' || che === 'cornea' ? 5 + lato : 2); g.setAttribute('skinIndex', oi); g.setAttribute('skinWeight', op); metti(che, g, p.idx, p.mosse, M[n] ?? M[che])
    }
    const fine = () => { for (const m of this.maglie) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - GIU) } this.J = { ...J, base: J.base.map((x, i) => x - (i === 1 ? GIU : 0)), centri: J.centri.map((q) => [q[0], q[1] - GIU, q[2]]) } }
    for (const q of J.strisce) { if (pelo && (q.che === 'barba' || q.che === 'ciglio')) continue /* li fa barbe-nuove.js */; const { g, idx } = nastri(b, q, C, base); metti(q.che, g, idx); this.maglie.at(-1).userData.nodi = q.q }
    this.cede = TRATTI[nome]?.colletto ?? -.002; this.sveglio = TRATTI[nome]?.sveglio; this.distingui(nome); this.allarga(TRATTI[nome]?.collo); fine(); this.giu = GIU
    this.sguardo = [0, 0]; this.livello(0)
  }
  /** I tratti suoi (tratti-dodici.js) e i segni della pelle (pelle-dodici.js). */
  distingui(nome) {
    const m = this.maglie.find((x) => x.name === 'pelle'), P = m.geometry.attributes.position.array, E = m.geometry.attributes.ext, { base, centri } = this.J, labbra = (i) => E.getW(i) /* x buio, y barba, z orlo delle palpebre, w bocca */, t = TRATTI[nome]
    if (t) { const Q = riferimenti(P, base, centri, labbra); for (const x of this.maglie) if (/^(pelle|capelli|barba|ciglio|ciglia)$/.test(x.name)) { const mossa = x === m ? new Uint8Array(P.length / 3) : null; scolpisci(x.geometry.attributes.position.array, Q, t, mossa); if (mossa) rifaiNormali(x.geometry, x.userData.idx[0], mossa) } }
    const o = this.maglie.find((x) => x.name === 'occhio').geometry.attributes.position.array, r = []; for (let i = 0; i < o.length; i += 3) r.push(Math.min(...centri.map((c) => Math.hypot(o[i] - c[0], o[i + 1] - c[1], o[i + 2] - c[2])))); r.sort((a, b) => a - b)
    m.geometry.setAttribute('segni', segni(P, base, centri, r[r.length >> 1], labbra))
  }
  /** Barba, baffi e sopracciglia, a fettine: chi gioca non se ne accorge. pelo: come in PORTA (barbe-nuove.js). */
  async cresce(pelo) { this.pelo = await PeloNuovo.nasce(this, pelo, { luce }, () => new Promise((k) => setTimeout(k, 0))); const l = this.L; this.L = -1; this.livello(l) }
  livello(l) { if (l === this.L) return; this.L = l; for (const m of this.maglie) { const I = m.userData.idx[l]; m.visible = !!I; if (I) m.geometry.setIndex(I) } }
  /** Il collo della testa Google è sottile (10,4 cm) e scende dritto come un tubo: qui prende la larghezza vera (11-12,5 cm gli uomini, 11 le donne; prima era largo come la testa), coi due muscoli che scendono dall'orecchio allo sterno e il pomo d'Adamo, e in basso si apre nel trapezio, verso le spalle. Capelli della nuca e barba lo seguono. */
  allarga(collo) {
    const c = this.J.base, AZ = c[2] - .072, uomo = this.J.foto[0] === 'm', forte = uomo ? .30 + .45 * (collo ?? .45) : .50, tira = uomo ? 1 : .45, H = [-.19, -.16, -.14, -.12, -.10, -.08, -.06, -.035], K = [0, .22, .34, .30, .22, .13, .05, 0]
    const quanto = (h) => { if (h <= H[0] || h >= H[7]) return 0; let i = 0; while (h > H[i + 1]) i++; const t = (h - H[i]) / (H[i + 1] - H[i]); return K[i] + (K[i + 1] - K[i]) * t * t * (3 - 2 * t) }
    for (const m of this.maglie) if (m.name === 'pelle' || m.name === 'capelli' || m.name === 'barba') {
      const A = m.geometry.attributes.position, p = A.array, mossa = new Uint8Array(A.count); for (let i = 0; i < p.length; i += 3) { const h = p[i + 1] - c[1], k = quanto(h) * forte; if (!k) continue; const z = p[i + 2] - AZ, w = 1 - liscio(.060, .100, z); if (w <= 0) continue; /* mandibola e mento restano com'erano */ p[i] *= 1 + k * w; p[i + 2] -= .020 * k * w * (1 - liscio(0, .05, z)); mossa[i / 3] = 1 }
      if (m.name === 'pelle') { // i muscoli: una corda per parte, da dietro l'orecchio (di fianco) allo sterno (davanti); in mezzo il pomo d'Adamo e la fossetta
        for (let i = 0; i < p.length; i += 3) { const h = p[i + 1] - c[1], x = p[i], z = p[i + 2] - AZ, l = Math.hypot(x, z); if (h > -.055 || h < -.185 || l < .02) continue; const ang = Math.abs(Math.atan2(x, z)), t = (h + .185) / .130, dove = .20 + 1.45 * t ** 1.15, entro = liscio(-.185, -.165, h) * liscio(-.058, -.085, h), davanti = 1 - liscio(.055, .075, z + .5 * (h + .10))
          const corda = Math.exp(-(((ang - dove) * l / .0075) ** 2)) - .45 * Math.exp(-(((ang - dove + .30) * l / .010) ** 2)), pomo = uomo ? Math.exp(-((x / .0085) ** 2) - (((h + .128) / .011) ** 2)) : 0, d = entro * (.0030 * tira * corda * Math.max(davanti, ang > .5 ? 1 : 0) + .0042 * pomo * davanti)
          if (Math.abs(d) < 5e-5) continue; p[i] += x / l * d; p[i + 2] += z / l * d; mossa[i / 3] = 1 }
        rifaiNormali(m.geometry, m.userData.idx[0], mossa) } }
  }
  /** Il girocollo di un maglione scende davanti, sotto le clavicole, e resta su dietro. Torna la funzione che abbassa la stoffa (la maglia vera), scivolando lungo il petto. punti: la stoffa com'è cucita. */
  scolla(punti, maglione = true) {
    const giu = maglione ? .034 : this.cede, dietro = maglione ? .003 : .010 // il colletto di una giacca davanti sale lungo la gola, senza arrivare al mento
    const c = this.J.base, AZ = c[2] - .072, NA = 48, HT = 24, Y = new Float32Array(NA), F = new Float32Array(NA * HT), n = new Float32Array(NA * HT), spic = (x, z) => ((Math.atan2(x, z - AZ) / 6.28318 + .5) * NA + NA) % NA, basso = c[1] + GIU - .36, V_ = (v, a) => v[((Math.floor(a) % NA) + NA) % NA] * (1 - a + Math.floor(a)) + v[((Math.floor(a) + 1) % NA + NA) % NA] * (a - Math.floor(a))
    for (let i = 0; i < punti.length; i += 3) { const x = punti[i], y = punti[i + 1], z = punti[i + 2], l = Math.hypot(x, z - AZ); if (y < basso || l > .19) continue; const a = Math.floor(spic(x, z)), h = Math.min(HT - 1, Math.floor((y - basso) * 100)); Y[a] = Math.max(Y[a], y); F[a * HT + h] += l; n[a * HT + h]++ }
    for (let k = 0; k < F.length; k++) if (n[k]) F[k] /= n[k]; for (let g = 0; g < HT + NA / 2; g++) { const b = F.slice(); for (let a = 0; a < NA; a++) for (let h = 0; h < HT; h++) if (!b[a * HT + h]) F[a * HT + h] = Math.max(h ? b[a * HT + h - 1] : 0, b[(a + 1) % NA * HT + h], b[(a + NA - 1) % NA * HT + h]) }
    for (let g = 0; g < 5; g++) { const b = F.slice(), q = Y.slice(); for (let a = 0; a < NA; a++) { Y[a] = Math.max(q[a], (q[(a + 1) % NA] + q[(a + NA - 1) % NA]) / 2); for (let h = 0; h < HT; h++) F[a * HT + h] = (b[(a + 1) % NA * HT + h] + b[(a + NA - 1) % NA * HT + h] + b[a * HT + Math.max(0, h - 1)] + b[a * HT + Math.min(HT - 1, h + 1)] + 2 * b[a * HT + h]) / 6 } }
    const raggio = (u, y) => { const h = Math.max(0, Math.min(HT - 1.001, (y - basso) * 100 - .5)), i = Math.floor(h), t = h - i, e = (k) => { const a = u - .5, j = Math.floor(a), w = a - j; return F[((j % NA) + NA) % NA * HT + k] * (1 - w) + F[(((j + 1) % NA) + NA) % NA * HT + k] * w }; return e(i) * (1 - t) + e(i + 1) * t }
    // quanto è largo il collo vero, per spicchio e per centimetro: il colletto di una giacca gli sta attorno, un dito più in là
    const K_ = new Float32Array(NA * HT); if (!maglione) { const A = this.maglie.find((m) => m.name === 'pelle').geometry.attributes.position.array; for (let i = 0; i < A.length; i += 3) { const h = Math.floor((A[i + 1] - basso) * 100); if (h < 0 || h >= HT) continue; const a = Math.floor(spic(A[i], A[i + 2])), l = Math.hypot(A[i], A[i + 2] - AZ); K_[a * HT + h] = Math.max(K_[a * HT + h], l) }
      for (let g = 0; g < 8; g++) { const b = K_.slice(); for (let a = 0; a < NA; a++) for (let h = 0; h < HT; h++) if (!b[a * HT + h]) K_[a * HT + h] = Math.max(b[(a + 1) % NA * HT + h], b[(a + NA - 1) % NA * HT + h]) } for (let g = 0; g < 4; g++) { const b = K_.slice(); for (let a = 0; a < NA; a++) for (let h = 0; h < HT; h++) K_[a * HT + h] = (b[(a + 1) % NA * HT + h] + 2 * b[a * HT + h] + b[(a + NA - 1) % NA * HT + h]) / 4 } }
    // il colletto si apriva a imbuto perché si stringeva di una misura sola: ora ogni altezza segue il collo che ha dietro, mezzo centimetro più in là, un dito davanti dove passa il mento
    // sul davanti conta anche quello che sta un dito più su: girando la testa la mandibola scende nel colletto
    if (!maglione) { const b = K_.slice(); for (let a = 0; a < NA; a++) if (Math.cos((a + .5) / NA * 6.28318 - Math.PI) > .1) for (let h = 0; h < HT; h++) for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) K_[a * HT + h] = Math.max(K_[a * HT + h], b[(a + i + NA) % NA * HT + Math.min(HT - 1, Math.max(0, h + j))] - .0015 * Math.abs(i)) }
    const STR = new Float32Array(NA * HT).fill(1); if (!maglione) { for (let a = 0; a < NA; a++) for (let h = 0; h < HT; h++) { const k = K_[a * HT + h], R_ = raggio(a + .5, basso + (h + .5) / 100); if (k && R_ > .02) STR[a * HT + h] = Math.max(.46, Math.min(1, (k + .005 + .007 * Math.max(0, Math.cos((a + .5) / NA * 6.28318 - Math.PI))) / R_)) } for (let g = 0; g < 8; g++) { const b = STR.slice(); for (let a = 0; a < NA; a++) for (let h = 0; h < HT; h++) STR[a * HT + h] = (b[(a + 1) % NA * HT + h] + b[(a + NA - 1) % NA * HT + h] + 2 * b[a * HT + h] + b[a * HT + Math.max(0, h - 1)] + b[a * HT + Math.min(HT - 1, h + 1)]) / 6 } }
    const stringe = (u, y) => { const a = u - .5 + NA, h = Math.max(0, Math.min(HT - 1.001, (y - basso) * 100 - .5)), i = Math.floor(a), k = Math.floor(h), p = a - i, q = h - k, e = (x, z) => STR[x % NA * HT + z]; return (e(i, k) * (1 - p) + e(i + 1, k) * p) * (1 - q) + (e(i, k + 1) * (1 - p) + e(i + 1, k + 1) * p) * q }; this.stretta = STR
    return (p, o) => { const x = p[o], y = p[o + 1], z = p[o + 2] - AZ, l = Math.hypot(x, z) || 1e-6; if (y < basso || l > .19) return; const u = spic(x, z + AZ), davanti = (1 + z / l) / 2, d = dietro + giu * davanti ** 1.4, t = liscio(V_(Y, u - .5) - .095, V_(Y, u - .5) - .004, y); if (t <= 0) return; const y1 = y - d * t, l1 = l + raggio(u, y1) - raggio(u, y); p[o] = x * l1 / l; p[o + 1] = y1; p[o + 2] = AZ + z * l1 / l; if (!maglione) { const k = 1 + (stringe(u, y1) - 1) * liscio(V_(Y, u - .5) - .075, V_(Y, u - .5) - .012, y); p[o] *= k; p[o + 2] = AZ + (p[o + 2] - AZ) * k } /* il colletto di una giacca stava largo come una tazza: si stringe attorno al collo */ }
  }
  /** Dove passa l'orlo: raggio in cima (R), raggio due dita sotto (R2) e altezza (Y) per ogni spicchio, lisciati. */
  anello(P, punti, bordo, spic, AZ, NA) {
    const R = new Float32Array(NA), n = new Float32Array(NA), R2 = new Float32Array(NA), Y = bordo.slice(); for (const i of P) { const x = punti[i], y = punti[i + 1], z = punti[i + 2], a = Math.floor(spic(x, z)), l = Math.hypot(x, z - AZ); if (l > .17) continue; if (y > bordo[a] - .014) { R[a] += l; n[a]++ } if (y > bordo[a] - .034 && y < bordo[a] - .010) R2[a] = Math.max(R2[a], l) } for (let i = 0; i < NA; i++) R[i] = n[i] ? R[i] / n[i] : 0
    for (const a of [R, R2]) for (let g = 0; g < NA; g++) { const b = a.slice(); for (let i = 0; i < NA; i++) if (!b[i]) a[i] = Math.max(b[(i + 1) % NA], b[(i + NA - 1) % NA]) } for (const a of [R, R2, Y]) for (let g = 0; g < 10; g++) { const b = a.slice(); for (let i = 0; i < NA; i++) a[i] = (b[(i + NA - 1) % NA] + 2 * b[i] + b[(i + 1) % NA]) / 4 } for (let i = 0; i < NA; i++) R2[i] = Math.min(R[i] + .011, Math.max(R2[i], R[i])); return { R, R2, Y }
  }
  /** Il girocollo a coste dei maglioni: un bordo doppio di maglia che copre l'orlo tagliato e si muove con lui. */
  colletto(colore, { R, R2, Y }, pesi, giro, AZ, NA) {
    const PR = [[-.0075, -.020], [-.0070, -.004], [-.0050, .0055], [-.0010, .0090], [.0032, .0070], [.0052, .0005], [.0056, -.008], [.0044, -.0165], [-.0030, -.0215]], nu = 416, nv = PR.length, v = (nu + 1) * nv, p = new Float32Array(v * 3), c = new Float32Array(v * 3), I = new Uint8Array(v * 4), W = new Float32Array(v * 4), K1 = []
    for (let i = 0; i <= nu; i++) { const u = (i % nu) / nu * NA, a = (u / NA - .5) * 6.28318, r = giro(R, u + NA - .5), r2 = giro(R2, u + NA - .5), y = giro(Y, u + NA - .5), x0 = Math.sin(a) * r, z0 = AZ + Math.cos(a) * r, j = this.pesoStoffa(x0, y - .008, z0), costa = .5 + .5 * Math.cos((i % nu) / 4 * 6.28318), q = j < 0 ? [0, 1, 2, 3] : [0, 1, 2, 3, 4].sort((a, b) => pesi[j * 5 + b] - pesi[j * 5 + a]).slice(0, 4)
      for (let k = 0; k < nv; k++) { const [dr, dy] = PR[k], sotto = dr > 0 ? liscio(0, -.018, dy) : 0, l = r + (r2 - r) * sotto + dr + (dr > -.006 ? .0011 * (costa - .5) * (k > 6 ? .25 : 1) : 0), o = i * nv + k; p[o * 3] = Math.sin(a) * l; p[o * 3 + 1] = y + dy; p[o * 3 + 2] = AZ + Math.cos(a) * l; const e = (.46 + .54 * costa) * (k < 2 ? .5 : 1); c[o * 3] = c[o * 3 + 1] = c[o * 3 + 2] = e; q.forEach((b, h) => { I[o * 4 + h] = b; W[o * 4 + h] = j < 0 ? +(h === 0) : pesi[j * 5 + b] }) } }
    const giri = (s) => { const T = []; for (let i = 0; i < nu; i += s) for (let k = 0; k + 1 < nv; k++) { const a = i * nv + k, b = (i + s) * nv + k; T.push(a, a + 1, b, b, a + 1, b + 1) } return new THREE.BufferAttribute(new Uint16Array(T), 1) }; void K1
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.setIndex(giri(1)); g.computeVertexNormals(); { const N = g.attributes.normal; for (let k = 0; k < nv; k++) { const a = k, b = nu * nv + k, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l) } }
    const m = new THREE.SkinnedMesh(g, this.mColletto = new THREE.MeshStandardMaterial({ color: colore, roughness: .92, vertexColors: true, side: THREE.DoubleSide })); m.material.name = 'colletto'; m.name = 'colletto'; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.finito = true; m.userData.idx = [g.index, giri(4), giri(8)]; g.setIndex(m.userData.idx[Math.max(0, this.L)]); m.bind(this.scheletro, new THREE.Matrix4()); this.gruppo.add(m); this.maglie.push(m)
  }
  /** I pesi delle mosse per nome, 0..1. Quelli che mancano vanno a zero. */
  viso(p) { const w = this.w; w.fill(0); for (const n in p) if (n in this.mosse) w[this.mosse[n]] = p[n]; if (w[this.mosse.chiudi] < 0) w[this.mosse.chiudi] *= Math.min(1, Math.max(.1, (1.15 - this.J.palpebre) / .32)) /* chi ha già gli occhi grandi non li spalanca */; w[this.mosse.chiudi] = w[this.mosse.chiudi] * this.J.palpebre - (this.sveglio ?? 0) * (1 - lim(w[this.mosse.chiudi] / .6)) /* chi ha gli occhi stretti di suo li tiene più aperti; quando batte le palpebre si chiudono come a tutti */ }
  /** Gradi: x verso la sua sinistra, y in su. */
  guarda(x, y) { this.sguardo[0] = x; this.sguardo[1] = y }
  /** P: la Posa (persone-ossa.js) dopo avanti(); K: persone-corpo.js. Il gruppo sta dove sta la maglia del corpo, con la sua stessa scala. */
  segui(P, K) {
    for (let i = 0; i < 5; i++) { const o = K.INDICE[this.ossa[i].name], r = K.RIPOSO[o]; this.osso(i, P, o, r) }
    const T = this.ossa[2].matrix, [x, y] = this.sguardo; for (const l of [0, 1]) { const c = this.J.centri[l]; A.makeRotationFromEuler(E1.set(-y * RAD, x * RAD, 0, 'YXZ')); B.makeTranslation(-c[0], -c[1], -c[2]); this.ossa[5 + l].matrix.makeTranslation(c[0], c[1], c[2]).multiply(A).multiply(B).premultiply(T); this.ossa[5 + l].matrixWorldNeedsUpdate = true }
  }
  osso(i, P, o, r) { const k = P.scala; Q.fromArray(P.R, o * 4); this.ossa[i].matrix.compose(V.set(P.P[o * 3] * k, P.P[o * 3 + 1] * k, P.P[o * 3 + 2] * k), Q, U.setScalar(k)).multiply(B.makeTranslation(-r[0], -r[1], -r[2])); this.ossa[i].matrixWorldNeedsUpdate = true }
  /** Un cappello sopra i capelli. punti: i suoi, nello spazio a riposo della testa. Sotto il bordo i capelli si schiacciano sul capo, sopra rientrano nella cute. Torna di quanto va allargato perché la testa ci stia. */
  calza(punti) {
    this.sciolti = this.maglie.filter((m) => m.name === 'capelli').map((m) => m.geometry.attributes.position.array.slice()) // com'erano senza cappello: li tiene chi aspetta che il cappello sia sulla scheda
    const c = this.J.base, N = 48, H = 24, P = this.maglie[0].geometry.attributes.position.array, capo = new Float32Array(N * H), dentro = new Float32Array(N * H).fill(9), orlo = new Float32Array(N).fill(9)
    const via = (x, y, z) => { X = x - c[0]; Y = y - c[1]; Z = z - c[2]; R = Math.hypot(X, Y, Z) || 1e-6; I = Math.floor((Math.atan2(X, Z) / 6.28318 + .5) * N) % N; J = Math.min(H - 1, Math.floor(Math.acos(Math.max(-1, Math.min(1, Y / R))) / Math.PI * H)); return I * H + J }; let X, Y, Z, R, I, J
    for (let i = 0; i < P.length; i += 3) { const k = via(P[i], P[i + 1], P[i + 2]); capo[k] = Math.max(capo[k], R) }
    for (let giro = 0; giro < 4; giro++) for (let i = 0; i < N; i++) for (let j = 0; j < H; j++) if (!capo[i * H + j]) capo[i * H + j] = Math.max(capo[(i + 1) % N * H + j], capo[(i + N - 1) % N * H + j], j ? capo[i * H + j - 1] : 0, j < H - 1 ? capo[i * H + j + 1] : 0)
    for (let i = 0; i < punti.length; i += 3) { const k = via(punti[i], punti[i + 1], punti[i + 2]); dentro[k] = Math.min(dentro[k], R); if (Math.hypot(X, Z) > .055) orlo[I] = Math.min(orlo[I], punti[i + 1]) }
    for (let i = 0; i < N; i++) { orlo[i] = Math.max(orlo[i], c[1] - .03); if (orlo[i] > 8) orlo[i] = c[1] + .06 } const bordo = orlo.map((y, i) => (orlo[(i + N - 1) % N] + 2 * y + orlo[(i + 1) % N]) / 4), stretti = []
    for (let i = 0; i < N * H; i++) if (dentro[i] < 9 && capo[i] && i % H < H * .42) stretti.push((capo[i] + .002) / dentro[i]); stretti.sort((a, b) => a - b); const largo = Math.min(1.14, Math.max(1, stretti[Math.floor(stretti.length * .93)] ?? 1))
    // coi paraorecchie l'orecchio si schiaccia sotto la lana, se no la buca
    { let sotto = 0; for (let i = 0; i < punti.length; i += 3) if (punti[i + 1] < c[1] - .035 && Math.abs(punti[i] - c[0]) > .05) sotto++
      if (sotto > 40) { const A = this.maglie[0].geometry.attributes.position; let mossi = 0; for (let i = 0; i < P.length; i += 3) { const k = via(P[i], P[i + 1], P[i + 2]), max = Math.min(dentro[k], dentro[k + (J < H - 1 ? 1 : 0)], dentro[k - (J ? 1 : 0)]) - .005; if (Math.abs(X) < .055 || max > 8 || R <= max || Y > .03 || Y < -.085 || Z > .005 || Z < -.080) continue; /* solo l'orecchio: guancia e nuca restano */ const f = Math.max(.074, max) / R; if (f >= 1) continue; P[i] = c[0] + X * f; P[i + 1] = c[1] + Y * f; P[i + 2] = c[2] + Z * f; mossi++ } if (mossi) A.needsUpdate = true; this.orecchieSotto = mossi } }
    const cute = (x, y, z) => { via(x, y, z); const u = (Math.atan2(X, Z) / 6.28318 + .5) * N - .5 + N, v = Math.max(0, Math.min(H - 1.001, Math.acos(Math.max(-1, Math.min(1, Y / R))) / Math.PI * H - .5)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, e = (p, q) => capo[p % N * H + q]; return (e(i, j) * (1 - a) + e(i + 1, j) * a) * (1 - b) + (e(i, j + 1) * (1 - a) + e(i + 1, j + 1) * a) * b }
    const pende = (p, s, n) => { let giu = 9, fronte = 0; for (let j = 0; j < n; j++) { const o = (s + j) * 3; via(p[o], p[o + 1], p[o + 2]); const d = p[o + 1] - bordo[I]; if (d < giu) { giu = d; fronte = Z / (Math.hypot(X, Z) || 1) } } return [giu, fronte] }
    // taglio corto: dal berretto spunterebbero tre o quattro trattini, e la fronte resta libera. Da 24 mm in su è una frangia e si vede
    const lung = []; { const m = this.maglie.find((x) => x.name === 'capelli'); if (m) { const p = m.geometry.attributes.position.array, n = m.userData.nodi * 6; for (let o = 0; o < p.length; o += n) lung.push(Math.hypot(p[o + n - 6] - p[o], p[o + n - 5] - p[o + 1], p[o + n - 4] - p[o + 2])) } } this.taglio = lung.sort((a, b) => a - b)[lung.length >> 1] ?? 0; const pulita = this.taglio < .024 ? .066 : .014
    for (const m of this.maglie) if (m.name === 'capelli') { const A = m.geometry.attributes.position, p = A.array, n = m.userData.nodi * 2; for (let s = 0; s < p.length / 3; s += n) {
      // una ciocca che dal cappello spunta appena, sulla fronte, resta un trattino: meglio che stia tutta sotto
      const [giu, fronte] = pende(p, s, n), via_ = giu > -.004 - (pulita > .02 ? pulita * liscio(.58, .84, fronte) /* solo la fronte: sulle tempie il taglio corto si vede, se no resta la cute dipinta */ : pulita * liscio(.25, .6, fronte))
      for (let j = 0; j < n; j++) { const i = (s + j) * 3, y = p[i + 1]; if (y < c[1] - .10 && !via_) continue; const r = cute(p[i], y, p[i + 2]), su = y - bordo[I]; if (su < -.07 && !via_) continue; const vuole = via_ ? r - .012 : su > .004 ? r - .006 : Math.min(R, r + .004), t = via_ ? 1 : liscio(-.07, -.008, su), n_ = R + (vuole - R) * t; p[i] = c[0] + X / R * n_; p[i + 1] = c[1] + Y / R * n_; p[i + 2] = c[2] + Z / R * n_ } } A.needsUpdate = true }
    return largo
  }
  /** I capelli lunghi stanno sopra la giacca. punti e normali: la stoffa, nello spazio a riposo. Prima si allargano quanto il colletto, poi scendono appoggiati sulle spalle. */
  appoggia(punti, normali, pesi = null, orlata = null) {
    const c = [this.J.base[0], this.J.base[1] + GIU, this.J.base[2]] /* le misure della stoffa: quella non è scesa */, NA = 48, col = new Float32Array(NA), orlo = new Float32Array(NA), an = (x, z) => ((Math.atan2(x, z) / 6.28318 + .5) * NA + NA) % NA, giro = (a, x) => { const i = Math.floor(x) % NA, t = x - Math.floor(x); return a[i] * (1 - t) + a[(i + 1) % NA] * t }
    const su = c[1] - .30, B = { x: 0, y: c[1] - .52, z: c[2] - .03 }, HA = 64, HB = 40, env = new Float32Array(HA * HB), P = []
    for (let i = 0; i < punti.length; i += 3) { const x = punti[i], y = punti[i + 1], z = punti[i + 2]; if (y < c[1] - .62 || Math.abs(x) > .30) continue; P.push(i); const r = Math.hypot(x, z - c[2]); if (y > su && r < .16 && normali[i] * x + normali[i + 2] * (z - c[2]) > 0) { const a = Math.floor(an(x, z - c[2])) % NA; orlo[a] = Math.max(orlo[a], y) } }
    const pieni = orlo.filter((y) => y > 0); if (pieni.length < NA / 3) return 0; const medio = pieni.reduce((a, b) => a + b) / pieni.length; for (let i = 0; i < NA; i++) if (!orlo[i]) orlo[i] = medio
    { const b = orlo.slice(); for (let i = 0; i < NA; i++) for (let k = -4; k <= 4; k++) orlo[i] = Math.max(orlo[i], b[(i + k + NA) % NA] - .0008 * Math.abs(k)) } // davanti il collo è vicino all'asse e ogni spicchio ha pochi punti: chi ha pescato solo stoffa del petto prende il bordo dai vicini, se no la pelle esce a dentini
    for (const i of P) { const x = punti[i], y = punti[i + 1], z = punti[i + 2] - c[2], a = Math.floor(an(x, z)) % NA; if (y > orlo[a] - .035 && Math.hypot(x, z) < .17) col[a] = Math.max(col[a], Math.hypot(x, z)) }
    const cm = Math.max(...col); for (let g = 0; g < NA / 2; g++) { const b = col.slice(); for (let i = 0; i < NA; i++) if (!b[i]) col[i] = Math.max(b[(i + 1) % NA], b[(i + NA - 1) % NA]) } for (let i = 0; i < NA; i++) if (!col[i]) col[i] = cm; const morbido = (a) => { const b = a.slice(); for (let i = 0; i < NA; i++) a[i] = Math.max(b[i], (b[(i + NA - 1) % NA] + b[i] + b[(i + 1) % NA]) / 3) }; morbido(col); morbido(col)
    // la giacca vista dal petto: per ogni direzione, fin dove arriva la stoffa
    let U_, V_, R; const dir = (x, y, z) => { x -= B.x; y -= B.y; z -= B.z; R = Math.hypot(x, y, z) || 1e-6; U_ = (Math.atan2(x, z) / 6.28318 + .5) * HA; V_ = Math.acos(Math.max(-1, Math.min(1, y / R))) / Math.PI * HB }
    for (const i of P) { dir(punti[i], punti[i + 1], punti[i + 2]); const k = Math.floor(U_) % HA * HB + Math.min(HB - 1, Math.floor(V_)); env[k] = Math.max(env[k], R) }
    for (let g = 0; g < 3; g++) { const b = env.slice(); for (let i = 0; i < HA; i++) for (let j = 0; j < HB; j++) if (!b[i * HB + j]) env[i * HB + j] = Math.max(b[(i + 1) % HA * HB + j], b[(i + HA - 1) % HA * HB + j], j ? b[i * HB + j - 1] : 0, j < HB - 1 ? b[i * HB + j + 1] : 0) }
    const stoffa = (x, y, z) => { dir(x, y, z); const u = U_ - .5 + HA, v = Math.max(0, Math.min(HB - 1.001, V_ - .5)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, e = (p, q) => env[p % HA * HB + q]; return (e(i, j) * (1 - a) + e(i + 1, j) * a) * (1 - b) + (e(i, j + 1) * (1 - a) + e(i + 1, j + 1) * a) * b }
    // il tubo del colletto, attorno al suo asse vero (la testa sta più avanti del collo): per ogni spicchio e ogni centimetro, la stoffa più stretta
    const AZ = c[2] - .072, HT = 20, basso_ = c[1] - .36, tubo = new Float32Array(NA * HT).fill(9), bordo = new Float32Array(NA), spic = (x, z) => ((Math.atan2(x, z - AZ) / 6.28318 + .5) * NA + NA) % NA
    for (const i of P) { const x = punti[i], y = punti[i + 1], z = punti[i + 2], l = Math.hypot(x, z - AZ), h = Math.floor((y - basso_) * 100); if (h < 0 || h >= HT || l > .16 || normali[i] * x + normali[i + 2] * (z - AZ) <= 0) continue; const a = Math.floor(spic(x, z)); tubo[a * HT + h] = Math.min(tubo[a * HT + h], l); bordo[a] = Math.max(bordo[a], y) }
    { const b = bordo.slice(); for (let i = 0; i < NA; i++) for (let k = -2; k <= 2; k++) bordo[i] = Math.max(bordo[i], b[(i + k + NA) % NA] - .001 * Math.abs(k)); const q = tubo.slice(); for (let i = 0; i < NA; i++) for (let h = 0; h < HT; h++) for (let k = -2; k <= 2; k++) for (const g of [-1, 0, 1]) if (h + g >= 0 && h + g < HT) tubo[i * HT + h] = Math.min(tubo[i * HT + h], q[(i + k + NA) % NA * HT + h + g]) }
    for (let g = 0; g < 2; g++) { const q = tubo.slice(); for (let i = 0; i < NA; i++) for (let h = 0; h < HT; h++) if (q[i * HT + h] < 9) { let t = 0, n = 0; for (const k of [-1, 0, 1]) { const v = q[(i + k + NA) % NA * HT + h]; if (v < 9) { t += v; n++ } } tubo[i * HT + h] = t / n } }
    const stretto = (u, y) => { const a = u + NA - .5, h = (y - basso_) * 100 - .5, i = Math.floor(a), j = Math.floor(h); let t = 0, n = 0; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const H_ = j + q; if (H_ < 0 || H_ >= HT) continue; const v = tubo[(i + p) % NA * HT + H_], w = (p ? a - i : 1 - a + i) * (q ? h - j : 1 - h + j); if (v < 9 && w > 0) { t += v * w; n += w } } return n > .02 ? t / n : 9 } // sfumato fra gli spicchi: a scatti, dietro il collo la pelle usciva a dentini
    const anello = this.anello(P, punti, bordo, spic, AZ, NA) // anche nel colletto delle giacche la pelle entra dritta: allargandosi verso le spalle tagliava la fodera a dentini
    // la pelle coperta sta sotto la stoffa: il colletto e le spalle non si bucano
    for (const m of this.maglie) if (m.name === 'pelle') { const A = m.geometry.attributes.position, p = A.array; for (let i = 0; i < p.length; i += 3) { let x = p[i], y = p[i + 1], z = p[i + 2], nel = false; { const u = spic(x, z), o = giro(bordo, u + NA - .5), l = Math.hypot(x, z - AZ) || 1e-6, m = stretto(u, y); nel = m < 9; if (y < o + .012 && m < 9 && l > m - .006) { const k = 1 + ((m - .006) / l - 1) * liscio(o + .012, o + .001, y); p[i] = x *= k; p[i + 2] = z = AZ + (z - AZ) * k } } const u = an(x, z - c[2]), b_ = giro(bordo, spic(x, z) + NA - .5), o = b_ > 0 ? Math.min(giro(orlo, u), b_ + .004) : giro(orlo, u) /* la gola sta proprio sull'asse della testa: lì lo spicchio è a caso, e prenderebbe l'orlo di dietro */; if (y > o - .004) continue; const t = liscio(o - .004, o - .030, y), r = Math.hypot(x, z - c[2]) || 1e-6, ce = giro(col, u) - .016; if (!nel && r > ce && y > o - .05) { const k = 1 + (ce / r - 1) * t; x *= k; z = c[2] + (z - c[2]) * k } const e = stoffa(x, y, z) * (.86 - .26 * liscio(o - .05, o - .11, y)); if (R > e) { const k = 1 + (e / R - 1) * liscio(o - .008, o - .03, y); x = B.x + (x - B.x) * k; y = B.y + (y - B.y) * k; z = B.z + (z - B.z) * k } p[i] = x; p[i + 1] = y; p[i + 2] = z } A.needsUpdate = true }
    if (anello) for (const m of this.maglie) if (m.name === 'pelle') { // il girocollo cinge il collo tutto intorno: la pelle ci entra dentro e scende, non gli passa mai sopra
      const A = m.geometry.attributes.position, p = A.array, mossa = new Uint8Array(A.count); for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2] - AZ, u = spic(x, z + AZ) + NA - .5, o = giro(anello.Y, u); if (y > o + (orlata ? .085 : .040)) continue; const l = Math.hypot(x, z) || 1e-6, t = orlata ? liscio(o + .085, o + .022, y) : liscio(o + .040, o + .006, y) * (1 - liscio(.025, .065, z)) /* giacche: solo nuca e lati, la mandibola non si tocca */; if (!t) continue; const max = giro(anello.R, u) - (orlata ? .008 : .010), e = l - (max - .018); if (e <= 0) continue; const l1 = l + (max - .018 + .018 * (1 - Math.exp(-e / .018)) - l) * t; mossa[i / 3] = 1; p[i] = x * l1 / l; p[i + 2] = AZ + z * l1 / l; p[i + 1] = y - Math.min(.022, Math.max(0, l - max) * .45) * t } A.needsUpdate = true; rifaiNormali(m.geometry, m.userData.idx[0], mossa) }
    if (pesi) { // sotto l'orlo la pelle si muove con la stoffa che la copre, non col collo: se no, girando le spalle, ne esce un lembo
      const L = P.filter((i) => { const x = punti[i], y = punti[i + 1], z = punti[i + 2], u = spic(x, z); return y > giro(bordo, u + NA - .5) - .16 }), G = new Map(), k3 = (x, y, z) => Math.floor(x * 40) * 10007 + Math.floor(y * 40) * 101 + Math.floor(z * 40), w = new Float32Array(5); for (const i of L) { const k = k3(punti[i], punti[i + 1], punti[i + 2]); let e = G.get(k); if (!e) G.set(k, e = []); e.push(i) }
      this.pesoStoffa = (x, y, z) => { let m = 9, j = -1; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) for (const i of G.get(k3(x + a * .025, y + b * .025, z + e * .025)) ?? []) { const d = (punti[i] - x) ** 2 + (punti[i + 1] - y) ** 2 + (punti[i + 2] - z) ** 2; if (d < m) { m = d; j = i / 3 } } return j }
      const media = new Float32Array(5), sfumati = (x, y, z) => { // tutta la stoffa entro due centimetri e mezzo, la vicina di più: col solo punto più vicino il movimento cambiava a scatti e la pelle usciva a dentini dietro il collo
        media.fill(0); let n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) for (const i of G.get(k3(x + a * .025, y + b * .025, z + e * .025)) ?? []) { const d = (punti[i] - x) ** 2 + (punti[i + 1] - y) ** 2 + (punti[i + 2] - z) ** 2, v = Math.max(0, 1 - d / 6.25e-4) ** 2; if (!v) continue; n += v; for (let k = 0; k < 5; k++) media[k] += pesi[i / 3 * 5 + k] * v }
        if (n > 1e-4) { for (let k = 0; k < 5; k++) media[k] /= n; return true } const j = this.pesoStoffa(x, y, z); if (j < 0) return false; for (let k = 0; k < 5; k++) media[k] = pesi[j * 5 + k]; return true }
      for (const m of this.maglie) if (m.name === 'pelle') { const g = m.geometry, p = g.attributes.position.array, I = g.attributes.skinIndex.clone(), W = g.attributes.skinWeight.clone(); for (let i = 0; i < I.count; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], o_ = giro(bordo, spic(x, z) + NA - .5), t = liscio(o_ - .004, o_ - .042, y) /* il passaggio sta tutto sotto l'orlo: sopra, la pelle si piegava a dentini proprio dove si vede */; if (t <= 0) continue; if (!sfumati(x, y, z)) continue; w.fill(0); for (let k = 0; k < 4; k++) { const o = I.getComponent(i, k); if (o < 5) w[o] += W.getComponent(i, k) * (1 - t) } for (let k = 0; k < 5; k++) w[k] += media[k] * t; const q = [0, 1, 2, 3, 4].sort((a, b) => w[b] - w[a]).slice(0, 4), s = q.reduce((a, k) => a + w[k], 0) || 1; q.forEach((o, k) => { I.setComponent(i, k, o); W.setComponent(i, k, w[o] / s) }) } g.setAttribute('skinIndex', I); g.setAttribute('skinWeight', W) }
    }
    if (orlata && pesi) this.colletto(orlata, anello, pesi, giro, AZ, NA)
    // la barba lunga si posa sull'orlo del colletto e scivola in avanti: né dentro, né larga come i capelli
    for (const m of this.maglie) if (m.name === 'barba' && m.userData.pelo) { const A = m.geometry.attributes.position, p = A.array, n = m.userData.nodi; let toccati = 0
      for (let i = 0; i < p.length; i += 6) { if (!(i / 6 % n)) continue; let x = p[i], y = p[i + 1], z = p[i + 2]; const u = spic(x, z), o = giro(bordo, u + NA - .5) + .003, h = Math.floor((y - basso_) * 100), l = Math.hypot(x, z - AZ), t = h >= 0 && h < HT ? tubo[Math.floor(u) % NA * HT + h] : 9
        if (y < o && t < 9 && l < t + .004) { const giu = Math.min(.05, o - y); y = o + giu * .10; z += Math.min(.012, giu * .45) } else if (y < o) { const e = stoffa(x, y, z) + .003; if (R < e) { const k = 1 + Math.min(.014, e - R) / R; x = B.x + (x - B.x) * k; y = B.y + (y - B.y) * k; z = B.z + (z - B.z) * k } else continue } else continue
        toccati++; for (const q of [i, i + 3]) { p[q] = x; p[q + 1] = y; p[q + 2] = z } } if (toccati) A.needsUpdate = true; this.barbaPosata = toccati }
    let mossi = 0; for (const m of this.maglie) if (m.name === 'capelli') {
      const A = m.geometry.attributes.position, p = A.array, n = m.userData.nodi, D = new Float32Array(n * 3), Q_ = new Float32Array(n * 3)
      for (let s = 0; s < A.count / 2 / n; s++) {
        let basso = 9; for (let j = 0; j < n; j++) { const o = (s * n + j) * 6; for (let k = 0; k < 3; k++) Q_[j * 3 + k] = (p[o + k] + p[o + 3 + k]) / 2; basso = Math.min(basso, Q_[j * 3 + 1]) } if (basso > medio - .045) continue; mossi++ // quelli corti finiscono nel colletto, come i veri
        const alto = .005 + .016 * ((s * .618034) % 1); D.fill(0)
        for (let g = 0; g < 3; g++) {
          for (let j = 1; j < n; j++) { let x = Q_[j * 3] + D[j * 3], y = Q_[j * 3 + 1] + D[j * 3 + 1], z = Q_[j * 3 + 2] + D[j * 3 + 2]; const u = an(x, z - c[2]), o = giro(orlo, u), ce = Math.min(.098, giro(col, u)) + alto, r = Math.hypot(x, z - c[2]) || 1e-6, t = liscio(o + .09, o + .005, y)
            if (t && r < ce) { const k = (r + (ce - r) * t) / r; x *= k; z = c[2] + (z - c[2]) * k } if (y < o + .02) { const e = stoffa(x, y, z) + alto; if (R < e) { const k = e / R; x = B.x + (x - B.x) * k; y = B.y + (y - B.y) * k; z = B.z + (z - B.z) * k } }
            D[j * 3] = x - Q_[j * 3]; D[j * 3 + 1] = y - Q_[j * 3 + 1]; D[j * 3 + 2] = z - Q_[j * 3 + 2] }
          if (g < 2) for (let k = 0; k < 3; k++) { let prima = 0; for (let j = 1; j < n; j++) { const v = D[j * 3 + k]; D[j * 3 + k] = v * .5 + (prima + (j < n - 1 ? D[j * 3 + 3 + k] : v)) * .25; prima = v } }
        }
        for (let j = 0; j < n; j++) for (let l = 0; l < 2; l++) for (let k = 0; k < 3; k++) p[(s * n + j) * 6 + l * 3 + k] += D[j * 3 + k]
      } A.needsUpdate = true
    } return mossi
  }
  /** Se il cappello non si può ancora disegnare, i capelli tornano pieni; quando c'è, di nuovo schiacciati. Senza argomento butta la copia. */
  capo(scoperto) { const L = this.maglie.filter((m) => m.name === 'capelli'); if (scoperto === undefined) { this.sciolti = null; return } if (!this.sciolti || !!this.nudo === scoperto) return; this.nudo = scoperto; L.forEach((m, i) => { const A = m.geometry.attributes.position, ora = A.array.slice(); A.array.set(this.sciolti[i]); this.sciolti[i] = ora; A.needsUpdate = true }) }
  libera() { this.riposa(); this.gruppo.removeFromParent(); for (const m of this.maglie) m.geometry.dispose(); for (const n in this.materiali) this.materiali[n].dispose(); this.scheletro.dispose() }
}
const base2 = (J) => J.base[2], RAD = Math.PI / 180, A = new THREE.Matrix4(), B = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), U = new THREE.Vector3(), E1 = new THREE.Euler()

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), PESI = {}
/** Dai canali di chi parla (volti.js: v, nove numeri; bocca-parla.js: pesi e forma della bocca) alle mosse vere della testa. X: volto-vivo.js, il sorriso da una parte e gli occhi socchiusi. */
export function mosseDa(M, v, pesi, F, X, out = PESI) {
  const chiuse = lim(F?.chiuse ?? 0), voce = lim(F?.voce ?? 0), so = Math.min(1.35, Math.max(0, v[M.sorriso]) * 1.2) /* un «contento» arrivava a mezzo sorriso e da un metro sembrava serio */, ro = lim(v[M.stretta]), apri = Math.max(0, v[M.apri]) * (1 - .94 * chiuse), br = Math.max(0, v[M.broncio]), so2 = v[M.sopracciglia], ira = lim(v[M.rabbia], 0, 1.2), mezzo = X?.mezzo ?? 0, sx = (X?.lato ?? 1) > 0
  // il sorriso è a labbra chiuse; i denti si vedono solo quando ride o quando sorride forte
  const denti = lim((so - .76) / .62) * (1 - .6 * chiuse), dolce = lim(so, 0, 1) * .84 * (1 - .60 * denti) * (1 - .45 * voce)
  const calma = (1 - lim(br * 3)) * (1 - lim(ira * 3)) * (1 - .6 * voce) * (1 - lim(so * 2)) // a riposo: angoli della bocca appena su e occhi aperti, se no sembrano tutti scocciati
  out.sorrisoS = .13 * calma + dolce + (sx ? .7 : .12) * mezzo; out.sorrisoD = .13 * calma + dolce + (sx ? .12 : .7) * mezzo; out.riso = denti * .36 + .05 * so * voce * (1 - chiuse); out.apri = apri * .92 * (1 - .22 * lim(so)) /* chi parla sorridendo tiene la bocca più raccolta */
  out.tonda = ro * lim(apri * 3); out.stretta = ro * (1 - lim(apri * 3)) * .85; out.sigilla = lim(chiuse * .8 + .3 * (pesi?.[1] ?? 0)); out.denti = lim((pesi?.[4] ?? 0) * .7 + .55 * (pesi?.[2] ?? 0)) * (1 - chiuse) * (1 - .5 * lim(so))
  out.triste = lim(br * .8) * (1 - .5 * voce); out.pena = lim((X?.interne ?? 0) * .9 + br * .25) * (1 - lim(ira)) * (1 - .8 * lim(so)) /* chi sorride non ha la fronte in pena */; out.stupore = lim(so2 + .10 * calma + .06 * lim(so), -.2, 1.1); out.ira = ira * .95
  out.chiudi = lim(v[M.palpebre] + (.33 - .25 * lim(so)) * (X?.socchiude ?? 0) - .10 - .06 * calma /* la palpebra di sopra copre appena l'iride: più su, lo sguardo è sbarrato */ - .14 * v[M.guardaY] - .16 * lim(so2) - .15 * lim(so), -.32, 1) /* a stringere gli occhi ci pensa già la mossa del sorriso */
  return out
}
