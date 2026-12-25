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
import { PISTE } from './piste.js'
import { profilo } from './pista.js'
import { centro } from './mondo.js'
import { Salto } from './salto.js'
import { scaricaRacines, Aperto, TINTA } from './aperto.js'
import { Giro, Mappa } from './libero.js'
import { PERCHE } from './caduta.js'
import { Trick } from './trick.js'
import { frenando } from './frenata.js'
import { riempiRacines, genteInPista, incontri } from './avventura.js'

const $ = (id) => document.getElementById(id)
const memoria = { leggi() { try { return JSON.parse(localStorage.getItem('spigolo')) ?? {} } catch { return {} } }, scrivi(v) { try { localStorage.setItem('spigolo', JSON.stringify(v)) } catch { /* memoria piena o vietata: si continua */ } } }
const io = { livello: 'medio', voce: true, lato: 'user', voti: {}, storia: [], record: {}, ...memoria.leggi() }
io.record ??= {}
const GARE = PISTE.map((p) => ({ id: p.id, tipo: 'gara', nome: p.nome, gara: p, intro: `${p.nome}. Raccogli i gettoni, passa fra le porte. Sulle rampe salta davvero, e atterra piegando le ginocchia.`, guarda: ['Accucciati per andare forte', 'Salta sulle rampe'] }))
const voce = new Voce(), suono = new Suono(); voce.accesa = io.voce; voce.voluta = io.timbro
const LIBERO = { id: 'libero', tipo: 'libero', nome: 'Racines aperta', intro: 'Scia dove vuoi. In pista basta stare in posizione, piegati per curvare. In fondo a un impianto ti porta su lui. Tocca la cartina per cambiare zona.', guarda: ['Tocca la cartina per spostarti'] }
let racines = null
/** La montagna intera si prepara una volta sola, quando serve. */
const apriRacines = () => (racines ??= scaricaRacines().then(async (dati) => { const mondo = new Aperto(scena.r, dati); await mondo.pronto; const giro = new Giro(mondo), mappa = new Mappa(mondo), extra = riempiRacines(mondo, mappa, io.stelle); giro.d.extra = (x, z) => extra.sorprese.quota(x, z); return { mondo, giro, mappa, extra } }).catch((e) => { racines = null; throw e }))
/** Senza fotocamera: uno sciatore tranquillo che segue la pista con curve larghe. */
const giretto = () => (d, t) => {
  const p = d.dove ?? {}; let errore = 0
  if (p.margine > -40) { let a = Math.atan2(p.tx, -p.tz), verso = 1; if (Math.cos(a - d.rotta) < -0.25) { a += Math.PI; verso = -1 } const e = a + limita(p.lat * verso / p.w * 2, -0.8, 0.8) - d.rotta; errore = Math.atan2(Math.sin(e), Math.cos(e)) }
  const gambe = limita(errore * 22, -11, 11) + 5.5 * Math.sin(t * 1.1), s = Math.sign(gambe) || 1
  return { t: t * 1000, piegaS: 48, piegaD: 48, gambe, busto: -s * 4, angolazione: gambe + s * 4, spalle: 0, bustoAvanti: 30, caricoD: 0.5 - s * 0.22, giroSpalle: 0, base: 0.85, asseGinocchia: 1, manoS: { alta: 0.4, v: 1 }, manoD: { alta: 0.4, v: 1 }, spostato: 0, visto: 1, polsiSu: false, braccia: BRACCIA }
}
let scena, S = null // S = sessione in corso
let genteGara = null // gli altri sciatori sulle piste di partenza
const schermo = (n) => { document.body.dataset.schermo = n }
const orologio = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

