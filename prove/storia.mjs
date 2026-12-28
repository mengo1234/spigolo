// Tutta la storia giocata di calcolo, sulla montagna vera e con la fisica vera: ogni finale, chi sbaglia, chi riprova, chi molla a metà,
// chi ricarica, chi ha il salvataggio rotto; e poi gli incontri: quanti sono, e quando non devono esserci. node prove/storia.mjs [finali|leve|resto] (niente server). Senza parola le fa tutte;
// con la parola solo quel pezzo, così i tre si possono lanciare insieme.
import { montagna, partita, sciatore, corpo } from './montagna.mjs'
import { dita } from './pilota.mjs'
import { Copione } from '../src/copione.js'
import { Vivo } from '../src/vivo.js'
import { MISSIONI, FINALI, LAVORETTI, CAPI } from '../src/trama.js'
import { ripara } from '../src/storia.js'
import { FIGURE } from '../src/figure.js'
import { PERSONE } from '../src/personaggi.js'
import { ARMADIO, Progressi } from '../src/progressi.js'
import { TIPI, LITE } from '../src/incontri.js'

const PEZZO = process.argv[2], tocca = (p) => !PEZZO || PEZZO === p
if (PEZZO && !['finali', 'leve', 'resto'].includes(PEZZO)) throw Error('Pezzo sconosciuto: ' + PEZZO)
const righe = [], prova = (nome, ok, nota = '') => { righe.push(ok); console.log(ok ? '✓' : '✗ NO', nome, nota) }
const T = montagna(), seme = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647 }, DT = 1 / 60
const nuovo = () => { const io = { monete: 0, record: {} }; new Progressi(io); return io }

/** Una partita: chi gioca, cosa sceglie, quando molla. */
function gioca(io, { caso = seme(11), sceglie = {}, livello = true, fermati = false, leva = false, attrezzo = 'sci' } = {}) {
  const filo = new Vivo(), S = partita(T); S.fermati = fermati; S.d.attrezzo = attrezzo; S.d.guardia = 'regular'; let salvi = 0
  const H = new Copione({ io, salva: () => { salvi++ }, vie: T.vie, quota: T.quota, mondo: T.mondo, rifugi: T.rifugi, filo, caso }); T.mondo.mira = (x, z, r) => H.mira(x, z, r); H.incontri.attesa = 1e9
  const G = { io, S, H, filo, t: 0, log: [], errori: 0, livello, sceglie, get salvi() { return salvi }, fatti: [] }; filo.su('missione', (e) => G.fatti.push(e))
  G.passo = () => {
    G.t += DT; let m = sciatore(H, S, typeof G.livello === 'function' ? G.livello(H) : G.livello); if (leva) m = dita(m, S.d); S.m = S.fluida = m; S.giro.passo(S.fluida, DT); H.passo(S, DT); const D = H.dialogo; if (!D) return
    if (D.riga && !D.riga.chi && D.riga.testo && !D.visto) { D.visto = true; G.errori++; G.log.push(D.riga.testo) }
    if (D.scelta) { if (D.scelta.t > 0.3) { const q = D.scelta.opzioni.find((o) => G.sceglie[o.segno]) ?? D.scelta.opzioni.find((o) => ['si', 'rifai', 'corro'].includes(o.segno)) ?? D.scelta.opzioni[0]; filo.manda('comando', { che: q.che, giu: true }) } } else if (D.riga?.t > 0.7) filo.manda('comando', { che: 'parla', giu: true })
  }
  G.fino = (f, max = 700) => { const da = G.t; while (G.t - da < max && !f(G)) G.passo(); return !!f(G) }
  /** Va da chi dà la missione, si ferma, accetta, la gioca. */
  G.parla = () => { G.passo(); if (H.dialogo) throw Error('Dialogo non richiesto'); filo.manda('comando', { che: 'parla', giu: true }) }
  G.missione = (id, max = 900) => { const g = H.storia.datori.find((q) => q.M.id === id); if (!g) return false; H.storia.no.clear(); S.giro.vai(g.x + g.tx * -3, g.z + g.tz * -3, Math.atan2(g.tx, -g.tz)); S.d.v = 1; G.parla(); if (!G.fino(() => H.storia.ora, 60)) return false; return G.fino(() => !H.storia.ora, max) && H.storia.T.fatte[id] > 0 }
  return G
}
const ricarica = (G, altro) => gioca(JSON.parse(JSON.stringify(G.io)), altro)

