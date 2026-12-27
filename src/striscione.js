// Lo striscione della festa: tela stampata appesa con gli anelli a un cavo teso fra due pali, tirata in basso da due corde. Fra un occhiello e
// l'altro il bordo cede, dagli occhielli partono le pieghe, e il vento vero del posto (VENTO) lo gonfia e lo fa sbattere. Tutto in un disegno per
// la tela e uno per cavi e anelli; il movimento lo fa la scheda grafica.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { VENTO } from './vento.js'

const caso = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }
/** La stampa: monti a intaglio, fiocchi, il nome grande con l'ombra, il nastro sotto; poi l'orlo cucito, le pieghe di quando stava nella scatola e un inverno di sole. */
function stampa(testo, sotto, W, H, { fondo, scuro, chiaro, oro }) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, fondo); g.addColorStop(1, scuro); x.fillStyle = g; x.fillRect(0, 0, W, H)
  for (const [q, base, alto, passo, a] of [[1, 0.60, 0.42, 210, 0.16], [2, 0.80, 0.36, 150, 0.30], [3, 0.98, 0.26, 105, 0.55]]) { // tre file di creste
    x.fillStyle = scuro; x.globalAlpha = a; x.beginPath(); x.moveTo(0, H); let s = 0; const P = []; for (let u = -passo; u <= W + passo; u += passo * (0.5 + 0.6 * caso(q * 31 + s))) P.push([u, H * (base - alto * (s++ % 2 ? 0.25 : 0.62 + 0.38 * caso(q * 7 + s)))])
    for (const p of P) x.lineTo(...p); x.lineTo(W, H); x.fill()
x.strokeStyle = chiaro; x.globalAlpha = 0.03 + a * 0.1; x.lineWidth = H * 0.004; x.lineJoin = 'round'; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke() // il filo delle creste
  }
  x.globalAlpha = 1; x.strokeStyle = chiaro; x.lineCap = 'round'
  for (let k = 0; k < 26; k++) { const u = W * caso(k * 3 + 1), v = H * (0.08 + 0.8 * caso(k * 5 + 2)), r = H * (0.012 + 0.03 * caso(k * 7)); x.globalAlpha = 0.16 + 0.2 * caso(k); x.lineWidth = Math.max(1.5, r * 0.16); for (let b = 0; b < 6; b++) { const a = b * Math.PI / 3 + k, C = Math.cos(a), S = Math.sin(a); x.beginPath(); x.moveTo(u, v); x.lineTo(u + C * r, v + S * r); for (const l of [-1, 1]) { x.moveTo(u + C * r * 0.6, v + S * r * 0.6); x.lineTo(u + Math.cos(a + l * 0.6) * r * 0.9, v + Math.sin(a + l * 0.6) * r * 0.9) } x.stroke() } }
  x.globalAlpha = 1; x.strokeStyle = oro; x.lineWidth = H * 0.008; x.strokeRect(H * 0.085, H * 0.085, W - H * 0.17, H * 0.83); x.lineWidth = H * 0.003; x.strokeRect(H * 0.105, H * 0.105, W - H * 0.21, H * 0.79)
  // due stelle alpine ai lati del nome
  const stella = (u, v, r) => { for (let k = 0; k < 9; k++) { const a = k / 9 * 2 * Math.PI, l = r * (k % 2 ? 0.8 : 1); x.save(); x.translate(u, v); x.rotate(a); x.fillStyle = chiaro; x.beginPath(); x.moveTo(0, -r * 0.13); x.quadraticCurveTo(l * 0.6, -r * 0.22, l, 0); x.quadraticCurveTo(l * 0.6, r * 0.22, 0, r * 0.13); x.fill(); x.strokeStyle = 'rgba(90,20,20,.35)'; x.lineWidth = r * 0.03; x.beginPath(); x.moveTo(r * 0.2, 0); x.lineTo(l * 0.82, 0); x.stroke(); x.restore() } for (let k = 0; k < 7; k++) { const a = k * 1.05, d = k ? r * 0.17 : 0; x.fillStyle = oro; x.beginPath(); x.arc(u + Math.cos(a) * d, v + Math.sin(a) * d, r * 0.09, 0, 7); x.fill() } }
  const Y = H * (sotto ? 0.42 : 0.5), px = H * (sotto ? 0.5 : 0.6); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `italic 800 ${px}px "Barlow Condensed", sans-serif`; if ('letterSpacing' in x) x.letterSpacing = px * 0.03 + 'px'
  const largo = Math.min(W * 0.72, x.measureText(testo).width); stella(W / 2 - largo / 2 - H * 0.26, Y, H * 0.15); stella(W / 2 + largo / 2 + H * 0.26, Y, H * 0.15)
  for (let k = 9; k > 0; k--) { x.fillStyle = scuro; x.fillText(testo, W / 2 + k * px * 0.006, Y + k * px * 0.008, W * 0.72) } x.lineJoin = 'round'; x.strokeStyle = scuro; x.lineWidth = px * 0.05; x.strokeText(testo, W / 2, Y, W * 0.72)
  const t = x.createLinearGradient(0, Y - px * 0.4, 0, Y + px * 0.4); t.addColorStop(0, '#ffffff'); t.addColorStop(0.55, chiaro); t.addColorStop(1, '#ecd9b4'); x.fillStyle = t; x.fillText(testo, W / 2, Y, W * 0.72)
  if (sotto) { // il nastro
    if ('letterSpacing' in x) x.letterSpacing = H * 0.008 + 'px'; x.font = `700 ${H * 0.125}px "Barlow Condensed", sans-serif`; const l = Math.min(W * 0.8, x.measureText(sotto).width + H * 0.3) / 2, y = H * 0.775, h = H * 0.088
    x.fillStyle = scuro; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(W / 2 + s * (l - H * 0.04), y - h * 0.5); x.lineTo(W / 2 + s * (l + H * 0.2), y - h * 0.5); x.lineTo(W / 2 + s * (l + H * 0.13), y + h * 0.55); x.lineTo(W / 2 + s * (l + H * 0.2), y + h * 1.6); x.lineTo(W / 2 + s * (l - H * 0.04), y + h * 1.6); x.fill() }
    x.fillStyle = oro; x.fillRect(W / 2 - l, y - h, 2 * l, 2 * h); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(W / 2 - l, y - h, 2 * l, h * 0.14); x.fillStyle = scuro; x.fillText(sotto, W / 2, y + h * 0.08, 2 * l - H * 0.1)
  }
  x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(0, 0, W, H * 0.045); x.fillRect(0, H * 0.955, W, H * 0.045); x.strokeStyle = 'rgba(255,240,215,.6)'; x.lineWidth = 2; x.setLineDash([9, 6]); for (const v of [H * 0.04, H * 0.96]) { x.beginPath(); x.moveTo(0, v); x.lineTo(W, v); x.stroke() } x.setLineDash([])
  for (let k = 1; k < 6; k++) { const u = W * k / 6; x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(u - 3, 0, 3, H); x.fillStyle = 'rgba(0,0,0,.09)'; x.fillRect(u, 0, 3, H) } // le pieghe della scatola
  const f = x.createLinearGradient(0, 0, 0, H); f.addColorStop(0, 'rgba(255,236,214,.13)'); f.addColorStop(0.5, 'rgba(255,236,214,.03)'); f.addColorStop(1, 'rgba(60,30,20,.12)'); x.fillStyle = f; x.fillRect(0, 0, W, H)
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; return m
}
export const TINTE = { rosso: { fondo: '#a81a20', scuro: '#5a0d12', chiaro: '#fff3dc', oro: '#e6b34a' }, blu: { fondo: '#1d4e7c', scuro: '#0d2743', chiaro: '#f6f3e8', oro: '#e6b34a' }, verde: { fondo: '#2c6148', scuro: '#12301f', chiaro: '#fbf3df', oro: '#e0ae48' } }