// ───────── Casa
const prossima = () => LEZIONI.find((l) => (io.voti[l.id] ?? 0) < 75) ?? LEZIONI.at(-1)
function casa(scuola = false) {
  chiudi(); schermo('casa'); scena.vaiCasa(); document.body.classList.toggle('aScuola', scuola === true)
  const p = prossima()
  $('cTitolo').textContent = p.nome; $('cSotto').textContent = `Giorno ${p.giorno}. ${p.sotto}`
  $('comincia').onclick = () => avvia(p)
  $('livelli').replaceChildren(...Object.entries(LIVELLI).map(([id, l]) => { const b = document.createElement('button'); b.textContent = l.nome; b.role = 'radio'; b.ariaChecked = io.livello === id; b.onclick = () => { io.livello = id; memoria.scrivi(io); casa(true) }; return b }))
  const e = $('elenco'); e.replaceChildren()
  for (let g = 1; g <= 4; g++) {
    const h = document.createElement('h3'); h.textContent = `Giorno ${g}`; e.append(h)
    for (const l of LEZIONI.filter((q) => q.giorno === g)) { const b = document.createElement('button'); b.className = 'lez'; b.innerHTML = `<span class="disco ${l.colore}">${l.n}</span><span><b>${l.nome}</b><small>${l.sotto}</small></span><span class="voto">${io.voti[l.id] ?? ''}</span>`; b.onclick = () => avvia(l); e.append(b) }
  }
  $('aperta').onclick = () => avvia(LIBERO); $('giretto').onclick = () => avvia(LIBERO, true)
  $('opzVoce').ariaPressed = io.voce; nomeFotocamera()
}
const nomeFotocamera = () => { $('opzCam').querySelector('small').textContent = io.lato === 'user' ? 'Davanti' : 'Dietro' }
$('opzVoce').onclick = () => { io.voce = voce.accesa = !io.voce; memoria.scrivi(io); $('opzVoce').ariaPressed = io.voce; if (io.voce) voce.di('Ti seguo io') }
$('opzCam').onclick = () => { io.lato = io.lato === 'user' ? 'environment' : 'user'; memoria.scrivi(io); nomeFotocamera(); if (S && !S.demo && posa.flusso) { posa.spegni(); posa.accendi(io.lato).then(() => posa.prepara()).catch((e) => intoppo(e, S.lezione)) } }
// Il timbro: si passa da una voce italiana del telefono all'altra, sentendo come suona.
$('opzTimbro').onclick = () => { voce.sblocca(); const n = voce.prossima(); if (n) { io.timbro = n; memoria.scrivi(io) } const si = voce.accesa; voce.accesa = true; voce.di('Ciao! Sono il tuo maestro. Andiamo a sciare?'); voce.accesa = si }
// La Scuola sci e le impostazioni stanno nel menu del gioco, insieme alla cartina.
$('scuola').onclick = () => casa(true)
$('indietro').onclick = () => casa()
$('menu').onclick = () => $('minimappa').onclick()
$('demo').onclick = () => avvia(LEZIONI.find((l) => l.id === 'spigolo'), true)
for (const b of document.querySelectorAll('[data-esci]')) b.onclick = () => { if (S?.fase === 'scia' && S.tempo > 12) termina(); else casa(S?.lezione.tipo !== 'libero') }
$('riprendi').onclick = () => riprendi(); $('finisci').onclick = () => (S?.tempo > 8 ? termina() : casa())
$('aCasa').onclick = () => casa(true); $('iCasa').onclick = () => casa()

const posa = new Posa({ suPosa: vista })

async function avvia(lezione, demo = false) {
  chiudi(); voce.sblocca(); suono.avvia()
  document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {})
  veglia()
  S = { lezione, demo, fase: 'prepara', tempo: 0, corpo: new Corpo(), passo: 'inquadra', ok: 0, campioni: [], detto: -9999, dettoCosa: null, m: null, fluida: null, ultimaPosa: 0 }
  const mia = S
  if (lezione.tipo === 'libero') apriRacines().catch(() => {})
  if (demo) { S.pilota = lezione.tipo === 'libero' ? giretto() : pilota(); return partenza() }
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
function chiudi() { document.getElementById('piegaOra')?.classList.remove('su'); trick.togli(); conti?.remove(); conti = null; document.body.classList.remove('libero', 'seggiovia', 'cartina'); S = null; posa.spegni(); voce.zitto(); suono.ferma(); document.body.classList.remove('inPausa', 'profilo', 'gara'); $('avviso').className = ''; blocco?.release?.().catch(() => {}); blocco = null }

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
  if (S.campioni.length >= 26) { S.corpo.calibraSci(S.campioni); S.salto = new Salto(S.corpo.dritto); conto() }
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
async function partenza() {
  const L = S.lezione
  let R = null
  if (L.tipo === 'libero') {
    const mia = S; S.fase = 'carica'; $('attesaT').textContent = 'Preparo Racines'; schermo('carica')
    try { R = await apriRacines() } catch (e) { if (S === mia) intoppo(e, L); return }
    await new Promise((r) => setTimeout(r, 30))
    if (S !== mia) return
  }
  suono.nota(1046, 0.35); schermo('sci'); contaMonete(); $('lezN').textContent = S.demo ? 'Dimostrazione' : L.nome
  document.body.classList.toggle('profilo', L.tipo === 'profilo'); document.body.classList.toggle('gara', L.tipo === 'gara'); $('specchio').style.display = S.demo ? 'none' : ''
  S.prec = S.m = S.fluida = null; $('punti').textContent = '0'
  const comune = { livello: io.livello, parla: (t) => voce.di(t), suCorrezione: corregge }
  trick.togli(); genteGara?.togli(); genteGara = null; S.gente = null; S.instabile = 0
  const terreno = (x, q) => scena.mondo.altezza(centro(q) + x, -q)
  if (R) {
    S.R = R; S.giro = R.giro; S.d = R.giro.d; S.km = 0; S.risalite = 0; S.ogni = 0; S.maestro = new Maestro(comune); S.d.eventi.length = 0; S.d.max = 0
    R.giro.parti(R.mondo.impianti.find((i) => i.nome === io.partenza) ?? R.mondo.impianti.find((i) => i.nome === 'Saxner'))
    scena.libero(R.mondo, R.giro); document.body.classList.add('libero')
    R.extra.gare.lascia(); R.extra.gare.tregua = 6; S.gente = R.extra.gente; S.d.cade = !S.demo; S.d.caduta = null
  } else if (L.tipo === 'gara') { const P = L.gara, pr = profilo(P.tratti); S.d = new Discesa({ pendenza: 13 }); S.d.profilo = pr; S.d.terreno = terreno; scena.gara(P, S.d, pr); S.gente = genteGara = genteInPista(scena, P.lunga); S.d.cade = !S.demo; S.punti = 0; S.combo = 1; S.io = 0; S.gettoni = 0; S.porte = 0; S.voli = 0 } else if (L.tipo === 'profilo') { S.maestro = new MaestroProfilo(comune); scena.vaiProfilo() } else { S.maestro = new Maestro({ ...comune, fuoco: S.demo ? null : L.fuoco }); S.d = new Discesa({ pendenza: L.pendenza, pista: L.pista }); S.d.terreno = terreno; scena.pista(L, S.d); S.ritmo = []; S.girate = 0; S.lato = 0 }
  S.durata = L.tipo === 'libero' ? Infinity : L.tipo === 'gara' ? 600 : S.demo ? 62 : L.durata; S.ultimaPosa = performance.now(); S.fase = 'scia'
  avviso(L.guarda[0], 'info', 3500)
}

