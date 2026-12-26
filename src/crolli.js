// Gli impianti che cedono. Un pilone colpito forte (una granata al piede, un gatto delle nevi addosso) si piega dove il tubo si schiaccia e va giù
// come un albero di ferro; la fune, senza quell'appoggio, si stende fra i due vicini ballando finché si ferma; la linea frena; i veicoli vuoti lì
// accanto si staccano e cadono sulla neve, quelli con la gente sopra restano appesi. Lontano dagli occhi, dopo un po', l'impianto torna com'era.
//   new Crolli(mondo).colpo(x, y, z, forza)        una carica
//   .urta(x, z, ux, uz, energia)                   un mezzo contro un pilone: true se il pilone ha ceduto
//   .tocca(x, z)                                   il fusto a terra: il punto da cui allontanarsi, o null
import * as THREE from 'three'
import { quotaFune, curveDi } from './linea.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), tra = (a, b) => a + (b - a) * Math.random(), PIEGA = [0.55, 1.35], REGGE = 75000
const V = new THREE.Vector3(), W = new THREE.Vector3(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), Q = new THREE.Quaternion(), SU = new THREE.Vector3(0, 1, 0)

/** Una geometria di sole facce vere (senza i dettagli leggeri in coda), portata con `m` e tagliata alle quote `tagli`: dove si piega servono più giri di vertici. */
export function stesa(geo, m, tagli) {
  const n = geo.userData.magri?.[0] ?? geo.index?.count ?? geo.attributes.position.count, K = Object.entries(geo.attributes).filter(([, a]) => !a.isInstancedBufferAttribute), I = geo.index, fuori = K.map(() => []), N3 = new THREE.Matrix3().getNormalMatrix(m), ip = K.findIndex(([k]) => k === 'position')
  const leggi = (i) => K.map(([k, a]) => { const q = []; for (let j = 0; j < a.itemSize; j++) q.push(a.getComponent(i, j)); if (k === 'position') { V.fromArray(q).applyMatrix4(m); return V.toArray() } if (k === 'normal') { V.fromArray(q).applyMatrix3(N3).normalize(); return [...V.toArray(), ...q.slice(3)] } return q })
  const metti = (P) => { for (let i = 1; i + 1 < P.length; i++) for (const v of [P[0], P[i], P[i + 1]]) v.forEach((q, k) => fuori[k].push(...q)) }
  for (let i = 0; i + 2 < n; i += 3) {
    let P = [0, 1, 2].map((k) => leggi(I ? I.getX(i + k) : i + k)); const y = P.map((v) => v[ip][1]), a = Math.min(...y), b = Math.max(...y); if (a > tagli.at(-1) || b < tagli[0]) { metti(P); continue }
    for (const t of tagli) { if (!P.length || Math.min(...P.map((v) => v[ip][1])) >= t || Math.max(...P.map((v) => v[ip][1])) <= t) continue; const giu = [], su = []; P.forEach((v, j) => { const w = P[(j + 1) % P.length], p = v[ip][1] - t, q = w[ip][1] - t; if (p <= 0) giu.push(v); if (p >= 0) su.push(v); if (p * q < 0) { const f = p / (p - q), x = v.map((c, k) => c.map((r, j2) => r + (w[k][j2] - r) * f)); giu.push(x); su.push(x) } }); if (giu.length > 2) metti(giu); P = su.length > 2 ? su : [] }
    if (P.length) metti(P)
  }
  const g = new THREE.BufferGeometry(); K.forEach(([k, a], j) => { const scala = a.normalized ? { Uint8Array: 255, Int8Array: 127, Uint16Array: 65535, Int16Array: 32767 }[a.array.constructor.name] ?? 1 : 1, F = k === 'position' || k === 'normal' ? Float32Array : a.array.constructor, A = new F(fuori[j].length); for (let i = 0; i < A.length; i++) A[i] = F === Float32Array ? fuori[j][i] : Math.round(fuori[j][i] * scala); g.setAttribute(k, new THREE.BufferAttribute(A, a.itemSize, F !== Float32Array && a.normalized)) }); return g
}
/** Piega i vertici di `o` di un angolo `ang` verso (dx, dz), attorno alla quota schiacciata PIEGA. `o.p0`, `o.n0`: com'erano dritti. */
export function piega(o, ang, dx, dz) {
  const P = o.geometry.attributes.position, N = o.geometry.attributes.normal, p = P.array, n = N.array, a = o.p0, b = o.n0, s = N.itemSize, [y0, y1] = PIEGA, ym = (y0 + y1) / 2, ex = dz, ez = -dx // l'asse: su × verso
  for (let i = 0, j = 0, k = 0; i < P.count; i++, j += 3, k += s) {
    const x = a[j], y = a[j + 1], z = a[j + 2]; if (y <= y0) continue; let t = limita((y - y0) / (y1 - y0), 0, 1); const c = 4 * t * (1 - t) * Math.min(1, ang * 1.4); t = t * t * (3 - 2 * t)
    let lungo = x * dx + z * dz, lato = x * ex + z * ez; lungo *= 1 - 0.62 * c; lato *= 1 + 0.38 * c // il tubo si schiaccia nella piega e si allarga di fianco
    const g = ang * t, C = Math.cos(g), S = Math.sin(g), h = y - ym, l = lungo * C + h * S, v = ym - lungo * S + h * C; p[j] = l * dx + lato * ex; p[j + 1] = v; p[j + 2] = l * dz + lato * ez
    const nl = b[k] * dx + b[k + 2] * dz, nt = b[k] * ex + b[k + 2] * ez, nv = b[k + 1], l2 = nl * C + nv * S; n[k] = l2 * dx + nt * ex; n[k + 1] = -nl * S + nv * C; n[k + 2] = l2 * dz + nt * ez
  }
  P.needsUpdate = N.needsUpdate = true
}

