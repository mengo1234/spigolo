// Fare la spesa nel negozio di sci. A piedi si entra dalla porta e si cammina fra gli scaffali: davanti a un pezzo compare «Guarda», e si apre il suo
// cartellino. Con gli sci ai piedi ci si ferma sul cerchio davanti alla porta e si guarda dallo stesso posto. Ogni pezzo scelto esce dallo scaffale.
// Si compra con le monete del gioco e quello che compri lo hai subito addosso. Destra e sinistra: un altro pezzo. Avanti e indietro: un altro
// reparto. «Prendo» compra, «usa» esce. Prezzi, gradi e capi sono quelli dell'armadio (progressi.js): qui si guarda e si paga.
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { DENTRO } from './lumi.js'
import { tacche } from './carattere.js'
import { limita } from './corpo.js'
import { Scelta, togliBollini, rimettiBollini } from './scelta-corpo.js'
import { NOME_CASA, POSTO, STANZA, DENTRO_NEGOZIO } from './negozio-misure.js'
import { REPARTI } from './negozio-reparti.js'
import { NEGOZIO } from './negozio-merce.js'
import { scatoleNegozio } from './negozio-urti.js'

const ico = (n) => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`, NOMI = { lamina: 'Tenuta di lamina', galla: 'Galleggia in fresca', curva: 'Curva stretta', peso: 'Peso', rigido: 'Rigidità' }
const STILE = `#negozio{position:fixed;inset:0;z-index:6;pointer-events:none;visibility:hidden;opacity:0;transition:opacity .25s,visibility 0s .25s;color:#fff;font-family:var(--t)}#negozio.su{opacity:1;visibility:visible;transition:opacity .35s}
#negozio .rep{position:absolute;left:calc(12px + var(--sx));right:calc(84px + var(--dx));top:calc(12px + var(--su));display:flex;flex-wrap:wrap;gap:8px}#negozio button{pointer-events:auto;font:inherit;color:inherit;cursor:pointer}
#negozio .rep button{min-height:48px;padding:4px 16px 6px;border-radius:24px;border:2px solid rgba(255,255,255,.55);background:var(--lastra);font-weight:700;font-size:20px;line-height:1}#negozio .rep button[aria-pressed=true]{background:#fff;color:#173a78;border-color:#fff}
#negozio .via{position:absolute;right:calc(12px + var(--dx));top:calc(12px + var(--su));width:60px;height:60px;padding:0;border-radius:50%;border:3px solid rgba(255,255,255,.9);background:var(--lastra);box-shadow:var(--rilievo);font-size:34px;font-weight:700;line-height:1}
#negozio .cart{position:absolute;right:calc(18px + var(--dx));bottom:calc(18px + var(--giu));width:min(360px,calc(100vw - 36px));box-sizing:border-box;padding:18px 18px 16px;border-radius:26px;background:var(--lastra);box-shadow:var(--rilievo);border:2px solid rgba(255,255,255,.35)}
#negozio .cart small{display:flex;justify-content:space-between;align-items:center;font-size:18px;font-weight:600;opacity:.92}#negozio .cart small span{display:flex;align-items:center;gap:5px}#negozio .cart b{display:block;font-size:38px;line-height:1.05;margin:2px 0 8px}
#negozio ul{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:5px}#negozio li{display:grid;grid-template-columns:1fr auto;align-items:center;font-size:18px;gap:10px}#negozio li i{display:flex;gap:4px}#negozio li u{width:17px;height:9px;border-radius:3px;background:rgba(255,255,255,.25)}#negozio li u.s{background:var(--oro)}
#negozio .fai{display:grid;grid-template-columns:62px 1fr 62px;gap:8px}#negozio .fai button{min-height:62px;border-radius:20px;border:2px solid rgba(255,255,255,.75);background:rgba(255,255,255,.12);font-size:32px;font-weight:700;line-height:1}
#negozio .si{--k:0;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:8px;font-size:26px!important}#negozio .si.costa{background:#1c8a4a;border-color:#fff}#negozio .si.caro,#negozio .si.chiuso{background:#8e2720;border-color:rgba(255,255,255,.6)}#negozio .si::after{content:"";position:absolute;inset:0;background:rgba(255,198,43,.7);transform:scaleX(var(--k));transform-origin:0 0;mix-blend-mode:multiply}#negozio .ico{width:1em;height:1em}
#negozio .si.no{animation:noNeg .34s}@keyframes noNeg{25%{transform:translateX(-9px)}75%{transform:translateX(9px)}}#negozio.guarda .cart,#negozio.guarda .rep{visibility:hidden}
body.inNegozio #sci>:is(.peso,.piega,#nomePista,#minimappa,#menu,.chiudi,.punteggio,#compito,#trickOra),body.inNegozio :is(.dati,#specchio,#piegaOra,.pillole,.vita){visibility:hidden!important}body.inNegozio #leve .bottoni,body.inNegozio #leve .leva:not(.su){display:none}
@media (orientation:portrait){#negozio .cart{left:18px;right:18px;width:auto}#negozio .rep button{font-size:18px;padding:4px 12px 6px}}`

const FIGURE = { sci: 'attacchi', tavola: 'tavola', scarponi: 'scarpone', morbidi: 'scarpone' }
const V = new THREE.Vector3(), GIRO = new THREE.Vector3(), M = new THREE.Matrix4(), SU = new THREE.Vector3(0, 1, 0)
/** Dal sistema del negozio al mondo, coi soli dati del rifugio: la casa può non essere ancora costruita. */
export function nelMondo(r, x, y, z, v = new THREE.Vector3()) {
  const u = POSTO.x + x * Math.cos(POSTO.giro) + z * Math.sin(POSTO.giro), w = POSTO.z - x * Math.sin(POSTO.giro) + z * Math.cos(POSTO.giro), c = Math.cos(r.rot), s = Math.sin(r.rot); return v.set(r.p[0] + u * c + w * s, POSTO.y + y, r.p[1] - u * s + w * c)
}
/** Dal mondo al sistema del negozio: { x, z, giro }, con `giro` da che parte guarda (0: verso la strada). */
export function nelNegozio(r, X, Z, rotta = 0, o = {}) {
  const c = Math.cos(r.rot), s = Math.sin(r.rot), a = X - r.p[0], b = Z - r.p[1], u = a * c - b * s - POSTO.x, w = a * s + b * c - POSTO.z, C = Math.cos(POSTO.giro), S = Math.sin(POSTO.giro); o.x = u * C - w * S; o.z = u * S + w * C; o.giro = Math.PI - rotta - r.rot - POSTO.giro; return o
}
function segnale() {
  const G = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 }), a = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.9, 48).rotateX(-Math.PI / 2), m); a.renderOrder = 2; G.add(a)
  const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.fillStyle = '#173a78'; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.lineCap = x.lineJoin = 'round'
  x.strokeStyle = '#fff'; x.lineWidth = 9; for (const u of [50, 70]) { x.beginPath(); x.moveTo(u, 98); x.lineTo(u, 44); x.quadraticCurveTo(u, 28, u + 8, 25); x.stroke() } x.strokeStyle = '#ffd23f'; x.lineWidth = 6; x.beginPath(); x.moveTo(42, 72); x.lineTo(78, 72); x.stroke() // un paio di sci
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); G.add(s); G.userData = { a, s, m }; G.visible = false; return G
}

