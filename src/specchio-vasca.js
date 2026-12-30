// Chi è a mollo si specchia nella tinozza (terrazza.js). Non si ridisegna la festa: solo gli ospiti dell'acqua, con la figura leggera da lontano, capovolti
// sul pelo dell'acqua e visti dalla stessa camera, in un'immagine piccola. Dentro c'è il colore nudo: la luce la mette l'acqua. Solo da vicino.
import * as THREE from 'three'
import * as K from './persone-corpo.js'
const PRESTO = 22, VICINO = 15, L = 1024, H = 576
const GENTE_V = /* glsl */`
attribute vec4 chi; attribute vec4 ossa4; attribute vec4 pesi4; attribute vec2 uvp; uniform highp sampler2D ossaT; uniform float uAcqua;
varying vec2 vUvp; varying vec3 vRest; flat varying vec4 vChi; varying float vSopra, vLume;
void main(){ int y = int(chi.y + .5); vec4 a = vec4(0.), b = a, c = a; for (int k = 0; k < 4; k++) if (pesi4[k] > .003) { int o = int(ossa4[k] + .5) * 3; a += pesi4[k] * texelFetch(ossaT, ivec2(o, y), 0); b += pesi4[k] * texelFetch(ossaT, ivec2(o + 1, y), 0); c += pesi4[k] * texelFetch(ossaT, ivec2(o + 2, y), 0); }
  vec4 p = vec4(position, 1.); vec3 q = vec3(dot(a, p), dot(b, p), dot(c, p)), n = normalize(vec3(dot(a.xyz, normal), dot(b.xyz, normal), dot(c.xyz, normal)) + 1e-6);
  float z = floor(chi.z + .5); vUvp = uvp; vRest = position; vChi = vec4(chi.xy, z > 254.5 ? 9. : mod(z, 16.), mod(chi.w + .1, 32.) - .1); vSopra = q.y - uAcqua; vLume = .72 + .28 * n.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`
const GENTE_F = /* glsl */`
precision highp sampler2DArray; uniform sampler2D tinteT; uniform sampler2DArray pelli, masch; varying vec2 vUvp; varying vec3 vRest; flat varying vec4 vChi; varying float vSopra, vLume;
vec4 grezza(float k){ return texelFetch(tinteT, ivec2(int(k + .5), int(vChi.y + .5)), 0); }
vec3 lin(float k){ return pow(grezza(k).rgb, vec3(2.2)); }
void main(){ if (vSopra < 0.) discard; int tipo = int(vChi.w + .5); vec3 t = lin(vChi.x), col = t; const vec3 K = vec3(1.85, 3.85, 6.1), PELLE = vec3(.500, .223, .134); bool zuppa = grezza(53.).g > .5;
  if (tipo == 20) { float g = floor(vChi.x / 5. + .01), a = fract(vUvp.x * 32.), v = fract(vUvp.y * 16.); if (abs(a - .5) > .5 - .30 * v) discard; col = max(lin(g * 5.), vec3(.013)) * (zuppa && g > .5 && g < 1.5 ? .5 : .8); }
  else if (tipo == 6) { vec3 m = texture(masch, vec3(vUvp, 7.)).rgb; if (m.g * .95 + (m.r - .5) * 1.5 < .34) discard; col = t * (.35 + m.r) * (zuppa ? .5 : .9); }
  else if (tipo == 8) { vec4 v0 = grezza(55.); vec3 m = texture(masch, vec3(vUvp, 8.)).rgb; col = texture(pelli, vec3(vUvp, floor(v0.x * 4. + .5))).rgb; if (!(vUvp.x > .2 && vUvp.y > .87)) { col *= t * K; col = mix(col, lin(10.) * .8, clamp(max(m.g * v0.y, m.b * v0.z) * 1.8, 0., .9)); } }
  else if (tipo == 7 || tipo == 9) { col = PELLE * t * K * .84; vec4 fl = grezza(54.); float x = abs(vRest.x), y = vRest.y;
    if (tipo == 7 && fl.a > .5 && fl.g > .5 && x - max(0., y - 1.4) * .5 < .20) { // il pezzo di sopra, come in pelle-nuda.js
      float te = vRest.z > 0. ? max(1.202 + .026 * smoothstep(.115, .150, x) - y, y - (1.342 - .030 * smoothstep(.055, .0, x) - .42 * max(0., x - .110))) : max(1.226 - y, y - 1.262); vec2 a = vec2(x, y) - vec2(.098, 1.325), b = vec2(.024, .215); if (y > 1.26) te = min(te, length(a - b * clamp(dot(a, b) / dot(b, b), 0., 1.)) - .0055); if (te < 0.) col = lin(50.) * .64; } }
  gl_FragColor = vec4(col * vLume, 1.); }`
const COSA_V = /* glsl */`uniform float uAcquaMondo; varying float vSopra, vLume; varying vec3 vCol;
void main(){ vCol = vec3(1.);
#ifdef USE_COLOR
  vCol = color.rgb;
#endif
  vec4 w = modelMatrix * vec4(position, 1.); vSopra = uAcquaMondo - w.y; /* già capovolto */ vLume = .72 - .28 * normalize(mat3(modelMatrix) * normal + 1e-6).y; gl_Position = projectionMatrix * viewMatrix * w; }`
const COSA_F = /* glsl */`uniform vec3 uCol; varying float vSopra, vLume; varying vec3 vCol; void main(){ if (vSopra < 0.) discard; gl_FragColor = vec4(uCol * vCol * vLume, 1.); }`

