// La radio della valle. Tre stazioni vanno in onda sempre, anche quando nessuno le ascolta: brani, conduttori, pubblicità, bollettino, notizie.
// Si sente dove c'è un apparecchio (auto, cabina del gatto, rifugio, biglietteria) e ogni apparecchio ha la sua voce: piccolo, sordo dietro un muro, gracchiante in quota.
// Le notizie nascono dai fatti della partita (vivo.js, cielo, impianti) e restano prudenti: mai un nome. Tutto deciso qui, senza rete oltre ai file del gioco.
// Musica: strumenti/incidi-radio.py. Testi: strumenti/testi-radio.py. Voci: strumenti/pacchi-radio.py. T in auto cambia stazione.
import { formati } from './incisioni.js'
import { aBlocchi } from './eco.js'
import INDICE from './radio-indice.json' with { type: 'json' }
const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a)); return t * t * (3 - 2 * t) }, uno = (L) => L[Math.random() * L.length | 0]

export const STAZIONI = { valle: 'Radio Valle', notte: 'Quota Notte', garage: 'Garage Giovo' }
export const NOMI = Object.keys(STAZIONI)
// la scaletta: gira in tondo. Una chiave con «|» sceglie fra due
const SCALETTA = {
  valle: ['sigla', 'ciao', 'brano', 'chiacchiera', 'spot', 'brano', 'notiziario', 'brano', 'spot', 'chiacchiera', 'brano', 'notiziario'],
  notte: ['sigla', 'ciao', 'brano', 'chiacchiera', 'brano', 'brano', 'notiziario', 'brano', 'chiacchiera', 'spot'],
  garage: ['sigla', 'ciao', 'brano', 'spot', 'brano', 'chiacchiera', 'brano', 'notiziario', 'chiacchiera', 'brano', 'spot'],
}
// come suona ogni apparecchio: [passa-alto, passa-basso, colore Hz, colore dB, volume, saracinesca, quanto soffre la quota]
const APPARECCHI = {
  auto: [130, 6800, 2600, 3, 0.62, 0.0, 1], gatto: [240, 3900, 1900, 4, 0.55, 0.0, 1],
  rifugio: [210, 4600, 1500, 3, 0.30, 0.0, 0.25], sala: [360, 3700, 1500, 6, 0.42, 0.22, 0.25],
  muro: [90, 430, 300, 0, 0.30, 0.0, 0], fuori: [80, 480, 160, 5, 0.42, 0.0, 0],
}
/** I fatti: grave interrompe subito, gli altri aspettano la fine di quello che va in onda; dopo: secondi prima che la redazione lo sappia; ogni: non si ripete prima di. */
const FATTI = {
  valanga: { grave: 1, dopo: 14, ogni: 300 }, fronte: { grave: 1, dopo: 0, ogni: 400 }, lago: { grave: 1, dopo: 25, ogni: 400, tu: 1 }, spari: { grave: 1, dopo: 20, ogni: 300, tu: 1 }, botto: { dopo: 12, ogni: 300, tu: 1 },
  auto: { dopo: 20, ogni: 300, tu: 1 }, furto: { dopo: 30, ogni: 400, tu: 1 }, caccia: { dopo: 12, ogni: 240 }, preso: { dopo: 20, ogni: 240 }, ferito: { dopo: 22, ogni: 300, tu: 1 }, soccorso: { dopo: 20, ogni: 300, tu: 1 },
  gara: { dopo: 15, ogni: 300, tu: 1 }, impresa: { dopo: 15, ogni: 300 }, yeti: { dopo: 25, ogni: 600 }, lupi: { dopo: 20, ogni: 600 }, chiuso: { dopo: 5, ogni: 200 }, riaperto: { dopo: 5, ogni: 200 },
}
const SCADE = 480, MEMORIA = 5

