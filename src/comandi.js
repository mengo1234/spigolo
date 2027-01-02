// Giocare con le dita: levette sullo schermo, joystick vero, tastiera e mouse. Tutto diventa la stessa misura che la fisica legge
// dal corpo (spigolo, piega, frenata) più quello che serve alla tavola, e i comandi del mondo vivo partono da qui (MONDO_VIVO.md).
// Si legge nello stesso fotogramma in cui si disegna: zona morta e curva sì, ritardi no.
import { limita } from './corpo.js'
import { BRACCIA } from './sciatore.js'
import { CameraLibera } from './camera-libera.js'
import { Tremito, neveNelleMani } from './tremito.js'
import { PREMI } from './trick-tasti.js'
import { Battuta } from './racchette.js'
import { vivo } from './vivo.js'
import { Risposte } from './risposte-corpo.js'
import { Impara } from './si-impara.js'
import { CORRE } from './scivolata.js' // di corsa abbassarsi è buttarsi

/** Toglie la zona morta (tonda, non a croce) e curva la risposta: fine al centro, piena ai bordi. */
export function levetta(x, y, morta = 0.12, curva = 0.45) {
  const l = Math.hypot(x, y); if (l <= morta) return [0, 0]
  const q = Math.min(1, (l - morta) / (0.96 - morta)), k = q * (1 - curva + curva * q * q) / l; return [x * k, y * k]
}
/** Lo spigolo voluto diventa l'inclinazione delle gambe che lo produce (l'inverso di spigoloDa, in fisica.js). */
export function gambeDa(spigolo) {
  const a = Math.min(63, Math.abs(spigolo)), s = Math.sign(spigolo); if (a < 0.4) return { gambe: 0, angolazione: 0 }
  const spinta = 1.6 - 9.5 * Math.log(1 - a / 64), ang = Math.min(20, a * 0.32); return { gambe: s * Math.max(0.01, spinta - 0.3 * ang), angolazione: s * ang }
}
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
export const SPIGOLO = { sci: 57, tavola: 52 }

/**
 * Dalle levette alla misura. L: { x, y } già pulita (x destra, y in su); `carica` 0..1 il salto che si prepara; `trick` se il tasto dei trick è giù.
 * Avanti ci si abbassa e si va un po' più forte; `uovo` 0..1 è la posizione vera, e si chiede schiacciando la levetta.
 * La forma è quella del corpo, così fisica, posa, giochi e primi passi non sanno chi comanda.
 */
export function misura(L, d, { t = 0, carica = 0, trick = null, usa = false, uovo = 0, traversa = false, batte = null } = {}) {
  const T = d?.attrezzo === 'tavola', aria = d?.aria, x = L.x, su = Math.max(0, L.y), giu = Math.max(0, -L.y), frena = aria ? 0 : liscio(0.18, 0.92, giu)
  const piatto = T ? 1 - frena : traversa ? 1 - 0.75 * frena : 1 - 0.3 * frena, { gambe, angolazione } = gambeDa(aria ? 0 : x * SPIGOLO[T ? 'tavola' : 'sci'] * piatto * (1 - 0.42 * uovo)), s = Math.sign(x) || 0
  const basso = aria ? 0 : liscio(0.12, 0.95, su) * (1 - uovo), chino = 43 + (T ? 10 : 19) * basso + 8 * frena + 7 * Math.abs(x) // giù con le gambe, ma la schiena e le mani restano da sciatore: a uovo no
  const piega = limita(Math.max(chino + 30 * carica, chino + (99 - chino) * uovo), 0, 104)
  const m = { t, leva: true, piegaS: piega, piegaD: piega, gambe, angolazione, batte: batte?.vivo ?? 0, busto: -s * 3 * Math.abs(x), spalle: 0, bustoAvanti: 28 + 13 * basso + 26 * uovo + 8 * carica, basso, uovo, caricoD: 0.5 - 0.24 * x * piatto, giroSpalle: 0, base: 0.85, largo: 1, lato: 0, asseGinocchia: 1, spostato: 0, visto: 1, polsiSu: false, manoS: { alta: 0.4, larga: 0.3, basso: 1, v: 1 }, manoD: { alta: 0.4, larga: 0.3, basso: 1, v: 1 }, braccia: BRACCIA, testaGiro: x * 16, usa, trick, sterzo: x, avvita: aria ? x : 0, picchia: aria ? L.y : 0 }
  if (T) { // la leva indietro mette la tavola di traverso; lì, destra e sinistra lasciano scorrere la foglia morta
    m.traverso = frena; m.lamina = 17 + 27 * giu * giu; m.foglia = frena > 0.7 ? x : 0; m.spinta = d.v < 8 ? Math.max(d.v < 5 ? Math.max(su, uovo) : 0, batte?.vivo ?? 0) : 0; m.ritmo = batte?.k ?? 0
    if (frena > 0.02) m.verso = Math.abs(x) > 0.12 && (d.trav ?? 0) < 0.4 ? Math.sign(x) : (misura.verso ??= 0) || Math.sign(d.spigolo) || 1
    misura.verso = frena > 0.02 ? m.verso : 0
  } else if (frena > 0) { // spazzaneve: più tiri, più si apre e più morde; con la presa tenuta ci si mette di traverso, dalla parte in cui si girava
    const q = traversa ? liscio(0.1, 0.7, frena) : 0; if (q > 0) { misura.lato ??= -(Math.abs(x) > 0.1 ? Math.sign(x) : Math.sign(d?.spigolo) || 1); m.lato = misura.lato * (18 + 44 * q) } else { misura.lato = null; const k = limita((giu - 0.12) / 0.84, 0, 1); m.largo = 1.2 + 0.45 * (0.5 - Math.sin(Math.asin(1 - 2 * k) / 3)); m.morde = 1 + 0.6 * k * k } // dritto dal pollice alla neve: metà levetta, mezzo spazzaneve
  } else misura.lato = null
  return m
}

/**
 * Il corpo di chi scia con le levette. Il comando parte nello stesso fotogramma, ma una persona ha peso: le gambe arrivano in mezzo decimo,
 * il busto e le braccia dopo, la testa prima di tutti; fra una curva e l'altra ci si alza e poi si riaffonda. Così non sembra un automa.
 */
export class Scioltezza {
  constructor() { this.azzera() }
  azzera() { this.x = this.y = this.busto = this.vb = this.testa = this.peso = this.avanti = 0; this.t = Math.random() * 60 }
  /** La levetta come la sentono le gambe: subito metà strada, poi si posa. */
  leva(L, d, dt) {
    const T = d?.attrezzo === 'tavola', v = d?.v ?? 0, tau = (T ? 0.062 : 0.045) + Math.min(0.03, v * 0.0012), k = 1 - Math.exp(-dt / tau); if (!d) { this.azzera(); return L }
    this.x += (L.x - this.x) * k; this.y += (L.y - this.y) * (1 - Math.exp(-dt / 0.055)); if (Math.abs(L.x - this.x) < 0.002) this.x = L.x; if (Math.abs(L.y - this.y) < 0.002) this.y = L.y
    return { x: this.x, y: this.y }
  }
  passo(m, L, d, dt) {
    if (!d || d.aria || d.caduta) return m
    const T = d.attrezzo === 'tavola', x = this.x, v = Math.min(1, d.v / 14); this.t += dt * (0.8 + v)
    for (let n = Math.ceil(dt / 0.02), h = dt / n; n--;) { this.vb += ((x - this.busto) * 160 - this.vb * 19.5) * h; this.busto += this.vb * h } // una molla: arriva dopo e appena oltre
    this.testa += (L.x - this.testa) * (1 - Math.exp(-dt / 0.07)); const cambio = limita(Math.abs(x - this.busto) * 1.5, 0, 1); this.peso += (cambio - this.peso) * (1 - Math.exp(-dt / 0.08)); this.avanti += (L.y - this.avanti) * (1 - Math.exp(-dt / 0.14))
    const t = this.t, onda = Math.sin(t * 2.1) * 0.6 + Math.sin(t * 3.7 + 1) * 0.4, trema = (Math.sin(t * 23) + Math.sin(t * 31 + 2)) * v * v, q = Math.sign(x) || 0
    const piega = limita((m.piegaS + m.piegaD) / 2 - 15 * this.peso + 1.3 * onda + 0.8 * trema, 0, 104), apre = T ? 0 : 5 * Math.abs(x) * q // in curva la gamba di fuori è più lunga di quella di dentro
    m.piegaS = limita(piega + (q < 0 ? Math.abs(apre) : -Math.abs(apre) * 0.6), 0, 104); m.piegaD = limita(piega + (q > 0 ? Math.abs(apre) : -Math.abs(apre) * 0.6), 0, 104)
    m.busto = -4 * this.busto; m.bustoAvanti += 5 * this.peso + 0.9 * onda; if (!T) m.giroSpalle = -11 * this.busto + 1.2 * onda; m.testaGiro = (m.testaGiro ?? 0) + 15 * this.testa
    return m
  }
}

