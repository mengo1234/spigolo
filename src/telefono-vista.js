// Il telefono di Bomba come si vede e si tocca: un apparecchio solo, cinque app e il tasto per rimetterlo in tasca. La logica sta in telefono.js; al gioco si aggancia con `gioco`, che scrive main.js.
// Ogni posto dove si può andare sta in un'app sola, la mappa: le altre ci portano. Tutto è fatto di pulsanti veri, così dito, tastiera e gamepad usano la stessa strada.
import { figuraScelta } from './figure.js'
import { Telefono, orario, chiScrive } from './telefono.js'
import { foto, metti, togli, PIENO } from './album.js'
import { inquadra } from './obiettivo.js'
import { striscia, daSfida, targa, largaTarga } from './obiettivi.js'
import './telefono.css'

const ico = (n) => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`, fig = (n) => figuraScelta(n).replace('<svg', '<svg class="ico"')
const pulito = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const TEMPO = { sereno: ['Sereno', 'sole'], variabile: ['Qualche nuvola', 'nuvola'], velato: ['Velato', 'velo'], coperto: ['Coperto', 'nuvola'], nevicata: ['Nevica', 'neve'], bufera: ['Bufera', 'bufera'], nebbia: ['Nebbia', 'nebbia'] }
const S = 'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"', NUBE = `<path ${S} d="M14 32h21a8 8 0 0 0 1-16 11 11 0 0 0-21-2 9 9 0 0 0-1 18z"/>`
const CIELO = { sole: `<circle ${S} cx="24" cy="24" r="8"/><path ${S} d="M24 6v4M24 38v4M6 24h4M38 24h4M11 11l3 3M34 34l3 3M37 11l-3 3M14 34l-3 3"/>`, nuvola: NUBE, velo: `<circle ${S} cx="24" cy="19" r="8"/><path ${S} d="M8 33h32M13 40h22"/>`, neve: `${NUBE}<path ${S} d="M16 40v.1M25 42v.1M34 40v.1"/>`, bufera: `${NUBE}<path ${S} d="M9 40h18M22 45h16"/>`, nebbia: `<path ${S} d="M8 14h28M12 23h28M8 32h26M16 41h22"/>` }
const cielo = (n) => `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${CIELO[TEMPO[n]?.[1] ?? 'sole']}</svg>`
const vento = (v) => (v < 0.5 ? 'fermo' : v < 0.95 ? 'debole' : v < 1.6 ? 'moderato' : 'forte')
const APP = [['messaggi', 'Messaggi', fig('parla')], ['foto', 'Foto', fig('foto')], ['meteo', 'Meteo', cielo('nevicata')], ['contatti', 'Contatti', ico('persona')], ['gioco', 'Gioco', ico('ruota')]]
const TITOLI = { mappa: 'Mappa', ...Object.fromEntries(APP) }

/** La faccina di un contatto, disegnata con i colori che quella persona ha davvero: pelle, capelli, berretto. */
export function ritratto(chi) {
  if (!chi || chi.ufficio) return `<svg class="viso" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="#6b3f5c"/><path d="M10 12h8l6 18 6-18h8L28 38h-8z" fill="#f1e3ec"/></svg>`
  const m = chi.pelle ?? [1, 0.9, 0.85], pelle = `rgb(${[222, 184, 160].map((v, i) => Math.round(Math.min(255, v * m[i]))).join()})`, A = Object.fromEntries(chi.addosso ?? []), t = A.testa ?? (A.divisa && { cappello: 'divisa', base: A.divisa.tinta, secondo: A.divisa.fascia }) ?? { cappello: 'casco', base: '#39577a', secondo: '#d9dde2' }, C = chi.capelli ?? '#3a2a20', c = t.base ?? '#39577a', s = t.secondo ?? '#fff'
  const lunghi = A.treccia || A.chioma || chi.donna, barba = chi.barba, baffi = chi.baffi, L = A.occhiali
  return `<svg class="viso" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${chi.tinta ?? '#a9c7ea'}"/>${lunghi ? `<path d="M10 22c0-14 28-14 28 0v19H10z" fill="${C}"/>` : ''}<path d="M8 48c0-10 32-10 32 0z" fill="${chi.abito?.giacca ?? '#2b3b52'}"/><path d="M13 21c0 21 22 21 22 0z" fill="${pelle}"/><rect x="13" y="16" width="22" height="9" fill="${pelle}"/>${barba ? `<path d="M13 26c0 ${barba.lunga > 0.01 ? 18 : 13} 22 ${barba.lunga > 0.01 ? 18 : 13} 22 0-4 5-7 3-11 3s-7 2-11-3z" fill="${barba.colore}" opacity="${barba.fitta ?? 0.8}"/>` : ''}${baffi ? `<path d="M17 30c3-4 5-2 7-1 2-1 4-3 7 1-3 1-5 1-7 0-2 1-4 1-7 0z" fill="${baffi.colore}"/>` : ''}<circle cx="19.5" cy="23.5" r="1.7" fill="#1b1d22"/><circle cx="28.5" cy="23.5" r="1.7" fill="#1b1d22"/>${L ? `<g fill="none" stroke="${L.montatura ?? '#3b2c22'}" stroke-width="1.6"><circle cx="19.5" cy="23.5" r="4"/><circle cx="28.5" cy="23.5" r="4"/></g>` : ''}${barba ? '' : `<path d="M20.5 32.5q3.5 2.5 7 0" fill="none" stroke="#7a3f35" stroke-width="1.6" stroke-linecap="round"/>`}<path d="M11 20C10 4 38 4 37 20z" fill="${c}"/><rect x="10" y="16" width="28" height="5" rx="2" fill="${s}"/>${t.cappello === 'pompon' ? `<circle cx="24" cy="5" r="4" fill="${t.terzo ?? s}"/>` : t.cappello === 'cappellino' || t.cappello === 'divisa' ? `<path d="M22 21h19c0-4-8-5-19-5z" fill="${c}"/>` : ''}</svg>`
}

