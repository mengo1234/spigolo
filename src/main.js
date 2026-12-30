import { tornaPista } from './torna-pista.js'
import { collega } from './memoria-incontri.js'
import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow/latin-700.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import { Corpo, limita } from './corpo.js'
import { Maestro, MaestroProfilo, DIFETTI, ABILITA, LIVELLI } from './maestro.js'
import { LEZIONI } from './lezioni.js'
import { Discesa, spigoloDa } from './fisica.js'
import { Posa } from './posa.js'
import { morbida, quanto } from './scorri.js'
import { ProvaRitardo } from './prova-ritardo.js'
import { Scena } from './scena.js'
import { SchedaPersa, copertaScheda } from './scheda-persa.js'
import { Voce } from './voce.js'
import { ascoltaEventi } from './voci-eventi.js'
import { Suono } from './suono.js'
import { disegnaSpecchio } from './specchio.js'
import { posaIdeale, BRACCIA } from './sciatore.js'
import { pilota } from './dimostrazione.js'
import { PISTE } from './piste.js'
import { profilo } from './pista.js'
import { centro } from './mondo.js'
import { Salto } from './salto.js'
import { scaricaRacines, Aperto, TINTA, respiro } from './aperto.js'
import { Giro, Mappa } from './libero.js'
import { saltaSalita } from './salita.js'
import { PERCHE } from './caduta.js'
import { ansima, mozzato } from './male-suoni.js'
import { Trick } from './trick.js'
import { frenando } from './frenata.js'
import { calma, indovina, sospendi } from './qualita.js'
import { Fps } from './fps.js'
import { riempiRacines, genteInPista, incontri, dallAlto } from './avventura.js'
import { clac } from './stacco.js'
import { InGiro } from './in-giro.js'
import { vivi, preparaVivi, affamato, smetti, dentro } from './sopravvivi.js'
import { Cinema, inOnda } from './cinema.js'
import { Schermo as SchermoTelefono } from './telefono-vista.js'
import { GestoTelefono } from './gesto-telefono.js'
import { MISSIONI } from './trama.js'
import { vivo } from './vivo.js'
import { Palco } from './palco.js'
import { ARMADIO, Progressi, MEDAGLIE, giornoDi } from './progressi.js'
import { Aiuto } from './aiuto.js'
import { Ombra } from './fantasma.js'
import { mete } from './guida.js'
import { PrimiPassi, figura } from './primi-passi.js'
import { vesti } from './guardaroba.js'
import { sopraArmadio } from './refurtiva.js'
import { carattere } from './carattere.js'
import { Vetrina } from './vetrina.js'
import { figuraScelta } from './figure.js'
import { testata, capo, classi, FILE } from './pagina-mia.js'
import { obiettivi, striscia } from './obiettivi.js'
import { Comandi } from './comandi.js'
import { Impostazioni } from './impostazioni.js'
import { Combo } from './trick-tasti.js'
import { Scelta } from './scelta.js'
import { CorpoTavola } from './tavola-corpo.js'
import { DIFETTI_TAVOLA } from './maestro-tavola.js'
import { PASSI_TAVOLA, passiLeva } from './passi-leva.js'
import './comandi.css'
import './blocchi.css'
import './spigolo.css' // il vestito
import { Ritmo } from './ritmo.js'
import { sballa } from './sballo-scena.js' // UNITO: sballo
import { Turno } from './turno.js'
import { pulisci } from './pulito.js' // lo schermo pulito: per ultimo
import './menu.css' // per ultimo: cartina, pausa e obiettivi, un disegno solo
import './caricamento.css'
import './fumetto.css'
import './copertina.css'

const $ = (id) => document.getElementById(id)
const ico = (nome, classe = '') => `<svg class="ico ${classe}" aria-hidden="true"><use href="#i-${nome}"/></svg>`
const fermaImmagine = matchMedia('(prefers-reduced-motion: reduce)')
// Durante la discesa si scrive nella pagina solo quando qualcosa cambia: il telefono deve pensare al corpo.
const scritti = new Map()
const metti = (chiave, valore, fai) => { if (scritti.get(chiave) !== valore) { scritti.set(chiave, valore); fai(valore) } }
const scrivi = (id, v) => metti(id, v, () => { $(id).textContent = v })
const stelleDi = (voto) => voto >= 90 ? 3 : voto >= 75 ? 2 : voto >= 50 ? 1 : 0
const treStelle = (n, classe) => `<span class="${classe}" aria-label="${n} stelle su 3">${[0, 1, 2].map((i) => ico('stella', i < n ? 'su' : '')).join('')}</span>`
const provaDelTelefono = new URLSearchParams(location.search).has('provatelefono') // src/prova-telefono.js: gira da sola, non deve toccare i progressi di chi gioca
const memoria = { leggi() { try { return JSON.parse(localStorage.getItem('spigolo')) ?? {} } catch { return {} } }, scrivi(v) { if (provaDelTelefono) return; try { localStorage.setItem('spigolo', JSON.stringify(v)) } catch { /* memoria piena o vietata: si continua */ } } }
const io = { livello: 'medio', voce: true, lato: 'user', voti: {}, storia: [], record: {}, ...memoria.leggi() }
io.record ??= {}
collega(io, () => salva()) // la gente si ricorda di te anche dopo aver chiuso
const nuovo = !io.storia?.length && !Object.keys(io.record).length && !io.pro // mai giocato: servono i primi passi
const salva = () => memoria.scrivi(io), pro = new Progressi(io, salva), aiuto = new Aiuto(io, salva)
if (!nuovo) io.pratico ??= true
const GARE = PISTE.map((p) => ({ id: p.id, tipo: 'gara', nome: p.nome, gara: p, intro: `${p.nome}. Raccogli i gettoni, passa fra le porte. Sulle rampe salta davvero, e atterra piegando le ginocchia.`, guarda: ['Accucciati per andare forte', 'Salta sulle rampe'] }))
const suono = new Suono(), voce = new Voce(suono, () => dentro()?.locanda); voce.accesa = io.voce; voce.voluta = io.timbro
ascoltaEventi(voce)
const LIBERO = { id: 'libero', tipo: 'libero', nome: 'Racines aperta', intro: 'Scia dove vuoi. Segui la freccia.', guarda: ['Segui la freccia'] }
let racines = null
/** La montagna intera si prepara una volta sola, quando serve. */
let scaricata = null
const apriRacines = () => (racines ??= (scaricata ??= scaricaRacines()).then(async (dati) => { const mondo = new Aperto(scena.r, dati); mondo.suPezzo = (m) => scena.anticipa(m); await mondo.pronto; scena.vesti(mondo); scena.anticipa(mondo); const giro = new Giro(mondo); await respiro(); const mappa = new Mappa(mondo); await mappa.pronta; const extra = await riempiRacines(mondo, mappa, io.stelle, (i) => giro.uscita(i)); extra.gare.vinte = pro.p.gare; extra.azione.collega({ io, scena, salva, vestiti: () => pro.capo('tuta') }); giro.d.extra = (x, z) => extra.sorprese.quota(x, z); await respiro(); extra.vivi = new Palco({ mondo, scena, io, salva, mappa, extra, azioni, voce, suono }); extra.inGiro = new InGiro({ mondo, giro, scena, comandi, extra, veste: (t) => { vestiti(); giro.d.carattere = mioCarattere(t) } }); extra.inGiro.suono = suono; await respiro(); const [ux, uz] = giro.uscita(partenzaDi(mondo)); await scena.arreda(mondo, ux, uz); return { mondo, giro, mappa, extra } }).catch((e) => { racines = scaricata = null; throw e }))
const partenzaDi = (mondo) => mondo.impianti.find((i) => i.nome === io.partenza) ?? mondo.impianti.find((i) => i.nome === 'Saxner')
/** Senza fotocamera: uno sciatore tranquillo che segue la pista con curve larghe. */
const giretto = () => (d, t) => {
  const p = d.dove ?? {}; let errore = 0
  if (p.margine > -40) { let a = Math.atan2(p.tx, -p.tz), verso = 1; if (Math.cos(a - d.rotta) < -0.25) { a += Math.PI; verso = -1 } const e = a + limita(p.lat * verso / p.w * 2, -0.8, 0.8) - d.rotta; errore = Math.atan2(Math.sin(e), Math.cos(e)) }
  const gambe = limita(errore * 22, -11, 11) + 5.5 * Math.sin(t * 1.1), s = Math.sign(gambe) || 1
  return { t: t * 1000, piegaS: 48, piegaD: 48, gambe, busto: -s * 4, angolazione: gambe + s * 4, spalle: 0, bustoAvanti: 30, caricoD: 0.5 - s * 0.22, giroSpalle: 0, base: 0.85, asseGinocchia: 1, manoS: { alta: 0.4, v: 1 }, manoD: { alta: 0.4, v: 1 }, spostato: 0, visto: 1, polsiSu: false, braccia: BRACCIA }
}
let scena, siApre, S = null // S = sessione in corso
let genteGara = null // gli altri sciatori sulle piste di partenza
const scenaPronta = new Promise((r) => { siApre = r }) // il menu si tocca subito, la grafica arriva mentre leggi
const schermo = (n) => { document.body.dataset.schermo = n }
const orologio = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

