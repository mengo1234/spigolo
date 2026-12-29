// Il capitolo primo («Timbrare») giocato di calcolo sulla montagna vera: ogni ramo, ogni modo di fallire, lasciare e riprendere, ricaricare a metà;
// i salvataggi di prima; quello che la scelta lascia nel mondo; e che ogni battuta si possa davvero sentire. node prove/trama-capitolo.mjs (niente server)
import { montagna, partita, sciatore, corpo } from './montagna.mjs'
import { dita } from './pilota.mjs'
import { Copione } from '../src/copione.js'
import { Dialogo } from '../src/dialogo.js'
import { Comparsa } from '../src/comparse.js'
import { Vivo } from '../src/vivo.js'
import { MISSIONI, FINALI } from '../src/trama.js'
import { STORIE } from '../src/trama-storie.js'
import { VALQUIETA, PRESENZE, CHIAMATA } from '../src/trama-valquieta.js'
import { ripara } from '../src/storia.js'
import { PERSONE } from '../src/personaggi.js'
import { destinatario, invita } from '../src/invito-pista.js'
import { Progressi } from '../src/progressi.js'

const righe = [], prova = (nome, ok, nota = '') => { righe.push(ok); console.log(ok ? '✓' : '✗ NO', nome, nota) }
const T = montagna(), seme = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647 }, DT = 1 / 60, copia = (o) => JSON.parse(JSON.stringify(o))
const nuovo = (trama) => { const io = { monete: 0, record: {} }; new Progressi(io); if (trama) io.trama = trama; return io }, CAP = VALQUIETA.map((m) => m.id), VECCHIE = MISSIONI.filter((m) => m.atto).map((m) => m.id)
const uditi = new Set(), detti = new Set()

function gioca(io, { caso = seme(11), sceglie = {}, guida = null, leva = false, attrezzo = 'sci' } = {}) {
  const filo = new Vivo(), S = partita(T); S.d.attrezzo = attrezzo; S.d.guardia = 'regular'
  const H = new Copione({ io, vie: T.vie, quota: T.quota, mondo: T.mondo, rifugi: T.rifugi, filo, caso }); T.mondo.mira = (x, z, r) => H.mira(x, z, r); H.incontri.attesa = 1e9
  const G = { io, S, H, filo, t: 0, log: [], guida, sceglie, tappe: [] }, radio = H.radio.bind(H); H.radio = (id, t, f) => { uditi.add(t); radio(id, t, f) }
  G.passo = () => {
    G.t += DT; const t = H.storia.ora?.t; let m = t && G.guida?.(t, S.d, H) || sciatore(H, S, true); if (leva) m = dita(m, S.d); S.m = S.fluida = m; S.giro.passo(m, DT); H.passo(S, DT); if (H.storia.ora?.t && G.ultima !== H.storia.ora.t) { G.ultima = H.storia.ora.t; G.tappe.push(G.ultima.q.tipo) }
    const D = H.dialogo; if (!D) return; if (D.riga?.testo) detti.add(D.riga.testo); if (D.riga && !D.riga.chi && D.riga.testo && !D.visto) { D.visto = true; G.log.push(D.riga.testo) }
    if (D.scelta) { if (D.scelta.t > 0.3) { const q = D.scelta.opzioni.find((o) => G.sceglie[o.segno]) ?? D.scelta.opzioni.find((o) => ['si', 'rifai'].includes(o.segno)) ?? D.scelta.opzioni[0]; filo.manda('comando', { che: q.che, giu: true }) } } else if (D.riga?.t > 0.7) filo.manda('comando', { che: 'parla', giu: true })
  }
  G.fino = (f, max = 700) => { const da = G.t; while (G.t - da < max && !f(G)) G.passo(); return !!f(G) }
  G.parla = () => { G.passo(); filo.manda('comando', { che: 'parla', giu: true }) }
  G.vai = (id) => { const g = H.storia.datori.find((q) => q.M.id === id); if (!g) return false; H.storia.no.clear(); S.giro.vai(g.x - g.tx * 3, g.z - g.tz * 3, Math.atan2(g.tx, -g.tz)); S.d.v = 1; G.parla(); return G.fino(() => H.storia.ora, 60) }
  G.missione = (id, max = 900) => G.vai(id) && G.fino(() => !H.storia.ora, max) && H.storia.T.fatte[id] > 0
  return G
}
const prima = (id) => Object.fromEntries(CAP.slice(0, CAP.indexOf(id)).map((k) => [k, 3]))

