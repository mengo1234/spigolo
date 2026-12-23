import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow/latin-700.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import { Corpo, limita } from './corpo.js'
import { Maestro, MaestroProfilo, DIFETTI, ABILITA, LIVELLI } from './maestro.js'
import { LEZIONI } from './lezioni.js'
import { Discesa } from './fisica.js'
import { Posa } from './posa.js'
import { Scena } from './scena.js'
import { Voce } from './voce.js'
import { Suono } from './suono.js'
import { disegnaSpecchio } from './specchio.js'
import { posaIdeale, BRACCIA } from './sciatore.js'
import { pilota } from './dimostrazione.js'

const $ = (id) => document.getElementById(id)
const memoria = { leggi() { try { return JSON.parse(localStorage.getItem('spigolo')) ?? {} } catch { return {} } }, scrivi(v) { try { localStorage.setItem('spigolo', JSON.stringify(v)) } catch { /* memoria piena o vietata: si continua */ } } }
const io = { livello: 'medio', voce: true, lato: 'user', voti: {}, storia: [], ...memoria.leggi() }
const voce = new Voce(), suono = new Suono(); voce.accesa = io.voce
let scena, S = null // S = sessione in corso
const schermo = (n) => { document.body.dataset.schermo = n }
const orologio = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

// ───────── Casa
const prossima = () => LEZIONI.find((l) => (io.voti[l.id] ?? 0) < 75) ?? LEZIONI.at(-1)
function casa() {
  chiudi(); schermo('casa'); scena.vaiCasa()
  const p = prossima()
  $('cTitolo').textContent = p.nome; $('cSotto').textContent = `Giorno ${p.giorno}. ${p.sotto}`
  $('comincia').onclick = () => avvia(p)
  $('livelli').replaceChildren(...Object.entries(LIVELLI).map(([id, l]) => { const b = document.createElement('button'); b.textContent = l.nome; b.role = 'radio'; b.ariaChecked = io.livello === id; b.onclick = () => { io.livello = id; memoria.scrivi(io); casa() }; return b }))
  const e = $('elenco'); e.replaceChildren()
  for (let g = 1; g <= 4; g++) {
    const h = document.createElement('h3'); h.textContent = `Giorno ${g}`; e.append(h)
    for (const l of LEZIONI.filter((q) => q.giorno === g)) { const b = document.createElement('button'); b.className = 'lez'; b.innerHTML = `<span class="disco ${l.colore}">${l.n}</span><span><b>${l.nome}</b><small>${l.sotto}</small></span><span class="voto">${io.voti[l.id] ?? ''}</span>`; b.onclick = () => avvia(l); e.append(b) }
  }
  $('opzVoce').ariaPressed = io.voce; $('opzCam').textContent = `Fotocamera: ${io.lato === 'user' ? 'davanti' : 'dietro'}`
}
$('opzVoce').onclick = () => { io.voce = voce.accesa = !io.voce; memoria.scrivi(io); $('opzVoce').ariaPressed = io.voce; if (io.voce) voce.di('Ti seguo io') }
$('opzCam').onclick = () => { io.lato = io.lato === 'user' ? 'environment' : 'user'; memoria.scrivi(io); $('opzCam').textContent = `Fotocamera: ${io.lato === 'user' ? 'davanti' : 'dietro'}` }
$('demo').onclick = () => avvia(LEZIONI.find((l) => l.id === 'spigolo'), true)
for (const b of document.querySelectorAll('[data-esci]')) b.onclick = () => { if (S?.fase === 'scia' && S.tempo > 12) termina(); else casa() }
$('riprendi').onclick = () => riprendi(); $('finisci').onclick = () => (S?.tempo > 8 ? termina() : casa())
$('aCasa').onclick = $('iCasa').onclick = casa

const posa = new Posa({ suPosa: vista })

