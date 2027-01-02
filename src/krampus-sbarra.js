// Cammini nel villaggio e due di loro ti si mettono davanti, spalla a spalla, a braccia conserte. Provi a passare di lato: si spostano con te. Aspetti un attimo: uno dà di gomito all'altro e ti aprono la strada. Cambi strada: ridono.
// È una prepotenza per gioco, non una lite: non toccano, non spingono, e se vai dritto si aprono. Mai coi bambini vicino, mai a un amico, mai sugli sci.
// Qui c'è chi decide, senza grafica (prove/krampus-sbarra.mjs). I gesti sono quelli di krampus-vicino.js; il passo di lato passa da krampus-guida.js (k.passetto).
const { hypot, min, max, atan2, sin, cos, abs, exp } = Math, gira = (a) => atan2(sin(a), cos(a)), lim = (v, a, b) => min(b, max(a, v))

/** dopo: secondi che devi camminare; da, a: metri davanti a te dove devono trovarsi; campo: mezzo angolo; davanti: a quanti metri si piazzano, dal minimo al massimo; mezzo: quanto sta ognuno dal centro; corsa: di quanto, al massimo, si spostano di lato; svelto: a che velocità; aggira: metri di lato oltre i quali sei passato; apre: quanto si scosta ognuno. */
export const SBARRA = { passo: .28, dopo: 2, da: 2.5, a: 10, campo: 1.05, davanti: [3.5, 11], mezzo: .46, corsa: 1.3, svelto: .75, aggira: 2.1, vicino: 3.4, apre: 1.05 }
/** Quanto è da lui, da 0 a 1. */
export const PREPOTENTE = { murl: .75, vroni: .5, zottel: .95, zack: .6, perchta: .7, ploff: .8, lumpi: .1, gidi: .2, urschl: .5, hias: .45, hois: .5, burga: .7, vigil: .15, nandl: .1 }