// ───────── i dati
if (tocca('resto')) { const segni = (c) => c.filter((b) => typeof b === 'string' && b[0] === '#').map((b) => b.slice(1)), tutti = []
  const guarda = (nome, c, chi) => { const s = new Set([...segni(c), 'fine']); for (const b of c) {
    if (typeof b === 'string' && b[0] === '>' && !s.has(b.slice(1))) tutti.push(`${nome}: manca #${b.slice(1)}`)
    if (Array.isArray(b)) { if (typeof b[1] === 'string' && b[1].length > 76) tutti.push(`${nome}: lunga ${b[1].length} «${b[1]}»`); if (chi && b[0] !== 'bomba' && !chi.includes(b[0])) tutti.push(`${nome}: ${b[0]} non è in scena`) }
    if (b.va && !s.has(b.va)) tutti.push(`${nome}: manca #${b.va}`)
    if (b.scelte) { if (b.scelte.length > 3) tutti.push(`${nome}: troppe scelte`); for (const [f, p, v] of b.scelte) { if (!FIGURE.includes(f)) tutti.push(`${nome}: figura ${f}`); if (!s.has(v)) tutti.push(`${nome}: manca #${v}`); if (typeof p === 'string' && p.split(' ').length > 3) tutti.push(`${nome}: «${p}»`) } if (b.muto && !s.has(b.muto)) tutti.push(`${nome}: manca #${b.muto}`) }
  } }
  for (const M of MISSIONI) { guarda(M.id, M.proposta, [M.chi]); if (!PERSONE[M.chi]) tutti.push(M.chi); for (const t of M.tappe) if (t.scena) guarda(M.id, t.scena, t.chi ?? [M.chi]); if (!M.dove.posto && !T.vie[M.dove.pista]) tutti.push(`pista ${M.dove.pista}`) }
  for (const [k, F] of Object.entries(FINALI)) guarda(k, F.scena, F.chi); for (const [k, q] of Object.entries(TIPI)) guarda(k, q.copione, ['p']); guarda('lite', LITE, ['p'])
  for (const [k, L] of Object.entries(LAVORETTI)) for (const p of L.piste ?? []) if (!T.vie[p]) tutti.push(`${k}: pista ${p}`)
  prova('copioni: battute corte, segni al loro posto, scelte da tre parole', !tutti.length, tutti.slice(0, 6).join(' · '))
  prova('quattro missioni nel capitolo primo, dodici in tre atti e cinque negli ultimi due, ognuna insegna qualcosa', MISSIONI.filter((m) => m.capitolo === 1).length === 4 && MISSIONI.filter((m) => m.capitolo > 1).length === 5 && MISSIONI.filter((m) => m.atto).length === 12 && new Set(MISSIONI.filter((m) => m.atto).map((m) => m.atto)).size === 3 && MISSIONI.every((m) => m.impara)); prova('i vestiti della storia sono nell’armadio', Object.values(CAPI).flat().every((q) => Object.values(ARMADIO).flat().some((c) => c.id === q.id))) }

