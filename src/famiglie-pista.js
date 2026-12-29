// La traccia si condivide in metri di pista, non in secondi. Il bambino vede
// la curva del genitore e la ripercorre coi propri tempi, anche se rallenta.
import { CARATTERI } from './cervello.js'
import { tecnica } from './tecnica.js'

const fra = (a, b) => a + (b - a) * Math.random()
const dura = { mostra: [5.4, 6.6], aspetta: [2.4, 3.2], prova: [5, 6.8], insieme: [4, 7] }
const dopo = { mostra: 'aspetta', aspetta: 'prova', prova: 'insieme', insieme: 'mostra' }
// Apertura dello spazzaneve per chi insegna, chi prova, chi chiude la fila.
const punte = { mostra: [1, .57, .32], aspetta: [1, .78, .6], prova: [.27, 1, .39], insieme: [.46, .71, .21] }

export class LezioneFamiliare {
  constructor(g) {
    this.g = g
    this.lato = Math.random() < .5 ? 1 : -1
    this.ritmo = fra(3.2, 3.8)
    this.onda = fra(22, 27)
    this.attiva = true
    this.fase = this.da = 'mostra'
    this.inizio = g.G.t
    this.dura = fra(...dura.mostra)
    this.volta = fra(2, 3)
  }

  corsia(n) {
    const m = n.q.mezza(n.s)
    const scarto = n === this.g.capo ? (this.fase === 'aspetta' ? 1.65 : 0)
      : n.bimbo ? -.28 * n.rango : -1.12 // l'altro adulto fra l'ultimo figlio e il centro pista
    return this.lato * Math.max(0, Math.min(m - 2.7, m * .51 + scarto))
  }

  linea(n) {
    const c = this.g.capo
    n.liv = 0
    n.basso = 0
    if (!n.bimbo) { n.tipo = 'genitore'; n.C = CARATTERI.tranquillo }
    n.v = n.di = this.ritmo
    n.tetto = this.ritmo + 1.5
    n.linea = this.corsia(n)
    n.onda = this.onda
    n.amp = Math.min(2.1, n.q.mezza(n.s) * .17)
    n.estro = { nome: 'solito', q: n.q, fino: n.q.lunga }
    // Una chiave propria impedisce di ereditare questa tecnica alla discesa
    // successiva. Niente tagli improvvisi né chiusura delle code mentre mostra.
    const t = tecnica(n)
    n.tec = { ...t, saldo: n.bimbo ? t.saldo : Math.max(100, t.saldo), diag: 0, amp: 1, onda: 1, manca: .03, vario: .13, chiude: n.bimbo ? .27 : .08 }
    // Il genitore apre le code per mostrare, ma mantiene l'equilibrio da
    // adulto. Sulla prima curva facile anche i piccoli partono con calma.
    n.regge = (n.bimbo ? 23 : 55) * t.molleggio ** .25
    n.svolte = c !== n && c.q === n.q ? c.svolte : null
  }

  aggiorna(dt) {
    const g = this.g, c = g.capo, f = g.membri[1], G = g.G
    this.attiva = g.stato === 'va' && !c.bimbo && f.bimbo && g.membri.every(n =>
      n.q === c.q && n.stato === 'scia' && !n.giu && !n.azione && !n.aiuta && !n.diverbio && !(n.fuga > 0))
    if (!this.attiva) { this.inizio = G.t; this.fase = this.da = 'mostra'; return }
    if (G.t - this.inizio >= this.dura) {
      this.da = this.fase
      this.fase = dopo[this.fase]
      this.inizio = G.t
      this.dura = fra(...dura[this.fase])
      if (this.fase === 'aspetta' || this.fase === 'insieme') {
        c.occhiata = { n: f, t: 1.65 }
        this.volta = 3.4
        if (!c.gesto) G.mente.fa(c, this.fase === 'insieme' ? 'pollice' : this.lato > 0 ? 'indicaS' : 'indicaD', 1.25)
      }
      if (this.fase === 'prova') f.occhiata = { n: c, t: .85 }
    }
    for (const n of g.membri) n.linea = this.corsia(n)
    if ((this.volta -= dt) <= 0) {
      this.volta = fra(3, 4)
      const ultimo = g.membri.at(-1), figlio = ultimo.bimbo ? ultimo : g.membri.at(-2)
      c.occhiata = { n: figlio, t: .96 }
      if (g.manca(figlio) > 9) G.mente.dice(c, 'arrivi', 1, 1.8)
      if (!ultimo.bimbo) ultimo.occhiata = { n: figlio, t: 1.45 }
    }
  }

  spazzaneve(n, normale) {
    if (!this.attiva || n.azione || n.fuga > 0 || n.aiuta > 0) return normale
    const k = n === this.g.capo ? 0 : n.bimbo ? 1 : 2
    const t = Math.min(1, Math.max(0, (this.g.G.t - this.inizio - .16 * n.rango) / .86))
    return punte[this.da][k] + (punte[this.fase][k] - punte[this.da][k]) * t * t * (3 - 2 * t)
  }

  passo(n, cede) {
    if (cede < 1 || n.azione || n.fuga > 0 || n.aiuta > 0) return cede
    const g = this.g, c = g.capo
    if (n === c) {
      const dist = c.s - g.membri[1].s
      // Se il figlio attraversa la direzione esattamente opposta alla
      // marcia, finisce l'occhiata invece di girare da spalla a spalla.
      const f = c.occhiata?.n
      if (f?.bimbo && f.gruppo === g && Math.abs(c.sguardo) > 1.15 &&
          c.sguardo * ((f.x - c.x) * Math.cos(c.yaw) - (f.z - c.z) * Math.sin(c.yaw)) < 0)
        c.occhiata = null
      // Aspetta scivolando al lato. Se il figlio è già sotto, non gli chiude la strada.
      if (this.fase === 'aspetta') {
        const lato = Math.abs(g.G.lat(n, n.s)) / n.q.mezza(n.s)
        const lento = Math.max(.45, Math.min(1.7, .45 + (.42 - lato) * 6))
        return Math.min(cede, lento + Math.max(0, 4.65 - dist) * 1.65)
      }
      const manca = g.manca(g.membri.at(-1))
      return Math.min(cede, manca > 6 ? 1.8 : this.ritmo)
    }
    // L'accompagnatore si regola sull'ultimo bambino anziché sulla testa.
    const prima = g.membri[n.rango - 1]
    if (!prima || prima.q !== n.q) return cede
    const spazio = prima.s - n.s, attesa = prima === c && this.fase === 'mostra'
    const distanza = attesa ? 6.7 : n.bimbo ? 3.95 : 4.55
    return Math.max(.4, Math.min(n.tetto, cede * 1.33, prima.vc + (spazio - distanza) * .69))
  }
}
