// Chi vende l'erba vicino ai rifugi: che cosa fa, quando chiama, quando tace e quando se ne va. Solo decisioni: niente grafica, le prove lo giocano da sole.
// Il corpo sta in spacciatori.js e sballo-scena.js. Regole che non si toccano: niente minori vicino, niente scuola sci, tutto fra adulti.
//   const v = new Venditore(chi, { posti, m, caso })   → m è la sua memoria, salvata
//   for (const e of v.passo(dt, mondo)) …              → mondo: { tu: { x, z, v, libero }, pattuglia: { x, z, d, allerta } | null, minori: metri del più vicino }
const limita = (x, a, b) => Math.min(b, Math.max(a, x))

/** Distanze in metri. minori: più vicino di così non si vende e non si fuma. */
export const REGOLE = { minori: 45, addosso: 20, scuola: 60, sente: 26, fischio: 92, vicino: 3.4, cenno: 24, zitto: 60, via: 32, corre: 13, massimo: 3 }

/** Le abitudini. peso: quanto è probabile · da, a: secondi · mani: che gesto fanno · cosa: che cosa ha in mano. Ognuno ci mette le sue (chi.abitudini). */
export const ABITUDINI = {
  tasche: { peso: 5, da: 4, a: 11, gesto: 'tasche' },
  guarda: { peso: 4, da: 3, a: 7, gesto: 'tasche', gira: 1 },
  telefono: { peso: 3, da: 6, a: 15, gesto: 'telefono', cosa: 'telefono' },
  passi: { peso: 3, da: 3, a: 6, gesto: 'tasche', cammina: 1 },
  scalda: { peso: 2.4, da: 3, a: 6, gesto: 'soffiaMani' },
  saltella: { peso: 1.6, da: 2.5, a: 5, gesto: 'tasche', molla: 1 },
  conserte: { peso: 2, da: 5, a: 11, gesto: 'conserte' },
  orologio: { peso: 1, da: 1.8, a: 3, gesto: 'orologio' },
  gratta: { peso: 0.9, da: 1.6, a: 2.8, gesto: 'gratta' },
  neve: { peso: 1.2, da: 2.5, a: 4.5, gesto: 'tasche', calcia: 1 },
  appoggia: { peso: 1.8, da: 7, a: 16, gesto: 'fianchi' },
  saluta: { peso: 1, da: 2, a: 3, gesto: 'saluta', conoscente: 1 },
}

/** Una memoria letta da un salvataggio, anche vecchio o rovinato. */
export function memoria(o) {
  const n = (v, a, b, d) => (Number.isFinite(v) ? limita(v, a, b) : d), q = o && typeof o === 'object' ? o : {}
  return { visto: n(q.visto, 0, 1e6, 0) | 0, comprate: n(q.comprate, 0, 1e6, 0) | 0, no: n(q.no, 0, 99, 0) | 0, stufo: n(q.stufo, 0, 1e6, 0), fiducia: n(q.fiducia, -1, 1, 0), scorta: n(q.scorta, 0, 6, 4) | 0, posto: n(q.posto, 0, 999, 0) | 0, guai: n(q.guai, 0, 99, 0) | 0 }
}
/** Tutto quello che si salva: le canne nello zaino, quella cominciata, la memoria dei venditori. */
export function sano(o) {
  const q = o && typeof o === 'object' ? o : {}, m = {}; for (const [k, v] of Object.entries(q.m && typeof q.m === 'object' ? q.m : {}).slice(0, 8)) m[k] = memoria(v)
  return { canne: limita(Number.isFinite(q.canne) ? q.canne | 0 : 0, 0, REGOLE.massimo), mezza: limita(Number.isFinite(q.mezza) ? q.mezza | 0 : 0, 0, 5), fumate: Math.max(0, Number.isFinite(q.fumate) ? q.fumate | 0 : 0), leggero: q.leggero === true, m }
}

