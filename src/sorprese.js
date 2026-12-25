// Quello che si trova uscendo dalla pista: trampolini di neve, stelle alpine nascoste, lo yeti, i pupazzi.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { rete } from './arredo.js'
import { arco, festoni, fondi, gira, grumo, metti, pannello, scatola, solido, stampa, striscia, tinto, tubo, vela, vernice, zona } from './oggetti.js'

const LUNGO = 5.5, LARGO = 4, ALTO = 1.2
/** I box dello snowpark: rampa di neve per salire, piano, rampa per scendere. */
const SU = 2.6, PIANO = 6, GIU = 1.4, ALTO_BOX = 0.32, MEZZO_BOX = 0.6
const morbido = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) }
const profiloBox = (u) => (u < -SU || u > PIANO + GIU ? 0 : ALTO_BOX * (u < 0 ? morbido((u + SU) / SU) : u > PIANO ? morbido(1 - (u - PIANO) / GIU) : 1))
/** Numeri sempre uguali: le sorprese stanno sempre negli stessi posti. */
const caso = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }

export class Sorprese {
  constructor({ scena, altezza, piste, vicina, coperto, rifugi, libero = () => true, centro = [0, 0], salvate = [], evita = [] }) {
    Object.assign(this, { scena, altezza, vicina, coperto })
    this.prese = new Set(salvate); this.t = 0
    const liberi = this.bordi(piste, rifugi)
    this.neve = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 })
    this.box = []
    // i trampolini guardano a valle (non lungo la pista, o il pendio ti porta di lato) e stanno abbastanza fuori da non farti riprendere dalla pista
    this.rampe = liberi.map((q) => this.aValle(q)).filter(Boolean).filter((_, i) => i % 2 === 0).slice(0, 26).map((q) => this.rampa(q))
    this.evita = evita
    this.parco = this.creaParco(piste, centro, libero)
    if (this.parco.length) { this.rampe.unshift(...this.parco.map((q, i) => this.rampa(q, i + 1))); this.insegna(this.parco[0]); this.arredaParco(libero) }
    const altri = liberi.filter((q) => !this.rampe.some((r) => Math.hypot(r.x - q.x, r.z - q.z) < 25)).sort((a, b) => caso(a.k, 5) - caso(b.k, 5))
    this.stelle = altri.slice(0, 12).map((q, i) => this.stella(q, i))
    this.pupazzi = altri.slice(12, 22).map((q) => this.pupazzo(q))
    this.yeti = altri[22] ? this.creaYeti(altri[22]) : null
  }

  /** Lo snowpark: cinque trampolini in fila a lato di una pista, sul tratto adatto più vicino a dove si parte. */
  creaParco(piste, [cx, cz], libero) {
    let meglio = null
    for (const p of piste) {
      const P = [] // la pista ricampionata ogni 10 metri, da monte a valle
      for (let i = 0, t = 0; i + 1 < p.p.length; i++) { const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - ax, bz - az); for (; t < L; t += 10) P.push([ax + (bx - ax) * t / L, az + (bz - az) * t / L]); t -= L }
      if (P.length < 36) continue
      if (this.altezza(...P.at(-1)) > this.altezza(...P[0])) P.reverse()
      const verso = (a, b) => { const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m, m] }
      for (let i = 0; i + 35 < P.length; i += 3) {
        const [tx, tz, L] = verso(P[i], P[i + 35]), dist = Math.hypot(P[i][0] - cx, P[i][1] - cz)
        if (L < 300 || (meglio && dist >= meglio.dist)) continue
        // il tratto dev'essere abbastanza dritto e né piatto né un muro
        let va = true
        for (let k = 0; k < 35 && va; k += 7) { const [ux, uz, m] = verso(P[i + k], P[i + k + 7]), pend = (this.altezza(...P[i + k]) - this.altezza(...P[i + k + 7])) / m; va = pend > 0.1 && pend < 0.45 && ux * tx + uz * tz > 0.85 }
        if (!va) continue
        const scarto = Math.max(3, p.w / 4)
        const rampe = [5, 12, 19, 26, 33].map((k) => { const [ux, uz] = verso(P[i + k - 1], P[i + k + 1]); return { x: P[i + k][0] - uz * scarto, z: P[i + k][1] + ux * scarto, tx: ux, tz: uz, scarto, largo: p.w } })
        // lontano dalle partenze delle gare: due archi in fila confondono, e entrando nel parco partiva il cronometro
        const porta = { x: rampe[0].x - rampe[0].tx * 16, z: rampe[0].z - rampe[0].tz * 16 }
        if (this.evita.some(([a, b]) => [porta, ...rampe].some((q) => Math.hypot(q.x - a, q.z - b) < 50))) continue
        if (rampe.every((r) => libero(r.x, r.z))) meglio = { dist, rampe }
      }
    }
    return meglio?.rampe ?? []
  }

  insegna(r) {
    const x = r.x - r.tx * 16, z = r.z - r.tz * 16, base = this.altezza(x, z), o = new THREE.Group(), viola = '#5b2bc4', mezzo = 4.8
    o.position.set(x, base, z); o.rotation.y = Math.atan2(r.tx, r.tz)
    const mondo = (lx, lz) => [x + r.tz * lx + r.tx * lz, z - r.tx * lx + r.tz * lz], suolo = (lx, lz) => this.altezza(...mondo(lx, lz)) - base
    const T = { solidi: [], teli: [] }, dipinti = []
    arco(T, { mezzo, alto: 5.8, colore: viola, testo: 'SNOWPARK', piede: [suolo(-mezzo, 0), suolo(mezzo, 0)] })
    for (const l of [-1, 1]) {
      vela(T, [l * (mezzo + 1.2), suolo(l * (mezzo + 1.2), -0.4), -0.4], { alto: 6, verso: l, testo: 'SNOWPARK', fondo: viola, sopra: '#ff5a1f' })
      vela(T, [l * (mezzo + 0.8), suolo(l * (mezzo + 0.8), -9), -9], { alto: 3.8, largo: 0.9, verso: l, testo: 'SALTI', fondo: '#ff5a1f', sopra: viola })
      const px = l * (mezzo + 4.6), y = suolo(px, -5)
      T.solidi.push(tubo([px, y - 0.2, -5], [px, y + 1.9, -5], 0.04, '#d8dde4'))
      festoni(T, [l * (mezzo + 0.25), 5.7, -0.1], [px, y + 1.9, -5], ['#5b2bc4', '#ff5a1f', '#ffd21f', '#22b8d8'])
      for (let q = -10; q < -1; q += 2.4) dipinti.push(striscia(suolo, [[l * 3.6, q], [l * 3.6, q + 1.4]], [[l * 3.25, q], [l * 3.25, q + 1.4]], viola))
    }
    o.add(fondi(T.solidi), new THREE.Mesh(mergeGeometries(T.teli), stampa()), fondi(dipinti, vernice(), false)); this.scena.add(o)
  }

  /** Box e tubi nella corsia accanto ai salti, le reti sul bordo e le bandiere alte che si vedono da lontano. */
  arredaParco(libero) {
    const R = this.parco, fuori = (r, d, a = 0) => [r.x - r.tz * d + r.tx * a, r.z + r.tx * d + r.tz * a]
    const COLORI = ['#ff6a13', '#c4ccd8', '#d5168a']
    for (let i = 0; i < 3; i++) {
      // dall'altra parte della pista rispetto ai salti (il margine è positivo dentro la pista)
      const r = R[i], posto = [-2, -1.7, -1.4].map((k) => fuori(r, k * r.scarto, 32)).find(([x, z]) => libero(x, z) && this.vicina(x, z).margine > 1.5)
      if (!posto) continue
      // allineato alla pista in quel punto, così ci si arriva sopra dritti
      const [x, z] = posto, P = this.vicina(x, z), verso = P.tx * r.tx + P.tz * r.tz < 0 ? -1 : 1
      this.creaBox({ x, z, tx: P.tx * verso, tz: P.tz * verso, tubo: i === 1 }, COLORI[i])
    }
    const bordo = (r) => Math.max(4.4, r.largo / 2 - r.scarto + 0.8)
    const fila = [fuori(R[0], bordo(R[0]), -10), ...R.map((r) => fuori(r, bordo(r))), fuori(R.at(-1), bordo(R.at(-1)), 20)]
    this.scena.add(rete(fila, '#e8581c', 1.1, this.altezza))
    R.forEach((r, i) => {
      if (!(i % 2)) return
      const [x, z] = fuori(r, bordo(r) - 0.7, -6), T = { solidi: [], teli: [] }
      vela(T, [0, 0, 0], { alto: 5.4, testo: 'SNOWPARK', fondo: i === 1 ? '#ff5a1f' : '#5b2bc4', sopra: '#10233c' })
      gira(T, [x, this.altezza(x, z), z], Math.atan2(-r.tx, -r.tz))
      this.scena.add(fondi(T.solidi), new THREE.Mesh(mergeGeometries(T.teli), stampa()))
    })
  }

  creaBox(b, colore) {
    const pos = [], col = [], c = new THREE.Color(), mezza = b.tubo ? 0.17 : MEZZO_BOX
    const P = (u, v, y) => { const a = u - PIANO / 2, x = b.x + b.tx * a + b.tz * v, z = b.z + b.tz * a - b.tx * v; return [x, this.altezza(x, z) + y, z] }
    const quad = (q, tinta) => { c.set(tinta); for (const p of [q[0], q[1], q[3], q[1], q[2], q[3]]) { pos.push(...p); col.push(c.r, c.g, c.b) } }
    const passi = [-SU, -SU * 0.8, -SU * 0.6, -SU * 0.4, -SU * 0.2, 0, 1, 2, 3, 4, 5, PIANO, PIANO + GIU * 0.33, PIANO + GIU * 0.66, PIANO + GIU]
    for (let i = 0; i + 1 < passi.length; i++) {
      const a = passi[i], d = passi[i + 1], sopra = a >= 0 && d <= PIANO, h = profiloBox(a) + 0.03, k = profiloBox(d) + 0.03
      const m = sopra ? mezza : MEZZO_BOX
      if (sopra) { // il piano chiaro fra due bordi d'acciaio
        for (const [v0, v1, t] of [[-m, -m + 0.07, '#8d98aa'], [-m + 0.07, m - 0.07, b.tubo ? '#2a2f3a' : (i % 2 ? '#f4f6fb' : '#e2e8f4')], [m - 0.07, m, '#8d98aa']]) quad([P(a, v0, h), P(d, v0, k), P(d, v1, k), P(a, v1, h)], t)
      } else quad([P(a, -m, h), P(d, -m, k), P(d, m, k), P(a, m, h)], '#eaf1fc')
      const fianco = sopra ? colore : '#c9d8f0'
      quad([P(a, m, h), P(d, m, k), P(d, m + 0.06, -0.08), P(a, m + 0.06, -0.08)], fianco)
      quad([P(a, -m - 0.06, -0.08), P(d, -m - 0.06, -0.08), P(d, -m, k), P(a, -m, h)], fianco)
    }
    // le testate delle rampe, visibili accanto al tubo
    for (const [u, l] of [[0, -1], [PIANO, 1]]) quad([P(u, -MEZZO_BOX * l, ALTO_BOX), P(u, MEZZO_BOX * l, ALTO_BOX), P(u, MEZZO_BOX * l, 0), P(u, -MEZZO_BOX * l, 0)], '#c9d8f0')
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals()
    const pezzi = [g]
    if (b.tubo) for (let u = 0; u < PIANO; u += 1) pezzi.push(tubo(P(u, 0, ALTO_BOX + 0.02), P(u + 1, 0, ALTO_BOX + 0.02), 0.085, '#e8edf6', 8))
    for (const u of [-0.15, PIANO + 0.15]) for (const l of [-1, 1]) { const q = P(u, l * (MEZZO_BOX + 0.25), 0); pezzi.push(tubo(q, [q[0], q[1] + 0.7, q[2]], 0.03, colore), tinto(metti(new THREE.SphereGeometry(0.08, 8, 6), [q[0], q[1] + 0.74, q[2]]), '#ffffff')) }
    this.scena.add(fondi(pezzi))
    this.box.push(b)
  }

  /** Punti fuori pista ma vicino al bordo, con la direzione di discesa. */
  bordi(piste, rifugi) {
    const out = []; let k = 0
    for (const p of piste) {
      let resto = 60
      for (let i = 0; i + 1 < p.p.length; i++) {
        const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - ax, bz - az); let t = resto
        for (; t < L; t += 150) {
          k++
          const lato = caso(k, 1) < 0.5 ? -1 : 1, fuori = p.w / 2 + 7 + caso(k, 2) * 9
          const x = ax + (bx - ax) * t / L + (bz - az) / L * lato * fuori, z = az + (bz - az) * t / L - (bx - ax) / L * lato * fuori
          const m = this.vicina(x, z).margine
          if (m > -4.5 || this.coperto(x, z) > 0.25 || rifugi.some((r) => Math.hypot(r.p[0] - x, r.p[1] - z) < 30) || out.some((q) => Math.hypot(q.x - x, q.z - z) < 40)) continue
          let tx = (bx - ax) / L, tz = (bz - az) / L
          if (this.altezza(x + tx * 6, z + tz * 6) > this.altezza(x - tx * 6, z - tz * 6)) { tx = -tx; tz = -tz }
          out.push({ x, z, tx, tz, k })
        }
        resto = t - L
      }
    }
    return out
  }

  aValle(q) {
    const gx = (this.altezza(q.x + 5, q.z) - this.altezza(q.x - 5, q.z)) / 10, gz = (this.altezza(q.x, q.z + 5) - this.altezza(q.x, q.z - 5)) / 10, G = Math.hypot(gx, gz)
    if (G < 0.12 || G > 0.5 || this.vicina(q.x, q.z).margine > -8.5) return null
    return { ...q, tx: -gx / G, tz: -gz / G }
  }

  /** Quanto il trampolino (o il box) alza la neve in (x, z): la fisica lo somma al terreno, e dal ciglio si vola. */
  quota(x, z) {
    for (const r of this.rampe) {
      const dx = x - r.x, dz = z - r.z; if (Math.abs(dx) > 7 || Math.abs(dz) > 7) continue
      const u = dx * r.tx + dz * r.tz + LUNGO / 2, v = dx * r.tz - dz * r.tx
      if (u < 0 || u > LUNGO || Math.abs(v) > LARGO / 2) continue
      return ALTO * (u / LUNGO) ** 1.6 * Math.min(1, (LARGO / 2 - Math.abs(v)) / 0.6)
    }
    for (const b of this.box) {
      const dx = x - b.x, dz = z - b.z; if (Math.abs(dx) > 9 || Math.abs(dz) > 9) continue
      const u = dx * b.tx + dz * b.tz + PIANO / 2, v = dx * b.tz - dz * b.tx, lato = (MEZZO_BOX + 0.3 - Math.abs(v)) / 0.3
      if (lato > 0) return profiloBox(u) * Math.min(1, lato)
    }
    return 0
  }

  /** La rotta che porta in centro al trampolino che hai davanti, se stai già andando lì: basta stare in posizione. */
  mira(x, z, rotta) {
    const fx = Math.sin(rotta), fz = -Math.cos(rotta)
    for (const r of this.rampe) {
      const dx = x - r.x, dz = z - r.z; if (Math.abs(dx) > 50 || Math.abs(dz) > 50) continue
      const u = dx * r.tx + dz * r.tz, v = dx * r.tz - dz * r.tx
      if (u < -45 || u > LUNGO / 2 || Math.abs(v) > 5 || fx * r.tx + fz * r.tz < 0.75) continue
      const a = u + 7 // un punto sull'asse del trampolino, qualche metro più avanti
      return Math.atan2(r.x + r.tx * a - x, z - r.z - r.tz * a)
    }
    return null
  }

  /** Metri al ciglio del trampolino che stai puntando, altrimenti null. */
  davanti(x, z, rotta) {
    const fx = Math.sin(rotta), fz = -Math.cos(rotta); let meglio = null
    for (const r of this.rampe) {
      const dx = r.x + r.tx * LUNGO / 2 - x, dz = r.z + r.tz * LUNGO / 2 - z, avanti = dx * fx + dz * fz
      if (avanti > -6 && avanti < 45 && Math.abs(dx * fz - dz * fx) < 5 && fx * r.tx + fz * r.tz > 0.5 && (meglio === null || avanti < meglio)) meglio = avanti
    }
    return meglio
  }

  /** La neve modellata: fianchi in ombra, ciglio e spalle verniciati, bandierine agli angoli; nello snowpark il numero e le righe d'atterraggio. */
  rampa(q, numero = 0) {
    const U = [0, 0.45, 0.9, 1.35, 1.8, 2.25, 2.7, 3.15, 3.6, 4.05, 4.5, 4.85, 5.08, LUNGO, LUNGO], NU = U.length - 1
    const Vs = [-2, -1.72, -1.52, -1.4, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.4, 1.52, 1.72, 2], NV = Vs.length - 1
    const mondo = (u, v) => { const a = u - LUNGO / 2; return [q.x + q.tx * a + q.tz * v, q.z + q.tz * a - q.tx * v] }
    const P = [], uv = [], I = []
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const v = Vs[j], u = U[i], bordo = Math.min(1, (LARGO / 2 - Math.abs(v)) / 0.6), [x, z] = mondo(u, v)
      P.push(x, this.altezza(x, z) + (i === NU ? -0.1 : ALTO * (u / LUNGO) ** 1.6 * bordo + 0.04), z); uv.push(u, v)
    }
    const W = NU + 1
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * W + i; I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals()
    const piatta = g.toNonIndexed(), p = piatta.attributes.position, t = piatta.attributes.uv, col = new Float32Array(p.count * 3), c = new THREE.Color()
    const segno = numero ? (numero % 2 ? '#1668e0' : '#e0245e') : '#f2601d'
    for (let k = 0; k < p.count; k += 3) {
      const u = (t.getX(k) + t.getX(k + 1) + t.getX(k + 2)) / 3, v = (t.getY(k) + t.getY(k + 1) + t.getY(k + 2)) / 3, av = Math.abs(v), fila = Vs.findIndex((q) => q > v) - 1
      const dietro = Math.min(t.getX(k), t.getX(k + 1), t.getX(k + 2)) > LUNGO - 0.01
      const tinta = dietro ? '#a9bde0' : u > 5.08 && av < 1.72 ? segno : numero && av > 1.2 && av < 1.4 ? segno : av > 1.52 ? '#c6d6f0' : av > 1.4 ? '#dce7f8' : fila % 2 ? '#eaf1fb' : '#f8fbff'
      for (let n = 0; n < 3; n++) { c.set(tinta); col.set([c.r, c.g, c.b], (k + n) * 3) }
    }
    piatta.setAttribute('color', new THREE.BufferAttribute(col, 3)); piatta.deleteAttribute('uv')
    const m = new THREE.Mesh(piatta, this.neve); m.receiveShadow = m.castShadow = true; this.scena.add(m)

    const T = { solidi: [], teli: [] }, giro = Math.atan2(-q.tx, -q.tz), dipinti = []
    for (const l of [-1, 1]) {
      const [x, z] = mondo(LUNGO - 0.3, l * (LARGO / 2 + 0.25)), F = { solidi: [], teli: [] }
      // girata verso monte, la x della bandiera è la -v della rampa
      vela(F, [0, 0, 0], { alto: numero ? 2.7 : 2.2, largo: numero ? 0.62 : 0.55, verso: -l, fondo: segno, sopra: '#ffd21f' })
      gira(F, [x, this.altezza(x, z), z], giro); T.solidi.push(...F.solidi); T.teli.push(...F.teli)
      const [a, b] = mondo(0, l * (LARGO / 2 + 0.15))
      T.solidi.push(tinto(metti(new THREE.ConeGeometry(0.14, 0.42, 10), [a, this.altezza(a, b) + 0.21, b]), segno))
    }
    if (numero) {
      const [x, z] = mondo(-1.2, -(LARGO / 2 + 1)), y = this.altezza(x, z)
      const r = zona(`n${numero}${segno}`, 96, 96, (k) => { k.fillStyle = segno; k.fillRect(0, 0, 96, 96); k.strokeStyle = '#fff'; k.lineWidth = 7; k.strokeRect(6, 6, 84, 84); k.fillStyle = '#fff'; k.font = '800 70px "Barlow Condensed", sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(String(numero), 48, 52) })
      T.solidi.push(tubo([x, y - 0.2, z], [x, y + 1.3, z], 0.05, '#2a2f3a'))
      T.teli.push(pannello(r, 0.9, 0.9, [x - q.tx * 0.06, y + 1.55, z - q.tz * 0.06], giro), pannello(r, 0.9, 0.9, [x + q.tx * 0.06, y + 1.55, z + q.tz * 0.06], giro + Math.PI))
      // dove si atterra: righe di vernice di traverso e lungo i fianchi
      const riga = (u0, u1, v0, v1, tinta) => { const passi = Math.max(1, Math.ceil((u1 - u0) / 1.2)), S = [], D = []; for (let i = 0; i <= passi; i++) { const u = u0 + (u1 - u0) * i / passi; S.push(mondo(u, v0)); D.push(mondo(u, v1)) } dipinti.push(striscia(this.altezza, S, D, tinta, 0.09)) }
      for (const d of [6, 9.5, 13]) for (let v = -2; v < 2; v += 1) riga(LUNGO + d, LUNGO + d + 0.3, v, v + 1, d === 13 ? '#e0245e' : segno)
      for (const l of [-1, 1]) for (let d = 4; d < 17; d += 2.6) riga(LUNGO + d, LUNGO + d + 1.5, l * 2.15 - 0.11, l * 2.15 + 0.11, segno)
    }
    this.scena.add(fondi(T.solidi), new THREE.Mesh(mergeGeometries(T.teli), stampa()))
    if (dipinti.length) this.scena.add(fondi(dipinti, vernice(), false))
    return q
  }

  stella(q, i) {
    const F = (this.forme ??= {})
    F.fiore ??= formaStella(); F.oro ??= new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x5a3c00, roughness: 0.45, metalness: 0.2, side: THREE.DoubleSide })
    F.fascio ??= fascio(); F.fusto ??= new THREE.CylinderGeometry(0.16, 0.6, 18, 10, 1, true).translate(0, 9, 0)
    const g = new THREE.Mesh(F.fiore, F.oro); g.castShadow = true
    const tutto = new THREE.Group(), y = this.altezza(q.x, q.z), suolo = (x, z) => this.altezza(q.x + x, q.z + z) - y
    const giro = (r) => Array.from({ length: 25 }, (_, k) => [r * Math.cos(k / 24 * Math.PI * 2), r * Math.sin(k / 24 * Math.PI * 2)])
    tutto.add(g, new THREE.Mesh(F.fusto, F.fascio), fondi([striscia(suolo, giro(1.15), giro(1.45), '#ffb300', 0.1), striscia(suolo, giro(1.75), giro(1.86), '#ffcf3a', 0.1)], vernice(), false))
    g.position.y = 1.15; g.rotation.x = 0.55; tutto.position.set(q.x, y, q.z); tutto.visible = !this.prese.has(i); this.scena.add(tutto)
    return { ...q, i, o: tutto, fiore: g }
  }

  pupazzo(q) {
    const F = (this.forme ??= {}); F.pupazzo ??= formaPupazzo()
    const g = new THREE.Group()
    const pezzi = F.pupazzo.map(([forma, dove]) => { const m = new THREE.Mesh(forma, solido()); m.position.set(...dove); m.castShadow = true; m.receiveShadow = true; g.add(m); return m })
    g.position.set(q.x, this.altezza(q.x, q.z), q.z); g.rotation.y = Math.atan2(-q.tx, -q.tz); this.scena.add(g)
    return { ...q, o: g, pezzi: pezzi.map((m) => ({ m, p: m.position.clone(), r: m.rotation.clone() })), rotto: 0 }
  }

  creaYeti(q) {
    const g = new THREE.Group(), Y = formaYeti()
    const pezzo = (forma, x, y, z, dove = g) => { const m = new THREE.Mesh(forma, solido()); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; dove.add(m); return m }
    pezzo(Y.corpo, 0, 0, 0); pezzo(Y.testa, 0, 2.32, 0.08)
    const braccia = [-1, 1].map((l, i) => { const b = new THREE.Group(); b.position.set(l * 0.6, 1.9, 0); pezzo(Y.braccia[i], 0, 0, 0, b); g.add(b); return b })
    g.position.set(q.x, this.altezza(q.x, q.z), q.z); this.scena.add(g)
    return { ...q, o: g, braccia, visto: 0, x0: q.x, z0: q.z }
  }

  /** d: la discesa libera. Restituisce gli eventi di questo istante. */
  passo(dt, d) {
    this.t += dt; const out = []
    for (const s of this.stelle) {
      if (this.prese.has(s.i)) continue
      s.fiore.rotation.y = this.t * 2; s.fiore.position.y = 1 + 0.12 * Math.sin(this.t * 3 + s.i)
      if (Math.hypot(d.x - s.x, d.z - s.z) < 2.6) { this.prese.add(s.i); s.o.visible = false; out.push({ tipo: 'stella', n: this.prese.size, tot: this.stelle.length }) }
    }
    for (const p of this.pupazzi) {
      if (!p.rotto) {
        if (Math.hypot(d.x - p.x, d.z - p.z) < 1.2 && d.v > 3) { p.rotto = 0.001; p.spinta = [Math.sin(d.rotta) * d.v, -Math.cos(d.rotta) * d.v]; out.push({ tipo: 'pupazzo' }) }
        continue
      }
      p.rotto += dt
      if (p.rotto < 1.6) p.pezzi.forEach((q, i) => { const T = p.rotto, ix = p.spinta[0] * 0.35 + (caso(i, p.k) - 0.5) * 3, iz = p.spinta[1] * 0.35 + (caso(p.k, i) - 0.5) * 3
        // i pezzi volano nel verso in cui andavi (nelle coordinate del pupazzo, che è girato)
        const a = p.o.rotation.y, lx = ix * Math.cos(a) - iz * Math.sin(a), lz = ix * Math.sin(a) + iz * Math.cos(a)
        q.m.position.set(q.p.x + lx * T, Math.max(0.1, q.p.y + (2 + caso(i, 9) * 2) * T - 4.9 * T * T), q.p.z + lz * T); q.m.rotation.x = q.r.x + T * (i + 1) * 2 })
      if (p.rotto > 45 && Math.hypot(d.x - p.x, d.z - p.z) > 80) { p.rotto = 0; for (const q of p.pezzi) { q.m.position.copy(q.p); q.m.rotation.copy(q.r) } }
    }
    const y = this.yeti
    if (y) {
      const l = Math.hypot(d.x - y.o.position.x, d.z - y.o.position.z)
      if (!y.visto && l < 34) { y.visto = 0.001; out.push({ tipo: 'yeti' }) }
      if (y.visto) {
        y.visto += dt
        if (y.visto < 2.8) { y.o.rotation.y = Math.atan2(d.x - y.o.position.x, d.z - y.o.position.z); y.braccia[1].rotation.z = 2.5 + 0.5 * Math.sin(this.t * 11) } // saluta
        else if (y.visto < 10) { // e scappa
          const dx = y.o.position.x - d.x, dz = y.o.position.z - d.z, L = Math.hypot(dx, dz) || 1, x = y.o.position.x + dx / L * 7 * dt, z = y.o.position.z + dz / L * 7 * dt
          y.o.position.set(x, this.altezza(x, z) + Math.abs(Math.sin(this.t * 9)) * 0.25, z); y.o.rotation.y = Math.atan2(dx, dz)
          y.braccia.forEach((b, i) => { b.rotation.z = 0; b.rotation.x = Math.sin(this.t * 9 + i * Math.PI) * 1.2 })
        } else y.o.visible = false
        if (y.visto > 60 && Math.hypot(d.x - y.x0, d.z - y.z0) > 150) { y.visto = 0; y.o.visible = true; y.o.position.set(y.x0, this.altezza(y.x0, y.z0), y.z0); for (const b of y.braccia) b.rotation.set(0, 0, 0) }
      }
    }
    return out
  }
}

