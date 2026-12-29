// Quello che c'è dentro ai tunnel di ghiaccio (src/tunnel-ghiaccio.js): canne che suonano, stalattiti, lanterne di ghiaccio, la marmotta scolpita, monete, il baule e quella nascosta.
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { F, fondiForme, scolpisciPiano, nuvole, ricco, caso as dado } from './scultura.js'
import { Monete, medagliePremio, suonaMoneta } from './monete.js'
import { stampoBaule, riempiBaule, Zampillo } from './baule.js'
import { vivo } from './vivo.js'

const { sin, cos, abs, max, min, hypot, PI, sign, atan2, round, exp } = Math, caso = (a, b = 0) => dado(a * 1.37 + b * 57.3), V = (...a) => new THREE.Vector3(...a)
const SCALA = [0, 2, 4, 7, 9], NOTA = (i) => 261.6 * 2 ** ((SCALA[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12)

/** Una colata che pende: base in alto, punta in basso. Fusti veri: gonfi, storti, con gli anelli dell'acqua rigelata. */
function pendente(x, y, z, lungo, r, seme, { lati = 11, anelli = 16, tonda = 0.12, storta = 0.1 } = {}) {
  const P = [], I = [], W = lati + 1; for (let j = 0; j <= anelli; j++) { const v = j / anelli, giu = v * lungo, cala = tonda >= 0.5 ? (1 - 0.30 * v) * min(1, (1 - v) * 9) ** 0.5 : (1 - v) ** 0.72 * (1 + 0.55 * exp(-v * 7)), an = 1 + 0.09 * sin(giu * (13 + 5 * caso(seme, 1)) + seme) + 0.10 * (nuvole(seme * 3.1, giu * 2.2, 1, 2) - 0.5), dx = storta * lungo * 0.25 * (nuvole(seme, v * 1.8, 4, 2) - 0.5) * v, dz = storta * lungo * 0.25 * (nuvole(seme + 9, v * 1.8, 7, 2) - 0.5) * v
    for (let i = 0; i <= lati; i++) { const a = i / lati * 2 * PI, q = max(0.0015, r * cala * an * (1 + 0.16 * sin(a * 2 + seme) + 0.07 * sin(a * 5 + seme * 2 + giu * 3))); P.push(x + dx + cos(a) * q, y - giu, z + dz + sin(a) * q) } }
  for (let j = 0; j < anelli; j++) for (let i = 0; i < lati; i++) { const a = j * W + i, c = a + W; I.push(a, a + 1, c, a + 1, c + 1, c) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}

/** La lanterna di ghiaccio dei masi: un secchio d'acqua gelato, vuoto dentro, con la candela. */
function lanterna(x, y, z, seme) {
  const pro = [[0.0, 0.0], [0.115, 0.0], [0.135, 0.03], [0.142, 0.14], [0.150, 0.27], [0.146, 0.30], [0.128, 0.312], [0.104, 0.302], [0.092, 0.26], [0.084, 0.10], [0.0, 0.085]], L = 22, P = [], I = []
  pro.forEach(([r, h]) => { for (let i = 0; i <= L; i++) { const a = i / L * 2 * PI, q = r * (1 + 0.05 * sin(a * 3 + seme) + 0.03 * sin(a * 7 + h * 30)); P.push(x + cos(a) * q, y + h * (1 + 0.04 * sin(a * 2 + seme)), z + sin(a) * q) } }); for (let j = 0; j + 1 < pro.length; j++) for (let i = 0; i < L; i++) { const a = j * (L + 1) + i, c = a + L + 1; I.push(a, c, a + 1, a + 1, c, c + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}

/** La marmotta organista, scolpita nel ghiaccio: seduta, zampe sui tasti, muso all'insù. Guarda verso +z. */
function* marmotta() {
  const { osso, uovo, cassa } = F, corpo = [uovo([0, 0.24, -0.02], [0.185, 0.235, 0.17]), uovo([0, 0.41, 0.0], [0.13, 0.16, 0.125]), uovo([0, 0.575, 0.045], [0.107, 0.098, 0.118]), uovo([0, 0.55, 0.142], [0.056, 0.045, 0.06]), uovo([-0.052, 0.545, 0.115], [0.052, 0.046, 0.05]), uovo([0.052, 0.545, 0.115], [0.052, 0.046, 0.05]), uovo([-0.082, 0.658, 0.005], [0.034, 0.036, 0.02]), uovo([0.082, 0.658, 0.005], [0.034, 0.036, 0.02]),
    osso([-0.115, 0.43, 0.04], [-0.10, 0.355, 0.20], 0.044, 0.030), osso([0.115, 0.43, 0.04], [0.09, 0.375, 0.21], 0.044, 0.030), uovo([-0.115, 0.075, 0.10], [0.066, 0.058, 0.115]), uovo([0.115, 0.075, 0.10], [0.066, 0.058, 0.115]), osso([0.02, 0.08, -0.17], [0.16, 0.05, -0.33], 0.055, 0.04)]
  const togli = [uovo([-0.046, 0.603, 0.150], [0.015, 0.017, 0.016]), uovo([0.046, 0.603, 0.150], [0.015, 0.017, 0.016]), osso([-0.022, 0.525, 0.19], [0.022, 0.525, 0.19], 0.0055, 0.0055)], naso = uovo([0, 0.574, 0.198], [0.019, 0.014, 0.014]), denti = cassa([0, 0.512, 0.176], [0.013, 0.018, 0.006], 0.003)
  const banco = [cassa([0, 0.14, 0.30], [0.30, 0.14, 0.09], 0.025), cassa([0, 0.30, 0.265], [0.33, 0.022, 0.095], 0.010)], tasti = Array.from({ length: 11 }, (_, i) => osso([-0.275 + i * 0.055, 0.331, 0.18], [-0.275 + i * 0.055, 0.331, 0.33], 0.005, 0.005))
  const a = fondiForme(corpo, 0.055, togli, 0.012), b = fondiForme([naso, denti], 0.01), c = fondiForme(banco, 0.03, tasti, 0.006); return yield* scolpisciPiano((x, y, z) => min(a(x, y, z), b(x, y, z), c(x, y, z)), [-0.38, -0.03, -0.42], [0.38, 0.74, 0.44], 0.0135)
}

const mettiSu = (g, x, y, z, giro, k = 1) => g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), giro), V(k, k, k)))
/** Una fiamma di candela e il suo alone, sempre girate verso chi guarda. */
function fiamme(lumi, uT) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('da', new THREE.InstancedBufferAttribute(new Float32Array(lumi.flatMap(([x, y, z], i) => [x, y, z, i])), 4)); g.instanceCount = lumi.length
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT, uGiorno: LUCE.uGiorno }, vertexShader: 'attribute vec4 da; varying vec2 vU; varying float vS; void main(){ vU=position.xy; vS=da.w; vec4 p=viewMatrix*vec4(da.xyz,1.); p.xy+=position.xy*vec2(.34,.34); p.z+=.05; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec2 vU; varying float vS; uniform float uT; uniform vec4 uGiorno; void main(){ vec2 q=vU*.34; float s=vS*1.7,t=.9+.1*sin(uT*9.+s)*sin(uT*5.3+s); q.x+=.006*sin(uT*6.+s+q.y*40.)*smoothstep(-.02,.06,q.y); float h=(q.y+.030)/(.082*t), w=.0125*sqrt(max(0.,h))*max(0.,1.-h)*2.4, f=h>0.&&h<1.?smoothstep(w,w*.35,abs(q.x)):0.; vec3 c=mix(vec3(1.,.42,.08),vec3(1.,.86,.52),smoothstep(.75,.2,h))*f*2.6+vec3(.10,.22,.9)*f*smoothstep(.25,.0,h); float r=length(vU); c+=vec3(1.,.48,.15)*pow(max(0.,1.-r),2.6)*mix(.16,.5,uGiorno.w)*t; gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }))
  m.frustumCulled = false; m.renderOrder = 4; return m
}
/** Il lucernario: il sole che entra dov'è sottile, e la polvere di ghiaccio che ci brilla dentro. */
function raggio(cima, piede, r, uT) {
  const alto = cima.distanceTo(piede), g = new THREE.CylinderGeometry(r * 0.55, r, alto, 40, 1, true), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT, uGiorno: LUCE.uGiorno, uGrigio: LUCE.uGrigio }, vertexShader: 'varying vec3 vN,vP; varying vec2 vU; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vP=-p.xyz; vU=uv; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec3 vN,vP; varying vec2 vU; uniform float uT,uGrigio; uniform vec4 uGiorno; void main(){ float k=pow(abs(dot(normalize(vN),normalize(vP))),3.), s=.70+.18*sin(vU.x*37.7+uT*.13)+.12*sin(vU.x*88.-uT*.2); float a=k*s*smoothstep(0.,.35,vU.y)*(1.-smoothstep(.9,1.,vU.y))*(.4+.6*vU.y)*smoothstep(.6,3.,length(vP)); gl_FragColor=vec4(mix(vec3(.75,.93,1.),vec3(.35,.5,1.),uGiorno.w)*a*mix(.21,.05,uGiorno.w)*(1.-.6*uGrigio),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }))
  m.position.copy(cima).add(piede).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), cima.clone().sub(piede).normalize()); m.renderOrder = 5; return m
}
function polvere(centro, uT, n = 190) {
  const P = [], K = []; for (let i = 0; i < n; i++) { P.push(centro.x + (caso(i, 1) - 0.5) * 8, centro.y + caso(i, 2) * 5, centro.z + (caso(i, 3) - 0.5) * 8); K.push(caso(i, 4)) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(K, 1))
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT, uGiorno: LUCE.uGiorno, uAlto: { value: 900 }, uTerra: { value: centro.y } }, vertexShader: 'attribute float k; uniform float uT,uAlto,uTerra; varying float vK; void main(){ vec3 q=position; q.y=uTerra+mod(q.y-uTerra-uT*(.04+.06*k),5.); q.xz+=.25*vec2(sin(uT*.31+k*50.),cos(uT*.27+k*70.)); vec4 p=modelViewMatrix*vec4(q,1.); vK=pow(.5+.5*sin(uT*(1.5+3.*k)+k*90.),6.)*smoothstep(.5,1.5,-p.z)*smoothstep(0.,.6,q.y-uTerra)*smoothstep(5.,4.,q.y-uTerra); gl_PointSize=clamp(uAlto*(.010+.010*k)/-p.z,1.,7.); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying float vK; uniform vec4 uGiorno; void main(){ vec2 q=gl_PointCoord*2.-1.; float a=max(0.,1.-length(q)); gl_FragColor=vec4(vec3(.8,.94,1.)*a*a*vK*mix(1.,.35,uGiorno.w),1.);\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 5; return m
}
let metalli = null

