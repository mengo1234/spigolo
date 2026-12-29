// I mobili delle terrazze e davanti ai rifugi: tavoli, panche, ombrelloni, botti, lavagne, slitte, sdraio. Nella maglia dell'edificio sono tutti fusi insieme
// (edile.js); chi li costruisce lascia scritto dove stanno (`terra.mobili`). Quando qualcosa li colpisce abbastanza forte, i loro triangoli si tolgono da lì e
// diventano un corpo vero (urti-conti.js, sfuse.js) col suo peso. Quando torna la calma qualcuno li rimette in piedi.
import * as THREE from 'three'
import { SCIATORE } from './urti-conti.js'
import { misura, triangoli } from './sfuse.js'
import { pezziPiano } from './gusci.js'
import { forma, firma, Zuppa } from './appoggi.js'
import { perLivello } from './qualita.js'

const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(), M1 = new THREE.Matrix4(), tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v))
const scatola = (x, y0, y1, z, u = 0, w = 0) => (p) => Math.abs(p.x - u) < x && p.y > y0 && p.y < y1 && Math.abs(p.z - w) < z
/** massa: chili; dentro(o): quali punti sono suoi; pianta: mezzi lati dove ci si sbatte; alto; corpo: [centro, mezze misure] se la forma inganna; angoli: dove tocca terra; rompe: metri al secondo; parti(o): in che pezzi si spacca. */
const TIPI = {
  tavolo: { massa: (o) => (o.birra ? 26 : 58), dentro: (o) => scatola(o.L / 2 + 0.2, -0.02, 1.16, o.P / 2 + 0.05), pianta: (o) => [o.L / 2, o.P / 2], alto: 0.78, rompe: 8.5, parti: () => (p) => (p.y > 0.66 ? 0 : p.x < 0 ? 1 : 2), sopra: 0.783 },
  panca: { massa: (o) => (o.birra ? 9 : 21), dentro: (o) => scatola(o.L / 2 + 0.12, -0.02, 1.03, o.birra ? 0.19 : 0.33), pianta: (o) => [o.L / 2, o.birra ? 0.13 : 0.26], alto: 0.47, rompe: 10, parti: () => (p) => (p.y > 0.4 ? 0 : p.x < 0 ? 1 : 2), sopra: 0.47 },
  tondo: { massa: () => 14, dentro: () => scatola(0.5, -0.02, 1.1, 0.5), pianta: () => [0.42, 0.42], alto: 0.77, sopra: 0.77 }, sedia: { massa: () => 6, dentro: () => scatola(0.27, -0.02, 1.02, 0.27), pianta: () => [0.23, 0.23], alto: 0.5 },
  ombrellone: { massa: (o) => (o.aperto ? 48 : 44), dentro: (o) => (p) => { const r = Math.hypot(p.x, p.z); return p.y > -0.02 && (p.y < 0.13 ? r < 0.56 : p.y < o.h - (o.aperto ? 0.98 : 1.75) ? r < 0.13 : r < (o.aperto ? o.r + 0.12 : 0.36)) }, pianta: () => [0.33, 0.33], alto: 2.6,
    corpo: (o) => [[0, 0.55, 0], [0.34, 0.85, 0.34]], angoli: (o) => { const R = o.aperto ? o.r * 0.97 : 0.17, y = o.aperto ? o.h - 0.5 : o.h - 1.55; return [[0.32, 0, 0.32], [-0.32, 0, 0.32], [0.32, 0, -0.32], [-0.32, 0, -0.32], [R, y, 0], [-R / 2, y, R * 0.87], [-R / 2, y, -R * 0.87], [0, o.h + 0.12, 0]] } },
  fungo: { massa: () => 32, dentro: () => (p) => p.y > -0.02 && p.y < 2.35 && Math.hypot(p.x, p.z) < 0.47, pianta: () => [0.26, 0.26], alto: 2.2, di: 'metallo', corpo: () => [[0, 0.7, 0], [0.26, 0.8, 0.26]], angoli: () => [[0.25, 0, 0.25], [-0.25, 0, 0.25], [0.25, 0, -0.25], [-0.25, 0, -0.25], [0.42, 2.09, 0], [-0.21, 2.09, 0.36], [-0.21, 2.09, -0.36], [0, 2.2, 0]] },
  botte: { massa: () => 38, dentro: () => (p) => p.y > -0.02 && p.y < 1.05 && Math.hypot(p.x, p.z) < 0.41, pianta: () => [0.34, 0.34], alto: 0.9 },
  lavagna: { massa: () => 9, dentro: () => scatola(0.4, -0.02, 1.3, 0.34), pianta: () => [0.32, 0.22], alto: 1.12, rompe: 9, parti: () => (p) => (p.z > 0 ? 0 : 1) },
  slitta: { massa: () => 7, dentro: (o) => (o.dritta ? scatola(0.28, -0.02, 1.25, 0.28, 0, 0.18) : scatola(0.28, -0.02, 0.42, 0.66, 0, 0.03)), pianta: (o) => (o.dritta ? [0.22, 0.2] : [0.22, 0.55]), alto: 0.35 },
  sdraio: { massa: () => 7, dentro: () => scatola(0.36, -0.02, 1.02, 0.85), pianta: () => [0.3, 0.62], alto: 0.6 }, cassa: { massa: () => 42, dentro: (o) => scatola(0.35 * o.s, -0.02, 1.06 * o.s, 0.31 * o.s), pianta: (o) => [0.31 * o.s, 0.25 * o.s], alto: 1 },
  alberello: { massa: () => 24, dentro: (o) => (p) => p.y > -0.02 && Math.hypot(p.x, p.z) < Math.max(0.32, o.h * 0.5), pianta: () => [0.25, 0.25], alto: 1.4, corpo: (o) => [[0, 0.35, 0], [0.25, 0.4, 0.25]], angoli: (o) => [[0.22, 0, 0.22], [-0.22, 0, 0.22], [0.22, 0, -0.22], [-0.22, 0, -0.22], [0.36 * o.h, 0.62, 0], [-0.18 * o.h, 0.62, 0.31 * o.h], [-0.18 * o.h, 0.62, -0.31 * o.h], [0, 0.36 + o.h, 0]] },
  rastrelliera: { massa: () => 70, dentro: (o) => scatola(o.L / 2 + 0.4, -0.3, 1.16, 0.55), pianta: (o) => [o.L / 2, 0.12], alto: 1, corpo: (o) => [[0, 0.5, 0], [o.L / 2 + 0.2, 0.5, 0.45]] },
}

