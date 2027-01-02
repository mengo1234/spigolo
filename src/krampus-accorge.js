// Chi si avvicina al villaggio non passa inosservato. Ognuno se ne accorge coi suoi tempi, con gli occhi o con le orecchie, e fa la sua parte: chi alza il mento, chi annusa, chi si chiude sulla scodella, chi si mette in mezzo, chi ti lascia passare.
// Niente è a tempo fisso: l'attenzione sale e scende con quello che fai (quanto sei vicino, se gli vai incontro, quanto corri, se arrivi alle spalle) e dopo un po' che sei lì non ci badano più.
// Qui c'è chi decide, senza grafica (prove/krampus-accorge.mjs). I gesti sono in krampus-vicino.js. Bambini, allievi e maestri: davanti a loro solo gesti gentili.
const { hypot, abs, min, max, atan2, sin, cos, exp } = Math, lim = (v, a, b) => min(b, max(a, v)), gira = (a) => atan2(sin(a), cos(a))

/** vista, udito: metri; campo: mezza apertura degli occhi; passo: tempo minimo fra i gesti di tutti; insieme: quanti alla volta; largo: quanto si sposta chi lascia passare; tuo: lo spazio che tieni tu; bimbi: metri dai protetti. */
export const ACCORGE = { vista: 15, udito: 1.2, campo: 1.9, passo: 1.5, insieme: 2, largo: 1.0, tuo: .75, scende: .30, bimbi: 14, corre: 5, vicino: 4.2 }
/** lento: quanto ci mette ad accorgersene; curioso: quanto ci bada; duro: quanto è facile che non si sposti; fa: i suoi gesti, i preferiti per primi. */
export const INDOLE = {
  murl: { lento: 1.0, curioso: .55, duro: 1, fa: ['mento', 'braccia', 'corna', 'via'] }, vroni: { lento: .35, curioso: .95, duro: .6, fa: ['gomito', 'annusa', 'mento', 'corna'] }, zottel: { lento: .85, curioso: .6, duro: .9, fa: ['annusa', 'corna', 'mento'] },
  zack: { lento: .3, curioso: .85, duro: .45, fa: ['gomito', 'mento', 'corna', 'prego'] }, perchta: { lento: .5, curioso: .85, duro: .85, fa: ['braccia', 'via', 'annusa'] }, ploff: { lento: .6, curioso: 1, duro: .7, fa: ['corna', 'annusa', 'gomito', 'mento'] },
  lumpi: { lento: .55, curioso: 1, duro: .05, fa: ['prego', 'annusa', 'gomito'] }, gidi: { lento: 1.2, curioso: .45, duro: .5, fa: ['mento', 'braccia', 'via'] }, urschl: { lento: .6, curioso: .55, duro: .8, fa: ['braccia', 'mento', 'corna'] },
  hias: { lento: .35, curioso: .9, duro: .55, fa: ['gomito', 'mento', 'prego', 'corna'] }, hois: { lento: .4, curioso: .9, duro: .5, fa: ['gomito', 'annusa', 'mento', 'prego'] }, burga: { lento: .5, curioso: .75, duro: .7, fa: ['mento', 'corna', 'gomito'] },
  vigil: { lento: 1.3, curioso: .75, duro: .6, fa: ['annusa', 'mento', 'prego', 'via'] }, nandl: { lento: .25, curioso: 1, duro: .15, fa: ['annusa', 'gomito', 'prego'] },
}
/** Al buio e nella bufera si vede meno, e si tendono le orecchie. buio, bufera: quanto resta della vista; fuoco: metri dal falò in cui sei in piena luce; poco: sotto questa vista si scruta; sagoma: fin dove, oltre la vista, si intravede qualcosa che si muove. */
export const SCURO = { buio: .40, bufera: .55, fuoco: 6.5, poco: .8, sagoma: 1.6 }
const GENTILI = new Set(['mento', 'annusa', 'gomito', 'prego']), FREDDI = ['via', 'braccia', 'corna'], AMICI = ['mento', 'prego', 'gomito'], SOLO_IN_PIEDI = new Set(['braccia']), ALTRO = { lento: .6, curioso: .8, duro: .5, fa: ['mento', 'annusa'] }