// quanto la tela esce dal suo piano (z) e quanto cede (y) in un punto: u lungo, v da sopra (0) a sotto (1), tutti e due in metri veri
const MOTO = `
uniform float tempo; uniform vec2 aria; uniform vec3 misure; // aria: brezza, folata; misure: largo, alto, passo degli occhielli
vec2 telo(vec2 q){ float u=q.x/misure.x+.5, v=q.y/misure.y, ug=(q.x+.5*misure.x)/misure.z, o=abs(sin(3.14159*ug)), alto=exp(-v*5.);
  float lato=smoothstep(0.,.12,min(u,1.-u)), giu=smoothstep(0.,.5,v)*(.25+.75*lato), forza=.35+aria.x+1.6*aria.y;
  float pancia=sin(3.14159*u)*sin(3.14159*min(v*.62+.08,1.))*(.05+.16*aria.x+.34*aria.y)*(1.+.25*sin(tempo*1.3+q.x*.4));
  float onda=giu*forza*(.022*sin(q.x*2.6-tempo*4.2+v*2.)+.013*sin(q.x*5.7-tempo*7.1+v*3.1)+.008*sin(q.x*9.7+q.y*4.-tempo*10.3));
  float pieghe=.011*alto*cos(6.28318*ug)+.007*sin(q.x*7.3+v*5.2+sin(q.x*2.1)*1.7)*(1.-.5*v)+.012*(1.-lato)*sin(v*9.+u*30.);
  return vec2(pancia+onda+pieghe,-.028*o*alto*2.-.018*sin(3.14159*u)*v-.02*giu*aria.y*sin(tempo*5.+u*7.)); }
`
/** Aggiunge a un materiale il movimento della tela. */
function muovi(m, U) {
  m.customProgramCacheKey = () => 'striscione'; m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + MOTO)
      .replace('#include <beginnormal_vertex>', `vec2 qT=vec2(position.x,-position.y); vec2 t0=telo(qT); const float eT=.02; vec2 tx=telo(qT+vec2(eT,0.)), ty=telo(qT+vec2(0.,eT));
        vec3 dxT=vec3(eT,tx.y-t0.y,tx.x-t0.x), dyT=vec3(0.,-eT+ty.y-t0.y,ty.x-t0.x); vec3 objectNormal=normalize(cross(dyT,dxT))*-sign(cross(dyT,dxT).z*-1.);`)
      .replace('#include <begin_vertex>', 'vec3 transformed=position+vec3(0.,t0.y,t0.x);')
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec2 w=vMapUv*vec2(1100.,275.); float tr=.5+.5*sin(w.x)*sin(w.y); diffuseColor.rgb*=.94+.09*tr; totalEmissiveRadiance+=diffuseColor.rgb*.07; }`)
  }; return m
}
/** `pali`: i due punti [x, y, z] dove si lega il cavo di sopra. La tela è larga `largo` e alta `alto`, centrata in mezzo, con l'orlo di sopra 12 cm sotto il cavo. */
export function striscione({ testo, sotto = '', largo = 6.6, alto = largo / 4.4, pali, tinte = 'rosso' }) {
  const G = new THREE.Group(), [A, B] = pali, L = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.max(4, Math.round(largo / 0.72)), passo = largo / n, cede = 0.018 * L
  const cavo = (x) => -cede * (1 - (2 * x / L) ** 2) // rispetto ai pali
  const cima = cavo(0) - 0.13, U = { tempo: { value: 0 }, aria: { value: new THREE.Vector2(0.3, 0) }, misure: { value: new THREE.Vector3(largo, alto, passo) } }
  const tela = new THREE.PlaneGeometry(largo, alto, Math.min(132, n * 12), 22).translate(0, -alto / 2, 0), mappa = stampa(testo, sotto, 2048, Math.round(2048 * alto / largo), TINTE[tinte])
  const T = new THREE.Mesh(tela, muovi(new THREE.MeshStandardMaterial({ map: mappa, roughness: 0.62, side: THREE.DoubleSide }), U)); T.position.y = cima; T.castShadow = T.receiveShadow = true; T.frustumCulled = false; G.add(T)
  // cavo d'acciaio, anelli, occhielli, corde in basso
  const pezzi = [], c0 = new THREE.Color(), pezzo = (g, hex) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); c0.set(hex); const k = new Float32Array(q.attributes.position.count * 3); for (let i = 0; i < k.length; i += 3) { k[i] = c0.r; k[i + 1] = c0.g; k[i + 2] = c0.b } q.setAttribute('color', new THREE.BufferAttribute(k, 3)); pezzi.push(q) }
  const filo = (p, r, hex, m = 5) => pezzo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))), Math.max(6, p.length * 3), r, m), hex)
  filo(Array.from({ length: 13 }, (_, i) => { const x = L * (i / 12 - 0.5); return [x, cavo(x), 0] }), 0.007, '#8d9296', 6)
  for (let i = 0; i <= n; i++) {
    const x = Math.min(largo / 2 - 0.045, Math.max(-largo / 2 + 0.045, (i - n / 2) * passo)), y = cima - 0.04, h = cavo(x) - y
    pezzo(new THREE.TorusGeometry(0.017, 0.0055, 6, 14).translate(x, y, 0.024), '#b7a06a'); pezzo(new THREE.TorusGeometry(0.017, 0.0055, 6, 14).translate(x, y, -0.006), '#b7a06a')
    pezzo(new THREE.TorusGeometry(h / 2 + 0.006, 0.0045, 6, 16).scale(0.42, 1, 1).rotateY(1.2).translate(x, y + h / 2, 0), '#9da2a6') // il moschettone
  }
  for (const l of [-1, 1]) { const x = l * (largo / 2 - 0.045), y = cima - alto + 0.05, X = l * L / 2; pezzo(new THREE.TorusGeometry(0.019, 0.006, 6, 14).translate(x, y, 0.01), '#b7a06a'); filo([[x, y, 0.01], [(x + X) / 2, y - 0.05 - 0.02 * L * 0.2, 0], [X, y - 0.04, 0]], 0.0055, '#d9cfb8'); filo([[X - l * 0.02, y - 0.04, 0.05], [X + l * 0.05, y - 0.05, 0], [X - l * 0.02, y - 0.06, -0.05]], 0.0065, '#d9cfb8'); filo([[X - l * 0.03, y - 0.05, 0.04], [X - l * 0.05, y - 0.16, 0.05], [X - l * 0.03, y - 0.26, 0.055]], 0.005, '#d9cfb8') }
  const F = new THREE.Mesh(mergeGeometries(pezzi), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45 })); F.castShadow = true; G.add(F)
  G.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2); G.rotation.y = -Math.atan2(B[2] - A[2], B[0] - A[0])
  G.userData.passo = (t) => { U.tempo.value = t % 1000; const v = U.aria.value; v.x += (Math.min(1.1, VENTO.brezza ?? 0.3) - v.x) * 0.04; v.y += (Math.min(1, VENTO.qui ?? 0) - v.y) * 0.05 }
  return G
}
/** Le bandierine sui fili: stoffa a punta con l'orlo piegato sul cordino, che dondola. `lembi` = [{ p: [x, y, z], d: [dx, dz], c: Color }…]. */
export function bandierine(lembi) {
  const P = [], N = [], K = [], S = [], righe = 4
  lembi.forEach(({ p, d, c }, i) => {
    const w = 0.115, h = 0.27 + 0.03 * caso(i), q = (u, v) => [p[0] + d[0] * w * u * (1 - v), p[1] + 0.006 - h * v, p[2] + d[1] * w * u * (1 - v)], metti = (u, v, k) => { P.push(...q(u, v)); N.push(-d[1], 0, d[0]); K.push(c.r * k, c.g * k, c.b * k); S.push(v, i * 1.7 + u * 0.6, -d[1], d[0]) }
    for (let r = 0; r < righe; r++) { const a = r / righe, b = (r + 1) / righe, k = r ? 1 : 0.8; for (const [u, v] of [[-1, a], [-1, b], [1, a], [1, a], [-1, b], [1, b]]) metti(u, v, k) }
  })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('lembo', new THREE.Float32BufferAttribute(S, 4))
  const U = { tempo: { value: 0 }, aria: { value: new THREE.Vector2(0.3, 0) } }, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide })
  m.customProgramCacheKey = () => 'bandierine'; m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 lembo; uniform float tempo; uniform vec2 aria;')
      .replace('#include <beginnormal_vertex>', 'float fB=.25+aria.x+1.5*aria.y, aB=.3*aria.x+.85*aria.y+(.1+.2*fB)*sin(tempo*(2.6+aria.x*2.)+lembo.y)+.1*fB*sin(lembo.x*3.-tempo*7.+lembo.y*2.); aB=clamp(aB,-.7,1.35); vec3 objectNormal=normalize(normal*cos(aB)+vec3(0.,sin(aB),0.));')
      .replace('#include <begin_vertex>', 'vec3 transformed=position; { float lB=.285*lembo.x; transformed+=vec3(lembo.z,0.,lembo.w)*lB*sin(aB); transformed.y+=lB*(1.-cos(aB)); }')
  }
  const o = new THREE.Mesh(g, m); o.castShadow = true; o.frustumCulled = false; o.userData.passo = (t) => { U.tempo.value = t % 1000; const v = U.aria.value; v.x += (Math.min(1.1, VENTO.brezza ?? 0.3) - v.x) * 0.04; v.y += (Math.min(1, VENTO.qui ?? 0) - v.y) * 0.05 }
  return o
}
/** Le vele pubblicitarie a goccia piantate nella neve: stecca che si piega in cima, tela infilata sulla stecca, base a croce. Una maglia sola, la muove il vento. `poste` = [{ p: [x, y, z] a terra, c: '#colore', g: giro }…]. */
export function vele(poste) {
  const P = [], N = [], K = [], S = [], col = new THREE.Color(), nero = new THREE.Color('#1d2126')
  const stecca = (v) => [0.5 * Math.pow(Math.max(0, v - 0.45) / 0.55, 2.2), 0.55 + 2.75 * v - 0.16 * Math.pow(Math.max(0, v - 0.7) / 0.3, 2)] // [in fuori, in alto]
  poste.forEach(({ p, c, g = 0 }, i) => {
    const D = [Math.sin(g), Math.cos(g)], n = [D[1], -D[0]], base = new THREE.Color(c), RI = 22, CO = 7
    const punto = (u, v) => { const [f, h] = stecca(v), l = 0.74 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + v * 0.8)), 0.75) * Math.min(1, (1 - v) * 3.2 + 0.04) * Math.min(1, v * 7 + 0.35); return [f + u * l, h] }
    const metti = (u, v, k) => { const [a, h] = punto(u, v); P.push(p[0] + D[0] * a, p[1] + h, p[2] + D[1] * a); N.push(n[0], 0, n[1]); K.push(k.r, k.g, k.b); S.push(u, i * 1.9 + v * 2.2, v, 1) }
    for (let r = 0; r < RI; r++) for (let q = 0; q < CO; q++) { // l'orlo scuro sulla stecca; le fasce stampate le fa il materiale, dritte
      const u0 = q / CO, u1 = (q + 1) / CO, a = r / RI, b = (r + 1) / RI
      col.copy(q === 0 ? nero : base)
      const k = col.clone(); for (const [u, v] of [[u0, a], [u1, a], [u1, b], [u0, a], [u1, b], [u0, b]]) metti(u, v, k)
    }
    const fermo = (a, b, c2, m) => { const e = b.map((x, j) => x - a[j]), f = c2.map((x, j) => x - a[j]), w = new THREE.Vector3(...e).cross(new THREE.Vector3(...f)).normalize(); for (const x of [a, b, c2]) { P.push(...x); N.push(w.x, w.y, w.z); K.push(m.r, m.g, m.b); S.push(0, 0, 0, 0) } }
    const tubo = (A, B, r, m) => { const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), x = new THREE.Vector3(0.3, 0.2, 0.9).cross(d).normalize(), y = d.clone().cross(x), o = (Q, k) => { const t = k / 6 * Math.PI * 2, s = Math.sin(t) * r, z = Math.cos(t) * r; return [Q[0] + x.x * z + y.x * s, Q[1] + x.y * z + y.y * s, Q[2] + x.z * z + y.z * s] }; for (let k = 0; k < 6; k++) { fermo(o(A, k), o(A, k + 1), o(B, k + 1), m); fermo(o(A, k), o(B, k + 1), o(B, k), m) } }
    const su = (v) => { const [f, h] = stecca(v); return [p[0] + D[0] * f, p[1] + h, p[2] + D[1] * f] }
    tubo([p[0], p[1] - 0.3, p[2]], su(0), 0.02, nero); for (let k = 0; k < 12; k++) tubo(su(k / 12), su((k + 1) / 12), 0.014 - k * 0.0006, nero)
    for (const [a, b] of [D, n]) tubo([p[0] - a * 0.42, p[1] + 0.03, p[2] - b * 0.42], [p[0] + a * 0.42, p[1] + 0.03, p[2] + b * 0.42], 0.022, nero)
  })
  const geo = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['normal', N, 3], ['color', K, 3], ['lembo', S, 4]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(v, n))
  const U = { tempo: { value: 0 }, aria: { value: new THREE.Vector2(0.3, 0) } }, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: THREE.DoubleSide })
  m.customProgramCacheKey = () => 'vele'; m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 lembo; uniform float tempo; uniform vec2 aria; varying vec3 vLembo;')
      .replace('#include <beginnormal_vertex>', 'float fV=.3+aria.x+1.4*aria.y, wV=tempo*(4.+3.*aria.x)-lembo.x*4.6+lembo.y, aV=.045*fV; vec3 objectNormal=normal; if(lembo.w>.5){ vec3 lungo=vec3(-normal.z,0.,normal.x); objectNormal=normalize(normal-lungo*lembo.x*aV*(-4.6*cos(wV))*1.35); }')
      .replace('#include <begin_vertex>', 'vLembo=vec3(lembo.xz,lembo.w); vec3 transformed=position+(lembo.w>.5?normal*(sin(wV)*aV*lembo.x+.05*lembo.x*(1.-lembo.x)):vec3(0.));')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLembo;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif(vLembo.z>.5&&vLembo.x>.143){ float tV=vLembo.y-vLembo.x*.16, eV=fwidth(tV)+1e-4; if(tV<.3) diffuseColor.rgb*=.72; float bV=smoothstep(.3-eV,.3+eV,tV)*(1.-smoothstep(.38-eV,.38+eV,tV))+smoothstep(.42-eV,.42+eV,tV)*(1.-smoothstep(.45-eV,.45+eV,tV)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88),bV); }')
  }
  const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true
  o.onBeforeRender = () => { U.tempo.value = performance.now() / 1000 % 1000; const v = U.aria.value; v.x += (Math.min(1.1, VENTO.brezza ?? 0.3) - v.x) * 0.04; v.y += (Math.min(1, VENTO.qui ?? 0) - v.y) * 0.05 } // si muove solo quando si vede
  const g = new THREE.Group(); g.add(o); return g // in un gruppo suo: l'occlusione delle stazioni cambia il materiale ai pezzi sciolti, e la tela si fermerebbe
}