/** Dove una camera ad altezza d'uomo non entra in un mobile. */
const PIENI = scatoleNegozio().filter((b) => b[1] + b[4] / 2 > 1.1 && b[4] > 0.5), libero = (x, z) => Math.abs(x) < STANZA.W - 0.15 && z < -0.3 && z > -STANZA.D + 0.15 && !PIENI.some((b) => Math.abs(x - b[0]) < b[3] / 2 + 0.12 && Math.abs(z - b[2]) < b[5] / 2 + 0.12)

export class Negozio {
  constructor({ mondo, scena }) {
    Object.assign(this, { mondo, scena, attiva: false, t: 0, dopo: 0, r: 0, i: 0, scelta: new Scelta(), rifugio: mondo.M.rifugi.find((q) => q.n === NOME_CASA || q.nome === NOME_CASA) })
    if (this.rifugio) { this.porta = nelMondo(this.rifugio, 0, 0, 2.35); this.segno = segnale(); mondo.scena.add(this.segno) }
    document.head.append(Object.assign(document.createElement('style'), { textContent: STILE })); this.nero = document.getElementById('nero')
    const B = this.box = Object.assign(document.createElement('div'), { id: 'negozio' }); B.innerHTML = `<div class="rep" role="group" aria-label="Reparti"></div><button class="via" aria-label="Esci dal negozio">×</button><div class="cart" aria-live="polite"><small><span class="dove"></span><span class="soldi"></span></small><b></b><ul></ul><div class="fai"><button class="prima" aria-label="Quello prima">‹</button><button class="si"></button><button class="poi" aria-label="Quello dopo">›</button></div></div>`
    document.body.append(B); const Q = (s) => B.querySelector(s); this.el = { rep: Q('.rep'), dove: Q('.dove'), soldi: Q('.soldi'), nome: Q('.cart b'), ul: Q('ul'), si: Q('.si') }
    this.el.rep.append(...REPARTI.map((r, k) => { const b = document.createElement('button'); b.textContent = r.nome; b.onclick = (e) => { e.stopPropagation(); this.reparto(k) }; return b }))
    Q('.via').onclick = (e) => { e.stopPropagation(); this.esci() }; Q('.prima').onclick = (e) => { e.stopPropagation(); this.altro(-1) }; Q('.poi').onclick = (e) => { e.stopPropagation(); this.altro(1) }; this.el.si.onclick = (e) => { e.stopPropagation(); this.prendi() }
    vivo.su('comando', (c) => this.comando(c)); vivo.su('sfrattato', ({ nome }) => { if (nome === 'negozio') this.sgombra() })
  }
  /** Chi cammina: dentro si accendono le lampade, il commesso saluta, e ogni scaffale offre il pezzo che si ha davanti. Torna vero se si è a piedi. */
  cammina(dt, S, A) {
    const P = S.d.piedi, I = this.qui = nelNegozio(this.rifugio, S.d.x, S.d.z, S.d.rotta, this.qui), dentro = !!P && Math.abs(I.x) < STANZA.W && I.z < -0.1 && I.z > -STANZA.D
    if (P && this.offreA !== P) { this.offreA = P; P.offri((x, z) => this.davanti(x, z)) }
    this.luce = limita((this.luce ?? 0) + (dentro ? dt : -dt) / 0.5, 0, 1); DENTRO.k = this.luce; if (dentro) { this.S = S; this.A = A } else if (I.z > 6 || !P) this.salutato = false
    if (dentro && !this.salutato && I.z < -0.8) { this.salutato = true; A.voce.di('Griaß di! Guarda pure con calma', { ambiente: 'rifugio' }) } this.aPiedi = dentro; DENTRO_NEGOZIO.io = dentro ? I : null; return !!P
  }
  /** Il pezzo più vicino fra quelli che si hanno davanti. */
  davanti(x, z) {
    if (!this.aPiedi || this.attiva || !this.aperto || !this.A?.negozio) return null; const I = this.qui, vx = Math.sin(I.giro), vz = Math.cos(I.giro); let meglio = null, voto = 1.9
    for (const [r, R] of REPARTI.entries()) for (const [i, c] of R.capi.entries()) { const a = c.p[0] - I.x, b = c.p[2] - I.z, l = Math.hypot(a, b); if (l > 1.75 || a * Math.sin(c.giro) + b * Math.cos(c.giro) > -0.15) continue; const v = l + 0.8 * (1 - (a * vx + b * vz) / (l || 1)); if (v < voto) { voto = v; meglio = [r, i, c] } }
    if (!meglio) return null; const [r, i] = meglio; return { x, z, r: 2, nome: 'Guarda', figura: FIGURE[REPARTI[r].fila] ?? 'moneta', fai: () => this.guarda(r, i) }
  }
  /** A piedi, davanti a uno scaffale: si apre il cartellino di quel pezzo, senza spostarsi. */
  guarda(r, i) {
    if (this.attiva || !vivo.occupa('negozio', 2)) return false; const { S, scena } = this; Object.assign(this, { attiva: true, piedi: true, fase: 'menu', t: 0, k: 1, r, i }); S.d.v = 0
    this.cartelli = togliBollini(this.mondo.scena); scena.salta = true; document.body.classList.add('inNegozio'); this.box.classList.add('su'); this.scelta.azzera(); this.lista(); vivo.manda('negozio', { dentro: true }); return true
  }
  get capo() { const r = REPARTI[this.r]; return r.capi[this.i] }
  get aperto() { return !!(this.rifugio && NEGOZIO.merce?.pezzi.size) }

