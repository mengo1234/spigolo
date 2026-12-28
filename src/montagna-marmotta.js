// La marmotta gonfiabile della festa: il vento la strappa agli ormeggi e rotola giù per la pista. Chi la tocca la sgonfia; se nessuno la prende resta impigliata più in basso.
// Rimbalza sopra la gente, non la travolge: è piena d'aria. Fatto «marmotta»: { stato: 'scappa'|'passa'|'presa'|'impigliata'|'trovata', x, y, z, vx, vy, vz, premio }.
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { bastone, scolpisci, uovo } from './scolpito.js'
import { anelloDi, cuci, di, fitto, forma, GRANA, maglia, n as fino, scegli, palla, pezzo, tondo, vestita } from './aereo-materia.js'
import { limita, liscio } from './aereo-volo.js'
const { PI, sin, cos, hypot, min, max } = Math, RAGGIO = 1.65, G = 5.2, Q = new THREE.Quaternion(), W = new THREE.Vector3(), ALTO = new THREE.Vector3(0, 1, 0)

/** Solo numeri: una palla leggera che scende lungo una pista, spinta dal vento. */
export class Gonfia {
  constructor({ M, vie, v, s, soffio, caso, gente }) { Object.assign(this, { M, vie, v, s, soffio, caso, gente }); const p = vie.punto(v, s, 0); this.x = p.x; this.z = p.z; this.y = M.altezza(p.x, p.z) + RAGGIO; this.vx = p.tx * 9; this.vz = p.tz * 9; this.vy = 4; this.t = 0; this.resto = 0; this.botte = 0; this.schiaccia = 0; this.o = {}; this.lato = 0; this.passata = false }
  passo(dt, d) { this.t += dt; this.resto += min(dt, 0.25); while (this.resto >= 1 / 60) { this.resto -= 1 / 60; this.tick(1 / 60, d) } }
  tick(dt, d) {
    const { o, vie, v } = this; this.s = vie.segui(v, this.s, this.x, this.z, 8); const mio = vie.segui(v, this.s, d.x, d.z, 60), avanti = this.s - mio; if (avanti > 14) this.passata = true
    // arriva da monte più svelta di chi scia, poi rallenta: davanti si vede bene e si può raggiungere
    const voglio = this.passata ? limita(10.5 - avanti * 0.055, 6, 10) : limita((d.v ?? 0) + 5, 10, 21); vie.punto(v, min(v.lunga - 1, this.s + 9), this.lato, o)
    const ux = o.x - this.x, uz = o.z - this.z, l = hypot(ux, uz) || 1, w = this.soffio(this.x, this.z, 3), k = this.aria ? 0.7 : 1.9; this.vx += ((ux / l * voglio + w[0] * 0.18) - this.vx) * k * dt; this.vz += ((uz / l * voglio + w[2] * 0.18) - this.vz) * k * dt; this.vy -= G * dt
    this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; const q = this.M.altezza(this.x, this.z) + RAGGIO; this.schiaccia = max(0, this.schiaccia - dt * 3); this.aria = this.y > q + 0.1
    if (this.y <= q) { this.y = q; const giu = max(0, -this.vy); this.vy = min(4.4, giu * 0.4 + 1.2 + 2 * this.caso()); this.lato = (this.caso() - 0.5) * min(12, v.w * 0.5); this.schiaccia = min(1, 0.35 + giu * 0.09); this.botte++; if (this.gente(this.x + this.vx * 0.9, this.z + this.vz * 0.9, 5)) this.vy = 7; this.tocco = true } // c'è qualcuno davanti: lo scavalca
  }
  get finita() { return this.s > this.v.lunga - 12 || this.t > 95 }
}

