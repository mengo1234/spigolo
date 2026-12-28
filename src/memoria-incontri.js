// Che cosa ricorda di te ogni persona. È legata a chi è (gruppo, seme, tipo), non alla sua figura: resta quando cambia il dettaglio del corpo,
// quando il gruppo si spegne e si riaccende, quando esce e torna. A numero chiuso: si dimentica per primo chi non si vede da più tempo.
// Il fastidio cala da solo e piano. Un testimone sa solo quello che ha percepito, e lo sa più debole di chi c'era dentro.
export const RICORDA = { quanti: 96, cala: 80, sbiadisce: 600 } // persone; secondi in cui il fastidio scende a un terzo; dopo quanti secondi non ci si riconosce più

export const chiE = (p) => `${p.gruppo?.nome ?? ''}/${p.seme}/${p.d?.tipo ?? ''}`

export class Memoria {
  constructor(quanti = RICORDA.quanti) { this.quanti = quanti; this.L = new Map() }
  get size() { return this.L.size }
  /** Il ricordo di quella persona, o null. ora: secondi del mondo. */
  di(chi, ora) { const r = this.L.get(chi); if (!r) return null; if (ora - r.quando > RICORDA.sbiadisce || ora < r.quando - 1) { this.L.delete(chi); return null } return r }
  fastidio(chi, ora) { const r = this.di(chi, ora); return r ? r.fastidio * Math.exp(-Math.max(0, ora - r.quando) / RICORDA.cala) : 0 }
  /** fatto: 'incontro', 'insistenza', 'blocco' o 'visto' (l'ha fatto a un altro). */
  segna(chi, ora, fatto, fastidio = 0) {
    const prima = this.fastidio(chi, ora); let r = this.di(chi, ora); if (r) this.L.delete(chi); else r = { incontri: 0, insistenze: 0, blocchi: 0, visti: 0, fastidio: 0, quando: ora }
    if (fatto === 'incontro') r.incontri++; else if (fatto === 'insistenza') r.insistenze++; else if (fatto === 'blocco') r.blocchi++; else if (fatto === 'visto') r.visti++
    r.fastidio = Math.min(1, fatto === 'visto' ? Math.max(prima, Math.min(0.3, fastidio)) : Math.max(prima, fastidio)); r.quando = ora; this.L.set(chi, r)
    if (this.L.size > this.quanti) this.L.delete(this.L.keys().next().value); return r
  }
}
