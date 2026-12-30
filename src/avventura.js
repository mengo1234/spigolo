// Tiene insieme quello che succede oltre a sciare: gli altri sciatori, le gare in giro per Racines e le sorprese.
import { ghiaccio } from './neve.js'
import { Mezzi } from './guidare.js'
import { FONTI } from './bambini-salvi.js' // UNITO: prossimità
import { partenza } from './partenza.js'
import { AltriSciatori } from './gente-pista.js'
import { GareAperte, PREMI, discese, percorso } from './gare-aperte.js'
import { Sorprese } from './sorprese.js'
import { Barriere } from './barriere.js'
import { Segnali } from './segnali.js'
import { segnaPiste } from './bordi.js'
import { tracciati } from './paese.js'
import { cadi } from './caduta.js'
import { Festa } from './festa.js'
import { centro } from './mondo.js'
import * as THREE from 'three'
import { SOFFIO, VENTO } from './oggetti.js'
import { VENTO as ARIA } from './vento.js'
import { suonaMoneta } from './monete.js'
import { gatto } from './gatti.js'
import { orme } from './orme-mezzi.js'
import { scorta } from './scorta.js'
import { arredaPista, sulTorrente } from './arredo-pista.js'
import { Giochi } from './giochi.js'
import { calma } from './qualita.js'
import { Guida, Rete } from './guida.js'
import { Azione } from './azione.js'
import { campoKrampus, nelVillaggio, SGOMBRI } from './krampus-campo.js'
import { Animali } from './animali.js'
import { Urti } from './urti.js'
import { neveCalpestata } from './neve-calpestata.js'
import { deviaInPista } from './bambini-salvi.js'
import { protetto } from './armi.js'
import { Uccelli } from './uccelli.js'
import { calca, tempoGioco } from './tempo-gioco.js'

const scarto = (t) => `${t < 0 ? '−' : '+'}${Math.abs(t).toFixed(1).replace('.', ',')}`
const secondi = (t) => `${t.toFixed(1).replace('.', ',')} s`

