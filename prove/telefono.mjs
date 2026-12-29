// Il telefono senza schermo: batteria, campo, messaggi, contatti. node prove/telefono.mjs
import { Telefono, riparaTelefono, tacche, gradi, orario, RISPARMIO, MINIMO, CALMA, chiScrive } from '../src/telefono.js'
import { MESSAGGI } from '../src/telefono-messaggi.js'
import { MISSIONI } from '../src/trama.js'
let n = 0, male = 0; const ok = (che, si, dati = '') => { n++; if (!si) { male++; console.log('NO', che, dati) } }
const nuova = (io = {}, q = {}) => { const visti = [], ric = []; const T = new Telefono({ io, arriva: (M) => visti.push(M.id), ricorda: (id, k) => ric.push([id, k]), ...q }); return { T, io, visti, ric } }
const X = (aperte = [], fatte = {}, gente = {}) => ({ apre: (id) => aperte.includes(id), fatte, gente, scelte: {}, volte: {} })
const Q = (q = {}) => ({ stazione: 40, bosco: 0, alto: false, caldo: false, quota: 1800, h: 10, meteo: 'sereno', vento: 0.5, occupato: false, x: X(), ...q })
const corri = (T, s, q) => { for (let i = 0; i < s * 5; i++) T.passo(0.2, q) }

