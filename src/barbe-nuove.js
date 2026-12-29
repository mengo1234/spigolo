// Barbe, baffi e sopracciglia delle teste nuove (testa-nuova.js): i peli nascono qui, sulla pelle di ciascuno, con le forme di barbe-forme.js. Un pelo è un nastro sempre girato verso chi guarda, mai più sottile di mezzo pixel: da lontano non brulica.
// Le mosse del viso i peli le leggono da una trama sola, in comune fra tutte le teste (1,3 MB): prima ogni barba portava le sue. Radice, vertici e pesi sono quelli del triangolo di pelle da cui il pelo esce, quindi baffi, barba e sopracciglia vanno dove va la faccia.
import * as THREE from 'three'
import { MODELLI, Pelle, arcoDaDisegno, ombraBarba, segniDaDisegno, seminaBarba, seminaCigli } from './barbe-forme.js'
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t) }, LARGA = 1024

/** Come porta barba e sopracciglia ognuno dei dodici. barba: una voce di MODELLI; corta: moltiplica le lunghezze; grigi: quanti peli grigi 0..1. cigli: { alto, arco, spesso } sul disegno, { folte, lunghe mm, disordine, chiare: quante volte più chiare del solito }. */
export const PORTA = {
  rudi: { barba: 'barbaincolta', seme: 3, grigi: .10, cigli: { arco: 4, spesso: .95, alto: -1, folte: .72, disordine: .7, chiare: 2.8 } },
  loris: { barba: 'barbacorta', seme: 5, cigli: { spesso: 1.08, folte: .74, lunghe: 8.5, disordine: .85, chiare: 3.2 } },
  milo: { barba: 'ricrescita', seme: 8, cigli: { spesso: .85, arco: 2, alto: 1, folte: .85, lunghe: 7.5 } },
  kassian: { barba: 'barbapiena', corta: .66, seme: 1, grigi: .16, cigli: { spesso: 1.25, alto: -4, arco: -2, folte: 1.2, lunghe: 9.5, disordine: .5 } },
  sepp: { barba: 'barbapiena', corta: 1.12, seme: 2, grigi: .07, cigli: { spesso: 1.15, alto: 2, folte: 1.25, lunghe: 10, disordine: .5 } },
  toni: { barba: 'montanara', seme: 4, cigli: { spesso: 1.15, alto: -1, folte: 1.05, lunghe: 12.5, disordine: 1 } },
  cardamone: { barba: 'soli_baffi', seme: 1, grigi: .10, cigli: { spesso: 1.3, arco: 1, folte: 1.35, lunghe: 9.5, disordine: .35 } },
  fumagalli: { barba: 'baffetti', seme: 6, cigli: { spesso: .85, arco: 3, alto: 4, folte: .85, lunghe: 7 } },
  volpe: { cigli: { spesso: .95, arco: 2, alto: -1, folte: .95, lunghe: 8 } },
  ragazza: { cigli: { spesso: 1.05, arco: 1.5, folte: .85, lunghe: 6.4, disordine: .1 } },
  greta: { cigli: { spesso: .8, folte: .62, lunghe: 6.6, disordine: .35 } },
  ilse: { cigli: { spesso: .9, arco: 3, folte: .72, lunghe: 6.6, disordine: .1 } },
}