// ───────── Casa
const mie = () => LEZIONI.filter((l) => !l.livelli || l.livelli.includes(io.livello))
/** Prima quello che manca; se è tutto fatto, la lezione che allena il punto di oggi. */
const prossima = () => mie().find((l) => (io.voti[l.id] ?? 0) < 75) ?? LEZIONI.find((l) => l.fuoco?.[0] === pro.punto(null, contaDi)) ?? LEZIONI.at(-1)
const contaDi = (id) => DIFETTI[id]?.conta ?? 0
function casa(scuola = false) {
  chiudi(); schermo('casa'); scena?.vaiCasa(); document.body.classList.toggle('aScuola', scuola === true)
  const p = prossima()
  $('cTitolo').textContent = p.nome; $('cSotto').textContent = p.sotto
  $('comincia').onclick = () => avvia(p)
  $('livelli').replaceChildren(...Object.entries(LIVELLI).map(([id, l]) => { const b = document.createElement('button'); b.textContent = l.nome; b.role = 'radio'; b.ariaChecked = io.livello === id; b.onclick = () => { io.livello = id; memoria.scrivi(io); casa(true) }; return b }))
  const e = $('elenco'); e.replaceChildren()
  for (let g = 1; g <= 4; g++) {
    const h = document.createElement('h3'); h.textContent = `Giorno ${g}`; e.append(h)
    for (const l of LEZIONI.filter((q) => q.giorno === g)) { const b = document.createElement('button'); b.className = 'lez'; b.innerHTML = `<span class="disco ${l.colore}">${l.n}</span><b>${l.nome}</b>${treStelle(stelleDi(io.voti[l.id]), 'stelline')}`; b.onclick = () => avvia(l); e.append(b) }
  }
  const punto = scuola === true && DIFETTI[pro.punto(null, contaDi)]; $('puntoOggi').hidden = !punto
  if (punto) $('puntoOggi').innerHTML = `<small>Il tuo punto di oggi</small><h3>${punto.titolo}</h3><details><summary>Come si fa</summary><p>${punto.come}</p><dl><dt>A casa</dt><dd>${punto.esercizio}</dd><dt>Sulla neve</dt><dd>${punto.neve}</dd></dl></details>`
  const sf = pro.sfida(); $('sfidaCasa').innerHTML = `${ico(sf.fatta ? 'coppa' : sf.figura)}<span><small>${sf.fatta ? 'Sfida di oggi: fatta!' : 'Sfida di oggi'}</small><b>${sf.nome}</b></span>`
  $('sfidaCasa').classList.toggle('fatta', sf.fatta); $('sfidaCasa').onclick = () => entra(); $('mioCasa').onclick = () => mio(); $('mioNome').textContent = pro.nomeGrado
  $('aperta').onclick = () => entra(); if (scena) scena.inPiedi = io; $('giretto').onclick = () => avvia(LIBERO, true)
}
/** La pagina dello sciatore: grado, sfida, traguardi e armadio. Si torna da dove si era venuti. */
function mio(torna = casa, ancora = false) {
  vetrinaCapi ??= new Vetrina({ scena })
  schermo('mio'); if (!ancora) { scena.capo = null; vetrinaCapi.via(); scena.inPiedi = io; scena.vaiConfronto(posaIdeale(0), 0, true) } const E = $('mioFoglio'), alto = E.scrollTop
  E.innerHTML = testata(pro, io.monete ?? 0)
  for (const [f, nome] of FILE) {
    const h = Object.assign(document.createElement('h3'), { className: 't', textContent: nome }), F = document.createElement('div'); F.className = 'fila'; F.role = 'group'; F.ariaLabel = nome
    for (const q of pro.capi(f)) {
      const b = document.createElement('button'); b.className = classi(q); b.ariaPressed = q.addosso; b.innerHTML = capo(f, q)
      b.onclick = () => { if (!q.mio && vetrinaCapi.guarda(f, q, b)) { suono.avvia(); suono.nota(660, 0.08); return } prendi(f, q, b) } // un attrezzo che non è ancora tuo prima si guarda, poi si compra dal suo pulsante
      F.append(b)
    }
    $('armadio').append(h, F)
  }
  function prendi(f, q, b) {
    const e = pro.prendi(f, q.id); vetrinaCapi.scegli(f, pro.capi(f).find((c) => c.id === q.id), e === 'comprato' || e === 'addosso'); if (e === 'caro' || e === 'chiuso') { suono.correggi(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return } suono.avvia(); suono.nota(e === 'comprato' ? 1046 : 784, 0.15); vestiti(f); if (S?.giro) S.d.carattere = mioCarattere(S.d.attrezzo); if (e === 'comprato') festa(); mio(torna, true)
  }
  vetrinaCapi.prendi = prendi; E.scrollTop = alto; $('mioChiudi').onclick = () => { vetrinaCapi.via(); torna() }
}
let vetrinaCapi = null
const mioCarattere = (attrezzo) => carattere(...(attrezzo === 'tavola' ? ['tavola', 'morbidi'] : ['sci', 'scarponi']).map((f) => pro.capo(f).id))
const vestiti = (cambiata = null) => (vesti(scena.tu, Object.fromEntries(['tuta', 'sci', 'scarponi', 'racchette', 'tavola', 'morbidi', 'testa', 'occhiali'].map((k) => [k, pro.capo(k)]))), sopraArmadio(scena.tu, cambiata))
// Tutto quello che riguarda il gioco, e non la montagna, sta nella pausa: Cambia, Tu, Scuola sci, Impostazioni, Termina.
$('scuola').onclick = () => casa(true)
$('pausaImpo').onclick = () => { if (S?.fase === 'pausa') { S.auto = false; opzioni.apri(() => { if (S) scena.salta = true }) } }
$('impoCasa').onclick = () => opzioni.apri(() => casa())
$('indietro').onclick = () => casa()
$('demo').onclick = () => avvia(LEZIONI.find((l) => l.id === 'spigolo'), true)
for (const b of document.querySelectorAll('[data-esci]')) b.onclick = () => { if (S?.fase === 'scia' && S.tempo > 12) termina(); else casa(S?.lezione.tipo !== 'libero') }
$('riprendi').onclick = () => riprendi(); $('finisci').onclick = () => (S?.tempo > 8 ? termina() : casa())
$('aCasa').onclick = () => casa(true); $('iCasa').onclick = () => casa()

const posa = new Posa({ suPosa: vista }), fps = new Fps(posa, () => scena?.crono?.ms)

// ───────── Come giochi e cosa hai ai piedi: src/scelta.js, src/comandi.js
/** Dopo «Entra»: la prima volta si sceglie, poi si va. */
const entra = () => (io.scelto ? avvia(LIBERO) : scelta.apri(() => { salva(); avvia(LIBERO) }, () => casa()))
const scelta = new Scelta({ io, clic: () => { suono.avvia(); suono.nota(784, 0.1) }, prova: (attrezzo, guardia) => { if (scena) scena.inPiedi = { attrezzo, guardia } } })
/** Dal menu di pausa: si cambia senza tornare alla copertina, e si riparte da dove si era. */
function cambia() {
  const s = S, d = s.d, qui = [d.x, d.z, d.corsa ?? d.rotta], rientra = () => { schermo('sci'); scena.libero(scena.ap, s.giro); scena.salta = true }
  scena.vaiCasa(); scelta.apri((prima) => {
    salva(); if (io.modo === 'corpo' && prima.modo !== 'corpo') { const giu = !s.giro.salita; avvia(LIBERO).catch(() => {}); if (giu && S) S.qui = qui; return } // per il corpo serve la fotocamera: ci si inquadra di nuovo
    rientra(); if (prima.modo !== io.modo) { posa.spegni(); levette(true) } if (prima.attrezzo !== io.attrezzo && io.modo === 'corpo') { avvia(LIBERO).catch(() => {}); if (!s.giro.salita && S) S.qui = qui; return } if (prima.attrezzo !== io.attrezzo || prima.guardia !== io.guardia) { S.R?.extra.inGiro.roba.casa(); equipaggia(); if (!s.giro.salita) { d.metti(...qui); d.caduta = null } } riprendi()
  }, rientra)
}
$('pausaScelta').onclick = () => { if (S?.fase === 'pausa' && S.giro) cambia() }
const equipaggia = () => { const T = S.fianco && (S.fianco.F > 0 ? ['Talloni', 'Punte'] : ['Punte', 'Talloni']); $('peso').children[0].textContent = T?.[0] ?? 'SX'; $('peso').children[2].textContent = T?.[1] ?? 'DX'; S.d.attrezzo = io.attrezzo ?? 'sci'; S.d.guardia = io.guardia ?? 'regular'; S.d.fakie = false; S.d.carattere = mioCarattere(S.d.attrezzo); trick.togli(S.d); scena.inPiedi = io }
const levette = (si) => { S.leva = si; comandi.accendi(si); scena.libera = si ? comandi.camera : null; S.R.extra.giochi.cubi.segna = () => comandi.segna(); if (si) S.salto = S.fianco = null }
const comandi = new Comandi({
  dove: $('sci'), stato: () => (document.body.dataset.schermo === 'sci' && S?.fase === 'scia' && S.leva ? 'gioca' : 'menu'),
  che(k, q) {
    if (k === 'segni') return // la leggenda della pausa la scrive comandi.js
    const s = document.body.dataset.schermo
    if (telefono.fuori && s === 'sci' && (k === 'indietro' || k === 'pausa')) { if (!telefono.indietro()) riprendi(); return } // un passo per volta, poi in tasca
    if (k === 'indietro') { if (s === 'impostazioni') opzioni.chiudi(); else if (s === 'scelta') scelta.torna(); else if (s === 'mio') $('mioChiudi').click(); else if (s === 'sci' && S?.fase === 'pausa') riprendi(); else if (s === 'fine' || s === 'intoppo') casa(); else if (s === 'casa') casa(); return }
    if (!S || s !== 'sci') return
    if (k === 'rifai' && comandi.torna) return comandi.torna()
    if (k === 'attacchi') return S.R?.extra.inGiro.tasto(q) // src/in-giro.js
    if (k === 'pausa') { if (S.fase === 'pausa') riprendi(); else pausa('', false, 'pausa') } else if (k === 'mappa') { if (S.fase === 'pausa') riprendi(); else $('minimappa').onclick() }
    else if (k === 'curva') { fatto('curva'); S.R?.extra.guida.curva(q) } else if (S.giro?.salita) { if (k === 'salto') $('salta').onclick() } else if (S.ancora && (k === 'rifai' || (k === 'parla' && comandi.tipo !== 'tasti'))) rifai()
  },
}); comandi.passi = () => S.passi // ai primi passi il tasto resta quello del salto

async function avvia(lezione, demo = false) {
  chiudi(); suono.avvia(); voce.sblocca()
  if (io.opz.intero) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {})
  veglia()
  S = { lezione, demo, fase: 'prepara', tempo: 0, corpo: new Corpo(), passo: 'inquadra', ok: 0, campioni: [], detto: -9999, dettoCosa: null, m: null, fluida: null, ultimaPosa: 0 }
  S.corpo.daCapo = () => posa.daCapo()
  if (lezione.tipo === 'libero' && !demo && io.modo !== 'joystick' && io.attrezzo === 'tavola') S.fianco = new CorpoTavola(S.corpo) // sulla tavola ci si mette di fianco
  const mia = S
  if (lezione.tipo === 'libero') apriRacines().catch(() => {})
  if (!demo && lezione.tipo === 'libero' && io.modo === 'joystick') { S.leva = true; return partenza() } // niente fotocamera
  if (demo) { S.pilota = lezione.tipo === 'libero' ? giretto() : pilota(); return partenza() }
  schermo('prepara'); $('sagoma').classList.remove('ok'); $('sagoma').querySelector('use').setAttribute('href', S.fianco ? '#i-fianco' : '#i-persona'); $('grandeSpecchio').getContext('2d').clearRect(0, 0, 1e5, 1e5)
  const primaVolta = io.sicuro !== giornoDi() // una volta al giorno: spazio e riscaldamento
  guida(primaVolta ? 'Fai spazio' : 'Un attimo', primaVolta ? 'Due metri liberi, niente tappeti' : 'Consenti la fotocamera', 0, '', 'camera')
  try {
    await posa.accendi(io.lato); if (S !== mia) return posa.spegni()
    await posa.prepara(); if (S !== mia) return
  } catch (e) { if (S === mia) intoppo(e, lezione); return }
  if (primaVolta) { mia.spazio = true; io.sicuro = giornoDi(); salva(); guida('Fai spazio', 'Due metri liberi, niente tappeti', 0, '', 'dritto'); await voce.di('Prima cosa: due metri liberi intorno a te, niente tappeti che scivolano. Scalda le gambe con dieci piegamenti leggeri. Se qualcosa fa male, fermati'); if (!voce.accesa) await new Promise((r) => setTimeout(r, 3500)); mia.spazio = false; if (S !== mia) return; S.tardi = true }
  guida(lezione.tipo === 'profilo' ? 'Mettiti di profilo' : 'Fai qualche passo indietro', 'Telefono in piedi, all’altezza del bacino', 0, '', 'indietro')
  setTimeout(() => { if (S === mia && S.fase === 'prepara' && S.passo === 'inquadra' && S.ok <= 0) voce.di(lezione.tipo === 'profilo' ? 'Appoggia il telefono, allontanati, e mettiti di profilo' : 'Appoggia il telefono e fai qualche passo indietro. Devo vederti dalla testa ai piedi') }, 700) // chi è già al suo posto non se lo sente dire
  S.detto = performance.now() + 2500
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
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S?.fase === 'scia') pausa('Hai lasciato l’app', false, 'pausa') } else if (S) veglia() })
const cinema = new Cinema($('sci'))
function chiudi() { cinema.via(); smetti(); if (telefono.fuori) telefono.chiudi(); gesto.via(); comandi.accendi(false); if (scena) scena.libera = null; ombra?.esci(); S?.R?.extra.gare.lascia(); S?.R?.extra.vivi.esci(); S?.R?.extra.azione.azzera(); S?.R?.extra.inGiro.azzera(); compito.className = ''; coda.length = 0; document.getElementById('piegaOra')?.classList.remove('su'); trick.togli(); prova.metti(false); document.body.classList.remove('libero', 'seggiovia', 'cartina'); S = null; posa.spegni(); voce.zitto(); suono.ferma(); document.body.classList.remove('inPausa', 'profilo', 'gara'); turno.svuota(); $('avviso').className = ''; blocco?.release?.().catch(() => {}); blocco = null }

// ───────── Preparazione: inquadratura e calibrazione, senza toccare lo schermo
// `segno` sceglie la freccia sopra l'immagine e la figurina nell'anello.
const FIGURE = { camera: 'foto', dritto: 'persona', sci: 'sci', bene: 'sci', lato: 'persona', fianco: 'fianco' }
function guida(t, p, perc, n = '', segno = '') {
  if ($('gTitolo').textContent !== t) $('gTitolo').textContent = t
  if ($('gTesto').textContent !== p) $('gTesto').textContent = p
  $('anello').style.setProperty('--p', Math.round(perc))
  const conta = $('anelloN')
  if (conta.textContent !== String(n)) { conta.textContent = n; conta.style.animation = 'none'; void conta.offsetWidth; conta.style.animation = '' }
  if ($('prepara').dataset.segno !== segno) { $('prepara').dataset.segno = segno; $('gIco').setAttribute('href', `#i-${FIGURE[segno] ?? 'foto'}`) }
}
const INDICA = {
  assente: ['Non ti vedo', 'Mettiti davanti'], indietro: ['Vai più indietro', 'Anche i piedi!'], inclina_giu: ['Inclina il telefono in basso', 'Non vedo i piedi'],
  inclina_su: ['Inclina il telefono in alto', 'Non vedo la testa'], vicino: ['Vieni più vicino', 'Sei troppo piccolo'], a_sinistra: ['Spostati a sinistra', 'Mettiti al centro'], a_destra: ['Spostati a destra', 'Mettiti al centro'], coperto: ['Ti vedo a metà', 'Più luce davanti a te'],
}
function dici(chiave, testo, ogni = 5000) { const t = performance.now(); if (t < S.detto || (S.dettoCosa === chiave && t < S.detto + ogni)) return; S.dettoCosa = chiave; S.detto = t + 2600; voce.di(testo) }

