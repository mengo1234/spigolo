// Il tunnel dei cuccioli di mammut: dormono in un nido di paglia, si svegliano quando arrivi, ti spruzzano monete e ti corrono dietro fino all'uscita, dove aspettano i lupi.
// I cuccioli non si possono colpire. I lupi sono quelli veri del gioco (mondo.animali.branco): si scacciano sparando, oppure andandogli incontro sciando.
import * as THREE from 'three'
import { nuvole, caso } from './scultura.js'
import { forme, Mammut } from './mammut.js'
import { vivo } from './vivo.js'
import { OSPITI, TUNNEL } from './tunnel-ghiaccio.js'

const { sin, cos, abs, max, min, hypot, PI, sign, atan2 } = Math, lim = (x, a, b) => min(b, max(a, x)), giro = (a) => atan2(sin(a), cos(a))
const CHI = [{ nome: 'Briciola', alto: 0.92, l: 0.9, ds: -0.3 }, { nome: 'Zolla', alto: 1.12, l: 2.1, ds: 0.9 }, { nome: 'Nuvola', alto: 0.80, l: 1.7, ds: -1.5 }]
export const PREMI = { spruzzo: 3, salvi: 40, ancora: 10 }

/** Fili di paglia intrecciati a ciambella. */
function nido(x, y, z, r) {
  const g = new THREE.PlaneGeometry(0.016, 0.62, 1, 5), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = P.getY(i) / 0.62; P.setZ(i, 0.09 * v * v) } g.computeVertexNormals()
  const n = 2600, m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#4a3312', emissiveIntensity: 0.7, roughness: 0.75, side: THREE.DoubleSide }), n), o = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < n; i++) { const a = caso(i) * 2 * PI, k = caso(i + 0.3), orlo = i % 3 ? 1 : 0, q = orlo ? r * (0.82 + 0.34 * k) : r * Math.sqrt(k) * 0.9, su = orlo ? 0.03 + 0.24 * caso(i + 0.6) * (1 - ((k - 0.5) * 2) ** 2) : 0.02 + 0.04 * caso(i + 0.6); o.position.set(x + cos(a) * q, y(x + cos(a) * q, z + sin(a) * q) + su, z + sin(a) * q); o.rotation.set(PI / 2 + 0.5 * (caso(i + 0.2) - 0.5), -a + 0.9 * (caso(i + 0.8) - 0.5) + (orlo ? 0 : caso(i + 0.9) * 6), 1.57 * (orlo ? 0 : 1) + 0.5 * (caso(i + 0.4) - 0.5), 'YXZ'); o.scale.setScalar(0.7 + 0.6 * caso(i + 0.1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set('#d49a3c').lerp(new THREE.Color(i % 5 ? '#ffd98a' : '#8a6226'), caso(i + 0.7))) } m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m
}

