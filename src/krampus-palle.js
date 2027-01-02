// Una palla di neve addosso a un Krampus non è una rissa: se la scrolla, cerca chi è stato, raccoglie la neve e te la rende. Si arrabbia davvero solo se insisti.
// Aspetta i fatti: risponde quando ti ha visto, tira se fra voi non c'è niente, smette quando smetti tu. Uno alla volta. Con un bambino, un allievo o un maestro nei paraggi non tira nessuno.
// Qui c'è chi decide, senza grafica (prove/krampus-palle.mjs); i gesti sono in krampus-neve-gesti.js, la palla in volo è quella di cubi.js.
const { hypot, atan2, sin, cos, min, max, abs, exp, PI } = Math, gira = (a) => atan2(sin(a), cos(a))

/** vicino, lontano: da dove si tira, in metri; insegue: oltre lascia perdere; compagni: chi si mette in mezzo sta entro questi metri; insieme: quanti in tutto; quiete: secondi senza palle e per lui è finita; bimbi: metri dai protetti. */
export const PALLE = { vicino: 2.6, lontano: 19, insegue: 34, compagni: 9, insieme: 3, quiete: 9, bimbi: 14, gesto: 3.0, parte: 2.12 }
/** pazienza: quante ne sopporta (in testa valgono una e mezza); tiri: quante ne rende per ogni palla presa; mira: 0..1; presto: quanto ci mette a reagire. */
export const INDOLE_PALLE = {
  murl: { pazienza: 3, tiri: 1, mira: .95, presto: 1.25 }, vroni: { pazienza: 6, tiri: 2, mira: .8, presto: .75 }, zottel: { pazienza: 3.5, tiri: 1, mira: .55, presto: 1.1 }, zack: { pazienza: 7, tiri: 2, mira: .6, presto: .7 },
  perchta: { pazienza: 3, tiri: 1, mira: .9, presto: .9 }, ploff: { pazienza: 6, tiri: 2, mira: .5, presto: 1.15 }, lumpi: { pazienza: 8, tiri: 1, mira: .35, presto: 1 }, gidi: { pazienza: 6, tiri: 2, mira: .7, presto: .8 },
  urschl: { pazienza: 4, tiri: 1, mira: .75, presto: 1 }, hias: { pazienza: 6, tiri: 2, mira: .65, presto: .85 }, hois: { pazienza: 6, tiri: 2, mira: .65, presto: .85 }, burga: { pazienza: 4, tiri: 1, mira: .7, presto: 1.1 },
  vigil: { pazienza: 4, tiri: 1, mira: .85, presto: 1.2 }, nandl: { pazienza: 6, tiri: 2, mira: .75, presto: .7 },
}
const ALTRO = { pazienza: 4, tiri: 1, mira: .6, presto: 1 }

export class Palle {
  /** K: il Krampus di krampus.js. Un dado suo, come krampus-accorge.js. */
  constructor(K) { this.K = K; let n = 211; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.turno = 0; this.t = 0 }
  get L() { return this.K.L.filter((k) => k.palle?.su) }
  get accesa() { return this.K.L.some((k) => k.palle?.su) }
  tra(a, b) { return a + (b - a) * this.caso() }
  /** Chi può starci: sveglio, fuori di casa, non sugli sci e non già in un'altra faccenda. */
  puo(k) { return !k.fase && !k.lite && (!k.fermo || k.fermo === 'passa' || k.fermo === 'palle' || k.fermo === 'aiuto') && !k.nascosto && !k.capanna && !k.salta_ && !k.volo && k.stato !== 'dorme' && k.stato !== 'scia' && k.stato !== 'stordito' && !(k.sci && k.v > 1.9) }
  seduto(k) { return (k.stato === 'siede' || k.stato === 'mangia' || k.stato === 'parla') && !k.meta && !!k.sta && !k.sta.piedi && !(k.palle?.su && k.palle.inPiedi) }