// ───────── i rami: due registri per due nastri, con gli sci, con le levette e con la tavola
for (const [nome, q] of Object.entries({ corpo: {}, levette: { leva: true }, 'tavola e levette': { leva: true, attrezzo: 'tavola' } })) for (const reg of ['zero', 'sette']) for (const chi of ['loris', 'thea']) {
  let G = gioca(nuovo(), { ...q, sceglie: { [reg]: 1, [chi]: 1 } }), male = '', tappe = [], tempi = [], persi = []
  for (const id of CAP) { if (!G.missione(id)) { male = `${id}: ${G.log.join(' / ')}`; break } tappe.push(...G.tappe); tempi.push(Math.round(G.t)); persi.push(...G.log); G = gioca(copia(G.io), { ...q, caso: seme(40 + tempi.length + (chi === 'thea' ? 9 : 0)), sceglie: { [reg]: 1, [chi]: 1 } }) } // si ricarica fra una e l'altra
  const s = G.io.trama.scelte; prova(`capitolo con ${nome}: ${reg}, ${chi}`, !male && s.registro === (reg === 'sette' ? 1 : 0) && s.nastro === (chi === 'thea' ? 1 : 0) && tappe.includes('fuga') === (chi === 'loris') && tappe.includes('leggero') === (chi === 'thea') && G.io.pro.miei.includes('turno'), male || `${tempi.join('+')} s, ${G.io.monete} monete${persi.length ? ' · ' + persi.join(' / ') : ''}`)
}
{ const paga = (chi) => { const G = gioca(nuovo({ fatte: prima('nastro') }), { sceglie: { [chi]: 1 } }); G.missione('nastro'); return G.io.monete }; const a = paga('loris'), b = paga('thea'); prova('Loris paga subito, Thea no', a > b + 60, `${a} contro ${b}`) }

// ───────── ogni prova si può perdere, e dopo aver perso si riprova e si passa
const dritto = (t, d, H) => corpo({ spigolo: 0, piega: 88 }, H.t * 1000), fermo = (t, d, H) => corpo({ lato: 75 }, H.t * 1000), piano = (t, d, H) => { const m = sciatore(H, { d, fermati: false }, false); m.largo = m.vuole.largo = 1.8; return m }
const lamate = (t, d, H) => corpo({ spigolo: 46 * Math.sign(Math.sin(H.t * 1.6)), piega: 50 }, H.t * 1000)
const segue = (t, d, H) => sciatore(H, { d, fermati: false }, false) // resta sulla via senza fare altro
for (const [id, tipo, scelta, come, guida, frase] of [
  ['timbro', 'ronda', {}, 'chi non si ferma', segue, /buchi|quattro/], ['timbro', 'ronda', {}, 'chi perde tempo', fermo, /turno è finito/], ['timbro', 'ronda', {}, 'chi salta l’ultimo palo', (t, d, H) => (t.i === 3 ? segue(t, d, H) : null), /palo quattro/],
  ['ronzio', 'ascolto', {}, 'chi corre', segue, /non si sente/i], ['fianco', 'fianco', {}, 'chi resta indietro', fermo, /zaino/], ['fianco', 'fianco', {}, 'chi scappa', (t, d, H) => corpo({ spigolo: sciatore(H, { d, fermati: false }, true).vuole.spigolo, piega: 88 }, H.t * 1000), /zaino/],
  ['nastro', 'leggero', { thea: 1 }, 'chi spigola', lamate, /ceduto|Fuori/], ['nastro', 'fuga', { loris: 1 }, 'chi va piano', piano, /preso/],
]) {
  let perso = 0; const G = gioca(nuovo({ fatte: prima(id) }), { sceglie: scelta, guida: (t, d, H) => (t.q.tipo === tipo && !perso ? guida(t, d, H) : null) }); G.filo.su('missione', (e) => { if (e.stato === 'persa') perso++ })
  const ok = G.missione(id); prova(`${tipo}: ${come} perde, riprova e passa`, ok && perso >= 1 && frase.test(G.log[0] ?? '') && G.io.trama.fatte[id] < 3, `${G.log.join(' / ')} · ${G.io.trama.fatte[id]} stelle`)
}