export class Schermo {
  /** gioco: { S, scena, posti(), sfida(), storia(), missioni, riprendi(), pausa(), avviso, suono, salva, io } */
  constructor({ io, gioco, dove }) {
    Object.assign(this, { io, gioco, el: dove }); this.fuori = false; this.pila = ['casa']; this.fila = 'storia'; this.scelto = null; this.lente = 'davanti'; this.gira = 0; this.annunciato = null
    this.T = new Telefono({ io, salva: gioco.salva, ricorda: (id, n) => gioco.ricorda(id, n), arriva: (M) => { this.annunciato = { da: M.da, t: performance.now() }; this.segna(); gioco.avviso(`${chiScrive(M.da).nome}: nuovo messaggio`, 'info', 3200); gioco.suono.nota(988, 0.09, 0.12); gioco.suono.nota(1318, 0.16, 0.12, 0.1) } })
    dove.innerHTML = `<div class="apparecchio" role="dialog" aria-label="Il telefono"><i class="fianco"></i><div class="vetro"><header><b class="ora"></b><span class="campo" role="img"><i></i><i></i><i></i><i></i></span><span class="batt" role="img"><i></i></span><b class="quanta"></b></header><div class="cresta"><button type="button" data-fa="indietro" aria-label="Indietro">${ico('indietro')}</button><h2></h2></div><main></main><button type="button" class="tasca" data-fa="tasca">${ico('via')}In tasca</button></div></div>`
    this.v = dove.querySelector('.vetro'); this.m = dove.querySelector('main'); this.a = dove.firstElementChild
    dove.addEventListener('click', (e) => { const b = e.target.closest('[data-fa]'); if (b) this.fai(b.dataset.fa, b.dataset.q, b); else if (e.target === dove) this.fai('tasca') })
    addEventListener('resize', () => { if (!this.fuori) return; const c = this.m.querySelector('.mirino'); if (c && c.height > c.width !== this.dritta) this.disegna(); else this.mappa() })
  }
  get qui() { return this.pila.at(-1) }

