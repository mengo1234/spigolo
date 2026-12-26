// La modalità film, uguale per tutte le scene: strisce nere, schermo pulito, sfondo sfocato, camera tenuta a mano.
// Le scene restano dove sono (salita.js, locanda.js, finale.js, carabinieri.js, giochi.js): qui si guarda soltanto quale va in onda.
import './cinema.css'

/** Che scena è in onda, o null. `giro`, `R` sono quelli di S; `vita` è quella di sopravvivi.js. */
export function inOnda(S, vita) {
  const s = S?.giro?.salita; if (!S?.giro) return null
  if (s) return s.attesa || (s.via && s.scende > (s.imp.tipo === 'cabinovia' ? 2.6 : 1.1)) ? null : 'salita' // scesi, lo schermo torna prima dei comandi
  if (vita?.finale?.attivo) return 'finale'
  const L = vita?.locanda; if (L?.attiva && (L.fase === 'serve' || L.fase === 'tavola')) return 'bar'
  const q = S.R?.extra; if (q?.azione?.carabinieri?.arresto) return 'arresto'
  const g = q?.giochi?.percorsi?.attiva?.sguardo ?? 0; if (g > 0 && g < 1.7) return 'valanga'
  return null
}

const caso = (t, k) => Math.sin(t * 0.83 + k) * 0.5 + Math.sin(t * 1.71 + k * 2.3) * 0.3 + Math.sin(t * 3.1 + k * 4.1) * 0.12

export class Cinema {
  constructor(dove) {
    this.o = Object.assign(document.createElement('div'), { id: 'film', innerHTML: '<i></i><i></i>' }); this.o.setAttribute('aria-hidden', 'true')
    dove.append(this.o); this.nome = null; this.k = 0; this.t = 0
  }
  passo(dt, nome, scena) {
    if (nome !== this.nome) { this.nome = nome; document.body.classList.toggle('film', !!nome); if (nome) document.body.dataset.film = nome; else delete document.body.dataset.film }
    this.k += ((nome ? 1 : 0) - this.k) * (1 - Math.exp(-dt * 5)); this.t += dt; if (scena) scena.film = nome ? this : null
  }
  /** La mano dell'operatore: sposta appena il punto guardato, in proporzione a quanto è lontano. */
  trema(pos, mira) { const k = this.k * 0.0052 * Math.min(14, pos.distanceTo(mira)), t = this.t; mira.x += caso(t, 0) * k; mira.y += caso(t, 2) * k * 0.8; mira.z += caso(t, 5) * k }
  via() { this.nome = null; this.k = 0; document.body.classList.remove('film'); delete document.body.dataset.film }
}