async function avvia(lezione, demo = false) {
  chiudi(); voce.sblocca(); suono.avvia()
  document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {})
  veglia()
  S = { lezione, demo, fase: 'prepara', tempo: 0, corpo: new Corpo(), passo: 'inquadra', ok: 0, campioni: [], detto: -9999, dettoCosa: null, m: null, fluida: null, ultimaPosa: 0 }
  const mia = S
  if (demo) { S.pilota = pilota(); return partenza() }
  schermo('prepara'); guida('Un attimo', 'Accendo la fotocamera e il riconoscimento del corpo.', 0)
  try {
    await posa.accendi(io.lato); if (S !== mia) return posa.spegni()
    await posa.prepara(); if (S !== mia) return
  } catch (e) { if (S === mia) intoppo(e, lezione); return }
  guida(lezione.tipo === 'profilo' ? 'Mettiti di profilo' : 'Fai qualche passo indietro', 'Appoggia il telefono in piedi, all’altezza del bacino. Ti devo vedere dalla testa ai piedi.', 0)
  voce.di(lezione.tipo === 'profilo' ? 'Appoggia il telefono, allontanati, e mettiti di profilo' : 'Appoggia il telefono e fai qualche passo indietro. Devo vederti dalla testa ai piedi'); S.detto = performance.now() + 2500
}

function intoppo(e, lezione) {
  posa.spegni(); schermo('intoppo')
  const n = e?.name ?? '', testi = n === 'NotAllowedError' ? ['La fotocamera è bloccata', 'Per correggerti devo vederti. Tocca il lucchetto accanto all’indirizzo, consenti la fotocamera e riprova.']
    : n === 'NotFoundError' || n === 'OverconstrainedError' ? ['Non trovo la fotocamera', 'Controlla che il dispositivo ne abbia una e che non la stia usando un’altra app.']
    : n === 'NotReadableError' ? ['La fotocamera è occupata', 'Chiudi le altre app che la stanno usando e riprova.']
    : e?.message === 'insicuro' ? ['Serve un indirizzo sicuro', 'Il browser concede la fotocamera solo alle pagine che iniziano con https.']
    : ['Il riconoscimento del corpo non parte', 'Chiudi le altre schede, aggiorna Chrome e riprova.']
  console.warn('[spigolo]', e); $('iTitolo').textContent = testi[0]; $('iTesto').textContent = testi[1]; $('iRiprova').onclick = () => avvia(lezione)
}

let blocco = null
async function veglia() { try { blocco = await navigator.wakeLock?.request('screen') } catch { /* lo schermo si spegnerà da solo */ } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S?.fase === 'scia') pausa('Hai lasciato l’app.') } else if (S) veglia() })
function chiudi() { S = null; posa.spegni(); voce.zitto(); suono.ferma(); document.body.classList.remove('inPausa', 'profilo'); $('avviso').className = ''; blocco?.release?.().catch(() => {}); blocco = null }

// ───────── Preparazione: inquadratura e calibrazione, senza toccare lo schermo
function guida(t, p, perc, n = '') { $('gTitolo').textContent = t; $('gTesto').textContent = p; $('anello').style.setProperty('--p', perc); $('anelloN').textContent = n }
const INDICA = {
  assente: ['Non ti vedo', 'Mettiti davanti alla fotocamera.'], indietro: ['Vai più indietro', 'Mi servono anche i piedi.'], inclina_giu: ['Inclina il telefono in basso', 'Non vedo i piedi.'],
  inclina_su: ['Inclina il telefono in alto', 'Non vedo la testa.'], vicino: ['Vieni più vicino', 'Sei troppo piccolo per misurarti bene.'], a_sinistra: ['Spostati a sinistra', 'Mettiti al centro.'], a_destra: ['Spostati a destra', 'Mettiti al centro.'], coperto: ['Ti vedo a metà', 'Togli gli ostacoli e accendi una luce davanti a te.'],
}
function dici(chiave, testo, ogni = 5000) { const t = performance.now(); if (t < S.detto || (S.dettoCosa === chiave && t < S.detto + ogni)) return; S.dettoCosa = chiave; S.detto = t + 2600; voce.di(testo) }

