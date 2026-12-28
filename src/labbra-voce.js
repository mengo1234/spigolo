// La chiave è la singola battuta della comparsa. Il testo resta intatto per
// sottotitoli e forme delle vocali. Nessun dato del giocatore o del microfono.
const inCorso = new WeakMap()

export function legaLabbra(detto, c, buffer, taglio, pronunciato) {
  return legaSequenza(detto, c, [{buffer, taglio, quando:c.currentTime}], [pronunciato])
}

// Anche durante un numero composto si usa lo stesso istante di partenza di
// AudioBufferSource. La bocca si chiude nella pausa fra due tagli.
export function legaSequenza(detto, c, tratti, parole) {
  const stacca = collega(detto, c, tratti, parole)
  if (!stacca) return
  const ultimo = tratti.at(-1)
  detto.dura = detto.t + (ultimo.quando - c.currentTime) + ultimo.taglio[2] / (ultimo.ritmo ?? 1) + .35
  return () => { if (stacca()) detto.dura = detto.t + .2 }
}

// Gruppi e sciatori hanno tempi propri. Non si altera il loro orologio.
export function legaBocca(detto, c, buffer, taglio, pronunciato, ritmo = 1) {
  return collega(detto, c, [{buffer, taglio, ritmo, quando:c.currentTime}], [pronunciato])
}

function collega(detto, c, tratti, parole) {
  if (!detto || !tratti.length || tratti.some(t=>!t.buffer?.getChannelData)) return
  const parti = tratti.map(({ buffer, quando, taglio }, i) => ({
    onda:buffer.getChannelData(0), frequenza:buffer.sampleRate, inizio:quando,
    da:taglio[1], durata:taglio[2], ritmo:tratti[i].ritmo ?? 1, pronunciato:parole[i],
  }))
  const traccia = { c, parti }
  inCorso.set(detto, traccia)
  return () => {
    if (inCorso.get(detto) !== traccia) return
    inCorso.delete(detto)
    return true
  }
}

export function labbra(detto) {
  const traccia = inCorso.get(detto)
  if (!traccia) return null
  const { c, parti } = traccia, adesso = c.currentTime
  let i = parti.length - 1
  while (i > 0 && adesso < parti[i].inizio) i--
  const { onda, frequenza, inizio, da, durata, pronunciato, ritmo } = parti[i]
  const t = (adesso - inizio) * ritmo
  if (t >= durata || t < 0 || c.state !== 'running') return { fase: 0, apertura: 0 }
  // 36 ms di segnale col centro 25 ms avanti, per la risposta elastica della mascella.
  const a = Math.floor((da + t + .007) * frequenza)
  const b = Math.min(onda.length, Math.floor((da + Math.min(durata, t + .043)) * frequenza))
  let energia = 0
  for (let i = a; i < b; i += 4) energia += onda[i] ** 2
  const rms = Math.sqrt(energia / Math.max(1, Math.ceil((b - a) / 4)))
  return { pronunciato, fase: t / durata, apertura: Math.min(1, Math.max(0, (rms - .004) * 9)) }
}
