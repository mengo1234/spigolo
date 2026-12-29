// Un'auto che si apre davvero. Il modello è un pezzo solo: qui si taglia la lamiera lungo la fessura delle porte (anche i triangoli a cavallo), si stacca la
// fodera con la sua maniglia e il volante, e ogni pezzo gira sul suo perno. I materiali restano quelli di auto.js, quindi niente da preparare di nuovo.
//   taglia(g, dentro, M)  → { corpo, porte: { s, d, ds, dd }, volante? }      solo conti: si prova a tavolino con prove/occupanti-auto.mjs
//   new AutoVera(macchine, p, M) → { g, telaio, porta(quale, ang), volante(a), segui(f), togli() }
import * as THREE from 'three'
import { sulla } from './furto-auto.js'

/** Le porte di un modello: da che piani sono chiuse (dentro = nx·x + ny·y + nz·z ≥ d), dove sta la cerniera. */
export function varchi(M, d) {
  const [zp, yp, zt, yt] = d.parabrezza, l = Math.hypot(yt - yp, zp - zt), ny = -(zp - zt) / l, nz = -(yt - yp) / l // il montante del parabrezza: la porta gli sta dietro
  const uno = (nome, lato, z0, h, davanti) => { const F = d.porte?.[davanti ? 's' : 'ds'], alta = F?.cerniera.at(-1)[0] > d.cintura + 0.2; return { nome, lato, z0, h, davanti, perno: [lato * (M.X - 0.02), h], linee: F ? [[F.battuta, 1], [F.cerniera, -1]] : [], a: (q, y) => (F ? sulla(q ? F.cerniera : F.battuta, y) : q ? h : z0), // le fessure vere sono curve
    piani: [...(F ? [] : [[0, 0, 1, z0], [0, 0, -1, -h]]), [0, 1, 0, M.soglia], [0, -1, 0, -(d.tetto - 0.012)], ...(davanti && !alta ? [[0, ny, nz, ny * yp + nz * zp + 0.075]] : [])] } }
  const V = [uno('s', 1, M.z0, M.h, true), uno('d', -1, M.z0, M.h, true)]; if (M.dietro) V.push(uno('ds', 1, M.dietro.z0, M.dietro.h, false), uno('dd', -1, M.dietro.z0, M.dietro.h, false)); return V
}
/** Taglia una maglia. `dentro`: è la fodera (coordinate a decimi di millimetro). Torna le geometrie nuove, con gli stessi attributi. */
export function taglia(g, d, M, dentro = false) {
  const nomi = Object.keys(g.attributes).filter((n) => !g.attributes[n].isInstancedBufferAttribute && !['neve', 'moto', 'abita'].includes(n)), A = nomi.map((n) => g.attributes[n]), S = A.map((a) => a.itemSize), larga = S.reduce((a, b) => a + b, 0), I = g.index.array, k = dentro ? 1e-4 : 1, iP = nomi.indexOf('position'), oP = S.slice(0, iP).reduce((a, b) => a + b, 0), iF = nomi.indexOf('fatto'), oF = iF < 0 ? 0 : S.slice(0, iF).reduce((a, b) => a + b, 0)
  const memoria = new Map(), leggi = (i) => { let v = memoria.get(i); if (v) return v; v = new Float32Array(larga); let o = 0; A.forEach((a, j) => { for (let c = 0; c < S[j]; c++) v[o++] = a.getComponent(i, c) }); v.id = i; memoria.set(i, v); return v }
  const V = varchi(M, d), banco = () => ({ dati: [], vecchi: new Map(), gruppi: [[], []], n: 0 }), pezzi = { corpo: banco() }; for (const v of V) pezzi[v.nome] = banco(); if (dentro) pezzi.volante = banco()
  const metti = (b, gr, v) => { let q = v.id !== undefined ? b.vecchi.get(v.id) : undefined; if (q === undefined) { q = b.n++; b.dati.push(v); if (v.id !== undefined) b.vecchi.set(v.id, q) } b.gruppi[gr].push(q) }
  const poligono = (b, gr, P) => { for (let j = 1; j < P.length - 1; j++) { metti(b, gr, P[0]); metti(b, gr, P[j]); metti(b, gr, P[j + 1]) } }
  const fianco = d.fianco - (dentro ? 0.035 : 0.10), W = M.volante, vn = [Math.sin(W.pende), Math.cos(W.pende)] // la normale del volante: verso chi guida e in su
  const G = g.groups.length ? g.groups : [{ start: 0, count: I.length, materialIndex: 0 }]
  for (const { start, count, materialIndex: gr } of G) for (let t = start; t < start + count; t += 3) {
    const P = [leggi(I[t]), leggi(I[t + 1]), leggi(I[t + 2])], x = (P[0][oP] + P[1][oP] + P[2][oP]) / 3 * k, y = (P[0][oP + 1] + P[1][oP + 1] + P[2][oP + 1]) / 3 * k, z = (P[0][oP + 2] + P[1][oP + 2] + P[2][oP + 2]) / 3 * k, m = P[0][oF]
    if (dentro && Math.hypot(x - W.o, y - W.y, z - W.z) < W.r + 0.025) { const a = (y - W.y) * vn[0] - (z - W.z) * vn[1]; if (Math.abs(a) < 0.05) { poligono(pezzi.volante, gr, P); continue } }
    const cima = d.cintura, lim = y < cima ? fianco : fianco - (y - cima) * 0.62; let resta = null
    if (Math.abs(x) > lim && !(dentro && y > cima + 0.03) && !(!dentro && y < M.soglia + 0.16 && Math.abs(x) > M.X + 0.056) && !(iF >= 0 && (m === 2 || m > 4.5))) for (const v of V) {
      if (x * v.lato < 0) continue
      if (!dentro && v.davanti && Math.abs(x) > M.X + 0.05 && y > cima - 0.12 && z > v.h - 0.5 && z < v.h + 0.12) { resta = []; poligono(pezzi[v.nome], gr, P); break } // lo specchietto va tutto con la sua porta
      let Q = resta ? resta : [P]; const fuori = []
      for (const [a, b, c, e] of v.piani) { const su = []; for (const p of Q) { const [i, o] = spezza(p, (q) => (q[oP] * a + q[oP + 1] * b + q[oP + 2] * c) * k - e, larga); if (i) su.push(i); if (o) fuori.push(o) } Q = su; if (!Q.length) break }
      for (const [L, verso] of v.linee) { const su = []; for (const p of Q) lungo(p, L, verso, oP, k, larga, su, fuori); Q = su; if (!Q.length) break }
      for (const p of Q) poligono(pezzi[v.nome], gr, p); resta = fuori; if (!fuori.length) break
    }
    for (const p of resta ?? [P]) poligono(pezzi.corpo, gr, p)
  }
  const out = {}; for (const [n, b] of Object.entries(pezzi)) {
    if (!b.n) continue; const q = new THREE.BufferGeometry(); let o = 0
    A.forEach((a, j) => { const v = new Float32Array(b.n * S[j]); b.dati.forEach((r, i) => { for (let c = 0; c < S[j]; c++) v[i * S[j] + c] = r[o + c] }); o += S[j]; q.setAttribute(nomi[j], new THREE.BufferAttribute(v, S[j])) })
    q.setIndex([...b.gruppi[0], ...b.gruppi[1]]); if (g.groups.length) { q.addGroup(0, b.gruppi[0].length, 0); if (b.gruppi[1].length) q.addGroup(b.gruppi[0].length, b.gruppi[1].length, 1) }
    q.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 3.4); out[n] = q
  }
  return out
}
/** Divide un poligono convesso: [quello dentro (f ≥ 0), quello fuori]. */
function spezza(P, f, larga) {
  const s = P.map(f); if (s.every((v) => v >= -1e-6)) return [P, null]; if (s.every((v) => v <= 1e-6)) return [null, P]; const A = [], B = []
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = s[i], b = s[(i + 1) % P.length]; if (a >= 0) A.push(p); if (a <= 0) B.push(p); if (a * b < 0) { const t = a / (a - b), v = new Float32Array(larga); for (let j = 0; j < larga; j++) v[j] = p[j] + (q[j] - p[j]) * t; A.push(v); B.push(v) } })
  return [A.length > 2 ? A : null, B.length > 2 ? B : null]
}

