// La vernice dentro il mondo: chi c'è attorno, chi non si tocca, come reagisce chi viene colpito, gli sci che passano sulla scia.
// L'arma vera chiama solo `spruzza(da, dt, forza, colore)`, `palla(da, colore)`, `lascia()`; la granata `scoppio(p, colore)`. Non è un'arma che ferisce: niente panico, niente sangue.
import { indole } from './persona.js'
import { protetto } from './armi.js'
import { Carne } from './ferite-ossa.js'
import { NOMI, PELLE_GLSL, RUMORE, TINTE, Vernice } from './vernice.js'
import { Scia } from './vernice-scia.js'
import { Addosso } from './vernice-addosso.js'

/** Che cosa fa chi è colpito, secondo il carattere. gesto: quelli di stile-pista.js · insegue: secondi in cui ti viene dietro. */
export const REAZIONI = {
  ride: { gesti: ['esulta', 'pollice', 'saluta'], dice: ['Ahah, mi hai preso in pieno!', 'Bella questa. Adesso però tocca a te.', 'Guarda che roba, sembro un quadro!', 'Ah, ma allora vuoi la guerra!'] },
  pulisce: { gesti: ['spolvera', 'guanti', 'allarga'], dice: ['Oh no, la giacca nuova…', 'E adesso questa come va via?', 'Ma dai, sono tutto appiccicoso.', 'Ma che cos’è, vernice?'] },
  arrabbiato: { gesti: ['sbraccia', 'mano', 'addita'], dice: ['Ma sei scemo?', 'La giacca me la ripaghi, hai capito?', 'Ma ti sembra divertente?', 'Guarda come mi hai ridotto!'] },
  insegue: { gesti: ['addita', 'pugno'], insegue: 14, dice: ['Vieni qui che ti sistemo io!', 'Scappa, scappa, tanto ti prendo!', 'Adesso ti faccio vedere io!'] },
}
export const PRESO = ['Preso! Adesso pulisci.', 'Eccoti. La prossima volta mira a qualcun altro.', 'Fine della corsa, pittore.'], MASCHERA = ['Non vedo niente!', 'La maschera! Non vedo più niente!', 'Aspetta, aspetta, sono cieco!'], BASTA = ['Adesso basta, hai capito?', 'Ancora? Ma allora lo fai apposta!']
const CARATTERE = { tranquillo: 'pulisce', prudente: 'pulisce', imbranato: 'ride', curioso: 'ride', giocoliere: 'ride', testardo: 'arrabbiato', esperto: 'arrabbiato', garista: 'insegue', velocista: 'insegue' }
/** La reazione di uno: sempre la stessa per la stessa persona, salvo che la terza volta si arrabbiano tutti. */
export const reazione = (nome, volte = 1) => (volte > 2 && CARATTERE[nome] !== 'insegue' ? 'arrabbiato' : CARATTERE[nome] ?? 'pulisce')
const uno = (l) => l[Math.random() * l.length | 0]

export class VerniceInGioco {
  /** mondo: Mondo · gente: chi scia · quota(x, z): la neve com'è disegnata · dice(n, testo, secondi, alto, peso, motivo) · tronco: quello di armi.js · rifugi(rif, parte, che): la gente dei rifugi, che ha i suoi gesti. */
  constructor({ mondo, gente, quota, dice, tronco = null, rifugi = null }) { Object.assign(this, { M: mondo, gente, quota, dice, tronco, rifugi, fatto: false, sporchi: new Map(), sci: new WeakMap(), L: [], d: null }) }
  crea() {
    if (this.fatto) return this.V; this.fatto = true; const M = this.M; this.A = new Addosso({ gente: (x, z, r) => this.attorno(x, z, r), colpito: (p, parte, q) => this.colpito(p.rif, parte, q) })
    this.V = new Vernice(M.scena, { quota: this.quota, mondo: M, tronco: this.tronco, protetti: (x, z, r) => this.protetti(x, z, r), addosso: (q) => this.A.prova(q), vento: () => M.vento ?? [0, 0] })
    this.V.scia = new Scia(M.scena, { quota: this.quota, U: this.V.U, pelle: PELLE_GLSL, rumore: RUMORE, tinta: (k) => TINTE[NOMI[k]], vietato: (x, y, z) => this.V.vietato(x, y, z) }); this.V.scalda(); return this.V
  }
  spruzza(...a) { return this.crea().spruzza(...a) }
  palla(...a) { return this.crea().palla(...a) }
  scoppio(...a) { return this.crea().scoppio(...a) }
  lascia() { this.V?.lascia() }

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