export class Marmotta {
  constructor(R) { this.R = R; this.id = 'marmotta'; this.peso = 1.4; this.riposo = 1300; this.stato = 'no'; this.pelle = null }
  get attivo() { return this.stato !== 'no' }
  adatto(k) { return k.notte < 0.55 && !['bufera', 'nebbia'].includes(k.tempo) && k.zona === 'pista' && !k.d.aria }
  inizia(k) {
    const { R } = this, q = R.vie.qui(k.d.x, k.d.z, 260); if (!q || q.s < 75) return false; const da = q.s - 70; if (!R.vie.sgombra(q.v, da, min(q.v.lunga, q.s + 260))) return false
    this.p = new Gonfia({ M: R.M, vie: R.vie, v: q.v, s: da, soffio: (x, z, h) => R.soffio(x, z, h), caso: R.caso, gente: (x, z, r) => R.gente(x, z, r) }); this.stato = 'corre'; this.t = 0; this.chiamato = false; this.detto = false; this.dici('scappa'); return true
  }
  dici(stato, altro = {}) { const p = this.p ?? this.pelle; this.R.manda('marmotta', { stato, x: p.x, y: p.y ?? this.R.M.altezza(p.x, p.z), z: p.z, vx: p.vx ?? 0, vy: p.vy ?? 0, vz: p.vz ?? 0, ...altro }) }
  passo(dt, k) {
    const d = k.d; if (this.pelle) { const s = this.pelle, D = hypot(d.x - s.x, d.z - s.z); s.eta += dt; if (!s.trovata && k.interagisce && D < 3.5 && (d.v ?? 0) < 7) { s.trovata = true; this.dici('trovata', { premio: 5 }); this.R.scrivi = true } if ((s.eta > 700 || s.trovata) && D > 200) this.pelle = null }
    if (this.stato === 'no') return; this.t += dt; const p = this.p
    if (this.stato === 'corre') {
      p.passo(dt, d); if (p.passata && !this.detto) { this.detto = true; this.dici('passa') }
      const D = hypot(p.x - d.x, p.z - d.z), alto = p.y - (d.y ?? p.y)
      if (k.puoToccare && D < RAGGIO + 0.9 && alto < 3.6 && this.t > 1) { this.stato = 'fischia'; this.t = 0; this.su = { x: p.x, y: p.y, z: p.z, a: Math.atan2(p.vx, p.vz) }; this.dici('presa', { premio: p.t < 25 ? 20 : 14 }) }
      else if (p.finita || D > 520) { this.stato = 'no'; this.pelle = { ...this.bordo(p), giro: this.R.caso() * 6, eta: 0, trovata: false }; this.dici('impigliata'); this.p = null; this.R.scrivi = true }
    } else if (this.stato === 'fischia') { // sgonfiandosi parte a razzo, gira due volte in tondo e cade come uno straccio
      const u = min(1, this.t / 3.4), a = this.su.a + u * 13, r = 7 * sin(u * PI); p.x = this.su.x + r * sin(a) + 9 * u * sin(this.su.a); p.z = this.su.z + r * cos(a) + 9 * u * cos(this.su.a); const q = this.R.M.altezza(p.x, p.z); p.y = max(q + 0.2, this.su.y + 9 * sin(u * PI) * (1 - 0.3 * u) + 0.8 * sin(u * 40) - (this.su.y - q - 0.2) * liscio(0.6, 1, u)); this.vuoto = u
      if (u >= 1) { this.stato = 'no'; this.pelle = { x: p.x, z: p.z, giro: a, eta: 0, trovata: true }; this.p = null; this.R.scrivi = true }
    }
  }
  /** Dove resta impigliata: sull'orlo della pista, non in mezzo. */
  bordo(p) { const { M } = this.R, o = {}; for (let r = 0; r < 40; r += 3) for (const l of [-1, 1]) { this.R.vie.punto(p.v, min(p.s, p.v.lunga - 3), l * (p.v.w / 2 + r), o); if (M.piste.vicina(o.x, o.z, {}).margine < -1 && !M.urto(o.x, o.z)) return { x: o.x, z: o.z } } return { x: p.x, z: p.z } }
  crea() { this.g = new THREE.Group(); this.g.name = 'marmotta-gonfiabile'; this.g.userData.inAria = true; this.dentro = maglia(corpo()); this.dentro.frustumCulled = false; this.molle = { c: 0, vc: 0, a: 0, va: 0 }; this.g.add(this.dentro); this.R.scena.add(this.g); this.gira = new THREE.Quaternion() }
  disegna(dt, camera) {
    const p = this.p, s = this.pelle, q = p ?? s; if (!q) { if (this.g) this.g.visible = false; return } if (!this.g) this.crea(); const g = this.g, D = hypot(q.x - camera.position.x, q.z - camera.position.z); g.visible = D < 700; if (!g.visible) return; scegli(this.dentro, corpo, D, [28, 90])
    if (p) { const v = hypot(p.vx, p.vz) || 1; W.set(p.vz / v, 0, -p.vx / v); this.gira.premultiply(Q.setFromAxisAngle(W, (this.stato === 'fischia' ? 9 : v / RAGGIO * 0.55) * dt)); this.dentro.quaternion.copy(this.gira); g.rotation.set(0, 0, 0); g.position.set(p.x, p.y, p.z); 
      // piena d'aria: la botta la schiaccia, poi trema come un palloncino; zampe, testa e coda restano indietro e tornano
      const S = this.molle, I = this.dentro.morphTargetInfluences, h = min(0.033, dt), via = this.stato === 'fischia'; if (p.tocco) { S.vc += 5.5 * p.schiaccia; S.va += 7 * p.schiaccia }
      S.vc += (-150 * S.c - 6.5 * S.vc) * h; S.c += S.vc * h; S.va += (-70 * S.a - 4 * S.va + (via ? 30 * sin(this.t * 38) : 0)) * h; S.a += S.va * h; const c = max(-0.5, min(1, S.c)), aria = max(-0.25, min(0.35, p.vy * 0.03)); g.scale.set(1 + 0.30 * c - 0.10 * aria, 1 - 0.40 * c + 0.18 * aria, 1 + 0.30 * c - 0.10 * aria)
      I[0] = via ? liscio(0.05, 1, this.vuoto) : 0; I[1] = max(-1.2, min(1.2, S.a * 1.6 + 0.18 * sin(p.t * 6)))
      if (p.tocco) { p.tocco = false; if (D < 120) for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; this.R.polvere?.lancia(p.x + sin(a), p.y - RAGGIO + 0.1, p.z + cos(a), sin(a) * 2.5, 1 + this.R.caso() * 1.5, cos(a) * 2.5, 0.3) } } }
    else { // distesa sulla schiena, floscia, stesa sul pendio
      const I = this.dentro.morphTargetInfluences, A = this.R.M, e = 1.1; I[0] = 1; I[1] = 0; g.position.set(s.x, A.altezza(s.x, s.z) + 0.06, s.z); g.scale.set(1, 1, 1)
      W.set(A.altezza(s.x - e, s.z) - A.altezza(s.x + e, s.z), 2 * e, A.altezza(s.x, s.z - e) - A.altezza(s.x, s.z + e)).normalize(); g.quaternion.setFromUnitVectors(ALTO, W).multiply(Q.setFromAxisAngle(ALTO, s.giro)); this.dentro.quaternion.setFromAxisAngle(W.set(1, 0, 0), -PI / 2)
    }
  }
  chiudi() { this.stato = 'no'; this.p = null; if (this.g) this.g.visible = false }
  salva() { const s = this.pelle; return s ? { x: +s.x.toFixed(2), z: +s.z.toFixed(2), giro: +s.giro.toFixed(2), eta: Math.round(s.eta), trovata: s.trovata } : null }
  riprendi(q) { if (Number.isFinite(q?.x) && Number.isFinite(q?.z) && q.eta < 700 && !this.R.M.urto(q.x, q.z)) this.pelle = { x: q.x, z: q.z, giro: +q.giro || 0, eta: +q.eta || 0, trovata: !!q.trovata } }
}
/** Le saldature fra un telo e l'altro: la pelle si taglia lungo tre linee e lì rientra, come nei gonfiabili veri. */
function cuciture(g) {
  if (GRANA.k < 0.4) return g; const P = g.attributes.position, C = g.attributes.color, N = g.attributes.normal, I = g.index.array, largo = 0.03; let T = []; const v = (i) => [P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), C.getX(i), C.getY(i), C.getZ(i)]
  for (let i = 0; i < I.length; i += 3) T.push([v(I[i]), v(I[i + 1]), v(I[i + 2])]); const L = [(q) => q[0], (q) => q[2] + 0.30 + 0.06 * q[1], (q) => (q[1] < 0.3 ? q[1] + 0.62 : 9)]
  for (const f of L) for (const e of [-largo, -largo / 2, 0, largo / 2, largo]) { const O = []; for (const t of T) { const d = t.map((q) => f(q) - e); if (d.every((x) => x > -1e-5) || d.every((x) => x < 1e-5) || t.some((q) => f(q) === 9)) { O.push(t); continue } for (const s of [1, -1]) { const V = []; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, a = d[i] * s, b = d[j] * s; if (a >= 0) V.push(t[i]); if (a > 0 && b < 0 || a < 0 && b > 0) { const w = a / (a - b); V.push(t[i].map((q, k) => q + (t[j][k] - q) * w)) } } for (let i = 1; i + 1 < V.length; i++) O.push([V[0], V[i], V[i + 1]]) } } T = O }
  // la gola ha una forma esatta, quindi anche la sua luce: niente ondine dove i triangoli sono sottili
  const V = T.flat(), n = V.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), m = new Float32Array(n * 3), G = [[1, 0, 0], [0, 0.06, 1], [0, 1, 0]]
  V.forEach((q, i) => { const N = [q[3], q[4], q[5]]; let giu = 0; L.forEach((f, l) => { const d = f(q); if (Math.abs(d) >= largo) return; giu = max(giu, cos(PI * d / 2 / largo) ** 2); const g = G[l], t = g[0] * q[3] + g[1] * q[4] + g[2] * q[5], ripida = 0.7 * sin(PI * d / largo); for (let j = 0; j < 3; j++) N[j] -= ripida * (g[j] - t * q[3 + j]) }); const r = hypot(...N) || 1; for (let j = 0; j < 3; j++) { p[i * 3 + j] = q[j] - q[3 + j] * 0.022 * giu; m[i * 3 + j] = N[j] / r; c[i * 3 + j] = q[6 + j] * (1 - 0.35 * giu ** 2) } })
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(m, 3)); o.setAttribute('color', new THREE.BufferAttribute(c, 3)); const u = mergeVertices(o, 1e-3); u.setAttribute('dati', new THREE.BufferAttribute(new Float32Array(u.attributes.position.count * 2), 2)); return u
}
export const corpo = forma('marmotta', function* () { // gonfiata: corpo a pera, testa larga e bassa col muso avanti, guance chiare, orecchie piccole di lato, cuciture e valvola
  const M = '#a3713f', C = '#ecd5a8', S = '#5f3c20'; const pezzi = () => { const P = [uovo([0, -0.55, -0.02], [1.10, 1.08, 1.0], { colore: M }), uovo([0, 0.15, 0.02], [0.86, 0.80, 0.78], { colore: M }), uovo([0, -0.45, 0.42], [0.76, 0.92, 0.68], { colore: C }), uovo([0, 1.05, 0.10], [0.78, 0.56, 0.80], { colore: M }), uovo([0, 1.36, -0.05], [0.56, 0.24, 0.62], { colore: S }), uovo([0, 0.88, 0.86], [0.40, 0.29, 0.38], { colore: C }), uovo([0, 1.03, 0.92], [0.22, 0.15, 0.36], { colore: M })]
  for (const l of [-1, 1]) P.push(uovo([l * 0.48, 0.86, 0.48], [0.36, 0.32, 0.38], { colore: C }), uovo([l * 0.70, 1.36, -0.14], [0.13, 0.17, 0.11], { colore: S, k: 0.06 }), bastone([l * 0.90, 0.10, 0.18], [l * 0.52, -0.22, 0.98], 0.22, 0.17, { colore: M }), uovo([l * 0.48, -0.22, 1.05], [0.17, 0.14, 0.17], { colore: S }), uovo([l * 0.66, -1.50, 0.50], [0.34, 0.20, 0.58], { colore: S })); P.push(bastone([0, -1.10, -0.85], [0, -0.95, -1.55], 0.26, 0.33, { colore: M }), uovo([0, -0.92, -1.72], [0.30, 0.30, 0.26], { colore: S })); return P }
  const u = fitto(0.058), F = scolpisci(pezzi(), { da: [-1.45, -1.85, -2.15], a: [1.45, 1.75, 1.5], passo: [u, u, u], k: 0.15, ombra: 0.12 }); yield
  di('gonfiato'); const O = [vestita(cuciture(F), 1.05)]; di('pvc'); O.push(palla(0.12, '#1c1c20', [0, 1.05, 1.27], [1.25, 0.8, 0.7], 26))
  for (const l of [-1, 1]) O.push(palla(0.115, '#17171b', [l * 0.33, 1.29, 0.76], [1, 1, 1], 26), palla(0.035, '#ffffff', [l * 0.31, 1.34, 0.86]), pezzo(new THREE.CapsuleGeometry(0.055, 0.12, fino(10, 3), fino(24)), '#fffaf0', [l * 0.06, 0.62, 1.13], [-0.1, 0, 0], [1, 1, 0.55]))
  di('tessuto'); O.push(anelloDi(0.80, 0.085, '#e8762a', [0, 0.50, 0.08], [PI / 2 - 0.12, 0, 0], 48)); di('zinco'); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; O.push(anelloDi(0.055, 0.012, '#c3c8cc', [0.9 * sin(a), 0.47, 0.08 + 0.9 * cos(a)], [0, a + PI / 2, 0], 18)) }
  di('gomma'); O.push(tondo(0.09, 0.07, 0.12, '#e8762a', [0.35, -0.55, -1.04], [-PI / 2, 0, 0]), tondo(0.05, 0.05, 0.05, '#23262b', [0.35, -0.55, -1.12], [-PI / 2, 0, 0])) // il collare con gli anelli degli ormeggi, la valvola
  // due forme in più, che si mescolano dal vivo: vuota (una pelle grinzosa) e in ritardo (zampe, testa e coda che oscillano)
  const g = cuci(O), p = g.attributes.position, n = p.count, A = new Float32Array(n * 3), B = new Float32Array(n * 3), gia = new Map(), capo = new Uint32Array(n)
  for (let i = 0; i < n; i++) { const k = `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`; if (!gia.has(k)) gia.set(k, i); capo[i] = gia.get(k) } // i punti doppi dove cambia la trama hanno una normale sola: niente cuciture di luce quando si deforma
  const giri = new THREE.BufferAttribute(Uint32Array.from(g.index.array, (i) => capo[i]), 1), f = (F) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(F, 3)); q.setIndex(giri); q.computeVertexNormals(); const N = q.attributes.normal.array; for (let i = 0; i < n; i++) if (capo[i] !== i) for (let k = 0; k < 3; k++) N[i * 3 + k] = N[capo[i] * 3 + k]; return q.attributes.normal }
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 0.5 + 0.5 * sin(x * 7 + 2 * sin(y * 3)), r2 = 0.5 + 0.5 * sin(y * 8 + 2.4 * sin(x * 2.7 + 1)); A.set([x * 1.16 + 0.06 * sin(y * 5), y * 1.06 + 0.07 * sin(x * 4 + 1), 0.02 + max(0, (z + 1) / 2.3) * (0.10 + 0.20 * r * r + 0.13 * r2 * r2)], i * 3)
    const lontano = min(1, (x * x * 0.8 + y * y * 0.3 + z * z * 0.8) / 2.2), testa = liscio(0.5, 1.4, y), coda = z < -1 ? min(1, (-1 - z) / 0.6) : 0; B.set([x + 0.06 * lontano * sin(y * 2.2), y + 0.20 * lontano * (z > 0.6 || Math.abs(x) > 0.75 ? 1 : 0.3) + 0.12 * coda, z + 0.16 * testa + 0.05 * lontano], i * 3)
  }
  g.morphAttributes.position = [new THREE.BufferAttribute(A, 3), new THREE.BufferAttribute(B, 3)]; g.morphAttributes.normal = [f(A), f(B)]; return g
}, 3)
