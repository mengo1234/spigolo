// Le impostazioni, tutte in una schermata: grafica, suono, comandi, gioco. Si apre dalla cartina, dalla pausa e dalla copertina, e dietro si vede subito che cosa cambia.
// Ogni riga è una tabella di valori: ‹ e › passano da uno all'altro, a dito, col mouse, con le frecce e col joystick. Quello che non si tocca resta automatico.
// Si salva in `io.opz`; qualità, voce, sangue, tempo e levette restano dove sono sempre state, così i salvataggi vecchi valgono ancora.
import { provaScheda, scritto, BUDGET } from './prova-scheda.js'
import './impostazioni.css'
import { FATTORI } from './risoluzione.js'
import { GRUPPI, LIVELLI, personali } from './qualita.js'
import { SOTTOTITOLI } from './fumetto.js'
import { SENSIBILITA } from './comandi.js'
import { FORZE } from './tremito.js'
import { TEMPO } from './aspetto.js'

const QUALITA = { auto: 'Automatica', leggera: 'Leggera', media: 'Media', alta: 'Alta', ultra: 'Ultra', estrema: 'Estrema' }
const TEMPI = { auto: 'Vario', sereno: 'Sereno', nevicata: 'Nevica', bufera: 'Bufera', nebbia: 'Nebbia' }
const COME = { auto: 'Come la qualità', leggera: 'Basso', media: 'Medio', alta: 'Alto', ultra: 'Ultra', estrema: 'Estremo' }
const SCALE = [0, 0.5, 0.67, 0.75, 0.85, 1, 1.25, 1.5, 2], DECIMI = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
const per = (T) => Object.entries(T).map(([v, n]) => [v, Array.isArray(n) ? n[0] : n]), cento = (v) => `${Math.round(v * 100)}%`

/** Com'è appena installato: la grafica la decide il livello, l'upscaling è spento (si calcolano tutti i punti, lo accende solo chi gioca), i volumi sono pieni. */
export const DI_FABBRICA = { risoluzione: 0, upscaling: 'spento', filo: 1, fps: 'auto', ombre: 'auto', luci: 'auto', bosco: 'auto', lontano: 'auto', neve: 'auto', trame: 'auto', chiaro: 1, campo: 0, intero: true, contatore: null, tutto: 1, voci: 1, effetti: 1, musica: 1, fischio: 1, sottotitoli: true, inverti: false }
const AMMESSI = { risoluzione: SCALE, upscaling: Object.keys(FATTORI), filo: [0.4, 1, 1.4], chiaro: [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3], campo: [-8, 0, 8, 16], contatore: [null, 'spento', 'numero', 'completo'], tutto: DECIMI, voci: DECIMI, effetti: DECIMI, musica: DECIMI, fischio: DECIMI, intero: [true, false], sottotitoli: [true, false], inverti: [true, false], ...Object.fromEntries(Object.keys(GRUPPI).map((g) => [g, Object.keys(COME)])) }
/** Un salvataggio vecchio, rovinato o di un altro dispositivo: vale quello che si capisce, il resto torna di fabbrica. */
export function sane(o) {
  const v = { ...DI_FABBRICA }; if (!o || typeof o !== 'object') return v
  for (const k in v) if (k === 'fps') { if (o.fps === 'tutti' || (Number.isFinite(o.fps) && o.fps >= 20 && o.fps <= 400)) v.fps = o.fps } else if (AMMESSI[k].includes(o[k])) v[k] = o[k]
  return v
}