  // ───────── fuori e dentro la tasca
  apri() {
    this.fuori = this.T.fuori = true; const A = this.annunciato, caldo = A && performance.now() - A.t < 9000; this.annunciato = this.posti = null
    this.lente = 'davanti'; this.gira = 0; this.pila = caldo ? ['casa', 'messaggi', `chi:${A.da}`] : ['casa']; this.scelto = null; this.disegna(); this.orologio = setInterval(() => this.batti(), 500)
  }
  chiudi() { if (!this.fuori) return; this.fuori = this.T.fuori = false; clearInterval(this.orologio); this.libera(); this.m.replaceChildren(); this.segna() }
  /** Un passo indietro; false quando sei già alla prima schermata. */
  indietro() { if (this.pila.length < 2) return false; const da = this.pila.pop(); this.scelto = null; this.disegna(da); return true }
  vai(dove) { this.pila.push(dove); this.disegna() }
  /** Mentre è fuori il gioco è fermo, ma la batteria no. */
  batti() { const era = this.T.risparmio; this.T.consuma(0.5, this.T.previsto?.gradi); this.stato(); if (era !== this.T.risparmio) this.disegna() }
  segna() { document.body.classList.toggle('messaggio', this.T.nuovi > 0) }
  stato() {
    const T = this.T, h = this.el.querySelector('header'), c = h.children; c[0].textContent = orario(T.h ?? 10); c[1].dataset.n = T.segnale; c[1].ariaLabel = T.segnale ? `Campo ${T.segnale} su 4` : 'Non prende'
    c[2].style.setProperty('--k', T.batt / 100); c[2].ariaLabel = `Batteria ${T.batteria}%`; c[3].textContent = `${T.batteria}%`; this.v.classList.toggle('risparmio', T.risparmio); this.v.classList.toggle('muto', !T.segnale)
  }

