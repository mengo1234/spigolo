// Il peso, dovunque si vada: la neve soffice cede sotto i mezzi, il ghiaccio del lago regge finché è spesso abbastanza, l'acqua inghiotte, sui tetti ci si appoggia
// davvero. Vale per chi scia (85 kg), per la motoslitta (340) e per il gatto (9000). Il terreno e gli edifici non si toccano: qui si aggiungono solo le superfici che mancavano.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { pezzo } from './zolle.js'
import { SCIATORE } from './urti-conti.js'
import { GATTO, SLITTA } from './fisica-mezzi.js'
import { pavimentoRotto } from './breccia.js'

/** Il ghiaccio: 32 cm alla sponda, più niente a `fino` metri da riva. Regge 3,5 kg per centimetro al quadrato (la regola di chi ci cammina sopra). */
export const GHIACCIO = { sponda: 0.32, fino: 11, regge: 3.5 }
export const spessore = (dentro) => GHIACCIO.sponda * limita(1 - dentro / GHIACCIO.fino, 0, 1)
export const reggeGhiaccio = (dentro, massa) => GHIACCIO.regge * (spessore(dentro) * 100) ** 2 >= massa
/** Quanto affonda un mezzo nella neve soffice: la pressione conta più del peso, e in corsa si galleggia. */
export const affonda = (di, fresca, v) => (di === 'gatto' ? 0.16 : 0.27 * (1 - 0.72 * limita(Math.abs(v) / 13, 0, 1))) * fresca
const PASSO = 0.5, LATO = 32, caso = (a, b) => a + Math.random() * (b - a)

/** Le quote dei tetti di una casa, lette una volta dai suoi triangoli, a fette. */
class Tetto {
  constructor(c, M) { this.c = c; this.n = Math.round(LATO * 2 / PASSO); this.x0 = c.p[0] - LATO; this.z0 = c.p[1] - LATO; this.q = new Float32Array(this.n * this.n).fill(-1e9); this.pronto = false; this.g = this.leggi(M) }
  *leggi(M) {
    const R = this.c.o.children[0], { n, q, x0, z0 } = this, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), terra = M.altezza(this.c.p[0], this.c.p[1]); R.updateWorldMatrix(true, true); const maglie = []; let conta = 0
    R.traverseVisible((o) => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.material.transparent && o.geometry.attributes.position && !o.geometry.attributes.position.isInterleavedBufferAttribute) maglie.push(o) })
    for (const o of maglie) { const P = o.geometry.attributes.position, I = o.geometry.index, N = I ? I.count : P.count; for (let i = 0; i < N; i += 3) {
      if (++conta % 1500 === 0) yield; const v = (k) => (I ? I.getX(i + k) : i + k); A.fromBufferAttribute(P, v(0)).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(P, v(1)).applyMatrix4(o.matrixWorld); C.fromBufferAttribute(P, v(2)).applyMatrix4(o.matrixWorld); const alto = Math.max(A.y, B.y, C.y); if (alto < terra + 2.1) continue
      const D = (B.x - A.x) * (C.z - A.z) - (C.x - A.x) * (B.z - A.z); if (Math.abs(D) < 0.02) continue // pareti e schegge: sopra non ci si sta
      const i0 = Math.max(0, Math.ceil((Math.min(A.x, B.x, C.x) - x0) / PASSO)), i1 = Math.min(n - 1, Math.floor((Math.max(A.x, B.x, C.x) - x0) / PASSO)), j0 = Math.max(0, Math.ceil((Math.min(A.z, B.z, C.z) - z0) / PASSO)), j1 = Math.min(n - 1, Math.floor((Math.max(A.z, B.z, C.z) - z0) / PASSO))
      for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) { const x = x0 + k * PASSO, z = z0 + j * PASSO, u = ((x - A.x) * (C.z - A.z) - (C.x - A.x) * (z - A.z)) / D, w = ((B.x - A.x) * (z - A.z) - (x - A.x) * (B.z - A.z)) / D; if (u < 0 || w < 0 || u + w > 1) continue; const y = A.y + (B.y - A.y) * u + (C.y - A.y) * w; if (y > q[j * n + k]) q[j * n + k] = y }
    } }
    this.pronto = true
  }
  /** La quota del tetto in (x, z), o null dove il tetto non c'è. */
  quota(x, z) {
    const u = (x - this.x0) / PASSO, v = (z - this.z0) / PASSO, i = Math.floor(u), j = Math.floor(v), n = this.n; if (i < 0 || j < 0 || i >= n - 1 || j >= n - 1) return null; const a = this.q[j * n + i], b = this.q[j * n + i + 1], c = this.q[j * n + n + i], d = this.q[j * n + n + i + 1], alto = Math.max(a, b, c, d); if (alto < -1e8) return null
    if (Math.min(a, b, c, d) < alto - 1.2) { const s = this.q[Math.round(v) * n + Math.round(u)]; return s < -1e8 ? null : s } // sull'orlo: niente rampe finte verso terra
    const p = u - i, r = v - j; return (a * (1 - p) + b * p) * (1 - r) + (c * (1 - p) + d * p) * r
  }
}