// ───────── si lascia a ogni tappa, si ricarica e si riprende da lì, nel ramo giusto
{ const male = []; let volte = 0
  for (const M of VALQUIETA) for (const chi of M.id === 'nastro' ? ['loris', 'thea'] : ['']) M.tappe.forEach((q, i) => {
    if (!q.tipo) return; const x = { scelte: { nastro: chi === 'thea' ? 1 : 0 } }; if (q.se && !q.se(x)) return; volte++
    const G = gioca(nuovo({ fatte: prima(M.id) }), { sceglie: { [chi]: 1 } }); G.vai(M.id); G.fino(() => G.H.storia.ora?.i === i && G.H.storia.ora.t?.t > 4); G.H.storia.lascia()
    const libero = !G.H.storia.ora && G.filo.padrone === null && !G.H.cose.length, R = gioca(copia(G.io), { caso: seme(77), sceglie: { [chi]: 1 } }), da = R.io.trama.ora?.tappa, ok = R.missione(M.id); if (!libero || (i > 0 && (da !== i || R.tappe[0] !== q.tipo)) || !ok) male.push(`${M.id}/${i} libero=${libero} da=${da} ok=${ok} ${R.tappe}`)
  }); prova(`si lascia e si riprende da ogni tappa (${volte})`, !male.length, male.join(' · ')) }
{ const G = gioca(nuovo({ fatte: prima('nastro') }), { sceglie: { thea: 1 } }); G.vai('nastro'); G.fino(() => G.H.dialogo?.scelta?.opzioni.some((o) => o.segno === 'thea') || G.H.storia.ora?.i > 0); G.filo.occupa('arresto', 3); G.filo.lascia('arresto'); const R = gioca(copia(G.io), { sceglie: { loris: 1 } }); prova('fermati a metà della scelta, si sceglie di nuovo', !G.H.storia.ora && R.missione('nastro') && R.io.trama.scelte.nastro === 0) }

// ───────── quello che la scelta lascia nel mondo
for (const [k, chi] of [[0, 'loris'], [1, 'thea']]) {
  const G = gioca(nuovo({ fatte: { ...prima('nastro'), nastro: 3 }, scelte: { nastro: k } })), H = G.H; const p = H.storia.presenze()[0]; G.S.giro.vai(p.x - 4, p.z, 0); G.S.d.v = 0; H.storia.datori = []; H.storia.rinfresca = () => {}; G.passo(); const c = H.tutte().some((C) => C.chi.id === chi), cose = p.cose.every((q) => H.cose.includes(q))
  const uno = destinatario(H)?.chi.id === chi && invita(H, p.C); const a = H.dialogo?.riga?.testo; G.fino(() => !H.dialogo, 60); const libero = G.filo.padrone === null; invita(H, p.C); const b = H.dialogo?.riga?.testo; G.fino(() => !H.dialogo, 60); H.sgombra(); G.passo()
  prova(`dopo la scelta trovi ${PERSONE[chi].nome} con le sue cose, e la seconda volta dice altro`, c && cose && uno && a && b && a !== b && libero && p.cose.every((q) => H.cose.includes(q)) && Math.hypot(p.C.x - p.x, p.C.z - p.z) < 0.01, `«${a}» «${b}»`)
}
{ const G = gioca(nuovo({ fatte: prima('nastro') })); prova('prima della scelta non c’è nessuno', !G.H.storia.presenze().length) }
{ const dietro = (scelte, fatte) => { const G = gioca(nuovo({ fatte: { ...Object.fromEntries(VECCHIE.slice(0, 10).map((k) => [k, 3])), ...fatte }, scelte, ora: { id: 'ladro', tappa: 2, s: 300 } })); G.vai('ladro'); G.fino(() => G.H.storia.ora?.t?.q.tipo === 'valanga', 30); return G.H.storia.ora?.t?.q.dietro }, tutto = { ...prima('nastro'), nastro: 3 }
  const [n, l, t] = [dietro({}, {}), dietro({ nastro: 0 }, tutto), dietro({ nastro: 1 }, tutto)]; prova('le bandiere di Thea danno più margine alla valanga, e nessuno ne perde', n === 36 && l === 36 && t === 48, [n, l, t].join()) }
{ const G = gioca(nuovo({ invito: 1 })); let n = 0; const r = G.H.radio; G.H.radio = (id, t, f) => { if (t === CHIAMATA[1]) n++; r(id, t, f) }; for (let i = 0; i < 60 * 30; i++) G.passo(); const R = gioca(copia(G.io)); const r2 = R.H.radio; R.H.radio = (id, t, f) => { if (t === CHIAMATA[1]) n++; r2(id, t, f) }; for (let i = 0; i < 60 * 30; i++) R.passo(); prova('la Brandner chiama una volta sola, anche riaprendo il gioco', n === 1, `${n}`) }

