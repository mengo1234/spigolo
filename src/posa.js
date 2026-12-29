// Fotocamera + riconoscimento del corpo.
export class Posa {
  constructor({ suPosa, suStato }) {
    this.suPosa = suPosa; this.suStato = suStato ?? (() => {})
    this.video = Object.assign(document.createElement('video'), { playsInline: true, muted: true })
    this.attiva = false; this.inVolo = false; this.ms = 0; this.fps = 0; this.modello = null; this.via = ''
    this.tappe = { arrivo: 0, lettura: 0, ritorno: 0 }; this.camera = 0
  }

  /** Il motore si può avviare una volta sola per worker: ogni modello (o ripiego sul processore) ne usa uno nuovo. */
  nuovo(modello, delegato) {
    return new Promise((si, no) => {
      const w = new Worker(new URL('./posa.worker.js', import.meta.url), { type: 'module' })
      w.onmessage = ({ data }) => {
        if (data.tipo === 'pronto') {
          this.worker?.terminate(); this.worker = w; this.modello = data.modello; this.delegato = data.delegato; this.inVolo = false; this.ms = 0; this.via = ''; this.collega(); this.suStato(data); si(data)
        } else if (data.tipo === 'errore') { console.warn('[posa]', data.testo); w.terminate(); no(new Error('modello')) }
        else if (data.tipo === 'avviso') console.warn('[posa]', data.testo)
        else if (w === this.worker) { if (!data.diretta) this.inVolo = false; if (data.tipo === 'posa') { this.ricevi(data); this.spedisci() } else if (data.tipo === 'storta') this.ripiega() }
      }
      w.onerror = (e) => { console.warn('[posa]', e.message); w.terminate(); no(new Error('worker')) }
      w.postMessage({ tipo: 'carica', modello, delegato, base: new URL(import.meta.env.BASE_URL, location.href).href })
    })
  }

  prepara(modello = 'full') {
    this.promessa ??= this.nuovo(modello, 'GPU').catch(() => this.nuovo('full', 'CPU')).catch((e) => { this.promessa = null; throw e })
    return this.promessa
  }

  ricevi(d) {
    d.t = d.scatto - performance.timeOrigin
    if (this.via === 'diretta' && this.coricato(d)) return
    const ora = performance.now(), T = this.tappe, m = (k, v) => { T[k] = T[k] ? T[k] * 0.9 + v * 0.1 : v }
    m('arrivo', d.inizio - d.scatto); m('lettura', d.ms); m('ritorno', ora + performance.timeOrigin - d.fine)
    this.ms = T.lettura
    if (this.ultimo) this.fps = this.fps * 0.9 + (1000 / Math.max(1, d.t - this.ultimo)) * 0.1
    this.ultimo = d.t
    if (this.attiva) this.suPosa(d)
  }

  /**
   * Alla via diretta serve sapere a che ora corrispondono i tempi scritti nelle immagini: partono da uno zero loro, che nessuno
   * dice. Per un attimo si guardano insieme le due strade: quando il video mostra una foto (con l'ora dello scatto) l'ultima
   * immagine arrivata è quasi sempre la stessa. A volte è già la successiva: vince la differenza più alta fra quelle frequenti.
   */
  async tara() {
    if (typeof MediaStreamTrackProcessor === 'undefined') return
    const flusso = this.flusso, traccia = flusso.getVideoTracks()[0].clone(); this.coppie = []; this.letta = null
    try {
      const lettore = new MediaStreamTrackProcessor({ track: traccia, maxBufferSize: 1 }).readable.getReader(), fine = performance.now() + 4000
      while (flusso === this.flusso && this.coppie.length < 40 && performance.now() < fine) { const { value, done } = await lettore.read(); if (done) break; this.letta = value.timestamp / 1000; value.close() }
      lettore.cancel().catch(() => {})
    } catch { /* senza taratura si conta dall'arrivo più svelto */ }
    traccia.stop(); const c = this.coppie; this.coppie = this.letta = null
    if (flusso !== this.flusso || c.length < 10) return
    const s = c.sort((a, b) => b - a).find((v) => c.filter((q) => Math.abs(q - v) < 2).length >= c.length * 0.2)
    if (s !== undefined) { this.scarto = performance.timeOrigin + s; this.worker?.postMessage({ tipo: 'scarto', scarto: this.scarto }) }
  }

  /** Se la via diretta desse immagini girate su un fianco, il corpo sembrerebbe sdraiato fin dalle prime letture: si cambia via. */
  coricato(d) {
    if (this.provate > 12 || !d.punti) return false
    const p = d.punti, x = (p[11].x + p[12].x - p[23].x - p[24].x) * d.aspetto, y = p[11].y + p[12].y - p[23].y - p[24].y
    this.provate++; this.sdraiate = Math.abs(x) > Math.abs(y) * 1.5 ? this.sdraiate + 1 : 0
    if (this.sdraiate < 8) return false
    this.ripiega(); return true
  }

  async accendi(lato = 'user') {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('insicuro')
    this.spegni()
    this.flusso = await navigator.mediaDevices.getUserMedia({
      audio: false, video: { facingMode: lato, width: { ideal: 960 }, height: { ideal: 540 }, frameRate: { ideal: 60 } },
    })
    this.video.srcObject = this.flusso
    await this.video.play()
    this.attiva = true; this.ultimo = null; this.fps = 0; this.bolla()
    this.scarto = null; this.collega(); this.ciclo(); this.tara()
  }

