// Ogni posto ha il suo suono: cresta, bosco, conca, paese, stazione, dentro il rifugio. Si guarda che cosa c'è attorno (chiome, rilievo, case),
// una direzione per volta, e da lì escono il fondo, i segni che ci abitano (cince, picchio, neve dai rami, campane) e l'eco (src/eco.js).
// I suoni li fa strumenti/incidi-luoghi.py. Nei momenti forti il fondo si ritira: in volo, dopo una caduta.
import { VENTO } from './vento.js'
import { formati } from './incisioni.js'
import { Eco, aBlocchi } from './eco.js'
import tagli from './luoghi-tagli.json' with { type: 'json' }
const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a)); return t * t * (3 - 2 * t) }, tra = (a, b) => a + (b - a) * Math.random(), uno = (L) => L[Math.random() * L.length | 0]
const VERSI = Array.from({ length: 8 }, (_, k) => [Math.sin(k * Math.PI / 4), Math.cos(k * Math.PI / 4)]), CAMPANILE = [516, -1424]
const NOMI = ['cresta', 'bosco', 'conca', 'paese'], FORZA = { cresta: 0.42, bosco: 0.42, conca: 0.4, paese: 0.46, stube: 0.5, stazione: 0.55 }
// chi si sente dove: [segno, volume, ogni quanti secondi (da, a), metri (da, a), quando]
const giorno = (q) => !q.notte && q.vento < 0.75, sempre = () => true
const ABITANTI = {
  bosco: [['cincia', 0.17, 9, 24, 12, 45, giorno], ['ciuffolotto', 0.13, 22, 60, 15, 50, giorno], ['picchio', 0.34, 30, 80, 30, 90, giorno], ['ramo', 0.24, 14, 45, 6, 30, sempre], ['scarico', 0.42, 20, 55, 7, 28, sempre], ['civetta', 0.2, 14, 40, 30, 90, (q) => q.notte]],
  cresta: [['telo', 0.24, 9, 26, 8, 25, (q) => q.vento > 0.25], ['gracchio', 0.24, 16, 50, 20, 80, giorno], ['cavo', 0.12, 25, 70, 25, 70, (q) => q.vento > 0.35 && q.fune < 60]],
  conca: [['corvo', 0.42, 16, 48, 60, 160, giorno], ['scarico', 0.2, 30, 80, 25, 60, sempre], ['gracchio', 0.16, 35, 90, 60, 140, giorno]],
  paese: [['cane', 0.3, 25, 70, 60, 160, sempre], ['cincia', 0.09, 18, 45, 15, 40, giorno]],
}

/** Una traccia che gira in tondo, caricata quando serve e lasciata andare quando non serve più. */
class Letto {
  constructor(L, nome) { Object.assign(this, { L, nome, x: 0, buf: null, chiesto: false, zitto: 0 }) }
  vai(x, k = 0.8, lato = 0, taglio = 12000) {
    const { L } = this, c = L.c, t = c.currentTime
    if (x < 0.004) { if (!this.s) return; if (this.x) { this.x = 0; this.g.gain.setTargetAtTime(0, t, k); this.zitto = t + 4 * k + 6 } else if (t > this.zitto) { this.s.stop(); for (const n of [this.s, this.f, this.g, this.p]) n.disconnect(); this.s = null; if (L.memoria > 3) { this.buf = null; this.chiesto = false; L.memoria-- } } return }
    if (!this.buf) { if (!this.chiesto) { this.chiesto = true; L.apri(this.nome, 2).then((b) => { this.buf = b; if (b) L.memoria++; else this.riprova = c.currentTime + 30 }) } else if (this.riprova && t > this.riprova) { this.riprova = 0; this.chiesto = false } return }
    if (!this.s) {
      this.s = c.createBufferSource(); this.f = aBlocchi(c.createBiquadFilter()); this.g = c.createGain(); this.p = c.createStereoPanner(); const giro = tagli.giri[this.nome]; this.s.buffer = this.buf; this.s.loop = true; this.s.loopStart = tagli.testa; this.s.loopEnd = tagli.testa + giro
      this.f.type = 'lowpass'; this.f.frequency.value = this.hz = taglio; this.g.gain.value = 0; this.p.pan.value = this.lato = lato; this.s.connect(this.f).connect(this.g).connect(this.p).connect(this.nome === 'stube' ? L.s.g : L.s.letti); this.s.start(t, tagli.testa + Math.random() * giro)
    }
    if (Math.abs(x - this.x) > 0.04 * Math.max(this.x, 0.01)) { this.x = x; this.g.gain.setTargetAtTime(x, t, k) }
    if (Math.abs(lato - this.lato) > 0.03) { this.lato = lato; this.p.pan.setTargetAtTime(lato, t, 0.15) }
    if (Math.abs(taglio - this.hz) > 0.06 * this.hz) { this.hz = taglio; this.f.frequency.setTargetAtTime(taglio, t, 0.3) }
  }
}