let spegni = 0
function avviso(testo, tipo = '', ms = 2600) { const a = $('avviso'); a.textContent = testo; a.className = `su ${tipo}`; clearTimeout(spegni); spegni = setTimeout(() => a.classList.remove('su'), ms) }
function corregge({ testo, parte, bene }) { S.parte = parte ?? S.parte; S.bene = !!bene; S.parteFino = performance.now() + 2600; avviso(testo, bene ? 'bene' : ''); scena.evidenzia(bene ? (S.parte ?? 'tutto') : parte, bene); if (bene) suono.bene(); else suono.correggi() }

// Toccando lo specchio compaiono i numeri veri del telefono, per capire da dove viene un eventuale ritardo.
let conti = null, etaMedia = 0
$('specchio').onclick = () => {
  if (conti) { conti.remove(); conti = null; return }
  const r = $('specchio').getBoundingClientRect()
  conti = Object.assign(document.createElement('p'), { id: 'conti', textContent: 'Misuro…' }); conti.style.cssText = `left:${r.left}px;top:${r.bottom + 6}px`
  document.body.append(conti)
}
function mostraConti(t) {
  etaMedia = etaMedia ? etaMedia * 0.9 + (performance.now() - t) * 0.1 : performance.now() - t
  const video = Math.round(posa.flusso?.getVideoTracks()[0]?.getSettings().frameRate ?? 0)
  conti.textContent = `fotocamera ${video}/s · letture ${Math.round(posa.fps)}/s · corpo in ${Math.round(etaMedia)} ms`
}

function vista(d) {
  if (!S) return
  if (conti) mostraConti(d.t)
  const c = S.corpo.leggi(d.punti, d.mondo, d.aspetto, d.t), ora = performance.now(), dt = limita((d.t - (S.tPosa ?? d.t)) / 1000, 0, 0.25); S.tPosa = d.t; S.c = c
  if (S.fase === 'prepara') return prepara(c, dt)
  if (S.fase !== 'scia' && S.fase !== 'pausa') return
  const acceso = ora < (S.parteFino ?? 0)
  disegnaSpecchio($('specchio'), posa.video, c, { parte: acceso ? S.parte : null, bene: S.bene, specchia: io.lato === 'user' })
  if (!c) return
  if (S.giro?.salita) return // in seggiovia ci si riposa
  if (S.salto && S.fase === 'scia' && S.d) { const g = S.corpo.grezze(c); if (g.visto > 0.35 && S.salto.passo(g, d.t) === 'stacco') S.d.salta() }
  const prof = S.lezione.tipo === 'profilo', m = prof ? S.corpo.profilo(c) : S.corpo.misura(c); if (!m) return
  // Girato di lato per frenare, la gamba lontana si vede poco: non è un buon motivo per fermare il gioco.
  if (m.visto > 0.35 || (Math.abs(m.lato ?? 0) > 18 && m.visto > 0.08)) { S.ultimaPosa = ora; S.tornato = (S.tornato ?? 0) + dt } else S.tornato = 0
  // Mani sopra la testa = pausa / riprendi, così non devi toccare il telefono.
  S.mani = m.polsiSu && !S.d?.trick ? (S.mani ?? 0) + dt : 0 // nel trick le mani al cielo non fermano il gioco
  if (S.mani > 1.1 && ora > (S.gestoDopo ?? 0)) { S.gestoDopo = ora + 2500; S.fase === 'scia' ? pausa('Alza di nuovo le mani sopra la testa per ripartire.') : riprendi(); return }
  if (S.fase === 'pausa') { if (S.auto && S.tornato > 1.2) riprendi(); return }
  S.prec = S.m; S.m = m
  if (S.lezione.tipo === 'gara') return
  if (prof) { S.stato = S.maestro.passo(m, dt); controlli(S.stato) } else {
    if (!S.d.aria && !S.salto?.aria && !S.d.caduta && !S.d.trick && !frenando(S.d)) S.maestro.passo(m, S.d.spigolo, dt)
    if (S.lezione.molla) S.ritmo.push([(m.piegaS + m.piegaD) / 2, 0.5 - 0.5 * Math.cos(S.d.s * 0.2992)])
    if (m.spostato > 1.3) { S.fuori = (S.fuori ?? 0) + dt; if (S.fuori > 2) { S.fuori = -8; voce.di('Torna sul segno di partenza'); avviso('Torna sul segno di partenza', 'info') } } else S.fuori = Math.min(0, (S.fuori ?? 0) + dt)
  }
}

