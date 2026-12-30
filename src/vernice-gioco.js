// La vernice dentro il mondo: chi c'è attorno, chi non si tocca, come reagisce chi viene colpito, gli sci che passano sulla scia.
// L'arma vera chiama solo `spruzza(da, dt, forza, colore)`, `palla(da, colore)`, `lascia()`; la granata `scoppio(p, colore)`. Non è un'arma che ferisce: niente panico, niente sangue.
import { indole } from './persona.js'
import { protetto } from './armi.js'
import { VENTO } from './vento.js'
import { vivo } from './vivo.js'
import { Carne } from './ferite-ossa.js'
import { NOMI, PELLE_GLSL, TINTE } from './vernice-pelle.js'
import { RUMORE, Vernice } from './vernice.js'
import { VerniceMezzi } from './vernice-mezzi.js'
import { Scia } from './vernice-scia.js'
import { Addosso } from './vernice-addosso.js'
import { sue } from './voci-gente.js'

/** Che cosa fa chi è colpito, secondo il carattere. gesto: quelli di stile-pista.js · insegue: secondi in cui ti viene dietro. */
export const REAZIONI = {
  ride: { gesti: ['esulta', 'pollice', 'saluta'], dice: ['Ahah, mi hai preso in pieno!', 'Bella questa. Adesso però tocca a te.', 'Guarda che roba, sembro un quadro!', 'Ah, ma allora vuoi la guerra!'] },
  pulisce: { gesti: ['spolvera', 'guanti', 'allarga'], dice: ['Oh no, la giacca nuova…', 'E adesso questa come va via?', 'Ma dai, sono tutto appiccicoso.', 'Ma che cos’è, vernice?'] },
  arrabbiato: { gesti: ['sbraccia', 'mano', 'addita'], dice: ['Ma sei scemo?', 'La giacca me la ripaghi, hai capito?', 'Ma ti sembra divertente?', 'Guarda come mi hai ridotto!'] },
  insegue: { gesti: ['addita', 'pugno'], insegue: 14, dice: ['Vieni qui che ti sistemo io!', 'Scappa, scappa, tanto ti prendo!', 'Adesso ti faccio vedere io!'] },
}
export const PRESO = ['Preso! Adesso pulisci.', 'Eccoti. La prossima volta mira a qualcun altro.', 'Fine della corsa, pittore.'], MASCHERA = ['Non vedo niente!', 'La maschera! Non vedo più niente!', 'Aspetta, aspetta, sono cieco!'], BASTA = ['Adesso basta, hai capito?', 'Ancora? Ma allora lo fai apposta!']
export const CARATTERE = { tranquillo: 'pulisce', prudente: 'pulisce', imbranato: 'ride', curioso: 'ride', giocoliere: 'ride', testardo: 'arrabbiato', esperto: 'arrabbiato', garista: 'insegue', velocista: 'insegue' }
/** La reazione di uno: sempre la stessa per la stessa persona, salvo che la terza volta si arrabbiano tutti. */
export const reazione = (nome, volte = 1) => (volte > 2 && CARATTERE[nome] !== 'insegue' ? 'arrabbiato' : CARATTERE[nome] ?? 'pulisce')
const uno = (l) => l[Math.random() * l.length | 0]