export class Luoghi {
  constructor(suono, base = './voci/') {
    Object.assign(this, { s: suono, base, letti: {}, memoria: 0, t: 0, dopo: 0, k: 0, x: 1e9, z: 1e9, dentro: 0, pesi: { cresta: 0, bosco: 0, conca: 0, paese: 0 }, fune: 1e9, attese: {}, passati: new Map() })
    this.fitto = new Float32Array(8); this.giu = new Float32Array(8); this.monte = new Float32Array(8); this.muro = new Float32Array(8).fill(99); this.casa = new Uint8Array(8)
  }
  async apri(nome, canali) {
    this.lettore ??= {}; this.lettore[canali] ??= globalThis.OfflineAudioContext ? new OfflineAudioContext(canali, 1, 24000) : this.c
    for (const est of formati()) try { const r = await fetch(`${this.base}luoghi26-${nome}.${est}`); if (r.ok) return await this.lettore[canali].decodeAudioData(await r.arrayBuffer()) } catch { /* si prova l'altro formato */ }
    return null
  }
  collega() {
    const c = this.s?.c; if (!c || c.state !== 'running' || !this.s.letti) return false; if (this.c === c) return true
    this.c = c; this.letti = Object.fromEntries([...NOMI, 'stube', 'stazione'].map((n) => [n, new Letto(this, n)])); this.eco = new Eco(c, this.s.g, this.s.sotto); this.apri('segni', 1).then((b) => { this.segni = b }); return true
  }

