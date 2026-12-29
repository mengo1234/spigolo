import { canaleMusica, formati } from './incisioni.js'
// La musica dei rifugi, incisa con WebAudio: cassa dritta, tuba in «um-pa», fisarmonica e il coro che fa «hey!».
// Il motivo è nostro (sedici battute in fa maggiore): nessun file e nessuna canzone esistente.
export const BPM = 132
const SEDICESIMO = 60 / BPM / 4
/** A che battito siamo: un orologio solo, così chi balla va a tempo con quello che si sente. */
export const battito = () => (performance.now() / 1000) * BPM / 60

const nota = (m) => 440 * 2 ** ((m - 69) / 12)
// accordi: [basso fondamentale, basso di quinta, le tre voci del «pa»]
const FA = [41, 36, [57, 60, 65]], REm = [38, 45, [57, 62, 65]], SIb = [46, 41, [58, 62, 65]], DO7 = [36, 43, [55, 58, 64]]
const GIRO = [FA, REm, SIb, DO7, FA, REm, DO7, FA, SIb, FA, DO7, FA, SIb, FA, DO7, FA] // strofa (8) e ritornello (8)
// il motivo, una battuta per riga in ottavi: numero = nota, _ = continua, . = pausa
const MOTIVO = [
  '72 . 69 72 77 _ 76 72', '74 _ 69 . 74 76 77 .', '74 . 74 72 70 _ 74 77', '76 _ 72 _ 67 . 70 .',
  '72 . 69 72 77 _ 79 81', '81 _ 77 . 74 77 81 .', '79 77 76 74 72 74 76 79', '77 _ _ . 72 . 77 .',
  '74 77 . 74 82 _ 81 .', '81 . 77 . 72 _ . .', '79 . 76 79 82 _ 79 76', '77 _ 81 _ 77 . . .',
  '74 77 . 74 82 _ 84 .', '81 . 84 . 81 77 . 72', '76 79 82 81 79 76 74 76', '77 _ _ _ . . . .',
].map((riga) => riga.split(' '))

// Le cifre sono gradi della scala a partire dalla fondamentale dell'accordo.
// Otto battute di domanda e otto di risposta, ciascuna con la sua chiusa.
const REPERTORIO = [
  null,
  ['FBSFFBDFBFSFBDSF','0.244_2. 4.22.40. 20.24.20 0__..4..','4.467_64 442.024. 64.24672 0___..4.'],
  ['DDBSDFSSBBFFDSSF','0_2.43.2 4.2.0_.. .22.410. 2_1_0_..','774.24.2 02.44_6. 74.42.10 2__0_...'],
  ['FSFBDFSSFBDFBFSF','0.0.24.7 .4.24_.. 2.42.012 4__2.4..','2.247.64 2_00.42. 7_6.4242 0_4_0_..'],
  ['BFSFBDSFFSDFBBSF','.024.420 2_..2_4. .44.21.2 0_.02_..','7_47.642 4.42.4.. 2.467_42 4_2_0_..'],
  ['FDSSBFDFSFFBBDSF','04.2.02. 4_2..40. 02.412.4 2_0_.2..','44.7.42. 0_2.4_6. 7.64.242 0___4.0.'],
]
export const titoli = ['Giro di Racines','Ultima cabina','Neve alle tre','Salto del gallo','Tavoli in pista','Fino al Giovo']
function spartito(i) {
  if (!i) return { giro: GIRO, motivo: MOTIVO }
  const [accordi, a, b] = REPERTORIO[i]
  const giro = [...accordi].map(k=>({F:FA,D:REm,B:SIb,S:DO7})[k])
  const scala = [65,67,69,70,72,74,76]
  const righe = (a+' '+a+' '+b+' '+b).split(' ')
  const motivo = righe.map((r,j)=>[...r].map(n=>{
    if (n === '_' || n === '.') return n
    const grado = [FA,null,null,SIb,DO7,REm].indexOf(giro[j]) + Number(n)
    return scala[grado%7] + 12*Math.floor(grado/7)
  }))
  return { giro, motivo }
}

