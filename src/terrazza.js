import { specchioVasca } from './specchio-vasca.js'
import { gestoDJ } from './gesto-dj.js'
import { regiaPiatti } from './regia-piatti.js'
import { banco, bottiglia } from './banco-apres.js'
import { pavimento } from './pedana-festa.js'
import { braciere } from './braciere.js'
import { tinozza } from './tinozza.js'
import { consolle, diffusore as cassa } from './consolle-festa.js'
import { cavallettoSci } from './cavalletto-sci.js'
import { appoggiaAsse, appoggiaBastoncini, QUOTA_TRAVERSA } from './appoggio-rastrelliera.js'
import { sdraio } from './sdraio.js'
import { pelle } from './pelli-panca.js'
// Le terrazze delle feste: assi consumate, neve sporca, tavoli, panche con le pelli, banco di neve, tinozza, braciere, sdraio…
// Ogni rifugio ha la sua: scatenata, di famiglia, da ristorante. Qui si decide anche chi c'è e cosa fa (i gesti stanno in movimenti.js).
import { dalTetto, tavoloCheCrolla, coperta, griglia, spruzza } from './follie.js'
import * as THREE from 'three'
import { Cantiere, materiali, tavolo, ombrellone, sciPiantati, bandiera, botte, legnaia, alberello, lavagna, caso } from './edile.js'
import { tavolato, tovaglia, candela } from './arredi-fini.js'
import { edificio } from './fabbrica.js'
import { Via } from './persone.js'
const PI = Math.PI, C3 = new THREE.Color()
let MM
/** I materiali del cantiere più quelli che servono solo alla festa. */
function legni() {
  if (MM) return MM; const M = materiali(), T = M.T
  return (MM = { ...M, T, ...Object.fromEntries(Object.getOwnPropertyNames(M).map((n) => [n, M[n]])), assi: T('legno', 0xc0a284, { neve: 0, mosso: .2 }), assiB: T('legno', 0xa5876a, { neve: 0, mosso: .2 }), laccato: T('legno', 0xffc04a, { neve: 0, mosso: .08 }), pelle: T('tinta', 0xe6dcc8, { neve: 0, mosso: .06 }), pelleG: T('tinta', 0xa89c8c, { neve: 0 }), tela1: T('tinta', 0xb3202a, { neve: 0 }), tela2: T('tinta', 0xf0ebdd, { neve: 0 }), telaV: T('tinta', 0x2f5a44, { neve: 0 }), nero: T('tinta', 0x15171b, { neve: 0 }), cono: T('tinta', 0x34383f, { neve: 0 }), vetroV: T('tinta', 0x1f4d2a, { neve: 0 }), vetroB: T('tinta', 0x5a3414, { neve: 0 }), salsiccia: T('tinta', 0x7a2f1a, { neve: 0 }), acqua: T('lastra', 0x4f9aa8, { neve: .86 }), cenere: T('tinta', 0x2a2523, { neve: 0 }), quadri: T('tinta', 0xc23a3a, { neve: 0 }), tovaglia: T('tinta', 0xf3eee2, { neve: 0 }), banco: T('neve', 0xffffff) })
}
/** L'acqua della tinozza: verde scura e lucida, increspata dai getti, con la schiuma fine che si raccoglie in chiazze e lungo il legno. Colore e onde scorrono in versi diversi. */
const OSPITI_VASCA = [.5, 2.7, 4.6] // dove siedono, in giro
/** L'acqua sente chi c'è dentro: increspature che partono dal corpo, il filo di luce dove sale sulla pelle e l'ombra sotto. corpi: [x, z] dal centro della vasca. */
function attornoAiCorpi(m, corpi, ora, r, specchio) {
  if (!corpi.length) return; const n = corpi.length, dove = { value: corpi.map(([a, b]) => new THREE.Vector3(a, b, 1)) }
  m.onBeforeCompile = (s) => { s.uniforms.uCorpi = dove; s.uniforms.uOraAcqua = ora; Object.assign(s.uniforms, specchio.u)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vVasca; varying vec3 vOcchio; flat varying vec2 vGira; varying vec4 vSchermo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvVasca = position.xz; vOcchio = (modelMatrix * vec4(position, 1.)).xyz - cameraPosition; vGira = normalize(modelMatrix[0].xz);').replace('#include <project_vertex>', '#include <project_vertex>\nvSchermo = gl_Position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vVasca; varying vec3 vOcchio; flat varying vec2 vGira; varying vec4 vSchermo; uniform sampler2D uSpecchio; uniform float uQuanto; uniform vec2 uFuoco; uniform vec3 uCorpi[${n}]; uniform float uOraAcqua;
vec3 daVasca(vec3 v){ return vec3(vGira.x * v.x - vGira.y * v.z, v.y, vGira.y * v.x + vGira.x * v.z); } // la terrazza è girata: dalla vasca al mondo e ritorno
vec3 aVasca(vec3 v){ return vec3(vGira.x * v.x + vGira.y * v.z, v.y, vGira.x * v.z - vGira.y * v.x); }
vec3 giri(vec2 p){ vec3 g = vec3(0.); for (int i = 0; i < ${n}; i++) { vec2 u = normalize(-uCorpi[i].xy), v = p - uCorpi[i].xy, q = vec2(dot(v, vec2(u.y, -u.x)) / 1.45, dot(v, u)); float d = max(length(q) - .115, 0.), a = exp(-d * 7.5) * uCorpi[i].z, f = d * 105. - uOraAcqua * 5.2 + float(i) * 2.; g.xy += normalize(v + 1e-5) * cos(f) * a * .20; g.z += uCorpi[i].z * (exp(-pow((d - .004) / .016, 2.)) * .14 - .34 * exp(-d * 26.)) + a * .10 * sin(f); } return g; }
// il legno del bordo è un cilindro; chi è a mollo arriva già specchiato da specchio-vasca.js
vec4 specchio(vec3 o, vec3 d){ float q = dot(d.xz, d.xz), b = dot(o.xz, d.xz), t = (-b + sqrt(max(0., b * b - q * (dot(o.xz, o.xz) - ${(r * r).toFixed(4)})))) / max(q, 1e-4), y = t * d.y;
  vec4 c = vec4(mix(vec3(.10, .052, .028), vec3(.30, .19, .10), smoothstep(.10, .12, y)), smoothstep(.20, .17, y));
  return c; }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 gAcqua = giri(vVasca); diffuseColor.rgb *= 1. + gAcqua.z;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + (viewMatrix * vec4(daVasca(vec3(gAcqua.x, 0., gAcqua.y)), 0.)).xyz);')
      .replace('#include <opaque_fragment>', `{ vec3 nA = aVasca((vec4(normal, 0.) * viewMatrix).xyz), dA = reflect(normalize(aVasca(vOcchio)), normalize(vec3(nA.x * .55, nA.y, nA.z * .55))); dA.y = max(dA.y, .02);
        vec4 sp = specchio(vec3(vVasca.x, 0., vVasca.y), dA); if (uQuanto > .0) { vec2 onda = clamp(normal.xy - (viewMatrix * vec4(0., 1., 0., 0.)).xy, -.35, .35); vec4 g = texture2D(uSpecchio, vSchermo.xy / vSchermo.w * .5 + .5 + onda * uFuoco * .16 / max(vViewPosition.z, .3)) * uQuanto; sp = vec4(mix(sp.rgb, g.rgb / max(g.a, .001), g.a), max(sp.a, g.a)); } float fr = .04 + .96 * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 5.);
        vec3 lume = (reflectedLight.indirectDiffuse + reflectedLight.directDiffuse * .6) / max(diffuseColor.rgb, vec3(.03)); outgoingLight = mix(outgoingLight, sp.rgb * lume, sp.a * clamp(fr * 2.6 + .10, 0., .72)); }
      #include <opaque_fragment>`) }
  m.customProgramCacheKey = () => 'vasca' + n; return dove.value
}
function acquaCalda(x, z, r) {
  const corpi = OSPITI_VASCA.map((a) => [Math.sin(a) * .68, Math.cos(a) * .68])
  const N = 256, tela = (f) => { const c = document.createElement('canvas'); c.width = c.height = N; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t }, G = 2 * PI / N
  const onda = tela((q) => { const I = q.createImageData(N, N), W = Array.from({ length: 14 }, (_, k) => [Math.round((caso(k * 3.1) - .5) * (6 + k * 1.5)), Math.round((caso(k * 7.3) - .5) * (6 + k * 1.5)), caso(k) * 6.3, 1 / (1 + k * .16)]), seni = W.map(([, , f, p]) => Float64Array.from({ length: N }, (_, n) => p * Math.sin(n * G + f))) /* gli angoli si ripetono ogni N: un seno per passo, non uno per punto e per onda */; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let v = 0; for (let k = 0; k < W.length; k++) v += seni[k][W[k][0] * i + W[k][1] * j & N - 1]; const k = 128 + v * 17, o = (j * N + i) * 4; I.data[o] = I.data[o + 1] = I.data[o + 2] = k; I.data[o + 3] = 255 } q.putImageData(I, 0, 0) })
  const t = tela((q) => { q.fillStyle = '#2c666d'; q.fillRect(0, 0, N, N); const punto = (a, b, s, f) => { q.fillStyle = f; for (const i of [-N, 0, N]) for (const j of [-N, 0, N]) { if (a + i < -9 || a + i > N + 9 || b + j < -9 || b + j > N + 9) continue; q.beginPath(); q.arc(a + i, b + j, s, 0, 7); q.fill() } }
    for (let k = 0; k < 26; k++) { const a = caso(k * 3.1) * N, b = caso(k * 7.7) * N, R = 10 + 26 * caso(k * 1.9), g = caso(k * 5) * 3; for (let n = 0; n < 150; n++) { const s = caso(k * 91 + n * 1.7), w = caso(k * 53 + n * 2.9) * 6.3, d = R * s ** .7; punto(a + Math.cos(w) * d * (1 + .6 * Math.sin(g)), b + Math.sin(w) * d * (1 + .6 * Math.cos(g)), .35 + 1.15 * caso(n * 3.7 + k) ** 4, `rgba(226,244,244,${.16 + .42 * (1 - s) * caso(n + k)})`) } } }); t.colorSpace = THREE.SRGBColorSpace
  // dischi concentrici: l'onda muove davvero la superficie, il bordo resta fermo contro il legno
  const g = new THREE.RingGeometry(.001, r - .02, 40, 9).rotateX(-PI / 2), P = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(P.count * 3), bordo = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getZ(i), q = Math.hypot(a, b) / (r - .02), s = q > .97 ? 1.5 : 1.02 - .22 * q; uv.setXY(i, a * .9, b * .9); col.set([s, s * (q > .97 ? 1 : 1.02), s], i * 3); bordo[i] = 1 - q ** 4 } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); onda.repeat.set(1.1, 1.1)
  const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, bumpMap: onda, bumpScale: 5, roughness: .07, envMapIntensity: 1.25, vertexColors: true })), ora = { value: 0 }, specchio = specchioVasca(.90)
  const dove = attornoAiCorpi(o.material, corpi, ora, r, specchio); o.onBeforeRender = (r, _, camera) => { if (o.parent) specchio.disegna(r, camera, o.parent) }; o.position.set(x, .90, z); o.receiveShadow = true; let T = 0
  return { o, passo(g, dt) { T += dt; ora.value = T; specchio.passo(g); if (g?.gente) { let k = 0; for (const p of g.gente) if (p.d.acqua && k < dove.length) { const c = p.corpo, q = dove[k++], si = Math.hypot(c.x - x, c.z - z) < r && p.rif.stato === 'festa'; q.set(c.x - x, c.z - z, si ? 1 : 0) } for (; k < dove.length;) dove[k++].z = 0 } t.offset.set(T * .022 + .03 * Math.sin(T * .5), .04 * Math.sin(T * .7)); onda.offset.set(-T * .05, T * .037); for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getZ(i); P.setY(i, bordo[i] * (.0045 * Math.sin(a * 9 + T * 2.6) + .0045 * Math.sin(b * 11 - T * 2.1) + .003 * Math.sin((a + b) * 17 + T * 3.7))) } P.needsUpdate = true; o.position.y = .90 + .006 * Math.sin(T * 1.7) } }
}
function chitarraSci(C, M, x, z, giro) { C.entro(x, 0, z, giro, () => { for (const [d, i, m] of [[-.05, .07, 0], [.05, .06, 0], [.5, -.05, 3], [.6, -.06, 3]]) C.asta([d, 0, .12], [d + i, 1.72, -.05], .078, .018, M.sci[m], [0, 0, 1]) }) }
/** Neve pestata e sporca attorno, chiazze e pozze sulle assi: un disegno solo steso sopra. */
let sporcoM
function* sporco() {
  if (sporcoM) return sporcoM; const N = 768, r = (n) => caso(n), L = 64, reti = [0, 1, 2].map((k) => Float32Array.from({ length: L * L }, (_, i) => caso(i * 1.731 + k * 91.7)))
  // rumore che si ripete ai bordi, così il disegno si affianca senza giunte
  const rum = (k, u, v, f) => { const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, q = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), g = (m, n) => reti[k][(((n % f) + f) % f) * L + (((m % f) + f) % f)]; return (g(i, j) * (1 - q) + g(i + 1, j) * q) * (1 - w) + (g(i, j + 1) * (1 - q) + g(i + 1, j + 1) * q) * w }
  const nuvola = (k, u, v, f) => rum(k, u, v, f) * .5 + rum((k + 1) % 3, u, v, f * 2) * .26 + rum((k + 2) % 3, u, v, f * 4) * .15 + rum(k, u, v, Math.min(L, f * 8)) * .09, sfuma = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  const fai = function* (punto, dopo) { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), I = x.createImageData(N, N), d = I.data, o = [0, 0, 0, 0]; for (let j = 0; j < N; j++) { if (j % 24 === 23) yield; for (let i = 0; i < N; i++) { punto(i / N, j / N, o); const q = (j * N + i) * 4; d[q] = o[0]; d[q + 1] = o[1]; d[q + 2] = o[2]; d[q + 3] = o[3] * 255 } } yield; x.putImageData(I, 0, 0); dopo(x); yield; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
  // Un passo sfumato: conca in ombra, orlo chiaro dalla parte opposta, più profonda in punta o sul tacco. Niente disegno della suola (chiesto dall'utente).
  const macchia = (x, X, Y, a, l, w, col, f) => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(w, l); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${col},${f})`); g.addColorStop(.55, `rgba(${col},${f * .72})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore() }
  const orma = (x, X, Y, a, k, scuro, f, chiaro, h) => { const c = Math.cos(a), s = Math.sin(a), q = r(X + Y * 3), l = k * (.92 + .16 * q); if (h) macchia(x, X + 2.4 * k, Y + 2.4 * k, a, 17 * l, 9 * l, chiaro, h); macchia(x, X, Y, a, 14 * l, 7.8 * l, scuro, f); const v = q > .5 ? -5 : 7; macchia(x, X - s * v * l, Y + c * v * l, a, 6.5 * l, 5.2 * l, scuro, f * .6) }
  const su = yield* fai((u, v, o) => { // neve portata dagli scarponi, che si scioglie ai bordi e lascia il legno bagnato
    const n = nuvola(0, u, v, 7), t = nuvola(1, u, v, 5), g = rum(2, u, v, 60), neve = sfuma(.56, .66, n + (g - .5) * .10), bagnato = sfuma(.46, .60, n) * .34, birra = sfuma(.66, .70, t) * .30; const a = Math.max(neve * (.55 + .35 * g), bagnato, birra); if (neve > .12) { const k = 206 + 40 * g; o[0] = k; o[1] = k + 3; o[2] = k + 8 } else if (birra > bagnato) { o[0] = 92; o[1] = 54; o[2] = 18 } else { o[0] = 26; o[1] = 19; o[2] = 14 } o[3] = a
  }, (x) => { for (let k = 0; k < 90; k++) orma(x, r(k * 2.3) * N, r(k * 4.7) * N, r(k) * 6.3, .92, k % 3 ? '222,228,238' : '30,22,16', k % 3 ? .2 : .15) })
  const giu = yield* fai((u, v, o) => { const n = nuvola(1, u, v, 6), t = nuvola(2, u, v, 4), g = rum(0, u, v, 62), terra = sfuma(.60, .74, t) * .30, k = 168 + 34 * g; o[0] = k - terra * 120; o[1] = k + 4 - terra * 150; o[2] = k + 14 - terra * 210; o[3] = .16 + .34 * sfuma(.40, .62, n) + terra * .6 }, (x) => { for (let k = 0; k < 430; k++) orma(x, r(k * 2.3) * N, r(k * 4.7) * N, r(k) * 6.3, 1.45, `${112 + 30 * r(k) | 0},${126 + 28 * r(k) | 0},${156 + 20 * r(k) | 0}`, .15 + .13 * r(k * 5.1), '236,241,249', .24) })
  const m = (map) => new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: .82, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); return (sporcoM = { su: m(su), giu: m(giu) })
}
function* stese(W, D, suolo) {
  const { su, giu } = yield* sporco(), piano = new THREE.PlaneGeometry(W, D).rotateX(-PI / 2).translate(0, .004, 0); piano.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(16).fill(1), 4)); const uv = piano.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W / 8, uv.getY(i) * D / 8); for (const m of [su, giu]) m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping
  const a = new THREE.Mesh(piano, su); a.receiveShadow = true; const R = 5, nx = Math.ceil((W + 2 * R) / 1), nz = Math.ceil((D + 2 * R) / 1), p = [], u = [], c = [], idx = []
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = -W / 2 - R + i / nx * (W + 2 * R), z = -D / 2 - R + j / nz * (D + 2 * R), f = Math.hypot(Math.max(0, Math.abs(x) - W / 2), Math.max(0, Math.abs(z) - D / 2)); p.push(x, suolo(x, z) + .03, z); u.push(x / 5, z / 5); c.push(1, 1, 1, Math.max(0, 1 - f / R) ** 1.2 * .95) } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = -W / 2 - R + (i + .5) / nx * (W + 2 * R), z = -D / 2 - R + (j + .5) / nz * (D + 2 * R); if (Math.abs(x) < W / 2 - .6 && Math.abs(z) < D / 2 - .6) continue; const q = j * (nx + 1) + i; idx.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(idx); g.computeVertexNormals(); const b = new THREE.Mesh(g, giu); b.receiveShadow = true; return [a, b]
}