function prepara(c, dt) {
  const L = S.lezione, prof = L.tipo === 'profilo', male = S.corpo.inquadratura(c, prof)
  disegnaSpecchio($('grandeSpecchio'), posa.video, c, { riempi: true, specchia: io.lato === 'user' })
  $('sagoma').classList.toggle('ok', !male)
  if (male) { S.ok = Math.max(0, S.ok - dt * 2); S.campioni = []; if (S.passo !== 'inquadra' && S.ok <= 0) S.passo = 'inquadra'; guida(...INDICA[male], 0); dici(male, INDICA[male][0]); return }
  if (S.passo === 'inquadra') {
    if (prof && !S.corpo.profilo(c).diProfilo) { guida('Girati di lato', 'Spalla verso lo schermo, sguardo dritto davanti a te.', 0); dici('lato', 'Girati di lato'); S.ok = 0; return }
    if (!prof && Math.abs(S.corpo.grezze(c).giroSpalle) > 38) { guida('Guarda lo schermo', 'Mettiti di fronte.', 0); dici('fronte', 'Mettiti di fronte allo schermo'); S.ok = 0; return }
    S.ok += dt; guida('Perfetto, fermo lì', 'Ti vedo tutto.', S.ok / 0.9 * 100)
    if (S.ok > 0.9) { S.ok = 0.5; if (prof) return conto(); S.passo = 'dritto'; S.campioni = []; S.attendi = performance.now() + 2600; suono.bene(); voce.di('Ti vedo. Stai dritto, gambe tese, braccia lungo i fianchi') }
    return
  }
  const g = S.corpo.grezze(c), pronto = performance.now() > S.attendi
  if (S.passo === 'dritto') {
    guida('Stai dritto', 'Gambe tese, piedi larghi quanto le anche, braccia lungo i fianchi.', S.campioni.length / 26 * 100); if (!pronto) return
    if (fermo(g) && (g.ginS + g.ginD) / 2 < 48) S.campioni.push(g); else { S.campioni = []; dici('dritto', 'Stai dritto e fermo', 6000) }
    if (S.campioni.length >= 26) { S.corpo.calibraDritto(S.campioni); S.passo = 'sci'; S.campioni = []; S.attendi = performance.now() + 2800; suono.bene(); voce.di('Bene. Ora mettiti in posizione da sci, ginocchia piegate e mani davanti') }
    return
  }
  const m = S.corpo.misura(c), piega = (m.piegaS + m.piegaD) / 2
  guida('Posizione da sci', 'Ginocchia piegate, mani davanti, peso al centro del piede.', S.campioni.length / 26 * 100); if (!pronto) return
  if (piega < 20) { S.campioni = []; dici('piega', 'Piega di più le ginocchia'); return }
  if (piega > 88) { S.campioni = []; dici('su', 'Risali un poco'); return }
  if (fermo(g)) S.campioni.push(g); else S.campioni = []
  if (S.campioni.length >= 26) { S.corpo.calibraSci(S.campioni); conto() }
}
function fermo(g) { const p = S.campioni[Math.max(0, S.campioni.length - 12)]; return !p || (Math.abs(p.gambaS - g.gambaS) < p.gambaS * 0.05 && Math.abs(p.cx - g.cx) < 0.05 && Math.abs(p.gambe - g.gambe) < 5) }

async function conto() {
  const mia = S; S.fase = 'conto'; suono.bene(); guida(S.lezione.nome, S.lezione.intro, 100)
  await voce.di(S.lezione.intro, { ritmo: 1.02 }); if (S !== mia) return
  if (!voce.accesa) await new Promise((r) => setTimeout(r, 2500))
  for (const n of [3, 2, 1]) { if (S !== mia) return; guida(S.lezione.nome, S.lezione.intro, n * 33.3, n); suono.nota(523, 0.15); await new Promise((r) => setTimeout(r, 750)) }
  if (S === mia) partenza()
}

