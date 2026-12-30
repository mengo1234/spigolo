import { prepara } from './scoppi.js'
import { corde } from './ruggito.js'
import { Incisioni, canaleMusica } from './incisioni.js'
import { chiaveBanco, preparaBanco } from './voci-banco.js'
import { parlaOra } from './chi-parla.js'
import { uscitaVoce } from './acustica-voci.js'
import { legaSequenza } from './labbra-voce.js'
import { VociVicine } from './voci-vicine.js'
import { VociIntorno } from './voci-intorno.js'
import { aperturaMisurata, misuraDetta } from './misure-voci.js'
import incise from './battute-incise.json' with { type: 'json' }

// Varianti originali per il confronto e per il ripiego su dispositivi senza il pacchetto.
export const FRASI = {
  'Piega di più le gambe': ['Dai, giù un po’ con le ginocchia', 'Piega un pochino di più le gambe', 'Più morbido sulle gambe'],
  'Alza il petto': ['Su il petto, guarda avanti', 'Petto un po’ più alto'],
  'Mani su e avanti': ['Le mani davanti, come se portassi un vassoio', 'Su le mani, avanti'],
  'Allarga i piedi': ['Apri un pochino i piedi'],
  'Apri le ginocchia': ['Ginocchia un po’ più aperte'],
  'Bacino dentro, spalle fuori': ['Porta il bacino dentro la curva, spalle fuori'],
  'Il petto guarda a valle': ['Il petto guarda giù, verso valle'],
  'Perfetto, senti questa posizione': ['Ecco, così! Senti come va bene', 'Bellissimo, tienila'],
  'Che botta!': ['Ahi! Tutto intero? Su, in piedi', 'Che volo! Stai bene? Si riparte'],
  'Scontro!': ['Ops! Occhio a chi hai davanti: ha la precedenza'],
  'Peso fuori!': ['Sei caduto perché pesavi sullo sci interno. Carica quello fuori'],
  'Busto dritto!': ['Ti sei sbilanciato col busto. Tienilo più fermo'],
  'Piega le gambe!': ['Giù con le ginocchia, non con la schiena'],
  'Atterra morbido!': ['Quando atterri, piega le ginocchia: fai la molla'],
  'Trick mancato!': ['Peccato, per un pelo! La prossima ti riesce', 'Il trick è scappato. Su, riproviamo'],
  'Trick!': ['Grande!', 'Che numero!', 'Spettacolo!', 'Wow, bellissimo!'],
  'Si sale': ['Si sale! Goditi il panorama', 'Su in seggiovia, riposa le gambe'],
  'Si riparte': ['Si riparte!', 'Via, andiamo'],
}
const naturale = (v) => (/natural|neural|premium|enhanced|online|wavenet/i.test(v.name) ? 6 : 0) + (/google/i.test(v.name) ? 3 : 0) + (/elsa|isabella|federica|alice|giulia/i.test(v.name) ? 1.5 : 0) + (!v.localService && navigator.onLine ? 4 : 0) + (v.localService ? 0.5 : 0)

const correzione = nome => /^(maestro|ritmo|aiuto)-/.test(nome) || nome === 'partenza'
const pronta = nome => correzione(nome) || nome === 'conto'
const scuola = new Set(Object.keys(incise.frasi).filter(k => correzione(incise.frasi[k][0][0])))
const pacchi = [...new Set(['pericolo', ...Object.values(incise.frasi).flat().map(t => t[0]).filter(pronta)])]
// I numeri sono pronunciati insieme al nome e all’unità. Si monta solo fra
// due frasi intere, programmando entrambe sull’orologio audio del dispositivo.
/** La chiave della battuta che viene dopo in un dialogo, se è scritta lì: 'hois/…pulirsi le scarpe.' */
export function seguito(D) {
  const b = D.copione?.[D.i]
  if (!Array.isArray(b) || typeof (b[2]?.de ?? b[1]) !== 'string') return null
  return (D.persone?.[b[0]]?.chi?.id ?? b[0]) + '/' + (b[2]?.de ?? b[1]).replace(/[«»“”]/g, '')
}

