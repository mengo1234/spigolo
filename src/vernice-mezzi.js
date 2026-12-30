// La vernice su quello che si muove e su quello che è fatto di buchi: auto (lamiera e vetri), autobus, spazzaneve, gatti e motoslitte, e le reti a bordo pista.
// Ogni mezzo sporcato ha le sue macchie nelle sue coordinate: quando parte se le porta via. Le facce sono quelle vere del modello, con il ritaglio di sangue-muri.js e la pelle di vernice.js.
//   .prova(q)    una palla in volo: se in questo quadro batte su un mezzo o su una rete lo sporca e torna vero · .passo(dt) · .via()
import * as THREE from 'three'
import { cose } from './abitacolo.js'
import { protetto } from './armi.js'
import { SEGGIOLINO } from './occupanti-auto.js'
import { perLivello } from './qualita.js'
import { SangueMuri } from './sangue-muri.js'
import { Fascia } from './vernice-fascia.js'
import { NOMI, PELLE_GLSL, TINTE } from './vernice-pelle.js'
import { materiaMuri, RUMORE } from './vernice.js'

/** mezzi: quanti restano sporchi insieme (poi si lava il più vecchio); toppe: macchie sulle reti. */
export const MISURE = { mezzi: 5, toppe: 90 }
perLivello(MISURE, { leggera: { mezzi: 2, toppe: 30 }, media: { mezzi: 3, toppe: 60 }, ultra: { mezzi: 5, toppe: 90 } })
const CELLA = 0.3, TOPPE = 90, FACCE = 10, a = (l) => l[Math.random() * l.length | 0], limita = (v, p, q) => Math.min(q, Math.max(p, v)), UNO = new THREE.Matrix4(), M1 = new THREE.Matrix4(), V = new THREE.Vector3(), chiave = (i, j, k) => (i + 64) * 65536 + (j + 64) * 256 + k + 128

// ───────── Le facce di un modello, a caselle: una palla guarda solo quelle dove passa
const INDICI = new WeakMap()
export class Indice {
  /** maglie: [[geometria, matrice o null, vero se gira]], nelle coordinate del mezzo. Si riempie un po' per volta: .avanti(ms) torna vero quando è finito. */
  constructor(maglie) { Object.assign(this, { maglie, celle: new Map(), facce: [], a: new THREE.Vector3(1e9, 1e9, 1e9), b: new THREE.Vector3(-1e9, -1e9, -1e9), fatto: false, E: { R: { matrixWorld: UNO, parent: true }, buttato: false } }); this.giro = this.riempi() }
  avanti(ms = 1.5) { if (this.fatto) return true; const t = performance.now(); do if (this.giro.next().done) return (this.fatto = true); while (performance.now() - t < ms); return false }
  *riempi() {
    for (const [g, m, gira] of this.maglie) { const P = g.attributes.position, N = g.attributes.normal, W = g.attributes.fatto, I = g.index?.array, da = g.drawRange.start, n = Math.min(I?.length ?? P.count, da + (Number.isFinite(g.drawRange.count) ? g.drawRange.count : 1e9)), e = m?.elements, o = { geometry: g }
      for (let i = da; i + 2 < n; i += 3) { if (i % 768 === 0) yield; const q = I ? [I[i], I[i + 1], I[i + 2]] : [i, i + 1, i + 2], T = []; for (const w of q) { const x = P.getX(w), y = P.getY(w), z = P.getZ(w); if (e) T.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); else T.push(x, y, z) }
        let f = FACCIA(T, this.E); if (!f) continue; if (N) { let d = 0; for (const w of q) { const x = N.getX(w), y = N.getY(w), z = N.getZ(w), [a, b, c] = f.n; d += e ? (e[0] * x + e[4] * y + e[8] * z) * a + (e[1] * x + e[5] * y + e[9] * z) * b + (e[2] * x + e[6] * y + e[10] * z) * c : x * a + y * b + z * c } if (d < 0) { q.reverse(); f = FACCIA([...T.slice(6), ...T.slice(3, 6), ...T.slice(0, 3)], this.E) } } /* certe portiere hanno le facce girate al contrario */ f.o = m ? null : o; f.i = q; f.ruota = !!gira || !!W && q.every((w) => W.getX(w) > 1.5 && W.getX(w) < 2.5 && W.getZ(w) > 0) /* gira: lo stesso conto di auto.js */; const k = this.facce.push(f) - 1; this.a.min(V.fromArray(f.a)); this.b.max(V.fromArray(f.b))
        const c = (v) => limita(Math.floor(v / CELLA), -60, 60); for (let x = c(f.a[0]); x <= c(f.b[0]); x++) for (let y = c(f.a[1]); y <= c(f.b[1]); y++) for (let z = c(f.a[2]); z <= c(f.b[2]); z++) { const w = chiave(x, y, z), L = this.celle.get(w); if (L) L.push(k); else this.celle.set(w, [k]) } } }
  }
  /** Le facce nelle caselle di una scatola. */
  dentro(x0, y0, z0, x1, y1, z1) { const S = new Set(), c = (v) => limita(Math.floor(v / CELLA), -60, 60); for (let x = c(x0); x <= c(x1); x++) for (let y = c(y0); y <= c(y1); y++) for (let z = c(z0); z <= c(z1); z++) for (const k of this.celle.get(chiave(x, y, z)) ?? []) S.add(k); return [...S].map((k) => this.facce[k]) }
}
const FACCIA = SangueMuri.prototype.faccia, SOLO = { firma: () => 1 }