/** acqua: quota nella terrazza. Le uniformi u vanno al materiale dell'acqua; passo() da chiamare con il gruppo delle persone, disegna() quando l'acqua sta per essere disegnata. */
export function specchioVasca(acqua) {
  const vuota = new THREE.DataTexture(new Uint8Array(4), 1, 1); vuota.needsUpdate = true
  const u = { uSpecchio: { value: vuota }, uQuanto: { value: 0 }, uFuoco: { value: new THREE.Vector2(1, 1) } }, mondoY = { value: 0 }, scena = new THREE.Scene(), giu = new THREE.Matrix4(), M = new THREE.Matrix4(), nero = new THREE.Color(), cose = new Map()
  scena.matrixWorldAutoUpdate = false; let chi = null, primo = null, cuce = null, gente = null, rt = null, pronto = 0, visto = 1e9, fresco = false; const vista = new THREE.Matrix4()
  const via = () => { if (gente) { scena.remove(gente); gente.geometry.dispose(); gente.material.dispose() } for (const l of cose.values()) for (const o of l) { scena.remove(o); o.material.dispose() } cose.clear(); rt?.dispose(); gente = rt = cuce = chi = primo = null; pronto = 0; u.uQuanto.value = 0; u.uSpecchio.value = vuota }
  const cosa = (q) => { const l = []; for (const { o, banda } of q.h.v.maglie) if (banda !== 0 && !o.material.transparent) { const m = new THREE.Mesh(o.geometry, new THREE.ShaderMaterial({ vertexShader: COSA_V, fragmentShader: COSA_F, side: THREE.DoubleSide, vertexColors: !!o.geometry.attributes.color, uniforms: { uCol: { value: o.material.color ?? nero }, uAcquaMondo: mondoY } })); m.frustumCulled = m.matrixAutoUpdate = false; l.push(m); scena.add(m) } return l }
  return { u, via,
    passo(g) { fresco = true
      visto = g?.pronto === false ? 1e9 : g?.visto ?? 1e9; const ospiti = visto < PRESTO + 6 ? g.gente.filter((p) => p.d.acqua) : []
      if (!ospiti.length || primo && (chi !== g || primo !== ospiti[0])) { if (primo) via(); return }
      if (visto < PRESTO && !primo) { chi = g; primo = ospiti[0]; cuce = K.cuciPiano(ospiti.map((p) => ({ ...p.spec, capi: p.spec.capi.filter((c) => c.posto < K.POSTO.giaccone) /* il giubbotto di scorta non si vede */, riga: p.riga })), 2) }
      if (cuce) { const t = performance.now(); let r; do r = cuce.next(); while (!r.done && performance.now() - t < 1); if (!r.done) return
        cuce = null; gente = new THREE.Mesh(r.value, new THREE.ShaderMaterial({ vertexShader: GENTE_V, fragmentShader: GENTE_F, side: THREE.DoubleSide, uniforms: { ossaT: K.comune.ossaT, tinteT: K.comune.tinteT, pelli: K.comune.pelli, masch: K.comune.masch, uAcqua: { value: acqua } } })); gente.material.onBeforeCompile = (q) => K.interi(q); /* chi e ossa4 arrivano normalizzati */ gente.frustumCulled = gente.matrixAutoUpdate = false; scena.add(gente) }
      if (gente) for (const p of ospiti) for (const q of p.cose) if (q.mondo && !cose.has(q)) cose.set(q, cosa(q))
    },
    disegna(r, camera, G) {
      if (!gente || visto > VICINO + 2) { u.uQuanto.value = 0; return }
      if (!rt) { rt = new THREE.WebGLRenderTarget(L, H, { samples: 4, type: THREE.HalfFloatType, generateMipmaps: false }); u.uSpecchio.value = rt.texture }
      if (!pronto) { pronto = 1; const mio = gente, dove = rt; setTimeout(() => { if (gente !== mio) return; const p = r.getRenderTarget(); r.setRenderTarget(dove); const c = r.compileAsync(scena, camera); r.setRenderTarget(p); c.then(() => { if (gente === mio) pronto = 2 }, () => {}) }, 0) } // fuori dal disegno: dentro, compilare toglierebbe le luci a chi sta disegnando
      if (pronto < 2) return
      u.uQuanto.value = Math.min(1, Math.max(0, (VICINO - visto) / 3)); M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); if (!u.uQuanto.value || !fresco && M.equals(vista)) return; fresco = false; vista.copy(M) // una volta per fotogramma, anche se l'acqua si disegna in più giri
      const e = G.matrixWorld.elements; mondoY.value = e[13] + acqua * e[5]; giu.makeScale(1, -1, 1).setPosition(0, 2 * mondoY.value, 0); gente.matrixWorld.multiplyMatrices(giu, G.matrixWorld)
      for (const [q, l] of cose) { const si = !q.via && !q.sfusa && q.h.visto; for (const o of l) { o.visible = si; if (si) o.matrixWorld.multiplyMatrices(giu, q.mondo) } }
      const c = camera.projectionMatrix.elements; u.uFuoco.value.set(c[0], c[5]); const prima = r.getRenderTarget(), faccia = r.getActiveCubeFace(), liv = r.getActiveMipmapLevel(), alfa = r.getClearAlpha(), ombre = r.shadowMap.autoUpdate, auto = r.autoClear; r.getClearColor(nero)
      r.shadowMap.autoUpdate = false; r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(rt); r.render(scena, camera)
      r.setRenderTarget(prima, faccia, liv); r.setClearColor(nero, alfa); r.shadowMap.autoUpdate = ombre; r.autoClear = auto
    } }
}