export class VerniceInGioco {
  /** mondo: Mondo · gente: chi scia · quota(x, z): la neve com'è disegnata · dice(n, testo, secondi, alto, peso, motivo) · tronco: quello di armi.js · rifugi(rif, parte, che): la gente dei rifugi, che ha i suoi gesti. */
  constructor({ mondo, gente, quota, dice, tronco = null, rifugi = null, tuta = null, suoni = null }) { Object.assign(this, { M: mondo, gente, quota, dice, tronco, rifugi, tuta, suoni, tinta: 'fucsia', fatto: false, sporchi: new Map(), sci: new WeakMap(), L: [], d: null }) }
  crea() {
    if (this.fatto) return this.V; this.fatto = true; const M = this.M; this.A = new Addosso({ gente: (x, z, r) => this.attorno(x, z, r), colpito: (p, parte, q) => this.colpito(p.rif, parte, q) })
    this.V = new Vernice(M.scena, { quota: this.quota, mondo: M, tronco: this.tronco, protetti: (x, z, r) => this.protetti(x, z, r), addosso: (q) => this.A.prova(q), vento: () => [VENTO.x * 9 * VENTO.qui, VENTO.z * 9 * VENTO.qui] })
    this.V.scia = new Scia(M.scena, { quota: this.quota, U: this.V.U, pelle: PELLE_GLSL, rumore: RUMORE, tinta: (k) => TINTE[NOMI[k]], vietato: (x, y, z) => this.V.vietato(x, y, z) }); this.V.batte = (dove, q) => this.suona(dove, q); this.V.mezzi = new VerniceMezzi(this.V, M); this.V.scalda(); return this.V
  }
  spruzza(...a) { return this.crea().spruzza(...a) }
  palla(...a) { return this.crea().palla(...a) }
  scoppio(...a) { return this.crea().scoppio(...a) }
  lascia() { this.V?.lascia() }
  /** Da armi.js, a ogni quadro col grilletto premuto: { bocca, dir, dt, vx, vz }; null quando si lascia. */
  getto(q) {
    const s = this.suoni; if (!q) { this.lascia(); s?.getto?.(0); return false } const D = this.da ??= {}, b = q.bocca, v = q.dir; D.dx = v.x; D.dy = v.y; D.dz = v.z; D.vx = q.vx ?? 0; D.vy = this.scende ?? 0; D.vz = q.vz ?? 0; D.x = b.x + D.vx * q.dt; D.y = b.y + D.vy * q.dt; D.z = b.z + D.vz * q.dt // la bocca arriva dalla posa di prima: quando si disegna chi spara è già più avanti
    const esce = this.spruzza(D, q.dt, 1, this.tinta); s?.getto?.(esce ? 1 : 0, 0.3); if (esce) this.V.scrivi(0); return esce
  }
  /** Da granate.js, quando la granata si rompe: { x, y, z, vx, vz, colore, raggio }. */
  scoppia(q) { this.scoppio({ raggio: 4, ...q }, q.colore ?? this.tinta) }
  /** Il rumore di quello che batte: una decina al secondo al massimo, le gocce non si sentono. */
  suona(dove, q) {
    const s = this.suoni, d = this.d, t = this.V.t; if (!s?.spiaccica || !d || q.figlia || q.r < 0.012 || t - (this.suonato ?? -9) < (q.sola ? 0.03 : 0.1)) return; const x = q.x - d.x, z = q.z - d.z, l = Math.hypot(x, z); if (l > 45) return
    this.suonato = t; s.spiaccica(dove, l, Math.sin(Math.atan2(x, -z) - (d.rotta ?? 0)) * 0.8, q.sola ? 1 : 0.28)
  }

  /** Bambini, scuola di sci e maestri, in pista e ai rifugi, anche se in quel momento non si disegnano. */
  protetti(x, z, r) {
    const L = []; for (const n of this.gente?.lista ?? []) if (n.vivo && protetto(n) && Math.hypot(n.x - x, n.z - z) < r) L.push(n)
    for (const g of this.M.persone?.gruppi ?? []) for (const { rif: p } of g.gente ?? []) if (p && protetto(p) && p.stato !== 'via' && Math.hypot(p.x - x, p.z - z) < r) L.push(p); return L
  }
  attorno(x, z, r) {
    const L = this.L; L.length = 0
    for (const n of this.gente?.lista ?? []) if (n.vivo && Math.hypot(n.x - x, n.z - z) < r) { const o = n.corpoVero ?? n.ossuto ?? this.gente.corpi?.pronti?.get(n); L.push({ x: n.x, y: n.y, z: n.z, r: 0.33, alto: n.azione?.alto ?? (n.fai === 'seduto' ? 1.15 : 1.78), protetto: protetto(n), carne: o?.carne, rif: n }) }
    for (const g of this.M.persone?.gruppi ?? []) if (g.pronto) for (const p of g.gente) { const q = p.rif; if (q.stato === 'via' || Math.hypot(q.x - x, q.z - z) >= r) continue; const vieta = protetto(q); L.push({ x: q.x, y: q.y, z: q.z, r: q.r ?? 0.32, alto: q.alto, protetto: vieta, carne: vieta ? null : this.carneDi(p), rif: q }) } return L
  }
  carneDi(p) { if (p.carne?.riga !== p.riga || !p.carne.viva) p.carne = new Carne(p.riga, () => p.maglie[1] ?? p.gruppo.maglia[2] ?? p.maglie[0]); return p.carne }