function controlli(st) { const u = $('controlli'); if (u.children.length !== st.length) u.innerHTML = st.map(() => '<li><b></b><span></span></li>').join(''); st.forEach((q, i) => { const li = u.children[i]; li.className = q.ok ? 'ok' : ''; li.firstChild.textContent = q.val; li.lastChild.textContent = q.nome }) }

function pausa(testo, auto = false) { if (!S || S.fase !== 'scia') return; S.fase = 'pausa'; S.auto = auto; S.tornato = 0; $('pausaT').textContent = testo; document.body.classList.add('inPausa'); suono.ferma(); voce.di(auto ? 'Non ti vedo più. Torna davanti alla fotocamera' : 'Pausa') }
function riprendi() { if (S?.fase !== 'pausa') return; S.fase = 'scia'; S.ultimaPosa = performance.now(); document.body.classList.remove('inPausa', 'cartina'); suono.nota(784, 0.2); voce.di('Si riparte') }

/** Dalle misure alla posa dello sciatore 3D. */
const posaDa = (m) => ({ piega: m.piegaPosa ?? (m.piegaS + m.piegaD) / 2, angolazione: m.angolazione, bustoAvanti: m.bustoAvanti, giroSpalle: m.giroSpalle, avanti: 0, base: limita(m.base / 0.85, 0.6, 1.4), braccia: m.braccia ?? BRACCIA, testaG: m.testaGiro, testaS: m.testaSu, testaL: m.testaLato, alzaS: m.alzaS, alzaD: m.alzaD })
const posaProfilo = (m) => ({ piega: m.ginocchio, angolazione: 0, bustoAvanti: m.busto, giroSpalle: 0, avanti: (m.appoggio - 0.55) * 28, base: 1, braccia: m.mano > 0.3 ? BRACCIA : { ...BRACCIA, sopraS: [-0.15, -0.98, -0.1], sopraD: [0.15, -0.98, -0.1], sottoS: [0, -0.9, 0.4], sottoD: [0, -0.9, 0.4] } })
function morbida(a, b, k) { // le misure arrivano a ~30 al secondo, lo schermo va a 60 o 120
  if (!a) return structuredClone(b)
  for (const q in b) { if (typeof b[q] === 'number' && typeof a[q] === 'number') a[q] += (b[q] - a[q]) * k; else if (q === 'braccia') { for (const z in b.braccia) for (let i = 0; i < 3; i++) a.braccia[z][i] += (b.braccia[z][i] - a.braccia[z][i]) * k } else a[q] = b[q] }
  return a
}

const PREVEDI = ['piegaS', 'piegaD', 'gambe', 'angolazione', 'busto', 'bustoAvanti', 'giroSpalle', 'caricoD', 'base']
/** Dove sei in questo istante, dalle ultime due misure: recupera il tempo di fotocamera e riconoscimento. */
function adesso(ora) {
  const a = S.prec, b = S.m
  if (!a || !b || !(b.t > a.t) || b.t - a.t > 150) return b
  const k = limita(Math.min(ora - b.t, 110) / (b.t - a.t), 0, 3), r = { ...b }
  // Le differenze minime sono tremolio della lettura: non si amplificano.
  const oltre = (d, minimo, tetto) => limita(d * Math.min(1, Math.abs(d) / minimo) * k, -tetto, tetto)
  for (const q of PREVEDI) if (typeof b[q] === 'number') { const piccolo = q === 'caricoD' || q === 'base'; r[q] = b[q] + oltre(b[q] - a[q], piccolo ? 0.04 : 2, piccolo ? 0.2 : 16) }
  if (a.braccia && b.braccia) {
    r.braccia = {}
    for (const z in b.braccia) { const v = b.braccia[z].map((q, i) => q + oltre(q - a.braccia[z][i], 0.06, 0.35)), n = Math.hypot(...v) || 1; r.braccia[z] = v.map((q) => q / n) }
  }
  r.caricoD = limita(r.caricoD, 0, 1); r.piegaS = Math.max(0, r.piegaS); r.piegaD = Math.max(0, r.piegaD)
  return r
}