// ───────── Le forme delle sorprese, costruite una volta sola

/** Stella alpina: brattee bianche lanose su una corona d'oro (sulla neve deve staccare), il cuore di capolini gialli. */
function formaStella() {
  const petalo = (lungo, largo, spesso) => {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(largo, lungo * 0.45, 0, lungo); s.quadraticCurveTo(-largo, lungo * 0.45, 0, 0)
    return new THREE.ExtrudeGeometry(s, { depth: spesso, bevelEnabled: false, curveSegments: 5 }).rotateX(Math.PI / 2)
  }
  const P = [], corona = (n, lungo, largo, y, alza, colore, sfasa = 0, spesso = 0.04) => { for (let k = 0; k < n; k++) P.push(tinto(metti(metti(petalo(lungo * (k % 2 ? 0.84 : 1), largo, spesso), [0, 0, 0], [-alza, 0, 0]), [0, y, 0], [0, (k + sfasa) / n * Math.PI * 2, 0]), colore)) }
  corona(9, 0.82, 0.24, -0.03, 0.08, '#ffb100')
  corona(9, 0.7, 0.16, 0.035, 0.14, '#fff3cf')
  corona(7, 0.45, 0.11, 0.085, 0.28, '#ffffff', 0.5)
  for (let k = 0; k < 7; k++) { const a = k / 6 * Math.PI * 2, r = k === 6 ? 0 : 0.11; P.push(tinto(metti(new THREE.SphereGeometry(0.07, 10, 8), [r * Math.cos(a), 0.12 + (k === 6 ? 0.03 : 0), r * Math.sin(a)]), '#ffc400')) }
  // il luccichio intorno
  for (let k = 0; k < 7; k++) { const a = k * 2.4, r = 0.85 + 0.2 * caso(k, 3); P.push(tinto(metti(new THREE.OctahedronGeometry(0.035 + 0.03 * caso(k, 4)), [r * Math.cos(a), -0.3 + caso(k, 5) * 0.9, r * Math.sin(a)], [0, 0, 0], [0.7, 1.7, 0.7]), '#ffd84a')) }
  return mergeGeometries(P)
}

