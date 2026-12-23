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
        else if (w === this.worker) { this.inVolo = false; if (data.tipo === 'posa') this.ricevi(data) }
      }
      w.onerror = (e) => { console.warn('[posa]', e.message); w.terminate(); no(new Error('worker')) }
      w.postMessage({ tipo: 'carica', modello, delegato, base: new URL(import.meta.env.BASE_URL, location.href).href })
    })
  }

  prepara(modello = 'heavy') {
    this.promessa ??= this.nuovo(modello, 'GPU').catch(() => this.nuovo('full', 'CPU')).catch((e) => { this.promessa = null; throw e })
    return this.promessa
  }

  ricevi(d) {
    this.ms = this.ms ? this.ms * 0.9 + d.ms * 0.1 : d.ms
    if (this.ultimo) this.fps = this.fps * 0.9 + (1000 / Math.max(1, d.t - this.ultimo)) * 0.1
    this.ultimo = d.t
    // Troppo lento per correggerti in tempo reale: passa al modello più leggero.
    if (this.modello === 'heavy' && d.ms > 75) { if (++this.lenti > 45) { this.modello = 'full'; this.lenti = 0; this.nuovo('full', this.delegato).catch(() => {}) } } else this.lenti = Math.max(0, this.lenti - 1)
    if (this.attiva) this.suPosa(d)
  }

  async accendi(lato = 'user') {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('insicuro')
    this.spegni()
    this.flusso = await navigator.mediaDevices.getUserMedia({
      audio: false, video: { facingMode: lato, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 60 } },
    })
    this.video.srcObject = this.flusso
    await this.video.play()
    this.attiva = true
    this.ciclo()
  }

  ciclo() {
    const passo = async () => {
      if (!this.attiva) return
      if (this.worker && !this.inVolo && this.video.readyState >= 2) {
        this.inVolo = true
        try {
          const immagine = await createImageBitmap(this.video)
          this.worker.postMessage({ tipo: 'fotogramma', immagine, t: performance.now() }, [immagine])
        } catch { this.inVolo = false }
      }
      prossimo()
    }
    const prossimo = () => this.video.requestVideoFrameCallback ? this.video.requestVideoFrameCallback(passo) : requestAnimationFrame(passo)
    prossimo()
  }

  spegni() { this.attiva = false; this.flusso?.getTracks().forEach((t) => t.stop()); this.flusso = null; this.video.srcObject = null }
}
