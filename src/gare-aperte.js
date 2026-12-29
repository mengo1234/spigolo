// Le gare sparse per Racines: passi sotto l'arco di partenza e parte il cronometro, porte fino all'arrivo.
import * as THREE from 'three'
import { Fantasmi, Registro, Rivale } from './fantasma.js'
import { Cifre, arrivoIntero, bacchetta, dipinto, partenzaIntera, pennellata, riga } from './archi.js'
import { Banco } from './banco.js'
import { PorteGara } from './porte-gara.js'
import { nomePista } from './cartelli.js'
import { recinto } from './recinti.js'
import { scorta } from './scorta.js'
import { partenza } from './partenza.js'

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

/** Tutte le piste orientate in discesa, unendo i pezzi con lo stesso nome che si toccano. `larghi`: la larghezza vera, punto per punto. */
export function discese(piste, quota) {
  const pezzi = piste.map((q) => { const su = quota(...q.p[0]) >= quota(...q.p[q.p.length - 1]); const l = q.l ?? q.p.map(() => q.w); return { punti: su ? [...q.p] : [...q.p].reverse(), larghi: su ? [...l] : [...l].reverse(), w: q.w, c: q.c, nome: q.n || q.r || '' } }).filter((q) => q.punti.length > 1)
  const fine = (q) => q.punti[q.punti.length - 1], usati = new Set(), out = []
  const vicini = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 14
  for (const q of [...pezzi].sort((a, b) => quota(...b.punti[0]) - quota(...a.punti[0]))) {
    if (usati.has(q)) continue
    usati.add(q); const c = { punti: [...q.punti], larghi: [...q.larghi], w: q.w, c: q.c, nome: q.nome }
    for (;;) {
      const dopo = pezzi.filter((r) => !usati.has(r) && vicini(fine(c), r.punti[0])).sort((a, b) => (b.nome === c.nome) - (a.nome === c.nome) || b.w - a.w)[0]
      if (!dopo || passi(c.punti).at(-1) > 1400) break
      usati.add(dopo); c.punti.push(...dopo.punti.slice(1)); c.larghi.push(...dopo.larghi.slice(1)); c.w = Math.min(c.w, dopo.w); c.nome ||= dopo.nome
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
    this.S = scorta(scena); this.vere = new PorteGara(scena, altezza)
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
    if (!partenza.radio()) partenza.conta(0) // passando sotto l'arco già in corsa non si può aspettare: chi sta parlando finisce, e il «Via!» è solo scritto
    const porte = this.porte(g), rif = this.sfidante(g, porte.lista)
    this.attiva = { g, t: 0, s: 0, prese: 0, saltate: 0, i: 0, porte, rif, registro: new Registro(), parziale: 1, scarto: null }
    g.fine.visible = true; for (const r of g.reti) r.visible = true; g.faro.visible = false; const [tx, ty, tz, tg] = g.fine.userData.tabellone; g.fine.add(this.tabellone); this.tabellone.position.set(tx, ty, tz); this.tabellone.rotation.y = tg; this.S.ultimo = null; for (const q of this.lista) if (q !== g) { q.arco.visible = false; q.faro.visible = false }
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

  /** L'arco (o il traliccio, nelle discese), le bandiere, il cancelletto e il baracchino: src/archi.js. */
  partenza(g) {
    const B = this.base(g, 0), { suolo, mezzo } = B, P = B.o.position, discesa = g.tipo === 'Discesa'
    const o = this.S.unico({ x: P.x, y: P.y, z: P.z, giro: B.o.rotation.y, r: 9, tipo: 'archi', suolo, fa: (Q) => partenzaIntera(Q, { mezzo, nome: nomePista({ n: g.nome })[0].replace('Collegamento ', ''), discesa }), piedi: [[-mezzo, 0, 1], [mezzo, 0, 1], [mezzo + 3.6, 1.2, 1.7], [-mezzo - 1.35, 1.35, 0.7]] })
    // la corsia: due righe a tratti che portano sotto l'arco, e la linea di partenza
    const D = [riga(suolo, [[-mezzo + 0.9, 0.95], [mezzo - 0.9, 0.95]], 0.30, '#b3121a')]
    for (const l of [-1, 1]) for (let z = -13; z < -1; z += 2.4) D.push(riga(suolo, [[l * (mezzo - 0.75), z], [l * (mezzo - 0.75), z + 1.4]], 0.26, l < 0 ? '#b3121a' : '#1240b0'))
    o.add(dipinto(D)); this.bacchette(g, o, suolo); return o
  }
  /** Le due bacchette del cancelletto: si aprono quando ci passi, e tornano giù dondolando. */
  bacchette(g, o, suolo) {
    this.forma ??= (() => { const B = new Banco(2); bacchetta(B); return B.maglia() })()
    g.aste = [-1, 1].map((l) => { const m = l < 0 ? this.forma.clone() : this.forma.clone(); m.position.set(l * 0.45, suolo(l * 0.45, 0.46) + 0.5, 0.46); m.rotation.y = l < 0 ? 0 : Math.PI; m.userData.senzaPiede = true; o.add(m); return m }); g.apre = { a: 0, w: 0 }
  }
  muoviBacchette(dt, d) {
    for (const g of this.lista) {
      const q = g.apre, P = g.arco.position, l = Math.abs(d.x - P.x) + Math.abs(d.z - P.z); for (const m of g.aste) m.visible = l < 70; if (l > 70) continue
      if (l < 1.6 && !d.caduta) q.w = Math.max(q.w, 11); if (!q.w && !q.a) continue
      q.w += (-46 * q.a - 5 * q.w) * dt; q.a = Math.min(1.5, q.a + q.w * dt); if (Math.abs(q.a) + Math.abs(q.w) < 0.01) q.a = q.w = 0; g.aste[0].rotation.y = -q.a; g.aste[1].rotation.y = Math.PI + q.a
    }
  }

  /** Arco d'arrivo, tabellone dei tempi, podio, materassi e transenne; attorno, le reti della zona d'arrivo. */
  arrivo(g) {
    const B = this.base(g, g.lunga), { suolo, mezzo, mondo } = B, P = B.o.position, discesa = g.tipo === 'Discesa', tab = [-(mezzo + 3.6), 3.2, 0.38]
    const o = this.S.unico({ x: P.x, y: P.y, z: P.z, giro: B.o.rotation.y, r: 24, tipo: 'archi', suolo, acceso: false, fa: (Q) => arrivoIntero(Q, { mezzo, discesa }), piedi: [[-mezzo, 0, 1], [mezzo, 0, 1], [tab[0], tab[1], 1.7], [mezzo + 4.4, 9.5, 2], ...[[-mezzo - 1.5, 5.6], [-mezzo - 2.1, 7.6], [-mezzo - 2.6, 9.6], [-mezzo - 2.5, 11.6], [-mezzo - 2.4, 13.6], [-mezzo - 2.4, 15.4], [mezzo + 1.9, 2.4], [mezzo + 2.5, 4.3], [mezzo + 2.6, 6.0]].map(([a, b]) => [a, b, 1.05])] })
    // il traguardo: linea rossa e scacchi spruzzati, poi le due righe blu che invitano a frenare
    const D = [riga(suolo, [[-mezzo + 0.8, -0.55], [mezzo - 0.8, -0.55]], 0.32, '#b3121a')], n = Math.floor((mezzo - 0.8) * 2 / 0.6)
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) { const x = -n * 0.3 + i * 0.6, z = -0.2 + j * 0.6; D.push(pennellata(suolo, [[x - 0.03, z - 0.05], [x - 0.03, z + 0.3], [x - 0.03, z + 0.65]], [[x + 0.63, z - 0.05], [x + 0.63, z + 0.3], [x + 0.63, z + 0.65]], '#18202c', 0.86)) }
    for (const l of [-1, 1]) { D.push(riga(suolo, [[l * (mezzo - 0.75), -14], [l * (mezzo - 0.75), -1]], 0.3, l < 0 ? '#b3121a' : '#1240b0')); D.push(riga(suolo, [[l * (mezzo - 0.4), 2], [l * (mezzo + 0.6), 9], [l * (mezzo + 0.2), 16], [l * 2, 21]], 0.26, '#1240b0')) }
    o.add(dipinto(D)); const y = suolo(tab[0], tab[1]), c = Math.cos(tab[2]), s = Math.sin(tab[2]); o.userData.tabellone = [tab[0] - 0.152 * s, y + 2.11, tab[1] - 0.152 * c, tab[2]]
    // più a monte le reti a doppia fila che stringono verso il traguardo
    for (const l of [-1, 1]) { const r = recinto([[l * (mezzo + 4.5), -20], [l * (mezzo + 3), -12], [l * (mezzo + 2.2), -4]].map(([x, z]) => mondo(x, z)), { alto: 1.7, altezza: this.altezza, scena: this.scena }); (g.reti ??= []).push(r); r.visible = false }
    return o
  }

  /** Il tabellone luminoso accanto al traguardo: uno solo, si sposta sulla gara in corso; le cifre cambiano senza ridisegnare niente. */
  creaTabellone() { const C = new Cifre(6, 2.8, 0.8); this.tabellone = C.o; this.segnaTempo = (testo) => C.scrivi(testo) }

  porte(g) {
    const o = new THREE.Group(), lista = [], dipinti = []; this.passoBravo(g)
    // dove si va forte le porte si allontanano: fra una e l'altra passano circa quattro secondi, e la curva resta possibile
    for (let s = 38, prima = -1, D; s < g.lunga - 25; s += D) {
      const v = Math.max(...g.ritmo.slice(s / 3 | 0, (s / 3 | 0) + 12)); D = Math.min(72, Math.max(g.tipo === 'Gigante' ? 34 : 60, v * 4))
      // si alterna; dove la pista gira la porta sta all'interno, come in gara: all'esterno bisognerebbe curvare al contrario
      const E = this.posto(g, s - 25), U = this.posto(g, s + 25), gira = E.tx * U.tz - E.tz * U.tx, verso = Math.abs(gira) > 0.3 ? -Math.sign(gira) : -prima; prima = verso
      const P = this.posto(g, s), l = verso * Math.min(FUORI[this.livello] ?? 3.4, g.w * 0.17, (PRESA[this.livello] ?? 2) * (D / Math.PI / v) ** 2), x = P.x + P.tz * l, z = P.z - P.tx * l, y = this.altezza(x, z)
      if (!this.libero(x, z)) continue
      const colore = verso > 0 ? '#1746a8' : '#b0201a', giro = Math.atan2(P.tx, P.tz), porta = new THREE.Object3D(); porta.position.set(x, y - 0.05, z); porta.rotation.y = giro
      // la porta interna e quella esterna, più in là: ci si passa in mezzo
      lista.push({ s, l, verso, o: porta, teli: [this.vere.pianta(x, z, giro, colore), this.vere.pianta(x + P.tz * verso * 4.5, z - P.tx * verso * 4.5, giro, colore)] })
      // il colorante che segna la curva, si vede da lontano; e quello spruzzato ai piedi dei pali
      const M = (lx, lz) => [x + P.tz * lx + P.tx * lz, z - P.tx * lx + P.tz * lz], sin = [], des = []
      for (let i = 0; i <= 10; i++) { const t = i / 10, lz = -2 + 4.2 * t, lx = -verso * (1.35 - 0.55 * Math.sin(Math.PI * t)), w = 0.10 + 0.10 * Math.sin(Math.PI * t); sin.push(M(lx - w, lz)); des.push(M(lx + w, lz)) }
      dipinti.push(pennellata(this.altezza, sin, des, colore)); for (const k of [0, verso * 4.5]) dipinti.push(riga(this.altezza, [M(k - 0.95, 0), M(k + 0.95, 0)], 0.42, colore, 0.55))
    }
    if (dipinti.length) o.add(dipinto(dipinti)); this.S.ultimo = null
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
    this.scena.remove(A.porte.o); A.porte.o.traverse((m) => m.isMesh && m.geometry.dispose()); this.vere.togli(); A.g.fine.visible = false; for (const r of A.g.reti) r.visible = false; for (const g of this.lista) { g.arco.visible = true; g.faro.visible = true }
    this.attiva = null; this.tregua = 6
  }

  /** d: la discesa libera. Restituisce gli eventi di questo istante. */
  passo(dt, d) {
    const out = []; this.tregua = Math.max(0, this.tregua - dt); this.muoviBacchette(dt, d); this.vere.passo(dt, d)
    this.aiuto = d.aiuto; const A = this.attiva, C = this.griglia
    if (C) {
      d.v = 0; d.trattieni = true; if (C.n > 3 && partenza.aspetta(dt)) return out /* prima finisce chi parla alla radio */; C.t -= dt; const n = Math.ceil(C.t - 0.3)
      if (n < C.n && n > 0) { C.n = n; partenza.conta(n); out.push({ tipo: 'conta', n }) }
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

/** La colonna di luce sopra le partenze, che sfuma verso il cielo. */
function luceFaro() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,110,0,0)'); g.addColorStop(0.65, 'rgba(255,106,0,.3)'); g.addColorStop(0.93, 'rgba(255,120,0,.55)'); g.addColorStop(1, 'rgba(255,120,0,0)')
  x.fillStyle = g; x.fillRect(0, 0, 4, 128)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
  m.onBeforeCompile = (s) => { // piena in mezzo e niente sui bordi: un fascio, non un tubo di plastica
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLato;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec3 n=normalize(mat3(modelMatrix)*normal), v=cameraPosition-(modelMatrix*vec4(position,1.)).xyz; vLato=vec2(dot(n.xz,v.xz),dot(vec2(-n.z,n.x),v.xz)); }')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLato;').replace('#include <map_fragment>', '#include <map_fragment>\n{ float k=abs(vLato.x)/max(.001,length(vLato)); diffuseColor.a*=k*k*1.25; }')
  }; m.customProgramCacheKey = () => 'faro'; return m
}
