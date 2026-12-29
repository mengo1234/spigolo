// I suoni dell'azione, campioni e sintesi: lo schiocco, il tuono in petto e la valle che risponde; botti, urla, sirena, motori.
import { vivo } from './vivo.js'
import { fila } from './scoppi.js'
import { ARMI_SUONO, gesto } from './armi-sintesi.js'
import { cuoci, quante, frequenza, DISPENSA, SCORTE } from './armi-ricette.js'
const caso = (a, b) => a + (b - a) * Math.random(), limita = (x, a, b) => Math.min(b, Math.max(a, x))
/** Quanto pesa ogni posto nella coda del colpo, e quanto si prende la neve fresca (0 niente, 1 tutto). */
const POSTI = { conca: 0.8, cresta: 0.55, bosco: 0.6, paese: 0.95, dentro: 1.05 }
/** Il ferro che si muove da solo o a mano fra un colpo e l'altro: secondi dopo lo sparo, e quanto dura. Chi anima l'arma legge questi. */
export const CICLO = { pompa: { t: 0.2, dura: 0.42, nome: 'arma', pezzo: 'pompa' }, caccia: { t: 0.26, dura: 0.62, nome: 'arma', pezzo: 'otturatore' }, cecchino: { t: 0.55, dura: 0.95, nome: 'arma', pezzo: 'leva' }, biathlon: { t: 0.1, dura: 0.3, nome: 'arma', pezzo: 'otturatore' } }
export class SuoniAzione {
  constructor(suono) { this.banco = new Map(); this.sparato = {}; this.s = suono }
  get s() { return this.s_ }
  set s(v) { this.s_ = v; if (v?.c) this.accendi() }
  get c() { return this.s?.c }
  // ───────── La dispensa: i suoni si cuociono a parte (src/armi-suoni.worker.js); se uno serve prima, si fa al volo
  accendi() {
    if (this.forno !== undefined) return; this.forno = null; if (typeof Worker === 'undefined') return
    try { const F = new Worker(new URL('./armi-suoni.worker.js', import.meta.url), { type: 'module' }), attese = []; let n = 0
      F.onmessage = ({ data }) => { this.riponi(attese[data.n], data.L); attese[data.n] = null }; F.onerror = () => { this.forno = null }
      this.forno = (ricetta) => { attese[n] = ricetta; F.postMessage({ n: n++, R: this.c.sampleRate, ricetta }) }
    } catch { this.forno = null }
    if (this.forno) for (const q of DISPENSA) this.prenota(q)
  }
  scaffale(q) { const k = q.join(' '); let S = this.banco.get(k); if (!S) this.banco.set(k, S = { L: [], chiesti: 0, ultimo: -1 }); return S }
  riponi(q, L) { const c = this.c; if (!c) return; const b = c.createBuffer(L.length, L[0].length, frequenza(q, c.sampleRate)); L.forEach((y, i) => b.getChannelData(i).set(y)); this.scaffale(q).L.push(b); return b }
  prenota(q) { const S = this.scaffale(q); while (this.forno && S.chiesti < quante(q)) { S.chiesti++; this.forno(q) } return S }
  /** Una versione di questo suono, mai la stessa di prima. */
  prendi(q) {
    const S = this.prenota(q); if (!S.L.length || (!this.forno && S.L.length < quante(q))) { this.riponi(q, cuoci(this.c.sampleRate, q)); if (!this.forno) S.ultimo = S.L.length - 2 }
    const n = S.L.length; let i = Math.floor(Math.random() * (n - 1)); if (i >= S.ultimo) i++; if (n === 1) i = 0; else i %= n; if (!this.forno && n < quante(q)) i = n - 1; S.ultimo = i; return S.L[i]
  }
  /** Prima che serva: chi prende in mano un'arma la fa preparare tutta. */
  prepara(id, sequenza = null) {
    if (!this.c || !this.forno) return; if (ARMI_SUONO[id]) this.prenota(['colpo', id]); for (const q of SCORTE[id] ?? []) this.prenota(q)
    const C = CICLO[id]; for (const m of [...(sequenza?.momenti ?? []), ...(C ? [C] : [])]) { const G = gesto(id, m.nome, m.pezzo); if (G) this.prenota(['gesto', G, +m.dura.toFixed(2)]) }
  }
  /** Suona una ricetta a `d` metri. Da lontano arriva dopo, più piano e senza acuti: l'aria e la neve li mangiano per primi. */
  suona(q, vol, { d = 0, pan = 0, quando = 0, passo = 1, hz = 20000, vicino = 28, ripeti = false } = {}) {
    if (!this.c) return null; const c = this.c, l = vol / (1 + d / vicino); if (l < 0.003) return null
    const t = c.currentTime + quando + Math.min(3, d / 340), s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(), f = Math.min(hz, 21000 / (1 + (d / 26) ** 1.35)); s.buffer = this.prendi(q); s.playbackRate.value = passo * caso(0.965, 1.035); s.loop = ripeti; p.pan.value = limita(pan, -1, 1); g.gain.value = l * caso(0.9, 1.06)
    let e = s; if (f < 15000) { const k = c.createBiquadFilter(); k.type = 'lowpass'; k.frequency.value = Math.max(220, f); k.Q.value = -1; e = s.connect(k) } e.connect(g).connect(p).connect(this.s.g); s.start(t); return { s, g, p, t, l }
  }
  /** Dove siamo, da src/luoghi.js: i due posti che pesano di più e quanta neve fresca c'è attorno. */
  posto() {
    const L = this.s?.posto, P = L?.pesi; if (L?.dentro) return { fresca: 0, dove: [['dentro', 1]] }; const v = P ? Object.entries(P).filter(([k, x]) => POSTI[k] && x > 0.12).sort((a, b) => b[1] - a[1]).slice(0, 2) : []
    if (!v.length) return { fresca: L?.fresca ?? 0, dove: [['conca', 1]] }; const T = Math.max(1, v.reduce((a, q) => a + q[1], 0)); return { fresca: L.fresca ?? 0, dove: v.map(([k, x]) => [k, x / T]) }
  }
  rumore() { if (!this.b) { const c = this.c, n = c.sampleRate * 2; this.b = c.createBuffer(1, n, c.sampleRate); const d = this.b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1 } return this.b }
  /** Un soffio di rumore. */
  soffio(f0, f1, dur, vol, { tipo = 'lowpass', q = 0.7, quando = 0, attacco = 0.002, pan = 0 } = {}) {
    if (!this.c || vol < 0.002) return; const c = this.c, t = c.currentTime + quando, s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = this.rumore(); s.loop = true; k.type = tipo; k.Q.value = q; p.pan.value = pan
    k.frequency.setValueAtTime(f0, t); k.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attacco); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); s.connect(k).connect(g).connect(p).connect(this.s.g); s.start(t, Math.random()); s.stop(t + dur + 0.05)
  }
  tono(f0, f1, dur, vol, { tipo = 'sine', quando = 0, pan = 0, attacco = 0.004, vibra = 0 } = {}) {
    if (!this.c || vol < 0.002) return; const c = this.c, t = c.currentTime + quando, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(); o.type = tipo; p.pan.value = pan; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur)
    if (vibra) { const l = c.createOscillator(), m = c.createGain(); l.frequency.value = 7 + Math.random() * 4; m.gain.value = f0 * vibra; l.connect(m).connect(o.frequency); l.start(t); l.stop(t + dur) }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attacco); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); o.connect(g).connect(p).connect(this.s.g); o.start(t); o.stop(t + dur + 0.05)
  }
  /** Uno sparo a `d` metri: schiaffo, gas, petto e ferro sono nel campione; la coda è quella del posto; in mano si sente anche l'arma che lavora. */
  sparo(id, d = 0, pan = 0) {
    if (!this.c) return; if (!ARMI_SUONO[id]) id = 'caccia'; const W = ARMI_SUONO[id], ora = this.c.currentTime, prima = ora - (this.sparato[id] ?? -9), raffica = prima < 0.28; this.sparato[id] = ora
    const { fresca, dove } = this.posto(), quando = raffica ? caso(0, 0.006) : 0
    this.suona(['colpo', id], 0.86 * W.forza * (raffica ? caso(0.8, 1.02) : 1), { d, pan: pan + (raffica ? caso(-0.05, 0.05) : 0), quando, passo: raffica ? caso(0.97, 1.03) : 1, hz: 21000 - 9000 * fresca })
    // la coda: più lontano è il colpo, più la valle pesa rispetto allo schiaffo. In raffica i colpi dopo il primo la tengono viva senza rifarla da capo
    const l = Math.sqrt(1 / (1 + d / 28)) * Math.min(1, 25 / (1 + d / 28)); for (const [k, x] of dove) this.coda(k, 0.5 * W.coda * POSTI[k] * Math.sqrt(x) * l * (1 - 0.78 * fresca) * (raffica ? 0.3 : 1), { d, pan, passo: limita(1.12 - 0.16 * W.coda, 0.8, 1.12), fresca, quando })
    if (W.eco && !raffica) for (const [k, x] of dove) if (k === 'conca' || k === 'cresta') this.coda(k, 0.24 * W.eco * POSTI[k] * Math.sqrt(x) * l * (1 - 0.78 * fresca), { d: d + 260, pan: -pan, passo: 0.8, fresca, quando: caso(1, 1.35) - Math.min(3, (d + 260) / 340) + Math.min(3, d / 340) }) // il versante di fronte, più tardi e più scuro
    if (d < 3 && CICLO[id]) { const C = CICLO[id]; this.momento(id, C.nome, C.dura, C.pezzo, C.t) }
  }
  coda(k, vol, { d = 0, pan = 0, passo = 1, fresca = 0, quando = 0 } = {}) {
    if (vol < 0.003) return; const c = this.c, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(), f = c.createBiquadFilter(), t = c.currentTime + quando + Math.min(3, d / 340); s.buffer = this.prendi(['coda', k]); s.playbackRate.value = passo * caso(0.93, 1.07); f.type = 'lowpass'; f.Q.value = -1; f.frequency.value = 7600 * (1 - 0.75 * fresca) / (1 + d / 300); g.gain.value = vol * caso(0.85, 1.12); p.pan.value = limita(pan * 0.25 + caso(-0.15, 0.15), -1, 1); s.connect(f).connect(g).connect(p).connect(this.s.g); s.start(t)
  }
  /** Un momento della ricarica (src/ricarica-armi.js): lo chiama chi muove la mano, quando comincia. Così mano, pezzo e suono sono la stessa cosa. */
  momento(id, nome, dura = 0.3, pezzo = null, quando = 0) { const G = gesto(id, nome, pezzo); if (G) this.suona(['gesto', G, +dura.toFixed(2)], G.startsWith('arma_') ? 0.42 : 0.34, { quando, vicino: 9 }) }
  /** Qualcosa tocca terra. che: bossolo, cartuccia, caricatore, serbatoio, granata. dove: neve, legno, asfalto. */
  cade(che, dove = 'neve', d = 1.5, pan = 0, quando = 0) { this.suona(['cade', che, dove], 0.4, { d, pan, quando, vicino: 6 }) }
  neve() { this.suona(['suono', 'tubo'], 0.6, { passo: 1.25 }); this.soffio(260, 1300, 0.16, 0.45, { tipo: 'bandpass', q: 1.1 }) }
  vuoto() { this.suona(['gesto', 'vuoto', 0.1], 0.4) }
  /** Tutta la ricarica in un colpo solo, per chi non ha ancora i momenti veri. Subito dopo uno sparo il ferro è già in sparo(). */
  ricarica(id) {
    if (!id || !this.c) return; const appena = this.c.currentTime - (this.sparato[id] ?? -9) < 0.05; if (appena && id !== 'doppietta') return
    const L = id === 'doppietta' ? [['apre', 0.34, 0.2], ['butta', 0.2, 0.5], ['infila', 0.36, 0.75], ['chiude', 0.26, 1.15]] : id === 'neve' || id === 'vernice' ? [['infila', 0.4, 0.05]] : id === 'pompa' ? [['infila', 0.28, 0], ['arma', 0.42, 0.34]] : [['infila', 0.34, 0], ['arma', 0.3, 0.38]]; for (const [n, dura, t] of L) this.momento(id, n, dura, null, t)
  }
  bossolo() { this.cade('bossolo', 'neve', 1.5, 0.3, 0.42) }
  // ───────── La vernice
  /** Una palla che parte. */
  vernice(d = 0, pan = 0) { this.suona(['suono', 'tubo'], 0.62, { d, pan }); if (this.c && this.c.currentTime - (this.sparato.vernice ?? -9) > 0.4 && d < 30) for (const [k, x] of this.posto().dove) this.coda(k, 0.045 * x, { d }); if (this.c) this.sparato.vernice = this.c.currentTime }
  /** Il getto tenuto premuto: 0 spento, 1 pieno. Si può chiamare a ogni quadro. denso 0..1: col gelo rallenta e borbotta più in basso. */
  getto(forza = 0, denso = 0) { this.giro('getto', 'getto', 0.34 * Math.sqrt(limita(forza, 0, 1)), { passo: (0.86 + 0.2 * forza) * (1 - 0.22 * denso), hz: 5200 + 9000 * forza }); if (forza > 0.02 !== !!this.gettava) { this.gettava = forza > 0.02; if (this.gettava) this.suona(['suono', 'tubo'], 0.3, { passo: 0.9 }); else this.suona(['suono', 'cola'], 0.1, { passo: 1.3 }) } }
  /** dove: neve, giacca, legno, vetro. Sul duro poi cola. */
  spiaccica(dove = 'neve', d = 3, pan = 0, k = 1) { if (dove === 'casco') dove = 'legno'; if (dove === 'maschera') dove = 'vetro'; this.suona(['suono', 'spiaccica', ['neve', 'giacca', 'legno', 'vetro'].includes(dove) ? dove : 'legno'], 0.6 * k, { d, pan, passo: 1.12 - 0.14 * k, vicino: 14 }); if (dove !== 'neve' && d < 9 && k > 0.5) this.suona(['suono', 'cola'], 0.16 * k, { d, pan, quando: 0.35, vicino: 5 }) }
  // ───────── Le granate
  spoletta() { this.suona(['suono', 'spoletta'], 0.42) }
  leva(pan = 0.2) { this.suona(['suono', 'leva'], 0.4, { pan }) }
  rimbalzo(dove = 'neve', d = 5, pan = 0, k = 1) { this.cade('granata', dove, d / Math.max(0.3, k), pan) }
  /** Il fumo che soffia o il fuoco che resta. chi: la granata. Ogni quadro con d e pan; forza 0 quando finisce. */
  soffia(chi, forza, d = 5, pan = 0) { this.giro(chi, 'fumo', 0.3 * forza / (1 + d / 12), { pan, hz: 16000 / (1 + d / 25), passo: 0.8 + 0.2 * forza }) }
  brucia(chi, forza, d = 5, pan = 0) { if (forza > 0 && !this.giri?.has(chi)) this.suona(['suono', 'vampata'], 0.7, { d, pan }); this.giro(chi, 'fuoco', 0.4 * forza / (1 + d / 12), { pan, hz: 14000 / (1 + d / 25) }) }
  /** L'accecante: schiocco, poi le orecchie. k 0..1: quanto ti ha preso (dietro un muro o di spalle meno). */
  acceca(d = 3, pan = 0, k = Math.max(0, 1 - d / 14)) { this.suona(['suono', 'lampo'], 0.95, { d, pan }); if (this.c) for (const [q, x] of this.posto().dove) this.coda(q, 0.4 * POSTI[q] * Math.sqrt(x) / Math.sqrt(1 + d / 28), { d, pan }); if (k > 0.05) this.ovatta(k, 1.5) }
  attacca(d = 3, pan = 0) { this.suona(['suono', 'colla'], 0.55, { d, pan, vicino: 14 }) }
  conta(d = 3, pan = 0) { this.suona(['suono', 'conta'], 0.4, { d, pan, vicino: 10 }) }
  /** Un suono che resta finché dura: si accende da solo e si stacca quando il volume è zero, così da fermo non costa niente. */
  giro(chi, che, vol, { pan = 0, hz = 18000, passo = 1 } = {}) {
    if (!this.c) return; const G = this.giri ??= new Map(), c = this.c, t = c.currentTime; let q = G.get(chi)
    if (!q) { if (vol < 0.003) return; const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = this.prendi(['suono', che]); s.loop = true; k.type = 'lowpass'; k.Q.value = -1; k.frequency.value = hz; g.gain.value = 0; p.pan.value = pan; s.connect(k).connect(g).connect(p).connect(this.s.g); s.start(t, Math.random() * s.buffer.duration); G.set(chi, q = { s, k, g, p }) }
    if (vol < 0.003) { q.g.gain.setTargetAtTime(0, t, 0.06); q.s.stop(t + 0.5); G.delete(chi); return }
    q.g.gain.setTargetAtTime(vol, t, 0.035); q.k.frequency.setTargetAtTime(hz, t, 0.06); q.p.pan.setTargetAtTime(limita(pan, -1, 1), t, 0.05); q.s.playbackRate.setTargetAtTime(passo, t, 0.06)
  }
  colpito(l = 1) { this.soffio(900, 120, 0.13, 0.55 * l); this.tono(120, 60, 0.12, 0.3 * l) }
  legno(l = 1) { this.suona(['cade', 'granata', 'legno'], 0.5 * l, { passo: 0.8 }); this.soffio(1800, 500, 0.09, 0.3 * l, { tipo: 'bandpass', q: 2.2 }) }
  // ───────── Il cecchino
  /** Un colpo che arriva da lontano. d: metri da chi spara. passa: metri fra te e la traiettoria (99: non ti riguarda). La palla corre più del suono: prima la frustata e il segno, poi il botto. Torna i secondi di ognuno. */
  arrivo(id, d, { pan = 0, passa = 99, segno = null, dSegno = 5, panSegno = pan } = {}) {
    const palla = d / 850, T = { frusta: null, segno: null, botto: Math.min(3, d / 340) }; if (!this.c) return T
    if (passa < 18) { this.suona(['suono', 'frusta'], 0.9 / (1 + passa / 3.5), { pan: -pan * 0.6, quando: T.frusta = palla + passa / 340, hz: 20000 / (1 + passa / 7) }) }
    if (segno) { T.segno = palla + Math.min(3, dSegno / 340); this.suona(['suono', 'segno', ['neve', 'legno', 'ferro', 'sasso'].includes(segno) ? segno : 'neve'], 0.7, { d: dSegno, pan: panSegno, quando: palla, vicino: 16 }) }
    this.sparo(id, d, pan); return T
  }
  /** Il segno del tuo colpo, là in fondo: la palla ci mette il suo tempo, il suono torna dopo. */
  segno(dove = 'neve', d = 200, pan = 0) { this.suona(['suono', 'segno', ['neve', 'legno', 'ferro', 'sasso'].includes(dove) ? dove : 'neve'], 0.85, { d, pan, quando: d / 850, vicino: 60 }) }
  /** Fiato trattenuto dietro il mirino. A ogni quadro: k da 0,01 (appena preso) a 1 (non ne ha più); 0 quando lo lascia. */
  trattieni(k = 0) {
    if (!this.c) return; const t = this.c.currentTime, F = this.fiato_ ??= { su: false, k: 0, poi: 0 }
    if (k > 0 && !F.su) { F.su = true; F.poi = t + 0.95; this.suona(['suono', 'inspira'], 0.32) } else if (k <= 0 && F.su) { F.su = false; this.suona(['suono', 'espira'], 0.26 + 0.3 * F.k, { passo: 0.96 + 0.16 * F.k }) }
    if (F.su) { F.k = limita(k, 0, 1); if (t >= F.poi) { F.poi = t + 1.02 - 0.42 * F.k; this.suona(['suono', 'battito'], 0.3 + 0.35 * F.k) } } // più resiste, più il cuore corre e si sente
  }
  /** Un respiro normale con l'occhio al mirino: dentro vero o falso. */
  respira(dentro, k = 0.5) { this.suona(['suono', dentro ? 'inspira' : 'espira'], 0.08 + 0.16 * k, { passo: 0.92 + 0.16 * k }) }
  sibilo(pan) { this.soffio(5200, 1300, 0.16, 0.25, { tipo: 'bandpass', q: 7, pan }) }
  /** Un urlo inventato: due corde con le formanti che scendono. */
  urlo(d = 5, pan = 0, acuto = Math.random()) {
    if (this.s?.effetti?.urlo(d, pan, acuto)) return
    if (!this.c) return; const l = 0.17 / (1 + d / 16), f = 300 + 420 * acuto, dur = 0.5 + Math.random() * 0.7, c = this.c, t = c.currentTime + Math.min(0.3, d / 340), o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(), v = c.createOscillator(), vm = c.createGain(); if (l < 0.012) return
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.8, t); o.frequency.linearRampToValueAtTime(f * 1.35, t + 0.09); o.frequency.linearRampToValueAtTime(f * 0.85, t + dur); v.frequency.value = 6 + Math.random() * 5; vm.gain.value = f * 0.035; v.connect(vm).connect(o.frequency); p.pan.value = pan
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(l, t + 0.05); g.gain.setValueAtTime(l, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); for (const [F, k] of [[850 + 250 * acuto, 1], [1500 + 700 * acuto, 0.7], [3000, 0.3]]) { const b = c.createBiquadFilter(), q = c.createGain(); b.type = 'bandpass'; b.frequency.value = F; b.Q.value = 6; q.gain.value = k * 2.4; o.connect(b).connect(q).connect(g) }
    g.connect(p).connect(this.s.g); for (const q of [o, v]) { q.start(t); q.stop(t + dur + 0.05) }
  }
  lamento(d = 4) { this.tono(210 + Math.random() * 60, 150, 0.7, 0.07 / (1 + d / 8), { tipo: 'sawtooth', attacco: 0.15, vibra: 0.02 }) }
  botto(d = 0) { this.sparo('botto', d); this.soffio(3000, 200, 1.4, 0.35 / (1 + d / 30), { quando: 0.12 + d / 340, attacco: 0.15 }) } // e la neve che ricade
  scoppietta(d = 0) { for (let i = 0; i < 7; i++) this.soffio(6000, 1200, 0.06, 0.2 / (1 + d / 40), { quando: Math.random() * 0.5, tipo: 'bandpass' }) }
  fischietto() { for (const q of [0, 0.22]) this.tono(2650, 2750, 0.17, 0.12, { tipo: 'square', quando: q, vibra: 0.03 }) }
  manette() { vivo.manda('manette'); for (const q of [0, 0.06, 0.12, 0.5, 0.56]) this.soffio(3800, 3000, 0.03, 0.3, { tipo: 'bandpass', q: 7, quando: q }) }
  radio() { this.soffio(1800, 1500, 0.35, 0.05, { tipo: 'bandpass', q: 3 }); this.tono(1250, 1250, 0.07, 0.04, { quando: 0.36 }) }
  /** Motori e sirena che restano: volumi 0–1. */
  fondo(sirena, moto, eli) {
    if (!this.c || (!this.f && !(sirena || moto || eli))) return; const c = this.c, t = c.currentTime
    if (!this.f) {
      const v = (tipo, f, F, q = 1) => { const o = c.createOscillator(), k = c.createBiquadFilter(), g = c.createGain(); o.type = tipo; o.frequency.value = f; k.type = 'lowpass'; k.frequency.value = F; k.Q.value = q; g.gain.value = 0; o.connect(k).connect(g).connect(this.s.g); o.start(); return { o, k, g } }, S = v('triangle', 392, 1800), motore = (tipo, F) => { const k = c.createBiquadFilter(), g = c.createGain(); k.type = 'lowpass'; k.frequency.value = F; g.gain.value = 0; k.connect(g).connect(this.s.g); return { o: fila(c, tipo, k), k, g } }, Mt = motore('slitta', 900), E = motore('pale', 700), l = c.createOscillator(), a = c.createGain(), s = c.createBufferSource(), k = c.createBiquadFilter(), n = c.createGain(), b = c.createOscillator(), h = c.createGain()
      l.type = 'square'; l.frequency.value = 0.85; a.gain.value = 58; l.connect(a).connect(S.o.frequency); l.start(); s.buffer = this.rumore(); s.loop = true; k.type = 'lowpass'; k.frequency.value = 480; n.gain.value = 0; b.frequency.value = 13; h.gain.value = 0; b.connect(h).connect(n.gain); s.connect(k).connect(n).connect(this.s.g); s.start(); b.start(); this.f = { S, Mt, E, n, h }
    }
    const { S, Mt, E, n, h } = this.f, vai = (p, x, k = 0.15) => p.setTargetAtTime(x, t, k); vai(S.g.gain, sirena * 0.05); vai(Mt.g.gain, moto * 0.34); Mt.o.giri(62 + 70 * moto, 0.15); vai(Mt.k.frequency, 400 + 1900 * moto); vai(E.g.gain, eli * 0.27); vai(E.k.frequency, 220 + 1500 * eli); vai(n.gain, eli * 0.07); vai(h.gain, eli * 0.06)
  }
  /** Dopo un botto vicino le orecchie fischiano e il mondo arriva ovattato. `volumi.fischio` (0..1, dalle impostazioni) riduce il fischio e accorcia l'ovatta. */
  ovatta(k, lungo = 1) {
    const s = this.s, c = this.c, meno = limita(s?.volumi?.fischio ?? 1, 0, 1); if (!c || !s.fine) return; if (!this.o) { this.o = c.createBiquadFilter(); this.o.type = 'lowpass'; this.o.frequency.value = 20000; const g = s.insieme ?? s.g; g.disconnect(); g.connect(this.o); this.o.connect(s.fine) }
    const t = c.currentTime, f = this.o.frequency, D = (1 + 2.6 * k) * lungo * (0.35 + 0.65 * meno); f.cancelScheduledValues(t); f.setValueAtTime(20000, t + 0.045); f.exponentialRampToValueAtTime(420 + 2500 * (1 - k) + 1500 * (1 - meno), t + 0.12); // prima si sente lo scoppio, poi le orecchie si chiudono
     f.exponentialRampToValueAtTime(20000, t + D); if (meno > 0.02) { this.tono(3900, 3850, (1.6 + 1.6 * k) * lungo, 0.05 * k * meno, { attacco: 0.1 }); if (lungo > 1) this.tono(5230, 5190, 2.2 * k * lungo, 0.02 * k * meno, { attacco: 0.2 }) }
  }
}