/** Si prepara una volta sola, con il mondo aperto. */
export async function riempiRacines(mondo, mappa, stelleSalvate, uscita) {
  const altezza = (x, z) => mondo.altezza(x, z), quota = (x, z) => mondo.grezza(x, z), piste = mondo.M.piste
  const lontano = (x, z, [a, b], r) => Math.hypot(x - a, z - b) > r
  const libero = (x, z) => !nelVillaggio(x, z) && mondo.impianti.every((i) => i.piloni.every((p) => lontano(x, z, [p.x, p.z], 9)) && lontano(x, z, i.valle, 24) && lontano(x, z, i.monte, 24) && i.annessi.every((a) => lontano(x, z, [a.x, a.z], Math.max(a.D.w, a.D.d) / 2 + 6))) && mondo.cannoni.every((c) => c.lista.every((p) => lontano(x, z, [p.x, p.z], 4))) && mondo.M.rifugi.every((r) => lontano(x, z, r.p, r.raggio ?? 16))
  const giochi = new Giochi(mondo) // percorsi segreti, pedane e cubi: per primi, modellano il terreno
  await calma(); const gare = new GareAperte({ scena: mondo.scena, altezza, piste, quota, libero, cime: mondo.impianti.map((i) => uscita?.(i) ?? i.monte) })
  await calma(); const sorprese = new Sorprese({ scena: mondo.scena, altezza, piste, vicina: (x, z) => mondo.piste.vicina(x, z), coperto: (x, z) => (giochi.percorsi.occupa(x, z) ? 1 : mondo.coperto(x, z)), rifugi: mondo.M.rifugi, libero, evita: gare.lista.map((g) => g.a), centro: mondo.impianti.find((i) => i.nome === 'Saxner')?.monte, salvate: stelleSalvate, alberi: (x0, z0, lato) => mondo.alberiRilevati?.(x0, z0, lato) ?? [] })
  campoKrampus(mondo, sorprese) // i salti e i muri del villaggio nascosto
  const bosco = mondo.bosco.bind(mondo); mondo.bosco = (x, z, y, margine) => { const v = bosco(x, z, y, margine); return v > 0 && sorprese.corridoio(x, z) ? 0 : v }; mondo.corridoio = (x, z, largo) => sorprese.corridoio(x, z, largo) // davanti ai trampolini si arriva e si atterra
  const intere = discese(piste, quota), nomi = new Set(), rete = new Rete({ piste, impianti: mondo.impianti, quota, uscita })
  const guida = new Guida({ rete, piste: intere.filter((q) => q.nome && q.lunga > 380 && !nomi.has(q.nome) && nomi.add(q.nome)) })
  mondo.mira = (x, z, rotta) => gare.attiva ? gare.mira(x, z, rotta) : giochi.percorsi.mira(x, z, rotta) ?? sorprese.mira(x, z, rotta) ?? guida.mira(x, z, rotta)
  // l'après-ski ai rifugi: segue il mondo aperto a ogni quadro (anche in seggiovia); in pausa non lo chiama nessuno e tace
  await calma(); const festa = new Festa(mondo), aggiorna = mondo.aggiorna.bind(mondo)
  mondo.aggiorna = (camera, sciatore, t) => { aggiorna(camera, sciatore, t); festa.passo(camera, sciatore); mondo.animali?.disegna(camera, t, sciatore); mondo.uccelli?.disegna(camera, t, sciatore) }
  const percorsi = intere.filter((q) => q.lunga > 150).map((q) => Object.assign(percorso(q.punti, q.w), { c: q.c, nome: q.nome, punti: q.punti, larghi: q.larghi }))
  // ci si ferma a bordo pista dove spiana: non sui trampolini, sulle partenze, davanti a pupazzi e stazioni
  const evita = [...gare.lista.map((g) => [...g.a, 40]), ...sorprese.rampe.map((r) => [r.x, r.z, 30]), ...sorprese.pupazzi.map((p) => [p.x, p.z, 8])]
  const gente = new AltriSciatori({ scena: mondo.scena, altezza, percorsi, affolla: true, impianti: mondo.impianti, rifugi: mondo.M.rifugi, clima: () => ({ ora: mondo.cielo.ora(), meteo: mondo.cielo.meteo(), calca: calca(mondo) }), gelo: (x, z) => ghiaccio(mondo, x, z, mondo.piste.vicina(x, z).margine), persone: () => mondo.persone, scie: () => mondo.scie, soste: { vicina: (x, z) => mondo.piste.vicina(x, z), evita,
    // né sulle vie segrete, né addosso a pedane e cubi (che a quel punto ci sono già: i posti si cercano dopo)
    libero: (x, z) => libero(x, z) && !giochi.percorsi.occupa(x, z, 6) && [...(giochi.pedane?.lista ?? []), ...(giochi.cubi?.lista ?? [])].every((q) => Math.hypot(x - q.x, z - q.z) > 9) } })
  mondo.sciatori = gente // chi va a piedi li guarda arrivare: src/gente-sentieri.js
  await calma(); mondo.segni = segnaPiste({ scena: mondo.scena, altezza, piste, vicina: (x, z) => mondo.piste.vicina(x, z), sgombro: (x, z) => libero(x, z) && !sorprese.corridoio(x, z, 5), impianti: mondo.impianti, occupato: (x, z) => mondo.urto(x, z), bosco: (x, z) => mondo.coperto(x, z), strade: tracciati().filter((s) => s.largo === 7.5), cannoni: mondo.cannoni.flatMap((c) => c.lista), rifugi: mondo.case.map((c) => ({ nome: c.n, x: c.p[0], z: c.p[1], rot: c.rot })) }) // paline, reti, cartelli: src/bordi.js
  mondo.barriere = new Barriere(mondo.scena, altezza, (x, z) => giochi.percorsi.occupa(x, z, 5)) // chi scia si ferma contro reti, guardrail e staccionate
  await calma(); giochi.arreda({ altezza, libero, gare, sorprese, mappa, percorsi, gente })
  await calma(); parcheggiaGatti(mondo, altezza, (x, z) => libero(x, z) && festa.posti.every((q) => Math.hypot(x - q.x, z - q.z) > 22))
  await calma(); const pista = arredaPista({ mondo, altezza, libero: (x, z) => libero(x, z) && !giochi.percorsi.occupa(x, z, 5) && festa.posti.every((q) => Math.hypot(x - q.x, z - q.z) > q.w / 2 + 6) && sorprese.pupazzi.every((q) => Math.hypot(x - q.x, z - q.z) > 7) }) // motoslitte, rastrelliere, panchine: src/arredo-pista.js
  { const qui = {}; mondo.calpestato = neveCalpestata(pista.posti.rastrelliera, { margine: (x, z) => mondo.piste.vicina(x, z, qui).margine, altezza, chiuso: (x, z) => !!mondo.urto(x, z) }) }
  await calma(); mondo.urti = new Urti(mondo) // alberi, cartelli, paline, reti, persone: che cosa succede quando ci si va contro
  FONTI.clear(); FONTI.add(() => { const M = mondo.mezzi, L = M?.lista.filter((q) => q.f) ?? []; if (M?.q?.f && !L.includes(M.q)) L.push(M.q); return L.map((q) => ({ x: q.f.x, z: q.f.z, vx: Math.sin(q.f.rotta) * (q.f.v || 0), vz: -Math.cos(q.f.rotta) * (q.f.v || 0), raggio: 1.1, tipo: 'mezzo', daTe: q === M.q })) }) // UNITO: i bambini vedono arrivare i mezzi, diario claude-prossimita
  mondo.mezzi = new Mezzi(mondo) // motoslitte e gatti da rubare e guidare: src/guidare.js
  // niente massi addosso alle sorprese, sulle rincorse, sugli atterraggi e sui gatti
  senzaMassi(mondo, [
    ...SGOMBRI, ...festa.posti.map((q) => [q.x, q.z, q.w / 2 + 3]),
    ...sorprese.rampe.flatMap((r) => [-32, -26, -20, -14, -8, 0, 9, 18].map((d) => [r.x + r.tx * d, r.z + r.tz * d, d < 0 ? 3.5 : 5])),
    ...[...sorprese.stelle, ...sorprese.pupazzi].map((q) => [q.x, q.z, 4]), ...(sorprese.yeti?.tane ?? []).map((q) => [q.x, q.z, 7]), ...mondo.gatti.map(([x, z]) => [x, z, 6]), ...pista.tutti.map((q) => [q.x, q.z, 3]), ...giochi.percorsi.spazi(),
  ])
  mondo.animali = new Animali(mondo, { libero, occupa: (x, z) => giochi.percorsi.occupa(x, z), feste: festa.posti }) // caprioli, cervi, camosci, lupi…: src/animali.js
  mondo.uccelli = new Uccelli(mondo, { libero, occupa: (x, z) => giochi.percorsi.occupa(x, z), feste: festa.posti }) // corvi, gipeto, pernici, cince: src/uccelli.js
  // bandierine delle gare sulla cartina
  const c = mappa.base.getContext('2d')
  for (const g of gare.lista) { const [x, y] = mappa.P(g.a); c.fillStyle = '#10233c'; c.fillRect(x - 1.5, y - 16, 3, 18); c.fillStyle = '#d3231f'; c.beginPath(); c.moveTo(x + 1.5, y - 16); c.lineTo(x + 15, y - 11); c.lineTo(x + 1.5, y - 6); c.fill() }
  for (const q of festa.posti) { const [x, y] = mappa.P([q.x, q.z]); c.fillStyle = '#e0246f'; c.beginPath(); c.arc(x + 9, y - 9, q.grande ? 10 : 8, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '700 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♪', x + 9, y - 8) }
  if (sorprese.parco.length) { const [x, y] = mappa.P([sorprese.parco[0].x, sorprese.parco[0].z]); c.fillStyle = '#5b2bc4'; c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '700 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', x, y + 1) }
  const azione = new Azione({ mondo, gente, festa, sorprese, giochi, gare }); gente.pattuglia.forza = azione.carabinieri // chi è di ronda parte per primo
  return { pista, gare, sorprese, gente, festa, giochi, guida, azione, segnali: new Segnali({ scena: mondo.scena, altezza, gare, sorprese, altre: giochi.percorsi.monete() }) }
}