// ───────── dove si mettono: una radura appartata, in vista della pista ma lontana da tutto quello dove passano bambini, famiglie e scuole
/** Metri dal bordo delle piste (ci scendono le famiglie e la scuola), dai rifugi (tavoli, terrazze) e dalle stazioni. */
export const LONTANO = { piste: 63, case: 82, stazioni: 75, sentieri: 50, vie: 38, massimo: 390 }
/** I posti buoni, trovati una volta per tutte da `defilato` (node prove/sballo-posti.mjs tabella): rifugio → x, z, verso, e da dove si arriva. In paese no: ci sono bambini per strada. */
export const POSTI = {
  'Flecknerhütte': [-1413.48, 1059.48, -1.75, -1503.1, 1075.28],
  'Enzianhütte': [-361.48, 1377.35, 0.87, -303.26, 1328.5],
  'Kalcheralm': [1463.93, 307.89, -2.27, 1387.32, 372.17],
  'Wasserfaller Alm': [-689.16, 473.81, 2.79, -646.75, 590.33],
  'Saxnerhütte': [-900.37, 394.85, -2.44, -962.72, 469.16],
  'Bergrestaurant Rinneralm': [61.69, 294.88, 2.62, 113.19, 384.08],
  'Midls Kostn': [-308.12, -1080.4, 2.44, -263.12, -1026.77],
  'Waldhütte': [93.76, 282.27, 2.79, 122.83, 362.14],
}
const SEG = new WeakMap(), tratti = (P) => { let L = SEG.get(P); if (!L) { L = [...new Set([...P.celle.values()].flat())]; SEG.set(P, L) } return L }
/** Metri dal bordo della pista più vicina, senza limite di distanza (Piste.vicina oltre una sessantina di metri non cerca più). */
export function dallePiste(piste, x, z, L = tratti(piste)) { let m = 1e9; for (const s of L) { const dx = x - s.ax, dz = z - s.az, t = Math.min(s.L, Math.max(0, dx * s.tx + dz * s.tz)), d = Math.hypot(dx - s.tx * t, dz - s.tz * t) - (s.w + (s.cala ?? 0) * t) / 2; if (d < m) m = d } return m }
/** Il posto di un venditore vicino al rifugio c, o null. evita: [[x, z], …] punti dove si sa che passano bambini (i sentieri a piedi). vie: i punti dei percorsi segreti, coi loro archi e lanterne. Fuori anche dalla neve ammucchiata attorno ai muri. */
export function defilato(mondo, c, { evita = [], vie = [] } = {}) {
  const M = mondo.M, [cx, cz] = c.p, vicini = tratti(mondo.piste).filter((s) => Math.hypot(s.ax + s.tx * s.L / 2 - cx, s.az + s.tz * s.L / 2 - cz) < LONTANO.massimo + 90 + s.L / 2), case_ = M.rifugi.map((q) => q.p), stazioni = M.impianti.flatMap((i) => [i.valle, i.monte]), P = {}; let meglio = null
  const alberi = [...(mondo.alberiRilevati?.(cx - LONTANO.massimo, cz - LONTANO.massimo, 2 * LONTANO.massimo) ?? [])], celle = new Map(); for (const [x, z] of alberi) { const k = Math.floor(x / 6) * 65536 + Math.floor(z / 6); (celle.get(k) ?? celle.set(k, []).get(k)).push([x, z]) }
  const albero = (x, z) => { let m = 9; const i = Math.floor(x / 6), j = Math.floor(z / 6); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const [u, v] of celle.get((i + a) * 65536 + j + b) ?? []) m = Math.min(m, Math.hypot(u - x, v - z)); return m }
  for (let l = LONTANO.case; l < LONTANO.massimo && !(meglio && l / 60 > meglio.voto); l += 7) for (let a = 0, n = Math.round(l / 1.5); a < n; a++) {
    const g = a / n * Math.PI * 2, x = cx + Math.sin(g) * l, z = cz - Math.cos(g) * l; if (case_.some(([u, v]) => Math.hypot(u - x, v - z) < LONTANO.case) || stazioni.some(([u, v]) => Math.hypot(u - x, v - z) < LONTANO.stazioni) || evita.some(([u, v]) => Math.hypot(u - x, v - z) < LONTANO.sentieri) || vie.some(([u, v]) => Math.hypot(u - x, v - z) < LONTANO.vie)) continue
    const h = mondo.altezza(x, z), storto = Math.hypot(mondo.altezza(x + 2, z) - mondo.altezza(x - 2, z), mondo.altezza(x, z + 2) - mondo.altezza(x, z - 2)) / 4; if (storto > 0.27) continue; const pianta = albero(x, z); if (pianta < 1.5 || mondo.urto(x, z)) continue
    let voto = l / 60 + storto * 9 + Math.abs(pianta - 2.6) * 0.25; if (meglio && voto >= meglio.voto) continue; const m = dallePiste(mondo.piste, x, z, vicini); if (m < LONTANO.piste) continue; voto += (m - LONTANO.piste) / 45; if (meglio && voto >= meglio.voto || mondo.paese && [0, 1, 2, 3, 4, 5, 6, 7].some((k) => [20, 40].some((r) => mondo.paese.occupato(x + Math.sin(k * 0.785) * r, z + Math.cos(k * 0.785) * r)))) continue
    // da dove si arriva: una pista più in alto, scendendo davvero (nella neve fresca col piano ci si ferma), senza alberi in mezzo
    let via = null; for (let i = 0; i < 36; i++) { const b = i * Math.PI / 18, u = Math.sin(b), v = Math.cos(b); let prima = h; for (let r = 4; r < 135; r += 3) { const X = x + u * r, Z = z + v * r, q = mondo.altezza(X, Z); if (q < prima - 0.15 || r > 14 && q - h < r * 0.1 || q - h > r * 0.5 + 1 || albero(X, Z) < 1.3 || mondo.urto(X, Z)) break; prima = Math.max(prima, q); if (r > LONTANO.piste && mondo.piste.vicina(X, Z, P).margine > 1.5) { if (q - h > r * 0.17 && (!via || r < via.r)) via = { r, u, v }; break } } }
    if (via) meglio = { voto: voto + via.r / 90, x, z, rotta: Math.atan2(via.u, -via.v), arrivo: [x + via.u * via.r, z + via.v * via.r], c, nome: c.n, piste: m }
  }
  return meglio
}

