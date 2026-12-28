// Le stesse voci di fabbrica doppiano persone diverse. A parità di presa
// conservano il colore e il registro della propria parte anche fuori campo.
// Centesimi di semitono, corpo (Hz e dB), presenza (Hz e dB), aria (dB).
const colori = [
  [-137, 210,  3.2, 2350, -1.6, -1.2],
  [ 104, 330, -2.6, 2850,  2.4,   .9],
  [ -62, 410,  1.8, 3200, -2.2,  1.3],
  [  53, 225, -1.7, 1760,  2.0,  -.9],
  [ -94, 255,  2.7, 1500,  1.6, -2.3],
  [  18, 370, -1.5, 2450,  1.9,  1.1],
]
const parti = {toni:0, fumagalli:3, luca:1, volpe:4, marta:5, greta:2, jonas:3, samuel:2, otto:4,
  nives:3, sepp:1, cardamone:0, milo:5, ilse:2, tobia:5, herta:4, bruno:1, mirta:0, zeno:0}

export function registro(p) {
  // Di fronte alla stessa coppia la risposta deve restare riconoscibile.
  if (Number.isInteger(p.rango)) return (Math.abs(p.rango) + 2 * Math.abs(p.gruppo?.capo?.i ?? 0)) % colori.length || 0
  return Math.trunc(Math.abs(p.i ?? p.id ?? 0)) % colori.length || 0
}

export function interprete(pacco) {
  if (pacco.startsWith('banco-')) return [1,2,3,5,4][Number(pacco.slice(6))]
  const nomi = pacco.split('-')
  return parti[nomi[0]] ?? parti[nomi[1]]
}

// Una sola curva per frase. Il punto forte segue la voce incisa, non un
// oscillatore periodico. Le domande risalgono sulla vocale prima della pausa.
// Si normalizza l'integrale delle velocità, per mantenere l'orologio labiale.
export function accento(buffer, taglio, testo, registro) {
  const onda = buffer.getChannelData(0), fs = buffer.sampleRate
  const dal = Math.floor(taglio[1] * fs), n = Math.floor(taglio[2] * fs)
  const curva = new Float32Array(49)
  let picco = 0, forte = .3, finale = .86
  for (let i = 1; i < 48; i++) {
    const a = dal + Math.floor(n * i / 48)
    let e = 0
    // Un campione ogni quattro. Finestra al massimo 22 ms.
    for (let j = a, fine = Math.min(onda.length, dal + n, a + .022 * fs); j < fine; j += 4) e += onda[j] ** 2
    if (e > picco) { picco = e; forte = i / 48 }
    if (e > .02 * picco && i > 34) finale = i / 48
  }
  const domanda = /\?\s*$/.test(testo), richiamo = /!\s*$/.test(testo)
  const enfasi = richiamo ? 46 : 29
  let somma = 0
  for (let i = 0; i <= 48; i++) {
    const u = i/48
    const centro = Math.exp(-(((u - forte)/.114) ** 2))
    const coda = Math.exp(-(((u - finale + .06)/.15) ** 2))
    const cents = enfasi * centro + (domanda ? 66 : richiamo ? -41 : -28) * coda
    curva[i] = cents
    somma += 2 ** (cents/1200) * (i && i < 48 ? 1 : .5)
  }
  const base = colori[registro][0], correggi = base - 1200 * Math.log2(somma/48)
  for (let i = 0; i <= 48; i++) curva[i] += correggi
  return { curva, ritmo:2 ** (base/1200) }
}

export function interpreta(c, s, gain, taglio, parte, testo, quando) {
  if (parte === undefined || !s.detune?.setValueCurveAtTime || !s.buffer?.getChannelData) {
    s.connect(gain)
    return 1
  }
  const { curva, ritmo } = accento(s.buffer, taglio, testo, parte)
  s.detune.setValueCurveAtTime(curva, quando, taglio[2]/ritmo)
  const [,basso,db,medio,presenza,aria] = colori[parte]
  const banda = (tipo, hz, livello, larghezza) => {
    const nodo = c.createBiquadFilter()
    nodo.type = tipo
    nodo.frequency.value = hz
    nodo.Q.value = larghezza
    nodo.gain.value = livello
    return nodo
  }
  s.connect(banda('peaking',basso,db,.85))
    .connect(banda('peaking',medio,presenza,.92))
    .connect(banda('highshelf',4800,aria,.7)).connect(gain)
  return ritmo
}