function prepara(c, dt) {
  const L = S.lezione, prof = L.tipo === 'profilo', male = S.corpo.inquadratura(c, prof || !!S.fianco)
  if (S.spazio || io.sicuro !== giornoDi()) return // sto ancora dicendo di fare spazio
  disegnaSpecchio($('grandeSpecchio'), posa.video, c, { riempi: true, specchia: io.lato === 'user' })
  $('sagoma').classList.toggle('ok', !male)
  if (male) { S.ok = Math.max(0, S.ok - dt * 2); S.campioni = []; if (S.passo !== 'inquadra' && S.ok <= 0) S.passo = 'inquadra'; guida(...INDICA[male], 0, '', male); dici(male, INDICA[male][0]); return }
  if (S.fianco) return S.fianco.prepara(c, dt, { guida, dici, voce, suono, conto, fatto(q, piega) { S.salto = q.salto; S.postura = piega; io.guardia = q.guardia; salva() } })
  if (S.passo === 'inquadra') {
    if (prof && !S.corpo.profilo(c).diProfilo) { guida('Girati di lato', 'Spalla verso lo schermo', 0, '', 'lato'); dici('lato', 'Girati di lato'); S.ok = 0; return }
    if (!prof && Math.abs(S.corpo.grezze(c).giroSpalle) > 38) { guida('Guarda lo schermo', 'Mettiti di fronte', 0, '', 'dritto'); dici('fronte', 'Mettiti di fronte allo schermo'); S.ok = 0; return }
    S.ok += dt; guida('Perfetto, fermo lì', 'Ti vedo tutto', S.ok / 0.9 * 100, '', 'bene')
    if (S.ok > 0.9) { S.ok = 0.5; if (prof) return conto(); S.passo = 'dritto'; S.campioni = []; S.attendi = performance.now() + 2600; suono.bene(); voce.di('Ti vedo. Stai dritto, gambe tese, mani avanti') }
    return
  }
  const g = S.corpo.grezze(c), pronto = performance.now() > S.attendi
  if (S.passo === 'dritto') {
    guida('Stai dritto', 'Gambe tese, mani avanti', S.campioni.length / 26 * 100, '', 'dritto'); if (!pronto) return
    // Con le braccia lungo i fianchi e vestiti larghi le anche si leggono troppo in basso, e poi le ginocchia risultano 10° meno piegate.
    if (Math.min(g.manoS.alta, g.manoD.alta) < 0.15) { S.campioni = []; dici('mani', 'Porta le mani avanti', 6000); return }
    if (fermo(g) && (g.ginS + g.ginD) / 2 < 48) S.campioni.push(g); else { S.campioni = []; dici('dritto', 'Stai dritto e fermo', 6000) }
    if (S.campioni.length >= 26) { S.corpo.calibraDritto(S.campioni, posa.alza ?? 0); S.passo = 'sci'; S.campioni = []; S.attendi = performance.now() + 2800; suono.bene(); voce.di('Bene. Ora mettiti in posizione da sci, ginocchia piegate e mani davanti') }
    return
  }
  const m = S.corpo.misura(c), piega = (m.piegaS + m.piegaD) / 2
  guida('Posizione da sci', 'Ginocchia piegate, mani avanti', S.campioni.length / 26 * 100, '', 'sci'); if (!pronto) return
  if (piega < 20) { S.campioni = []; dici('piega', 'Piega di più le ginocchia'); return }
  if (piega > 88) { S.campioni = []; dici('su', 'Risali un poco'); return }
  if (fermo(g)) S.campioni.push(g); else S.campioni = []
  S.postura = S.campioni.length > 1 ? S.postura + (piega - S.postura) * 0.15 : piega // la tua posizione: il maestro confronta con questa
  if (S.campioni.length >= 26) { S.corpo.calibraSci(S.campioni); S.salto = new Salto(S.corpo.dritto); conto() }
}
function fermo(g) { const p = S.campioni[Math.max(0, S.campioni.length - 12)]; return Math.abs(g.giroSpalle) < 60 && (!p || (Math.abs(p.gambaS - g.gambaS) < p.gambaS * 0.05 && Math.abs(p.cx - g.cx) < 0.05 && Math.abs(p.gambe - g.gambe) < 5)) }

async function conto() { scena.perIlCorpo(posa.ms)
  const mia = S; S.fase = 'conto'; suono.bene(); guida(S.lezione.nome, S.lezione.guarda[0], 100, '', 'bene')
  await voce.di(S.lezione.intro, { ritmo: 1.02 }); if (S !== mia) return
  if (!voce.accesa) await new Promise((r) => setTimeout(r, 2500))
  for (const n of [3, 2, 1]) { if (S !== mia) return; guida(S.lezione.nome, S.lezione.guarda[0], n * 33.3, n, 'bene'); suono.nota(523, 0.15); await new Promise((r) => setTimeout(r, 750)) }
  if (S === mia) partenza()
}

// ───────── Discesa
async function partenza() {
  const L = S.lezione
  let R = null
  if (!scena) { const mia = S; $('attesaT').textContent = 'Un attimo'; schermo('carica'); await scenaPronta; if (S !== mia) return }
  if (L.tipo === 'libero') {
    const mia = S; S.fase = 'carica'; $('attesaT').textContent = 'Preparo Racines'; schermo('carica')
    try { R = await apriRacines() } catch (e) { if (S === mia) intoppo(e, L); return }
    await new Promise((r) => setTimeout(r, 30))
    if (S !== mia) return
  }
  if (R) { segno(true); sipario = 240; scena.guardia.chiuso = 0; document.body.classList.add('sipario') } // i primi fotogrammi, dove la scheda grafica riceve tutto, si fanno dietro al caricamento
  suono.nota(1046, 0.35); schermo('sci'); if (io.ritardo && !S.demo) prova.metti(true); scritti.clear(); contaMonete(); $('lezN').textContent = S.demo ? 'Demo' : L.nome
  document.body.classList.toggle('profilo', L.tipo === 'profilo'); document.body.classList.toggle('gara', L.tipo === 'gara'); $('specchio').style.display = S.demo ? 'none' : ''
  S.m = S.fluida = null; $('punti').textContent = '0'
  const comune = { livello: io.livello, postura: S.demo ? null : S.postura, punto: S.demo ? null : pro.punto(null, contaDi), parla: (t) => voce.di(t), suCorrezione: corregge }
  trick.togli(); genteGara?.togli(); genteGara = null; S.gente = null; S.instabile = 0
  const terreno = (x, q) => scena.mondo.altezza(centro(q) + x, -q)
  if (R) {
    S.R = R; S.giro = R.giro; S.d = R.giro.d; S.km = 0; S.risalite = 0; S.ogni = 0; S.maestro = new Maestro({ ...comune, leggero: true, ...(S.fianco && { difetti: DIFETTI_TAVOLA, punto: null }) }); S.d.eventi.length = 0; S.d.max = 0
    R.giro.parti(partenzaDi(R.mondo))
    { const Z = R.mondo.mezzi; if (Z) { comandi.alVolante = (...a) => Z.tasti(...a); comandi.vicino = () => !!(Z.puo || Z.spara || Z.q || Z.cannone.e); azioni.segno = (k) => comandi.segno(k); azioni.io = io; if (!Z.io) Z.rimetti(io) } } equipaggia(); levette(!!S.leva); if (S.qui) R.giro.vai(...S.qui)
    scena.libero(R.mondo, R.giro); document.body.classList.add('libero')
    R.extra.gare.livello = io.livello; R.extra.guida.spento = S.demo; R.extra.guida.chiave = null; R.extra.guida.corsa = null; S.meta = 0; if (!S.demo && !io.pratico) S.passi = new PrimiPassi(S.leva ? passiLeva(io.attrezzo === 'tavola', (k) => comandi.segno(k)) : io.attrezzo === 'tavola' ? PASSI_TAVOLA : undefined)
    R.extra.gare.lascia(); R.extra.gare.tregua = S.passi ? 60 : 6; S.gente = R.extra.gente; S.d.cade = !S.demo; S.d.caduta = null
  } else if (L.tipo === 'gara') { const P = L.gara, pr = profilo(P.tratti); S.d = new Discesa({ pendenza: 13 }); S.d.profilo = pr; S.d.terreno = terreno; scena.gara(P, S.d, pr); S.gente = genteGara = genteInPista(scena, P.lunga); S.d.cade = !S.demo; S.punti = 0; S.combo = 1; S.io = 0; S.gettoni = 0; S.porte = 0; S.voli = 0 } else if (L.tipo === 'profilo') { S.maestro = new MaestroProfilo(comune); scena.vaiProfilo() } else { S.maestro = new Maestro({ ...comune, fuoco: S.demo ? null : L.fuoco }); S.d = new Discesa({ pendenza: L.pendenza, pista: L.pista }); S.d.terreno = terreno; scena.pista(L, S.d); S.ritmo = []; S.girate = 0; S.lato = 0; S.frena = { t: 4, giu: false, ok: 0, n: 0 } }
  S.durata = L.tipo === 'libero' ? Infinity : L.tipo === 'gara' ? 600 : S.demo ? 62 : L.durata; if (R) { const mia = S; S.fase = 'carica'; await new Promise((si) => { apriSipario = si }); if (S !== mia) return }
  S.ultimaPosa = performance.now(); S.fase = 'scia' // si parte solo quando si vede
  avviso(L.guarda[0], 'info', 3500)
}

let ombra = null
const turno = new Turno({ mostra: disegnaAvviso, togli: () => $('avviso').classList.remove('su') })
const occupato = () => document.body.classList.contains('dialogo') || !!document.querySelector('#dialogo.radio.su')
// ───────── Premi: si contano subito, si festeggiano quando c'è un momento tranquillo
const coda = []
const SOPRA = { traguardo: 'Traguardo!', sfida: 'Sfida del giorno!', grado: 'Nuovo grado!' }
const sospesi = [] // i premi maturati durante un fermo si danno dopo: venti monete a metà scena sembrano un regalo dei carabinieri
function fatto(tipo, q) { if (!S || S.demo) return; if (vivo.padrone === 'arresto') return void (sospesi.length < 40 && sospesi.push([tipo, q])); coda.push(...pro.segna(tipo, q)); contaMonete() }
function festeggia() {
  if (sospesi.length && vivo.padrone !== 'arresto') for (const [t, q] of sospesi.splice(0)) fatto(t, q)
  if (!coda.length || performance.now() < turno.scade + 400 || S.R?.extra.gare.attiva || S.R?.extra.gare.griglia || S.R?.extra.giochi.percorsi.attiva || S.d?.aria || S.d?.caduta || S.d?.trick || S.passi) return
  const n = coda.shift(); avviso(n.nome, '', 3000, { premio: n.tipo === 'grado' ? 'coppa' : n.figura ?? 'stella', sopra: n.stelle ? '★'.repeat(n.stelle) : `${SOPRA[n.tipo]} +${n.premio}` }); suono.bene()
  if (n.tipo === 'grado') { festa(); voce.di(`Nuovo grado: ${n.nome}`, { forza: false }) } else if (n.tipo === 'sfida') voce.di('Sfida del giorno fatta!', { forza: false })
}
/** dati.medaglia: { nome, tempo, porte, record, manca, ancora } — l'arrivo di una gara. dati.premio: la figurina di un traguardo. */
function avviso(testo, tipo = '', ms = 2600, dati = {}) { turno.chiedi(testo, tipo, ms, dati, performance.now()) }
function disegnaAvviso({ testo, tipo, dati }) {
  const a = $('avviso'), m = dati.medaglia
  if (m) { // l'arrivo di una gara diventa una medaglia
    a.innerHTML = `<span class="disco-m">${ico('coppa')}</span><span class="m-nome">${m.nome}!</span><span class="m-tempo">${m.tempo}</span><span class="m-sotto"><span>Porte ${m.porte}</span>${m.record ? '<span class="nuovo">Record!</span>' : ''}${m.manca ? `<span class="manca">${m.manca}</span>` : ''}</span>${m.ancora ? `<span class="m-ancora">${S?.leva ? `${comandi.segno('rifai')} Ancora` : 'Mano su: ancora'}</span>` : ''}`
    tipo = `medaglia ${m.nome.toLowerCase()}`; festa()
  } else if (dati.premio) { a.innerHTML = `${ico(dati.premio)}<small></small><span></span>`; a.children[1].textContent = dati.sopra; a.children[2].textContent = testo; tipo = 'premio' } else a.textContent = testo
  a.className = `su ${tipo}${testo?.length > 28 ? ' lungo' : ''}`
}
let fineFesta = 0
function festa() {
  if (fermaImmagine.matches) return
  const c = $('coriandoli'), colori = ['#ffc62b', '#ff5146', '#35d583', '#45a0ff', '#9a62ff', '#fff']
  c.replaceChildren(...Array.from({ length: 40 }, (_, i) => { const e = document.createElement('i'); e.style.cssText = `left:${Math.random() * 100}%;background:${colori[i % 6]};animation-delay:${Math.random() * 0.5}s;--x:${Math.random() * 180 - 90}px;--r:${Math.random() * 900 - 450}deg`; return e }))
  clearTimeout(fineFesta); fineFesta = setTimeout(() => c.replaceChildren(), 3400)
}
function corregge({ testo, parte, bene }) { S.parte = parte ?? S.parte; S.bene = !!bene; S.parteFino = performance.now() + 2600; if (S.giro) avviso(testo, bene ? 'lieve brava' : 'lieve', 2400); else avviso(testo, bene ? 'bene' : ''); scena.evidenzia(bene ? (S.parte ?? 'tutto') : parte, bene); if (bene) suono.bene(); else suono.correggi() }