// ───────── la storia intera, ricaricando fra una missione e l'altra
const FINI = { oro: { scelte: { resta: 1, consegna: 1 } }, corda: { fermati: true, scelte: { pulisco: 1, perdona: 1 } }, conto: { scelte: { conto: 1 }, perde: true }, venduto: { scelte: { vendo: 1 } } }
let dopoOro
if (tocca('finali')) for (const [come, F] of Object.entries(FINI)) {
  let G = gioca(nuovo(), { sceglie: F.scelte, fermati: F.fermati }), t = 0, male = null; const ordine = []
  for (let k = 0; k < MISSIONI.length && !male; k++) {
    const id = G.H.storia.aperte().find((m) => !G.H.storia.T.fatte[m.id])?.id; ordine.push(id); if (id === 'finale' && F.perde) G.livello = false
    if (!G.missione(id)) male = `${id}: ${G.log.join(', ')} (${Math.round(G.t)} s)`; t += G.t; if (!male) G = ricarica(G, { sceglie: F.scelte, fermati: F.fermati, caso: seme(100 + k) })
  }
  const Q = G.io.trama; prova(`storia fino al finale «${come}»`, !male && Q.fine === come && Object.keys(Q.fatte).length === MISSIONI.length, male ?? `${Math.round(t / 60)} min di gioco, ${G.io.monete} monete, ${G.io.pro.miei.length} capi`)
  if (come === 'oro') { dopoOro = G; prova('con la fonduta la scelta resta scritta', Q.scelte.fonduta === 1 && Q.scelte.milo === 0) }
  if (come === 'corda') prova('gli sci puliti e il perdono restano scritti', Q.scelte.fonduta === 0 && Q.scelte.milo === 1)
}
if (!dopoOro) { const io = nuovo(); io.trama = { fatte: Object.fromEntries(MISSIONI.map((m) => [m.id, 3])), scelte: { fonduta: 1, milo: 0, registro: 0, nastro: 1 }, fini: { oro: 1 }, fine: 'oro', epilogo: 'sette', epiloghi: { sette: 1 } }; dopoOro = gioca(io) } // chi prova solo un pezzo parte da un salvataggio a storia finita
if (tocca('finali')) { // dopo un finale si può rifare la Discesa e vederne un altro
  const G = ricarica(dopoOro, { fermati: true }); G.io.trama.scelte.fonduta = 1; const m = G.io.monete; G.missione('finale'); prova('dopo la fine si rifà la Discesa e cambia finale', G.io.trama.fini.oro === 1 && G.io.trama.fini.corda === 1 && G.io.trama.fine === 'corda', Object.keys(G.io.trama.fini).join()); prova('il premio nuovo arriva, quello vecchio non si ripete', G.io.monete > m) }

// ───────── le stesse dodici missioni con le levette, e con lo snowboard: nessuna deve chiedere quello che lì non si può fare
if (tocca('leve')) for (const [nome, q] of Object.entries({ 'sci e levette': { leva: true }, 'snowboard e levette': { leva: true, attrezzo: 'tavola' } })) {
  let G = gioca(nuovo(), { ...q, sceglie: FINI.oro.scelte }); const male = [], errori = {}
  for (const M of MISSIONI) { const ok = G.missione(M.id, 1200); if (G.errori) errori[M.id] = G.log.join(' / '); if (!ok) { male.push(M.id); G.H.storia.lascia?.(); G.io.trama.fatte[M.id] = 1 } G = ricarica(G, { ...q, sceglie: FINI.oro.scelte, caso: seme(31 + male.length) }) }
  prova(`tutta la storia con ${nome}`, !male.length, `${male.length ? 'non riesce: ' + male.join() + ' · ' : ''}${Object.entries(errori).map(([k, v]) => `${k}: ${v}`).join(' · ').slice(0, 900)}`)
}

