// La voce del maestro. Usa la voce italiana del telefono: funziona anche senza rete.
export class Voce {
  constructor() { this.accesa = true; this.v = null; this.s = globalThis.speechSynthesis; if (this.s) { const c = () => this.scegli(); c(); this.s.addEventListener?.('voiceschanged', c) } }
  scegli() {
    const it = this.s.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('it'))
    const voto = (v) => (/natural|neural|premium|enhanced/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (v.localService ? 1.5 : 0)
    this.v = it.sort((a, b) => voto(b) - voto(a))[0] ?? null
  }
  /** Da chiamare al primo tocco, altrimenti il browser tiene muta la voce. */
  sblocca() { if (!this.s) return; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; this.s.speak(u) }
  di(testo, { forza = true, ritmo = 1.06 } = {}) {
    if (!this.accesa || !this.s) return Promise.resolve()
    if (forza) this.s.cancel()
    return new Promise((si) => {
      const u = new SpeechSynthesisUtterance(testo); u.lang = 'it-IT'; if (this.v) u.voice = this.v; u.rate = ritmo; u.pitch = 0.98
      const fine = () => { clearTimeout(t); si() }, t = setTimeout(fine, 1500 + testo.length * 90)
      u.onend = u.onerror = fine; this.ultima = u; this.s.speak(u)
    })
  }
  zitto() { this.s?.cancel() }
}