// Toccando lo specchio, o «Ritardo» nel menu, compaiono i numeri veri del telefono. Restano qui: non si manda niente a nessuno.
const prova = new ProvaRitardo(posa, $('specchio'))
$('specchio').onclick = () => prova.gira()

function vista(d) {
  if (!S) return
  if (['mio', 'scelta', 'impostazioni'].includes(document.body.dataset.schermo) || S.leva) return
  S.ultimaVista = performance.now()
  const c = S.corpo.leggi(d.punti, d.mondo, d.aspetto, d.t), ora = performance.now(), dt = limita((d.t - (S.tPosa ?? d.t)) / 1000, 0, 0.25); S.tPosa = d.t; S.c = c
  if (S.fase === 'prepara') return prepara(c, dt)
  if (S.fase !== 'scia' && S.fase !== 'pausa') return
  const acceso = ora < (S.parteFino ?? 0)
  disegnaSpecchio($('specchio'), posa.video, c, { parte: acceso ? S.parte : null, bene: S.bene, specchia: io.lato === 'user' })
  if (!c) return
  if (S.giro?.salita || S.ancora) { // una mano sola in alto: salta la salita, o rifai la gara
    const g = S.giro.salita ? leggiCorpo(c, dt) : S.m; S.ultimaPosa = ora
    S.unaMano = manoSu(g, dt)
    if (S.unaMano > 0.7) { S.unaMano = 0; if (S.giro.salita) $('salta').onclick(); else rifai() }
    if (S.giro.salita) return // in seggiovia ci si riposa
  }
  if (S.salto && S.fase === 'scia' && S.d) { const g = S.corpo.grezze(c); if (g.visto > 0.35 && S.salto.passo(g, d.t) === 'stacco') S.d.salta() }
  const prof = S.lezione.tipo === 'profilo', m = prof ? S.corpo.profilo(c) : leggiCorpo(c, dt); if (!m) return
  // Girato di lato per frenare, la gamba lontana si vede poco: non è un buon motivo per fermare il gioco.
  if (m.visto > 0.35 || (Math.abs(m.lato ?? 0) > 18 && m.visto > 0.08)) { S.ultimaPosa = ora; S.tornato = (S.tornato ?? 0) + dt } else S.tornato = 0
  // Mani sopra la testa = pausa / riprendi, così non devi toccare il telefono.
  S.mani = S.d?.trick ? 0 : m.polsiSu ? (S.mani ?? 0) + dt : Math.max(0, (S.mani ?? 0) - 3 * dt) // una lettura persa non azzera il conto; nel trick le mani al cielo non fermano il gioco
  if (S.mani > 0.6 && S.fase === 'scia' && S.giro && S.R.extra.azione.maniSu(S)) { S.mani = -2; S.gestoDopo = ora + 5000 } // con i carabinieri addosso vuol dire «mi arrendo»
  if (S.mani > 1.1 && ora > (S.gestoDopo ?? 0)) { S.gestoDopo = ora + 2500; S.fase === 'scia' ? pausa('Mani in alto per ripartire') : riprendi(); return }
  if (S.fase === 'pausa') { if (S.auto && S.tornato > 1.2) riprendi(); return }
  S.m = m
  if (S.lezione.tipo === 'gara') return
  if (prof) { S.stato = S.maestro.passo(m, dt); controlli(S.stato) } else {
    if (!S.d.aria && !S.salto?.aria && !S.d.caduta && !S.d.trick && !S.giro?.mezzo && !(S.fianco ? S.d.trav > 0.4 : frenando(S.d))) {
      const M = S.maestro, n = M.curve.length, X = S.R?.extra
      if (X) M.muto = !!(S.passi || X.gare.attiva || X.gare.griglia || X.giochi.percorsi.attiva || ora < turno.scade || S.tempo < 12)
      M.passo(m, S.d.spigolo, dt)
      if (X && M.curve.length > n) { const buona = M.pulite > 0; X.guida.curva(buona); if (buona) fatto('curva') }
    }
    if (S.lezione.molla) S.ritmo.push([(m.piegaS + m.piegaD) / 2, 0.5 - 0.5 * Math.cos(S.d.s * 0.2992)])
    if (m.spostato > 1.3) { S.fuori = (S.fuori ?? 0) + dt; if (S.fuori > 2) { S.fuori = -8; voce.di('Torna sul segno di partenza'); avviso('Torna sul segno di partenza', 'info') } } else S.fuori = Math.min(0, (S.fuori ?? 0) + dt)
  }
}

function controlli(st) { const u = $('controlli'); if (u.children.length !== st.length) u.innerHTML = st.map(() => '<li><b></b><span></span></li>').join(''); st.forEach((q, i) => { const li = u.children[i]; li.className = q.ok ? 'ok' : ''; li.firstChild.textContent = q.val; li.lastChild.textContent = q.nome }) }

const leggiCorpo = (c, dt) => (S.fianco ? S.fianco.misura(c, S.d, dt) : S.corpo.misura(c))
/** Da quanto è alzata una mano sola. Alzandola esce spesso dall'inquadratura: se si perde mentre era su, vale ancora. */
function manoSu(g, dt) {
  if (!g?.manoS || !g.manoD || !(g.visto > 0.35) || g.polsiSu || S.d.trick) return 0
  const M = [g.manoS, g.manoD], giu = (h) => h.alta < Math.max(0.75, (h.alta0 ?? 0) + 0.15), q = M.findIndex((h, i) => (h.nota === false ? h.alzato : h.v > 0.3 && h.alta > 1.1) && giu(M[1 - i])), k = S.unaMano ?? 0
  const persa = q < 0 && k > 0 && M[S.qualeMano].v < S.vistaMano - 0.004 && giu(M[1 - S.qualeMano])
  if (q >= 0) S.qualeMano = q
  if (q >= 0 || persa) S.vistaMano = M[S.qualeMano].v
  return q >= 0 || persa ? k + dt : 0
}
function pausa(testo, auto = false, figura = auto ? 'persa' : 'mani') { if (!S || S.fase !== 'scia') return; S.fase = 'pausa'; S.auto = auto; S.tornato = 0; $('pausaT').textContent = testo; $('pausaIco').setAttribute('href', `#i-${figura}`); $('pausaOb').innerHTML = S.giro ? adesso().map(striscia).join('') : ''; document.body.classList.add('inPausa'); suono.ferma(); $('ricomincia').hidden = !S.giro || !(S.R.extra.gare.attiva || S.ancora); voce.di(auto ? 'Non ti vedo più. Torna davanti alla fotocamera' : 'Pausa') }
function riprendi() { if (S?.fase !== 'pausa') return; S.fase = 'scia'; S.ultimaPosa = performance.now(); if (telefono.fuori) { telefono.chiudi(); gesto.riponi(); vivo.manda('telefono', { fuori: false }) } document.body.classList.remove('inPausa', 'cartina'); suono.nota(784, 0.2); voce.di('Si riparte') }

/** Dalle misure alla posa dello sciatore 3D. */
const posaDa = (m) => ({ leva: m.leva, spigolo: m.leva ? spigoloDa(m) : 0, piega: m.piegaPosa ?? (m.piegaS + m.piegaD) / 2, angolazione: m.angolazione, bustoAvanti: m.bustoAvanti * (m.leva || m.fianco ? 1 : 1.4) /* le spalle dello sciatore si chinano meno del numero che gli si dà */, giroSpalle: m.giroSpalle, avanti: 0, base: limita(m.base / 0.85, 0.6, 1.4), braccia: m.braccia ?? BRACCIA, testaG: m.testaGiro, testaS: m.testaSu, testaL: m.testaLato, alzaS: m.alzaS, alzaD: m.alzaD })
const posaProfilo = (m) => ({ piega: m.ginocchio, angolazione: 0, bustoAvanti: m.busto, giroSpalle: 0, avanti: (m.appoggio - 0.55) * 28, base: 1, braccia: m.mano > 0.3 ? BRACCIA : { ...BRACCIA, sopraS: [-0.15, -0.98, -0.1], sopraD: [0.15, -0.98, -0.1], sottoS: [0, -0.9, 0.4], sottoD: [0, -0.9, 0.4] } })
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
  scrivi('punti', S.punti); scrivi('combo', S.combo > 1 ? `×${S.combo}` : '')
  if (d.s >= P.lunga) termina()
}

function eventi() {
  for (const e of S.d.eventi.splice(0)) {
    if (e.tipo === 'atterra' && e.durata > 0.15) suono.atterra(e.durata, S?.d?.tonfo, S?.d?.attrezzo === 'tavola')
    if (e.tipo === 'caduta') { S.combo = 1; suono.botta(S.d); avviso(PERCHE[e.causa], 'caduta', 3000); voce.di(PERCHE[e.causa]); if (S.giro) fatto('caduta') }
    else if (e.tipo === 'ghiaccio') { suono.lastra(S.d.v); if (S.tempo > (S.ghiaccioDetto ?? -1)) { S.ghiaccioDetto = S.tempo + 45; avviso('Ghiaccio: sci piatti', 'occhio', 1500) } }
    else if (e.tipo === 'ferito') mozzato(suono, e.quanto)
    else if (e.tipo === 'ribatte') suono.atterra(0.6 * e.forza, { soffice: e.soffice, fondo: 0.4 * e.forza, vn: 7 * e.forza, giu: 0.05, fermo: 0.05 }, S.d.attrezzo === 'tavola')
    else if (e.tipo === 'rialzo') avviso('Di nuovo in piedi', 'info', 1100)
    else if (e.tipo === 'stacco') suono.stacco(S.d)
    else if (e.tipo === 'tuffo') { if ((S.tuffi = (S.tuffi ?? 0) + 1) < 4) avviso('Avanti: di testa · Indietro: frena', 'info', 2200) } // le prime volte si dice come: src/tuffo.js
    else if (e.tipo === 'atterra' && e.durata > (S.leva ? 1 : 0.35)) { if (S.fatta > S.tempo - 0.3) continue; if (S.lezione.tipo === 'gara') { S.punti += Math.round(e.durata * 200); S.voli++ } avviso(`Volo ${e.durata.toFixed(1).replace('.', ',')} s`, 'info', 1400) }
    else if (e.tipo === 'morbido') { if (S.lezione.tipo === 'gara') S.punti += 100; if (S.leva) continue; suono.bene(); avviso('Atterraggio perfetto!', 'bene', 1400) }
    else if (e.tipo === 'urto') { suono.correggi(); avviso('Attento agli ostacoli', 'occhio', 1500) }
    else if (e.tipo === 'duro') { S.combo = 1; suono.correggi(); avviso('Ammortizza con le ginocchia', 'occhio', 2000); voce.di('Atterra piegando le ginocchia') }
  }
}