// ───────── i salvataggi di prima
{ const v = { v: 1, fatte: Object.fromEntries(VECCHIE.map((k, i) => [k, 1 + i % 3])), ora: null, scelte: { fonduta: 1, milo: 0 }, tecnica: { lama: 0.7, uovo: 0.4 }, fine: 'oro', fini: { oro: 1, conto: 1 }, gente: { p0: { b: 2, t: 5, perche: '' } }, volte: { slalom: 4 }, invito: 1 }, io = nuovo(copia(v)); io.monete = 900; const q = ripara(io)
  prova('chi aveva finito la storia tiene missioni, stelle, finali e memoria', VECCHIE.every((k) => q.fatte[k] === v.fatte[k]) && q.fine === 'oro' && q.fini.conto === 1 && q.scelte.fonduta === 1 && q.volte.slalom === 4 && q.gente.p0.b === 2 && q.tecnica.lama === 0.7 && io.monete === 900)
  const G = gioca(io); prova('e trova il capitolo nuovo, senza perdere la rivincita', ['timbro', 'finale'].every((k) => G.H.storia.datori.some((g) => g.M.id === k)) && G.missione('timbro') && VECCHIE.every((k) => G.io.trama.fatte[k] >= v.fatte[k])) }
{ const io = nuovo({ v: 1, fatte: { lama: 3, brodo: 2 }, ora: { id: 'smarrito', tappa: 1, s: 560 }, scelte: {}, invito: 1 }), G = gioca(io); prova('chi era a metà di una missione vecchia la riprende', G.H.storia.meta()?.nome === 'Il ragioniere' && G.missione('smarrito') && G.tappe[0] === 'scorta' && G.io.trama.fatte.lama === 3) }
{ const C = seme(5), R = () => [null, undefined, 0, 1, -1, 1e99, NaN, 'x', [], {}, true, 'nastro'][C() * 12 | 0]; let rotti = 0, dove = ''
  for (let k = 0; k < 3000; k++) { const io = { trama: { fatte: Object.fromEntries([...CAP, 'lama', 'ladro'].filter(() => C() < 0.6).map((m) => [m, R()])), scelte: { registro: R(), nastro: R(), milo: R() }, ora: C() < 0.7 ? { id: CAP[C() * 4 | 0], tappa: R(), s: R(), arrivo: R() } : R(), turno: R(), invito: R() } }
    try { const q = ripara(io), id = CAP.find((m, i) => q.fatte[m] && CAP.slice(0, i).some((z) => !q.fatte[z])); if (id || [q.scelte.registro, q.scelte.nastro].some((s) => s !== undefined && s !== 0 && s !== 1) || (q.ora && !(q.ora.tappa >= 0 && q.ora.tappa < MISSIONI.find((m) => m.id === q.ora.id).tappe.length))) throw Error('incoerente'); JSON.stringify(q) } catch (e) { rotti++; dove ||= e.message + JSON.stringify(io) } }
  prova('3000 salvataggi del capitolo rovinati: si aprono tutti', !rotti, dove)
  const male = []; for (const [k, tr] of [['senza scelta', { ora: { id: 'nastro', tappa: 1, s: 640 } }], ['ramo sbagliato', { ora: { id: 'nastro', tappa: 1, s: 640 }, scelte: { nastro: 1 } }], ['tappa finale', { ora: { id: 'nastro', tappa: 99 }, scelte: { nastro: 0 } }]]) { const G = gioca(nuovo({ fatte: prima('nastro'), ...tr })); if (!G.missione('nastro')) male.push(k) } prova('un punto salvato senza la sua scelta non incastra il capitolo', !male.length, male.join()) }

