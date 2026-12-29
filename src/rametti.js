// I rametti degli alberi da vicino: aghi veri, uno per uno, tutto attorno al legno.
// Sull'albero ci va la foto, scattata all'avvio da tre lati e montata su tre lame incrociate: così ogni rametto ha volume da ogni parte e non è mai un foglio.
// Li mettono sui rami src/fronde.js e i pezzi staccati di src/alberi.js.
import * as THREE from 'three'
import { perLivello } from './qualita.js'

/** foto: punti di lato di una foto (ce ne sono sei per specie). */
export const RAMETTI = { foto: 384 }
perLivello(RAMETTI, { leggera: { foto: 192 }, media: { foto: 256 }, ultra: { foto: 512 } })
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
const V = (x, y, z) => new THREE.Vector3(x, y, z)

// ───────── Le forme: lunghe 1 lungo x, y in su, larghe z. `t` dice quanto si è lontani dall'attacco (per il tremolio).
class Rametto {
  constructor(seme) { this.seme = seme; this.n = 0; this.pos = []; this.nor = []; this.col = []; this.t = []; this.idx = [] }
  r() { return caso(this.seme, ++this.n) }
  punto(p, n, c, t) { this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); this.col.push(...c); this.t.push(t); return this.pos.length / 3 - 1 }
  /** Un ago: una lama che finisce a punta, scura all'attacco. */
  ago(da, verso, lungo, largo, asse, c, t) {
    const l = verso.clone().cross(asse); if (l.lengthSq() < 1e-6) l.set(0, 1, 0); l.normalize().multiplyScalar(largo / 2)
    const n = verso.clone().addScaledVector(asse, -verso.dot(asse)).normalize(), m = da.clone().addScaledVector(verso, lungo * 0.62), b = da.clone().addScaledVector(verso, lungo)
    const i = this.punto(da.clone().sub(l), n, c.map((x) => x * 0.42), t), j = this.punto(da.clone().add(l), n, c.map((x) => x * 0.42), t), k = this.punto(b, n, c.map((x) => x * 1.18), t); this.idx.push(i, j, k)
    if (this.fine) { const u = this.punto(m.clone().sub(l), n, c, t), w = this.punto(m.add(l), n, c, t); this.idx.length -= 3; this.idx.push(i, j, u, u, j, w, u, w, k) } // per la foto: la lama resta larga fin quasi in punta
  }
  /** Il legno: un tondo che si assottiglia lungo P(u). */
  legno(P, r0, r1, tratti, lati, c, t0 = 0, t1 = 1) {
    const giri = []
    for (let j = 0; j <= tratti; j++) { const u = j / tratti, A = P(Math.max(0, u - 0.03)), B = P(Math.min(1, u + 0.03)), d = B.sub(A).normalize(), x = V(0, 1, 0).cross(d); if (x.lengthSq() < 1e-4) x.set(0, 0, 1); x.normalize(); const w = d.clone().cross(x), r = r0 + (r1 - r0) * u, C = P(u)
      giri.push(Array.from({ length: lati }, (_, i) => { const a = i / lati * 6.283185, n = x.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); return this.punto(C.clone().addScaledVector(n, r), n, c.map((v) => v * (0.8 + 0.3 * caso(i, j + this.seme))), t0 + (t1 - t0) * u) })) }
    for (let j = 0; j < tratti; j++) for (let i = 0; i < lati; i++) { const k = (i + 1) % lati; this.idx.push(giri[j][i], giri[j + 1][i], giri[j][k], giri[j][k], giri[j + 1][i], giri[j + 1][k]) }
  }
  /** Aghi tutto attorno a P(u), da u0 a u1: `passo` fra uno e l'altro, `apre` l'angolo col legno, `lungo` quanto sono lunghi. */
  vesti(P, u0, u1, passo, lungo, largo, apre, tinta, { sotto = 1, t0 = 0, t1 = 1 } = {}) {
    const L = P(u1).distanceTo(P(u0)), n = Math.max(4, Math.round(L / passo)); const d = V(0, 0, 0), x = V(0, 0, 0), w = V(0, 0, 0)
    for (let i = 0; i < n; i++) {
      const u = u0 + (u1 - u0) * (i + this.r()) / n, a = i * 2.39996 + 0.7 * this.r(); d.copy(P(Math.min(1, u + 0.02))).sub(P(Math.max(0, u - 0.02))).normalize(); x.set(0, 1, 0).cross(d); if (x.lengthSq() < 1e-4) x.set(0, 0, 1); x.normalize(); w.copy(d).cross(x) // w guarda in su
      const s = Math.sin(a), e = V(0, 0, 0).addScaledVector(x, Math.cos(a)).addScaledVector(w, s), ap = apre * (0.8 + 0.45 * this.r()) * (1 - 0.45 * ((u - u0) / (u1 - u0)) ** 4), verso = d.clone().multiplyScalar(Math.cos(ap)).addScaledVector(e, Math.sin(ap))
      const k = (0.45 + 0.95 * this.r()) * (0.82 + 0.18 * s), c = tinta.map((v, q) => v * k * (q === 0 ? 0.9 + 0.35 * caso(i, this.seme) : 1)); this.ago(P(u), verso.normalize(), lungo * (0.78 + 0.4 * this.r()) * (s < -0.3 ? sotto : 1), largo, d, c, t0 + (t1 - t0) * u)
    }
  }
  chiudi() { const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.pos, 3)); g.setAttribute('normal', f(this.nor, 3)); g.setAttribute('color', f(this.col, 3)); g.setAttribute('piega', f(this.t, 1)); g.setIndex(this.idx); return g }
}
const VERDE = [0.082, 0.140, 0.082], GIOVANE = [0.112, 0.182, 0.098], LEGNO = [0.135, 0.082, 0.047], CEMBRO = [0.105, 0.150, 0.098], PAGLIA = [0.235, 0.170, 0.105], GRIGIO = [0.150, 0.122, 0.100]

