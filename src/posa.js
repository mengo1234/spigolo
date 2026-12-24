// Fotocamera + riconoscimento del corpo.
export class Posa {
  constructor({ suPosa, suStato }) {
    this.suPosa = suPosa; this.suStato = suStato ?? (() => {})
    this.video = Object.assign(document.createElement('video'), { playsInline: true, muted: true })
    this.attiva = false; this.inVolo = false; this.ms = 0; this.fps = 0; this.modello = null; this.lenti = 0
  }

  /** Il motore si può avviare una volta sola per worker: ogni modello (o ripiego sul processore) ne usa uno nuovo. */
  nuovo(modello, delegato) {
    return new Promise((si, no) => {
      const w = new Worker(new URL('./posa.worker.js', import.meta.url), { type: 'module' })
      w.onmessage = ({ data }) => {
        if (data.tipo === 'pronto') {
          this.worker?.terminate(); this.worker = w; this.modello = data.modello; this.delegato = data.delegato; this.inVolo = false; this.ms = 0; this.suStato(data); si(data)
        } else if (data.tipo === 'errore') { console.warn('[posa]', data.testo); w.terminate(); no(new Error('modello')) }
        else if (data.tipo === 'avviso') console.warn('[posa]', data.testo)
        else if (w === this.worker) { this.inVolo = false; if (data.tipo === 'posa') { this.ricevi(data); this.spedisci() } }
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
    this.ms = this.ms ? this.ms * 0.9 + d.ms * 0.1 : d.ms
    if (this.ultimo) this.fps = this.fps * 0.9 + (1000 / Math.max(1, d.t - this.ultimo)) * 0.1
    this.ultimo = d.t
    if (this.attiva) this.suPosa(d)
  }

  async accendi(lato = 'user') {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('insicuro')
    this.spegni()
    this.flusso = await navigator.mediaDevices.getUserMedia({
      audio: false, video: { facingMode: lato, width: { ideal: 960 }, height: { ideal: 540 }, frameRate: { ideal: 60 } },
    })
    this.video.srcObject = this.flusso
    await this.video.play()
    this.attiva = true
    this.ciclo()
  }

  /** Manda al riconoscimento il fotogramma più fresco, appena è libero. */
  async spedisci() {
    if (!this.attiva || !this.worker || this.inVolo || !this.fresco || this.video.readyState < 2) return
    this.inVolo = true; this.fresco = false
    const t = this.tSpedito = Math.max(this.preso, (this.tSpedito ?? 0) + 1) // il modello vuole tempi sempre crescenti
    try {
      const immagine = await createImageBitmap(this.video)
      this.worker.postMessage({ tipo: 'fotogramma', immagine, t }, [immagine])
    } catch { this.inVolo = false }
  }

  ciclo() {
    const giro = this.giro = (this.giro ?? 0) + 1
    const passo = (_, info) => {
      if (!this.attiva || giro !== this.giro) return
      // Se il telefono lo dice, si conta da quando la fotocamera ha scattato: la previsione recupera anche quel ritardo.
      const ora = performance.now(), scatto = info?.captureTime
      this.preso = scatto > ora - 250 && scatto <= ora ? scatto : ora; this.fresco = true
      this.spedisci(); prossimo()
    }
    const prossimo = () => this.video.requestVideoFrameCallback ? this.video.requestVideoFrameCallback(passo) : requestAnimationFrame(passo)
    prossimo()
  }

  spegni() { this.attiva = false; this.flusso?.getTracks().forEach((t) => t.stop()); this.flusso = null; this.video.srcObject = null }
}