/** Di tutto quello che succede, che cosa interessa a una redazione. Torna il nome del fatto, o niente. */
export function notizia(tipo, q = {}) {
  if (tipo === 'paura') return q.perche === 'valanga' ? 'valanga' : q.perche === 'yeti' ? 'yeti' : q.perche === 'lupi' ? 'lupi' : null
  if (tipo === 'reato') return q.tipo === 'furto' ? (q.cosa === 'auto' ? 'auto' : 'furto') : q.tipo === 'sparo' ? 'spari' : (q.tipo === 'investito' || q.tipo === 'ferito') && (q.gravita ?? 0) >= 2 ? 'ferito' : null
  if (tipo === 'botto') return q.tipo === 'granata' ? 'botto' : null
  if (tipo === 'ricercato') return q.stelle >= 2 ? 'caccia' : null
  if (tipo === 'arresto') return 'preso'
  if (tipo === 'soccorso') return 'soccorso'
  if (tipo === 'missione') return q.stato === 'fatta' ? 'impresa' : null
  if (tipo === 'sfida') return q.fase === 'fine' && q.esito === 'vinta' ? 'gara' : null
  if (tipo === 'acqua') return (q.che === 'tonfo' || q.che === 'riemerge') ? 'lago' : null
  return null
}
/** Che neve c'è, dalle cose che il cielo già dice. */
export function neve(tempo, ora) { return tempo === 'nevicata' || tempo === 'bufera' ? 'neve-fresca' : ora >= 12.5 && ora < 17 && (tempo === 'sereno' || tempo === 'variabile') ? 'neve-molle' : 'neve-dura' }

/** Una stazione: la fila di quello che va in onda, con i tempi sull'orologio dell'audio. */
class Stazione {
  constructor(nome, R) { Object.assign(this, { nome, R, n: 0, fila: [], fine: null, brano: Math.random() * 3 | 0, usati: new Map() }) }
  scegli(chiave) { const L = INDICE.voci[chiave]; if (!L) return null; let u = this.usati.get(chiave); if (!u || u.size >= L.length) this.usati.set(chiave, u = new Set(u?.size ? [u.ultimo] : [])); if (u.size >= L.length) u.clear(); const i = uno(L.map((_, k) => k).filter((k) => !u.has(k))); u.add(i); u.ultimo = i; return L[i] }
  /** prima: di quanto entra sopra la coda di quello che suona. */
  dice(chiave, pausa = 0.35, prima = 0) { if (!this.R.parlano) return; const v = this.scegli(chiave); if (v) this.metti({ file: v[0], da: v[1], dura: v[2], testo: v[3], voce: 1, chiave }, pausa, prima) }
  suona(nome, forza = 1, prima = 0) { const dura = INDICE.musica[nome]; if (dura) this.metti({ file: nome, da: 0, dura, voce: 0, forza }, 0, prima) }
  metti(q, pausa, prima) { const inizio = this.fine - prima; Object.assign(q, { inizio, fine: inizio + q.dura }); this.fila.push(q); this.fine = Math.max(this.fine, q.fine + pausa) }
  notiziario(fatti, breve) {
    this.suona('sigla-notizie', 0.8); this.fine -= 0.9; if (!breve || this.nome === 'valle') this.dice('notizie-sigla')
    for (const f of fatti) { f.detto = true; this.dice('fatto-' + f.che, 0.3); this.fila.at(-1).fatto = f.che; if (f.tu && Math.random() < 0.6) this.dice(this.R.arancione() && Math.random() < 0.6 ? 'coda-arancione' : 'coda-dubbio', 0.4) }
    if (breve) return; const { tempo, ora } = this.R.fuori()
    const h = Math.floor(ora), v = `ora-${h}`; if (INDICE.voci[v] && ora - h < 0.5) this.dice(v)
    if (this.nome !== 'notte' || !fatti.length) this.dice('tempo-' + tempo); if (this.nome !== 'notte') this.dice(neve(tempo, ora))
  }
  /** Il prossimo pezzo della scaletta. */
  avanti() {
    const che = SCALETTA[this.nome][this.n++ % SCALETTA[this.nome].length], dopoBrano = this.fila.at(-1)?.voce === 0 && this.fila.at(-1).dura > 20
    if (che === 'brano') { this.brano = (this.brano + 1) % 3; this.suona(`${this.nome}-${this.brano}`, 1, this.fila.at(-1)?.voce ? 0.6 : 0) } // la musica entra sull'ultima parola
    else if (che === 'sigla') this.suona('sigla-' + this.nome, 0.8, dopoBrano ? 1.2 : 0)
    else if (che === 'notiziario') this.notiziario(this.R.pronti(this.fine).slice(0, 3), false)
    else this.dice(che === 'spot' ? 'spot' : `${this.nome}-${che}`, 0.45, dopoBrano ? 2.4 : 0) // il conduttore parla sulla coda del disco
  }
  /** Tiene la fila piena fino a `t`. Se nessuno ha ascoltato per un pezzo, riparte da un punto qualunque: una radio non aspetta. */
  riempi(t) {
    if (this.fine === null || t - this.fine > 400) { this.fila = []; this.n = Math.random() * SCALETTA[this.nome].length | 0; this.fine = t - 6 - Math.random() * 40 }
    while (this.fine < t + 1.5) this.avanti(); this.fila = this.fila.filter((q) => q.fine > t - 1 || q === this.fila.at(-1))
  }
  /** Edizione straordinaria: quello che suona sfuma e si parla. */
  interrompi(t, fatti) { for (const q of this.fila) if (q.fine > t && !q.voce) { q.fine = Math.min(q.fine, t + 1.3); q.sfuma = 1 } this.fila = this.fila.filter((q) => q.inizio < t + 0.2); this.fine = Math.max(t + 1.1, ...this.fila.filter((q) => q.voce).map((q) => q.fine + 0.3)); this.notiziario(fatti, true); this.straordinaria = t }
  parla(t) { return this.fila.some((q) => q.voce && q.inizio < t + 0.25 && q.fine > t) }
}