/** Le macchie di un mezzo: quelle dei muri, ma nelle sue coordinate. */
class Pelle extends SangueMuri {
  constructor(scena, U) { super(scena, U.uF, materiaMuri); this.U.uF = U.uF; this.m.renderOrder = 5.1; this.m.matrixAutoUpdate = false; this.m.name = 'vernice-mezzo'; this.m.userData.senzaPiede = true; this.fascia = new Fascia(this, this.U) }
  get brecce() { return SOLO }
  facceDi(Q) { const [x, y, z] = Q.p, r = Math.max(0.12, Q.larga, Q.lunga) * 1.5, giu = r > 0.13 ? 0.65 : r; return this.I.dentro(x - r, y - giu, z - r, x + r, y + r, z + r).filter((f) => !f.ruota) } // la ruota gira e la macchia no: restava sospesa in aria
  batte(px, py, pz, x, y, z) { this.zona = { F: this.I.dentro(Math.min(px, x), Math.min(py, y), Math.min(pz, z), Math.max(px, x), Math.max(py, y), Math.max(pz, z)), E: [], t: this.t }; return this.zona.F.length ? this.tocca(px, py, pz, x - px, y - py, z - pz) : null }
  via() { super.via(); this.fascia?.via() }
}

// ───────── Sulle reti: la vernice resta sui fili, e dove ce n'è tanta chiude le maglie con un velo
function materiaRete(U) {
  const m = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.25, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = U.uT; const vari = 'varying vec4 vPiano; varying vec4 vCome; varying vec3 vTinta;\n'
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 piano,come; attribute vec3 tinta;\n' + vari).replace('#include <begin_vertex>', '#include <begin_vertex>\nvPiano=piano; vCome=come; vTinta=tinta;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT;\n' + vari + RUMORE + PELLE_GLSL + 'float vAlta,vEta;')
      .replace('#include <map_fragment>', `vEta=max(0.,uT-vCome.y); { vec2 p=vPiano.xy; float R=vCome.x*(1.-.4*exp(-vEta/.08)), giu=1.+.9*(1.-exp(-vEta/3.)); if(p.y>0.) p.y/=giu;
        float f=1.-length(p)/R+(vn(vPiano.xy*34.+vCome.z)-.5)*.55+(vn(vPiano.xy*90.+vCome.z)-.5)*.22;
        vec2 k=vec2(vPiano.z+vPiano.w,vPiano.z-vPiano.w)*4., d=abs(fract(k+.5)-.5), px=max(fwidth(k),vec2(1e-4)); // i fili: le stesse diagonali della trama in arredo.js
        float largo=.100+.07*clamp(f,0.,1.), filo=max(1.-smoothstep(largo-px.x,largo+px.x,d.x),1.-smoothstep(largo-px.y,largo+px.y,d.y)); vec2 c=floor(k); float chiusa=smoothstep(.0,.08,f*.95-.12-fract(sin(dot(c,vec2(12.98,78.23))+vCome.z)*43758.5)*.75);
        float a=smoothstep(.0,.10,f)*max(filo,chiusa*.93); if(a<.02) discard; vAlta=clamp(f*.8,0.,1.)*mix(.6,1.,filo); diffuseColor=vec4(vernColore(vTinta,vAlta,vEta),a); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vernRuvida(vEta,vAlta);').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nvernLuce(reflectedLight,1.,vEta);')
  }
  m.customProgramCacheKey = () => 'vernice-rete'; return m
}
class Reti {
  constructor(scena, U) {
    const g = this.g = new THREE.BufferGeometry(), n = TOPPE * FACCE * 3; for (const [k, l] of [['position', 3], ['normal', 3], ['piano', 4], ['come', 4], ['tinta', 3]]) { const q = new THREE.BufferAttribute(new Float32Array(n * l), l); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q) } g.setDrawRange(0, 0)
    this.m = new THREE.Mesh(g, materiaRete(U)); this.m.name = 'vernice-reti'; this.m.frustumCulled = false; this.m.receiveShadow = true; this.m.renderOrder = 5.2; this.m.visible = false; this.m.userData.senzaPiede = true; scena.add(this.m); this.L = []; this.i = 0; this.t = 0
  }
  /** Dove il tratto della palla attraversa la maglia. */
  tocca(maglia, q) {
    const g = maglia.geometry, P = g.attributes.position, I = g.index.array, e = maglia.matrixWorld.elements, d = [q.x - q.px, q.y - q.py, q.z - q.pz], v = (w) => { const x = P.getX(w), y = P.getY(w), z = P.getZ(w); return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]] }
    for (let i = 0; i < I.length; i += 3) { const A = v(I[i]); if (Math.abs(A[0] - q.x) > 4 || Math.abs(A[2] - q.z) > 4) continue; const B = v(I[i + 1]), C = v(I[i + 2]), u = B.map((s, k) => s - A[k]), w = C.map((s, k) => s - A[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1, g_ = (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / l; if (Math.abs(g_) < 1e-6) continue
      const t = (n[0] * (A[0] - q.px) + n[1] * (A[1] - q.py) + n[2] * (A[2] - q.pz)) / l / g_; if (t < 0 || t > 1) continue; const p = [q.px + d[0] * t, q.py + d[1] * t, q.pz + d[2] * t], r = p.map((s, k) => s - A[k]), uu = u[0] ** 2 + u[1] ** 2 + u[2] ** 2, ww = w[0] ** 2 + w[1] ** 2 + w[2] ** 2, uw = u[0] * w[0] + u[1] * w[1] + u[2] * w[2], ru = r[0] * u[0] + r[1] * u[1] + r[2] * u[2], rw = r[0] * w[0] + r[1] * w[1] + r[2] * w[2], D = uu * ww - uw * uw, s1 = (ru * ww - rw * uw) / D, s2 = (rw * uu - ru * uw) / D
      if (s1 >= -1e-6 && s2 >= -1e-6 && s1 + s2 <= 1 + 1e-6) return { p, n: n.map((s) => -s / l * Math.sign(g_)) } }
    return null
  }
  metti(maglia, C, R, c, t) {
    const o = this.L.find((o) => o.maglia === maglia && o.c === c && t - o.nata < 6 && Math.hypot(o.p[0] - C.p[0], o.p[1] - C.p[1], o.p[2] - C.p[2]) < o.R * 0.5); if (o) { o.R = Math.min(0.24, Math.sqrt(o.R * o.R + 0.3 * R * R)); this.scrivi(o); return o } // si insiste: si allarga
    const tante = Math.min(TOPPE, MISURE.toppe), i = this.i++ % tante, Q = { i, maglia, p: C.p, n: C.n, R, c, nata: t, seme: Math.random() * 50 }; this.L = this.L.filter((q) => q.i !== i); this.L.push(Q); this.scrivi(Q); this.g.setDrawRange(0, Math.min(tante, this.i) * FACCE * 3); this.m.visible = true; return Q
  }
  /** Le facce della maglia attorno alla macchia: si riscrivono quando la rete si piega. */
  scrivi(Q) {
    const g = Q.maglia.geometry, P = g.attributes.position, W = g.attributes.uv, I = g.index.array, e = Q.maglia.matrixWorld.elements, A = this.g.attributes, da = Q.i * FACCE * 3, l = Math.hypot(Q.n[0], Q.n[2]) || 1, u = [Q.n[2] / l, 0, -Q.n[0] / l], T = TINTE[NOMI[Q.c]], r = Q.R * 2.2; let k = 0; Q.versione = P.version
    if (Q.scelte && Q.r >= r) { for (const w of Q.scelte) posto(this, w) } else { const S = Q.scelte = []; Q.r = r; const M = 0.6 + r; for (let i = 0; i < I.length && k < FACCE * 3; i += 3) { const X = [0, 1, 2].map((j) => V.fromBufferAttribute(P, I[i + j]).applyMatrix4(Q.maglia.matrixWorld).toArray()), f = (j) => [Math.min(...X.map((x) => x[j])), Math.max(...X.map((x) => x[j]))]; if ([0, 2].every((j) => { const [p, q] = f(j); return p < Q.p[j] + M * 0.6 && q > Q.p[j] - M * 0.6 }) && X.some((x) => Math.abs((x[0] - Q.p[0]) * Q.n[0] + (x[2] - Q.p[2]) * Q.n[2]) < 0.5)) for (let j = 0; j < 3; j++) { S.push(I[i + j]); posto(this, I[i + j]) } } }
    function posto(io, w) { const x = P.getX(w), y = P.getY(w), z = P.getZ(w), X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14], i = da + k++; A.position.setXYZ(i, X, Y, Z); A.normal.setXYZ(i, ...Q.n); const F = Q.fisse ??= new Map(); let s = F.get(w); if (!s) F.set(w, (s = [(X - Q.p[0]) * u[0] + (Z - Q.p[2]) * u[2], Q.p[1] - Y])); A.piano.setXYZW(i, s[0], s[1], W.getX(w), W.getY(w)); A.come.setXYZW(i, Q.R, Q.nata, Q.seme, 0); A.tinta.setXYZ(i, ...T) }
    for (; k < FACCE * 3; k++) A.position.setXYZ(da + k, 0, -1e4, 0); for (const q of Object.values(A)) { q.addUpdateRange(da * q.itemSize, FACCE * 3 * q.itemSize); q.needsUpdate = true }
  }
  passo(t) { this.t = t; for (const Q of this.L) if (Q.versione !== Q.maglia.geometry.attributes.position.version) this.scrivi(Q); this.m.visible = this.L.length > 0 || this.prova > 0 }
  via() { this.L = []; this.i = 0; this.g.setDrawRange(0, 0); this.m.visible = false }
}

/** Un'auto in marcia col seggiolino porta un bambino (occupanti-auto.js): non si sporca, come non si ruba. Lo stesso conto di auto.js, che lo fa solo quando la disegna. */
const colBimbo = (p, m) => !!p.chi && !!((p.cose ?? cose(p.s * 977 + p.k, m.dentro, { ferma: false, accanto: p.chi[1] > 0 })) & SEGGIOLINO)
const piccolo = (p) => protetto(p) || !!(p.rif && protetto(p.rif)) || !!p.spec?.forma?.bambino

export class VerniceMezzi {
  /** V: la Vernice; mondo: Mondo (paese.macchine, paese.traffico, mezzi, barriere: quello che c'è). */
  constructor(vernice, mondo) { Object.assign(this, { V: vernice, M: mondo, sporchi: [], vicini: [], reti: new Reti(vernice.scena, vernice.U) }) }

  /** I mezzi attorno a un punto: { chi, k (modello), indice(), m() la matrice di adesso }. */
  *attorno(x, z, r) {
    const P = this.M.paese, K = P?.macchine, Z = this.M.mezzi, G = Z?.autisti?.auto, lontano = (e) => Math.hypot(e[12] - x, e[14] - z) > r, auto = (p, m) => ({ chi: p, k: p.k, m, indice: () => indiceDi(K.modelli[p.k].livelli[0], () => [[K.modelli[p.k].livelli[0], null]]) })
    if (K?.modelli) {
      for (let i = Math.floor((x - r) / 16); i <= Math.floor((x + r) / 16); i++) for (let j = Math.floor((z - r) / 16); j <= Math.floor((z + r) / 16); j++) for (const p of K.celle.get(i * 8192 + j) ?? []) if (!lontano(p.m.elements) && K.posti.includes(p)) yield auto(p, () => p.m)
      for (const c of P.traffico?.auto ?? []) if (!c.nascosta && !c.proprio && !c.spazza && c.posa?.modello && c.posa.modello === K.modelli[c.posa.k] && !lontano(c.posa.m.elements)) yield { ...auto(c.posa, () => c.posa.m), bimbo: colBimbo(c.posa, K.modelli[c.posa.k]) }
    }
    const visti = new Set(); for (const q of [G?.cand, ...(Z?.lista ?? [])]) { if (!q || q.perso) continue; const A = q.vera; if (A) { if (visti.has(A) || !A.g.visible || !A.p || !K?.modelli) continue; visti.add(A); const e = A.telaio.matrixWorld.elements; if (!lontano(e)) yield { ...auto(A.p, () => A.telaio.matrixWorld), chi: A } } else { const g = q.visto?.telaio; if (g?.isObject3D && !lontano(g.matrixWorld.elements)) yield this.gruppo(g) } }
    for (const n of ['bus', 'spazza']) { const g = G?.vive?.mezzi?.[n]?.g; if (g?.visible && !lontano(g.matrixWorld.elements)) yield { ...this.gruppo(g), bimbo: n === 'bus' && !!G.vive.bordo?.dentro?.some(piccolo) } }
  }
  gruppo(g) { return { chi: g, k: g, m: () => g.matrixWorld, indice: () => indiceDi(g.children.find((o) => o.name === 'autobus-vero' && o.visible) ?? g /* quando arriva il modello vero la forma si rifà */, () => maglieDi(g)) } }

  /** Una volta per quadro: chi c'è vicino alle palle in volo. */
  guarda() {
    const L = this.V.volo; if (this.quadro === this.V.t) return this.vicini; this.quadro = this.V.t; this.vicini.length = 0; if (!L.length) return this.vicini; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of L) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z) }
    for (const b of this.attorno((x0 + x1) / 2, (z0 + z1) / 2, Math.min(60, Math.hypot(x1 - x0, z1 - z0) / 2 + 14))) { const I = b.indice(); if (!I.avanti(1.5)) continue; b.I = I; b.M = b.m(); b.inv = new THREE.Matrix4().copy(b.M).invert(); const era = this.mosse?.get(b.chi); b.prima = era ? new THREE.Matrix4().copy(era).invert() : b.inv; (b.ricorda = new THREE.Matrix4()).copy(b.M); this.vicini.push(b) }
    this.mosse = new Map(this.vicini.map((b) => [b.chi, b.ricorda])); return this.vicini
  }
  pelle(b) {
    let S = this.sporchi.find((s) => s.chi === b.chi); if (S) return S
    if (this.sporchi.length >= MISURE.mezzi) { S = this.sporchi.shift(); S.pelle.via() } else S = { pelle: this.libere?.pop() ?? new Pelle(this.V.scena, this.V.U) }
    S.chi = b.chi; S.k = b.k; S.m = b.m; S.conta = S.cerca = 0; S.bimbo = false; S.pelle.I = b.I; S.pelle.t = this.V.t; this.sporchi.push(S); this.posa(S); return S
  }
  posa(S) { const m = S.pelle.m; m.matrix.copy(S.m()); m.matrixWorld.copy(m.matrix); m.matrixWorldNeedsUpdate = false; (S.dove ??= new THREE.Vector3()).setFromMatrixPosition(m.matrix) }

  prova(q) {
    if (q.px === undefined) return false; for (const b of this.guarda()) {
      const e = b.M.elements; if (Math.hypot(q.x - e[12], q.z - e[14]) > 8) continue; const A = new THREE.Vector3(q.px, q.py, q.pz).applyMatrix4(b.prima), B = new THREE.Vector3(q.x, q.y, q.z).applyMatrix4(b.inv), { a: p0, b: p1 } = b.I; if (Math.max(A.x, B.x) < p0.x || Math.min(A.x, B.x) > p1.x || Math.max(A.y, B.y) < p0.y || Math.min(A.y, B.y) > p1.y || Math.max(A.z, B.z) < p0.z || Math.min(A.z, B.z) > p1.z) continue
      const prova = this.occhio ??= Object.assign(Object.create(Pelle.prototype), { t: 0, L: [] }); prova.I = b.I; const C = prova.batte(A.x, A.y, A.z, B.x, B.y, B.z); if (!C) continue
      const p = new THREE.Vector3(...C.p).applyMatrix4(b.M), n = new THREE.Vector3(...C.F.n).transformDirection(b.M); if (b.bimbo || this.V.vietato(p.x, p.y, p.z)) return true // sparisce: né segno né schizzi
      if (!C.F.ruota) this.sporca(this.pelle(b).pelle, q, C, B.sub(A)); this.V.schizza(q, p.x + n.x * 0.02, p.y + n.y * 0.02, p.z + n.z * 0.02, [n.x, n.y, n.z], Math.hypot(q.vx, q.vy, q.vz)); this.V.batte?.('legno', q); return true
    }
    return this.rete(q)
  }
  /** Le stesse regole dei muri (vernice.js, muro): il getto fa una fascia, la palla una macchia, le gocce puntini. */
  sporca(P, q, C, d) {
    P.zona = { F: [], E: [], t: this.V.t }; const l = d.length() || 1, u = { x: d.x / l, y: d.y / l, z: d.z / l }, v = Math.hypot(q.vx, q.vy, q.vz), n = C.F.n, piatto = 1 + n[0] * u.x + n[1] * u.y + n[2] * u.z, R = q.r * 3.1 * (0.8 + v * 0.028), c = q.c * 32
    if (q.getto && !q.figlia && q.r > 0.009) P.fascia.batte(C, u, q.c, limita(R * 0.52, 0.022, 0.06)); else if (q.r > 0.013) { P.metti(C, u, (piatto > 0.4 ? a([3, 4, 5]) : a(q.sola ? [0, 1, 2] : [0, 1, 2, 6, 7, 8])) + c, R * (q.sola ? 1.5 : 1.15), 1); if (q.sola) P.metti(C, u, a([12, 13]) + c, R * 2.6, 1) } else P.metti(C, u, a([9, 10]) + c, R * 0.8, 1)
  }
  /** Una rete ferma gran parte di una palla densa; le gocce piccole passano quasi tutte dai buchi. */
  rete(q) {
    const B = this.M.barriere; if (!B?.celle || q.oltre) return false; const L = B.celle.get(Math.floor(q.x / 12) * 8192 + Math.floor(q.z / 12)); if (!L) return false
    for (const s of L) { if (!s.maglia?.geometry?.attributes.uv || s.tipo !== 'rete') continue; const dx = s.bx - s.ax, dz = s.bz - s.az, lato = (x, z) => (x - s.ax) * dz - (z - s.az) * dx, w = 0.35 * Math.hypot(dx, dz), l0 = lato(q.px, q.pz), l1 = lato(q.x, q.z); if ((l0 > w && l1 > w) || (l0 < -w && l1 < -w)) continue // la pancia della rete sta entro un palmo dalla linea
      const C = this.reti.tocca(s.maglia, q); if (!C) continue; if (this.V.vietato(...C.p)) return true; if (Math.random() < (q.r > 0.013 ? 0.22 : 0.65)) { q.oltre = true; return false }
      const v = Math.hypot(q.vx, q.vy, q.vz); this.reti.metti(s.maglia, C, limita(q.r * 3.4 * (0.8 + v * 0.028) * (q.sola ? 1.5 : 1.2), 0.02, 0.24), q.c, this.V.t); this.V.batte?.('giacca', q); if (q.r > 0.013) this.V.schizza(q, C.p[0] - C.n[0] * 0.05, C.p[1], C.p[2] - C.n[2] * 0.05, C.n.map((k) => -k), v * 0.6); return true }
    return false
  }
  scalda() { this.reti.prova = 8; this.reti.m.visible = true }
  /** Le forme dei mezzi attorno a chi ha l'arma in mano si preparano prima, poco per quadro: se no la prima palla ci passava attraverso. */
  prepara(x, z) { this.attesa = this.attesa?.filter((I) => !I.fatto) ?? []; if (this.attesa.length) return void this.attesa[0].avanti(0.8); if (this.V.t < (this.poi ?? 0)) return; this.poi = this.V.t + 0.5; for (const b of this.attorno(x, z, 32)) { const I = b.indice(); if (!I.fatto && !this.attesa.includes(I)) this.attesa.push(I) } }
  passo(dt) {
    const t = this.V.t; if (this.reti.prova > 0) this.reti.prova -= dt; this.reti.passo(t)
    for (let i = this.sporchi.length - 1; i >= 0; i--) { const S = this.sporchi[i]; if ((S.conta = (S.conta ?? 0) + 1) % 15 === 0 || S.cerca) this.segui(S); /* un conto a testa: con uno solo per tutti, con 3 o 5 mezzi sporchi se ne seguiva sempre lo stesso */ if (S.pelle.L === null) continue; this.posa(S); S.pelle.passo(dt, t); if (S.cerca) S.pelle.m.visible = false; if (S.cerca > 40 || S.bimbo) { S.pelle.via(); (this.libere ??= []).push(S.pelle); this.sporchi.splice(i, 1) } }
  }
  /** Un'auto parcheggiata diventa un'altra scheda quando la si apre, e di nuovo quando la si guida: è quella dello stesso modello nello stesso posto. */
  segui(S) {
    let vivo = null; for (const b of this.attorno(S.dove.x, S.dove.z, 2.5)) { if (b.chi === S.chi) { vivo = b; break } if (b.k === S.k && Math.hypot(b.m().elements[12] - S.dove.x, b.m().elements[14] - S.dove.z) < 1) vivo ??= b }
    if (!vivo && S.m().elements[12] !== S.dove.x) { const e = S.m().elements; for (const b of this.attorno(e[12], e[14], 3)) if (b.chi === S.chi) vivo = b } if (vivo) { S.chi = vivo.chi; S.m = vivo.m; S.cerca = 0; S.bimbo = vivo.bimbo /* è salito un bambino: il mezzo si lava */ } else S.cerca = (S.cerca ?? 0) + 1
  }
  via() { for (const S of this.sporchi) { S.pelle.via(); (this.libere ??= []).push(S.pelle) } this.sporchi = []; this.reti.via() }
}
const indiceDi = (chiave_, maglie) => { let I = INDICI.get(chiave_); if (!I) INDICI.set(chiave_, (I = new Indice(maglie()))); return I }
/** Le maglie vere di un mezzo costruito a pezzi: senza le copie per la profondità e quelle lontane. */
function maglieDi(g) { const L = [], inv = M1.copy(g.matrixWorld).invert().clone(), giro = (o, gira) => { if (!o.visible && o !== g) return; gira ||= !!o.userData.ruota; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !/-fondo$|vernice|specchietti/.test(o.name) && o.geometry?.attributes.position && !o.geometry.isInstancedBufferGeometry) { o.updateWorldMatrix(true, false); L.push([o.geometry, new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), gira]) } for (const c of o.isLOD ? [o.levels[0].object] : o.children) giro(c, gira) }; giro(g); return L }
