// Le gare sparse per Racines: passi sotto l'arco di partenza e parte il cronometro, porte fino all'arrivo.
import * as THREE from 'three'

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

function cartello(testo, fondo) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 112; const x = c.getContext('2d')
  x.fillStyle = fondo; x.fillRect(0, 0, 512, 112); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(6, 6, 500, 100)
  x.fillStyle = '#fff'; x.font = '700 60px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, 256, 60, 480)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return new THREE.MeshBasicMaterial({ map: t, side: THREE.FrontSide })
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
    const palo = new THREE.CylinderGeometry(0.07, 0.07, 1, 8).translate(0, 0.5, 0), ferro = new THREE.MeshStandardMaterial({ color: 0xd8dde4, roughness: 0.4, metalness: 0.6 })
    this.geo = { palo, ferro, telo: new THREE.PlaneGeometry(1.15, 0.6), porta: new THREE.CylinderGeometry(0.028, 0.028, 1.5, 6).translate(0, 0.75, 0), rosso: new THREE.MeshStandardMaterial({ color: 0xd3231f, roughness: 0.6, side: THREE.DoubleSide }), blu: new THREE.MeshStandardMaterial({ color: 0x1160c2, roughness: 0.6, side: THREE.DoubleSide }) }
    for (const g of scelte) {
      g.arco = this.arco(g, 0, `GARA · ${g.nome}`, '#b3161c'); g.fine = this.arco(g, g.lunga, 'ARRIVO', '#0b2a52'); g.fine.visible = false
      const faro = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 46, 10, 1, true).translate(0, 29, 0), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }))
      faro.position.copy(g.arco.position); scena.add(faro); g.faro = faro
    }
  }

  /** Un punto della gara con la sua direzione. */
  posto(g, s) { const q = 12 + s, [x, z] = g.via.p(q), [a, b] = g.via.p(q + 3), [c, e] = g.via.p(q - 3), L = Math.hypot(a - c, b - e) || 1; return { x, z, tx: (a - c) / L, tz: (b - e) / L } }

  arco(g, s, testo, fondo) {
    const P = this.posto(g, s), o = new THREE.Group(), mezzo = Math.min(5.5, g.w * 0.28), y = this.altezza(P.x, P.z)
    for (const l of [-1, 1]) { const p = new THREE.Mesh(this.geo.palo, this.geo.ferro); p.position.set(l * mezzo, this.altezza(P.x + P.tz * l * mezzo, P.z - P.tx * l * mezzo) - y - 0.3, 0); p.scale.y = 5; p.castShadow = true; o.add(p) }
    const t = new THREE.Mesh(new THREE.PlaneGeometry(mezzo * 2 + 0.3, 1.25), cartello(testo, fondo)); t.position.y = 4; t.rotation.y = Math.PI; o.add(t)
    const r = t.clone(); r.rotation.y = 0; o.add(r)
    o.position.set(P.x, y, P.z); o.rotation.y = Math.atan2(P.tx, P.tz); this.scena.add(o)
    return o
  }

  porte(g) {
    const o = new THREE.Group(), lista = []
    for (let s = 38, k = 0; s < g.lunga - 25; s += g.tipo === 'Gigante' ? 36 : 62, k++) {
      const P = this.posto(g, s), l = (k % 2 ? 1 : -1) * Math.min(5, g.w * 0.17), x = P.x + P.tz * l, z = P.z - P.tx * l, y = this.altezza(x, z)
      if (!this.libero(x, z)) continue
      const porta = new THREE.Group()
      for (const q of [-0.6, 0.6]) { const p = new THREE.Mesh(this.geo.porta, k % 2 ? this.geo.blu : this.geo.rosso); p.position.x = q; porta.add(p) }
      const t = new THREE.Mesh(this.geo.telo, k % 2 ? this.geo.blu : this.geo.rosso); t.position.y = 1.15; porta.add(t)
      porta.position.set(x, y - 0.05, z); porta.rotation.y = Math.atan2(P.tx, P.tz); o.add(porta)
      lista.push({ s, l, o: porta })
    }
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
    this.scena.remove(A.porte.o); A.g.fine.visible = false; for (const g of this.lista) { g.arco.visible = true; g.faro.visible = true }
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
        g.fine.visible = true; g.faro.visible = false; for (const q of this.lista) if (q !== g) { q.arco.visible = false; q.faro.visible = false }
        out.push({ tipo: 'via', g })
        break
      }
      return out
    }
    A.t += dt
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