export class Radio {
  constructor(suono, base = './voci/') {
    Object.assign(this, { s: suono, base, t: 0, dopo: 0, livello: 0, stazioni: Object.fromEntries(NOMI.map((n) => [n, new Stazione(n, this)])), scelta: 0, fatti: [], ultimi: {}, dischi: new Map(), suonano: new Map(), dove: null, visto: {}, parlano: true })
  }

  // ───────── I fatti
  ascolta(vivo) {
    const via = ['paura', 'reato', 'botto', 'ricercato', 'arresto', 'soccorso', 'missione', 'sfida', 'acqua'].map((k) => vivo.su(k, (q) => { const n = notizia(k, q); if (n) this.succede(n) }))
    via.push(vivo.su('rifugio', ({ nome, dentro }) => { this.dentro = dentro ? nome ?? 'rifugio' : null; const d = this.S?.d; this.soglia = dentro && d ? [d.x, d.z] : null }), vivo.su('radio', (q) => { if (q?.cambia) this.cambia() }))
    if (globalThis.addEventListener) { const f = (e) => { if (e.code === 'KeyT' && !e.repeat && this.dove && (this.dove.tipo === 'auto' || this.dove.tipo === 'gatto') && !/INPUT|TEXTAREA/.test(e.target?.tagName ?? '')) this.cambia() }; addEventListener('keydown', f); via.push(() => removeEventListener('keydown', f)) }
    return () => { for (const f of via) f() }
  }
  succede(che) { const F = FATTI[che]; if (!F || this.t - (this.ultimi[che] ?? -1e9) < F.ogni) return; this.ultimi[che] = this.t; this.fatti.push({ che, nato: this.t, ...F }); if (this.fatti.length > 8) this.fatti.shift() }
  /** La giacca che porti: se è arancione, chi c'era se la ricorda. */
  arancione() { try { return (JSON.parse(localStorage.getItem('spigolo'))?.pro?.addosso?.tuta ?? 'spigolo') === 'spigolo' } catch { return false } }
  pronti() { this.fatti = this.fatti.filter((f) => !f.detto && this.t - f.nato < SCADE); return this.fatti.filter((f) => this.t - f.nato >= f.dopo).sort((a, b) => (b.grave ?? 0) - (a.grave ?? 0) || b.nato - a.nato) }
  fuori() { const C = this.M?.cielo, d = this.S?.d; let tempo = C?.meteo?.() ?? 'sereno'; const n = d && C?.fronte?.attivo ? C.fronte.nome?.(d.x, d.z) : null; if (n && INDICE.voci['tempo-' + n]) tempo = n; if (!INDICE.voci['tempo-' + tempo]) tempo = 'variabile'; const o = C?.ora?.(); return { tempo, ora: Number.isFinite(o) ? o : 10 } }
  /** Quello che nessuno annuncia: il fronte che si avvicina (ramo meteo), le funivie ferme per il vento. Se quei pezzi mancano, qui non succede niente. */
  sorveglia(M, d) {
    const F = M.cielo?.fronte, V = this.visto; if (F?.attivo && !V.fronte && F.passata !== true) { const r = F.dista?.(d.x, d.z); if (!Number.isFinite(r) || r > 0) this.succede('fronte') } V.fronte = !!F?.attivo
    let chiusi = 0; for (const i of M.impianti ?? []) if (i.vento?.stato === 'chiuso') chiusi++; if (V.chiusi !== undefined && chiusi !== V.chiusi) this.succede(chiusi > V.chiusi ? 'chiuso' : 'riaperto'); V.chiusi = chiusi
  }