/** Le mosse della pelle in una trama: una riga di numeri per vertice, una fila di vertici per mossa. C: comune di testa-nuova.js. */
function trama(C) {
  const M = C.pezzi.pelle0.mosse, n = M[0].length / 3, H = Math.ceil(n * M.length / LARGA), d = new Uint16Array(LARGA * H * 4), f = THREE.DataUtils.toHalfFloat
  M.forEach((m, k) => { for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) d[(k * n + i) * 4 + e] = f(m[i * 3 + e] * 100) }) // in centimetri: i mezzi numeri sono più fini attorno a uno
  const t = new THREE.DataTexture(d, LARGA, H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return { value: t, n, quante: M.length }
}
const VERTICI = (n, quante) => `
attribute vec3 tan3; attribute vec4 ext, chi, bar; attribute float lar; uniform highp sampler2D uMosse; uniform float uPesi[${quante}], uLargo, uPx; varying vec4 vE; varying vec3 vTg;
vec3 mossa(){ vec3 d = vec3(0.); for (int k = 0; k < ${quante}; k++) { float w = uPesi[k]; if (abs(w) < .002) continue; for (int j = 0; j < 3; j++) { int i = k * ${n} + int((j == 0 ? chi.x : j == 1 ? chi.y : chi.z) + .5); d += texelFetch(uMosse, ivec2(i % ${LARGA}, i / ${LARGA}), 0).xyz * w * (j == 0 ? bar.x : j == 1 ? bar.y : bar.z); } } return d * .01; }`
function vertici(sh, U, n, quante, ombra) {
  Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + VERTICI(n, quante)).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += mossa();')
    .replace('#include <project_vertex>', `#include <project_vertex>
  { vec3 tg_ = tan3;
  #ifdef USE_SKINNING
    tg_ = mat3(boneMatX) * tan3 * skinWeight.x + mat3(boneMatY) * tan3 * skinWeight.y;
  #endif
    vTg = normalize((modelViewMatrix * vec4(tg_, 0.)).xyz); vec3 guarda = isOrthographic ? vec3(0., 0., 1.) : normalize(-mvPosition.xyz); float w = abs(lar) * uLargo * length(modelViewMatrix[0].xyz), m = ${ombra ? '0.' : '.5 * uPx * -mvPosition.z'}; vE = ext;
    mvPosition.xyz += normalize(cross(vTg, guarda) + 1e-5) * max(w, m * mix(1., .55, ext.x)) * sign(lar); gl_Position = projectionMatrix * mvPosition; }`)
}
/** Il materiale dei peli. rovescio: la risposta alla luce di testa-nuova.js (luce, NEVE). */
function materiale(nome, J, U, n, quante, { luce, NEVE }, chiare = 1) {
  const m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, roughness: .55 }); m.name = nome; m.customProgramCacheKey = () => 'peli-nuovi-4' + nome
  const t = J.tintaBarba ?? J.tinta, barba = nome === 'barba', V = { ...U, scuro: { value: new THREE.Color(t[0], t[1], t[2]).multiplyScalar(barba ? 1.05 : 1.45 * chiare) }, chiaro: { value: barba ? new THREE.Color(t[3] * 1.10, t[4] * .98, t[5] * .90) : new THREE.Color(t[3], t[4], t[5]).lerp(new THREE.Color(t[0], t[1], t[2]), .55 / chiare) } } // la barba è un filo più calda dei capelli, le sopracciglia più scure
  m.onBeforeCompile = (sh) => {
    vertici(sh, V, n, quante, false)
    luce(sh, 'float gO_ = 1.; vec3 gC_ = vec3(0.);', `
      vec3 T = normalize(vTg), L = directLight.direction, V = geometryViewDir, H = normalize(L + V); float tl = dot(T, L), s_ = sqrt(max(0., 1. - tl * tl)), nl = dot(geometryNormal, L);
      float avvolto = clamp((nl + .42) / 1.42, 0., 1.); reflectedLight.directDiffuse += directLight.color * BRDF_Lambert(material.diffuseColor) * mix(s_, 1., .35) * avvolto * gO_;
      float a1 = dot(normalize(T + geometryNormal * .10), H), a2 = dot(normalize(T - geometryNormal * .16), H), p1 = pow(max(0., 1. - a1 * a1), 50.), p2 = pow(max(0., 1. - a2 * a2), 12.);
      reflectedLight.directSpecular += directLight.color * gO_ * smoothstep(-.1, .45, nl) * (vec3(.020) * p1 + gC_ * .22 * p2);
      reflectedLight.directDiffuse += directLight.color * gC_ * .10 * pow(saturate(dot(-V, L)), 5.) * gO_;`)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 scuro, chiaro; uniform float uBrina; varying vec4 vE; varying vec3 vTg;')
      .replace('#include <map_fragment>', `vec3 cc = mix(scuro, chiaro, clamp(vE.y * .72 + vE.x * .30 - .04, 0., 1.)); cc = mix(cc, vec3(.50, .485, .46) * (.75 + .5 * vE.y), step(.5, vE.z) * .62);
      cc = mix(cc, vec3(.80, .85, .91), uBrina * smoothstep(.45, 1., vE.x + (vE.y - .5) * .5) * .85); diffuseColor.rgb = cc; gO_ = mix(${barba ? '.46' : '.78'}, 1., smoothstep(0., .62, vE.x)) * (1. - .38 * vE.w * (1. - .5 * vE.x)); gC_ = cc;`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal), nonPerturbedNormal = normal;')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= gO_; reflectedLight.indirectSpecular *= gO_ * .20;' + NEVE('gO_ * .55'))
  }
  return m
}
// un materiale d'ombra a testa, un programma per tutti
function ombra(U, n, quante) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'peli-nuovi-ombra-1'; m.onBeforeCompile = (sh) => vertici(sh, U, n, quante, true); return m }