/** Abete rosso: l'asse, i rametti ai lati che stanno quasi in piano ma non del tutto, ognuno uno scovolino di aghi corti e fitti. */
function abete(seme) {
  const F = new Rametto(seme); F.fine = true; const asse = (u) => V(u, 0.030 * Math.sin(u * 3) - 0.075 * u * u, 0.030 * Math.sin(u * 4.1 + seme)), p = 0.0036, w = 0.0066
  F.legno(asse, 0.0125, 0.0045, 5, 5, LEGNO); F.vesti(asse, 0.0, 1, p, 0.068, w, 0.88, VERDE, { sotto: 0.8 })
  const lato = (A, L, g, su, l, u, giovane, figli) => { const P = (v) => V(A.x + L * v * Math.cos(g), A.y + L * v * su - 0.14 * L * v * v, A.z + l * L * (v * Math.sin(g) - 0.14 * v * v))
    F.legno(P, 0.0065, 0.0028, 2, 3, LEGNO, u, 1); F.vesti(P, 0.02, 1, p, 0.060, w, 0.88, giovane ? GIOVANE : VERDE, { sotto: 0.8, t0: u, t1: 1 })
    if (figli) for (const [v, q] of [[0.30, 1], [0.50, -1], [0.66, 1]]) lato(P(v), L * (0.46 - 0.22 * v) * (0.8 + 0.4 * F.r()), g + q * 0.62 * l * (l > 0 ? 1 : -1), su + (F.r() - 0.5) * 0.4, l, u, true, false) }
  for (let i = 0; i < 13; i++) { const u = 0.06 + 0.070 * i + 0.02 * F.r(), l = i % 2 ? 1 : -1, L = 0.44 * (1 - 0.66 * u) * (0.8 + 0.35 * F.r()); lato(asse(u), L, 0.95 - 0.25 * u, (F.r() - 0.55) * 0.55, l, u, i > 8, L > 0.19) }
  return F.chiudi()
}
/** Cirmolo: un pennacchio di aghi lunghi a mazzetti di cinque, in fondo a un rametto nudo e grosso. */
function cembro(seme) {
  const F = new Rametto(seme), fitto = 2.4; F.fine = true; const asse = (u) => V(u * 0.62, 0.10 * u * u, 0.03 * Math.sin(u * 3 + seme)), N = 64
  F.legno(asse, 0.0088, 0.0050, 5, 6, [0.098, 0.082, 0.068])
  for (let i = 0; i < N; i++) { const u = 0.14 + 0.86 * (i + 0.6 * F.r()) / N, a = i * 2.39996, A = asse(u), ap = 1.20 - 0.95 * ((u - 0.14) / 0.86) ** 1.6 + 0.16 * F.r(), e = V(0, Math.sin(a), Math.cos(a)), d = V(Math.cos(ap), 0.10, 0).addScaledVector(e, Math.sin(ap)).normalize(), k = 0.45 + 0.85 * F.r()
    for (let q = 0; q < 5; q++) { const b = q * 1.2566 + a, f = V(0, Math.sin(b), Math.cos(b)), v = d.clone().addScaledVector(f, 0.19).normalize(); F.ago(A, v, 0.33 * (0.8 + 0.35 * F.r()), 0.0058, V(1, 0, 0), CEMBRO.map((x) => x * k * (0.9 + 0.25 * F.r())), u) } }
  return F.chiudi()
}
/** Larice d'inverno: legno sottile e nodoso, coi rametti corti a bottone dove stavano gli aghi e qualche pigna rimasta. */
function larice(seme) {
  const fitto = 2.4, F = new Rametto(seme), asse = (u) => V(u, -0.10 * u * u + 0.02 * Math.sin(u * 7 + seme), 0.045 * Math.sin(u * 4.3 + seme)), lati = fitto > 1 ? 4 : 3
  const nodi = (P, L, u0) => { const n = Math.round(L / (fitto > 1 ? 0.033 : 0.05)); for (let i = 1; i < n; i++) { const u = i / n, a = i * 2.4, A = P(u), d = V(0.25, Math.sin(a), Math.cos(a)).normalize(); F.legno((v) => A.clone().addScaledVector(d, 0.013 * v), 0.0046, 0.0032, 1, 3, PAGLIA.map((x) => x * 0.72), u0, u0) } }
  F.legno(asse, 0.0084, 0.0024, 6, lati, PAGLIA); nodi(asse, 1, 0.5)
  for (let i = 0; i < 9; i++) { const u = 0.10 + 0.095 * i + 0.03 * F.r(), l = i % 2 ? 1 : -1, L = 0.40 * (1 - 0.55 * u) * (0.65 + 0.6 * F.r()), g = 0.85 + 0.3 * F.r(), su = (F.r() - 0.5) * 0.8, A = asse(u), P = (v) => V(A.x + L * v * Math.cos(g), A.y + L * (v * su - 0.28 * v * v), A.z + l * L * v * Math.sin(g))
    F.legno(P, 0.0048, 0.0018, 3, lati, PAGLIA.map((x) => x * 1.12), u, 1); nodi(P, L, u) }
  for (let k = 0; k < 2; k++) { const u = 0.42 + 0.3 * k + 0.1 * F.r(), A = asse(u); F.legno((v) => V(A.x, A.y + 0.008 + 0.048 * v, A.z), 0.014, 0.005, 2, 5, [0.135, 0.092, 0.062], u, u) }
  return F.chiudi()
}
/** Latifoglia spoglia: ogni rametto si divide in due, coi getti che salgono e le gemme in punta e ai nodi. */
function foglia(seme) {
  const F = new Rametto(seme), gemma = (A, d, c = 1) => F.legno((v) => A.clone().addScaledVector(d, 0.019 * v), 0.0052, 0.0020, 1, 4, [0.165 * c, 0.098 * c, 0.076 * c], 1, 1)
  const cresce = (A, d, L, r, g, t) => { // d: il verso; g: quante volte si è già diviso
    const via = V(0, F.r() - 0.5, F.r() - 0.5).multiplyScalar(0.24), P = (v) => A.clone().addScaledVector(d, L * v).addScaledVector(via, L * v * v), t1 = Math.min(1, t + L), B = P(1), W = B.clone().sub(P(0.85)).normalize()
    F.legno(P, r, r * 0.66, 3, 4, GRIGIO.map((x) => x * (1 + 0.14 * g)), t, t1)
    for (let k = 1; k < 4; k++) { const e = V(0.5, Math.sin(k * 2.4 + g), Math.cos(k * 2.4 + g)).normalize(); if (g && k & 1) gemma(P(k * 0.25), e, 0.9) }
    if (g === 3 || L < 0.09) { gemma(B, W); return }
    const a = F.r() * 6.283, x = V(0, 1, 0).cross(W).normalize(), y = W.clone().cross(x), e = x.multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a)), apri = (q, l) => W.clone().multiplyScalar(Math.cos(q)).addScaledVector(e, l * Math.sin(q)).add(V(0.12, 0, 0)).normalize()
    cresce(B, apri(0.24, 1), L * (0.76 + 0.12 * F.r()), r * 0.68, g + 1, t1); cresce(B, apri(0.62, -1), L * (0.60 + 0.16 * F.r()), r * 0.56, g + 1, t1)
    if (g < 2) for (const [u, l] of [[0.42, 1], [0.70, -1]]) { const b = a + 1.57, k = V(0, 1, 0).cross(W).normalize(), f = k.clone().multiplyScalar(Math.cos(b)).addScaledVector(W.clone().cross(k), Math.sin(b)); cresce(P(u), W.clone().multiplyScalar(0.72).addScaledVector(f, 0.69 * l).normalize(), L * 0.56, r * 0.46, g + 2, t + L * u) }
  }
  cresce(V(0, 0, 0), V(1, 0.02, 0.02).normalize(), 0.33, 0.0115, 0, 0); return F.chiudi()
}
const SPECIE = { abete, cembro, larice, foglia }, SEMI = [3, 8]
/** Quanto è largo ogni rametto (mezza larghezza, vista per vista) e dove comincia e finisce: le lame sono tagliate su misura. */
export const TAGLIE = { abete: { mezza: [0.39, 0.27, 0.27], da: -0.03, a: 1.07 }, cembro: { mezza: [0.40, 0.40, 0.40], da: -0.03, a: 1.0 }, larice: { mezza: [0.40, 0.30, 0.30], da: -0.03, a: 1.04 }, foglia: { mezza: [0.41, 0.41, 0.41], da: -0.02, a: 1.06 } }
export const VISTE = 3, RIGHE = ['abete', 'larice', 'cembro', 'foglia'], COLONNE = VISTE * 2
const LATO = 0.42 // mezza larghezza di una foto; in lungo va da −0,04 a 1,08
/** Il riquadro della foto: specie, quale dei due rametti, vista. */
export const riquadro = (specie, quale, vista) => [(quale * VISTE + vista) / COLONNE, RIGHE.indexOf(specie) / RIGHE.length, 1 / COLONNE, 1 / RIGHE.length]
/** Da (lungo, di traverso) del rametto alle coordinate della foto. */
export const inFoto = ([x, y, w, h], lungo, lato) => [x + w * (0.5 + 0.5 * lato / LATO), y + h * (lungo + 0.04) / 1.12]