/** Ghiaccio di lago visto di sopra: brina bianca a chiazze, crepe interne, sul taglio il verde-azzurro dello spessore. */
function lastra() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0 }); m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQui, vVerso;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQui=position*(1.+.0*length(modelMatrix[0]))+modelMatrix[3].xyz*.37; vVerso=normal;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vQui, vVerso; float hL(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); } float nL(vec2 x){ vec2 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(hL(i),hL(i+vec2(1.,0.)),f.x),mix(hL(i+vec2(0.,1.)),hL(i+vec2(1.,1.)),f.x),f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 q=vQui.xz; float n=nL(q*3.)*.55+nL(q*8.)*.3+nL(q*23.)*.15, su=smoothstep(.55,.9,vVerso.y), crepa=smoothstep(.035,.0,abs(nL(q*2.3+9.)-.5))*.55+smoothstep(.03,.0,abs(nL(q*4.7+31.)-.5))*.35, brina=smoothstep(.42,.66,n);
        vec3 taglio=mix(vec3(.30,.56,.62),vec3(.62,.80,.84),nL(vec2(q.x*9.+q.y*9.,vQui.y*60.))), sopra=mix(vec3(.46,.66,.74),vec3(.90,.94,.97),max(brina,crepa)); diffuseColor.rgb*=mix(taglio,sopra,su); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.16,.75,smoothstep(.45,.65,nL(vQui.xz*3.)*.6+nL(vQui.xz*8.)*.4));') }
  return m
}

export class Peso {
  constructor(G) { this.G = G; this.M = G.M; this.tetti = new Map(); this.buchi = []; this.occhio = null }
  // ───────── Le superfici
  /** Quanti metri si è dentro il lago (0 = sulla sponda o fuori). */
  dentro(x, z) { const P = this.M.paesaggio; if (!P?.centro || Math.abs(x - P.centro[0]) > 100 || Math.abs(z - P.centro[1]) > 80) return 0; return Math.max(0, -P.riva(x, z)) }
  /** Il tetto sotto chi sta a quota y (con 70 cm di gioco), o null. */
  tetto(x, z, y) { if (y == null) return null; for (const c of this.M.case) { if (Math.abs(c.p[0] - x) > LATO || Math.abs(c.p[1] - z) > LATO) continue; const T = this.tetti.get(c); if (!T?.pronto) continue; const h = T.quota(x, z); if (h !== null && y > h - 0.7) return pavimentoRotto(x, h, z) ? null : h /* sfondato da un'esplosione: di lì si cade dentro */ } return null }
  /** La quota su cui ci si appoggia: neve, rampe, ghiaccio o tetto. */
  quota(x, z, extra = 0, y = this.occhio) { let h = this.M.altezza(x, z) + extra; if (this.dentro(x, z) > 0) h = Math.max(h, this.M.paesaggio.livello + 0.02); const t = this.tetto(x, z, y); return t !== null && t > h ? t : h }
  fresca(x, z) { if (this.dentro(x, z) > 0) return 0; const a = this.M.urti?.neve(x, z) ?? 0, m = this.M.mossa?.quanto?.(x, z) ?? 0; return m > 0.1 ? Math.max(a, 0.55) : a }