/** Da dove viene quello che si vede e si sente. Stava sotto «Entra»: qui resta sempre a portata di dito, e non si può togliere (lo chiedono le licenze). */
const INFO = [
  ['Privacy', 'Le immagini della fotocamera restano sul dispositivo.'],
  ['Racines', 'Mappe © OpenStreetMap (ODbL). Terreno Provincia autonoma di Bolzano (CC0).'],
  ['Montagne lontane', 'Ricavate da Copernicus WorldDEM-30 © DLR e.V. 2010-2014 e © Airbus Defence and Space GmbH 2014-2018, fornito nell’ambito di COPERNICUS dall’Unione europea e dall’ESA; tutti i diritti riservati.'],
  ['Persone', 'Microsoft Rocketbox (MIT). Movimenti da CMU Graphics Lab Motion Capture Database e Open Motion Project, ACCAD, The Ohio State University (CC BY 3.0), modificati.'],
  ['Macchine', '«Generic passenger car pack» di Comrade1280 (CC BY 4.0), modificate.'],
  ['Animali', 'Fatti in casa.'],
  ['Voci', 'Generate con Supertonic 3 di Supertone.'],
  ['Dentro il gioco', 'three.js (MIT), MediaPipe di Google (Apache 2.0), FidelityFX Super Resolution 1 di AMD (MIT), caratteri Barlow (OFL).'],
]

export class Impostazioni {
  /** Q: { io, salva, suono, voce, comandi, ritmo, fps, scena(), sangue(si), camera(), prova } — quello che serve per applicare. */
  constructor(Q) { Object.assign(this, Q); this.o = this.io.opz = sane(this.io.opz); delete this.io.nitida; this.pagina = 'grafica'; personali(this.o) }

  /** Per chi costruisce la scena. */
  get perScena() { return { livello: this.io.qualita, ingrandisce: this.o.upscaling, risoluzione: this.o.risoluzione } }
  /** Tutto, all'avvio e dopo «Ripristina». La scena può non esserci ancora. */
  applica() {
    const { o, io, comandi } = this; personali(o)
    this.ritmo.limite = o.fps === 'auto' ? 0 : o.fps === 'tutti' ? Infinity : o.fps
    this.suono.alza({ tutto: o.tutto, voci: o.voci, effetti: o.effetti, musica: o.musica, fischio: o.fischio })
    comandi.sensi = (SENSIBILITA[io.sensi] ?? SENSIBILITA.media)[1]; comandi.tremito.forza = (FORZE[io.trema] ?? FORZE.forte)[1]; comandi.inverti = o.inverti; SOTTOTITOLI.accesi = o.sottotitoli; SOTTOTITOLI.muto = !(o.tutto && o.voci)
    TEMPO.scelto = io.tempo in TEMPI && io.tempo !== 'auto' ? io.tempo : null; if (o.contatore) this.fps.come = o.contatore; this.prova.metti(!!io.ritardo)
    this.grafica()
  }
  grafica(livello = false) {
    const s = this.scena(), o = this.o; if (!s) return
    s.chiaro = o.chiaro; s.campo = o.campo; s.nitida.filo = o.filo; s.risoluzione = o.risoluzione; personali(o)
    if (livello) s.scegli(this.io.qualita ?? 'auto'); else s.rifai()
    if (s.ingrandisce !== o.upscaling) s.ingrandimento(o.upscaling)
  }