/** Qui si può vendere o fumare? Torna null, oppure perché no. minori: metri dal più vicino. scuola: metri dal più vicino campo scuola. */
export const vietato = ({ minori = Infinity, scuola = Infinity }) => (minori < REGOLE.minori ? 'minori' : scuola < REGOLE.scuola ? 'scuola' : null)

export class Venditore {
  constructor(chi, { posti, m = null, caso = Math.random }) {
    this.chi = chi; this.posti = posti; this.caso = caso; this.m = m ?? memoria(); this.t = 0; this.ora = null; this.stato = 'lavora'; this.nello = 0; this.ultime = []; this.fuori = []; this.dentro = false; this.rifornisce = 200 + 120 * caso(); this.resta = this.quanto()
    this.m.posto = posti.length ? this.m.posto % posti.length : 0; this.x = this.z = 0; this.rotta = 0; this.mettiti(); this.meta = null; this.nuova()
  }
  get posto() { return this.posti[this.m.posto] }
  get visibile() { return this.stato !== 'assente' && !!this.posto }
  get disponibile() { return this.stato === 'lavora' && this.m.stufo <= 0 }
  quanto() { return 240 + 260 * this.caso() }
  mettiti() { const p = this.posto; if (p) { this.x = p.x; this.z = p.z; this.rotta = p.rotta ?? 0 } }
  dice(tipo, q = {}) { this.fuori.push({ tipo, ...q }) }
  entra(stato) { if (stato === this.stato) return; this.stato = stato; this.nello = 0; this.dice('stato', { stato }) }

  // ───────── le abitudini: si pesca a sorte, ma mai una delle ultime tre, e la durata cambia sempre
  nuova() {
    const A = { ...ABITUDINI, ...this.chi.abitudini }, L = Object.entries(A).filter(([k, q]) => q && !this.ultime.includes(k)); let s = L.reduce((q, [, a]) => q + a.peso, 0) * this.caso(), scelta = L[0]
    for (const e of L) { s -= e[1].peso; if (s <= 0) { scelta = e; break } }
    const [nome, a] = scelta; this.ultime.push(nome); if (this.ultime.length > 3) this.ultime.shift()
    const o = this.ora = { nome, gesto: a.gesto, cosa: a.cosa ?? null, molla: !!a.molla, calcia: !!a.calcia, conoscente: !!a.conoscente, t: 0, dura: a.da + (a.a - a.da) * this.caso(), sguardi: [], passi: null }
    // lo sguardo gira a tratti: due o tre punti, mai alla stessa distanza di tempo
    for (let t = 0.4 + this.caso(); t < o.dura; t += 1.1 + 2.6 * this.caso()) o.sguardi.push([t, this.rotta + (this.caso() - 0.5) * (a.gira ? 4.4 : a.gesto === 'telefono' ? 0.5 : 2.4), a.gesto === 'telefono' && this.caso() < 0.75 ? -0.55 : (this.caso() - 0.6) * 0.2])
    if (a.cammina && this.posto) { const r = 0.7 + 1.5 * this.caso(), b = this.caso() * Math.PI * 2; this.meta = { x: this.posto.x + Math.sin(b) * r, z: this.posto.z - Math.cos(b) * r, v: 0.55 + 0.3 * this.caso() } }
  }
  /** Quello che sta guardando adesso: [direzione, su] */
  get sguardo() { const o = this.ora; let q = null; for (const s of o?.sguardi ?? []) if (o.t >= s[0]) q = s; return q ? [q[1], q[2]] : [this.rotta, 0] }

