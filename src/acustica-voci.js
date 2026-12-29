// Ritorni condivisi dal cast. Il percorso diretto resta privo di latenza.
const stanze = new WeakMap()

export function uscitaVoce(suono, ambiente) {
  const { c } = suono, fine = suono.vocale ?? suono.fine
  if (!ambiente) return fine
  if (!stanze.has(c)) stanze.set(c, new Map())
  const uscite = stanze.get(c)
  if (uscite.has(ambiente)) return uscite.get(ambiente)
  const ingresso = c.createGain()
  const filtro = (tipo, frequenza) => {
    const f = c.createBiquadFilter()
    f.type = tipo
    f.frequency.value = frequenza
    f.Q.value = .63
    return f
  }
  if (ambiente === 'radio') {
    // La radio resta comprensibile durante la discesa.
    ingresso.gain.value = 1.24
    ingresso.connect(filtro('highpass', 310)).connect(filtro('lowpass', 3300)).connect(fine)
  } else {
    ingresso.connect(fine)
    // Prime riflessioni diverse a sinistra e a destra, senza anelli di feedback.
    const rifugio = ambiente === 'rifugio'
    const tardi = filtro('lowpass', rifugio ? 5100 : 2250)
    ingresso.connect(tardi)
    const tap = rifugio
      ? [[.012,.094,-.54],[.019,.083,.4],[.034,.063,.76],[.051,.045,-.66],[.079,.024,.2]]
      : [[.127,.074,.65],[.213,.045,-.58],[.318,.023,.24]]
    for (const [t,livello,lato] of tap) {
      const ritardo = c.createDelay(.4), g = c.createGain()
      ritardo.delayTime.value = t
      g.gain.value = livello
      tardi.connect(ritardo).connect(g)
      if (c.createStereoPanner) {
        const stereo = c.createStereoPanner()
        stereo.pan.value = lato
        g.connect(stereo).connect(fine)
      } else g.connect(fine)
    }
  }
  uscite.set(ambiente, ingresso)
  return ingresso
}

/** Quanto c'è in mezzo fra chi parla e chi ascolta, 0 libero e 1 un muro pieno. Un tronco solo non basta: il suono gli gira attorno. */
export function coperto(mondo, a, b) {
  if (!mondo?.urto || Math.hypot(a.x-b.x, a.z-b.z) < 6) return 0 // a due passi ci si sente comunque
  let n = 0
  for (const k of [.22, .36, .5, .64, .78]) { try { if (mondo.urto(a.x + (b.x-a.x)*k, a.z + (b.z-a.z)*k)) n++ } catch { return 0 } }
  return n < 2 ? 0 : Math.min(1, n/4)
}