export function segmenti(testo, indice = incise.frasi) {
  if (Object.hasOwn(indice, testo)) return [testo]
  if (/^p[0-9]+\//.test(testo)) return misuraDetta(testo,indice)
  const voto = /^(Voto (?:[0-9]|[1-9][0-9]|100))\. (.+)$/.exec(testo)
  if (voto && Object.hasOwn(indice,voto[1]) && Object.hasOwn(indice,voto[2])) return [voto[1],voto[2]]
  // La gara può finire senza medaglia e col solo invito a ripartire.
  // Le levette non richiedono il gesto della mano.
  const gara = /^(Bronzo|Argento|Oro)?(, hai battuto il rivale|, nuovo record)?(\. Alza una mano per rifarla)?$/.exec(testo)
  if (gara) {
    const [,medaglia,risultato,gesto] = gara
    const chiavi = []
    if (medaglia) chiavi.push(medaglia)
    if (risultato) chiavi.push(risultato.includes('rivale') ? 'Hai battuto il rivale' : 'Nuovo record gara')
    if (gesto) chiavi.push('Alza una mano per rifarla')
    if (chiavi.every(k => Object.hasOwn(indice,k))) return chiavi
  }
  const prefissi = [
    ['Ultime forze: ', 'Ultime forze'],
    ['Toh, una caramella in tasca! Ancora due minuti: ', 'Caramella'],
  ]
  for (const [prima, chiave] of prefissi) {
    if (!testo.startsWith(prima)) continue
    const dove = testo.slice(prima.length)
    if (indice[chiave] && Object.hasOwn(indice, dove)) return [chiave, dove]
  }
  return []
}

const urgenza = /^(Pausa$|Toh, una caramella|Valanga!|Lo yeti!|Ultime forze|Non ti vedo più|Prima cosa:|Torna sul segno|Giù!|Frena$)/

export class Voce {
  constructor(suono, locanda) {
    this.locanda = locanda
    this.suono = suono
    this.banca = new Incisioni(suono)
    this.banca.fisse = new Set(pacchi)
    this.vicine = new VociVicine(this.banca, incise.scene, incise.coppie, incise.frasi)
    this.attorno = new VociIntorno(suono, null, incise.frasi)
    this.attorno.detta_ = (n, S) => { if (n.ruolo === 'maestro') this.vicine.rispondi(n, S) }
    this.coda = []
    this.ultime = new Map()
    this.dette = new Map()
    this.accesa = true
    this.v = this.voluta = null
    this.s = globalThis.speechSynthesis
    if (this.s) {
      this.scegli()
      this.s.addEventListener?.('voiceschanged', () => this.scegli())
    }
  }

  get accesa() { return this.attiva }
  set accesa(si) {
    this.attiva = !!si
    if (!si) this.zitto()
  }

  italiane() { return (this.s?.getVoices() ?? []).filter((v) => v.lang?.toLowerCase().startsWith('it')).sort((a, b) => naturale(b) - naturale(a)) }
  scegli() { const it = this.italiane(); this.v = it.find((v) => v.name === this.voluta) ?? it[0] ?? null }
  /** La voce italiana successiva; restituisce il suo nome. */
  prossima() {
    const it = this.italiane(); if (!it.length) return null
    this.scegli(); const v = it[(it.indexOf(this.v) + 1) % it.length]; this.voluta = v.name; this.v = v
    return v.name
  }
  sblocca() {
    if (this.s) {
      const u = new SpeechSynthesisUtterance(' ')
      u.volume = 0
      this.s.speak(u)
    }
    if (this.accesa) this.prepara()
  }

  async prepara() {
    // Anche il tasto Voce in copertina è un gesto di attivazione.
    if (!this.suono?.c && this.accesa) this.suono?.avvia?.()
    if (!this.suono?.c) return
    if (this.caricando) return this.caricando
    this.caricando = this.precarica()
    try { await this.caricando } finally { this.caricando = null }
  }

  async precarica() {
    canaleMusica(this.suono.c, this.suono.g)
    // Non si aspetta la voce per avviare la discesa.
    for (const nome of pacchi) {
      if (!this.accesa) break
      await this.banca.carica(nome)
    }
  }

  // Le levette danno indicazioni visive. Con la fotocamera resta in memoria
  // solo il pacchetto di gesti dell’attrezzo in uso.
  gesti(nome) {
    if (nome === this.paccoGesti) return
    if (this.paccoGesti) {
      this.banca.fisse.delete(this.paccoGesti)
      this.banca.pronte.delete(this.paccoGesti)
    }
    this.paccoGesti = nome
    if (nome) {
      this.banca.recenti.delete(nome)
      this.banca.fisse.add(nome)
      this.banca.carica(nome)
    }
  }

  intorno(S, camera, dt) {
    this.camera = camera
    if (!this.tracce && this.suono?.c?.state === 'running') { this.tracce = true; prepara(this.suono.c, [() => corde(this.suono.c)]); this.fumo?.prepara() }
    this.radio?.passo(S, camera, dt, this.accesa) // con la voce spenta resta la musica delle stazioni
    if (this.colonna) this.colonna.radio = this.radio?.livello ?? 0
    this.colonna?.passo(S, dt, this.accesa)
    this.luoghi?.passo(S, camera, dt) // i luoghi non sono voci: restano anche con la voce spenta
    if (!this.accesa || this.suono?.c?.state !== 'running') { this.attorno.zittisci(); return this.vicine.ferma() }
    const salti = S.m && !S.leva && !S.m.leva && (S.giro || S.lezione?.tipo === 'gara')
    this.gesti(salti ? (S.d.attrezzo === 'tavola' ? 'evoluzioni-tavola' : 'evoluzioni-sci') : null)
    this.sfide = S.R?.extra?.giochi?.sfide
    // Un passante viene scelto a monte. Avvicinandosi si prepara solo la
    // prima traccia del suo incontro, senza eseguire il copione in anticipo.
    const incontro = S.R?.extra?.vivi?.H?.incontri
    const C = incontro?.C
    if (C && incontro.q && C !== this.inArrivo && Math.hypot(C.x-S.d.x,C.z-S.d.z) < 52) {
      this.inArrivo = C
      const chi = C.chi.id+'/', tipo = incontro.q.tipo, tu = incontro.q.visto ?? S.R.extra.vivi.H.tu
      const nome = incise.aperture?.[chi+tipo]
      // Il nuovo copione dice i gradi solo dopo aver accettato il consiglio.
      // Solo l'avviso sulla velocità apre ancora con una misura.
      const parti = tipo === 'veloce' ? aperturaMisurata(chi,tipo,tu,incise.frasi) : []
      if (parti.length) {
        for (const k of parti) this.banca.carica(incise.frasi[k][0][0])
      } else if (nome) {
        this.banca.carica(nome)
        if (tipo === 'consiglio') {
          const altra = incise.frasi[chi+'Scusa, insegno sci. Ti posso dare un consiglio?']?.[0][0]
          if (altra && altra !== nome) this.banca.carica(altra)
        }
      }
    } else if (!C) this.inArrivo = null
    const D = S.R?.extra?.vivi?.H?.dialogo
    // La battuta dopo si carica mentre si sente questa: chi risponde attacca subito.
    if (D && !D.finito && D.i !== this.dopoDi) {
      this.dopoDi = D.i
      const k = seguito(D)
      if (k && incise.frasi[k]) this.banca.carica(incise.frasi[k][0][0])
    }
    this.attorno.passo(S, camera, dt, { scena: !!D && !D.finito || !!this.ora?.o.detto, voce: !!this.ora })
    // Le chiacchiere di sottofondo aspettano che chi ha un fumetto abbia finito.
    if (this.attorno.vive.length || this.attorno.attesa.length) this.vicine.cede()
    else this.vicine.passo(S, camera, dt, !!this.ora)
    if (S.giro && this.locanda && !(this.attesaBanco > this.suono.c.currentTime)) {
      this.attesaBanco = this.suono.c.currentTime + 2
      preparaBanco(this.locanda(), S.d, this.banca, incise.frasi)
    }
  }

  variante(chiave, lista) {
    const ultima = this.ultime.get(chiave)
    const possibili = lista.length === 1 ? lista : lista.filter(t => t !== ultima)
    const t = possibili[Math.floor(Math.random() * possibili.length)]
    this.ultime.set(chiave, t)
    return t
  }

  // Un incontro può avere lo stesso testo con sei interpreti diversi.
  // Se si parla tedesco, resta visibile la traduzione italiana del copione.
  sottotitolo(interprete, riga) {
    if (!interprete || riga.voce?.lingua === 'de' || !riga.suona) return riga.testo
    const chiave = interprete + '/' + riga.suona.replace(/[«»“”]/g, '')
    const parti = misuraDetta(chiave,incise.frasi)
    if (parti.length && !parti[0].endsWith('/tante')) return parti.map(k=>incise.sottotitoli[k]).join(' ')
    // Chi ha la sua presa dice proprio il testo: la scritta della presa generica sarebbe un'altra frase.
    return incise.sottotitoli?.[chiave] ?? (incise.frasi[chiave] ? riga.testo : incise.sottotitoli?.[riga.suona]) ?? riga.testo
  }

  di(testo, o = {}) {
    if (!testo || (!this.accesa && !o.prova)) return Promise.resolve()
    const rivale = this.sfide?.C
    let sfida
    if (rivale?.detto?.testo === testo && !o.detto) {
      const k = 'sfida-' + (rivale.chi.donna ? 'F' : 'M') + '/' + testo
      if (Object.hasOwn(incise.frasi, k)) sfida = k
      o = { ...o, detto:rivale.detto, ambiente:'valle' }
    }
    const id = o.interprete ?? (o.detto && o.detto === rivale?.detto ? rivale.chi.id : null)
    const chiave = id && id + '/' + testo
    const incontro = chiave && segmenti(chiave).length ? chiave : null
    const locanda = this.locanda?.()
    const banco = chiaveBanco(testo, locanda, incise.frasi)
    // Una battuta in coda conserva la persona che l’ha pronunciata anche
    // se nel frattempo il giocatore esce dal locale o conclude la sfida.
    const posto = banco ? locanda.posto.nome : sfida ? id : undefined
    // Il banco aspetta la traccia anche se il primo ordine arriva a cache fredda.
    // Una battuta interrotta non deve far ripartire il movimento a tempo stimato.
    if (banco && o.detto) o.detto.attendiAudio = true
    const salto = Number.isFinite(o.ciglio)
    const priorita = o.priorita ?? (urgenza.test(testo) ? 5 : salto || scuola.has(testo) ? 4 : o.forza === false ? 1 : 3)
    // Chi ha una sola registrazione non la ridice subito: la stessa presa due volte in pochi secondi suona come un disco.
    const presa = !o.prova && !o.detto && !o.interprete && priorita < 5 && !/^\d+$/.test(testo) && incise.frasi[testo]?.length === 1
    if (presa && performance.now() - (this.dette.get(testo) ?? -1e9) < 6000) return Promise.resolve()
    return new Promise(fine => {
      const ora = performance.now()
      const ciglio = salto ? ora + o.ciglio * 1000 : null
      const tempo = salto ? 220 : priorita === 1 ? 1800 : 4500
      const q = { testo, banco, sfida, incontro, posto, o, priorita, fine, ciglio, scade: ora + tempo }
      if (!this.ora) return this.parti(q)
      if (priorita > this.ora.priorita || (priorita === this.ora.priorita && o.forza !== false)) {
        this.taglia()
        this.parti(q)
      } else {
        if (this.coda.some(r => r.testo === testo)) return fine()
        this.coda.push(q)
        this.coda.sort((a,b) => b.priorita - a.priorita)
        if (this.coda.length > 3) this.coda.pop().fine()
      }
    })
  }

  async parti(q) {
    this.ora = q
    this.vicine.ferma()
    this.attorno.zittisci()
    const c = this.suono?.c
    // A cache fredda una richiesta lenta non deve bloccare la coda in volo.
    if (q.ciglio !== null) q.timer = setTimeout(() => this.fatto(q), Math.max(0, q.scade - performance.now()))
    const pezzi = segmenti(q.banco ?? q.incontro ?? q.sfida ?? q.testo)
    if (pezzi.length && c?.state === 'suspended' && !q.o.prova) {
      // Il primo tocco può arrivare prima di statechange, specialmente su Android.
      let timer
      try {
        await Promise.race([c.resume(),new Promise(f=>{timer=setTimeout(f,300)})])
      } catch { /* Il dispositivo non consente ancora la riproduzione. */ }
      finally { clearTimeout(timer) }
      if (this.ora !== q) return
    }
    if (pezzi.length && c?.state === 'running' && !q.o.prova) {
      try {
        // Le varianti della stessa chiave condividono il file. Scegliamo
        // dopo la decodifica per conoscere il tempo davvero rimasto.
        const mancanti = pezzi.map(k => incise.frasi[k][0][0]).filter(nome => !this.banca.pronte.has(nome))
        if (mancanti.length) await Promise.all(mancanti.map(nome => this.banca.carica(nome)))
        if (this.ora !== q) return
        const ora = performance.now()
        if (q.scade <= ora) return this.fatto(q)
        const tagli = []
        for (const k of pezzi) {
          const lista = incise.frasi[k]
          const adatte = q.ciglio === null ? lista : lista.filter(t =>
            t !== this.ultime.get(k) && t[2]*1000 <= q.ciglio - ora)
          if (!adatte.length) return this.fatto(q)
          tagli.push(this.variante(k, adatte))
        }
        if (tagli.every(([nome]) => this.banca.pronte.has(nome))) {
          const ambiente = q.o.ambiente ?? (q.banco ? 'rifugio' : q.o.detto ? 'valle' : null)
          const traccia = this.banca.sequenza(tagli, uscitaVoce(this.suono, ambiente), () => this.fatto(q), q.testo, q.posto)
          clearTimeout(q.timer)
          q.ferma = traccia.ferma
          if (q.o.detto) {
            const parole = pezzi.map(k => incise.sottotitoli?.[k] ?? (pezzi.length === 1 ? q.testo : k))
            q.slega = legaSequenza(q.o.detto, c, traccia.tratti, parole)
          }
          this.dette.set(q.testo, performance.now())
          parlaOra(this.suono, this, true)
          return
        }
      } catch { /* Il dispositivo ha perso il contesto audio. */ }
    }
    if (this.ora !== q) return
    clearTimeout(q.timer)
    if (q.scade <= performance.now()) return this.fatto(q)
    if (q.banco && q.o.detto) q.o.detto.attendiAudio = false
    if (!this.s) return this.fatto(q)
    const { ritmo = 1.02, tono = 1.08, timbro = null, lingua = 'it' } = q.o
    this.scegli()
    const modi = FRASI[q.testo]
    const detto = incise.sottotitoli?.[q.incontro ?? q.sfida] ?? (modi ? this.variante('riserva/' + q.testo, modi) : q.ciglio !== null ? q.testo.split('! ').at(-1) : q.testo)
    const u = new SpeechSynthesisUtterance(detto), V = this.suono?.volumi
    if (V) u.volume = ((V.tutto ?? 1) * (V.voci ?? 1)) ** 1.7
    u.lang = lingua === 'de' ? 'de-DE' : 'it-IT'
    const v = this.voceDi(timbro, lingua)
    if (v) u.voice = v
    u.rate = ritmo; u.pitch = tono
    u.onend = u.onerror = () => this.fatto(q)
    q.ferma = () => { u.onend = u.onerror = null; this.s.cancel() }
    q.timer = setTimeout(() => { q.ferma(); this.fatto(q) }, 1500 + detto.length * 90)
    this.ultima = u
    parlaOra(this.suono, this, true)
    try { this.s.speak(u) } catch { this.fatto(q) }
  }

  fatto(q) {
    if (this.ora !== q) return
    clearTimeout(q.timer)
    q.slega?.()
    this.ora = null
    q.fine()
    this.avanti()
  }

  avanti() {
    parlaOra(this.suono, this, false)
    while (this.coda.length) {
      const q = this.coda.shift()
      if (q.scade > performance.now() && this.accesa) return this.parti(q)
      q.fine()
    }
  }

  taglia() {
    const q = this.ora
    if (!q) return
    this.ora = null
    clearTimeout(q.timer)
    q.slega?.()
    q.ferma?.()
    q.fine()
    parlaOra(this.suono, this, false)
  }

  /** La voce di un personaggio: quella del maestro resta la sua, gli altri si dividono le altre. */
  voceDi(timbro, lingua = 'it') {
    if (lingua === 'it' && timbro === null) return this.v
    const l = lingua === 'it' ? this.italiane().filter((v) => v !== this.v) : (this.s?.getVoices() ?? []).filter((v) => v.lang?.toLowerCase().startsWith(lingua)).sort((a, b) => naturale(b) - naturale(a))
    return l.length ? l[(timbro ?? 0) % l.length] : lingua === 'it' ? this.v : null
  }

  zitto() {
    this.gesti(null)
    this.inArrivo = null
    this.sfide = null
    this.taglia()
    for (const q of this.coda.splice(0)) q.fine()
    this.vicine.ferma()
    this.attorno.zittisci()
  }
}