  // ───────── Dove si sente
  apparecchio(S, M, d) {
    const q = S.giro.mezzo?.q, cab = q && (q.auto ? 'auto' : q.T?.di === 'gatto' ? 'gatto' : null)
    if (cab) { this.lasciata = null; this.mia = q; return { tipo: cab, x: 1, lato: 0, st: this.spenta ? null : NOMI[this.scelta] } }
    if (this.mia) { const f = this.mia.f ?? this.mia; this.lasciata = this.spenta ? null : { x: f.x ?? d.x, z: f.z ?? d.z, fino: this.t + 60 }; this.mia = null } // sceso: la radio resta accesa ancora un po' nell'abitacolo
    if (this.dentro && this.soglia && Math.hypot(d.x - this.soglia[0], d.z - this.soglia[1]) > 9) this.dentro = null
    const notte = this.fuori().ora >= 21 || this.fuori().ora < 5; let casa = 1e9, k = 0; const C = M.case ?? []; for (let i = 0; i < C.length; i++) { const r = Math.hypot(C[i].p[0] - d.x, C[i].p[1] - d.z); if (r < casa) { casa = r; k = i } }
    const stube = notte ? 'notte' : ['valle', 'garage', 'notte'][k % 3]; if (this.dentro) return { tipo: 'rifugio', x: 1, lato: 0.35, st: stube }
    if (S.giro.salita) return null
    const V = [], L = this.lasciata; if (L && this.t < L.fino) { const r = Math.hypot(L.x - d.x, L.z - d.z); V.push({ tipo: 'fuori', x: 1 - liscio(3, 28, r), r, da: L, st: NOMI[this.scelta] }) }
    if (casa < 32) V.push({ tipo: 'muro', x: 1 - liscio(8, 32, casa), r: casa, da: { x: C[k].p[0], z: C[k].p[1] }, st: stube })
    for (const b of this.banchi(M)) { const r = Math.hypot(b.x - d.x, b.z - d.z); if (r < 60) V.push({ tipo: 'sala', x: 1 - liscio(9, 60, r), r, da: b, st: 'valle' }) }
    V.sort((a, b) => b.x - a.x); const v = V[0]; if (!v || v.x < 0.03) return null; v.lato = this.verso(v.da, d) * liscio(3, 12, v.r); return v
  }
  banchi(M) { if (this.sale) return this.sale; const Q = M.paese?.quartiere?.lista; if (!Q) return []; return (this.sale = Q.flatMap((q) => (q.case ?? []).filter((c) => c.che === 'biglietteria').map(({ c }) => ({ x: c.x, z: c.z })))) }
  verso(p, d) { const e = this.camera?.matrixWorld?.elements, l = e && Math.hypot(e[0], e[2]); if (!l) return 0; const dx = p.x - d.x, dz = p.z - d.z; return limita((dx * e[0] + dz * e[2]) / l / Math.max(4, Math.hypot(dx, dz)), -0.85, 0.85) }
  /** 0 pulita, 1 quasi persa: la quota (nei metri del gioco il paese sta a -500 e le cime a +340), e il maltempo che ci mette del suo. */
  disturbo(M, d) { const h = M.grezza?.(d.x, d.z) ?? 0, { tempo } = this.fuori(); return limita(0.75 * liscio(0, 300, h) + (tempo === 'bufera' ? 0.35 : tempo === 'nevicata' ? 0.12 : 0)) }

