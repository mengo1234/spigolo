// Tutte le battute della storia, delle quattro storie personali e delle prove in pista, con chi le dice: quelle senza una voce SUA già incisa.
// node strumenti/battute-da-incidere.mjs [src/battute-incise.json] [--controlla]   scrive diario/battute-da-incidere.json; --controlla: esce con 1 se ne manca anche una sola.
import { readFileSync, writeFileSync } from 'node:fs'
process.on('unhandledRejection', (e) => { if (!/BASE_URL/.test(e?.message)) throw e }) // i modelli 3D in Node non si caricano: qui non servono
const A = process.argv.slice(2), I = JSON.parse(readFileSync(A.find((a) => !a.startsWith('--')) ?? 'src/battute-incise.json', 'utf8')).frasi, r = '../src/', prendi = (n) => import(r + n)
const { MISSIONI, FINALI, LAVORETTI } = await prendi('trama.js'), { EPILOGHI, DOPO } = await prendi('trama-firma.js'), { PRESENZE, CHIAMATA } = await prendi('trama-valquieta.js'), { TRACCE, VOCI } = await prendi('trama-storie.js'), { PASSANTI } = await prendi('personaggi.js')
const L = new Map(), nudo = (t) => t.replace(/[«»“”]/g, '')
const u = (chi, testo, dove, o = {}) => { if (typeof testo !== 'string' || !chi) return; const suona = o.de ?? testo, k = chi + '/' + suona; if (I[k] || I[chi + '/' + nudo(suona)] || L.has(k)) return; L.set(k, { chi, testo: suona, lingua: o.de ? 'de' : 'it', ...(o.de ? { sottotitolo: testo } : {}), umore: o.u ?? null, dove }) }
const scena = (c, d) => c.forEach((b) => Array.isArray(b) && u(b[0], b[1], d, b[2]))