  cammina(dt) {
    const m = this.meta; if (!m) { this.v = 0; return true } const dx = m.x - this.x, dz = m.z - this.z, l = Math.hypot(dx, dz); if (l < 0.06) { this.meta = null; this.v = 0; return true }
    this.v = (this.v ?? 0) + limita(Math.min(m.v, l * 2.2) - (this.v ?? 0), -5 * dt, 3.4 * dt); const p = Math.min(l, this.v * dt); this.x += dx / l * p; this.z += dz / l * p; if (l > 0.3) this.verso = Math.atan2(dx, -dz); return false
  }

  /** W = { tu: { x, z, v, libero }, pattuglia: { d, x, z, allerta } | null, minori, scuola }. Torna i fatti di questo passo. */
  passo(dt, W) {
    this.t += dt; this.nello += dt; const m = this.m; m.stufo = Math.max(0, m.stufo - dt); if ((this.rifornisce -= dt) < 0) { this.rifornisce = 200 + 160 * this.caso(); if (m.scorta < 4) m.scorta++ }
    if (!this.posto) return this.vuota()
    const P = W.pattuglia, tu = W.tu, l = Math.hypot(tu.x - this.x, tu.z - this.z); this.l = l; this.verso = null
    const no = vietato(W)
    if (this.stato === 'assente') { if (this.nello > this.torna && l > 45 && !no && !(P && P.d < 90)) { this.cambia(l); this.entra('lavora'); this.resta = this.quanto(); this.nuova() } return this.vuota() }
    // minori vicino: non si vende, e basta. Ci si allontana con calma
    if (no && this.stato !== 'via' && this.stato !== 'corre') {
      if ((W.minori ?? Infinity) < REGOLE.addosso || (W.scuola ?? Infinity) < REGOLE.scuola || this.stato === 'zitto' && this.nello > 25) this.parte('via', W, 'minori') // si fermano qui: ci si allontana
      else if (this.stato !== 'zitto') { if (this.stato === 'tratta') this.dice('interrotto', { da: 'minori' }); this.entra('zitto'); this.meta = null } // passano: intanto si chiude
    } else if (P && this.stato !== 'corre') {
      if (P.allerta && P.d < REGOLE.zitto || P.d < REGOLE.corre && this.caso() < dt * (0.4 + 1.8 * this.chi.nervi)) this.parte('corre', W, 'pattuglia')
      else if (P.d < REGOLE.via && this.stato === 'zitto' && this.nello > 1.5 + 5 * (1 - this.chi.nervi)) this.parte(this.caso() < 0.8 * this.chi.nervi ** 2 ? 'corre' : 'via', W, 'pattuglia') // chi ha i nervi corti non cammina: scappa
      else if (P.d < REGOLE.zitto && (this.stato === 'lavora' || this.stato === 'tratta')) { if (this.stato === 'tratta') this.dice('interrotto', { da: 'pattuglia' }); this.entra('zitto'); this.meta = null; this.dice('nasconde') }
    }
    if (this.stato === 'zitto' && !no && (!P || P.d > REGOLE.zitto + 14) && this.nello > 3) { this.entra('lavora'); this.nuova() }
    if (this.stato === 'via' || this.stato === 'corre') { if (this.cammina(dt) || this.nello > 14) { this.torna = (this.stato === 'corre' ? 90 : 45) + 80 * this.caso(); this.meta = null; this.entra('assente') } return this.vuota() }
    if (this.stato === 'lavora') { const o = this.ora; o.t += dt; if (o.t > o.dura && !this.meta) this.nuova(); this.cammina(dt); this.chiama(l, tu); if ((this.resta -= dt) < 0 && l > 70) { this.cambia(l); this.resta = this.quanto() } }
    return this.vuota()
  }
  vuota() { const f = this.fuori; this.fuori = []; return f }