// ───────── Discesa
function partenza() {
  const L = S.lezione; suono.nota(1046, 0.35); schermo('sci'); $('lezN').textContent = S.demo ? 'Dimostrazione' : L.nome
  document.body.classList.toggle('profilo', L.tipo === 'profilo'); $('specchio').style.display = S.demo ? 'none' : ''
  const comune = { livello: io.livello, parla: (t) => voce.di(t), suCorrezione: corregge }
  if (L.tipo === 'profilo') { S.maestro = new MaestroProfilo(comune); scena.vaiProfilo() } else { S.maestro = new Maestro({ ...comune, fuoco: S.demo ? null : L.fuoco }); S.d = new Discesa({ pendenza: L.pendenza, pista: L.pista }); scena.pista(L, S.d); S.ritmo = []; S.girate = 0; S.lato = 0 }
  S.durata = S.demo ? 62 : L.durata; S.ultimaPosa = performance.now(); S.fase = 'scia'
  avviso(L.guarda[0], 'info', 3500)
}

let spegni = 0
function avviso(testo, tipo = '', ms = 2600) { const a = $('avviso'); a.textContent = testo; a.className = `su ${tipo}`; clearTimeout(spegni); spegni = setTimeout(() => a.classList.remove('su'), ms) }
function corregge({ testo, parte, bene }) { S.parte = parte ?? S.parte; S.bene = !!bene; S.parteFino = performance.now() + 2600; avviso(testo, bene ? 'bene' : ''); scena.evidenzia(bene ? (S.parte ?? 'tutto') : parte, bene); if (bene) suono.bene(); else suono.correggi() }

function vista(d) {
  if (!S) return
  const c = S.corpo.leggi(d.punti, d.mondo, d.aspetto, d.t), ora = performance.now(), dt = limita((d.t - (S.tPosa ?? d.t)) / 1000, 0, 0.25); S.tPosa = d.t; S.c = c
  if (S.fase === 'prepara') return prepara(c, dt)
  if (S.fase !== 'scia' && S.fase !== 'pausa') return
  const acceso = ora < (S.parteFino ?? 0)
  disegnaSpecchio($('specchio'), posa.video, c, { parte: acceso ? S.parte : null, bene: S.bene, specchia: io.lato === 'user' })
  if (!c) return
  const prof = S.lezione.tipo === 'profilo', m = prof ? S.corpo.profilo(c) : S.corpo.misura(c); if (!m) return
  if (m.visto > 0.35) { S.ultimaPosa = ora; S.tornato = (S.tornato ?? 0) + dt } else S.tornato = 0
  // Mani sopra la testa = pausa / riprendi, così non devi toccare il telefono.
  S.mani = m.polsiSu ? (S.mani ?? 0) + dt : 0
  if (S.mani > 1.1 && ora > (S.gestoDopo ?? 0)) { S.gestoDopo = ora + 2500; S.fase === 'scia' ? pausa('Alza di nuovo le mani sopra la testa per ripartire.') : riprendi(); return }
  if (S.fase === 'pausa') { if (S.auto && S.tornato > 1.2) riprendi(); return }
  S.m = m
  if (prof) { S.stato = S.maestro.passo(m, dt); controlli(S.stato) } else {
    S.maestro.passo(m, S.d.spigolo, dt)
    if (S.lezione.molla) S.ritmo.push([(m.piegaS + m.piegaD) / 2, 0.5 - 0.5 * Math.cos(S.d.s * 0.2992)])
    if (m.spostato > 1.3) { S.fuori = (S.fuori ?? 0) + dt; if (S.fuori > 2) { S.fuori = -8; voce.di('Torna sul segno di partenza'); avviso('Torna sul segno di partenza', 'info') } } else S.fuori = Math.min(0, (S.fuori ?? 0) + dt)
  }
}