export class Accorge {
  /** K: il Krampus di krampus.js. */
  constructor(K) { this.K = K; let n = 77; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; /* un dado suo: così le prove delle altre parti restano quelle */ this.t = 0; this.v = { x: 0, z: 0, v: 0 }; this.era = null; this.prossimo = 0; this.attivi = []; for (const k of K.L) { k.cura = 0; k.nota = this.nuova(k) } }
  nuova(k) { return { att: 0, uso: 0, guarda: 0, su: false, poi: 2 + 3 * this.caso(), fatti: [], spavento: 0, scosso: 0, neve: 0, sente: false, spinta: 0, indole: INDOLE[k.id] ?? ALTRO } }
  get B() { return this.K.banda }
  /** Quanto si vede di te, da 0 a 1: di giorno tutto, di notte poco, a meno che tu stia alla luce del falò. */
  chiaro(tu) {
    const A = this.B.aria ?? {}, luce = lim(A.luce ?? 1, 0, 1), F = (this.falo ??= ((L) => L?.length ? { x: L.reduce((a, p) => a + p.x, 0) / L.length, z: L.reduce((a, p) => a + p.z, 0) / L.length } : { x: 1e9, z: 1e9 })(this.B.P?.fuoco)), vicino = 1 - lim((hypot(tu.x - F.x, tu.z - F.z) - SCURO.fuoco) / 4, 0, 1)
    return max(SCURO.buio + (1 - SCURO.buio) * luce, .95 * vicino) * (1 - (1 - SCURO.bufera) * (A.bufera ?? 0))
  }
  /** Chi sta facendo altro di più importante non ci bada. */
  libero(k) { return !k.fase && !k.lite && (!k.fermo || k.fermo === 'passa') && !k.nascosto && !k.capanna && !k.salta_ && !k.volo && k.stato !== 'dorme' && k.stato !== 'scia' && k.stato !== 'stordito' }
  lascia(k, dt = 1) { const q = k.nota; k.cura *= exp(-dt * 4); q.att = max(0, q.att - dt); q.su = false; k.verso_ = undefined; if (k.fermo === 'passa') this.torna(k) }
  /** Dopo aver fatto posto si rimette dov'era, o riprende la sua strada. */
  torna(k) { k.fermo = null; k.passetto = null; k.largo_ = null; if (!k.meta && k.sta) { k.meta = k.sta; k.strada ??= []; k.dopo = null } else if (!k.meta && k.stato !== 'lavora') k.meta = this.K.posto(k) }
  /** occupato: un dialogo, un filmato, una lite. Allora la parte è di altri. */
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu) return; this.t += dt; const e = this.era, u = this.v; if (e && dt > 0) { const f = 1 - exp(-dt * 9), vx = (tu.x - e.x) / dt, vz = (tu.z - e.z) / dt; if (hypot(vx, vz) < 45) { u.x += (vx - u.x) * f; u.z += (vz - u.z) * f } else u.x = u.z = 0 } u.v = hypot(u.x, u.z); this.era = { x: tu.x, z: tu.z }
    this.attivi = this.attivi.filter((t) => t > this.t); this.fitti = (this.fitti ?? 0) * exp(-dt / 20) /* quanti gesti negli ultimi secondi: dopo i primi ci si calma */; this.vedi = ACCORGE.vista * this.chiaro(tu); this.orecchie = (1 + 1.3 * (1 - lim(this.B.aria?.luce ?? 1, 0, 1))) * (1 - .4 * (this.B.aria?.bufera ?? 0)) /* di notte c’è silenzio: la neve che scricchiola si sente prima di vederti. Nella bufera no */
    for (const k of K.L) {
      if (k.fermo === 'palle' || k.fermo === 'aiuto') continue // ci pensano krampus-palle.js e krampus-pubblico.js
      const l = hypot(tu.x - k.x, tu.z - k.z); if (occupato || l > 34 || !this.libero(k)) { if (k.cura > .01 || k.nota.att > 0 || k.fermo === 'passa') this.lascia(k, dt); continue } this.uno(k, dt, l, tu)
    }
  }
  uno(k, dt, l, tu) {
    const K = this.K, q = k.nota, I = q.indole, u = this.v, dx = (tu.x - k.x) / (l || 1), dz = (tu.z - k.z) / (l || 1), chiude = -(u.x * dx + u.z * dz), dove = atan2(dx, -dz), lato = abs(gira(dove - k.rotta)), seduto = (k.stato === 'siede' || k.stato === 'mangia' || k.stato === 'parla') && !k.meta && !(k.sta?.piedi)
    // se n'è accorto? Guardare costa: la linea si controlla cinque volte al secondo
    if ((q.conta = (q.conta ?? k.i * .014) - dt) <= 0) { q.conta = .2; q.vede = l < this.vedi && lato < ACCORGE.campo && K.M.libera(k.x, k.z, tu.x, tu.z); q.ombra = !q.vede && this.vedi < ACCORGE.vista * SCURO.poco && u.v > 1.2 && l < this.vedi * SCURO.sagoma && lato < 1.2 && K.M.libera(k.x, k.z, tu.x, tu.z) } const ode = l < (ACCORGE.udito + .85 * min(u.v, 9)) * this.orecchie /* piano nella neve ti sente a due passi, di corsa da lontano */, prima = q.att; q.sente = q.vede || ode || q.ombra
    const stimolo = !q.sente ? 0 : (lim((ACCORGE.vista * (.6 + .45 * I.curioso - .08 * I.lento) - l) / 9, 0, 1) * .55 + (l < 9 ? .45 * lim(chiude / 2.5, 0, 1) : 0) + (l < 2.6 ? .45 : 0) + (u.v > ACCORGE.corre && l < 8 ? .3 : 0)) * (.45 + .55 * I.curioso) * (1 - .55 * q.uso)
    q.att = stimolo > q.att ? q.att + (stimolo - q.att) * (1 - exp(-dt / I.lento)) : max(stimolo, q.att - dt * ACCORGE.scende); q.uso = lim(q.uso + (l < ACCORGE.vista ? dt / 110 : -dt / 70), 0, 1); if (chiude > 4 && l < 8) q.uso = max(0, q.uso - dt)
    // lo sguardo: a tratti. Più è preso più ti tiene gli occhi addosso; chi mangia torna al piatto
    if ((q.guarda -= dt) <= 0) { q.su = !q.su; const a = q.att * (k.stato === 'mangia' ? .6 : 1); q.guarda = q.su ? .7 + (.6 + 3 * this.caso()) * a : (.5 + 3.2 * this.caso()) * (1.15 - a) } const fisso = l < ACCORGE.vicino && q.sente && q.uso < .8, vuole = q.att > .14 && (q.su || fisso || u.v > ACCORGE.corre && l < 9) ? lim(.45 + q.att, 0, 1) : 0; k.cura += (vuole - k.cura) * (1 - exp(-dt * (vuole > k.cura ? 6 : 2.5)))
    // in piedi e fermo si gira col corpo, ma solo se non basta il collo
    if (!seduto && !k.meta && k.stato !== 'lavora' && k.cura > .4 && (k.verso_ !== undefined ? lato > .25 : lato > .85)) k.verso_ = dove; else if (k.cura < .12) k.verso_ = undefined
    q.poi -= dt; if (l > ACCORGE.vista * 1.2) q.poi = min(q.poi, 5) /* sei andato via: se torni è un’altra visita */; q.spavento -= dt; q.scosso -= dt; q.spinta -= dt; this.corpo(k, l, dt, tu, q, I, u, dove);
    // alle spalle, o sparato a un metro: fa un salto. Il capo e chi è duro meno
    const dietro = !q.vede && lato > 2.0 && l < 2.1 && prima < .3, sfreccia = u.v > ACCORGE.corre && l < 3.2 && chiude > 0; if ((dietro || sfreccia) && q.spavento <= 0) { q.spavento = 9 + 8 * this.caso(); q.att = max(q.att, .7); if (q.fatti.at(-1) !== 'sussulto' && this.caso() > I.duro * .6) { q.scosso = .45; this.fa(k, 'sussulto', { amp: lim((sfreccia ? u.v / 9 : .8) * (1.25 - .5 * I.duro), .5, 1.3) }, true); return } }
    if (u.v > 6 && l < 2.8) q.neve = this.t + 6; if (q.neve > this.t && l > 5 && q.scosso <= 0 && !k.meta && this.fa(k, 'spolvera')) { q.neve = 0; return }
    // sente dei passi e non vede chi è: la mano sopra gli occhi, finché non ti riconosce
    if (this.vedi < ACCORGE.vista * SCURO.poco) { if (q.vede && q.scruta) { if (q.scruta > this.t) q.capisce = this.t + .35 + .6 * this.caso(); q.scruta = 0 } else if ((ode || q.ombra) && u.v > .3 && l > this.vedi * .8 && q.att > .12 && !(q.pronto > this.t) && !(q.scruta > this.t) && !k.meta && k.stato !== 'mangia' && lato < 1.2 && this.fa(k, 'scruta', { vedi: this.vedi }, false, true)) { q.scruta = this.t + 12; return } }
    if (q.capisce && this.t > q.capisce) { q.capisce = 0; if (q.vede && l > 1.5) { const buoni = K.M.bimbi(k.x, k.z, ACCORGE.bimbi) || K.b(k) >= 2; this.fa(k, buoni ? 'prego' : K.lite.freddo > 0 ? 'via' : this.caso() < .65 ? 'mento' : I.fa.find((n) => n !== 'gomito' && n !== 'braccia' && (n !== 'annusa' || l < 5.5)) ?? 'mento', {}, true); return } } // ah, sei tu
    if (q.att < (q.uso > .6 ? .15 : .36) || !q.vede /* un gesto si fa a chi si ha davanti: prima ci si volta */ || lato > 1.5 || q.poi > 0 || !q.sente || k.v > .3 && l > 6) return; this.sceglie(k, l, q, I, seduto)
  }
  /** Quale gesto: quello che ci sta, mai gli ultimi due, e non sempre il preferito. */
  sceglie(k, l, q, I, seduto) {
    const K = this.K, bimbi = K.M.bimbi(k.x, k.z, ACCORGE.bimbi), b = K.b(k), freddo = K.lite.freddo > 0; if (k.stato === 'mangia' && seduto) { if (l < 2.6 && !bimbi && q.fatti.at(-1) !== 'ripara') return this.fa(k, 'ripara'); if (this.caso() < .6) { q.poi = 2 + 3 * this.caso(); return false } }
    const vicino = K.L.find((o) => o !== k && !o.nascosto && !o.capanna && this.libero(o) && !o.meta && o.nota.att < .5 && hypot(o.x - k.x, o.z - k.z) < 2.1)
    const L = (bimbi ? I.fa.filter((n) => GENTILI.has(n)) : freddo ? FREDDI : b >= 2 ? AMICI : I.fa).filter((n) => !q.fatti.includes(n) && (!seduto || !SOLO_IN_PIEDI.has(n)) && (n !== 'gomito' || vicino) && (n !== 'braccia' || !k.meta && l < 5) && (n !== 'prego' || l < 6) && (n !== 'annusa' || l < 5.5)); if (!L.length) { q.poi = 1.5 + 2 * this.caso(); if (q.fatti.length > 1) q.fatti.shift(); return false }
    const n = L[min(L.length - 1, Math.floor(this.caso() ** 1.6 * L.length))]; if (n !== 'gomito') return this.fa(k, n)
    const g = gira(atan2(vicino.x - k.x, -(vicino.z - k.z)) - k.rotta); return this.fa(k, n, { lato: g > 0 ? -1 : 1, a: vicino.id }) && (vicino.nota.att = max(vicino.nota.att, .5 + .3 * vicino.nota.indole.curioso), vicino.nota.su = true, vicino.nota.guarda = 1.6 + this.caso(), vicino.nota.poi = max(vicino.nota.poi, 1.2), true) // rotta cresce verso la sua destra
  }
  /** Sta passando la panca per sedersi o alzarsi: lì ha le gambe occupate. */
  scavalca(k) { const s = k.meta ?? k.sta; return !!(k.meta || k.v > .05) && this.B.P.tavolo.some((p) => !p.piedi && hypot(p.x - k.x, p.z - k.z) < 1.25) && !!s }
  /** subito: non aspetta il turno (un sussulto non si programma). nuovo: succede qualcosa, la calma di chi ti ha già visto non conta. */
  fa(k, che, d = {}, subito = false, nuovo = false) {
    if (this.scavalca(k)) return false
    const K = this.K, q = k.nota; if (!subito && (this.t < (nuovo ? this.turno ?? 0 : this.prossimo) || this.attivi.length >= ACCORGE.insieme)) { q.poi = .3 + .6 * this.caso(); return false }
    if (!subito) { const p = ACCORGE.passo * (.7 + .9 * this.caso()); this.turno = this.t + p; this.prossimo = this.t + p * (1 + 1.05 * (this.fitti ?? 0)); this.fitti = (this.fitti ?? 0) + 1; this.attivi.push(this.t + 2.6) } const p = (4 + 8 * this.caso()) * (1 + q.uso); q.pronto = this.t + p; q.poi = p + (q.uso > .6 ? p * 12 * (q.uso - .6) : 0) /* ormai sei di casa: ogni tanto, non mai */; q.fatti.push(che); if (q.fatti.length > 2) q.fatti.shift(); K.manda('reazione', k, { che, amp: .8 + .4 * this.caso(), ...d }); return true
  }
  /** Ti viene addosso, o gli vai addosso tu. Chi è in piedi si scosta, o resta piantato e sei tu a girargli attorno; se lo urti lo senti. */
  corpo(k, l, dt, tu, q, I, u, dove) {
    const K = this.K, B = this.B, seduto = (k.stato === 'siede' || k.stato === 'mangia' || k.stato === 'parla') && !k.meta && !(k.sta?.piedi); if (seduto) return
    if (l < .62 && u.v > .5 && q.spinta <= 0) { q.spinta = 1.6; q.att = 1; K.lite.offende(k, min(.5, .2 * u.v)); if (k.rabbia > 2) k.rabbia = 2; K.manda('urtato', k, { x_: u.x / u.v, z_: u.z / u.v, forza: lim(u.v * .28, .25, 1.1) }) }
    if (k.fermo === 'passa') { // sta facendo posto: ci va, ti guarda passare, poi torna a quello che faceva
      const p = k.largo_; k.largoT -= dt; if (p && !p.fatto) { if (K.sbarra) { p.fatto = K.sbarra.lato(k, p, dt, 1.15) < .12; B.volta(k, dove, dt, 1.6) } /* un passo di fianco, con la faccia verso di te: girandosi prima, nella neve fonda non faceva in tempo */ else p.fatto = B.va(k, p, dt, 1.1) } else { B.frena(k, dt); B.volta(k, dove, dt, 1.6) } if (k.largoT < 0 || l > 3.4 && p?.fatto && !p.tiene) { this.torna(k); q.poi = max(q.poi, 2) } return }
    if (k.fermo || this.scavalca(k) || u.v < .45 || u.v > 6 || l > 4 || !q.sente || q.att < .25 || q.deciso > this.t) return
    const t = ((k.x - tu.x) * u.x + (k.z - tu.z) * u.z) / (u.v * u.v); if (t < 0 || t > 1.7 / max(.5, k.fatica ?? 1) /* nella neve fonda ci si muove prima */) return; const px = k.x - tu.x - u.x * t, pz = k.z - tu.z - u.z * t, m = hypot(px, pz); if (m > ACCORGE.tuo) return
    q.deciso = this.t + 5 + 4 * this.caso(); const bimbi = K.M.bimbi(k.x, k.z, ACCORGE.bimbi), b = K.b(k); if (!bimbi && b < 2 && !(K.sbarra?.aperta > 0) /* i compagni ti hanno appena aperto la strada */ && this.caso() < I.duro * (k.meta ? .5 : 1)) { if (!k.meta) this.fa(k, 'braccia'); return } // non si sposta
    const nx = -u.z / u.v, nz = u.x / u.v, s0 = px * nx + pz * nz >= 0 ? 1 : -1; for (const [s, d] of [[s0, 0], [-s0, 0], [s0, .8], [-s0, .8]] /* di fianco, o di fianco e un passo indietro */) { const r = ACCORGE.largo - s * (px * nx + pz * nz), p = { x: k.x + nx * s * max(.5, r) + u.x / u.v * d, z: k.z + nz * s * max(.5, r) + u.z / u.v * d }; if (!B.libero(p.x, p.z) || K.L.some((o) => o !== k && hypot(o.x - p.x, o.z - p.z) < .8)) continue; k.fermo = 'passa'; k.largo_ = p; k.largoT = 3.5 + 1.5 * this.caso(); if (I.duro < .6 || b >= 2) this.fa(k, 'prego'); return }
    q.deciso = this.t + .4 // non c'è posto adesso: fra un attimo forse sì
  }
}