  // ───────── Che cosa c'è attorno
  /** Una delle otto direzioni: chiome, rilievo a 90 e 180 metri, e la prima parete entro 40. */
  sonda(M, x, z, k) {
    const [a, b] = VERSI[k], h = M.grezza(x, z), h9 = M.grezza(x + a * 90, z + b * 90), h18 = M.grezza(x + a * 180, z + b * 180)
    this.fitto[k] = (Math.max(0, M.coperto(x + a * 12, z + b * 12)) + Math.max(0, M.coperto(x + a * 32, z + b * 32))) / 2; this.giu[k] = h - (h9 + h18) / 2; this.monte[k] = Math.max((h9 - h) / 90, (h18 - h) / 180)
    let r = 99, casa = 0; if (M.paese?.occupato) for (const q of [4, 8, 12, 17, 23, 30, 40]) if (M.paese.occupato(x + a * q, z + b * q)) { r = q; casa = 1; break }
    const tondo = (px, pz, R) => { const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz); if (d > 50 || d < 1) return; const l = dx * a + dz * b; if (l > 0 && Math.abs(dx * b - dz * a) < R) { const q = Math.max(2, l - R); if (q < r) { r = q; casa = 1 } } }
    for (const c of M.case ?? []) tondo(c.p[0], c.p[1], 8); for (const i of M.impianti ?? []) { tondo(i.valle[0], i.valle[1], 6); tondo(i.monte[0], i.monte[1], 6) }
    this.muro[k] = r; this.casa[k] = casa && r <= 32 ? 1 : 0
  }
  media(v) { let s = 0; for (const x of v) s += x; return s / v.length }
  guarda(M, x, z, passati) {
    const salto = Math.hypot(x - this.x, z - this.z) > 45; this.x = x; this.z = z
    if (salto) for (let k = 0; k < 8; k++) this.sonda(M, x, z, k); else { this.k = (this.k + 1) & 7; this.sonda(M, x, z, this.k) }
    const cop = this.media(this.fitto), giu = this.media(this.giu), P = this.pesi, k = salto ? 1 : 1 - Math.exp(-passati / 1.6), verso = (n, v) => { P[n] += (v - P[n]) * k; if (P[n] < 0.004) P[n] = 0 }
    const paese = Math.max(liscio(0.1, 0.42, this.media(this.casa)) * (1 - liscio(500, 900, z + 1424)), 0.7 * (1 - liscio(90, 260, Math.hypot(x - CAMPANILE[0], z - CAMPANILE[1])))), bosco = liscio(0.16, 0.5, cop) * (1 - 0.8 * paese), apre = (1 - 0.85 * bosco) * (1 - paese)
    verso('paese', paese); verso('bosco', bosco); verso('cresta', (0.12 + 0.88 * liscio(0, 24, giu)) * apre); verso('conca', liscio(-2, 20, -giu) * apre); return salto
  }
  /** Dalle pareti all'eco. Dentro il rifugio è una stanza di legno, sempre la stessa. */
  risponde(salto) {
    if (this.dentro) return this.eco.posto({ vicini: [{ m: 1.7, forza: 0.17, lato: -0.6 }, { m: 2.6, forza: 0.14, lato: 0.7 }, { m: 3.6, forza: 0.1, lato: 0.2 }, { m: 5, forza: 0.07, lato: -0.3 }], coda: 0.2, lunga: 0.42, scuro: 3600 }, true)
    // il tunnel di ghiaccio: pareti lisce a pochi passi, chiare e fitte; la coda è lunga quanto il tubo, non di più
    if (this.tunnel) return this.eco.posto({ vicini: [{ m: 2.4, forza: 0.3, lato: -0.7, scuro: 7200 }, { m: 3.1, forza: 0.27, lato: 0.7, scuro: 6800 }, { m: 5.3, forza: 0.19, lato: -0.3, scuro: 5600 }, { m: 8.7, forza: 0.13, lato: 0.4, scuro: 4600 }], lontani: [{ m: 24, forza: 0.09, lato: 0 }], coda: 0.3, lunga: 0.85, scuro: 5200 }, salto)
    const P = this.pesi, V = [], destra = this.destra, lato = (k) => destra ? limita(VERSI[k][0] * destra[0] + VERSI[k][1] * destra[1], -0.9, 0.9) : 0
    for (let k = 0; k < 8; k++) if (this.muro[k] < 45) V.push({ m: this.muro[k], forza: 0.34 / (1 + this.muro[k] / 9), lato: lato(k), scuro: 5200 - 60 * this.muro[k] }) // una facciata intera restituisce quasi tutto
    V.sort((a, b) => a.m - b.m); V.length = Math.min(V.length, 4)
    if (V.length < 4 && P.bosco > 0.05) for (let i = 0, k = this.k; V.length < 4; i++) { const q = (k + i * 3) & 7; V.push({ m: 7 + 6 * i + 5 * (1 - this.fitto[q]), forza: 0.1 * P.bosco * this.fitto[q], lato: lato(q), scuro: 2600 }) } // i tronchi: tanti riflessi piccoli
    // i versanti: rispondono solo se salgono, e di più dove non c'è bosco a mangiarsi il suono
    const L = [...this.monte].map((e, k) => ({ m: e > 0.55 ? 95 : 180, forza: 0.12 * liscio(0.22, 0.75, e) * (1 - 0.8 * this.fitto[k]) * (1 - 0.7 * P.bosco), lato: lato(k) })).sort((a, b) => b.forza - a.forza).slice(0, 2); if (L[1]) L[1].m *= 1.37
    this.eco.posto({ vicini: V, lontani: L, coda: 0.16 * P.bosco + 0.14 * P.paese + 0.05 * P.conca, lunga: 0.22 + 0.35 * P.paese + 0.3 * P.conca + 0.1 * P.bosco, scuro: 1500 + 2200 * P.paese }, salto)
  }

  // ───────── I segni
  /** Un segno da un punto attorno: più lontano, più piano e più scuro. dove: [x, z] nel mondo, o niente per un posto a caso. */
  segno(nome, volume, metri, { lato = tra(-0.9, 0.9), quando = 0, asciutto = false } = {}) {
    if (!this.segni) return 0; const c = this.c, [da, dura] = uno(tagli.segni[nome]), t = c.currentTime + quando, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner()
    s.buffer = this.segni; s.playbackRate.value = asciutto ? 1 : tra(0.96, 1.04); f.type = 'lowpass'; f.frequency.value = asciutto ? 11000 : 900 + 10000 * Math.exp(-metri / 90); g.gain.value = volume / (1 + metri / 30); p.pan.value = lato
    s.connect(f).connect(g).connect(p).connect(asciutto ? this.s.g : this.s.letti); s.start(t, da, dura); s.onended = () => { for (const n of [s, f, g, p]) n.disconnect() }; return dura
  }
  abita(q, v) {
    let chi = null, peso = 0.25; for (const n of NOMI) if (this.pesi[n] > peso) { peso = this.pesi[n]; chi = n }
    if (!chi || this.t < (this.quiete ?? 0)) return
    for (const [nome, vol, a, z, da, al, quando] of ABITANTI[chi]) {
      const id = chi + nome, poi = this.attese[id] ??= this.t + tra(0.25, 1) * a; if (this.t < poi) continue
      this.attese[id] = this.t + tra(a, z) * (1 + v / 9); if (!quando(q) || v > 15) continue
      const dura = this.segno(nome, vol * peso, tra(da, al)); this.quiete = this.t + dura * 0.6 + tra(0.6, 2.2); return // uno per volta: il silenzio fra l'uno e l'altro fa parte del posto
    }
  }
  /** Il campanile batte le ore del gioco. */
  campane(M, x, z) {
    const o = M.cielo?.ora?.(); if (!Number.isFinite(o)) return; const h = Math.floor(o), prima = this.ora; this.ora = h; if (prima === undefined || h === prima || (h - prima + 24) % 24 > 1 || this.t < (this.rintocchi ?? 0)) return
    const d = Math.hypot(x - CAMPANILE[0], z - CAMPANILE[1]); if (d > 1500) return; this.rintocchi = this.t + 90; const lato = this.verso(CAMPANILE[0], CAMPANILE[1]), n = h % 12 || 12
    for (let i = 0; i < n; i++) this.segno('campana', 0.9, d * 0.45, { lato, quando: d / 343 + i * 2.1 })
  }
  verso(x, z) { const D = this.destra; if (!D) return 0; const dx = x - this.x, dz = z - this.z; return limita((dx * D[0] + dz * D[1]) / Math.max(4, Math.hypot(dx, dz)), -0.85, 0.85) }
  /** Un tronco che ti passa accanto: l'aria si chiude e si riapre, dalla sua parte. */
  tronchi(M, d, v) {
    const f = v > 7 && !d.aria && this.media(this.fitto) > 0.08 ? M.foreste?.get(M.casella?.(d.x, d.z)) : null; if (!f) return; const a = d.moto ?? d.corsa ?? d.rotta ?? 0, vx = Math.sin(a), vz = -Math.cos(a), avanti = v * 0.34
    for (let i = 0; i < f.length; i += 5) {
      const dx = f[i] - d.x; if (dx > 12 || dx < -12) continue; const dz = f[i + 2] - d.z; if (dz > 12 || dz < -12) continue; const l = dx * vx + dz * vz, o = dx * -vz + dz * vx; if (l < 0 || l > avanti || Math.abs(o) > 4.5) continue
      const id = f[i] * 7919 + f[i + 2]; if (this.passati.get(id) > this.t) continue; this.passati.set(id, this.t + 3); if (this.passati.size > 60) for (const [k, t] of this.passati) if (t < this.t) this.passati.delete(k)
      if (this.t < (this.fruscio ?? 0)) return; this.fruscio = this.t + 0.09
      const c = this.c, t = c.currentTime + l / v, k = limita(v / 22) ** 1.6 / (1 + Math.abs(o) / 1.6), s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(), w = 0.05 + 0.5 / v
      s.buffer = this.s.buf; F.type = 'bandpass'; F.Q.value = 0.7; F.frequency.setValueAtTime(700 + 40 * v, t - w); F.frequency.exponentialRampToValueAtTime(330, t + 2 * w); g.gain.setValueAtTime(0.0001, Math.max(c.currentTime, t - w)); g.gain.linearRampToValueAtTime(0.5 * k, t); g.gain.exponentialRampToValueAtTime(0.001, t + 2 * w); p.pan.value = limita(o / 2.2, -0.9, 0.9)
      s.connect(F).connect(g).connect(p).connect(this.s.g); s.start(Math.max(c.currentTime, t - w), Math.random() * 2); s.stop(t + 2 * w + 0.03); s.onended = () => { for (const n of [s, F, g, p]) n.disconnect() }; return
    }
  }

  // ───────── La porta
  porta(dentro) {
    if (!this.collega()) return; const d = this.S?.d; if (dentro) { this.dentro = 1; this.soglia = d && [d.x, d.z]; this.segno('porta_apre', 0.62, 0, { asciutto: true, lato: -0.25 }); this.segno('porta_chiude', 0.7, 0, { asciutto: true, lato: 0.2, quando: 1.25 }); this.s.chiudi?.(1, 1.55) }
    else if (this.dentro) { this.dentro = 0; this.x = 1e9; this.segno('porta_apre', 0.5, 0, { asciutto: true, lato: 0.2 }); this.segno('porta_chiude', 0.45, 3, { asciutto: true, lato: 0, quando: 1.5 }); this.s.chiudi?.(0, 0.3) }
  }
  ascolta(vivo) {
    const via = [vivo.su('rifugio', ({ dentro }) => this.porta(!!dentro)), vivo.su('tunnel', (d) => { if (d.stato === 'dentro') this.tunnel = { x: d.x, z: d.z, crepa: this.t + tra(2, 5) }; else if (d.stato === 'fuori') this.tunnel = null })]
    return () => { for (const f of via) f() }
  }

  /** A ogni fotogramma, da voce.intorno; pensa dieci volte al secondo. */
  passo(S, camera, dt) {
    this.t += dt; this.S = S; const d = S?.d; if (!d || !this.collega()) return
    // il fiato trattenuto: in volo e dopo una botta il mondo si ferma, e torna piano
    const C = d.caduta, vuole = d.aria > 0.3 ? 1 : C && (C.t ?? 0) > 0.35 && (C.t ?? 0) < 2 ? 0.9 : 0; if (vuole !== this.trattiene || this.s.sospesi) { this.trattiene = vuole; this.s.trattieni(vuole) }
    this.s.posto = this; this.fresca = d.aria ? this.fresca ?? 0 : (this.fresca ?? 0) * 0.98 + 0.02 * limita(d.fresca ?? 0, 0, 1) // chi spara chiede da qui dove siamo (src/armi-suoni.js)
    if (this.t < this.dopo) return; const passati = Math.min(1, this.t - (this.ultimo ?? this.t)); this.ultimo = this.t; this.dopo = this.t + 0.1
    const M = S.giro && S.R?.mondo; if (!M?.grezza || !M.coperto) { for (const L of Object.values(this.letti)) L.vai(0); this.eco.posto({}); return }
    const e = camera?.matrixWorld?.elements, l = e && Math.hypot(e[0], e[2]); this.destra = l ? [e[0] / l, e[2] / l] : null
    if (this.dentro && this.soglia && Math.hypot(d.x - this.soglia[0], d.z - this.soglia[1]) > 9) this.porta(false) // portato via dalla cartina
    const salto = this.guarda(M, d.x, d.z, passati), P = this.pesi, sale = S.giro.salita, mezzo = S.giro.mezzo, v = sale ? 0 : mezzo ? Math.abs(mezzo.q?.f?.v ?? 0) : d.v ?? 0, fuori = 1 - this.dentro, cabina = sale?.imp?.tipo === 'cabinovia' ? 1 : 0, tira = limita(0.55 * VENTO.brezza + 0.8 * VENTO.qui, 0, 1.2)
    // correndo l'aria nelle orecchie copre il posto: lo si lascia sotto, senza spegnerlo
    const lascia = fuori * (1 - 0.45 * liscio(5, 20, v)) * (mezzo ? 0.5 : 1) * (this.tunnel ? 0.22 : 1), aria = { cresta: 0.4 + 0.75 * tira, bosco: 0.6 + 0.6 * tira, conca: 1, paese: 1 - 0.6 * limita((M.festa?.forza ?? 0) * 3) }, taglio = cabina ? 620 : 12000
    for (const n of NOMI) this.letti[n].vai(FORZA[n] * P[n] * aria[n] * lascia * (cabina ? 0.7 : 1), salto ? 0.25 : 0.9, 0, taglio)
    // da fuori la gente del rifugio si sente attraverso il muro: bassa, sorda, dalla parte della casa
    let casa = 1e9, H = null; if (!this.dentro) for (const h of M.case ?? []) { const r = Math.hypot(h.p[0] - d.x, h.p[1] - d.z); if (r < casa) { casa = r; H = h.p } }
    this.letti.stube.vai(this.dentro ? FORZA.stube : casa < 45 && !sale ? 0.26 * lascia * (1 - liscio(12, 45, casa)) : 0, this.dentro ? 0.35 : 0.2, H && casa < 45 ? this.verso(H[0], H[1]) * liscio(3, 12, casa) : 0, this.dentro ? 12000 : 650)
    let D = 1e9, q = null; this.fune = 1e9; for (const i of M.impianti ?? []) { for (const p of [i.valle, i.monte]) { const r = Math.hypot(p[0] - d.x, p[1] - d.z); if (r < D) { D = r; q = p } } const a = d.x - i.valle[0], b = d.z - i.valle[1], s = a * i.ux + b * i.uz; if (s > 0 && s < i.L) this.fune = Math.min(this.fune, Math.abs(a * i.uz - b * i.ux)) }
    this.letti.stazione.vai(D < 110 ? FORZA.stazione * lascia * (1 - liscio(50, 110, D)) / (1 + D / 11) : 0, 0.3, q ? this.verso(q[0], q[1]) * liscio(3, 12, D) : 0, cabina ? 700 : 900 + 9000 * Math.exp(-D / 35))
    this.risponde(salto); if (this.dentro) return
    if (this.tunnel) { const T = this.tunnel; if (Math.hypot(d.x - T.x, d.z - T.z) > 90) this.tunnel = null; else { if (this.t > T.crepa) { T.crepa = this.t + tra(4, 13); this.scricchiola?.(d) } return } } // là sotto niente uccelli né campane: solo il ghiaccio che lavora
    const o = M.cielo?.ora?.(), Q = { notte: Number.isFinite(o) && (o < 6.6 || o > 18.3), vento: tira, fune: this.fune }; this.abita(Q, v); this.campane(M, d.x, d.z); if (!sale && !mezzo) this.tronchi(M, d, v)
  }
  /** Per le prove: che posto è, adesso. */
  stato() { const t = (x) => +x.toFixed(2); return { ...Object.fromEntries(NOMI.map((n) => [n, t(this.pesi[n])])), dentro: this.dentro, giu: t(this.media(this.giu)), fitto: t(this.media(this.fitto)), muro: t(Math.min(...this.muro)), suona: Object.entries(this.letti).filter(([, L]) => L.x).map(([n, L]) => n + ' ' + L.x.toFixed(2)) } }
}