/** In quante scatole si divide al massimo un mobile per gli urti, quanti millisecondi al quadro per preparare i triangoli attorno, quanti mobili al quadro stacca uno scoppio, e quanti millisecondi se qualcosa sta già cadendo e i triangoli non sono pronti. */
const CONTATTI = { scatole: 14, ms: 1.2, onda: 2, subito: 6 }
perLivello(CONTATTI, { leggera: { scatole: 7, ms: 0.5, onda: 1 }, media: { scatole: 10, ms: 0.8, onda: 1 }, ultra: { scatole: 18, ms: 1.6, onda: 3 } })

export class Mobili {
  constructor(mondo) { this.M = mondo; this.gruppi = []; this.via = []; this.onda = []; this.t = 0; this.conti = { mossi: 0, rotti: 0 } }
  /** R: un edificio montato (fabbrica.js) che ha lasciato scritto i suoi mobili. */
  aggiungi(R) {
    R = R.children.find((o) => o.visible && o.userData.terra && o.userData.terra === R.userData.terra) ?? R // i rifugi (rifugio.js) tengono il modello dentro un gruppo: le maglie sono lì
    const L = R.userData.terra?.mobili; if (!L?.length || this.gruppi.some((g) => g.R === R)) return; R.updateWorldMatrix(true, false)
    this.gruppi.push({ R, x: R.matrixWorld.elements[12], z: R.matrixWorld.elements[14], pezzi: L.filter((o) => TIPI[o.tipo]).map((o) => { const T = TIPI[o.tipo], m = new THREE.Matrix4().multiplyMatrices(R.matrixWorld, M1.fromArray(o.e)), e = m.elements, [a, b] = T.pianta(o); return { o, T, R, m, inv: m.clone().invert(), locale: new THREE.Matrix4().fromArray(o.e).invert(), x: e[12], y: e[13], z: e[14], a, b, alto: o.alto ?? T.alto, raggio: Math.hypot(a, b), via: null } }) })
  }
  /** I triangoli fermi (pavimenti, pali, muri, ringhiere, tavoli ancora in piedi) degli edifici vicini a (x, z). Se l'indice non è pronto si finisce subito (pochi millesimi): caselle e bordi si fanno poi solo dove si tocca. */
  zuppe(x, z, r) { const L = []; for (const g of this.gruppi) if (g.pezzi.some((q) => Math.abs(q.x - x) < 7 + r && Math.abs(q.z - z) < 7 + r)) { const Z = this.zuppa(g); Z.avanti(); L.push(Z) } return L }
  /** Chi cade ha già i triangoli su cui fermarsi? Se no si preparano adesso, a fette, e le cose restano a mezz'aria per quei pochi fotogrammi: succede solo a un edificio appena raggiunto. */
  pronti(L) {
    if (!L.size) return true; let ok = true; for (const g of this.gruppi) {
      if (g.Z?.pronta && g.Z.firma === this.firma(g)) { g.attesa = 0; continue } let serve = false; for (const s of L) { const [x, , z] = s.c.p, r = 7 + s.c.raggio; if (Math.abs(g.x - x) < 60 && Math.abs(g.z - z) < 60 && g.pezzi.some((q) => Math.abs(q.x - x) < r && Math.abs(q.z - z) < r)) { serve = true; break } }
      if (serve && (g.attesa = (g.attesa ?? 0) + 1) < 20 && !this.zuppa(g).avanti(CONTATTI.subito)) ok = false
    } return ok
  }
  /** Lo stesso attorno a un punto: per chi sta per far cadere qualcosa lì. Vero quando è pronto. */
  scalda(x, z, r, ms) { for (const g of this.gruppi) if (g.pezzi.some((q) => Math.abs(q.x - x) < 6 + r && Math.abs(q.z - z) < 6 + r) && !this.zuppa(g).scalda(x, z, r, ms)) return false; return true }
  /** Una volta per fotogramma basta. */
  firma(g) { if (g.visto !== this.t) { g.visto = this.t; g.firma = firma(g.R) } return g.firma }
  zuppa(g) {
    const piani = []
    for (const p of this.M.persone?.gruppi ?? []) if (p.pedana && p.inv) { const e = p.G.matrixWorld.elements; if (Math.abs(e[12] - g.x) < 20 && Math.abs(e[14] - g.z) < 20) piani.push({ inv: p.inv.elements, w: p.pedana.w, d: p.pedana.d, y: e[13] }) }
    if (g.Z && g.Z.firma === this.firma(g) && g.Z.piani.length === piani.length) return g.Z; let y0 = 1e9, y1 = -1e9; for (const q of g.pezzi) { y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y) } // la gente (e con lei la pedana) può arrivare dopo l'edificio
    return (g.Z = new Zuppa(g.R, g.pezzi.map((q) => [q.x, q.z, 6]), { basso: y0 - 2.5, alto: y1 + 3.4, piani }))
  }
  /** L'edificio sparisce: i suoi mobili tornano al loro posto e se ne vanno con lui. */
  lascia(R) { for (const q of [...this.via]) if (q.R === R) this.rimetti(q); this.gruppi = this.gruppi.filter((g) => g.R !== R) }
  *vicini(x, z, r) { for (const g of this.gruppi) if (Math.abs(g.x - x) < 75 + r && Math.abs(g.z - z) < 75 + r) for (const q of g.pezzi) if (!q.via && Math.abs(q.x - x) < r + q.raggio && Math.abs(q.z - z) < r + q.raggio) yield q }
  /** Un bambino seduto lì vicino: quel tavolo non si muove, qualunque cosa succeda. */
  bimbo(q) { for (const g of this.M.persone?.gruppi ?? []) if (g.pronto) for (const p of g.gente) if (p.rif.bambino && Math.hypot(p.rif.x - q.x, p.rif.z - q.z) < q.raggio + 1.3) return true; return false }

  /** Toglie dall'edificio i triangoli del mobile e ne fa delle maglie sue, una lista per pezzo. */
  estrai(q, parti) {
    const dentro = q.T.dentro(q.o), giri = [], fuori = new Map(), p = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], c = new THREE.Vector3(), e = q.locale.elements, R = Math.hypot(q.raggio, 3)
    const X = q.o.e[12], Y = q.o.e[13], Z = q.o.e[14]
    for (const o of q.R.children) {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.position || !o.geometry.index) continue; const g = o.geometry, P = g.attributes.position, I = g.index, n = I.count; if (!g.boundingBox) g.computeBoundingBox(); const B = g.boundingBox; if (B.min.x > X + R || B.max.x < X - R || B.min.z > Z + R || B.max.z < Z - R) continue
      const A = I.array, F = P.isInterleavedBufferAttribute ? P.data.array : P.array, passo = P.isInterleavedBufferAttribute ? P.data.stride : P.itemSize, da = P.offset ?? 0, presi = []
      tri: for (let i = 0; i < n; i += 3) {
        let alto = -1; for (let k = 0; k < 3; k++) { const j = A[i + k] * passo + da, x = F[j], z = F[j + 2]; if (x - X > R || X - x > R || z - Z > R || Z - z > R) continue tri; const y = F[j + 1], v = p[k]; v.set(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); if (!dentro(v)) continue tri; if (v.y > alto) alto = v.y }
        if (A[i] === A[i + 1] || alto < 0.027 && (p[1].z - p[0].z) * (p[2].x - p[0].x) - (p[1].x - p[0].x) * (p[2].z - p[0].z) > -1e-7) continue // il pavimento e l'ombra sotto restano dove sono; il fondo del mobile, che guarda in giù, va via con lui
        c.copy(p[0]).add(p[1]).add(p[2]).multiplyScalar(1 / 3); presi.push(i, A[i], A[i + 1], A[i + 2], parti ? parti(c) : 0)
      }
      if (!presi.length) continue; giri.push([I, presi]); for (let i = 0; i < presi.length; i += 5) { const j = presi[i]; A[j] = A[j + 1] = A[j + 2] = 0 } I.needsUpdate = true
      const quali = new Set(); for (let i = 4; i < presi.length; i += 5) quali.add(presi[i])
      for (const k of quali) {
        const ind = []; for (let i = 0; i < presi.length; i += 5) if (presi[i + 4] === k) ind.push(presi[i + 1], presi[i + 2], presi[i + 3]); const N = new THREE.BufferGeometry()
        for (const [nome, a] of Object.entries(g.attributes)) { const s = nome === 'normal' ? 3 : a.itemSize, v = new Float32Array(ind.length * s); for (let i = 0; i < ind.length; i++) for (let w = 0; w < s; w++) v[i * s + w] = a.getComponent(ind[i], w); N.setAttribute(nome, new THREE.BufferAttribute(v, s)) }
        N.applyMatrix4(q.locale); const m = new THREE.Mesh(N, o.material); m.castShadow = o.castShadow; m.receiveShadow = true; m.frustumCulled = false; m.onBeforeRender = o.onBeforeRender; m.userData.condivisa = true; let L = fuori.get(k); if (!L) { fuori.set(k, (L = new THREE.Group())); this.M.scena.add(L) } L.add(m)
      }
    }
    return { giri, pezzi: [...fuori.values()] }
  }
  /** Parte. J: una spinta [chili per metri al secondo] nel punto K del mondo; oppure v: la velocità. forte: in che stato arriva il colpo (metri al secondo), per capire se si spacca. */
  stacca(q, { J = null, K = null, v = [0, 0, 0], forte = 0 } = {}) {
    if (q.via) return []; const F = this.M.persone?.sfuse; if (!F) return []; const { T, o } = q, rotto = T.rompe && forte > T.rompe, { giri, pezzi } = this.estrai(q, rotto ? T.parti(o) : null); if (!pezzi.length) return []
    const massa = o.massa ?? T.massa(o), L = []; q.via = { t: 0, giri, L, rotto }; this.via.push(q); this.conti.mossi++; if (rotto) this.conti.rotti++
    for (const G of pezzi) {
      const f = !rotto && T.corpo?.(o), B = f ? { c: new THREE.Vector3(...f[0]), m: f[1] } : misura(G), u = rotto ? [v[0] + tra(-1.2, 1.2), v[1] + tra(0.3, 1.6), v[2] + tra(-1.2, 1.2)] : [...v]
      const s = F.lancia('mobile', q.m, u, rotto ? null : [0, 0, 0], { o: G, scatola: B, R: { massa: rotto ? massa / pezzi.length : massa, di: T.di ?? 'legno', mobile: true, aria: o.tipo === 'ombrellone' && o.aperto ? 0.5 : 0.06 } }); if (!s) { G.parent.remove(G); continue }
      if (!rotto && T.angoli) s.c.angoli = T.angoli(o).map((a) => [a[0] - B.c.x, a[1] - B.c.y, a[2] - B.c.z]), s.c.raggio = Math.max(...s.c.angoli.map((a) => Math.hypot(...a)))
      const Y = forma(G, B.c, CONTATTI.scatole); s.c.punti = Y.punti; s.c.pezzi = Y.pezzi; s.c.raggio = Y.raggio; s.c.passi = () => pezziPiano(triangoli(G, B.c)) // tocca con la sua forma vera, non con la scatola
      if (J) s.c.spingi(J.map((j) => j / pezzi.length), ...(rotto ? s.c.p : K)); L.push(s)
    }
    // quello che ci stava sopra e chi ci stava seduto o ci ballava vanno giù con lui
    const w = L[0]?.c.v ?? v, giu = this.M.persone; q.piani = []; for (const g of giu.gruppi) for (const t of g.piani ?? []) if (T.sopra) { V.set(t.x, t.y, t.z).applyMatrix4(g.G.matrixWorld); if (Math.hypot(V.x - q.x, V.z - q.z) < 0.35 && Math.abs(V.y - q.y - T.sopra) < 0.2) { t.via = true; q.piani.push(t) } }
    if (T.sopra) { F.travolge(q.x, q.z, q.raggio * 0.95, [w[0] * 0.8, 0, w[2] * 0.8], 1); for (const r of giu.vicine(q.x, q.z, q.raggio + 0.55)) { const p = giu.di(r); if (!p || r.stato === 'giu') continue; const l = Math.hypot(r.x - q.x, r.z - q.z) || 1, siede = p.d.fa === 'siede' || p.d.sul; if (siede || l < q.raggio + 0.1) giu.butta(r, { vx: w[0] * 0.7 + (r.x - q.x) / l, vy: 0.6, vz: w[2] * 0.7 + (r.z - q.z) / l, come: 'scontro', forza: siede ? 0.8 : 0.55 }) } }
    this.M.persone.lanterna?.(q.x, q.z, q.raggio, false); F.sveglia(q.x, q.z, q.raggio + 0.2); return L
  }

  /** Chi scia passa da (x0, z0) a dov'è: un mobile in mezzo lo si porta via, o ci si ferma contro. Vero se ci ha sbattuto. */
  sciatore(U, d, x0, z0, ux, uz, su) {
    if (!this.gruppi.length) return false; const y = this.M.altezza(d.x, d.z)
    for (const q of this.vicini(d.x, d.z, 0.4)) {
      if (Math.abs(q.y - y) > 0.7 || su > q.alto) continue; const e = q.inv.elements, u = e[0] * d.x + e[8] * d.z + e[12] + e[4] * q.y, w = e[2] * d.x + e[10] * d.z + e[14] + e[6] * q.y, fu = q.a + 0.27 - Math.abs(u), fw = q.b + 0.27 - Math.abs(w); if (fu <= 0 || fw <= 0) continue
      const m = q.m.elements, asse = fu < fw ? [m[0] * Math.sign(u), m[2] * Math.sign(u)] : [m[8] * Math.sign(w), m[10] * Math.sign(w)]; let [nx, nz] = asse; if (ux * nx + uz * nz > 0.05) continue
      const pieno = limita(-(ux * nx + uz * nz), 0, 1), vn = d.v * pieno, massa = q.o.massa ?? q.T.massa(q.o), nome = q.T.di ?? 'legno'
      U.suona(nome, limita(vn / 12, 0.05, 1), d.x, d.z, vn > (q.T.rompe ?? 99), { x: q.x, z: q.z, base: q.y, alto: q.alto, largo: Math.min(1.3, Math.max(q.a, q.b)) }); U.sbuffo(d.x, y + 0.2, d.z, nx, nz, 3 + vn | 0)
      if (vn < 1.6 || this.bimbo(q)) { d.x = x0; d.z = z0; const tx = ux + nx * pieno, tz = uz + nz * pieno, l = Math.hypot(tx, tz) || 1, r = d.v * (1 - pieno) + 0.5; U.velocita(d, tx / l * r + nx * 0.6, tz / l * r + nz * 0.6); if (vn > 1) U.suChi(d, vn, nx, nz); return true }
      const mio = SCIATORE * 0.8, J = 1.12 * vn * mio * massa / (mio + massa), persa = Math.min(d.v * 0.95, J / SCIATORE), h = q.y + Math.min(0.62, q.alto * 0.75)
      this.stacca(q, { J: [-nx * J, J * 0.10, -nz * J], K: [d.x - nx * 0.25, h, d.z - nz * 0.25], v: [0, 0, 0], forte: vn }); d.v = Math.max(0.5, d.v - persa); U.suChi(d, persa, nx, nz, 'scontro', massa < 45); return true
    }
    return false
  }
  /** Uno scoppio: i leggeri volano, i pesanti si ribaltano, quelli vicini si spaccano. L'onda arriva prima ai più vicini: staccare quindici tavoli nello stesso fotogramma fermava il gioco. */
  scoppio(x, z, raggio, forza) {
    for (const q of [...this.vicini(x, z, raggio)].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))) { const dx = q.x - x, dz = q.z - z, l = Math.hypot(dx, dz) || 0.2, k = 1 - l / (raggio + q.raggio), massa = q.o.massa ?? q.T.massa(q.o), v = forza * k * limita(26 / (massa + 6), 0.28, 1.1); if (k <= 0.05 || v < 1.1 || this.bimbo(q)) continue
      this.onda.push([q, { J: [dx / l * v * massa, v * massa * 0.75, dz / l * v * massa], K: [q.x - dx / l * 0.3 + tra(-0.3, 0.3), q.y + 0.1, q.z - dz / l * 0.3 + tra(-0.3, 0.3)], v: [dx / l * v * 0.5, v * 0.5, dz / l * v * 0.5], forte: forza * k }]) }
  } // si comincia al prossimo fotogramma: in quello del botto c'è già tanto altro
  /** Prima che un mobile parta si preparano i triangoli dove cadrà, a fette: intanto resta dov'è. */
  arriva() {
    const t = performance.now(), resta = () => CONTATTI.subito - (performance.now() - t); for (let n = 0; this.onda.length && n < CONTATTI.onda && resta() > 0;) {
      const [q, colpo] = this.onda[0], g = this.gruppi.find((g) => g.R === q.R); if (g && !q.via && (this.fermi = (this.fermi ?? 0) + 1) < 24 && !this.zuppa(g).scalda(q.x, q.z, q.raggio + 0.8, resta())) return
      this.fermi = 0; this.onda.shift(); if (g && !q.via) { this.stacca(q, colpo); n++ }
    }
  }

  /** Manca il posto a questa persona? (il suo tavolo è ancora per terra) */
  manca(p) { if (!this.via.length || !(p.d.fa === 'siede' || p.d.sul)) return false; W.set(p.d.x, 0, p.d.z).applyMatrix4(p.gruppo.G.matrixWorld); return this.via.some((q) => q.T.sopra && Math.hypot(q.x - W.x, q.z - W.z) < q.raggio + 0.7) }
  passo(dt, occhio) {
    if (this.onda.length) this.arriva()
    for (const g of this.gruppi) if (g.pezzi.length && Math.hypot(g.x - occhio.x, g.z - occhio.z) < 60 && !(g.Z?.finita && g.Z.firma === this.firma(g))) { this.zuppa(g).anticipa(CONTATTI.ms); break } // un po' per volta, prima che serva
    this.t += dt; for (const q of [...this.via]) {
      const V0 = q.via, lontano = Math.hypot(q.x - occhio.x, q.z - occhio.z); V0.t += dt; const calma = this.calma(q)
      if (V0.torna === undefined) { if (lontano > 90 && V0.t > 8) this.rimetti(q); else if (V0.t > (V0.rotto ? 40 : 19) && calma > (V0.rotto ? 38 : 18) && Math.hypot(occhio.x - q.x, occhio.z - q.z) > 5) { V0.torna = 0; for (const s of V0.L) { s.da = [s.o.position.clone(), s.o.quaternion.clone()]; s.c.dorme = true; s.fisso = true; this.M.persone.sfuse.svegli.delete(s) } this.sgombra(q) } continue }
      V0.torna += dt / 1.6; const t = Math.min(1, V0.torna), k = t * t * (3 - 2 * t); q.m.decompose(V, Q, S1); for (const s of V0.L) { if (s.via) continue; s.o.position.lerpVectors(s.da[0], V, k); s.o.position.y += Math.sin(k * Math.PI) * 0.12; s.o.quaternion.slerpQuaternions(s.da[1], Q, k); s.o.updateMatrixWorld(true) } if (t >= 1) this.rimetti(q) // qualcuno lo rimette in piedi
    }
  }
  /** Chi lo rimette in piedi raccoglie anche quello che c'è per terra lì dove va. */
  sgombra(q) { const F = this.M.persone.sfuse; for (const s of [...F.tutte]) if (!s.R.mobile && !s.o && Math.hypot(s.c.p[0] - q.x, s.c.p[2] - q.z) < q.raggio + 0.25 && s.c.p[1] < q.y + q.alto) F.togli(s); F.sveglia(q.x, q.z, q.raggio + 1) }
  calma(q) { let c = 1e9; for (const g of this.M.persone?.gruppi ?? []) { const e = g.G.matrixWorld.elements; if (g.pronto && Math.hypot(e[12] - q.x, e[14] - q.z) < 18) c = Math.min(c, g.calma) } return c }
  rimetti(q) { const v = q.via; if (!v) return; q.via = null; this.via.splice(this.via.indexOf(q), 1); for (const [I, a] of v.giri) { for (let i = 0; i < a.length; i += 5) { const j = a[i]; I.array[j] = a[i + 1]; I.array[j + 1] = a[i + 2]; I.array[j + 2] = a[i + 3] } I.needsUpdate = true } for (const s of v.L) { this.M.persone?.sfuse?.togli(s); for (const m of s.o.children) m.geometry.dispose() } for (const t of q.piani ?? []) t.via = false; this.M.persone?.lanterna?.(q.x, q.z, q.raggio, true) }
  azzera() { this.onda = []; for (const q of [...this.via]) this.rimetti(q) }
}