{ // i dati
  const ids = new Set(MESSAGGI.map((m) => m.id)); ok('ogni messaggio ha un nome suo', ids.size === MESSAGGI.length)
  for (const M of MESSAGGI) {
    ok(`${M.id}: chi scrive esiste`, !!chiScrive(M.da) || ['ilse', 'kassian', 'thea', 'loris'].includes(M.da), M.da) // questi quattro arrivano col ramo della trama
    for (const r of M.risposte ?? []) ok(`${M.id}: risposta intera`, r.length === 3 && r[0] && r[1] && Math.abs(r[2]) <= 1)
    if (M.foto) ok(`${M.id}: ringrazia per la foto`, !!M.grazie)
    try { M.quando({ ...X(), meteo: 'sereno', h: 10, batt: 100 }) } catch (e) { ok(`${M.id}: condizione`, false, e.message) }
  }
  for (const m of MISSIONI) ok(`${m.id}: qualcuno te la scrive`, MESSAGGI.some((M) => M.porta === m.id))
}
{ // campo e gradi
  ok('alla stazione prende tutto', Math.round(tacche({ stazione: 20 })) === 4); ok('in fondo al bosco non prende', Math.round(tacche({ stazione: 1200, bosco: 0.95 })) === 0, tacche({ stazione: 1200, bosco: 0.95 }))
  ok('in pista lontano prende poco ma prende', tacche({ stazione: 1300 }) >= 1); ok('in seggiovia prende', tacche({ stazione: 900, bosco: 1, alto: true }) === 4)
  ok('più in alto fa più freddo', gradi(2500, 12, 'sereno') < gradi(1500, 12, 'sereno')); ok('la bufera è più fredda', gradi(1800, 12, 'bufera') < gradi(1800, 12, 'sereno'))
  ok('orario', orario(9.5) === '9:30' && orario(24.05) === '0:03' && orario(-1) === '23:00', [orario(9.5), orario(24.05), orario(-1)])
}
{ // batteria
  const a = nuova().T, b = nuova().T; corri(a, 600, Q({ quota: 1500, h: 15 })); corri(b, 600, Q({ quota: 2500, h: 3, meteo: 'bufera' })); ok('il gelo scarica di più', b.T.batt < a.T.batt - 5, `${a.batteria} ${b.batteria}`)
  ok('dieci minuti non la finiscono', b.T.batt > 40, b.batteria); corri(b, 20000, Q({ meteo: 'bufera', x: X() })); ok('non si spegne mai', b.T.batt === MINIMO && b.risparmio); const p = b.previsto; corri(b, 5, Q({ meteo: 'sereno' })); ok('in risparmio il meteo resta vecchio', b.previsto === p)
  corri(b, 60, Q({ caldo: true })); ok('al caldo riprende', b.T.batt > 50 && !b.risparmio, b.batteria)
}
{ // messaggi
  const { T, visti, ric } = nuova(); corri(T, 5, Q({ x: X(['lama']) })); ok('non subito', !visti.length); corri(T, 8, Q({ x: X(['lama']) })); ok('Toni scrive', visti.join() === 'lama', visti)
  corri(T, 5, Q({ x: X(['lama', 'brodo']) })); ok('uno per volta', visti.length === 1); corri(T, CALMA + 5, Q({ x: X(['lama', 'brodo']), occupato: true })); ok('non mentre qualcuno parla', visti.length === 1); corri(T, CALMA + 5, Q({ x: X(['lama', 'brodo']) })); ok('poi Greta', visti.join() === 'lama,brodo', visti)
  ok('due da leggere', T.nuovi === 2); T.leggi('toni'); ok('letto', T.nuovi === 1); ok('risposta', T.rispondi('lama', 0) && !T.rispondi('lama', 1)); ok('se lo ricorda', ric.join() === 'toni,1', ric); ok('ti riscrive', T.ritorno(T.T.arrivati[0]) === MESSAGGI[0].risposte[0][1])
  corri(T, 200, Q({ x: X(['lama', 'brodo']) })); ok('mai due volte', visti.length === 2, visti)
}
{ // concordato con la trama: chi chiamava non scrive più a cose fatte, e ognuno scrive solo quando lo conosci
  for (const id of ['ladro', 'versante']) { const { T, visti } = nuova(); corri(T, 90, Q({ x: X([id], { [id]: 3 }) })); corri(T, 90, Q({ x: { ...X([id]), ora: { id } } })); ok(`${id}: presa o finita non arriva`, !visti.includes(id), visti); corri(T, 60, Q({ x: X([id]) })); ok(`${id}: se ti aspetta arriva`, visti.includes(id), visti) }
  const c = (id, x) => !!MESSAGGI.find((M) => M.id === id).quando({ ...X(), batt: 100, h: 10, meteo: 'sereno', ...x })
  ok('Milo non scrive prima di conoscerti', !c('batteria', { batt: 10 }) && c('batteria', { batt: 10, fatte: { trucchi: 1 } })); ok('né se non l’hai perdonato', !c('batteria', { batt: 10, fatte: { trucchi: 1, ladro: 1 }, scelte: { milo: 0 } }) && c('batteria', { batt: 10, fatte: { trucchi: 1, ladro: 1 }, scelte: { milo: 1 } }))
  ok('la Valquieta tace negli altri finali', c('v-bufera', { meteo: 'bufera' }) && c('v-bufera', { meteo: 'bufera', epilogo: 'zero' }) && !c('v-bufera', { meteo: 'bufera', epilogo: 'altro' })); ok('Ilse scrive dopo la telefonata', !c('timbro', { apre: () => true }) && c('timbro', { apre: () => true, turno: 1 }))
}
{ // dopo le scelte delle quattro storie: ogni esito ha i suoi, mai quelli dell'altro, e mai prima che la storia sia finita
  const E = [['lezione', 'occhi', 1, 'dopo-occhi-toni'], ['lezione', 'occhi', 0, 'dopo-colpa-marta,dopo-colpa-toni'], ['domenica', 'gara', 1, 'dopo-primo-nives,dopo-primo-rudi'], ['domenica', 'gara', 0, 'dopo-secondo-rudi,dopo-secondo-nives'], ['sbarra', 'sbarra', 1, 'dopo-chiusa-otto'], ['sbarra', 'sbarra', 0, 'dopo-aperta-otto'], ['scheda', 'video', 1, 'dopo-video-cardamone,dopo-video-milo'], ['scheda', 'video', 0, 'dopo-cancellato-milo,dopo-cancellato-cardamone']]
  for (const [m, s, k, attesi] of E) for (const finita of [true, false]) { const { T, visti } = nuova(); corri(T, 200, Q({ x: { ...X([], finita ? { [m]: 3 } : {}), scelte: { [s]: k } } })); ok(`${s} ${k}, ${finita ? 'finita' : 'a metà'}`, visti.join() === (finita ? attesi : ''), visti) }
  const { T, visti } = nuova(); corri(T, 200, Q({ x: { ...X([], { sbarra: 3 }), scelte: { sbarra: 0 }, epilogo: 'tutti' } })); ok('a pali spenti Otto non scrive «zero»', !visti.length, visti)
}
{ // senza campo
  const { T, visti, ric } = nuova(), buio = Q({ stazione: 1300, bosco: 1, x: X(['lama', 'brodo']) }); corri(T, 120, buio); ok('nel bosco non arriva niente', !visti.length && T.segnale === 0, [visti, T.segnale]); corri(T, 20, Q({ x: X(['lama']) })); ok('uscito dal bosco arriva', visti.length === 1)
  corri(T, 20, buio); T.rispondi('lama', 0); ok('la risposta aspetta', T.T.arrivati[0].attesa && !ric.length && T.ritorno(T.T.arrivati[0]) === null); corri(T, 10, Q()); ok('poi parte', !T.T.arrivati[0].attesa && ric.length === 1)
}
{ // vecchi salvataggi
  const tutte = Object.fromEntries(MISSIONI.map((m) => [m.id, 3])), { T, visti } = nuova(); corri(T, 1800, Q({ x: X([], tutte) })); ok('chi ha già finito la storia non viene sommerso', visti.length <= 6, visti)
  for (const v of [null, 3, [], { batt: 'x', arrivati: 7 }, { batt: 900, arrivati: [null, { id: 'boh' }, { id: 'lama', r: 99, foto: 4 }, { id: 'lama' }] }]) { const io = { telefono: v }, t = riparaTelefono(io); ok('salvataggio rotto', t.batt >= MINIMO && t.batt <= 100 && Array.isArray(t.arrivati) && t.arrivati.length <= 1, JSON.stringify(v)); JSON.parse(JSON.stringify(io)) }
  const io = { telefono: { batt: 8, visto: Date.now() - 9 * 3600e3, arrivati: [] } }; ok('la notte si ricarica', riparaTelefono(io).batt === 100); ok('fra due partite no', riparaTelefono({ telefono: { batt: 8, visto: Date.now(), arrivati: [] } }).batt === 8 && 8 < RISPARMIO)
}
{ // contatti
  const { T } = nuova(), L = T.contatti(X([], { lama: 3 }, { greta: { b: -2, perche: 'urto' }, sepp: { b: 2 } }), MISSIONI, { milo: { id: 'chi:milo', titolo: 'Trucchi' } }), di = (id) => L.find((c) => c.chi.id === id)
  ok('chi ti cerca sta in cima', L[0].chi.id === 'milo', L[0]?.chi.id); ok('Greta è arrabbiata', di('greta').umore === 'Ce l’ha con te' && /scontro/.test(di('greta').ricordo)); ok('Luis si fida', di('sepp').umore === 'Si fida di te'); ok('Toni ricorda che cosa avete fatto', /Con te: /.test(di('toni').ricordo)); ok('chi non conosci non c’è', !di('volpe'))
}
console.log(male ? `${male} NON VA su ${n}` : `tutto ok, ${n} controlli`); process.exit(male ? 1 : 0)