  // ───────── le schermate
  disegna(da = null) {
    const [app, q] = this.qui.split(':'), attivo = document.activeElement, tasti = this.el.contains(attivo) || da; this.libera(); this.v.querySelector('.dice')?.remove()
    this.v.dataset.app = app; this.a.classList.toggle('orizz', app === 'mappa' || app === 'foto'); this.stato()
    const titolo = { casa: '', chi: chiScrive(q)?.nome, amico: chiScrive(q)?.nome, album: 'Album', scatto: 'La foto', dagli: 'Quale mandi?' }[app] ?? TITOLI[app]; this.el.querySelector('h2').textContent = titolo
    this.m.className = app; this.m.innerHTML = app === 'mappa' ? '' : this[app](q) ?? ''; this.m.scrollTop = app === 'chi' ? 1e6 : 0
    if (app === 'casa' || app === 'mappa') this.mappa(); if (app === 'foto') this.mirino(); if (['album', 'scatto', 'dagli'].includes(app)) this.sviluppa(app, q)
    if (tasti && document.body.dataset.leva !== 'tocco') (da && this.m.querySelector(`[data-q="${CSS.escape(da.split(':').pop())}"]`) || this.m.querySelector('.scatto') || this.m.querySelector('button:not(:disabled)'))?.focus({ focusVisible: true })
  }
  casa() {
    const T = this.T, P = T.previsto
    return `<button type="button" class="carta-m" data-fa="vai" data-q="mappa"><canvas width="480" height="480"></canvas><b>${fig('mappa')}Mappa</b></button>
      <div class="oggi"><span class="tempo">${P ? `${cielo(P.nome)}<b>${P.gradi}°</b>${TEMPO[P.nome]?.[0] ?? ''}` : 'Il meteo arriva quando prende'}</span>${(this.gioco.obiettivi?.() ?? [daSfida(this.gioco.sfida())]).map(striscia).join('')}</div>
      <nav>${APP.map(([k, n, i]) => `<button type="button" class="app a-${k}" data-fa="vai" data-q="${k}"><i>${i}${k === 'messaggi' && T.nuovi ? `<em>${T.nuovi}</em>` : ''}</i>${n}</button>`).join('')}</nav>`
  }
  /** Le file dei posti: una per volta, e quello scelto si accende sulla mappa. */
  lista() {
    const P = this.posti ??= this.gioco.posti(), F = P[this.fila] ?? [], s = this.scelto && F.find((q) => q.id === this.scelto)
    return `<div class="file" role="tablist">${[['storia', 'Chi ti cerca'], ['impianti', 'Impianti'], ['segreti', 'Segreti'], ['gare', 'Gare']].map(([k, n]) => `<button type="button" role="tab" aria-selected="${k === this.fila}" data-fa="fila" data-q="${k}">${n}</button>`).join('')}</div>
      <div class="posti">${F.map((q) => `<button type="button" data-fa="posto" data-q="${pulito(q.id)}" aria-pressed="${q === s}">${q.disegno ?? fig(q.figura)}<span>${pulito(q.nome)}<small>${q.sotto}</small></span></button>`).join('') || '<p class="vuoto">Qui per ora non c’è niente.</p>'}</div>
      ${s ? `<div class="parti"><button type="button" class="forte" data-fa="parti" data-q="${pulito(s.id)}">${s.verbo ?? 'Portami lì'}</button>${s.segui ? `<button type="button" data-fa="segui" data-q="${pulito(s.id)}">Seguo la freccia</button>` : ''}</div>` : ''}`
  }
  messaggi() {
    const L = this.T.chiacchiere(); if (!L.length) return `<p class="vuoto">${this.T.segnale ? 'Ancora nessun messaggio.' : 'Qui non prende. I messaggi arrivano quando torni verso gli impianti.'}</p>`
    return L.map(({ chi, L, nuovi }) => { const { m, M } = L.at(-1), t = this.T.ritorno(m) ?? (m.r !== null ? `Tu: ${M.risposte[m.r][0]}` : M.testo); return `<button type="button" class="riga ${nuovi ? 'nuovo' : ''}" data-fa="vai" data-q="chi:${chi.id}">${ritratto(chi)}<span><b>${pulito(chi.nome)}</b><small>${pulito(t)}</small></span><time>${orario(m.h)}</time></button>` }).join('')
  }
  chi(da) {
    const T = this.T, c = T.chiacchiere().find((q) => q.chi.id === da); if (!c) return '<p class="vuoto">Nessun messaggio.</p>'
    T.leggi(da); this.segna(); const posti = (this.posti ??= this.gioco.posti()).storia
    return c.L.map(({ m, M }) => {
      const aperto = M.risposte?.length && m.r === null, dove = M.porta && posti.some((q) => q.missione === M.porta), r = T.ritorno(m)
      return `<div class="lui"><p>${pulito(M.testo)}</p><time>${orario(m.h)}</time></div>${m.r !== null ? `<div class="tu"><p>${pulito(M.risposte[m.r][0])}</p>${m.attesa ? '<time>Parte appena prende</time>' : ''}</div>` : ''}${m.foto ? `<div class="tu"><p>${fig('foto')} Foto mandata</p>${m.attesa ? '<time>Parte appena prende</time>' : ''}</div>` : ''}${r ? `<div class="lui ${m.appena ? 'appena' : ''}"><p>${pulito(r)}</p></div>` : ''}
        ${aperto ? `<div class="rispondi">${M.risposte.map(([t], i) => `<button type="button" data-fa="rispondi" data-q="${M.id}/${i}">${pulito(t)}</button>`).join('')}</div>` : ''}${M.foto && !m.foto ? `<div class="rispondi"><button type="button" data-fa="vai" data-q="dagli:${M.id}">Manda una foto</button></div>` : ''}${dove ? `<div class="rispondi"><button type="button" class="forte" data-fa="mostra" data-q="${M.porta}">${fig('mappa')}Vedi sulla mappa</button></div>` : ''}`
    }).join('')
  }
  meteo() {
    const T = this.T, P = T.previsto; if (!P) return '<p class="vuoto">Il meteo arriva quando prende.</p>'
    const vecchio = !T.segnale || T.risparmio, M = (this.posti ??= this.gioco.posti()).impianti
    return `<section class="cielo c-${P.nome}">${cielo(P.nome)}<b>${P.gradi}°</b><span>${TEMPO[P.nome]?.[0]}<small>a ${P.quota} metri</small></span></section>
      ${vecchio ? `<p class="fermo">${T.risparmio ? 'Batteria scarica' : 'Non prende'}: letto alle ${orario(P.h)}</p>` : ''}
      <dl><div><dt>Vento</dt><dd>${vento(P.vento)}</dd></div><div><dt>Neve</dt><dd>${P.nome === 'bufera' ? 'tanta' : P.nome === 'nevicata' ? 'sì' : 'no'}</dd></div><div><dt>Si vede</dt><dd>${['nebbia', 'bufera'].includes(P.nome) ? 'poco' : P.nome === 'nevicata' ? 'così così' : 'lontano'}</dd></div></dl>
      <h3>Impianti</h3>${M.map((q) => `<button type="button" class="riga" data-fa="mostra" data-q="${pulito(q.id)}">${ico('impianto')}<span><b>${pulito(q.nome)}</b><small>${q.salita}</small></span><em>Aperto</em></button>`).join('')}`
  }
  contatti() {
    const x = this.gioco.storia(), L = this.T.contatti(x, this.gioco.missioni, x.cerca); this.elenco = L
    return L.length ? L.map((c) => `<button type="button" class="riga b${Math.sign(c.b)}" data-fa="vai" data-q="amico:${c.chi.id}">${ritratto(c.chi)}<span><b>${pulito(c.chi.nome)}</b><small>${c.umore}</small></span>${c.cerca ? '<em>Ti cerca</em>' : ''}</button>`).join('') : '<p class="vuoto">Non conosci ancora nessuno. Fermati a parlare con chi incontri.</p>'
  }
  amico(id) {
    const x = this.gioco.storia(), c = this.T.contatti(x, this.gioco.missioni, x.cerca).find((q) => q.chi.id === id); if (!c) return ''
    return `<section class="scheda-amico b${Math.sign(c.b)}">${ritratto(c.chi)}<b>${c.umore}</b><p>${pulito(c.ricordo)}</p></section><div class="rispondi">${c.cerca ? `<button type="button" class="forte" data-fa="mostra" data-q="${pulito(c.cerca.id)}">${fig('mappa')}${pulito(c.cerca.titolo)}</button>` : ''}${this.T.chiacchiere().some((q) => q.chi.id === id) ? `<button type="button" data-fa="vai" data-q="chi:${id}">${fig('parla')}Messaggi</button>` : ''}</div>`
  }
  /** Col telefono in piedi la foto è in piedi, come con un telefono vero. */
  get dritta() { return innerHeight > innerWidth }
  foto() {
    if (this.T.risparmio) return `<p class="vuoto">Batteria troppo scarica per le foto. Al chiuso, in un rifugio, si ricarica.</p><div class="rispondi"><button type="button" data-fa="vai" data-q="album">Album</button></div>`
    return `<canvas class="mirino" ${this.dritta ? 'width="720" height="960"' : 'width="960" height="720"'}></canvas><div class="scatti"><button type="button" data-fa="gira" data-q="-1" aria-label="Gira a sinistra">${ico('indietro')}</button><button type="button" data-fa="lente">${ico('persona')}${this.lente === 'selfie' ? 'Davanti' : 'Selfie'}</button><button type="button" class="scatto" data-fa="scatta" aria-label="Scatta"></button><button type="button" data-fa="vai" data-q="album">${fig('foto')}Album</button><button type="button" data-fa="gira" data-q="1" aria-label="Gira a destra">${ico('indietro')}</button></div>`
  }
  album() { return '<div class="stampe"></div>' }
  dagli() { return '<div class="stampe"></div>' }
  scatto(id) { return `<figure></figure><div class="rispondi"><button type="button" data-fa="salva" data-q="${id}">Salva sul tuo apparecchio</button><button type="button" class="male" data-fa="butta" data-q="${id}">${this.sicuro === id ? 'Sicuro? Tocca ancora' : 'Cancella'}</button></div>` }

