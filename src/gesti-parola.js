// Dalle parole ai gesti: legge una battuta e dice dove cade l'accento, che senso ha e quali parole meritano una mano. Solo logica, niente grafica.
// I tempi non si inventano qui: ogni colpo ha il posto della sua lettera (0..1 lungo la frase) e l'istante vero lo dà la voce (labbra-voce.js),
// oppure, se la chat del parlato li offre, gli accenti misurati sull'audio (Voce.accenti).
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const pulita = (p) => p.toLowerCase().normalize('NFC').replace(/[^a-zà-öø-ÿß’']/g, '')
/** Un numero stabile da una scritta: la stessa battuta ha sempre lo stesso carattere, ma due persone la dicono in modo diverso. */
export const seme = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296 }

// Il senso delle parole, in italiano e in tedesco. L'ordine conta: vince il primo che la riconosce.
const SENSI = Object.entries({
  alt: 'aspetta aspetti aspettate fermo ferma fermi fermati piano calma calmo calmati attento attenta attenti attenzione basta stop silenzio zitto zitta halt warte wartet langsam vorsicht ruhig genug',
  saluto: 'ciao salve buongiorno buonasera benvenuto benvenuta arrivederci addio servus hallo grüß griaß pfiat tschüss willkommen',
  grazie: 'grazie scusa scusi scusate scusami perdono prego danke bitte entschuldigung verzeihung',
  dubbio: 'forse boh mah chissà magari dipende insomma circa vielleicht wohl naja keine-ahnung',
  nega: 'no non mai niente nessuno nessuna nulla neanche nemmeno senza nein nicht nie niemand kein keine nichts',
  la: 'là lì laggiù lassù lontano dietro avanti oltre sopra sotto giù su destra sinistra quello quella quelli laggiu dort da-oben unten oben drüben hinten',
  qui: 'qui qua ecco guarda guardi guardate vedi senti questo questa questi hier schau schaut dieser diese',
  grande: 'tutto tutta tutti tutte grande grandi enorme immenso mondo montagna montagne valle neve sempre ovunque tanto tanta tanti mille cento alles alle groß große berg berge immer viel',
  piccolo: 'poco poca piccolo piccola appena solo soltanto quasi attimo momento minuto pezzetto filo dettaglio preciso esatto esattamente klein wenig nur genau moment',
  conta: 'uno due tre quattro cinque primo prima secondo seconda terzo ultimo ultima eins zwei drei erste zweite',
  poi: 'poi dopo quindi allora intanto finché invece oppure ancora dann danach also später',
  forza: 'forza dai vai andiamo muoviti sbrigati subito vinci vincere veloce pronti pronto los schnell gemma auf',
  io: 'io me mio mia miei mie noi nostro nostra ich mich mir mein meine wir unser',
  tu: 'tu te tuo tua tuoi tue voi vostro lei suo du dich dir dein deine ihr',
  pensa: 'so sapevo penso pensavo credo ricordo ricordi idea capito capisci testa sai weiß denke glaube verstehst',
}).flatMap(([s, L]) => L.split(' ').map((p) => [p.replace('-', ' '), s])), SENSO = new Map()
for (const [p, s] of SENSI) if (!SENSO.has(p)) SENSO.set(p, s)
// Parole di servizio: non portano mai l'accento della frase.
const VUOTE = new Set('il lo la i gli le un uno una di a da in con su per tra fra e o ed ma se che chi cui del dello della dei degli delle al allo alla ai agli alle dal dalla dai nel nella nei nelle sul sulla sui sulle mi ti ci vi si ne è ho ha hai c’è come più anche der die das ein eine und oder aber wenn dass zu im am mit von auf für ist hat'.split(' '))
const VOCALE = /[aeiouyäöüàèéìòóù]/i
/** La lettera su cui cade l'accento: quella segnata, o la penultima vocale. */
function accento(parola) {
  const segnata = parola.search(/[àèéìòóù]/i); if (segnata >= 0) return segnata
  const V = []; for (let i = 0; i < parola.length; i++) if (VOCALE.test(parola[i]) && !(i && VOCALE.test(parola[i - 1]))) V.push(i)
  return V.length > 1 ? V.at(-2) : V[0] ?? 0
}
const NOTE = new Map() // le battute già lette: chi le ripete non le rilegge
/** La battuta letta: { lungo, parole: [{ da, a, colpo, peso, senso, frase }], frasi: [{ da, a, tono, prima }] }; da, a, colpo sono posti 0..1 lungo il testo. */
export function leggi(testo) {
  let L = NOTE.get(testo); if (L) return L
  const n = Math.max(1, testo.length), parole = [], frasi = []; let inizio = 0, frase = 0
  const chiudi = (a, tono) => { if (parole.some((p) => p.frase === frase)) { frasi.push({ da: inizio / n, a: a / n, tono }); frase++ } inizio = a }
  for (const m of testo.matchAll(/([\p{L}\p{N}’']+)|([.!?…]+|[,;:–—-](?=\s|$))/gu)) {
    if (m[2]) { chiudi(m.index + m[0].length, /\?/.test(m[2]) ? 'domanda' : /!/.test(m[2]) ? 'forte' : /…|\.\./.test(m[2]) ? 'sospesa' : m[2][0] === '.' ? 'ferma' : 'continua'); continue }
    const p = m[0], q = pulita(p), senso = /\d/.test(p) ? 'conta' : SENSO.get(q) ?? null, vuota = VUOTE.has(q)
    parole.push({ da: m.index / n, a: (m.index + p.length) / n, colpo: (m.index + accento(p)) / n, senso, frase, peso: vuota && !senso ? 0.05 : 0.35 + Math.min(0.35, p.length * 0.035) + (senso ? 0.3 : 0) + (p.length > 2 && p === p.toUpperCase() && /\p{L}/u.test(p) ? 0.3 : 0) })
  }
  chiudi(n, 'ferma')
  for (const [i, f] of frasi.entries()) { // l'accento della frase italiana sta in fondo: l'ultima parola piena pesa di più
    const P = parole.filter((p) => p.frase === i), piene = P.filter((p) => p.peso > 0.1); if (piene.length) piene.at(-1).peso += 0.28; if (f.tono === 'forte') for (const p of piene) p.peso += 0.12
    f.prima = i ? frasi[i - 1].a : 0
  }
  L = { lungo: n, parole, frasi }; if (NOTE.size > 400) NOTE.clear(); NOTE.set(testo, L); return L
}
/** Lo spartito di una battuta per chi la dice: pochi gesti chiari, non uno per parola.
 *  dura: secondi; energia 0..1 e pausa (secondi fra un gesto e l'altro) vengono dal carattere e dall'umore; seme: cambia ogni volta che si parla.
 *  Torna { colpi: [{ u, senso, forza, tiene }], cenni: [{ u, forza }], frasi } in ordine. tiene: fino a dove la mano resta su (0..1). */
/** Un colpo arrivato troppo tardi per la sua parola: fra quanto cade il primo accento che la mano fa ancora in tempo a prendere, senza pestare il colpo dopo. null se non c'è. */
export function dopo(A, prossimo = 9) {
  for (const e of A?.lista ?? []) { const q = e.t - A.ora; if (q > 0.52 && q < 1.4 && q < prossimo - 0.8) return q } return null
}
export function spartito(testo, dura, { energia = 0.5, pausa = 2.2, sorte = 0, rabbia = 0, triste = 0 } = {}) {
  const L = leggi(testo), colpi = [], cenni = [], d = Math.max(0.5, dura), S = seme(testo) * 90 + sorte * 7.3
  const vuole = L.parole.map((p, i) => ({ ...p, voto: p.peso + (caso(S + i * 1.9) - 0.5) * 0.3 + rabbia * 0.15 })).sort((a, b) => b.voto - a.voto)
  const passo = pausa * (1 - 0.3 * rabbia) * (1 + 0.5 * triste), quanti = Math.max(1, Math.round(d / passo + (caso(S + 5) - 0.5) * 0.8))
  for (const p of vuole) {
    if (colpi.length >= quanti || p.voto < 0.42 + 0.25 * (1 - energia)) break
    if (p.colpo * d < (d > 2 ? 0.8 : 0.18) && d > 1.6) continue // la mano ci mette mezzo secondo, e l'accento vero si sa dopo un terzo
    if (colpi.some((c) => Math.abs(c.u - p.colpo) * d < passo * 0.62)) continue
    const F = L.frasi[p.frase]; let senso = p.senso; if (!senso && F?.tono === 'domanda' && p.colpo > F.a - 0.35 * (F.a - F.da)) senso = 'domanda'
    colpi.push({ u: p.colpo, i: L.parole.findIndex((q) => q.da === p.da), senso: senso ?? 'batti', forza: Math.min(1, p.voto * (0.75 + 0.35 * energia) + 0.2 * rabbia - 0.25 * triste), tiene: Math.min(1, Math.max(p.a, F ? Math.min(F.a, p.a + 1.1 / d) : p.a)) })
  }
  // chi parla a lungo non aspetta tre secondi per muoversi: la prima parola che conta nei primi due secondi prende un colpo
  if (d > 2.6 && !colpi.some((c) => c.u * d < 2.1)) { const p = vuole.find((p) => p.colpo * d > 0.8 && p.colpo * d < 2 && !colpi.some((c) => Math.abs(c.u - p.colpo) * d < 1)); if (p) { const F = L.frasi[p.frase]; colpi.push({ u: p.colpo, i: L.parole.findIndex((q) => q.da === p.da), senso: p.senso ?? 'batti', forza: Math.max(0.35, Math.min(1, p.voto * 0.9)), tiene: Math.min(1, Math.max(p.a, F ? Math.min(F.a, p.a + 1.1 / d) : p.a)) }) } }
  colpi.sort((a, b) => a.u - b.u)
  for (const p of L.parole) if (p.peso > 0.55 && !cenni.some((c) => (p.colpo - c.u) * d < 0.55) && caso(S + p.colpo * 77) < 0.7) cenni.push({ u: p.colpo, forza: 0.4 + 0.6 * caso(S + p.colpo * 31) })
  return { colpi, cenni, frasi: L.frasi, testo, dura: d }
}
/** Fra quanti secondi cade l'accento della parola i, misurato sulla voce (accenti di labbra-voce.js). Si chiede a ogni quadro: l'orologio può cambiare quando arriva l'audio.
 *  null se non si sa, o se la voce dice parole diverse da quelle scritte: allora vale la stima delle lettere. */
export function manca(A, i, quante, stima = null) {
  if (!A?.lista?.length || i < 0) return null; let r = null; for (const e of A.lista) { if (e.parola === null || e.parte || e.parola >= quante) return null; if (r === null && e.parola === i) r = e.t - A.ora }
  if (r === null && stima !== null) for (const e of A.lista) { const q = e.t - A.ora; if (Math.abs(q - stima) < 0.25 && (r === null || Math.abs(q - stima) < Math.abs(r - stima))) r = q } // parola senza accento suo: si va sul più vicino
  return r
}
/** A che punto della frase siamo, come lo sente la bocca: { u: 0..1, resta: secondi per tutta la frase }. u è null mentre l'audio non è ancora partito. */
export function punto(detto, voce) {
  const D = Math.max(0.3, detto.dura - 0.35); if (detto.attendiAudio) return { u: null, D }
  if (!voce) return { u: Math.min(1, detto.t / D), D }
  const f = voce.fase; if (!(f > 0)) return { u: detto.t < 0.4 ? 0 : 1, D }
  if (f < 0.999 && detto.t > 0.05) { const inizio = Math.max(0, (detto.t - f * D) / (1 - f)); return { u: f, D: Math.max(0.3, D - Math.min(inizio, D - 0.3)) } } // l'audio parte un po' dopo il testo: la durata vera è quella che resta
  return { u: f, D }
}