/** Porte, gettoni, salti e arrivo. */
function gioca() {
  const d = S.d, P = S.lezione.gara, O = P.oggetti, alto = d.aria ? d.y - d.terreno(d.x, d.s) : 0
  while (S.io < O.length && O[S.io].s <= d.s) {
    const o = O[S.io], lato = Math.abs(d.x - o.l)
    if (o.tipo === 'gettone') { if (lato < 1.6 && (o.volo ? alto > 0.35 : alto < 1.2)) { scena.mondo.presi.add(S.io); S.punti += 50 * S.combo; S.gettoni++; suono.nota(1320 + 60 * S.combo, 0.09) } }
    else if (lato < 2.6) { S.punti += 100 * S.combo; S.porte++; S.combo = Math.min(5, S.combo + 1); suono.nota(880, 0.12) }
    else { S.combo = 1; avviso('Porta saltata', 'info', 1200) }
    S.io++
  }
  $('punti').textContent = S.punti; $('combo').textContent = S.combo > 1 ? `×${S.combo}` : ''
  if (d.s >= P.lunga) termina()
}

function eventi() {
  for (const e of S.d.eventi.splice(0)) {
    if (e.tipo === 'caduta') { S.combo = 1; suono.botta(); avviso(PERCHE[e.causa], '', 3400); voce.di(PERCHE[e.causa]) }
    else if (e.tipo === 'rialzo') avviso('Di nuovo in piedi', 'info', 1100)
    else if (e.tipo === 'stacco') suono.nota(660, 0.12)
    else if (e.tipo === 'atterra' && e.durata > 0.35) { if (S.lezione.tipo === 'gara') { S.punti += Math.round(e.durata * 200); S.voli++ } avviso(`Volo ${e.durata.toFixed(1).replace('.', ',')} s`, 'info', 1400) }
    else if (e.tipo === 'morbido') { if (S.lezione.tipo === 'gara') S.punti += 100; suono.bene(); avviso('Atterraggio perfetto!', 'bene', 1400) }
    else if (e.tipo === 'urto') { suono.correggi(); avviso('Attento agli ostacoli', '', 1500) }
    else if (e.tipo === 'duro') { S.combo = 1; suono.correggi(); avviso('Ammortizza con le ginocchia', '', 2000); voce.di('Atterra piegando le ginocchia') }
  }
}