  /** Ti sporchi anche tu: uno schizzo che ti torna addosso, la scia che ti salta sui pantaloni. `tuta()` dà la maglia di atleta.js; da: dove arriva, visto da te (0 davanti, + a destra). */
  tuo(da, gamba, R, c) {
    const m = this.mia ??= this.tuta?.(), F = m?.material.userData.schizzi; if (!F) return false; const g = m.geometry, D = g.attributes.disegno, N = g.attributes.normal, x = -Math.sin(da), z = Math.cos(da), h = gamba ? 0.25 + 0.45 * Math.random() : 1 + 0.35 * Math.random(), lato = (Math.random() - 0.5) * 0.3; let i0 = -1, voto = -1e9
    for (let i = 0; i < D.count; i += 3) { const w = D.getW(i); if (gamba ? w > 0.5 : w < 0.5 || w > 1.5) continue; const v = N.getX(i) * x + N.getZ(i) * z - Math.abs(D.getY(i) - h) * 5 - Math.abs(D.getX(i) * z - D.getZ(i) * x - lato) * 2; if (v > voto) { voto = v; i0 = i } }
    if (i0 >= 0) F.metti({ x: D.getX(i0), y: D.getY(i0), z: D.getZ(i0) }, R, c, R * 1.2, { x: N.getX(i0), y: N.getY(i0), z: N.getZ(i0) }); return i0 >= 0
  }
  miei(dt, d) {
    const F = this.mia?.material.userData.schizzi; if (F) F.U.vernOra.value = this.V.t; if (!d) return; this.dopoMio = Math.max(0, (this.dopoMio ?? 0) - dt); if (this.dopoMio > 0) return; const rotta = d.rotta ?? 0, y0 = d.y ?? this.quota(d.x, d.z)
    for (const q of this.V.volo) { const x = q.x - d.x, z = q.z - d.z; if (q.t < 0.12 && !q.figlia || x * x + z * z > 0.2 || q.y < y0 || q.y > y0 + 1.7) continue; if (q.figlia || (q.vx - (d.vx ?? 0)) * x + (q.vz - (d.vz ?? 0)) * z < 0) { this.tuo(Math.atan2(x, -z) - rotta, q.y - y0 < 0.8, Math.max(0.014, q.r * 2), q.c); this.dopoMio = 0.35; q.t = 99; return } }
  }

  // ───────── Come reagisce
  colpito(n, parte, q) {
    if (protetto(n)) return; this.suona(parte === 'testa' ? 'maschera' : 'giacca', q); const S = this.sporchi.get(n) ?? { volte: 0, dopo: -9, t: 0 }; this.sporchi.set(n, S); const t = this.V.t; if (t < S.dopo) return // un getto intero è un colpo solo
    S.volte++; S.dopo = t + 2.2; const pista = this.gente?.lista.includes(n), nome = pista ? indole(n).nome : null, che = S.che = reazione(nome, S.volte), R = REAZIONI[che]; if (S.volte === 3) vivo.manda('reato', { tipo: 'danni', x: n.x, z: n.z, gravita: 0.4 }) // un dispetto è un dispetto: conta poco, e solo se insisti
    if (!pista) { vivo.manda('ricordo', { rif: n, fatto: 'spavento' }); return void this.rifugi?.(n, parte, S.volte) } // ai rifugi se lo ricordano, come una palla di neve
    if (n.azione?.terra || n.giu) return
    if (parte === 'testa') { S.maschera = 1.1; n.gesto = { nome: 'occhiali', t: 0, dura: 2.3, lato: 1 }; n.ferma_ = 1.6; this.dice(n, uno(MASCHERA), 2.4, 2.35, 3, 'ha la vernice sulla maschera'); S.poi = 2.4; return } // prima ci vede, poi si arrabbia
    this.reagisci(n, S, R)
  }
  reagisci(n, S, R) { S.poi = 0; n.gesto = { nome: uno(R.gesti), t: 0, dura: 2, lato: 1 }; this.dice(n, uno(sue(n, S.volte > 2 ? BASTA : R.dice)), 3, 2.35, 3, 'l’hai sporcato di vernice'); if (R.insegue && n.stato === 'scia') { S.insegue = R.insegue; S.v = n.v } }

