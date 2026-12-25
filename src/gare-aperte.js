// Le gare sparse per Racines: passi sotto l'arco di partenza e parte il cronometro, porte fino all'arrivo.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { rete } from './arredo.js'
import { arco, festoni, fondi, metti, scatola, solido, stampa, striscia, tinto, tubo, vela, vernice } from './oggetti.js'

const passi = (punti) => { const s = [0]; for (let i = 1; i < punti.length; i++) s.push(s[i - 1] + Math.hypot(punti[i][0] - punti[i - 1][0], punti[i][1] - punti[i - 1][1])); return s }

/** Una spezzata come funzione della distanza percorsa. */
export function percorso(punti, w) {
  const s = passi(punti), lunga = s[s.length - 1]
  const p = (q) => {
    q = Math.max(0, Math.min(lunga, q)); let i = 1; while (i < s.length - 1 && s[i] < q) i++
    const t = (q - s[i - 1]) / (s[i] - s[i - 1] || 1), a = punti[i - 1], b = punti[i]
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  }
  return { p, lunga, w }
}

/** Tutte le piste orientate in discesa, unendo i pezzi con lo stesso nome che si toccano. */
export function discese(piste, quota) {
  const pezzi = piste.map((q) => { const su = quota(...q.p[0]) >= quota(...q.p[q.p.length - 1]); return { punti: su ? [...q.p] : [...q.p].reverse(), w: q.w, c: q.c, nome: q.n || q.r || '' } }).filter((q) => q.punti.length > 1)
  const fine = (q) => q.punti[q.punti.length - 1], usati = new Set(), out = []
  const vicini = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 14
  for (const q of [...pezzi].sort((a, b) => quota(...b.punti[0]) - quota(...a.punti[0]))) {
    if (usati.has(q)) continue
    usati.add(q); const c = { punti: [...q.punti], w: q.w, c: q.c, nome: q.nome }
    for (;;) {
      const dopo = pezzi.filter((r) => !usati.has(r) && vicini(fine(c), r.punti[0])).sort((a, b) => (b.nome === c.nome) - (a.nome === c.nome) || b.w - a.w)[0]
      if (!dopo || passi(c.punti).at(-1) > 1400) break
      usati.add(dopo); c.punti.push(...dopo.punti.slice(1)); c.w = Math.min(c.w, dopo.w); c.nome ||= dopo.nome
    }
    out.push({ ...c, lunga: passi(c.punti).at(-1) })
  }
  return out
}

/** La stessa spezzata, a partire da `da` metri. */
const taglia = (punti, da) => { const via = percorso(punti, 0), s = passi(punti); return [via.p(da), ...punti.filter((_, i) => s[i] > da)] }

export class GareAperte {
  /** libero(x, z): non ci sono piloni, stazioni o rifugi. */
  constructor({ scena, altezza, piste, quota, libero = () => true }) {
    this.libero = libero
    this.scena = scena; this.altezza = altezza; this.attiva = null; this.tregua = 0
    const scelte = []
    for (const q of discese(piste, quota).filter((q) => q.lunga > 320).sort((a, b) => b.lunga - a.lunga)) {
      // la partenza va avanti finché i primi quaranta metri sono sgombri
      const intera = percorso(q.punti, q.w); let da = 0
      while (da < 240 && ![0, 8, 16, 24, 32, 40].every((k) => libero(...intera.p(da + k)))) da += 10
      if (da >= 240 || q.lunga - da < 320) continue
      const lunga = Math.min(q.lunga - da, 850), via = percorso(taglia(q.punti, da), q.w), a = via.p(12)
      if (quota(...a) - quota(...via.p(lunga)) < 40) continue
      if (scelte.some((g) => Math.hypot(g.a[0] - a[0], g.a[1] - a[1]) < 260)) continue
      const nome = q.nome && !scelte.some((g) => g.nome === q.nome) ? q.nome : `${q.nome || 'Racines'} ${scelte.length + 1}`
      scelte.push({ id: `gara${scelte.length}`, nome, via, a, lunga: lunga - 12, w: q.w, tipo: scelte.length % 3 === 2 ? 'Discesa' : 'Gigante' })
      if (scelte.length >= 8) break
    }
    this.lista = scelte
    this.pali = {}
    const fascio = new THREE.CylinderGeometry(0.55, 0.55, 46, 12, 1, true).translate(0, 29, 0), luce = luceFaro()
    for (const g of scelte) {
      g.arco = this.partenza(g); g.fine = this.arrivo(g); g.fine.visible = false
      const faro = new THREE.Mesh(fascio, luce); faro.position.copy(g.arco.position); faro.renderOrder = 2; scena.add(faro); g.faro = faro
    }
    this.creaTabellone()
  }