const DURATA = 256 * SEDICESIMO // le sedici battute del giro

/** L'arrangiamento si scrive una volta sola in un contesto fuori linea (a pezzetti, per non fermare il gioco) e poi si suona
 *  in ciclo: in gara non si crea più una nota, c'è una sola sorgente che gira. */
const dischi = new Map()
export function incidi(i = 0) {
  if (!dischi.has(i)) {
    if (dischi.size >= 2) dischi.delete(dischi.keys().next().value)
    dischi.set(i, apriDisco(i))
  }
  return dischi.get(i)
}
// Solo due dischi in memoria. I campioni hanno la stessa origine temporale
// di battito(). La durata utile esclude la coda di riempimento di AAC.
let decoder
async function apriDisco(i) {
  decoder ??= new OfflineAudioContext(1, 1, 32000)
  for (const est of formati()) {
    const stop = new AbortController(), timer = setTimeout(()=>stop.abort(), 6500)
    try {
      const r = await fetch(new URL('../voci/ballo26-'+i+'.'+est, import.meta.url), {signal:stop.signal})
      if (r.ok) return await decoder.decodeAudioData(await r.arrayBuffer())
    } catch { /* Prova l'altro contenitore anche se il browser dichiara Opus. */ }
    finally { clearTimeout(timer) }
  }
  return registra(i)
}
export async function registra(brano) {
  const c = new OfflineAudioContext(1, Math.ceil(32000 * DURATA), 32000), o = new Orchestra(c, brano)
  for (let i = 0; i < 256; i++) { o.scrivi(i, i * SEDICESIMO); if (i % 3 === 2) await new Promise((r) => setTimeout(r, 12)) }
  o.lfo.stop(DURATA)
  return c.startRendering()
}

/** La festa come la sente chi scia: volume, ovattata da lontano, da che parte. */
export class Schlager {
  constructor() { this.c = null; this.forza = 0; this.buf = null; this.sorgente = null }

  collega(c, uscita) {
    if (this.c === c) return
    this.chiudi(); this.c = c
    this.volume = c.createGain(); this.volume.gain.value = 0
    this.lontano = c.createBiquadFilter(); this.lontano.type = 'lowpass'; this.lontano.frequency.value = 800 // da lontano arriva ovattata
    this.lato = c.createStereoPanner ? c.createStereoPanner() : c.createGain()
    this.lontano.connect(this.volume).connect(this.lato).connect(canaleMusica(c, uscita))
    incidi().then((b) => (this.buf = b)).catch((e) => console.warn('[musica]', e))
  }

