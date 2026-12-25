// La sosta al rifugio: ti fermi sul cerchio d'ambra, posi gli sci, l'oste ti serve. Le schede si scorrono piegandosi a sinistra («altro»)
// e si prendono piegandosi a destra («prendo»), oppure con i comandi `no`, `si`, `usa` o con un dito. Poi si beve e si mangia per davvero.
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { CIBI, menu, rende } from './dispensa.js'
import { modello, fotografa } from './cibi.js'
import { Corpo3 } from './pose-vita.js'
import { Scelta, togliBollini, rimettiBollini } from './scelta-corpo.js'
import { SuoniGioco } from './suoni-gioco.js'
import { Vassoio, Pila, DURATA } from './lavoretto.js'
import { limita } from './corpo.js'
import { PIANO, DAVANTI } from './oste.js'

const sfuma = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const ICO = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`
export const DISEGNI = {
  forza: ICO('<path d="M13.6 1.6 4.4 13.4h5.8L8.8 22.4l10.200-12.600h-6.200z" fill="currentColor"/>'),
  zaino: ICO('<path d="M8.500 5V4a3.500 3.500 0 0 1 7 0v1a6 6 0 0 1 4 5.600V19a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-8.400A6 6 0 0 1 8.500 5zm2-.4h3V4a1.500 1.500 0 0 0-3 0zM8 13.500v2h8v-2z" fill="currentColor" fill-rule="evenodd"/>'),
  // chi si piega: la freccia dice da che parte
  piega: ICO('<circle cx="15.800" cy="4" r="2.600" fill="currentColor"/><path d="M14.600 7.600 10.800 14l1.400 7.500M11 13.600 7.600 21M13.800 9l4.200 3.400M13.600 9l-5 1.200" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>'),
  esci: ICO('<path d="M4 17.500c5 2.500 9 2.500 16-1M13.500 6.500l-4 4 4.500 3-2 4" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15.500" cy="4" r="2.400" fill="currentColor"/>'),
}
const STILE = `#locanda{position:fixed;inset:0;z-index:6;pointer-events:none;visibility:hidden;opacity:0;transition:opacity .25s,visibility 0s .25s;color:#fff;font-family:var(--t);container-type:size}#locanda.su{opacity:1;visibility:visible;transition:opacity .35s}
#locanda .giostra{position:absolute;left:0;right:0;bottom:calc(112px + var(--giu));height:min(44cqh,360px)}
#locanda .carta{position:absolute;left:50%;bottom:0;width:min(62cqw,270px);height:100%;margin-left:calc(min(62cqw,270px)/-2);display:grid;grid-template-rows:minmax(0,1fr) auto auto;justify-items:center;padding:8px 12px 14px;border-radius:30px;background:linear-gradient(180deg,#fff9ec,#f1dfba);border:4px solid #fff;box-shadow:0 7px 0 #a77f45,0 16px 34px rgba(20,10,0,.45);color:#3b2413;transition:transform .32s cubic-bezier(.2,.9,.25,1.12),opacity .25s,filter .25s;cursor:pointer;pointer-events:auto}
#locanda .carta canvas,#locanda .carta .fig{width:100%;height:100%;min-height:0;object-fit:contain;filter:drop-shadow(0 9px 7px rgba(70,35,0,.35))}#locanda .fig{display:grid;place-items:center}#locanda .fig svg{height:74%;color:#d9560b}
#locanda .carta b{font-size:clamp(23px,7.4cqmin,33px);line-height:1;text-align:center;text-wrap:balance;margin:2px 0 8px}#locanda .carta .r{display:flex;gap:10px;align-items:center;font-weight:700;font-size:clamp(24px,7.4cqmin,34px);line-height:1}#locanda .carta .r>span{display:flex;align-items:center;gap:4px;padding:4px 12px 5px 8px;border-radius:20px;background:#3b2413;color:#fff}
:is(#locanda,#sacca3) .r .ico{width:.95em;height:.95em}:is(#locanda,#sacca3) .r .f{background:#1c8a4a!important}:is(#locanda,#sacca3) .r .f svg{height:.85em}:is(#locanda,#sacca3) .r .f i{font-style:normal;letter-spacing:-.04em}#locanda .caro .r .p{background:#b9261c}#locanda .caro canvas{filter:grayscale(.75) opacity(.75)}
#locanda .casa::before{content:"★";position:absolute;right:-13px;top:-15px;width:52px;height:52px;border-radius:50%;display:grid;place-content:center;font-size:33px;line-height:1;padding-bottom:4px;box-sizing:border-box;color:#fff;background:#e0941a;border:3px solid #fff;box-shadow:0 4px 0 #8f5c08}
#locanda .carta.no{animation:noLoc .34s}@keyframes noLoc{25%{margin-left:calc(min(62cqw,270px)/-2 - 12px)}75%{margin-left:calc(min(62cqw,270px)/-2 + 12px)}}
:is(#locanda,#sacca3) .fai{position:absolute;left:calc(12px + var(--sx));right:calc(12px + var(--dx));bottom:calc(14px + var(--giu));display:flex;gap:10px;justify-content:center}:is(#locanda,#sacca3) .fai button{--k:0;pointer-events:auto;position:relative;overflow:hidden;flex:0 1 210px;min-height:80px;display:flex;align-items:center;justify-content:center;gap:8px;padding:6px 14px 10px;border-radius:26px;border:3px solid #fff;color:#fff;font:700 clamp(25px,7cqmin,36px)/1 var(--t);background:var(--lastra);box-shadow:var(--rilievo)}:is(#locanda,#sacca3) .fai button.si{background:linear-gradient(180deg,#2bbf6a,#0f7d3d)}
:is(#locanda,#sacca3) .fai button::before{content:"";position:absolute;inset:0;background:rgba(255,198,43,.85);transform:scaleX(var(--k));transform-origin:100% 0}:is(#locanda,#sacca3) .fai .si::before{transform-origin:0 0}:is(#locanda,#sacca3) .fai button>*{position:relative}:is(#locanda,#sacca3) .fai svg{width:46px;height:46px;flex:none}:is(#locanda,#sacca3) .fai .no svg{transform:scaleX(-1)}
:is(#locanda,#sacca3) .via{pointer-events:auto;position:absolute;right:calc(12px + var(--dx));top:calc(12px + var(--su));width:60px;height:60px;min-height:0;padding:0;border-radius:50%;border:3px solid rgba(255,255,255,.9);background:var(--lastra);box-shadow:var(--rilievo);color:#fff;display:grid;place-items:center}:is(#locanda,#sacca3) .via svg{width:36px;height:36px}
#locanda.tavola .giostra,#locanda.tavola .fai,#locanda.tavola .via{visibility:hidden}
#locanda .bil{position:absolute;left:50%;bottom:calc(34px + var(--giu));width:min(86cqw,460px);height:44px;margin-left:calc(min(86cqw,460px)/-2);border-radius:26px;border:4px solid #fff;box-shadow:var(--rilievo);background:linear-gradient(90deg,#d3231f,#ffb020 24%,#1fae5b 40%,#1fae5b 60%,#ffb020 76%,#d3231f);display:none}#locanda .bil i{position:absolute;left:50%;top:-13px;width:18px;height:62px;margin-left:-9px;border-radius:10px;background:#fff;border:3px solid var(--notte);box-sizing:border-box}#locanda.lavoro .bil{display:block}
#locanda .gu{display:none;position:absolute;left:50%;bottom:calc(98px + var(--giu));transform:translateX(-50%);gap:40px}#locanda.lavoro .gu{display:flex}#locanda .gu svg{width:min(19cqw,92px);opacity:.3;filter:drop-shadow(0 4px 0 rgba(0,0,0,.4));transition:opacity .15s,color .15s}#locanda .gu svg:first-child{transform:scaleX(-1)}#locanda .gu svg.su{opacity:1;color:var(--oro)}
#nero{position:fixed;inset:0;z-index:5;background:#05070c;opacity:0;pointer-events:none;transition:opacity .32s}#nero.su{opacity:1}
body.inLocanda #sci>:is(.peso,.piega,#nomePista,#minimappa,#menu,.chiudi,.punteggio,#compito,#trickOra),body.inLocanda :is(.dati,#specchio,#piegaOra){visibility:hidden!important}body.inLocanda .pillole :is(.p-tempo,.p-pendio){display:none!important}body.inLocanda #leve .bottoni,body.inLocanda #leve .leva:not(.su){display:none}body.inLocanda.libero .pillole{position:absolute;left:calc(12px + var(--sx));top:calc(12px + var(--su))}
@media (orientation:landscape){#locanda .giostra{bottom:calc(16px + var(--giu));left:50%;height:min(82cqh,390px)}#locanda .carta{width:min(29cqw,300px);margin-left:calc(min(29cqw,300px)/-2);padding:8px 8px 12px}#locanda .carta b{font-size:clamp(15px,2.75cqw,33px)}#locanda .carta .r{font-size:clamp(15px,2.6cqw,32px);gap:clamp(4px,.8cqw,10px)}:is(#locanda,#sacca3) .fai button span{font-size:clamp(17px,2.7cqw,34px)}:is(#locanda,#sacca3) .fai{left:calc(14px + var(--sx));right:auto;width:calc(40% - 14px)}:is(#locanda,#sacca3) .fai button{min-height:70px}:is(#locanda,#sacca3) .fai svg{width:40px;height:40px}#locanda .carta.no{animation:none}}`

/** I gradini di forza che si leggono al volo: uno, due o tre fulmini. */
export const fulmini = (f) => DISEGNI.forza.repeat(f > 0.55 ? 3 : f > 0.22 ? 2 : 1)

export class Locanda {
  constructor({ fiato, zaino, banco, mondo, camera }) {
    Object.assign(this, { fiato, zaino, banco, mondo, attiva: false, corpo: new Corpo3(), scelta: new Scelta(), dopo: 0, camera, k: 0 }); this.mano = new THREE.Group(); this.pezzi = new Map()
    document.head.append(Object.assign(document.createElement('style'), { textContent: STILE })); this.nero = Object.assign(document.createElement('div'), { id: 'nero' })
    const B = (this.box = Object.assign(document.createElement('div'), { id: 'locanda' })); B.innerHTML = `<button class="via" aria-label="Riparti">${DISEGNI.esci}</button><div class="giostra"></div><div class="fai"><button class="no">${DISEGNI.piega}<span>Altro</span></button><button class="si"><span>Prendo</span>${DISEGNI.piega}</button></div><div class="gu">${DISEGNI.piega}${DISEGNI.piega}</div><div class="bil"><i></i></div>`
    document.body.append(this.nero, B); this.giostra = B.querySelector('.giostra'); this.bSi = B.querySelector('.si'); this.bNo = B.querySelector('.fai .no'); this.guide = B.querySelectorAll('.gu svg'); this.ago = B.querySelector('.bil i')
    const tocco = (che) => (e) => { e.stopPropagation(); vivo.manda('comando', { che, giu: true, dx: 0, dy: 0, da: 'dito' }); vivo.manda('comando', { che, giu: false, dx: 0, dy: 0, da: 'dito' }) }
    this.bSi.onclick = tocco('si'); this.bNo.onclick = tocco('no'); B.querySelector('.via').onclick = tocco('usa')
    vivo.su('comando', (c) => this.comando(c)); vivo.su('sfrattato', ({ nome }) => { if (nome === 'rifugio') this.sgombra() })
  }

  /** Si entra. sveglio: ti hanno raccolto nella neve. */
  entra({ S, A, scena, io, posto, sveglio = false }) {
    if (this.attiva || !vivo.occupa('rifugio', 2)) return false
    Object.assign(this, { attiva: true, S, A, scena, io, posto, sveglio, fase: 'entra', t: 0, giro: {}, sentito: {}, servito: 0, prossima: null }); this.gioco ??= new SuoniGioco(A.suono); this.zaino.lascia()
    this.spinta = 0; this.corpo.a = null; this.corpo.nome = null; this.corpo.posa('banco'); this.corpo.vai('banco', 0.01); this.k = 0; this.nero.classList.add('su'); S.d.caduta = null; S.d.trick = null; return true
  }
  metti() { // nel buio: davanti al banco, sci di fianco
    const { S, scena, posto } = this, d = S.d; this.mondo.prepara?.(...posto.tu); this.banco.verifica(posto); S.giro.vai(posto.tu[0], posto.tu[1], posto.rotta); d.v = 0; d.spigolo = 0; d.affondo = this.mondo.altezza(d.x, d.z) - posto.visto; d.immune = 2; scena.salta = true; scena.trAp?.azzera()
    this.cartelli = togliBollini(this.mondo.scena); this.polsi(1.14); this.banco.sposta(posto); this.banco.fai('saluta'); this.k = 1; document.body.classList.add('inLocanda'); this.scelta.azzera()
    vivo.manda('rifugio', { nome: posto.nome, dentro: true })
  }
  /** Da vicino, col gomito piegato, la manica spunterebbe dal manicotto del guanto: qui lo si allarga un poco. */
  polsi(k) { for (const g of this.scena?.tu?.guanti ?? []) g.polso.scale.set(k, k, 1) }
  dici(testo) { this.A.voce.di(testo, { forza: true }) }
  saluto() {
    if (this.sveglio) return this.dici('Ti hanno trovato nella neve. Bevi, che ti scaldi')
    const n = (this.fiato.v.visite = (this.fiato.v.visite ?? 0) + 1), e = this.fiato.energia
    this.dici(e < 0.3 ? 'Madonna, che faccia! Siediti' : ['Griaß di! Cosa ti do?', 'Ciao! Il solito?', 'Servus! Hai fame?'][n % 3])
  }

  // ───────── le schede
  carte(id = null) {
    const M = menu(this.posto.nome, { monete: this.io.monete ?? 0, energia: this.fiato.energia, zaino: this.fiato.v.zaino, giro: this.giro }); this.voci = M; this.i = Math.max(0, id ? M.findIndex((q) => q.id === id) : 0)
    this.giostra.replaceChildren(...M.map((q, i) => {
      const b = document.createElement('div'); b.className = `carta${q.casa ? ' casa' : ''}${q.caro || q.pieno ? ' caro' : ''}`; b.setAttribute('role', 'button'); b.setAttribute('aria-label', `${q.nome}${q.prezzo ? `, ${q.prezzo} monete` : ''}`)
      const foto = CIBI[q.id] || q.id === 'lavoro' ? fotografa(this.scena.r, q.id === 'lavoro' ? 'piatto' : q.id) : null
      if (foto) { const c = document.createElement('canvas'); c.width = c.height = foto.width; const x = c.getContext('2d'); if (q.id === 'lavoro') for (let k = 4; k >= 0; k--) x.drawImage(foto, 24 + 6 * Math.sin(k * 2), 90 - 60 + k * 17, 272, 272); else x.drawImage(foto, 0, 0); b.append(c) } else b.insertAdjacentHTML('beforeend', `<div class="fig">${DISEGNI.esci}</div>`)
      const n = document.createElement('b'); n.textContent = q.nome; b.append(n)
      const f = CIBI[q.id] ? rende(q.id, this.posto.nome) : 0, moneta = '<svg class="ico"><use href="#i-moneta"/></svg>'
      b.insertAdjacentHTML('beforeend', `<div class="r">${q.id === 'esci' ? '' : `<span class="p">${q.id === 'lavoro' ? `+25${moneta}` : q.offerto ? 'Offre la casa' : `${q.prezzo}${moneta}`}</span>`}${f ? `<span class="f">${q.tipo === 'zaino' ? DISEGNI.zaino : ''}${fulmini(f)}</span>` : ''}</div>`)
      b.onclick = (e) => { e.stopPropagation(); if (this.fase !== 'menu') return; if (i === this.i) vivo.manda('comando', { che: 'si', giu: true, dx: 0, dy: 0, da: 'dito' }); else { this.i = i; this.disponi(); this.A.suono.nota(620, 0.06, 0.07) } }; return b
    })); this.disponi()
  }
  disponi() {
    const n = this.voci.length; [...this.giostra.children].forEach((b, i) => { let q = i - this.i; if (q > n / 2) q -= n; if (q < -n / 2) q += n; const l = Math.abs(q); b.style.transform = `translateX(${q * 74}%) scale(${l ? 0.72 : 1})`; b.style.opacity = l > 1 ? 0 : l ? 0.75 : 1; b.style.zIndex = 5 - l; b.style.pointerEvents = l > 1 ? 'none' : 'auto'; b.setAttribute('aria-current', !l) })
    const v = this.voci[this.i]; this.bSi.firstElementChild.textContent = { esci: 'Vado', lavoro: 'Ci sto' }[v.id] ?? 'Prendo'
  }

  /** Le levette nel menu: destra e sinistra scorrono, tenendole si continua. */
  leva(x, dt) {
    const v = Math.abs(x) > 0.55 ? Math.sign(x) : 0; if (v !== this.versoL) { this.versoL = v; this.ripeti = 0.42 } else if (!v || (this.ripeti -= dt) > 0) return; else this.ripeti = 0.2
    if (v) { this.i = (this.i + v + this.voci.length) % this.voci.length; this.disponi(); this.A.suono.nota(620, 0.06, 0.07) }
  }
  comando({ che, giu, dx = 0, da }) {
    if (!this.attiva) return
    if (this.fase === 'lavoro') { if (da === 'corpo' || da === 'leva') return; if (che === 'si') this.spinta = giu ? 1 : 0; else if (che === 'no') this.spinta = giu ? -1 : 0; else if (che === 'mira') this.spinta = giu === false ? 0 : limita(dx, -1, 1); return }
    if (!giu || this.fase !== 'menu') return
    const ora = performance.now(); if (che === this.ultimo && ora - this.quando < 160) return; this.ultimo = che; this.quando = ora
    if (che === 'no') { this.i = (this.i + 1) % this.voci.length; this.disponi(); this.A.suono.nota(620, 0.06, 0.07) } else if (che === 'si') this.prendi(this.voci[this.i]); else if (che === 'usa') this.esci()
  }
  prendi(v) {
    if (v.id === 'esci') return this.esci(); if (v.id === 'lavoro') return this.lavora()
    if (v.caro || v.pieno) { const b = this.giostra.children[this.i]; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); this.A.suono.nota(180, 0.18, 0.14); if (!this.sentito[v.pieno ? 'p' : 'c']) { this.sentito[v.pieno ? 'p' : 'c'] = 1; this.dici(v.pieno ? 'Lo zaino è pieno' : (this.io.monete ?? 0) < 14 ? 'Non ti bastano. Mi aiuti coi piatti?' : 'Non ti bastano le monete') } return }
    if (v.offerto) this.giro.offerto = true; if (v.prezzo) this.A.moneta(-v.prezzo); this.giro.preso = true; vivo.manda('acquisto', { id: v.id, prezzo: v.prezzo })
    this.gioco.cubo(); this.id = v.id; this.t = 0; this.colpi = 0; this.box.classList.add('tavola')
    const p = this.pezzo(v.id); this.banco.G.add(p); p.scale.setScalar(1); this.fase = 'serve'; this.corpo.vai('banco', 0.3); this.attesa = this.banco.oste.servi(p, v.id, v.tipo); if (v.tipo === 'zaino') this.fiato.metti(v.id)
  }
  /** L'oste prepara; quando ha finito tocca a te. */
  serve(t) {
    if (CIBI[this.id].tipo === 'bere' && this.colpi < 1 && t > 1.22) { this.colpi = 1; this.gioco.soffio(1400, 520, 0.55, 0.09, { q: 3 }) } if (t < this.attesa) return
    const p = this.pezzo(this.id); this.banco.oste.lascia(); this.banco.fai('aspetta'); p.visible = true; this.t = CIBI[this.id].tipo === 'zaino' ? 0.3 : 0.5; this.colpi = 0; this.fase = CIBI[this.id].tipo === 'zaino' ? 'riempie' : 'tavola'
    if (this.fase === 'tavola') { p.position.set(DAVANTI[0], PIANO, DAVANTI[1] + (CIBI[this.id].tipo === 'mangia' ? 0.03 : 0)); p.children[0].scale.y = 1 }
  }
  pezzo(id) { let m = this.pezzi.get(id); if (!m) this.pezzi.set(id, (m = modello(id))); return m }

  lavora() { this.giro.lavorato = true; this.fase = 'lavoro'; this.t = 0; this.spinta = 0; this.V = new Vassoio(); this.pila = new Pila(); this.corpo.nascondi(); this.corpo.vai('vassoio', 0.5); this.box.classList.add('tavola', 'lavoro'); this.dici('Tienili dritti!'); this.giraCam = 0 }

  esci() { this.fase = 'esce'; this.t = 0; this.box.classList.remove('su'); this.nero.classList.add('su'); this.dici(['Buona discesa!', 'Torna presto!', 'Occhio alle curve!'][Math.floor(Math.random() * 3)]); this.banco.fai('saluta') }
  /** Fuori: sci ai piedi, girati verso la pista. */
  fuori() {
    const { S, scena, posto, mondo } = this, d = S.d, P = {}, s0 = Math.sin(posto.rot), c0 = Math.cos(posto.rot), X = posto.x + s0 * 2.4, Z = posto.z + c0 * 2.4, h0 = mondo.altezza(X, Z), dentro = (x, z) => { const u = (x - posto.x) * c0 - (z - posto.z) * s0, v = (x - posto.x) * s0 + (z - posto.z) * c0; return Math.abs(u) < 2.7 && v > -2.4 && v < 1.6 }
    let r = posto.rot, m = -1e9; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, dx = Math.sin(a), dz = -Math.cos(a), x = X + dx * 9, z = Z + dz * 9; let q = mondo.piste.vicina(x, z, P).margine * 0.55 + (h0 - mondo.altezza(x, z)) * 1.2; for (const k of [3, 6, 9]) if (mondo.urto(X + dx * k, Z + dz * k) || dentro(X + dx * k, Z + dz * k)) q -= 60; for (const k of [2.5, 4.9]) if (dentro(X - dx * k, Z - dz * k) || mondo.urto(X - dx * k, Z - dz * k)) q -= 18; if (q > m) { m = q; r = a } }
    S.giro.vai(X, Z, r); d.v = 3.2; d.immune = 3; d.affondo = 0; scena.salta = true; scena.trAp?.azzera(); this.dopo = 14; this.lasciato = posto; vivo.manda('rifugio', { nome: posto.nome, dentro: false }); this.sgombra()
  }
  /** Tutto com'era, da qualunque punto della scena. */
  sgombra() {
    if (!this.attiva) return; this.attiva = false; this.cartelli = rimettiBollini(this.cartelli); this.polsi(1); this.fase = null; this.k = 0; this.scelta.azzera(); this.box.className = ''; this.nero.classList.remove('su'); document.body.classList.remove('inLocanda'); this.banco.oste.lascia(); this.pila?.togli(); this.pila = null; this.mano.removeFromParent(); for (const m of this.pezzi.values()) m.removeFromParent(); this.giostra.replaceChildren(); this.banco.fai('calmo'); vivo.lascia('rifugio')
  }

  passo(dt, m) {
    this.t += dt; const { S, posto, corpo } = this, d = S.d, t = this.t; d.trattieni = true; corpo.passo(dt)
    if (this.fase !== 'entra' && this.fase !== 'esce' && Math.hypot(d.x - posto.tu[0], d.z - posto.tu[1]) > 6) return this.sgombra() // portato via dalla cartina
    this.pila?.passo(dt, this.mondo.altezza.bind(this.mondo), this.V?.a ?? 0)
    if (this.fase === 'entra') { if (t > 0.34 && !this.k) this.metti(); if (t > 0.5) this.nero.classList.remove('su'); if (t > 0.7 && !this.sentito.s) { this.sentito.s = 1; this.saluto() } if (t > 1.35) this.apri() }
    else if (this.fase === 'menu') { if (m?.leva) this.leva(m.sterzo ?? 0, dt); const q = this.scelta.passo(m, dt); this.bSi.style.setProperty('--k', q.verso > 0 ? q.k.toFixed(2) : 0); this.bNo.style.setProperty('--k', q.verso < 0 ? q.k.toFixed(2) : 0) }
    else if (this.fase === 'serve') this.serve(t)
    else if (this.fase === 'tavola') this.tavola(t)
    else if (this.fase === 'riempie') this.riempie(t)
    else if (this.fase === 'lavoro') this.vassoio(dt, m)
    else if (this.fase === 'esce' && t > 0.42) this.fuori()
  }
  apri(id) { this.fase = 'menu'; this.box.classList.remove('tavola', 'lavoro'); this.box.classList.add('su'); this.carte(id); this.scelta.azzera(); this.banco.fai('aspetta') }

  /** Bere e mangiare: il bicchiere va dal banco alla mano, in alto per il brindisi, alla bocca; il piatto resta e si svuota. */
  tavola(t) {
    const C = CIBI[this.id], beve = C.tipo === 'bere', p = this.pezzo(this.id), u = t - 1.15, D = C.secondi, una = (n, q, f) => { if (t >= q && this.colpi < n) { this.colpi = n; f() } }
    una(1, 0.55, () => { corpoVai(this, beve ? 'prende' : 'raccoglie', 0.42); this.gioco.graffio?.() }); una(2, 0.75, () => this.dici(C.detto))
    if (beve) {
      una(3, 0.98, () => { this.prendiInMano(p, 0.9); corpoVai(this, 'brinda', 0.5); this.banco.oste.brinda((v) => this.banco.G.worldToLocal(p.children[0].localToWorld(v.set(0, 0.07, 0)))) }); una(4, 1.55, () => { [1568, 2093].forEach((f, i) => this.A.suono.nota(f, 0.5, 0.05, i * 0.03)) })
      una(5, 1.75, () => corpoVai(this, 'beve', 0.42)); una(6, 2.15, () => this.gioco.sorso()); if (D > 3) { una(7, 3, () => corpoVai(this, 'brinda', 0.35)); una(8, 3.45, () => corpoVai(this, 'beve', 0.35)); una(9, 3.8, () => this.gioco.sorso()) }
      const giu = sfuma(2.1, D + 0.6, t); p.children[0].scale.y = C === CIBI.brule || C === CIBI.cioccolata || C === CIBI.grappa ? 1 : 1 - 0.88 * giu
    } else {
      const forchetta = this.pezzo('boccone'); una(3, 0.98, () => { this.prendiInMano(forchetta) })
      const n = Math.floor(u / 1.1), su = u - n * 1.1 > 0.42; if (u > 0 && t < D + 0.8) { corpoVai(this, su ? 'mangia' : 'raccoglie', 0.34); if (su && this.morsi !== n) { this.morsi = n; this.gioco.soffio(1900, 700, 0.12, 0.13, { q: 2 }) } forchetta.children[0].visible = true }
      if (!this.vuoto && u > D * 0.62) { this.vuoto = this.pezzo({ strudel: 'piatto', canederli: 'ciotola', tagliere: 'asse' }[this.id]); this.banco.G.add(this.vuoto); this.vuoto.position.copy(p.position); this.vuoto.rotation.copy(p.rotation); p.visible = false }
    }
    if (t > D + 1.1) { const id = this.id; this.fiato.consuma(id, posto(this)); vivo.manda('consuma', { id, prezzo: C.prezzo }); this.mano.removeFromParent(); p.scale.setScalar(1); p.children[0].scale.y = 1; p.removeFromParent(); this.vuoto?.removeFromParent(); this.vuoto = null; this.morsi = null; corpoVai(this, 'banco', 0.45); this.gioco.premio(); this.servito++; if (this.fiato.giri > 0.35 && !this.sentito.g) { this.sentito.g = 1; this.dici('Piano, che dopo devi sciare!') } this.apri() }
  }
  prendiInMano(p, alto = 0) { this.mano.clear(); this.mano.add(p); p.scale.setScalar(alto ? 1.12 : 1.5); p.position.set(0, alto ? 0.04 : 0, alto ? 0.012 : 0); p.rotation.set(0, alto ? 0.4 : 0, 0); if (!alto) p.position.z = 0.085; this.scena.tu.gruppo.add(this.mano) }
  /** Quello che compri per strada vola nello zaino. */
  riempie(t) {
    const p = this.pezzo(this.id), k = sfuma(0.35, 1.05, t); p.position.set(0.1 + 0.25 * Math.sin(k * Math.PI), 1.2 + 0.62 * Math.sin(k * Math.PI) + 0.06 * k, 0.07 + 1.02 * k); p.rotation.y = -0.6 + 5 * k; p.scale.setScalar(1 + 0.7 * Math.sin(k * Math.PI))
    if (t > 1.05 && this.colpi < 1) { this.colpi = 1; p.removeFromParent(); this.gioco.neve(); this.A.suono.nota(880, 0.12, 0.08) } if (t > 1.3) this.apri()
  }
  /** Il giro con il vassoio, in tondo davanti al banco. */
  vassoio(dt, m) {
    const { S, V, pila, posto } = this, d = S.d, tu = this.scena.tu, corpo = Math.abs(this.spinta) > 0.02 ? this.spinta : m?.leva ? m.sterzo ?? 0 : limita(Scelta.lato(m) / 17, -1, 1), e = V.passo(dt, corpo), a = V.t / DURATA * Math.PI * 4, r = 0.66 * sfuma(0, 1.2, V.t), c = Math.cos(posto.rot), s = Math.sin(posto.rot)
    const lx = Math.sin(a) * r, lz = 0.86 + (1 - Math.cos(a)) * r; d.x = posto.x + lx * c + lz * s; d.z = posto.z - lx * s + lz * c; d.y = this.mondo.altezza(d.x, d.z); d.affondo = d.y - posto.visto - 0.0; d.rotta = posto.rotta + Math.PI / 2 - a + (1 - sfuma(0, 0.7, V.t)) * -Math.PI / 2
    if (this.scena.trAp) this.scena.trAp.ult = null; if (pila.G.parent !== tu.gruppo) tu.gruppo.add(pila.G)
    this.ago.style.left = `${50 + V.a / 0.4 * 46}%`; this.guide[0].classList.toggle('su', V.a > 0.1); this.guide[1].classList.toggle('su', V.a < -0.1)
    if (e === 'cade') { pila.cade(this.mondo.scena, V.lato, V.interi); this.gioco.crepa(); [2300, 3100, 1800].forEach((f, i) => this.A.suono.nota(f, 0.14, 0.06, i * 0.04)); if (V.interi === 2) this.dici('Ehi, i miei piatti!') }
    if (e === 'fine') { this.A.moneta(V.paga); this.A.avviso(`+${V.paga}`, 'bene', 1500, { figura: 'moneta' }); this.gioco.premio(); this.dici(V.interi > 3 ? 'Bravissimo! Tieni' : 'Grazie lo stesso. Tieni'); pila.togli(); this.pila = null; this.metti2(); this.apri() }
  }
  metti2() { const { S, posto, scena } = this, d = S.d; d.x = posto.tu[0]; d.z = posto.tu[1]; d.y = this.mondo.altezza(d.x, d.z); d.rotta = posto.rotta; d.affondo = d.y - posto.visto; this.corpo.posa('banco'); this.corpo.vai('banco', 0.01); scena.salta = true }

  /** La posa da disegnare. */
  posa(p) {
    if (!this.k) return p; const c = this.corpo.caduto(1), q = { ...p, caduto: c, spigolo: 0, rollio: 0, beccheggio: 0 }
    if (this.fase === 'lavoro' && this.V) { const w = this.V.t * 8.2, a = this.V.a; for (const i of [0, 1]) { const f = Math.sin(w + i * Math.PI); this.passi ??= [[0, 0, 0], [0, 0, 0]]; const b = this.passi[i], o = c.p[i]; b[0] = o[0]; b[1] = o[1] + 0.07 * Math.max(0, Math.cos(w + i * Math.PI)); b[2] = o[2] - 0.17 * f } q.caduto = { ...c, p: this.passi, m: [[c.m[0][0], c.m[0][1] + 0.17 * Math.sin(a), c.m[0][2]], [c.m[1][0], c.m[1][1] - 0.17 * Math.sin(a), c.m[1][2]]], su: [0.35 * a, c.su[1], c.su[2]] } }
    return q
  }
  segui(tu) {
    const M = tu.punti.manine; if (!M) return
    if (this.mano.parent) { const alza = this.corpo.nome === 'beve' ? sfuma(0.2, 1, this.corpo.t) : this.corpo.da && this.corpo.nome === 'brinda' && this.colpi > 6 ? 1 - this.corpo.t : 0; this.mano.position.copy(M[1]); if (CIBI[this.id]?.tipo === 'bere') this.mano.rotation.set(1.05 * alza, 0, 0)
      else { // il cucchiaio punta al piatto, poi alla bocca
        const c = this.corpo, k = c.nome === 'mangia' ? sfuma(0.1, 0.8, c.t) : 1 - sfuma(0.1, 0.8, c.t), q = this.vuoto ?? this.pezzo(this.id); this.banco.G.localToWorld(PIATTO.copy(q.position).setY(q.position.y + 0.05)); tu.testa.localToWorld(BOCCA.set(0, -0.075, -0.1)); this.mano.lookAt(PIATTO.lerp(BOCCA, k))
      } }
    if (this.pila) { const G = this.pila.G; G.position.addVectors(M[0], M[1]).multiplyScalar(0.5); G.position.y += 0.03; G.position.z -= 0.03; G.rotation.set(0, 0, -(this.V?.a ?? 0)) }
  }
  /** La camera: di tre quarti, tu e l'oste, col rifugio dietro; da vicino mentre bevi. */
  ripresa(pos, mira) {
    if (!this.k) return; const P = this.posto, alto = this.scena.verticale, c = Math.cos(P.rot), s = Math.sin(P.rot), y = P.visto, metti = (v, x, h, z) => v.set(P.x + x * c + z * s, y + h, P.z - x * s + z * c), t = this.t
    // tre inquadrature, a stacco: il banco intero, le mani dell'oste, tu che brindi e mangi
    const F = this.fase, quale = F === 'serve' && t > 0.12 || F === 'tavola' && t < 0.98 ? 'mani' : F === 'tavola' && t < CIBI[this.id].secondi + 0.75 ? 'tu' : 'banco', l = F === 'lavoro' ? sfuma(0, 1, t) : 0, g = Math.sin(this.scena.t * 0.35) * 0.08
    if (quale !== this.quale) { this.quale = quale; this.scena.salta = true; this.stacco = this.scena.t } const u = Math.min(1, (this.scena.t - this.stacco) / 4)
    if (quale === 'mani') { metti(pos, (alto ? -1.02 : -1.08) + 0.1 * u, 1.52, (alto ? 0.3 : 0.5) - 0.05 * u); const v = F === 'tavola' ? 1 : sfuma(this.attesa - 0.5, this.attesa, t); metti(mira, 0.1, alto ? 1.2 : 1.24, (alto ? -0.24 : -0.1) + 0.16 * v) }
    else if (quale === 'tu') { if (alto) { metti(pos, -1.42 + 0.1 * u, 1.64, -0.72 + 0.06 * u); metti(mira, 0.3, 1.36, 0.34) } else if (CIBI[this.id].tipo === 'mangia') { metti(pos, -1.02 + 0.08 * u, 1.66, -0.6); metti(mira, 0.02, 1.27, 0.42) } else { metti(pos, -0.74 + 0.08 * u, 1.58, -0.56); metti(mira, 0.05, 1.47, 0.61) } }
    else if (alto) { metti(pos, -1.95 - 0.3 * l + g, 1.9 + 0.4 * l, 2.75 + 3.1 * l); metti(mira, 0.02, 0.72 + 0.25 * l, 0.12 + 0.8 * l) } else { metti(pos, -1.6 - 0.6 * l + g, 1.8 + 0.4 * l, 2.6 + 2.6 * l); metti(mira, 0.75 * (1 - l), 1.08 - 0.2 * l, 0.1 + 0.8 * l) }
  }
}
const PIATTO = new THREE.Vector3(), BOCCA = new THREE.Vector3(), corpoVai = (L, nome, dura) => L.corpo.vai(nome, dura), posto = (L) => L.posto.nome