/** Le pitture: mammut, cacciatori e mani, in ocra, soffiate sul ghiaccio tanto tempo fa. Un solo foglio di tre metri e mezzo per lato di parete. */
function pitture(seme) {
  const L = 1024, H = 512, c = document.createElement('canvas'); c.width = L; c.height = H; const x = c.getContext('2d'), ocra = (a, k) => ['rgba(122,45,18,', 'rgba(150,78,24,', 'rgba(58,26,16,'][k % 3] + a + ')'
  const mammut = (px, py, s, k, v = 1) => { x.save(); x.translate(px, py); x.scale(s * v, s); x.fillStyle = ocra(0.86, k); x.beginPath(); x.moveTo(-70, 20); x.bezierCurveTo(-78, -30, -40, -48, 0, -56); x.bezierCurveTo(16, -84, 44, -84, 52, -56); x.bezierCurveTo(74, -44, 70, 0, 74, 40); x.bezierCurveTo(76, 58, 92, 58, 96, 46); x.bezierCurveTo(98, 66, 66, 72, 62, 46); x.lineTo(54, 6); x.lineTo(40, 12); x.lineTo(42, 62); x.lineTo(22, 62); x.lineTo(18, 28); x.bezierCurveTo(0, 38, -20, 38, -34, 28); x.lineTo(-36, 62); x.lineTo(-58, 62); x.closePath(); x.fill(); x.strokeStyle = ocra(0.95, 2); x.lineWidth = 4; x.beginPath(); x.moveTo(58, 2); x.bezierCurveTo(92, 26, 116, 4, 104, -26); x.stroke(); for (let i = 0; i < 26; i++) { const q = -60 + i * 4.4; x.lineWidth = 2; x.beginPath(); x.moveTo(q, 14 + 8 * caso(i)); x.lineTo(q - 5, 36 + 12 * caso(i + 0.4)); x.stroke() } x.restore() }
  const mano = (px, py, s, r) => { x.save(); x.translate(px, py); x.rotate(r); x.scale(s, s); for (let i = 0; i < 260; i++) { const a = caso(i + seme) * 6.28, q = 16 + 34 * caso(i + 0.5) ** 1.5; x.fillStyle = ocra(0.16 + 0.3 * caso(i + 0.2), 0); x.beginPath(); x.arc(cos(a) * q, sin(a) * q - 8, 1 + 2.5 * caso(i + 0.9), 0, 7); x.fill() } x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.ellipse(0, 6, 13, 15, 0, 0, 7); x.fill(); x.lineCap = 'round'; x.lineWidth = 7; x.strokeStyle = '#000'; for (const [a, b, l] of [[-10, -4, 0.5], [-5, -10, 0.12], [1, -11, 0], [7, -9, -0.14], [11, 6, -1]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a - 24 * sin(l), b - 24 * cos(l)); x.stroke() } x.restore() }
  const uomo = (px, py, s, k) => { x.save(); x.translate(px, py); x.scale(s, s); x.strokeStyle = ocra(0.85, k); x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, 34); x.lineTo(0, 8); x.lineTo(12, 34); x.moveTo(0, 8); x.lineTo(2, -16); x.moveTo(-14, -4); x.lineTo(2, -10); x.lineTo(20, -18); x.stroke(); x.beginPath(); x.arc(3, -25, 6, 0, 7); x.fillStyle = ocra(0.85, k); x.fill(); x.lineWidth = 3; x.beginPath(); x.moveTo(-8, -2); x.lineTo(52, -34); x.stroke(); x.restore() }
  if (seme) { mammut(300, 250, 2.3, 0); mammut(620, 330, 1.05, 1); mammut(780, 345, 0.8, 1); mano(880, 130, 1.5, 0.2); mano(110, 380, 1.3, -0.3) } else { mammut(690, 240, 1.9, 2, -1); uomo(240, 330, 1.5, 0); uomo(330, 350, 1.35, 0); uomo(140, 350, 1.4, 2); mano(430, 120, 1.4, -0.15); mano(520, 110, 1.4, 0.2); mano(900, 370, 1.2, 0.1) }
  const D = x.getImageData(0, 0, L, H); for (let j = 0; j < H; j++) for (let i = 0; i < L; i++) { const q = (j * L + i) * 4 + 3; if (D.data[q]) D.data[q] *= lim(0.2 + 1.5 * nuvole(i * 0.03, j * 0.03, seme, 4) * (0.55 + 0.9 * caso(j * 91 + i * 0.37)), 0, 1) } x.putImageData(D, 0, 0) // il colore si è consumato
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}

