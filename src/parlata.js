// Chi può parlare adesso. Una regola sola per tutti i fumetti del mondo: al massimo due sullo schermo, prima chi ce l'ha con te, poi chi ti aiuta, poi chi
// chiacchiera; la stessa frase non torna per minuti; mentre si parla con qualcuno di importante gli altri tacciono. E un registro di tutto, col motivo.
import { FRASI } from './frasi.js'

export const REGOLE = { insieme: 2, lontano: 34, ripete: 420, ripeteForte: 45, fiato: 7, urla: 2.6, battuta: 0.9, accanto: 0.32 } // fumetti insieme, metri, secondi prima di ridire una frase (o un ordine), fra due chiacchiere, fra due urla, quanto resta almeno una battuta, radianti fra due fumetti che si leggono tutti e due
/** Che persona è: decide le parole. */
export function chiParla(n) {
  if (n.ruolo === 'pattuglia') return 'carabiniere'; if (n.ruolo === 'soccorritori') return 'soccorso'; if (n.ruolo === 'maestro') return 'maestro'; if (n.bimbo) return 'bimbo'; if (n.gruppo?.tipo === 'famiglia') return 'padre'; if (n.gruppo?.lingua === 'de' || (!n.gruppo && (n.i ?? 0) % 9 === 5)) return 'turista'
  return { imbranato: 'principiante', prudente: 'principiante', garista: 'sbruffone', velocista: 'sbruffone', giocoliere: 'sbruffone', testardo: 'anziano' }[n.tipo] ?? 'gente'
}
/** Quello che si dice anche col cuore in gola: aiuti e telefonate, e chi commenta quello che è appena successo. */
const SERVE = /tuATerra|tuInPiedi|pattuglia|occorso|chiede|grazie|altroATerra|altroRisponde|carabinieri|appena successo|botto|sparo/, FUORI_LUOGO = /scuolaPiano|superato|ripassa|riconosce/
const caso = (l) => l[Math.random() * l.length | 0]

export class Parlata {
  constructor() { this.t = 0; this.attivi = []; this.dette = new Map(); this.registro = []; this.d = null; this.zitti = 0; this.allarme = 0; this.chiacchiera = 0; this.urla = 0; this.conto = 0 }
  /** Un passo: d dove sei tu. Chi è più lontano di così non si legge, quindi non parla. */
  passo(dt, d) { this.t += dt; this.d = d; this.zitti = Math.max(0, this.zitti - dt); this.allarme = Math.max(0, this.allarme - dt); this.attivi = this.attivi.filter((a) => a.fino > this.t && a.n.vivo !== false) }
  lontano(n) { return this.d ? Math.hypot((n.x ?? this.d.x) - this.d.x, (n.z ?? this.d.z) - this.d.z) : 0 }
  /** Due che da dove sei tu stanno quasi sulla stessa linea: i fumetti hanno sempre la stessa grandezza e uno coprirebbe l'altro. */
  coperti(a, b) { const d = this.d; if (!d || a === b || a.x === undefined || b.x === undefined) return false; const u = Math.atan2(a.x - d.x, a.z - d.z) - Math.atan2(b.x - d.x, b.z - d.z); return Math.abs(Math.atan2(Math.sin(u), Math.cos(u))) < REGOLE.accanto }
  detta(testo, forte) { const t = this.dette.get(testo); return t !== undefined && this.t - t < (forte ? REGOLE.ripeteForte : REGOLE.ripete) }
  /** peso 4: carabinieri e storia · 3: ce l'ha con te, pericolo · 2: ti aiuta, risponde, avverte · 1: chiacchiere. Torna vero se può (e allora il posto è suo). */
  chiede(n, testo, secondi = 2.6, peso = 2, motivo = '') {
    if (this.lontano(n) > REGOLE.lontano || (this.zitti > 0 && peso < 4) || this.detta(testo, peso > 2)) return false
    if (peso === 1 && this.t < this.chiacchiera) return false
    if (this.allarme > 0 && (peso < 3 ? !SERVE.test(motivo) : FUORI_LUOGO.test(motivo))) return false // si è appena sparato, o viene giù la neve: nessuno chiacchiera
    const mio = this.attivi.find((a) => a.n === n); if (mio) { if (mio.peso > peso) return false; this.toglie(mio) }
    for (const a of this.attivi) if (this.coperti(a.n, n)) { if (a.peso > peso || (a.peso === peso && this.t - a.da < REGOLE.battuta)) return false; this.toglie(a) } // i fumetti si coprirebbero: chi risponde prende il posto di chi ha appena detto la sua
    if (this.attivi.length >= REGOLE.insieme) { const m = this.attivi.reduce((a, b) => (b.peso < a.peso ? b : a)); if (m.peso >= peso) return false; this.toglie(m) } // ha più da dire lui
    this.attivi.push({ n, peso, da: this.t, fino: this.t + secondi }); this.dette.set(testo, this.t); if (peso === 1) this.chiacchiera = this.t + REGOLE.fiato
    this.registro.push({ t: +this.t.toFixed(1), chi: `${chiParla(n)} ${n.i ?? n.chi?.nome ?? ''}`.trim(), testo, motivo, dist: Math.round(this.lontano(n)) }); if (this.registro.length > 600) this.registro.shift(); return true
  }
  toglie(a) { a.fino = 0; a.n.parla = 0; if (a.n.fum) a.n.fum.visible = false; this.attivi = this.attivi.filter((b) => b !== a) }
  /** Un urlo di paura: uno ogni tanto. Gli altri scappano e basta. */
  urlo() { if (this.t < this.urla) return false; this.urla = this.t + REGOLE.urla; return true }
  /** Una frase per quel motivo, giusta per chi parla e per quante volte vi siete già visti; mai una detta da poco. Se non ce n'è, null: sta zitto. */
  frase(motivo, n, grado = 1, forte = false) {
    let M = FRASI[motivo]; if (!M) return null; if (M[1]) M = M[Math.min(3, Math.max(1, grado))]
    const L = (M[chiParla(n)] ?? (n.bimbo ? [] : M.gente) ?? []).filter((t) => !this.detta(t, forte)); return L.length ? caso(L) : null
  }
}
export const parlata = new Parlata()