  // ───────── Come reagisce
  colpito(n, parte, q) {
    if (protetto(n)) return; const S = this.sporchi.get(n) ?? { volte: 0, dopo: -9, t: 0 }; this.sporchi.set(n, S); const t = this.V.t; if (t < S.dopo) return // un getto intero è un colpo solo
    S.volte++; S.dopo = t + 2.2; const pista = this.gente?.lista.includes(n), nome = pista ? indole(n).nome : null, che = S.che = reazione(nome, S.volte), R = REAZIONI[che]; if (!pista) return void this.rifugi?.(n, parte, S.volte > 2 ? 'arrabbiato' : 'pulisce')
    if (n.azione?.terra || n.giu) return
    if (parte === 'testa') { S.maschera = 1.1; n.gesto = { nome: 'occhiali', t: 0, dura: 2.3, lato: 1 }; n.ferma_ = 1.6; this.dice(n, uno(MASCHERA), 2.4, 2.35, 3, 'ha la vernice sulla maschera'); S.poi = 2.4; return } // prima ci vede, poi si arrabbia
    this.reagisci(n, S, R)
  }
  reagisci(n, S, R) { S.poi = 0; n.gesto = { nome: uno(R.gesti), t: 0, dura: 2, lato: 1 }; this.dice(n, uno(S.volte > 2 ? BASTA : R.dice), 3, 2.35, 3, 'l’hai sporcato di vernice'); if (R.insegue && n.stato === 'scia') { S.insegue = R.insegue; S.v = n.v } }

  passo(dt, d) {
    if (!this.fatto) return; this.V.passo(dt); this.A.passo(dt); this.d = d
    for (const [n, S] of this.sporchi) {
      if (n.vivo === false) { this.A.lava(n); this.sporchi.delete(n); continue } const o = n.corpoVero ?? n.ossuto ?? this.gente?.corpi?.pronti?.get(n); if (o?.carne) this.A.tieni(n, o.carne)
      if (S.maschera > 0 && (S.maschera -= dt) <= 0) this.A.strofina(n, 'testa')
      if (S.poi > 0 && (S.poi -= dt) <= 0 && !n.giu && !n.azione) this.reagisci(n, S, REAZIONI[S.che])
      if (S.insegue > 0 && d) { S.insegue -= dt; const l = Math.hypot(n.x - d.x, n.z - d.z); if (n.giu || n.azione || S.insegue <= 0 || l > 90) { S.insegue = 0; n.v = S.v } else { n.v = Math.min(15, Math.max(S.v, (d.v ?? 0) + 2.2)); if (l < 5) { S.insegue = 0; n.v = Math.min(S.v, Math.max(3, d.v ?? 0)); n.gesto = { nome: 'pugno', t: 0, dura: 1.8, lato: 1 }; this.dice(n, uno(PRESO), 2.6, 2.35, 3, 'ti ha raggiunto') } } }
    }
    // gli sci di chi passa: i tuoi e quelli della gente vicina. Chi è protetto non se la porta via
    const s = this.V.scia; if (!s.m.visible) return; if (d) { this.passa(d, d.x, d.z, d.rotta ?? 0, !d.aria); s.aggiorna(d.x, d.z) } for (const n of this.gente?.lista ?? []) if (n.vivo && !protetto(n) && n.stato === 'scia' && !n.salto && d && Math.hypot(n.x - d.x, n.z - d.z) < 45) this.passa(n, n.x, n.z, n.yaw ?? 0, true)
  }
  passa(n, x, z, verso, terra) { let S = this.sci.get(n); if (!S) this.sci.set(n, (S = [{}, {}])); if (!terra) { S[0] = {}; S[1] = {}; return } for (const i of [0, 1]) { const l = i ? 0.11 : -0.11; this.V.scia.passa(S[i], x + Math.cos(verso) * l, z + Math.sin(verso) * l, this.V.t) } }
  /** La neve caduta in tutto (metri): copre macchie e scia. */
  nevica(scesa) { this.V?.scia.riempi(scesa) }
  via() { if (!this.fatto) return; for (const n of this.sporchi.keys()) this.A.lava(n); this.sporchi.clear(); this.V.via() }
}