export class Crolli {
  constructor(mondo) { this.M = mondo; this.giu = []; this.cadute = []; this.t = 0; this.conti = { piloni: 0, veicoli: 0 } }
  *vicini(x, z, r) { for (const imp of this.M.impianti ?? []) for (const p of imp.piloni ?? []) if (!p.caduto && Math.abs(p.x - x) < r && Math.abs(p.z - z) < r) { const l = Math.hypot(p.x - x, p.z - z); if (l < r) yield [imp, p, l] } }
  colpo(x, y, z, forza = 1) {
    for (const [imp, p, l] of [...this.vicini(x, z, 3.4)]) { p.danno = (p.danno ?? 0) + forza * 1.35 * (1 - l / 3.6); if (p.danno > 0.85) this.cade(imp, p, (p.x - x) / (l || 1) || 1, (p.z - z) / (l || 1), 0.25 * forza) }
    for (const imp of this.M.impianti ?? []) this.stacca(imp, (q) => q.distanceTo(V.set(x, y, z)) < 5 && [(q.x - x) * 1.6, 2.5, (q.z - z) * 1.6], 2)
  }
  urta(x, z, ux, uz, energia) {
    for (const [imp, p] of this.vicini(x, z, 1.9)) { if (this.t < (p.preso ?? 0)) return false; p.preso = this.t + 0.4; p.danno = (p.danno ?? 0) + energia / REGGE; if (p.danno < 0.85) return false; this.cade(imp, p, ux, uz, 0.35); return true } return false
  }
  cade(imp, p, ux, uz, w = 0.2) {
    if (p.caduto) return; p.caduto = true; this.conti.piloni++; const I = this.M.I ?? this.M.impiantiG, base = p.base, inv = base.clone().invert(), l = Math.hypot(ux, uz) || 1, d = V.set(ux / l, 0, uz / l).transformDirection(inv).clone(); d.y = 0; d.normalize()
    const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(base); this.M.scena.add(g); const [y0, y1] = PIEGA, tagli = Array.from({ length: 9 }, (_, i) => y0 + (y1 - y0) * i / 8), C = { imp, p, g, d, ux: ux / l, uz: uz / l, ang: 0.015, w, t: 0, parti: [], alto: p.y - p.m.elements[13], k: 0, nato: this.t }
    const T = imp.teste[p.giu ? 1 : 0]; for (const [o, m] of [...imp.vicini.map((o) => [o, p.m]), [T, p.testa]]) {
      const geo = stesa(o.geometry, M.multiplyMatrices(inv, m), tagli); if (o === T) geo.setAttribute('stato', new THREE.InstancedBufferAttribute(new Float32Array([p.piega, -9, -9]), 3))
      const q = new THREE.InstancedMesh(geo, o.material, 1); q.setMatrixAt(0, M2.identity()); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.customDepthMaterial = o.customDepthMaterial; q.p0 = geo.attributes.position.array.slice(); q.n0 = geo.attributes.normal.array.slice(); g.add(q); C.parti.push(q)
    }
    const piede = new THREE.InstancedMesh(imp.piedi.geometry, imp.piedi.material, 1); piede.setMatrixAt(0, M2.multiplyMatrices(inv, p.neve)); piede.receiveShadow = true; piede.frustumCulled = false; g.add(piede); this.cartello(imp, p, C)
    this.giu.push(C); this.allenta(imp); this.M.urti?.suona('metallo', 1, p.x, p.z, true)
    if (!imp.mia) this.stacca(imp, (q) => Math.hypot(q.x - p.x, q.z - p.z) < 26 && [C.ux * 1.5 + tra(-0.4, 0.4), -0.5, C.uz * 1.5 + tra(-0.4, 0.4)], 2)
  }
  /** Il cartello col numero viaggia per conto suo in una maglia unica: quello di questo pilone si toglie. */
  cartello(imp, p, C) {
    const o = imp.cartelli, P = o?.geometry.attributes.position; if (!P) return; C.scritte = []; for (let i = 0; i < P.count; i++) if (Math.hypot(P.getX(i) - p.x, P.getZ(i) - p.z) < 1.6) { C.scritte.push(i, P.getX(i), P.getY(i), P.getZ(i)); P.setXYZ(i, p.x, p.y - 40, p.z) } P.needsUpdate = true
  }