function controlli(st) { const u = $('controlli'); if (u.children.length !== st.length) u.innerHTML = st.map(() => '<li><b></b><span></span></li>').join(''); st.forEach((q, i) => { const li = u.children[i]; li.className = q.ok ? 'ok' : ''; li.firstChild.textContent = q.val; li.lastChild.textContent = q.nome }) }

function pausa(testo, auto = false) { if (!S || S.fase !== 'scia') return; S.fase = 'pausa'; S.auto = auto; S.tornato = 0; $('pausaT').textContent = testo; document.body.classList.add('inPausa'); suono.ferma(); voce.di(auto ? 'Non ti vedo più. Torna davanti alla fotocamera' : 'Pausa') }
function riprendi() { if (S?.fase !== 'pausa') return; S.fase = 'scia'; S.ultimaPosa = performance.now(); document.body.classList.remove('inPausa'); suono.nota(784, 0.2); voce.di('Si riparte') }

/** Dalle misure alla posa dello sciatore 3D. */
const posaDa = (m) => ({ piega: (m.piegaS + m.piegaD) / 2, angolazione: m.angolazione, bustoAvanti: m.bustoAvanti, giroSpalle: m.giroSpalle, avanti: 0, base: limita(m.base / 0.85, 0.6, 1.4), braccia: m.braccia ?? BRACCIA })
const posaProfilo = (m) => ({ piega: m.ginocchio, angolazione: 0, bustoAvanti: m.busto, giroSpalle: 0, avanti: (m.appoggio - 0.55) * 28, base: 1, braccia: m.mano > 0.3 ? BRACCIA : { ...BRACCIA, sopraS: [-0.15, -0.98, -0.1], sopraD: [0.15, -0.98, -0.1], sottoS: [0, -0.9, 0.4], sottoD: [0, -0.9, 0.4] } })
function morbida(a, b, k) { // le misure arrivano a ~30 al secondo, lo schermo va a 60 o 120
  if (!a) return structuredClone(b)
  for (const q in b) { if (typeof b[q] === 'number' && typeof a[q] === 'number') a[q] += (b[q] - a[q]) * k; else if (q === 'braccia') { for (const z in b.braccia) for (let i = 0; i < 3; i++) a.braccia[z][i] += (b.braccia[z][i] - a.braccia[z][i]) * k } else a[q] = b[q] }
  return a
}

let prima = 0
function ciclo(t) {
  requestAnimationFrame(ciclo)
  const dt = limita((t - prima) / 1000, 0.001, 0.1); prima = t
  if (!scena) return
  const s = document.body.dataset.schermo
  if (s === 'prepara') return // qui si vede solo la fotocamera: la grafica 3D riposa
  if (S?.fase === 'scia') {
    S.tempo += dt
    if (S.demo) { S.m = S.pilota(S.d, S.tempo, dt); S.maestro.passo(S.m, S.d.spigolo, dt) } else if (performance.now() - S.ultimaPosa > 1800) pausa('Non ti vedo. Torna davanti alla fotocamera e riparto da solo.', true)
    if (S.m) S.fluida = morbida(S.fluida, S.m, 1 - Math.exp(-dt * 22))
    if (S.d) {
      S.d.passo(S.fluida, dt); suono.scia(S.d.v, S.d.spigolo, S.d.sbando); chiama()
      $('vel').textContent = Math.round(S.d.v * 3.6)
      const c = S.fluida?.caricoD ?? 0.5, f = Math.abs(S.d.spigolo); $('pesoI').style.left = `${8 + c * 84}%`; $('pesoE').style.left = S.d.spigolo > 0 ? '6%' : '60%'; $('pesoE').style.opacity = limita((f - 12) / 12, 0, 1)
    }
    $('tempo').textContent = orologio(Math.max(0, S.durata - S.tempo))
    if (S.tempo >= S.durata) { termina(); return }
  }
  if (S?.fase !== 'pausa') scena.passo(dt, S?.fluida ? (S.lezione.tipo === 'profilo' ? posaProfilo(S.fluida) : posaDa(S.fluida)) : posaIdeale(0))
}