/** Qualche gatto delle nevi fermo accanto alle stazioni, fuori pista; chi ci va addosso si ferma. */
function parcheggiaGatti(mondo, altezza, libero) {
  const posti = [], su = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3()
  for (const i of mondo.impianti) for (const [cx, cz] of [i.monte, i.valle]) {
    if (posti.length >= 4 || posti.some(([a, b]) => Math.hypot(a - cx, b - cz) < 320)) continue
    cerca: for (let r = 26; r <= 56; r += 6) for (let k = 0; k < 16; k++) {
      const x = cx + Math.cos(k * Math.PI / 8) * r, z = cz + Math.sin(k * Math.PI / 8) * r, m = mondo.piste.vicina(x, z).margine
      const gx = (altezza(x + 2.5, z) - altezza(x - 2.5, z)) / 5, gz = (altezza(x, z + 2.5) - altezza(x, z - 2.5)) / 5
      const lago = mondo.paesaggio && Math.hypot(x - mondo.paesaggio.centro[0], z - mondo.paesaggio.centro[1]) < 150 && mondo.paesaggio.riva(x, z) < 9
      if (lago || sulTorrente(mondo, x, z, 5) || m > -6 || Math.hypot(gx, gz) > 0.24 || !libero(x, z) || mondo.coperto(x, z) > 0.15 || mondo.paese?.occupato(x, z)) continue
const n0 = posti.length, giro = Math.atan2(-gz, gx), y = altezza(x, z) - 0.05
      const assetto = new THREE.Quaternion().setFromUnitVectors(su, n.set(-gx, 1, -gz).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(su, giro))
      const fermo = scorta(mondo.scena).unico({ x, z, y, giro, assetto, r: 3, tipo: 'macchine', fa: (B) => gatto(B, ...[['pista', '#b01f1a'], ['verricello', '#c8921a'], ['navetta', '#1d5c86'], ['pista', '#c2551a']][n0 % 4], `${n0 + 3}`) })
      orme(mondo).arrivo(n0 % 4 === 2 ? 2 : 3, x, z, Math.sin(giro), Math.cos(giro), { dietro: n0 % 4 === 2 ? 1.6 : 3.7, lungo: 90, curva: n0 % 2 ? 0.02 : -0.02, buono: (a, b, s) => (s < 16 || libero(a, b)) && !mondo.urto(a, b) && !sulTorrente(mondo, a, b, 2.5) && mondo.coperto(a, b) < 0.15 })
      const posto = [x, z]; posti.push(posto); (mondo.parcheggio ??= []).push({ nome: `gatto${n0 % 4}`, numero: `${n0 + 3}`, x, z, giro, spegni: () => { fermo.visible = false; posto[0] = 1e9 } }); break cerca
    }
  }
  const urto = mondo.urto.bind(mondo)
  mondo.urto = (x, z) => {
    for (const [a, b] of posti) { const d = Math.hypot(x - a, z - b); if (d < 2.7 && d > 0.01) return [a + (x - a) / d * 0.9, b + (z - b) / d * 0.9] }
    return urto(x, z)
  }
  mondo.gatti = posti
}