/** I peli in una maglia. collo(punto): quanto quel punto segue le spalle e non la testa. */
function maglia(B, grigi, collo) {
  const K = B[0].p.length, v = B.length * K * 2, pos = new Float32Array(v * 3), nor = new Int8Array(v * 4), tan = new Int8Array(v * 4), ext = new Uint8Array(v * 4), lar = new Float32Array(v), chi = new Uint16Array(v * 4), bar = new Uint8Array(v * 4), oi = new Uint8Array(v * 4), op = new Uint8Array(v * 4)
  B.forEach((o, i) => { const gr = ((i * .618034) % 1) < o.grigio * grigi ? 1 : 0, b0 = Math.round(o.bar[0] * 255), b1 = Math.min(255 - b0, Math.round(o.bar[1] * 255)); for (let j = 0; j < K; j++) { const t = j / (K - 1), a = o.p[Math.max(0, j - 1)], z = o.p[Math.min(K - 1, j + 1)], T = [z[0] - a[0], z[1] - a[1], z[2] - a[2]], l = Math.hypot(...T) || 1, w = o.largo * Math.min(1, .72 + t * 2) * (1 - .86 * t * t), g = collo ? Math.round(collo(o.p[j]) * 255) : 0
    for (const s of [0, 1]) { const q = (i * K + j) * 2 + s; for (let e = 0; e < 3; e++) { pos[q * 3 + e] = o.p[j][e]; nor[q * 4 + e] = o.n[e] * 127; tan[q * 4 + e] = T[e] / l * 127; chi[q * 4 + e] = o.tri[e] } bar[q * 4] = b0; bar[q * 4 + 1] = b1; bar[q * 4 + 2] = 255 - b0 - b1; ext[q * 4] = t * 255; ext[q * 4 + 1] = o.tinta * 255; ext[q * 4 + 2] = gr * 255; ext[q * 4 + 3] = o.dentro * 255; lar[q] = s ? w : -w; oi[q * 4] = 2; oi[q * 4 + 1] = 0; op[q * 4 + 1] = g; op[q * 4] = 255 - g } } })
  const g = new THREE.BufferGeometry(), A = (n, a, s, no) => g.setAttribute(n, new THREE.BufferAttribute(a, s, no)); A('position', pos, 3); A('normal', nor, 4, true); A('tan3', tan, 4, true); A('ext', ext, 4, true); A('lar', lar, 1); A('chi', chi, 4); A('bar', bar, 4, true); A('skinIndex', oi, 4); A('skinWeight', op, 4, true)
  // più lontano: meno peli e più larghi (LARGHI), con meno nodi. I peli sono in ordine sparso: basta fermarsi prima
  const nodi = [[...Array(K).keys()], K > 3 ? [0, K >> 1, K - 1] : [...Array(K).keys()], [0, K - 1]], idx = [1, .42, .13].map((q, l) => { const n = Math.ceil(B.length * q), N = nodi[l], I = []; for (let i = 0; i < n; i++) for (let x = 0; x + 1 < N.length; x++) { const a = (i * K + N[x]) * 2, z = (i * K + N[x + 1]) * 2; I.push(a, a + 1, z, a + 1, z + 1, z) } return new THREE.BufferAttribute(v > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1) })
  return { g, idx }
}
/** Disegna solo la prima parte dei peli. */
const V = new THREE.Vector3(), quanti = (m, q) => { const g = m.geometry, p = m.userData.passi[m.userData.idx.indexOf(g.index)] ?? 6; g.drawRange.count = Math.ceil(g.index.count / p * q) * p }
const LARGHI = [1, 1.75, 4.2], mescolaDado = (B, s = 7) => { for (let i = B.length - 1; i > 0; i--) { s = s * 48271 % 2147483647; const j = s % (i + 1), t = B[i]; B[i] = B[j]; B[j] = t } return B }