  // ───────── I mezzi
  /** Torna true quando il mezzo è andato a fondo (chi guida nuota via). */
  passo(q, dt) {
    const f = q.f, G = q.T.di === 'gatto', massa = (G ? GATTO : SLITTA).massa, sul = this.tetto(f.x, f.z, f.y + 0.3) !== null, D = sul ? 0 : this.dentro(f.x, f.z), v = Math.abs(f.v); this.occhio = f.y; f.bagnato = false
    if (D > 0 && !f.aria) {
      if (!q.rotto && reggeGhiaccio(D, massa * (1 + Math.min(1, v * 0.01)))) { if (D > 2 && v > 1 && Math.random() < dt * 1.5) this.G.A?.suono?.nota?.(caso(160, 340), 0.5, 0.05); f.vx *= 1 - dt * 0.05 } // il ghiaccio canta
      else if (!G && v > 9.5 && D > GHIACCIO.fino * 0.7) { f.bagnato = true; f.frena(f.v - Math.sign(f.v) * 1.7 * dt); this.schizzi(f, 5, 1) } // lanciata, la motoslitta plana sull'acqua finché ha velocità
      else { const larga = G ? 3.8 : 1.9, u = q.ultimoBuco; if (q.rotto && u && Math.hypot(f.x - u[0], f.z - u[1]) > larga * 1.15 && f.affonda < 1) { q.ultimoBuco = [f.x, f.z]; this.buco(f.x, f.z, larga * 0.85); this.schizzi(f, 14, 0.9) } /* finché ha slancio si apre un canale nel ghiaccio */ if (!q.rotto) { q.ultimoBuco = [f.x, f.z]; q.rotto = true; this.buco(f.x, f.z, G ? 3.8 : 1.9); this.schizzi(f, G ? 60 : 26, G ? 1.8 : 1.1) } f.bagnato = true; const k = Math.exp(-dt * 3.4); f.vx *= k; f.vz *= k; f.affonda = (f.affonda ?? 0) + dt * (G ? 0.85 : 0.55); f.becco += (0.3 - f.becco) * dt; if (Math.random() < dt * 14) this.schizzi(f, 2, 0.4) }
    } else if (q.rotto) q.rotto = false
    if (!D && !sul && v > 0.5 && !f.aria && this.torrente(f.x, f.z)) { f.bagnato = true; f.frena(f.v - Math.sign(f.v) * Math.min(v, (G ? 0.8 : 3.4) * dt)); this.schizzi(f, Math.random() < 0.6 ? 3 : 1, 0.7) }
    const giu = q.rotto ? f.affonda ?? 0 : (f.affonda = 0, sul || f.aria ? 0 : affonda(q.T.di, this.fresca(f.x, f.z), v)); f.sotto = (f.sotto ?? 0) + (giu - (f.sotto ?? 0)) * (1 - Math.exp(-dt * 5))
    if (q.rotto && f.affonda > (G ? 3 : 1.5)) { q.perso = true; q.visto.g.visible = false; q.vita = 0; this.G.danni?.spegni(q); return true } return false
  }
  torrente(x, z) { const P = this.M.paesaggio, g = P?.greti?.(); if (!g) return false; const i = Math.floor(z / 80), j = Math.floor(x / 80); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [u, v, w] of g.get((i + a) * 4096 + j + b) ?? []) if (Math.hypot(u - x, v - z) < w * 0.9) return true; return false }
  schizzi(f, n, forza) { const sp = this.M.spruzzi; if (!sp) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = caso(0.4, 1.4); sp.lancia(f.x + Math.cos(a) * r, f.y + 0.1, f.z + Math.sin(a) * r, Math.cos(a) * caso(1, 3) * forza + f.vx * 0.3, caso(1.6, 5) * forza, Math.sin(a) * caso(1, 3) * forza + f.vz * 0.3, i % 3 ? 0.05 : caso(0.3, 0.7), i % 3 ? 0 : 1, f.y - 0.2) } }

  /** Il ghiaccio si apre: acqua nera, e le lastre che galleggiano storte. */
  buco(x, z, r) {
    const g = new THREE.Group(), y = this.M.paesaggio.livello, punti = [], n = 15; for (let i = 0; i < n; i++) { const a = i / n * 6.283; punti.push(new THREE.Vector2(Math.cos(a) * r * caso(0.8, 1.16), Math.sin(a) * r * caso(0.8, 1.16))) }
    this.acqua ??= new THREE.MeshStandardMaterial({ color: 0x03161b, roughness: 0.07, metalness: 0, envMapIntensity: 1 }); this.lastra ??= lastra()
    const o = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(punti)).rotateX(-Math.PI / 2), this.acqua); o.position.y = 0.012; o.renderOrder = 1; g.add(o); const L = []
    for (let i = 0; i < 9; i++) { const q = [], a = i * 2.4, d = r * Math.sqrt((i + 0.5) / 9) * 0.9, s = r * caso(0.17, 0.36), k = 6 + (Math.random() * 5 | 0); for (let j = 0; j < k; j++) { const b = (j + caso(-0.3, 0.3)) / k * 6.283, l = s * caso(0.72, 1.12); q.push(new THREE.Vector2(Math.cos(b) * l, Math.sin(b) * l * 0.85)) } const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(q), { depth: 0.09, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.03, bevelSegments: 2 }).rotateX(-Math.PI / 2), this.lastra); m.position.set(Math.cos(a) * d, -0.05, Math.sin(a) * d); m.rotation.set(caso(-0.24, 0.24), caso(0, 6), caso(-0.24, 0.24)); m.receiveShadow = true; g.add(m); L.push([m, m.rotation.x, m.rotation.z, Math.random() * 6]) }
    // il bordo rotto ha uno spessore, e da lì partono le crepe bianche; intorno l'acqua ha bagnato il ghiaccio
    const p = [], c = [], I = [], punto = (r, a, y, w) => { p.push(Math.cos(a) * r, y, Math.sin(a) * r); c.push(1, 1, 1, w); return p.length / 3 - 1 }
    for (let i = 0; i < 11; i++) { let a = i / 11 * 6.283 + caso(-0.2, 0.2), d = r * 0.92, w = caso(0.035, 0.07), prima = null; const fine = r * caso(1.5, 2.9), n = 7; for (let j = 0; j <= n; j++) { const l = w * (1 - j / n) + 0.004, u = d + (fine - d) * j / n, A = punto(u, a - l / u, 0.02, 0.85 * (1 - j / n)), B = punto(u, a + l / u, 0.02, 0.85 * (1 - j / n)); if (prima) I.push(prima[0], A, prima[1], prima[1], A, B); prima = [A, B]; a += caso(-0.09, 0.09) } }
    const crepe = new THREE.BufferGeometry(); crepe.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); crepe.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); crepe.setIndex(I); this.crepa ??= new THREE.MeshBasicMaterial({ color: 0xdfeef6, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }); const K = new THREE.Mesh(crepe, this.crepa); K.renderOrder = 2; g.add(K)
    const giro = punti.map((q) => q.clone().multiplyScalar(1.1)), orlo = new THREE.Shape(giro.map((q, i) => q.multiplyScalar(1 + 0.05 * Math.sin(i * 5.1)))); orlo.holes.push(new THREE.Path(punti.map((q) => q.clone().multiplyScalar(0.985)))); const B = new THREE.Mesh(new THREE.ExtrudeGeometry(orlo, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.03, bevelSegments: 2 }).rotateX(-Math.PI / 2), this.lastra); B.position.y = -0.082; B.receiveShadow = true; g.add(B)
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, d = r * Math.sqrt(Math.random()) * 0.92, m = new THREE.Mesh(this.scaglia ??= pezzo(7, 2, 9), this.lastra); m.scale.set(caso(0.03, 0.11), caso(0.02, 0.05), caso(0.03, 0.1)); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); g.add(m); L.push([m, 0, 0, Math.random() * 6]) }
    g.position.set(x, y, z); g.traverse((e) => { e.userData.senzaPiede = true }); this.M.scena.add(g); this.buchi.push({ g, L, x, z, r, t: 0 }); if (this.buchi.length > 8) this.chiudi(this.buchi.shift()); const s = this.G.A?.suono; if (s) { s.nota?.(90, 0.5, 0.2); s.nota?.(1700, 0.06, 0.12); s.soffio?.(s.grani, 'bandpass', 900, 0.3, 0.6) }
  }
  chiudi(b) { this.M.scena.remove(b.g); b.g.traverse((o) => { if (o.geometry !== this.scaglia) o.geometry?.dispose() }) }

  // ───────── Chi scia o cammina
  /** Una volta sola: chi scia sente anche il ghiaccio e i tetti. */
  aggancia(d) {
    if (d.pesato) return; d.pesato = true; const prima = this.rampe = d.extra, M = this.M; d.extra = (x, z) => { const e = prima?.(x, z) ?? 0; if (d.y == null) return e; const D = this.dentro(x, z), t = this.tetto(x, z, d.y); if (!D && t === null) return e; const h = M.altezza(x, z); return Math.max(e, D ? M.paesaggio.livello + 0.02 - h : -1e9, t === null ? -1e9 : t - h) }
    const urto = M.urto; M.urto = (x, z) => { const a = M.tu; if (a && (this.tetto(x, z, a.y) !== null || this.dentro(x, z) > 0 || (M.paesaggio?.centro && this.vicinoLago(x, z)))) return null; return urto(x, z) }
  }
  vicinoLago(x, z) { const P = this.M.paesaggio; return Math.abs(x - P.centro[0]) < 110 && Math.abs(z - P.centro[1]) < 90 && P.riva(x, z) < 1 }
  sciatore(d, dt, A) {
    for (const b of this.buchi) { b.t += dt; for (const [m, x, z, k] of b.L) { m.rotation.x = x + 0.05 * Math.sin(b.t * 1.3 + k); m.rotation.z = z + 0.05 * Math.sin(b.t * 1.1 + k * 2); m.position.y = -0.05 + 0.02 * Math.sin(b.t * 1.7 + k) } }
    // si leggono i tetti delle case vicine, a fette di un millesimo
    const fine = performance.now() + 1; for (const c of this.M.case) { if (!c.o || Math.abs(c.p[0] - d.x) > 90 || Math.abs(c.p[1] - d.z) > 90) continue; let T = this.tetti.get(c); if (!T) this.tetti.set(c, (T = new Tetto(c, this.M))); while (!T.pronto && performance.now() < fine) T.g.next(); if (!T.pronto) break }
    // un mucchio non è una rampa da parco con il raccordo: chi ci arriva contro perde la velocità che batte nella neve, e sale solo con quella che resta lungo la faccia
    if (d.aria && !this.volava && !d.mezzo && d.vy > 0 && Math.abs(this.M.mossa?.quanto(d.x - Math.sin(d.rotta) * d.v * d.aria, d.z + Math.cos(d.rotta) * d.v * d.aria) ?? 0) > 0.12) { const a = Math.atan2(d.vy, Math.max(1, d.v)), v = d.v; if (a > 0.12) { d.vy = Math.min(d.vy, v * Math.cos(a) * Math.sin(a) * 1.08); d.v = v * Math.max(0.45, Math.cos(a) ** 2) } }
    this.volava = !!d.aria && !d.mezzo
    if (d.mezzo) return; if (this.bagno) { this.bagno.t += dt; d.v *= Math.exp(-dt * 5); if (this.bagno.t > 1.7) { const P = this.bagno; this.bagno = null; d.caduta = null; A.sposta?.(P.x, P.z, P.r); A.avviso?.('Fuori dall’acqua, zuppo e gelato!', 'occhio', 2600) } return }
    const D = this.dentro(d.x, d.z), buco = D && this.buchi.some((b) => Math.hypot(b.x - d.x, b.z - d.z) < b.r * 0.85); if (D > 0 && !d.aria && !d.caduta && (buco || !reggeGhiaccio(D, SCIATORE)) && this.tetto(d.x, d.z, d.y) === null) {
      const c = this.M.paesaggio.centro, l = Math.hypot(d.x - c[0], d.z - c[1]) || 1, ux = (d.x - c[0]) / l, uz = (d.z - c[1]) / l; let k = 1; while (k < 60 && this.M.paesaggio.riva(d.x + ux * k, d.z + uz * k) < 7) k++; if (!buco) this.buco(d.x, d.z, 1.1); this.schizzi({ x: d.x, y: d.y ?? this.M.paesaggio.livello, z: d.z, vx: 0, vz: 0 }, 24, 1); this.bagno = { t: 0, x: d.x + ux * k, z: d.z + uz * k, r: Math.atan2(ux, -uz) }; d.immune = 0; d.caduta = { t: 0, causa: 'avanti', lato: 1, s: 0, v0: d.v }; A.avviso?.('Il ghiaccio ha ceduto!', 'occhio', 1700)
    }
  }
}