// ── le frasi scritte dentro le prove (imprese.js, imprese-storie.js): si leggono dal codice, così una nuova non resta muta
const sorgente = ['imprese.js', 'imprese-storie.js'].map((f) => readFileSync('src/' + f, 'utf8')).join('\n').replace(/\/\*.*?\*\//g, ''), classi = {}
for (const p of sorgente.split(/\n(?=(?:export )?class )/).slice(1)) { const [, nome, padre] = p.match(/^(?:export )?class (\w+)(?: extends (\w+))?/); const fine = p.search(/\n}/); classi[nome] = { padre, corpo: fine > 0 ? p.slice(0, fine) : p } }
const { TAPPE } = await prendi('imprese.js'); await prendi('imprese-storie.js'); const tipi = Object.fromEntries(Object.entries(TAPPE).map(([k, c]) => [k, c.name])), testi = (t) => [...t.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]).filter((x) => /[ .!?]/.test(x))
/** Le chiamate radio(chi, che) di una classe e di chi ha sopra, con le parentesi contate. */
function chiamate(nome) { const out = []; for (let k = classi[nome]; k; k = classi[k.padre]) for (let i = 0; (i = k.corpo.indexOf('X.radio(', i)) >= 0;) { let n = 1, j = i += 8, virgola = 0, q = false; for (; n && j < k.corpo.length; j++) { const c = k.corpo[j]; if (c === "'") q = !q; else if (!q) { if ('([{'.includes(c)) n++; else if (')]}'.includes(c)) n--; else if (c === ',' && n === 1 && !virgola) virgola = j } } if (virgola) out.push([k.corpo.slice(i, virgola).trim(), k.corpo.slice(virgola + 1, j - 1)]) } return out }
function prove(q, dove, chi) {
  for (const x of q.radio ?? []) u(x[1], x[2], dove); for (const x of [q.ultimo, q.trovata]) if (x) u(x[0], x[1], dove); for (const [c, x] of Object.entries(q.frasi ?? {})) u(c, x, dove)
  if (!tipi[q.tipo]) throw Error('tappa sconosciuta: ' + q.tipo)
  for (const [voce, che] of chiamate(tipi[q.tipo])) {
    if (/this\.q\.(ultimo|trovata|frasi)|R\[/.test(voce + che)) continue
    const fisso = voce.match(/^'(\w+)'$/)?.[1], campo = voce.match(/this\.q\.(\w+)/)?.[1], riserva = voce.match(/\?\? '(\w+)'/)?.[1], parla = fisso ?? (campo ? q[campo] ?? riserva : null) ?? q.chi ?? chi
    const da = che.match(/this\.q\.(\w+)/)?.[1], sue = da && q[da] ? [q[da]].flat() : testi(che); for (const t of sue) for (const c of [parla].flat()) u(c, t, dove)
  }
}
u(CHIAMATA[0], CHIAMATA[1], 'chiamata'); for (const m of readFileSync('src/palco.js', 'utf8').matchAll(/this\.radio\(PERSONE\.(\w+), '([^']+)'/g)) u(m[1], m[2], 'chiamata')
for (const M of MISSIONI) { scena(M.proposta, M.id); for (const t of M.tappe) { if (t.scena) scena(t.scena, M.id); if (t.tipo) prove(t, M.id + ' in pista', M.chi) } }
for (const [k, f] of Object.entries({ ...FINALI, ...EPILOGHI })) scena(f.scena, 'finale ' + k); for (const q of [...PRESENZE, ...DOPO, ...TRACCE]) scena(q.dice, 'dopo la storia')
// ── i lavoretti: li chiede un passante qualunque
for (const M of Object.values(LAVORETTI)) for (const p of PASSANTI) { for (const t of [...M.chiede, ...M.grazie]) u(p.id, t, 'lavoretti'); for (const t of ['Va bene, non importa.', 'Ok. Chiedo a qualcun altro.', 'Capisco. Buona discesa.']) u(p.id, t, 'lavoretti'); const q = M.fai(1); if (q.tipo) prove({ ...q, chi: q.chi ?? p.id }, 'lavoretti in pista', p.id) }
// ── le voci che girano: le può dire ogni passante che non c'entra, quindi ognuno la sua
{ const s = readFileSync('src/incontri.js', 'utf8'), da = s.indexOf('\n  voce: {'), blocco = s.slice(da, s.indexOf("esito: 'zitto' }] }", da)); if (da < 0) throw Error('manca l’incontro «voce»')
  for (const p of PASSANTI) { for (const v of VOCI) if (!v.non?.includes(p.id)) u(p.id, v.dice, 'voci di paese', { u: 'serio' }); for (const riga of blocco.matchAll(/\['p', una\(\[(.*?)\]\)(?:, \{([^}]*)\})?/g)) for (const t of testi(riga[1])) u(p.id, t, 'voci di paese', { u: riga[2]?.match(/u: '(\w+)'/)?.[1] }) } }

// ── chi riprende una missione lasciata a metà (src/storia.js, propone): due frasi per ognuno che dà una missione
{ const codice = readFileSync(new URL('../src/storia.js', import.meta.url), 'utf8').match(/const copione = riprende \? (.*) : M\.proposta/)?.[1] ?? '', frasi = [...codice.matchAll(/\[M\.chi, '([^']+)'/g)].map((m) => m[1]); if (frasi.length !== 2) throw Error('storia.js: non trovo le due frasi di chi riprende una missione'); for (const M of MISSIONI) for (const f of frasi) u(M.chi, f, 'riprende') }

// ── la voce che annuncia la missione finita (src/palco.js, fatta): si cerca col titolo, ma dice una frase vera, giusta qualunque scelta sia stata fatta. Chi finisce con un epilogo porta il titolo dell'epilogo.
const ANNUNCI = {
  'Il palo quattro': ['Il primo giro di pali è finito. Il quattro, però, ronza ancora.', 'serio'], 'Sotto la neve': ['Adesso lo sai anche tu: sotto la neve c’è qualcosa che ronza.', 'preoccupato'], 'Fare finta di niente': ['Sei arrivato in fondo con la faccia di chi non sa niente. Bravo, ma non farci l’abitudine.', 'sornione'],
  'Uno dei nostri': ['Hai scelto di chi fidarti. Adesso sai anche chi pagava il conto.', 'serio'], 'La giacca buona': ['La giacca ti sta bene. Quello che hai appena sentito, molto meno.', 'serio'], 'Cercavo il bagno': ['I fogli li hai trovati. Il bagno, ancora no.', 'sornione'],
  'Giovedì': ['La neve si è fermata. Adesso bisogna raccontare com’è andata davvero.', 'serio'], 'Gente che c’era': ['Hai chiesto aiuto, e qualcuno ha risposto. Adesso non sei più solo.', 'serio'],
  'Zero': ['Zero. Sul registro è tutto a posto. Di notte, un po’ meno.', 'triste'], 'Sette': ['Sette. È il numero vero, e adesso è scritto.', 'serio'], 'Una riga per volta': ['Una riga per volta, l’avete scritta tutti insieme.', 'felice'],
  'La macchia': ['Adesso il segreto di Toni è anche tuo. Tienilo con cura.', 'serio'], 'Tutto bianco': ['Siete arrivati tutti e due. Oggi, lassù, non ci vedeva nessuno.', 'sornione'], 'Via libera': ['La lezione è finita. Da oggi, prima di dire via libera, si guarda due volte.', 'serio'],
  'Lezione di sconfitta': ['Perdere bene è più difficile che vincere. Però stai imparando.', 'sornione'], 'La slitta storta': ['La slitta è arrivata in fondo. Storta, ma è arrivata!', 'felice'], 'Secondo posto': ['La gara è finita. Com’è andata davvero, lo sapete in pochi.', 'sornione'],
  'Turno di notte': ['Il turno è finito, la strada è aperta e il tè è ancora caldo.', 'serio'], 'Il palo nove': ['Il palo nove non sta zitto. Adesso lo sapete in due.', 'preoccupato'], 'La sbarra': ['Rosa è passata. Il resto è scritto sul registro.', 'serio'],
  'Fuori campo': ['Le riprese sono finite. La parte che conta è rimasta fuori campo.', 'serio'], 'Undici minuti': ['Undici minuti sotto la neve. Poi ha respirato.', 'serio'], 'Dodici secondi': ['Dodici secondi di video. Qualcuno se li ricorderà per sempre.', 'triste'],
}
for (const { titolo } of [...MISSIONI.filter((M) => !M.tappe.some((t) => t.finale)), ...Object.values(FINALI), ...Object.values(EPILOGHI)]) { const chiave = titolo + '. Fatta!'; if (I[chiave]) continue; const [testo, umore] = ANNUNCI[titolo] ?? []; if (!testo) throw Error('manca l’annuncio di «' + titolo + '»'); L.set(chiave, { chi: 'speaker', testo, chiave, lingua: 'it', umore, dove: 'premi' }) }

const v = [...L.values()]; writeFileSync('diario/battute-da-incidere.json', '[\n' + v.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n'); const n = {}, d = {}; v.forEach((x) => { n[x.chi] = (n[x.chi] ?? 0) + 1; d[x.dove] = (d[x.dove] ?? 0) + 1 })
console.log(v.length ? `${v.length} battute senza la loro voce` : 'Ogni battuta ha la voce di chi la dice', JSON.stringify(n), JSON.stringify(d), v.reduce((a, b) => a + b.testo.length, 0), 'lettere'); process.exit(A.includes('--controlla') && v.length ? 1 : 0)