/** Tutto il pelo del viso di una testa. T: la TestaNuova; come: PORTA[nome] o { barba, seme, grigi, corta, cigli }. Va avanti a fettine: rendi(ms) torna quando si può continuare. */
export class PeloNuovo {
  static async nasce(T, come, luci, rendi = null) { const p = new PeloNuovo(T, come, luci), g = p.semina(); let t = performance.now(); while (!g.next().done) if (rendi && performance.now() - t > 4) { await rendi(); t = performance.now() } return p }
  constructor(T, come, luci) {
    const C = T.C; this.T = T; this.come = come; this.luci = luci; this.maglie = []; this.M = MODELLI[come.barba]; this.mosse = C.tramaMosse ??= trama(C)
    const g = T.maglie.find((m) => m.name === 'pelle').geometry, e = g.attributes.ext, u = g.attributes.uv, n = u.count; this.uv = Float32Array.from({ length: n * 2 }, (_, i) => i & 1 ? u.getY(i >> 1) : u.getX(i >> 1)); this.P = g.attributes.position.array.slice(); const N = g.attributes.normal; this.N = Float32Array.from({ length: n * 3 }, (_, i) => N.getComponent(i / 3 | 0, i % 3)); this.I = T.maglie.find((m) => m.name === 'pelle').userData.idx[0].array
    this.segni = segniDaDisegno(this.P, this.uv); this.pelle = new Pelle(this.P, this.N, this.I, this.segni, (i) => e.getZ(i) < .1 && e.getW(i) < .1)
    this.U = { uMosse: this.mosse, uPesi: { value: T.w }, uLargo: { value: 1 }, uPx: { value: .001 }, uBrina: { value: 0 } }; this.dipingi(e)
  }
  /** La pelle scurita sotto i peli: quella del file valeva solo per la barba con cui la testa era nata. */
  dipingi(e) { const c = this.come; for (let i = 0; i < e.count; i++) { const x = Math.abs(this.uv[i * 2] * 1100 - 549), y = this.uv[i * 2 + 1] * 1100; if (x > 228 || y < 372 || y > 640) continue; const o = this.M ? ombraBarba([this.P[i * 3], this.P[i * 3 + 1], this.P[i * 3 + 2]], this.segni, c.barba, c.seme ?? 0) * (c.ombra ?? 1) : 0, k = S(y > 470 ? 396 : 372, y > 470 ? 400 : 400, y); e.setY(i, Math.max(o, e.getY(i) * (1 - k))) } if (c.cigli) { // un'ombra tenue anche sotto le sopracciglia: fra un pelo e l'altro non si vede il bianco della fronte
      const a = this.arco = arcoDaDisegno(this.P, this.uv, this.I, { ...c.cigli, uomo: c.uomo ?? !!(this.M || c.cigli.uomo) }); for (let i = 0; i < e.count; i++) { const x = Math.abs(this.P[i * 3]); if (x < a.da[0] - .002 || x > a.da[1] || this.P[i * 3 + 2] < .06) continue; const [y, h] = a.arco(x), d = Math.abs(this.P[i * 3 + 1] - y); if (d < h + .003) e.setY(i, Math.max(e.getY(i), .30 * (c.cigli.folte ?? 1) * S(h + .0025, h * .3, d))) } }
    e.needsUpdate = true }
  *semina() {
    const c = this.come, m = c.corta ?? 1; if (this.M) { const B = yield* seminaBarba(this.pelle, c.barba, { seme: c.seme ?? 0, corta: m }); if (B.length) { const s = this.segni, lungo = this.M.lungo.mento * m > 30; this.metti('barba', mescolaDado(B), c.grigi ?? 0, lungo ? (p) => .45 * S(s.sotto - .004, s.sotto - .06, p[1]) : null, this.M.lungo.mento * m > 12 || this.M.lungo.baffo > 10); yield } }
    if (c.cigli) { const a = this.arco; const B = yield* seminaCigli(this.pelle, a.arco, a.da, { seme: c.seme ?? 0, folte: c.cigli.folte, lunghe: c.cigli.lunghe, disordine: c.cigli.disordine }); if (B.length) this.metti('ciglio', mescolaDado(B), c.grigi ?? 0, null, false) }
  }
  metti(nome, B, grigi, collo, scura) {
    const { g, idx } = maglia(B, grigi, collo), U = this.U, n = this.mosse.n, q = this.mosse.quante; g.setIndex(idx[0]); const m = new THREE.SkinnedMesh(g, materiale(nome, this.T.J, U, n, q, this.luci, this.come.cigli?.chiare)); m.name = nome; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = scura; if (scura) m.customDepthMaterial = ombra({ ...U, uLargo: { value: 6.5 } }, n, q); m.userData.idx = idx; m.userData.finito = true; m.userData.nodi = B[0].p.length; m.userData.pelo = true; m.userData.passi = idx.map((x) => x.count / Math.ceil(B.length * [1, .42, .13][idx.indexOf(x)]))
    m.onBeforeRender = (r, s, c) => { const t = r.getRenderTarget(), h = t ? t.height : r.domElement.height, px = c.isPerspectiveCamera ? 2 / (c.projectionMatrix.elements[5] * h) : 1e-4, l = LARGHI[Math.max(0, this.T.L)]; if (U.uPx.value !== px || U.uLargo.value !== l) { U.uPx.value = px; U.uLargo.value = l } m.material.uniformsNeedUpdate = true
      // Più sottili di mezzo pixel: invece di sbiadire tutti insieme (la barba diventava un velo) i peli restano pieni e se ne disegna una parte, sempre la stessa: sono in ordine sparso, basta fermarsi prima. Così costa solo quello che si vede
      const T = this.T, k = m.matrixWorld.getMaxScaleOnAxis(), z = -V.fromArray(T.C.J.centro).applyMatrix4(T.ossa[2].matrixWorld).applyMatrix4(c.matrixWorldInverse).z, mezzo = .5 * px * (c.isPerspectiveCamera ? Math.max(.05, z) : 1)
      quanti(m, Math.min(1, (nome === 'ciglio' ? .000080 : .000105) * l * k / mezzo * 1.25 + .06)) }
    m.onBeforeShadow = () => quanti(m, this.T.L > 0 ? .6 : .3) // l'ombra è fatta di macchie: meno peli, più larghi
    m.bind(this.T.scheletro, new THREE.Matrix4()); this.T.gruppo.add(m); this.T.maglie.push(m); this.T.materiali['pelo-' + nome] = m.material; this.maglie.push(m)
  }
  brina(q) { this.U.uBrina.value = q }
}
