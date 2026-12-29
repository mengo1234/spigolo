import { interpreta } from './cast-voci.js'
import { profilo, interprete } from './profili-voci.js'
import { cadenza } from './cadenza-voci.js'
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
    this.fisse = new Set()
    this.recenti = new Set()
    this.inCorso = new Map()
    this.ordine = formati()
  }

  // Le lezioni restano pronte. Per dialoghi e zone conserviamo soltanto gli
  // ultimi pacchetti usati, evitando di tenere tutta la storia in memoria.
  ricorda(nome) {
    if (this.fisse.has(nome)) return
    this.recenti.delete(nome)
    this.recenti.add(nome)
    while (this.recenti.size > (this.quanti ?? 4)) {
      const primo = this.recenti.values().next().value
      this.recenti.delete(primo)
      this.pronte.delete(primo)
    }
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
        this.ricorda(nome)
        return b
      } catch { /* Alcuni browser dichiarano Opus ma non decodificano il contenitore. */ }
      finally { clearTimeout(timer) }
    }
    return null
  }

  // Un solo comando di arresto per tutte le sillabe e le frasi già programmate.
  sequenza(tagli, uscita, fine, testo, posto) {
    const fonti = [], tratti = []
    let quando = this.suono.c.currentTime
    try {
      for (const taglio of tagli) {
        const fonte = this.crea(taglio, testo === undefined ? undefined : interprete(taglio[0],taglio[1],posto), testo, quando)
        fonti.push(fonte)
        tratti.push({ quando, buffer:fonte.s.buffer, taglio:fonte.taglio, ritmo:fonte.ritmo })
        fonte.gain.connect(uscita)
        fonte.parti(fonti.length === tagli.length ? fine : () => {}, quando)
        quando += fonte.durata + .075
      }
    } catch (e) {
      for (const f of fonti) {
        if (!f) continue
        f.s.onended = null
        f.s.disconnect()
        f.gain.disconnect()
      }
      throw e
    }
    return { tratti, ferma() { for (const f of fonti) f.ferma() } }
  }

  // Il chiamante collega i filtri prima di avviare la sorgente.
  crea(taglio, parte, testo, quando) {
    const nome = taglio[0]
    const b = this.pronte.get(nome)
    if (!b) return null
    this.ricorda(nome)
    const c = this.suono.c, s = c.createBufferSource(), gain = c.createGain()
    let campione = b, passoVoce = 1; const origine = taglio // labbra-voce.js
    if (parte !== undefined && s.detune?.setValueCurveAtTime &&
        !nome.startsWith('servizio-') && nome !== 'ordini-est-ovest') {
      const {passo,tono} = profilo(parte)
      // Compensa la velocità dovuta al registro prima di applicare il colore.
      // Solo sul taglio che suona, senza alterare la traccia condivisa.
      const fattore = Math.min(1.09, Math.max(.91, passo / 2 ** (tono/1200)))
      const reso = cadenza(c,b,taglio,fattore)
      if (reso) { campione = reso.buffer; taglio = reso.taglio; passoVoce = fattore }
    }
    s.buffer = campione
    const [,da,durata] = taglio
    const ritmo = interpreta(c, s, gain, taglio, parte, testo, quando ?? c.currentTime)
    let finita = false
    return {
      s, gain, ritmo, durata:durata / ritmo,
      taglio:Object.assign([...taglio],{ orologio:{ da:origine[1], dura:origine[2], passo:passoVoce, parte, testo, sorgente:s } }),
      parti(fine, quando = 0) {
        s.onended = () => { finita = true; s.disconnect(); gain.disconnect(); fine() }
        s.start(quando, da, durata)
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