// ───────── Chi li manda
const PAD = { salto: 0, usa: 1, zaino: 2, parla: 3, trick: 5, cambia: 4, mira: 6, spara: 7, mappa: 8, pausa: 9, corre: 10, dietro: 11, su: 12, giu: 13, no: 14, si: 15 } // questi sono i posti; il mestiere di qualcuno cambia con quello che hai ai piedi e in mano: `mestiere`
const TASTI = { Space: 'salto', KeyE: 'usa', KeyQ: 'parla', Tab: 'zaino', KeyI: 'zaino', ShiftLeft: 'trick', ShiftRight: 'trick', KeyM: 'mappa', Escape: 'pausa', KeyP: 'pausa', KeyC: 'dietro', KeyF: 'attacchi', KeyY: 'si', KeyN: 'no', KeyR: 'rifai', KeyG: 'cambia', KeyB: 'racchetta', KeyX: 'china' }
const FRECCE = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
const SEGNI = {
  xbox: { salto: 'A', usa: 'B', racchetta: 'B', croce: '✚▴', zaino: 'X', parla: 'Y', trick: 'RB', uovo: 'L3', cambia: 'LB', mira: 'LT', spara: 'RT', pausa: '≡', mappa: '⧉', si: '✚▸', no: '◂✚', attacchi: '✚▾', rifai: 'Y', china: 'R3' },
  ps: { salto: '✕', usa: '○', racchetta: '○', croce: '✚▴', zaino: '□', parla: '△', trick: 'R1', uovo: 'L3', cambia: 'L1', mira: 'L2', spara: 'R2', pausa: '≡', mappa: '⧉', si: '✚▸', no: '◂✚', attacchi: '✚▾', rifai: '△', china: 'R3' },
  tasti: { salto: 'Spazio', usa: 'E', racchetta: 'B', zaino: 'I', parla: 'Q', trick: 'Shift', uovo: 'Shift', cambia: 'G', mira: 'Mouse dx', spara: 'Mouse sx', pausa: 'Esc', mappa: 'M', si: 'Y', no: 'N', attacchi: 'F', rifai: 'R', china: 'X' },
}
/** I grilletti scattano appena affondano e si riarmano quasi su: come un grilletto, non come un interruttore. */
const SUBITO = 0.16 // un salto chiesto appena prima di toccare vale lo stesso, come a piedi
const TROPPO = { bastoni: 10, sgancio: 7.5 } // m/s: più forte di così i bastoni non spingono e gli attacchi non si aprono (racchette.js, in-giro.js)
const SCATTA = 0.28, RIARMA = 0.16, GRILLETTI = { mira: 1, spara: 1 }
export const SENSIBILITA = { bassa: ['Bassa', 0.68], media: ['Media', 1], alta: ['Alta', 1.4], massima: ['Massima', 1.9] }
export const VIVI = ['parla', 'zaino', 'usa', 'spara', 'si', 'no', 'cambia', 'china'] // quelli che il mondo ascolta così come sono; `mira` porta anche la direzione
/** Alla guida e al cannone i tasti fanno altro (src/guidare.js): qui come si chiamano e che figura hanno. Quelli che non ci sono spariscono. */
const GUIDA = { gatto: { salto: ['lama-su', 'Lama su'], trick: ['lama-giu', 'Lama giù'], usa: ['scendi', 'Scendi'], parla: ['clacson', 'Clacson'] }, slitta: { salto: ['derapa', 'Derapa'], usa: ['scendi', 'Scendi'], parla: ['clacson', 'Clacson'] }, cannone: { salto: ['fiocco', 'Spara neve'], usa: ['scendi', 'Lascia'] } }
const RESA = 0.85 // secondi da tenere per arrendersi: 0,15 qui e 0,7 in carabinieri.js
const OSTACOLO = { oltre: ['scavalca', 'Scavalca'], sopra: ['sali', 'Sali'] }
const L_ = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"', FIGURE = {
  scavalca: `<path fill="currentColor" d="M7.500 15h6v7h-6z"/><circle fill="currentColor" cx="16.800" cy="4.300" r="2.300"/><path ${L_} d="M10.500 14.200l2.300-5.700 3 1.700M12.800 8.500l-4.600-.6-3.700 3M12.800 8.500l6 3.700 2.700-1.500"/>`,
  sali: `<path fill="currentColor" d="M11 14h11v8H11z"/><path ${L_} d="M5.500 21v-8.500a5 5 0 0 1 5-5h5M12.500 3.500l4 4-4 4"/>`,
  'lama-su': `<path ${L_} d="M3 20.500c6 1 12-.5 15.500-5.500M19 12V3.500M14.800 7.500L19 3.300l4 4.200"/>`, 'lama-giu': `<path ${L_} d="M3 20.500c6 1 12-.5 15.500-5.500M19 3v8.500M14.800 7.700l4.200 4.100 4-4.100"/>`,
  derapa: `<path ${L_} d="M4 21c-.5-6 2-9 6-10.500M9.500 21c-.3-4 1.500-6 4.500-7.200"/><path fill="currentColor" d="M12.500 3.500l9.300 4.200-4.600 9.100z"/>`,
  scendi: `<path ${L_} d="M12.500 3H5v18h7.500M10 12h11M17 7.500l4.500 4.500-4.500 4.500"/>`,
  clacson: `<path fill="currentColor" d="M2 9h4.500L14 4v16l-7.500-5H2z"/><path ${L_} d="M17.500 8.500c1.500 2 1.500 5 0 7M20.500 6c2.800 3.500 2.800 8.500 0 12"/>`,
}
const ico = (n) => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`

export class Comandi {
  /** che(azione): menu, pausa, salto della salita e simili, li fa il gioco. */
  constructor({ dove, che, stato }) {
    this.che = che; this.stato = stato; this.camera = new CameraLibera(); this.acceso = false; this.tipo = matchMedia('(pointer: coarse)').matches ? 'tocco' : 'tasti'
    this.giu = new Set(); this.prima = new Set(); this.premuti = new Set(); this.lasciati = new Set(); this.tasti = new Set(); this.dita = new Set()
    this.L = { x: 0, y: 0 }; this.C = { x: 0, y: 0 }; this.T = { x: 0, y: 0 }; this.tocco = { x: 0, y: 0, si: false }; this.dito = null; this.sguardo = [0, 0]; this.presaDito = null; this.k = [0, 0]; this.carica = 0; this.mira = false; this.vola = 0; this.scioltezza = new Scioltezza()
    this.tremito = new Tremito({ pad: () => this.pad(), tipo: () => this.tipo }); this.sensi = 1; this.uovo = false; this.uovoK = 0; this.v = 0; this.spinge = 0; this.inghiottiti = new Set(); this.ruoli = {}; this.battuta = new Battuta(); this.mm = null; this.miraFissa = false; this.risposte = new Risposte(); this.mandati = new Set(); this.muti = new Set(); this.scorda = []; this.pieno = {}; this.presto = 0
    vivo.su('sparo', (e) => { if (e.da === 'tu') { const c = e.calcio ?? 0.5; this.tremito.colpo(0.35 + 0.5 * c, 0.75, 70 + 90 * c, [0, 0.5 + 0.4 * c]) } })
    vivo.su('colpito', (e) => { if (e.chi === 'tu') this.tremito.colpo(0.9, 0.7, 240, [0.6, 0.6]) }); vivo.su('botto', (e) => { const d = this.d, l = d ? Math.hypot(e.x - d.x, e.z - d.z) : 60, k = e.forza / (1 + l / 14); if (k > 0.04) this.tremito.colpo(Math.min(1, 1.2 * k), 0.5 * k, 200 + 380 * k) })
    vivo.su('ricercato', (e) => { this.stelle = e.stelle ?? 0 }); this.stelle = 0; this.disegna(dove); this.ascolta(); this.segna()
  }

  // ── le levette sullo schermo
  disegna(dove) {
    const E = this.el = Object.assign(document.createElement('div'), { id: 'leve' })
    E.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(FIGURE).map(([k, d]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${d}</symbol>`).join('')}</svg><div class="zona z-sin"></div><div class="zona z-des"></div><div class="leva l-sin"><i></i><b class="chiede"><svg class="ico" aria-hidden="true"><use href="#i-uovo"/></svg></b></div><div class="leva l-des"><i></i></div>
      <div class="bottoni">${[['salto', 'salto', 'Salta'], ['trick', 'stella', 'Trick'], ['usa', 'mano', 'Usa'], ['mira', 'mira', 'Mira'], ['spara', 'spara', 'Spara'], ['parla', 'fumetto', 'Parla'], ['zaino', 'zaino', 'Zaino'], ['attacchi', 'scarpone', 'Togli gli sci'], ['china', 'uovo', 'Accovacciati, tieni premuto per sdraiarti'], ['vista', 'scelta', 'Guarda dalle mire o da dietro la spalla'], ['resa', 'mani', 'Arrenditi, tieni premuto']].map(([k, i, n]) => `<button class="tasto t-${k}" data-che="${k}" aria-label="${n}">${ico(i)}<b></b><i class="dir"></i><em></em></button>`).join('')}</div>`
    this.avviso = Object.assign(document.createElement('div'), { id: 'saltaOra', hidden: true }); this.lezione = Object.assign(document.createElement('div'), { id: 'siImpara', hidden: true }); dove.append(E, this.avviso, this.lezione); this.impara = new Impara({ mostra: (q) => this.insegna(q), togli: () => this.insegna(null) }); this.leva = { sin: E.querySelector('.l-sin'), des: E.querySelector('.l-des') }; this.bottoni = Object.fromEntries([...E.querySelectorAll('.tasto')].map((b) => [b.dataset.che, b]))
    const raggio = () => limita(Math.min(innerWidth, innerHeight) * 0.15, 46, 84)
    const metti = (l, x, y, dx = 0, dy = 0) => { l.classList.add('su'); l.style.left = `${x}px`; l.style.top = `${y}px`; l.firstChild.style.transform = `translate(${dx}px, ${dy}px)` }
    const via = (l) => { l.classList.remove('su'); l.style.left = l.style.top = ''; l.firstChild.style.transform = '' }
    const zona = (z, giu, muovi, su) => {
      let id = null, o = null
      z.addEventListener('pointerdown', (e) => { if (id !== null || !this.acceso || e.pointerType === 'mouse') return; e.preventDefault(); id = e.pointerId; o = [e.clientX, e.clientY]; try { z.setPointerCapture(id) } catch { /* dito già alzato */ } this.usa('tocco'); giu(e, o) })
      z.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; for (const q of e.getCoalescedEvents?.().slice(-1) ?? []) e = q; muovi(e, o) })
      const fine = (e) => { if (e.pointerId !== id) return; id = null; su(e) }; this.scorda.push(() => { if (id !== null) { id = null; su() } }); z.addEventListener('pointerup', fine); z.addEventListener('pointercancel', fine); z.addEventListener('lostpointercapture', fine)
    }
    zona(E.querySelector('.z-sin'), (e, o) => { this.dito = [0, 0]; metti(this.leva.sin, ...o) }, (e, o) => {
      const r = raggio(); let dx = e.clientX - o[0], dy = e.clientY - o[1]; const l = Math.hypot(dx, dy)
      const su = -dy / r; if (su > 1.45 && Math.abs(dx) < r * 1.1) { if (!this.uovoDito) { this.uovoDito = true; this.tremito.colpo(0.3, 0.6, 60) } } else if (su < 1.12) this.uovoDito = false // più su del bordo c'è l'uovo: si aggancia, e torna giù col pollice
      const oltre = su > 1 && Math.abs(dx) < r * 1.1 ? 1.95 : 1.25; if (l > r * oltre) { const q = 1 - r * oltre / l; o[0] += dx * q; o[1] += dy * q; dx -= dx * q; dy -= dy * q } // la leva segue il pollice che scappa
      this.leva.sin.classList.toggle('uovo', !!this.uovoDito); const k = Math.min(1, r / (Math.hypot(dx, dy) || 1)); this.dito = [dx * k / r, -dy * k / r]; metti(this.leva.sin, ...o, dx * k, dy * k)
    }, () => { this.dito = null; this.uovoDito = false; this.leva.sin.classList.remove('uovo'); via(this.leva.sin) })
    let u = null
    zona(E.querySelector('.z-des'), (e, o) => { u = [...o]; metti(this.leva.des, ...o) }, (e, o) => {
      const k = 4.4 / Math.min(innerWidth, innerHeight), dx = e.clientX - u[0], dy = e.clientY - u[1]; u = [e.clientX, e.clientY]; this.sguardo[0] += dx * k; this.sguardo[1] -= dy * k * 0.8
      const r = raggio() * 0.8, a = e.clientX - o[0], b = e.clientY - o[1], q = Math.min(1, r / (Math.hypot(a, b) || 1)); metti(this.leva.des, ...o, a * q, b * q); this.C.dito = [a * q / r, -b * q / r]
    }, () => { this.C.dito = null; via(this.leva.des) })
    for (const [k, b] of Object.entries(this.bottoni)) { // il tasto dei trick è anche una levetta: lo trascini dove vuoi la presa
      let id = null, o = null; const dir = b.querySelector('.dir')
      b.addEventListener('pointerdown', (e) => { if (!this.acceso) return; e.preventDefault(); id = e.pointerId; o = [e.clientX, e.clientY]; try { b.setPointerCapture(id) } catch { /* dito già alzato */ } if (e.pointerType !== 'mouse') this.usa('tocco'); if (k === 'mira' && e.pointerType !== 'mouse' && !(this.armato?.() === false && this.piedi?.pugni?.difesa.lite)) this.miraFissa = !this.miraFissa && this.armato?.() !== false; else this.dita.add(k); if (k !== 'mira') this.colpo.add(k); b.classList.add('giu'); this.tremito.colpo(0.5, 0.6, b.spento ? 30 : 48); if (b.spento) this.perche(k, b.spento) // si sente sotto il dito, subito; e se non si può, dice perché
        if (k === 'trick') this.presaDito = [0, 0] })
      b.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; if (k === 'mira' || k === 'spara') { const g = 4.4 / Math.min(innerWidth, innerHeight); this.sguardo[0] += (e.clientX - o[0]) * g; this.sguardo[1] -= (e.clientY - o[1]) * g * 0.8; o = [e.clientX, e.clientY]; return } if (k !== 'trick') return; const r = 46, dx = e.clientX - o[0], dy = e.clientY - o[1], q = Math.min(1, r / (Math.hypot(dx, dy) || 1)); this.presaDito = [dx * q / r, -dy * q / r]; dir.style.transform = `translate(${dx * q}px, ${dy * q}px)` })
      const fine = (e) => { if (e && e.pointerId !== id) return; id = null; this.dita.delete(k); b.classList.remove('giu'); if (k === 'trick') this.presaDito = null; dir.style.transform = '' }; this.scorda.push(fine); b.addEventListener('pointerup', fine); b.addEventListener('pointercancel', fine); b.addEventListener('lostpointercapture', fine)
    }
    this.colpo = new Set() // toccati anche solo per un istante fra due fotogrammi: non si perdono
  }

  ascolta() {
    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.code
      if (!TASTI[k] && !FRECCE[k] && k !== 'Enter') return
      if (!e.repeat && (this.acceso || FRECCE[k])) this.usa('tasti')
      if (this.gioca) { e.preventDefault(); if (e.repeat) return; if (FRECCE[k]) this.tasti.add(k); else if (TASTI[k]) { this.dita.add(TASTI[k]); this.colpo.add(TASTI[k]) } } else if (!e.repeat) this.menuTasto(e, k)
    })
    addEventListener('keyup', (e) => { this.tasti.delete(e.code); if (TASTI[e.code]) this.dita.delete(TASTI[e.code]) })
    addEventListener('blur', () => this.molla())
    addEventListener('gamepadconnected', () => this.usa('xbox')); addEventListener('gamepaddisconnected', () => { if (this.tipo === 'xbox' || this.tipo === 'ps') { this.tipo = matchMedia('(pointer: coarse)').matches ? 'tocco' : 'tasti'; this.segna(); if (this.gioca) this.che('pausa') } })
    // il mouse: si tiene premuto e si guarda; con la mira tenuta, il sinistro spara
    const tela = this.el; tela.addEventListener('contextmenu', (e) => e.preventDefault())
    tela.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || !this.gioca || e.target.closest('.tasto')) return; this.usa('tasti'); if (e.button === 2) this.dita.add('mira'); else if (e.button === 0 && (this.dita.has('mira') || (this.piedi && document.pointerLockElement))) { this.dita.add('spara'); this.colpo.add('spara') } else this.topo = true; if (!document.pointerLockElement) tela.requestPointerLock?.()?.catch?.(() => {}) })
    addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') return; if (e.button === 2) this.dita.delete('mira'); else this.dita.delete('spara'); this.topo = false })
    addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || !this.gioca || !(document.pointerLockElement || this.topo)) return; this.sguardo[0] += e.movementX * 0.0034; this.sguardo[1] -= e.movementY * 0.0028 })
  }
  molla() { for (const f of this.scorda ?? []) f(); this.miraFissa = this.uovo = this.uovoDito = false; this.tremito?.azzera(); this.inghiottiti?.clear(); this.tasti.clear(); this.dita.clear(); this.topo = false; this.dito = this.presaDito = null }

  // ── chi sta comandando: cambiano i segni sui suggerimenti
  usa(tipo) { if (tipo === 'xbox') { const p = this.pad(); if (p && !/xbox|045e/i.test(p.id) && /054c|dualsense|dualshock|playstation|wireless controller/i.test(p.id)) tipo = 'ps' } if (tipo === this.tipo) return; this.tipo = tipo; this.segna() }
  segna() { document.body.dataset.leva = this.tipo; for (const [k, b] of Object.entries(this.bottoni ?? {})) b.querySelector('b').textContent = SEGNI[this.tipo]?.[k] ?? ''
    const l = document.getElementById('legenda'), P = this.eraP; if (l) l.innerHTML = [['salto', 'Salta'], ['trick', P ? 'Corri' : 'Presa'], ...(P ? [] : [['uovo', 'Uovo']]), ...(P ? [['usa', 'Neve']] : [['racchetta', 'Racchetta'], [this.tipo === 'xbox' || this.tipo === 'ps' ? 'croce' : 'usa', 'Usa']]), ['zaino', 'Zaino'], ['mira', 'Mira'], ['spara', P ? 'Pugno' : 'Spara'], ['parla', 'Parla'], ['attacchi', P ? 'Rimetti gli sci' : 'Togli gli sci'], ['cambia', 'Cambia arma'], ...(P ? [['china', 'Giù']] : []), ['mappa', 'Telefono']].map(([k, n]) => `<span>${this.segno(k)}${n}</span>`).join('')
    const c = document.querySelector('#cuboBox .segno'); if (c) c.outerHTML = this.segno('oggetto'); this.che('segni')
  }
  /** Il disegno di un comando, per scritte e carte. */
  segno(k) { if (k === 'oggetto') k = this.tipo === 'tocco' || this.tipo === 'tasti' ? 'usa' : this.armato?.() ? 'croce' : 'spara'; return this.tipo === 'tocco' ? `<kbd class="segno">${ico({ salto: 'salto', trick: 'stella', usa: 'mano', racchetta: 'racchette', rifai: 'gara', attacchi: 'attacchi', china: 'uovo' }[k] ?? k)}</kbd>` : `<kbd class="segno ${this.tipo} s-${k}">${SEGNI[this.tipo][k] ?? ''}</kbd>` }
  pad() { for (const p of navigator.getGamepads?.() ?? []) if (p?.connected && p.buttons.length > 9) return p; return null }

  accendi(si) { this.acceso = si; document.body.classList.toggle('leva', si); this.molla(); this.giu.clear(); this.prima.clear(); this.colpo.clear(); this.carica = 0; this.camera.azzera(); this.scioltezza.azzera(); this.risposte.azzera(); this.presto = 0; this.smetti(); if (this.mira) this.mandaMira(false); if (!si && document.pointerLockElement) document.exitPointerLock?.() }
  /** Dice al mondo «lasciato» per tutto quello che era ancora giù: una pausa o una chiamata a metà non deve lasciare un grilletto premuto. */
  smetti() { for (const k of this.mandati) vivo.manda('comando', { che: k, giu: false, dx: 0, dy: 0 }); this.mandati.clear(); if (this.fiatoTiene) { this.fiatoTiene = false; vivo.manda('comando', { che: 'fiato', giu: false, dx: 0, dy: 0 }) } if (this.reso) vivo.manda('comando', { che: 'resa', giu: false, dx: 0, dy: 0 }); if (this.reso2) vivo.manda('comando', { che: 'resa', giu: false, dx: 0, dy: 0 }); this.reso = this.reso2 = false; this.premeResa = undefined; this.tenuto = 0 }
  manda(k, giu) { if (giu) this.mandati.add(k); else this.mandati.delete(k); vivo.manda('comando', { che: k, giu, dx: 0, dy: 0 }) }
  get gioca() { return this.acceso && this.stato() === 'gioca' }

  /** Una volta per fotogramma, in ogni schermata. */
  passo(dt, vero = dt) { // vero: il tempo dell'orologio; al rallentatore lo sguardo e il mirino restano svelti
    const st = this.stato(), p = this.pad(), G = this.giu; [this.prima, this.giu] = [G, this.prima]; const ora = this.giu; ora.clear()
    let lx = 0, ly = 0, cx = 0, cy = 0, morta = 0.05
    const R = this.ruoli, tenuti = new Set(), giu = (k) => { tenuti.add(k); if (st !== 'gioca') this.muti.add(k); else if (this.muti.has(k)) return; ora.add(st === 'gioca' ? R[k] ??= this.mestiere(k) : k) } // il mestiere si decide quando premi e non cambia finché non lasci
    for (const k of this.dita) giu(k); for (const k of this.colpo) giu(k); this.colpo.clear()
    if (p) {
      const [a = 0, b = 0, c = 0, d = 0] = p.axes, mosso = Math.hypot(a, b) > 0.3 || Math.hypot(c, d) > 0.3 || p.buttons.some((q) => q.pressed)
      if (mosso) this.usa('xbox')
      if (this.tipo === 'xbox' || this.tipo === 'ps') { lx = a; ly = -b; cx = c; cy = -d; morta = 0.11; for (const k in PAD) { const q = p.buttons[PAD[k]]; if (q && (GRILLETTI[k] ? q.value > (this.prima.has(k) ? RIARMA : SCATTA) || (q.pressed && !q.value) : q.pressed || q.value > 0.35)) giu(k) } }
    }
    for (const k in R) if (!tenuti.has(k)) delete R[k]; for (const k of this.muti) if (!tenuti.has(k)) this.muti.delete(k) // il tasto che ha chiuso la pausa non salta e non spara: prima va lasciato
    // la tastiera non ha mezze misure: scatta subito a metà e poi cresce, così si può dosare toccando
    let kx = 0, ky = 0; for (const k of this.tasti) { kx += FRECCE[k][0]; ky += FRECCE[k][1] } kx = Math.sign(kx); ky = Math.sign(ky)
    const verso = (v, m, i) => { if (!m) return Math.abs(v) < dt * 9 ? 0 : v - Math.sign(v) * dt * 9; if (Math.sign(v) !== m) v = m * (i ? 0.45 : 0.38); return m * Math.min(1, Math.abs(v) + dt * (i ? 3.4 : 2.6)) }
    this.k[0] = verso(this.k[0], kx, 0); this.k[1] = verso(this.k[1], ky, 1)
    if (this.dito) { lx = this.dito[0]; ly = this.dito[1]; morta = 0.07 } else if (Math.abs(this.k[0]) + Math.abs(this.k[1]) > 0) { lx = this.k[0]; ly = this.k[1]; morta = 0 }
    // forte, il centro della levetta diventa più fine: i ritocchi non diventano sterzate
    const [x, y] = levetta(lx, ly, morta, morta ? 0.36 + 0.18 * Math.min(1, this.v / 20) : 0), [vx, vy] = levetta(cx, cy, 0.11, 0.6); this.L.x = x; this.L.y = y; this.C.x = vx; this.C.y = vy; this.grezza = [lx, ly]
    if (this.miraFissa && this.tipo === 'tocco') { if (this.armato?.() === false) this.miraFissa = false; else ora.add('mira') }
    const A = this.fuoco?.() ?? null; if (A && this.tipo === 'tocco' && ora.has('spara')) ora.add('mira') // sul telefono basta un dito: tieni premuto il rosso, si mira trascinando, e parte
    this.arma(A)
    this.premuti.clear(); this.lasciati.clear(); for (const k of ora) if (!this.prima.has(k)) this.premuti.add(k); for (const k of this.prima) if (!ora.has(k)) this.lasciati.add(k)
    this.tremito.passo(vero); this.tremito.continuo(0, 0)
    if (st !== 'gioca' || !this.acceso) { this.uovo = false; this.sguardo[0] = this.sguardo[1] = 0; this.carica = this.presto = 0; this.smetti(); this.segnaGiu(null); if (this.mira) this.mandaMira(false); this.avviso.hidden = true; this.eraNomi = null; this.impara.passo(dt, null); this.menuPad(dt, p); return }
    this.tasteggia(ora); this.chiudiUovo(ora)
    this.alVolante?.(this.L, ora, this.premuti, this.lasciati) // vicino a un mezzo o alla guida: src/guidare.js
    this.nomi(dt); if (!this.guida) this.aspetto(); this.stati(); this.lezioni(dt); if (this.premuti.has('attacchi')) this.che('attacchi', 0);
    // ── le prese: tasto dei trick, e la direzione dal tasto stesso, dalla levetta destra o da quella sinistra
    const tr = ora.has('trick'), destra = tr && Math.hypot(cx, cy) > 0.4; this.sinistraPresa = tr && !destra && !this.presaDito
    this.T.giu = tr; [this.T.x, this.T.y] = this.presaDito ?? (destra ? [cx, cy] : tr ? [lx, ly] : [0, 0])
    // ── la camera, o il mirino
    const g = this.sguardo, piena = Math.hypot(vx, vy) > 0.86; this.spinge = limita(this.spinge + (piena ? vero / 0.45 : -vero * 6), 0, 1); g[0] *= this.sensi; g[1] *= this.sensi * (this.inverti ? -1 : 1); const spinta = this.sensi * (1 + 0.55 * this.spinge), rallenta = this.mira ? 0.62 * (1 - 0.5 * (this.aggancio?.() ?? 0)) : 1 // tenuta in fondo accelera; in mira va più piano, e sul bersaglio ancora un po'
    if (this.mira && this.armato?.() !== false) { const k = this.tipo === 'tocco' ? 0.42 * (1 - 0.4 * (this.aggancio?.() ?? 0)) : this.tipo === 'tasti' ? 0.6 : 1; g[0] *= k; g[1] *= k } // mirando mouse e dito vanno più fini: un punto di schermo valeva quasi un grado
    if (!destra) { g[0] += vx * vero * 3.2 * spinta * rallenta; g[1] += vy * vero * 2.1 * spinta * rallenta * (this.inverti ? -1 : 1) }
    if (A?.ottica && this.mira) { g[0] *= .15; g[1] *= .15 } { const f = !!A?.ottica && this.mira && ora.has('trick'); if (f !== !!this.fiatoTiene) { this.fiatoTiene = f; vivo.manda('comando', { che: 'fiato', giu: f, dx: 0, dy: 0 }) } } // dentro l'ottica la mano va piano, e il tasto dei trick trattiene il fiato: ottica.js
    if (ora.has('mira')) this.punta(g, vero); else { if (this.mira) this.mandaMira(false); this.mm = null; this.camera.muovi(g[0], g[1]); this.guardato = Math.abs(this.camera.giro) + Math.abs(this.camera.su) }
    g[0] = g[1] = 0; if (this.mira && A && ['dietro', 'corre', 'vista'].some((k) => this.premuti.has(k))) { this.premuti.delete('corre'); vivo.manda('comando', { che: 'vista', giu: true, dx: 0, dy: 0 }) } else if (this.premuti.has('dietro')) this.camera.quiete = 9, this.camera.giro *= 0.02, this.camera.su = 0
    // ── i comandi del mondo vivo e quelli del gioco
    for (const k of VIVI) { if (this.premuti.has(k)) this.manda(k, true); else if (this.lasciati.has(k)) this.manda(k, false) }
    this.rispondi(); this.segnaGiu(ora)
    if (ora.has('usa')) { this.tenuto = (this.tenuto ?? 0) + dt; if (this.tenuto > 0.9 && !this.reso) { this.reso = true; vivo.manda('comando', { che: 'resa', giu: true, dx: 0, dy: 0 }) } } else { if (this.reso) vivo.manda('comando', { che: 'resa', giu: false, dx: 0, dy: 0 }); this.tenuto = 0; this.reso = false }
    { const su = ora.has('resa') && this.premeResa !== undefined; if (ora.has('resa')) { this.premeResa = (this.premeResa ?? 0) + dt; if (su && this.premeResa > 0.15 && !this.reso2) { this.reso2 = true; vivo.manda('comando', { che: 'resa', giu: true, dx: 0, dy: 0 }) } } else { if (this.reso2) vivo.manda('comando', { che: 'resa', giu: false, dx: 0, dy: 0 }); this.reso2 = false; this.premeResa = undefined } } // il pulsante «Arrenditi» del telefono
    for (const k of ['pausa', 'mappa', 'rifai', 'parla', 'usa', 'salto']) if (this.premuti.has(k)) this.che(k)
    const F = vivo.orecchie.get('comando') ?? [], M = F.length ? (F.every((f) => f.soli) ? 'parole' : 'tutto') : ''; if (M !== this.mondo) { this.mondo = M; this.el.classList.toggle('mondo', !!M); this.el.classList.toggle('parole', M === 'parole') } // i tasti di armi, zaino e parole compaiono quando c'è chi li ascolta; chi ne ascolta solo alcuni lo dice con `soli`
    this.el.classList.toggle('miro', this.mira)
  }
  /** Sugli sci (o sulla tavola) il tasto rosso dà la racchettata; la cosa che hai in mano si usa con la croce in su, o col grilletto se non hai un'arma. A piedi, vicino a un mezzo e alla guida resta «usa». */
  mestiere(k) {
    if (this.torna && k === 'si' && (this.tipo === 'xbox' || this.tipo === 'ps')) return 'rifai'
    if (k === 'dietro' && (this.tipo === 'xbox' || this.tipo === 'ps') && (this.piedi || (this.armato?.() && (this.d?.v ?? 9) < 1.2))) return 'china' // a piedi, o fermo con un'arma, la levetta destra premuta abbassa il corpo: src/postura.js
    if (k === 'giu') return 'attacchi'; const d = this.d, pad = this.tipo === 'xbox' || this.tipo === 'ps'; if (!d || this.piedi || d.mezzo || d.scena || this.tipo === 'tasti') return k; const arma = this.armato?.(), cosa = this.oggetto?.()
    if (k === 'usa') return !this.vicino?.() && (pad || (!arma && !cosa)) ? 'racchetta' : k
    return pad && ((k === 'su' && !this.combo?.vive) || (k === 'spara' && cosa && !arma && !this.mira)) ? 'usa' : k
  }
  /** Il mirino: si parte da dove stavi guardando e la levetta (o il mouse, o il dito) lo sposta. Lasciata, resta dov'è. A piedi gira tutto il corpo. */
  punta(g, dt) {
    const C = this.camera, M = this.mm ??= this.piedi ? [0, limita((this.piedi.alza ?? 0) / 0.44, -1, 1)] : [limita(C.giro / 0.98, -1, 1), limita(C.su / 0.44, -1, 1)]
    M[1] = limita(M[1] + g[1] / 0.44, -1, 1); if (this.piedi || this.armato?.() === false) { C.muovi(g[0], g[1]); if (!this.piedi) M[0] = limita(M[0] + g[0] / 0.98, -1, 1) } else { M[0] = limita(M[0] + g[0] / 0.98, -1, 1); const k = Math.exp(-dt * 12); C.giro *= k; C.su *= k }
    this.mandaMira(true, this.piedi ? 0 : M[0], M[1], g[0], g[1])
  }
  /** Mentre un trick chiede i tasti, i tasti sono suoi: né zaino né chiacchiere a mezz'aria. Chi è tenuto giù resta muto finché non lo lasci. */
  tasteggia(ora) {
    const C = this.combo, Z = this.inghiottiti; for (const k of Z) if (ora.has(k)) { ora.delete(k); this.premuti.delete(k) } else { Z.delete(k); this.lasciati.delete(k) }
    if (!C?.vive || this.tipo === 'tocco') return; const P = PREMI[this.tipo === 'tasti' ? 'tasti' : 'pad']
    for (const k in P) if (this.premuti.has(k)) { C.premi(P[k]); this.premuti.delete(k); ora.delete(k); Z.add(k) }
  }
  /** L'uovo: un colpo sulla levetta lo prende e uno lo lascia; tirare indietro, cadere o scendere dagli sci lo apre. Sulla tastiera si tiene. */
  chiudiUovo(ora) {
    const d = this.d; if (this.piedi || !d || d.caduta || d.mezzo || d.scena || this.L.y < -0.2) { this.uovo = false; return }
    if (this.tipo === 'tocco') this.uovo = !!this.uovoDito; else if (this.tipo === 'tasti') this.uovo = !d.aria && ora.has('trick'); else if (this.premuti.has('corre')) { this.uovo = !this.uovo; this.tremito.colpo(this.uovo ? 0.3 : 0.12, 0.5, this.uovo ? 80 : 50) }
  }
  mandaMira(giu, dx = 0, dy = 0, gx = 0, gy = 0) { if (giu && this.mira && !gx && !gy && dx === this.ux && dy === this.uy) return; // gx, gy: di quanto si è mosso lo sguardo, in radianti (src/mira.js)
    this.mira = giu; this.ux = dx; this.uy = dy; vivo.manda('comando', { che: 'mira', giu, dx, dy, gx, gy, svelta: true }) }

  /** La misura di questo istante; intanto carica e fa partire il salto. */
  leggi(d, dt) {
    this.d = d; this.v = d?.v ?? 0; this.uovoK += ((this.uovo ? 1 : 0) - this.uovoK) * (1 - Math.exp(-dt / 0.09)); if (this.uovoK < 0.004) this.uovoK = 0
    this.corpo(d, dt); if (d?.piedi) return this.aPiedi(d, dt)
    const su = this.giu.has('salto'), salita = !d, batte = this.battuta.passo(dt, this.premuti.has('racchetta'), this.giu.has('racchetta'))
    if (d?.mezzo) this.carica = 0; else if (d?.scena) { this.carica = 0; for (const [k, giu] of [[this.premuti, true], [this.lasciati, false]]) if (k.has('salto')) vivo.manda('comando', { che: 'si', giu, dx: 0, dy: 0, da: 'leva' }) } else if (!salita) { // al banco e nel finale non si salta: si dice di sì
      const r = d.racchette; if (r && d.attrezzo !== 'tavola' && !d.aria && !d.caduta && d.v < 10) { if (batte) r.accoda(this.battuta.k); else if (this.giu.has('racchetta') || (this.L.y > 0.55 && this.piano(d))) { if (!r.rema) r.batti(this.battuta.k) } } // un colpo a ogni pressione, di fila se lo tieni; fermi sul piatto basta anche la levetta avanti, con calma
      if (su && !d.aria && !d.caduta) { this.preme = this.carica ? this.preme + dt : dt; this.carica = Math.min(1, (this.carica || 0) + dt * 2.1) } // si schiaccia finché tieni, si salta quando molli
      if ((this.lasciati.has('salto') || (this.premuti.has('salto') && !su)) && (this.carica || this.premuti.has('salto')) && !d.aria && !d.caduta) { d.salta(this.carica, this.carica ? this.preme : 0); this.carica = 0 } else if (!su) this.carica = 0
      if (d.aria && this.lasciati.has('salto')) this.presto = SUBITO; else if (this.presto > 0) { if (!d.aria && !d.caduta) { d.salta(0, 0); this.presto = 0 } else this.presto = d.caduta ? 0 : this.presto - dt }
      d.carica = this.carica; this.vibra(d, dt)
      const l = Math.abs(d.spigolo) > 16 && d.v > 4 && !d.aria && !d.caduta ? Math.sign(d.spigolo) : 0 // le curve contano anche con le levette
      if (l) { if (this.lato && l !== this.lato && this.latoT > 0.45) { this.che('curva', this.sporco / this.latoT < 0.35); this.latoT = this.sporco = 0 } else if (l !== this.lato) this.latoT = this.sporco = 0; this.lato = l; this.latoT = (this.latoT ?? 0) + dt; this.sporco = (this.sporco ?? 0) + dt * (d.sbando ?? 0) }
    }
    const L = d?.mezzo || (this.sinistraPresa && d?.aria) ? { x: 0, y: 0 } : this.L
    const m = this.scioltezza.passo(misura(this.scioltezza.leva(L, d, dt), d, { t: performance.now(), carica: this.carica, uovo: this.uovoK, trick: this.T, usa: this.premuti.has('usa'), traversa: this.giu.has('trick') && this.tipo !== 'tocco', batte: this.battuta }), L, d, dt); { const g = this.risposte.K.p[13]; if (g) { m.piegaS = limita(m.piegaS + g, 0, 104); m.piegaD = limita(m.piegaD + g, 0, 104) } } m.guarda = this.guardato; this.camera.passo(dt, d ? d.v : 2, this.mira); return m
  }
  /** A piedi (src/a-piedi.js): la levetta è il passo, il tasto dei trick la corsa — tenuto, o un tocco sul telefono — e il salto parte subito. */
  aPiedi(d, dt) {
    const L = this.L, l = Math.hypot(L.x, L.y); if (this.premuti.has('corre') || (this.tipo === 'tocco' && this.premuti.has('trick'))) this.corre = !this.corre; if (l < 0.1) this.corre = false; this.carica = 0; d.carica = 0; this.scioltezza.azzera()
    const m = misura({ x: 0, y: 0 }, null, { t: performance.now(), usa: this.premuti.has('usa') }); m.sterzo = L.x; m.passo = { x: L.x, y: L.y, corri: this.corre || (this.tipo !== 'tocco' && this.giu.has('trick')), salto: this.premuti.has('salto') }; if (d.scena) { m.passo.x = m.passo.y = 0; m.passo.salto = false; for (const [k, giu] of [[this.premuti, true], [this.lasciati, false]]) if (k.has('salto')) vivo.manda('comando', { che: 'si', giu, dx: 0, dy: 0, da: 'leva' }) } return m
  }
  /** I tasti che adesso non possono fare niente (o che sono un cenno per loro natura): il corpo lo fa vedere lo stesso. */
  rispondi() {
    const d = this.d, P = this.piedi, Q = this.premuti, R = this.risposte; for (const k of ['parla', 'zaino', 'attacchi', 'si', 'no', 'cambia']) if (this.lasciati.has(k)) R.lascia(k)
    if (d && this.stelle && ((this.tenuto ?? 0) > 0.3 || this.premeResa > 0.05) && this.libero(d)) { if (R.che !== 'resa') R.premi('resa'); return } R.lascia('resa')
    if (!d || !Q.size || !this.libero(d)) return; if (['salto', 'spara', 'mira', 'china'].some((k) => Q.has(k)) || (P && Q.has('usa'))) return R.via()
    const arma = !!this.armato?.(), cosa = arma || !!this.oggetto?.(), mani = this.fuoco?.() ? [false, false] : [true, !cosa], va = (k, come = k) => R.premi(come, { mani })
    if (Q.has('parla')) va('parla'); else if (Q.has('zaino')) { if (!this.offerta?.z && document.querySelector('.sacca')?.classList.contains('vuota')) va('zaino') } else if (Q.has('cambia')) { if (!arma) va('zaino') }
    else if (Q.has('attacchi')) { if (!this.offerta && (P || d.v > TROPPO.sgancio)) va('attacchi') } else if (Q.has('racchetta')) { if (d.attrezzo === 'tavola' ? d.v > 8 : d.v >= TROPPO.bastoni) va('racchetta', d.attrezzo === 'tavola' ? 'molla' : 'pianta') } else if (Q.has('si')) va('si'); else if (Q.has('no')) va('no')
  }
  /** Le braccia sono sue, o le sta già usando qualcosa di vero? */
  libero(d) {
    const P = this.piedi; if (d.caduta || (d.aria || 0) > 0.3 /* i saltelli sulle gobbe non contano */ || d.mezzo || d.scena || d.trick || d.tuffo || this.mira || this.uovoK > 0.3 || document.body.classList.contains('dialogo')) return false
    return d.piedi ? !!P && !P.volo && !P.porta && !P.modo && !P.nuoto && !P.semplice?.() && !((P.postura?.q ?? 0) > 1.05) && !P.postura?.slancio?.via && !!P.pugni?.puo && !P.pugni.occupate && !P.pugni.ho && !P.pugni.difesa?.su : true
  }
  /** Ogni quadro: i cenni vanno avanti, e si attaccano alla posa del gioco (d.vesti la chiama scena.js, e a-piedi.js). */
  corpo(d, dt) {
    const R = this.risposte; if (!d) return; if (R.che && !this.libero(d)) R.via(0.2); R.passo(dt)
    if (d.vesti && !d.vesti.tasti) { const era = d.vesti; d.vesti = (p) => { era(p); R.vesti(p, d) }; d.vesti.tasti = true }
    const q = d.piedi?.postura; if (q?.posa && !q.cenni) { q.cenni = true; const era = q.posa; q.posa = function (F, o) { era.call(this, F, o); R.inPiedi(F); return F } } // a piedi dopo la postura: anche in ginocchio le mani si alzano
  }
  /** Gli avvisi dei tasti (PC e controller) si accendono e si abbassano quando premi quel tasto. */
  segnaGiu(ora) {
    if (this.tipo === 'tocco') return; const k = ora?.size ? [...ora].join(' ') : ''; if (k === this.eraGiuT) return; this.eraGiuT = k
    for (const e of document.querySelectorAll?.('.segno') ?? []) { const c = /(?:^| )s-(\w+)/.exec(e.className)?.[1]; if (c) e.classList.toggle('giu', !!ora?.has(c)) }
  }
  /** Quanto è pieno un pulsante, 0..1: il bordo si svuota quando lo usi e torna pieno quando è pronto. */
  riempi(k, v, come = 'carica') { const q = Math.round(limita(v, 0, 1) * 30) / 30, n = q < 1 ? come + q : ''; if (this.pieno[k] === n) return; this.pieno[k] = n; const B = this.bottoni[k]; B.style.setProperty('--carica', q); B.classList.toggle('carica', q < 1 && come === 'carica'); B.classList.toggle('cresce', q < 1 && come === 'cresce') }
  /** Che cosa può fare ogni pulsante in questo istante: pieno, mentre ricarica, spento. Solo sul telefono. */
  stati() {
    if (this.tipo !== 'tocco') return; const d = this.d, P = this.piedi, G = P?.pugni, B = this.bottoni, E = this.el.classList; if (!d) return
    const colpo = G?.C?.M ? Math.min(G.u / (G.libera || 1), G.tira / 0.74) : 1, neve = G ? G.neve / 1.16 : 1, rema = !P && d.racchette?.rema ? d.racchette.rema : 1
    if (!this.eraFuoco) this.riempi('spara', P ? colpo : 1); this.riempi('usa', P ? neve : rema); this.riempi('salto', this.carica > 0 ? Math.min(0.99, this.carica) : 1, 'cresce')
    { const q = P?.postura; this.riempi('china', q?.premuto && !q.fatto ? Math.min(0.99, q.giuDa / 0.32) : 1, 'cresce'); E.toggle('basso', !!q?.vuole) }
    E.toggle('guardia', !!G?.difesa?.lite && this.armato?.() === false); const due = !!document.getElementById('armaBox')?.classList.contains('due'), aria = !!(d.aria || P?.volo), terra = d.caduta ? 'Sei a terra' : '', su = aria ? 'Sei in aria' : '', forte = d.v >= TROPPO.bastoni
    const no = { salto: terra || (P ? '' : su), trick: terra || (!P && !aria ? 'Si fa in volo' : ''), usa: terra || su || (P ? G?.ho ? 'Hai già la palla' : '' : this.mestiere('usa') === 'racchetta' && d.attrezzo !== 'tavola' && forte ? 'Vai troppo forte' : ''), spara: this.eraFuoco ? this.fuoco?.()?.fermo ? 'Davanti c’è chi non si tocca' : '' : P ? terra : '', resa: this.visto ? '' : 'Nessuno ti vede' }, g = this.guida
    if (d.mezzo || d.scena || g) for (const k in no) no[k] = g === 'sale' ? 'Un attimo' : ''
    if (this.vicino?.() && P) no.usa = terra; this.riempi('resa', this.premeResa > 0 ? Math.min(0.99, this.premeResa / RESA) : 1, 'cresce')
    E.toggle('inutile', !!this.eraFuoco && !d.mezzo && !d.scena && !this.oggetto?.() && !due && !this.vicino?.() && !this.stelle) // ricercato resta: tenuto giù ci si arrende
    for (const k in no) if ((B[k].spento ?? '') !== no[k]) { B[k].spento = no[k]; B[k].classList.toggle('spento', !!no[k] && k !== 'spara') }
  }
  /** Il tasto del fuoco racconta l'arma: c'è solo se ce l'hai, il bordo si riempie mentre è pronta di nuovo, si accende col bersaglio nel mirino, si spegne se davanti c'è chi non si tocca. */
  arma(A) {
    const B = this.bottoni.spara, k = A ? Math.round(A.carica * 20) / 20 : 1, stato = A ? `si${A.fermo ? 'no' : A.preda ? 'preda' : ''}` : ''
    if (stato !== this.eraArma) { this.eraArma = stato; const E = this.el.classList; E.toggle('armato', !!A); B.classList.toggle('preda', !!A?.preda && !A.fermo); B.classList.toggle('no', !!A?.fermo); if (!!A !== this.eraFuoco) { this.eraFuoco = !!A; B.querySelector('use').setAttribute('href', A ? '#i-colpo' : this.piedi ? '#i-pugno' : '#i-spara'); B.ariaLabel = A ? 'Spara' : this.piedi ? 'Pugno' : 'Spara' } }
    if (A) this.riempi('spara', k)
  }
  /** Su che cosa si è seduti: 'gatto', 'slitta', 'cannone', 'sale' mentre si sale o si scende, o niente. */
  get guida() { const Z = this.d?.mondo?.mezzi; return !Z ? null : Z.cannone?.e ? 'cannone' : !Z.q ? null : Z.fase === 'guida' ? Z.q.T?.di : 'sale' }
  /** A piedi davanti a un muretto, una panca, una ringhiera: il salto si chiama col suo nome. Si guarda sette volte al secondo (src/scavalca.js legge i muri veri), e il nome non lampeggia. */
  ostacolo(dt) {
    const P = this.piedi, S = P?.scavalca; if (!S) { this.davanti = null; return } if ((this.guardaT = (this.guardaT ?? 0) - dt) > 0) return; this.guardaT = 0.14; const d = P.d, v = Math.hypot(P.vx ?? 0, P.vz ?? 0)
    const puo = !S.via && !P.volo && !P.porta && !(P.legato > 0) && !d.caduta && !d.scena && !((P.postura?.q ?? 0) > 0.3) && !P.postura?.slancio?.via && !P.pugni?.difesa?.su && !P.semplice?.()
    const q = puo ? S.trova(v > 0.6 ? Math.atan2(P.vx, -P.vz) : d.rotta, v)?.che ?? null : null; if (q || !puo || this.perso) { this.davanti = q; this.perso = false } else this.perso = true // una lettura a vuoto si perdona
  }
  /** Un pulsante che adesso non si può usare scuote la testa e dice il motivo, per poco più di un secondo. */
  perche(k, motivo) { const B = this.bottoni[k], e = B.querySelector('em'); e.textContent = motivo; B.classList.remove('rifiuta'); void B.offsetWidth; B.classList.add('rifiuta'); clearTimeout(B.zitto); B.zitto = setTimeout(() => B.classList.remove('rifiuta'), 1300) }
  /** Coi carabinieri addosso, a piedi: c'è una pattuglia vicina, e qualcuno ti vede? */
  braccato(dt) {
    if ((this.contaT = (this.contaT ?? 0) - dt) > 0) return; this.contaT = 0.2; const P = this.piedi, U = this.stelle && P ? P.pugni?.az?.carabinieri?.caccia?.unita ?? [] : [], d = P?.d
    const qui = U.filter((u) => !u.terra && u.tipo !== 'eli' && Math.hypot(u.x - d.x, u.z - d.z) < 45); this.addosso = qui.length > 0; this.visto = qui.some((u) => u.vede)
  }
  /** Che cosa sta succedendo, per chi non conosce ancora i comandi (src/si-impara.js). Niente lezioni nei primi passi, parlando, per terra, mirando o se c'è già un altro avviso. */
  lezioni(dt) {
    const P = this.piedi, d = P?.d ?? this.d, G = P?.pugni, S = P?.postura, B = document.body.classList, altro = (id, c) => !!document.getElementById(id)?.classList?.contains(c)
    if (!P || d.caduta || d.scena || P.porta || P.modo || P.nuoto || P.semplice?.() || this.passi?.() || this.mira || B.contains('dialogo') || B.contains('film') || altro('avviso', 'su') || (altro('dialogo', 'su') && !this.addosso /* coi carabinieri addosso la radio non fa aspettare */)) return this.impara.passo(dt, null)
    const v = Math.hypot(P.vx ?? 0, P.vz ?? 0), tocco = this.tipo === 'tocco'; if (!tocco && !this.avviso.hidden) return this.impara.passo(dt, null) // su PC e pad la lastra dice già il comando
    this.impara.passo(dt, { visto: !!(this.addosso && this.visto), addosso: !!this.addosso, siArrende: !!(this.reso || this.reso2), corre: !!this.corre || (!tocco && this.giu.has('trick')), veloce: v > CORRE, cammina: v > 0.8 && Math.hypot(this.L.x, this.L.y) > 0.8, fermo: v < 0.2, scivola: !!(S?.slancio?.via || S?.slancio?.tuffo), ostacolo: this.davanti, scavalca: !!P.scavalca?.via, palla: !!G?.ho, tira: !!G?.ho && G.tira < 0.5, arma: !!this.fuoco?.(), libere: !!G?.puo && !G.occupate && !this.armato?.(), basso: !!S?.vuole, mezzo: !!this.vicino?.() }, tocco)
  }
  /** La lezione sullo schermo: sopra i pulsanti, così non copre né loro né la strada; quello giusto pulsa. */
  insegna(q) {
    const E = this.lezione; for (const b of Object.values(this.bottoni)) b.classList.remove('impara'); E.hidden = !q; if (!q) return
    if (this.tipo === 'tocco') { const su = Object.values(this.bottoni).map((b) => b.getBoundingClientRect()).filter((b) => b.width); E.style.bottom = `${Math.round(innerHeight - Math.min(...su.map((b) => b.top)) + 26)}px`; E.textContent = q.testo; this.bottoni[q.tasto].classList.add('impara'); this.tremito.colpo(0.4, 0.5, 40) } else { E.style.bottom = ''; E.innerHTML = `${this.segno(q.tasto)}<b>${q.testo}</b>` }
  }
  /** Figura, nome e scritta di un pulsante. */
  volto(k, f, n, scritta = '') { const B = this.bottoni[k]; B.querySelector('use')?.setAttribute('href', `#i-${f}`); B.ariaLabel = n; const b = B.querySelector('b'); b.dataset.s = scritta; B.classList.toggle('con-nome', !!scritta) }
  /** I nomi che cambiano col posto: l'ostacolo davanti, o il mezzo che si guida. */
  nomi(dt) {
    this.ostacolo(dt); this.braccato(dt); const g = this.guida, o = g ? null : OSTACOLO[this.davanti], p = !!this.piedi, F = p && !g && this.addosso, butta = F && (Math.hypot(this.piedi.vx ?? 0, this.piedi.vz ?? 0) >= CORRE || !!this.piedi.volo), k = `${g}${o?.[1]}${p}${this.tipo}${F}${butta}`; if (k === this.eraNomi) return; this.eraNomi = k; const E = this.el.classList, G = GUIDA[g]
    E.toggle('braccato', !!F); this.volto('china', 'uovo', 'Accovacciati, tieni premuto per sdraiarti', F ? butta ? 'Buttati' : 'Giù' : ''); this.volto('resa', 'mani', 'Arrenditi, tieni premuto', 'Arrenditi')
    E.toggle('alla-guida', !!G); E.toggle('sale', g === 'sale'); for (const q of ['salto', 'trick', 'usa', 'parla']) this.bottoni[q].classList.toggle('manca', !!G && !G[q])
    if (G) for (const q in G) this.volto(q, ...G[q], G[q][1]); else { this.volto('parla', 'fumetto', 'Parla'); this.volto('trick', p ? 'corri' : 'stella', p ? 'Corri' : 'Trick', F ? 'Corri' : ''); this.volto('usa', 'mano', 'Usa'); if (o) this.volto('salto', ...o, o[1]); else this.volto('salto', 'salto', 'Salta'); this.eraK = null } // aspetto() rimette il resto
    const A = this.avviso, v = this.tipo === 'tocco' ? [] : [o && ['salto', ...o], F && ['china', 'uovo', butta ? 'Buttati' : 'Giù'], F && ['trick', 'corri', 'Corri'], F && ['usa', 'mani', 'Tieni: arrenditi']].filter(Boolean)
    A.hidden = !v.length; if (v.length) A.innerHTML = v.map(([q, f, n]) => `<span>${this.segno(q)}${ico(f)}<b>${n}</b></span>`).join('')
  }
  /** I pulsanti cambiano mestiere quando si scende dagli sci. `piedi` e `offerta` li mette in-giro.js. */
  aspetto() {
    const p = !!this.piedi, o = this.offerta, b = !p && this.mestiere('usa') === 'racchetta', palla = p && !!this.piedi.pugni?.ho, mezzo = p && !!this.vicino?.(), k = `${p}${palla}${mezzo}${o?.figura}${!!o?.ladro}${!!o?.z}${this.corre}${b}`; if (k === this.eraK) return; this.eraK = k; const E = this.el.classList, B = this.bottoni, metti = (b, i, n) => { B[b]?.querySelector('use')?.setAttribute('href', `#i-${i}`); if (B[b]) B[b].ariaLabel = n }
    E.toggle('piedi', p); E.toggle('attacca', !!o); E.toggle('infila', !!o?.z); E.toggle('corre', p && !!this.corre); if (o) metti('attacchi', o.figura, o.che); if (p !== this.eraP) { this.eraP = p; metti('trick', p ? 'corri' : 'stella', p ? 'Corri' : 'Trick');  metti('spara', this.eraFuoco ? 'colpo' : p ? 'pugno' : 'spara', p && !this.eraFuoco ? 'Pugno' : 'Spara'); this.segna() }; if (!this.eraFuoco) metti('spara', palla ? 'palla' : p ? 'pugno' : 'spara', palla ? 'Tira la palla' : p ? 'Pugno' : 'Spara'); metti('usa', mezzo ? 'mano' : p ? 'palla' : b ? 'racchette' : 'mano', mezzo ? 'Sali' : p ? 'Neve' : b ? 'Racchetta' : 'Usa') // accanto a un mezzo lo stesso tasto ci sale
  }
  /** Sci ai piedi, quasi fermi o piano sul piatto: qui la levetta avanti racchetta da sé. */
  piano(d) {
    if (d.attrezzo === 'tavola' || d.aria || d.caduta || d.v > 5.6 || this.passi?.()) return false
    if (d.v < 1.6) return true; const M = d.mondo; if (!M?.altezza || d.x === undefined || d.z === undefined) return false
    const a = Math.sin(d.rotta) * 4, b = -Math.cos(d.rotta) * 4; return (M.altezza(d.x, d.z) - M.altezza(d.x + a, d.z + b)) / 4 < 0.1
  }
  /** Quello che sentono le mani: la neve di continuo (src/tremito.js) e sopra le botte. */
  trema(f, ms) { this.tremito.colpo(f, 0.55 * f, ms, [0, 0.5 * f]) }
  vibra(d, dt) {
    const Q = this.tremito, colpo = (f, l, ms, g) => Q.colpo(f, l, ms, g), T = d.tonfo, ora = performance.now(), [g, p] = neveNelleMani(d, Math.random()); let G = g, P = p
    if (d.caduta && !this.eraGiu) { const k = Math.min(1, 0.35 + (d.caduta.v0 ?? 8) / 16); colpo(k, 0.8 * k, 200 + 260 * k, [k, k]) } else if (T && T !== this.tonfo) { const k = Math.min(1, T.vn / 9), m = T.soffice; colpo((0.35 + 0.65 * k) * (1 - 0.65 * m), 0.25 + 0.4 * m * k, 110 + 60 * k + 420 * m * Math.min(1, T.fondo), [0.6 * k, 0.6 * k]) } // in pista secco e corto, nella farina sordo e lungo
    else if (!d.aria && !T && this.vola > 0.3) colpo(Math.min(1, 0.25 + this.vola * 0.5), 0.3, 160)
    if (d.caduta && d.v > 1.5) { const k = Math.min(1, d.v / 12); G = Math.max(G, 0.3 * k * Math.random()); P = Math.max(P, 0.22 * k) } // si ruzzola
    if (d.perde > 0.3 && !d.aria && !d.caduta) { const k = Math.min(1, d.perde); G = Math.max(G, 0.25 * k); P = Math.max(P, 0.6 * k); if (this.tipo === 'tocco' && ora > (this.scappa ?? 0)) { this.scappa = ora + 90; colpo(0.3 * k, 0.6 * k, 100) } } // gli sci scappano
    if (d.rombo > 0.08) { G = Math.max(G, Math.min(1, d.rombo) ** 1.5); P = Math.max(P, 0.35 * d.rombo); if (this.tipo === 'tocco' && ora > (this.scappa ?? 0)) { this.scappa = ora + 170; colpo(Math.min(1, d.rombo) ** 1.5, 0, 190) } } // la valanga alle spalle: cresce
    if (this.carica > 0) P = Math.max(P, 0.05 + 0.2 * this.carica ** 2) // le gambe che si caricano
    { const f = d.racchette?.forza ?? 0; if (f > (this.eraF ?? 0) + 0.05) colpo(0.2 + 0.18 * (d.racchette.ritmo ?? 0), 0.4, 70); this.eraF = f } // i puntali che mordono
    Q.continuo(G, P); this.tonfo = T; this.eraGiu = !!d.caduta; this.vola = d.aria || 0
  }

  // ── i menu con le levette e coi tasti: si va al bottone più vicino da quella parte
  bottoniOra() { const s = document.body.dataset.schermo, r = document.getElementById(s === 'sci' ? (document.body.classList.contains('cartina') ? 'telefono' : 'pausa') : s); return [...r?.querySelectorAll('button, summary') ?? []].filter((b) => !b.disabled && b.getClientRects().length && !b.closest('[hidden]')) }
  vai(dx, dy) {
    const B = this.bottoniOra(), a = document.activeElement; if (!B.length) return
    if (!B.includes(a)) return (B.find((b) => b.classList.contains('grande') || b.ariaChecked === 'true') ?? B[0]).focus({ focusVisible: true })
    const c = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, [x, y] = c(a); let meglio = null, voto = 1e9
    for (const b of B) { if (b === a) continue; const [u, v] = c(b), p = (u - x) * dx + (v - y) * dy, l = Math.abs((u - x) * dy) + Math.abs((v - y) * dx); if (p < 6) continue; const q = p + l * 2.2; if (q < voto) { voto = q; meglio = b } }
    if (meglio) { meglio.focus({ focusVisible: true }); meglio.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }
  }
  menuPad(dt, p) {
    if (!p || (this.tipo !== 'xbox' && this.tipo !== 'ps')) return
    const [x, y] = [(this.giu.has('si') ? 1 : 0) - (this.giu.has('no') ? 1 : 0) || (Math.abs(p.axes[0]) > 0.6 ? Math.sign(p.axes[0]) : 0), (this.giu.has('giu') ? 1 : 0) - (this.giu.has('su') ? 1 : 0) || (Math.abs(p.axes[1]) > 0.6 ? Math.sign(p.axes[1]) : 0)], k = `${x},${y}`
    if (k !== this.dove) { this.dove = k; this.ripeti = 0.36; if (x || y) this.vai(y ? 0 : x, y) } else if ((x || y) && (this.ripeti -= dt) < 0) { this.ripeti = 0.13; this.vai(y ? 0 : x, y) }
    if (this.premuti.has('salto')) { const a = document.activeElement; if (this.bottoniOra().includes(a)) a.click(); else this.vai(0, 1) } else if (this.premuti.has('usa')) this.che('indietro'); else if (this.premuti.has('pausa')) this.che('pausa'); else if (this.premuti.has('mappa')) this.che('mappa'); else if (this.premuti.has('parla') || this.premuti.has('rifai')) this.che('rifai')
  }
  menuTasto(e, k) {
    if (FRECCE[k]) { e.preventDefault(); const [x, y] = FRECCE[k]; this.vai(x, -y) } else if (k === 'Escape' || k === 'KeyP') this.che(document.body.dataset.schermo === 'sci' ? 'pausa' : 'indietro'); else if (k === 'KeyM') this.che('mappa'); else if (k === 'Tab' || k === 'Space' || k === 'Enter') { if (k !== 'Tab' && !this.bottoniOra().includes(document.activeElement)) { e.preventDefault(); this.vai(0, 1) } }
  }
}
