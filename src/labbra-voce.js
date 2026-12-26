// La chiave è la singola battuta della comparsa. Il testo resta intatto per
// sottotitoli e forme delle vocali. Nessun dato del giocatore o del microfono.
const inCorso = new WeakMap()

export function legaLabbra(detto, c, buffer, taglio, pronunciato) {
  const stacca = legaBocca(detto, c, buffer, taglio, pronunciato)
  if (!stacca) return
  // La simulazione di una comparsa può partire prima del download del file.
  detto.dura = detto.t + taglio[2] + .35
  return () => { if (stacca()) detto.dura = detto.t + .2 }
}

// Gruppi e sciatori hanno tempi propri. Non si altera il loro orologio.
export function legaBocca(detto, c, buffer, [, da, durata], pronunciato) {
  if (!detto || !buffer?.getChannelData) return
  const onda = buffer.getChannelData(0), frequenza = buffer.sampleRate
  const inizio = c.currentTime
  const traccia = { onda, frequenza, c, inizio, da, durata, pronunciato }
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
  const { onda, frequenza, c, inizio, da, durata, pronunciato } = traccia
  const t = c.currentTime - inizio
  if (t >= durata || t < 0 || c.state !== 'running') return { fase: 0, apertura: 0 }
  // 36 ms di segnale col centro 25 ms avanti, per la risposta elastica della mascella.
  const a = Math.floor((da + t + .007) * frequenza)
  const b = Math.min(onda.length, Math.floor((da + Math.min(durata, t + .043)) * frequenza))
  let energia = 0
  for (let i = a; i < b; i += 4) energia += onda[i] ** 2
  const rms = Math.sqrt(energia / Math.max(1, Math.ceil((b - a) / 4)))
  return { pronunciato, fase: t / durata, apertura: Math.min(1, Math.max(0, (rms - .004) * 9)) }
}
