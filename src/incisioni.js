// Una traccia mono per zona. Tagli in secondi nello stesso file per Opus e AAC.
// L'AudioContext è quello degli sci. Nessuna seconda uscita né timer di gioco.
const canali = new WeakMap()
export function canaleMusica(c, uscita) {
  let m = canali.get(c)
  if (!m) {
    m = c.createGain()
    m.connect(uscita)
    canali.set(c, m)
  }
  return m
}

export function sottoVoce(c, parla) {
  const g = canali.get(c)?.gain
  if (!g) return
  g.cancelScheduledValues(c.currentTime)
  g.setTargetAtTime(parla ? 0.3 : 1, c.currentTime, parla ? .025 : .19)
}

export function formati() {
  const opus = globalThis.document?.createElement('audio').canPlayType('audio/ogg; codecs="opus"')
  return opus ? ['ogg', 'm4a'] : ['m4a', 'ogg']
}

export class Incisioni {
  constructor(suono, base = './voci/') {
    this.suono = suono
    this.base = base
    this.pronte = new Map()
    this.inCorso = new Map()
    this.ordine = formati()
  }

  carica(nome) {
    if (this.pronte.has(nome)) return Promise.resolve(this.pronte.get(nome))
    if (this.inCorso.has(nome)) return this.inCorso.get(nome)
    const p = this.apri(nome).finally(() => this.inCorso.delete(nome))
    this.inCorso.set(nome, p)
    return p
  }

  async apri(nome) {
    const c = this.suono?.c
    if (!c) return null
    // A 24 kHz le voci occupano metà RAM. Il contesto del gioco ricampiona in uscita.
    this.decoder ??= globalThis.OfflineAudioContext ? new OfflineAudioContext(1, 1, 24000) : c
    for (const est of this.ordine) {
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 4500)
      try {
        const r = await fetch(this.base + nome + '.' + est, { signal: stop.signal })
        if (!r.ok) continue
        const b = await this.decoder.decodeAudioData(await r.arrayBuffer())
        this.pronte.set(nome, b)
        return b
      } catch { /* Alcuni browser dichiarano Opus ma non decodificano il contenitore. */ }
      finally { clearTimeout(timer) }
    }
    return null
  }

  // Il chiamante collega i filtri prima di avviare la sorgente.
  crea([nome, da, durata]) {
    const b = this.pronte.get(nome)
    if (!b) return null
    const c = this.suono.c, s = c.createBufferSource(), gain = c.createGain()
    s.buffer = b
    s.connect(gain)
    let finita = false
    return {
      s, gain, durata,
      parti(fine) {
        s.onended = () => { finita = true; s.disconnect(); gain.disconnect(); fine() }
        s.start(0, da, durata)
      },
      ferma() {
        if (finita) return
        const t = c.currentTime
        gain.gain.cancelScheduledValues(t)
        gain.gain.setTargetAtTime(0, t, .004)
        s.stop(t + .022)
      },
    }
  }
}