const comboTasti = new Combo({ dove: $('sci'), tipo: () => comandi.tipo, spento: () => !S || !!S.passi || S.demo || !!S.giro?.salita })
const trick = new Trick({ combo: comboTasti, carta: Object.assign(document.createElement('div'), { id: 'trickCarta' }), targhetta: Object.assign(document.createElement('div'), { id: 'trickOra' }) })
$('sci').append(trick.carta, trick.targhetta); trick.segno = (k) => comandi.segno(k); comandi.combo = comboTasti
comandi.armato = () => { const az = S?.R?.extra.azione; return !!(az?.armi.arma || az?.granate.ho) }; comandi.oggetto = () => !!S?.R?.extra.giochi?.cubi.ho; comandi.fuoco = () => S?.R?.extra.azione?.armi.fuoco ?? null; comandi.aggancio = () => S?.R?.extra.azione?.armi.aiutoK ?? 0
// Un attimo prima di toccare: è il momento di piegare le ginocchia.
const piegaOra = Object.assign(document.createElement('div'), { id: 'piegaOra', textContent: 'PIEGA!' }); $('sci').append(piegaOra)
function atterraggio() {
  if (S.leva) return // con le levette le gambe ammortizzano da sole
  const d = S.d, alto = d.aria > 0.3 && d.vy < 0 && d.terreno ? d.y - d.terreno(d.x, d.s) : 9
  const su = !d.caduta && (alto < 1.1 || d.daAtterrare > 0)
  if (su && !piegaOra.classList.contains('su')) suono.nota(990, 0.12, 0, 0.14)
  piegaOra.classList.toggle('su', su)
}
/** Il prossimo salto grande della pista, se ci stai andando: metri al ciglio. */
const saltoDavanti = (P, d) => { const j = P.salti.find((q) => q.h >= 1 && q.s - d.s > -6 && Math.abs(q.l - d.x) < 7); return j ? j.s - d.s : null }
function salti(dt) {
  if (S.giro?.salita || !(S.giro || S.lezione.tipo === 'gara')) return
  const avanti = S.giro ? S.R.extra.sorprese.davanti(S.d.x, S.d.z, S.d.rotta) : saltoDavanti(S.lezione.gara, S.d)
  const e = trick.passo(dt, S.d, S.m, avanti, S.demo)
  if (e?.tipo === 'tasto') { if (e.giusto) { suono.nota([659, 784, 988, 1175, 1319][e.i - 1] ?? 1319, 0.11, 0, 0.13); if (e.fine) suono.nota(1568, 0.2, 0.09, 0.12); comandi.tremito.colpo(0.12, 0.55, 45) } else { suono.nota(147, 0.24, 0, 0.2); comandi.tremito.colpo(0.75, 0.4, 170) } }
  else if (e?.tipo === 'annuncio') { suono.nota(784, 0.1); suono.nota(1175, 0.18, 0.1, 0.14); if (!e.zitto) voce.di(`${e.t.nome}! ${e.t.come}`, { forza: false, ritmo: 1.2, ciglio: avanti / S.d.v }) }
  else if (e?.tipo === 'fatto') { S.fatta = S.tempo; if (S.lezione.tipo === 'gara') S.punti += 500 * S.combo; suono.bene(); if (S.giro) { azioni.moneta(e.premio ?? 5); for (const id of e.tutti ?? [e.t.id]) fatto('trick', id) } avviso(S.giro ? `${e.t.nome}! +${e.premio ?? 5}` : `${e.t.nome}! +500`, 'trick', 1800); voce.di(e.perfetto ? 'Perfetto!' : e.doppio ? 'Doppio!' : 'Trick!') }
}
const scatola = Object.assign(document.createElement('div'), { id: 'garaBox' }); $('sci').append(scatola)
const caselle = ['nome', 'crono', 'dato', 'dato'].map((c) => Object.assign(document.createElement('span'), { className: c })); scatola.append(...caselle)
// Gara o percorso in corso: { nome, crono, dati: [porte, distacco o metri], bene }. bene: sei davanti (true), dietro (false) o non si sa.
const riquadro = { classList: scatola.classList, mostra({ nome, crono, dati, bene = null }) {
  const v = [nome, `${crono.toFixed(1).replace('.', ',')} s`, ...dati]; caselle.forEach((q, i) => { const t = v[i] ?? ''; if (q.textContent !== t) q.textContent = t })
  const c = bene === null ? 'dato' : bene ? 'dato davanti' : 'dato dietro'; if (caselle[3].className !== c) caselle[3].className = c
} }
const contaMonete = () => { $('monete').textContent = io.monete ?? 0 }
/** Il negozio di sci in paese (negozio.js): gli stessi capi e prezzi dell'armadio, pagati sul posto. */
const negozio = { monete: () => io.monete ?? 0, capi: (f) => pro.capi(f), prendi(f, id) { const e = pro.prendi(f, id); if (e === 'comprato' || e === 'addosso') { vestiti(f); contaMonete(); if (S?.giro) S.d.carattere = mioCarattere(S.d.attrezzo); if (e === 'comprato') festa() } return e } }
const azioni = { negozio, sposta: (x, z, r) => { S.giro.vai(x, z, r); scena.salta = true; scena.trAp?.azzera?.(); scena.ap?.prepara?.(x, z) }, mano: (i) => scena.tu.punti.manine && scena.tu.gruppo.localToWorld(scena.tu.punti.manine[i].clone()), corpo: () => scena.tu, moneta: (n) => { io.monete = (io.monete ?? 0) + n; contaMonete(); memoria.scrivi(io) }, avviso, voce, suono, riquadro, record: io.record, salva, stelle: (v) => { io.stelle = v; coda.push(...pro.controlla()); contaMonete(); salva() }, fatto, sangue: () => io.sangue !== false, ombra: inCorsa, ancora: (g) => { S.ancora = { g, t: 9 } } }
/** Chi scende con te in gara: il tuo record, chiaro come il ghiaccio, o un rivale del colore della medaglia che porta. */
const GHIACCIO = { giacca: 0xbfe4ff, spalle: 0xf4fbff, pantaloni: 0x9ccdf0, filo: 0xffffff }, METALLO = [0, 0xc77436, 0xc3ccd8, 0xf2b711]
function inCorsa(rif) {
  if (!rif) return ombra?.esci()
  S.ancora = null; ombra ??= new Ombra(scena, posaIdeale); if (S.demo) return
  ombra.entra(rif, rif.mio ? GHIACCIO : { giacca: METALLO[rif.medaglia], spalle: 0xf4f7fb, pantaloni: 0x1c222b, filo: METALLO[rif.medaglia] })
}
/** Di nuovo al cancelletto della stessa gara. */
function rifai() {
  const g = S.R.extra.gare, q = S.ancora?.g ?? g.attiva?.g; if (!q) return
  S.ancora = null; turno.svuota(); allaPartenza(q); if (S.fase === 'pausa') riprendi()
}
function allaPartenza(g) { const G = S.R.extra.gare, P = G.posto(g, -3); ombra?.esci(); S.R.extra.giochi.percorsi.lascia(); S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); G.allinea(g); S.d.trattieni = true; scena.salta = true; scena.trAp.azzera(); scena.ap.prepara(P.x, P.z) }
$('ricomincia').onclick = () => rifai()

/** I primi passi: la carta con la figurina, un gesto per volta. */
const compito = $('compito')
function impara(dt) {
  S.fianco?.tara(S.passi.lista[S.passi.i]?.id, S.m); const e = S.passi.passo(dt, S.m, S.d); if (!e) return
  if (e.tipo === 'nuovo') { compito.innerHTML = `${e.p.id === 'freccia' ? ico('freccia') : e.p.disegno?.() ?? figura(e.p)}<b>${e.p.nome}</b><span class="punti">${'<i></i>'.repeat(S.passi.lista.length)}</span>`; for (let i = 0; i < e.i; i++) compito.lastChild.children[i].className = 'ok'; compito.className = 'su'; voce.di(e.p.voce) }
  else if (e.tipo === 'riuscito') { compito.classList.add('ok'); compito.lastChild.children[e.i].className = 'ok'; suono.bene() }
  else if (e.tipo === 'fine') { compito.className = ''; const n = S.passi.riusciti; S.passi = null; io.pratico = true; azioni.moneta(n * 5); S.R.extra.gare.tregua = 0; avviso(`Pronto! +${n * 5}`, 'bene', 1800); voce.di('Sei pronto. La montagna è tua'); festa() }
}

