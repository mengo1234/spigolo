// La sosta al rifugio: ti fermi sul cerchio d'ambra, posi gli sci, l'oste ti serve. Le schede si scorrono piegandosi a sinistra («altro»)
// e si prendono piegandosi a destra («prendo»), oppure con i comandi `no`, `si`, `usa` o con un dito. Poi si beve e si mangia per davvero.
import { arriva } from './passi-neve.js'
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { CIBI, menu, rende } from './dispensa.js'
import { modello, fotografa, riempi, morsicato } from './cibi.js'
import { ManiBanco, verso } from './mani-banco.js'
import { Corpo3 } from './pose-vita.js'
import { Scelta, togliBollini, rimettiBollini } from './scelta-corpo.js'
import { SuoniGioco } from './suoni-gioco.js'
import { Vassoio, Pila, DURATA } from './lavoretto.js'
import { limita } from './corpo.js'
import { PIANO, DAVANTI } from './oste.js'
import { CorpoSosta, dentro as nelCorpo } from './sosta-corpo.js'
import { Bevuta } from './sosta-bere.js'
import { scegliTaglio } from './sosta-riprese.js'
import { commento, offerta, vendi } from './selvaggina.js'
/** Chi si serve nella ciotola: la sinistra la tiene più stretta. */
const fonda = (id) => id === 'canederli' || id === 'selvaggina'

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
#locanda.tavola .giostra,#locanda.tavola .fai,#locanda.tavola .via{visibility:hidden}#locanda.tavola.bevi .fai,#locanda.tavola.bevi .via{visibility:visible}
#locanda .bil{position:absolute;left:50%;bottom:calc(34px + var(--giu));width:min(86cqw,460px);height:44px;margin-left:calc(min(86cqw,460px)/-2);border-radius:26px;border:4px solid #fff;box-shadow:var(--rilievo);background:linear-gradient(90deg,#d3231f,#ffb020 24%,#1fae5b 40%,#1fae5b 60%,#ffb020 76%,#d3231f);display:none}#locanda .bil i{position:absolute;left:50%;top:-13px;width:18px;height:62px;margin-left:-9px;border-radius:10px;background:#fff;border:3px solid var(--notte);box-sizing:border-box}#locanda.lavoro .bil{display:block}
#locanda .gu{display:none;position:absolute;left:50%;bottom:calc(98px + var(--giu));transform:translateX(-50%);gap:40px}#locanda.lavoro .gu{display:flex}#locanda .gu svg{width:min(19cqw,92px);opacity:.3;filter:drop-shadow(0 4px 0 rgba(0,0,0,.4));transition:opacity .15s,color .15s}#locanda .gu svg:first-child{transform:scaleX(-1)}#locanda .gu svg.su{opacity:1;color:var(--oro)}
#nero{position:fixed;inset:0;z-index:5;background:#05070c;opacity:0;pointer-events:none;transition:opacity .32s}#nero.su{opacity:1}
body.inLocanda #sci>:is(.peso,.piega,#nomePista,#minimappa,#menu,.chiudi,.punteggio,#compito,#trickOra),body.inLocanda :is(.dati,#specchio,#piegaOra){visibility:hidden!important}body.inLocanda .pillole :is(.p-tempo,.p-pendio){display:none!important}body.inLocanda #leve .bottoni,body.inLocanda #leve .leva:not(.su){display:none}body.inLocanda.libero .pillole{position:absolute;left:calc(12px + var(--sx));top:calc(12px + var(--su))}
@media (orientation:landscape){#locanda .giostra{bottom:calc(16px + var(--giu));left:50%;height:min(82cqh,390px)}#locanda .carta{width:min(29cqw,300px);margin-left:calc(min(29cqw,300px)/-2);padding:8px 8px 12px}#locanda .carta b{font-size:clamp(15px,2.75cqw,33px)}#locanda .carta .r{font-size:clamp(15px,2.6cqw,32px);gap:clamp(4px,.8cqw,10px)}:is(#locanda,#sacca3) .fai button span{font-size:clamp(17px,2.7cqw,34px)}:is(#locanda,#sacca3) .fai{left:calc(14px + var(--sx));right:auto;width:calc(40% - 14px)}:is(#locanda,#sacca3) .fai button{min-height:70px}:is(#locanda,#sacca3) .fai svg{width:40px;height:40px}#locanda .carta.no{animation:none}}`

/** I gradini di forza che si leggono al volo: uno, due o tre fulmini. */
export const fulmini = (f) => DISEGNI.forza.repeat(f > 0.55 ? 3 : f > 0.22 ? 2 : 1)

const XV = new THREE.Vector3(), YV = new THREE.Vector3(), ZV = new THREE.Vector3(), QV = new THREE.Quaternion(), MV = new THREE.Matrix4()
export class Locanda {
  constructor({ fiato, zaino, banco, mondo, camera }) {
    Object.assign(this, { fiato, zaino, banco, mondo, attiva: false, corpo: new Corpo3(), scelta: new Scelta(), dopo: 0, camera, k: 0 }); this.dita = new ManiBanco(this); this.fermi = new CorpoSosta(); this.bere = new Bevuta(this); this.pezzi = new Map()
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
    Object.assign(this, { attiva: true, S, A, scena, io, posto, sveglio, fase: 'entra', t: 0, visti: 0, giro: {}, sentito: {}, servito: 0, prossima: null, orme: false }); this.gioco ??= new SuoniGioco(A.suono); this.zaino.lascia()
    this.spinta = 0; this.fermi.metti(); this.bere.chiudi(); this.tagli = {}; this.sci0 = null; this.corpo.a = null; this.corpo.nome = null; this.corpo.posa('banco'); this.corpo.vai('banco', 0.01); this.k = 0; this.nero.classList.add('su'); S.d.caduta = null; S.d.trick = null; return true
  }
  metti() { // nel buio: davanti al banco, sci di fianco
    const { S, scena, posto } = this, d = S.d; this.mondo.prepara?.(...posto.tu); this.banco.verifica(posto); this.banco.sposta(posto) /* prima: è lui che sa a che altezza sta la neve calpestata (visto); da un posto lontano mancava e lo schermo restava nero */; S.giro.vai(posto.tu[0], posto.tu[1], posto.rotta); d.v = 0; d.spigolo = 0; d.affondo = this.mondo.altezza(d.x, d.z) - posto.visto; d.immune = 2; scena.salta = true; scena.trAp?.azzera()
    this.cartelli = togliBollini(this.mondo.scena); this.banco.fai('saluta'); this.k = 1; this.dita.inizia(); document.body.classList.add('inLocanda'); this.scelta.azzera()
    vivo.manda('rifugio', { nome: posto.nome, dentro: true })
  }
  dici(testo) { const detto = this.banco.oste.parla(testo); this.A.voce.di(testo, { forza: true, detto, ambiente: 'rifugio' }) }
  saluto() {
    if (this.sveglio) return this.dici('Ti hanno trovato nella neve. Bevi, che ti scaldi')
    const n = (this.fiato.v.visite = (this.fiato.v.visite ?? 0) + 1), e = this.fiato.energia
    this.dici(e < 0.3 ? 'Madonna, che faccia! Siediti' : ['Griaß di! Cosa ti do?', 'Ciao! Il solito?', 'Servus! Hai fame?'][n % 3])
  }

  // ───────── le schede
  carte(id = null) {
    const M = menu(this.posto.nome, { vita: this.fiato.v, monete: this.io.monete ?? 0, energia: this.fiato.energia, zaino: this.fiato.v.zaino, giro: this.giro }); this.voci = M; this.i = Math.max(0, id ? M.findIndex((q) => q.id === id) : 0)
    this.giostra.replaceChildren(...M.map((q, i) => {
      const b = document.createElement('div'); b.className = `carta${q.casa ? ' casa' : ''}${q.caro || q.pieno ? ' caro' : ''}`; b.setAttribute('role', 'button'); b.setAttribute('aria-label', `${q.nome}${q.prezzo ? `, ${q.prezzo} monete` : ''}`)
      const foto = CIBI[q.id] || q.id === 'lavoro' || q.id === 'carne' ? fotografa(this.scena.r, q.id === 'lavoro' ? 'piatto' : q.id === 'carne' ? 'pacco' : q.id) : null
      if (foto) { const c = document.createElement('canvas'); c.width = c.height = foto.width; const x = c.getContext('2d'); if (q.id === 'lavoro') for (let k = 4; k >= 0; k--) x.drawImage(foto, 24 + 6 * Math.sin(k * 2), 90 - 60 + k * 17, 272, 272); else x.drawImage(foto, 0, 0); b.append(c) } else b.insertAdjacentHTML('beforeend', `<div class="fig">${DISEGNI.esci}</div>`)
      const n = document.createElement('b'); n.textContent = q.nome; b.append(n)
      const f = CIBI[q.id] ? rende(q.id, this.posto.nome) : 0, moneta = '<svg class="ico"><use href="#i-moneta"/></svg>'
      b.insertAdjacentHTML('beforeend', `<div class="r">${q.id === 'esci' ? '' : `<span class="p">${q.id === 'lavoro' ? `+25${moneta}` : q.id === 'carne' ? `+${q.incassa}${moneta}` : q.offerto ? 'Offre la casa' : `${q.prezzo}${moneta}`}</span>`}${f ? `<span class="f">${q.tipo === 'zaino' ? DISEGNI.zaino : ''}${fulmini(f)}</span>` : ''}</div>`)
      b.onclick = (e) => { e.stopPropagation(); if (this.fase !== 'menu') return; if (i === this.i) vivo.manda('comando', { che: 'si', giu: true, dx: 0, dy: 0, da: 'dito' }); else { this.i = i; this.disponi(); this.A.suono.nota(620, 0.06, 0.07) } }; return b
    })); this.disponi()
  }
  disponi() {
    const n = this.voci.length; [...this.giostra.children].forEach((b, i) => { let q = i - this.i; if (q > n / 2) q -= n; if (q < -n / 2) q += n; const l = Math.abs(q); b.style.transform = `translateX(${q * 74}%) scale(${l ? 0.72 : 1})`; b.style.opacity = l > 1 ? 0 : l ? 0.75 : 1; b.style.zIndex = 5 - l; b.style.pointerEvents = l > 1 ? 'none' : 'auto'; b.setAttribute('aria-current', !l) })
    const v = this.voci[this.i]; this.bSi.firstElementChild.textContent = { esci: 'Vado', lavoro: 'Ci sto', carne: 'Vendo' }[v.id] ?? 'Prendo'
  }

  /** Le levette nel menu: destra e sinistra scorrono, tenendole si continua. */
  leva(x, dt) {
    const v = Math.abs(x) > 0.55 ? Math.sign(x) : 0; if (v !== this.versoL) { this.versoL = v; this.ripeti = 0.42 } else if (!v || (this.ripeti -= dt) > 0) return; else this.ripeti = 0.2
    if (v) { this.i = (this.i + v + this.voci.length) % this.voci.length; this.disponi(); this.A.suono.nota(620, 0.06, 0.07) }
  }
  comando({ che, giu, dx = 0, da }) {
    if (!this.attiva) return
    if (this.fase === 'lavoro') { if (da === 'corpo' || da === 'leva') return; if (che === 'si') this.spinta = giu ? 1 : 0; else if (che === 'no') this.spinta = giu ? -1 : 0; else if (che === 'mira') this.spinta = giu === false ? 0 : limita(dx, -1, 1); return }
    if (!giu || this.fase !== 'menu' && this.fase !== 'tavola') return
    const ora = performance.now(); if (che === this.ultimo && ora - this.quando < 160) return; this.ultimo = che; this.quando = ora
    if (this.fase === 'tavola') { // mentre si beve o si mangia si può cambiare idea
      if (che === 'no' || che === 'usa') this.lasciaLi(); else if (che === 'si') this.bere.siediti(); return
    }
    if (che === 'no') { this.i = (this.i + 1) % this.voci.length; this.disponi(); this.A.suono.nota(620, 0.06, 0.07) } else if (che === 'si') this.prendi(this.voci[this.i]); else if (che === 'usa') this.esci()
  }
  prendi(v) {
    if (v.id === 'esci') return this.esci(); if (v.id === 'lavoro') return this.lavora(); if (v.id === 'carne') return this.vende()
    if (v.caro || v.pieno) { const b = this.giostra.children[this.i]; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); this.A.suono.nota(180, 0.18, 0.14); if (!this.sentito[v.pieno ? 'p' : 'c']) { this.sentito[v.pieno ? 'p' : 'c'] = 1; this.dici(v.pieno ? 'Lo zaino è pieno' : (this.io.monete ?? 0) < 14 ? 'Non ti bastano. Mi aiuti coi piatti?' : 'Non ti bastano le monete') } return }
    if (v.offerto) this.giro.offerto = true; if (v.prezzo) this.A.moneta(-v.prezzo); this.giro.preso = true; vivo.manda('acquisto', { id: v.id, prezzo: v.prezzo })
    this.gioco.cubo(); this.id = v.id; this.t = 0; this.colpi = 0; this.box.classList.add('tavola')
    const p = this.pezzo(v.id); this.banco.G.add(p); p.scale.setScalar(1); riempi(p, 1); morsicato(p, 0); for (const f of p.userData.fette ?? []) f.visible = true; this.paga(v.prezzo); this.fase = 'serve'; this.corpo.vai('banco', 0.3); this.attesa = this.banco.oste.servi(p, v.id, v.tipo, this.conto.n ? this.dita.soldi.slice(0, this.conto.n) : null); if (v.tipo === 'zaino') this.fiato.metti(v.id)
  }
  /** L'oste prepara; quando ha finito tocca a te. */
  serve(t) {
    if (CIBI[this.id].tipo === 'bere' && this.colpi < 1 && t > 1.22) { this.colpi = 1; this.gioco.soffio(1400, 520, 0.55, 0.09, { q: 3 }) } this.pagando(t); if (t < this.attesa || t < this.attesa + 1.6 && !this.servita()) return
    const p = this.pezzo(this.id); this.banco.oste.lascia(); this.banco.fai('aspetta'); p.visible = true; this.t = CIBI[this.id].tipo === 'zaino' ? 0.3 : 0.5; this.colpi = 0; this.fase = CIBI[this.id].tipo === 'zaino' ? 'riempie' : 'tavola'
    if (CIBI[this.id].tipo === 'bere') { p.position.set(DAVANTI[0], PIANO, DAVANTI[1]); this.bere.comincia(this.id, p); this.bevendo(); return }
    if (this.fase === 'tavola') { this.passoM = 0.9 + 0.22 * Math.random() + 0.25 * this.fretta; this.fermo = 0; this.smesso = false; this.boccone = 1; this.nettati = Math.random() < 0.6; this.bevendo(); p.position.set(DAVANTI[0], PIANO, DAVANTI[1] + (CIBI[this.id].tipo === 'mangia' ? 0.03 : 0)) }
  }
  /** Quello che hai ordinato è davvero davanti a te, e chi serve l'ha lasciato. */
  servita() { const O = this.banco.oste, p = this.pezzo(this.id); if (!O.pronto) return true; return !O.K.mani.some((m) => m.cosa === p) && (CIBI[this.id].tipo === 'zaino' || Math.abs(p.position.y - PIANO) < 0.012) }
  /** Quanto si ha fretta: ti stanno cercando (0..1). */
  get fretta() { return limita((this.S?.R?.extra?.azione?.carabinieri?.stelle ?? 0) / 3, 0, 1) }
  /** I due bicchieri si toccano. */
  toccano() { const O = this.banco.oste, a = O.suo, b = this.bere.p; if (!O.pronto || !a?.visible || !b) return false; a.getWorldPosition(V1); b.getWorldPosition(V2); return Math.hypot(V1.x - V2.x, V1.z - V2.z) < 0.085 && Math.abs(V1.y - V2.y) < 0.12 }
  /** Quant'è alta la seduta dello sgabello sopra la neve dove stai. */
  get seduta() { return this.banco.G.position.y + 0.5 - this.posto.visto }
  /** I due tasti mentre si beve o si mangia: lascia lì, e siediti o alzati. */
  bevendo() {
    const B = this.bere.attiva, su = B ? this.bere.puoi : this.fase === 'tavola' && !this.smesso && this.t > 1.1, k = `${su}${B}${this.fermi.vuole}`; if (k === this.tasti) return; this.tasti = k; this.box.classList.toggle('bevi', su); this.box.classList.toggle('su', su || this.fase === 'menu')
    this.bSi.style.display = su && !B ? 'none' : ''; if (su) { this.bNo.querySelector('span').textContent = 'Lascia'; this.bSi.firstElementChild.textContent = this.fermi.vuole ? 'Alzati' : 'Siediti'; this.scelta.azzera() } else this.bNo.querySelector('span').textContent = 'Altro'
  }
  lasciaLi() { if (this.bere.attiva) return this.bere.lascia(); if (this.smesso || this.t < 1.1 || this.t > this.dura(this.id) + 0.4) return; this.smesso = true; this.boccone = limita((this.t - 1.05) / (this.dura(this.id) - 0.6), 0, 1); this.t = this.dura(this.id) + 0.42 }
  /** Il bicchiere è tornato sul legno. quota: quanto ne hai bevuto davvero. */
  bevuto(id, quota) { this.tasti = null; this.box.classList.remove('bevi'); this.finito(id, quota) }
  finito(id, quota = 1) {
    const K = this.dita, C = CIBI[id]; if (quota > 0.02) { this.fiato.consuma(id, posto(this), quota); vivo.manda('consuma', { id, prezzo: C.prezzo }); this.gioco.premio() } K.mani[1].cosa = null; this.riunisci(); this.pezzo(id).removeFromParent(); for (const k of ['boccone', 'forchetta', 'fetta', 'bocconeCarne']) this.pezzi.get(k)?.removeFromParent(); this.giroM = null; K.viso.fai(null); corpoVai(this, 'banco', 0.45); K.riposo(0); K.riposo(1); this.servito++; this.tagli = {}
    if (this.fiato.giri > 0.35 && !this.sentito.g) { this.sentito.g = 1; this.dici('Piano, che dopo devi sciare!') } this.apri()
  }
  pezzo(id) { let m = this.pezzi.get(id); if (!m) this.pezzi.set(id, (m = modello(id))); return m }

  /** I pacchi sul banco: l'oste li guarda, dice la sua, paga e li porta via. */
  vende() {
    const v = this.fiato.v, r = this.posto.nome, testo = commento(offerta(v, r), r, v), O = vendi(v, r); if (!O) { this.dici(testo); this.A.suono.nota(180, 0.18, 0.14); return }
    this.fiato.salva(); this.fase = 'vende'; this.t = 0; this.attendo = 0; this.colpi = 0; this.incassa = O.monete; this.frase = testo; this.box.classList.add('tavola'); this.corpo.vai('banco', 0.3); this.banco.fai('aspetta')
    this.pacchi = O.pacchi.map((p, i) => { const o = modello('pacco'), s = Math.max(0.5, Math.cbrt(p.kg / 6)) * 0.86; o.scale.setScalar(s); o.userData.a = [-0.19 + 0.27 * (i % 2) - (O.pacchi.length < 2 ? -0.13 : 0), PIANO + (i > 1 ? 0.105 * s : 0), DAVANTI[1] - 0.06]; this.banco.G.add(o); return o })
  }
  vendendo(t) {
    this.pacchi.forEach((o, i) => { const [x, y, z] = o.userData.a, k = sfuma(0.08 * i, 0.4 + 0.08 * i, t), via = sfuma(1.75 + 0.1 * i, 2.35 + 0.1 * i, t); o.position.set(x, y + 0.22 * (1 - k) - 0.5 * via * via, z + 0.3 * (1 - k) - 0.62 * via); o.rotation.y = 0.25 - 0.5 * (i % 2) })
    if (this.colpi < 1 && t > 0.42) { this.colpi = 1; this.gioco.neve(); this.dici(this.frase) } if (this.colpi < 2 && t > 1.6) { this.colpi = 2; this.A.moneta(this.incassa); this.A.avviso(`+${this.incassa}`, 'bene', 1500, { figura: 'moneta' }); this.gioco.premio(); vivo.manda('carne-venduta', { monete: this.incassa, rifugio: this.posto.nome }) }
    if (t > 2.55) { this.portaVia(); this.apri() }
  }
  portaVia() { for (const o of this.pacchi ?? []) o.removeFromParent(); this.pacchi = null }

  lavora() { this.sci0 = null; this.giro.lavorato = true; this.fase = 'lavoro'; this.t = 0; this.spinta = 0; this.V = new Vassoio(); this.pila = new Pila(); this.corpo.nascondi(); this.corpo.vai('vassoio', 0.5); this.box.classList.add('tavola', 'lavoro'); this.dici('Tienili dritti!'); this.giraCam = 0 }

  esci() { this.fase = 'esce'; this.t = 0; this.box.classList.remove('su'); this.nero.classList.add('su'); this.dici(['Buona discesa!', 'Torna presto!', 'Occhio alle curve!'][Math.floor(Math.random() * 3)]); this.banco.fai('saluta') }
  /** Fuori: sci ai piedi, girati verso la pista. */
  fuori() {
    const { S, scena, posto, mondo } = this, d = S.d, P = {}, s0 = Math.sin(posto.rot), c0 = Math.cos(posto.rot), X = posto.x + s0 * 2.4, Z = posto.z + c0 * 2.4, h0 = mondo.altezza(X, Z), dentro = (x, z) => { const u = (x - posto.x) * c0 - (z - posto.z) * s0, v = (x - posto.x) * s0 + (z - posto.z) * c0; return Math.abs(u) < 2.7 && v > -2.4 && v < 1.6 }
    let r = posto.rot, m = -1e9; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, dx = Math.sin(a), dz = -Math.cos(a), x = X + dx * 9, z = Z + dz * 9; let q = mondo.piste.vicina(x, z, P).margine * 0.55 + (h0 - mondo.altezza(x, z)) * 1.2; for (const k of [3, 6, 9]) if (mondo.urto(X + dx * k, Z + dz * k) || dentro(X + dx * k, Z + dz * k)) q -= 60; for (const k of [2.5, 4.9]) if (dentro(X - dx * k, Z - dz * k) || mondo.urto(X - dx * k, Z - dz * k)) q -= 18; if (q > m) { m = q; r = a } }
    S.giro.vai(X, Z, r); d.v = 0; if (!mondo.pedone?.esce()) S.giro.staccati(-1, () => { d.v = 3.2 }); d.immune = 4; d.affondo = 0; scena.salta = true; scena.trAp?.azzera(); this.dopo = 14; this.lasciato = posto; vivo.manda('rifugio', { nome: posto.nome, dentro: false }); this.sgombra()
  }
  /** Tutto com'era, da qualunque punto della scena. */
  sgombra() { this.corri(true);
    if (!this.attiva) return; if (this.pacchi) { if (this.colpi < 2) this.A.moneta(this.incassa); this.portaVia() } this.attiva = false; this.bere.chiudi(); this.tasti = null; this.bSi.style.display = ''; this.bNo.querySelector('span').textContent = 'Altro'; this.cartelli = rimettiBollini(this.cartelli); this.dita.finisce(); this.riunisci(); this.fase = null; this.k = 0; this.scelta.azzera(); this.box.className = ''; this.nero.classList.remove('su'); document.body.classList.remove('inLocanda'); this.banco.oste.lascia(); this.pila?.togli(); this.pila = null; for (const m of this.pezzi.values()) m.removeFromParent(); this.giostra.replaceChildren(); this.banco.fai('calmo'); vivo.lascia('rifugio')
  }

  passo(dt, m) {
    this.dtT = dt; this.t += dt * (this.fase === 'tavola' && !this.bere.attiva ? this.passoM ?? 1 : 1); this.dita.passo(dt); const { S, posto, corpo } = this, d = S.d, t = this.t; d.trattieni = true; corpo.passo(dt)
    if (this.fase !== 'entra' && this.fase !== 'esce' && Math.hypot(d.x - posto.tu[0], d.z - posto.tu[1]) > 6) return this.sgombra() // portato via dalla cartina
    if (this.k && this.fase !== 'lavoro') this.muoviti(dt)
    this.pila?.passo(dt, this.mondo.altezza.bind(this.mondo), this.V?.a ?? 0)
    if (this.k && !this.orme) { if (this.fase !== 'entra' || t > 0.48) { this.orme = true; arriva(this.scena.fxAp, this.scena.tu.piedi, 0.5 * Math.cos(posto.rot) - Math.sin(posto.rot), -0.5 * Math.sin(posto.rot) - Math.cos(posto.rot), { buono: (x, z) => !this.mondo.urto(x, z) }) } } // le tue impronte fino al banco: qui ti ci mette la scena, non ci hai camminato
    if (this.fase === 'entra') { if (t > 0.34 && !this.k) { this.metti(); this.fatto = 0; this.nero0 = performance.now() } // il nero si apre quando chi serve è già lì, vestita e con le mani sue (sui computer lenti qualche secondo in più)
      if (t > 0.5 && !this.visti && this.corri(this.siVede())) { this.visti = t; this.nero.classList.remove('su'); this.banco.fai('saluta') } const v = this.visti ? t - this.visti : 0; if (v > 0.2 && !this.sentito.s) { this.sentito.s = 1; this.saluto() } if (v > 0.85) this.apri() }
    else if (this.fase === 'menu') { if (m?.leva) this.leva(m.sterzo ?? 0, dt); const q = this.scelta.passo(m, dt); this.bSi.style.setProperty('--k', q.verso > 0 ? q.k.toFixed(2) : 0); this.bNo.style.setProperty('--k', q.verso < 0 ? q.k.toFixed(2) : 0) }
    else if (this.fase === 'vende') { if (t < 0.1 && !(this.banco.oste.visibile ?? this.banco.oste.vicino) && (this.attendo += dt) < 5) this.t = 0; this.vendendo(this.t) } // i pacchi si posano quando dietro al banco c'è qualcuno
    else if (this.fase === 'serve') this.serve(t)
    else if (this.fase === 'tavola') { if (this.box.classList.contains('bevi')) { const q = this.scelta.passo(m, dt); this.bSi.style.setProperty('--k', q.verso > 0 ? q.k.toFixed(2) : 0); this.bNo.style.setProperty('--k', q.verso < 0 ? q.k.toFixed(2) : 0) } if (this.bere.attiva) { this.bere.passo(dt); if (this.bere.attiva) this.bevendo() } else this.tavola(t) }
    else if (this.fase === 'riempie') this.riempie(t)
    else if (this.fase === 'lavoro') this.vassoio(dt, m)
    else if (this.fase === 'esce' && t > 0.42) this.fuori()
  }
  /** Passi, sgabello: dove sta il corpo. Gli sci e i bastoni restano dove li hai lasciati. */
  muoviti(dt) {
    const F = this.fermi, { posto: P } = this, d = this.S.d, c = Math.cos(P.rot), s = Math.sin(P.rot), prima = F.tocca; F.passo(dt); if (F.tocca !== prima) this.gioco.neve?.()
    d.x = P.x + F.x * c + F.z * s; d.z = P.z - F.x * s + F.z * c; d.y = this.mondo.altezza(d.x, d.z); d.affondo = d.y - P.visto; d.rotta = P.rotta + F.giro
    const C = this.corpo.c; this.sci0 ??= { sci: C.sciVia.map((q) => ({ p: [...q.p], giro: q.giro })), asta: C.astaVia.map((q) => ({ p: [...q.p], d: [...q.d] })) }; if (!C.nascosta) for (const i of [0, 1]) { const a = this.sci0.sci[i], b = this.sci0.asta[i], k = Math.cos(F.giro), w = Math.sin(F.giro), [x, z] = nelCorpo(F, a.p[0], a.p[2] + 0.86), [u, v] = nelCorpo(F, b.p[0], b.p[2] + 0.86); C.sciVia[i].p = [x, a.p[1], z]; C.sciVia[i].giro = a.giro + F.giro; C.astaVia[i].p = [u, b.p[1], v]; C.astaVia[i].d = [b.d[0] * k + b.d[2] * w, b.d[1], -b.d[0] * w + b.d[2] * k] }
  }
  apri(id) { this.fase = 'menu'; this.box.classList.remove('tavola', 'lavoro'); this.box.classList.add('su'); this.carte(id); this.scelta.azzera(); this.banco.fai('aspetta') }

  /** Si paga: la destra posa i gettoni sul legno, chi serve li raccoglie. */
  /** Finché è nero la gente del banco nasce in fretta; appena si alza (o si scappa via) si torna al passo di sempre. */
  corri(si) { const P = this.mondo.persone; if (P) P.fretta = !si; return si }
  /** Si può alzare il nero? Meglio con chi serve già intero; dopo tre secondi basta che ci sia, vestito. I secondi sono quelli veri: il tempo del gioco sui computer lenti va piano, e sul Mac il nero durava più di quaranta secondi. */
  siVede() {
    const B = this.banco, ora = performance.now(), nero = ora - this.nero0; if (!B.finito) return nero > 40000 /* a 25 si ordinava sulla neve, senza chiosco (giro Mac 53155660143) */
    const da = ora - (this.fatto ||= ora); return !!B.oste.visibile || da > 3000 && !!B.oste.presente || da > 9000 || nero > 40000
  }
  paga(prezzo) { const D = this.dita, n = prezzo > 12 ? 3 : prezzo > 6 ? 2 : prezzo ? 1 : 0; this.conto = { n, t: 0, fatto: 0 }; for (const g of D.gettoni(n)) { this.banco.G.add(g); g.visible = false } }
  pagando(t) {
    const C = this.conto, D = this.dita; if (!C?.n) return; const s = D.soldi, una = (n, q, f) => { if (t >= q && C.fatto < n) { C.fatto = n; f() } }, giu = (k) => [0.31 - 0.027 * k, PIANO + 0.0002, 0.13 + 0.018 * (k % 2)]
    una(1, 0.02, () => { s[0].visible = true; D.stringe(1, s[0], 'gettone'); D.posa(1, (M) => M.compose(V1.set(...giu(0)).add(SU.set(0, 0.0015, 0)), GIRATO, UNO), 10) })
    una(2, t > 1.5 || D.arrivata(1, 0.012) ? 0.62 : 9, () => { D.lascia(1); s.forEach((g, i) => { if (i < C.n) { g.visible = true; g.position.set(...giu(i)); g.rotation.set(0, i * 1.3, 0) } }); this.gioco.graffio?.(); this.A.suono.nota(2600, 0.07, 0.04); D.riposo(1) })
  }

  /** Bere e mangiare: il bicchiere va dal banco alla mano, in alto per il brindisi, alle labbra, e si svuota; il cibo cala a ogni morso. */
  tavola(t) {
    const C = CIBI[this.id], id = this.id, p = this.pezzo(id), prese = this.bocconi(id), giroM = prese ? BOCCONE : GIRO_MORSO, D = this.dura(id), K = this.dita
    // un gesto comincia quando è il suo momento e la mano è arrivata: se non è arrivata l'orologio del pasto aspetta lei (al massimo un secondo e mezzo)
    const una = (n, q, f, mano = 0) => { if (this.t < q || this.colpi >= n) return; if (mano && this.fermo < 1.5 && !K.arrivata(1, mano)) { this.fermo += this.dtT; this.t = t = q; return } this.fermo = 0; this.colpi = n; f() }
    {
      const posata = id === 'tagliere' ? 'fetta' : id === 'strudel' ? 'forchetta' : id === 'selvaggina' ? 'bocconeCarne' : 'boccone', f = this.pezzo(posata), nome = posata === 'fetta' ? 'speck' : 'posata', n = Math.floor((t - 1.05) / giroM), u = t - 1.05 - n * giroM, quanti = prese?.length ?? Math.max(1, Math.floor((D - 0.6) / giroM))
      una(1, 0.5, () => { corpoVai(this, 'raccoglie', 0.4); K.gettoni(0); if (posata !== 'fetta') { f.userData.boccone.visible = false; f.visible = true; this.banco.G.add(f); f.position.set(0.3, PIANO + 0.004, 0.16); f.quaternion.copy(verso([-0.35, 0, -0.94])); K.prende(1, f, nome, { scosta: [0.03, 0.06, 0.03] }) } K.appoggia(0, fonda(id) ? -0.055 : -0.08, fonda(id) ? 0.2 : 0.21, -0.55) }); una(2, 0.75, () => this.dici(C.detto))
      una(3, 0.95, () => { if (posata !== 'fetta') K.stringe(1, f, nome) }, posata === 'fetta' ? 0 : 0.014)
      if (t > 1.05 && n < quanti && !this.smesso) {
        if (this.giroM !== n) { this.giroM = n; this.tempo = 0; corpoVai(this, 'raccoglie', 0.3); const q = p.position, g = prese ? null : this.doveMorde(id, n, quanti); if (prese) this.cucchiaiata(p, prese[n], 1.05 + n * giroM, !n); else if (posata === 'fetta') { const k = p.userData.fette; this.presaF = k[k.length - 1 - n]; if (n) f.removeFromParent(); K.mani[1].cosa = null; K.mani[1].nome = 'speck'; K.posa(1, (M) => M.compose(V1.set(q.x + g[0], q.y + g[1], q.z + g[2]), verso([0.25, 0.3, 0.9]), UNO), 12) } else K.posa(1, (M) => { const z = verso([-0.5, -0.74, -0.45], [-0.3, 1, -0.2], Q1); M.compose(V2.set(q.x + g[0], q.y + g[1], q.z + g[2]).sub(V1.set(0, 0.004, 0.066).applyQuaternion(z)), z, UNO) }, 12) }
        const fatto = (k, quando, fa) => { if (u >= quando && this.tempo < k) { this.tempo = k; fa() } }
        if (prese && u > 0.44) morsicato(p, prese[n].da + (prese[n].a - prese[n].da) * sfuma(0.44, 0.56, u)) // si stacca mentre il cucchiaio entra
        fatto(1, prese ? 0.56 : 0.42, () => { if (!prese) morsicato(p, (n + 1) / quanti * 0.985); if (posata === 'fetta') { this.presaF.visible = false; f.visible = true; morsicato(f, 0); this.banco.G.add(f); this.presaF.geometry.computeBoundingBox(); f.position.copy(this.presaF.geometry.boundingBox.getCenter(V1).applyQuaternion(p.quaternion).add(p.position)); f.quaternion.copy(verso([0.25, 0.3, 0.9])); K.stringe(1, f, 'speck') } else f.userData.boccone.visible = true; corpoVai(this, 'mangia', prese ? 0.42 : 0.34); if (!prese) K.porta(1, (M) => { const z = posata === 'fetta' ? verso([0.35, 0.1, 0.9], [0.1, 1, 0.35], Q1) : verso([-0.9, 0.06, 0.43], [0, 1, 0.12], Q1); M.compose(V1.copy(K.labbra).sub(V2.set(...(posata === 'fetta' ? [-0.03, 0.006, 0] : [0, 0.006, 0.06])).applyQuaternion(z)), z, UNO) }, 11) })
        fatto(1.5, prese ? 0.8 : 0.62, () => K.viso.fai('apre')); fatto(2, prese ? 1.06 : 0.9, () => { K.viso.fai('mastica'); if (posata === 'fetta') morsicato(f, 0.55); else f.userData.boccone.visible = false; this.gioco.soffio(1900, 700, 0.12, 0.13, { q: 2 }) }); if (posata === 'fetta') fatto(3, 1.02, () => { morsicato(f, 1) })
      }
      una(4, D + 0.42, () => { corpoVai(this, 'banco', 0.5); if (posata === 'fetta') { K.mani[1].cosa = null; f.removeFromParent(); if (this.nettati) this.pulisce() } else K.posa(1, (M) => M.compose(V1.set(0.3, PIANO + 0.004, 0.16), verso([-0.35, 0, -0.94]), UNO), 11) }); una(5, D + 0.84, () => { if (posata !== 'fetta') { K.lascia(1); if (this.nettati) this.pulisce(); else K.riposo(1) } }, posata === 'fetta' ? 0 : 0.014)
    }
    if (t > D + (this.nettati ? 1.4 : 1.05)) { this.tasti = null; this.box.classList.remove('bevi'); this.bSi.style.display = ''; this.finito(id, this.boccone) } else this.bevendo()
  }
  /** Il piattino resta sul banco: si alza solo la tazza. */
  solo(p) { const a = p.userData.accanto; if (a.parent === p) { this.accanto = a; this.suo = p; this.banco.G.add(a); a.position.copy(p.position); a.quaternion.copy(p.quaternion) } return p }
  riunisci() { if (this.accanto) { this.suo.add(this.accanto); this.accanto.position.set(0, 0, 0); this.accanto.quaternion.identity(); this.accanto = this.suo = null } }
  /** I bocconi che il piatto dichiara, se si mangia col cucchiaio; e quanto ci si mette. */
  bocconi(id) { const L = CIBI[id].tipo === 'mangia' && this.pezzo(id).userData.prese; return L && L[0].modo === 'cucchiaio' ? L : null }
  dura(id) { const L = this.bocconi(id); return L ? 0.65 + L.length * BOCCONE : CIBI[id].secondi }
  /** Una cucchiaiata, tutta su un percorso solo: dalle labbra torna sopra il piatto, entra dalla parte da cui il piatto dice di prenderlo, sale e si ferma in bocca. da: quando comincia. */
  cucchiaiata(p, presa, da, prima) {
    const K = this.dita; K.porta(1, (M) => {
      const u = this.t - da, giu = sfuma(0.3, 0.54, u), su = u < 0.5 ? (prima ? 0 : 1 - sfuma(0, 0.38, u)) : sfuma(0.56, 0.98, u)
      verso([-0.62, -0.62 + 0.25 * giu, -0.5], [-0.3, 1, -0.2], Q1); V2.fromArray(presa.verso).multiplyScalar(0.034 * (1 - giu) - 0.004).add(V1.fromArray(presa.punto)).applyQuaternion(p.quaternion).add(p.position)
      M.compose(V2.sub(V1.set(0, 0.004, 0.066).applyQuaternion(Q1)), Q1, UNO).premultiply(K.banco).decompose(PA, QA, V1)
      verso([-0.9, 0.06, 0.43], [0, 1, 0.12], Q1); V2.copy(K.labbra).sub(V1.set(0, 0.006, 0.06).applyQuaternion(Q1)); PA.lerp(V2, su); PA.y += 0.05 * Math.sin(Math.PI * su); M.compose(PA, QA.slerp(Q1, su), UNO)
    }, 18)
  }
  /** Dove affonda la posata, dal centro del piatto. */
  doveMorde(id, n, tot) { const k = n / tot; if (id === 'strudel') { const s = 0.034 - 0.09 * k; return GIRA_V.set(-0.006 + s * Math.sin(1.15), 0.034, -0.008 + s * Math.cos(1.15)).applyAxisAngle(ASSE, 0.5).toArray() } return GIRA_V.set(-0.06, 0.036, -0.05 + (6 - n) * 0.0152).applyAxisAngle(ASSE, 0.5).toArray() }
  /** Il dorso della mano sulla bocca, e di nuovo giù. */
  pulisce() { const K = this.dita; K.alla(1, (p, q) => { verso([0.86, -0.42, 0.18], [0.25, 0.3, -0.9], q); p.copy(K.labbra).add(V1.set(0.03 + 0.03 * Math.sin(K.t * 9), -0.012, -0.035)) }, 'sciolta', 12) }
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
  metti2() { this.fermi.metti(); this.sci0 = null; const { S, posto, scena } = this, d = S.d; d.x = posto.tu[0]; d.z = posto.tu[1]; d.y = this.mondo.altezza(d.x, d.z); d.rotta = posto.rotta; d.affondo = d.y - posto.visto; this.corpo.posa('banco'); this.corpo.vai('banco', 0.01); scena.salta = true }

  /** La posa da disegnare. */
  posa(p) {
    if (!this.k) return p; let c = this.corpo.caduto(1); const D = this.dita, F = this.fermi; if (this.fase !== 'lavoro') { c = { ...c, p: [], sc: [], gi: [], m: [c.m[0], c.m[1]] }; F.veste(c, this.seduta); if (F.via) for (const i of [0, 1]) c.m[i] = F.mano(i, this.seduta) } c.libere = true; const q = { ...p, caduto: c, spigolo: 0, rollio: 0, beccheggio: 0, tiene: this.fase === 'lavoro' ? this.portaVassoio : D.tiene }
    if (this.fase === 'lavoro' && this.V) { const w = this.V.t * 8.2, a = this.V.a; for (const i of [0, 1]) { const f = Math.sin(w + i * Math.PI); this.passi ??= [[0, 0, 0], [0, 0, 0]]; const b = this.passi[i], o = c.p[i]; b[0] = o[0]; b[1] = o[1] - 0.056 + 0.07 * Math.max(0, Math.cos(w + i * Math.PI)); b[2] = o[2] - 0.17 * f } q.caduto = { ...c, p: this.passi, m: [[c.m[0][0], c.m[0][1] + 0.17 * Math.sin(a), c.m[0][2]], [c.m[1][0], c.m[1][1] - 0.17 * Math.sin(a), c.m[1][2]]], su: [0.35 * a, c.su[1], c.su[2]] } }
    return q
  }
  segui(tu) {
    const M = tu.punti.manine; if (!M) return
    if (this.fase !== 'lavoro') this.dita.segui()
  }
  /** Il vassoio si porta coi due palmi sotto: è lui che si inclina, e le mani gli vanno dietro. */
  portaVassoio = (tu) => {
    const G = this.pila?.G, V0 = this.V; if (!G || !V0) return null; const w = V0.t * 8.2; G.position.set(0.004 * Math.sin(w), 1.1 + 0.006 * Math.cos(w * 2), -0.4); G.rotation.set(0.02 * Math.sin(w * 2 + 1), 0, -V0.a)
    this.sotto ??= [0, 1].map(() => ({ k: 1, p: new THREE.Vector3(), q: new THREE.Quaternion(), polo: new THREE.Vector3(), presa: 'vassoio' }))
    for (const i of [0, 1]) { const l = i ? 1 : -1, T = this.sotto[i], z = ZV.set(l * 0.62, -0.1, 0.78).normalize(), x = XV.set(0, -l, 0).addScaledVector(z, l * z.y).normalize(); T.q.copy(G.quaternion).multiply(QV.setFromRotationMatrix(MV.makeBasis(x, YV.crossVectors(z, x), z))); T.p.set(l * 0.15, -0.0155, 0.03).applyQuaternion(G.quaternion).add(G.position); T.polo.set(l * 0.7, -0.75, 0.3) }
    return this.sotto
  }
  /** La camera ci sta lì? Né nella neve, né in un muro, né addosso a qualcuno. Coordinate del banco. */
  camera0(x, h, z) {
    const P = this.posto, c = Math.cos(P.rot), s = Math.sin(P.rot), X = P.x + x * c + z * s, Z = P.z - x * s + z * c, M = this.mondo; if (P.visto + h < M.altezza(X, Z) + 0.35) return false
    if ((Math.abs(x) > 1.8 || z > 0.6 || z < -1.8) && M.urto(X, Z)) return false; for (const g of M.persone?.vicine?.(X, Z, 1.1, []) ?? []) if (Math.hypot(g.x - X, g.z - Z) < 0.7 && Math.hypot(g.x - P.x, g.z - P.z) > 1.6) return false; return true
  }
  /** La camera: di tre quarti, tu e l'oste, col rifugio dietro; da vicino mentre bevi. */
  ripresa(pos, mira) {
    if (!this.k) return; const P = this.posto, alto = this.scena.verticale, c = Math.cos(P.rot), s = Math.sin(P.rot), y = P.visto, metti = (v, x, h, z) => v.set(P.x + x * c + z * s, y + h, P.z - x * s + z * c), t = this.t
    // tre inquadrature, a stacco: il banco intero, le mani dell'oste, tu che brindi e mangi
    const F = this.fase, quale = F === 'serve' && t > 0.12 || F === 'tavola' && (this.bere.attiva ? !this.bere.inMano && !this.bere.posando : t < 0.98) ? 'mani' : F === 'tavola' && (this.bere.attiva ? this.fermi.via || this.fermi.vuole : false) ? 'sgabello' : F === 'tavola' && (this.bere.attiva ? !this.bere.posando : t < this.dura(this.id) + 0.75) ? 'tu' : 'banco', l = F === 'lavoro' ? sfuma(0, 1, t) : 0, g = Math.sin(this.scena.t * 0.35) * 0.08
    if (quale !== this.quale) { this.quale = quale; this.scena.salta = true; this.stacco = this.scena.t } const u = Math.min(1, (this.scena.t - this.stacco) / 4)
    if (quale === 'mani') { metti(pos, (alto ? -1.02 : -1.08) + 0.1 * u, 1.52, (alto ? 0.3 : 0.5) - 0.05 * u); const v = F === 'tavola' ? 1 : sfuma(this.attesa - 0.5, this.attesa, t); metti(mira, alto ? 0.1 : -0.06, alto ? 1.2 : 1.22, (alto ? -0.24 : -0.2) + 0.16 * v) }
    else if (quale === 'tu' || quale === 'sgabello') { // fra le inquadrature da cui si vede davvero, una a caso: niente pali, lanterne, gente o muri davanti
      const nome = quale === 'sgabello' ? 'sgabello' : CIBI[this.id].tipo === 'mangia' ? 'mangia' : 'beve', T = (this.tagli[nome + alto] ??= scegliTaglio(nome, alto, { libero: (x, h, z) => this.camera0(x, h, z), prima: this.ultimoTaglio?.[nome], forza: this.forzaTaglio })); (this.ultimoTaglio ??= {})[nome] = T.n; metti(pos, T.da[0] + T.va[0] * u, T.da[1], T.da[2] + T.va[1] * u); metti(mira, ...T.a); if (nome === 'sgabello') { const su = 1 - sfuma(0, 1, this.fermi.w); mira.y += 0.32 * su; pos.sub(mira).multiplyScalar(1 + 0.14 * su).add(mira) } } // in piedi la testa usciva dal quadro: la camera scende con te mentre ti siedi
    else if (alto) { metti(pos, -1.95 - 0.3 * l + g, 1.9 + 0.4 * l, 2.75 + 3.1 * l); metti(mira, 0.02, 0.72 + 0.25 * l, 0.12 + 0.8 * l) } else { metti(pos, -1.6 - 0.6 * l + g, 1.8 + 0.4 * l, 2.6 + 2.6 * l); metti(mira, 0.75 * (1 - l), 1.08 - 0.2 * l, 0.1 + 0.8 * l) }
    if (quale === 'mani') pos.sub(mira).multiplyScalar(alto ? 1.95 : 1.65 /* di più no: il palo e la lanterna del chiosco finiscono davanti */).add(mira) // un passo indietro: da vicinissimo si vedevano i difetti, non la persona
  }
}
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), SU = new THREE.Vector3(), GIRA_V = new THREE.Vector3(), ASSE = new THREE.Vector3(0, 1, 0), UNO = new THREE.Vector3(1, 1, 1), Q1 = new THREE.Quaternion(), DRITTO = new THREE.Quaternion(), GIRATO = verso([-0.35, 0, -0.94]), GIRO_MORSO = 1.12, BOCCONE = 1.2, PA = new THREE.Vector3(), QA = new THREE.Quaternion()
const corpoVai = (L, nome, dura) => L.corpo.vai(nome, dura), posto = (L) => L.posto.nome
