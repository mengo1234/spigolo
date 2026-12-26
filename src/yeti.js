// Lo yeti del bosco. Dorme sotto un mucchio di neve: spuntano le corna, fuma il respiro, e dalla pista ci arrivano le sue orme.
// Se ti avvicini si sveglia, ruggisce e ti insegue: corre di fianco a te (così lo vedi), e prima di ogni colpo fa sempre lo stesso gesto.
// Manata: scarti dall'altra parte. Balzo: l'ombra sulla neve dice dove cade. Palla di neve: ti sposti dal cerchio.
// Tre colpi presi e ha vinto lui; schivane abbastanza, o seminalo, e finisce lungo disteso. Ogni volta che lo semini, la prossima è più furbo.
import * as THREE from 'three'
import { cadi } from './caduta.js'
import { caso } from './pietra.js'
import { vivo } from './vivo.js'
import { LUCE } from './luce.js'
import { CorpoYeti } from './yeti-corpo.js'

const AVANTI = 8, DILATO = 2.7 // dove corre, rispetto a te
const SU = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion()
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), verso = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
const RIPOSO = 150, PREMIO = 30, ATTACCHI = ['manata', 'balzo', 'lancia']
/** Quanto dura il gesto prima del colpo: meno, più l'hai battuto. */
const avviso = (liv) => 1.35 - 0.08 * Math.min(4, liv)

/** Dove sta: radure nel bosco vicino alle piste. Si cercano prima che crescano gli alberi, così intorno e lungo la fuga resta aperto
 *  (la fuga è la discesa dalla radura fino alla pista). M: il mondo aperto; occupa: le vie segrete. */
export function cercaTane(M, occupa) {
  const dove = {}, mar = (x, z) => M.piste.vicina(x, z, dove).margine, h = (x, z) => M.grezza(x, z), out = [], lungi = (x, z, [a, b], r) => Math.hypot(x - a, z - b) > r
  const vuoto = (x, z) => !occupa(x, z, 12) && M.impianti.every((i) => i.piloni.every((p) => lungi(x, z, [p.x, p.z], 13)) && lungi(x, z, i.valle, 32) && lungi(x, z, i.monte, 32)) && M.M.rifugi.every((r) => lungi(x, z, r.p, 34)) && !M.paese?.occupato(x, z) && !M.celleStrada?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4))
  for (const [n, p] of M.M.piste.entries()) for (let i = 1; i + 1 < p.p.length; i++) {
    const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 2) continue; const giu = h(bx, bz) < h(ax, az) ? 1 : -1, tx = (bx - ax) / L * giu, tz = (bz - az) / L * giu
    for (const l of [-1, 1]) {
      const nx = -tz * l, nz = tx * l, bordo = (p.w ?? 24) / 2, ex = ax + nx * bordo, ez = az + nz * bordo, dx = tx * 0.55 + nx * 0.835, dz = tz * 0.55 + nz * 0.835, lungo = 36 + 12 * caso(n, i), x = ex + dx * lungo, z = ez + dz * lungo // si esce di sbieco, verso valle
      if (out.some((q) => Math.hypot(q.x - x, q.z - z) < 230)) continue; const m = mar(x, z), giuD = h(ex, ez) - h(x, z); if (m > -17 || giuD < 2.5 || giuD > lungo * 0.6 || M.bosco(x, z, h(x, z), m) < 0.06 || !vuoto(x, z)) continue
      const via = [[ex, ez], [x, z]]; let u = x, w = z, ok = false, lunga = 0; for (let k = 0; k < 76; k++) { const gx = h(u + 4, w) - h(u - 4, w), gz = h(u, w + 4) - h(u, w - 4), g = Math.hypot(gx, gz), pende = g / 8; if (pende < 0.10 || pende > 0.65) break; u -= gx / g * 5; w -= gz / g * 5; lunga += 5; via.push([u, w]); if (!vuoto(u, w)) break; if (mar(u, w) > 1) { ok = lunga > 45; break } }
      if (ok) out.push({ x, z, ex, ez, tx: dx, tz: dz, lungo, via })
    }
  }
  out.sort((a, b) => caso(a.x, 1) - caso(b.x, 1)); out.length = Math.min(out.length, 9)
  for (const q of out) { const X = q.via.map((p) => p[0]), Z = q.via.map((p) => p[1]); q.box = [Math.min(...X) - 22, Math.max(...X) + 22, Math.min(...Z) - 22, Math.max(...Z) + 22] }
  const bosco = M.bosco.bind(M); M.bosco = (x, z, y, margine) => { const v = bosco(x, z, y, margine); return v > 0 && radura(out, x, z) ? 0 : v }
  return out
}
const radura = (tane, x, z) => tane.some((q) => { const B = q.box; if (x < B[0] || x > B[1] || z < B[2] || z > B[3]) return false; if (Math.hypot(x - q.x, z - q.z) < 21) return true; for (let i = 0; i + 1 < q.via.length; i++) { const [ax, az] = q.via[i], [bx, bz] = q.via[i + 1], u = bx - ax, w = bz - az, t = limita(((x - ax) * u + (z - az) * w) / (u * u + w * w), 0, 1); if (Math.hypot(x - ax - u * t, z - az - w * t) < (i ? 15 : 7)) return true } return false })