  // ───────── La fune senza un appoggio
  allenta(imp) {
    const via = new Set(imp.piloni.filter((p) => p.caduto).map((p) => p.s)), P = imp.sostegni.filter(([s]) => ![...via].some((v) => Math.abs(v - s) < 0.5)), curve = curveDi(P); imp.quotaVera ??= imp.quota
    let basso = 0; for (const o of imp.veicoli) { o.geometry.computeBoundingBox(); basso = Math.min(basso, o.geometry.boundingBox.min.y) } const appeso = 0.04 - basso, prima = imp.cedimento, meta = (s) => Math.max(quotaFune(P, curve, s), imp.suolo(...imp.punto(s)) + appeso)
    const F = (imp.cedimento = { k: 0, t: 0, da: prima ? prima.adesso : () => 0, a: new Map(), via: via.size, S: P, lungo: null }), passo = 2, voglio = (s) => { const i = Math.floor(s / passo), f = s / passo - i, q = (j) => { let v = F.a.get(j); if (v === undefined) { const c = limita(j * passo, 0, imp.L); F.a.set(j, (v = Math.min(0, meta(c) - imp.quotaVera(c)))) } return v }; return q(i) + (q(i + 1) - q(i)) * f }
    F.adesso = (s) => { const a = F.da(s), b = voglio(s); return a + (b - a) * F.k }; F.fine = voglio; imp.quota = (s) => imp.quotaVera(s) + F.adesso(s); imp.va ??= 1
    F.corde = (imp.corde ?? []).map((o) => { const P = o.geometry.attributes.position; o.y0 ??= Float32Array.from({ length: P.count }, (_, i) => P.getY(i)); let i0 = P.count, i1 = 0; const S = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const s = (S[i] = imp.proietta(P.getX(i), P.getZ(i))[0]); if (Math.abs(voglio(s)) > 0.002 || Math.abs(F.da(s)) > 0.002) { i0 = Math.min(i0, i); i1 = Math.max(i1, i) } } return { o, P, S, i0, i1 } }).filter((q) => q.i1 > q.i0)
  }
  tendi(imp, dt) {
    const F = imp.cedimento; if (!F || F.t > 5) return; F.t += dt; F.k = F.t > 5 ? 1 : 1 - Math.exp(-1.15 * F.t) * Math.cos(3.1 * F.t); const D = new Map(), di = (s) => { let v = D.get(s); if (v === undefined) D.set(s, (v = F.adesso(s))); return v }
    for (const { o, P, S, i0, i1 } of F.corde) { for (let i = i0; i <= i1; i++) P.array[i * 3 + 1] = o.y0[i] + di(S[i]); P.clearUpdateRanges(); P.addUpdateRange(i0 * 3, (i1 - i0 + 1) * 3); P.needsUpdate = true }
  }

  // ───────── Le cabine e le seggiole
  /** Stacca al massimo `max` veicoli vuoti: dove(q) dice con che velocità parte quello appeso in q, o niente. */
  stacca(imp, dove, max) {
    const sf = this.M.persone?.sfuse, n = imp.veicoli?.[0]?.count ?? 0; if (!sf || !n) return; let fatti = 0
    for (let i = 0; i < n && fatti < max; i++) {
      if (imp.carichi?.[i] !== 0 || imp.chi?.[i] === undefined || imp.persi?.has(imp.chi[i])) continue; imp.veicoli[0].getMatrixAt(i, M); const p = W.setFromMatrixPosition(M); p.y -= 2; const v = dove(p); if (!v) continue; const s = imp.proietta(p.x, p.z)[0]; if (s < 14 || s > imp.L - 14) continue
      const m = M.clone(), inv = m.clone().invert(), g = new THREE.Group(), B = new THREE.Box3(); let vetro = []
      for (const o of [...imp.veicoli, ...(imp.ante ?? []), ...(imp.barra ? [imp.barra] : []), ...imp.cupole]) {
        const geo = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(o.geometry.attributes)) if (!a.isInstancedBufferAttribute) geo.setAttribute(k, a); if (o.geometry.index) geo.setIndex(o.geometry.index); if (o.geometry.userData.magri) geo.setDrawRange(0, o.geometry.userData.magri[0])
        const q = new THREE.InstancedMesh(geo, o.material, 1); o.getMatrixAt(i, M2); q.setMatrixAt(0, M2.premultiply(inv)); q.castShadow = o.castShadow; q.receiveShadow = true; q.frustumCulled = false; q.renderOrder = o.renderOrder; g.add(q); if (o.material.transparent) vetro.push(q); else { o.geometry.computeBoundingBox(); B.union(V && o.geometry.boundingBox.clone().applyMatrix4(M2)) }
      }
      (imp.persi ??= new Set()).add(imp.chi[i]); this.M.scena.add(g); const c = B.getCenter(new THREE.Vector3()), z = B.getSize(new THREE.Vector3()).multiplyScalar(0.5), cabina = imp.tipo === 'cabinovia'
      const q = sf.lancia('veicolo', m, v, [tra(-0.5, 0.5), tra(-0.3, 0.3), tra(-0.5, 0.5)], { o: g, R: { massa: cabina ? 620 : 240, di: 'metallo', aria: 0.02, mobile: true }, scatola: { c, m: z.toArray() } }); if (!q) { this.M.scena.remove(g); continue }
      q.fine = () => { for (const x of g.children) { x.dispose(); x.geometry.dispose() } }; this.cadute.push({ q, imp, chi: imp.chi[i], vetro, v: 0, nato: this.t }); this.conti.veicoli++; fatti++
    }
  }

  passo(dt, d) {
    this.t += dt; if (!this.giu.length && !this.cadute.length) return
    for (const C of this.giu) { C.t += dt; if (!C.fermo) this.scende(C, dt, d) }
    const visti = new Set(this.giu.map((C) => C.imp)); for (const imp of visti) { this.tendi(imp, dt); imp.va = Math.max(0, (imp.va ?? 1) - dt * 0.7) }
    for (const q of this.cadute) { const c = q.q.c; if (q.q.via) continue; const v = Math.hypot(...c.v); if (q.v - v > 3.2) this.botto(q, q.v - v); q.v = c.dorme ? 0 : v }
    if ((this.conta = (this.conta ?? 0) - dt) < 0) { this.conta = 2; for (const imp of visti) { const L = this.giu.filter((C) => C.imp === imp); if (!imp.mia && L.every((C) => this.t - C.nato > 60 && Math.hypot(C.p.x - d.x, C.p.z - d.z) > 500)) this.ripara(imp) } for (const q of [...this.cadute]) if (!visti.has(q.imp) && this.t - q.nato > 60 && Math.hypot(q.q.c.p[0] - d.x, q.q.c.p[2] - d.z) > 400) this.rimetti(q) }
  }
  /** Il fusto va giù: pesa, prende velocità, tocca terra dove il pendio glielo permette, rimbalza appena. */
  scende(C, dt, d) {
    const H = C.alto, giu = 1.5 * 9.81 / H; let w = C.w + (giu * Math.sin(C.ang) * (C.ang < 0.12 ? 0.55 : 1)) * dt, a = C.ang + w * dt; const ym = (PIEGA[0] + PIEGA[1]) / 2, by = C.p.m.elements[13], tocca = (a) => { let m = 9; for (const f of [0.35, 0.6, 0.85, 1.04]) { const h = (H - ym) * f, l = h * Math.sin(a), y = by + ym + h * Math.cos(a), x = C.p.x + C.ux * l, z = C.p.z + C.uz * l; m = Math.min(m, y - this.M.altezza(x, z) - (f > 0.8 ? 0.45 + 1.9 * Math.abs(C.d.x) : 0.26)) } return m }
    if (a > 0.5 && tocca(a) < 0) {
      for (let i = 0; i < 12 && tocca(a) < -0.02; i++) a -= 0.012; const f = (H - ym), x = C.p.x + C.ux * f * Math.sin(a), z = C.p.z + C.uz * f * Math.sin(a), y = this.M.altezza(x, z)
      if (w > 0.35) { const forza = limita(w * H / 16, 0.2, 1.2); this.M.urti?.suona('metallo', forza, x, z, true); for (let i = 0; i < 5; i++) { const k = 0.3 + i * 0.17; this.M.urti?.sbuffo?.(C.p.x + (x - C.p.x) * k, this.M.altezza(C.p.x + (x - C.p.x) * k, C.p.z + (z - C.p.z) * k) + 0.2, C.p.z + (z - C.p.z) * k, 0, 0, 14, 1.6) } const g = this.M.urti?.S?.d; if (g) { const l = Math.hypot(x - g.x, z - g.z); if (l < 60) g.scossa = Math.min(1.5, (g.scossa ?? 0) + forza * 1.2 / (1 + l / 8)) } if (!C.schianto) { C.schianto = true; this.M.urti?.scoppio(x, z, 3.2, 7); this.M.brecce?.scoppio(x, y + 0.6, z, 0.7) } }
      w = w > 0.35 ? -w * 0.16 : 0; if (!w) { C.fermo = true; C.capo = [x, z] }
    }
    C.w = w; C.ang = a; for (const o of C.parti) piega(o, a, C.d.x, C.d.z); C.capo = [C.p.x + C.ux * H * Math.sin(a), C.p.z + C.uz * H * Math.sin(a)]
  }
  /** Una cabina che batte per terra: i vetri vanno in pezzi. */
  botto(q, forza) {
    const c = q.q.c; this.M.urti?.suona('metallo', limita(forza / 9, 0.3, 1), c.p[0], c.p[2], true); this.M.urti?.sbuffo?.(c.p[0], c.p[1] - 0.8, c.p[2], 0, 0, 22, 1.8); if (!q.vetro.length || forza < 4) return; for (const o of q.vetro) o.visible = false; q.vetro = []
    const sf = this.M.persone?.sfuse; for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283; Q.setFromEuler(new THREE.Euler(tra(-3, 3), tra(-3, 3), tra(-3, 3))); sf?.lancia('scheggiav' + i % 3, new THREE.Matrix4().compose(V.set(c.p[0] + Math.cos(a) * 1.2, c.p[1] + tra(-0.4, 0.7), c.p[2] + Math.sin(a) * 1.2), Q, W.setScalar(tra(1.6, 3))), [Math.cos(a) * tra(1, 4), tra(0.5, 3), Math.sin(a) * tra(1, 4)]) } this.M.urti?.suona('vetro', 1, c.p[0], c.p[2], true)
  }
  tocca(x, z) {
    for (const C of this.giu) { if (!C.capo || C.ang < 1.1) continue; const [a, b] = C.capo, ex = a - C.p.x, ez = b - C.p.z, t = limita(((x - C.p.x) * ex + (z - C.p.z) * ez) / (ex * ex + ez * ez || 1), 0.06, 1), X = C.p.x + ex * t, Z = C.p.z + ez * t; if (Math.hypot(x - X, z - Z) < 0.62) { const y = C.p.m.elements[13] + 0.95 + (C.alto - 0.95) * t * Math.cos(C.ang); if (y - this.M.altezza(X, Z) < 1.5) return [X, Z] } } return null
  }
  rimetti(q) { const i = this.cadute.indexOf(q); if (i >= 0) this.cadute.splice(i, 1); if (!q.q.via) this.M.persone?.sfuse?.togli(q.q); q.imp.persi?.delete(q.chi) }
  ripara(imp) {
    for (const C of this.giu.filter((C) => C.imp === imp)) { this.M.scena.remove(C.g); for (const o of C.g.children) { o.dispose(); if (o.p0) o.geometry.dispose() } C.p.caduto = false; C.p.danno = 0; const L = C.scritte ?? [], P = imp.cartelli?.geometry.attributes.position; for (let i = 0; i < L.length; i += 4) P.setXYZ(L[i], L[i + 1], L[i + 2], L[i + 3]); if (L.length) P.needsUpdate = true }
    this.giu = this.giu.filter((C) => C.imp !== imp); for (const o of imp.corde ?? []) if (o.y0) { const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.array[i * 3 + 1] = o.y0[i]; P.clearUpdateRanges(); P.needsUpdate = true } if (imp.quotaVera) imp.quota = imp.quotaVera; imp.quotaVera = undefined; imp.cedimento = null; imp.va = 1
    for (const q of [...this.cadute]) if (q.imp === imp) this.rimetti(q)
  }
  azzera() { for (const imp of new Set([...this.giu.map((C) => C.imp), ...this.cadute.map((q) => q.imp)])) this.ripara(imp) }
}
void SU