  // ───────── Le righe: [nome, valori, quello di adesso, che cosa fare, nota]
  righe() {
    const { io, o } = this, s = this.scena(), tel = s?.macchina.telefono ?? matchMedia('(pointer: coarse)').matches, R = this.ritmo
    const mio = (k, valori, poi = () => this.grafica(), nota) => ({ k, valori, ora: () => o[k], metti: (v) => { o[k] = v; poi(v) }, nota })
    const suo = (k, T, base, poi, nota) => ({ k, valori: () => per(T), ora: () => (io[k] in T ? io[k] : base), metti: (v) => { io[k] = v; poi(v) }, nota })
    const forte = (k) => mio(k, () => DECIMI.map((v) => [v, v ? cento(v) : 'Muto']), () => { this.applica(); this.suono.avvia(); if (k !== 'voci') this.suono.nota(660, 0.12) })
    const livelli = () => per(COME).filter(([v]) => v !== 'estrema' || !tel), gruppo = (k) => mio(k, livelli)
    const punti = () => { const t = this.scena()?.r.domElement, N = this.scena()?.nitida; return t ? `${t.width} × ${t.height}${N.foto ? ` da ${N.w} × ${N.h}` : ''}` : '' }
    return {
      grafica: [
        ['Qualità', { ...suo('qualita', Object.fromEntries(Object.entries(QUALITA).filter(([v]) => v !== 'estrema' || !tel)), 'auto', () => this.grafica(true)), nota: () => (io.qualita in LIVELLI ? '' : `Adesso: ${QUALITA[this.scena()?.nomeQualita] ?? '…'}`) }],
        ['Prova la scheda', { k: 'scheda', prova: 'Prova', valori: () => [], ora: () => null, ferma: () => !this.inPista?.(), metti: () => this.provaLaScheda(), nota: () => (this.inPista?.() ? 'Trova la grafica giusta, mezzo minuto' : 'Prima entra in pista') }],
        ['Risoluzione', mio('risoluzione', () => SCALE.filter((v) => v <= (tel ? 1 : 2)).map((v) => [v, v ? cento(v) : 'Automatica']), undefined, punti)],
        ['Upscaling', mio('upscaling', () => per({ spento: 'Spento', fluido: '45 fps', prestazioni: 'Prestazioni', bilanciato: 'Bilanciato', qualita: 'Qualità', nativo: 'Nativo' }), undefined, () => ({ fluido: 'Regola i punti per restare fluido', spento: '', prestazioni: 'Molto più fluido', bilanciato: 'Più fluido', qualita: 'Più nitido', nativo: 'Tutti i punti, bordi più puliti' })[o.upscaling])],
        ['Nitidezza', { ...mio('filo', () => [[0.4, 'Morbida'], [1, 'Normale'], [1.4, 'Forte']]), ferma: () => !this.scena()?.ingrandita && !this.scena()?.conFinitura, nota: () => (!this.scena()?.ingrandita && !this.scena()?.conFinitura ? 'Da Alta o con upscaling' : '') }],
        ['Fotogrammi', { k: 'fps', valori: () => [['auto', 'Automatici'], ...R.scelte.map((v) => [v, String(v)]), ['tutti', 'Massimi']], ora: () => { if (!Number.isFinite(o.fps)) return o.fps; const v = R.periodo ? Math.round(R.schermo / R.fisso) : o.fps; return R.scelte.includes(v) ? v : 'tutti' }, metti: (v) => { o.fps = v; this.applica() }, nota: () => `Schermo a ${R.schermo} Hz` }],
        ['Ombre', gruppo('ombre')], ['Luci e riflessi', gruppo('luci')], ['Bosco e rocce', gruppo('bosco')], ['Gente e impianti', gruppo('lontano')], ['Neve', gruppo('neve')], ['Dettaglio trame', gruppo('trame')],
        ['Luminosità', mio('chiaro', () => AMMESSI.chiaro.map((v) => [v, cento(v)]))],
        ['Campo visivo', mio('campo', () => [[-8, 'Stretto'], [0, 'Normale'], [8, 'Largo'], [16, 'Larghissimo']])],
        ['Contatore fps', { ...mio('contatore', () => per({ spento: 'Spento', numero: 'Numero', completo: 'Completo' }), (v) => { this.fps.come = v }), ora: () => this.fps.come }],
        ...(document.fullscreenEnabled ? [['Schermo intero', mio('intero', () => [[false, 'No'], [true, 'Sì']], (si) => { (si ? document.documentElement.requestFullscreen({ navigationUI: 'hide' }) : document.fullscreenElement && document.exitFullscreen())?.catch?.(() => {}) })]] : []),
      ],
      suono: [
        ['Volume', forte('tutto')], ['Voci', forte('voci')], ['Effetti', forte('effetti')], ['Musica', forte('musica')], ['Fischio alle orecchie', { ...forte('fischio'), nota: () => 'Dopo un botto vicino' }],
        ['Sottotitoli della gente', mio('sottotitoli', () => [[false, 'No'], [true, 'Sì']], () => this.applica(), () => (o.sottotitoli ? '' : 'Si scrive solo chi non ha la voce'))],
        ['Maestro', { k: 'voce', valori: () => [[false, 'Muto'], [true, 'Parla']], ora: () => io.voce !== false, metti: (v) => { io.voce = this.voce.accesa = v; if (v) { this.voce.prepara(); this.voce.di('Ti seguo io') } } }],
        ['Timbro', { k: 'timbro', prova: 'Cambia', valori: () => [], ora: () => null, metti: () => { this.voce.sblocca(); const n = this.voce.prossima(); if (n) io.timbro = n; this.voce.di('Ciao! Sono il tuo maestro. Andiamo a sciare?', { prova: true }) } }],
      ],
      comandi: [
        ['Sguardo', suo('sensi', SENSIBILITA, 'media', () => this.applica())],
        ['Su e giù', mio('inverti', () => [[false, 'Normale'], [true, 'Invertito']], () => this.applica())],
        ['Vibrazione', suo('trema', Object.fromEntries(Object.entries(FORZE).reverse()), 'forte', () => { this.applica(); this.comandi.tremito.colpo(0.7, 0.7, 260) })],
        ['Fotocamera', { k: 'lato', valori: () => [['user', 'Davanti'], ['environment', 'Dietro']], ora: () => (io.lato === 'environment' ? 'environment' : 'user'), metti: (v) => { io.lato = v; this.camera() } }],
        ['Numeri del ritardo', { k: 'ritardo', valori: () => [[false, 'No'], [true, 'Sì']], ora: () => !!io.ritardo, metti: (v) => { io.ritardo = v; this.prova.metti(v) } }],
      ],
      gioco: [
        ['Tempo', suo('tempo', TEMPI, 'auto', () => this.applica())],
        ['Sangue', { k: 'sangue', valori: () => [[false, 'No'], [true, 'Sì']], ora: () => io.sangue !== false, metti: (v) => { io.sangue = v; this.sangue(v) } }],
        ['Effetti visivi', { k: 'visivi', valori: () => [[false, 'Pieni'], [true, 'Leggeri']], ora: () => !!io.sballo?.leggero, metti: (v) => { (io.sballo ??= {}).leggero = v }, nota: () => 'Leggeri: niente onde né dondolii' }], // UNITO: sballo
        ...(tel && navigator.serviceWorker?.controller ? [['Senza rete', { k: 'senzaRete', prova: 'Scarica', valori: () => [], ora: () => null, ferma: () => this.quanto === 1 || this.scarica, metti: () => this.tuttoQui(), nota: () => (this.quanto === 1 ? 'Tutto il gioco è sul telefono' : this.scarica ? `Scarico: ${Math.floor((this.quanto ?? 0) * 100)}%` : this.quanto === -1 ? 'Interrotto: tocca per riprendere' : 'Circa 150 MB, meglio col Wi-Fi') }]] : []),
      ],
    }
  }

