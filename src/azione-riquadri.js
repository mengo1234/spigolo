import {prossima} from './zaino-armi.js'
// Quello che si vede sullo schermo dell'azione: l'arma con i colpi, i lampeggianti del livello di ricerca, il bordo rosso quando ti colpiscono, il buio dell'arresto.
import { ARMI } from './armi.js'
const F = { // sagome disegnate a mano, una per oggetto
  pistola: '<path fill="#ccd6df" d="M17 7h45v10H39l-2 7h-7l-4 12H14l6-20h-3zm15 10-2 5h5l2-5z"/><path fill="#586772" d="M21 18h8l-5 16h-8zM18 5h5v3h-5zM57 5h4v3h-4z"/>',
  caccia: '<path d="M4 25l12-4 7 1 4-3h50v3H46l-3 4H28l-3 6-5 1-1-5-14 6z" fill="#8a4f28"/><path d="M27 17h50v3H27z" fill="#cfd6de"/><path d="M29 10h20v5H29zM26 11h4v3h-4zM48 9h5v7h-5zM33 15h3v3h-3zM43 15h3v3h-3z" fill="#fff"/>',
  doppietta: '<path d="M3 27l14-7 9-1v7l-8 2-14 8z" fill="#8a4f28"/><path d="M26 15h51v3H26zM26 19h51v3H26z" fill="#cfd6de"/><path d="M24 15h9v11h-9z" fill="#fff"/><path d="M33 22h17v4H33z" fill="#8a4f28"/>',
  biathlon: '<path d="M4 14h4v18H4zM8 18l14-2 26 2v5H33l-3 9h-5l1-8-8 1-3 6-7 1z" fill="#e6bd80"/><path d="M24 13h48v4H24z" fill="#fff"/><path d="M26 7h6v5h-6zM70 9h7v6h-7z" fill="#24b5c6"/><path d="M40 24h3v6h-3zM45 24h3v6h-3zM50 24h3v6h-3z" fill="#cfd6de"/>',
  neve: '<rect x="8" y="14" width="42" height="15" rx="7" fill="#24b5c6"/><path d="M50 14l22-5v25l-22-5z" fill="#fff"/><path d="M15 14L10 4h22l-5 10z" fill="#24b5c6"/><circle cx="16" cy="4" r="4" fill="#fff"/><circle cx="25" cy="4" r="4" fill="#fff"/><path d="M20 29h6l-3 9h-6zM40 29h5v8h-5z" fill="#fff"/>',
  granata: '<rect x="30" y="12" width="21" height="25" rx="10" fill="#6d8045"/><path d="M36 6h9v7h-9z" fill="#fff"/><path d="M45 6l11 5-2 13-3-1 1-10-8-3z" fill="#cfd6de"/><circle cx="29" cy="9" r="4" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M31 21h19M31 28h19" stroke="#4c5b2e" stroke-width="2"/>',
  granataNeve: '<circle cx="40" cy="23" r="14" fill="#f4f9ff"/><path d="M40 13v20M31.500 18l17 10M31.500 28l17-10" stroke="#5aa8e6" stroke-width="3" stroke-linecap="round"/><path d="M37 5h7v6h-7z" fill="#24b5c6"/>',
  fumogena: '<path d="M31 13h18v25H31z" fill="#7d8894"/><path d="M31 20h18v6H31z" fill="#fff"/><path d="M33 26l4-6h3l-4 6zM41 26l4-6h3l-4 6z" fill="#39424c"/><path d="M36 7h8v6h-8z" fill="#fff"/><path d="M44 7l9 4v17h-3V13l-7-3z" fill="#cfd6de"/><circle cx="22" cy="8" r="5" fill="#dfe5ea"/><circle cx="28" cy="3" r="5" fill="#dfe5ea"/><circle cx="15" cy="3" r="4" fill="#dfe5ea"/>',
  accecante: '<path d="M31 9h18v7H31zM31 30h18v7H31z" fill="#cfd6de"/><path d="M33 16h3v14h-3zM38.500 16h3v14h-3zM44 16h3v14h-3z" fill="#fff"/><path d="M36 3h8v6h-8z" fill="#fff"/><path d="M44 3l9 4v18h-3V9l-7-3z" fill="#2f6fb5"/><path d="M20 12l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM62 24l1.500 4.500L68 30l-4.500 1.500L62 36l-1.500-4.500L56 30l4.500-1.500z" fill="#ffe27a"/>',
  botti: '<path d="M20 16h40v20H20z" fill="#d6202a"/><path d="M20 22h40v4H20z" fill="#ffd24a"/><path d="M27 16V7h5v9zM37 16V4h5v12zM47 16V7h5v9z" fill="#fff"/><path d="M29 5l1-4M39 2V-2M49 5l1-4" stroke="#ffd24a" stroke-width="2.4" stroke-linecap="round"/>',
}
// come si usa col corpo: braccia avanti e la mano che tira indietro; il braccio che lancia
const GESTO = { arma: '<svg viewBox="0 0 100 78"><circle cx="38" cy="14" r="9" class="p"/><path d="M38 26v26l-10 22M38 52l12 22M38 32l22-2 24-2M38 32l14 8 14-9"/><path class="v" d="M70 44H48m8-8-9 8 9 8"/></svg>', lancio: '<svg viewBox="0 0 100 78"><circle cx="40" cy="16" r="9" class="p"/><path d="M40 28v24l-10 22M40 52l12 22M40 33l-16 10M40 33l18-10-2-14"/><path class="v" d="M64 8c14 2 22 10 24 24m-8-7 8 8 7-9"/></svg>' }
const STILE = `#armaBox{--l:clamp(104px,27vmin,210px);position:absolute;z-index:4;right:calc(16px + var(--dx,0px));bottom:calc(max(206px,13.5vmin + 96px) + var(--giu,0px));width:calc(var(--l)*1.25);border-radius:calc(var(--l)*.2);padding:calc(var(--l)*.07) calc(var(--l)*.06) calc(var(--l)*.05);background:linear-gradient(180deg,#35455e,#1a2432);border:4px solid #fff;box-shadow:0 7px 0 rgba(14, 20, 30,.55),0 14px 26px rgba(24, 34, 50,.4);color:#fff;opacity:0;transform:translateX(130%) rotate(6deg);transition:transform .3s,opacity .2s;pointer-events:none;-webkit-tap-highlight-color:transparent}
#armaBox.su{opacity:1;transform:none;pointer-events:auto;transition:transform .42s cubic-bezier(.2,1.7,.4,1),opacity .12s}#armaBox .ogg{width:100%;display:block;filter:drop-shadow(0 4px 0 rgba(0,0,0,.35))}#armaBox .n{position:absolute;right:-14px;top:-14px;min-width:1.5em;text-align:center;border-radius:1em;background:#fff;color:#1e2b3f;font:700 calc(var(--l)*.27)/1.45 var(--t,sans-serif);box-shadow:0 4px 0 rgba(14, 20, 30,.4)}
#armaBox .fig{height:0;overflow:hidden;transition:height .3s}#armaBox.nuova .fig{height:calc(var(--l)*.62)}#armaBox .fig svg{height:calc(var(--l)*.6);margin:0 auto;display:block;fill:none;stroke:#fff;stroke-width:8;stroke-linecap:round;stroke-linejoin:round}#armaBox .fig .p{fill:#fff;stroke:none}#armaBox .fig .v{stroke:#ffd24a;stroke-width:6}#armaBox .altra{position:absolute;right:-10px;bottom:-12px;width:42%;padding:3px;border-radius:16px;background:#35455e;border:3px solid #fff;display:none}#armaBox.due .altra{display:block}#armaBox .altra svg{display:block;width:100%}
#ricercato{position:absolute;z-index:4;right:calc(12px + var(--dx,0px));top:calc(100px + var(--su,0px) + clamp(132px,35vmin,270px));width:clamp(132px,35vmin,270px);display:flex;justify-content:center;gap:4%;opacity:0;transform:translateY(-12px);transition:opacity .25s,transform .35s cubic-bezier(.2,1.7,.4,1);pointer-events:none}#ricercato.su{opacity:1;transform:none}
#ricercato i{flex:1;aspect-ratio:.82;border-radius:46% 46% 16% 16%;background:#24344d;border:3px solid #fff;box-shadow:0 4px 0 rgba(14, 20, 30,.5)}#ricercato i.si:nth-child(odd){background:#2d66ff;animation:lampo .62s infinite}#ricercato i.si:nth-child(even){background:#ff2f3a;animation:lampo .62s -.31s infinite}#ricercato.calma i.si{animation-duration:1.5s}@keyframes lampo{0%,46%{filter:brightness(1.45) drop-shadow(0 0 9px currentColor)}50%,100%{filter:brightness(.6)}}
#feriteBox{position:absolute;inset:0;z-index:0;pointer-events:none;opacity:0}#feriteBox canvas{width:100%;height:100%;display:block}#presaBox{position:absolute;inset:0;z-index:3;pointer-events:none;opacity:0;box-shadow:inset 0 0 calc(16vmin) 2vmin #1f4be0}#buioBox{position:absolute;inset:0;z-index:8;background:#050a14;opacity:0;pointer-events:none}
.inPausa #armaBox,.cartina #armaBox,.seggiovia #armaBox,.cartina #ricercato,.cartina #feriteBox,.cartina #presaBox,.inPausa #ricercato{opacity:0;pointer-events:none}
/* con le levette sta a sinistra, sopra la levetta: a destra ci sono i tasti */
.leva #armaBox{right:auto;left:calc(12px + var(--sx,0px));bottom:calc(clamp(118px,34vmin,184px) + 104px + var(--giu,0px));transform:translateX(-130%) rotate(-6deg)}.leva #armaBox.su{transform:none}.leva:not([data-leva=tocco]) #armaBox{bottom:calc(84px + var(--giu,0px))}
@media (orientation:landscape){#armaBox{--l:clamp(80px,21vmin,190px);right:auto;left:calc(clamp(86px,17.5vmin,190px) + 22px + var(--sx,0px));bottom:calc(16px + var(--giu,0px));transform:translateY(130%)}.leva[data-leva=tocco] #armaBox{left:calc(clamp(118px,34vmin,184px) + 40px + var(--sx,0px));bottom:calc(16px + var(--giu,0px))}#ricercato{top:calc(12px + var(--su,0px));right:calc(clamp(132px,35vmin,270px) + 150px + var(--dx,0px));width:clamp(120px,30vmin,230px)}}
@media (orientation:landscape) and (max-height:520px){body:not(.leva) #armaBox{--l:62px;left:calc(92px + var(--sx,0px));border-width:3px}#armaBox .n{right:-10px;top:-12px}}`

