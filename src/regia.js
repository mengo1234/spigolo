// Come si vede e si sente un dialogo: primi piani, controcampi, sottotitoli corti e scelte a figure. La logica sta in dialogo.js.
import './dialogo.css'
import { figuraScelta } from './figure.js'
import { limita } from './corpo.js'
import { partenza } from './partenza.js'
import { inquadra } from './inquadrature.js'

const el = (tag, cls, dentro = '') => { const o = document.createElement(tag); if (cls) o.className = cls; o.innerHTML = dentro; return o }

export class Regia {
  constructor(dove = document.getElementById('sci')) {
    this.box = el('div'); this.box.id = 'dialogo'; this.box.setAttribute('aria-live', 'polite'); globalThis.ResizeObserver && queueMicrotask(() => new ResizeObserver(() => this.r.offsetHeight && document.body.style.setProperty('--h-radio', `${this.r.offsetHeight}px`)).observe(this.r)); this.box.append(el('div', 'ombra'), (this.r = el('div', 'riga', '<b></b><span></span>')), (this.attesa = el('div', 'attesa', '<i></i>')), (this.s = el('div', 'scelte')))
    this.compito = el('div', '', '<svg class="ico"></svg><b></b><span class="quanto"><i></i></span><button aria-label="Lascia la missione">✕</button>'); this.compito.id = 'impresa'
    this.lampo = el('div'); this.lampo.id = 'lampo'; this.buio = el('div'); this.buio.id = 'buio'; dove.append(this.compito, this.box, this.lampo, this.buio)
    partenza.radio = () => !!this.radio || !!this.vociando; this.compito.lastChild.onclick = () => this.lascia?.(); this.t = 0; this.scatto = 0
  }
  /** Mostra (o toglie) il dialogo. tenuta: { che, k } dell'anello mentre ci si piega. */
  mostra(D, tenuta, voce, manda) {
    const su = !!D && !D.finito
    if (su !== this.aperto) { this.aperto = su; document.body.classList.toggle('dialogo', su); this.box.classList.toggle('scena', su); if (!su) { this.nuova = this.nuove = null; this.box.classList.remove('conScelta'); this.s.replaceChildren(); this.r.children[1].textContent = this.r.children[0].textContent = ''; this.s.replaceChildren(); this.box.classList.remove('scelta') } }
    this.box.classList.toggle('su', su || !!this.radio); if (!su) return
    if (this.radio) this.radio = null; this.box.classList.remove('radio')
    if (D.riga && D.riga !== this.nuova) {
      const riga = this.nuova = D.riga, C = D.persone[riga.chi]
      // Bomba è chi gioca: parla ma non ha una comparsa in scena
      const interprete = C?.chi.id ?? (riga.chi === 'bomba' ? 'bomba' : undefined)
      const testo = voce?.sottotitolo?.(interprete, riga) ?? riga.testo
      if (testo) this.scrivi({ ...riga, testo }, C?.chi.tinta)
      if (riga.voce) this.parla(riga.suona, { ...riga.voce, detto:C?.detto ?? riga, interprete }, voce)
    }
    if (D.scelta !== this.nuove) {
      this.nuove = D.scelta; this.box.classList.toggle('conScelta', !!D.scelta); this.s.replaceChildren(...(D.scelta?.opzioni ?? []).map((o) => { const b = el('button', o.che, `<i>${figuraScelta(o.figura)}</i>`); b.append(o.parole); b.dataset.che = o.che; b.onclick = () => manda(o.che); return b }))
    }
    if (D.scelta) { this.attesa.firstChild.style.setProperty('--k', (1 - D.scelta.t / D.scelta.dura).toFixed(3)); for (const b of this.s.children) { const k = tenuta?.che === b.dataset.che ? tenuta.k : 0; b.classList.toggle('tiene', k > 0); b.firstChild.style.setProperty('--k', k.toFixed(2)) } }
  }
  scrivi(r, tinta) { this.r.style.setProperty('--tinta', tinta ?? '#ffd66b'); this.r.children[0].textContent = r.nome; this.r.children[1].textContent = r.testo }
  parla(testo, o, voce) { this.voce = voce; this.vociando = true; const n = (this.giro = (this.giro ?? 0) + 1); Promise.resolve(voce?.di(testo.replace(/[«»“”]/g, ''), o)).then(() => { if (n === this.giro) this.vociando = false }) }
  /** Una frase detta mentre si scia: solo sottotitolo e voce. */
  viaRadio(C, testo, voce, dura = 2 + testo.length / 16, forza = true) {
    if (this.aperto) return
    if (partenza.zitti) { this.dopo = [C, testo, voce, dura, forza]; return } // si sta contando: la dice dopo il «Via!»
    const chi = C.chi ?? C, interprete = chi.id
    this.radio = { t: dura }
    this.box.classList.add('su', 'radio')
    const parole = voce?.sottotitolo?.(interprete, { testo, suona:testo }) ?? testo
    this.scrivi({ nome: chi.nome, testo: parole }, chi.tinta)
    this.parla(testo, { tono: 1, ritmo: 1.05, ...chi.voce, forza, ambiente: 'radio', interprete }, voce)
  }
  passo(dt) {
    this.t += dt; partenza.passo(dt); if (partenza.zitti && this.radio) { this.radio.t = 0; this.voce?.taglia?.() }
    if (this.dopo && !partenza.zitti) { const q = this.dopo; this.dopo = null; this.viaRadio(...q) }
    if (this.radio && (this.radio.t -= dt) <= 0) { this.radio = null; this.box.classList.remove('radio'); if (!this.aperto) { this.box.classList.remove('su'); this.r.children[1].textContent = this.r.children[0].textContent = '' } } }
  /** Il compito: { figura, testo, k 0..1 o null, tono: 'bene' | 'occhio' | 'male' } o null. */
  scriviCompito(q) {
    const c = this.compito, su = !!q && !this.aperto; c.classList.toggle('su', su); if (!q) { this.vecchio = null; return }
    if (q.figura !== this.vecchio) { this.vecchio = q.figura; c.children[0].outerHTML = figuraScelta(q.figura) }
    if (c.children[1].textContent !== q.testo) c.children[1].textContent = q.testo
    c.children[2].style.display = q.k == null ? 'none' : ''; if (q.k != null) c.children[2].firstChild.style.setProperty('--k', limita(q.k, 0, 1).toFixed(3)); c.classList.toggle('male', q.tono === 'male'); c.classList.toggle('occhio', q.tono === 'occhio')
  }
  /** La fotografia appena scattata. */
  stampa(tela) { const f = el('div', 'stampa'); f.append(tela); this.box.parentNode.append(f); setTimeout(() => f.remove(), 3600) }
  /** Missione finita. q: { titolo, stelle, monete, capi, atto } */
  cartello(q) { this.carta?.remove(); const c = this.carta = el('div', `cartello${q.capitolo ? ' capitolo' : ''}`, `<small>${q.capitolo ? `Capitolo ${['', 'primo', 'secondo', 'terzo', 'quarto'][q.capitolo]} finito` : q.atto ? `Atto ${['', 'primo', 'secondo', 'terzo'][q.atto]} finito` : q.primo ? 'Missione fatta' : 'Fatto'}</small><b></b><span class="st">${'★'.repeat(q.stelle)}<i>${'★'.repeat(3 - q.stelle)}</i></span><span class="mo">+${q.monete}<svg class="ico"><use href="#i-moneta"/></svg>${q.capi.length ? '<em>+ vestito nuovo</em>' : ''}</span>`); c.children[1].textContent = q.titolo; this.box.parentNode.append(c); setTimeout(() => c.remove(), q.capitolo ? 7500 : 5200) }
  scatta() { this.lampo.classList.remove('su'); void this.lampo.offsetWidth; this.lampo.classList.add('su') }

  /** La camera del dialogo: src/inquadrature.js. Va chiamata dopo la camera del gioco. tu: { x, z, occhio(v) }. */
  inquadra(camera, D, compagnia, mondo, tu, dt) { inquadra(this, camera, D, compagnia, mondo, tu, dt) }
}