export class Yeti {
  constructor({ scena, altezza, mondo, polvere, tane }) {
    Object.assign(this, { scena, altezza, mondo, polvere }); this.stato = 'dorme'; this.t = 0; this.tt = 0; this.riposo = 0; this.x = this.z = 0; this.y = 0; this.rotta = 0; this.v = 0; this.f = 0; this.visto = 0; this.schivate = 0; this.colpi = 0; this.liv = 0; this.D = 1e9
    this.tane = tane; this.tana = this.tane[0] ?? null; if (this.tana) this.acasa()
  }
  get caccia() { return this.stato !== 'dorme' && this.stato !== 'via' && this.stato !== 'seduto' && this.stato !== 'beve' }
  acasa() { const q = this.tana; Object.assign(this, { stato: 'dorme', x: q.x, z: q.z, tx: q.tx, tz: q.tz, v: 0, h: 0, visto: 0, t: 0 }); this.rotta = Math.atan2(-q.tx, -q.tz); this.y = this.altezza(q.x, q.z); if (this.neve) this.sistema() }
  crea() {
    this.C = new CorpoYeti(this.scena); const g = new THREE.SphereGeometry(1, 30, 14, 0, 6.2832, 0, 1.7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.10 * Math.sin(x * 5 + z * 3) + 0.07 * Math.sin(z * 9 - x * 4 + y * 6); p.setXYZ(i, x * k * 1.65, y * k * 1.12, z * k * 1.75) } g.computeVertexNormals()
    const bianco = new THREE.MeshStandardMaterial({ color: 0xf2f6ff, roughness: 0.95, emissive: 0x3a4d70, emissiveIntensity: 0.22 }); this.neve = new THREE.Mesh(g, bianco); this.neve.castShadow = this.neve.receiveShadow = true; this.scena.add(this.neve)
    this.palla = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 3), bianco); this.palla.castShadow = true; this.palla.visible = false; this.scena.add(this.palla)
    // l'ombra che avvisa: un cerchio posato sulla neve, che si stringe fino al colpo
    const n = 40, P = new Float32Array((n + 1) * 5 * 3), R = new Float32Array((n + 1) * 5), ix = []; for (let j = 0; j < 5; j++) for (let i = 0; i <= n; i++) { R[j * (n + 1) + i] = j / 4; if (j < 4 && i < n) { const a = j * (n + 1) + i, b = a + n + 1; ix.push(a, b, a + 1, b, b + 1, a + 1) } }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('r', new THREE.BufferAttribute(R, 1)); o.setIndex(ix); this.cerchio = new THREE.Mesh(o, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10, uniforms: { uK: { value: 0 } }, vertexShader: 'attribute float r; varying float vR; void main(){ vR=r; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float vR; uniform float uK; void main(){ float orlo=smoothstep(.86,.90,vR)*(1.-smoothstep(.97,1.,vR)), anello=smoothstep(.09,.0,abs(vR-(1.-uK*.96))), ombra=smoothstep(1.,.25,vR)*uK*.60; vec3 c=mix(vec3(.02,.05,.16),vec3(1.,.36,.12),max(orlo,anello)); gl_FragColor=vec4(c,max(max(orlo*.85,anello*.9),ombra)); }' })); this.cerchio.frustumCulled = false; this.cerchio.renderOrder = 3; this.cerchio.visible = false; this.scena.add(this.cerchio)
    // le orme, dal bordo della pista fino alla tana
    const c = document.createElement('canvas'); c.width = 96; c.height = 144; const h = c.getContext('2d'); h.fillStyle = '#fff'; h.fillRect(0, 0, 96, 144); const buca = (x, y, a, b) => { h.save(); h.translate(x, y); h.scale(a, b); const q = h.createRadialGradient(0, 0.12, 0.2, 0, 0, 1); q.addColorStop(0, 'rgba(112,138,196,1)'); q.addColorStop(0.72, 'rgba(150,174,222,.9)'); q.addColorStop(0.9, 'rgba(205,218,242,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); h.fillStyle = q; h.beginPath(); h.arc(0, 0, 1, 0, 7); h.fill(); h.restore() }
    buca(48, 100, 27, 38); buca(48, 72, 33, 26); buca(20, 33, 12, 18); buca(48, 24, 13, 20); buca(76, 33, 12, 18); for (const [x, y] of [[20, 9], [48, 0], [76, 9]]) buca(x, y + 3, 3.5, 7) // pianta, tre dita e unghie: scuriscono la neve che hanno sotto, così vanno bene al sole, all'ombra e di notte
    const f = new THREE.PlaneGeometry(0.62, 0.93); f.rotateX(-Math.PI / 2)
    this.orme = new THREE.InstancedMesh(f, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.MultiplyBlending, premultipliedAlpha: true, toneMapped: false, fog: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }), 60); this.orme.frustumCulled = false; this.scena.add(this.orme); this.sistema()
    this.zampate = new THREE.InstancedMesh(f, this.orme.material, 72); this.zampate.frustumCulled = false; this.scena.add(this.zampate); this.zi = 0; this.zy = [1, 1, 1, 1]; this.vv = new THREE.Vector3(); this.o.scale.setScalar(0); this.o.updateMatrix(); for (let i = 0; i < 72; i++) this.zampate.setMatrixAt(i, this.o.matrix)
  }
  /** Il mucchio di neve e le orme sulla tana di adesso. */
  sistema() {
    const q = this.tana, o = this.o ??= new THREE.Object3D(); this.neve.position.set(q.x, this.y - 0.12, q.z); this.neve.rotation.y = this.rotta; this.neve.scale.setScalar(1); this.neve.visible = true; const n = 60, a = Math.atan2(q.tx, q.tz)
    for (let i = 0; i < n; i++) { const s = -5 + i * 1.02, l = (i % 2 ? 1 : -1) * 0.40 + 1.1 * Math.sin(s / 7), x = q.ex + q.tx * s - q.tz * l, z = q.ez + q.tz * s + q.tx * l, e = 0.6, h = this.altezza(x, z); o.position.set(x, h + 0.035, z); o.up.set(this.altezza(x - e, z) - this.altezza(x + e, z), 2 * e, this.altezza(x, z - e) - this.altezza(x, z + e)).normalize(); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), o.up).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a + Math.PI)); o.scale.setScalar(s > q.lungo - 1.5 ? 0 : 1); o.updateMatrix(); this.orme.setMatrixAt(i, o.matrix) } this.orme.instanceMatrix.needsUpdate = true
  }
  sbuffo(x, y, z, n, forza, dim = 0.4) { for (let k = 0; k < n; k++) this.polvere?.lancia(x + (Math.random() - 0.5) * 1.6, y + 0.2, z + (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * forza, forza * (0.25 + 0.7 * Math.random()), (Math.random() - 0.5) * forza, dim) }
  segna(x, z, r, k) { const c = this.cerchio; c.visible = true; c.material.uniforms.uK.value = k; const p = c.geometry.attributes.position; for (let j = 0; j < 5; j++) for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, u = x + Math.cos(a) * r * j / 4, w = z + Math.sin(a) * r * j / 4; p.setXYZ(j * 41 + i, u, this.altezza(u, w) + 0.09, w) } p.needsUpdate = true }
  passa(stato) { this.stato = stato; this.t = 0 }

  /** Un passo. puo: il giocatore è libero (niente gara, missione, carabinieri…). Restituisce gli eventi. */
  passo(dt, d, puo) {
    const out = []; if (!this.tana) return out; this.tt += dt; this.t += dt; this.riposo = Math.max(0, this.riposo - dt)
    if (this.stato === 'dorme') { // vive nella tana più vicina: ce n'è uno solo, ma il bosco è grande
      if ((this.ogni = (this.ogni ?? 0) - dt) < 0) { this.ogni = 1; let m = 1e9, T = this.tana; for (const q of this.tane) { const l = Math.hypot(d.x - q.x, d.z - q.z); if (l < m) { m = l; T = q } } if (T !== this.tana && Math.hypot(d.x - this.x, d.z - this.z) > 150) { this.tana = T; this.acasa() } }
    }
    const dx = d.x - this.x, dz = d.z - this.z, D = this.D = Math.hypot(dx, dz); if (D > 240 && this.stato === 'dorme') { if (this.C) this.C.g.visible = this.neve.visible = this.orme.visible = false; return out }
    if (!this.C) { if (D > 200) return out; this.crea() } const C = this.C; C.g.visible = this.orme.visible = true; C.lontano(D)
    const s = this.stato, me = Math.atan2(dx, dz), fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta), rx = Math.cos(d.rotta), rz = Math.sin(d.rotta), k = this.t; let gira = 4, pelo = 0
    if (s === 'dorme') {
      this.neve.visible = true; C.posa('dorme', 0, 1, this.tt); if (Math.floor(this.tt / 2.6) !== Math.floor((this.tt - dt) / 2.6) && D < 90) { for (let i = 0; i < 5; i++) this.polvere?.lancia(this.x + Math.sin(this.rotta) * 1.2, this.y + 1.1, this.z + Math.cos(this.rotta) * 1.2, (Math.random() - 0.5) * 0.4, 0.9 + 0.5 * Math.random(), (Math.random() - 0.5) * 0.4, 0.3); if (D < 45) out.push({ tipo: 'russa', forza: 1 - D / 45 }) }
      if (puo && !this.riposo && D < limita(11 + d.v * 1.5, 15, 27) && !d.caduta && this.regalo) { this.passa('beve'); this.riposo = RIPOSO; this.sbuffo(this.x, this.y + 0.5, this.z, 26, 5, 0.5) } // sente la cioccolata: si siede buono
      else if (puo && !this.riposo && D < limita(11 + d.v * 1.5, 15, 27) && !d.caduta) { this.passa('sveglia'); this.visto = 0.001; this.schivate = this.colpi = 0; this.ultimo = null; out.push({ tipo: 'sveglio' }); this.sbuffo(this.x, this.y + 0.5, this.z, 46, 8, 0.5); d.scossa = 1; vivo.manda('paura', { x: this.x, z: this.z, r: 60, perche: 'yeti' }) }
    } else if (s === 'beve') { this.neve.scale.setScalar(Math.max(0.01, 1 - k * 2.5)); this.neve.visible = k < 0.4; this.rotta = verso(this.rotta, me, Math.min(1, dt * 4)); C.posa('seduto', 0, 1, this.tt); if (k > 1.1 && k - dt <= 1.1) out.push({ tipo: 'amico' }); if (k > 12) this.passa('via')
    } else if (s === 'sveglia') { // la neve scoppia, si alza, ruggisce
      this.visto += dt; this.neve.scale.setScalar(Math.max(0.01, 1 - k * 2.5)); this.neve.visible = k < 0.4; this.rotta = verso(this.rotta, me, Math.min(1, dt * 5)); C.posa('ruggisce', limita((k - 0.25) / 1.7, 0, 1), 1, this.tt); if (k > 0.45 && k - dt <= 0.45) { out.push({ tipo: 'ruggito' }); d.scossa = 1 } if (k > 1.9 || (D > 20 && k > 1.2)) { this.passa('corre'); this.pausa = 2; this.lato = dx * rx + dz * rz > 0 ? -1 : 1 }
    } else if (s === 'corre') { // ti supera e ti corre davanti, di lato: il telefono in piedi vede solo lì
      this.pausa -= dt; const fermo = d.v < 2, T = this.punta(d.x + fx * AVANTI + rx * this.lato * DILATO, d.z + fz * AVANTI + rz * this.lato * DILATO, d), lontano = Math.hypot(T[0] - this.x, T[1] - this.z); this.muovi(dt, T, d.v + Math.min(8.5, lontano * 2.2)); pelo = this.v
      if (lontano < 3.4 && this.pausa <= 0 && !d.aria && !d.caduta) { const L = ATTACCHI.filter((q) => q !== this.ultimo && (q !== 'balzo' || !fermo)); this.ultimo = L[Math.floor(Math.random() * L.length)]; this.attacca(this.ultimo, d); out.push({ tipo: 'gesto', che: this.ultimo }) }
      if (d.caduta) this.pausa = Math.max(this.pausa, 1.6); this.lento = d.v < 4.5 ? (this.lento ?? 0) + dt : 0; if (this.lento && this.lento < 8) this.pausa = Math.max(this.pausa, 0.5) // quasi fermi: aspetta che tu riparta, ma non per sempre
    } else if (s === 'manata') { // frena e ti viene addosso, dove saresti se tirassi dritto: chi scarta la schiva
      const T = avviso(this.liv), q = k / (T / 0.7); this.dritto(dt, me); C.posa('manata', Math.min(1, q), -this.lato, this.tt); if (k >= T && !this.dato) { this.dato = true; this.colpo(D < 1.1 + this.largo * 0.75, d, out, -this.lato); this.sbuffo(this.x + Math.sin(this.rotta) * 1.2, this.y, this.z + Math.cos(this.rotta) * 1.2, 16, 5) } if (q > 1.25) this.torna()
    } else if (s === 'balzo') {
      const T = avviso(this.liv) + 0.35, q = limita((k - 0.28) / (T - 0.28), 0, 1); this.x = this.da[0] + (this.a[0] - this.da[0]) * q; this.z = this.da[1] + (this.a[1] - this.da[1]) * q; this.h = 4.6 * 4 * q * (1 - q); this.rotta = verso(this.rotta, Math.atan2(this.a[0] - this.da[0], this.a[1] - this.da[1]), Math.min(1, dt * 12)); gira = 0; C.posa('balzo', k < T ? 0.1 + 0.62 * k / T : 0.9, 1, this.tt); if (!this.dato) this.segna(this.a[0], this.a[1], this.largo, limita(k / T, 0, 1))
      if (k >= T && !this.dato) { this.dato = true; this.h = 0; this.cerchio.visible = false; d.scossa = D < 14 ? 1 : 0.4; this.sbuffo(this.x, this.altezza(this.x, this.z), this.z, 44, 9, 0.5); out.push({ tipo: 'tonfo' }); C.schiaccia(4.5); this.colpo(D < this.largo && !d.aria, d, out, dx * rx + dz * rz > 0 ? 1 : -1) } if (k > T + 0.45) this.torna()
    } else if (s === 'lancia') { // prima ti supera di lato, poi si gira e tira
      const T = avviso(this.liv), V = 1.1, u = d.x + fx * (AVANTI + 2.5) + rx * this.lato * 2.4 - this.x, w = d.z + fz * (AVANTI + 2.5) + rz * this.lato * 2.4 - this.z, l = Math.hypot(u, w), v = Math.min(18, d.v + 5, l * 2.4 + d.v * 0.9) / Math.max(l, 0.5); this.vx += (u * v - this.vx) * Math.min(1, dt * 5); this.vz += (w * v - this.vz) * Math.min(1, dt * 5); this.dritto(dt, me, 0.75); // corre all'indietro, davanti a te
      C.posa('lancia', Math.min(1, k / T * 0.62), 1, this.tt); const p = this.palla
      if (k < T) { p.visible = k > T * 0.35; C.mano(1, p.position); C.mano(-1, this.w ??= new THREE.Vector3()); p.position.add(this.w).multiplyScalar(0.5); p.scale.setScalar(limita((k - T * 0.35) / (T * 0.3), 0.05, 1)); this.via = null } else {
        if (!this.via) { this.via = p.position.clone(); this.a = [d.x + fx * d.v * V, d.z + fz * d.v * V]; out.push({ tipo: 'tiro' }) } const q = Math.min(1, (k - T) / V), y1 = this.altezza(...this.a) + 0.5; p.position.set(this.via.x + (this.a[0] - this.via.x) * q, this.via.y + (y1 - this.via.y) * q + 3.2 * 4 * q * (1 - q) * 0.6, this.via.z + (this.a[1] - this.via.z) * q); p.rotation.x += dt * 7; if (!this.dato) this.segna(this.a[0], this.a[1], this.largo * 0.68, q)
        if (q >= 1 && !this.dato) { this.dato = true; p.visible = this.cerchio.visible = false; this.sbuffo(this.a[0], y1 - 0.4, this.a[1], 34, 7, 0.45); this.colpo(Math.hypot(d.x - this.a[0], d.z - this.a[1]) < this.largo * 0.65 && !(d.aria && (d.alto ?? 0) > 1.4), d, out, Math.random() < 0.5 ? -1 : 1); out.push({ tipo: 'botto' }); this.torna() } }
    } else if (s === 'vince') { this.rotta = verso(this.rotta, me, Math.min(1, dt * 4)); C.posa(k < 2.6 ? 'petto' : 'ruggisce', k < 2.6 ? k / 2.6 : (k - 2.6) / 1.8, 1, this.tt); if (k > 2.7 && k - dt <= 2.7) out.push({ tipo: 'ruggito' }); if (k > 4.6) this.passa('via') } else if (s === 'ruzzola') { this.v *= Math.exp(-dt * 1.6); this.x += Math.sin(this.rotta) * this.v * dt; this.z += Math.cos(this.rotta) * this.v * dt; C.posa('ruzzola', limita(k / 1.1, 0, 1), 1, this.tt); if (k < 1.4 && Math.random() < dt * 40) this.sbuffo(this.x, this.y, this.z, 2, 5); if (k > 2.4) this.passa('seduto') } else if (s === 'seduto') { this.rotta = verso(this.rotta, me, Math.min(1, dt * 3)); C.posa('seduto', 0, 1, this.tt); if (k > 9) this.passa('via') } else if (s === 'via') { // torna nel bosco: sparisce quando non lo guardi
      C.posa('corre', this.f += dt * 9, 1, this.tt); const q = this.tana, a = Math.atan2(q.x - this.x, q.z - this.z); this.rotta = verso(this.rotta, a, Math.min(1, dt * 3)); this.x += Math.sin(this.rotta) * 7 * dt; this.z += Math.cos(this.rotta) * 7 * dt; if (Math.hypot(q.x - this.x, q.z - this.z) < 4 || D > 130 || k > 25) this.acasa()
    }
    if (this.caccia) {
      this.dura = s === 'sveglia' ? 0 : (this.dura ?? 0) + dt; this.fuori = D > 46 ? (this.fuori ?? 0) + dt : 0; if (!puo && s !== 'vince' && s !== 'ruzzola') { this.cerchio.visible = this.palla.visible = false; this.passa('via'); this.riposo = 40; out.push({ tipo: 'molla' }) }
      else if (['corre', 'manata', 'balzo', 'lancia'].includes(this.stato)) { if (this.colpi >= 3) { this.cerchio.visible = this.palla.visible = false; this.h = 0; this.passa('vince'); this.riposo = RIPOSO; out.push({ tipo: 'preso' }) } else if (this.fuori > 1.5 || this.schivate >= 5 + Math.min(3, this.liv) || this.dura > 60) { this.cerchio.visible = this.palla.visible = false; this.h = 0; this.passa('ruzzola'); this.riposo = RIPOSO; out.push({ tipo: 'seminato', schivate: this.schivate, colpi: this.colpi, premio: PREMIO + 5 * this.liv }); this.liv++ } }
    }
    const y = this.altezza(this.x, this.z); this.y = s === 'dorme' ? y : this.y + (y - this.y) * Math.min(1, dt * 16); C.g.position.set(this.x, this.y + (this.h ?? 0), this.z); const e = 1.1, sx = Math.sin(this.rotta), sz = Math.cos(this.rotta), pende = Math.atan2(this.altezza(this.x + sx * e, this.z + sz * e) - this.altezza(this.x - sx * e, this.z - sz * e), 2 * e); C.g.rotation.set(s === 'balzo' ? 0 : -pende * 0.7, this.rotta, 0); C.g.scale.setScalar(1.12); C.anima(dt, s === 'dorme' ? 4 : s === 'corre' ? 16 : 12, pelo, LUCE.uGiorno.value.w); if (this.stato !== 'dorme' && D < 90) this.pesta(dt, D, d, out); return out
  }
  /** Ogni zampa che tocca lascia l'impronta, alza neve e si sente. E quando corre gli fuma la bocca. */
  pesta(dt, D, d, out) {
    const { C, vv } = this, o = this.o; C.g.updateMatrixWorld(true); for (let i = 0; i < 4; i++) { C.zampa(i, vv); const h = vv.y - this.altezza(vv.x, vv.z) - (i < 2 ? 0.34 : 0.20), era = this.zy[i]; this.zy[i] = h; if (h > 0.06 || era <= 0.06) continue
      const e = 0.5, y = this.altezza(vv.x, vv.z); o.position.set(vv.x, y + 0.04, vv.z); o.up.set(this.altezza(vv.x - e, vv.z) - this.altezza(vv.x + e, vv.z), 2 * e, this.altezza(vv.x, vv.z - e) - this.altezza(vv.x, vv.z + e)).normalize(); o.quaternion.setFromUnitVectors(SU, o.up).multiply(Q.setFromAxisAngle(SU, this.rotta + Math.PI)); o.scale.setScalar(i < 2 ? 0.85 : 1); o.updateMatrix(); this.zampate.setMatrixAt(this.zi = (this.zi + 1) % 72, o.matrix); this.zampate.instanceMatrix.needsUpdate = true
      const forte = limita(this.v / 9, 0.25, 1); for (let k = 0; k < 4 + 8 * forte; k++) this.polvere?.lancia(vv.x, y + 0.1, vv.z, (Math.random() - 0.5) * 4 * forte - Math.sin(this.rotta) * 2 * forte, (1 + 3 * Math.random()) * forte, (Math.random() - 0.5) * 4 * forte - Math.cos(this.rotta) * 2 * forte, k % 3 ? 0.16 : 0.42)
      if (i > 1) { C.schiaccia(0.9 * forte); if (D < 16) { d.scossa = Math.max(d.scossa ?? 0, 0.22 * forte * (1 - D / 16)); out.push({ tipo: 'passo', forza: forte * (1 - D / 16) }) } } }
    if ((this.fiata = (this.fiata ?? 0) - dt) < 0) { this.fiata = 0.55; C.muso(vv); const a = Math.sin(this.rotta), b = Math.cos(this.rotta); for (let k = 0; k < 4; k++) this.polvere?.lancia(vv.x + a * 0.5, vv.y - 0.05, vv.z + b * 0.5, a * (this.v + 1.6) + (Math.random() - 0.5), 0.5, b * (this.v + 1.6) + (Math.random() - 0.5), 0.3) }
  }
  attacca(che, d) { this.passa(che); this.dato = false; this.largo = limita(0.8 + d.v * 0.15, 1.25, 2.5); // piano ci si sposta poco: il cerchio si stringe
     const T = avviso(this.liv) + 0.35, fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta); this.vx = fx * d.v; this.vz = fz * d.v; this.h = 0; if (che === 'balzo') { this.da = [this.x, this.z]; this.a = [d.x + fx * d.v * T, d.z + fz * d.v * T] } if (che === 'manata') { const rx = Math.cos(d.rotta), rz = Math.sin(d.rotta); const u = this.x - d.x, w = this.z - d.z, l = u * rx + w * rz, a = u * fx + w * fz, Tm = T - 0.35; this.vx -= (rx * (l - this.lato * 1.1) + fx * (a - 1.5)) / Tm; this.vz -= (rz * (l - this.lato * 1.1) + fz * (a - 1.5)) / Tm } }
  torna() { this.passa('corre'); this.pausa = Math.max(0.7, 1.7 - 0.15 * this.liv) + 0.8 * Math.random(); if (Math.random() < 0.5) this.lato *= -1; this.cerchio.visible = this.palla.visible = false }
  /** Il colpo è arrivato o no: i primi ti sbilanciano, l'ultimo ti butta giù. */
  colpo(preso, d, out, lato) { if (!preso) { this.schivate++; if (d.v < 14) d.v += 2; // la paura mette le ali
      return out.push({ tipo: 'schivato', n: this.schivate }) } this.colpi++; d.scossa = 1; if (this.colpi >= 3) { d.immune = 0; cadi(d, 'scontro', lato) } else { d.v *= 0.72; d.rotta += lato * 0.22 } out.push({ tipo: 'colpito', n: this.colpi }) }
  /** Il punto dove andare: se di fianco c'è un albero, passa dall'altra parte, o dietro di te. */
  punta(x, z, d) { if (!this.mondo.urto(x, z)) return [x, z]; const l = this.lato, rx = Math.cos(d.rotta), rz = Math.sin(d.rotta), u = d.x - rx * l * DILATO + Math.sin(d.rotta) * AVANTI, w = d.z - rz * l * DILATO - Math.cos(d.rotta) * AVANTI; return this.mondo.urto(u, w) ? [d.x - Math.sin(d.rotta) * 4, d.z + Math.cos(d.rotta) * 4] : [u, w] }
  sposta(dt, vx, vz) { const x = this.x + vx * dt, z = this.z + vz * dt, u = this.mondo.urto(x, z); if (u && !this.nelLegno) this.sbuffo(x, this.y + 2.2, z, 22, 6, 0.5); this.nelLegno = !!u; this.x = x; this.z = z; this.v = Math.hypot(vx, vz) } // gli alberi li sfiora spalle dentro: si scrollano la neve
  muovi(dt, [x, z], max) { const dx = x - this.x, dz = z - this.z, l = Math.hypot(dx, dz) || 1, v = Math.min(max, 17.5 + this.liv * 0.4, l * 2.2 + max * 0.92); this.sposta(dt, dx / l * Math.min(v, l / dt), dz / l * Math.min(v, l / dt)); if (this.v > 0.8) this.rotta = verso(this.rotta, Math.atan2(dx, dz), Math.min(1, dt * 5)); this.f += dt * (3.5 + this.v * 0.62); this.C.posa(this.v > 1 ? 'corre' : 'fermo', this.f, -this.lato, this.tt); const b = Math.floor(this.f / Math.PI); if (b !== this.batte) { this.batte = b; this.sbuffo(this.x, this.y, this.z, 6, 3.4, 0.36) } }
  dritto(dt, me, gira = 0.4) { this.sposta(dt, this.vx, this.vz); const a = Math.hypot(this.vx, this.vz) > 1 ? Math.atan2(this.vx, this.vz) : me; this.rotta = verso(this.rotta, verso(a, me, gira), Math.min(1, dt * 7)) }
  /** Per l'interfaccia: stato, colpi presi (0–3), schivate e quante ne servono. */
  dati() { return { stato: this.stato, caccia: this.caccia, colpi: this.colpi, schivate: this.schivate, servono: 5 + Math.min(3, this.liv), livello: this.liv, gesto: ATTACCHI.includes(this.stato) ? this.stato : null } }
}