/** I massi di paesaggio.js si seminano a riquadri: da quelli nuovi si tolgono i sassi caduti nei posti di gioco. */
function senzaMassi(mondo, spazi) {
  const P = mondo.paesaggio; if (!P?.semina) return
  const semina = P.semina.bind(P), fatti = new Map()
  P.semina = (i, j) => {
    const chiave = j * 4096 + i; let f = fatti.get(chiave); if (f) return f
    const g = semina(i, j), out = []
    for (let k = 0; k < g.length; k += 7) if (!spazi.some(([x, z, r]) => Math.hypot(g[k] - x, g[k + 2] - z) < r + g[k + 3])) out.push(...g.subarray(k, k + 7))
    f = new Float32Array(out); fatti.set(chiave, f); P.massiPer.set(chiave, f); return f
  }
  P.massiPer.clear(); P.spazi = spazi; P.affioraPer?.clear(); if (P.giroPietre) P.giroPietre.x = 1e9 // gli affioramenti (src/rocce.js) stanno alla larga dagli stessi posti
}

/** Qualche sciatore anche sulle piste delle gare di partenza. */
export function genteInPista(scena, lunga) {
  return new AltriSciatori({ scena: scena.s, altezza: (x, z) => scena.mondo.altezza(x, z), percorsi: [{ p: (s) => [centro(s), -s], lunga, w: 17 }], quanti: 7 })
}