  passo(dt, d) {
    if (!this.fatto) return; this.V.passo(dt); if (d) this.V.mezzi.prepara(d.x, d.z); this.A.passo(dt); { const y = d ? d.y ?? this.quota(d.x, d.z) : null; if (y !== null && this.yPrima != null && dt > 0) { const v = (y - this.yPrima) / dt; this.scende = Math.abs(v) < 30 ? (this.scende ?? v) + (v - (this.scende ?? v)) * Math.min(1, dt * 12) : 0 } this.yPrima = y } this.d = d; this.miei(dt, d)
    for (const [n, S] of this.sporchi) {
      if (n.vivo === false) { this.A.lava(n); this.sporchi.delete(n); continue } const o = n.corpoVero ?? n.ossuto ?? this.gente?.corpi?.pronti?.get(n); if (o?.carne) this.A.tieni(n, o.carne)
      if (S.maschera > 0 && (S.maschera -= dt) <= 0) this.A.strofina(n, 'testa')
      if (S.poi > 0 && (S.poi -= dt) <= 0 && !n.giu && !n.azione) this.reagisci(n, S, REAZIONI[S.che])
      if (S.insegue > 0 && d) { S.insegue -= dt; const l = Math.hypot(n.x - d.x, n.z - d.z); if (n.giu || n.azione || S.insegue <= 0 || l > 90) { S.insegue = 0; n.v = S.v } else { n.v = Math.min(15, Math.max(S.v, (d.v ?? 0) + 2.2)); if (l < 5) { S.insegue = 0; n.v = Math.min(S.v, Math.max(3, d.v ?? 0)); n.gesto = { nome: 'pugno', t: 0, dura: 1.8, lato: 1 }; this.dice(n, uno(PRESO), 2.6, 2.35, 3, 'ti ha raggiunto') } } }
    }
    // gli sci di chi passa: i tuoi e quelli della gente vicina. Chi è protetto non se la porta via
    const s = this.V.scia; if (!s.m.visible) return; if (d) { this.passa(d, d.x, d.z, d.rotta ?? 0, !d.aria); s.aggiorna(d.x, d.z) } for (const n of this.gente?.lista ?? []) if (n.vivo && !protetto(n) && n.stato === 'scia' && !n.salto && d && Math.hypot(n.x - d.x, n.z - d.z) < 45) this.passa(n, n.x, n.z, n.yaw ?? 0, true)
  }
  passa(n, x, z, verso, terra) { let S = this.sci.get(n); if (!S) this.sci.set(n, (S = [{}, {}])); if (!terra) { S[0] = {}; S[1] = {}; return } for (const i of [0, 1]) { const l = i ? 0.11 : -0.11; const era = S[i].ha ?? 0; this.V.scia.passa(S[i], x + Math.cos(verso) * l, z + Math.sin(verso) * l, this.V.t); if (n === this.d && S[i].ha > era + 0.02 && !(this.dopoMio > 0) && Math.random() < 0.12) { this.dopoMio = 0.5; this.tuo(i ? 0.6 : -0.6, true, 0.02 + 0.02 * Math.random(), S[i].c) } } }
  /** La neve caduta in tutto (metri): copre macchie e scia. */
  nevica(scesa) { this.V?.scia.riempi(scesa) }
  via() { if (!this.fatto) return; this.suoni?.getto?.(0); this.mia?.material.userData.schizzi?.lava(); for (const n of this.sporchi.keys()) this.A.lava(n); this.sporchi.clear(); this.V.via() }
}
