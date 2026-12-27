// Il contatore in alto: fps in grande e, da aperto, quanto costa il fotogramma, il punto più basso degli ultimi secondi, il livello di grafica e
// la lettura del corpo. Conta a ogni fotogramma ma scrive due volte e mezzo al secondo. Un tocco lo riduce al solo numero, e se lo ricorda.
import { qualita } from './qualita.js'

const CHIAVE = 'spigolo-fps', ITALIANO = { leggera: 'Leggera', media: 'Media', alta: 'Alta', ultra: 'Ultra', estrema: 'Estrema' }
export class Fps {
  constructor(posa, scheda = () => 0) {
    this.posa = posa; this.scheda = scheda; this.t = []; this.da = 0; this.storia = []; this.primo = 0
    const e = this.e = document.createElement('button'); e.id = 'fps'; e.type = 'button'; e.setAttribute('aria-label', 'Fotogrammi al secondo: tocca per aprire o ridurre')
    e.innerHTML = '<b></b><i>fps</i><canvas width="120" height="36"></canvas><span class="riga"></span>'
    ;[this.b, , this.c, this.riga] = e.children; this.x = this.c.getContext('2d')
    let chiuso = matchMedia('(pointer: coarse)').matches; try { const q = localStorage.getItem(CHIAVE); if (q) chiuso = q === 'chiuso' } catch { /* memoria spenta */ } e.classList.toggle('chiuso', chiuso)
    e.addEventListener('click', (q) => { q.stopPropagation(); const k = e.classList.toggle('chiuso'); try { localStorage.setItem(CHIAVE, k ? 'chiuso' : 'aperto') } catch { /* idem */ } e.blur() })
    document.body.append(e); addEventListener('visibilitychange', () => { this.t.length = 0; this.primo = 0 })
  }
  /** Dalle impostazioni: 'spento', 'numero' o 'completo'. */
  get come() { return this.e.hidden ? 'spento' : this.e.classList.contains('chiuso') ? 'numero' : 'completo' }
  set come(c) { this.e.hidden = c === 'spento'; this.e.classList.toggle('chiuso', c !== 'completo'); try { localStorage.setItem(CHIAVE, c === 'completo' ? 'aperto' : 'chiuso') } catch { /* memoria spenta */ } }
  /** A ogni fotogramma, con l'ora del fotogramma. */
  passo(ora) {
    if (this.primo && ora > this.primo && ora - this.primo < 1000) this.t.push(ora - this.primo); this.primo = ora; if (ora - this.da < 400 || !this.t.length) return; this.da = ora
    const ms = this.t.reduce((a, q) => a + q, 0) / this.t.length, peggio = Math.max(...this.t), S = this.storia; this.t.length = 0; S.push([ms, peggio]); if (S.length > 30) S.shift()
    const f = Math.round(1000 / ms), colore = f >= 55 ? 'bene' : f >= 35 ? 'medio' : 'male'; this.b.textContent = f; if (this.e.dataset.come !== colore) this.e.dataset.come = colore
    if (this.e.classList.contains('chiuso')) return
    const min = Math.round(1000 / Math.max(...S.slice(-13).map((q) => q[1]))), gpu = this.scheda(), P = this.posa
    const voci = [`${ms.toFixed(1)} ms`, `min ${min}`, gpu > 0.1 && `GPU ${gpu.toFixed(1)} ms`, ITALIANO[qualita.livello], P?.attiva && P.fps > 0.5 && `corpo ${Math.round(P.fps)}/s · ${Math.round(P.ms)} ms`].filter(Boolean)
    this.riga.innerHTML = voci.map((v) => `<span>${v}</span>`).join(''); this.disegna(S)
  }
  disegna(S) {
    const x = this.x, W = 120, H = 36, y = (ms) => H - 2 - Math.min(1, 1000 / ms / 66) * (H - 5), a = (i) => W - (S.length - 1 - i) * (W / 29); x.clearRect(0, 0, W, H)
    x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, y(16.67)); x.lineTo(W, y(16.67)); x.stroke(); if (S.length < 2) return
    const col = { bene: '#5ff09a', medio: '#ffd24a', male: '#ff6b5e' }[this.e.dataset.come]; x.beginPath(); S.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](a(i), y(q[0]))); x.strokeStyle = col; x.lineWidth = 2.5; x.lineJoin = 'round'; x.stroke()
    x.lineTo(W, H); x.lineTo(a(0), H); x.closePath(); x.globalAlpha = 0.18; x.fillStyle = col; x.fill(); x.globalAlpha = 1
  }
}
