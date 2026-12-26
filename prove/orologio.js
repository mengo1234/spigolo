// L'orologio finto delle prove: il gioco va avanti a passi da un sessantesimo senza disegnare, coi comandi veri, e poi riprende come se niente fosse.
// Così una gara intera dura pochi secondi anche su un computer senza scheda grafica.
export const OROLOGIO = () => {
  let avanti = 0, giro = null; const raf = window.requestAnimationFrame.bind(window), ora = performance.now.bind(performance)
  performance.now = () => ora() + avanti
  window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { giro = f; if (window.__fermo) return 0 } return raf((t) => f(t + avanti)) }
  /** ogni(d, t, i): cosa fare prima di ogni passo; se torna true ci si ferma. Restituisce i secondi passati. */
  window.corri = (secondi, ogni) => {
    const s = window.__s, disegna = s.scena.disegna; s.scena.disegna = () => {}; window.__fermo = true; let i = 0
    // ciclo prenota il prossimo fotogramma all'ingresso. Quel callback
    // resta in coda finché termina questo avanzamento sincrono.
    try { for (; i < secondi * 60; i++) { if (ogni?.(s.S?.d, i / 60, i)) break; avanti += 1000 / 60; giro(performance.now()) } } finally { s.scena.disegna = disegna; window.__fermo = false }
    return i / 60
  }
  /** Un joystick finto, con la mappa standard. */
  window.padFinto = (id = 'Xbox Wireless Controller') => {
    const p = window.__pad = { id, index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), vibrazioni: 0, vibrationActuator: { playEffect: async () => { p.vibrazioni++ } } }
    navigator.getGamepads = () => [p]; p.premi = (n, si = true) => { Object.assign(p.buttons[n], { pressed: si, touched: si, value: +si }) }; dispatchEvent(new Event('gamepadconnected')); return p
  }
}