  /** Da chiamare a ogni quadro. forza 0–1 (quanto si sente), taglio in Hz, lato −1..1. Se smetti di chiamarlo, sfuma da sola. */
  suona(forza, taglio, lato) {
    const c = this.c; if (!c || c.state !== 'running') return
    if (this.sotto) { forza *= 1 - 0.92 * this.sotto; taglio = Math.min(taglio, 9000 - 8400 * this.sotto) } // c'è una radio accesa più vicina (src/radio.js)
    const t = c.currentTime, v = this.volume.gain
    v.cancelScheduledValues(t); v.setTargetAtTime(forza * 0.55, t, 0.12); v.setTargetAtTime(0, t + 0.6, 0.08)
    this.lontano.frequency.setTargetAtTime(taglio, t, 0.15)
    this.lato.pan?.setTargetAtTime(lato, t, 0.1)
    this.forza = forza
    if (forza < 0.004 || !this.buf) return // zitta: la sorgente si ferma da sé
    // il disco gira a tempo con l'orologio comune (chi balla segue quello): se si sfasa, per esempio dopo una pausa, si rimette a posto
    const beat = battito()
    this.inizio ??= Math.floor(beat / 64)
    const giro = Math.floor(beat / 64) - this.inizio
    const brano = Math.floor(giro / 2) % titoli.length
    // Prepara un solo disco durante la seconda strofa. Se il dispositivo
    // rallenta, il precedente continua a girare senza interrompere il ballo.
    const cerca = giro % 2 ? (brano + 1) % titoli.length : brano
    if (cerca !== this.cercato) {
      this.cercato = cerca
      incidi(cerca).then(buf => {
        if (this.cercato === cerca) this.prossimo = {brano:cerca, buf}
      }).catch(() => { this.prossimo = null })
    }
    if (this.prossimo?.brano === brano && this.buf !== this.prossimo.buf) {
      this.buf = this.prossimo.buf
      this.ferma()
    }
    const giusto = (beat % 64) * SEDICESIMO * 4
    if (this.sorgente) {
      const va = (t - this.partita) % DURATA, scarto = Math.abs(va - giusto)
      if (Math.min(scarto, DURATA - scarto) < 0.09) return void this.sorgente.stop(t + 2) // se nessuno chiama più (pausa, uscita) si spegne da sé
      this.ferma()
    }
    const s = c.createBufferSource(); s.buffer = this.buf; s.loop = true; s.loopEnd = DURATA; s.connect(this.lontano); s.start(t, giusto); s.stop(t + 2)
    s.onended = () => { s.disconnect(); if (this.sorgente === s) this.sorgente = null }
    this.sorgente = s; this.partita = t - giusto
  }
  ferma() { try { this.sorgente?.stop() } catch { /* già ferma */ } this.sorgente?.disconnect(); this.sorgente = null }
  chiudi() { if (!this.c) return; this.ferma(); this.volume.disconnect(); this.lato.disconnect(); this.c = null }
}

/** Gli strumenti, dentro un contesto qualsiasi. */
class Orchestra {
  constructor(c, brano) {
    this.c = c
    this.brano = brano
    Object.assign(this, spartito(brano))
    const stretta = c.createDynamicsCompressor(); stretta.threshold.value = -14; stretta.ratio.value = 4; stretta.release.value = 0.18
    this.bus = c.createGain(); this.bus.gain.value = 0.9
    this.bus.connect(stretta).connect(c.destination)
    const n = c.sampleRate, b = c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
    this.fruscio = b
    // il tremolo della fisarmonica: un mantice solo per tutte le note
    this.mantice = c.createGain(); this.mantice.gain.value = 1; this.mantice.connect(this.bus)
    const lfo = c.createOscillator(), q = c.createGain(); lfo.frequency.value = 6.2; q.gain.value = 0.16; lfo.connect(q).connect(this.mantice.gain); lfo.start(); this.lfo = lfo
  }

  scrivi(passo, t) {
    const s = passo % 16, battuta = Math.floor(passo / 16) % GIRO.length, [fondo, quinta, voci] = this.giro[battuta], ritornello = battuta >= 8
    const salita = battuta === 7 && s >= 8
    if (s % 4 === 0 && !salita) this.cassa(t)
    if (salita) this.sbuffo(t, .08, .045+(s-8)*.023, 'bandpass', 750+130*(s-8), .9)
    if (ritornello && s === 0 && battuta % 4 === 0) this.sbuffo(t, .63, .12, 'highpass', 5700, .6)
    if (s % 4 === 2 && !salita) {
      const basso = nota(s === 14 && this.brano%2 ? quinta : fondo)
      this.onda(t, basso, .21, ritornello ? .27 : .16, 'triangle', 430)
      if (ritornello) this.onda(t+.008, basso*2, .14, .085, 'sawtooth', 650)
    }
    if (ritornello && (s===3 || s===11) && battuta%2 === this.brano%2) {
      for (const n of voci.slice(1)) {
        const f = nota(n+12), o = this.osc('sawtooth', f*.965, t, t+.18)
        o.frequency.linearRampToValueAtTime(f, t+.022)
        o.connect(this.filtro('lowpass', 1650)).connect(this.env(t,.085,.18,this.bus,.014))
      }
    }
    if (s === 4 || s === 12) this.mani(t)
    if (s % 4 === 2) { this.piatto(t); for (const m of voci) this.onda(t, nota(m), 0.11, 0.05, 'sawtooth', 1900) } // il «pa» in levare
    if (s % 4 === 0) this.tuba(t, nota(s % 8 === 0 ? fondo : quinta)) // l'«um» sul battere
    if (ritornello && s % 2 === 1) this.piatto(t, 0.02)
    if (s % 2 === 0) { // il motivo
      const riga = this.motivo[battuta], k = s / 2, m = riga[k]
      if (m !== '.' && m !== '_') { let lunga = 1; while (riga[k + lunga] === '_') lunga++; this.fisa(t, nota(+m), lunga * SEDICESIMO * 2) }
    }
    if (ritornello && battuta % 2 === 1 && s === 12) this.hey(t) // tutti insieme
  }