function fascio() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128)
  g.addColorStop(0, 'rgba(255,224,40,0)'); g.addColorStop(0.7, 'rgba(255,214,0,.32)'); g.addColorStop(1, 'rgba(255,205,0,.62)'); x.fillStyle = g; x.fillRect(0, 0, 4, 128)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })
}

/** I pezzi del pupazzo, ognuno con il suo posto: quando ci vai dentro volano via separati. */
function formaPupazzo() {
  const neve = (r, seme) => tinto(grumo(r, 0.045, seme, 24), (x, y) => (y < -r * 0.55 ? '#d3e0f5' : y < -r * 0.1 ? '#e6eefb' : '#f7faff'))
  const carbone = (x, y, z, r) => tinto(metti(new THREE.DodecahedronGeometry(r), [x, y, z]), '#15181e')
  const base = [neve(0.52, 1)]
  const petto = [neve(0.37, 2), carbone(0, 0.16, 0.335, 0.035), carbone(0, 0.03, 0.375, 0.038), carbone(0, -0.11, 0.355, 0.036)]
  const testa = [neve(0.26, 3), carbone(-0.09, 0.06, 0.24, 0.035), carbone(0.09, 0.06, 0.24, 0.035),
    tinto(metti(new THREE.ConeGeometry(0.045, 0.3, 10), [0, -0.005, 0.38], [Math.PI / 2, 0, 0]), '#f2701d'),
    ...[-2, -1, 0, 1, 2].map((k) => carbone(k * 0.045, -0.1 + k * k * 0.012, 0.232 - k * k * 0.006, 0.017)),
    // il cappello di lana col pon pon
    metti(tinto(new THREE.SphereGeometry(0.235, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), (x, y) => (y > 0.1 && y < 0.16 ? '#f4f6fb' : '#1f5fc8')), [0, 0.11, -0.02], [-0.16, 0, 0.08], [1, 1.15, 1]),
    tinto(metti(new THREE.TorusGeometry(0.232, 0.04, 8, 24), [0, 0.118, -0.02], [Math.PI / 2 - 0.16, 0.08, 0]), '#f4f6fb'),
    tinto(metti(grumo(0.085, 0.35, 9, 12), [-0.025, 0.41, -0.065]), '#f4f6fb')]
  const sciarpa = [tinto(metti(new THREE.TorusGeometry(0.21, 0.066, 10, 28), [0, 0, 0], [Math.PI / 2, 0, 0]), '#d0182c'),
    scatola(0.13, 0.36, 0.05, '#d0182c', [0.13, -0.19, 0.25], [-0.32, 0.25, 0.12]), scatola(0.135, 0.05, 0.056, '#f4f6fb', [0.146, -0.28, 0.277], [-0.32, 0.25, 0.12])]
  const braccio = (l) => [tubo([0, 0, 0], [l * 0.6, 0.24, 0.02], 0.027, '#5a3a22'), tubo([l * 0.36, 0.145, 0], [l * 0.46, 0.38, 0.02], 0.014, '#5a3a22', 4), tubo([l * 0.46, 0.185, 0], [l * 0.62, 0.11, 0.05], 0.012, '#5a3a22', 4),
    tinto(metti(new THREE.SphereGeometry(0.085, 12, 10), [l * 0.65, 0.26, 0.02], [0, 0, l * 0.4], [1.25, 1, 0.75]), '#d0182c')]
  return [[mergeGeometries(base), [0, 0.44, 0]], [mergeGeometries(petto), [0, 1.1, 0]], [mergeGeometries(testa), [0, 1.57, 0]],
    [mergeGeometries(braccio(-1)), [-0.3, 1.14, 0]], [mergeGeometries(braccio(1)), [0.3, 1.14, 0]], [mergeGeometries(sciarpa), [0, 1.37, 0]]]
}

