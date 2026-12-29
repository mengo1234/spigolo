// Come si vede e si sente un dialogo: primi piani, controcampi, sottotitoli corti e scelte a figure. La logica sta in dialogo.js.
import * as THREE from 'three'
import './dialogo.css'
import { figuraScelta } from './figure.js'
import { limita } from './corpo.js'
import { partenza } from './partenza.js'

const el = (tag, cls, dentro = '') => { const o = document.createElement(tag); if (cls) o.className = cls; o.innerHTML = dentro; return o }
const V = () => new THREE.Vector3(), A = V(), B = V(), P = V(), M = V(), L = V()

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

  /** La camera del dialogo. attori: chi disegna le comparse; tu: { x, z, occhio(v) }. Va chiamata dopo la camera del gioco. */
  inquadra(camera, D, compagnia, mondo, tu, dt) {
    if (!D || D.finito) { if (this.fov) { this.fov = 0; this.chiave = null } return }
    const C = D.persone[D.chi] ?? Object.values(D.persone)[0]; if (!C) return
    const a = compagnia.attori.get(C.chi.id)
    const fermo = C.fa === 'seduto' || C.fa === 'caduto'
    if (a?.pronto && a.s.gruppo.visible) a.occhio(A); else A.set(C.x, mondo.altezza(C.x, C.z) + (fermo ? 0.9 : 1.62), C.z)
    tu.occhio(B); const chiave = `${D.cambi}`, piano = D.scelta ? (this.pianoScelta ?? 'spalla') : D.piano
    if (chiave !== this.chiave || D !== this.di) { this.chiave = chiave; this.di = D; this.scatto = 0; this.lato = D.cambi % 3 ? 1 : -1; this.fermoA = A.clone(); this.fermoB = B.clone(); if (D.scelta) this.pianoScelta = D.cambi % 2 ? 'spalla' : 'due' }
    this.scatto += dt; const alto = camera.aspect < 0.8, fa = this.fermoA, fb = this.fermoB
    fa.lerp(A, 1 - Math.exp(-dt * 5)); fb.lerp(B, 1 - Math.exp(-dt * 5)) // la testa si muove, l'operatore la segue con un attimo di ritardo
    let dx = fb.x - fa.x, dz = fb.z - fa.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; let sx = -dz * this.lato, sz = dx * this.lato // di fianco
    const zoom = Math.min(0.1, this.scatto * 0.018); let fov = 34 // chi parla si vede intero (in orizzontale fino alle ginocchia), sopra i sottotitoli: più vicino era troppo
    const u = alto ? 0.8 : 0.6, v = alto ? 0.6 : 0.8 // quanto di fronte e quanto di lato: in orizzontale più di lato, se no in un angolo spunta mezzo l'altro
    const prova = () => {
      if (piano === 'primo') { const d = (alto ? 5.9 : 4) - zoom; P.set(fa.x + (dx * u + sx * v) * d, fa.y + 0.02, fa.z + (dz * u + sz * v) * d); M.set(fa.x - (alto ? 0 : dx * 0.6), fa.y - (alto ? 0.72 : 0.46), fa.z - (alto ? 0 : dz * 0.6)); fov = 34 }
      else if (piano === 'spalla') { const d = alto ? 3 : 2.5, w = alto ? 1.75 : 1.2 /* di lato, se no la tua schiena copre chi parla */; P.set(fb.x + dx * d + sx * w, fb.y + 0.24, fb.z + dz * d + sz * w); M.set(fa.x + sx * (alto ? 0.05 : 0.2), fa.y - (alto ? 0.72 : 0.36), fa.z + sz * (alto ? 0.05 : 0.2)); fov = alto ? 42 : 30 }
      else if (piano === 'tu') { const d = alto ? 5.9 : 4; P.set(fb.x + (-dx * u + sx * v) * d, fb.y + 0.02, fb.z + (-dz * u + sz * v) * d); M.set(fb.x, fb.y - (alto ? 0.72 : 0.46), fb.z); fov = 34 }
      else { // i due insieme; col telefono in piedi si guarda di sbieco, da dietro la tua spalla, così ci stanno tutti e due
        const mx = (fa.x + fb.x) / 2, mz = (fa.z + fb.z) / 2, largo = piano === 'totale', d = (largo ? 6.4 : 4.7) * (alto ? 1.32 : 1), k = alto ? 0.5 : 0.97, q = alto ? 0.92 : 0.24; P.set(mx + (sx * k + dx * q) * d, Math.max(fa.y, fb.y) + (largo ? 0.5 : 0.12), mz + (sz * k + dz * q) * d); M.set(mx, (fa.y + fb.y) / 2 - (alto ? 0.62 : 0.4), mz); fov = alto ? 46 : 34 }
    }
    prova()
    // niente muri, alberi, pali o neve davanti all'obiettivo: se il posto è occupato si passa dall'altra parte, e ci si resta
    if (this.scatto <= dt && this.occupato(mondo, P, M)) { const gira = () => { this.lato *= -1; sx *= -1; sz *= -1; prova() }; gira(); if (this.occupato(mondo, P, M)) gira() }
    const h = mondo.altezza(P.x, P.z) + 0.42; if (P.y < h) P.y = h
    const t = this.t; P.x += Math.sin(t * 0.9) * 0.006; P.y += Math.sin(t * 1.3 + 1) * 0.005 // a mano, appena
    this.vista ??= { position: new THREE.Vector3() }; this.vista.position.copy(P); camera.position.copy(P); camera.up.set(0, 1, 0); camera.lookAt(M); this.fov = fov; if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix() } camera.updateMatrixWorld()
  }
  occupato(mondo, p, m) {
    const dx = m.x - p.x, dz = m.z - p.z, l2 = dx * dx + dz * dz || 1
    for (const q of mondo.segni?.qui ?? []) { const k = ((q.x - p.x) * dx + (q.z - p.z) * dz) / l2; if (k > -0.15 && k < 0.92 && Math.hypot(p.x + dx * k - q.x, p.z + dz * k - q.z) < 0.24) return true } // le paline della pista
    for (let k = 0; k <= 1; k += 0.34) { L.lerpVectors(p, m, k * 0.75); if (mondo.urto(L.x, L.z)) return true } return false }
}