/** Taglia lungo una fessura curva: prima a strisce, una per tratto della linea, poi ogni striscia con la sua retta. Il taglio è esatto anche sui triangoli grandi. */
function lungo(P, L, verso, oP, k, larga, su, fuori) {
  const Z = P.map((q) => q[oP + 2] * k), za = Math.min(...L.map((q) => q[1])), zb = Math.max(...L.map((q) => q[1])); if (Math.min(...Z) >= zb) return (verso > 0 ? su : fuori).push(P); if (Math.max(...Z) <= za) return (verso > 0 ? fuori : su).push(P)
  let resta = P; const pezzo = (p, i) => { const [a, b] = L[Math.max(0, i - 1)], [c, e] = L[Math.min(L.length - 1, i)], m = c > a ? (e - b) / (c - a) : 0, [d, o] = spezza(p, (q) => verso * (q[oP + 2] * k - b - m * (q[oP + 1] * k - a)), larga); if (d) su.push(d); if (o) fuori.push(o) }
  for (let i = 0; i < L.length && resta; i++) { const [alto, basso] = spezza(resta, (q) => q[oP + 1] * k - L[i][0], larga); if (basso) pezzo(basso, i); resta = alto } if (resta) pezzo(resta, L.length)
}

/** Il bordo della porta e quello del vano: la lamiera ha uno spessore, si vede solo a porta aperta. */
function bordi(M, d, v, dellaPorta) {
  const P = [], I = [], a = d.fianco - 0.005, b = M.X - 0.045, c = d.cintura - 0.015, y0 = M.soglia + 0.012, s = v.lato, quad = (A, B, C, D) => { const n = P.length / 3; P.push(...A, ...B, ...C, ...D); I.push(n, n + 1, n + 2, n, n + 2, n + 3) }, e = dellaPorta ? 0.006 : -0.003, y = y0 + (dellaPorta ? 0.004 : -0.008), Y = [y, ...v.linee.flatMap(([L]) => L.map((q) => q[0])).filter((q) => q > y + 0.01 && q < c - 0.01).sort((p, q) => p - q), c], z0 = v.a(0, y) + e, h = v.a(1, y) - e, c0 = v.a(0, c) + e, c1 = v.a(1, c) - e
  for (const q of [0, 1]) for (let i = 1; i < Y.length; i++) { const p = Y[i - 1], u = Y[i], f = q ? -e : e, zp = v.a(q, p) + f, zu = v.a(q, u) + f; quad([s * a, p, zp], [s * b, p, zp], [s * b, u, zu], [s * a, u, zu]) } quad([s * a, y, z0], [s * b, y, z0], [s * b, y, h], [s * a, y, h])
  if (dellaPorta) quad([s * a, c, c0], [s * b, c, c0], [s * b, c, c1 - 0.06], [s * a, c, c1 - 0.06])
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}

