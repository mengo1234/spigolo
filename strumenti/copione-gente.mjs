// Il copione di chi non ha un nome, dei carabinieri del fermo, dei lavori in auto, dei venditori e di Bomba in giro: ogni frase per ogni voce che può dirla.
// node strumenti/copione-gente.mjs [--tutte]   scrive strumenti/battute-gente.json con quelle ancora senza voce (--tutte: anche le altre).
import { readFileSync, writeFileSync } from 'node:fs'
import { frasiVicine, dialoghiVicini } from './frasi-vicine.mjs'
import { VOCI_PER } from '../src/voci-gente.js'
import { FRASI } from '../src/frasi.js'
import { RISPOSTE, GESTI } from '../src/risposte-bomba.js'
import { RISPOSTE as TRAMA } from '../src/bomba-risposte.js'
process.on('unhandledRejection', (e) => { if (!/BASE_URL/.test(e?.message)) throw e })
const I = JSON.parse(readFileSync('src/battute-incise.json', 'utf8')).frasi, tutte = process.argv.includes('--tutte')
const TEDESCO = /[äöüßÄÖÜ]|\b(Ich|ich|ist|Ist|Mein|mein|Meine|Das|das|Die|die Piste|Schau|schau|Danke|Bitte|bitte|Halt|Hilfe|Achtung|Alles|Servus|Prost|Noch|noch|Griaß|Also|Hier|Hey|He|Kommt|Warte|Warten|Los|Jetzt|Endlich|Geschafft|Zwei|Zweimal|Kurze|Gehen|Herrlich|Pass|Gleich|Nicht|Es|Moment, bitte|Kaiserschmarrn|Vergiss|Schon|Schön|runter|Weiter|Wir|wir|Du|du|Kannst|Von|Oje|Tut|Links|Rechts|Ja|Nein|Alle|Vorsicht|Mach|Komm|Wo|Was|Der|Den|Sie|auf|und|Bleib|Nix|Zu|Pistenrettung|Geht|Lawine|Zehn|Erst)\b/
const ORIGINI = new Set(); for (const F of Object.values(FRASI)) for (const P of F[1] ? Object.values(F) : [F]) for (const t of P.turista ?? []) ORIGINI.add(t)
const tedesco = (t, motivo) => (ORIGINI.has(t) || /tedeschi/.test(motivo) ? TEDESCO.test(t) : /^(Halt! Das|Lass mich|Hilfe! Ich|He! Die|Noch a|Prost|Servus|Griaß|Grüß)/.test(t))
/** motivo → [umore, suono]. laugh, breath e sigh sono suoni che il modello sa fare: pochi, dove una persona li farebbe davvero. */
const TONO = [
  [/^palla (ride|bimbo)|^vernice ride/, 'felice'], [/^palla (vendetta|insegue)|^vernice preso/, 'sornione'], [/^palla caduta|^vernice (arrabbiato|insegue)/, 'arrabbiato'], [/^palla|^vernice pulisce/, 'seccato'], [/^vernice maschera/, 'preoccupato'],
  [/^(hockey-lago|birilli-ghiaccio)/, 'felice'],
  [/^(urtato|male|lite|rinfaccia|occupanti-auto|autisti|lotta|in-giro|corpi-lama|gente-lama|tradisce)/, 'arrabbiato'], [/^(sfiorato|riconosce|scampata|sentieroBrontola|borbotta|nega|nonbasta|riparte-auto|panico|cubi)/, 'seccato'], [/^(valanga|attento|passaPiano|investire|gatto|chiedeMale|altroATerra|tuATerra|tuttoBene|scuolaPiano|dilà|paura|scansa-gente)/, 'preoccupato'],
  [/^(sentieroFiato|riposa|seduto)/, null, 'breath'], [/^(liteChiude|alza|male1)/, 'seccato', 'sigh'], [/^(superato|ripassa|saputo|offre|cammino|posto|scambio|filmo|spettatore|eccolo|forse|rifiutato|ripagato)/, 'sornione'], [/^(sentieroArrivo|sentieroPanorama|sentieroSaluto|sentieroSalutaTe|eccoti|partiamo|siamoQui|prost|ciao|grazie|posto|scusaAccetta)/, 'felice'], [/^(scusa|caduto|soccorso|chiamaSoccorso|notizie|avvisa|copre)/, 'serio'],
]
const BOMBA = { saluto: 'felice', scusa: null, scontro: 'preoccupato', insulto: 'sornione', bene: 'sornione', grazie: 'felice', sfida: 'felice', agente: 'serio', aiuto: 'preoccupato', prego: 'felice', urtato: 'seccato', caduta: 'triste' }
const RIDE = new Set(['A Pasqua ci arriviamo.', 'Ho vinto!', 'Bella tirata.', 'Lo sci è arrivato prima di lui.', 'Io! No, è una roccia.', 'Ne ho visti tre così, oggi.', 'Ho visto di peggio.', 'Questa la racconto diversa.', 'Ah! Il collega non ride mai, ma era buona.', 'Questa me la rivendo in caserma.'])
/** Le frasi corte che si sentono più spesso hanno due letture. */
const SPESSO = /^(sfiorato|urtato|passo(Destra|Sinistra)|sentiero(Saluto|SalutaTe|Grazie)|scansa-gente|bomba)/