  /** Una palla l'ha preso. Torna true se resta un gioco, null se è di troppo e da qui in poi è una lite (krampus-lite.js). botta: { dove, x, z, da, a }. */
  presa(k, botta = {}) {
    const K = this.K; if (K.lite.accesa) return null; if (K.con === k && (k.fase === 'fissa' || k.fase === 'viene')) K.lascia(k, 'palle') /* ti stava già guardando male: la palla arriva prima */; if (!this.puo(k)) return null; const I = INDOLE_PALLE[k.id] ?? ALTRO, N = k.palle ??= { su: false, prese: 0, fine: -1e9 }; if (!N.su && this.t - N.fine > 60) { N.prese = 0; N.avvisato = false }
    const testa = botta.dove === 'testa', limite = K.lite.freddo > 0 ? 1 : I.pazienza + max(0, K.b(k)); N.prese += testa ? 1.5 : 1; if (N.prese > limite) { this.basta(k); return null }
    if (!N.su) { Object.assign(N, { su: true, inPiedi: !this.seduto(k), tiri: 0, tirate: 0, colpi: 0, visto: false, casa: { x: k.x, z: k.z }, era: k.stato }); if (k.fermo === 'passa') k.largo_ = null; k.fermo = 'palle' }
    const l = hypot(K.tu.x - k.x, K.tu.z - k.z) || 1, x = botta.x ?? (k.x - K.tu.x) / l, z = botta.z ?? (k.z - K.tu.z) / l, dietro = x * sin(k.rotta) - z * cos(k.rotta) > .35 // gli è arrivata nella direzione in cui guarda: dalle spalle
    N.visto = N.visto || !dietro && this.vede(k); N.tiri = max(N.tiri, I.tiri); N.ultima = this.t; N.verso = atan2(-x, z); this.fase(k, 'presa', (testa ? 2.5 : 1.7) * I.presto * this.tra(.88, 1.12))
    K.manda('palla', k, { dove: testa ? 'testa' : botta.dove ?? 'petto', x_: x, z_: z, dietro, botta }); if (limite - N.prese < 1.5 && !N.avvisato) { N.avvisato = true; K.frase(k, 'avverte') }
    this.compagni(k); return true
  }
  /** Chi è lì vicino: uno ride, e se la cosa continua qualcuno ci sta. Mai più di tre in tutto. */
  compagni(k) {
    const K = this.K, Q = K.L.filter((o) => o !== k && this.puo(o) && !o.palle?.su && !this.seduto(o) && hypot(o.x - k.x, o.z - k.z) < PALLE.compagni); if (!Q.length) return; const r = Q.splice(Math.floor(this.caso() * Q.length), 1)[0]; if (this.caso() < .7) K.manda('reazione', r, { che: 'ride' })
    const o = Q[0]; if (!o || k.palle.prese < 2 || this.L.length >= PALLE.insieme || this.caso() > .55 || this.bimbi(o)) return; const p = o.palle ??= { prese: 0, fine: -1e9 }; if (this.t - p.fine < 25) return
    Object.assign(p, { su: true, inPiedi: true, tiri: 1, tirate: 0, colpi: 0, visto: true, casa: { x: o.x, z: o.z }, era: o.stato, ultima: this.t }); if (o.fermo === 'passa') o.largo_ = null; o.fermo = 'palle'; this.fase(o, 'guarda', this.tra(1, 2.4))
  }
  fase(k, n, t = 1e9) { const N = k.palle; N.fase = n; N.t = 0; N.dura = t }
  vede(k) { const tu = this.K.tu; return hypot(tu.x - k.x, tu.z - k.z) < PALLE.insegue && abs(gira(atan2(tu.x - k.x, -(tu.z - k.z)) - k.rotta)) < 1.7 && this.K.M.libera(k.x, k.z, tu.x, tu.z) }
  /** Un protetto vicino a lui, a te, o a metà strada. */
  bimbi(k) { const { tu, M } = this.K; return M.bimbi(k.x, k.z, PALLE.bimbi) || M.bimbi(tu.x, tu.z, 6) || M.bimbi((k.x + tu.x) / 2, (k.z + tu.z) / 2, hypot(k.x - tu.x, k.z - tu.z) / 2 + 2) }
  /** La strada della palla: né un muro né un altro di loro. */
  sgombra(k) {
    const { tu, M, L } = this.K, X = tu.x - k.x, Z = tu.z - k.z, q = X * X + Z * Z || 1; if (!M.libera(k.x, k.z, tu.x, tu.z)) return false
    return !L.some((o) => { if (o === k || o.nascosto || o.capanna) return false; const t = ((o.x - k.x) * X + (o.z - k.z) * Z) / q; return t > .02 && t < 1 && hypot(k.x + X * t - o.x, k.z + Z * t - o.z) < .6 })
  }