// ───────── ogni battuta si può sentire
{ const copioni = [...MISSIONI.filter((m) => !(m.capitolo > 1) && !STORIE.includes(m)).flatMap( /* gli ultimi due capitoli li prova trama-firma.mjs, le storie personali trama-storie.mjs */ (M) => [[M.proposta, `${M.id}/proposta`], ...M.tappe.filter((t) => t.scena).map((t) => [t.scena, M.id, t.se])]), ...Object.entries(FINALI).map(([k, F]) => [F.scena, k]), ...Object.values(PRESENZE).map((P) => [P.dice, P.chi])], morte = [], tutti = []
  const stati = []; for (const registro of [undefined, 0, 1]) for (const nastro of [undefined, 0, 1]) for (const altro of [0, 1]) for (const fine of [null, 'oro']) for (const visto of [false, true]) for (const fatte of [{}, { timbro: 1, nastro: 1, ladro: 1 }]) stati.push({ scelte: { registro, nastro, fonduta: altro, milo: altro }, fatte, tecnica: altro ? { lama: 1, calma: 1, uovo: 1 } : {}, visto, fine, detto: !!altro })
  for (const [c, nome, se] of copioni) { const visti = new Set()
    for (const x0 of stati) { if (se && !se(x0)) continue; const pila = [[]]; let giri = 0; while (pila.length && giri++ < 200) { const via = pila.pop(), x = { ...x0, scelte: { ...x0.scelte }, fa() {} }, D = new Dialogo(c, { persone: { _: new Comparsa(PERSONE.toni) }, x, tu: {} }); let k = 0; for (let n = 0; n < 300 && !D.finito; n++) { if (D.riga) { visti.add(D.riga.testo); D.avanti() } else if (D.scelta) { const o = D.scelta.opzioni; if (k < via.length) D.scelte(o[via[k++]]); else { o.forEach((_, i) => pila.push([...via, i])); break } } } } }
    for (const b of c) if (Array.isArray(b)) { tutti.push(b[1]); if (!visti.has(b[1])) morte.push(`${nome}: ${b[1]}`) } }
  prova(`nessuna battuta irraggiungibile (${tutti.length})`, !morte.length, morte.join(' · '))
  const suoi = VALQUIETA.flatMap((M) => [...M.proposta, ...M.tappe.flatMap((t) => t.scena ?? [])]).filter(Array.isArray).map((b) => b[1]), rifiuti = VALQUIETA.map((M) => M.proposta.at(-1)[1]), muti = suoi.filter((t) => !detti.has(t) && !rifiuti.includes(t)), via = VALQUIETA.flatMap((M) => M.tappe.flatMap((t) => [...(t.radio ?? []).map((r) => r[2]), ...[t.ultimo, t.trovata].filter(Boolean).map((r) => r[1])])).filter((t) => !uditi.has(t))
  // le risposte alternative delle proposte dipendono dalla scelta: qui si giocano anche quelle
  for (const q of [{ bomba: 1, ronza: 1, solo: 1, paga: 1, piada: 1, thea: 1 }, { scuse: 1, ita: 1, bene: 1, crudo: 1, niente: 1, loris: 1 }]) { let G = gioca(nuovo(), { sceglie: q }); for (const id of CAP) { G.missione(id); G = gioca(copia(G.io), { sceglie: q }) } }
  const ancora = muti.filter((t) => !detti.has(t)); prova('giocando si sentono tutte le battute del capitolo', !ancora.length, ancora.join(' · ')); prova('e tutte le chiamate mentre si scia', !via.length, via.join(' · '))
  const D = new Dialogo([['bomba', 'Però ronzava.']], { persone: { ilse: new Comparsa(PERSONE.ilse) }, tu: {} }); prova('Bomba parla con nome, voce e camera sue', D.riga.nome === 'Bomba' && D.riga.voce?.lingua === 'it' && D.riga.dura > 1 && D.piano === 'tu') }

const no = righe.filter((r) => !r).length; console.log(no ? `\n${no} NON passate su ${righe.length}` : `\nTutte passate: ${righe.length}`); process.exit(no ? 1 : 0)