const trick = new Trick({ carta: Object.assign(document.createElement('div'), { id: 'trickCarta' }), targhetta: Object.assign(document.createElement('div'), { id: 'trickOra' }) })
$('sci').append(trick.carta, trick.targhetta)
// Un attimo prima di toccare: è il momento di piegare le ginocchia.
const piegaOra = Object.assign(document.createElement('div'), { id: 'piegaOra', textContent: 'PIEGA!' }); $('sci').append(piegaOra)
function atterraggio() {
  const d = S.d, alto = d.aria > 0.3 && d.vy < 0 && d.terreno ? d.y - d.terreno(d.x, d.s) : 9
  const su = !d.caduta && (alto < 1.1 || d.daAtterrare > 0)
  if (su && !piegaOra.classList.contains('su')) suono.nota(990, 0.12, 0, 0.14)
  piegaOra.classList.toggle('su', su)
}
/** Il prossimo salto grande della pista, se ci stai andando: metri al ciglio. */
const saltoDavanti = (P, d) => { const j = P.salti.find((q) => q.h >= 1 && q.s - d.s > -6 && Math.abs(q.l - d.x) < 7); return j ? j.s - d.s : null }
function salti(dt) {
  if (S.giro?.salita || !(S.giro || S.lezione.tipo === 'gara')) return
  const e = trick.passo(dt, S.d, S.m, S.giro ? S.R.extra.sorprese.davanti(S.d.x, S.d.z, S.d.rotta) : saltoDavanti(S.lezione.gara, S.d), S.demo)
  if (e?.tipo === 'annuncio') { suono.nota(784, 0.1); suono.nota(1175, 0.18, 0.1, 0.14); voce.di(`${e.t.nome}! ${e.t.come}`, { forza: false, ritmo: 1.2 }) }
  else if (e?.tipo === 'fatto') { if (S.lezione.tipo === 'gara') S.punti += 500 * S.combo; suono.bene(); avviso(`${e.t.nome}! +500`, 'bene', 1800); voce.di('Trick!') }
}
const riquadro = Object.assign(document.createElement('div'), { id: 'garaBox' }); $('sci').append(riquadro)
const contaMonete = () => { $('monete').textContent = io.monete ?? 0 }
const azioni = { mano: (i) => scena.tu.punti.manine && scena.tu.gruppo.localToWorld(scena.tu.punti.manine[i].clone()), moneta: (n) => { io.monete = (io.monete ?? 0) + n; contaMonete(); memoria.scrivi(io) }, avviso, voce, suono, riquadro, record: io.record, salva: () => memoria.scrivi(io), stelle: (v) => { io.stelle = v; memoria.scrivi(io) } }
let prima = 0
function ciclo(t) {
  requestAnimationFrame(ciclo)
  // Sugli schermi a 120 Hz si disegna a 60: la scheda grafica resta libera per leggere il corpo.
  if (t - prima < 10) return
  const dt = limita((t - prima) / 1000, 0.001, 0.1); prima = t
  if (!scena) return
  const s = document.body.dataset.schermo
  if (s === 'prepara') return // qui si vede solo la fotocamera: la grafica 3D riposa
  if (S?.fase === 'scia') {
    S.tempo += dt
    if (S.demo) { S.m = S.pilota(S.d, S.tempo, dt); S.m.t = performance.now(); S.maestro?.passo(S.m, S.d.spigolo, dt) } else if (performance.now() - S.ultimaPosa > 1800) pausa('Non ti vedo. Torna davanti alla fotocamera e riparto da solo.', true)
    if (S.m) S.fluida = morbida(S.fluida, adesso(performance.now()), 1 - Math.exp(-dt * 90))
    if (S.d) {
      if (S.giro) { const cambio = S.giro.passo(S.fluida, dt); if (cambio) risalita(cambio); if (!S.giro.salita) S.km += S.d.v * dt / 1000; racconta(dt) } else S.d.passo(S.fluida, dt)
      if (!S.giro?.salita) incontri(S, dt, azioni)
      salti(dt); atterraggio()
      if ((S.d.rischio ?? 0) > 0.45 && S.tempo > S.instabile) { S.instabile = S.tempo + 3; avviso('Attento, ti stai sbilanciando!', '', 1100); suono.correggi() }
      const fermo = !!S.giro?.salita; suono.scia(fermo ? 0 : S.d.v, S.d.aria || fermo ? 0 : S.d.spigolo, S.d.aria || fermo ? 0 : S.d.sbando); eventi(); if (S.lezione.tipo !== 'gara' && !S.giro) chiama()
      $('pendenza').textContent = Math.round(S.d.gradi)
      if (S.fluida) { const g = Math.round((S.fluida.piegaS + S.fluida.piegaD) / 2); $('piegaN').textContent = g; $('piegaI').style.height = `${limita(g, 0, 100)}%`; $('piegaBox').classList.toggle('uovo', g > 70) }
      if (S.lezione.tipo === 'gara') { gioca(); if (S.fase !== 'scia') return }
      const kmh = S.giro?.salita ? 0 : Math.round(S.d.v * 3.6); $('vel').textContent = kmh; $('tachimetro').style.setProperty('--v', Math.min(1, kmh / 90))
      const c = S.fluida?.caricoD ?? 0.5, f = Math.abs(S.d.spigolo); $('pesoI').style.left = `${8 + c * 84}%`; $('pesoE').style.left = S.d.spigolo > 0 ? '6%' : '60%'; $('pesoE').style.opacity = limita((f - 12) / 12, 0, 1)
    }
    // Il corpo viene prima della grafica: se il riconoscimento rallenta, si disegna un po' meno fitto.
    if (!S.demo && posa.ms > 28 && scena.scala > 0.8 && S.tempo > (S.alleggerito ?? 3)) { S.alleggerito = S.tempo + 4; scena.scala = Math.max(0.8, scena.scala * 0.82); scena.dimensiona(); scena.salta = false }
    $('tempo').textContent = orologio(S.lezione.tipo === 'gara' || S.giro ? S.tempo : Math.max(0, S.durata - S.tempo))
    if (S.tempo >= S.durata) { termina(); return }
  }
  if (S?.fase !== 'pausa') scena.passo(dt, S?.fluida ? (S.lezione.tipo === 'profilo' ? posaProfilo(S.fluida) : posaDa(S.fluida)) : posaIdeale(0))
}