const veri = {}
export const rametto = (specie, quale) => veri[specie + quale] ??= SPECIE[specie](SEMI[quale] + RIGHE.indexOf(specie) * 20)

/** Le foto di tutti i rametti, da tre lati a 60 gradi. Si scattano una volta sola, all'avvio, e costano pochi millesimi. */
export function fotografaRametti(r) {
  const W = RAMETTI.foto, H = Math.round(W * 1.12 / (LATO * 2)), rt = new THREE.WebGLRenderTarget(W * COLONNE, H * RIGHE.length, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); rt.texture.colorSpace = THREE.SRGBColorSpace; rt.texture.anisotropy = 4
  const scatta = () => {
    const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-LATO, LATO, 1.08, -0.04, 0.1, 5), mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); mat.blending = THREE.NoBlending
    mat.onBeforeCompile = (q) => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFondo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFondo=dot(position-vec3(position.x,0.,0.),normalize(vec3(0.,cameraPosition.yz)));'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFondo;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(.66,1.10,smoothstep(-.14,.10,vFondo));') } // chi sta dietro è in ombra
    const alfa = r.getClearAlpha(), fondo = r.getClearColor(new THREE.Color()), auto = r.autoClear, tono = r.toneMapping, ombre = r.shadowMap.autoUpdate; r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.shadowMap.autoUpdate = false
    rt.scissorTest = true
    RIGHE.forEach((specie, j) => { for (let q = 0; q < 2; q++) { const g = SPECIE[specie](SEMI[q] + j * 20), o = new THREE.Mesh(g, mat); o.frustumCulled = false; s.add(o)
      for (let k = 0; k < VISTE; k++) { const a = k * Math.PI / VISTE, su = V(0, Math.cos(a), Math.sin(a)); c.position.copy(su).multiplyScalar(2); c.up.set(1, 0, 0); c.lookAt(0, 0, 0); c.updateMatrixWorld()
        const x = (q * VISTE + k) * W; rt.viewport.set(x, j * H, W, H); rt.scissor.set(x, j * H, W, H); r.setRenderTarget(rt); const f = specie === 'larice' ? PAGLIA : specie === 'cembro' ? CEMBRO : specie === 'foglia' ? GRIGIO : VERDE; r.setClearColor(new THREE.Color(...f.map((v) => v * 0.8)), 0); r.clear(); r.render(s, c) }
      s.remove(o); g.dispose() } })
    r.setRenderTarget(null); rt.scissorTest = false; r.autoClear = auto; r.toneMapping = tono; r.shadowMap.autoUpdate = ombre; r.setClearColor(fondo, alfa); mat.dispose()
  }
  return { rt, trama: rt.texture, scatta, W, H }
}