/** Dove andare: la sfida di oggi, poi il traguardo più vicino. La guida trova la strada. */
function scegliMeta() {
  if (affamato(S)) return // a corto di fiato la freccia porta al rifugio
  if (S.R.extra.vivi.meta(S.R.extra.guida)) return // chi ti cerca viene prima
  const s = pro.sfida(), t = pro.prossimi().find((q) => q.dove), G = S.R.extra.guida, corsa = G.corsa
  let dove = !s.fatta && !(t && pro.grado === 0) ? s.dove : t?.dove ?? 'pista'
  if (G.campo && !G.strada && !corsa) S.altrove = 20 // da qui non ci si arriva: intanto una pista che c'è
  if ((S.altrove = (S.altrove ?? 0) - 1) > 0) dove = 'pista'
  if (corsa) { const [x, z] = corsa.punti.at(-1); G.cerca(`giu:${corsa.nome}`, [{ x, z, y: scena.ap.grezza(x, z), nome: corsa.nome.replace(/^Collegamento /, ''), figura: 'sci' }]); return }
  const p = pro.p; G.cerca(`${dove}:${Object.keys(p.piste).length}:${Object.values(p.gare).join('')}:${Object.keys(p.vie).length}:${io.stelle?.length ?? 0}`, mete(dove, { extra: S.R.extra, mondo: scena.ap, piste: G.piste, pro: p, stelle: io.stelle }))
}
const ritmo = new Ritmo(), opzioni = new Impostazioni({ inPista: () => !!S, io, salva, suono, voce, comandi, ritmo, fps, prova, scena: () => scena, sangue: (si) => racines?.then((R) => R.extra.azione.sanguina(si)).catch(() => {}), camera: () => { if (S && !S.demo && posa.flusso) { posa.spegni(); posa.accendi(io.lato).then(() => posa.prepara()).catch((e) => intoppo(e, S.lezione)) } } })
opzioni.applica()
// Un segno mentre si entra: se alla prossima apertura c'è ancora, la pagina era caduta (lo legge index.html)
function segno(si) { try { si === true ? localStorage.setItem('spigolo-entrava', '1') : localStorage.removeItem('spigolo-entrava') } catch {} }
addEventListener('pagehide', segno)
let prima = 0, lento = 1, sipario = 0, apriSipario = null, scheda = null
function ciclo(t) {
  requestAnimationFrame(ciclo)
  if (scheda?.persa) return scheda.tasto() // non si disegna più niente: il gioco sta fermo dietro al messaggio
  if (scena) ritmo.saldo = !!scena.regola.prova || document.body.dataset.schermo !== 'sci' || !scena.guardia.libera || !!sipario // il passo del telefono si decide solo mentre si gioca davvero
  if (!ritmo.tocca(t, !!scena && !scena.macchina.telefono && !posa.attiva, scena?.crono.ms, !!scena && scena.macchina.telefono && !posa.attiva)) return
  if (sipario) { // prima la scheda grafica si prepara a gioco fermo, poi il gioco parte e dopo qualche fotogramma si apre
    const via = document.body.dataset.schermo !== 'sci', banco = !apriSipario || !S?.giro || preparaVivi(S, azioni, scena, io) /* il banco del primo rifugio nasceva davanti agli occhi */, pronta = banco && scena?.guardia.libera 
    if (!via && scena && !scena.macchina.telefono && scena.guardia.trattiene(scena.ap?.matNeve, t - prima) && sipario === 1) sipario = 2 // il conto è finito ma mancano la neve o chi scia: si aspettano loro, non tutto il resto
    if (apriSipario && (via || !--sipario || (sipario < 236 && pronta))) { apriSipario(); apriSipario = null; sipario = 90 } else if (!apriSipario && (via || !--sipario || (sipario < 84 && pronta && !scena.ap?.persone?.aspettaCorpi(t)))) { sipario = 0; document.body.classList.remove('sipario'); setTimeout(segno, 20000) }
  }
  fps.passo(t); turno.passo(performance.now(), occupato())
  const vero = limita((t - prima) / 1000, 0.001, 0.1); lento += ((S?.leva && S.fase === 'scia' ? trick.lento : 1) - lento) * (1 - Math.exp(-vero / 0.07)); const dt = vero * (S?.giro ? Math.min(lento, S.R.extra.azione.tempo) : lento); prima = t // mirando il tempo va un po' più piano
  if (!scena) return
  scena.regola.bersaglio = ritmo.metro(scena.macchina.telefono, posa.attiva); scena.regola.telefono = scena.macchina.telefono; scena.regola.tetto = scena.macchina.telefono && ritmo.tirato // chi vuole 30 fotogrammi non deve vedersi abbassare la grafica
  const s = document.body.dataset.schermo; comandi.passo(dt, vero)
  if (s === 'impostazioni' && S) return scena.disegna(dt) // gioco fermo, ma quello che cambi si vede
  sospendi(!!S && S.lezione.tipo !== 'libero')
  if (s === 'prepara') { scena.regola.corpoLibero(posa.ms); return } // qui si vede solo la fotocamera: la grafica 3D riposa, e si misura quanto ci mette il riconoscimento da solo
  if (s === 'carica') return // dietro al caricamento non si vede: tutto il fiato a chi prepara
  scena.corpoMs = S && !S.demo && posa.attiva ? posa.ms : 0
  if (S?.fase === 'scia') {
    S.tempo += dt; S.passato = dt
    if (S.demo) { S.m = S.pilota(S.d, S.tempo, dt); S.m.t = performance.now(); if (!S.giro?.mezzo) S.maestro?.passo(S.m, S.d.spigolo, dt) } else if (S.leva) { S.m = comandi.leggi(S.giro.salita ? null : S.d, dt); S.ultimaPosa = performance.now() } else if (performance.now() - S.ultimaPosa > (performance.now() - (S.ultimaVista ?? 0) > 700 ? 5000 : 1800)) pausa('Torna davanti: riparto da solo', true) // se è il telefono a rallentare, non è colpa tua: si aspetta di più
    if (S.leva) S.fluida = S.m; else if (S.m) { const ora = performance.now(); S.fluida = morbida(S.fluida, (!S.demo && (S.fianco ? S.fianco.adesso(ora, S.d) : S.corpo.adesso(ora, S.lezione.tipo === 'profilo'))) || S.m, quanto(dt)); if (!S.demo) prova.disegnato(ora - S.m.t, dt) }
    if (S.d) {
      if (S.giro) { const cambio = S.giro.passo(S.fluida, dt); if (cambio) risalita(cambio); if (!S.giro.salita) { const m = S.d.v * dt / 1000; S.km += m; if ((S.kmOra = (S.kmOra ?? 0) + m) > 0.1) { fatto('km', S.kmOra); S.kmOra = 0 } if (!S.demo) aiuto.passo(dt, S.d); accompagna(dt) } racconta(dt) } else S.d.passo(S.fluida, dt)
      if (S.giro) S.R.extra.inGiro.passo(S, dt) // a piedi: src/in-giro.js
      if (S.giro) vivi(S, dt, azioni, scena, io) // fiato, rifugi, zaino, notte: src/sopravvivi.js
      voce.intorno(S, scena.c, dt)
      if (!S.giro?.salita) incontri(S, dt, azioni); else { S.R?.extra.azione.salita(S, dt, azioni); dallAlto(S, dt) }
      if (S?.giro) sballa(S, dt, azioni, scena, io) // UNITO: diario claude-sballo
      if (!S) return
      salti(dt); atterraggio(); if (S.giro) festeggia()
      if ((S.d.rischio ?? 0) > 0.45 && S.tempo > S.instabile && !(S.fatta > S.tempo - 1.6)) { S.instabile = S.tempo + 3; avviso('Attento!', 'occhio', 1100); suono.correggi() }
      const fermo = !!(S.giro?.salita || S.giro?.mezzo); if (S.giro?.salita?.tocca) { suono.rulliera(S.giro.salita.tocca); S.giro.salita.tocca = 0 } suono.scia(fermo ? 0 : S.d.v, S.d.aria || fermo ? 0 : S.d.spigolo, S.d.aria || fermo ? 0 : S.d.sbando, fermo ? null : S.d); if (!S.giro?.mezzo) ansima(suono, S.d, dt); eventi(); if (S.lezione.tipo !== 'gara' && !S.giro) chiama()
      scrivi('pendenza', Math.round(S.d.gradi))
      if (S.fluida) metti('piega', Math.round((S.fluida.piegaS + S.fluida.piegaD) / 2), (g) => { $('piegaN').textContent = g; $('piegaI').style.transform = `scaleY(${limita(g, 0, 100) / 100})`; $('piegaBox').classList.toggle('uovo', g > 82) })
      if (S.lezione.tipo === 'gara') { gioca(); if (S.fase !== 'scia') return }
      metti('vel', S.giro?.salita ? 0 : Math.round(S.d.v * 3.6), (kmh) => { $('vel').textContent = kmh; $('tachimetro').style.setProperty('--v', Math.min(1, kmh / 90)) })
      const spigolo = Math.round(S.d.spigolo)
      metti('peso', Math.round((S.fluida?.caricoD ?? 0.5) * 50) / 50, (c) => { $('pesoI').style.transform = `translateX(${(c - 0.5) * 84}%)`; const q = $('peso'); q.children[0].classList.toggle('on', c < 0.4); q.children[2].classList.toggle('on', c > 0.6) })
      metti('spigolo', spigolo, (a) => { $('spigoloN').textContent = Math.abs(a); $('spigoloI').style.setProperty('--a', `${limita(a, -60, 60)}deg`) })
      metti('pesoDove', spigolo > 0 ? '6%' : '60%', (x) => { $('pesoE').style.left = x })
      metti('pesoQuanto', Math.round(limita((Math.abs(spigolo) - 12) / 12, 0, 1) * 10) / 10, (o) => { $('pesoE').style.opacity = o })
    }
    scrivi('tempo', orologio(S.lezione.tipo === 'gara' || S.giro ? S.tempo : Math.max(0, S.durata - S.tempo)))
    if (S.tempo >= S.durata) { termina(); return }
  }
  tornaPista(S, dt, comandi, scena)
  cinema.passo(dt, S?.fase === 'scia' ? inOnda(S, dentro()) : null, scena)
  if (scena) scena.bella = S?.fase === 'scia' && !!((cinema.nome && cinema.nome !== 'valanga') || S.R?.extra?.vivi?.H?.dialogo || dentro()?.locanda?.attiva) // nelle scene la grafica sale: Regolatore.inScena
  const inPausa = S?.fase === 'pausa', mostra = inPausa && gesto.attivo && (!gesto.fermo || accanto.matches); gesto.passo(vero, inPausa) // in pausa il mondo sta fermo, il gesto no
  if (s === 'mio' || s === 'scelta') scena.passo(dt, posaIdeale(0)); else if (!inPausa || mostra) scena.passo(inPausa ? 0.0005 : dt, S?.fluida ? (S.lezione.tipo === 'profilo' ? posaProfilo(S.fluida) : S.R?.extra?.vivi?.inPiedi(posaDa(S.fluida), inPausa ? 0.0005 : dt) ?? posaDa(S.fluida)) : posaIdeale(0))
}

/** Nel mondo aperto: i primi passi, il fantasma, e una mano se ti sei perso. */
function accompagna(dt) {
  const X = S.R.extra, d = S.d, G = X.gare
  if (S.passi) impara(dt)
  if (G.attiva) ombra?.passo(G.attiva.t, d)
  if (S.ancora && (S.ancora.t -= dt) <= 0) S.ancora = null
}
/** In seggiovia si guarda a che punto sei. */
/** Seggiovia: si sale da soli, si riparte in cima. */
function risalita(cambio) {
  const i = S.giro.salita?.imp ?? S.giro.arrivato
  if (cambio === 'sali') { S.risalite++; S.ancora = null; S.R.extra.gare.lascia(); S.R.extra.segnali.nascondi(); ombra?.esci(); fatto('risalita'); document.body.classList.add('seggiovia'); avviso(`${i.tipo === 'cabinovia' ? 'Cabinovia' : 'Seggiovia'} ${i.nome}`, 'info', 2600); voce.di('Si sale'); return }
  document.body.classList.remove('seggiovia'); avviso(`In cima: ${i.nome}`, 'info', 2200)
}
$('salta').onclick = () => { if (S?.giro?.salita) saltaSalita(S.giro.salita) }

/** Nome della pista, quota e cartina: cinque volte al secondo bastano. */
function racconta(dt) {
  if ((S.ogni -= dt) > 0) return
  S.ogni = 0.2; tasca(0.2); if (S.leva) pulisci(S, comandi.el)
  const sal = S.giro.salita, p = !sal && S.giro.pista(), t = $('nomePista'), M = scena.ap
  const x = sal ? M.puntoFune(sal.imp, sal.s) : [S.d.x, S.d.z], quota = Math.round((sal ? M.quotaFune(sal.imp, sal.s) : M.altezza(S.d.x, S.d.z)) + M.M.h0)
  const qui = t.lastElementChild; metti('tinta', p ? '#' + TINTA[p.c].toString(16).padStart(6, '0') : 'transparent', (c) => { qui.firstChild.style.background = c })
  metti('dove', `${sal ? sal.imp.nome : p ? [p.r, p.n || 'Pista'].filter(Boolean).join(' ') : 'Fuori pista'} · ${quota} m`, (v) => { qui.lastChild.textContent = v })
  S.R.mappa.piccola($('minimappa'), x[0], x[1], sal ? Math.atan2(sal.imp.ux, -sal.imp.uz) : S.d.rotta); S.R.extra.azione.mappa($('minimappa'), S.R.mappa, x[0], x[1]); S.R.extra.inGiro.mappa($('minimappa'), S.R.mappa, x[0], x[1])
  if (S.demo || sal || S.passi?.i < 5) return metti('meta', '', () => t.classList.remove('meta-su'))
  // la meta: una freccia, un nome, i metri
  const G = S.R.extra.guida, finita = G.guarda(S.d); G.spento = !!(S.R.extra.gare.griglia || S.R.extra.giochi.percorsi.attiva || S.R.extra.vivi.H.dialogo)
  if (finita) { fatto('pista', finita); coda.unshift({ tipo: 'pista', nome: finita.nome.replace(/^Collegamento /, ''), figura: 'sci', stelle: finita.stelle }) }
  if ((S.meta -= 0.2) <= 0) { S.meta = 1; scegliMeta() }
  const V = G.strada, imp = V?.imp, nome = V && (imp ? imp.nome : V.meta.nome), giro = V && G.verso(S.d)
  metti('meta', nome ?? '', (n) => { t.classList.toggle('meta-su', !!n); $('metaNome').textContent = n; if (n) $('metaIco').setAttribute('href', `#i-${imp ? 'impianto' : V.meta.figura}`) })
  if (!V) return
  metti('metaM', `${V.lunga > 995 ? (V.lunga / 1000).toFixed(1).replace('.', ',') + ' k' : Math.max(10, Math.round(V.lunga / 10) * 10) + ' '}m`, (m) => { $('metaM').textContent = m }); metti('metaG', Math.round(giro * 57.3 / 5) * 5, (g) => { $('metaF').style.rotate = `${g}deg` })
  const c = $('minimappa').getContext('2d'), L = 240, [a, b] = S.R.mappa.P(x), k = L / 160
  c.strokeStyle = '#ffc62b'; c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; c.setLineDash([1, 13]); c.beginPath(); c.moveTo(L / 2, L / 2); for (const q of V.punti) { const [u, v] = S.R.mappa.P(q); c.lineTo(L / 2 + (u - a) * k, L / 2 + (v - b) * k) } c.stroke(); c.setLineDash([])
}