if (tocca('resto')) {
// ───────── la gara finale chiede tutto quello che si è imparato
{ const corre = (livello, fonduta = 0) => { const G = ricarica(dopoOro, { livello, sceglie: { lascia: 1 } }); G.H.storia.T.scelte.fonduta = fonduta; G.H.storia.T.fini = {}; G.io.trama.fini = G.H.storia.T.fini; G.missione('finale', 500); return !!G.H.storia.T.fini.oro }
  prova('finale: con lamina, linea e uovo si vince al primo colpo', corre(true)); prova('finale: senza uovo si perde', !corre({ lama: true })); prova('finale: senza lamina si perde', !corre({ uovo: true })); prova('finale: stando solo in piedi si perde', !corre(false)) }

// ───────── sbagliare, riprovare, mollare, riprendere
{ const G = gioca(nuovo(), { livello: () => (G.errori >= 2 ? true : false) }); const ok = G.missione('lama'); prova('sbaglia, riprova dal punto raggiunto, e ce la fa', ok && G.errori >= 2 && G.io.trama.fatte.lama < 3, `${G.errori} errori, ${G.io.trama.fatte.lama} stelle`)
  const s = G.fatti.map((e) => e.stato); prova('i fatti «missione» raccontano tutto', s[0] === 'parte' && s.includes('persa') && s.includes('passo') && s.at(-1) === 'fatta', s.join(' ')) }
{ const G = gioca(nuovo(), { sceglie: { segue: 1 } }), saluta = () => { G.filo.manda('comando', { che: 'parla', giu: true }); return !!G.H.dialogo }; const g = G.H.storia.datori.find((q) => q.M.id === 'lama'); G.S.giro.vai(g.x, g.z, 0); G.parla(); G.fino(() => G.H.storia.ora?.t && G.S.d.v > 5)
  const inCorsa = saluta(), t = G.H.storia.ora?.t, s = t?.t; G.livello = () => 'fermo'; G.S.d.v = 0; const daFermo = saluta(); G.fino(() => !G.H.dialogo, 12); const segue = G.H.storia.ora?.t === t && t.t - s < 0.1
  G.S.d.v = 0; G.sceglie = { lascia: 1 }; saluta(); G.fino(() => !G.H.dialogo, 12); prova('con la mano, solo da fermi: si continua o si lascia', !inCorsa && daFermo && segue && !G.H.storia.ora && G.filo.padrone === null, [inCorsa, daFermo, segue, !!G.H.storia.ora].join(' ')) }
{ const G = gioca(nuovo()); G.missione('lama'); const g = G.H.storia.datori.find((q) => q.M.id === 'brodo'); G.S.giro.vai(g.x, g.z, 0); G.parla(); G.fino(() => G.H.storia.ora?.i === 1 && G.H.storia.ora.t?.t > 3); G.H.storia.lascia()
  prova('si molla a metà: tutto libero, il punto resta', !G.H.storia.ora && !G.H.comparse.length && !G.H.cose.length && G.filo.padrone === null && G.io.trama.ora?.tappa === 1, JSON.stringify(G.io.trama.ora))
  G.H.dialogo = null; const nt = G.t; G.fino(() => G.H.dialogo, 12); prova('chi ha appena mollato non viene richiamato subito', !G.H.dialogo, `${Math.round(G.t - nt)} s`)
  const R = ricarica(G); let da = null; R.filo.su('missione', (e) => { if (e.stato === 'parte') da = R.H.storia.ora?.M.id }); const ok = R.missione('brodo'); prova('ricaricando si riprende dal punto raggiunto', ok && da === 'brodo' && !R.fatti.filter((e) => e.stato === 'passo').length < 2, R.fatti.map((e) => e.stato).join(' ')) }
{ const G = gioca(nuovo(), { sceglie: { no: 1 } }), g = G.H.storia.datori[0]; G.S.giro.vai(g.x - g.tx * 4, g.z - g.tz * 4, Math.atan2(g.tx, -g.tz)); G.parla(); G.fino(() => G.H.dialogo, 30); G.fino(() => !G.H.dialogo, 30); prova('si può dire «dopo», e non insiste', !G.H.storia.ora && !G.fino(() => G.H.dialogo, 25)); G.filo.manda('comando', { che: 'parla', giu: true }); prova('ma se lo saluti ti risponde', !!G.H.dialogo) }
{ const G = gioca(nuovo()), g = G.H.storia.datori[0]; G.S.giro.vai(g.x - g.tx * 60, g.z - g.tz * 60, Math.atan2(g.tx, -g.tz)); G.S.d.v = 14; let visto = false; for (let i = 0; i < 600; i++) { G.S.d.v = Math.max(G.S.d.v, 9); G.passo(); visto ||= !!G.H.dialogo } prova('chi passa veloce non viene fermato', !visto) }
{ const G = gioca(nuovo()); G.missione('lama'); G.H.storia.no.clear(); const g = G.H.storia.datori.find((q) => q.M.id === 'smarrito'), h = G.H.storia.datori.find((q) => q.M.id === 'brodo'); G.S.giro.vai(g.x, g.z, 0); G.parla(); G.fino(() => G.H.storia.ora); prova('mai due missioni insieme', G.H.storia.parte(h) === false && G.H.storia.ora.M.id === 'smarrito')
  G.filo.occupa('arresto', 3); prova('l’arresto toglie il posto alla missione senza incastrare niente', !G.H.storia.ora && G.filo.padrone === 'arresto' && G.io.trama.ora?.id === 'smarrito'); G.filo.lascia('arresto'); prova('e dopo si riprende', G.missione('smarrito')) }

// ───────── i salvataggi rotti e quelli vecchi
{ const C = seme(5), R = () => [null, undefined, 0, -1, 1e99, NaN, 'x', '', [], {}, true, { a: 1 }, 'finale', ['lama']][C() * 14 | 0]; let rotti = 0, dove = ''
  for (let k = 0; k < 4000; k++) { const io = { trama: R() }; if (C() < 0.85) { io.trama = {}; for (const c of ['v', 'fatte', 'ora', 'scelte', 'tecnica', 'fine', 'fini', 'gente', 'volte']) if (C() < 0.7) io.trama[c] = C() < 0.4 ? R() : c === 'fatte' ? Object.fromEntries(MISSIONI.filter(() => C() < 0.6).map((m) => [m.id, R()])) : c === 'ora' ? { id: ['lama', 'finale', 'boh', 'ladro'][C() * 4 | 0], tappa: R(), s: R() } : c === 'gente' ? { p0: R(), p1: { b: R(), t: R() } } : { fonduta: R(), oro: R(), lama: R(), consegna: R() } }
    try { const q = ripara(io); JSON.stringify(q); const F = q.fatte; if (Object.keys(F).some((id) => MISSIONI.find((m) => m.id === id).dopo.some((d) => !F[d])) || (q.ora && !(q.ora.tappa >= 0)) || (q.fine && !q.fini[q.fine])) throw new Error('incoerente') } catch (e) { rotti++; dove ||= `${e.message} ${JSON.stringify(io).slice(0, 160)}` } }
  prova('4000 salvataggi rotti: si aprono tutti', !rotti, dove); let gira = 0; for (let k = 0; k < 40; k++) { const io = { ...nuovo(), trama: { fatte: { lama: R(), brodo: R(), smarrito: R() }, ora: { id: 'brodo', tappa: R(), s: R() }, gente: R() } }; const G = gioca(io, { caso: seme(k + 1) }); for (let i = 0; i < 60; i++) G.passo(); gira += G.H.storia.datori.length > 0 } prova('e ci si gioca sopra', gira === 40) }
{ const io = { monete: 73, storia: [{ quando: 1, nome: 'x' }], record: { 'aperta:Saxner I': 61.2 }, livello: 'medio', stelle: [1, 2] }; new Progressi(io); const G = gioca(io); G.missione('lama'); prova('un salvataggio di prima della storia si apre e non perde niente', io.monete > 73 && io.storia.length === 1 && io.record['aperta:Saxner I'] === 61.2 && io.stelle.length === 2 && G.io.trama.fatte.lama > 0) }

// ───────── i lavoretti
{ const visti = {}, falliti = []; for (let k = 0; k < 26; k++) { const G = ricarica(dopoOro, { caso: seme(900 + k * 37) }); for (const g of G.H.storia.datori.filter((q) => !q.storia)) { if ((visti[g.M.lavoro] ?? 0) >= 3) continue; const n = G.io.trama.volte[g.M.lavoro] ?? 0; G.missione(g.M.id, 420); visti[g.M.lavoro] = (visti[g.M.lavoro] ?? 0) + 1; if ((G.io.trama.volte[g.M.lavoro] ?? 0) <= n) { falliti.push(`${g.M.lavoro} su ${g.M.dove.pista}: ${G.log.slice(-2).join('/')}`); G.H.storia.lascia() } } }
  prova('i lavoretti si trovano tutti e si riescono a fare', Object.keys(LAVORETTI).every((k) => visti[k]) && falliti.length <= 1, `${JSON.stringify(visti)} ${falliti.join(' · ')}`); prova('mai più di tre per volta', dopoOro.H.storia.lavoretti.length <= 3) }

// ───────── gli incontri: quanti, quando, e la lite
function passeggia(minuti, { caso = seme(3), socievole = true, S = null, prepara } = {}) { // scende una pista dopo l'altra come in un giro qualunque
  const G = gioca({ ...nuovo(), trama: { fatte: Object.fromEntries(MISSIONI.map((m) => [m.id, 2])), fini: { oro: 1 }, fine: 'oro' } }, { caso }); G.H.incontri.nuovoGiro(); G.H.storia.datori = []; G.H.storia.rinfresca = () => {}; if (S) Object.assign(G.S, S); prepara?.(G); const nomi = Object.keys(T.vie).filter((k) => T.vie[k].lunga > 700), I = G.H.incontri; let via = null, s = 0, scene = 0, dentro = false, inizi = []
  for (let t = 0; t < minuti * 60; t += DT) {
    const d = G.S.d; if (!via || s > via.lunga - 25) { via = T.vie[nomi[caso() * nomi.length | 0]]; s = 2; const [x, z] = via.p(2), [a, b] = via.p(12); G.S.giro.vai(x, z, Math.atan2(a - x, z - b)); t += 45; I.attesa -= 0 } // la seggiovia: tempo che passa senza incontri
    const [x, z] = via.p(s), [a, b] = via.p(s + 14 + d.v), C = I.C, r = C ? Math.hypot(C.x - d.x, C.z - d.z) : 99, e = Math.atan2(Math.sin(Math.atan2(a + 3 * Math.sin(s / 17) - d.x, d.z - b) - (d.corsa ?? d.rotta)), Math.cos(Math.atan2(a - d.x, d.z - b) - (d.corsa ?? d.rotta))) * 57
    G.S.m = G.S.fluida = socievole && C && r < 26 && !G.H.dialogo ? (r > 6 ? corpo({ spigolo: d.v > 2.2 ? Math.max(-45, Math.min(45, Math.atan2(Math.sin(Math.atan2(C.x - d.x, d.z - C.z) - (d.corsa ?? d.rotta)), Math.cos(Math.atan2(C.x - d.x, d.z - C.z) - (d.corsa ?? d.rotta))) * 80)) : 0, largo: d.v > 1 + r * 0.25 ? 1.7 : 1 }, t * 1000) : corpo({ lato: 75 }, t * 1000)) : corpo({ spigolo: Math.max(-35, Math.min(35, e)) }, t * 1000)
    G.S.giro.passo(G.S.fluida, DT); G.H.passo(G.S, DT); if (Math.hypot(x - d.x, z - d.z) > 60) via = null; else while (s < via.lunga && Math.hypot(via.p(s)[0] - d.x, via.p(s)[1] - d.z) > Math.hypot(via.p(s + 2)[0] - d.x, via.p(s + 2)[1] - d.z)) s += 2
    if (socievole && C && r < 8 && d.v < 3.2 && !G.H.dialogo) G.filo.manda('comando', { che: 'parla', giu: true })
    const D = G.H.dialogo; if (D && !dentro) { scene++; inizi.push(t) } dentro = !!D; if (D?.scelta && D.scelta.t > 0.3) G.filo.manda('comando', { che: D.scelta.opzioni[caso() * D.scelta.opzioni.length | 0].che, giu: true })
  }
  return { G, scene, inizi, fatti: I.fatti }
}
{ const a = passeggia(60), b = passeggia(60, { socievole: false, caso: seme(8) }), dist = a.inizi.slice(1).map((t, i) => t - a.inizi[i]).filter((q) => q > 25); prova('un’ora di giro con chi si ferma: né troppi né troppo pochi', a.scene >= 7 && a.scene <= 22, `${a.scene} incontri, ${[...new Set(a.fatti.map((f) => f.tipo))].join(' ')}`); prova('mai uno addosso all’altro', Math.min(...dist) > 90, `il più vicino dopo ${Math.round(Math.min(...dist))} s`); prova('chi tira dritto non viene mai interrotto', b.scene === 0, `${b.scene}`) }
for (const [nome, S, prepara] of [['senza fotocamera', { demo: true }], ['nei primi passi', { passi: {} }], ['in gara', {}, (G) => { G.S.R.extra.gare.attiva = { g: {} } }], ['al cancelletto', {}, (G) => { G.S.R.extra.gare.griglia = { g: {} } }], ['a scuola', {}, (G) => { const p = G.H.passo.bind(G.H); G.H.passo = (S, dt) => p({ ...S, giro: null }, dt) }]]) { const a = passeggia(12, { S, prepara, caso: seme(21) }); a.G.H.comando('parla'); prova(`${nome} non succede niente`, a.scene === 0 && !a.G.H.incontri.C && !a.G.H.dialogo) }
{ const esiti = {}; let max = 0; for (let k = 0; k < 160; k++) { const G = gioca({ ...nuovo() }, { caso: seme(k * 17 + 3) }), C = seme(k + 50); G.S.giro.vai(...T.vie['Saxner I'].p(300), 0); G.H.passo(G.S, DT); const reati = [], colpi = []; G.filo.su('reato', (e) => reati.push(e)); G.filo.su('colpito', (e) => colpi.push(e)); G.filo.su('incontro', (e) => { esiti[e.esito] = (esiti[e.esito] ?? 0) + 1 })
    G.H.incontri.C = null; const P = G.H.persona('p0'); G.H.comparse.length = 0; G.H.incontri.parla('lite', P, { r: 1 + (k % 2) }); let t = 0; while (G.H.dialogo && t < 200) { t += DT; G.S.giro.passo(null, DT); G.H.passo(G.S, DT); const D = G.H.dialogo; if (D?.scelta && D.scelta.t > 0.3 && C() < 0.9) G.filo.manda('comando', { che: D.scelta.opzioni[C() * D.scelta.opzioni.length | 0].che, giu: true }) } max = Math.max(max, t); if (G.H.dialogo || G.filo.padrone) esiti.INCASTRATA = 1 + (esiti.INCASTRATA ?? 0); if (esiti.rissa && !reati.length && !colpi.length && k === 0) esiti.muta = 1 }
  prova('la lite finisce sempre: pace, risata, neve o rissa', !esiti.INCASTRATA && esiti.pace && esiti.rissa && esiti.risata && esiti.calmato && max < 90, `${JSON.stringify(esiti)} al massimo ${Math.round(max)} s`) }
{ const G = gioca(nuovo()); G.S.giro.vai(...T.vie['Saxner I'].p(300), 0); G.H.passo(G.S, DT); G.S.d.v = 0; G.H.gente = { lista: [], spegni() {} }; const n = { i: 1, x: G.S.d.x + 3, z: G.S.d.z, yaw: 0, vivo: true }; G.H.urtato(n); G.sceglie = { cala: 1 }; G.fino(() => G.H.incontri.urto?.t > 2.3, 3); prova('nessuna lite automatica', !G.H.dialogo); G.parla(); prova('chi hai urtato si rialza e te lo dice', G.fino(() => G.H.dialogo, 10) && G.H.dialogo.copione === LITE); G.fino(() => !G.H.dialogo, 60); prova('chiesto scusa: se lo ricorda bene', G.io.trama.gente.p1?.b === 1)
  G.H.urtato({ ...n, i: 2 }); G.S.giro.vai(...T.vie['Saxner I'].p(900), 0); for (let i = 0; i < 60 * 20; i++) G.passo(); prova('scappato via: gli resta il rancore', G.io.trama.gente.p2?.b === -1 && G.io.trama.gente.p2.perche === 'urto'); G.H.urtato({ ...n, bimbo: true }); prova('con i bambini non si litiga', !G.H.incontri.urto) }
{ const G = passeggia(40, { caso: seme(77), prepara: (G) => { for (const k of ['p0', 'p1', 'p2', 'p3', 'p4', 'p5']) G.io.trama.gente[k] = { b: 3, t: 1, perche: '' } } }), R = passeggia(40, { caso: seme(78), prepara: (G) => { for (const k of ['p0', 'p1', 'p2', 'p3', 'p4', 'p5']) G.io.trama.gente[k] = { b: -3, t: 1, perche: 'lasciato' } } }); prova('chi hai aiutato ti saluta, chi hai lasciato te lo rinfaccia', G.fatti.some((f) => f.tipo === 'amico') && R.fatti.some((f) => f.tipo === 'rancore'), `${G.fatti.map((f) => f.tipo).join(' ')} | ${R.fatti.map((f) => f.tipo).join(' ')}`) }

}
const no = righe.filter((r) => !r).length; console.log(no ? `\n${no} NON passate su ${righe.length}` : `\nTutte passate: ${righe.length}`); process.exit(no ? 1 : 0)