  // ───────── quello che si disegna dopo
  mappa() {
    const app = this.v.dataset.app, G = this.gioco
    if (app === 'casa') { const c = this.m.querySelector('canvas'); if (c) { c.width = c.height = Math.round(Math.min(1400, Math.max(c.clientWidth, c.clientHeight, 200) * Math.min(devicePixelRatio, 2))); G.piccola(c) } return }
    if (app !== 'mappa') return
    if (!this.m.querySelector('.grande-m')) this.m.innerHTML = '<div class="grande-m"><canvas></canvas></div><div class="sotto-m"></div>'
    this.m.lastElementChild.innerHTML = this.lista(); this.segnaMappa()
  }
  segnaMappa() {
    const t = this.m.querySelector('.grande-m canvas'); if (!t) return; const f = this.gioco.grande(t), q = (this.posti?.[this.fila] ?? []).find((p) => p.id === this.scelto), c = t.getContext('2d'), k = Math.min(devicePixelRatio, 2)
    if (!q?.p || !f) return; const [x, y] = f(q.p); c.lineWidth = 9 * k; c.strokeStyle = '#0f151f'; c.beginPath(); c.arc(x, y, 21 * k, 0, 7); c.stroke(); c.lineWidth = 5 * k; c.strokeStyle = '#ffc531'; c.stroke()
    if (this.fila === 'impianti') return // il loro nome c'è già
    const h = 26 * k; c.font = `700 ${19 * k}px "Barlow Condensed", sans-serif`; const w = largaTarga(c, q.nome, h), sotto = y > 60 * k ? y - 27 * k - h : y + 27 * k; targa(c, q.nome, Math.max(4, Math.min(t.width - w - 4, x - w / 2)), sotto, w, h, '#ffc531')
  }
  mirino() { if (this.T.risparmio) return; const c = this.m.querySelector('canvas'); this.scattata = null; requestAnimationFrame(() => { if (!c.isConnected) return; try { const f = this.scattata = this.gioco.inquadra(inquadra, { lente: this.lente, gira: this.gira, largo: c.width, alto: c.height }); c.getContext('2d').drawImage(f, 0, 0) } catch (e) { console.error('foto', e); this.scattata = null } }) }
  async sviluppa(app, q) {
    const qui = this.qui, L = await foto(); if (!this.fuori || this.qui !== qui) return; const url = (f) => { const u = URL.createObjectURL(f.blob); (this.urli ??= []).push(u); return u }
    if (app === 'scatto') { const f = L.find((x) => x.id === q); if (f) this.m.querySelector('figure').innerHTML = `<img src="${url(f)}" alt="Foto: ${pulito(f.dove)}"><figcaption>${pulito(f.dove)} · ${orario(f.h ?? 10)}</figcaption>`; return }
    this.m.querySelector('.stampe').innerHTML = L.length ? L.map((f) => `<button type="button" data-fa="${app === 'dagli' ? 'manda' : 'vai'}" data-q="${app === 'dagli' ? `${q}/${f.id}` : `scatto:${f.id}`}" aria-label="Foto: ${pulito(f.dove)}"><img src="${url(f)}" alt=""></button>`).join('') : `<p class="vuoto">Non hai ancora foto.</p><button type="button" class="forte" data-fa="vai" data-q="foto">Scattane una</button>`
    if (document.body.dataset.leva !== 'tocco') this.m.querySelector('button')?.focus({ focusVisible: true })
  }
  libera() { for (const u of this.urli ?? []) URL.revokeObjectURL(u); this.urli = [] }