/** Lo yeti: pelo a ciuffi, muso grigio-azzurro, occhi vivi, zanne, manone e piedoni. */
function formaYeti() {
  const su = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), n = new THREE.Vector3(), M = new THREE.Matrix4(), uno = new THREE.Vector3(1, 1, 1)
  const pelo = (g, y0, y1) => tinto(g, (x, y) => (y < y0 ? '#b7c8e4' : y < y1 ? '#d7e1f1' : '#eef2f9'))
  /** Ciuffi sparsi sulla superficie di un ovale, con le punte in giù. */
  const ciuffi = (quanti, [cx, cy, cz], [rx, ry, rz], lungo, salta = () => false) => Array.from({ length: quanti }, (_, i) => {
    const y = 1 - 2 * (i + 0.5) / quanti, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = r * Math.cos(a), z = r * Math.sin(a)
    if (salta(x, y, z)) return null
    n.set(x / rx, y / ry - 2.6 * (1 - y * y * 0.6) / ry, z / rz).normalize()
    const L = lungo * (0.7 + 0.7 * caso(i, quanti)), g = new THREE.ConeGeometry(L * 0.26, L, 5, 1, true)
    g.applyMatrix4(M.compose(new THREE.Vector3(cx + x * rx * 0.97 + n.x * L * 0.3, cy + y * ry * 0.97 + n.y * L * 0.22, cz + z * rz * 0.97 + n.z * L * 0.3), q.setFromUnitVectors(su, n), uno))
    const quota = cy + y * ry
    return tinto(g, quota < 0.5 ? '#bccce6' : quota < 1.2 ? '#d5dfef' : i % 5 ? '#eef2f9' : '#dbe5f4')
  }).filter(Boolean)
  const ovale = (r, s, dove, y0, y1, seme) => pelo(metti(grumo(r, 0.1, seme, 24), dove, [0, 0, 0], s), y0, y1)
  const palla = (r, dove, colore, s = null, k = 14) => tinto(metti(new THREE.SphereGeometry(r, k, Math.round(k * 0.7)), dove, [0, 0, 0], s), colore)
  const zanna = (dove, giu, r, h, colore) => tinto(metti(new THREE.ConeGeometry(r, h, 6), dove, [giu, 0, 0]), colore)

  const corpo = [ovale(0.66, [1, 1.15, 0.86], [0, 1.45, 0], 1.0, 1.65, 1), ...ciuffi(400, [0, 1.45, 0], [0.66, 0.76, 0.57], 0.145, (x, y, z) => z > 0.75 && Math.abs(x) < 0.45 && y < 0.45 && y > -0.6),
    palla(0.4, [0, 1.32, 0.33], '#c3d2ea', [0.92, 1.12, 0.66], 20)]
  for (const l of [-1, 1]) {
    corpo.push(ovale(0.27, [1, 1.7, 1], [l * 0.31, 0.55, 0], 0.35, 0.75, 4), ...ciuffi(90, [l * 0.31, 0.55, 0], [0.27, 0.46, 0.27], 0.13), palla(0.22, [l * 0.34, 0.11, 0.14], '#7c92b2', [1.05, 0.55, 1.5]))
    for (const k of [-1, 0, 1]) corpo.push(zanna([l * 0.34 + k * 0.11, 0.07, 0.47 - Math.abs(k) * 0.03], Math.PI / 2, 0.035, 0.13, '#2b3344'))
  }
  const testa = [ovale(0.4, [1.04, 1, 0.95], [0, 0.04, -0.02], -0.25, 0.1, 2), ...ciuffi(190, [0, 0.04, -0.02], [0.41, 0.4, 0.38], 0.105, (x, y, z) => z > 0.45 && y < 0.55),
    palla(0.29, [0, -0.02, 0.2], '#8ba3c4', [1, 0.95, 0.72], 22), palla(0.075, [0, -0.02, 0.43], '#46597a', [1.35, 0.9, 1]),
    palla(0.125, [0, -0.16, 0.355], '#1c2232', [1.15, 0.62, 0.6]), palla(0.06, [0, -0.2, 0.41], '#e0606e', [1.2, 0.5, 0.6])]
  for (const l of [-1, 1]) testa.push(palla(0.067, [l * 0.115, 0.085, 0.37], '#ffffff'), palla(0.038, [l * 0.11, 0.083, 0.428], '#10131a'), palla(0.013, [l * 0.097, 0.1, 0.463], '#ffffff', null, 8),
    tubo([l * 0.035, 0.155, 0.43], [l * 0.21, 0.2, 0.36], 0.042, '#eef2f9'), zanna([l * 0.065, -0.135, 0.43], Math.PI, 0.023, 0.08, '#ffffff'), palla(0.085, [l * 0.39, 0.04, 0.02], '#8ba3c4', [0.6, 1, 0.8]))
  for (let k = -2; k <= 2; k++) testa.push(tinto(metti(new THREE.ConeGeometry(0.055, 0.24, 5), [k * 0.07, 0.45 - Math.abs(k) * 0.02, 0.05 - Math.abs(k) * 0.02], [0.35, 0, -k * 0.32]), '#eef2f9'))
  const braccia = [-1, 1].map((l) => {
    const B = [ovale(0.21, [1, 2.3, 1], [l * 0.09, -0.4, 0], -0.55, -0.2, 3 + l), ...ciuffi(120, [l * 0.09, -0.4, 0], [0.21, 0.48, 0.21], 0.13), palla(0.17, [l * 0.14, -0.92, 0.03], '#7c92b2', [1, 1.15, 0.9])]
    for (const k of [-1, 0, 1]) B.push(zanna([l * 0.14 + k * 0.085, -1.11, 0.07], Math.PI, 0.03, 0.14, '#2b3344'))
    B.push(tubo([l * 0.14 - l * 0.11, -0.9, 0.06], [l * 0.14 - l * 0.2, -1.0, 0.14], 0.045, '#7c92b2'))
    return mergeGeometries(B)
  })
  return { corpo: mergeGeometries(corpo), testa: mergeGeometries(testa), braccia }
}
