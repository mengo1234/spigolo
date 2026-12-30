// Quanti punti si disegnano e quanti se ne mostrano. Solo numeri: chi li applica è src/scena.js, chi li sceglie src/impostazioni.js.

/** L'upscaling: quante volte per lato si ingrandisce. Parte spento; «nativo» disegna tutto e somma solo i fotogrammi, per bordi più puliti. */
export const FATTORI = { spento: 0, prestazioni: 2, bilanciato: 1.7, qualita: 1.5, nativo: 1, fluido: 2 }
/** «fluido»: quante volte per lato si ingrandisce lo decide `Respiro`, fotogramma dopo fotogramma, fra 1 (tutti i punti) e 2. Quello che si mostra è sempre lo schermo intero. */
export const STRETTE = [1, 1.15, 1.3, 1.5, 1.75, 2]

/**
 * Q: il livello di grafica (src/qualita.js); k: la tacca, 0.8 o 1; dpr, w, h: lo schermo; risoluzione: 0 = la decide il livello, se no parte di quella piena (1 = tutti i punti dello schermo).
 * Torna i punti veri per punto della pagina: `disegna` quelli calcolati, `mostra` quelli dell'immagine finita. Senza upscaling sono gli stessi.
 */
export function misura({ Q, k = 1, dpr = 1, w, h, telefono = false, risoluzione = 0, upscaling = 'spento', stretta = 2, lato = 8192 }) {
  const f = upscaling === 'fluido' ? stretta : FATTORI[upscaling] ?? 0, stai = (milioni) => Math.sqrt(milioni * 1e6 / (w * h)), tetto = lato / Math.max(w, h)
  if (risoluzione) { const mostra = Math.min(tetto, Math.max(0.35, dpr * risoluzione)); return { disegna: f ? Math.max(0.35, mostra / f) : mostra, mostra } } // scelta a mano: nessuno la tocca più, nemmeno l'automatico
  if (telefono && !f && Q.mano) { const uno = Math.min(tetto, dpr, Q.mano[k < 1 ? 0 : 1], Math.max(1, stai(Q.mano[2]))); return { disegna: uno, mostra: uno } }
  const base = Math.max(0.6, Math.min(telefono || f ? dpr : Math.max(dpr, Q.oltre ?? 0), Q.scala, stai(Q.punti)))
  if (!f) { const uno = Math.min(tetto, Math.max(0.6, Q.esatti && !telefono ? Math.min(dpr, base * k) : base * k)); return { disegna: uno, mostra: uno } }
  if (upscaling === 'fluido') { const mostra = Math.min(tetto, Math.max(0.6, Math.min(dpr, Q.scala, stai(Q.mostra)))); return { disegna: Math.max(0.5, mostra / f), mostra } } // tutti i punti dello schermo e non di più: il resto del fiato va ai fotogrammi
  const mostra = Math.min(tetto, f === 1 ? base : Math.max(base, Math.min(dpr * (telefono ? 1 : Q.oltre ?? 1), base * 1.5, stai(Q.mostra)))) // con l'upscaling si può mostrare più di quello che il livello si permette di disegnare
  return { disegna: Math.max(0.5, mostra / f * k), mostra }
}

const mezzo = (v) => { const q = [...v].sort((a, b) => a - b); return q[q.length >> 1] }
/**
 * Un livello scelto a mano non si tocca: ombre, alberi e luci restano i suoi. Qui si cambia solo quanti punti si calcolano prima di ricostruire l'immagine, per stare nei tempi.
 * Stringe in fretta, allarga piano; se allargando non ce la fa torna indietro e aspetta ogni volta di più. Non disegna e non legge orologi: si prova a tavolino.
 */
export class Respiro {
  constructor(fps = 45) { this.tempo = 1000 / fps; this.i = 3; this.t = 0; this.zitto = 1; this.q = []; this.agio = 0; this.chiuse = new Map(); this.salita = -1 }
  get stretta() { return STRETTE[this.i] }
  vai(i) { this.i = Math.max(0, Math.min(STRETTE.length - 1, i)); this.q.length = 0; this.agio = 0; this.zitto = 0.6; return true }
  /** ms: quanto dura il fotogramma; gpu: quanto ci mette la scheda, 0 se questa volta non si sa. Vero se la misura è cambiata. */
  passo(ms, gpu = 0) {
    if (!(ms > 0) || ms > 400) return false
    const dt = ms / 1000; this.t += dt; if ((this.zitto -= dt) > 0) return false
    if (gpu > 0) { this.sa = true; this.q.push(gpu) } else if (!this.sa) this.q.push(ms) // senza il cronometro della scheda ci si basa sui fotogrammi
    if (this.q.length > (this.sa ? 7 : 24)) this.q.shift(); if (this.q.length < (this.sa ? 4 : 16)) return false
    const m = mezzo(this.q), T = this.tempo * (this.sa ? 0.94 : 1.12)
    if (m > T) {
      if (this.i === STRETTE.length - 1) return false
      if (this.salita === this.i) { const dura = Math.min(300, (this.chiuse.get(this.i)?.dura ?? 12) * 2); this.chiuse.set(this.i, { dura, fino: this.t + dura }) }
      this.salita = -1; return this.vai(this.i + (m > T * 1.5 ? 2 : 1))
    }
    // allargare costa: si prova solo se il tempo che resta copre i punti in più
    const piu = this.i ? 0.35 + 0.65 * (STRETTE[this.i] / STRETTE[this.i - 1]) ** 2 : 1, /* geometrie e ombre non dipendono dai punti */
       comodo = this.i > 0 && (this.sa ? m * piu < T * 0.96 : m < this.tempo * 0.8) && !(this.chiuse.get(this.i - 1)?.fino > this.t)
    this.agio = comodo ? this.agio + dt : 0; if (this.agio > 4) { this.salita = this.i - 1; return this.vai(this.i - 1) }
    return false
  }
}