  // ───────── Il suono
  collega() {
    const c = this.s?.c; if (!c || c.state !== 'running' || !this.s.etere) return false; if (this.c === c) return true
    this.c = c; this.suonano.clear(); const f = (tipo, hz) => { const n = c.createBiquadFilter(); n.type = tipo; n.frequency.value = hz; return aBlocchi(n) }, g = (v) => { const n = c.createGain(); n.gain.value = v; return n }
    this.entra = g(1); this.alto = f('highpass', 200); this.basso = f('lowpass', 4000); this.colore = f('peaking', 2000); this.colore.Q.value = 0.8; this.cono = c.createWaveShaper(); const n = 1025, y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = Math.tanh((i / (n - 1) * 2 - 1) * 2.2) / 2.2 * 1.35; this.cono.curve = y // il cono piccolo si schiaccia sui colpi
    this.campo = g(1); this.esce = g(0); this.pan = c.createStereoPanner(); this.rimbalzo = c.createDelay(0.2); this.rimbalzo.delayTime.value = 0.068; this.seconda = g(0)
    this.entra.connect(this.campo).connect(this.alto).connect(this.colore).connect(this.cono).connect(this.basso).connect(this.esce).connect(this.pan).connect(this.s.etere); this.basso.connect(this.rimbalzo).connect(this.seconda).connect(this.esce)
    this.fruscio = g(0); this.banda = f('bandpass', 2300); this.banda.Q.value = 0.5; this.banda.connect(this.fruscio).connect(this.colore); return true
  }
  /** I dischi: caricati quando servono, pochi in memoria. */
  disco(nome) {
    let D = this.dischi.get(nome); if (D) { this.dischi.delete(nome); this.dischi.set(nome, D); if (D.riprova && this.t > D.riprova) this.dischi.delete(nome); return D.buf }
    this.dischi.set(nome, D = { buf: null }); this.apri(nome).then((b) => { D.buf = b; if (!b) D.riprova = this.t + 20 }); if (this.dischi.size > MEMORIA) this.dischi.delete(this.dischi.keys().next().value); return null
  }
  async apri(nome) {
    this.lettore ??= globalThis.OfflineAudioContext ? new OfflineAudioContext(1, 1, 24000) : this.c
    for (const est of formati()) try { const r = await fetch(`${this.base}radio26-${nome}.${est}`); if (r.ok) return await this.lettore.decodeAudioData(await r.arrayBuffer()) } catch { /* si prova l'altro formato */ }
    return null
  }
  /** Mette in onda quello che la fila dice, anche a metà: chi accende la radio trova un brano già cominciato. */
  manda(St, t) {
    for (const [q, n] of this.suonano) if (q.fine <= t || !St?.fila.includes(q)) { n.g.gain.setTargetAtTime(0, t, 0.05); n.s.stop(t + 0.3); this.suonano.delete(q) } else if (q.sfuma === 1) { q.sfuma = 2; n.g.gain.setTargetAtTime(0, t, 0.35); n.s.stop(q.fine + 0.6) } else if (!q.voce) { const giu = q.sfuma ? 0 : St.parla(t) ? 0.32 : 1, x = giu * (q.forza ?? 1); if (Math.abs(x - n.x) > 0.02) { n.x = x; n.g.gain.setTargetAtTime(x, t, giu < 1 ? 0.12 : 0.5) } } // la musica fa posto al conduttore
    if (!St) return
    for (const q of St.fila) {
      if (q.inizio > t + 12 || q.fine < t + 0.4 || q.sfuma || this.suonano.has(q)) continue; const b = this.disco(q.file); if (!b || q.inizio > t + 1.2) continue
      const c = this.c, s = c.createBufferSource(), g = c.createGain(), quando = Math.max(t + 0.02, q.inizio), salto = quando - q.inizio, x = q.forza ?? (q.voce ? 1.15 : 1); s.buffer = b; g.gain.setValueAtTime(salto > 0.1 ? 0 : x, quando); if (salto > 0.1) g.gain.linearRampToValueAtTime(x, quando + 0.25)
      s.connect(g).connect(this.entra); s.start(quando, q.da + salto, q.dura - salto); s.onended = () => { s.disconnect(); g.disconnect() }; this.suonano.set(q, { s, g, x })
    }
  }
  metti(p, x, k = 0.12) { const V = this.detti ??= new Map(), y = V.get(p); if (y !== undefined && Math.abs(x - y) <= 0.02 * Math.max(Math.abs(y), 0.01)) return; V.set(p, x); p.setTargetAtTime(x, this.c.currentTime, k) }
  accendiFruscio(si) { const c = this.c; if (si && !this.rumore) { const s = this.rumore = c.createBufferSource(); s.buffer = this.s.grani; s.loop = true; s.connect(this.banda); s.start(c.currentTime, Math.random() * 2) } else if (!si && this.rumore) { this.rumore.stop(); this.rumore.disconnect(); this.rumore = null } }

