// Su Safari diverse richieste di preparazione possono arrivare nello stesso istante
// (vestiti, attrezzi, Racines). Insieme superavano il limite del singolo gruppo.
const pausa = (ms = 0) => new Promise(si => setTimeout(si, ms))
export class AvvioIphone {
  constructor(r, guardia) {
    this.r = r
    this.cambio = 0
    this.fila = this.corsia = Promise.resolve()
    this.urgenti = 0
    this.coda = []
    if (globalThis.__attese) this.conto = globalThis.__attese // solo per le prove
    r.domElement.addEventListener('webglcontextlost', () => {
      if (this.attendi) return
      this.cambio++
      this.attendi = new Promise(si => { this.riprendi = si })
      guardia.persa = true
    })
    // Three.js ha già sostituito properties e programmi. I riferimenti vecchi
    // sembravano ancora pronti e costringevano il primo disegno a rifare tutto.
    r.domElement.addEventListener('webglcontextrestored', () => {
      guardia.ripristina()
      this.riprendi?.()
      this.riprendi = this.attendi = null
    })
  }
  // Il caricamento aspettava dietro alla gente: i suoi programmi sono i più
  // pesanti, entravano in fila per primi e per entrare in pista non servono.
  // Finché dura `fa` gli altri stanno fermi; ripartono da soli appena finisce.
  async subito(fa) {
    this.urgenti++
    try { return await fa() } finally { this.urgenti--; this.sveglia() }
  }
  sveglia() { for (const si of this.coda.splice(0)) si() }
  // Sempre un gruppo solo sulla scheda, chiunque l'abbia chiesto.
  async tocca(urgente) {
    while (this.occupata || (!urgente && this.urgenti)) await new Promise(si => this.coda.push(si))
    this.occupata = true
  }
  prepara(lista, camera, scena, urgente = false) {
    const chiesto = performance.now()
    const esegui = async () => {
      for (let i = 0; i < lista.length; i += 5) {
        const parte = lista.slice(i, i + 5)
        await this.tocca(urgente)
        const inizio = performance.now()
        try { for (;;) {
          if (this.attendi) await this.attendi
          const prima = this.cambio
          try {
            await this.r.compileAsync({ traverse: f => parte.forEach(f), traverseVisible() {} }, camera, scena)
          } catch (e) {
            if (prima === this.cambio && !this.attendi && !this.r.getContext().isContextLost()) throw e
          }
          await pausa()
          if (prima === this.cambio && !this.attendi && !this.r.getContext().isContextLost()) break
          // La perdita è notificata con un evento, a volte dopo la prima chiamata fallita.
          if (!this.attendi && prima === this.cambio) await pausa(20)
        } } finally { this.occupata = false; this.sveglia() }
        this.conto?.(urgente, parte.length, inizio - chiesto, performance.now() - inizio)
      }
    }
    const quale = urgente ? 'corsia' : 'fila', p = this[quale].then(esegui)
    this[quale] = p.catch(() => {})
    return p
  }

  // La tela è ancora nascosta. Inquadra una volta la copertina, poi prepara i
  // disegni a gruppi come dietro al sipario della discesa, a posa e tempo fermi.
  async copertina(scena) {
    const g = scena.guardia
    g.anteprima = true
    try {
      if (this.attendi) await this.attendi
      // Il menu è utilizzabile anche prima di vedere la tela. Una lezione o il
      // guardaroba avviati nel frattempo aspettano la loro posa vera in ciclo().
      if (scena.modo !== 'casa') return
      scena.passo(.001)
      for (let i = 0; i < 80 && (g.mancano || !g.libera || this.attendi); i++) {
        await pausa()
        if (this.attendi) await this.attendi
        if (scena.modo !== 'casa') break
        scena.disegna(0)
      }
    } finally { g.anteprima = false }
  }
}