const L = new Map(), u = (voce, q, dialogo) => { const k = voce + '/' + q.testo; if (dialogo && L.has(k)) L.get(k).anche = q.dove; if (!L.has(k) && (tutte || !I[k])) L.set(k, { chi: voce, chiave: k, ...q }) }
for (const q of await frasiVicine()) {
  const [, umore = null, suono] = TONO.find(([r]) => r.test(q.motivo)) ?? []; const de = tedesco(q.testo, q.motivo)
  for (const v of q.voci ?? VOCI_PER[q.chi]) { const bimbo = v[0] === 'b' && v.length === 2; u(v, { testo: q.testo, lingua: de ? 'de' : 'it', umore: bimbo && umore !== 'preoccupato' ? 'felice' : umore, ...(RIDE.has(q.testo) ? { suono: 'laugh' } : suono && !de && !bimbo ? { suono } : {}), dove: q.motivo, ...(SPESSO.test(q.motivo) && q.testo.length < 20 ? { letture: 2 } : {}) }) }
}
for (const [m, T] of Object.entries(RISPOSTE)) for (const t of T) u('bomba', { testo: t, lingua: 'it', umore: BOMBA[m], ...(RIDE.has(t) ? { suono: 'laugh' } : {}), dove: 'bomba ' + m, ...(t.length < 14 ? { letture: 2 } : {}) })
for (const T of Object.values(TRAMA)) for (const q of T) u('bomba', { testo: q.testo, lingua: 'it', umore: q.u, forza: q.f, dove: 'bomba risposte' })
for (const q of await dialoghiVicini()) if (!(q.chi === 'bomba' && GESTI.has(q.testo))) u(q.chi, { testo: q.testo, lingua: /^(Ja, schön)/.test(q.testo) ? 'de' : 'it', umore: /^banco carne/.test(q.da) ? (/ama|bella/.test(q.da) ? 'felice' : /rovinata|andata/.test(q.da) ? 'seccato' : 'sornione') : q.chi === 'fermo-pichler' ? 'serio' : q.chi === 'fermo-sanna' || q.chi === 'fermo-rinaldi' ? 'sornione' : null, ...(RIDE.has(q.testo) ? { suono: 'laugh' } : {}), dove: q.da }, true)
const o = []; for (const { letture = 1, ...q } of L.values()) for (let k = 0; k < letture; k++) o.push(k ? { ...q, lettura: k } : q)
writeFileSync('strumenti/battute-gente.json', '[\n' + o.map((q) => JSON.stringify(q)).join(',\n') + '\n]\n')
const conta = {}; for (const q of o) conta[q.chi] = (conta[q.chi] ?? 0) + 1; console.log(o.length, 'battute,', Math.round(o.reduce((s, q) => s + 0.5 + q.testo.length / 15, 0) / 60), 'minuti circa', conta, 'tedesche', o.filter((q) => q.lingua === 'de').length)
if (process.argv.includes('--de')) console.log([...new Set(o.filter((q) => q.lingua === 'de').map((q) => q.testo))].join(' | '), '\nTURISTA IN ITALIANO:', [...ORIGINI].filter((t) => !tedesco(t, '')).join(' | '))
process.exit(0)
