// «Prova ritardo»: i numeri veri del telefono mentre scii, tappa per tappa. Si leggono e basta, non escono dal telefono.
const M = (a, v, k = 0.05) => a === null ? v : a + (v - a) * k

export class ProvaRitardo {
  constructor(posa, vicino) { this.posa = posa; this.vicino = vicino; this.scheda = null }
  gira() { this.metti(!this.scheda) }
  metti(si) {
    if (!si) { this.scheda?.remove(); this.scheda = null; return }
    if (this.scheda) return
    this.eta = this.quadro = null; this.breve = false; this.dopo = 0
    const r = this.vicino.getBoundingClientRect(), s = this.scheda = Object.assign(document.createElement('div'), { id: 'conti' }), p = this.testo = Object.assign(document.createElement('p'), { textContent: 'Misuro…' })
    s.style.cssText = `left:${r.left}px;top:${r.bottom + 6}px`; s.append(p); document.body.append(s)
    if (typeof MediaStreamTrackProcessor !== 'undefined') { const b = Object.assign(document.createElement('button'), { textContent: 'Cambia via delle immagini' }); b.onclick = () => { this.posa.cambiaVia(); this.eta = null }; s.append(b) }
    if (this.posa.puoAccorciare()) { const b = Object.assign(document.createElement('button'), { textContent: 'Prova posa breve' }); b.onclick = async () => { this.breve = await this.posa.accorcia(!this.breve); b.textContent = this.breve ? 'Torna alla posa automatica' : 'Prova posa breve' }; s.append(b) }
  }
  /** A ogni quadro: eta = ms passati dallo scatto della lettura che si sta disegnando. */
  disegnato(eta, dt) {
    if (!this.scheda) return
    this.eta = M(this.eta, eta); this.quadro = M(this.quadro, dt * 1000)
    const ora = performance.now(); if (ora < this.dopo) return; this.dopo = ora + 500
    const P = this.posa, T = P.tappe, t = Math.round, schermo = this.eta + this.quadro, imp = P.flusso?.getVideoTracks()[0]?.getSettings() ?? {}
    this.testo.textContent = [
      `Letture del corpo: ${t(P.fps)} al secondo`,
      `Fotocamera: ${t(P.camera)} al secondo, ${imp.width}×${imp.height}${imp.exposureTime ? `, posa ${t(imp.exposureTime)}` : ''}`,
      `Scatto → riconoscimento: ${t(T.arrivo)} ms (${P.via || 'copia'})`,
      `Riconoscimento: ${t(T.lettura)} ms (${P.delegato})`,
      `Ritorno: ${t(T.ritorno)} ms · disegno: ${t(1000 / this.quadro)} al secondo`,
      `Dallo scatto allo schermo: circa ${t(schermo)} ms`,
      `Di cui recuperati prevedendo: circa ${t(Math.min(130, this.eta))} ms`,
      P.alza === null || P.alza === undefined ? 'Inclinazione del telefono: non la dice' : `La fotocamera guarda in ${P.alza < 0 ? 'giù' : 'su'} di ${t(Math.abs(P.alza))}°`,
    ].join('\n')
  }
}