/** Al cancelletto: il tempo da battere. */
const traguardo = (gare, g) => { const oro = (gare.vinte[g.nome] ?? 0) >= 2; return { nome: g.nome, crono: gare.soglie(g)[oro ? 0 : 1], dati: [oro ? 'Oro' : 'Argento'] } }

/** Dalla seggiovia: sotto di te la gente continua a sciare. */
export function dallAlto(S, dt) { const d = S.d; if (S.giro) S.gente?.passo(dt, { x: d.x, z: d.z, y: d.y, rotta: d.rotta, v: 0, a: true, caduta: false }) }

/** Un passo di incontri. `A` sono le cose che il gioco sa fare: avviso, voce, suono, record, salva. */
export function incontri(S, dt, A) {
  const d = S.d, x = S.giro ? d.x : centro(d.s) + d.x, z = S.giro ? d.z : -d.s
  const U = S.giro ? S.R?.mondo.urti : null; U?.passo(dt, d, A.suono, S.gente, S)
  if (!S.giro && S.gente) deviaInPista(d, S.gente.lista, centro, dt) // in gara: davanti a un bambino, a un allievo o al maestro si curva e si frena, senza cadere
  const n = S.gente?.passo(dt, { x, z, y: d.y, rotta: d.rotta, v: d.v, a: d.aria, caduta: !!d.caduta })
  if (n && S.giro?.mezzo) { /* chi guida non inciampa: ci pensa urti-mezzi.js */ } else if (n && U) U.persona(n, S, A); else if (n && protetto(n)) { /* bambini e scuola: mai */ } else if (n && !d.caduta && !(d.immune > 0)) {
    const lato = Math.random() < 0.5 ? -1 : 1
    S.gente.butta(n, -lato, x, z); A.suono.botta(); S.R?.extra?.vivi?.H.urtato(n)
    if (d.v > 4) cadi(d, 'scontro', lato)
  }
  if (S.gente?.detto) { A.voce.di(S.gente.detto, { forza: false, ritmo: 1.18 }); A.avviso(`«${S.gente.detto}»`, 'info', 2600); S.gente.detto = null }
  if (!S.giro) return
  S.R.mondo.mezzi?.mondo(dt, S, A)
  VENTO.value += dt; { const v = SOFFIO.value, k = 1 - Math.exp(-dt * 1.8); v.x += (Math.min(1.1, ARIA.brezza ?? 0.3) - v.x) * k; v.y += (Math.min(1, ARIA.qui ?? 0) - v.y) * k }
  tempoGioco(S, dt, A)
  S.R.mondo.animali?.passo(S, dt, A)
  S.R.mondo.uccelli?.passo(S, dt, A)
  const { gare, sorprese, festa } = S.R.extra
  const corsa = gare.griglia?.g ?? gare.attiva?.g ?? null
  if (S.gente && corsa !== S.chiusa) { // in gara la pista è tua: chi ci scia sopra lascia il posto, chi arriva passa altrove
    S.chiusa = corsa; S.gente.chiusa = corsa && ((x, z) => gare.sopra(corsa, x, z))
    if (corsa) for (const n of S.gente.lista) if (n.vivo && n.stato === 'scia' && !n.azione?.terra && S.gente.chiusa(n.x, n.z)) S.gente.spegni(n) // chi è a terra non sparisce sotto gli occhi: si rialza e se ne va
  }
  festa.audio = A.suono; festa.voce = A.voce // l'interruttore con l'altoparlante zittisce anche la festa
  if (!S.demo && !S.passi && !corsa) festa.ospite(d, dt, A)
  for (const e of gare.passo(dt, d)) {
    if (e.tipo === 'conta') { A.avviso(String(e.n), 'conta', 800); A.suono.nota(523, 0.15) }
    else if (e.tipo === 'via') { A.avviso('Via!', 'bene', 1500); A.suono.nota(523, 0.12); A.suono.nota(1046, 0.3, 0.16, 0.14); if (!partenza.radio()) A.voce.di('Via!'); A.ombra?.(e.rif) }
    else if (e.tipo === 'intermedio') { const su = e.scarto <= 0; A.avviso(`${scarto(e.scarto)} s`, su ? 'bene' : 'occhio', 1700); if (su) A.suono.bene() }
    else if (e.tipo === 'porta') { if (e.ok) A.suono.nota(880, 0.1); else A.avviso('Porta saltata: +3 s', 'occhio', 1400) }
    else if (e.tipo === 'annullata') { A.avviso('Gara lasciata', 'info', 1800); A.ombra?.(null) }
    else if (e.tipo === 'arrivo') {
      const chiave = `aperta:${e.g.nome}`, prima = A.record[chiave], nuovo = !prima || e.tempo < prima
      if (nuovo) { A.record[chiave] = e.tempo; A.salva() }
      if (nuovo || !gare.fantasmi.leggi(e.g.nome)) gare.fantasmi.scrivi(e.g.nome, e.traccia)
      const nome = PREMI[e.medaglia], batte = !e.rif.mio && e.scarto < 0
      A.avviso(`${nome}! ${secondi(e.tempo)}`, 'bene', 7000, { medaglia: { nome, tempo: secondi(e.tempo), porte: `${e.prese}/${e.tot}`, record: nuovo, manca: e.manca ? `${PREMI[e.medaglia + 1]} −${e.manca.toFixed(1).replace('.', ',')} s` : '', ancora: true } }); A.suono.bene(); A.ombra?.(null)
      A.voce.di(`${['', 'Bronzo', "Argento", 'Oro'][e.medaglia]}${batte ? ', hai battuto il rivale' : nuovo && prima ? ', nuovo record' : ''}${S.leva ? '' : '. Alza una mano per rifarla'}`)
      A.fatto?.('gara', { nome: e.g.nome, medaglia: e.medaglia }); A.ancora?.(e.g)
    }
  }
  for (const e of sorprese.passo(dt, d)) {
    if (e.tipo === 'stella') { A.stelle([...sorprese.prese]); A.avviso(e.n === e.tot ? 'Tutte le stelle alpine! Sei il re di Racines' : `Stella alpina ${e.n} di ${e.tot}`, 'bene', 2600); A.suono.nota(1568, 0.14); A.suono.nota(2093, 0.3, 0.12, 0.1) }
    else if (e.tipo === 'pupazzo') { A.suono.botta(); A.avviso('Povero pupazzo!', 'info', 1600) }
  }
  const prese = S.R.extra.segnali.passo(dt, d)
  if (prese) { A.moneta(prese); A.fatto?.('moneta', prese); suonaMoneta(A.suono, S.R.extra.segnali.fila) }
  S.R.extra.giochi.gara = !!gare.attiva
  S.R.extra.vivi?.passo(S, dt, A) // incontri e storia: src/palco.js
  const via = S.R.extra.giochi.passo(S, dt, A)
  S.R.extra.azione.passo(S, dt, A) // armi, paura, carabinieri
  // il riquadro della gara in corso, o del percorso segreto
  const G = gare.attiva, b = A.riquadro
  b.classList.toggle('su', !!G || !!via || !!gare.griglia)
  const dati = G ? { nome: G.g.nome, crono: G.t + G.saltate * 3, dati: [`${G.prese}/${G.porte.lista.length}`, G.scarto === null ? `${Math.max(0, Math.round(G.g.lunga - G.s))} m` : `${scarto(G.scarto)} s`], bene: G.scarto === null ? null : G.scarto <= 0 } : gare.griglia ? traguardo(gare, gare.griglia.g) : via
  if (dati) b.mostra ? b.mostra(dati) : (b.textContent = [dati.nome, secondi(dati.crono), ...dati.dati].join(' · '))
}