/** Il telefono: src/telefono-vista.js. Qui c'è solo quello che gli serve sapere del gioco, e i posti dove si può andare. */
const arriva = () => { document.body.classList.remove('seggiovia'); scena.salta = true; scena.trAp.azzera(); scena.ap.prepara(S.d.x, S.d.z); riprendi() }
const dovePista = () => { const s = S.giro.salita, p = !s && S.giro.pista(); return s ? s.imp.nome : p ? [p.r, p.n || 'Pista'].filter(Boolean).join(' ') : 'Fuori pista' }
function posti() {
  const X = S.R.extra, M = scena.ap, H = X.vivi.H, T = io.trama, gare = X.gare, parco = X.sorprese.parco[0], decimo = (t) => t.toFixed(1).replace('.', ','), ora = H.storia.ora, chilometri = (m) => (m > 995 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${Math.round(m / 10) * 10} m`)
  const molla = () => { gare.lascia?.(); X.giochi.percorsi.lascia?.() }, segui = (g) => { H.storia.scelto = g.chiave; H.storia.no.delete(g.chiave); X.vivi.basta = null; S.meta = 0 }
  return {
    storia: ora ? [{ id: 'ora', nome: ora.M.titolo, sotto: 'La stai facendo adesso', figura: ora.M.figura, verbo: 'Lascia la missione', vai: () => { H.storia.lascia(); arriva() } }] : [...H.storia.datori].sort((a, q) => (q.storia ? 1 : 0) - (a.storia ? 1 : 0)).map((g) => { const n = T.fatte[g.M.id]; return { id: g.chiave, missione: g.M.id, chi: g.C.chi, storia: !!g.storia, nome: g.M.titolo, figura: g.M.figura, p: [g.x, g.z], sotto: `${pulisciNome(g.C.chi.nome)}${n ? ` · ${'★'.repeat(n)}` : T.ora?.id === g.M.id ? ' · da riprendere' : ''}`, vai: () => { molla(); segui(g); S.giro.vai(g.x - g.tx * 26, g.z - g.tz * 26, Math.atan2(g.tx, -g.tz)); arriva() }, segui: () => segui(g) } }),
    impianti: M.impianti.map((i) => { const da = Math.round(M.grezza(...i.valle) + M.M.h0), a = Math.round(M.grezza(...i.monte) + M.M.h0); return { id: `i:${i.nome}`, nome: i.nome, figura: 'via', disegno: ico('impianto'), p: i.monte, sotto: `Arrivo a ${a} m`, salita: `da ${da} a ${a} m · ${chilometri(i.L)}`, vai: () => { S.giro.parti(i); io.partenza = i.nome; memoria.scrivi(io); arriva() } } }),
    segreti: X.giochi.mete().map((q) => { const meglio = io.record[`segreto:${q.id}`]; return { id: `s:${q.id}`, nome: q.nome, disegno: ico('stella'), p: q.vai, sotto: meglio ? `★ ${decimo(meglio)} s` : chilometri(q.lunga), vai: () => { molla(); S.giro.vai(...q.vai); arriva() } } }),
    gare: [...(parco ? [{ id: 'parco', nome: 'Snowpark', disegno: ico('salto'), p: [parco.x, parco.z], sotto: '5 salti', vai: () => { gare.lascia(); S.giro.vai(parco.x - parco.tx * 24, parco.z - parco.tz * 24, Math.atan2(parco.tx, -parco.tz)); arriva() } }] : []),
      ...gare.lista.map((g) => { const meglio = io.record[`aperta:${g.nome}`], m = pro.p.gare[g.nome] ?? 0, [oro, argento] = gare.soglie(g), P = gare.posto(g, 0); return { id: `g:${g.nome}`, nome: g.nome.replace(/^Collegamento /, ''), disegno: ico(m ? 'coppa' : 'gara'), p: [P.x, P.z], sotto: `${meglio ? `Il tuo ${decimo(meglio)} s · ` : ''}${m >= 3 ? 'Oro preso' : `${m === 2 ? 'Oro' : 'Argento'} ${decimo(m === 2 ? oro : argento)} s`}`, vai: () => { allaPartenza(g); arriva() } } })],
  }
}
/** Quello che stai facendo e la sfida di oggi, detti uguali sul telefono e in pausa: src/obiettivi.js. */
function adesso() {
  const o = S.R?.extra.vivi.H.storia.ora, V = !S.giro?.salita && S.R?.extra.guida.strada
  return obiettivi({ ora: o && { titolo: o.M.titolo, compito: o.t?.compito?.() }, meta: V && { nome: V.imp ? V.imp.nome : V.meta.nome, figura: V.imp ? 'impianto' : V.meta.figura, lunga: V.lunga }, sfida: pro.sfida(), disegna: figuraScelta })
}
/** La via da seguire, a puntini d'oro: la stessa sulla mappa piccola e sul telefono. P porta dal mondo alla tela. */
function puntini(c, P, spessa) { const V = !S.giro.salita && S.R.extra.guida.strada; if (!V) return; c.save(); c.lineCap = c.lineJoin = 'round'; for (const [col, l] of [['#0f151f', spessa * 1.5], ['#ffc531', spessa]]) { c.strokeStyle = col; c.lineWidth = l; c.setLineDash([0.1, spessa * 1.9]); c.beginPath(); c.moveTo(...P([S.d.x, S.d.z])); for (const q of V.punti) c.lineTo(...P(q)); c.stroke() } c.restore() }
const pulisciNome = (n) => n.replace(/^(Maresciallo|Rag\.) /, '')
const telefono = new SchermoTelefono({ io, dove: $('telefono'), gioco: {
  posti, missioni: MISSIONI, avviso, suono, salva, riprendi: () => riprendi(), sfida: () => pro.sfida(), dove: dovePista,
  pausa() { S.fase = 'scia'; telefono.chiudi(); gesto.riponi(); document.body.classList.remove('cartina'); pausa('', false, 'pausa') },
  storia() { const H = S.R.extra.vivi.H, cerca = {}; if (!H.storia.ora) for (const g of H.storia.datori) if (!cerca[g.C.chi.id] && !(g.storia && io.trama.fatte[g.M.id])) cerca[g.C.chi.id] = { id: g.chiave, titolo: g.M.titolo }; return { ...io.trama, cerca } },
  ricorda: (id, n) => S?.R?.extra.vivi.H.incontri.ricorda(id, n, ''),
  obiettivi: adesso,
  /** La mappa della prima schermata: a fuoco quanto lo schermo, ma chi ci disegna sopra crede di avere 480 punti. */
  piccola: (t) => {
    const L = t.width, c = t.getContext('2d'), M = S.R.mappa, [a, b] = M.P([S.d.x, S.d.z]); c.setTransform(L / 480, 0, 0, L / 480, 0, 0)
    M.piccola({ width: 480, height: 480, nitida: L / 480, getContext: () => c }, S.d.x, S.d.z, S.d.rotta); puntini(c, (q) => { const [u, v] = M.P(q); return [240 + (u - a) * 3, 240 + (v - b) * 3] }, 9); M.freccia(c, 240, 240, S.d.rotta, 32); c.setTransform(1, 0, 0, 1, 0, 0)
  },
  grande: (t, scelto) => { const M = S.R.mappa; M.via = (c, k) => puntini(c, M.schermo, 5 * k); M.scelto = scelto?.p ? scelto : null; M.grande(t, S.d.x, S.d.z, S.d.rotta); S.R.extra.inGiro.cartina(t, S.R.mappa, S.d.x, S.d.z); return S.R.mappa.schermo },
  inquadra: (f, q) => f(scena, S.d, q),
} })
vivo.su('foto', ({ tela, nome }) => telefono.tieni(tela, nome))
/** Il braccio che lo tira fuori e lo rimette via: src/gesto-telefono.js. Non in seggiovia, alla guida, in volo, mentre si cade, si mira, si mangia o si è già in una scena. */
const gesto = new GestoTelefono(), accanto = matchMedia('(orientation: landscape) and (min-height: 521px)') // sul computer il telefono sta di lato e Bomba si vede: lui resta vivo
function puoGesto() { const d = S.d, G = S.giro; return !!(G && d && !G.salita && !G.mezzo && !G.stacco && !d.caduta && !d.trick && !d.aria && !d.scena && !(S.R.extra.azione.armi.kk > 0) && !dentro()?.zaino?.ora && scena.tu.dita?.pronte) && !matchMedia('(prefers-reduced-motion: reduce)').matches }
/** Ogni quinto di secondo, mentre si gioca: quanto prende, quanto è freddo, chi scrive. */
function tasca(dt) {
  const M = scena.ap, sal = S.giro.salita, [x, z] = sal ? M.puntoFune(sal.imp, sal.s) : [S.d.x, S.d.z], h = M.grezza(x, z), C = M.cielo, H = S.R.extra.vivi.H; if (S.demo || S.passi) return
  let stazione = 1e9; for (const i of M.impianti) stazione = Math.min(stazione, Math.hypot(x - i.valle[0], z - i.valle[1]), Math.hypot(x - i.monte[0], z - i.monte[1]))
  telefono.T.passo(dt, { stazione, bosco: sal ? 0 : M.bosco(x, z, h, S.d.dove?.margine ?? 0), alto: !!sal, caldo: !!dentro()?.locanda?.attiva, quota: Math.round((h + M.M.h0) / 10) * 10, h: C.h, meteo: C.nome, vento: C.T.vento, occupato: !!(H.dialogo || S.R.extra.vivi.regia.radio || H.storia.ora || S.R.extra.gare.attiva || S.d.caduta || occupato() || S.tempo < 14), x: { ...io.trama, apre: (id) => H.storia.datori.some((g) => g.M.id === id) } }); telefono.segna()
}
$('minimappa').onclick = () => {
  if (S?.fase !== 'scia' || !S.giro || telefono.fuori) return
  S.fase = 'pausa'; S.auto = false; suono.ferma(); document.body.classList.add('cartina'); vivo.manda('telefono', { fuori: true }); const g = puoGesto(); document.body.classList.toggle('tirafuori', g); if (g) { scena.gesto = gesto; gesto.tira() } telefono.apri()
}
$('opzMio').onclick = () => { if (S?.fase === 'pausa') mio(() => { schermo('sci'); if (S.giro) scena.libero(scena.ap, S.giro); scena.salta = true }) }

/** Il maestro chiama le prime curve, finché il ritmo è tuo. */
function chiama() {
  const L = S.lezione, d = S.d
  if (L.frena && !S.demo) { // «Frena» e «Vai», a turno: conta quante volte ti fermi davvero
    const F = S.frena; F.t -= S.passato
    if (F.giu && (d.v < 1.2 || F.t <= 0)) { if (d.v < 1.2) { F.ok++; suono.bene(); avviso('Fermo! Perfetto', 'bene', 1500) } F.giu = false; F.t = 6.5; setTimeout(() => { if (S?.frena === F) voce.di('Vai', { forza: false }) }, 900) }
    else if (!F.giu && F.t <= 0) { F.giu = true; F.t = 6; F.n++; avviso('Frena!', 'occhio', 1800); voce.di('Frena') }
    return
  }
  if (L.molla) { const alto = Math.sin((d.s + d.v * 0.55) * 0.2992) > 0 ? 1 : -1; if (alto !== S.lato && S.girate < 8) { S.lato = alto; S.girate++; if (S.tempo > 3 && S.maestro.tempo - S.maestro.ultimaVoce > 1.6) voce.di(alto > 0 ? 'Giù' : 'Su') } return }
  if (!L.pista?.a || S.demo) return
  const k = d.s + d.v * 0.9, curv = d.linea(k + 3) + d.linea(k - 3) - 2 * d.linea(k), l = Math.abs(curv) > 0.05 ? Math.sign(curv) : S.lato
  if (l !== S.lato) { S.lato = l; if (S.girate++ < 7 && S.maestro.tempo - S.maestro.ultimaVoce > 1.8) voce.di(l > 0 ? 'Destra' : 'Sinistra') }
}

// ───────── Riepilogo
function correlazione(v) { const n = v.length; if (n < 60) return null; const a = v.reduce((q, [x]) => q + x, 0) / n, b = v.reduce((q, [, y]) => q + y, 0) / n; let ab = 0, aa = 0, bb = 0; for (const [x, y] of v) { ab += (x - a) * (y - b); aa += (x - a) ** 2; bb += (y - b) ** 2 } return Math.sqrt(aa / n) < 4 ? 0 : ab / Math.sqrt(aa * bb || 1) }

/** Fine della sciata con le levette o con la tavola: i numeri della giornata, e per chi usa il corpo la cosa da migliorare. */
function finaleLibero(s, tessera) {
  const E = $('esito'), r = s.fianco && s.maestro.riepilogo(), D = r?.difetti[0], d = D && DIFETTI_TAVOLA[D.id]
  E.innerHTML = `<div class="voto1"><h2>Che giornata!</h2></div><div class="tessere">${tessera(s.d.attrezzo === 'tavola' ? 'tavola' : 'sci', s.km.toFixed(1).replace('.', ','), 'km')}${tessera('velocita', Math.round(s.d.max * 3.6), 'km/h')}${tessera('impianto', s.risalite, 'Risalite')}${tessera('tempo', orologio(s.tempo), 'Tempo')}${tessera('moneta', io.monete ?? 0, 'Monete')}${tessera('stella', Object.keys(io.pro?.trick ?? {}).length, 'Trick')}</div>${d ? `<div class="primo"><small>Il tuo punto di oggi</small><h3>${d.titolo}</h3><p class="voce">${d.voce()}</p><details><summary>Come si fa</summary><p>${d.come}</p><dl><dt>Perché</dt><dd>${d.perche}</dd><dt>A casa</dt><dd>${d.esercizio}</dd><dt>Sulla neve</dt><dd>${d.neve}</dd></dl></details></div>` : ''}`
  comandi.accendi(false); scena.libera = null; pro.controlla(); memoria.scrivi(io); scena.vaiCasa(); $('avanti').textContent = 'Scia ancora'; $('avanti').onclick = () => avvia(s.lezione); $('rifai').style.display = 'none'; schermo('fine'); E.scrollTop = 0
}

/** Il punteggio sale fino al suo valore. */
function sali(el) {
  const fino = +el.textContent; if (fermaImmagine.matches || !fino) return
  const t0 = performance.now(), passo = (t) => { const k = Math.min(1, Math.max(0, t - t0) / 900); el.textContent = Math.round(fino * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(passo) }
  el.textContent = 0; requestAnimationFrame(passo)
}

function termina() {
  const s = S; s.fase = 'fine'; ombra?.esci(); s.R?.extra.gare.lascia(); compito.className = ''; posa.spegni(); suono.ferma(); document.body.classList.remove('inPausa', 'cartina'); const L = s.lezione, E = $('esito')
  let voto, frase, sotto = '', html = ''
  const tessera = (figura, valore, nome) => `<div>${ico(figura)}<b>${valore}</b><small>${nome}</small></div>`
  const barra = (n, v) => `<div class="barra ${v < 50 ? 'male' : v < 75 ? 'medio' : ''}"><span>${n}</span><div><i style="width:${v}%"></i></div><b>${v}</b></div>`
  if (L.tipo === 'gara') {
    const P = L.gara, arrivato = s.d.s >= P.lunga, bonus = arrivato ? Math.max(0, Math.round((P.lunga / 11 - s.tempo) * 20)) : 0, tot = s.punti + bonus, meglio = io.record[L.id] ?? 0
    if (tot > meglio) { io.record[L.id] = tot; memoria.scrivi(io) }
    const gett = P.oggetti.filter((o) => o.tipo === 'gettone').length, porte = P.oggetti.length - gett
    E.innerHTML = `<div class="voto1"><h2>${arrivato ? 'Arrivo!' : 'Fine'}</h2><b class="punti">${tot}</b><p>${tot > meglio ? '★ Nuovo record ★' : `Record ${meglio}`}</p></div><div class="tessere">${tessera('tempo', orologio(s.tempo), 'Tempo')}${tessera('velocita', Math.round(s.d.max * 3.6), 'km/h')}${tessera('gara', `${s.porte}/${porte}`, 'Porte')}${tessera('moneta', `${s.gettoni}/${gett}`, 'Gettoni')}${tessera('salto', s.voli, 'Salti')}${tessera('coppa', `+${bonus}`, 'Premio')}</div>`
    scena.vaiConfronto(s.fluida ? posaDa(s.fluida) : posaIdeale(0), 0)
    $('avanti').textContent = 'Ancora'; $('avanti').onclick = () => avvia(L); $('rifai').style.display = 'none'
    document.body.classList.add('gara'); schermo('fine'); E.scrollTop = 0; sali(E.querySelector('.punti')); if (arrivato && tot > meglio) festa(); voce.di(arrivato ? `Arrivo. ${tot} punti` : `${tot} punti`)
    return
  }
  document.body.classList.remove('gara')
  if (L.tipo === 'profilo') {
    const M = s.maestro; voto = Math.round(limita(M.bene / Math.max(1, M.tempo) * 130, 0, 100)); const ok = M.record >= 20
    frase = ok ? 'Posizione solida. Puoi passare alla pista.' : `Hai tenuto la posizione giusta per ${Math.round(M.record)} secondi di fila. Il traguardo è venti.`
    sotto = ok ? 'Ora in pista!' : `${Math.round(M.record)} secondi su 20`
    html = `<div class="primo ${ok ? 'ok' : ''}"><h3>${ok ? 'Ricorda questa posizione' : 'Riprova'}</h3><details><summary>Come si fa</summary><p>${ok ? 'Tibie contro la linguetta, peso al centro del piede, mani davanti. In pista torna qui ogni volta che ti senti in ritardo.' : 'Piega caviglie e ginocchia insieme. Se senti il peso sui talloni, porta avanti il bacino, non le spalle.'}</p></details></div>`
    scena.vaiConfronto(s.fluida ? posaProfilo(s.fluida) : posaIdeale(0), 0)
  } else {
    document.body.classList.remove('libero', 'seggiovia', 'cartina'); if (s.leva || s.fianco) return finaleLibero(s, tessera)
    const r = s.maestro.riepilogo()
    if (L.tipo === 'libero') html += `<div class="tessere">${tessera('sci', s.km.toFixed(1).replace('.', ','), 'km')}${tessera('velocita', Math.round(s.d.max * 3.6), 'km/h')}${tessera('impianto', s.risalite, 'Risalite')}${tessera('tempo', orologio(s.tempo), 'Tempo')}</div>`
    if (L.molla) { const c = correlazione(s.ritmo); if (c !== null) { r.voti.ritmo = Math.round(limita(35 + c * 75, 0, 100)); r.voto = Math.round((r.voto + r.voti.ritmo * 2) / 3) } }
    if (L.frena && s.frena?.n) { r.voti.ritmo = Math.round(100 * s.frena.ok / s.frena.n); r.voto = Math.round(((r.voto ?? r.voti.ritmo) + r.voti.ritmo * 2) / 3) }
    const oggi = s.demo ? null : pro.punto(r.gravita, contaDi)
    voto = r.voto ?? 0; const D = r.difetti.find((q) => q.id === oggi) ?? r.difetti[0], d = D && DIFETTI[D.id], [sn, de] = r.lati
    frase = r.voto === null ? 'Troppo breve per giudicare. Riprova una discesa intera.' : d ? `Da migliorare per prima cosa: ${d.titolo.toLowerCase()}.` : 'Discesa pulita. Nessun difetto da correggere.'
    sotto = r.voto === null ? 'Troppo breve: riprova' : d ? '' : 'Discesa pulita!'
    if (d) html += `<div class="primo"><small>Il tuo punto di oggi</small><h3>${d.titolo}</h3><p class="voce">${d.voce(0, r.peggio?.m ?? s.m ?? {})}</p>${D.giuste[1] > 3 ? `<p>Giusto ${D.giuste[0]} volte su ${D.giuste[1]}</p>` : ''}<details><summary>Come si fa</summary><p>${d.come}</p><dl><dt>Perché</dt><dd>${d.perche}</dd><dt>A casa</dt><dd>${d.esercizio}</dd><dt>Sulla neve</dt><dd>${d.neve}</dd></dl></details></div>`
    const voci = Object.entries(r.voti).map(([k, v]) => barra(ABILITA[k] ?? (L.frena ? 'Frenate riuscite' : 'Ritmo sulle gobbe'), v)).join('')
    if (voci) html += `<h3 class="t">Come hai sciato</h3>${voci}`
    let numeri = ''
    if (sn.n && de.n) {
      const riga = (n, k, f, u) => `<tr><td>${n}</td><td>${f(sn[k])}${u}</td><td>${f(de[k])}${u}</td></tr>`, t = Math.round, pc = (q) => t(q * 100), dif = Math.abs(sn.angolazione - de.angolazione)
      numeri += `<h3 class="t">Sinistra e destra</h3><table class="lati"><tr><th>${r.curve.length} curve</th><th>A sinistra</th><th>A destra</th></tr>${riga('Angolazione del corpo', 'angolazione', t, '°')}${riga('Peso sullo sci esterno', 'carico', pc, '%')}${riga('Piega gamba interna', 'interna', t, '°')}${riga('Piega gamba esterna', 'esterna', t, '°')}</table>`
      if (dif > 5) numeri += `<p style="margin-top:8px">La curva a ${sn.angolazione < de.angolazione ? 'sinistra' : 'destra'} è la tua più debole. Allena quel lato per primo.</p>`
    }
    if (r.difetti.length > 1) numeri += `<h3 class="t">Dopo, lavora su</h3><ul class="altri">${r.difetti.slice(1, 4).map((q) => `<li><b>${DIFETTI[q.id].titolo}.</b> ${DIFETTI[q.id].come}</li>`).join('')}</ul>`
    if (numeri) html += `<details><summary>Tutti i numeri</summary>${numeri}</details>`
    const w = r.peggio
    scena.vaiConfronto(w ? posaDa(w.m) : s.fluida ? posaDa(s.fluida) : posaIdeale(0), w ? w.spigolo : 0)
    if (w) { const p = DIFETTI[w.id].parte; scena.evidenzia(typeof p === 'function' ? p(w.lato) : p); scena.evid.f = 4 }
  }
  const prima = io.voti[L.id]
  if (!s.demo && voto) { io.voti[L.id] = Math.max(prima ?? 0, voto); io.storia = [...io.storia, { l: L.id, v: voto, t: Date.now() }].slice(-60); pro.controlla(); memoria.scrivi(io) }
  const meglio = Math.max(prima ?? 0, voto), riga = [sotto, !s.demo && prima ? `Migliore: ${meglio}` : ''].filter(Boolean).join(' · ')
  E.innerHTML = `<div class="voto1">${treStelle(stelleDi(voto), 'tre')}<div class="anello-voto" style="--p:${voto}"><b class="punti-voto">${voto}</b></div><h2>${s.demo ? 'Demo' : L.nome}</h2>${riga ? `<p>${riga}</p>` : ''}</div>${html}`
  const dopo = LEZIONI[LEZIONI.indexOf(L) + 1], bravo = voto >= 75 && dopo && !s.demo && L.tipo !== 'libero'
  $('avanti').textContent = L.tipo === 'libero' ? (s.demo ? 'Ora tocca a te' : 'Scia ancora') : s.demo ? 'Ora tocca a te' : bravo ? 'Avanti' : 'Ancora'; $('avanti').onclick = () => avvia(L.tipo === 'libero' ? L : s.demo ? prossima() : bravo ? dopo : L)
  $('rifai').style.display = bravo ? '' : 'none'; if (L.tipo === 'libero') $('rifai').style.display = 'none'; $('rifai').onclick = () => avvia(L)
  schermo('fine'); E.scrollTop = 0; sali(E.querySelector('.punti-voto')); if (!s.demo && voto >= 75) festa()
  voce.di(s.demo ? 'Così funziona. Ora tocca a te' : `Voto ${voto}. ${frase}`)
}

// ───────── Avvio
if ('serviceWorker' in navigator && import.meta.env.PROD && navigator.serviceWorker.controller) { // versione nuova pronta mentre si guarda la copertina: si passa subito a quella
  const W = navigator.serviceWorker, fermo = () => document.body.dataset.schermo === 'casa' && !S; let chiesto = false
  const passa = (w) => { if (w && fermo()) { chiesto = true; w.postMessage('ora') } }
  W.addEventListener('controllerchange', () => { if (chiesto && fermo()) location.reload() })
  W.getRegistration().then((r) => { if (!r) return; passa(r.waiting); const segui = (w) => w?.addEventListener('statechange', () => { if (w.state === 'installed') passa(w) }); segui(r.installing); r.addEventListener('updatefound', () => segui(r.installing)) }).catch(() => {})
}
casa(); if (window.tocco) entra() // il tasto toccato mentre il gioco arrivava
await Promise.race([document.fonts.load('700 40px "Barlow Condensed"'), new Promise((r) => setTimeout(r, 1500))]) // le scritte nella scena vogliono il carattere
await new Promise((r) => setTimeout(r, 60))
try {
  const nuova = new Scena($('pista'), { ...opzioni.perScena, tacca: io.grafica?.tacca, adagio: true }); for (const _ of nuova.passi) await calma(4)
  scheda = new SchedaPersa(nuova.r.domElement, { riapre: !nuova.macchina.telefono, salva, ferma: () => suono.ferma(), ...copertaScheda() }); if (nuova.r.getContext().isContextLost()) scheda.perde(); if (!nuova.macchina.telefono) scheda.sorveglia(nuova.r.getContext())
  nuova.vaiCasa(); scena = nuova; opzioni.grafica(); scena.suonoStacco = clac(suono); scena.inPiedi = io; vestiti(); await calma(4)
  if (io.grafica && io.grafica.gpu !== scena.macchina.gpu) { io.grafica = null; scena.regola.tacca = indovina(scena.macchina); scena.scegli(io.qualita ?? 'auto') } // stessa memoria, altra scheda grafica: si riparte da capo
  if (import.meta.env.DEV) window.__s = { get S() { return S }, get scena() { return scena }, posa, avvia, avviso, guida, pausa, riquadro, pro, aiuto, mio, rifai, allaPartenza, incontri: azioni, get ombra() { return ombra }, LEZIONI, GARE, LIBERO, io, comandi, scelta, opzioni, telefono }
  scena.suTacca = (tacca) => { io.grafica = { tacca, gpu: scena.macchina.gpu }; memoria.scrivi(io) }
  siApre(); await scena.copertina(); requestAnimationFrame((t) => { ciclo(t); document.body.dataset.vivo = 1 })
  if (provaDelTelefono) import('./prova-telefono.js').then((q) => q.provaTelefono({ scena, S: () => S, avvia: () => avvia(LIBERO, true) })).catch((e) => console.error(e))
  // mentre guardi la copertina la montagna arriva; dove c'è forza da vendere si prepara già
  setTimeout(() => { scaricata ??= scaricaRacines(); scaricata.catch(() => { scaricata = null }); if (scena.nomeQualita !== 'leggera') setTimeout(() => apriRacines().catch(() => {}), 700) }, 500)
} catch (e) { console.error(e); schermo('carica'); $('attesaT').textContent = 'Questo browser non riesce a mostrare la grafica 3D. Prova con Chrome aggiornato.' }
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js?audio=' + voce.banca.ordine[0] + (scena?.macchina.telefono && !io.senzaRete ? '&corto=1' : '')) // sul telefono non si scarica tutto subito: src/impostazioni.js, «Senza rete»
 .catch((e) => console.warn(e))