  // ───────── Chi ascolta
  /** Le tre stazioni e poi spenta. Fra l'una e l'altra il fruscio della manopola. */
  cambia() { if (this.spenta) { this.spenta = false; this.scelta = 0 } else if (++this.scelta >= NOMI.length) { this.scelta = 0; this.spenta = true } this.gira = this.t + 0.4; this.dopo = 0; this.cartello(this.spenta ? 'Radio spenta' : STAZIONI[NOMI[this.scelta]], 3) }
  cartello(testo, secondi, sotto = '') {
    if (typeof document === 'undefined' || !document.body?.appendChild) return
    if (!this.box) { const s = document.createElement('style'); s.textContent = '#radioBox{position:absolute;z-index:4;left:calc(16px + env(safe-area-inset-left));top:38%;max-width:min(300px,40vw);opacity:0;transform:translateX(-10px);transition:opacity .25s,transform .25s;pointer-events:none;color:#fff;text-align:left;font:700 17px/1.25 system-ui,sans-serif;background:rgba(16,35,60,.82);border-radius:.6em;padding:.45em .7em}#radioBox.su{opacity:1;transform:none}#radioBox small:empty{display:none}#radioBox small{display:block;font-weight:500;font-size:14px;margin-top:3px}@media(prefers-reduced-motion:reduce){#radioBox{transition:none}}'; document.head.append(s); this.box = document.createElement('div'); this.box.id = 'radioBox'; this.box.append(document.createElement('b'), document.createElement('small')); document.body.append(this.box) }
    this.box.children[0].textContent = testo; this.box.children[1].textContent = sotto; this.box.classList.add('su'); this.mostra = this.t + secondi
  }