export const arreda = {
  /** Dove va ogni cosa: serve prima di costruire, perché le lanterne schiariscono il ghiaccio attorno. */
  prepara(G, note) {
    const S = { canne: [], monete: [], fila: -1, ultima: -9, volo: [] }, alla = (s, l, su = 0) => { const p = G.posto(s, l); return [p.x, G.fondo(s) + su, p.z] }
    for (const [s, k] of [[G.da + 4.5, 1], [G.da + 13, -1], [G.sala - 6.5, 1], [G.sala + 1.6, -1], [G.sala + 6.8, 1], [G.a - 5, -1]]) { const l = k * (G.mezza(s) - 0.34), p = alla(s, l, 0.30); S.lanterne ??= []; S.lanterne.push([p[0], p[1] - 0.10, p[2], s, l]); note.lumi.push([p[0] - G.posto(s).tz * k * 0.25, p[1] + 0.35, p[2] + G.posto(s).tx * k * 0.25, 0.62]) }
    // le canne: due file ai lati della sala, più lunghe in mezzo come sulla facciata di un organo
    for (const k of [1, -1]) { let s = G.sala - 7.6, i = 0; while (s < G.sala + (k > 0 ? 6 : 3.4)) { const u = (s - G.sala + 1) / 7.5, r = 0.115 + 0.10 * (1 - u * u) + 0.03 * caso(i, k + 2), l = k * (G.mezza(s) - 0.36 - 0.12 * caso(i, k + 7)), x = abs(l) / G.mezza(s), alto = max(0, 1 - x * x) ** 0.37 * G.volta(s) + 0.45, fine = 0.98 + 1.25 * u * u + 0.22 * (i % 2) + 0.12 * caso(i, 5); S.canne.push({ s, l, r, alto, fine, i: S.canne.length, n: i, k }); s += r * 1.86; i++ } }
    S.colonna = { s: G.sala + 6.2, l: -2.5, r: 0.42 }; S.baule = { s: G.sala + 10.4, l: -(G.mezza(G.sala + 10.4) - 0.52) }; S.rara = { s: S.colonna.s + 1.7, l: -(G.mezza(S.colonna.s + 1.7) - 1.05) }
    // le monete guidano la linea: larga in sala, sotto le canne, e poi via dall'uscita
    for (let s = G.da - 9, i = 0; s < G.a + 9; s += 3.0, i++) { if (i % 9 === 8) continue; S.monete.push({ s, l: 1.25 * sin((s - G.da) * 0.13) + 1.15 * G.ampio(s) * sin((s - G.sala) * 0.42 + 1.2) }) }
    return S
  },

  * riempi({ G, g, vesti, S, note }) {
    const { da, a, sala } = G, fondo = (s) => G.fondo(s), soffitto = (s, l) => max(0, 1 - (l / G.mezza(s)) ** 2) ** 0.37 * G.volta(s)
    // canne
    for (const c of S.canne) { const p = G.posto(c.s, c.l), y = fondo(c.s) + c.alto; c.x = p.x; c.z = p.z; c.y = fondo(c.s) + c.fine + 0.5; vesti(pendente(p.x, y, p.z, c.alto - c.fine, c.r, c.i + 3, { lati: 14, anelli: 26, tonda: 1, storta: 0.04 }), { spesso: 0.55 + c.r * 3, brina: (s, l, h) => 0.02 + 0.55 * exp(-max(0, h * G.volta(s) - c.fine) * 5) + 0.35 * exp(-max(0, c.alto - h * G.volta(s)) * 1.5), piu: 1.25 }); if (c.i % 12 === 11) yield } yield
    // stalattiti sulla volta, a grappoli; frange di ghiaccioli alle due bocche
    for (let q = 0; q < 26; q++) { const s = da + 5 + (a - da - 10) * (q + 0.5 * caso(q, 1)) / 26, l0 = (caso(q, 2) - 0.5) * 1.35 * G.mezza(s), n = 3 + round(4 * caso(q, 3)); if (abs(s - sala) < 2.4 && abs(l0) < 1.8) continue
      for (let i = 0; i < n; i++) { const s1 = s + (caso(q, i + 9) - 0.5) * 0.9, l = l0 + (caso(q, i + 19) - 0.5) * 0.9, p = G.posto(s1, l), h = (i ? 0.18 + 0.5 * caso(q, i + 29) : 0.45 + 0.75 * caso(q, 5)) * (1 - 0.5 * abs(l) / G.mezza(s)); vesti(pendente(p.x, fondo(s1) + soffitto(s1, l) + 0.22, p.z, h + 0.3, 0.05 + h * 0.10, q * 9 + i, { lati: 9, anelli: 11 }), { spesso: 0.35, brina: 0.08, piu: 1.35 }) } if (q % 6 === 5) yield } yield
    for (const [s0, v] of [[da, 1], [a, -1]]) { for (let i = 0; i < 58; i++) { const t = 0.10 + 0.80 * (i + 0.8 * caso(i, v + 3)) / 58, A = G.parete(s0 + v * (0.05 + 0.5 * caso(i, v + 5)), t), h = 0.14 + 0.95 * caso(i, v + 6) ** 2.4 * sin(PI * t) + 0.22 * max(0, sin(i * 0.55 + v)); vesti(pendente(A[0], A[1] + 0.14, A[2], h + 0.14, 0.022 + h * 0.052, i + v * 70 + 200, { lati: 8, anelli: 11 }), { spesso: 0.22, brina: 0.05, piu: 1.2 }) } yield }
    // gobbe di ghiaccio al piede delle pareti, sotto dove gocciola
    for (let i = 0; i < 34; i++) { const s = da + 3 + (a - da - 6) * caso(i, 41), k = i % 2 ? 1 : -1, l = k * (G.mezza(s) - 0.16 - 0.16 * caso(i, 42)); if (k < 0 && abs(s - S.baule.s) < 1.6 || k > 0 && abs(s - sala + 1) < 1.3 || S.lanterne.some((L) => abs(L[3] - s) < 0.7 && L[4] * k > 0)) continue; const p = G.posto(s, l), r = 0.13 + 0.2 * caso(i, 43), h = r * (0.8 + 1.6 * caso(i, 44)); const q = pendente(0, 0, 0, h + 0.2, r * 1.15, i + 500, { lati: 13, anelli: 12, tonda: 1, storta: 0.2 }); q.rotateX(PI); vesti(q.translate(p.x, fondo(s) + 0.02, p.z), { spesso: 0.5, brina: (s, l, y) => 0.45 - 0.3 * y, piu: 1 }) } yield
    { const C = S.colonna, p = G.posto(C.s, C.l), alto = soffitto(C.s, C.l) + 0.5, q = pendente(p.x, fondo(C.s) + alto, p.z, alto + 0.25, C.r, 77, { lati: 30, anelli: 60, tonda: 1, storta: 0.05 }), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const v = (P.getY(i) - fondo(C.s)) / alto, k = 0.72 + 0.75 * abs(v * 2 - 0.95) ** 2.4 + 0.10 * nuvole(P.getX(i) * 4, P.getY(i) * 1.1, P.getZ(i) * 4, 3); P.setX(i, p.x + (P.getX(i) - p.x) * k); P.setZ(i, p.z + (P.getZ(i) - p.z) * k) } q.computeVertexNormals(); C.x = p.x; C.z = p.z; vesti(q, { spesso: 1.05, brina: (s, l, y) => 0.06 + 0.6 * exp(-y * 9), piu: 1.2 }) } yield
    for (const [x, y, z, s] of S.lanterne) vesti(lanterna(x, y - 0.17, z, s), { spesso: 0.16, brina: 0.22, piu: 1.1 })
    { const s = sala - 1, l = G.mezza(s) - 0.62, p = G.posto(s, l), m = yield* marmotta(); vesti(mettiSu(m, p.x, fondo(s) + 0.10, p.z, atan2(p.tz, -p.tx) + PI, 1.25), { spesso: 0.42, brina: 0.10, piu: 1.45 }) } yield
    // quello che non è ghiaccio
    note.lumi.length && g.add(fiamme(S.lanterne.map(([x, y, z]) => [x, y + 0.03, z]), note.uT)); { const p = G.posto(sala, 0.4), q = G.posto(sala + 0.6, -0.5), y = fondo(sala); g.add(raggio(V(p.x, y + G.volta(sala) + 0.1, p.z), V(q.x, y, q.z), 1.7, note.uT), polvere(V(p.x, y, p.z), note.uT)) }
    { const B = S.baule, p = G.posto(B.s, B.l), o = B.o = new THREE.Group(), c = new THREE.Mesh(stampoBaule(), metalli ??= ricco()), m = B.oro = medagliePremio(14, 0); c.receiveShadow = true; riempiBaule(m); o.add(c, m); o.position.set(p.x, fondo(B.s) + 0.06, p.z); o.rotation.y = atan2(p.tz, -p.tx) + PI; Object.assign(B, { x: p.x, y: o.position.y, z: p.z }); g.add(o) } yield
    for (const m of [...S.monete, S.rara]) { const p = G.posto(m.s, m.l); m.x = p.x; m.z = p.z; m.y = null }
  },

  /** Una canna che suona: la nota e l'onda di luce nel ghiaccio. */
  suona(T, c, forte, suono) { const N = T.note.uNote.value, v = N[T.note.prossima++ % N.length]; v.set(c.x, c.y, c.z, T.note.uT.value); if (!suono) return; const f = NOTA(c.k > 0 ? c.n % 13 : 5 + c.n % 11); suono.nota?.(f, 1.5, 0.085 * forte); suono.nota?.(f * 2.76, 0.5, 0.030 * forte); suono.nota?.(f * 2, 0.9, 0.035 * forte, 0.015) },
  passo(dt, U, T, k) {
    const { R, t } = U, { S, G } = T, d = k.d, M = R.M, P = (this.P ??= new THREE.Object3D()), q = T.qui; if (!S.mucchio) { S.mucchio = new Monete(R.scena, S.monete.length + 1); S.zampillo = new Zampillo(R.scena, 18); for (const m of [...S.monete, S.rara]) m.y = M.altezza(m.x, m.z) + 0.9 }
    const B = S.baule; if (S.letto !== R.A?.record) { S.letto = R.A?.record; S.rara.presa = U.preso(G.id, 'rara') ? -1 : 0; B.preso = U.preso(G.id, 'baule') } B.oro.visible = !B.preso
    const l0 = hypot(d.x - G.centro[0], d.z - G.centro[1]), Q = S.mucchio, y0 = d.y ?? M.altezza(d.x, d.z); Q.inizia(t); Q.uTu.value.set(d.x, y0, d.z)
    if (l0 < 200) {
      const V = (S.vicine ??= []); V.length = 0; const L = [...S.monete, S.rara]; let prese = 0
      L.forEach((m, i) => { const l = hypot(d.x - m.x, d.z - m.z), rara = m === S.rara; m.k = i; m.dist = l
        if (!m.presa && k.puoToccare && l < 1.6 && !d.caduta && abs(y0 + 0.9 - m.y) < 1.5) { S.fila = t - S.ultima < 1.6 ? S.fila + 1 : 0; S.ultima = m.presa = t; prese += rara ? 15 : 1; S.volo.push({ t: 0, x: m.x - d.x, y: m.y - y0, z: m.z - d.z, fila: S.fila, k: rara ? 1.6 : 1, giro: t * 1.9 + i * 0.5 }); if (rara) { m.presa = -1; U.segna(G.id, 'rara'); R.A?.avviso?.('La moneta nascosta! +15', 'bene', 2400) }
          // chi risponde è la canna più vicina
          if (T.dentro) { let c = null, a = 1e9; for (const e of S.canne) { const w = hypot(e.x - m.x, e.z - m.z) + 0.6 * caso(e.i, i); if (w < a) { a = w; c = e } } if (c && a < 9) { this.suona(T, c, 1, R.A?.suono) } } }
        if (m.presa > 0 && t - m.presa > 60 && l > 120) m.presa = 0; if (!m.presa) V.push(m) }); V.sort((a, b) => b.dist - a.dist)
      for (const m of V) { const i = m.k, rara = m === S.rara, su = 0.5 + 0.5 * sin(t * 2.2 - i * 0.55); P.position.set(m.x, m.y + 0.1 * su, m.z); P.rotation.set(0.1 * sin(t * 2.2 - i * 0.5), t * (rara ? 1.2 : 1.9) + i * 0.5, 0, 'YXZ'); P.scale.setScalar(rara ? 1.5 : 1); P.updateMatrix(); Q.metti(P.matrix, m.dist) }
      if (prese) { R.A?.moneta?.(prese); R.A?.fatto?.('moneta', prese); suonaMoneta(R.A?.suono, S.fila) }
    }
    S.volo = S.volo.filter((v) => { v.t += dt / 0.42; const u = min(1, v.t), e = u * u * (3 - 2 * u), ax = sin(d.rotta) * 0.9, az = -cos(d.rotta) * 0.9; if (v.t >= 1) { Q.scoppia(ax, 2.15, az, v.fila); return false } P.position.set(d.x + v.x + (ax - v.x) * e, y0 + v.y + (2.15 - v.y) * e, d.z + v.z + (az - v.z) * e); P.rotation.set(0, v.giro + 15 * u, 0); P.scale.setScalar(v.k * (1 - 0.35 * u)); P.updateMatrix(); Q.metti(P.matrix, 3); return true }); Q.finisci()
    if (!B.preso && T.dentro && k.puoToccare && !d.caduta && q && abs(q.s - B.s) < 1.7 && abs(q.l - B.l) < 2.4) { B.preso = true; B.oro.visible = false; U.segna(G.id, 'baule'); S.zampillo.parti([B.x, B.z, B.y + 0.8]); R.A?.moneta?.(30); R.A?.avviso?.('Il baule nel ghiaccio! +30', 'bene', 2600); vivo.manda('tunnel', { stato: 'baule', id: G.id, x: B.x, z: B.z }); S.canne.forEach((c, i) => { if (i % 9 === 0) S.coda = [...S.coda ?? [], { t: t + i * 0.022, c }] }) }
    S.zampillo.passo(dt, d); if (S.coda?.length) S.coda = S.coda.filter((e) => { if (e.t > t) return true; this.suona(T, e.c, 0.8, R.A?.suono); return false })
    // ogni tanto una goccia, e una canna risponde piano
    if (T.dentro && (S.goccia = (S.goccia ?? 1.5) - dt) < 0) { S.goccia = 1.6 + 3 * Math.random(); const c = S.canne[Math.floor(Math.random() * S.canne.length)]; if (c) this.suona(T, c, 0.22, R.A?.suono) }
  },
}