export class Sbarra {
  constructor(K) { this.K = K; this.perche = null /* l'ultimo motivo per cui non l'hanno fatto: serve alle prove */; let n = 1471; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.S = null; this.aperta = 0 /* secondi in cui anche gli altri ti lasciano passare */; this.cammini = 0; this.poi = 0; this.gia = [] }
  get A() { return this.K.accorge }
  tra(a, b) { return a + (b - a) * this.caso() }
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; this.aperta = max(0, this.aperta - dt); const u = this.A.v, no = occupato || tu.giu || !tu.piedi || K.lite.freddo > 0 || !!tu.arma
    this.cammini = u.v > SBARRA.passo && u.v < 3.4 ? this.cammini + dt : max(0, this.cammini - 2 * dt); if (this.S) { if (no) return this.lascia(); return this.scena(dt) }
    if ((this.poi -= dt) > 0 || no || this.cammini < SBARRA.dopo) return; this.poi = this.tra(.8, 2); this.parte(tu, u)
  }
  parte(tu, u) {
    const K = this.K, g = atan2(u.x, -u.z), L = K.L.filter((k) => { const l = hypot(k.x - tu.x, k.z - tu.z); return l > SBARRA.da && l < SBARRA.a && abs(gira(atan2(k.x - tu.x, -(k.z - tu.z)) - g)) < SBARRA.campo && K.b(k) < 2 && this.A.libero(k) && !k.fermo && k.stato !== 'siede' && k.stato !== 'mangia' && !this.A.scavalca(k) }).map((k) => ({ k, v: PREPOTENTE[k.id] + .7 * this.caso() - (this.gia.includes(k.id) ? .6 : 0) })).sort((a, b) => b.v - a.v)
    this.perche = null; if (L.length < 2) { this.perche = 'pochi ' + L.length; return } const due = [L[0].k, L[1].k], m = (PREPOTENTE[due[0].id] + PREPOTENTE[due[1].id]) / 2
    const bimbi = due.some((k) => K.M.bimbi(k.x, k.z, 16)) || K.M.bimbi(tu.x, tu.z, 16); if (bimbi || this.caso() > .1 + .6 * m) { this.perche = bimbi ? 'bimbi' : 'non gli va'; this.poi = this.tra(25, 60); return }
    // il posto più vicino a te in cui arrivano, tutti e due, prima di te
    let c = null; for (let D = SBARRA.davanti[0]; D <= SBARRA.davanti[1] && !c; D += .75) { const q = { x: tu.x + sin(g) * D, z: tu.z - cos(g) * D }, T = 1.8 + max(...due.map((k) => hypot(k.x - q.x, k.z - q.z) / ((k.chi.passo || 1) * 1.3 * min(1, (k.fatica ?? 1) / .42)))); if (D - u.v * T > 2.3) c = q } if (!c) { this.perche = 'tardi'; return }
    const nx = cos(g), nz = sin(g), lato = (k) => (k.x - tu.x) * nx + (k.z - tu.z) * nz; due.sort((a, b) => lato(a) - lato(b))
    for (const w of [-1.9, -SBARRA.mezzo, SBARRA.mezzo, 1.9]) if (!this.A.B.libero(c.x + nx * w, c.z + nz * w, .4)) { this.perche = 'posto ' + w; return } // non c'è posto per stare in due: qui no
    if (due.some((k) => !K.M.libera(k.x, k.z, c.x, c.z))) { this.perche = 'muro'; return }
    for (const k of due) { k.fermo = 'aiuto'; k.via_ = null } this.gia = due.map((k) => k.id); this.S = { due, c, nx, nz, g, w: 0, fase: 'va', dietro: 0, t: 0, tot: 0, fermo: 0, regge: this.tra(2.2, 5.5), pronto: this.tra(.2, .5), conserte: [this.tra(.1, .5), this.tra(.5, 1.3)] }; K.manda('sbarra', due[0], { con: due[1].id })
  }
  /** Dove deve stare il numero i dei due, spostati di w lungo la riga. */
  posto(i, w = this.S.w, mezzo = SBARRA.mezzo) { const S = this.S, q = w + (i ? mezzo : -mezzo); return { x: S.c.x + S.nx * q, z: S.c.z + S.nz * q } }
  /** Ci va senza rallentare prima: la frenata di chi arriva, nella neve fonda, gli mangiava due secondi. */
  corri(k, p, dt, f) { const K = this.K; if (K.M.libera(k.x, k.z, p.x, p.z)) { k.via_ = null; K.banda.va(k, { ...p, giusto: true }, dt, f, true) } else K.banda.verso(k, p, dt, f) }
  /** Un passo di lato con la faccia verso di te. */
  lato(k, p, dt, v) {
    const B = this.K.banda, dx = p.x - k.x, dz = p.z - k.z, l = hypot(dx, dz), m = l < .04 ? 0 : min(v, l * 3), q = k.passetto ??= { px: 0, pz: 0, punta: 0 }, e = min(1, dt * 5); q.px += ((l ? dx / l * m : 0) - q.px) * e; q.pz += ((l ? dz / l * m : 0) - q.pz) * e; q.punta = B.t + .15
    k.v = hypot(q.px, q.pz); const x = k.x + q.px * dt, z = k.z + q.pz * dt; if (B.intorno) B.intorno.muovi(k, x, z); else { k.x = x; k.z = z } k.via_ = null; return l
  }
  scena(dt) {
    const S = this.S, K = this.K, B = K.banda, tu = K.tu, u = this.A.v; if (S.due.some((k) => k.fermo !== 'aiuto' || k.fase || k.lite)) return this.lascia(); S.t += dt; S.tot += dt
    // dove sei rispetto alla riga: lungo (quanto manca) e di lato
    const rx = tu.x - S.c.x, rz = tu.z - S.c.z, manca = -(rx * sin(S.g) - rz * cos(S.g)), w = rx * S.nx + rz * S.nz, chiude = (u.x * sin(S.g) - u.z * cos(S.g)), faccia = (k, v = 2.4) => B.volta(k, atan2(tu.x - k.x, -(tu.z - k.z)), dt, v)
    for (const k of S.due) k.cura += ((S.fase === 'va' ? .5 : 1) - k.cura) * (1 - exp(-dt * 6))
    if (S.fase === 'va') {
      if (manca < 1.1 || hypot(rx, rz) > 13 || S.tot > 11 || abs(w) > 3.2) return this.lascia() // sei già passato, o hai cambiato strada: non ci sono arrivati
      // se cammini più svelto di quanto pensavano si spostano indietro con la riga, e se pieghi un po' ti vengono davanti lo stesso
      const sw = S.w + lim(lim(w, -SBARRA.corsa, SBARRA.corsa) - S.w, -.5 * dt, .5 * dt), su = manca < 2.5 && S.dietro < 2.5 ? max(0, chiude) * dt : 0, cx = S.c.x + sin(S.g) * su, cz = S.c.z - cos(S.g) * su
      if ([-1, 1].every((s) => { const q = sw + s * (SBARRA.mezzo + .35); return B.libero(cx + S.nx * q, cz + S.nz * q, .3) })) { S.c.x = cx; S.c.z = cz; S.dietro += su; S.w = sw }
      let arrivati = 0; S.due.forEach((k, i) => { const p = this.posto(i), l = hypot(p.x - k.x, p.z - k.z); if (S.qui?.[i] || l < .7) { (S.qui ??= [])[i] = true; k.passetto ??= { px: sin(k.rotta) * k.v, pz: -cos(k.rotta) * k.v, punta: 0 }; this.lato(k, p, dt, 1.05); if (faccia(k) < .5 && l < .3) arrivati++ } else this.corri(k, p, dt, 1.45 / max(.42, k.fatica ?? 1) /* nella neve fonda allungano il passo */) }); if (arrivati === 2) { S.fase = 'sta'; S.t = 0 } return
    }
    if (S.fase === 'sta') {
      S.due.forEach((k, i) => { if (S.conserte[i] != null && (S.conserte[i] -= dt) < 0) { S.conserte[i] = null; this.A.fa(k, 'braccia', { tieni: true }, true) } })
      if (abs(gira(atan2(u.x, -u.z) - S.g)) > 1.7 && u.v > .5 && manca > 2.5 || manca > 9) return this.ridono() // ci hai ripensato
      if (abs(w) > SBARRA.aggira && manca < 2.6 || manca < -.3) return this.ridono() // gli hai girato attorno
      if (manca < 1.05 && abs(w - S.w) < .9 && chiude > .25) return this.aprono(true) // vai dritto: non è il caso di litigare
      // ti seguono di lato, un attimo dopo, mai fino in capo al mondo
      const voglio = manca < SBARRA.vicino + 1.5 ? lim(w, -SBARRA.corsa, SBARRA.corsa) : S.w; if (abs(voglio - S.w) > .35) S.ritardo = (S.ritardo ?? 0) + dt; else if (abs(voglio - S.w) < .08) S.ritardo = 0
      if ((S.ritardo ?? 0) > S.pronto) { const d = lim(voglio - S.w, -SBARRA.svelto * dt, SBARRA.svelto * dt), a = this.posto(0, S.w + d, SBARRA.mezzo + .35), b = this.posto(1, S.w + d, SBARRA.mezzo + .35); if (B.libero(a.x, a.z, .3) && B.libero(b.x, b.z, .3)) S.w += d }
      S.due.forEach((k, i) => { this.lato(k, this.posto(i), dt, SBARRA.svelto); faccia(k) })
      if (manca < SBARRA.vicino && u.v < .3) S.fermo += dt; if (S.fermo > S.regge || S.tot > 24) return this.aprono(false); return
    }
    // si scostano uno di qua e uno di là, e ti guardano passare
    S.due.forEach((k, i) => { if (S.fase === 'apre' && S.t > (i === S.primo ? .5 : .95)) this.lato(k, this.posto(i, S.w, SBARRA.mezzo + SBARRA.apre * .8), dt, .9); else if (S.fase === 'apre') this.lato(k, this.posto(i), dt, .3); else B.frena(k, dt); faccia(k, 1.8); if (S.fase === 'apre' && S.t > 1.35 + .5 * i && !(S.detto?.[i])) { (S.detto ??= [])[i] = true; if (i === S.primo || this.caso() < .4) this.A.fa(k, 'prego', {}, true) } })
    if (S.t > S.resta || S.fase === 'apre' && S.t > 2.5 && manca < -1.6) this.lascia()
  }
  aprono(subito) { const S = this.S; S.primo = this.caso() < .5 ? 0 : 1; S.fase = 'apre'; this.aperta = 14; for (const k of this.K.L) if (k.nota) k.nota.deciso = 0; /* chi prima non si spostava ci ripensa */ S.t = subito ? .5 : 0; S.resta = this.tra(6, 8.5); this.sciogli(); if (!subito) this.A.fa(S.due[S.primo], 'gomito', { lato: S.primo ? -1 : 1, a: S.due[1 - S.primo].id }, true); this.K.manda('apre', S.due[S.primo], { subito }) }
  ridono() { const S = this.S, i = this.caso() < .5 ? 0 : 1; S.fase = 'ride'; S.t = 0; S.resta = this.tra(2.4, 3.6); this.sciogli(); this.A.fa(S.due[i], 'ride', {}, true); if (this.caso() < .7) this.A.fa(S.due[1 - i], this.caso() < .5 ? 'corna' : 'mento', {}, true); this.K.manda('aggirati', S.due[i], {}) }
  /** Giù le braccia. */
  sciogli() { for (const k of this.S.due) this.K.manda('basta', k, { che: 'braccia' }) }
  lascia() { const S = this.S; this.poi = this.tra(90, 200); if (!S) return; if (S.fase === 'sta') this.sciogli(); this.S = null; for (const k of S.due) { k.passetto = null; if (k.fermo !== 'aiuto') continue; k.v = min(k.v, .5); k.via_ = null; k.nota.att = .3; k.nota.poi = max(k.nota.poi, 3); this.A.torna(k) } }
}