export const cuccioli = {
  /** I pezzi fermi: nido e pitture. I cuccioli arrivano quando il lavoratore ha finito di scolpirli. */
  * riempi({ G, g, S, M }) {
    const s = G.sala - 0.4, l = G.mezza(s) - 1.9, p = G.posto(s, l); S.nido = { s, l, x: p.x, z: p.z }; g.add(nido(p.x, (x, z) => M.altezza(x, z), p.z, 1.75)); yield
    if (typeof document !== 'undefined') for (const [k, s0, seme] of [[-1, G.sala - 3.4, 1], [1, G.da + 8, 0]]) { const n = 72, q = new THREE.PlaneGeometry(1, 1, n, 34), A = q.attributes.position; for (let i = 0; i < A.count; i++) { const a = s0 + (A.getX(i) * -k + 0.5) * 5.4, su = 0.62 + (A.getY(i) + 0.5) * 2.5; const w = G.muro(a, k, su), c = G.posto(a); A.setXYZ(i, w[0] - c.tz * k * 0.09, w[1], w[2] + c.tx * k * 0.09) } q.computeVertexNormals(); const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: pitture(seme), transparent: true, depthWrite: false, roughness: 0.6, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.renderOrder = 1; g.add(m); (S.pitture ??= []).push(m); yield }
    S.cuccioli = { L: [], stato: 'dorme', t: 0, branco: null, salvi: 0 }; forme(0).then((F) => { S.cuccioli.forme = F })
  },
  voce(R, forte = 1, f = 520) { const s = R.A?.suono; s?.nota?.(f, 0.16, 0.10 * forte); s?.nota?.(f * 1.5, 0.34, 0.12 * forte, 0.10); s?.nota?.(f * 1.36, 0.22, 0.07 * forte, 0.36); if (s?.buf) s.soffio(s.buf, 'bandpass', 1200, 0.06 * forte, 0.4) },
  passo(dt, U, T, k) {
    const { R } = U, { S, G } = T, C = S.cuccioli, d = k.d, M = R.M, q = T.qui; if (!C?.forme) return
    if (!C.L.length) { for (const [i, c] of CHI.entries()) { const m = new Mammut(C.forme, { alto: c.alto, seme: i + 1, quota: (x, z) => M.altezza(x, z), gusci: 12 }), p = G.posto(S.nido.s + c.ds, S.nido.l - 1.4 + c.l); Object.assign(m, { x: p.x, z: p.z, rotta: atan2(-p.tz, p.tx) + 0.7 * (i - 1), siede: 1, siedeV: 1, chi: c, i, stato: 'dorme', aspetta: 0.3 + 0.5 * i, casa: { s: S.nido.s + c.ds, l: S.nido.l - 1.4 + c.l } }); m.U.uDentro.value.set(0.32, 0.46, 0.56); R.scena.add(m.o); C.L.push(m) } }
    const l0 = hypot(d.x - S.nido.x, d.z - S.nido.z); C.vedi = l0 < 170; for (const m of C.L) if (!C.vedi) m.o.visible = false; if (!C.vedi) { if (l0 > 300 && C.branco) this.basta(C); if (C.stato !== 'dorme' && l0 > 260) { C.stato = 'dorme'; for (const m of C.L) { const p = G.posto(m.casa.s, m.casa.l); Object.assign(m, { x: p.x, z: p.z, v: 0, stato: 'dorme', siede: 1, aspetta: 0.3 + 0.5 * m.i, spruzzato: false, spavento: 0 }) } } return }
    const giorno = 0.10 + 0.9 * (1 - (M.cielo?.notte ?? 0)), vicino = q && q.s > G.da - 4 && q.s < G.a + 45 && abs(q.l) < 14
    if (C.stato === 'dorme' && vicino && q.s > G.da + 2) { C.stato = 'svegli'; vivo.manda('tunnel', { stato: 'svegli', id: G.id, x: S.nido.x, z: S.nido.z }) }
    this.lupi(dt, U, T, k, q)
    for (const m of C.L) {
      const e = G.dove(m.x, m.z, m.q ??= {}), s = e ? e.s : G.n, fuori = s > G.a - 1; let vuole = 0, mira = null; m.guarda = d; m.gioia = max(0, m.gioia - dt * 0.5); m.spavento += ((C.branco && C.branco.modo !== 'via' ? 1 : 0) - m.spavento) * min(1, dt * 3)
      if (C.stato === 'dorme') { m.guarda = null; m.siede = 1; m.v = 0; m.dorme = true } else {
        if ((m.aspetta -= dt) < 0 && m.siede) { m.siede = 0; m.dorme = false; m.gioia = 1; this.voce(R, 0.5, 480 + 110 * m.i) }
        const D = hypot(d.x - m.x, d.z - m.z); if (!m.siede && m.siedeV < 0.25) {
          if (!m.spruzzato && D < 5.5 && k.puoToccare && !d.caduta) { m.spruzzato = true; m.soffia = 1.1; this.voce(R, 1, 560 + 120 * m.i) }
          // ti corrono dietro, ognuno sulla sua fila; con i lupi fuori si fermano in bocca al tunnel, stretti insieme
          const paura = C.branco && C.branco.modo !== 'via', fine = paura ? G.a - 3 - 0.8 * m.i : G.n - 4 - 1.5 * m.i, tuo = q ? min(q.s - 2.6 - 1.3 * m.i, fine) : fine, casa = !vicino && D > 45, meta = casa ? m.casa.s : max(m.casa.s, tuo), ds = meta - s; if (abs(ds) > 0.7 || abs((casa ? m.casa.l : 0) - (e?.l ?? 0)) > 2.6) { const L = casa ? m.casa.l : [-1.3, 1.3, 0][m.i] * (paura ? 0.6 : 1), p = G.posto(s + sign(ds || 1) * min(3, max(1.2, abs(ds))), lim(L, -G.mezza(s) + 1, G.mezza(s) - 1)); mira = p; vuole = lim(abs(ds) * 1.1, 0.9, [6.2, 6.8, 5.4][m.i]) } } }
      if (m.soffia > 0) { const era = m.soffia; m.soffia -= dt; m.alza = 1; vuole = 0; if (era > 0.6 && m.soffia <= 0.6) { const p = m.punta(this.w ??= new THREE.Vector3()); S.zampillo?.parti([p.x, p.z, p.y]); R.A?.moneta?.(PREMI.spruzzo); m.gioia = 1; const n = R.neve; n?.tonfo?.(p.x, p.y, p.z, 0.35, 0.5, 0, 0) } } else m.alza = m.spavento > 0.5 && sin(m.t * 1.3 + m.i) > 0.7 ? 1 : 0
      m.v += lim(vuole - m.v, -7 * dt, 4.5 * dt); if (mira) { const a = atan2(mira.x - m.x, m.z - mira.z); m.rotta += lim(giro(a - m.rotta), -2.8 * dt, 2.8 * dt); m.v *= 1 - 0.6 * min(1, dt * 6 * max(0, abs(giro(a - m.rotta)) - 0.7)) } else if (m.guarda && !m.siede && m.v < 0.3) { const a = giro(atan2(d.x - m.x, m.z - d.z) - m.rotta); if (abs(a) > 0.9) m.rotta += lim(a, -1.2 * dt, 1.2 * dt) }
      m.x += sin(m.rotta) * m.v * dt; m.z -= cos(m.rotta) * m.v * dt; for (const o of C.L) if (o !== m) { const a = m.x - o.x, b = m.z - o.z, h = hypot(a, b) || 1, r = 0.42 * (m.alto + o.alto); if (h < r) { m.x += a / h * (r - h) * 0.5; m.z += b / h * (r - h) * 0.5 } } { const a = m.x - d.x, b = m.z - d.z, h = hypot(a, b) || 1; if (h < 0.95) { m.x += a / h * (0.95 - h); m.z += b / h * (0.95 - h) } }
      const w = G.dove(m.x, m.z, m.q); if (w && w.s > G.da && w.s < G.a) { const W = G.mezza(w.s) - 0.55; if (abs(w.l) > W) { const p = G.posto(w.s, sign(w.l) * W); m.x = p.x; m.z = p.z } } const luce = fuori ? 0.05 : 0.28 * giorno; m.U.uDentro.value.lerp((this.c ??= new THREE.Vector3()).set(luce * 0.9, luce * 1.25, luce * 1.5), min(1, dt * 3))
      m.lontano(hypot((U.occhio?.x ?? d.x) - m.x, (U.occhio?.z ?? d.z) - m.z)); m.passo(dt)
    }
  },
  /** I lupi: compaiono fuori quando stai per uscire e girano attorno alla bocca. Non toccano né te né i cuccioli. */
  lupi(dt, U, T, k, q) {
    const { R } = U, { S, G } = T, C = S.cuccioli, d = k.d, A = R.M.animali; C.tregua = max(0, (C.tregua ?? 0) - dt)
    if (!C.branco) { if (C.stato === 'svegli' && k.puoToccare && !C.tregua && q && T.dentro && q.s > G.sala + 4 && A?.branco) { const p = G.posto(G.n + 5); C.branco = A.branco({ x: p.x, z: p.z, quanti: 3, da: 34 }); C.centro = p; if (!C.branco.lupi.length) { this.basta(C); C.tregua = 600 } else { R.A?.avviso?.('Lupi all’uscita! Falli scappare', 'info', 3000); this.voce(R, 1, 700); C.branco.t0 = 0 } } return }
    const B = C.branco; B.passo(dt); if (B.modo === 'via' && !B.lupi.length) { C.branco = null; return } if (B.modo === 'via') return; B.t0 += dt; B.corre(C.centro.x, C.centro.z)
    const vai = d.v > 3.5 && B.lupi.some((b) => b.vivo && hypot(b.x - d.x, b.z - d.z) < 6.5), giu = B.lupi.some((b) => !b.vivo || b.ferito); if (vai || giu || C.sparato) this.salvi(U, T); else if (B.t0 > 75) { B.via(); C.tregua = 240 }
  },
  salvi(U, T) { const { R } = U, { S, G } = T, C = S.cuccioli; C.sparato = false; C.branco.via(); C.tregua = 420; C.salvi++; for (const m of C.L) { m.gioia = 1; m.soffia = 1.1 + 0.2 * m.i } this.voce(R, 1.2, 620); const prima = !U.preso(G.id, 'salvi'), n = prima ? PREMI.salvi : PREMI.ancora; if (prima) U.segna(G.id, 'salvi'); R.A?.moneta?.(n); R.A?.avviso?.(`I cuccioli sono salvi! +${n}`, 'bene', 3000); vivo.manda('tunnel', { stato: 'salvi', id: G.id, x: C.centro.x, z: C.centro.z }) },
  /** Uno sparo tuo vicino ai lupi li fa scappare anche se non prendi niente; i cuccioli si spaventano e basta. */
  colpo(U, T, { x, z }) { const C = T.S.cuccioli; if (!C) return; for (const m of C.L) m.spavento = 1; if (C.branco && C.branco.modo !== 'via' && C.branco.lupi.some((b) => hypot(b.x - x, b.z - z) < 70)) C.sparato = true },
  basta(C) { if (C.branco) { C.branco.togli(); C.branco = null } },
  butta(S) { const C = S?.cuccioli; if (!C) return; this.basta(C); for (const m of C.L) m.butta() },
}
OSPITI.cuccioli = cuccioli; TUNNEL.push({ id: 'cuccioli', nome: 'La Culla dei Mammut', linea: [[-900, 1150], [-910, 1144], [-919, 1136], [-927, 1127], [-934, 1117], [-939, 1106], [-942, 1094], [-943, 1084]], da: 16, a: 64, sala: 38 })