  /** A ogni fotogramma, da voce.intorno; pensa dieci volte al secondo. */
  passo(S, camera, dt, parlano = true) {
    this.t += dt; if (this.mostra && this.t > this.mostra) { this.mostra = 0; this.box?.classList.remove('su') } if (this.t < this.dopo) return; this.dopo = this.t + 0.1; this.S = S; this.camera = camera; this.parlano = parlano
    const d = S?.d, M = S?.giro && S.R?.mondo; if (!d || !this.collega()) return; const t = this.c.currentTime; this.M = M || null
    if (M && (this.poll = (this.poll ?? 0) - 1) < 0) { this.poll = 10; this.sorveglia(M, d) }
    const P = M ? this.apparecchio(S, M, d) : null, caccia = (S.R?.extra?.azione?.carabinieri?.stelle ?? 0) > 0, chiuso = P && (P.tipo === 'auto' || P.tipo === 'gatto' || P.tipo === 'rifugio'), v = P?.st ? P.x * (chiuso ? 1 : Math.max(1 - liscio(0.15, 0.5, M.festa?.forza ?? 0), P.tipo === 'sala' ? liscio(38, 18, P.r) : 0)) * (caccia && P.tipo !== 'rifugio' ? 0.55 : 1) : 0
    if (P?.tipo !== this.dove?.tipo && P && (P.tipo === 'auto' || P.tipo === 'gatto')) this.cartello(P.st ? STAZIONI[P.st] : 'Radio spenta', 3.5, globalThis.matchMedia?.('(pointer:fine)').matches ? 'T cambia stazione' : '')
    this.dove = P; this.livello = v * (P && P.tipo !== 'muro' && P.tipo !== 'fuori' ? 1 : 0.4)
    if (M?.festa?.musica) M.festa.musica.sotto = !P || P.tipo === 'muro' || P.tipo === 'fuori' ? 0 : chiuso ? v : 0.7 * v // in cabina la terrazza resta di là dal vetro; fuori comanda lei, tranne sotto l'altoparlante della biglietteria
    if (v < 0.02) { if (this.accesa) { this.accesa = false; this.metti(this.esce.gain, 0, 0.15); this.zitta = t + 1 } else if (this.zitta && t > this.zitta) { this.zitta = 0; this.manda(null, t); this.accendiFruscio(false); this.onda = null; this.pan.disconnect(); this.staccata = true; this.vuota = t + 30 } else if (this.vuota && t > this.vuota) { this.vuota = 0; this.dischi.clear() } return }
    const A = APPARECCHI[P.tipo], male = A[6] * this.disturbo(M, d), gira = this.t < (this.gira ?? 0); this.accesa = true; this.zitta = this.vuota = 0; if (this.staccata) { this.staccata = false; this.pan.connect(this.s.etere) } this.male = male
    const St = this.stazioni[P.st]; if (this.onda !== St) { this.manda(null, t); this.onda = St } St.riempi(t)
    const urgenti = this.pronti().filter((f) => f.grave || this.t - f.nato > f.dopo + 8); if (urgenti.length && parlano && !St.parla(t) && t - (St.straordinaria ?? -1e9) > 45) St.interrompi(t, urgenti.slice(0, 2)); this.manda(St, t)
    const ora = St.fila.find((q) => q.voce && q.inizio <= t && q.fine > t); if (ora !== this.detta) { this.detta = ora; if (ora && /^(fatto|coda)/.test(ora.chiave) && (P.tipo === 'auto' || P.tipo === 'gatto' || P.tipo === 'rifugio')) this.cartello(STAZIONI[P.st], ora.dura + 0.5, ora.testo) }
    // la quota: il segnale va e viene, la banda si stringe, sotto resta il soffio
    this.onde = (this.onde ?? 0) + ((Math.random() < 0.12 ? Math.random() : this.meta ?? 0.5) - (this.onde ?? 0)) * 0.25; if (Math.random() < 0.05) this.meta = Math.random(); const buco = male * liscio(0.35, 0.9, this.onde)
    this.metti(this.alto.frequency, A[0]); this.metti(this.basso.frequency, A[1] * (1 - 0.45 * male)); this.metti(this.colore.frequency, A[2]); this.metti(this.colore.gain, A[3]); this.metti(this.seconda.gain, A[5]); this.metti(this.pan.pan, P.lato ?? 0)
    this.metti(this.campo.gain, gira ? 0 : 1 - 0.85 * buco, gira ? 0.02 : 0.07); this.accendiFruscio(male > 0.03 || gira); if (male > 0.03 || gira) this.metti(this.fruscio.gain, gira ? 0.6 : 0.12 * male + 0.26 * buco * male, 0.05); this.metti(this.esce.gain, A[4] * v, this.livelloEra ? 0.12 : 0.3); this.livelloEra = v
  }
  /** Per le prove. */
  stato() { const t = this.c?.currentTime ?? 0, q = this.accesa ? this.onda?.fila.filter((q) => q.inizio <= t && q.fine > t) : []; return { festa: +(this.M?.festa?.forza ?? 0).toFixed(2), dove: this.dove?.tipo ?? null, st: this.dove?.st ?? null, livello: +this.livello.toFixed(2), male: +(this.male ?? 0).toFixed(2), onda: (q ?? []).map((q) => q.chiave ?? q.file), attesa: this.fatti.filter((f) => !f.detto).map((f) => f.che), sorgenti: this.suonano.size, dischi: this.dischi.size } }
}