  /** Quando gli passi vicino decide una volta sola: fischio, cenno, due parole, o niente. */
  chiama(l, tu) {
    // da lontano, mentre passi in pista: solo il fischio, e mai se accanto a te c'è un bambino
    if (l > REGOLE.fischio + 25) this.lontano = false; else if (l <= REGOLE.fischio && l > REGOLE.sente && !this.lontano) { this.lontano = 'no'; if (tu.libero !== false && tu.v < 12 && !((tu.minori ?? Infinity) < REGOLE.minori) && this.disponibile && this.m.scorta && this.caso() < limita(0.22 + 0.3 * this.chi.fischia - 0.1 * this.m.no - 0.08 * this.m.guai, 0.06, 0.6)) { this.lontano = 'si'; this.dice('chiama', { come: 'fischio', ritardo: 0.25 + 0.9 * this.caso(), lontano: true }) } }
    if (l > REGOLE.sente + 10) { this.dentro = this.aspetta = false; return }
    if (this.aspetta && l < 11) { this.aspetta = false; if (tu.libero !== false && tu.v < 9 && this.disponibile) this.dice('chiama', { come: 'voce', ritardo: 0.25 + 0.5 * this.caso() }) }
    if (l > REGOLE.sente || this.dentro) return
    this.dentro = true; if (tu.libero === false || tu.v > 9 || !this.disponibile || !this.m.scorta) return
    const m = this.m, p = limita(0.62 - 0.16 * m.no + 0.08 * Math.min(3, m.comprate) - 0.12 * m.guai, 0.08, 0.8) * (this.lontano === 'no' ? 0.7 : 1); if (this.caso() > p) { this.dice('ignora'); return }
    const c = this.caso(); if (c > 0.68) this.aspetta = true // a parole, ma solo se passi vicino
    else this.dice('chiama', { come: c < 0.68 * 0.55 * this.chi.fischia ? 'fischio' : 'cenno', ritardo: 0.3 + 1.1 * this.caso() })
  }
  cambia(l) {
    if (this.posti.length < 2 || l < 45) return this.mettiti(); let k = this.scelta?.() ?? this.m.posto; for (let i = 0; i < 6 && k === this.m.posto; i++) k = this.caso() * this.posti.length | 0
    if (k === this.m.posto) k = (k + 1) % this.posti.length; if (this.presi?.(k)) return this.mettiti(); this.m.posto = k; this.mettiti(); this.dice('posto', { posto: k })
  }
  parte(stato, W, da) {
    if (this.stato === 'tratta') this.dice('interrotto', { da }); this.entra(stato); const P = W.pattuglia ?? W.vicino ?? W.tu, a = Math.atan2(this.x - P.x, -(this.z - P.z)) + (this.caso() - 0.5) * 0.7, r = stato === 'corre' ? 22 : 12
    const f = this.posto.fuga ?? null; this.meta = f ? { x: f[0], z: f[1], v: stato === 'corre' ? 4.2 : 1.15 } : { x: this.x + Math.sin(a) * r, z: this.z - Math.cos(a) * r, v: stato === 'corre' ? 4.2 : 1.15 }; this.dice(stato === 'corre' ? 'scappa' : 'allontana', { da })
  }