  /** occupato: un dialogo, un filmato, una lite. */
  passo(dt, occupato = false) {
    this.t += dt; const K = this.K, tu = K.tu; if (!tu) return
    for (const k of K.L) {
      const N = k.palle; if (!N?.su) continue; if (k.lite || k.fase) { N.su = false; N.fine = this.t; continue } const l = hypot(tu.x - k.x, tu.z - k.z); if (occupato || l > PALLE.insegue + 8) { this.basta(k); continue } N.t += dt; this.uno(k, N, l, dt, tu)
    }
  }
  uno(k, N, l, dt, tu) {
    const K = this.K, B = K.banda, I = INDOLE_PALLE[k.id] ?? ALTRO, dove = atan2(tu.x - k.x, -(tu.z - k.z)), vede = this.vede(k); if (vede) N.visto = true
    k.cura += ((N.visto && N.fase !== 'presa' || N.fase === 'guarda' ? 1 : 0) - k.cura) * (1 - exp(-dt * 4)); k.verso_ = undefined
    if (N.fase === 'presa') { B.frena(k, dt); if (N.t > N.dura * .55 && !this.seduto(k)) B.volta(k, N.visto ? dove : N.verso, dt, 2.2); if (N.t < N.dura) return; return this.fase(k, N.visto ? 'guarda' : 'cerca', N.visto ? this.tra(.3, .9) * I.presto : this.tra(2.4, 3.6)) }
    if (N.fase === 'cerca') { // chi è stato? Si gira da dove è arrivata, poi da una parte e dall'altra
      B.frena(k, dt); if (!this.seduto(k)) B.volta(k, N.verso + .9 * sin(N.t * 1.9) * min(1, N.t), dt, 1.9); else if (N.t > 1 && l < PALLE.insegue && K.M.libera(k.x, k.z, tu.x, tu.z)) N.visto = true /* seduto si volta col busto */; if (N.visto) return this.fase(k, 'guarda', this.tra(.25, .7)); if (N.t > N.dura) { K.manda('reazione', k, { che: 'spalle' }); this.finita(k) } return
    }
    if (N.fase === 'guarda') {
      B.frena(k, dt); if (!this.seduto(k)) B.volta(k, dove, dt, 2.4); if (N.t < N.dura) return
      if (this.bimbi(k)) { K.manda('inchino', k); return this.finita(k) } if (N.tiri <= 0 || l > PALLE.insegue) { if (this.t - N.ultima > PALLE.quiete || N.tiri <= 0 && N.t > N.dura + 4) this.finita(k, l < 14); return }
      if (!N.inPiedi) return this.alza(k, N); if (l < PALLE.vicino) { if (!N.detto) { N.detto = true; K.manda('reazione', k, { che: 'corna' }) } if (N.t > N.dura + 3.5) { N.tiri = 0 } return } // troppo addosso per tirarla: te lo fa capire
      if (l > PALLE.lontano || !this.sgombra(k)) return this.fase(k, 'viene', this.tra(5, 8)); if (this.t < this.turno || abs(gira(dove - k.rotta)) > .45) return
      this.turno = this.t + this.tra(1.6, 3); N.tiri--; this.fase(k, 'tira', PALLE.gesto); K.manda('pallata', k, { mira: I.mira }); return
    }
    if (N.fase === 'alza') { const M = k.meta; if (!M || B.va(k, M, dt, 1.15, !!k.strada?.length)) { k.meta = k.strada?.shift() ?? null; if (!k.meta) { k.v = 0; N.inPiedi = true; this.fase(k, 'guarda', .2) } } else if (N.t > N.dura) { k.meta = null; k.strada = []; N.inPiedi = true; this.fase(k, 'guarda', .2) } return }
    if (N.fase === 'viene') { // cerca un posto da cui ti prende
      if (N.t > N.dura) { N.tiri = 0; return this.fase(k, 'guarda', .5) } if (l < PALLE.lontano - 2 && l > PALLE.vicino && vede && this.sgombra(k)) { N.pronto = (N.pronto ?? 0) + dt; if (N.pronto > .3) { N.pronto = 0; return this.fase(k, 'guarda', .15) } } else N.pronto = 0
      const g = max(3.5, l - 1) / l; B.verso(k, { x: tu.x + (k.x - tu.x) * (1 - g) * .6, z: tu.z + (k.z - tu.z) * (1 - g) * .6 }, dt, 1.5); return
    }
    if (N.fase === 'tira') { B.frena(k, dt); B.volta(k, dove, dt, 1.6); if (N.t > N.dura) { N.tirate++; this.fase(k, 'guarda', this.tra(.5, 2.2)) } }
  }
  /** Dalla panca si alza e si sposta dove c'è posto, dalla tua parte se si può. */
  alza(k, N) {
    const K = this.K, B = K.banda, tu = K.tu, a0 = atan2(tu.x - k.x, tu.z - k.z); N.sedia = k.sta; let p = null; for (const d of [1.9, 2.6, 3.3]) { for (const s of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, PI]) { const q = { x: k.x + d * sin(a0 + s), z: k.z + d * cos(a0 + s) }; if (B.libero(q.x, q.z, .4) && !B.P.tavolo.some((t) => hypot(t.x - q.x, t.z - q.z) < 1) && !K.L.some((o) => o !== k && hypot(o.x - q.x, o.z - q.z) < .8)) { p = q; break } } if (p) break }
    if (!p) { N.tiri = 0; return } B.manda(k, [p]); this.fase(k, 'alza', 7)
  }
  /** Una sua palla ti ha preso, o no. */
  esito(k, preso) { const N = k?.palle; if (!N?.su) return; if (preso) { N.colpi++; N.tiri = min(N.tiri, 1); if (this.caso() < .8 && !this.seduto(k)) this.K.manda('reazione', k, { che: 'ride' }) } }
  /** Per lui è finita lì: l'ultima occhiata, e torna a quello che faceva. */
  finita(k, saluta = false) { const N = k.palle; if (saluta && !this.seduto(k)) this.K.manda('reazione', k, { che: N.colpi || this.caso() < .4 ? 'ride' : this.caso() < .5 ? 'spolvera' : 'mento' }); this.basta(k) }
  basta(k) {
    const N = k.palle, K = this.K; if (!N?.su) return; N.su = false; N.fine = this.t; if (k.fermo !== 'palle') return; k.fermo = null; k.v = 0; if (k.nota) { k.nota.uso = .7; k.nota.poi = 6 }
    if (N.sedia && N.inPiedi || k.sta && hypot(k.sta.x - k.x, k.sta.z - k.z) > .5) { const s = N.sedia ?? k.sta; N.sedia = null; k.sta = null; if (k.stato === 'siede' || k.stato === 'mangia' || k.stato === 'parla') return void K.banda.manda(k, [s]) } N.sedia = null
    if (!k.meta && !k.sta && k.stato !== 'lavora') k.meta = K.posto(k); k.dopo ??= null; k.via_ = null
  }
}