  /**
   * Di quanti gradi la fotocamera guarda in su, dai sensori del telefono: senza chiedere permessi (dove servono, iPhone, non arriva niente e
   * resta null). L'asse che esce dallo schermo si alza di asin(cos β · cos γ), come dalla matrice della specifica W3C.
   */
  bolla() {
    this.alza = null; const verso = { user: 1, environment: -1 }[this.flusso.getVideoTracks()[0]?.getSettings?.().facingMode]
    if (!verso || !matchMedia('(pointer: coarse)').matches) return // sui portatili gli assi sono quelli della tastiera
    this.senti ??= (e) => { if (e.beta === null || e.gamma === null) return; const R = Math.PI / 180, a = this.verso * Math.asin(Math.cos(e.beta * R) * Math.cos(e.gamma * R)) / R; this.alza = this.alza === null ? a : this.alza + (a - this.alza) * 0.1 }
    this.verso = verso; addEventListener('deviceorientation', this.senti)
  }

  /** La via diretta: le immagini vanno dalla fotocamera al riconoscimento senza aspettare la pagina, che intanto disegna. */
  collega() {
    if (this.via || !this.worker || !this.flusso || this.senzaDiretta || typeof MediaStreamTrackProcessor === 'undefined') return
    try {
      const { readable } = new MediaStreamTrackProcessor({ track: this.flusso.getVideoTracks()[0], maxBufferSize: 1 })
      this.worker.postMessage({ tipo: 'flusso', immagini: readable, scarto: this.scarto ?? null }, [readable])
      this.via = 'diretta'; this.provate = this.sdraiate = 0; this.ultimo = null
      clearTimeout(this.guardia); this.guardia = setTimeout(() => { if (this.via === 'diretta' && !this.ultimo && this.attiva) this.ripiega() }, 2500) // non arriva niente: si torna alla via di prima
    } catch (e) { console.warn('[posa]', e?.message ?? e); this.senzaDiretta = true }
  }
  /** Si torna a fotografare il video dalla pagina. */
  ripiega() { console.warn('[posa] via diretta non adatta'); this.senzaDiretta = true; this.stacca() }
  /** Il primo fotogramma parte solo quando il riconoscimento dice di aver finito («saltato»): se no ne resterebbe sempre uno in coda. */
  stacca() { this.via = ''; this.inVolo = true; this.worker?.postMessage({ tipo: 'basta' }) }
  /** Per confrontare le due vie sul telefono vero, dalla prova del ritardo. */
  cambiaVia() { this.tappe = { arrivo: 0, lettura: 0, ritorno: 0 }; if (this.via) this.stacca(); else { this.senzaDiretta = false; this.collega() } }

  /** Manda al riconoscimento il fotogramma più fresco, appena è libero. */
  async spedisci() {
    if (this.via || !this.attiva || !this.worker || this.inVolo || !this.fresco || this.video.readyState < 2) return
    this.inVolo = true; this.fresco = false
    const scatto = this.preso + performance.timeOrigin
    try {
      const immagine = await createImageBitmap(this.video)
      this.worker.postMessage({ tipo: 'fotogramma', immagine, scatto }, [immagine])
    } catch { this.inVolo = false }
  }

  ciclo() {
    const giro = this.giro = (this.giro ?? 0) + 1
    const passo = (_, info) => {
      if (!this.attiva || giro !== this.giro) return
      // Se il telefono lo dice, si conta da quando la fotocamera ha scattato: la previsione recupera anche quel ritardo.
      const ora = performance.now(), scatto = info?.captureTime
      const buono = scatto > ora - 250 && scatto <= ora
      this.preso = buono ? scatto : ora; this.fresco = true
      if (this.visto) this.camera = this.camera * 0.95 + 0.05 * 1000 / Math.max(4, ora - this.visto); this.visto = ora
      if (buono && this.letta) this.coppie?.push(scatto - this.letta)
      this.spedisci(); prossimo()
    }
    const prossimo = () => this.video.requestVideoFrameCallback ? this.video.requestVideoFrameCallback(passo) : requestAnimationFrame(passo)
    prossimo()
  }

  /** Il riconoscimento sta seguendo un'altra persona: dimentica e cerca da capo. */
  daCapo() { this.worker?.postMessage({ tipo: 'daCapo' }) }

  /** Posa più breve, per le immagini mosse: metà tempo e doppia sensibilità. Solo a richiesta, dalla prova del ritardo. */
  puoAccorciare() { const t = this.flusso?.getVideoTracks()[0], c = t?.getCapabilities?.() ?? {}, s = t?.getSettings() ?? {}; return !!(c.exposureMode?.includes('manual') && c.exposureTime && c.iso && s.exposureTime && s.iso) }
  async accorcia(si) {
    const t = this.flusso?.getVideoTracks()[0]; if (!t) return false
    try {
      if (!si) { await t.applyConstraints({ advanced: [{ exposureMode: 'continuous' }] }); return false }
      const c = t.getCapabilities(), s = t.getSettings()
      await t.applyConstraints({ advanced: [{ exposureMode: 'manual', exposureTime: Math.max(c.exposureTime.min, s.exposureTime / 2), iso: Math.min(c.iso.max, s.iso * 2) }] }); return true
    } catch (e) { console.warn('[posa]', e?.message ?? e); return !si }
  }

  spegni() { this.attiva = false; this.via = ''; if (this.senti) removeEventListener('deviceorientation', this.senti); clearTimeout(this.guardia); this.worker?.postMessage({ tipo: 'basta' }); this.flusso?.getTracks().forEach((t) => t.stop()); this.flusso = null; this.video.srcObject = null }
}