  // ───────── la trattativa
  /** Si può parlare adesso? null, o perché no. */
  perche(W) { return vietato(W) ?? (this.stato !== 'lavora' ? 'pattuglia' : this.m.stufo > 0 ? 'stufo' : null) }
  comincia() { this.entra('tratta'); this.meta = null; this.m.visto++; this.sconto = 0; this.giri = 0 }
  get prezzo() { const m = this.m; return Math.max(8, Math.round(this.chi.prezzo * (1 + 0.12 * Math.max(0, 2 - m.scorta) - 0.08 * Math.max(0, m.fiducia) + 0.1 * Math.max(0, -m.fiducia))) - (this.sconto ?? 0)) }
  /** Tiri sul prezzo: 'scende' | 'fermo' | 'caccia'. */
  contratta() {
    this.giri++; const c = this.caso(), buono = 0.55 + 0.25 * this.m.fiducia - 0.3 * (this.giri - 1); if (c < buono) { this.sconto += 2 + (this.caso() * 2.4 | 0); return 'scende' }
    if (this.giri > 1 && c > 0.95 - 0.35 * this.chi.nervi) { this.caccia(); return 'caccia' } return 'fermo'
  }
  /** Prima si guarda se si può, poi i soldi passano di mano: si paga solo a cosa fatta. */
  puoVendere({ monete, canne }) { return this.m.scorta < 1 ? 'finita' : canne >= REGOLE.massimo ? 'pieno' : monete < this.prezzo ? 'soldi' : null }
  venduto() { const p = this.prezzo, m = this.m; m.scorta--; m.comprate++; m.no = 0; m.fiducia = limita(m.fiducia + 0.22, -1, 1); m.stufo = 25 + 30 * this.caso(); return p }
  rifiutato() { this.m.no++; this.m.stufo = 40 + 45 * this.m.no }
  caccia() { this.m.fiducia = limita(this.m.fiducia - 0.3, -1, 1); this.m.no++; this.m.stufo = 180 + 120 * this.caso() }
  guai() { this.m.guai++; this.m.fiducia = limita(this.m.fiducia - 0.15, -1, 1) }
  finisce() { if (this.stato === 'tratta') { this.entra('lavora'); this.nuova() } }
}

/** L'occhio della pattuglia: quanto si è insospettita. Prima guarda, poi si avvicina, poi ferma. Lontano dagli occhi non succede niente. */
/** Il fermo vero, o null: `fermo` da solo non basta, perché nei carabinieri è già il nome di un metodo delle gare. */
export const fermoVero = (carabinieri) => (typeof carabinieri?.fermo?.ferma === 'function' ? carabinieri.fermo : null)
/** Una canna, in grammi: serve solo a dire al fermo quanta ne hai addosso. */
export const GRAMMI = 1
/** Sta guardando da quella parte? yaw è quello della gente e degli agenti: 0 = +z, cioè avanti = (sin, cos). Il giocatore invece va verso −z: non mescolarli. */
export const rivolto = (yaw, da, a) => { const g = Math.atan2(a.x - da.x, a.z - da.z) - yaw; return Math.abs(Math.atan2(Math.sin(g), Math.cos(g))) < 1.15 }

export class Sospetto {
  constructor() { this.k = 0; this.fase = 'niente'; this.odore = 0 }
  /** W: { d, vede } della guardia più vicina, null se non c'è. fai: 'compra' | 'fuma' | null (che cosa stai facendo adesso). Torna la fase nuova, o null. */
  passo(dt, P, fai) {
    this.odore = fai === 'fuma' ? Math.min(1, this.odore + dt / 4) : Math.max(0, this.odore - dt / 22); let su = 0
    if (P) { const occhi = P.vede && fai && P.d < 48 ? limita(1.25 - P.d / 48, 0.2, 1.1) / 3.4 : 0, naso = P.d < 8 ? this.odore * (1 - P.d / 9) / 3.2 : 0; su = Math.max(occhi, naso) }
    this.k = limita(this.k + (su > 0 ? su : -(P && P.d < 30 ? 0.07 : 0.16)) * dt, 0, 1); const f = this.k > 0.75 ? 'avvicina' : this.k > 0.16 ? 'guarda' : 'niente'
    if (f === this.fase || f === 'guarda' && this.fase === 'avvicina' && this.k > 0.5) return null; this.fase = f; return f
  }
  /** I fatti da passare al fermo, e nient'altro: che cosa hanno visto, quanta ne hai, se l'hai buttata. Che cosa succede dopo lo decide `fermo.js`. */
  static fatti({ fai, vede, canne, buttata = false }) { return { reati: [{ tipo: 'erbaPoca', visto: vede && fai ? 2 : 0 }], visto: vede && fai ? 2 : 0, visti: { comprare: !!vede && fai === 'compra', fumare: !!vede && fai === 'fuma' }, addosso: { erba: canne * GRAMMI }, buttata } }
  azzera() { this.k = 0; this.fase = 'niente'; this.odore = 0 }
}