/** Seggiovia: si sale da soli, si riparte in cima. */
function risalita(cambio) {
  const i = S.giro.salita?.imp ?? S.giro.arrivato
  if (cambio === 'sali') { S.risalite++; document.body.classList.add('seggiovia'); avviso(`${i.tipo === 'cabinovia' ? 'Cabinovia' : 'Seggiovia'} ${i.nome}`, 'info', 2600); voce.di('Si sale'); return }
  document.body.classList.remove('seggiovia'); scena.salta = true; scena.trAp.azzera(); scena.ap.prepara(S.d.x, S.d.z); avviso(`In cima: ${i.nome}`, 'info', 2200)
}
$('salta').onclick = () => { if (S?.giro?.salita) S.giro.salita.s = S.giro.salita.imp.L }

/** Nome della pista, quota e cartina: cinque volte al secondo bastano. */
function racconta(dt) {
  if ((S.ogni -= dt) > 0) return
  S.ogni = 0.2
  const sal = S.giro.salita, p = !sal && S.giro.pista(), t = $('nomePista'), M = scena.ap
  const x = sal ? M.puntoFune(sal.imp, sal.s) : [S.d.x, S.d.z], quota = Math.round((sal ? M.quotaFune(sal.imp, sal.s) : M.altezza(S.d.x, S.d.z)) + M.M.h0)
  t.firstChild.style.background = p ? '#' + TINTA[p.c].toString(16).padStart(6, '0') : 'transparent'
  t.lastChild.textContent = `${sal ? sal.imp.nome : p ? [p.r, p.n || 'Pista'].filter(Boolean).join(' ') : 'Fuori pista'} · ${quota} m`
  S.R.mappa.piccola($('minimappa'), x[0], x[1], sal ? Math.atan2(sal.imp.ux, -sal.imp.uz) : S.d.rotta)
}

