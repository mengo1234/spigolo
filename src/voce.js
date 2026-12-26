// La voce del maestro. Usa la voce italiana del telefono; si sceglie la più naturale, o quella che preferisci.
// A schermo restano le frasi corte: a voce si dicono in modo più caldo e non sempre uguale.
const FRASI = {
  'Piega di più le gambe': ['Dai, giù un po’ con le ginocchia', 'Piega un pochino di più le gambe', 'Più morbido sulle gambe'],
  'Alza il petto': ['Su il petto, guarda avanti', 'Petto un po’ più alto'],
  'Mani su e avanti': ['Le mani davanti, come se portassi un vassoio', 'Su le mani, avanti'],
  'Allarga i piedi': ['Apri un pochino i piedi'],
  'Apri le ginocchia': ['Ginocchia un po’ più aperte'],
  'Bacino dentro, spalle fuori': ['Porta il bacino dentro la curva, spalle fuori'],
  'Il petto guarda a valle': ['Il petto guarda giù, verso valle'],
  'Perfetto, senti questa posizione': ['Ecco, così! Senti come va bene', 'Bellissimo, tienila'],
  'Che botta!': ['Ahi! Tutto intero? Su, in piedi', 'Che volo! Stai bene? Si riparte'],
  'Scontro!': ['Ops! Occhio a chi hai davanti: ha la precedenza'],
  'Peso fuori!': ['Sei caduto perché pesavi sullo sci interno. Carica quello fuori'],
  'Busto dritto!': ['Ti sei sbilanciato col busto. Tienilo più fermo'],
  'Piega le gambe!': ['Giù con le ginocchia, non con la schiena'],
  'Atterra morbido!': ['Quando atterri, piega le ginocchia: fai la molla'],
  'Trick mancato!': ['Peccato, per un pelo! La prossima ti riesce', 'Il trick è scappato. Su, riproviamo'],
  'Trick!': ['Grande!', 'Che numero!', 'Spettacolo!', 'Wow, bellissimo!'],
  'Si sale': ['Si sale! Goditi il panorama', 'Su in seggiovia, riposa le gambe'],
  'Si riparte': ['Si riparte!', 'Via, andiamo'],
}
const naturale = (v) => (/natural|neural|premium|enhanced|online|wavenet/i.test(v.name) ? 6 : 0) + (/google/i.test(v.name) ? 3 : 0) + (/elsa|isabella|federica|alice|giulia/i.test(v.name) ? 1.5 : 0) + (!v.localService && navigator.onLine ? 4 : 0) + (v.localService ? 0.5 : 0)

export class Voce {
  constructor() { this.accesa = true; this.v = null; this.voluta = null; this.s = globalThis.speechSynthesis; if (this.s) { const c = () => this.scegli(); c(); this.s.addEventListener?.('voiceschanged', c) } }
  italiane() { return (this.s?.getVoices() ?? []).filter((v) => v.lang?.toLowerCase().startsWith('it')).sort((a, b) => naturale(b) - naturale(a)) }
  scegli() { const it = this.italiane(); this.v = it.find((v) => v.name === this.voluta) ?? it[0] ?? null }
  /** La voce italiana successiva; restituisce il suo nome. */
  prossima() {
    const it = this.italiane(); if (!it.length) return null
    this.scegli(); const v = it[(it.indexOf(this.v) + 1) % it.length]; this.voluta = v.name; this.v = v
    return v.name
  }
  /** Da chiamare al primo tocco, altrimenti il browser tiene muta la voce. */
  sblocca() { if (!this.s) return; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; this.s.speak(u) }
  /** tono, ritmo, timbro (quale voce fra quelle del telefono) e lingua: così ogni personaggio ha la sua. */
  di(testo, { forza = true, ritmo = 1.02, tono = 1.08, timbro = null, lingua = 'it' } = {}) {
    if (!testo || !this.accesa || !this.s) return Promise.resolve()
    if (forza) this.s.cancel()
    this.scegli()
    const modi = FRASI[testo], detto = modi ? modi[Math.random() * modi.length | 0] : testo
    return new Promise((si) => {
      const u = new SpeechSynthesisUtterance(detto); u.lang = lingua === 'de' ? 'de-DE' : 'it-IT'; const v = this.voceDi(timbro, lingua); if (v) u.voice = v
      u.rate = ritmo; u.pitch = tono
      const fine = () => { clearTimeout(t); si() }, t = setTimeout(fine, 1500 + detto.length * 90)
      u.onend = u.onerror = fine; this.ultima = u; this.s.speak(u)
    })
  }
  /** La voce di un personaggio: quella del maestro resta la sua, gli altri si dividono le altre. */
  voceDi(timbro, lingua = 'it') {
    if (lingua === 'it' && timbro === null) return this.v
    const l = lingua === 'it' ? this.italiane().filter((v) => v !== this.v) : (this.s?.getVoices() ?? []).filter((v) => v.lang?.toLowerCase().startsWith(lingua)).sort((a, b) => naturale(b) - naturale(a))
    return l.length ? l[(timbro ?? 0) % l.length] : lingua === 'it' ? this.v : null
  }
  zitto() { this.s?.cancel() }
}