/** Il maestro chiama le prime curve, finché il ritmo è tuo. */
function chiama() {
  const L = S.lezione, d = S.d
  if (L.molla) { const alto = Math.sin((d.s + d.v * 0.55) * 0.2992) > 0 ? 1 : -1; if (alto !== S.lato && S.girate < 8) { S.lato = alto; S.girate++; if (S.tempo > 3 && S.maestro.tempo - S.maestro.ultimaVoce > 1.6) voce.di(alto > 0 ? 'Giù' : 'Su') } return }
  if (!L.pista?.a || S.demo) return
  const k = d.s + d.v * 0.9, curv = d.linea(k + 3) + d.linea(k - 3) - 2 * d.linea(k), l = Math.abs(curv) > 0.05 ? Math.sign(curv) : S.lato
  if (l !== S.lato) { S.lato = l; if (S.girate++ < 7 && S.maestro.tempo - S.maestro.ultimaVoce > 1.8) voce.di(l > 0 ? 'Destra' : 'Sinistra') }
}

// ───────── Riepilogo
function correlazione(v) { const n = v.length; if (n < 60) return null; const a = v.reduce((q, [x]) => q + x, 0) / n, b = v.reduce((q, [, y]) => q + y, 0) / n; let ab = 0, aa = 0, bb = 0; for (const [x, y] of v) { ab += (x - a) * (y - b); aa += (x - a) ** 2; bb += (y - b) ** 2 } return Math.sqrt(aa / n) < 4 ? 0 : ab / Math.sqrt(aa * bb || 1) }

