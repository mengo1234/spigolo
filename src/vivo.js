// Il filo che tiene insieme il mondo vivo: chi fa succedere una cosa la manda, chi deve reagire l'ascolta. Nessun modulo chiama l'altro per nome.
// L'elenco dei fatti e delle regole comuni sta in MONDO_VIVO.md.
export class Vivo {
  constructor() { this.orecchie = new Map(); this.padrone = null; this.peso = 0 }

  /** Ascolta un fatto; torna la funzione per smettere. */
  su(tipo, f) { const L = this.orecchie.get(tipo) ?? []; L.push(f); this.orecchie.set(tipo, L); return () => { const i = L.indexOf(f); if (i >= 0) L.splice(i, 1) } }
  /** Un orecchio che si rompe non ferma né il gioco né gli altri. */
  manda(tipo, dati = {}) { for (const f of [...this.orecchie.get(tipo) ?? []]) try { f(dati) } catch (e) { console.error(tipo, e) } }

  /** Una scena per volta sullo schermo. Con un peso maggiore si toglie il posto a chi c'è, che lo sa dal fatto «sfrattato». */
  occupa(nome, peso = 1) {
    if (this.padrone === nome) return true
    if (this.padrone && peso <= this.peso) return false
    const prima = this.padrone; this.padrone = nome; this.peso = peso
    if (prima) this.manda('sfrattato', { nome: prima, da: nome }); return true
  }
  lascia(nome) { if (this.padrone === nome) { this.padrone = null; this.peso = 0 } }
  azzera() { this.padrone = null; this.peso = 0 }
}
export const vivo = new Vivo()