  /** Un punto della gara con la sua direzione. */
  posto(g, s) { const q = 12 + s, [x, z] = g.via.p(q), [a, b] = g.via.p(q + 3), [c, e] = g.via.p(q - 3), L = Math.hypot(a - c, b - e) || 1; return { x, z, tx: (a - c) / L, tz: (b - e) / L } }

  /** Il posto di un arco: gruppo girato verso valle e il terreno nelle sue coordinate (x di traverso, z in giù). */
  base(g, s) {
    const P = this.posto(g, s), y = this.altezza(P.x, P.z), o = new THREE.Group()
    o.position.set(P.x, y, P.z); o.rotation.y = Math.atan2(P.tx, P.tz)
    const mondo = (lx, lz) => [P.x + P.tz * lx + P.tx * lz, P.z - P.tx * lx + P.tz * lz]
    const suolo = (lx, lz) => this.altezza(...mondo(lx, lz)) - y
    return { o, mondo, suolo, mezzo: Math.min(6.2, Math.max(4.4, g.w * 0.3)) }
  }

  /** Quello che hanno in comune partenza e arrivo: arco, bandiere a vela, festoni, fotocellule e corsia verniciata. */
  porta(B, { colore, testo, scacchi = false, scritta }) {
    const { suolo, mezzo } = B, T = { solidi: [], teli: [] }, dipinti = []
    arco(T, { mezzo, colore, testo, scacchi, piede: [suolo(-mezzo, 0), suolo(mezzo, 0)] })
    for (const l of [-1, 1]) {
      vela(T, [l * (mezzo + 1.15), suolo(l * (mezzo + 1.15), -0.4), -0.4], { alto: 5.6, verso: l, testo: scritta, fondo: colore })
      vela(T, [l * (mezzo + 0.9), suolo(l * (mezzo + 0.9), -11), -11], { alto: 3.8, largo: 0.9, verso: l, testo: scritta, fondo: l < 0 ? colore : '#f08a12' })
      const px = l * (mezzo + 4.6), y = suolo(px, -6)
      T.solidi.push(tubo([px, y - 0.2, -6], [px, y + 1.9, -6], 0.04, '#d8dde4'))
      festoni(T, [l * (mezzo + 0.25), 5.5, -0.1], [px, y + 1.9, -6])
      // le fotocellule del cronometro
      const c = l * (mezzo - 0.62), yc = suolo(c, 0.55)
      T.solidi.push(tubo([c, yc - 0.1, 0.55], [c, yc + 0.95, 0.55], 0.035, '#2a2f3a'), scatola(0.16, 0.22, 0.2, '#f2b30a', [c, yc + 1.03, 0.55]), scatola(0.07, 0.07, 0.03, '#ff2a1a', [c, yc + 1.05, 0.44]))
      // la corsia: due righe tratteggiate che portano sotto l'arco
      for (let z = -13; z < -1; z += 2.4) dipinti.push(striscia(suolo, [[l * (mezzo - 0.55), z], [l * (mezzo - 0.55), z + 1.4]], [[l * (mezzo - 0.85), z], [l * (mezzo - 0.85), z + 1.4]], colore))
    }
    return { T, dipinti }
  }

  chiudi(B, T, dipinti) {
    const tele = new THREE.Mesh(mergeGeometries(T.teli), stampa())
    B.o.add(fondi(T.solidi), tele, fondi(dipinti, vernice(), false))
    this.scena.add(B.o)
  }

  partenza(g) {
    const B = this.base(g, 0), { T, dipinti } = this.porta(B, { colore: '#d3231f', testo: `GARA · ${g.nome}`, scritta: 'PARTENZA' }), { suolo, mezzo } = B
    for (let x = -mezzo + 0.8; x < mezzo - 0.8; x += 0.8) dipinti.push(striscia(suolo, [[x, 0.8], [Math.min(x + 0.8, mezzo - 0.8), 0.8]], [[x, 1.15], [Math.min(x + 0.8, mezzo - 0.8), 1.15]], '#d3231f'))
    this.chiudi(B, T, dipinti)
    return B.o
  }