  // ───────── quello che si tocca
  async fai(che, q, b) {
    const G = this.gioco, N = (f, d = 0.07) => G.suono.nota(f, d, 0.1), tiene = (sel) => { if (document.body.dataset.leva !== 'tocco') this.m.querySelector(sel)?.focus({ focusVisible: true }) }; if (che !== 'butta') this.sicuro = null
    if (che === 'tasca') return G.riprendi()
    if (che === 'indietro') { N(520); return this.indietro() || G.riprendi() }
    if (che === 'vai') { N(700); if (q === 'gioco') return G.pausa(); if (q === 'mappa') this.posti = null; return this.vai(q) }
    if (che === 'fila') { N(700); this.fila = q; this.scelto = null; this.mappa(); return tiene('[aria-selected=true]') }
    if (che === 'posto') { N(760); this.scelto = q; const y = this.m.querySelector('.posti').scrollTop; this.mappa(); this.m.querySelector('.posti').scrollTop = y; return tiene('.parti .forte') }
    if (che === 'mostra') { N(760); this.posti = G.posti(); const k = Object.keys(this.posti).find((k) => this.posti[k].some((p) => p.id === q || p.missione === q)); if (!k) return; this.fila = k; const p = this.posti[k].find((p) => p.id === q || p.missione === q); this.pila.push('mappa'); this.disegna(); this.scelto = p.id; this.mappa(); this.m.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); return tiene('.parti .forte') }
    if (che === 'parti' || che === 'segui') { const p = this.posti[this.fila].find((p) => p.id === q); return che === 'segui' ? (p.segui(), G.riprendi()) : p.vai() }
    if (che === 'rispondi') { const [id, i] = q.split('/'); if (this.T.rispondi(id, +i)) { N(880); this.disegna() } return }
    if (che === 'manda') { const [id, f] = q.split('/'); if (this.T.manda(id, f)) { N(880); this.pila.pop(); this.disegna() } return }
    if (che === 'lente') { this.lente = this.lente === 'selfie' ? 'davanti' : 'selfie'; this.gira = 0; this.disegna(); return tiene('[data-fa=lente]') }
    if (che === 'gira') { this.gira = Math.max(-75, Math.min(75, this.gira + q * 25)); return this.mirino() }
    if (che === 'scatta') { if (!this.scattata) return; const f = this.scattata; b.disabled = true; G.suono.nota(1900, 0.03, 0.2); this.v.classList.remove('lampo'); void this.v.offsetWidth; this.v.classList.add('lampo'); const s = await metti(f, { h: this.T.h ?? 10, dove: G.dove() }); b.disabled = false; if (!s) return this.dici(`Album pieno: ${PIENO} foto. Cancellane una.`); this.T.batt = Math.max(3, this.T.batt - 0.5); return this.dici('Foto nell’album') }
    if (che === 'salva') { const f = (await foto()).find((x) => x.id === q); if (!f) return; const u = URL.createObjectURL(f.blob), a = Object.assign(document.createElement('a'), { href: u, download: 'spigolo.jpg' }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); return }
    if (che === 'butta') { if (this.sicuro !== q) { this.sicuro = q; b.textContent = 'Sicuro? Tocca ancora'; return } this.sicuro = null; await togli(q); this.indietro() }
  }
  dici(t) { this.v.querySelector('.dice')?.remove(); const o = Object.assign(document.createElement('p'), { className: 'dice', role: 'status', textContent: t }); this.v.append(o); setTimeout(() => o.remove(), 2200) }
  /** Una foto fatta dalla storia (il camoscio): resta nell'album. */
  async tieni(tela, dove) { return metti(tela, { h: this.T.h ?? 10, dove }) }
}