  /** Mentre si gira per il mondo: il cerchio davanti alla porta, e chi ci si ferma entra. Torna vero se si sta entrando. */
  fuori(dt, S, A, { segno = true } = {}) {
    if (!this.porta) return false; const d = S.d, D = Math.hypot(this.porta.x - d.x, this.porta.z - d.z), G = this.segno; this.t += dt; this.dopo = Math.max(0, this.dopo - dt); if (this.lasciato && D > 5) this.lasciato = false
    const aPiedi = this.cammina(dt, S, A); G.visible = segno && D < 90 && D > (aPiedi ? 6 : 0.8) && !this.aPiedi; if (G.visible) { const U = G.userData, q = 0.5 + 0.5 * Math.sin(this.t * 3.2); G.position.set(this.porta.x, this.mondo.altezza(this.porta.x, this.porta.z) + 0.05, this.porta.z); U.a.scale.setScalar(1 + 0.06 * q); U.m.opacity = 0.5 + 0.35 * q; const g = Math.max(0.5, D * 0.036); U.s.scale.set(g, g, 1); U.s.position.set(0, 2.25 + D * 0.02, 0); U.s.material.opacity = limita((D - 3) / 5, 0, 1) }
    if (aPiedi || D > 1.25 || d.v > 2.2 || this.lasciato || this.dopo || !this.aperto || !A.negozio) return false
    const va = () => { if (!this.attiva) this.entra(S, A) }; if (!S.giro.stacco && !S.giro.staccati(1, va)) va(); return true
  }
  entra(S, A) {
    if (this.attiva || !vivo.occupa('negozio', 2)) return false
    Object.assign(this, { attiva: true, piedi: false, S, A, fase: 'entra', t: 0, k: 0 }); this.nero ??= document.getElementById('nero'); this.nero.classList.add('su'); S.d.caduta = S.d.trick = null; S.d.v = 0; return true
  }
  /** Nel buio: si passa la porta. */
  dentro() {
    const { S, scena, rifugio } = this, d = S.d, q = nelMondo(rifugio, 0.1, 0.02, -1.7, V); this.era = [d.x, d.z, d.rotta]; const y = this.pavimento = this.suolo(); S.giro.vai(q.x, q.z, rifugio.rot + POSTO.giro); d.v = 0; d.spigolo = 0; d.immune = 2; d.affondo = this.mondo.altezza(d.x, d.z) - y
    this.cartelli = togliBollini(this.mondo.scena); this.k = DENTRO.k = 1; scena.salta = true; scena.trAp?.azzera(); document.body.classList.add('inNegozio'); this.scelta.azzera(); this.lista(); vivo.manda('negozio', { dentro: true })
  }
  /** Il pavimento, dalla casa vera. */
  suolo() { const G = NEGOZIO.merce?.G; if (!G) return this.mondo.altezza(this.porta.x, this.porta.z); G.updateWorldMatrix(true, false); return V.clone().setFromMatrixPosition(G.matrixWorld).y + STANZA.piano }
  lista() { this.pronti = this.A.negozio.capi(REPARTI[this.r].fila); this.i = limita(this.i, 0, REPARTI[this.r].capi.length - 1); this.scrivi() }
  scrivi() {
    const r = REPARTI[this.r], q = this.pronti.find((c) => c.id === this.capo.id), E = this.el, T = ['sci', 'tavola', 'scarponi', 'morbidi'].includes(r.fila) ? tacche(q.id) : null
    ;[...E.rep.children].forEach((b, k) => b.setAttribute('aria-pressed', k === this.r)); E.dove.textContent = `${r.nome} ${this.i + 1} di ${r.capi.length}`; E.soldi.innerHTML = `${ico('moneta')}${this.A.negozio.monete()}`; E.nome.textContent = q.nome
    E.ul.hidden = !T; if (T) E.ul.innerHTML = Object.entries(T).map(([k, n]) => `<li aria-label="${NOMI[k]}: ${n} su 5">${NOMI[k]}<i>${'<u class="s"></u>'.repeat(n)}${'<u></u>'.repeat(5 - n)}</i></li>`).join('')
    const stato = q.addosso ? 'mio' : q.mio ? 'metti' : q.chiuso ? 'chiuso' : q.caro ? 'caro' : 'costa'; E.si.className = `si ${stato}`; E.si.innerHTML = { mio: 'Ce l’hai addosso', metti: 'Metti', chiuso: `Serve il grado ${q.da + 1}`, caro: `${ico('moneta')}${q.costa}`, costa: `Compra ${ico('moneta')}${q.costa}` }[stato]; this.q = q
  }
  suona(f, n = 0.06) { this.A.suono.nota(f, 0.06, n) }
  altro(v) { if (this.fase !== 'menu') return; const n = REPARTI[this.r].capi.length; this.i += v; if (this.i >= n) { this.i = 0; return this.reparto(this.r + 1) } if (this.i < 0) { this.reparto(this.r - 1); this.i = REPARTI[this.r].capi.length - 1; return this.scrivi() } this.suona(620); this.scrivi() }
  reparto(k) { if (this.fase !== 'menu') return; this.r = (k + REPARTI.length) % REPARTI.length; this.i = 0; this.suona(520); this.lista() }
  prendi() {
    if (this.fase !== 'menu') return; const q = this.q, e = q.addosso ? 'guarda' : this.A.negozio.prendi(REPARTI[this.r].fila, q.id)
    if (e === 'caro' || e === 'chiuso') { const b = this.el.si; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); this.suona(180, 0.14); if (this.detto !== e) { this.detto = e; this.A.voce.di(e === 'caro' ? 'Le monete non bastano' : 'Questo si vende a chi ha più esperienza', { forza: true, ambiente: 'rifugio' }) } return }
    if (e === 'comprato') { [784, 1046, 1318].forEach((f, i) => this.A.suono.nota(f, 0.16, 0.08, i * 0.07)); vivo.manda('acquisto', { id: q.id, prezzo: q.costa }); this.A.voce.di(['Ottima scelta. Ti sta benissimo', 'Eccolo, è tuo. Buone discese', 'Bella presa, vedrai in pista'][this.i % 3], { forza: true, ambiente: 'rifugio' }) } else this.suona(784)
    this.fase = 'guarda'; this.t = 0; this.box.classList.add('guarda'); this.scena.salta = true
  }
  esci() { if (!this.attiva || this.fase === 'esce') return; if (this.piedi) { this.scena.salta = true; vivo.manda('negozio', { dentro: false }); return this.sgombra() } this.fase = 'esce'; this.t = 0; this.box.classList.remove('su'); this.nero.classList.add('su') }
  sgombra() {
    if (!this.attiva) return; this.attiva = false; this.k = 0; if (!this.piedi) DENTRO.k = this.luce = 0; this.fase = null; this.scelta.azzera(); this.box.className = ''; this.nero.classList.remove('su'); document.body.classList.remove('inNegozio'); this.cartelli = rimettiBollini(this.cartelli); NEGOZIO.merce?.mostra(null, null, 1); this.scena.tu.gruppo.visible = true; if (!this.piedi) { this.dopo = 3; this.lasciato = true } this.piedi = false; vivo.lascia('negozio')
  }
  /** Di nuovo in strada, girati verso il piazzale. */
  strada() { const { S, scena, rifugio } = this, d = S.d, q = nelMondo(rifugio, 0, 0, 2.6, V); S.giro.vai(q.x, q.z, rifugio.rot + POSTO.giro + Math.PI); d.v = 0; d.affondo = 0; d.immune = 3; if (!this.mondo.pedone?.esce()) S.giro.staccati(-1, () => {}); scena.salta = true; scena.trAp?.azzera(); vivo.manda('negozio', { dentro: false }); this.sgombra() }

  comando({ che, giu }) {
    if (!this.attiva || !giu || this.fase !== 'menu') return; const ora = performance.now(); if (che === this.ultimo && ora - this.quando < 160) return; this.ultimo = che; this.quando = ora
    if (che === 'no') this.altro(1); else if (che === 'si') this.prendi(); else if (che === 'usa') this.esci()
  }
  /** Le levette: di lato si cambia pezzo, avanti e indietro si cambia reparto; tenendole si continua. */
  leva(m, dt) {
    const x = m.sterzo ?? 0, y = (m.basso ?? 0) > 0.6 ? 1 : (m.largo ?? 1) > 1.35 ? -1 : 0, v = Math.abs(x) > 0.55 ? Math.sign(x) : y * 2; if (v !== this.versoL) { this.versoL = v; this.ripeti = 0.42 } else if (!v || (this.ripeti -= dt) > 0) return; else this.ripeti = 0.22
    if (Math.abs(v) === 1) this.altro(v); else if (v) this.reparto(this.r + v / 2)
  }
  passo(dt, m) {
    this.t += dt; const d = this.S.d, t = this.t; d.trattieni = true; d.v = 0; if (this.k && !this.piedi) d.affondo = this.mondo.altezza(d.x, d.z) - this.pavimento
    const L = NEGOZIO.merce; if (!L) return this.sgombra(); L.mostra(this.k && this.fase !== 'esce' ? REPARTI[this.r].fila : null, this.capo.id, dt, this.fase === 'guarda' ? 0 : 1)
    if (this.fase === 'entra') { if (t > 0.34 && !this.k) this.dentro(); if (t > 0.6 && this.k) { this.fase = 'menu'; this.nero.classList.remove('su'); this.box.classList.add('su'); this.A.voce.di('Griaß di! Guarda pure con calma', { forza: true, ambiente: 'rifugio' }) } }
    else if (this.fase === 'menu') { if (m?.leva) this.leva(m, dt); const q = this.scelta.passo(m, dt); this.el.si.style.setProperty('--k', q.verso > 0 ? q.k.toFixed(2) : 0) }
    else if (this.fase === 'guarda' && t > 2.6) { this.fase = 'menu'; this.box.classList.remove('guarda'); this.scena.salta = true; this.lista() }
    else if (this.fase === 'esce' && t > 0.42) this.strada()
  }
  /** L'inquadratura: davanti al pezzo scelto, a una distanza che lo contiene; dopo la compera, tu col pezzo addosso. */
  ripresa(pos, mira) {
    if (!this.k) return false; const tu = this.scena.tu, G = NEGOZIO.merce?.G; if (!G) return false; const alto = this.scena.verticale, tan = Math.tan(this.scena.c.fov * Math.PI / 360), r = REPARTI[this.r], T = this.scena.t, metti = (v, x, y, z) => v.set(x, y, z).applyMatrix4(G.matrixWorld)
    tu.gruppo.visible = this.fase === 'guarda'
    if (this.fase === 'guarda') { // sta girato verso il fondo del negozio: la camera gli va davanti, all'altezza di quello che ha comprato
      const [h, D] = { testa: [1.58, alto ? 1.15 : 1.5], occhiali: [1.58, alto ? 0.95 : 1.28], scarponi: [0.42, 1.5], morbidi: [0.42, 1.5] }[r.fila] ?? [0.95, 2.5], k = alto ? 1.35 : 1, I = this.piedi ? this.qui : { x: 0.1, z: -1.7, giro: Math.PI }; let a = I.giro - 0.5 - this.t * 0.16, R = 0 // la parte dove c'è più posto, se davanti ha uno scaffale
      const spazio = (b) => { for (let q = 0.3; q < D * k; q += 0.15) if (!libero(I.x + Math.sin(b) * q, I.z + Math.cos(b) * q)) return q - 0.2; return D * k }; if (this.piedi) { let m = -1; for (let j = 0; j < 16; j++) { const b = I.giro + j * Math.PI / 8, s = spazio(b) * (1 - 0.02 * Math.min(j, 16 - j)); if (s > m) { m = s; a = b } } a += 0.12 * Math.sin(this.t * 0.6) } R = Math.max(0.6, spazio(a))
      metti(pos, I.x + Math.sin(a) * R, h + 0.12 + R * 0.08, I.z + Math.cos(a) * R); metti(mira, I.x, h, I.z); return true
    }
    const c = this.capo, meta = r.alto / 2 + (r.fila === 'racchette' ? -1.02 : 0), D = Math.min(r.fila === 'sci' ? 2.3 : 3.4, Math.max(0.95, r.alto / (2 * tan * (alto ? 0.56 : 0.74)) + 0.42)), lato = 0.3 + 0.05 * Math.sin(T * 0.3), y = c.p[1] + meta + 0.05, n = [Math.sin(c.giro), Math.cos(c.giro)], q = [n[1], -n[0]]
    const px = limita(c.p[0] + n[0] * D + q[0] * D * lato, -STANZA.W + 0.3, STANZA.W - 0.3), pz = limita(c.p[2] + n[1] * D + q[1] * D * lato, -STANZA.D + 0.3, -0.45), sposta = alto ? 0 : 0.2 * D // il cartellino sta a destra: il pezzo un po' a sinistra
    metti(pos, px, y + 0.1 + 0.07 * D, pz); metti(mira, c.p[0] + n[0] * 0.4 + q[0] * sposta, y - (alto ? 0.12 * D : 0), c.p[2] + n[1] * 0.4 + q[1] * sposta); return true
  }
}
