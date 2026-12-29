// Il peso, dovunque si vada: la neve soffice cede sotto i mezzi, il ghiaccio del lago regge finché è spesso abbastanza, l'acqua inghiotte, sui tetti ci si appoggia
// davvero. Vale per chi scia (85 kg), per la motoslitta (340) e per il gatto (9000). Il terreno e gli edifici non si toccano: qui si aggiungono solo le superfici che mancavano.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { pezzo } from './zolle.js'
import { SCIATORE } from './urti-conti.js'
import { GATTO, SLITTA } from './fisica-mezzi.js'
import { vivo } from './vivo.js'
import { pavimentoRotto } from './breccia.js'
import { CARENE, Lago, plana } from './sull-acqua.js'

/** Il ghiaccio: 32 cm alla sponda, più niente a `fino` metri da riva. Regge 3,5 kg per centimetro al quadrato (la regola di chi ci cammina sopra). */
export const GHIACCIO = { sponda: 0.32, fino: 11, regge: 3.5 }
export const spessore = (dentro) => GHIACCIO.sponda * limita(1 - dentro / GHIACCIO.fino, 0, 1)
export const reggeGhiaccio = (dentro, massa) => GHIACCIO.regge * (spessore(dentro) * 100) ** 2 >= massa
/** Quanto affonda un mezzo nella neve soffice: la pressione conta più del peso, e in corsa si galleggia. */
/** Un mezzo in acqua: quanto pesca appena rotto il ghiaccio (m), in quanti secondi si riempie, quanto pesca quando l'acqua arriva a chi guida, fin dove guada. */
export const NAUFRAGIO = { gatto: { pesca: 0.9, riempie: 14, gola: 1.95, guada: 1.0, alto: 2.8, buco: 3.8 }, slitta: { pesca: 0.35, riempie: 7, gola: 1.1, guada: 0.3, alto: 1.2, buco: 1.9 } }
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
  constructor(G) { this.G = G; this.M = G.M; this.tetti = new Map(); this.buchi = []; this.occhio = null; this.salvi = []; this.lago = new Lago(this) }
  regge(D, massa) { return reggeGhiaccio(D, massa) }
  // ───────── Le superfici
  /** Quanti metri si è dentro il lago (0 = sulla sponda o fuori). */
  dentro(x, z) { const P = this.M.paesaggio; if (!P?.centro || Math.abs(x - P.centro[0]) > 100 || Math.abs(z - P.centro[1]) > 80) return 0; return Math.max(0, -this.lago.riva(x, z)) }
  /** Il tetto sotto chi sta a quota y (con 70 cm di gioco), o null. */
  tetto(x, z, y) { if (y == null) return null; for (const c of this.M.case) { if (Math.abs(c.p[0] - x) > LATO || Math.abs(c.p[1] - z) > LATO) continue; const T = this.tetti.get(c); if (!T?.pronto) continue; const h = T.quota(x, z); if (h !== null && y > h - 0.7) return pavimentoRotto(x, h, z) ? null : h /* sfondato da un'esplosione: di lì si cade dentro */ } return null }
  /** La quota su cui ci si appoggia: neve, rampe, ghiaccio o tetto. */
  quota(x, z, extra = 0, y = this.occhio) { let h = this.M.altezza(x, z) + extra; h = this.lago.quota(x, z, h); const t = this.tetto(x, z, y); return t !== null && t > h ? t : h }
  fresca(x, z) { if (this.dentro(x, z) > 0) return 0; const a = this.M.urti?.neve(x, z) ?? 0, m = this.M.mossa?.quanto?.(x, z) ?? 0; return m > 0.1 ? Math.max(a, 0.55) : a }

  // ───────── I mezzi
  /** Torna true quando chi guida deve uscire: l'acqua gli è arrivata addosso. Il mezzo poi va a fondo per conto suo. */
  passo(q, dt) {
    const f = q.f, G = q.T.di === 'gatto', N = NAUFRAGIO[G ? 'gatto' : 'slitta'], massa = (G ? GATTO : SLITTA).massa, sul = this.tetto(f.x, f.z, f.y + 0.3) !== null, D = sul ? 0 : this.dentro(f.x, f.z), v = Math.abs(f.v); this.occhio = f.y; f.bagnato = false
    if (q.rotto) return this.affoga(q, N, G, D, dt)
    const fondo = D > 0 ? Math.max(0, this.M.paesaggio.livello - this.M.altezza(f.x, f.z)) : 0; let giu = null
    if (D > 0 && fondo > 0 && !f.aria) {
      const cede = this.lago.aperta(f.x, f.z, massa * (1 + Math.min(1, v * 0.01)))
      if (!cede) { q.pesca = 0; if (D > 2 && v > 1 && Math.random() < dt * 1.5) this.G.A?.suono?.nota?.(caso(160, 340), 0.5, 0.05); f.vx *= 1 - dt * 0.05 } // il ghiaccio canta
      else if (fondo < N.guada) { giu = fondo; f.bagnato = true; f.frena(f.v - Math.sign(f.v) * Math.min(v, 1.6 * dt)); this.canale(q, f, N, D); if (v > 0.3 && Math.random() < dt * 16) this.schizzi(f, 2, 0.4) } // vicino a riva il gatto rompe il ghiaccio e tocca il fondo: guada, e può tornare indietro
      else if (!G) { // la motoslitta lanciata plana finché ha velocità, senza soglie: gli stessi conti di chi scia (sull-acqua.js)
        const s = (q.piana ??= { z: 0.02, v: 0 }), era = s.v = v; plana(s, CARENE.slitta, dt, 1 - 0.3 * Math.abs(f.sterzo), 1.2 + 2.2 * Math.max(0, q === this.G.q ? this.G.c.gas : 0)); f.frena(Math.sign(f.v) * (v + s.v - era)); f.om *= Math.exp(-dt * 2.5); f.bagnato = true; giu = s.z; this.schizzi(f, v > 4 ? 5 : 2, 0.4 + v * 0.045); if (s.z > 0.42) this.cede(q, N, G, D, v)
      } else this.cede(q, N, G, D, v)
    } else if (q.piana) { if (q.piana.z > 0.25) f.frena(f.v * 0.7); q.piana = null }
    if (!D && !sul && v > 0.5 && !f.aria && this.torrente(f.x, f.z)) { f.bagnato = true; f.frena(f.v - Math.sign(f.v) * Math.min(v, (G ? 0.8 : 3.4) * dt)); this.schizzi(f, Math.random() < 0.6 ? 3 : 1, 0.7) }
    giu ??= sul || f.aria ? 0 : affonda(q.T.di, this.fresca(f.x, f.z), v); f.sotto = (f.sotto ?? 0) + (giu - (f.sotto ?? 0)) * (1 - Math.exp(-dt * 5)); return false
  }
  canale(q, f, N, D) { const u = q.ultimoBuco; if (D < 9.8 && (!u || Math.hypot(f.x - u[0], f.z - u[1]) > N.buco * 0.95) && !this.lago.buco(f.x, f.z)) { q.ultimoBuco = [f.x, f.z]; this.buco(f.x, f.z, N.buco); this.schizzi(f, 16, 1) } }
  /** Il ghiaccio, o la planata, non tiene più: da qui il mezzo galleggia un momento e poi si riempie. */
  cede(q, N, G, D, v) {
    const f = q.f; q.rotto = true; q.scosso = true; q.ultimoBuco = null; this.canale(q, f, N, D); this.schizzi(f, G ? 60 : 30, G ? 1.8 : 1.1)
    // da dove entra l'acqua: il muso di chi arriva dritto, il fianco di chi arriva di traverso o sta vicino a un bordo
    const [ux, uz] = this.lago.fuori(f.x, f.z), s = Math.sin(f.rotta), c = Math.cos(f.rotta), lato = f.vx * c + f.vz * s, di = Math.abs(lato) > 0.6 ? Math.sign(lato) : -Math.sign(ux * c + uz * s) || 1
    q.acqua = { t: 0, a: 0, pesca: Math.max(f.sotto ?? 0, 0.05), punta: f.v < -0.5 ? 0.34 : -0.34 * (0.5 + 0.5 * limita(v / 6, 0, 1)), fianco: di * (G ? 0.2 : 0.34), presto: 1 + 0.5 * limita(v / 12, 0, 1), becco: f.becco, rollio: f.rollio }
    vivo.manda('acqua', { che: 'cede', chi: q.T.di, x: f.x, z: f.z, forza: G ? 1 : 0.7 })
    if (q.chi?.fase === 'siede') { const n = q.chi, l = -di; this.G.autisti.scaccia(q, l); n.grida = n.chiama = true; this.salvi.push({ n, x: f.x + c * l * (G ? 2.6 : 1.4), z: f.z + s * l * (G ? 2.6 : 1.4), t: 0 }) }
  }
  affoga(q, N, G, D, dt) {
    const f = q.f, w = q.acqua, livello = this.M.paesaggio.livello, fondo = Math.max(0.3, livello - this.M.altezza(f.x, f.z)); f.bagnato = true; w.t += dt; const era = w.a; w.a = Math.min(1, w.a + dt / N.riempie * w.presto)
    const k = Math.exp(-dt * (G ? 2.2 : 1.6)), x = f.x + f.vx * dt, z = f.z + f.vz * dt; f.vx *= k; f.vz *= k; f.om = (f.om ?? 0) * k; f.rotta += f.om * dt; if (this.lago.aperta(x, z, G ? GATTO.massa : SLITTA.massa)) { f.x = x; f.z = z } else { f.vx *= 0.5; f.vz *= 0.5 } if (w.t < 3) this.canale(q, f, N, D)
    const molle = Math.sin(w.t * 1.9) * 0.05 * (1 - w.a), meta = fondo > N.pesca ? N.pesca + (fondo - N.pesca) * w.a * w.a : fondo, posa = limita((meta - fondo + 0.5) / 0.5, 0, 1), inc = Math.min(1, w.a * 1.7) * (1 - 0.65 * posa)
    w.pesca += (meta + molle - w.pesca) * (1 - Math.exp(-dt * 1.8)); w.becco += (w.punta * inc - w.becco) * (1 - Math.exp(-dt * 1.6)); w.rollio += (w.fianco * inc + molle * 0.6 - w.rollio) * (1 - Math.exp(-dt * 1.6))
    f.y = livello + 0.02 - w.pesca; f.vy = 0; f.aria = false; f.sotto = 0; /* scende il mezzo intero, sedile compreso: `f.sotto` lo riscrive chi scava i solchi */ f.becco = w.becco; f.rollio = w.rollio; f.pende[0] = f.pende[1] = 0; if (Math.random() < dt * 14 * (1 - w.a)) this.schizzi(f, 2, 0.4)
    if (era < 0.3 && w.a >= 0.3) { if (q === this.G.q) { this.G.motore?.spegni(); this.G.motore = null } q.motore = false; this.G.danni?.spegni?.(q); vivo.manda('acqua', { che: 'motore', chi: q.T.di, x: f.x, z: f.z, forza: 0.5 }) }
    if (w.a >= 1 && w.pesca > fondo - 0.08) { q.perso = true; q.vita = 0; q.scosso = false; q.emerge = fondo < N.alto - 0.1; if (!q.emerge) q.visto.g.visible = false; vivo.manda('acqua', { che: 'fondo', chi: q.T.di, x: f.x, z: f.z, forza: 0.4 }) }
    return w.pesca > N.gola || w.a >= 1
  }
  /** Chi guidava e non sei tu: si butta e nuota fino al ghiaccio, poi cammina a riva. Finché dura non resta mai fermo in acqua. */
  salva(dt) {
    for (let i = this.salvi.length - 1; i >= 0; i--) {
      const o = this.salvi[i], n = o.n; o.t += dt; const [a, b] = this.lago.fuori(o.x, o.z), acqua = this.lago.aperta(o.x, o.z), v = o.t < 0.5 ? 0 : acqua ? 1.1 : 1.7; o.x += a * v * dt; o.z += b * v * dt; const h = this.M.altezza(o.x, o.z), L = this.lago.quota(o.x, o.z, h); o.su = (o.su ?? -0.6) + ((acqua ? -1.15 : 0) - (o.su ?? -0.6)) * Math.min(1, dt * 2.2)
      n.t = 0; n.da = [o.x, o.z, L + o.su]; n.a = [o.x, o.z]; n.yaw = Math.atan2(a, b); if (acqua && Math.random() < dt * 9) this.schizzi({ x: o.x, y: this.M.paesaggio.livello, z: o.z, vx: 0, vz: 0 }, 2, 0.35)
      if ((this.dentro(o.x, o.z) <= 0 && this.M.paesaggio.riva(o.x, o.z) > 2.2) || o.t > 90) { n.t = 0.7; n.a = [o.x, o.z]; vivo.manda('acqua', { che: 'salvo', x: o.x, z: o.z, forza: 0.3 }); this.salvi.splice(i, 1) }
    }
  }
  torrente(x, z) { const P = this.M.paesaggio, g = P?.greti?.(); if (!g) return false; const i = Math.floor(z / 80), j = Math.floor(x / 80); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [u, v, w] of g.get((i + a) * 4096 + j + b) ?? []) if (Math.hypot(u - x, v - z) < w * 0.9) return true; return false }
  schizzi(f, n, forza) { const lago = this.lago.dentro(f.x, f.z) > 0; this.lago.gocce.corona(f.x, lago ? this.M.paesaggio.livello : f.y + 0.03, f.z, f.vx || 0, f.vz || 0, n, forza, f.om === undefined ? 0.35 : 1.1, lago) } // gocce vere: src/schizzi-lago.js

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
    if (d.pesato) return; d.pesato = true; const prima = this.rampe = d.extra, M = this.M; d.extra = (x, z) => { const e = prima?.(x, z) ?? 0 /* anche con d.y ancora nullo: se no il primo istante si sta sul fondale e quello dopo si viene sparati in aria */, D = this.dentro(x, z), t = this.tetto(x, z, d.y); const h = M.altezza(x, z), G = this.lago.quota(x, z, h) - h; if (!(G > 0) && t === null) return e; return Math.max(e, G > 0 ? G : -1e9, t === null ? -1e9 : t - h) }
    const urto = M.urto.bind(M); M.urto = (x, z) => { const a = M.tu; if (a && (this.tetto(x, z, a.y) !== null || this.dentro(x, z) > 0 || (M.paesaggio?.centro && this.vicinoLago(x, z)))) return null; return urto(x, z) }
    const normale = M.normale; if (normale) M.normale = (x, z, v = new THREE.Vector3()) => (this.dentro(x, z) > 0 && M.altezza(x, z) < M.paesaggio.livello ? v.set(0, 1, 0) : normale.call(M, x, z, v)) // sul ghiaccio e sull'acqua si sta in piano, non sul fondale
  }
  vicinoLago(x, z) { const P = this.M.paesaggio; return Math.abs(x - P.centro[0]) < 110 && Math.abs(z - P.centro[1]) < 90 && P.riva(x, z) < 1 }
  sciatore(d, dt, A) {
    for (const b of this.buchi) { b.t += dt; for (const [m, x, z, k] of b.L) { m.rotation.x = x + 0.05 * Math.sin(b.t * 1.3 + k); m.rotation.z = z + 0.05 * Math.sin(b.t * 1.1 + k * 2); m.position.y = -0.05 + 0.02 * Math.sin(b.t * 1.7 + k) } }
    // si leggono i tetti delle case vicine, a fette di un millesimo
    const fine = performance.now() + 1; for (const c of this.M.case) { if (!c.o || Math.abs(c.p[0] - d.x) > 90 || Math.abs(c.p[1] - d.z) > 90) continue; let T = this.tetti.get(c); if (!T) this.tetti.set(c, (T = new Tetto(c, this.M))); while (!T.pronto && performance.now() < fine) T.g.next(); if (!T.pronto) break }
    // un mucchio non è una rampa da parco con il raccordo: chi ci arriva contro perde la velocità che batte nella neve, e sale solo con quella che resta lungo la faccia
    if (d.aria && !this.volava && !d.mezzo && d.vy > 0 && Math.abs(this.M.mossa?.quanto(d.x - Math.sin(d.rotta) * d.v * d.aria, d.z + Math.cos(d.rotta) * d.v * d.aria) ?? 0) > 0.12) { const a = Math.atan2(d.vy, Math.max(1, d.v)), v = d.v; if (a > 0.12) { d.vy = Math.min(d.vy, v * Math.cos(a) * Math.sin(a) * 1.08); d.v = v * Math.max(0.45, Math.cos(a) ** 2) } }
    this.volava = !!d.aria && !d.mezzo
    { const S = this.G.S, X = S?.R?.extra; this.lago.vale = !!(S && !S.demo && !S.passi && !X?.gare?.attiva && !X?.gare?.griglia); this.salva(dt); this.lago.mondo(d, dt, S, A) }
    if (d.mezzo || this.lago.vale && this.M.pedone) return /* da qui in giù resta il vecchio salvataggio, per le gare e per chi non ha l'uomo a piedi */; if (this.bagno) { this.bagno.t += dt; d.v *= Math.exp(-dt * 5); if (this.bagno.t > 1.7) { const P = this.bagno; this.bagno = null; d.caduta = null; A.sposta?.(P.x, P.z, P.r); A.avviso?.('Fuori dall’acqua, zuppo e gelato!', 'occhio', 2600) } return }
    const D = this.dentro(d.x, d.z), buco = D && this.buchi.some((b) => Math.hypot(b.x - d.x, b.z - d.z) < b.r * 0.85); if (D > 0 && !d.aria && !d.caduta && (buco || !reggeGhiaccio(D, SCIATORE)) && this.tetto(d.x, d.z, d.y) === null) {
      const c = this.M.paesaggio.centro, l = Math.hypot(d.x - c[0], d.z - c[1]) || 1, ux = (d.x - c[0]) / l, uz = (d.z - c[1]) / l; let k = 1; while (k < 60 && this.M.paesaggio.riva(d.x + ux * k, d.z + uz * k) < 7) k++; if (!buco) this.buco(d.x, d.z, 1.1); this.schizzi({ x: d.x, y: d.y ?? this.M.paesaggio.livello, z: d.z, vx: 0, vz: 0 }, 24, 1); this.bagno = { t: 0, x: d.x + ux * k, z: d.z + uz * k, r: Math.atan2(ux, -uz) }; d.immune = 0; d.caduta = { t: 0, causa: 'avanti', lato: 1, s: 0, v0: d.v }; A.avviso?.('Il ghiaccio ha ceduto!', 'occhio', 1700)
    }
  }
}