  /** Inviluppo: attacco netto e coda. */
  env(t, vol, durata, dove = this.bus, attacco = 0.006) { const g = this.c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attacco); g.gain.exponentialRampToValueAtTime(0.001, t + durata); g.connect(dove); return g }
  osc(tipo, f, t, fine) { const o = this.c.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(fine + 0.02); return o }
  filtro(tipo, f, q = 0.7) { const k = this.c.createBiquadFilter(); k.type = tipo; k.frequency.value = f; k.Q.value = q; return k }
  onda(t, f, durata, vol, tipo, taglio) { const k = this.filtro('lowpass', taglio); this.osc(tipo, f, t, t + durata).connect(k).connect(this.env(t, vol, durata)) }
  sbuffo(t, durata, vol, tipo, f, q) { const s = this.c.createBufferSource(); s.buffer = this.fruscio; const k = this.filtro(tipo, f, q); s.connect(k).connect(this.env(t, vol, durata, this.bus, 0.002)); s.start(t, Math.random() * 0.5, durata + 0.03) }
  cassa(t) { const o = this.osc('sine', 155, t, t + 0.2); o.frequency.exponentialRampToValueAtTime(46, t + 0.13); o.connect(this.env(t, 0.75, 0.2, this.bus, 0.002)) }
  mani(t) { for (const d of [0, 0.011, 0.024]) this.sbuffo(t + d, d > 0.02 ? 0.13 : 0.02, 0.26, 'bandpass', 1700, 1.1) }
  piatto(t, vol = 0.075) { this.sbuffo(t, 0.05, vol, 'highpass', 7200, 0.7) }
  tuba(t, f) { this.onda(t, f, 0.21, 0.24, 'square', 340); this.onda(t, f, 0.25, 0.2, 'sine', 900) }
  fisa(t, f, durata) {
    const k = this.filtro('lowpass', 2900), g = this.c.createGain(), fine = t + durata
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.072, t + 0.025); g.gain.setValueAtTime(0.064, Math.max(t + 0.03, fine - 0.05)); g.gain.linearRampToValueAtTime(0, fine)
    k.connect(g).connect(this.mantice)
    for (const [tipo, cent, ottava] of [['sawtooth', -9, 1], ['sawtooth', 9, 1], ['square', 0, 0.5]]) { const o = this.osc(tipo, f * ottava, t, fine); o.detune.value = cent; o.connect(k) }
  }
  /** La folla che urla «hey!»: cinque voci stonate fra loro dentro le due formanti della «e». */
  hey(t) {
    const durata = 0.34, a = this.filtro('bandpass', 620, 4), b = this.filtro('bandpass', 1850, 6), g = this.env(t, 0.55, durata, this.bus, 0.03)
    a.connect(g); b.connect(g)
    for (const f of [176, 209, 233, 294, 352]) { const o = this.osc('sawtooth', f * 0.94, t, t + durata); o.frequency.linearRampToValueAtTime(f * 1.12, t + 0.09); o.frequency.linearRampToValueAtTime(f * 0.9, t + durata); o.connect(a); o.connect(b) }
    this.sbuffo(t, 0.09, 0.1, 'bandpass', 2400, 0.8) // l'«h»
  }
}