export class Riquadro {
  constructor(azione) { this.az = azione }
  prepara() {
    if (this.pronto || typeof document === 'undefined') return; this.pronto = true; const s = document.createElement('style'); s.textContent = STILE; document.head.append(s); const dove = document.getElementById('minimappa').parentElement, metti = (id, html = '') => { const e = document.createElement('div'); e.id = id; e.innerHTML = html; dove.append(e); return e }
    this.fer = metti('feriteBox'); dove.prepend(this.fer); this.pre = metti('presaBox'); this.ric = metti('ricercato', '<i></i>'.repeat(5)); this.box = metti('armaBox', '<svg class="ogg" viewBox="0 -3 80 43"></svg><div class="fig"></div><span class="n"></span><span class="pile" aria-hidden="true"></span><span class="altra"><svg viewBox="0 -3 80 43"></svg></span>'); this.bui = metti('buioBox'); this.da = metti('daDove', '<i></i>')
    this.box.setAttribute('role', 'button'); this.box.setAttribute('aria-label', 'Cambia arma'); this.box.onclick = (e) => { e.stopPropagation(); this.az.scambia() }
  }
  arma(nuova) {
    if (!this.pronto) return; const A = this.az.armi, G = this.az.granate, a = A.arma, l = G.ho, lancio = l && (A.uso === 'lancio' || !a), ora = lancio ? l : a, altra = A.zaino?.length>1 ? prossima(A,l) : lancio ? a : a && l ? l : null, B = this.box
    B.classList.toggle('su', !!ora); B.classList.toggle('due', !!altra); if (!ora) return
    if (this.id !== ora.id) { this.id = ora.id; B.querySelector('.ogg').innerHTML = F[ora.id]; B.querySelector('.fig').innerHTML = GESTO[lancio ? 'lancio' : 'arma'] } if (altra) B.querySelector('.altra svg').innerHTML = F[altra.id]; this.conta(ora, lancio)
    if (nuova) { B.classList.add('nuova'); clearTimeout(this.via); this.via = setTimeout(() => B.classList.remove('nuova'), 6000) }
  }
  /** Quanti colpi restano: il numero e una fila di bossoli, che si svuota da destra; gli ultimi due in rosso. A ogni sparo il riquadro rincula. */
  conta(ora, lancio) {
    const n = ora.colpi ?? ora.quante ?? 0, B = this.box, P = B.querySelector('.pile'), tutti = Math.max(n, lancio ? n : ARMI[ora.id]?.colpi ?? n), chiave = `${ora.id}${tutti}`; B.querySelector('.n').textContent = n || (lancio ? '' : 0)
    if (this.pileDi !== chiave) { this.pileDi = chiave; P.innerHTML = '<i></i>'.repeat(Math.min(14, tutti)); P.className = `pile ${ora.id}`; this.erano = n } [...P.children].forEach((e, i) => e.classList.toggle('via', i >= n)); B.classList.toggle('pochi', !lancio && n <= Math.min(2, tutti - 1))
    if (n < this.erano) B.animate?.([{ transform: 'translateX(-7%) rotate(-3deg) scale(1.06)' }, { transform: 'none' }], { duration: 190, easing: 'cubic-bezier(.2,1.4,.4,1)' }); this.erano = n
  }
  stelle(n, su) { if (!this.pronto) return; this.ric.classList.toggle('su', n > 0); this.ric.setAttribute('aria-label', n ? `Ricercato, livello ${n}` : ''); [...this.ric.children].forEach((e, i) => e.classList.toggle('si', i < n)); if (su && n) this.ric.animate?.([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,1.7,.4,1)' }) }
  /** Il sangue sulla lente: gocce che si fondono e colano, dai bordi verso il centro; sottile e trasparente ai margini, quasi nero dov'è spesso. Si ridipinge a ogni ferita nuova. */
  dipingi() {
    const L = 760 / Math.max(innerWidth, innerHeight), W = Math.round(innerWidth * L), H = Math.round(innerHeight * L), t = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = t.getContext('2d', { willReadFrequently: true }), caso = (a = 0, b = 1) => a + (b - a) * Math.random()
    this.dipinto = `${innerWidth}x${innerHeight}`; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'
    const goccia = (u, v, r, forza = 1, lunga = 1, giro = 0) => { x.save(); x.translate(u, v); x.rotate(giro); x.scale(1, lunga); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(255,255,255,${0.62 * forza})`); g.addColorStop(0.45, `rgba(255,255,255,${0.4 * forza})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore() }
    const bordo = () => { const q = caso() * 2 * (W + H); return q < W ? [q, 0] : q < W + H ? [W, q - W] : q < 2 * W + H ? [q - W - H, H] : [0, q - 2 * W - H] }, M = Math.min(W, H)
    for (let n = 0; n < 9; n++) { // ogni schizzo: una macchia irregolare, gocce sempre più piccole lontano da lì, ogni tanto una colata
      const [u, v] = bordo(), dentro = Math.atan2(H / 2 - v, W / 2 - u) + caso(-0.7, 0.7), R = M * caso(0.025, 0.07), c = Math.cos(dentro), k = Math.sin(dentro)
      for (let i = 0; i < 9; i++) { const a = caso(0, 6.283), l = R * caso(0, 1.1); goccia(u + Math.cos(a) * l + c * R * 0.4, v + Math.sin(a) * l + k * R * 0.4, R * caso(0.35, 0.95)) }
      for (let i = 0; i < 26; i++) { const q = caso() ** 1.6, l = R * (1.3 + 6 * q), a = dentro + caso(-0.5, 0.5) * (1.3 - q), r = R * caso(0.05, 0.26) * (1 - 0.6 * q) + 1.4; goccia(u + Math.cos(a) * l, v + Math.sin(a) * l, r, 1.25, caso(1, 1 + 1.6 * q), a - Math.PI / 2) }
      if (n % 3 === 0 && v < H * 0.7) { let a = u + c * R * 0.6, b = v + k * R * 0.5, r = R * 0.26; const giu = M * caso(0.12, 0.34); for (let l = 0; l < giu; l += r * 0.4) { a += caso(-0.25, 0.25); goccia(a, b + l, r * (1 - 0.45 * l / giu), 0.55) } goccia(a, b + giu, r * 1.35, 1, 1.35) }
    }
    const d = x.getImageData(0, 0, W, H), p = d.data, F = new Float32Array(W * H), liscio = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }; for (let i = 0; i < F.length; i++) F[i] = p[i * 4] / 255
    for (let j = 0, i = 0; j < H; j++) for (let k = 0; k < W; k++, i++) {
      const v = F[i], a = liscio(0.2, 0.36, v), spesso = liscio(0.3, 1, v), gx = (F[i - 2] ?? 0) - (F[i + 2] ?? 0), gy = (F[i - 2 * W] ?? 0) - (F[i + 2 * W] ?? 0), luce = a * liscio(0.10, 0.20, -(gx * 0.5 + gy)) * liscio(0.42, 0.7, v) * 0.35
      const u = k / W * 2 - 1, w = j / H * 2 - 1, r = Math.pow(Math.abs(u) ** 3 + Math.abs(w) ** 3, 1 / 3), velo = liscio(0.6, 1.2, r) * 0.5 * (1 - a), A = a * (0.66 + 0.3 * spesso) + velo, q = a / (a + velo + 1e-6)
      p[i * 4] = (124 - 82 * spesso) * q + 62 * (1 - q) + luce * 190; p[i * 4 + 1] = 3 * q + 2 * (1 - q) + luce * 165; p[i * 4 + 2] = 5 * q + 5 * (1 - q) + luce * 165; p[i * 4 + 3] = 255 * Math.min(1, A)
    }
    x.putImageData(d, 0, 0); this.fer.replaceChildren(t)
  }
  passo() {
    if (!this.pronto) return; const z = this.az, C = z.carabinieri, k = Math.min(1, z.ferite * 1.7 + z.dolore * 0.8) * (z.io.sangue ? 1 : 0.35); if (k > 0.01 && (!(this.kf > 0) || this.dipinto !== `${innerWidth}x${innerHeight}`)) this.dipingi(); const metti = (e, n, v) => { v = Math.round(v * 50) / 50; if (this[n] !== v) { this[n] = v; e.style.opacity = v } }
    metti(this.da, 'kd', Math.min(1, z.dolore * 1.4)); if (this.kd > 0 && z.daDove !== this.daEra) { this.daEra = z.daDove; this.da.style.transform = `translate(-50%, -50%) rotate(${z.daDove}rad)` } // da che parte è arrivato
    metti(this.fer, 'kf', k); metti(this.pre, 'kp', C.arresto ? 0 : (C.caccia?.presa ?? 0) * 0.85); metti(this.bui, 'kb', C.buio ?? 0); const calma = C.caccia?.stato === 'cerca'; if (calma !== this.calma) { this.calma = calma; this.ric.classList.toggle('calma', calma) }
  }
}