function termina() {
  const s = S; s.fase = 'fine'; posa.spegni(); suono.ferma(); document.body.classList.remove('inPausa'); const L = s.lezione, E = $('esito')
  let voto, frase, html = ''
  const barra = (n, v) => `<div class="barra ${v < 50 ? 'male' : v < 75 ? 'medio' : ''}"><span>${n}</span><div><i style="width:${v}%"></i></div><b>${v}</b></div>`
  if (L.tipo === 'profilo') {
    const M = s.maestro; voto = Math.round(limita(M.bene / Math.max(1, M.tempo) * 130, 0, 100)); const ok = M.record >= 20
    frase = ok ? 'Posizione solida. Puoi passare alla pista.' : `Hai tenuto la posizione giusta per ${Math.round(M.record)} secondi di fila. Il traguardo è venti.`
    html = `<div class="primo ${ok ? 'ok' : ''}"><h3>${ok ? 'Memorizza questa sensazione' : 'Ripeti questa lezione'}</h3><p>${ok ? 'Tibie contro la linguetta, peso al centro del piede, mani davanti. In pista torna qui ogni volta che ti senti in ritardo.' : 'Piega caviglie e ginocchia insieme. Se senti il peso sui talloni, porta avanti il bacino, non le spalle.'}</p></div>`
    scena.vaiConfronto(s.fluida ? posaProfilo(s.fluida) : posaIdeale(0), 0)
  } else {
    const r = s.maestro.riepilogo()
    if (L.molla) { const c = correlazione(s.ritmo); if (c !== null) { r.voti.ritmo = Math.round(limita(35 + c * 75, 0, 100)); r.voto = Math.round((r.voto + r.voti.ritmo * 2) / 3) } }
    voto = r.voto ?? 0; const D = r.difetti[0], d = D && DIFETTI[D.id], [sn, de] = r.lati
    frase = r.voto === null ? 'Troppo breve per giudicare. Riprova una discesa intera.' : d ? `Da migliorare per prima cosa: ${d.titolo.toLowerCase()}.` : 'Discesa pulita. Nessun difetto da correggere.'
    if (d) html += `<div class="primo"><h3>${d.titolo}</h3><p>${d.perche}</p><dl><dt>Come si fa</dt><dd>${d.come}</dd><dt>Esercizio</dt><dd>${d.esercizio}</dd></dl></div>`
    else if (r.voto !== null) html += '<div class="primo ok"><h3>Tutto a posto</h3><p>Passa alla lezione dopo, oppure alza il livello per avere un maestro più severo.</p></div>'
    html += '<h3 class="t">Come hai sciato</h3>' + Object.entries(r.voti).map(([k, v]) => barra(ABILITA[k] ?? 'Ritmo sulle gobbe', v)).join('')
    if (sn.n && de.n) {
      const riga = (n, k, f, u) => `<tr><td>${n}</td><td>${f(sn[k])}${u}</td><td>${f(de[k])}${u}</td></tr>`, t = Math.round, pc = (q) => t(q * 100), dif = Math.abs(sn.angolazione - de.angolazione)
      html += `<h3 class="t">Sinistra e destra</h3><table class="lati"><tr><th>${r.curve.length} curve</th><th>A sinistra</th><th>A destra</th></tr>${riga('Angolazione del corpo', 'angolazione', t, '°')}${riga('Peso sullo sci esterno', 'carico', pc, '%')}${riga('Piega gamba interna', 'interna', t, '°')}${riga('Piega gamba esterna', 'esterna', t, '°')}</table>`
      if (dif > 5) html += `<p style="margin-top:8px">La curva a ${sn.angolazione < de.angolazione ? 'sinistra' : 'destra'} è la tua più debole. Allena quel lato per primo.</p>`
    }
    if (r.difetti.length > 1) html += `<h3 class="t">Dopo, lavora su</h3><ul class="altri">${r.difetti.slice(1, 4).map((q) => `<li><b>${DIFETTI[q.id].titolo}.</b> ${DIFETTI[q.id].come}</li>`).join('')}</ul>`
    const w = r.peggio
    scena.vaiConfronto(w ? posaDa(w.m) : s.fluida ? posaDa(s.fluida) : posaIdeale(0), w ? w.spigolo : 0)
    if (w) { const p = DIFETTI[w.id].parte; scena.evidenzia(typeof p === 'function' ? p(w.lato) : p); scena.evid.f = 4 }
  }
  const prima = io.voti[L.id]
  if (!s.demo && voto) { io.voti[L.id] = Math.max(prima ?? 0, voto); io.storia = [...io.storia, { l: L.id, v: voto, t: Date.now() }].slice(-60); memoria.scrivi(io) }
  E.innerHTML = `<div class="voto1"><b>${voto}</b><div><h2>${s.demo ? 'Dimostrazione' : L.nome}</h2><p>${frase}${!s.demo && prima ? ` Il tuo migliore: ${Math.max(prima, voto)}.` : ''}</p></div></div>${html}`
  const dopo = LEZIONI[LEZIONI.indexOf(L) + 1], bravo = voto >= 75 && dopo && !s.demo
  $('avanti').textContent = s.demo ? 'Ora tocca a te' : bravo ? `Avanti: ${dopo.nome}` : 'Rifai questa'; $('avanti').onclick = () => avvia(s.demo ? prossima() : bravo ? dopo : L)
  $('rifai').style.display = bravo ? '' : 'none'; $('rifai').onclick = () => avvia(L)
  schermo('fine'); $('fine').querySelector('.foglio').scrollTop = 0
  voce.di(s.demo ? 'Così funziona. Ora tocca a te' : `Voto ${voto}. ${frase}`)
}

// ───────── Avvio
await Promise.race([document.fonts.load('700 40px "Barlow Condensed"'), new Promise((r) => setTimeout(r, 1500))])
await new Promise((r) => setTimeout(r, 30))
try { scena = new Scena($('pista')); casa(); requestAnimationFrame(ciclo) } catch (e) { console.error(e); $('attesaT').textContent = 'Questo browser non riesce a mostrare la grafica 3D. Prova con Chrome aggiornato.' }
if (import.meta.env.DEV) window.__s = { get S() { return S }, get scena() { return scena }, posa, avvia, LEZIONI, io }
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js').catch((e) => console.warn(e))
