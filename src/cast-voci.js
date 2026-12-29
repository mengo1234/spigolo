import { profilo } from './profili-voci.js'
export { registro, interprete } from './profili-voci.js'

// Una sola curva per frase. Il punto forte segue la voce incisa, non un
// oscillatore periodico. Le domande risalgono sulla vocale prima della pausa.
// Si normalizza l'integrale delle velocità, per mantenere l'orologio labiale.
export function accento(buffer, taglio, testo, registro) {
  const firma = profilo(registro)
  const onda = buffer.getChannelData(0), fs = buffer.sampleRate
  const dal = Math.floor(taglio[1] * fs), n = Math.floor(taglio[2] * fs)
  const curva = new Float32Array(49)
  const ordine = taglio[0].startsWith('servizio-') || taglio[0] === 'ordini-est-ovest'
  let primo = .2, ultimo = .72, inizio = 0, fine = 0
  let picco = 0, forte = .3, finale = .86
  for (let i = 1; i < 48; i++) {
    const a = dal + Math.floor(n * i / 48)
    let e = 0
    // Un campione ogni quattro. Finestra al massimo 22 ms.
    for (let j = a, fine = Math.min(onda.length, dal + n, a + .022 * fs); j < fine; j += 4) e += onda[j] ** 2
    if (ordine) {
      // Un ordine proiettato parte alto e torna a spingere sulla parola
      // decisiva. Cerca due vocali forti senza accentare la pausa centrale.
      if (i < 23 && e > inizio) { primo = i/48; inizio = e }
      if (i > 26 && e > fine) { ultimo = i/48; fine = e }
    }
    if (e > picco) { picco = e; forte = i / 48 }
    if (e > .02 * picco && i > 34) finale = i / 48
  }
  const domanda = /\?\s*$/.test(testo), richiamo = /!\s*$/.test(testo)
  const enfasi = (richiamo ? 46 : 29) * firma.enfasi
  let somma = 0
  for (let i = 0; i <= 48; i++) {
    const u = i/48
    const centro = Math.exp(-(((u - forte)/firma.ampiezza) ** 2))
    const coda = Math.exp(-(((u - finale + .06)/.15) ** 2))
    const cents = ordine
      ? 113 * Math.exp(-(((u - primo + .025)/.16) ** 2)) +
         91 * Math.exp(-(((u - ultimo + .012)/.12) ** 2)) - 88 * u
      : enfasi * centro + (domanda ? 66 : richiamo ? -41 : -28) * coda
    curva[i] = cents
    somma += 2 ** (cents/1200) * (i && i < 48 ? 1 : .5)
  }
  // Evita che le parti gravi rallentino anche durante l'inseguimento.
  const base = ordine ? 76 + firma.tono * .4 : firma.tono
  const correggi = base - 1200 * Math.log2(somma/48)
  for (let i = 0; i <= 48; i++) curva[i] += correggi
  return { curva, ritmo:2 ** (base/1200), ordine }
}

export function interpreta(c, s, gain, taglio, parte, testo, quando) {
  if (parte === undefined || !s.detune?.setValueCurveAtTime || !s.buffer?.getChannelData) {
    s.connect(gain)
    return 1
  }
  const { curva, ritmo, ordine } = accento(s.buffer, taglio, testo, parte)
  s.detune.setValueCurveAtTime(curva, quando, taglio[2]/ritmo)
  const {corpo,calore,centro,presenza,aria,larghezza} = profilo(parte)
  const banda = (tipo, hz, livello, larghezza) => {
    const nodo = c.createBiquadFilter()
    nodo.type = tipo
    nodo.frequency.value = hz
    nodo.Q.value = larghezza
    nodo.gain.value = livello
    return nodo
  }
  // Più proiezione sui medi solo per le chiamate. Alle altre voci
  // resta il colore del personaggio, anche al bancone.
  s.connect(banda('peaking',corpo,ordine ? calore*.45 : calore,larghezza))
    .connect(banda('peaking',ordine ? 2150 : centro,ordine ? 2.8 + presenza*.35 : presenza,larghezza))
    .connect(banda('highshelf',4800,aria,.7)).connect(gain)
  return ritmo
}
