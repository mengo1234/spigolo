// Le gare sparse per Racines: passi sotto l'arco di partenza e parte il cronometro, porte fino all'arrivo.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { rete } from './arredo.js'
import { Fantasmi, Registro, Rivale } from './fantasma.js'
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

/** Per livello: quanto le porte escono dal centro, quanto spazio c'è attorno, e quanto serve per oro e argento rispetto a chi scia bene. */
const FUORI = { base: 2.4, medio: 3.4, esperto: 4 }
const PRESA = { base: 1.3, medio: 2, esperto: 2.6 } // quanto deve tirare la curva fra due porte, in m/s²: più di così a quella velocità non si riesce
const LARGHE = { base: 1.6, medio: 1, esperto: 0.7 }
const SOGLIE = { base: [1.1, 1.35], medio: [0.99, 1.15], esperto: [0.91, 1.03] }
const PERSE = { base: [1, 4], medio: [0, 3], esperto: [0, 1] } // porte che si possono saltare per l'oro e per l'argento
export const PREMI = ['', 'Bronzo', 'Argento', 'Oro']

export class GareAperte {
  /** libero(x, z): non ci sono piloni, stazioni o rifugi. cime: dove si scende dagli impianti; lì l'arco coprirebbe il panorama. */
  constructor({ scena, altezza, piste, quota, libero = () => true, cime = [] }) {
    this.libero = libero
    this.scena = scena; this.altezza = altezza; this.attiva = null; this.tregua = 0
    const scelte = []
    for (const q of discese(piste, quota).filter((q) => q.lunga > 320).sort((a, b) => b.lunga - a.lunga)) {
      // la partenza va avanti finché i primi quaranta metri sono sgombri
      const intera = percorso(q.punti, q.w); let da = 0
      const lontano = ([x, z]) => cime.every((c) => Math.hypot(c[0] - x, c[1] - z) > 60)
      while (da < 240 && !(lontano(intera.p(da + 12)) && [0, 8, 16, 24, 32, 40].every((k) => libero(...intera.p(da + k))))) da += 10
      if (da >= 240 || q.lunga - da < 320) continue
      const lunga = Math.min(q.lunga - da, 850), via = percorso(taglia(q.punti, da), q.w), a = via.p(12)
      if (quota(...a) - quota(...via.p(lunga)) < 40) continue
      if (scelte.some((g) => Math.hypot(g.a[0] - a[0], g.a[1] - a[1]) < 260)) continue
      const nome = q.nome && !scelte.some((g) => g.nome === q.nome) ? q.nome : `${q.nome || 'Racines'} ${scelte.length + 1}`
      scelte.push({ id: `gara${scelte.length}`, nome, via, a, lunga: lunga - 12, w: q.w, tipo: scelte.length % 3 === 2 ? 'Discesa' : 'Gigante' })
      if (scelte.length >= 8) break
    }
    this.lista = scelte; this.quota = quota; this.livello = 'medio'; this.fantasmi = new Fantasmi(); this.griglia = null; this.vinte = {} // vinte: la medaglia migliore di ogni gara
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

  /** Il tempo di uno sciatore bravo su questa gara: la pendenza vera, metro per metro. */
  passoBravo(g) {
    if (g.bravo) return g.bravo
    g.ritmo = []; let v = 6, t = 0; const h = (s) => { const P = this.posto(g, s); return this.quota(P.x, P.z) }
    for (let s = 0; s < g.lunga; s += 3) { const i = (h(s - 4) - h(s + 7)) / 11, a = 9.81 * (i / Math.hypot(1, i) - 0.045 / Math.hypot(1, i)) - 0.0068 * v * v - 0.15; v = Math.sqrt(Math.max(20, v * v + 6 * a)); t += 3 / v; g.ritmo.push(v) }
    return (g.bravo = t * 1.03)
  }
  /** [oro, argento] in secondi, per il livello scelto. */
  soglie(g) { return (SOGLIE[this.livello] ?? SOGLIE.medio).map((k) => Math.round(this.passoBravo(g) * k * 10) / 10) }
  medaglia(g, tempo, saltate) { const [oro, argento] = this.soglie(g), [a, b] = PERSE[this.livello] ?? PERSE.medio; return tempo <= oro && saltate <= a ? 3 : tempo <= argento && saltate <= b ? 2 : 1 }

  /** Al cancelletto: tre, due, uno. */
  allinea(g) { this.lascia(); this.tregua = 0; this.griglia = { g, t: 3.6, n: 4 } }
  /** Con chi si corre: il tuo record, o un rivale al passo della prossima medaglia. */
  sfidante(g, porte) {
    const mio = this.fantasmi.leggi(g.nome); if (mio) return mio
    const [oro, argento] = this.soglie(g), m = Math.min(3, (this.vinte[g.nome] ?? 0) + 1), R = new Rivale({ t: m === 3 ? oro : m === 2 ? argento : argento * 1.12, lunga: g.lunga, posto: (s) => this.posto(g, s), porte: porte.map((q) => ({ s: q.s, l: q.l + q.verso * 2 })) })
    R.medaglia = m; return R
  }
  parti(g, d) {
    const porte = this.porte(g), rif = this.sfidante(g, porte.lista)
    this.attiva = { g, t: 0, s: 0, prese: 0, saltate: 0, i: 0, porte, rif, registro: new Registro(), parziale: 1, scarto: null }
    g.fine.visible = true; g.faro.visible = false; const arrivo = g.fine.children[0]; arrivo.add(this.tabellone); this.tabellone.position.set(...arrivo.userData.tabellone); for (const q of this.lista) if (q !== g) { q.arco.visible = false; q.faro.visible = false }
    d.v = Math.min(Math.max(d.v, 4), 9); return { tipo: 'via', g, rif }
  }
  /** La strada della gara resta sotto gli sci anche ai bivi; chi ha bisogno di aiuto viene accompagnato verso la porta dopo. */
  mira(x, z, rotta) {
    const A = this.attiva; if (!A) return null
    const k = Math.min(1, ((this.aiuto ?? 0) - 0.3) * 1.4), s = A.s + 14, P = this.posto(A.g, s), q = A.porte.lista[A.i], qui = Math.max(-A.g.w / 2, Math.min(A.g.w / 2, A.l ?? 0)) * 0.9
    const l = k > 0 && q ? qui * (1 - k) + (q.l + q.verso * 1.4) * k : qui, a = Math.atan2(P.x + P.tz * l - x, z - P.z + P.tx * l), e = Math.atan2(Math.sin(a - rotta), Math.cos(a - rotta))
    return Math.abs(e) < 1.2 ? a : null
  }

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
    const o = new THREE.Group(), lista = [], dipinti = []; this.passoBravo(g)
    // dove si va forte le porte si allontanano: fra una e l'altra passano circa quattro secondi, e la curva resta possibile
    for (let s = 38, prima = -1, D; s < g.lunga - 25; s += D) {
      const v = Math.max(...g.ritmo.slice(s / 3 | 0, (s / 3 | 0) + 12)); D = Math.min(72, Math.max(g.tipo === 'Gigante' ? 34 : 60, v * 4))
      // si alterna; dove la pista gira la porta sta all'interno, come in gara: all'esterno bisognerebbe curvare al contrario
      const E = this.posto(g, s - 25), U = this.posto(g, s + 25), gira = E.tx * U.tz - E.tz * U.tx, verso = Math.abs(gira) > 0.3 ? -Math.sign(gira) : -prima; prima = verso
      const P = this.posto(g, s), l = verso * Math.min(FUORI[this.livello] ?? 3.4, g.w * 0.17, (PRESA[this.livello] ?? 2) * (D / Math.PI / v) ** 2), x = P.x + P.tz * l, z = P.z - P.tx * l, y = this.altezza(x, z)
      if (!this.libero(x, z)) continue
      const colore = verso > 0 ? '#1160d2' : '#dd231c', forma = (this.pali[colore] ??= formaPorta(colore))
      const porta = new THREE.Group(), dentro = new THREE.Mesh(forma, solido()); dentro.castShadow = true; porta.add(dentro)
      // la porta esterna, più in là: ci si passa in mezzo
      const fuori = new THREE.Mesh(forma, solido()), ox = x + P.tz * verso * 4.5, oz = z - P.tx * verso * 4.5
      fuori.position.set(verso * 4.5, this.altezza(ox, oz) - y, 0); fuori.castShadow = true; porta.add(fuori)
      porta.position.set(x, y - 0.05, z); porta.rotation.y = Math.atan2(P.tx, P.tz); o.add(porta)
      lista.push({ s, l, verso, o: porta })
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

  /** Quel punto è sul tracciato? Serve a tenere libera la pista mentre si corre. */
  sopra(g, x, z) { for (let s = -10; s < g.lunga + 10; s += 7) { const P = this.posto(g, s); if (Math.hypot(x - P.x, z - P.z) < g.w / 2 + 3) return true } return false }

  /** Dove sei lungo la gara: distanza percorsa e scostamento di lato. */
  proietta(g, x, z, da) {
    let meglio = null
    for (let s = Math.max(-8, da - 15); s <= Math.min(g.lunga + 8, da + 45); s += 1.5) { const P = this.posto(g, s), d = Math.hypot(x - P.x, z - P.z); if (!meglio || d < meglio.d) meglio = { d, s, l: (x - P.x) * P.tz - (z - P.z) * P.tx } }
    return meglio
  }

  lascia() {
    this.griglia = null; const A = this.attiva; if (!A) return
    this.scena.remove(A.porte.o); A.porte.o.traverse((m) => m.isMesh && m.material === vernice() && m.geometry.dispose()); A.g.fine.visible = false; for (const g of this.lista) { g.arco.visible = true; g.faro.visible = true }
    this.attiva = null; this.tregua = 6
  }

  /** d: la discesa libera. Restituisce gli eventi di questo istante. */
  passo(dt, d) {
    const out = []; this.tregua = Math.max(0, this.tregua - dt)
    this.aiuto = d.aiuto; const A = this.attiva, C = this.griglia
    if (C) {
      d.v = 0; d.trattieni = true; C.t -= dt; const n = Math.ceil(C.t - 0.3)
      if (n < C.n && n > 0) { C.n = n; out.push({ tipo: 'conta', n }) }
      if (C.t <= 0.3) { d.trattieni = false; d.v = 6; this.griglia = null; out.push(this.parti(C.g, d)) }
      return out
    }
    if (!A) {
      if (this.tregua > 0 || d.caduta) return out
      for (const g of this.lista) {
        const lontano = Math.hypot(d.x - g.a[0], d.z - g.a[1]); if (lontano > 30) continue
        const P = this.posto(g, 0); if (Math.sin(d.rotta) * P.tx - Math.cos(d.rotta) * P.tz < 0.2) continue
        if (lontano > 8) { if (d.v > 9 && Math.abs((d.x - P.x) * P.tz - (d.z - P.z) * P.tx) < 7) d.v = Math.max(9, d.v - 9 * dt); continue } // si parte tutti alla stessa velocità
        out.push(this.parti(g, d))
        break
      }
      return out
    }
    A.t += dt; this.segnaTempo((A.t + A.saltate * 3).toFixed(1).replace('.', ','))
    const P = this.proietta(A.g, d.x, d.z, A.s)
    if (P.d > 55) { this.lascia(); out.push({ tipo: 'annullata' }); return out }
    A.s = Math.max(A.s, P.s); A.l = P.l; A.registro.passo(dt, d, A.s)
    const mio = A.t + A.saltate * 3; A.scarto = A.t > 3 ? mio - A.rif.tempo(A.s) : null
    if (A.parziale < 3 && A.s >= A.g.lunga * A.parziale / 3) out.push({ tipo: 'intermedio', n: A.parziale++, tempo: mio, scarto: A.scarto })
    const L = A.porte.lista
    while (A.i < L.length && A.s >= L[A.i].s) {
      const q = L[A.i++], u = (P.l - q.l) * q.verso, largo = (LARGHE[this.livello] ?? 1.3) + 1.2 * (d.aiuto ?? 0), ok = u > -largo && u < 4.5 + largo // si passa in mezzo ai due pali
      if (ok) A.prese++; else A.saltate++
      q.o.visible = !ok; out.push({ tipo: 'porta', ok })
    }
    if (A.s >= A.g.lunga - 1) {
      const tempo = A.t + A.saltate * 3, m = this.medaglia(A.g, tempo, A.saltate), [oro, argento] = this.soglie(A.g)
      out.push({ tipo: 'arrivo', g: A.g, tempo, prese: A.prese, tot: L.length, medaglia: m, manca: m === 3 ? 0 : Math.max(0, tempo - (m === 2 ? oro : argento)), saltate: A.saltate, rif: A.rif, scarto: tempo - A.rif.t, traccia: A.registro.fine(tempo, d, A.s, A.t) })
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