$('minimappa').onclick = () => {
  if (S?.fase !== 'scia' || !S.giro) return
  S.fase = 'pausa'; S.auto = false; suono.ferma(); document.body.classList.add('cartina')
  const M = scena.ap; S.R.mappa.grande($('cartina').firstElementChild, S.d.x, S.d.z, S.d.rotta)
  const parco = S.R.extra.sorprese.parco[0]
  const alParco = parco && Object.assign(document.createElement('button'), { className: 'parco', innerHTML: 'Snowpark<small>5 salti · trick</small>', onclick: () => { S.R.extra.gare.lascia(); S.giro.vai(parco.x - parco.tx * 24, parco.z - parco.tz * 24, Math.atan2(parco.tx, -parco.tz)); document.body.classList.remove('seggiovia'); scena.salta = true; scena.trAp.azzera(); M.prepara(S.d.x, S.d.z); riprendi() } })
  $('partenze').replaceChildren(...(alParco ? [alParco] : []), ...M.impianti.map((i) => {
    const b = document.createElement('button'); b.innerHTML = `${i.nome}<small>${Math.round(M.grezza(...i.monte) + M.M.h0)} m</small>`
    b.onclick = () => { S.giro.parti(i); io.partenza = i.nome; memoria.scrivi(io); document.body.classList.remove('seggiovia'); scena.salta = true; scena.trAp.azzera(); M.prepara(S.d.x, S.d.z); riprendi() }
    return b
  }), ...S.R.extra.gare.lista.map((g) => {
    const b = document.createElement('button'), meglio = io.record[`aperta:${g.nome}`]; b.className = 'gara'
    b.innerHTML = `${g.tipo} ${g.nome}<small>${Math.round(g.lunga)} m${meglio ? ` · record ${meglio.toFixed(1).replace('.', ',')} s` : ''}</small>`
    b.onclick = () => { const P = S.R.extra.gare.posto(g, -11); S.R.extra.gare.lascia(); S.R.extra.gare.tregua = 0; S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); document.body.classList.remove('seggiovia'); scena.salta = true; scena.trAp.azzera(); M.prepara(S.d.x, S.d.z); riprendi() }
    return b
  }), ...S.R.extra.giochi.percorsi.lista.map((V) => { // i percorsi segreti: ti porta davanti alla porta
    const b = document.createElement('button'), meglio = io.record[`segreto:${V.id}`]; b.className = 'segreto'; b.style.borderLeft = `6px solid ${V.colore}`
    b.innerHTML = `${V.nome}<small>${meglio ? `${meglio.toFixed(1).replace('.', ',')} s` : V.invito}</small>`
    b.onclick = () => { S.R.extra.gare.lascia(); S.R.extra.giochi.percorsi.lascia(); S.giro.vai(...S.R.extra.giochi.percorsi.davanti(V, 20)); document.body.classList.remove('seggiovia'); scena.salta = true; scena.trAp.azzera(); M.prepara(S.d.x, S.d.z); riprendi() }
    return b
  }))
}
$('chiudiCartina').onclick = () => riprendi()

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
  if (L.tipo === 'gara') {
    const P = L.gara, arrivato = s.d.s >= P.lunga, bonus = arrivato ? Math.max(0, Math.round((P.lunga / 11 - s.tempo) * 20)) : 0, tot = s.punti + bonus, meglio = io.record[L.id] ?? 0
    if (tot > meglio) { io.record[L.id] = tot; memoria.scrivi(io) }
    const riga = (n, v) => `<tr><td>${n}</td><td>${v}</td></tr>`, gett = P.oggetti.filter((o) => o.tipo === 'gettone').length, porte = P.oggetti.length - gett
    E.innerHTML = `<div class="voto1"><b>${tot}</b><div><h2>${arrivato ? 'Arrivo!' : 'Discesa interrotta'}</h2><p>${tot > meglio ? 'Nuovo record.' : `Record: ${meglio}.`}</p></div></div><table class="lati">${riga('Tempo', orologio(s.tempo))}${riga('Velocità massima', `${Math.round(s.d.max * 3.6)} km/h`)}${riga('Porte', `${s.porte} su ${porte}`)}${riga('Gettoni', `${s.gettoni} su ${gett}`)}${riga('Salti', s.voli)}${riga('Premio tempo', bonus)}</table>`
    scena.vaiConfronto(s.fluida ? posaDa(s.fluida) : posaIdeale(0), 0)
    $('avanti').textContent = 'Ancora'; $('avanti').onclick = () => avvia(L); $('rifai').style.display = 'none'
    document.body.classList.add('gara'); schermo('fine'); voce.di(arrivato ? `Arrivo. ${tot} punti` : `${tot} punti`)
    return
  }
  document.body.classList.remove('gara')
  if (L.tipo === 'profilo') {
    const M = s.maestro; voto = Math.round(limita(M.bene / Math.max(1, M.tempo) * 130, 0, 100)); const ok = M.record >= 20
    frase = ok ? 'Posizione solida. Puoi passare alla pista.' : `Hai tenuto la posizione giusta per ${Math.round(M.record)} secondi di fila. Il traguardo è venti.`
    html = `<div class="primo ${ok ? 'ok' : ''}"><h3>${ok ? 'Memorizza questa sensazione' : 'Ripeti questa lezione'}</h3><p>${ok ? 'Tibie contro la linguetta, peso al centro del piede, mani davanti. In pista torna qui ogni volta che ti senti in ritardo.' : 'Piega caviglie e ginocchia insieme. Se senti il peso sui talloni, porta avanti il bacino, non le spalle.'}</p></div>`
    scena.vaiConfronto(s.fluida ? posaProfilo(s.fluida) : posaIdeale(0), 0)
  } else {
    const r = s.maestro.riepilogo()
    document.body.classList.remove('libero', 'seggiovia', 'cartina')
    if (L.tipo === 'libero') html += `<table class="lati"><tr><td>Chilometri sciati</td><td>${s.km.toFixed(1).replace('.', ',')}</td></tr><tr><td>Velocità massima</td><td>${Math.round(s.d.max * 3.6)} km/h</td></tr><tr><td>Risalite</td><td>${s.risalite}</td></tr><tr><td>Tempo</td><td>${orologio(s.tempo)}</td></tr></table>`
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
  const dopo = LEZIONI[LEZIONI.indexOf(L) + 1], bravo = voto >= 75 && dopo && !s.demo && L.tipo !== 'libero'
  $('avanti').textContent = L.tipo === 'libero' ? (s.demo ? 'Ora tocca a te' : 'Scia ancora') : s.demo ? 'Ora tocca a te' : bravo ? `Avanti: ${dopo.nome}` : 'Rifai questa'; $('avanti').onclick = () => avvia(L.tipo === 'libero' ? L : s.demo ? prossima() : bravo ? dopo : L)
  $('rifai').style.display = bravo ? '' : 'none'; if (L.tipo === 'libero') $('rifai').style.display = 'none'; $('rifai').onclick = () => avvia(L)
  schermo('fine'); $('fine').querySelector('.foglio').scrollTop = 0
  voce.di(s.demo ? 'Così funziona. Ora tocca a te' : `Voto ${voto}. ${frase}`)
}

// ───────── Avvio
await Promise.race([document.fonts.load('700 40px "Barlow Condensed"'), new Promise((r) => setTimeout(r, 1500))])
await new Promise((r) => setTimeout(r, 30))
try { scena = new Scena($('pista')); casa(); await scena.mondo.pronto; requestAnimationFrame(ciclo) } catch (e) { console.error(e); $('attesaT').textContent = 'Questo browser non riesce a mostrare la grafica 3D. Prova con Chrome aggiornato.' }
if (import.meta.env.DEV) window.__s = { get S() { return S }, get scena() { return scena }, posa, avvia, LEZIONI, GARE, LIBERO, io }
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js').catch((e) => console.warn(e))