  /** Il gioco intero sul telefono, per giocare senza rete: lo prende chi risponde da vite.config.js (sw.js). */
  tuttoQui(chiede = 'tutto') {
    const c = new MessageChannel(); if (chiede === 'tutto') this.scarica = true
    c.port1.onmessage = ({ data }) => { if (this.quanto !== -1 || data === 1) this.quanto = data; if (data === 1 || data === -1) this.scarica = false; if (data === 1 && chiede === 'tutto') { this.io.senzaRete = true; this.salva() } }
    if (chiede === 'tutto') this.quanto = undefined; navigator.serviceWorker.controller?.postMessage(chiede, [c.port2])
  }

  // ───────── La schermata
  costruisci() {
    if (this.el) return; const E = this.el = document.getElementById('impostazioni')
    E.innerHTML = `<div class="quadro"><header><h2>Impostazioni</h2><button class="tondo" id="impoVia" aria-label="Chiudi le impostazioni"><svg class="ico"><use href="#i-indietro"/></svg></button></header><nav role="tablist">${[['grafica', 'qualita', 'Grafica'], ['suono', 'voce', 'Suono'], ['comandi', 'mira', 'Comandi'], ['gioco', 'fiocco', 'Gioco'], ['info', 'fumetto', 'Info']].map(([p, i, n]) => `<button role="tab" data-pagina="${p}"><svg class="ico"><use href="#i-${i}"/></svg><span>${n}</span></button>`).join('')}</nav><div class="righe"></div></div>`
    this.dove = E.querySelector('.righe'); E.querySelector('#impoVia').onclick = () => this.chiudi()
    for (const b of E.querySelectorAll('[data-pagina]')) b.onclick = () => { this.pagina = b.dataset.pagina; this.disegna() }
  }
  apri(torna) {
    this.costruisci(); if (!this.scarica && navigator.serviceWorker?.controller) this.tuttoQui('quanto'); this.torna = torna; this.prima = document.body.dataset.schermo; document.body.dataset.schermo = 'impostazioni'; this.disegna()
    clearInterval(this.battito); this.battito = setInterval(() => (document.body.dataset.schermo === 'impostazioni' ? this.scrivi() : clearInterval(this.battito)), 500) // i punti e il livello di adesso cambiano da soli
  }
  chiudi() { clearInterval(this.battito); document.body.dataset.schermo = this.prima; this.torna?.() }
  disegna() {
    this.inProva = null
    for (const b of this.el.querySelectorAll('[data-pagina]')) b.ariaSelected = b.dataset.pagina === this.pagina
    if (this.pagina === 'info') { this.vive = []; this.dove.innerHTML = `<dl>${INFO.map(([t, c]) => `<dt>${t}</dt><dd>${c}</dd>`).join('')}</dl>`; this.dove.scrollTop = 0; return }
    this.vive = this.righe()[this.pagina].map(([nome, r]) => {
      const e = document.createElement('div'); e.className = 'opz'; e.role = 'group'; e.ariaLabel = nome; e.dataset.k = r.k
      e.innerHTML = `<span><b>${nome}</b><small></small></span>${r.prova ? `<button class="prova">${r.prova}</button>` : `<button class="meno" aria-label="${nome}: prima"><i></i></button><output aria-live="polite"></output><button class="piu" aria-label="${nome}: dopo"><i></i></button>`}`
      const passo = (verso) => { const V = r.valori(), i = V.findIndex(([v]) => v === r.ora()), n = Math.min(V.length - 1, Math.max(0, i + verso)); if (n !== i) this.cambia(r, V[n][0]) }
      if (r.prova) e.querySelector('.prova').onclick = () => this.cambia(r); else { e.querySelector('.meno').onclick = () => passo(-1); e.querySelector('.piu').onclick = () => passo(1) }
      return { r, e }
    })
    const via = document.createElement('button'); via.className = 'ripristina'; via.textContent = 'Ripristina tutto'
    via.onclick = () => { if (!via.classList.contains('sicuro')) { via.classList.add('sicuro'); via.textContent = 'Sicuro? Tocca ancora'; return } this.ripristina() }
    this.dove.replaceChildren(...this.vive.map((q) => q.e), via); this.dove.scrollTop = 0; this.scrivi()
  }
  // ───────── La prova della scheda (src/prova-scheda.js)
  async provaLaScheda() {
    const s = this.scena(), mia = this.inProva = {}, dove = this.dove; if (!s || !this.inPista()) return
    const vivo = () => this.inProva === mia && document.body.dataset.schermo === 'impostazioni' && dove.contains(foglio), foglio = document.createElement('div'); foglio.className = 'scheda-prova'
    foglio.innerHTML = '<b class="ora">Provo la scheda…</b><i class="barra"></i>'; this.vive = []; dove.replaceChildren(foglio); dove.scrollTop = 0
    const q = await provaScheda(s, this.o, { ...this.perProva, vivo, avanti: (nome, k) => { foglio.querySelector('.ora').textContent = nome; foglio.style.setProperty('--k', k) } }).catch((e) => { console.error(e); return undefined })
    s.r.domElement && this.grafica(true); if (!vivo()) return; if (!q) { this.disegna(); return }
    const max = Math.max(...q.esiti.map((e) => e.ms), 1), ms = (v) => v.toFixed(1).replace('.', ','), pesi = Object.entries(q.pesi).sort((a, b) => b[1] - a[1]), testo = scritto(q, { hz: this.ritmo.schermo }), ris = this.o.risoluzione
    foglio.innerHTML = `<b class="ora">Consigliata: ${q.migliore.nome}</b><small class="gpu"></small>${q.esiti.map((e) => `<div class="esito${e === q.migliore ? ' scelto' : ''}" style="--k:${e.ms / max}"><span>${e.nome}</span><i></i><em>${ms(e.ms)} ms</em></div>`).join('')}<small>Sotto ${ms(BUDGET)} ms resta fluido anche dove c’è più gente.</small><small>Pesano di più: ${pesi.slice(0, 2).map(([n, v]) => `${n.toLowerCase()} (${ms(v)} ms)`).join(', ')}</small><div class="coppia-prova"><button class="usa">Usa ${q.migliore.nome}</button><button class="copia">Copia il resoconto</button></div><button class="torna">Indietro</button>`
    foglio.querySelector('.gpu').textContent = q.macchina.gpu; this.ultimaProva = q
    foglio.querySelector('.usa').onclick = () => { this.io.qualita = q.migliore.livello; this.o.upscaling = q.migliore.upscaling; this.grafica(true); this.salva(); this.disegna() }
    foglio.querySelector('.copia').onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(testo); b.textContent = 'Copiato' } catch { const t = document.createElement('textarea'); t.readOnly = true; t.value = testo; b.replaceWith(t); t.focus(); t.select() } } // senza il permesso di copiare si lascia il testo già scelto
    foglio.querySelector('.torna').onclick = () => this.disegna()
  }
  cambia(r, v) { r.metti(v); this.salva(); this.scrivi() }
  scrivi() {
    for (const { r, e } of this.vive) {
      const nota = r.nota?.() ?? '', s = e.querySelector('small'); if (s.textContent !== nota) s.textContent = nota; if (r.prova) { const no = !!r.ferma?.(); e.classList.toggle('ferma', no); e.querySelector('.prova').disabled = no; continue }
      const V = r.valori(), i = V.findIndex(([v]) => v === r.ora()), o = e.querySelector('output'), t = V[i]?.[1] ?? '—', ferma = !!r.ferma?.(); if (o.textContent !== t) o.textContent = t
      e.classList.toggle('ferma', ferma); e.classList.toggle('mia', !ferma && r.ora() !== DI_FABBRICA[r.k] && r.k in DI_FABBRICA && r.k !== 'contatore'); e.style.setProperty('--k', V.length > 1 ? i / (V.length - 1) : 0)
      e.querySelector('.meno').ariaDisabled = ferma || i <= 0; e.querySelector('.piu').ariaDisabled = ferma || i >= V.length - 1
    }
  }
  ripristina() {
    const { io } = this; Object.assign(this.o, DI_FABBRICA); for (const k of ['qualita', 'sensi', 'trema', 'tempo', 'ritardo', 'timbro']) delete io[k]
    io.voce = this.voce.accesa = true; this.voce.voluta = undefined; io.sangue = true; this.sangue(true); if (io.lato === 'environment') { io.lato = 'user'; this.camera() }
    this.fps.come = matchMedia('(pointer: coarse)').matches ? 'numero' : 'completo'; this.applica(); this.grafica(true); this.salva(); this.disegna()
  }
}