const MODELLI = new Map()
/** Il taglio si fa una volta per modello: un passo alla volta, mentre ci si avvicina. */
export function* tagliato(m, M) {
  let t = MODELLI.get(m.nome); if (t) return t; const d = m.dentro, fuori = taglia(m.livelli[0], d, M); yield; const in_ = taglia(d.g, d, M, true); yield; const V = varchi(M, d)
  t = { fuori, dentro: in_, V, bordi: V.map((v) => [bordi(M, d, v, true), bordi(M, d, v, false)]) }; MODELLI.set(m.nome, t); return t
}

import { RuoteVere } from './ruote-vere.js'
const UNO = new THREE.Matrix4(), A = new THREE.Matrix4(), B = new THREE.Matrix4()
export class AutoVera {
  /** macchine: quelle di auto.js; p: la scheda dell'auto { k, c, neve, s, banda, moto }; T: tagliato(). */
  constructor(macchine, p, M, T, cose) {
    const m = macchine.modelli[p.k], g = this.g = new THREE.Group(), telaio = this.telaio = new THREE.Group(); g.add(telaio); g.name = 'auto-vera'; this.p = p; this.M = M; this.m = m; this.aperte = { s: 0, d: 0, ds: 0, dd: 0 }; this.pezzi = {}
    this.neve = new THREE.InstancedBufferAttribute(new Float32Array([p.neve ?? 0, p.banda ? -p.s : p.s]), 2); this.moto = new THREE.InstancedBufferAttribute(new Float32Array(p.moto), 4); this.moto.setUsage(THREE.DynamicDrawUsage); this.abita = new THREE.InstancedBufferAttribute(new Float32Array([cose, p.s, 1, 0]), 4)
    const maglia = (geo, mat, attr) => { const q = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(geo.attributes)) q.setAttribute(n, a); q.setIndex(geo.index); for (const r of geo.groups) q.addGroup(r.start, r.count, r.materialIndex); q.boundingSphere = geo.boundingSphere; for (const [n, a] of Object.entries(attr)) q.setAttribute(n, a); const o = new THREE.InstancedMesh(q, mat, 1); o.setMatrixAt(0, UNO); o.receiveShadow = true; o.frustumCulled = false; o.matrixAutoUpdate = false; o.userData.condivisa = false; return o }
    const lamiera = new THREE.MeshStandardMaterial({ color: p.c.clone().multiplyScalar(0.55), roughness: 0.55, metalness: 0.1, side: THREE.DoubleSide })
    const pezzo = (n) => { let q = this.pezzi[n]; if (!q) { q = this.pezzi[n] = new THREE.Group(); q.matrixAutoUpdate = false; telaio.add(q) } return q }
    // vernice e vetri sono due maglie, non una con due materiali: la guardia ricorda un materiale solo per oggetto, e a ogni fotografia dei riflessi rimetteva in fila la vernice (per secondi si vedevano solo gli interni)
    for (const [n, geo] of Object.entries(T.fuori)) for (const r of geo.groups.length ? geo.groups : [{ start: 0, count: geo.index.count, materialIndex: 0 }]) { if (!r.count) continue; const o = maglia(geo, m.materiali[r.materialIndex], { neve: this.neve, moto: this.moto }); o.geometry.clearGroups(); o.geometry.setDrawRange(r.start, r.count); o.setColorAt(0, p.c); o.castShadow = true; o.userData.guscio = true; pezzo(n).add(o) }
    for (const [n, geo] of Object.entries(T.dentro)) { const o = maglia(geo, m.dentro.materiale, { abita: this.abita }); o.userData.vetro = true; pezzo(n).add(o) }
    T.V.forEach((v, i) => { const [a, b] = T.bordi[i].map((q) => { const o = new THREE.Mesh(q, lamiera); o.receiveShadow = true; o.matrixAutoUpdate = false; o.userData.condivisa = true; return o }); pezzo(v.nome).add(a); pezzo('corpo').add(b); a.visible = b.visible = false; (this.orli ??= {})[v.nome] = [a, b] })
    this.ruote = typeof window === 'undefined' ? null : new RuoteVere(telaio); this.lamiera = lamiera; this.V = Object.fromEntries(T.V.map((v) => [v.nome, v])); { const s = macchine.sotto; if (s) { const o = this.ombra = new THREE.InstancedMesh(s.geometry, s.material, 1); o.setMatrixAt(0, A.makeScale(m.largo * 1.1, 1, m.lungo * 1.02).setPosition(0, 0.03, 0)); o.frustumCulled = false; o.renderOrder = 1; g.add(o) } }
  }
  /** Apre una porta: quale 's' 'd' 'ds' 'dd', angolo in radianti dalla posizione chiusa. */
  porta(quale, ang) {
    const v = this.V[quale], q = this.pezzi[quale]; if (!v || !q || this.aperte[quale] === ang) return; this.aperte[quale] = ang; for (const o of this.orli[quale]) o.visible = ang > 0.004
    const [x, z] = v.perno; q.matrix.makeTranslation(x, 0, z).multiply(A.makeRotationY(-v.lato * ang)).multiply(B.makeTranslation(-x, 0, -z)); q.matrixWorldNeedsUpdate = true
  }
  /** Gira il volante di a radianti (+ verso destra di chi guida). */
  volante(a) { const q = this.pezzi.volante, W = this.M.volante; if (!q) return; const n = NORMA.set(0, Math.sin(W.pende), -Math.cos(W.pende)); q.matrix.makeTranslation(W.o, W.y, W.z).multiply(A.makeRotationAxis(n, -a)).multiply(B.makeTranslation(-W.o, -W.y, -W.z)); q.matrixWorldNeedsUpdate = true }
  /** ruote, sterzo, luci, freno: come moto di auto.js. */
  muovi(giro, sterzo, luci, freno) { const vere = this.ruote?.prepara(); if (vere) this.ruote.passo([{ m: UNO, modello: this.m, moto: [giro, sterzo], s: this.p.s }]); this.moto.array.set([giro % (Math.PI * 2), sterzo, luci, freno + (vere ? 2 : 0)]); this.moto.needsUpdate = true; this.abita.array[2] = luci > 0 ? 1 : 0; this.abita.needsUpdate = true }
  /** Dalla matrice di chi la guidava (traffico o parcheggio). */
  posa(m4) { m4.decompose(this.g.position, this.g.quaternion, this.g.scale) }
  /** Dalla fisica: il suolo sotto le ruote, e la cassa che si muove sulle molle. */
  segui(f) {
    const g = this.g, r = Math.PI - f.rotta, s = Math.sin(r), c = Math.cos(r), px = Math.atan(f.pende[1]); AV.set(s * Math.cos(f.becco), Math.sin(f.becco), c * Math.cos(f.becco)); SIN.set(c * Math.cos(px), -Math.sin(px), -s * Math.cos(px)); SIN.addScaledVector(AV, -SIN.dot(AV)).normalize(); SU.crossVectors(AV, SIN); A.makeBasis(SIN, SU, AV); g.quaternion.setFromRotationMatrix(A)
    g.position.set(f.x, f.y - (f.sotto ?? 0), f.z); const [b, q] = f.cassa; this.telaio.position.y = f.molla * 0.5; this.telaio.rotation.set(-b * 0.5, 0, q * 0.5) // le ruote stanno nella stessa maglia: la cassa si muove poco
    this.muovi(f.giro[0], -f.sterzo, this.luci ? 1 : 0, f.frena_ ? 1 : 0); this.volante(f.volante * 1.15)
  }
  togli() { this.ruote?.togli(); this.g.removeFromParent(); this.g.traverse((o) => { if (o.isInstancedMesh && o !== this.ombra) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose() }); this.lamiera.dispose() }
}
const NORMA = new THREE.Vector3(), AV = new THREE.Vector3(), SIN = new THREE.Vector3(), SU = new THREE.Vector3()