// ───────── Chi c'è. Ogni attività occupa posti misurati: nessuno sta dentro un tavolo.
/** Rastrelliera di tronchi: gli sci appoggiati sono quelli veri di src/sci-fermi.js, ognuno col suo disegno, qualcuno manca e qua e là c'è una tavola. */
function rastrelliera(C, M, S, x, z, L = 4, seme = 3) {
  const quota = S.suolo(x, z + .2)
  C.entro(x, quota, z, 0, () => C.in(2, () => cavallettoSci(C, M, L, seme)))
  // Sulle campate utilizzate da entrambi i lati si tengono le punte più dritte.
  // L'inclinazione di base è la stessa per i due sci della coppia.
  const retro = S.fermi.filter(f => f.tipo === 'snow' && Math.abs(f.z-z) < .7)
  const inclinazione = u => retro.some(f => Math.abs(x+u-f.x) < .35) ? -.252 : 0
  const asse = (tipo, u, r, a) => S.fermi.push(appoggiaAsse(tipo, x + u, z, S.suolo, quota + QUOTA_TRAVERSA, r, a))
  for (let u = -L / 2 + .3, k = 0; u < L / 2 - .2; k++) {
    const q = caso(k * 5 + seme)
    if (q > .82) { u += .3; continue }
    if (q < .14 && u < L / 2 - .5) {
      asse('tavola' + Math.floor(caso(k * 7 + seme) * 4), u + .06, (caso(k + seme) - .5) * .06, inclinazione(u + .06))
      u += .42
      continue
    }
    const n = Math.floor(caso(k * 3 + seme) * 8), storto = (caso(k * 11 + seme) - .5) * .13
    for (const d of [-1, 1]) asse('sci' + n, u + d * .066, storto - d * .008, inclinazione(u) + d * .006)
    // Ai bastoni spetta uno spazio proprio tra due paia di sci.
    if (k % 4 === 1 && u < L / 2 - .39) {
      S.fermi.push(appoggiaBastoncini('bastoncini' + k % 3, x + u + .24, z, S.suolo, quota + QUOTA_TRAVERSA, (caso(k * 13 + seme) - .5) * .05))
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
  seduto(T, u, v, tipo, fa2, o = {}) {
    const q = T.posto(u, v), m = { quota: .472, tavolo: .783, centro: { x: T.x, y: 1.25, z: T.z }, panca: { u, v, d: T.d }, ...o.m }
    return this.uno(tipo, 'siede', q.x, q.z, q.giro, { fa2, ...o, m })
  }
  /** Cose ferme sul tavolo: [tipo, u, v, giro, pieno]. */
  sopra(T, lista) { for (const [tipo, u, v, g = 0, pieno = 1, dy = 0] of lista) { const [x, z] = T.P(u, v); this.fermi.push({ tipo, x, z, y: .783 + (ALTO[tipo] ?? 0) + dy, giro: T.giro + g, pieno }) } }
  /** Una giacca buttata sulla panca (v = -1 o 1) e un paio di bastoncini appoggiati alla testa del tavolo (l = -1 o 1). */
  lasciata(T, u, v, n = 0) { const [x, z] = T.P(u, v * T.d); this.fermi.push({ tipo: 'giacca' + n, x, z, y: .474, giro: T.giro + (v > 0 ? 0 : PI) + .12, pieno: 1 }) }
  bastoncini(T, l, n = 0, v = .1) { const L = T.d < .6 ? 1.1 : 1.0, [x, z] = T.P(l * (L + .27), v); this.fermi.push({ tipo: 'bastoncini' + n, x, z, y: 0, giro: T.giro + l * PI / 2 + PI, su: .32, pieno: 1 }) }
  /** Tavole sul lato interno del cavalletto, con gli attacchi verso la festa. */
  appoggia([x, z], lista) {
    const traversa = this.suolo(x,z+.2) + QUOTA_TRAVERSA
    for (const [u,r] of lista) this.fermi.push({ ...appoggiaAsse('snow',x+u,z,this.suolo,traversa,r,-.275,-1), pieno: 1 })
  }
  mangia(T, u, v, tipo, o = {}) { const i = this.seduto(T, u, v, tipo, 'mangia', { cose: [['R', 'forchetta'], ['L', 'coltello']], ...o }); this.sopra(T, [['piatto', u, v * .21, v < 0 ? 0 : PI, 1]]); return i }
  brindisi(x, z, tipi, r = .60, cosa = 'boccale') { const n = tipi.length, punto = { x, y: 1.42, z }, base = this.gente.length; tipi.forEach((t, i) => { const a = i / n * 2 * PI + .5; this.uno(t, 'brinda', x + Math.sin(a) * r, z + Math.cos(a) * r, a + PI, { m: { punto, centro: { x, y: 1.5, z }, bicchiere: 1 }, cose: [['R', cosa]], brindisi: base }) }) }
}
const ALTO = { casco0: .128, casco1: .128, casco2: .128, magnum: .16, boccale: .063, bombardino: .051, grappino: .031, vino: .091, piatto: 0 }

/** Stub'n: la festa scatenata. */
function* scatenata(C, M, S, W, D, cosa) {
  const sx = [-4.4, D / 2 + 1.2, 5, 11], dx = [4.6, D / 2 + 1.3, 4, 23]
  yield; const f = -D / 2, y = .55
  yield; tavolato(C, M, 7.4, 2.7, y, f + .1, 2.9); S.ostacoli.push({ x: 0, z: f + 1.45, w: 7.5, d: 2.8 }); S.piani.push({ x: 0, z: f + 1.45, w: 7.4, d: 2.7, y })
  yield; C.entro(-1.3, y, f + 1.95, 0, () => consolle(C, M))
  yield; S.mobili.push(regiaPiatti(-1.3, y, f + 1.95))
  yield; for (const x of [-3.2, 3.2]) { cassa(C, M, x, y, f + 1.0, x > 0 ? -.25 : .25); cassa(C, M, x, y + 1.04, f + 1.0, x > 0 ? -.25 : .25) }
  yield; S.uno('dj', 'dj', -1.3, f + 1.42, 0, { y, recita: gestoDJ, m: { tavolo: 1.03 }, cose: [['T', 'cuffie']], fisso: true }); S.uno('tirolese', 'fisa', 1.35, f + 1.75, -.15, { y, fisso: true, fisarmonica: true })
  yield; const T1 = S.tavolo(C, M, -5.35, -.9, PI / 2, 'pesante'), F = S.suolo
  yield; tavoloCheCrolla(C, M, S, 5.35, -.9, PI / 2, ['bagnante', 'leopardo']); yield; dalTetto(C, M, S, F, W); yield; coperta(C, M, S, 4.35, -4.4, [4.45, 1.75]); yield; griglia(C, M, S, -7.34, -1.15, PI / 2, 'cameriere')
  yield; for (const [T, a, b, s] of [[T1, 'anni80', 'tirolese', 1]]) { S.uno(a, 'balla', T.su(-.52).x, T.su(-.52).z, s * 1.2, { y: .783, sul: true, energia: .8, m: { bicchiere: s > 0 ? -1 : 1 }, cose: s > 0 ? [] : [['R', 'boccale']] }); S.uno(b, 'balla', T.su(.50).x, T.su(.50).z, s * 1.6, { y: .783, sul: true, energia: .9 }) }
  yield; { const [x, z] = T1.P(.1, .78); S.uno('mucca', 'instabile', x, z, PI / 2, { y: .472, sul: true, energia: .9, m: { x0: x, z0: z, y0: .472, dx: x > -5.35 ? .36 : -.36, dz: .1 } }) }
  yield; const piste = [['sciatore', -1.7, -2.5], ['dirndl', -.4, -2.2], ['sciatrice', 1.1, -2.5], ['anni80', 2.1, -1.5], ['piumino', -2.3, -1.1], ['montanaro', -.9, -.8], ['maestro', .5, -.9], ['marmotta', 1.4, -.1], ['sciatrice', -.4, .4]]
  yield; piste.forEach(([t, x, z], i) => S.uno(t, 'balla', x, z, (caso(i * 7) - .5) * 2.6 + (i % 3 ? PI : 0), { energia: .45 + .5 * caso(i * 3), m: { bicchiere: i % 4 === 1 ? 1 : -1 }, cose: i % 4 === 1 ? [['R', 'boccale']] : [] }))
  // la fila che balla gira attorno alla pista
  yield; const giro = new Via([[-3.05, -2.9], [-3.05, 1.5], [3.4, 1.5], [3.4, -2.9]], true, 1.4); let prima = -1
  yield;['anni80', 'sciatrice', 'tirolese', 'bagnante', 'dirndl', 'piumino'].forEach((t, i) => { prima = S.uno(t, 'trenino', 0, 0, 0, { via: giro, s: 12 - i * .60, v: .72, senzaFila: true, ...(i ? { davanti: prima } : {}) }) })
  yield; const T3 = S.tavolo(C, M, -5.3, 4.3, 0, 'birra'), T4 = S.tavolo(C, M, 5.3, 4.3, 0, 'birra')
  yield; S.mangia(T3, -.55, -1, 'sciatore'); S.mangia(T3, .5, -1, 'piumino'); S.mangia(T3, -.3, 1, 'montanaro'); S.seduto(T3, .6, 1, 'sciatrice', 'parla', { m: { bicchiere: 1 }, cose: [['R', 'bombardino']] })
  yield; S.seduto(T4, -.6, -1, 'montanaro', 'canta', { m: { bicchiere: 1 }, cose: [['R', 'boccale']] }); S.seduto(T4, .1, -1, 'dirndl', 'canta', { m: { bicchiere: 1 }, cose: [['R', 'boccale']] }); S.seduto(T4, -.45, 1, 'tirolese', 'canta', { m: { bicchiere: 0 }, cose: [['L', 'boccale']] }); S.seduto(T4, .55, 1, 'sciatore', 'dorme')
  yield; S.sopra(T3, [['boccale', -.15, -.05, 1, .7], ['boccale', .85, .1, 2, .4], ['bombardino', -.8, .1, 0, 1]]); S.sopra(T4, [['boccale', .75, .05, 2, .15], ['boccale', .62, -.12, 1, .1], ['grappino', .3, .05, 0, 1], ['grappino', .22, .12, 0, .1], ['grappino', .38, .12, 0, .1], ['boccale', -.1, 0, 1, .8], ['guanti0', -.48, .065, .6], ['posacenere', .02, .16]]); S.lasciata(T4, .98, 1, 0); S.bastoncini(T4, 1, 0); S.lasciata(T3, -.95, 1, 1); S.bastoncini(T3, -1, 1, .17); S.sopra(T3, [['guanti1', .195, .065, 2.4], ['posacenere', -.58, .12]])
  yield; S.brindisi(-1.9, 3.85, ['sciatore', 'sciatrice', 'montanaro', 'piumino'])
  yield; const tre = [0, 1, 2].map((i) => S.uno(['dirndl', 'montanaro', 'sciatore'][i], 'abbraccio', 1.15 + (i - 1) * .52, 2.75, PI, { m: { catena: true, bicchiere: i === 0 ? 0 : i === 2 ? 1 : -1 }, cose: i === 0 ? [['L', 'boccale']] : i === 2 ? [['R', 'boccale']] : [] }))
  // a braccetto: guardano il palco, quindi la sinistra di ciascuno sta verso −x
  yield; tre.forEach((k, i) => { S.gente[k].vicini = [i > 0 ? tre[i - 1] : null, i < 2 ? tre[i + 1] : null]; S.gente[k].m.bicchiere = i === 0 ? 0 : i === 2 ? 1 : -1 })
  yield; S.sci = { x: 1.65, z: 5.15, y: 1.2, gente: ['sciatore', 'sciatrice', 'maestro', 'anni80'].map((t, i) => S.uno(t, 'scigrappa', 1.65 + (i - 1.5) * .57, 5.0, 0, { m: { fase: 0 }, fisso: true })) }
  yield; banco(C, M, -6.05, -4.35); S.ostacoli.push({ x: -6.05, z: -4.35, w: 2.9, d: .9 }); S.piani.push({ x: -6.05, z: -4.35, w: 2.8, d: .7, y: 1.08 }); yield; ombrellone(C, M, -7.0, -2.2, { y: 0, aperto: true, m: M.tela1, m2: M.tela2, r: 1.5, h: 2.7 })
  yield; S.uno('cameriere', 'parla', -6.1, -5.25, 0, {}); S.uno('sciatore', 'beve', -6.8, -3.45, PI + .3, { m: { bicchiere: 1 }, cose: [['R', 'bombardino']] }); S.uno('sciatrice', 'parla', -5.95, -3.4, PI - .5, { m: { bicchiere: 1 }, cose: [['R', 'bombardino']] }); spruzza(S, 'bagnante', -5.15, -4.35, .3, 1.08, [-1.5, -1.2])
  yield; tinozza(C, M, 5.95, -4.45); yield; S.mobili.push(acquaCalda(5.95, -4.45, 1.02)); S.ostacoli.push({ x: 5.95, z: -4.45, w: 2.3, d: 2.3 }); for (const [a, t, b] of [[OSPITI_VASCA[0], 'bagnante', 1], [OSPITI_VASCA[1], 'bagnina', -1], [OSPITI_VASCA[2], 'bagnante', 1]]) S.uno(t, 'bagno', 5.95 + Math.sin(a) * .68, -4.45 + Math.cos(a) * .68, a + PI, { y: .12, acqua: .90, m: { bicchiere: b, centro: { x: 5.95, y: 1.3, z: -4.45 } }, cose: b > 0 ? [['R', 'boccale']] : [], fisso: true })
  yield; S.vapore = { x: 5.95, y: .95, z: -4.45, r: .8 }
  yield; braciere(C, M, -6.2, 1.75); S.ostacoli.push({ x: -6.2, z: 1.75, w: .9, d: .9 }); S.fuoco = { x: -6.2, y: .6, z: 1.75 }; [['montanaro', .7], ['sciatrice', 2.6], ['anni80', 4.4]].forEach(([t, a]) => S.uno(t, 'scalda', -6.2 + Math.sin(a) * .86, 1.75 + Math.cos(a) * .86, a + PI))
  yield; const s1 = S.uno('sciatrice', 'selfie', 3.55, 5.45, .1, { m: { tiene: 1, obiettivo: { x: 3.3, y: 1.75, z: 6.1 } }, cose: [['R', 'telefono']] }), s2 = S.uno('leopardo', 'selfie', 4.0, 5.38, -.15, { m: { tiene: 0, obiettivo: { x: 3.3, y: 1.75, z: 6.1 } }, vicino: s1 }); S.gente[s1].vicino = s2
  yield; S.uno('cameriera', 'vassoio', 0, 0, 0, { via: new Via([[-3.80, -2.9], [-3.80, 2.6], [-3.75, 5.4], [-3.05, 5.4], [-3.05, 2.6], [-3.62, 2.2], [-3.62, -2.9]]), v: .85, soste: [[8.2, 3], [16, 4]], cose: [['L', 'vassoio']] })
  yield; S.uno('piumino', 'fuma', -7.2, 3.4, .9, { cose: [['R', 'sigaretta']] }); S.uno('piumino', 'sta', 6.9, 1.7, -1.9, { m: { mani: 'conserte' } }); S.uno('maestro', 'parla', 6.2, 2.25, 1.6, { m: { bicchiere: 1 }, cose: [['R', 'boccale']] })
  yield; S.uno('tirolese', 'parla', -.25, 5.62, 0, { m: { bicchiere: 1 }, cose: [['R', 'boccale']], ospite: true }); S.vassoiSi = true; S.sopra(T3, [['casco0', .55, -.08, .4], ['casco1', -.95, -.12, -.7]]); S.sopra(T4, [['casco2', -.88, .1, 1.1]]); S.appoggia(sx, [[-2.11, .047], [-1.67, -.038]]); S.appoggia(dx, [[1.63, .027]]); S.fermi.push({ tipo: 'scarpone', x: -6.95, y: 0, z: 5.6, giro: .4 }, { tipo: 'scarpone', x: 6.9, y: 0, z: 5.75, giro: -.6 }, { tipo: 'scarpone', x: 7.2, y: 0, z: 3.4, giro: -1.9 }, { tipo: 'magnum', x: -5.2, y: 1.25, z: -4.6, giro: 0 }, { tipo: 'magnum', x: -6.95, y: 1.25, z: -4.5, giro: 1 }); S.angelo = [-W / 2 - 2.4, 2.6]; yield; botte(C, M, -7.3, -3.1, 0, M.vecchio); yield; botte(C, M, 7.15, -5.45, 0, M.vecchio); S.ostacoli.push({ x: -7.3, z: -3.1, w: .7, d: .7 }, { x: 7.15, z: -5.45, w: .7, d: .7 })
  yield; pelle(C, M.pelle, -5.3, .47, 3.75, 0, .9, .3, 3); yield; rastrelliera(C, M, S, ...sx); yield; rastrelliera(C, M, S, ...dx); cosa.insegna = ['APRÈS-SKI', 'Heute Party · Stimmung bis Liftschluss', 6.6]
}
/** Saxnerhütte: la domenica in famiglia. I bambini giocano sulla neve, lontano dai bicchieri. */
function* famiglia(C, M, S, W, D, cosa) {
  const cavalletto = [-2.6, D / 2 + 1.2, 4, 31]
  yield; const f = -D / 2, T1 = S.tavolo(C, M, -3.3, -.9, 0, 'pesante'); yield; const T2 = S.tavolo(C, M, .5, -.9, 0, 'pesante')
  yield; S.mangia(T1, -.5, -1, 'nonno'); S.mangia(T1, .45, -1, 'nonna'); S.mangia(T1, -.45, 1, 'bambina', { scala: 1 }); S.seduto(T1, .5, 1, 'sciatrice', 'parla', { m: { bicchiere: -1 } }); S.mangia(T2, -.45, -1, 'sciatore'); S.seduto(T2, .5, -1, 'piumino', 'ride'); S.mangia(T2, 0, 1, 'sciatrice'); S.sopra(T1, [['vino', .1, -.12, 0, 0.02], ['bombardino', .55, -.05, 0, 1]]); S.sopra(T2, [['bombardino', -.1, -.15, 0, .8], ['boccale', .4, -.05, 1, .6], ['guanti2', -.805, .20, .8]]); S.bastoncini(T1, -1, 1); S.lasciata(T2, .82, 1, '1L')
  yield; for (const [T, u] of [[T1, .5], [T2, .1]]) { const [x, z] = T.P(u, .78); yield; pelle(C, M.pelle, x, .47, z, 0, .8, .34, u) } const [qx, qz] = T2.P(-.4, -.78); yield; pelle(C, M.pelleG, qx, .47, qz, 0, .8, .34, 5)
  yield;[[-3.6, 2.75, .12], [-2.55, 2.85, -.02], [-1.5, 2.75, -.1]].forEach(([x, z, g], i) => { sdraio(C, M, x, z, g, [M.tela1, M.azzurro, M.telaV][i]); S.ostacoli.push({ x, z, w: .75, d: 1.4 }); S.uno(['sciatrice', 'piumino', 'sciatore'][i], 'sdraio', x, z + .02, g, { m: { quota: .22, fa: i === 1 ? 'nuca' : '' } }) })
  yield; S.uno('tirolese', 'fisa', 3.4, f + 1.5, -.35, { fisso: true, fisarmonica: true }); cassa(C, M, 4.7, 0, f + .6, -.4, .8); S.ostacoli.push({ x: 4.7, z: f + .6, w: .7, d: .6 })
  yield; S.uno('marmotta', 'balla', 3.3, .3, PI * .85, { energia: .5 }); S.uno('dirndl', 'balla', 2.3, 1.15, 2.4, { energia: .35 }); S.uno('nonno', 'gioca', 4.4, 1.2, -2.4, { fa2: 'batte', scala: .98 }); S.uno('bambina', 'gioca', 3.0, 1.55, PI, { fa2: 'batte' }); S.uno('bambino', 'gioca', 3.75, 1.6, PI, { fa2: 'batte' })
  yield; braciere(C, M, 1.2, 2.75); S.ostacoli.push({ x: 1.2, z: 2.75, w: .9, d: .9 }); S.fuoco = { x: 1.2, y: .6, z: 2.75 }; S.uno('piumino', 'scalda', 1.2 - .85, 2.6, 1.4); S.uno('sciatrice', 'scalda', 1.65, 3.5, PI + .5)
  yield; S.uno('cameriera', 'vassoio', 0, 0, 0, { via: new Via([[-4.75, -2.6], [-4.75, .65], [-1.4, .65], [-1.4, -2.25], [1.9, -2.25], [1.9, -2.6]]), v: .8, soste: [[3.8, 4], [12, 3]], cose: [['L', 'vassoio']] })
  yield; S.fuori = [['bambino', 'gioca', 'neve', 3.2, 1.2, 1.9], ['bambina', 'gioca', 'neve', 5.6, 2.6, -1.4], ['bambino', 'gioca', 'costruisce', 3.45, 4.2, .9], ['bambina', 'gioca', 'costruisce', 4.7, 5.05, -2.1]]; S.pupazzo = [4.05, 4.65]; S.uno('maestro', 'parla', -.25, 3.72, 0, { m: { bicchiere: 1 }, cose: [['R', 'bombardino']], ospite: true }); yield; griglia(C, M, S, -4.6, -3.3, PI / 2, 'montanaro'); S.sopra(T1, [['casco1', -.02, .16, .5]]); S.sopra(T2, [['casco0', .82, .12, -1.2]]); S.appoggia(cavalletto, [[1.61, -.051]]); S.fermi.push({ tipo: 'scarpone', x: -4.25, y: 0, z: 2.3, giro: .5 }, { tipo: 'scarpone', x: -.75, y: 0, z: 3.5, giro: -.4 })
  yield; rastrelliera(C, M, S, ...cavalletto); alberello(C, M, -4.7, 3.6, 0, 1.3); lavagna(C, M, 4.6, 3.5, 0, -.4); yield; ombrellone(C, M, -1.4, -3.45, { y: 0, aperto: true, m: M.telaV, m2: M.tela2, r: 1.7, h: 2.7 }); cosa.insegna = ['Familienhütte', '', 3.6]
}
/** Kalcheralm: tovaglie, vino, si parla piano. */
function* ristorante(C, M, S, W, D, cosa) {
  const cavalletto = [-2.4, D / 2 + 1.2, 4, 51]
  yield; const T = []; for (const [i, [x, z, g]] of [[-3.2, -1.9, 0], [.4, -1.9, 0], [-3.2, 1.9, 0], [.4, 1.9, 0]].entries()) { const q = S.tavolo(C, M, x, z, g, 'pesante', { m: M.mieleP }); yield; C.entro(x, 0, z, g, () => { tovaglia(C, M, 2.0, .52, .7836, !(i % 2), i); candela(C, M, 0, .784, 0, i + 2); bottiglia(C, M, .16, .784, .05, M.vetroV, .31) }); yield; for (const v of [-1, 1]) { const [px, pz] = q.P(v * .4, v * .78); pelle(C, i % 2 ? M.pelle : M.pelleG, px, .47, pz, g, 1.1, .34, i + v); yield } T.push(q) }
  yield; S.mangia(T[0], -.45, -1, 'nonno'); S.mangia(T[0], -.45, 1, 'nonna'); S.sopra(T[0], [['vino', -.1, -.1, 0, 1], ['vino', -.1, .12, 0, .7]]); S.seduto(T[0], .5, -1, 'montanaro', 'beve', { m: { bicchiere: 1 }, cose: [['R', 'vino']] })
  yield; S.seduto(T[1], -.35, -1, 'sciatrice', 'parla', { m: { bicchiere: 1 }, cose: [['R', 'vino']] }); S.mangia(T[1], -.3, 1, 'sciatore'); S.mangia(T[1], .55, 1, 'piumino'); S.sopra(T[1], [['vino', .3, .1, 0, .6]]); S.mangia(T[2], .4, -1, 'sciatrice'); S.mangia(T[2], .4, 1, 'maestro'); S.sopra(T[1], [['casco2', -.85, .02, 2.2]]); S.appoggia(cavalletto, [[1.62, .05]]); S.sopra(T[2], [['vino', .1, .05, 0, .8], ['bombardino', .75, -.1, 0, 1]])
  yield; S.seduto(T[3], -.3, -1, 'piumino', 'parla', { m: { bicchiere: 1 }, cose: [['R', 'bombardino']] }); S.seduto(T[3], .5, 1, 'nonno', 'dorme'); S.sopra(T[3], [['bombardino', .45, -.05, 0, .1], ['bombardino', -.5, -.12, 0, 1]])
  yield; S.uno('cameriere', 'vassoio', 0, 0, 0, { via: new Via([[-4.7, -3.5], [2.5, -3.5], [2.5, 0], [-4.7, 0]]), v: .8, soste: [[7.6, 2], [12.5, 5], [18, 3]], cose: [['L', 'vassoio']] })
  yield; const s1 = S.uno('sciatore', 'abbraccio', 3.95, 2.9, .55, { m: { bicchiere: -1 } }), s2 = S.uno('sciatrice', 'abbraccio', 4.4, 2.63, .55, {}); S.gente[s1].vicini = [s2, null]; S.gente[s2].vicini = [null, s1]
  yield; sdraio(C, M, 4.2, -.6, .3, M.telaV); S.ostacoli.push({ x: 4.2, z: -.6, w: .75, d: 1.4 }); S.uno('piumino', 'sdraio', 4.2, -.58, .3, { m: { quota: .22, fa: 'nuca' } }); S.uno('montanaro', 'fisa', 3.7, -2.4, -.7, { fisso: true, fisarmonica: true }); S.uno('sciatrice', 'sta', 3.2, 3.4, .5, { m: { mani: 'tasche' } })
  yield; ombrellone(C, M, -1.4, -2.9, { y: 0, aperto: true, m: M.tela2, m2: M.tela2, r: 1.8, h: 2.7 }); yield; ombrellone(C, M, -1.4, 3.0, { y: 0, aperto: true, m: M.tela2, m2: M.tela2, r: 1.8, h: 2.7 }); for (const [x, z] of [[-4.8, 3.7], [4.85, -3.85]]) { alberello(C, M, x, z, 0, 1.5); yield } lavagna(C, M, 3.0, -3.7, 0, .2); yield; legnaia(C, M, 0, -D / 2 - .1, 3, 1, 0, 0); S.lanterne = [[-W / 2 + .3, -1], [-W / 2 + .3, 2.4], [W / 2 - .3, 1], [W / 2 - .3, -2.4]]; yield; rastrelliera(C, M, S, ...cavalletto); cosa.insegna = null
}
export const TEMI = { "Ratschingser Stub'n": { fai: scatenata, volume: 1 }, 'Saxnerhütte': { fai: famiglia, volume: .5 }, Kalcheralm: { fai: ristorante, volume: .22 } }
/** Monta la terrazza di `nome`: { G, S } con dentro tutto quello che serve a festa.js. suolo(x, z) = neve vista, nel sistema della pedana. */
/** Tutta adesso, in un colpo. */
export function terrazza(nome, W, D, suolo) { const g = terrazzaAPassi(nome, W, D, suolo); let q = g.next(true); while (!q.done) q = g.next(true); return q.value }
/** A passi, mentre si gioca: la stessa, ma le maglie le monta il lavoratore ('attesa': insistere adesso non serve). Con next(true) si fa tutto qui. */
export function* terrazzaAPassi(nome, W, D, suolo) {
  const C = new Cantiere(), M = legni(), S = new Copione(), cosa = {}, tema = TEMI[nome]; S.suolo = suolo; yield
  pavimento(C, M, W, D, suolo, nome === 'Kalcheralm' ? [M.mieleP, M.laricePP ?? M.lariceP] : [M.assi, M.assi, M.assiB]); let subito = yield; yield* tema.fai(C, M, S, W, D, cosa); subito = yield
  const dati = C.chiudi({ lato: .6, voxel: .2, suolo: 0 }); subito = yield; const G = new THREE.Group(), R = yield* edificio({ tipo: 'pronto', dati }, subito === true); G.add(R, ...yield* stese(W, D, suolo)); for (const m of S.mobili) G.add(m.o); S.distanza = R.userData.distanza
  const pav = { w: W / 2, d: D / 2 }; S.dentro = (x, z) => Math.abs(x) < pav.w && Math.abs(z) < pav.d; S.cosa = cosa; return { G, S }
}