  arrivo(g) {
    const B = this.base(g, g.lunga), { T, dipinti } = this.porta(B, { colore: '#0e3f91', testo: 'ARRIVO', scacchi: true, scritta: 'ARRIVO' }), { suolo, mezzo, mondo } = B
    // il traguardo a scacchi sulla neve
    const n = Math.floor((mezzo - 0.6) * 2 / 0.6)
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const x = -n * 0.3 + i * 0.6, z = -0.2 + j * 0.6; dipinti.push(striscia(suolo, [[x, z], [x, z + 0.6]], [[x + 0.6, z], [x + 0.6, z + 0.6]], (i + j) % 2 ? '#f6f8fb' : '#111418')) }
    // la casetta dei cronometristi, col tetto pieno di neve e il tabellone
    const cx = -(mezzo + 4.2), cz = 3.5, cy = suolo(cx, cz)
    T.solidi.push(scatola(2.3, 2.2, 1.8, '#8a5a32', [cx, cy + 1, cz]), scatola(2.7, 0.14, 2.2, '#4a2f1b', [cx, cy + 2.16, cz]), scatola(2.6, 0.2, 2.1, '#eef3fb', [cx, cy + 2.32, cz]), scatola(1.9, 0.7, 0.06, '#10151f', [cx, cy + 1.45, cz - 0.92]))
    for (let k = -2; k <= 2; k++) T.solidi.push(scatola(0.03, 2.2, 0.03, '#5d3a1e', [cx + k * 0.45, cy + 1, cz - 0.91]))
    this.chiudi(B, T, dipinti)
    B.o.userData.tabellone = [cx, cy + 1.45, cz - 0.96]
    // la zona d'arrivo recintata con le reti arancioni
    const G = new THREE.Group(); G.add(B.o)
    for (const l of [-1, 1]) G.add(rete([[l * (mezzo + 1.5), 0.6], [l * (mezzo + 3), 7], [l * (mezzo + 2.8), 17], [l * (mezzo + 0.5), 23]].map(([x, z]) => mondo(x, z)), '#e8581c', 1.2, this.altezza))
    this.scena.add(G)
    return G
  }

  /** Il tabellone luminoso accanto al traguardo: uno solo, si sposta sulla gara in corso. */
  creaTabellone() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 96
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.66).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }))
    let scritto = null
    this.tabellone = m
    this.segnaTempo = (testo) => {
      if (testo === scritto) return
      scritto = testo
      const x = c.getContext('2d'); x.fillStyle = '#05080f'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#ffb31a'; x.font = '800 74px "Barlow Condensed", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, 128, 52, 240); t.needsUpdate = true
    }
  }

  porte(g) {
    const o = new THREE.Group(), lista = [], dipinti = []
    for (let s = 38, k = 0; s < g.lunga - 25; s += g.tipo === 'Gigante' ? 36 : 62, k++) {
      const P = this.posto(g, s), verso = k % 2 ? 1 : -1, l = verso * Math.min(5, g.w * 0.17), x = P.x + P.tz * l, z = P.z - P.tx * l, y = this.altezza(x, z)
      if (!this.libero(x, z)) continue
      const colore = k % 2 ? '#1160d2' : '#dd231c', forma = (this.pali[colore] ??= formaPorta(colore))
      const porta = new THREE.Group(), dentro = new THREE.Mesh(forma, solido()); dentro.castShadow = true; porta.add(dentro)
      // la porta esterna, più in là: ci si passa in mezzo
      const fuori = new THREE.Mesh(forma, solido()), ox = x + P.tz * verso * 4.5, oz = z - P.tx * verso * 4.5
      fuori.position.set(verso * 4.5, this.altezza(ox, oz) - y, 0); fuori.castShadow = true; porta.add(fuori)
      porta.position.set(x, y - 0.05, z); porta.rotation.y = Math.atan2(P.tx, P.tz); o.add(porta)
      lista.push({ s, l, o: porta })
      // la vernice che segna la curva, si vede da lontano
      const M = (lx, lz) => [x + P.tz * lx + P.tx * lz, z - P.tx * lx + P.tz * lz]
      const sin = [], des = []
      for (let i = 0; i <= 8; i++) { const t = i / 8, lz = -1.8 + 3.8 * t, lx = -verso * (1.25 - 0.55 * Math.sin(Math.PI * t)); sin.push(M(lx - 0.16, lz)); des.push(M(lx + 0.16, lz)) }
      dipinti.push(striscia(this.altezza, sin, des, colore))
      dipinti.push(striscia(this.altezza, [-0.75, 0, 0.75].map((lx) => M(lx, -0.12)), [-0.75, 0, 0.75].map((lx) => M(lx, 0.12)), colore))
    }
    if (dipinti.length) { const m = fondi(dipinti, vernice(), false); o.add(m) }
    this.scena.add(o)
    return { o, lista }
  }

  /** Dove sei lungo la gara: distanza percorsa e scostamento di lato. */
  proietta(g, x, z, da) {
    let meglio = null
    for (let s = Math.max(-8, da - 15); s <= Math.min(g.lunga + 8, da + 45); s += 1.5) { const P = this.posto(g, s), d = Math.hypot(x - P.x, z - P.z); if (!meglio || d < meglio.d) meglio = { d, s, l: (x - P.x) * P.tz - (z - P.z) * P.tx } }
    return meglio
  }

  lascia() {
    const A = this.attiva; if (!A) return
    this.scena.remove(A.porte.o); A.porte.o.traverse((m) => m.isMesh && m.material === vernice() && m.geometry.dispose()); A.g.fine.visible = false; for (const g of this.lista) { g.arco.visible = true; g.faro.visible = true }
    this.attiva = null; this.tregua = 6
  }

  /** d: la discesa libera. Restituisce gli eventi di questo istante. */
  passo(dt, d) {
    const out = []; this.tregua = Math.max(0, this.tregua - dt)
    const A = this.attiva
    if (!A) {
      if (this.tregua > 0 || d.caduta) return out
      for (const g of this.lista) {
        if (Math.hypot(d.x - g.a[0], d.z - g.a[1]) > 8) continue
        const P = this.posto(g, 0); if (Math.sin(d.rotta) * P.tx - Math.cos(d.rotta) * P.tz < 0.2) continue
        this.attiva = { g, t: 0, s: 0, prese: 0, saltate: 0, i: 0, porte: this.porte(g) }
        g.fine.visible = true; g.faro.visible = false; const arrivo = g.fine.children[0]; arrivo.add(this.tabellone); this.tabellone.position.set(...arrivo.userData.tabellone); for (const q of this.lista) if (q !== g) { q.arco.visible = false; q.faro.visible = false }
        out.push({ tipo: 'via', g })
        break
      }
      return out
    }
    A.t += dt; this.segnaTempo((A.t + A.saltate * 3).toFixed(1).replace('.', ','))
    const P = this.proietta(A.g, d.x, d.z, A.s)
    if (P.d > 55) { this.lascia(); out.push({ tipo: 'annullata' }); return out }
    A.s = Math.max(A.s, P.s)
    const L = A.porte.lista
    while (A.i < L.length && A.s >= L[A.i].s) {
      const q = L[A.i++], ok = Math.abs(P.l - q.l) < 4.2
      if (ok) A.prese++; else A.saltate++
      q.o.visible = !ok; out.push({ tipo: 'porta', ok })
    }
    if (A.s >= A.g.lunga - 1) {
      const tempo = A.t + A.saltate * 3, v = A.g.lunga / tempo
      out.push({ tipo: 'arrivo', g: A.g, tempo, prese: A.prese, tot: L.length, medaglia: v > 12.5 && !A.saltate ? 'Oro' : v > 9.5 && A.saltate < 2 ? 'Argento' : 'Bronzo' })
      this.lascia()
    }
    return out
  }
}

/** Due paletti snodati, il telo teso con la fascia bianca e le basi nere. */
function formaPorta(colore) {
  const pezzi = []
  for (const x of [-0.78, 0.78]) pezzi.push(tubo([x, 0, 0], [x, 2.3, 0], 0.05, colore), tinto(metti(new THREE.CylinderGeometry(0.075, 0.095, 0.16, 8), [x, 0.09, 0]), '#14171d'))
  pezzi.push(scatola(1.52, 0.46, 0.03, colore, [0, 2.0, 0]), scatola(1.52, 0.17, 0.034, '#ffffff', [0, 1.685, 0]), scatola(1.52, 0.46, 0.03, colore, [0, 1.37, 0]))
  return mergeGeometries(pezzi)
}

/** La colonna di luce sopra le partenze, che sfuma verso il cielo. */
function luceFaro() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,110,0,0)'); g.addColorStop(0.65, 'rgba(255,106,0,.3)'); g.addColorStop(1, 'rgba(255,120,0,.65)')
  x.fillStyle = g; x.fillRect(0, 0, 4, 128)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
}
