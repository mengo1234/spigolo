// Il minuto di quello che si rompe: schegge di legno, sassi e calcinacci, lame di vetro, croste d'asfalto, riccioli di lamiera. Centinaia, e restano dove cadono.
// Non sono corpi rigidi come i pezzi grossi (schegge.js, sfuse.js): volano, rimbalzano una o due volte e si posano come farebbe la loro forma. Così costano poco.
import * as THREE from 'three'
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { GRANA, spaccato, granula, provino, onda, caso } from './spaccato.js'
import { perLivello } from './qualita.js'

export const FRANTUMI = { posti: 130, svegli: 260, fini: 3 } // fini: quante facce ha un sasso
perLivello(FRANTUMI, { leggera: { posti: 30, svegli: 60, fini: 1 }, media: { posti: 70, svegli: 140, fini: 2 }, ultra: { posti: 260, svegli: 620, fini: 4 } })
const MASSIMO = 320, M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), A = new THREE.Vector3(), N = new THREE.Vector3(), C = new THREE.Color(), SU = new THREE.Vector3(0, 1, 0), tra = (a, b) => a + (b - a) * Math.random()
const colora = (g, t) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(t(p.getX(i), p.getY(i), p.getZ(i), i), i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g }
const morbida = (g, piega = 0.55) => { for (const k of ['uv', 'normal']) g.deleteAttribute(k); return toCreasedNormals(mergeVertices(g, 1e-4), piega) }
/** Taglia una forma con dei piani a caso: le facce nuove non sono lisce, sono rotte. */
function spacca(g, seme, tagli, vicino, lontano, ruvida) {
  const p = g.attributes.position, T = Array.from({ length: tagli }, (_, i) => [new THREE.Vector3(caso(seme + i) - 0.5, caso(seme + i + 20) - 0.5, caso(seme + i + 40) - 0.5).normalize(), vicino + (lontano - vicino) * caso(seme + i + 60)])
  for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); let rotta = 0.35; for (const [n, d] of T) { const o = P.dot(n) - d; if (o > 0) { P.addScaledVector(n, -o); rotta = 1 } } const o = onda(P.x * 0.24 + seme, P.y * 0.24, P.z * 0.24), e = onda(P.z * 0.24, P.x * 0.24 + seme, P.y * 0.24); P.multiplyScalar(1 + ruvida * rotta * o); P.y += ruvida * 0.4 * rotta * e; p.setXYZ(i, P.x, P.y, P.z) } return g
}
/** Un sasso spaccato: conchiglie, spigoli vivi e facce ruvide. */
function sasso(seme, fine = 3) { return colora(morbida(spacca(new THREE.IcosahedronGeometry(1, fine), seme, 6, 0.4, 0.75, 0.24)).scale(1.1, 0.78, 0.95), (x, y, z) => 0.8 + 0.42 * (onda(x * 0.3, y * 0.3 + seme, z * 0.3) + 0.5)) }
/** Un pezzo di mattone: due o tre facce ancora dritte, il resto rotto. */
function coccio(seme, fine = 1) { const k = fine ? [9, 5, 6] : [4, 2, 3]; return colora(morbida(spacca(new THREE.BoxGeometry(1.8, 0.95, 1.1, ...k), seme, 4, 0.36, 0.62, 0.16)), (x, y, z) => 0.8 + 0.4 * (onda(x * 0.3, y * 0.3 + seme, z * 0.3) + 0.5)) }
/** Una lastra rotta (intonaco, asfalto): il contorno frastagliato, il fianco sgranato, sopra quasi piana. */
function zolla(seme, h, punte = 20) {
  const p = [], idx = [], n = punte, orlo = (i) => 0.62 + 0.3 * caso(seme + Math.floor(i * 6 / n)) + 0.16 * (caso(seme + i + 90) - 0.5), giri = [[0.5, h, 0.03], [0.95, h, 0.05], [1.04, h * 0.25, 0.2], [0.98, -h * 0.5, 0.24], [0.82, -h, 0.14], [0.4, -h, 0.12]]; p.push(0, h, 0)
  for (const [k, y, r] of giri) for (let i = 0; i < n; i++) { const a = i / n * 6.283, s = orlo(i) * k * (1 + r * (caso(seme + i * 7 + k * 31) - 0.5) * 2); p.push(Math.cos(a) * s, y + r * h * (caso(seme + i * 3 + k * 17) - 0.5) * 2.4, Math.sin(a) * s * 0.85) } p.push(0, -h, 0); const U = p.length / 3 - 1
  for (let i = 0; i < n; i++) { const q = (i + 1) % n; idx.push(0, 1 + q, 1 + i, U, 1 + 5 * n + i, 1 + 5 * n + q); for (let j = 0; j < 5; j++) { const a = 1 + j * n + i, b = 1 + j * n + q; idx.push(a, b, b + n, a, b + n, a + n) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); return colora(toCreasedNormals(g, 0.6), (x, y) => y > h * 0.7 ? 1 : 0.82)
}
/** Una scheggia di legno: fibre lunghe attaccate a un capo, storte, ognuna finisce in punta dove ha voluto lei. */
function scheggia(seme) {
  const L = []; for (let k = 0; k < 7; k++) {
    const da = -0.5 + 0.2 * caso(seme + k + 40) * (k ? 1 : 0), a = [0.5, 0.33, 0.1, 0.43, 0.24, -0.06, 0.38][k], y0 = (caso(seme + k + 3) - 0.5) * 0.055, z0 = (k - 3) * 0.024, w = 0.016 + 0.014 * caso(seme + k + 9), p = [], idx = [], G = 7, f = (caso(seme + k + 70) - 0.5) * 0.09
    for (let j = 0; j < G; j++) { const t = j / (G - 1), s = (j ? 1 - 0.95 * t ** 2.2 : 0.3) * (0.85 + 0.3 * caso(seme + j * 5 + k)), x = da + (a - da) * t; for (let i = 0; i < 5; i++) { const b = i / 5 * 6.283 + k; p.push(x + 0.02 * (caso(i + j * 5 + k + seme) - 0.5), y0 + Math.sin(b) * w * 0.6 * s + f * t * t, z0 + Math.cos(b) * w * s + 0.012 * Math.sin(t * 5 + k) + f * 0.5 * t * t) } }
    for (let j = 0; j + 1 < G; j++) for (let i = 0; i < 5; i++) { const q = (i + 1) % 5, u = j * 5; idx.push(u + i, u + q, u + 5 + q, u + i, u + 5 + q, u + 5 + i) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); const tono = 0.76 + 0.36 * caso(seme + k + 21); L.push(colora(g, (x) => tono * (0.9 + 0.2 * (x + 0.5)))) } return mergeGeometries(L)
}
/** Lamiera strappata: una striscia arricciata e ammaccata, coi bordi a denti. */
function riccio(fine = 1) {
  const p = [], idx = [], n = fine ? 26 : 10, l = 4; for (let i = 0; i <= n; i++) for (let j = 0; j <= l; j++) { const t = i / n, a = t * t * 3.6 + 0.12 * Math.sin(j * 1.9 + i * 0.7), r = 0.5 - 0.16 * t, denti = j === 0 || j === l ? 0.055 * (caso(i + j * 13) - 0.3) : 0, z = (j / l - 0.5) * (0.36 - 0.2 * t + denti * 2) + 0.03 * Math.sin(t * 9); p.push(t * 0.55 + r * 0.5 * Math.sin(a) - 0.35, r * 0.5 * (1 - Math.cos(a)) - 0.1 + 0.018 * Math.sin(i * 1.3 + j * 2.1), z) }
  for (let i = 0; i < n; i++) for (let j = 0; j < l; j++) { const a = i * (l + 1) + j; idx.push(a, a + 1, a + l + 2, a, a + l + 2, a + l + 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return colora(g, (x, y, z, i) => 0.8 + 0.3 * caso(i))
}
/** Una lama di vetro: lati a mezzaluna (il vetro si rompe così), spessa quattro millimetri, il filo che prende la luce. Il colore ha la trasparenza. */
function lama(punti, seme, h = 0.0021) {
  const O = []; punti.forEach(([a, b], i) => { const [c, d] = punti[(i + 1) % punti.length], l = Math.hypot(c - a, d - b), g = (caso(seme + i) - 0.45) * 0.16, m = 5; for (let k = 0; k < m; k++) { const t = k / m, s = 4 * t * (1 - t) * g + (k ? 0.012 * (caso(seme + i * 9 + k) - 0.5) : 0); O.push([a + (c - a) * t - (d - b) / l * s, b + (d - b) * t + (c - a) / l * s]) } })
  const p = [], c = [], n = O.length, tri = (L, q) => { for (const v of L) { p.push(...v); c.push(q[0], q[0], q[0], q[1]) } }, su = (i, k = 1, y = h) => [O[i % n][0] * k, y, O[i % n][1] * k]
  for (let i = 0; i < n; i++) { const onde = 1 + 0.5 * (i % 2); for (const y of [h, -h]) { tri([[0, y, 0], su(i + 1, 0.93, y), su(i, 0.93, y)], [0.86, 0.2]); tri([su(i, 0.93, y), su(i + 1, 0.93, y), su(i + 1, 1, y * 0.5)], [1.1, 0.55 * onde]); tri([su(i, 0.93, y), su(i + 1, 1, y * 0.5), su(i, 1, y * 0.5)], [1.1, 0.55 * onde]) } tri([su(i, 1, h * 0.5), su(i + 1, 1, h * 0.5), su(i + 1, 1, -h * 0.5)], [1.35, 0.95]); tri([su(i, 1, h * 0.5), su(i + 1, 1, -h * 0.5), su(i, 1, -h * 0.5)], [1.35, 0.95]) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.computeVertexNormals(); return g
}
// piatto: come si posa (1 = di piatto, 0 = come viene); molla: quanto rimbalza; aria: quanto la frena; alto: mezza altezza da posato, per la scala; gen: di che cosa è fatto
const G = GRANA, fine = () => FRANTUMI.fini, FORME = {
  scheggia: { g: () => scheggia(1), piatto: 0.9, molla: 0.22, aria: 0.9, alto: 0.03, gen: G.legno },
  scheggiaB: { g: () => scheggia(311).scale(1, 1.5, 0.6), piatto: 0.9, molla: 0.22, aria: 0.9, alto: 0.03, gen: G.legno },
  sasso: { g: () => sasso(1, fine()), piatto: 0, molla: 0.26, aria: 0.1, alto: 0.55, gen: G.pietra },
  calcinaccio: { g: () => sasso(77, fine()), piatto: 0, molla: 0.14, aria: 0.16, alto: 0.55, gen: G.intonaco },
  coccio: { g: () => coccio(5, fine() > 1), piatto: 0, molla: 0.18, aria: 0.1, alto: 0.4, gen: G.mattone },
  coccioB: { g: () => coccio(143, fine() > 1), piatto: 0, molla: 0.18, aria: 0.1, alto: 0.4, gen: G.mattone },
  crosta: { g: () => zolla(3, 0.2, fine() > 1 ? 22 : 9), piatto: 1, molla: 0.12, aria: 0.14, alto: 0.2, gen: G.intonaco },
  asfalto: { g: () => zolla(57, 0.3, fine() > 1 ? 24 : 9), piatto: 1, molla: 0.12, aria: 0.1, alto: 0.3, gen: G.asfalto },
  zolla: { g: () => sasso(211, fine()), piatto: 0, molla: 0.05, aria: 0.2, alto: 0.5, gen: G.terra },
  vetroLungo: { g: () => lama([[1, 0.05], [-0.2, 0.3], [-0.85, 0.12], [-0.6, -0.24]], 3), piatto: 1, molla: 0.2, aria: 0.5, alto: 0.003, vetro: true },
  vetroLargo: { g: () => lama([[0.8, -0.25], [0.35, 0.72], [-0.55, 0.5], [-0.72, -0.4], [0.1, -0.68]], 21), piatto: 1, molla: 0.2, aria: 0.5, alto: 0.003, vetro: true },
  vetroPunta: { g: () => lama([[0.95, 0.02], [-0.55, 0.42], [-0.7, -0.3]], 47), piatto: 1, molla: 0.2, aria: 0.5, alto: 0.003, vetro: true },
  riccio: { g: () => riccio(fine() > 1), piatto: 0.6, molla: 0.3, aria: 0.5, alto: 0.1, gen: G.metallo },
}
export { sasso, zolla }

export class Frantumi {
  constructor(scena) {
    this.tipi = {}; this.svegli = new Set(); this.conti = { lanciati: 0 }; scena.add(provino())
    for (const [nome, F] of Object.entries(FORME)) {
      const m = F.vetro ? (this.vetro ??= new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.04, metalness: 0, envMapIntensity: 2, side: THREE.DoubleSide })) : spaccato(); m.userData.insieme ??= [1, 0]
      const o = new THREE.InstancedMesh(F.vetro ? F.g() : granula(F.g(), F.gen), m, MASSIMO); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.setColorAt(0, C.set('#fff')); o.count = 0; o.visible = false; o.frustumCulled = false; o.castShadow = !F.vetro; o.receiveShadow = true; o.userData.senzaPiede = true; o.renderOrder = F.vetro ? 5 : -29; scena.add(o); this.tipi[nome] = { ...F, o, k: 0, pezzi: [] }
    }
  }
  /** Un frammento. misura: un numero o tre (lungo, alto, largo), in metri. */
  lancia(nome, x, y, z, vx, vy, vz, misura, colore) {
    const T = this.tipi[nome], i = T.k++ % Math.min(MASSIMO, FRANTUMI.posti), s = typeof misura === 'number' ? [misura, misura, misura] : misura, w = 4 + Math.hypot(vx, vy, vz) * 1.4; let p = T.pezzi[i]; if (p) this.svegli.delete(p); if (this.svegli.size >= FRANTUMI.svegli) return null
    p = T.pezzi[i] = { T, i, x, y, z, vx, vy, vz, s, q: new THREE.Quaternion(tra(-1, 1), tra(-1, 1), tra(-1, 1), tra(-1, 1)).normalize(), ax: tra(-1, 1), ay: tra(-1, 1), az: tra(-1, 1), w: tra(0.4, 1) * w, t: 0, suolo: null, sx: 1e9, sz: 0, botte: 0, posa: -1 }
    T.o.setColorAt(i, C.set(colore)); T.o.instanceColor.needsUpdate = true; T.o.count = Math.max(T.o.count, i + 1); T.o.visible = true; this.svegli.add(p); this.conti.lanciati++; this.scrivi(p); return p
  }
  scrivi(p) { p.T.o.setMatrixAt(p.i, M.compose(P.set(p.x, p.y, p.z), p.q, S.set(...p.s))); p.T.o.instanceMatrix.needsUpdate = true }
  /** Dove finisce: la neve, la strada o un pavimento. Si chiede solo quando il pezzo è basso e si è spostato. */
  terra(p, altezza, sotto) { if (p.suolo === null || Math.abs(p.x - p.sx) + Math.abs(p.z - p.sz) > 0.22) { const h = altezza(p.x, p.z), s = p.y - h > 0.25 && p.vy <= 0 ? sotto?.(p.x, p.y + 0.15, p.z) ?? null : null; p.suolo = s !== null && s > h ? s : h; p.duro = s !== null && s > h; p.sx = p.x; p.sz = p.z } return p.suolo }
  passo(dt, altezza, neve, sotto) {
    if (!this.svegli.size) return; dt = Math.min(dt, 0.05)
    for (const p of this.svegli) {
      const T = p.T; p.t += dt
      if (p.posa >= 0) { // si adagia: gira verso il suo modo di stare per terra, poi non costa più niente
        p.posa += dt * 7; const u = Math.min(1, p.posa); p.q.copy(p.da).slerp(p.a, u * u * (3 - 2 * u)); p.y += (p.finale - p.y) * Math.min(1, dt * 16); if (u >= 1) { p.y = p.finale; this.svegli.delete(p) } this.scrivi(p); continue
      }
      const f = Math.exp(-dt * T.aria); p.vx *= f; p.vz *= f; p.vy = p.vy * f - 9.81 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; Q.setFromAxisAngle(A.set(p.ax, p.ay, p.az).normalize(), p.w * dt); p.q.premultiply(Q)
      const h = this.terra(p, altezza, sotto), alto = T.alto * p.s[1]
      if (p.y < h + alto && p.vy < 0) {
        const n = p.duro ? 0 : neve?.(p.x, p.z) ?? 0, v = Math.hypot(p.vx, p.vy, p.vz); p.botte++
        if (n < 0.04 && v > 1.3 && p.botte < 5) { p.y = h + alto; p.vy = -p.vy * T.molla * tra(0.6, 1.4); p.vx *= tra(0.45, 0.75); p.vz *= tra(0.45, 0.75); p.w *= tra(0.4, 1.1); p.ax = tra(-1, 1); p.az = tra(-1, 1) }
        else { // nella neve ci si pianta, sul duro si sdraia
          const e = 0.2, gx = p.duro ? 0 : (altezza(p.x + e, p.z) - altezza(p.x - e, p.z)) / (2 * e), gz = p.duro ? 0 : (altezza(p.x, p.z + e) - altezza(p.x, p.z - e)) / (2 * e), storto = n > 0.04 ? tra(0, 0.55) : 0.05 + 0.1 * Math.random(), a = Math.random() * 6.283; p.da = p.q.clone(); A.copy(SU).applyQuaternion(p.q); N.set(-gx + Math.cos(a) * storto, 1, -gz + Math.sin(a) * storto).normalize(); if (A.dot(N) < 0) N.negate()
          p.a = p.q.clone().premultiply(R.setFromUnitVectors(A, N)); if (T.piatto < 1) p.a.slerp(p.q, 1 - T.piatto); p.finale = h + alto * (n > 0.04 ? 0.35 : 0.9) + (n > 0.04 ? 0.006 : 0.003); p.posa = 0
        }
      }
      if (p.t > 12) this.svegli.delete(p); this.scrivi(p)
    }
  }
  togli() { for (const k in this.tipi) { const T = this.tipi[k]; T.o.count = 0; T.o.visible = false; T.pezzi.length = 0; T.k = 0 } this.svegli.clear() }
}
