// I premi del bivio e i salvataggi: node prove/bivio-premi.mjs
// Usa il racconto vero di giochi.js e i progressi veri: niente doppioni dopo una caduta, un secondo giro o la riapertura del gioco; i salvataggi vecchi restano interi.
import { campo } from './bivio-guida.mjs'
import { Progressi, ARMADIO, TESORI, VINTI } from '../src/progressi.js'
import { Giochi } from '../src/giochi.js'
import { cervello, BIVIO, monete } from '../src/bivio-bosco.js'
let ko = 0; const prova = (n, ok, d = '') => { if (!ok) ko++; console.log(`${ok ? 'ok ' : 'KO '} ${n} ${d}`) }
const { V, P } = campo(), giorno = () => '2026-12-28', suono = new Proxy({}, { get: () => () => {} })
/** Una partita: apre il salvataggio come fa main.js e riceve gli eventi come fa giochi.js. */
function apri(testo) {
  const io = JSON.parse(testo), disco = { testo }, salva = () => { disco.testo = JSON.stringify(io) }; io.record ??= {}
  const pro = new Progressi(io, salva, giorno), novita = [], detto = []
  const A = { record: io.record, salva, suono, voce: { di() {} }, avviso: (t) => detto.push(t), moneta: (n) => { io.monete = (io.monete ?? 0) + n; salva() }, fatto: (t, q) => { novita.push(...pro.segna(t, q)) } }
  const g = Object.assign(Object.create(Giochi.prototype), { zampillo: { parti() {} }, percorsi: P }), dillo = (e) => g.racconta({ V, ...e }, { d: {} }, A, suono)
  return { io, pro, novita, detto, disco, dillo, fine: (n, extra = {}) => dillo({ tipo: 'fine', tempo: 40, cadute: 0, gioco: [n, 3], fila: 2, ...extra }) }
}
const casco = (G) => G.io.pro.miei.filter((q) => q === 'ghiandaia').length, vuoto = JSON.stringify({ voti: {}, record: {}, monete: 0 })
{ let G = apri(vuoto); prova('all’inizio il casco non si vede nell’armadio', !G.pro.capi('testa').some((q) => q.id === 'ghiandaia')); prova('e non si può prendere', G.pro.prendi('testa', 'ghiandaia') === 'chiuso')
  G.fine(1); prova('prima discesa: via scoperta e un campanaccio su tre', G.io.record['segreto:bivio'] === 40 && G.io.record['gioco:bivio'] === 1 && G.detto.some((t) => t.includes('Scoperto')), G.detto.join(' | ')); prova('niente casco con uno su tre', casco(G) === 0)
  G = apri(G.disco.testo); G.fine(3); G.dillo({ tipo: 'nota', f: 1 }); G.novita.push(...G.pro.segna('moneta', 1)); prova('con tre su tre arriva il casco', casco(G) === 1); prova('annunciato una volta', G.novita.filter((q) => q.nome === VINTI[0].nome).length === 1)
  G.fine(3); G.novita.push(...G.pro.segna('moneta', 1)); prova('rifarlo non lo raddoppia', casco(G) === 1 && G.novita.filter((q) => q.nome === VINTI[0].nome).length === 1); prova('si indossa', G.pro.prendi('testa', 'ghiandaia') === 'addosso' && G.pro.capo('testa').casco.tipo === 'bosco')
  const soldi = G.io.monete, H = apri(G.disco.testo); prova('riaperto: casco ancora addosso, uno solo, nessuna moneta in più', casco(H) === 1 && H.pro.capo('testa').id === 'ghiandaia' && H.io.monete === soldi)
  H.fine(1); prova('una discesa peggiore non toglie il primato', H.io.record['gioco:bivio'] === 3) }
{ const io = JSON.parse(vuoto); io.record['gioco:bivio'] = 3; const G = apri(JSON.stringify(io)); prova('chiuso prima dell’annuncio: riaprendo il casco c’è', casco(G) === 1) }
{ // la moneta rara: la regola vera, passandoci sopra
  const G = apri(vuoto), r = V.su(BIVIO.rara.ramo, BIVIO.rara.s, -1.2), passa = (d = {}) => { const C = cervello(V); C.inizio({ s: 0 }); return C.passo(0.02, { x: r.x, z: r.z, v: 9, ...d }, {}, { s: BIVIO.rara.s, l: V.ramo.nascosta.f(BIVIO.rara.s), a: 0 }).filter((e) => e.tipo === 'volpe') }
  prova('chi è a terra non la prende', !passa({ caduta: { t: 0 } }).length && !TESORI.preso(BIVIO.rara.id)); const e = passa(); prova('la prima volta si prende', e.length === 1); prova('è già scritta prima di pagare', JSON.parse(G.disco.testo).pro.tesori.includes(BIVIO.rara.id)); G.dillo(e[0]); prova('vale cinque monete', G.io.monete === 5)
  prova('ripassando non torna', !passa().length); const H = apri(G.disco.testo); prova('né riaprendo il gioco', !passa().length && TESORI.preso(BIVIO.rara.id) && H.io.monete === 5); apri(vuoto); prova('un’altra partita ha la sua', passa().length === 1) }
{ // un salvataggio di prima del bivio, con i suoi traguardi
  const vie = Object.fromEntries(['slavina', 'sassi', 'grotta', 'gnomi', 'capriolo', 'serpentina'].map((k) => [k, 2])), record = Object.fromEntries([...Object.keys(vie).map((k) => [`segreto:${k}`, 50]), ['tutti:percorsi', 1], ['gioco:tunnel', 9]])
  const base = new Progressi({ record: {}, voti: {} }, () => {}, giorno).p, pro = { ...structuredClone(base), vie, grado: 4, fatti: ['vie6', 'via1'], miei: [...base.miei, 'pompon', 'ghiaccio'], addosso: { ...base.addosso, testa: 'pompon', tuta: 'ghiaccio' } }; delete pro.tesori
  const G = apri(JSON.stringify({ voti: {}, record, monete: 321, pro })); prova('salvataggio vecchio: monete, vestiti, vie e traguardi intatti', G.io.monete === 321 && G.pro.p.addosso.testa === 'pompon' && G.pro.p.addosso.tuta === 'ghiaccio' && Object.keys(G.pro.p.vie).length === 6 && G.pro.p.fatti.includes('vie6') && Array.isArray(G.pro.p.tesori) && casco(G) === 0)
  G.fine(1); prova('il traguardo delle vie non si ripaga', !G.novita.some((q) => q.nome.includes('percorsi segreti'))); prova('chi aveva già completato il gruppo resta premiato una volta', G.io.record['tutti:percorsi'] === 1)
  G.fine(1, { cadute: 2 }); prova('una caduta non toglie stelle', G.pro.p.vie.bivio === 3, `${G.pro.p.vie.bivio}`) }
for (const guasto of [null, 'x', 7, {}, { bivio: 1 }]) { const G = apri(JSON.stringify({ voti: {}, record: {}, pro: { tesori: guasto } })); prova(`tesori rovinati (${JSON.stringify(guasto)}): si riparte da vuoto`, Array.isArray(G.pro.p.tesori) && TESORI.prendi('x') && !TESORI.prendi('x')) }
prova('il casco non è in vendita', ARMADIO.testa.find((q) => q.id === 'ghiandaia').storia === true); prova('le monete normali sono un numero ragionevole', monete(V).length <= 45, monete(V).length)
console.log(ko ? `${ko} KO` : 'tutto ok'); process.exit(ko ? 1 : 0)
