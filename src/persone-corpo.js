import { GUSCI_MATERIA } from './gusci-materia.js'
import { distendiPiano, TESI, VESTE } from './vestiti-tesi.js'
import { pesaManica, polsini } from './maniche-festa.js'
import { raccordaCalzone } from './strati-gambe.js'
import { sagomaGamba } from './taglio-gambe.js'
import { PELLE_NUDA } from './pelle-nuda.js'
import { scolpisci, corpiInCostume, ricuci } from './corpo-nudo.js'
import { LUCE_STOFFA, luceDentro } from './luce-stoffa.js'
import { DRAPPO } from './drappo.js'
import { DIRNDL } from './dirndl.js'
import { DIRNDL_SVELTO, zoneSvelte } from './svelto-zone.js'
import { CAPPUCCIO } from './cappuccio-stoffa.js'
// I corpi delle persone: pezzi modellati in Blender (strumenti/gente) cuciti insieme sulla corporatura di ciascuno.
// Una persona = una maglia sola con tutti i pezzi; ossa e tinte stanno in due texture condivise, quindi il materiale è uno per tutti.
import { conSole } from './luce-pelle.js'
import * as THREE from 'three'
import { nelColletto, pressioneLana, SOTTO_CASCO } from './filamenti.js'
import { sulCorpo, chiomaPiena, orecchieSotto, rialzo } from './figure-forme.js'
import { BATTITO, SGUARDO, CORNEA } from './sguardo-gente.js'
import { MIMICA } from './muscoli-viso.js'
import { FIBRA } from './fibra-capelli.js'
import { scolpisciViso } from './visi.js'
import { caricaCampo, visoPari } from './visi-forme.js'
import { PELLE_VISO } from './pelle-viso.js'
import { GIACCHE, GIACCA_SVELTA, taschePiumino } from './giacche-pista.js'
import { DETTAGLI_CAPI, DETTAGLI_DIVISA, ESERCITO } from './capi-gente.js'
import { IMPUNTURE } from './tute-tessuto.js'
import { atlante, caratteri, POSTI_ATLANTE } from './marche.js'
import { cappucciGiacca } from './cappuccio-giacca.js'
import { colletti, V_COLLO, U_FIOCCO } from './colletto-camicia.js'
import { dotazione } from './divisa.js'
import { SPESSORE, BIANCO, GRUMI } from './manto-gente.js'
import { RUMORE_PIANO, RUMORE_VOLUME, foglio, scrivi } from './tabelle-rumore.js'
import { VERTICE as COPRE, NASCOSTO, FRAMMENTO, CASELLA, righeAlzate } from './cappuccio-su.js'
import { gonfia, allunga, taglio, taglioPiano, TAGLI, BARBE, LUNGHI } from './capelli.js'
import { taglioDonna, taglioDonnaSubito } from './capelli-donne.js'
import { cucitaPiano, sullaDonna } from './chioma-cucita.js'
import { ritocca } from './teste.js'
import { CAPI, cuciCapo } from './sartoria.js'
import { caricaPezze, caricaRifiniture, foderaGente } from './tute-dettagli.js'
import { GRUPPI } from './rifiniture-pista.js'
import { BORDI } from './paesaggio-misure.js'
import { STOFFA } from './pieghe.js'
import { LEGGE_STOFFA, stoffeStrette } from './stoffe-strette.js'
import { GOMITO } from './gomito-gente.js'
import { braccia, cucite } from './braccia-nude.js'
import { GAMBA, larghezzaGamba } from './gamba-viva.js'
import { SPALLA as GIRA, pesiSpalla, NOMI as SPALLE } from './spalla-gente.js'
import { CADUTA } from './caduta-chioma.js'
import { primoDavanti } from './primo-vertice.js'
import { conFasce, FASCE_MM, inOrdine, raffina, raffinato, semplici, senzaNiente } from './ordine-triangoli.js'
import { ORLI } from './orli.js'
import { ACCOSCIATO, DRITTA } from './accosciato.js'
import { GONNA } from './gonna.js'
import { mani, GUANTO } from './mani-gente.js'
import { SCARPE, scarpe, nelMondo, DITA } from './scarpe-gente.js'
let DOVE = `${import.meta.env?.BASE_URL ?? "/"}gente/`
/** Un operaio legge gli indirizzi a partire dal suo file, non dalla pagina: la cartella gliela dice chi lo apre. */
export const cartella = (d) => (d ? (DOVE = d) : DOVE)
export const PESO = { tessuto: 1024, maschere: 512, pelli: 1024, filo: 4, posti: 188 }
const GRANDI = 8   // le prime otto stoffe esistono anche a 2048 (public/gente/alta): le scaricano solo i computer
export const OSSA = [], INDICE = {}, PADRE = [], RIPOSO = []   // nomi, nome -> numero, padri, posizioni a riposo [x,y,z]
export let NOSSA = 0
const SLOT = 72, LARGA = 74 * 3 + 21 /* 222 e 223 sono dei muscoli del viso (muscoli-viso.js), 224 dice se c'è vernice addosso, 225-242 le sei macchie (vernice-addosso.js) */
// AIUTI: dopo le 62 ossa vere la riga ne ha due d'aiuto (62 spalla sinistra, 63 destra), che Posa.scrivi() calcola da sola: nessuno le muove a mano
/** I posti delle tinte (5 ciascuno: tinta, seconda, terza, quarta, avorio/metallo). */
export const POSTO = { pelle: 0, capelli: 5, barba: 10, sopra: 15, sotto: 20, gambe: 25, scarponi: 30, cappello: 35, guanti: 40, cappuccio: 45, costume: 50, viso: 55, giaccone: 64 }
export const DISEGNO = { liscio: 0, maglia: 1, quadri: 2, norvegese: 3, anni80: 4, pelliccia: 5, capelli: 6, pelle: 7, testa: 8, mani: 9, scarpone: 10, cuoio: 11, fiori: 12, mucca: 13, leopardo: 14, trapunta: 15, righe: 16, feltro: 17, muso: 18, banda: 19, ciocche: 20 }
let D = null, B = null, promessa = null, primi = null
/** Il minimo per cucire dalla media distanza in poi (livelli 1, 2, 3): ossa, pezzi del file, teste. */
export function caricaCorpi() {
  return primi ??= (async () => {
    fuori?.('corpi') // intanto si prepara anche lui
    if (SARTO) await raffina()
    const [d, b] = await Promise.all([fetch(DOVE + 'persone.json').then((r) => r.json()), fetch(DOVE + 'persone.bin').then((r) => r.arrayBuffer()), caricaCampo(DOVE), braccia(DOVE).then((q) => { NUDE = q })])
    // le cosce pendono dal bacino e le clavicole dal petto (nel modello d'origine erano appese a schiena e collo)
    d.ossa.forEach(([n, p, x, y, z], i) => { OSSA[i] = n; INDICE[n] = i; PADRE[i] = p; RIPOSO[i] = [x, y, z] })
    NOSSA = OSSA.length
    for (const [n, i] of Object.entries(INDICE)) { if (n.endsWith('_Thigh')) PADRE[i] = INDICE.Pelvis; if (n.endsWith('_Clavicle')) PADRE[i] = INDICE.Spine2 }
    for (const [n, s] of [['L_Toe0', 1], ['R_Toe0', -1]]) RIPOSO[INDICE[n]] = nelMondo([DITA.u, DITA.y, DITA.w], s) // dove la scarpa si piega sulle dita
    PADRE[INDICE.Pelvis] = -1; D = d; B = { v: new DataView(b, 0, d.vertici * d.passo), i16: new Int16Array(b, 0, d.vertici * d.passo / 2), u16: new Uint16Array(b, 0, d.vertici * d.passo / 2), u8: new Uint8Array(b, 0, d.vertici * d.passo), i8: new Int8Array(b, 0, d.vertici * d.passo), i: new Uint16Array(b.slice(d.vertici * d.passo)) }
    taschePiumino(B, d.pezzi.piumino, d.scala)
    for (const [n, t] of [['testa_tu', 'tu'], ['testa_maestro', 'maestro']]) NUOVI[n] = d.pezzi[n].liv.map((l, k) => Object.assign(ritocca(B, l, t, k ? [] : [.0125, .0085]), { strato: d.pezzi[n].strato }))
    NUOVI.cappuccio = cappucciGiacca(INDICE)
    if (NUDE) Object.assign(NUOVI, cucite(NUDE, B, d.pezzi.mani, d.scala))
    Object.assign(NUOVI, polsini(RIPOSO, NIENTE), colletti(B, d.pezzi.maglione, INDICE, NIENTE))
    ordine(); return d
  })().catch(e => { primi = null; throw e })
}
/** Chi cuce fuori dal filo principale (sarto-fuori.js); senza, si cuce qui a fettine. Un passo torna i pezzi già fatti, o niente se tocca farli qui. */
let fuori = null
export const chiCuce = (f) => { fuori = f }
const daFuori = async (passo) => { const c = fuori && await fuori(passo).catch(() => null); if (!c) return false; Object.assign(VICINI, c.V); Object.assign(NUOVI, c.N); Object.assign(RICUCITI, c.R); for (const n in c.T) NUOVI[n][0] = c.T[n]; return true }
/** I pezzi fatti a ogni passo, per chi li manda di là. */
export const cassetti = {}
const FETTA = typeof document === 'undefined' ? 40 : 6 // millesimi alla volta: davanti a chi gioca pochi, nell'operaio non aspetta nessuno
const SCOPERTI = /^(corpo_|pantaloncini|busto|braccia)/
/** Tutto: anche i vestiti da vicino, che la sartoria taglia qui (un secondo, a fettine), e la pelle scoperta. Serve prima di cucire un livello 0. Dandogli l'abito di chi è vestito fino al collo non aspetta la pelle. */
export function carica(spec) {
  const tutti = promessa ??= vestiti().then(scopri).catch(e => { promessa = null; throw e }); return spec && !spec.capi.some((c) => SCOPERTI.test(c.n)) ? vestiti() : tutti
}
let sarti = null
function vestiti() {
  return sarti ??= (async () => {
    const p = fuori ? null : caricaPezze(DOVE), d = await caricaCorpi(); if (await daFuori('vestiti')) return d
    const pezze = await (p ?? caricaPezze(DOVE)); Object.assign(VICINI, await caricaRifiniture(DOVE))
    for (const [n, da] of CAPI) { const g = cuciCapo(B, d.pezzi[da], n, d.scala); let q, t = performance.now(); while (!(q = g.next()).done) if (performance.now() - t > FETTA) { await new Promise((r) => setTimeout(r)); t = performance.now() } VICINI[n] = foderaGente(q.value, pezze?.[n]) }
    for (const n of ['mani', 'guanti']) { await new Promise((r) => setTimeout(r)); VICINI[n] = mani(B, d.pezzi[n], RIPOSO, INDICE, n === 'guanti') }
    await new Promise((r) => setTimeout(r)); NUOVI.dotazione = [dotazione(VICINI.giacca, 0), dotazione(prendi1({ n: 'giacca' }, 1), 1), NIENTE, NIENTE] // il cinturone di media distanza sta sulla giacca di media distanza, più larga di quella stirata
    cassetti.vestiti = { V: { ...VICINI }, N: { dotazione: NUOVI.dotazione } }; return d
  })().catch(e => { sarti = null; throw e })
}
async function scopri(d) {
    if (await daFuori('scoperti')) { tutto = true; return d }
    { const piano = async (g) => { let q, t = performance.now(); while (!(q = g.next()).done) if (performance.now() - t > FETTA) { await new Promise((r) => setTimeout(r)); t = performance.now() } return q.value } // la pelle scoperta: corpo-nudo.js
      const { M, ...parti } = await piano(scolpisci(B, d.pezzi, d.scala, NUDE?.[0])); Object.assign(VICINI, parti); const { M: MC, ...costumi } = await piano(corpiInCostume(d.scala)); Object.assign(NUOVI, costumi); await new Promise((r) => setTimeout(r))
      // ogni testa e ogni mano ha due versioni: ricucita sul corpo vestito e su quello in costume
      const doppia = (z, m, che) => { const c = { ...z, i16: z.i16.slice() }; c.i8 = new Int8Array(c.i16.buffer); c.u8 = new Uint8Array(c.i16.buffer); ricuci(c, m, d.scala, che); return c }
      for (const [n, z, che] of [['testa_tu', NUOVI.testa_tu[0], 'collo'], ['testa_maestro', NUOVI.testa_maestro[0], 'collo'], ['mani', VICINI.mani, 'polso']]) { for (const q of ['corpo_uomo', 'corpo_donna']) { RICUCITI[n + q] = doppia(z, MC[q], che); await new Promise((r) => setTimeout(r)) } ricuci(z, M, d.scala, che) }
      cassetti.scoperti = { V: { ...parti, mani: VICINI.mani }, N: costumi, R: RICUCITI, T: { testa_tu: NUOVI.testa_tu[0], testa_maestro: NUOVI.testa_maestro[0] } } }
    tutto = true; return d
}
let tutto = false
export const pronto = () => tutto
const VICINI = {} // i capi passati dalla sartoria: solo al livello più vicino
const RICUCITI = {} // teste e mani ricucite sul corpo in costume
let NUDE = null // le braccia rifatte in Blender (braccia-nude.js); se il file manca restano quelle di prima
const NUOVI = {} // le teste ritoccate, al posto di quelle del file
/** Un capo a un livello: dal file, ritoccato, o pettinato dal codice. */
// da lontano ogni taglio ha il suo telo (telo-capelli.js), con la forma che ha da vicino; la barba è quella dipinta sulla pelle
/** Una testa a riposo com'è cucita (serve a strumenti/volti-nuovi/pari.mjs). */
export const testaCruda = (n, l) => ({ ...NUOVI[n][l], scala: D.scala / 32767 })
const NIENTE = { i16: [], i8: [], u8: [], i: [], v0: 0, n: 0, i0: 0, m: 0, strato: 7 }
const CUCITI = new Set(GRUPPI) // le rifiniture di pista: solo da vicino, e se il loro file manca se ne fa a meno
function prendi1(c, l) { if (CUCITI.has(c.n)) return !l && VICINI[c.n] || NIENTE; if (l > 1 && BARBE.includes(c.n)) return NIENTE;
  if (c.n === 'cappuccio') { const g = NUOVI.cappuccio[l]; return c.disegno === DISEGNO.trapunta ? g.trapunta : g }
  if (c.su && !l && RICUCITI[c.n + c.su]) return RICUCITI[c.n + c.su]; if (SCARPE.includes(c.n)) return scarpe(c.n, l); if (c.prima) { if (l > 1 && c.n === 'ricci') { if (c.lana && c.lana !== 'fascia') return NIENTE; const z = D.pezzi.ricci, [v0, n, i0, m] = z.liv[l]; return { i16: B.i16, i8: B.i8, u8: B.u8, i: B.i, v0, n, i0, m, strato: z.strato, disegno: DISEGNO.capelli } } return taglioDonnaSubito(c.n, l, c.testa, c.seme, c.prima > 1) } if (TAGLI[c.n]) return taglio(c.n, l, c.testa, c.seme); if (NUOVI[c.n]?.[l]) return NUOVI[c.n][l]; if (!l && VICINI[c.n]) return VICINI[c.n]; const z = D.pezzi[c.n], [v0, n, i0, m] = z.liv[l]; return { i16: B.i16, i8: B.i8, u8: B.u8, i: B.i, v0, n, i0, m, strato: z.strato } }
/** Le ossa in ordine: prima i padri. */
export const ORDINE = []
const FRONTE_LIBERA = ['corti', 'scalato', 'mosso', 'spettinato', 'ricci', 'riga', 'ciuffo']
function ordine() { ORDINE.length = 0; const fatto = new Set([-1]); while (ORDINE.length < NOSSA) for (let i = 0; i < NOSSA; i++) if (!fatto.has(i) && fatto.has(PADRE[i])) { ORDINE.push(i); fatto.add(i) } }
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, C = (x, c, l) => { const q = (x - c) / l; return Math.exp(-q * q) }
const V3 = [0, 0, 0], SPALLA = [.21, 1.428, 0], MANO = [.588, 1.046, .081]
const TONDO = (q) => q < 0 ? 1 : Math.pow(1 - S(0, 1.12, q), .85) // il sedere: pieno al suo punto più sporgente, tondo verso la vita
/** Campo di deformazione della corporatura: vale per i punti e per le ossa, così il corpo resta attaccato allo scheletro.
 *  f: { donna 0..1, petto 0..1, robusto -.4..1, bambino 0..1, spalle -1..1, naso, mandibola, guance, mento, occhi: -1..1 } */
/** Più si scende sotto l'ascella più il braccio è lontano: prima il fianco largo di giacche e maglioni era preso per braccio, restava fuori dalle misure e sporgeva a campana. */
export const SOTTO_ASCELLA = (y) => Math.min(.20, Math.max(0, 1.30 - y) * .9)
export const cresceTesta = (f) => f.nudo ? 0 : .025 + .07 * Math.max(0, f.robusto || 0)
/** La pancia, 0..1: comincia dallo sterno, cresce piano, è più piena sotto l'ombelico. La pelle e i calzoni poi rientrano; giacche e maglioni (pende) le cadono sopra dritti fino all'orlo. */
const ventre = (y, pende) => y > .985 ? Math.pow(S(1.36, .985, y), 1.25) : 1 - (1 - pende) * S(.985, .86, y) - .22 * pende * S(.985, .76, y)
const CORTO = .014
export function deforma(p, f) {
  let [x, y, z] = p; const AN = f.vecchio || 0, cade = f.cade || (f.sotto ? f.sotto * S(.83, .90, y) : 0), s = x < 0 ? -1 : 1, b = f.bambino || 0, d = b ? 0 : f.donna || 0, dv = f.viso ?? d, r = f.robusto || 0, V = f.vita ?? .5, FI = f.fianchi ?? .3, SE = f.sedere ?? .45, PA = b ? 0 : f.pancia || 0; x = Math.abs(x) // di chi è bambino il corpo non sa mai se è donna: dv vale solo per il viso
  const br = y > .74 && y < 1.53 && !(f.nudo && y < .99 && x < .4) ? S(.165, .235, x - Math.max(0, y - 1.4) * .5 - (f.nudo ? 0 : SOTTO_ASCELLA(y))) * (f.nudo && x < .4 ? S(.99, 1.05, y) : 1) : 0, testa = S(1.50, 1.56, y) * (1 - br), gam = 1 - S(.80, .90, y)
  if (br > 0) {   // il braccio si assottiglia o ingrossa attorno al suo asse
    const ux = .378, uy = -.382, uz = .081, L = ux * ux + uy * uy + uz * uz, t = Math.max(-.1, Math.min(1.35, ((x - SPALLA[0]) * ux + (y - SPALLA[1]) * uy + (z - SPALLA[2]) * uz) / L)), ax = SPALLA[0] + ux * t, ay = SPALLA[1] + uy * t, az = SPALLA[2] + uz * t, k = 1 + br * (1 - S(.85, 1, t)) * (d * (-.20 + .07 * FI) + .16 * r - .14 * b) + br * S(.9, 1, t) * (-.10 * d - .06 * b)
    x = ax + (x - ax) * k; y = ay + (y - ay) * k; z = az + (z - az) * k
  }
  const tr = (1 - br) * S(.80, .90, y) * (1 - testa), uo = f.nudo ? 0 : 1 - d // l'uomo vestito: un accenno di vita e l'orlo che non fa campana
  if (tr > 0) {
    const vita = C(y, 1.12, .10), fianchi = f.cade ? .85 * C(y, .90, .14) : C(y, .92, .10), torace = C(y, 1.33, .12), pancia = C(y, 1.06, .15), k = 1 + tr * (-.07 * b * S(.98, 1.20, y) + d * (-(.09 + .15 * V) * (1 - .38 * cade) * vita + (.02 + .18 * FI) * (1 - .25 * cade) * (f.gonna ? .35 : 1) * fianchi - .100 * torace) - uo * (.050 * vita + .045 * fianchi) + r * (r > 0 ? .15 + .07 * S(1.42, 1.18, y) : .15) + PA * .10 * ventre(y, f.pende || 0)), kz = 1 + tr * (d * (-(.06 + .07 * V) * (1 - .6 * cade) * (z < 0 && !f.nudo ? .25 : 1) /* di fianco la schiena resta quasi dritta: la vita si stringe ai lati e davanti */ * vita + (.02 + .07 * FI) * (1 - .5 * cade) * fianchi - .07 * torace) + r * (r > 0 ? .155 : .13))
    x *= k; z *= kz
    // giacche, piumini e maglioni non fasciano: la stoffa va tesa da un seno all'altro e dal punto più sporgente scende dritta
    if (z > 0 && d && !b && cade) { const pe = f.petto ?? .5, cl = .018 * pe + .030 * (f.cala || 0), su = Math.pow(S(1.475 - cl, 1.262 - cl, y), 1.15), giu = 1 - S(1.285 - cl, 1.065 - .08 * cade, y) * (.96 - .10 * cade * pe), lar = 1 - S(.070, .185, x), va = 1 - (.16 - .10 * cade) * Math.exp(-((x / .026) ** 2)) * C(y, 1.29, .07); z += tr * d * S(.0, .075, z) * (.022 - .010 * cade + .066 * pe) * su * giu * lar * va }
    else if (z > 0 && d && !b && !f.nudo) { const pe = f.petto ?? .5, cy = 1.272 - .014 * pe - .034 * (f.cala || 0), qx = (x - .079) / (x < .079 ? .080 : .086 + .012 * pe), qy = (y - cy) / (y < cy ? .086 - .006 * pe : .182), w = Math.pow(1 - S(.0, 1.14, Math.hypot(qx, qy)), y < cy ? 1.05 : 1.05 + .30 * S(cy, cy + .05, y)); z += tr * d * (b ? 0 : 1) * S(.02, .08, z) * (.030 + .080 * pe) * w; x += tr * d * (b ? 0 : 1) * S(.02, .08, z) * .018 * pe * w * S(.06, .13, x) }
  }
  if (z > 0 && !b && (PA || r > 0)) z += (1 - br) * (1 - testa) * S(.0, .085, z) * (PA * .105 * (1 - .16 * AN * S(1.12, .96, y)) + Math.max(0, r) * .030) * ventre(y, f.pende || 0) * (1 - .62 * S(.04, .20, x)) // davanti pieno, sui fianchi sfuma
  if (f.gonna && d && !b) { const g = 1 - .20 * (1 - br) * C(y, .965, .055); x *= g; z *= g } // la gonna parte stretta sotto la cintura e si apre scendendo, non fa mensola
  if (z < 0 && d && !b && !f.nudo) z -= (1 - br) * d * S(.0, .08, -z) * .010 * C(y, 1.09, .10) * (1 - S(.06, .16, x)) // la schiena scende quasi dritta fino al sedere
  if (z < 0 && d && !b && !f.nudo && y < 1.08) { // il sedere: i calzoni lo seguono morbidi, giacca e gonna si appoggiano al punto più sporgente e da lì cadono dritte
    const di = S(.0, .085, -z) * (1 - br)
    if (f.cade || f.gonna) z -= di * d * (f.gonna ? (.004 + .018 * SE) * S(1.03, .74, y) : (.004 + .018 * SE) * TONDO((y - .872) / .290) * (1 - .30 * S(.872, .78, y))) * (1 - S(.085, .235, x)) * (1 - .10 * Math.exp(-((x / .03) ** 2)))
    else if (y > .30) z -= di * d * (.030 * C(y, .57, .085) - .012 * C(y, .74, .06)) * (1 - .7 * S(.17, .25, -z)) /* dietro la coscia è piena: dal sedere si scende senza scalino */ + di * d * (.012 + .028 * SE) * (1 - .4 * cade) * Math.pow(1 - S(.0, 1.12, Math.hypot((x - .076) / (x < .076 ? .100 : .108), (y - .862) / (y < .862 ? .460 : .260))), 1.15) * (1 - .7 * S(.17, .25, -z))
  }
  if (f.cade && z < 0 && y < 1) y -= (rialzo(f) + .002 * d) * (1 - br) * S(.02, .10, -z) * S(1, .86, y) // la coda della giacca: più lunga di quanto da seduti si alza il bacino
  if (gam > 0) { const t = Math.max(0, Math.min(1, (.895 - y) / .8)), ax = f.gonna ? 0 /* la gonna è una sola: allargata attorno alle due gambe, in mezzo i lati si scavalcavano */ : .088 + .029 * t, k = 1 + gam * (S(.12, .4, y)) * (-.06 * d + .13 * r + (.05 + .13 * FI) * d * S(.52, .80, y)); x = ax + (x - ax) * k; z *= k }
  if (y > 1.44 && x < .2 && br < 1) {   // collo e viso
    if (f.tratti && !f.tratti.comePrima) { // i visi nuovi (visi.js) scolpiscono da sé; collo, mandibola e guance restano quelli del corpo
      V3[0] = x; V3[1] = y; V3[2] = z; const nuovo = scolpisciViso(V3, f.tratti, dv, b, f.maestra ? 'maestro' : 'tu', s), md = nuovo ? 0 : 1; x = V3[0]; y = V3[1]; z = V3[2] // nuovo: la forma viene dalle teste vere (visi-forme.js), che hanno già la loro mandibola
    const vera = !b && dv && f.tratti.ricetta?.di === 'donne' ? .15 : 1, c = C(y, 1.52, .06) * (1 - br); x *= 1 + c * ((-.12 * dv - .05 * d) * vera - .17 * b + .14 * r); z = .0 + z * (1 + c * ((-.10 * dv - .03 * d) * vera - .13 * b + .10 * r)); /* il collo di un bambino è sottile: la testa cresce, lui no */ const k = S(1.545, 1.58, y); if (k) {
      const g = -.045 * dv + .02 * r; x *= 1 + k * g; y = 1.66 + (y - 1.66) * (1 + k * -.035 * dv); const av = S(.0, .06, z)
      const orecchio = 1 - S(.074, .081, x) * S(.036, .022, z) /* mandibola e guance si allargano, l'orecchio no */; x *= 1 + k * orecchio * (C(y, 1.605, .032) * (md * ((f.mandibola || 0) * .07 * (1 - .6 * dv) - .030 * dv) + .05 * r + .02 * AN) + C(y, 1.648, .024) * (md * (f.guance || 0) * .045 * (1 - .5 * dv) + .05 * r) + C(y, 1.76, .06) * (f.fronte || 0) * .04)
    } } else {
    const c = C(y, 1.52, .06) * (1 - br); x *= 1 + c * (-.12 * dv - .05 * d - .17 * b + .14 * r); z = .0 + z * (1 + c * (-.10 * dv - .03 * d - .13 * b + .10 * r)); /* il collo di un bambino è sottile: la testa cresce, lui no */ const k = S(1.545, 1.58, y); if (k) {
      const g = -.045 * dv + .02 * r; x *= 1 + k * g; y = 1.66 + (y - 1.66) * (1 + k * (y < 1.66 ? -.075 * dv : -.030 * dv)); const av = S(.0, .06, z)
      const orecchio = 1 - S(.074, .081, x) * S(.036, .022, z); /* mandibola e guance si allargano, l'orecchio no */ x *= 1 + k * orecchio * (C(y, 1.605, .032) * ((f.mandibola || 0) * .07 - .105 * dv + .05 * r + .05 * AN) - C(y, 1.578, .022) * .10 * dv * (b ? 0 : 1) + C(y, 1.648, .024) * ((f.guance || 0) * .045 + .05 * r + .060 * dv) + C(y, 1.688, .016) * .02 * dv + C(y, 1.76, .06) * (f.fronte || 0) * .04)
      if (av) { const n = Math.exp(-(x * x) / .00028) * C(y, 1.652, .021) * S(.11, .135, z); z += n * ((f.naso || 0) * .011 * (1 - .5 * dv) - .0065 * dv + .003 * AN) + av * k * C(y, 1.583, .014) * ((f.mento || 0) * .007 - .006 * dv) - av * k * C(y, 1.706, .012) * .0085 * dv + av * k * C(y, 1.617, .009) * Math.exp(-(x * x) / .0004) * .0035 * dv; y += av * k * dv * (C(y, 1.700, .008) - C(y, 1.676, .008)) * Math.exp(-(((x - .033) / .02) ** 2)) * .0016; y += n * ((f.punta || 0) * .005 * (1 - .5 * dv) + .0012 * dv - .003 * AN); x *= 1 + n * ((f.narici || 0) * .22 - .22 * dv)
        if (av && dv) { const g = dv * (b ? 0 : 1 - .6 * AN) * av, h = (y - 1.6135) / .0085, l = Math.exp(-h * h - ((x / .024) ** 4)); y += g * l * h * .0026; z += g * .0030 * Math.exp(-(((Math.abs(h) - .75) / .7) ** 2) - ((x / .018) ** 2))   // labbra piene
          y += g * .0022 * Math.exp(-(((x - .0225) / .010) ** 2) - h * h * .5)   // gli angoli della bocca non sono imbronciati
          const ex = x - .0335, ey = y - 1.6855, e = (b ? 0 : dv) * av * .19 * Math.exp(-(((ex * ex + ey * ey) / .00036) ** 2)); x += ex * e; y += ey * e * 1.15 }   // occhi più grandi
        if (av && b) { const g = b * av, qy = y - 1.66; // un bambino non è un adulto piccolo: occhi grandi, naso corto, mento e mandibola piccoli, guance piene
          const ex = x - .0335, ey = y - 1.6855, e = g * .17 * Math.exp(-(((ex * ex + ey * ey) / .00040) ** 2)); x += ex * e; y += ey * e * 1.1
          z -= g * Math.exp(-(x * x) / .00030) * C(y, 1.655, .022) * S(.108, .135, z) * .0085; y += g * Math.exp(-(x * x) / .0009) * C(y, 1.645, .014) * .0025
          const giu = S(-.045, -.085, qy); y += g * giu * .0085; x *= 1 - g * giu * .07; z -= g * giu * .004
          const gu = g * Math.exp(-(((x - .043) / .020) ** 2) - (((y - 1.634) / .020) ** 2)); x += gu * .0035; z += gu * .0045 }
      }
    }
    }
  }
  if (b > .7) x -= .011 * S(.70, .95, b) * S(0, .21, x) * S(1.0, 1.25, y + br * .5) * (1 - testa) // fino ai nove anni le spalle sono strette: si stringe tutto il petto, se no scritte e righe della giacca si storcono
  x += -(.028 * d + .018 * b - .0095 * (f.spalle || 0) - .002 * Math.max(0, r)) * S(.08, .21, x) * S(1.0, 1.25, y + br * .5) * (1 - testa)
  { const t = S(1.50, 1.58, y); const k = 1 + (b ? .24 * b : cresceTesta(f)) * t; /* chi è robusto ha anche la testa più piena: prima si allargava solo il corpo */ if (t) { x *= k; z *= k; y = 1.55 + (y - 1.55) * k } y -= .05 * b * S(.1, .9, y); if (d && f.tratti?.ricetta?.di === 'donne') y -= CORTO * d * S(1.47, 1.56, y) /* il collo delle donne era più lungo del vero */ }
  if (f.vecchio && !f.nudo) z += .030 * S(1.22, 1.52, y) // l'età curva un poco le spalle
  p[0] = x * s; p[1] = y; p[2] = z; return p
}
/** Il colletto di giacche e maglie segue il collo sottile di un bambino: da solo restava tre centimetri più largo, e dietro si vedeva il vuoto. */
const COLLETTI = new Set([POSTO.sopra, POSTO.sotto, POSTO.costume, POSTO.giaccone, POSTO.cappuccio])
export function stringiColletto(p, b) {
  const k = 1 - .20 * b * S(1.49, 1.555, p[1] + .05 * b) * S(.135, .105, Math.abs(p[0])); p[0] *= k; p[2] = .02 + (p[2] - .02) * k
}
/** La luce deve sapere delle forme: la normale segue la deformazione (due passi lungo la superficie, prima e dopo). */
const R0 = [0, 0, 0], R1 = [0, 0, 0], R2 = [0, 0, 0]
function rigira(p, nor, o, f) {
  const x = nor[o] / 127, y = nor[o + 1] / 127, z = nor[o + 2] / 127, e = .004, l = Math.hypot(z, x); if (l < .2) return; const ax = z / l, az = -x / l, bx = y * az, by = z * ax - x * az, bz = -y * ax
  for (let a = 0; a < 3; a++) R0[a] = R1[a] = R2[a] = p[a]; R1[0] += ax * e; R1[2] += az * e; R2[0] += bx * e; R2[1] += by * e; R2[2] += bz * e; deforma(R0, f); deforma(R1, f); deforma(R2, f)
  for (let a = 0; a < 3; a++) { R1[a] -= R0[a]; R2[a] -= R0[a] } let nx = R1[1] * R2[2] - R1[2] * R2[1], ny = R1[2] * R2[0] - R1[0] * R2[2], nz = R1[0] * R2[1] - R1[1] * R2[0]; const m = Math.hypot(nx, ny, nz), s = nx * x + ny * y + nz * z < 0 ? -127 : 127; if (m < 1e-12) return
  nor[o] = Math.round(nx / m * s); nor[o + 1] = Math.round(ny / m * s); nor[o + 2] = Math.round(nz / m * s)
}
/** Posizioni a riposo delle ossa di una corporatura. */
export function scheletro(f) { const o = new Float32Array(NOSSA * 3), p = [0, 0, 0]; for (let i = 0; i < NOSSA; i++) { p[0] = RIPOSO[i][0]; p[1] = RIPOSO[i][1]; p[2] = RIPOSO[i][2]; deforma(p, f); o.set(p, i * 3) } return o }
/** Quanto un capo cade dal petto invece di fasciarlo. */
const PENDE = { giacca: 1, piumino: 1, cappuccio: 1, dotazione: 1, maglione: .9 } // e quanto scende dritto dalla pancia
const CADE = { giacca: .72, piumino: .85, maglione: .30, dotazione: .70 }
const SARTO = typeof document === 'undefined' // l'ordine dei triangoli lo mette l'operaio, che non ferma nessuno
/** Quanto è lontana la cute dal centro della testa, direzione per direzione: i capelli bagnati ci si posano sopra senza entrarci. */
function cranio(capi, presi, sc) {
  const t = capi.find((c) => c.posto === POSTO.pelle && c.n.startsWith('testa') && presi.has(c)); if (!t) return null; const z = presi.get(t), NA = 32, NB = 16, G = new Float32Array(NA * NB)
  const dove = (x, y, w, d) => [(Math.atan2(x, w) / (2 * Math.PI) + 1) % 1 * NA, Math.min(NB - 1.001, Math.acos(Math.max(-1, Math.min(1, y / d))) / Math.PI * NB)]
  const metti = (x, y, w) => { const d = Math.hypot(x, y, w); if (d < .05 || d > .17) return; const [a, b] = dove(x, y, w, d), i = (b | 0) * NA + (a | 0) % NA; if (d > G[i]) G[i] = d }, P = (k) => { const h = (z.v0 + k) * 11; return [z.i16[h] * sc, z.i16[h + 1] * sc - 1.69, z.i16[h + 2] * sc - .008] }
  for (let k = 0; k < z.m; k += 3) { const [a, b, c] = [0, 1, 2].map((e) => P(z.i[z.i0 + k + e])); for (const [u, v] of [[0, 0], [1, 0], [0, 1], [.5, 0], [0, .5], [.5, .5], [.33, .33]]) metti(...[0, 1, 2].map((e) => a[e] * (1 - u - v) + b[e] * u + c[e] * v)) }
  for (let g = 0; g < 6; g++) { const H = G.slice(); for (let b = 0; b < NB; b++) for (let a = 0; a < NA; a++) if (!H[b * NA + a]) { let m = 0, n = 0; for (const [e, f] of [[1, 0], [NA - 1, 0], [0, 1], [0, -1]]) { const q = b + f; if (q < 0 || q >= NB) continue; const w = H[q * NA + (a + e) % NA]; if (w) { m += w; n++ } } if (n) G[b * NA + a] = m / n } }
  const di = (a, b) => G[Math.max(0, Math.min(NB - 1, b)) * NA + (a + NA) % NA]
  return (x, y, w, d) => { const [a, b] = dove(x, y, w, d), A = Math.floor(a - .5), B = Math.floor(b - .5), u = a - .5 - A, v = b - .5 - B; return (di(A, B) * (1 - u) + di(A + 1, B) * u) * (1 - v) + (di(A, B + 1) * (1 - u) + di(A + 1, B + 1) * u) * v }
}
const PV = [0, 0, 0]
/** Dove il viso segue la testa vera la luce viene dalla sua maglia, com'è adesso: così pieghe, naso e labbra sono quelli della persona e non quelli della testa di partenza. */
function lucePari({ i16, i, v0, n, i0, m }, pari, pos, nor, v) {
  const gia = new Map(), uno = new Uint16Array(n); for (let k = 0; k < n; k++) { const h = (v0 + k) * 11, c = ((i16[h] + 32768) * 65536 + i16[h + 1] + 32768) * 65536 + i16[h + 2] + 32768; if (!gia.has(c)) gia.set(c, k); uno[k] = gia.get(c) }
  const N = new Float32Array(n * 3); for (let t = 0; t < m; t += 3) { const k0 = i[i0 + t], k1 = i[i0 + t + 1], k2 = i[i0 + t + 2], a = (v + k0) * 3, b = (v + k1) * 3, c = (v + k2) * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; for (let q = 0; q < 3; q++) { const e = uno[q ? q > 1 ? k2 : k1 : k0] * 3; N[e] += x; N[e + 1] += y; N[e + 2] += z } }
  for (let k = 0; k < n; k++) { const h = (v0 + k) * 11, q = pari.punto(i16[h], i16[h + 1], i16[h + 2]); if (q === undefined) continue; const w = pari.w[q] / 255, e = uno[k] * 3, o = (v + k) * 4, l = Math.hypot(N[e], N[e + 1], N[e + 2]) || 1, V = [0, 1, 2].map((a) => nor[o + a] / 127 * (1 - w) + N[e + a] / l * w), g = 127 / (Math.hypot(...V) || 1); for (let a = 0; a < 3; a++) nor[o + a] = Math.round(V[a] * g) }
}
/** Cuce una persona: capi = [{ n: pezzo, posto: POSTO.x, disegno: DISEGNO.y, senza: (x,y,z) => bool }]. Restituisce una BufferGeometry. */
export function cuci(persone, livello) { const g = cuciPiano(persone, livello); let r; do r = g.next(); while (!r.done); return r.value }
/** Che cosa ha addosso fra petto e collo, forma di base: lì si posano i capelli lunghi. */
const PETTO = new Map(), petto = (c) => { const k = c.n + '|' + (c.disegno === DISEGNO.trapunta); let o = PETTO.get(k); if (!o) { const B = prendi1(c, 0), sc = D.scala / 32767, L = []; for (let i = 0; i < B.n; i++) { const h = (B.v0 + i) * 11, y = B.i16[h + 1] * sc; if (y > 1.05 && y < 1.62 && Math.abs(B.i16[h] * sc) < .3) L.push(B.i16[h] * sc, y, B.i16[h + 2] * sc) } PETTO.set(k, o = L) } return o }
const SENZA_PETTO = new Set([DISEGNO.testa, DISEGNO.ciocche, DISEGNO.capelli, DISEGNO.mani])
/** I capelli di una donna grande a testa scoperta nascono dalle stesse ciocche della chioma da vicino. */
// Ricci, trecce e lunghi restano al taglio di prima: rifatti così venivano sgranati in punta e piatti davanti. Anche la coda: rifatta copriva l'orecchio e sulla fronte sembrava una frangetta.
export const TAGLIO_DI_PRIMA = new Set(['ricci', 'trecce', 'lunghi', 'coda'])
const daVicina = (c, liv, sua) => !liv && !TAGLIO_DI_PRIMA.has(c.n) && c.prima === 1 && !c.lana && c.testa && c.disegno === DISEGNO.ciocche && sua && !sua.bambino
/** Come cuci, ma si ferma dopo ogni pezzo: chi la chiama decide quando andare avanti (niente scatti mentre si gioca). */
export function* cuciPiano(persone, livello) {
  const JS = SPALLE.map((n) => INDICE[n])
  let nv = 0, ni = 0; const presi = new Map(), vicine = new Map(), serve = (c) => (c.da ?? 0) <= livello; for (const { capi, forma: sua } of persone) for (const c of capi) if (serve(c) && daVicina(c, livello, sua)) { const L = capi.filter((x) => serve(x) && !SENZA_PETTO.has(x.disegno) && petto(x).length); vicine.set(c, yield* cucitaPiano(c.n, c.testa, c.seme ?? 0, L.map((x) => x.n).join(), () => Float32Array.from(L.flatMap(petto)), Math.max(0, ...capi.map((x) => CADE[x.n] ?? 0)))) } else if (serve(c) && TAGLI[c.n] && !(livello > 1 && BARBE.includes(c.n))) { if (!c.prima) yield* taglioPiano(c.n, livello, c.testa, c.seme); else if (livello < 2 || c.n !== 'ricci') yield* taglioDonna(c.n, livello, c.testa, c.seme, c.prima > 1) } for (const { capi } of persone) for (const c of capi) if (serve(c)) { const z = vicine.get(c) ?? prendi1(c, livello), l = SARTO ? inOrdine(z) : z; presi.set(c, l); nv += l.n; ni += l.m }
  const corti = SARTO && !livello && persone.length === 1 && raffinato() ? [...FASCE_MM, Infinity].map(() => []) : null // l'ultimo è per l'ombra
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), chi = new Uint8Array(nv * 4), uv = new Uint16Array(nv * 2), oss = new Uint8Array(nv * 4), pes = new Uint8Array(nv * 4), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), p = [0, 0, 0], sc = D.scala / 32767; let v = 0, i = 0
  for (const { capi, forma: sua, riga } of persone) { let crani; const sopra = Math.max(0, ...capi.map(c => CADE[c.n] ?? 0)); const entra = colloEntra(sua, capi); for (const c of capi) {
    const nome = c.come ?? c.n, forma0 = sua?.donna && (CADE[nome] || c.n === 'dirndl' || nome === 'calzoni' && sopra) ? { ...sua, cade: CADE[nome], gonna: c.n === 'dirndl', sotto: nome === 'calzoni' ? sopra : 0 } : sua?.donna && sopra && c.posto === POSTO.capelli ? { ...sua, cade: sopra } /* trecce e ciocche lunghe si appoggiano alla giacca, non al corpo che c'è sotto: se no restano per aria */ : sua, forma = PENDE[nome] && (sua?.pancia || sua?.robusto > 0) ? { ...forma0, pende: PENDE[nome] } : forma0
    if (!serve(c)) continue
    const z = presi.get(c), { v0, n, i0, m } = z, B = z, st = c.sfila && c.stringi && livello > 1 ? [1.440, 1.372, -.034] /* da lontano i triangoli sono grandi: la pelle bucava la camicetta */ : c.stringi, sp = m && c.posto !== POSTO.capelli && c.posto !== POSTO.barba && c.posto !== POSTO.scarponi && !globalThis.STOFFA_PRIMA ? yield* pesiSpalla(z, sc, JS, c.n === 'busto' || c.n === 'braccia', VESTE.test(c.n) && livello < 3 ? yield* distendiPiano(z, sc, RIPOSO, INDICE) : null) : null
    const pari = livello < 2 && c.disegno === DISEGNO.testa && forma?.tratti?.ricetta && !forma.tratti.comePrima ? visoPari(forma.tratti.ricetta, forma.maestra ? 'maestro' : 'tu') : null, fatta = pari && { ...forma, tratti: { fatto: true, ricetta: forma.tratti.ricetta } } // il viso cucito prende la forma della testa da vicino, punto per punto
    for (let k = 0; k < n; k++) {
      if (k % 1500 === 1499) yield; const o = (v0 + k) * 22, h = o >> 1, q = v + k; p[0] = B.i16[h] * sc; p[1] = B.i16[h + 1] * sc; p[2] = B.i16[h + 2] * sc; const fuori = (c.n === 'cappuccio' ? 0 : c.gonfia || 0) - (c.n === 'piumino' && livello ? .007 : 0) + (st && Math.abs(p[0]) < .28 ? st[2] * S(st[0], st[1], p[1]) : 0) - (c.sotto ? (.032 + .009 * livello) * S(c.sotto[0], c.sotto[0] + .07, p[1]) * (1 - S(c.sotto[1] - .06, c.sotto[1], p[1])) : 0); if (fuori) for (let a = 0; a < 3; a++) p[a] += B.i8[o + 6 + a] / 127 * fuori
      if (c.cima && p[1] > c.cima) p[1] = c.cima; if (c.fondo && p[1] < c.fondo && Math.abs(p[0]) < .3) { p[1] = c.fondo; p[0] *= .8; p[2] *= .8 }   // costume a vita bassa; camicia che finisce dentro la cintura
      for (let a = 0; a < 3; a++) nor[q * 4 + a] = B.i8[o + 6 + a]
      if (nome === 'calzoni') { sagomaGamba(p, nor, q * 4); if (c.gamba !== undefined) { const t = Math.max(0, Math.min(1, (.895 - p[1]) / .8)), ax = Math.sign(p[0]) * (.088 + .029 * t), k = larghezzaGamba(p[1], c.gamba, sua?.donna || 0); p[0] = ax + (p[0] - ax) * k; p[2] *= k } } // il taglio di chi lo porta
      if (c.cavallo && p[1] > .38 && p[1] < .88) { const k = (1 - S(.010, .062, Math.abs(p[0]))) * c.cavallo; p[1] += k * (p[1] < .55 ? S(.38, .55, p[1]) : 1 - (p[1] - .55) / .33) }   // il cavallo dei calzoni sta dove sta, non a metà coscia
      if (c.cavallo && p[1] > .36 && p[1] < .67) { const x = Math.abs(p[0]); p[0] -= Math.sign(p[0]) * .040 * S(.36, .50, p[1]) * (1 - S(.54, .665, p[1])) * S(0, .088, x) * (1 - S(.088, .185, x)) } // le cosce in alto si toccano quasi: senza, fra le gambe restava un arco
      if (c.alto && p[1] > .17) { const k = Math.min(1, (p[1] - .17) / .12); p[1] += .085 * k; p[2] += .010 * k; if (c.n === 'scarponi') { const a = Math.sign(p[0]) * .113; p[0] = a + (p[0] - a) * (1 + .26 * k); p[2] = -.004 + (p[2] + .004) * (1 + .20 * k) } }   // a gambe scoperte si vede il gambetto intero, fino a metà polpaccio
      if (c.cala && p[2] < -.088 && p[1] < 1.80) { const k = S(-.088, -.112, p[2]); p[1] -= .055 * k; p[2] += .040 * k }   // sotto il berretto la coda esce più in basso, alla nuca
      if (c.n === 'maglione' && sua?.tratti?.ricetta?.di === 'donne') { const st = S(1.455, 1.495, p[1]) * S(.19, .13, Math.hypot(p[0], p[2])); p[0] *= 1 - .20 * st * S(.55, .95, Math.abs(p[0]) / Math.hypot(p[0], p[2] + .01)) } // il collo del maglione stava due o tre centimetri fuori dalla gola: si vedeva il vuoto
      if (!livello && c.n === 'busto' && sua?.tratti?.ricetta?.di === 'donne') { const st = 1 - .07 * S(1.518, 1.536, p[1]); p[0] *= st; p[2] = -.01 + (p[2] + .01) * st } // l'orlo di sopra resta dentro il collo della testa vera
      if (livello && c.n === 'busto' && p[1] > 1.524) { p[1] += .004 + .020 * livello; p[0] *= .92; p[2] = -.004 + (p[2] + .004) * .92 }   // oltre i pochi metri il collo della testa è tagliato più su: questo gli entra dentro, se no alla nuca resta una fessura
      if (!livello && sua?.tratti?.ricetta?.di === 'donne' && !entra && c.disegno === DISEGNO.testa && p[1] < 1.535) { const st = 1 - .10 * S(1.535, 1.512, p[1]); p[0] *= st; p[2] = -.01 + (p[2] + .01) * st } // scollate: il collo della testa di prima finisce dentro il busto. Bucava alla gola, con un'altra grana
      if (entra && c.disegno === DISEGNO.testa) nellaMaglia(p) // il collo entra nella maglia: finiva un centimetro sopra l'orlo e alla nuca si vedeva il vuoto
      let freno = 0
      if (c.lungo) allunga(p, c.lungo)
      if (c.disegno === DISEGNO.ciocche && !c.lana && c.testa && !c.prima && !c.bagnati) gonfia(p, c.n, c.testa, c.seme ?? 0, c.vol)
      if (sua?.bambino && !c.lana && FRONTE_LIBERA.includes(c.n) && p[2] > .045 && p[1] < 1.742) { const k = S(.045, .075, p[2]) * S(.085, .060, Math.abs(p[0])); p[1] += (1.742 - p[1]) * .5 * k } // ai bambini le ciocche corte finiscono sulla fronte, non sugli occhi
      if (c.lana && c.posto !== POSTO.pelle) { // compressione del capello e del suo movimento nel vento
        const z = p[2] - .012, a = Math.abs(Math.atan2(p[0], z)), lunga = LUNGHI.includes(c.n), gonfi = c.vol && !lunga, t0 = pressioneLana(c.lana, a, p[1] + (gonfi ? .0095 * (c.lana === 'fascia' ? 0 : 1) : 0), livello === 0 && lunga, c.n), t = gonfi ? Math.sqrt(t0) : t0 /* i tagli pieni si schiacciano già un poco sotto l'orlo */
        // Nei quattro bit alti dello strato, liberi sulle ciocche, 15
        // blocca il vento sotto la maglia. Le punte libere restano mobili.
        if (livello < 2 && c.disegno === DISEGNO.ciocche) freno = 16 * Math.min(15,Math.round(22*t))
        if (gonfi && c.lana !== 'fascia' && a < 1.12 && t < 1 && p[1] > 1.655 && p[1] < 1.745) { p[0] *= .68; p[2] = .012 + z * .68 } // la frangia corta resta sotto il cappello: se no ne spuntavano pezzetti sulla fronte
        else if (t) { const y = p[1] - 1.702, r = Math.hypot(p[0] / .073, z / .092, y > 0 ? y / .1 : 0); if (r > 1) { const k = 1 + (1 / r - 1) * t; p[0] *= k; p[2] = .012 + z * k; if (y > 0) p[1] = 1.702 + y * k } } if (c.lana === 'casco' && SOTTO_CASCO.includes(c.n)) nelColletto(p) }
      else if (c.bagnati && c.posto === POSTO.capelli && c.n !== 'sopracciglia') { // zuppi: perdono volume e stanno sulla testa
        crani ??= cranio(capi, presi, sc); if (crani) { const y = p[1] - 1.69, z = p[2] - .008, d = Math.hypot(p[0], y, z), R = crani(p[0], y, z, d) + .007; if (d > R) { const k = (R + (d - R) * (1 - .62 * S(1.52, 1.62, p[1]))) / d; p[0] *= k; p[1] = 1.69 + y * k; p[2] = .008 + z * k } } }
      const latoCalzone = p[0], quotaCalzone = p[1], zManica = p[2]
      const visoVicino = livello < 2 && forma?.tratti && !forma.tratti.comePrima && c.disegno === DISEGNO.testa && p[1] > 1.50 // la luce segue i tratti scolpiti in visi.js
      if (visoVicino) rigira(p, nor, q * 4, forma)
      if (!visoVicino && !c.foggia && forma.donna > .5 && !forma.bambino && livello < 3 && p[1] > .76 && p[1] < 1.42 && Math.abs(p[0]) < .26) rigira(p, nor, q * 4, forma)
      if (c.foggia) c.foggia(p); else if (vicine.has(c)) sullaDonna(p, vicine.get(c).F, forma); else { sulCorpo(p, c.taglia || nome); if (c.lana) { if (c.posto === POSTO.pelle) orecchieSotto(p, c.lana, pressioneLana) } else if (c.prima && !c.bagnati) chiomaPiena(p, forma); /* il volume a testa scoperta, per gli altri, lo dà gonfia() */ deforma(p, forma); if (forma?.bambino && COLLETTI.has(c.posto)) stringiColletto(p, forma.bambino) } if (pari) { const i = pari.punto(B.i16[h], B.i16[h + 1], B.i16[h + 2]); if (i !== undefined) { const w = pari.w[i] / 255; for (let a = 0; a < 3; a++) PV[a] = pari.P[i * 3 + a]; sulCorpo(PV, c.taglia || nome); if (c.lana) orecchieSotto(PV, c.lana, pressioneLana); deforma(PV, fatta); for (let a = 0; a < 3; a++) p[a] += (PV[a] - p[a]) * w } } pos[q * 3] = p[0]; pos[q * 3 + 1] = p[1]; pos[q * 3 + 2] = p[2]
      chi[q * 4] = c.posto + B.u8[o + 9]; chi[q * 4 + 1] = riga; chi[q * 4 + 2] = z.str ? z.str[k] : pari && !(forma.vecchio || forma.tratti.ricetta.anni > 52) ? 9 : pari ? 8 /* agli anziani restano le pieghe di prima: le ha anche la loro testa da vicino (pari-vecchi.py) */ : z.strato + freno; chi[q * 4 + 3] = (z.disegno ?? c.disegno | 0) + 32 * livello
      uv[q * 2] = B.i16[h + 5] & 65535; uv[q * 2 + 1] = B.i16[h + 6] & 65535; for (let a = 0; a < 4; a++) { oss[q * 4 + a] = sp ? sp.o[k * 4 + a] : B.u8[o + 14 + a]; pes[q * 4 + a] = sp ? sp.w[k * 4 + a] : B.u8[o + 18 + a] }
      if (c.manicaFesta) pesaManica(latoCalzone, quotaCalzone, zManica, oss, pes, q * 4)
      if (c.cavallo && c.n === 'calzoni') raccordaCalzone(latoCalzone, quotaCalzone, oss, pes, q * 4)
    }
    for (let k = 0; k < m; k++) idx[i + k] = B.i[i0 + k] + v
    if (pari) lucePari(z, pari, pos, nor, v)
    if (c.taglia) { const alto = (k) => B.i16[(v0 + B.i[i0 + k]) * 11 + 1] * sc > c.taglia; for (let k = 0; k < m; k += 3) if (alto(k) && alto(k + 1) && alto(k + 2)) idx[i + k + 1] = idx[i + k + 2] = idx[i + k] } // quello che sta sotto la giacca non serve, e piegandosi spunterebbe
    if (c.sfila) { const basso = (k) => B.i16[(v0 + B.i[i0 + k]) * 11 + 1] * sc < c.sfila; for (let k = 0; k < m; k += 3) if (basso(k) && basso(k + 1) && basso(k + 2)) idx[i + k + 1] = idx[i + k + 2] = idx[i + k] } // e lo stesso per la pelle sotto il corpetto
    if (corti) { // gli stessi vertici con meno triangoli, per chi è a qualche metro (ordine-triangoli.js)
      const f = semplici(z, () => { const P = new Float32Array(n * 3), A = new Float32Array(n * 5); for (let k = 0; k < n; k++) { const o = (v0 + k) * 22, h = o >> 1; for (let a = 0; a < 3; a++) { P[k * 3 + a] = B.i16[h + a] * sc; A[k * 5 + a] = B.i8[o + 6 + a] / 127 } A[k * 5 + 3] = (B.i16[h + 5] & 65535) / 65535; A[k * 5 + 4] = (B.i16[h + 6] & 65535) / 65535 } return { P, A } }, c.disegno === DISEGNO.ciocche ? .35 : 1)
      const via = (y) => c.taglia && y[0] > c.taglia && y[1] > c.taglia && y[2] > c.taglia || c.sfila && y[0] < c.sfila && y[1] < c.sfila && y[2] < c.sfila, Y = [0, 0, 0]
      f.forEach((I, q) => { const L = corti[q]; for (let k = 0; k < I.length; k += 3) { if (c.taglia || c.sfila) { for (let a = 0; a < 3; a++) Y[a] = B.i16[(v0 + I[k + a]) * 11 + 1] * sc; if (via(Y)) continue } L.push(I[k] + v, I[k + 1] + v, I[k + 2] + v) } })
    }
    v += n; i += m; yield
  } }
  const solo = livello < 2 && persone.length === 1; if (!SARTO) { primoDavanti(idx, chi); return maglia({ pos, nor, chi, uv, oss, pes, idx, fasce: solo && [[0, idx.length, 0, ...testaInFondo(idx, 0, idx.length, pos, chi, persone[0])]] }) } const pieno = senzaNiente(idx); primoDavanti(pieno, chi); if (!corti) return maglia({ pos, nor, chi, uv, oss, pes, idx: pieno, fasce: solo && [[0, pieno.length, 0, ...testaInFondo(pieno, 0, pieno.length, pos, chi, persone[0])]] })
  const tutti = new idx.constructor(corti.reduce((s, l) => s + l.length, pieno.length)), fasce = [[0, pieno.length, 0]]; tutti.set(pieno); let da = pieno.length; corti.forEach((l, q) => { tutti.set(l, da); fasce.push([da, l.length, FASCE_MM[q] ?? Infinity]); da += l.length }); primoDavanti(tutti.subarray(pieno.length), chi); for (const f of fasce) [f[3], f[4]] = testaInFondo(tutti, f[0], f[1], pos, chi, persone[0])
  return maglia({ pos, nor, chi, uv, oss, pes, idx: tutti, fasce })
}
/** I triangoli del viso vanno in fondo al loro elenco: quando arriva la testa da vicino (visi-vicini.js) basta disegnarne meno. Il collo resta. Torna quanti indici restano senza il viso. */
/** Donne e anziani vestiti: il collo scende e si stringe per entrare nella maglia. Lo fa anche la testa da vicino (visi-cuce.js), o le resta attorno un anello. */
export const colloEntra = (f, capi) => !!f && !f.bambino && !capi.some((c) => c.n === 'busto')
export function nellaMaglia(p) { if (p[1] >= 1.575) return; const k = S(1.575, 1.530, p[1]); p[1] -= .042 * k; p[0] *= 1 - .05 * k; p[2] = -.01 + (p[2] + .01) * (1 - .05 * k); if (p[2] > 0) p[2] -= .0185 * k * Math.exp(-((p[0] / .030) ** 2)) }
/** Quanto scende (m) il collo di questa persona rispetto al modello: i bambini quattro o cinque centimetri. */
export const colloGiu = (f) => { const p = [0, 1.522, 0]; deforma(p, f); return p[1] - 1.522 }
/** Dove finisce il collo della testa da vicino. A chi ce l'ha infilato nella maglia finisce tre centimetri più giù, e lì sotto il collo del corpo non si disegna: lo bucava a chiazze. */
export const colloVero = ({ forma, capi }) => colloGiu(forma) - (colloEntra(forma, capi) ? .030 : 0)
function testaInFondo(I, da, n, pos, chi, spec) { // sulla nuca la testa nuova comincia più in alto, e il collo la segue
  const giu = colloVero(spec), entra = giu < colloGiu(spec.forma), T = [], su = (v) => pos[v * 3 + 1] > 1.522 + giu + .040 * S(.0, -.045, pos[v * 3 + 2]) && chi[v * 4 + 3] % 32 === DISEGNO.testa; const via = entra && new Uint8Array(chi.length / 4); /* nella maglia vanno via anche i triangoli a cavallo; per punti, come fa fasce-lontane.js coi suoi elenchi */ if (via) for (let i = da; i < da + n; i += 3) if (su(I[i]) || su(I[i + 1]) || su(I[i + 2])) via[I[i]] = via[I[i + 1]] = via[I[i + 2]] = 1; let q = da; for (let i = da; i < da + n; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; if (via ? via[a] && via[b] && via[c] : su(a) && su(b) && su(c)) T.push(a, b, c); else { I[q++] = a; I[q++] = b; I[q++] = c } }
  for (let i = 0; i < T.length; i++) I[q + i] = T[i]; return [q - da, chiomaInTesta(I, da, q - da, chi)]
}
/** I triangoli dei capelli cuciti vanno in testa all'elenco: con la chioma da vicino (chiome-vicine.js) si comincia a disegnare dopo di loro. Torna quanti indici sono. */
const chiomaInTesta = (I, da, n, chi) => {
  const sua = (v) => { const p = chi[v * 4] - POSTO.capelli, d = chi[v * 4 + 3] % 32; return p >= 0 && p < 4 /* la tinta 4 sono le sopracciglia: restano */ && (d === DISEGNO.ciocche || d === DISEGNO.capelli) }, resto = []; let q = da
  for (let i = da; i < da + n; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; if (sua(a)) { I[q++] = a; I[q++] = b; I[q++] = c } else resto.push(a, b, c) }
  for (let i = 0; i < resto.length; i++) I[q + i] = resto[i]; return q - da
}
/** Quanti punti ha un capo a un livello. */
export const quanti = (c, l) => ((c.da ?? 0) > l ? 0 : prendi1(c, l).n)
/** Normalizzati solo per la scheda (vedi interi()): chi li legge da qui trova sempre il numero intero. */
class Interi extends THREE.BufferAttribute { constructor(a, n) { super(a, n, true) } getComponent(i, k) { return this.array[i * this.itemSize + k] } getX(i) { return this.getComponent(i, 0) } getY(i) { return this.getComponent(i, 1) } getZ(i) { return this.getComponent(i, 2) } getW(i) { return this.getComponent(i, 3) } }
export function maglia({ pos, nor, chi, uv, oss, pes, idx, fasce }) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('chi', new Interi(chi, 4)); /* normalizzati, come tutto il resto: vedi interi() */ g.setAttribute('uvp', new THREE.BufferAttribute(uv, 2, true)); g.setAttribute('ossa4', new Interi(oss, 4)); g.setAttribute('pesi4', new THREE.BufferAttribute(pes, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return conFasce(g, fasce)
}
export const triangoli = (capi, livello) => capi.reduce((s, c) => (c.da ?? 0) > livello ? s : s + prendi1(c, livello).m / 3, 0)

// ---- texture condivise
const prendi = (f) => fetch(DOVE + f).then((r) => { if (!r.ok) throw new Error(f); return r }).catch((e) => { if (f.startsWith('alta/')) return fetch(DOVE + f.slice(5)); throw e })
/** Chi manda le immagini alla scheda mentre si gioca: la guardia (src/scena.js), non sul telefono. Senza, le pile salgono tutte insieme al primo disegno. */
export const SCHEDA = { guardia: null }
/** La stessa pila, un foglio per volta e uno per fotogramma. In un colpo solo i tessuti chiedevano alla scheda 256 MB appena arrivava la prima persona, e altri 192 restavano per sempre in memoria: qui resta solo quello che sta sulla scheda. */
async function pilaAPassi(file, lato, srgb, G, incavo) {
  if (incavo && typeof OffscreenCanvas !== 'undefined') { const c = new OffscreenCanvas(lato, lato), x = c.getContext('2d', { willReadFrequently: true }), blob = await Promise.all(file.map((f) => prendi(f).then((r) => r.blob()))), t = await stoffeStrette(file.length, lato, PESO.filo, G, async (k) => { const im = await createImageBitmap(blob[k], { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); if (im.width === lato && im.height === lato) return im; x.drawImage(im, 0, 0, lato, lato); im.close(); return x.getImageData(0, 0, lato, lato).data }); if (t) return t }
  const fogli = [], t = new THREE.DataArrayTexture({ BYTES_PER_ELEMENT: 1, subarray: (a) => fogli[a / (lato * lato * 4)] }, lato, lato, file.length); t.format = THREE.RGBAFormat; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = PESO.filo
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(lato, lato) : Object.assign(document.createElement('canvas'), { width: lato, height: lato }), x = c.getContext('2d', { willReadFrequently: true }), gl = G.r.getContext(), blob = await Promise.all(file.map((f) => prendi(f).then((r) => r.blob())))
  for (let k = 0; k < blob.length; k++) {
    const im = await createImageBitmap(blob[k], { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); x.drawImage(im, 0, 0, lato, lato); im.close(); fogli[k] = x.getImageData(0, 0, lato, lato).data
    t.addLayerUpdate(k); t.needsUpdate = true
    await G.quando(() => { // le miniature di tutta la pila si fanno una volta sola, con l'ultimo foglio. Non si può spegnere t.generateMipmaps nel mezzo: per three.js sarebbe un'altra immagine, e butterebbe i fogli già saliti
      const fa = gl.generateMipmap; if (k < blob.length - 1) gl.generateMipmap = () => {}
      try { G.r.initTexture(t) } finally { gl.generateMipmap = fa; fogli[k] = null }
    })
  }
  return t
}
export async function pila(file, lato, srgb, vuoto, incavo) {
  if (SCHEDA.guardia) return pilaAPassi(file, lato, srgb, SCHEDA.guardia, incavo)
  const t = new THREE.DataArrayTexture(new Uint8Array(lato * lato * 4 * file.length).fill(vuoto), lato, lato, file.length); t.format = THREE.RGBAFormat; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = PESO.filo
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(lato, lato) : Object.assign(document.createElement('canvas'), { width: lato, height: lato }), x = c.getContext('2d', { willReadFrequently: true })
  await Promise.all(file.map((f) => prendi(f).then((r) => r.blob()).then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })))).then(async (im) => { for (let k = 0; k < im.length; k++) { x.drawImage(im[k], 0, 0, lato, lato); t.image.data.set(x.getImageData(0, 0, lato, lato).data, lato * lato * 4 * k); im[k].close(); await new Promise((r) => setTimeout(r)) } })
  t.needsUpdate = true; return t
}
export const trame = { value: null }, comune = { uSpinta: { value: new THREE.Vector2(.010, .022) }, /* solo nell'ombra: testa cucita e ciocche arretrano di tanti metri. Lì il fondo dei capelli è fatto di pochi triangoli grandi, e sulla fronte proiettava lastre a bordi dritti */ rilievo: { value: null }, masch: { value: null }, pelli: { value: null }, ossaT: { value: null }, tinteT: { value: null }, scritte: { value: SARTO ? null : foglio() }, ora: { value: 0 }, vento: { value: new THREE.Vector3(.6, 0, .4) } }
/** Il tempo e il vento (m/s, nel mondo) che muovono capelli e pelo: una volta per quadro. */
export function aria(t, x, y, z) { comune.ora.value = t; if (x !== undefined) comune.vento.value.set(x, y, z) }
let scritteP = null, trameP = null, chiave = ''
/** Le misure delle trame per il livello scelto; se cambiano a gioco avviato si ricaricano, e le vecchie restano finché le nuove non sono pronte. */
export function misure(q) { for (const k of ['tessuto', 'maschere', 'pelli', 'filo']) if (q[k]) PESO[k] = q[k]; if (trameP && chiave !== firma()) { trameP = null; caricaTrame().catch(e => console.warn('[trame]', e)) } }
const firma = () => [PESO.tessuto, PESO.maschere, PESO.pelli].join()
export function caricaTrame() {
  if (trameP) return trameP; const mia = chiave = firma(), alta = (k) => (PESO.tessuto > 1024 && k < GRANDI ? 'alta/' : '')
  scritteP ??= caratteri().then(() => { const c = atlante(); scrivi(comune.scritte.value, c.getContext('2d').getImageData(0, 0, c.width, c.height).data) }).catch(e => { scritteP = null; throw e })
  const richiesta = trameP = Promise.all([scritteP, pila([...Array(12)].map((_, k) => `${alta(k)}r${k}.jpg`), PESO.tessuto, false, 128, true), pila([0, 1, 2, 3, 4, 5, 6, 7, 11].map((k) => `${alta(k)}c${k}.jpg`), PESO.maschere, false, 0), pila([8, 9, 12, 10].map((k) => `c${k}.jpg`), PESO.pelli, true, 180)]).then(([, ...t]) => {
    if (trameP !== richiesta || mia !== chiave) { for (const x of t) x.dispose(); return } ['rilievo', 'masch', 'pelli'].forEach((n, i) => { comune[n].value?.dispose(); comune[n].value = t[i] })
  }).catch(e => { if (trameP === richiesta) trameP = null; throw e })
  return richiesta
}
export const datiOssa = new Float32Array(LARGA * PESO.posti * 4), datiTinte = new Uint8Array(SLOT * (PESO.posti + righeAlzate(SLOT)) * 4) // sotto l'ultima persona, le forme del cappuccio alzato
comune.ossaT.value = Object.assign(new THREE.DataTexture(datiOssa, LARGA, PESO.posti, THREE.RGBAFormat, THREE.FloatType), { needsUpdate: true }); comune.tinteT.value = Object.assign(new THREE.DataTexture(datiTinte, SLOT, PESO.posti + righeAlzate(SLOT), THREE.RGBAFormat, THREE.UnsignedByteType), { needsUpdate: true })
export const RIGA = LARGA * 4
/** Scrive una tinta: colore esadecimale (sRGB) e ruvidità 0..1. */
export function tingi(riga, slot, hex, a = .7) { const o = (riga * SLOT + slot) * 4; datiTinte[o] = hex >> 16 & 255; datiTinte[o + 1] = hex >> 8 & 255; datiTinte[o + 2] = hex & 255; datiTinte[o + 3] = Math.round(a * 255); comune.tinteT.value.needsUpdate = true }
/** La neve addosso (cappuccio-su.js): cappuccio 0 giù … 1 su, giubbotto 0 tolto … 1 chiuso, (la terza casella è la neve: manto-gente.js), 1 = giubbotto portato apposta. */
export function copri(riga, su, giaccone, portato = 0) { const o = riga * RIGA + CASELLA * 4; datiOssa[o] = su; datiOssa[o + 1] = giaccone; datiOssa[o + 3] = portato }
/** Le plafoniere accese attorno a questa persona (autobus, cabine): 0 all'aperto, 1 al massimo. Una casella libera delle tinte, spedita alla scheda solo quando cambia. */
export function interno(riga, quanto) { const o = (riga * SLOT + 60) * 4, v = Math.round(Math.min(1, Math.max(0, quanto)) * 255); if (datiTinte[o] !== v) { datiTinte[o] = v; comune.tinteT.value.needsUpdate = true } }
export function numeri(riga, slot, a, b, c, d) { const o = (riga * SLOT + slot) * 4; datiTinte[o] = a * 255; datiTinte[o + 1] = b * 255; datiTinte[o + 2] = c * 255; datiTinte[o + 3] = d * 255; comune.tinteT.value.needsUpdate = true }

// ---- il materiale
/** SNELLA: ombra e programma svelto. Seguono la posa, le gonne, le cosce di chi siede e gli orli al vento; saltano le espressioni del viso e i ritocchi di vita e maniche, che lì non si vedono e a Windows costavano secondi. */
const VERT = '#ifdef RIPIEGO\n#define SNELLA\n#endif\n' + STOFFA + GAMBA + /* glsl */`
attribute vec4 chi; attribute vec2 uvp; attribute vec4 ossa4; attribute vec4 pesi4; uniform highp sampler2D ossaT; uniform float ora; uniform vec3 vento;
varying vec2 vUvp; varying vec3 vRest; varying float vCav; flat varying vec4 vChi; flat varying float vDis; flat varying float vVia; varying float vAlt;
vec3 osso(int o, int y, vec3 p){ vec4 q = vec4(p, 1.); return vec3(dot(texelFetch(ossaT, ivec2(o * 3, y), 0), q), dot(texelFetch(ossaT, ivec2(o * 3 + 1, y), 0), q), dot(texelFetch(ossaT, ivec2(o * 3 + 2, y), 0), q)); }
// Il bacino serve a gonna, orli, giacca e cosce: le sue tre righe si leggono una volta per punto. Rilette a ogni conto (decine di volte) gonfiavano il programma, e Windows ci metteva secondi in più a prepararlo
vec4 bA, bB, bC; vec3 dalBacino(vec3 p){ return vec3(dot(bA.xyz, p) + bA.w, dot(bB.xyz, p) + bB.w, dot(bC.xyz, p) + bC.w); }
void riga3(int o, int y, float w, inout vec4 a, inout vec4 b, inout vec4 c){ a += w * texelFetch(ossaT, ivec2(o, y), 0); b += w * texelFetch(ossaT, ivec2(o + 1, y), 0); c += w * texelFetch(ossaT, ivec2(o + 2, y), 0); }
vec3 nostro(vec3 v){ return v * mat3(modelMatrix) / dot(modelMatrix[0].xyz, modelMatrix[0].xyz); }
bool aMollo(); // definita sotto, dopo la tabella delle tinte
// le ciocche: il vento del luogo più quello che si fa muovendosi (casella 207 della riga), di più in punta e dove i capelli sono lunghi
vec3 soffia(){ if (abs(mod(chi.w + .1, 32.) - 20.1) > .5) return vec3(0.); float s = uvp.y * 16., m = floor(s) / 15., v = fract(s), k = m * v * sqrt(v) * .17 * (1. - floor(chi.z / 16.) / 15.); if (k < .0004) return vec3(0.); vec4 q = texelFetch(ossaT, ivec2(207, int(chi.y + .5)), 0); vec3 a = nostro(vento) + q.xyz; if (aMollo()) a *= .25; /* bagnati pesano */ float f = length(a) + .001, se = dot(position, vec3(34., 9., 27.)) + floor(uvp.x * 32.) * .16 + chi.y * 1.7; // i ciuffi vicini vanno insieme
  float o = ora * (2.2 + min(f, 14.) * .9), on = sin(o + se - v * 5.) * .6 + sin(o * 1.73 + se * 1.9 - v * 8.) * .4; vec3 d = a / f, tr = normalize(vec3(-d.z, .35, d.x) + .001); vec3 sp = (d + vec3(0., .25, 0.)) * k * (1. - exp(-f * .10)) * (1. + .22 * on) + tr * k * on * min(.32, .05 + f * .03); if (chi.x > 9.5 && chi.x < 14.5) sp += vec3(sin(ora * 1.3 + se), 0., cos(ora * 1.1 + se)) * k * .035; vec3 fu = normalize(position - vec3(0., clamp(position.y, 1.3, 1.70), .015)); /* la stessa per i due lembi del pelo, se no col vento si allarga */ return sp - fu * min(0., dot(sp, fu)) * .72; } // contro la pelle non ci entrano: ci scorrono sopra
vec4 cella(int x){ return texelFetch(ossaT, ivec2(x, int(chi.y + .5)), 0); }
// Lo strato 13 descrive la finitura di zip, tasche e ghette. Usiamo il
// posto della tinta per muovere i dettagli dei calzoni insieme alle gambe.
float capoBase(float strato) {
  return strato == 13. && chi.x > ${POSTO.gambe - 1}.5 && chi.x < ${POSTO.gambe + 3}.5 ? 3. : strato; // tutte e quattro le tinte: toppe e ghette hanno la seconda e la terza, e restavano ferme mentre la tela si muoveva
}
${GIRA}
${TESI}${GOMITO}// gomiti e ginocchia (ossa 15-16, 34-35, 2-3, 6-7): il punto gira attorno al perno tenendo la sua distanza; la punta sporge. Poi la stoffa fa le sue pieghe (pieghe.js)
void snoda(vec4 a, vec4 b, vec4 c, vec3 n, inout vec3 t, inout vec3 nn){
  if (chi.w > 63.5 || dot(a, a) < 1e-9) return; /* figura nascosta: tutta in un punto, e lì resta, se no fa le strisce */ float tipo = mod(chi.w + .1, 32.) - .1, z = floor(chi.z + .5), strato = z > 254.5 ? 9. : capoBase(mod(z, 16.)); if (tipo > 7.5 && tipo < 8.5 || tipo > 19.5 || tipo > 5.5 && tipo < 6.5) return;
#if !defined(SNELLA) || defined(RIPIEGO) // lo svelto tiene spalla e fianco: a braccio alzato, da vicino, la manica si gonfiava. L'ombra ne fa a meno
  giraSpalla(a, b, c, n, t, nn);
#endif
  bool capo = strato < 5.5 || strato > 12.5 && strato < 13.5, da = chi.w < 31.5 && capo && tipo != 7. && tipo != 9. && (strato != 3. || z > 15.5); float s = position.x < 0. ? 1. : 0., wa = 0., wb = 0.; bool br = true; vec4 A = vec4(15. + 19. * s), B = vec4(16. + 19. * s);
  wa = dot(vec4(lessThan(abs(ossa4 - A), vec4(.5))), pesi4); wb = dot(vec4(lessThan(abs(ossa4 - B), vec4(.5))), pesi4);
  if (wa + wb < .5) { br = false; A = vec4(2. + 4. * s); B = vec4(3. + 4. * s); wa = dot(vec4(lessThan(abs(ossa4 - A), vec4(.5))), pesi4); wb = dot(vec4(lessThan(abs(ossa4 - B), vec4(.5))), pesi4); }
  float mor = tipo > 14.5 && tipo < 15.5 ? 1.8 : tipo > .5 && tipo < 3.5 ? 1.4 : 1.; int is = int(s);
  if (wa + wb > .5) { vec4 g = cella((br ? 192 : 194) + is), de = cella((br ? 208 : 210) + is); float ra = br ? .058 : .080; vec3 q = position - g.xyz, asse = normalize(g.xyz - cella((br ? 196 : 212) + is).xyz + vec3(0., 1e-6, 0.));
    if (wa > .004 && wb > .004 && g.w > .02) { int y = int(chi.y + .5), ia = int(A.x) * 3, ib = int(B.x) * 3; vec4 a0 = texelFetch(ossaT, ivec2(ia, y), 0), a1 = texelFetch(ossaT, ivec2(ia + 1, y), 0), a2 = texelFetch(ossaT, ivec2(ia + 2, y), 0), b0 = texelFetch(ossaT, ivec2(ib, y), 0), b1 = texelFetch(ossaT, ivec2(ib + 1, y), 0), b2 = texelFetch(ossaT, ivec2(ib + 2, y), 0);
      float w = wb / (wa + wb), k2 = dot(a0.xyz, a0.xyz); w = mix(w, smoothstep(.16, .84, w), .8); vec4 m0 = mix(a0, b0, w), m1 = mix(a1, b1, w), m2 = mix(a2, b2, w);
      vec3 h = vec3(dot(b2.xyz, a1.xyz) - dot(b1.xyz, a2.xyz), dot(b0.xyz, a2.xyz) - dot(b2.xyz, a0.xyz), dot(b1.xyz, a0.xyz) - dot(b0.xyz, a1.xyz)) / k2; float sn = length(h), co = .5 * ((dot(b0.xyz, a0.xyz) + dot(b1.xyz, a1.xyz) + dot(b2.xyz, a2.xyz)) / k2 - 1.); h /= max(sn, 1e-4);
      float st = 1. / max(.22, sqrt(max(0., (1. - w) * (1. - w) + w * w + 2. * w * (1. - w) * co))), entra = smoothstep(.55, .95, wa + wb) * smoothstep(.01, .06, sn); st = mix(min(st, 1.05), st, smoothstep(.55, -.35, dot(normalize(q - asse * dot(q, asse) + 1e-5), de.xyz))); // nell'incavo la stoffa rientra: a gonfiarla la manica si rovescia fuori
      vec3 d = vec3(dot(m0.xyz, q), dot(m1.xyz, q), dot(m2.xyz, q)), e = vec3(dot(m0.xyz, n), dot(m1.xyz, n), dot(m2.xyz, n)); d = mix(d, h * dot(h, d) + (d - h * dot(h, d)) * st, step(.01, sn)); e = mix(e, h * dot(h, e) + (e - h * dot(h, e)) * st, step(.01, sn));
      vec4 pc = vec4(g.xyz, 1.); float l = dot(q, asse), fuori = max(0., -dot(normalize(q - asse * l + 1e-5), de.xyz)); vec3 f = -vec3(dot(m0.xyz, de.xyz), dot(m1.xyz, de.xyz), dot(m2.xyz, de.xyz)) * st;
      d += f * (br ? length(q - asse * l) * .22 * smoothstep(.3, 2., g.w) * pow(4. * w * (1. - w), 1.5) : smoothstep(.3, 1.7, g.w) * exp(-l * l / (ra * ra * .45)) * ra * (strato == 6. ? .04 : .28 /* il ginocchio nudo è osso, non stoffa che sporge */)) * fuori * fuori; if (br) dritti(a0.xyz, a1.xyz, a2.xyz, b0.xyz, b1.xyz, b2.xyz, g.w, de.xyz, asse, q, fuori, 4. * w * (1. - w), d); t = mix(t, vec3(dot(m0, pc), dot(m1, pc), dot(m2, pc)) + d, entra); nn = mix(nn, e, entra); }
#ifndef SNELLA
    if (br) incavo(int(A.x) * 3, int(B.x) * 3, g, de.xyz, q, asse, n, smoothstep(.55, .95, wa + wb), t, nn);
    if (da) t += normalize(nn) * length(a.xyz) * pSnodo(position, g.xyz, asse, de.xyz, g.w, ra, mor);
#endif
  }
#ifdef SNELLA
  if (strato == 3. && chi.x > 24.5 && chi.x < 29.5) { vec3 ra = vec3(position.x - (position.x < 0. ? -1. : 1.) * .109, 0., position.z - .004); ra /= max(length(ra), .01); t += vec3(dot(a.xyz, ra), dot(b.xyz, ra), dot(c.xyz, ra)) * pGambaLontana(position, cella(194 + is)); }
#ifdef RIPIEGO
  if (strato < 2.5 && chi.w < 95.5) tesi(is, t, nn);
#endif
#else
  // l'ala: a braccio alzato il fianco del busto non lo segue (osso 11 = petto, 10 = schiena). Sotto la vita non vale più: l'orlo è del bacino e delle cosce
  if (strato < 2.5 && chi.w < 95.5) tesi(is, t, nn); // giacche, piumini e maglioni: src/vestiti-tesi.js
  else if (capo && strato != 3. && abs(position.x) < .27 && !(strato > 4.5 && strato < 5.5 && position.y < 1.06)) { /* la gonna non è il fianco: col braccio in alto resta alle gambe */ vec4 sp = cella(196 + is); float u = smoothstep(-.35, .6, sp.w); if (u > .01) { vec2 q = vec2(abs(position.x) - abs(sp.x), position.y - sp.y); float k = u * .85 * smoothstep(.88, 1.08, position.y) * smoothstep(-.05, -.13, q.y) * smoothstep(.045, -.02, q.x + .12 * min(0., q.y + .13)) * (1. - smoothstep(0., .8, pesoOsso(15. + 19. * s))); int y = int(chi.y + .5);
    vec4 p1 = vec4(position, 1.), b0 = mix(texelFetch(ossaT, ivec2(30, y), 0), texelFetch(ossaT, ivec2(33, y), 0), smoothstep(1.10, 1.30, position.y)), b1 = mix(texelFetch(ossaT, ivec2(31, y), 0), texelFetch(ossaT, ivec2(34, y), 0), smoothstep(1.10, 1.30, position.y)), b2 = mix(texelFetch(ossaT, ivec2(32, y), 0), texelFetch(ossaT, ivec2(35, y), 0), smoothstep(1.10, 1.30, position.y));
    t = mix(t, vec3(dot(b0, p1), dot(b1, p1), dot(b2, p1)), k); nn = mix(nn, vec3(dot(b0.xyz, n), dot(b1.xyz, n), dot(b2.xyz, n)), k); } }
  saleCapo(a, b, c, strato, t);
  if (da) { float h = 0.; if (strato > 2.5 && strato < 3.5) { vec3 ra = vec3(position.x - (position.x < 0. ? -1. : 1.) * .109, 0., position.z - .004); ra /= max(length(ra), .01); if (chi.x > 24.5 && chi.x < 29.5) t += vec3(dot(a.xyz, ra), dot(b.xyz, ra), dot(c.xyz, ra)) * pGamba(position, cella(194 + is), mor); h = pAnca(position, cella(212 + is), mor) * smoothstep(.86, .80, position.y); } else if (abs(position.x) < .34) h = pSpalla(position, cella(196 + is), mor) * smoothstep(.34, .29, abs(position.x)) + pVita(position, cella(214), mor) * smoothstep(.24, .20, abs(position.x)); t += normalize(nn) * length(a.xyz) * h; }
  else if (chi.w > 31.5 && strato == 3. && chi.x > 24.5 && chi.x < 29.5) { vec3 ra = vec3(position.x - (position.x < 0. ? -1. : 1.) * .109, 0., position.z - .004); ra /= max(length(ra), .01); t += vec3(dot(a.xyz, ra), dot(b.xyz, ra), dot(c.xyz, ra)) * pGambaLontana(position, cella(194 + is)); }
#endif
}
${BATTITO}
${MIMICA}${GONNA}${ORLI}${ACCOSCIATO}void posa(out vec4 a, out vec4 b, out vec4 c){ a = b = c = vec4(0.); int y = int(chi.y + .5); for (int k = 0; k < 4; k++) if (pesi4[k] > .003) riga3(int(ossa4[k] + .5) * 3, y, pesi4[k], a, b, c);
#ifndef SNELLA
  battito(a,b,c);
#endif
  // il livello di dettaglio mostrato sta nell'ultima casella della riga: [adesso, prima, quanto e' entrato, 1]
  vec4 li = texelFetch(ossaT, ivec2(215, y), 0); float L = floor(chi.w / 32. + .01); vDis = 2.; if (li.w > .5) { if (abs(L - li.x) < .5) vDis = li.z >= .99 ? 2. : li.z; else if (abs(L - li.y) < .5 && li.z < .99) vDis = -max(li.z, .02); else a = b = c = vec4(0.); }
  ${NASCOSTO}
  // chi finisce addosso alla camera svanisce tutto insieme (distanza dall'asse bacino-testa): a pezzi si vedrebbe dentro la testa. La camera si porta nello spazio della persona.
  vec3 pa = osso(0, y, vec3(0., .95, 0.)), pb = osso(13, y, vec3(0., 1.70, .02)), u = pb - pa, q = nostro(cameraPosition - modelMatrix[3].xyz) - pa; vVia = distance(q, u * clamp(dot(q, u) / dot(u, u), 0., 1.)) + (li.w > 1.5 ? .34 : 0.) /* chi recita (src/corpo-attore.js) resta intero fino a 40 cm: nei primi piani la giacca si bucava di puntini, bianchi dove dietro c'è la neve */; }
${COPRE}
bool daBagno(){ return texelFetch(tinteT, ivec2(54, int(chi.y + .5)), 0).a > .5; }
bool aMollo(){ return texelFetch(tinteT, ivec2(53, int(chi.y + .5)), 0).g > .5 && daBagno(); }
${SPESSORE}
${CADUTA}`
const FRAG = STOFFA + GAMBA + /* glsl */`
uniform highp sampler2D ossaT; uniform mediump sampler2DArray rilievo; uniform mediump sampler2DArray masch; uniform mediump sampler2DArray pelli; uniform sampler2D tinteT; uniform sampler2D scritte; uniform float uPassoStampa; uniform float ora;
${LEGGE_STOFFA}
varying vec2 vUvp; varying vec3 vRest; varying float vCav; flat varying vec4 vChi; flat varying float vDis; flat varying float vVia; varying float vAlt; float gStoffa; float gRuvido, gMetallo, gOcc, gVello; vec3 gNorm; float gAlt; float gDente = 0.;
${IMPUNTURE}
${LUCE_STOFFA}
${GIACCHE}${GIACCA_SVELTA}
${DETTAGLI_CAPI}${DETTAGLI_DIVISA}
${FRAMMENTO}
${RUMORE_VOLUME}
${GRUMI}
float versoPolso(){ return smoothstep(.095, .047, length(vRest - vec3(sign(vRest.x) * .588, 1.046, .081))); } // 1 dove la mano finisce nel braccio
vec4 tinta(float k){ vec4 c = texelFetch(tinteT, ivec2(int(vChi.x + vPortato * 49. + k + .5), int(vChi.y + .5)), 0); c.rgb = pow(c.rgb, vec3(2.2)); return c; }
vec4 cella(int x){ return texelFetch(ossaT, ivec2(x, int(vChi.y + .5)), 0); }
// le pieghe vive (pieghe.js) punto per punto: le stesse che alzano i vertici, qui fanno l'ombra
${DRAPPO}
float viva(int strato, float mor){ int is = vRest.x < 0. ? 1 : 0; vec3 p = vRest; bool ga = strato == 3; float x = abs(p.x), h = 0.; // gamba e braccio passano dalla stessa pSnodo: scritta una volta sola il programma si prepara prima
  vec4 a = cella((ga ? 212 : 196) + is), g = cella((ga ? 194 : 192) + is); if (ga || x > .25) h = pSnodo(p, g.xyz, normalize(g.xyz - a.xyz), cella((ga ? 210 : 208) + is).xyz, g.w, ga ? .080 : .058, mor) * (ga ? 1. : smoothstep(.25, .29, x));
  if (ga) h += pAnca(p, a, mor) * smoothstep(.86, .80, p.y) + (vChi.x > 24.5 && vChi.x < 29.5 ? pGamba(p, vec4(g.xyz, g.w * (1. - .85 * smoothstep(10., 14., length(vViewPosition)))), mor) : 0.);
  else if (x < .34) h += pSpalla(p, a, mor) * smoothstep(.34, .29, x) + pVita(p, cella(214), mor) * smoothstep(.24, .20, x); return h; }
vec4 grezza(float k){ return texelFetch(tinteT, ivec2(int(k + .5), int(vChi.y + .5)), 0); }
vec3 lin(vec4 c){ return pow(c.rgb, vec3(2.2)); }
float caso(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
${RUMORE_PIANO}
float norve(vec2 p){ vec2 q = floor(abs(fract(p) - .5) * 17.); float d = q.x + q.y; float s = step(d, 7.5) * step(.5, abs(q.x - q.y)) * step(1.5, abs(d - 4.)) + step(d, .5); return clamp(s + step(abs(d - 8.), .4) * step(q.y, 2.5), 0., 1.); }
// una scritta dell'atlante di marche.js: c centro, larga in metri (l'altezza è un ottavo), p il punto; torna quanto è coperto da scritta e filo
vec2 scritta(int id, vec2 p, vec2 c, float larga){ vec2 q = (p - c) / vec2(larga, larga * .125) + .5; vec2 a = vec2((q.x + float(id % 2)) * .5, 1. - (float(id / 2) + 1. - q.y) / 16.); a.y *= .5; vec2 scalaStampa = vec2(.5, .03125) * (1.-uPassoStampa); vec2 g = textureGrad(scritte, a, dFdx(q)*scalaStampa, dFdy(q)*scalaStampa).rg; return (q.x < .0 || q.x > 1. || q.y < .03 || q.y > .97) ? vec2(0.) : g; }
${FIBRA}
${SGUARDO}
${PELLE_NUDA}
${DIRNDL}${DIRNDL_SVELTO}
${CAPPUCCIO}
vec3 gFilo; float gDir = 0., gLuce, gAlfa = 1.;
${PELLE_VISO}
// dove cominciano i capelli: la stessa formula di attaccatura() in capelli.js (se cambia, cambia in tutte e due)
float attaccatura(float an, float st){ if (an < 50.) return 1.7462 + .003 * cos(an * .1) + .0013 * sin(an * .37 + 1.) + .0008 * sin(an * .93) + st * .030 * smoothstep(10., 34., an) - .024 * smoothstep(32., 50., an) * (1. - st * .5); if (an < 65.) return mix(1.7245 + st * .042, 1.664, smoothstep(50., 65., an)); if (an < 98.) return mix(1.664, 1.7005, smoothstep(73., 83., an)); return mix(1.7005, 1.588, smoothstep(96., 122., an)); }
/* la forma della testa da vesti(): donna, quanto è cresciuta (da .45 a 1 solo i bambini: visi-bambini.js), costume, corona di capelli e spalle curve dall'età. Torna le misure del modello, dove sono disegnati capelli e sopracciglia. */
vec3 testaModello(vec3 q, inout vec4 fo){ float bi = step(.42, fo.y), co = step(.45, fo.w), cu = step(.1, fo.w - .5 * co), kb = 1. + (.25 - .01 * bi) * fo.y; q.z -= .030 * cu; q.y = 1.55 + (q.y + .05 * bi * fo.y - 1.55) / kb; fo.y = bi; fo.w = co; q.xz /= kb; q.y = 1.66 + (q.y - 1.66) / (1. - .035 * fo.x); q.x /= 1. - .045 * fo.x; return q; }
`
const COLORE = /* glsl */`
  { float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (vDis >= 0. ? n > vDis : n < -vDis) discard; if (n > smoothstep(.42, .74, vVia)) discard; }  // chi finisce addosso alla camera si scioglie
 
  int strato = int(vChi.z + .5), tipo = int(vChi.w + .5); copreVia(strato, tipo); bool muso = tipo == 18, capo = false; if (muso) tipo = 5; vec3 col = vec3(.5); gMetallo = 0.; gRuvido = .75; gOcc = 1.; gVello = 0.; gAlt = 0.; gNorm = vec3(.5, .5, 1.);
  float lont = length(vViewPosition), vic = 1. - smoothstep(5., 11., lont); vec2 mm = vUvp * 1280.;   // sui capi 1 = 1,28 m
  if (strato < 12) gNorm = stoffa_(vUvp, strato, 0.); gOcc = strato == 11 ? 1. : gNorm.z; if (strato < 8) { float cuci = max(smoothstep(.34, .16, gOcc), smoothstep(.72, .92, length(gNorm.xy * 2. - 1.))); gOcc = mix(gOcc, .72, cuci); gNorm.xy = mix(gNorm.xy, vec2(.5), cuci); if (vChi.x > 44.5 && vChi.x < 49.5) { gOcc = .92; gNorm = vec3(.5, .5, 1.); } else if (strato == 1) { gOcc = max(gOcc, .75); gNorm.xy = mix(gNorm.xy, vec2(.5), .45); } else if (tipo != 2 && vCav > -5.) { gOcc = mix(gOcc, 1., .5); gNorm.xy = mix(gNorm.xy, vec2(.5), .60); } else if (tipo == 15) { gOcc = mix(gOcc, 1., .85); gNorm.xy = mix(gNorm.xy, vec2(.5), .92); } } /* il piumino da vicino è cucito dalla sartoria sulla forma della giacca: della sua mappa resta poco */ /* nelle cuciture della mappa non c'è niente di cotto: niente puntini neri */
  bool bagno = strato == 3 && grezza(54.).a > .5 && vRest.y > .60; if (bagno) { gNorm = vec3(.5, .5, 1.); gOcc = 1.; } // i pantaloncini da bagno non hanno le cuciture dei calzoni
  gStoffa = 0.; bool telo = vChi.x > 44.5 && vChi.x < 46.5, sarto = vCav > -5. && !telo;
  if (!gl_FrontFacing && sarto && vCav < 1.05 && strato < 3 && abs(vRest.x) > .13 && abs(vRest.x) < .52 && vRest.y < 1.45 && vRest.y > .97) discard; // a gomito chiuso o ascella tirata un lembo della manica si rovescia: il rovescio non si deve vedere. Sotto le maniche è il dentro della giacca: senza, ci si vedeva attraverso
  if (strato == 13) { // quello che la sartoria cuce sopra: zip, cursori, linguette. x di traverso 0..1, y in millimetri lungo la striscia
    float che = floor(vUvp.x * 8.), x = clamp((fract(vUvp.x * 8.) - .02) / .96, 0., 1.), y = vUvp.y * 2000., a = abs(x - .5); vec4 t0 = tinta(0.), t1 = tinta(1.), t2 = tinta(2.); vec3 fo = davantiPista(vRest.y, int(grezza(59.).w * 255. + .5) - 1, t0.rgb, t1.rgb, tinta(3.).rgb); float px = max(fwidth(y), .001); gStoffa = 1.; if (vChi.x == 25.) { vec4 tg = grezza(29.); int mo = int(tg.w * 255. + .5) - 1; float bo; if (mo < 7) t0.rgb = taglioCalzone(t0.rgb, lin(tg), mo, .0006, bo); }
    if (che < .5) { float den = smoothstep(.135, .125, a), na = smoothstep(.17, .155, a) * (1. - den), pu = smoothstep(.03, .02, abs(a - .33)) * step(.38, fract(y / 3.4)) * (1. - smoothstep(1., 2.4, px)), z = fract(y / 2.6 + step(.5, x) * .5), dn = smoothstep(.12, .24, z) * smoothstep(.88, .76, z), fi = 1. - smoothstep(.7, 1.6, px);
      col = fo * .96; col = mix(col, t2.rgb * .55, na); col = mix(col, mix(t2.rgb * .62, t2.rgb * mix(.28, 1.15, dn), fi), den); col *= 1. + .5 * pu; gOcc = 1. - .55 * na; gAlt = (den * dn * fi * .0006 - pu * .0002) * vic; gRuvido = mix(.82, .42, den); gStoffa = 1. - den; }
    else if (che < 1.5) { col = mix(t2.rgb, vec3(.16), .55); gRuvido = .36; gMetallo = .55; gStoffa = 0.; }
    else if (che >= 3.) { col = tessutoCucito(vUvp, t0.rgb, t1.rgb, t2.rgb, gAlt, gRuvido); gAlt *= vic; }
    else if (y >= 200.) { col = rifinituraTuta(x, y, t0.rgb, t1.rgb, t2.rgb, fo, vChi.x > 24.5 ? 1. : 0., gAlt, gRuvido, gMetallo, gStoffa); gAlt *= vic; }
    else { col = fo * .80; float pu = smoothstep(.018, .010, abs(a - .40)) * step(.38, fract(y / 3.4)) * (1. - smoothstep(1., 2.4, px)); col *= 1. + .7 * pu; gAlt = -pu * .0002 * vic; gRuvido = .8; }
  } else if (tipo == 8) {                                           // la testa: pelle, rasatura, barba, trucco, rossore da freddo
    vec4 v0 = grezza(55.), v1 = grezza(56.); vec3 pe = texture(pelli, vec3(vUvp, floor(v0.x * 4. + .5))).rgb, m = texture(masch, vec3(vUvp, 8.)).rgb; bool occhio = vUvp.x > .2 && vUvp.y > .87, bocca = !occhio && vUvp.y > .615 && vRest.y > 1.55; vec4 t = tinta(0.);
    if (occhio) { col = irideGente(pe, lin(grezza(57.)), vUvp, lont, vCav); if (v0.x < .4) col = max(mix(vec3(dot(col, vec3(.33))), col, 1.7) - .014, 0.) / .86; /* negli uomini toglie il grigio di insieme_ (luce.js) e del cielo riflesso */ gRuvido = .16; gNorm.xy = vec2(.5); }
    else if (bocca) { float smalto = smoothstep(.42, .60, pe.g / max(.01, pe.r)) * smoothstep(.035, .12, pe.r); /* nella foto i denti sono già in ombra: da lei si prende il disegno, non la luce */ col = mix(pe * vec3(1.35, .85, .82), vec3(.76, .69, .58) * mix(.50, 1., smoothstep(.05, .32, pe.r)), smalto); gRuvido = mix(.85, .26, smalto); gOcc = mix(.30, 1., smalto); /* lingua e guance dentro non vedono il cielo: se no diventano grigio-viola */ gDente = smalto; } // i denti stanno nell'ombra delle labbra
    else { pe = mix(PELLE, pe, smoothstep(.004, .075, vRest.y - 1.479 - max(0., .064 - vRest.z) * .34));
      vec2 mz = vec2(abs(vRest.x), vRest.y); float gote = exp(-pow((mz.x - .048) / .024, 2.) - pow((mz.y - 1.646) / .022, 2.)) + .9 * exp(-pow(mz.x / .018, 2.) - pow((mz.y - 1.648) / .017, 2.)) * step(.1, vRest.z) + .8 * smoothstep(.066, .076, mz.x) * step(abs(mz.y - 1.665), .04);
      { vec3 q = pe * PELLE_K; pe = mix(vec3(dot(q, vec3(.3, .5, .2))), q, .82) / PELLE_K; } /* la foto è rossiccia e a chiazze: conta il disegno, il colore è quello della persona */ col = pe * t.rgb * PELLE_K; col = mix(col, col * vec3(1.10, .74, .72), clamp(gote, 0., 1.) * v1.y * .55); { /* la fronte è più gialla, il centro del viso più rosso, sotto gli occhi e sulla mandibola più freddo */ float vic2 = smoothstep(.05, .10, vRest.z), fr = smoothstep(1.700, 1.735, mz.y) * vic2, ma = smoothstep(1.625, 1.600, mz.y) * vic2, oc = exp(-pow((mz.x - .034) / .016, 2.) - pow((mz.y - 1.672) / .008, 2.)) * vic2, chz = onde(vRest.xy * 95. + vRest.z * 60.) - .5; col *= mix(vec3(1.), vec3(1.00, 1.03, .93), fr) * mix(vec3(1.), vec3(.93, .97, 1.00), ma) * mix(vec3(1.), vec3(.86, .83, .90), oc) * (1. + chz * vec3(.05, .11, .11)); } vec3 ca = tinta(5.).rgb, ba = tinta(10.).rgb; float rasa = 0., gLabbra = 0., gr = onde(vUvp * 900.) * .5 + onde(vUvp * 430. + 7.) * .5;
      { vec4 fo = grezza(58.); vec3 q = testaModello(vRest, fo); // la testa di donne e bambini torna nelle misure del modello
        float an = degrees(atan(q.x, q.z - .008)), d = q.y - attaccatura(abs(an), v1.z) + (onde(vec2(an * .16 + 9., q.z * 30.)) - .5) * .010 + (onde(vec2(an * 2.3, q.y * 26.)) - .5) * .008, su = smoothstep(-.003, mix(.021, .009, smoothstep(52., 66., abs(an))), d) * v1.x * (1. - fo.w * max(.15 + .85 * smoothstep(1.712, 1.742, q.y), smoothstep(68., 58., abs(an)))), pu = caso(floor(vUvp * 1500.)); // il bordo sfuma in un paio di centimetri: niente riga, niente dentini
        su *= mix(mix(.35, 1., pu), 1., smoothstep(.45, .9, v1.x)); float ciocca = onde(vec2(an * 1.7, q.y * 14. + q.z * 9.)) * .6 + onde(vec2(an * 5.3, q.y * 22.)) * .4; col = mix(col, mix(ca, col, .3 * fo.w) * mix(.50 + .42 * ciocca, .8, fo.w), clamp(su, 0., .95)); rasa = su; gOcc *= 1. - .2 * su; }
      vec3 mo = texture(masch, vec3(vUvp, 8.), 4.).rgb; // la maschera sfumata: a grana piena faceva macchie chiare sotto i peli
      float gb = mix(.5, onde(vUvp * 2600.) * .55 + onde(vUvp * 1500. + 7.) * .45, 1. - smoothstep(.2, .7, fwidth(vUvp.x) * 2600.)), pb = clamp(max(mo.g * v0.y, mo.b * v0.z) * 2.1 * (.82 + .24 * gb), 0., .92); col = mix(col, mix(ba * (.70 + .4 * gb), col * .5, .18), pb);
      pelleViso(col, t.rgb * PELLE_K, tinta(9.).rgb * .9 + .012, grezza(58.).x, step(.42, grezza(58.).y), lont);
      { float du = grezza(58.).x * (1. - step(.42, grezza(58.).y)) * step(.1, vRest.z); if (du > .5) { // il rossetto, ognuna il suo: solo le adulte
        vec2 q = abs(vUvp * 1024. - vec2(512., 413.)); bool giu = vUvp.y * 1024. > 413.; float bo = (giu ? 18.5 : 16.5) * sqrt(max(0., 1. - pow(q.x / 50., 2.2))), la = smoothstep(1.2, -1.2, q.y - bo) * step(q.x, 50.), h = caso(vec2(floor(vChi.y) * 1.7 + 3., 8.)), ro = grezza(60.).z * 4., k = la * mix(.30, .85, grezza(60.).y);
        vec3 rs = ro < 1.5 ? vec3(.99, .74, .72) : ro < 2.5 ? vec3(1.02, .60, .66) : vec3(.92, .40, .42); col *= mix(vec3(1.), rs, k); gLabbra = la; } }
      gRuvido = mix(.50, .72, pb); gRuvido = mix(gRuvido, .30, gLabbra); gRuvido = mix(gRuvido, .86, clamp(rasa, 0., 1.)); gRuvido -= .10 * exp(-pow(mz.x / .03, 2.)) * step(1.62, mz.y); vec2 ru = texture(rilievo, vec3(vUvp, 11.)).xy - .5; gNorm.xy += ru * v0.w * 1.5; gAlt = (gr * .00012 + pb * gr * .0006) * vic; col = mix(col, col * vec3(.9, .82, .8), v0.w * .3);
      { vec2 pq = vUvp * 1450.; float fp = 1. - smoothstep(.35, 1., max(fwidth(pq.x), fwidth(pq.y))); if (fp > .01) { vec2 ce = floor(pq), fr = fract(pq) - .5 - (vec2(caso(ce), caso(ce + 5.)) - .5) * .6; float po = smoothstep(.34, .05, length(fr)) * (.35 + .65 * caso(ce + 11.)) * mix(.55, 1.25, exp(-pow((mz.x - .02) / .03, 2.) - pow((mz.y - 1.655) / .035, 2.))), ma = onde(vUvp * 210.); // i pori: più larghi su naso e guance; e le macchioline
        gAlt -= po * .00006 * fp * (1. - pb); col *= 1. - po * .13 * fp; gRuvido += .08 * po * fp; col *= mix(vec3(1.), vec3(1.03, .96, .94), (ma - .5) * 1.2 * fp); } }
      bagnata(col, lont, vec2(atan(vRest.x, vRest.z) * .085, vRest.y), -1., clamp(rasa, 0., 1.)); if (grezza(53.).g > .5 && grezza(54.).a > .5) col *= 1. - .38 * clamp(rasa, 0., 1.);
      if (lont < 4.3) arcoGente(vUvp, vCav, v0.w, lont, gAlt, gRuvido, gOcc);
    }
  } else if (tipo == 7 || tipo == 9) {
    vec3 t = tinta(0.).rgb; if (tipo == 9) { col = texture(pelli, vec3(vUvp, 3.)).rgb * vec3(.92, .885, .80); float po = versoPolso(); /* verso il polso diventa la pelle del braccio, anche nel rilievo */ col = mix(col, PELLE, po) * t * PELLE_K; gRuvido = .55; gNorm = mix(gNorm, vec3(.5, .5, 1.), po); gOcc = mix(gOcc, 1., po); gBagna = vec4(vRest.x + vRest.z, vRest.y, -1., 0.); }
    else { gNorm = vec3(.5, .5, 1.); gOcc = 1.; col = PELLE * t * PELLE_K; pelleNuda(col, lont); }
    if (gBagna.z != 0.) bagnata(col, lont, gBagna.xy, gBagna.z, gBagna.w);
  } else if (strato == 12) { // i guanti da vicino (mani-gente.js): h millimetri dal polso, q da -1 palmo a +1 dorso
    vec4 t = tinta(0.), t1 = tinta(1.), t2 = tinta(2.); float h = vUvp.x * 1000. * ${GUANTO.largo.toFixed(2)} - 1000. * ${GUANTO.da.toFixed(2)}, q = vUvp.y * 2. - 1., ph = max(fwidth(h), .01), pq = max(fwidth(q), .001), vi = 1. - smoothstep(.6, 2.2, ph); gNorm = vec3(.5, .5, 1.); gOcc = 1.;
    float n1 = onde(vRest.xy * 90. + vRest.z * 70.), n2 = onde(vec2(vRest.x + vRest.z, vRest.y - vRest.z * .6) * 700.), palmo = smoothstep(.02 + pq, .02 - pq, q) * smoothstep(9., 11., h), cint = smoothstep(-9. - ph, -9. + ph, h) * smoothstep(9. + ph, 9. - ph, h);
    col = t.rgb * (.86 + .22 * n1); gRuvido = .72; gAlt = (n2 - .5) * .0002 * vi; float tr = step(.5, fract(h * .55)) * (1. - palmo); col *= 1. - .07 * tr * vi;
    float dorso = smoothstep(.05, .35, q), nocca = dorso * smoothstep(76., 80., h) * smoothstep(102., 98., h), f = abs(fract((h - 104.) / 11.5) - .5) * 11.5, riga = dorso * smoothstep(104., 106., h) * smoothstep(1.6, .2, f); gAlt -= riga * .0013 * vi; col *= 1. - .4 * riga * vi; gOcc *= 1. - .3 * riga * vi; // imbottitura a salsicciotti sulle dita
    float o1 = min(min(abs(h - 78.), abs(h - 100.)), abs(h - 40.)), solco = dorso * smoothstep(1.5, .2, o1); gAlt += nocca * .0012 * vi - solco * .0010 * vi; col = mix(col, t1.rgb * (.9 + .2 * n1), nocca * .85); col *= 1. - .35 * solco * vi;
    col = mix(col, t1.rgb * (.62 + .3 * n1 + .18 * n2), palmo); gRuvido = mix(gRuvido, .55, palmo); gAlt += palmo * ((n2 - .5) * .0004 + .0004 * sin(h * .55 + 3. * n1) * smoothstep(12., 40., h)) * vi; // palmo di pelle, grinzoso
    float cu = smoothstep(.10, .02, abs(q - .02)) * smoothstep(12., 16., h); gAlt -= cu * .0009 * vi; col *= 1. - .4 * cu * vi; float filo = smoothstep(.05, .0, abs(abs(q - .02) - .16)) * step(.36, fract(h / 3.4)) * smoothstep(12., 16., h); col = mix(col, col * 1.6 + .05, filo * .5 * vi); // la cucitura sul fianco delle dita
    col = mix(col, t2.rgb * (.85 + .2 * n2), cint); gAlt += cint * .0014 * vi; if (h < -9.) { float co = sin(h * 1.7); gAlt += co * .0005 * vi; col *= .86 + .1 * co * vi; } vec3 gN = vRest * 1000.; float br = onde(vec2(gN.x * .11 + gN.z * .05, gN.y * .11 - gN.z * .08)) * .6 + onde(vec2(gN.x * .37 + gN.z * .21, gN.y * .35 - gN.z * .24)) * .4, sa = smoothstep(.60, .74, br) * dorso; col = mix(col, vec3(.80, .85, .91), sa * smoothstep(60., 110., h) * .42); gRuvido = mix(gRuvido, .86, sa * .6); /* briciole di neve sulle nocche */
  } else if (tipo == 10) { // le scarpe (scarpe-gente.js): uvp.x metri lungo l'anello, uvp.y distanza dalla cucitura sul cuoio, luce sotto le leve sullo scafo
    vec4 t = tinta(0.); col = t.rgb; gRuvido = t.a; float k = vChi.x - 30., y = vRest.y, cu = (vUvp.y - .5) * 40., largo = fwidth(vUvp.x * 1000.) + fwidth(vRest.y * 1000.), vi = 1. - smoothstep(.5, 1.6, largo); bool cuoio = tinta(-k).a > .5; gNorm = vec3(.5, .5, 1.); gOcc = clamp(.62 + y * 3.2, .5, 1.);
    float n1 = onde(vRest.xy * 60. + vRest.z * 40.), n2 = onde(vec2(vRest.x + vRest.z * .7, vRest.y - vRest.z * .4) * 420.), usura = onde(vec2(vUvp.x * 26., y * 34. + 3.)) * .65 + onde(vec2(vUvp.x * 71., y * 83.)) * .35; vec2 lc = vec2(abs(vRest.x) - .117, vRest.z + .0145); float w = lc.x * .247 + lc.y * .969, u = lc.x * .969 - lc.y * .247, mmp = max(fwidth(w), fwidth(y)) * 1000., vv = 1. - smoothstep(.5, 1.6, mmp);
    if (k > 3.5) { gMetallo = .9; gRuvido = .30 + .18 * n1; }
    else if (k > 2.5) { gRuvido = .82; col *= .8 + .4 * n1; col += .03 * smoothstep(.55, .9, usura) * step(y, .06); gAlt = n2 * .0003 * vi; } // gomma, grigia dove striscia
    else if (cuoio && k < 1.5) { // cuoio ingrassato: grana, grinze dove il piede si piega, punta e tallone lisi
      float pi = vRest.z * .97 + abs(vRest.x) * .25, gr = exp(-pow((pi - .092) / .030, 2.)) * smoothstep(.055, .085, y) * smoothstep(.135, .10, y), on = sin(pi * 620. + 5. * onde(vRest.xy * 45.)); gAlt = ((n2 - .5) * .0005 + gr * on * .0010) * vi; col *= .80 + .26 * n1 + .16 * n2; col *= 1. - .22 * gr * smoothstep(.2, -.9, on);
      float li = smoothstep(.50, .78, usura) * max(smoothstep(.135, .165, pi), smoothstep(-.085, -.105, vRest.z)) * smoothstep(.10, .06, y); col = mix(col, col * 1.45 + .035, li * .7); gRuvido += .10 * n2 + .12 * li;
      if (k > .5) { gRuvido = .85; gAlt += .0008 * vi * n2; } // il collo imbottito è di feltro
      else { float pu = (w - .146 + u * u * 9. + (y - .07) * .35) * 1000., qu = (w - .062 + (y - .115) * 1.5) * 1000.; if (abs(pu) < abs(cu)) cu = pu; if (abs(u) > .024 && abs(qu) < abs(cu)) cu = qu; gAlt += (smoothstep(-.6, .4, pu) * .0006 + smoothstep(.4, -.6, qu) * step(.024, abs(u)) * .0006) * vv; vi = max(vi, vv); float d1 = abs(abs(cu) - 2.2), filo = smoothstep(.75, .25, d1) * step(.34, fract((abs(cu - pu) < .01 ? u * 1000. : abs(cu - qu) < .01 ? y * 1200. : vUvp.x * 1000.) / 3.8)); gAlt -= .0011 * smoothstep(1.1, .0, abs(cu)) * vi; gAlt += .0005 * filo * vi; col *= 1. - .45 * smoothstep(1.2, .1, abs(cu)) * vi; col = mix(col, col * 1.9 + .06, filo * .75 * vi); } }
    else if (k > 1.5) { gRuvido = cuoio ? .8 : .36; if (cuoio) col *= .78 + .4 * step(.5, fract((vRest.x + vRest.y * 1.7 + vRest.z) * 260.)); }
    else { gRuvido = t.a + .10 * n1; col *= .93 + .10 * n1; // plastica: scanalature dello stampo, la cresta dove il guscio si accavalla, la marca sul fianco
      if (k < .5) gAlt += .0016 * smoothstep(-.0005, .0009, u - .008) * smoothstep(.085, .10, y) * vv;
        // il nome sta sulla campitura del fianco (leve-gente.js), basso e lungo come sullo scarpone di chi gioca
        int id = int(grezza(59.).x * 255. + .5) - 1; if (id >= 0 && u > .0 && y < .11) { vec2 s = scritta(id, vec2(-vRest.x / abs(vRest.x) * w, y), vec2(vRest.x > 0. ? -.012 : .012, .047), .090); float q = smoothstep(.25, .75, max(s.r, s.g)); col = mix(col, dot(t.rgb, vec3(.3, .55, .15)) < .22 ? vec3(.8, .82, .84) : vec3(.015), q); } float gra = smoothstep(.80, .84, onde(vec2(vRest.z * 300. + vRest.y * 900., vRest.y * 60. + vRest.x * 40.))) * smoothstep(.12, .05, y); col = mix(col, col * .7 + .16, gra * .5 * vi); gRuvido += .25 * gra * vi; }
    ${GUSCI_MATERIA}
    // La neve pressata si ferma a chiazze sopra la gomma. Le chiazze stanno nello spazio del piede, non lungo l'anello: lì si stiravano in righe.
    float fiocco = onde(vec2(w * 62. + y * 21., u * 74. + y * 83.)) * .62 + onde(vec2(w * 171. - y * 60., u * 160. + y * 214.)) * .38; float sale = smoothstep(.049, .006, y + .034 * (fiocco - .5)) * smoothstep(.56, .69, fiocco) * step(.0015, y); col = mix(col, vec3(.78, .83, .90), sale * .78); gRuvido = mix(gRuvido, .86, sale); gMetallo *= 1. - sale; gAlt += sale * .0006 * vv; if (cuoio) col *= 1. - .25 * smoothstep(.095, .03, y); } // neve attaccata in basso, cuoio bagnato
  else if (tipo == 20) { // le ciocche: undici fili per nastro, ognuno finisce dove vuole; radice in ombra, punte schiarite
    float qx = vUvp.x * 32., se = floor(qx), a = clamp((fract(qx) - .02) / .96, 0., .999), v = clamp((fract(vUvp.y * 16.) - .01) / .98, 0., 1.), gru = floor(vChi.x / 5. + .01), k = vChi.x - gru * 5.; vec4 t0 = tinta(0.); vec3 t = k > 1.5 && t0.a > .98 ? t0.rgb : tinta(-k).rgb; /* una ciocca ha un colore suo (i grigi) solo se la tinta è piena */ t = max(t, vec3(.024, .0185, .0155)); // il nero vero non è mai nero
    if (k > .5 && k < 1.5) { col = tinta(0.).rgb * (.7 + .4 * abs(sin(a * 22.))); gRuvido = .8; }
    else {
      // I fasci si aprono leggermente, ogni capello ha una linea curva
      // e il diametro apparente resta filtrato a distanza di gioco.
      float barba = step(1.5, gru);
      float cls = floor(se / 8.), nf = cls < .5 ? 5. : cls < 1.5 ? 12. : cls < 2.5 ? 34. : 64., largo = step(1.5, cls); // i capelli hanno sempre lo stesso spessore: cambia quanti ne porta il nastro
      float fil = a * nf + a * (1. - a) * nf * (.135 * sin(v * (7. + barba * 2.) + se + 2.6 * a) + largo * .05 * sin(v * 13. + a * 9. + se * 2.));
      float id = floor(fil), r = caso(vec2(id + .5, se + .5)), r2 = caso(vec2(se * 3. + 1.5, id + 7.5)), px = max(fwidth(fil), .001), r3 = caso(vec2(floor(fil / 5.) + .5, se + 9.5)), corta = step(floor(vUvp.y * 16.), .5), dett = vic * (1. - smoothstep(.5, 1.4, px));
      // Posto 10–14, barba e baffi. Se un pixel comprende più peli,
      // la variazione segue il fascio invece di saltare da un filo all'altro.
      if (gru == 2.) {
        float media = vic * (1. - dett);
        r = mix(r, .35 + .30 * fract(se * .618), .73 * media);
        r2 = mix(r2, .5, .52 * media);
      }
      // piene in mezzo, a fili solo ai bordi e in punta: niente trasparenze a retino sulla massa
      if (lont < 14.) { float fv = max(fwidth(v), .004), sfr = smoothstep(mix(.55, .22, corta), 1., v), orl = smoothstep(.29, .51, abs(a - .5)), A = clamp((mix(barba > .5 ? .46 + .54 * r : .66 + .34 * r, 1. - .46 * (.35 * r + .65 * r3) - .16 * abs(fract(fil / 5.) - .5), largo) - v) / max(fv, .06 * vic) + .5, 0., 1.) * clamp((v - mix(mix(.16, .07, corta), .30, step(1.5, gru) * step(gru, 2.5) * step(.5, cls)) * r2) / fv + .5, 0., 1.);
        float mez = (cls < .5 ? .62 : gru > 1.5 && gru < 2.5 ? .34 : .54) - mix(.46, .22, step(1.5, gru) * step(gru, 2.5)) * max(max(sfr, orl * smoothstep(.12, .5, v)), largo * .55 * smoothstep(.10, .45, v)) * (.35 + mix(r2, r3 * .6 + r2 * .6, largo)), buco = (mez - abs(fract(fil) - .5)) / px + .5; A *= mix(mix(1., min(1., 2. * mez), vic), clamp(buco, 0., 1.), dett); if (A < .12) discard; gAlfa = smoothstep(.12, .75, A); }
      col = t * mix(mix(gru > 1.5 && gru < 2.5 ? .72 : cls < .5 ? .74 : .36, .90, corta), 1., smoothstep(.0, .42, v)) * mix(1., .62 + .76 * r, .25 + .75 * dett) * mix(1., .74 + .52 * r3, largo * (.4 + .6 * vic)) * (1. - .30 * dett * pow(abs(fract(fil) - .5) * 2., 2.)) * (.86 + .28 * onde(vec2(fil * .45 * 11. / nf + se, v * 9.))) * (k > 2.5 ? 1.20 : k > 1.5 ? .72 : 1.); col += t * .10 * smoothstep(.55, 1., v); gLuce = (k > 1.5 && k < 2.5 ? .45 : 1.) * smoothstep(.02, .3, v) * (.6 + .8 * mix(.5, r, dett)); gRuvido = .68; { float br = texelFetch(ossaT, ivec2(207, int(vChi.y + .5)), 0).w; if (br > .01) { float g = (gru > 1.5 && gru < 2.5 ? 1. : .55 * step(vRest.y, 1.72)) * br * smoothstep(.30, .95, v + .5 * (r - .5) + .35 * (onde(vRest.xy * 90.) - .5)); col = mix(col, vec3(.80, .85, .91), min(.9, g)); gLuce *= 1. - g; } } /* la brina, in punta */ gOcc = mix(mix(.45, .95, corta), 1., smoothstep(0., .5, v)); vec3 fibra = fibraCapelli(a, v, se, dett, barba, nf);
      // Sole lungo il fusto, ombra fredda alle radici. Una componente
      // pigmentata rimane sulle punte anche per le barbe più chiare.
      col *= fibra.x * mix(vec3(1.), mix(vec3(.86, .86, .89), vec3(1.05, 1.02, .98), smoothstep(.08, .95, v)), vic);
      if (gru == 2.) {
        // Le punte canute diffondono la luce su un angolo più ampio.
        // Limita i picchi conservando i rapporti fra i canali della tinta.
        float chiara = smoothstep(.20, .70, dot(t, vec3(.213, .715, .072)));
        float picco = max(col.r, max(col.g, col.b));
        float radice = smoothstep(.02, .30, v), punta = smoothstep(.58, .98, v);
        col *= mix(1., (.78 + .22 * radice) / (1. + .67 * max(0., picco - .40)), vic);
        gLuce *= mix(1., mix(.69, .34, chiara) * (1. - .42 * punta), vic);
        gRuvido += .08 * vic;
        gAlfa *= mix(1., (.60 + .40 * radice) * (1. - .32 * punta), vic);
      }
      if (k > 3.5 && gru == 1.) {
        // La tinta 4 distingue un singolo pelo del sopracciglio. Il
        // riflesso si allarga sulla curva, lontano dalla radice.
        col *= mix(.52, .78, smoothstep(.1, .84, v));
        gRuvido = .76;
        gLuce *= .26;
      }
      if (gru > .5 && gru < 2.5 && k < 3.5 && grezza(53.).g > .5 && grezza(54.).a > .5) { // zuppi: scuri, lucidi, a ciocche appiccicate
        float cio = onde(vec2(fil * .42 + se * 3., v * 2.2 + se)); col *= mix(.62, mix(.34, .60, smoothstep(.25, .75, cio)), vic); gRuvido = mix(gRuvido, .36, .85); gLuce *= 1.05 + .8 * smoothstep(.45, .8, cio) * vic; }
      gFilo = vec3(fract(fil) - .5 + fibra.y, r - .5 + fibra.z, dett);
    }
  }
  else if (tipo == 6) {
    vec3 m = texture(masch, vec3(vUvp, 7.)).rgb; vec4 t = tinta(0.); float soglia = m.g * .95 + (m.r - .5) * 1.5; if (lont < 14. && soglia < .34) discard; { float cop = grezza(56.).w; if (cop > .2 && cop < .5) { float k = cop > .35 ? 1.24 : 1., cy = 1.55 + (.194 - .004 * cos(atan(vRest.x, vRest.z))) * k; if (abs(vRest.y - cy) < .033 * k) discard; } /* sotto la fascia i capelli stanno schiacciati: escono sopra e sotto, mai attraverso */ if (cop > .5 && vRest.y > (cop > .9 ? 1.650 : 1.705 + .02 * sin(vRest.x * 90.))) discard; } { float an = atan(vRest.x, vRest.z - .01), fi = onde(vec2(an * 95., vRest.y * 16.)) * .6 + onde(vec2(an * 210. + 3., vRest.y * 26.)) * .4; m.r = mix(m.r, clamp(m.r * .55 + fi * .55, 0., 1.), vic); } col = t.rgb * (.20 + 1.55 * m.r * m.r + .15 * m.r) * (.80 + .34 * onde(vRest.xy * 38.)); gRuvido = mix(.62, .46, m.r); gVello = .35; gAlt = m.r * .0022 * vic; gOcc *= .45 + .55 * m.r;
    if (grezza(53.).g > .5 && grezza(54.).a > .5) { col *= .50; gRuvido = .26; gVello = 0.; }
  } else {
    vec3 m = texture(masch, vec3(vUvp, float(min(strato, 7)))).rgb; vec4 t0 = tinta(0.); if (muso) { vec3 q = vec3(abs(vRest.x), vRest.yz); t0 = vec4(lin(grezza(35.)), .95); float be = onde(vRest.xy * 90.) * .16; t0.rgb = mix(t0.rgb, lin(grezza(36.)), max(smoothstep(1.06, .90, length((q - vec3(0., 1.635, .135)) / vec3(.105, .075, .085)) + be), smoothstep(1.05, .85, length((q - vec3(.120, 1.838, .022)) / vec3(.028, .031, .022)) + be))); t0.rgb *= mix(1., .55, smoothstep(1.25, .95, length((q - vec3(.058, 1.735, .143)) / vec3(.026, .030, .03)))); } col = t0.rgb; gRuvido = t0.a; bool capo = strato < 6; if (sarto && strato < 2) m.g = 0.; /* le zip sono cucite davvero */ gStoffa = tipo == 15 ? .62 : 1.; vec4 t1 = tinta(1.), t2 = tinta(2.), t3 = tinta(3.);
    if (tipo == 2) { bool vela = strato == 2 && vUvp.y > ${(V_COLLO - .004).toFixed(3)}, man = strato == 2 && vUvp.y > .645 && !vela; float ax = abs(vRest.x); /* i quadri girano attorno al busto e alla manica: niente righe che si spalmano sui fianchi */ vec2 q = strato == 2 ? (man ? vec2(atan((ax + vRest.y * .9 - 1.512) / 1.345, vRest.z + .01) * .6366, mix(vRest.y * 11., (vRest.y - ax) * 7.6 + 6.21, smoothstep(.17, .26, ax))) : vec2(atan(vRest.x, vRest.z + .01) * 1.7507, vRest.y * 11.)) : vRest.xy * 11.; if (vela && vUvp.x > .12) q += vec2(.31, .43); /* lo sprone continua i quadri della camicia */ vec2 f = fract(q), g = smoothstep(vec2(.0), vec2(.02), f) * smoothstep(vec2(.52), vec2(.50), f); vec2 sot = smoothstep(vec2(.70), vec2(.71), f) * smoothstep(vec2(.76), vec2(.75), f); float tr = mix(1., .8 + .4 * step(.5, fract((mm.x + mm.y) * .22)), vic); col = mix(col, t1.rgb, .5 * g.x * tr) ; col = mix(col, t1.rgb, .5 * g.y * (1.8 - tr)); col = mix(col, t2.rgb, .6 * max(sot.x, sot.y)); }
    else if (tipo == 3) { bool man = strato == 2 && vUvp.y > .645; float ax = abs(vRest.x), lm = (ax - .21) * .695 - (vRest.y - 1.428) * .703 + vRest.z * .149, y = man ? mix(vRest.y, 1.43 - lm, smoothstep(.0, .075, lm + .012)) : vRest.y; /* sulla manica le fasce girano attorno al braccio; alla cucitura della spalla hanno la quota del busto, così il disegno continua */ float gi = atan((ax + vRest.y * .9 - 1.512) / 1.345, vRest.z + .01 - lm * .149) * .6366; float b1 = step(abs(y - 1.34), .055), b2 = step(abs(y - 1.262), .010) + step(abs(y - 1.418), .010); vec2 q = vec2(man ? gi + .5 : atan(vRest.x, vRest.z + .02) * 1.7, (y - 1.34) / .11 + .5); float n = b1 * norve(q); n = max(n, b2 * step(.5, fract(q.x * 6. + step(.5, fract(y * 100.)) * .5))); float pu = (1. - b1) * step(length(fract(vec2(man ? gi * 3. : atan(vRest.x, vRest.z) * 5.5, y * 24.)) - .5), .11) * step(y, 1.24); col = mix(col, t1.rgb, clamp(n + pu, 0., 1.)); col = mix(col, t2.rgb, b2 * (1. - n)); }
    else if (tipo == 4) { float d = vRest.y + vRest.x * .55; float a = fract(d * 1.9 + .2 * sin(vRest.x * 9.)); col = a < .30 ? t0.rgb : a < .50 ? t1.rgb : a < .62 ? t2.rgb : a < .80 ? t3.rgb : t0.rgb; float z = step(.80, a) * step(.5, fract(vRest.x * 9. + step(.5, fract(vRest.y * 14.)) * .5)); col = mix(col, t2.rgb, z); }
    else if (tipo == 12) { vec2 q = vec2(atan(vRest.x, vRest.z) * 9., vRest.y * 30.); vec2 i = floor(q), f = fract(q) - .5 - (vec2(caso(i), caso(i + 9.)) - .5) * .5; float r = length(f), an = atan(f.y, f.x), fi = smoothstep(.02, -.02, r - .20 - .06 * cos(an * 5.)); col = mix(col, t2.rgb, fi * .9); col = mix(col, vec3(.8, .6, .1), smoothstep(.08, .06, r)); }
    else if (tipo == 13) { vec2 q = vRest.xy * 7. + vRest.z * 3.; float n = onde(q) * .7 + onde(q * 2.3) * .3; col = mix(col, t1.rgb, smoothstep(.50, .52, n)); }
    else if (tipo == 14) { vec2 q = (vRest.xy + vRest.z * .7) * 34.; vec2 i = floor(q), f = fract(q) - .5; float r = length(f + (vec2(caso(i), caso(i + 3.)) - .5) * .4); col = mix(col, t1.rgb, smoothstep(.40, .34, r) * smoothstep(.16, .22, r) * step(.25, caso(i + 5.) + .3 * sin(atan(f.y, f.x) * 3.))); col = mix(col, t2.rgb * .6 + col * .3, smoothstep(.2, .14, r)); }
    else if (tipo == 16) col = mix(col, t1.rgb, step(.5, fract(vRest.y * 9.)));
    if (capo && tipo != 5) { bool dir = strato == 5, mag = strato == 2; if (!mag && !dir && tipo != 4 && tipo != 13 && tipo != 14) col = mix(col, t1.rgb, smoothstep(.4, .6, m.r)); if (dir) { gDir = dirndl(col, t1.rgb, t3.rgb, vic); if (vRest.y > .99) { gNorm.xy = mix(gNorm.xy, vec2(.5), .8); gOcc = mix(gOcc, 1., .7); } } else if (!mag) col = mix(col, t2.rgb, smoothstep(.4, .6, m.g)); if (mag && vUvp.y < ${(V_COLLO - .004).toFixed(3)} && t3.a > .02 && vRest.y < 1.54 && abs(vRest.x) < .17) { // bretelle di cuoio: dritte davanti col pettorale, incrociate dietro; disegnate sulla forma, quindi col bordo netto
        float ax = abs(vRest.x), asse = vRest.z > .0 ? .088 : mix(.0, .088, clamp((vRest.y - 1.20) / .28, 0., 1.)) + step(vRest.y, 1.20) * (1.20 - vRest.y) * .34, w = max(fwidth(ax), .0004), k = smoothstep(.0175 + w, .0175 - w, abs(ax - asse)), wy = max(fwidth(vRest.y), .0004); if (vRest.z > .0) k = max(k, smoothstep(.019 + wy, .019 - wy, abs(vRest.y - 1.285)) * step(ax, .088));
        float cu = smoothstep(.0145, .0135, abs(ax - asse)) * smoothstep(.0115, .0125, abs(ax - asse)) * vic * step(.4, fract(vRest.y * 170.)); col = mix(col, t3.rgb * (.86 + .22 * onde(vRest.xy * 320.)) * (1. + .5 * cu), k); gRuvido = mix(gRuvido, .5, k); gAlt += k * .0016; } else if (mag && tipo == 2 && m.g > .5) col *= .8; if (strato == 1 && m.b > .5) col = t1.rgb * .7; }
    if (tipo == 1 || tipo == 3 || strato == 7 && tipo == 0 && vChi.x > 34.5 && vChi.x < 39.5) { vec2 q = mm * vec2(.20, .24); float r = abs(fract(q.x) - .5); float h = sqrt(max(0., .25 - r * r)) * (.7 + .3 * sin((q.y + r * 1.4) * 6.283)); gAlt = h * .0016 * vic * step(float(strato), 6.); col *= mix(1., .72 + .62 * h, vic); gRuvido = .92; gVello = .55; }
    else if (tipo == 5) { float n = onde(vUvp * vec2(420., 110.)) * .55 + onde(vUvp * vec2(900., 260.) + 5.) * .45, g = onde(vRest.xy * 46. + vRest.z * 40.); if (strato < 6) { col = mix(col, t1.rgb, smoothstep(.10, .075, length(vec2(vRest.x, (vRest.y - 1.12) * .55))) * step(0., vRest.z) * step(float(strato), 2.)); } col *= mix(.95, .50 + .55 * n + .35 * g, vic * .6 + .4); gAlt = (n * .0020 + g * .003) * vic; gRuvido = .97; gVello = 1.; gNorm.xy = mix(gNorm.xy, vec2(.5), .6); }
    else if (tipo == 11) { float n = onde(mm * .16) * .6 + onde(mm * .45) * .4; col *= .75 + .4 * n; gAlt = n * .0006 * vic; gRuvido = .62 + .2 * n; float ri = strato == 4 ? smoothstep(.0, 1., sin(vUvp.x * 160.) * sin(vUvp.y * 160.)) : 0.; col *= 1. + 0. * ri; if (strato == 4 && vChi.x == 20.) cuoioGente(col, max(fwidth(mm.x), fwidth(mm.y)), vic); }
    else if (tipo == 17) { gRuvido = .95; gVello = .5; float n = onde(vRest.xy * 210. + vRest.z * 170.); col *= .88 + .2 * n; gAlt = n * .0004 * vic; }
    else { // la stoffa liscia: due generi (saia da guscio, nylon stropicciato), sempre opachi; la trama si vede finché sta nei pixel, poi diventa ruvidezza
      vec4 modello = grezza(59.); float tessitura, ge = step(.5, modello.z), pm = max(fwidth(mm.x), fwidth(mm.y)), f1 = 1. - smoothstep(.28, .75, pm), f2 = 1. - smoothstep(1.2, 4., pm), n = onde(mm * .035), me = onde(mm * vec2(.62, .17)) * .5 + onde(mm * vec2(.17, .62) + 9.) * .5, cr = 1. - abs(onde(mm * .062 + 3.) + .5 * onde(mm * .15) - .75) * 1.6, sa = sin((mm.x + mm.y) * 3.6), gq = max(smoothstep(.42, .47, abs(fract(mm.x / 6.) - .5)), smoothstep(.42, .47, abs(fract(mm.y / 6.) - .5)));
      if (tipo == 15) { gAlt = (.00048 * cr * f2 + .00030 * onde(mm * .22)) * vic; gRuvido = .62 + .12 * (me - .5); gVello = .12; tessitura = (.90 + .16 * n) * (1. + sa * .07 * f1) * mix(1., .90 + .2 * me, f2); }
      else { gAlt = (mix(sa * .00006, gq * .00010, ge) * f1 + mix(.00022, .00062, ge) * cr * f2 + .00055 * onde(mm * vec2(.05, .034))) * vic; tessitura = (.90 + .16 * n) * mix(1., .80 + .40 * me, f2 * .8) * (1. + mix(sa * .10, -gq * .13, ge) * f1); gRuvido = clamp(max(gRuvido, mix(.82, .70, ge)) + .10 * (me - .5), .6, .95); gVello = mix(.30, .10, ge); }
      if (strato < 2 && vChi.x == 15. && (tipo == 0 || tipo == 15))
        giaccaNeve(col,t0.rgb,t1.rgb,t3.rgb,int(modello.w*255.+.5)-1,tipo==15,ge>.5,pm,vic,me,cr,smoothstep(.4,.6,m.g));
      if (strato == 2 && vChi.x == 15. && (tipo == 0 || tipo == 2)) { vec4 ca = grezza(19.); int q = int(ca.w * 255. + .5); if (vUvp.y > ${(V_COLLO - .004).toFixed(3)}) collettoGente(col, vUvp.x > ${U_FIOCCO.toFixed(1)}, pm, vic); else if (q > 0 && q < 4) camiciaGente(col, lin(ca), q, pm, vic, t3.a > .02); }
      if (strato == 3 && vChi.x == 25. && (tipo == 0 || tipo == 4 || tipo == 19)) { vec4 tg = grezza(29.); int mo = tipo == 0 ? int(tg.w * 255. + .5) - 1 : -1; if (mo < 7) calzoniNeve(col, t0.rgb, lin(tg), mo, pm, vic, me); }
      col *= tessitura;
    }
    if (muso) { vec3 q = vec3(abs(vRest.x), vRest.yz); float oc = length((q - vec3(.058, 1.735, .143)) / vec3(.0185, .0225, .0205)), na = length((q - vec3(0., 1.688, .192)) / vec3(.026, .019, .020)), de = max(abs(q.x - .009) / .0085, max(abs(q.y - 1.583) / .026, (.168 - q.z) / .001)); if (oc < 1. || na < 1.) { col = vec3(.012); gRuvido = oc < 1. ? .06 : .32; gAlt = 0.; gVello = 0.; } else if (de < 1.) { col = lin(grezza(39.)); gRuvido = .3; gAlt = 0.; gVello = 0.; } }
    if (strato == 5) gAlt += gDir;
    if (telo && vCav > -5.) { float lu = mix(clamp((vCav * 6. + 7.) / 13., 0., 1.), vChi.x > 45.5 ? .40 : 1., vCopre.z); gOcc *= mix(.35, 1., lu); col *= mix(.55, 1., lu); } if (telo && vic > .01) gAlt += cappuccio(col, vChi.x - 45., tipo == 15, vic);
    // Stoffa prima delle finiture. Il catarifrangente e la stampa
    // del marchio hanno una loro risposta anche al sole basso.
    if ((vChi.x >= 15. && vChi.x <= 25. || vChi.x == 45.) && strato < 6 && tipo != 5) {
      float fondoTela = vChi.x == 25. ? .85 : .80;
      gRuvido = max(gRuvido, tipo == 15 ? .72 : fondoTela);
    }
    if (tipo == 19) { // la divisa: sprone più scuro col filetto rosso, banda rossa e filo catarifrangente su busto e maniche, tasche, grado sul petto, fiamma sulla manica; lungo la gamba la banda larga
      vec3 ro = t2.rgb * (.88 + .22 * onde(mm * .5)); float ax = abs(vRest.x), y = vRest.y;
      if (strato != 13 && int(grezza(59.).x * 255. + .5) == ${ESERCITO}) col = mimeticaGente(col, t1.rgb);
      if (strato == 0 && vCav < 1.02) { bool man = vUvp.y > .645, dav = vRest.z > 0. && !man; float lm = (ax - .21) * .695 - (y - 1.428) * .703 + vRest.z * .149, sp = man ? .075 - lm : -1., b = man ? abs(lm - .205) : abs(y - 1.275), pw = max(fwidth(sp), .0003), pb = max(fwidth(b), .0003);
        col = mix(col, t1.rgb * (.9 + .16 * onde(mm * .035)), smoothstep(-pw, pw, sp)); if (!man && y < 1.24) { float fi = abs(vRest.z + .01) - .040; col = mix(col, t1.rgb, smoothstep(pw, -pw, fi) * step(.10, ax)); }
        col = mix(col, ro, smoothstep(.0032 + pw, .0032 - pw, abs(sp))); gAlt += .0008 * smoothstep(.0045, .001, abs(sp)) * vic; col = mix(col, ro, smoothstep(.020 + pb, .020 - pb, b)); float ca = smoothstep(.0050 + pb, .0050 - pb, abs(b - .0275)); col = mix(col, vec3(.47, .50, .53) * (.92 + .16 * step(.5, fract((mm.x + mm.y) * .5))), ca); gRuvido = mix(gRuvido, .34, ca);
        gStoffa *= 1. - ca; gVello *= 1. - ca;
        // Orli ribattuti della banda e punti spezzati. Il passo scompare
        // sotto il pixel, mentre l'orlo continua a ricevere ombra.
        float distanzaFilo = abs(b - .017);
        float orlo = 1. - smoothstep(.00035, .0012 + pb, distanzaFilo);
        float dettaglio = 1. - smoothstep(.0007, .003, pb);
        float punto = orlo * dettaglio * step(.37, fract(mm.x / 3.8));
        gAlt += (.00052 * punto - .0003 * orlo) * vic;
        col = col * (1. - .32 * orlo * dettaglio) + punto * vec3(.085, .019, .018);
        if (dav) { vec2 q = vec2(ax - .112, y - 1.212), d = abs(q) - vec2(.046, .021), e = abs(vec2(ax - .118, y - .905)) - vec2(.052, .024); float f = min(abs(max(d.x, d.y)), abs(max(e.x, e.y))), g = min(max(d.x, d.y), max(e.x, e.y)); col *= 1. - .45 * smoothstep(.0022, .0006, f); gAlt += .0011 * smoothstep(.001, -.0015, g) * vic; col = mix(col, col * 1.6 + .02, smoothstep(.0009, .0004, abs(g + .0045)) * step(.4, fract((mm.x + mm.y) / 3.4)) * (1. - smoothstep(.8, 2., max(fwidth(mm.x), fwidth(mm.y)))));
          vec2 gr = (vRest.xy - vec2(-.090, 1.352)) / vec2(.021, .030); float m1 = max(abs(gr.x), abs(gr.y)), gw = max(fwidth(gr.x), fwidth(gr.y)); if (m1 < 1.1) { int n = int(grezza(59.).w * 255. + .5); vec3 c = t1.rgb * .6; float v = (gr.y - .62 + abs(gr.x) * .42) / -.34, k = step(0., v) * step(v, float(n)) * step(abs(gr.x), .68) * smoothstep(.30, .20, abs(fract(v) - .42)); c = mix(c, vec3(.74, .75, .77), k); c = mix(c, ro, smoothstep(.86 - gw, .86, m1)); col = mix(col, c, smoothstep(1. + gw, 1. - gw, m1)); gAlt += .0010 * smoothstep(1.05, .95, m1) * vic; } }
        if (man && (ax - .21) * .703 + (y - 1.428) * .695 > .0) { vec2 s = scritta(${POSTI_ATLANTE.indexOf('fiamma')}, vec2(-vRest.z * sign(vRest.x), -lm), vec2(0., -.130), .52); float k = smoothstep(.25, .75, s.r); col = mix(col, vec3(.78, .79, .80), k); col = mix(col, ro, smoothstep(.25, .75, s.g) * (1. - k)); } }
      else if (strato == 3 && vCav < 1.02) { float b = abs(vRest.z + .012), pb = max(fwidth(b), .0003); float gi = smoothstep(.022, .0, abs(y - .50) - .085) * step(.0, vRest.z); col = mix(col, t1.rgb * .8, gi * .8); col = mix(col, ro, smoothstep(.021 + pb, .021 - pb, b) * step(.13, ax)); }  if ((strato == 0 || strato == 3) && vCav < 1.02) divisaGente(col, strato, max(fwidth(mm.x), fwidth(mm.y)), vic); }
    if (abs(gCuci.x - 4.4) < 20.) cuciVera(col, gCuci.x, gCuci.y, gCuci.z, gCuci.w);
    if ((strato == 0 || strato == 1 || strato == 3) && (tipo == 0 || tipo == 15 || tipo == 19)) { ivec4 mk = ivec4(grezza(59.) * 255. + .5); if (mk.x > 0) { int id = mk.x - 1; vec2 s = vec2(0.); float dav = step(0., vRest.z), ax = abs(vRest.x); // il marchio: piccolo sul petto a sinistra, fra le scapole, sulla coscia
      if (tipo != 19) { if (strato < 3) s = ax > .235 ? vec2(0.) : dav > .5 ? scritta(id, vRest.xy, vec2(.079, tipo == 15 ? 1.376 : 1.351), .116) : mk.y > 0 ? scritta(id, vec2(-vRest.x, vRest.y), mk.y > 2 ? vec2(0., 1.36) : mk.y > 1 ? vec2(0., 1.205) : vec2(0., 1.415), mk.y > 2 ? .40 : .24) : vec2(0.); else if (dav > .5) s = scritta(id, vec2(-vRest.y, vRest.x), vec2(-.70, .125), .13); }
      else if (strato == 0) s = ax > .235 ? vec2(0.) : dav > .5 ? scritta(id, vRest.xy, vec2(.092, 1.352), .135) : scritta(id, vec2(-vRest.x, vRest.y), vec2(0., 1.362), .40);
      float lu = dot(mix(t0.rgb, t1.rgb, strato < 2 ? smoothstep(.4, .6, m.r) : 0.), vec3(.3, .55, .15)); vec3 in_ = tipo == 19 || lu < .22 ? vec3(.80, .82, .84) : vec3(.012, .013, .016); float k = smoothstep(.25, .75, s.r); col = mix(col, in_, k); col = mix(col, tipo == 19 ? vec3(.5, .01, .02) : in_, smoothstep(.25, .75, s.g) * (1. - k)); gRuvido = mix(gRuvido, .42, k); gStoffa *= 1. - .65 * k; gAlt += k * .0003 * vic; } }
    if (sarto) { // nelle valli delle pieghe è più scuro e più pieno, sui dossi la stoffa è consumata; gli orli hanno due cuciture; dentro c'è la fodera
      float va = clamp(vCav, 0., 1.), ds = clamp(-vCav, 0., 1.), lu = dot(col, vec3(.3, .55, .15)); col = mix(col, max(vec3(0.), mix(vec3(lu), col, 1.04)) * .70, va * .75); col = mix(col, mix(vec3(lu), col, .86) * 1.13 + .006, ds * .7); gOcc *= 1. - .45 * va;
      if (strato == 0 || strato == 3) { vec2 w = strato == 0 ? vec2(57., 1222.) : vec2(52., -99.); float q = min(min(abs(mm.y - w.x), abs(mm.y - w.x - 5.)), min(abs(mm.y - w.y), abs(mm.y - w.y + 5.))), pw = max(fwidth(mm.y), .001), c1 = smoothstep(.75 + pw * .5, .35, q) * step(.36, fract(mm.x / 3.6)) * (1. - smoothstep(.9, 2.2, max(pw, fwidth(mm.x)))); col = mix(col, col * 1.5 + .02, c1 * .8); gAlt -= smoothstep(2.4, .4, q) * .00035 * vic; }
      bool rove = !gl_FrontFacing && strato < 3 && vRest.y > 1.40; if (vCav > 1.05 || rove) { vec3 fo = tinta(0.).rgb; float lf = dot(fo, vec3(.3, .55, .15)); col = mix(col, mix(vec3(lf), fo, .45) * .30 + .010 /* la fodera è di un colore solo: col disegno di fuori, dentro il colletto uscivano toppe */, rove ? 1. : smoothstep(1.05, 1.12, vCav)); gRuvido = .7; } }
    capo = true;
  }
  // le pieghe vive: capi, toppe e ghette passano di qui insieme, così il programma le contiene una volta sola
  bool cucita = strato == 13 && vChi.x > ${POSTO.gambe - 1}.5 && vChi.x < ${POSTO.gambe + 3}.5; if (tipo != 5 && (capo && strato < 6 || cucita && gMetallo < .1 && tipo != 20)) { float vip = 1. - smoothstep(20., 38., lont); if (vip > .01) { float h = viva(cucita ? 3 : strato, cucita ? 1. : tipo == 15 ? 1.8 : strato == 2 ? 1.4 : 1.); gAlt += h * vip; float va = cucita ? clamp(-h * vip * 170., 0., 1.) : clamp(-h * 170., 0., 1.) * vip; col *= 1. - .30 * va; gOcc *= 1. - .40 * va; } }
  if (capo && strato < 6 && strato != 2) { float bag = smoothstep(.34, .10, vRest.y); col = mix(col, col * .62 + vec3(.05), bag * (.35 + .4 * onde(mm * .03))); }   // l'orlo dei calzoni bagnato di neve sporca
  if ((vChi.x > 14.5 && vChi.x < 29.5 || vChi.x > 44.5 && vChi.x < 49.5) && gMetallo < .1 && (strato < 6 || strato == 13 || strato == 7) && tipo != 5 && tipo != 20) { // luce-stoffa.js
    // drappo.js: come cade la stoffa; sui calzoni già scolpiti solo un accenno, alla giacca solo quando la maglia non ha già le sue pieghe
    bool gamba = strato == 3 || cucita; float cala = 1. - smoothstep(20., 38., lont);
    if (gamba && !sarto) { // la ghetta antitaglio, che da vicino è cucita sopra: più alta all'interno
      float t = clamp((.895 - vRest.y) / .8, 0., 1.); vec2 q = vec2(.088 + .029 * t - abs(vRest.x), vRest.z); float su = .239 + .067 * clamp(q.x / (length(q) + 1e-4) * 2. - .23, 0., 1.), pw = max(fwidth(vRest.y), .0008);
      col = mix(col, mix(vec3(.029, .033, .042), tinta(0.).rgb, .12), smoothstep(su + pw, su - pw, vRest.y) * smoothstep(.153 - pw, .153 + pw, vRest.y)); }
    if (cala > .01 && (gamba || strato < 2 && tipo == 0 && !sarto)) { float h = (gamba ? cadeCalzone(vRest) * (sarto ? .16 : strato == 13 ? .75 : 1.) : cadeGiacca(vRest)) * cala, va = clamp(-h * 200., 0., 1.); gAlt += h; col *= 1. - .34 * va + .10 * clamp(h * 300., 0., 1.); gOcc *= 1. - .35 * va; }
    // sul filo scuro la piega si vede dai dossi, dove la fibra sfregata sparge luce
    if (sarto && vCav < 1.02) { float mx = max(col.r, max(col.g, col.b)), nero = 1. - smoothstep(.04, .26, mx); col = col * (1. + .9 * nero * max(0., -vCav)) + nero * (.030 * smoothstep(-.10, -.75, vCav) - .010 * smoothstep(.1, .7, vCav)) * vec3(.94, .98, 1.08); gVello = mix(gVello, max(gVello, .55), nero); }
    if (bagno) elastico(col); col = telaVera(col); }
  if (tipo >= 7 && tipo <= 9) col = mix(col, vec3(dot(col, vec3(.3, .55, .15))), .16);   // la luce fredda della neve toglie un po' d'arancio alla pelle
${BIANCO}  col *= mix(1., gOcc, .35); diffuseColor.rgb = col; diffuseColor.a = gAlfa;
`
/** Il ripiego: finché la scheda prepara il programma vero (su Windows, la prima volta, minuti) la gente si vede con questo. Stessa sagoma, stessi colori di base, stessa luce; mancano solo i disegni fini.
 *  I capelli dipinti sul cranio e la barba NON sono un disegno fine: il corpo medio ha poche ciocche, e senza il dipinto sotto sono tutti calvi (prove/ripiego-capelli.mjs).
 *  Inizio, cranio, barba, capelli e fine sono presi dal programma vero: chi li ritocca là li ritrova qui. */
const taglia = (da, a) => { const i = COLORE.indexOf(da), j = COLORE.indexOf(a, i + 1); if (i < 0 || j < 0) throw new Error('ripiego della gente: non trovo ' + (i < 0 ? da : a)); return COLORE.slice(i, j) }
const RIPIEGO = COLORE.slice(0, COLORE.indexOf('  if (strato == 13) {')) + /* glsl */`
  if (strato == 13) { col = vUvp.x * 8. < 1. ? tinta(2.).rgb * .6 : tinta(0.).rgb; gStoffa = 1.; gRuvido = .8; }
  else if (tipo == 8) { vec4 t = tinta(0.); vec3 pe = texture(pelli, vec3(vUvp, floor(grezza(55.).x * 4. + .5))).rgb; bool occhio = vUvp.x > .2 && vUvp.y > .87, bocca = !occhio && vUvp.y > .615 && vRest.y > 1.55;
    if (occhio) { col = pe; gRuvido = .16; gNorm.xy = vec2(.5); } else if (bocca) { col = pe * vec3(1.35, .85, .82); gRuvido = .6; gOcc = .5; }
    else { vec4 t = tinta(0.); pe = mix(PELLE, pe, smoothstep(.004, .075, vRest.y - 1.479 - max(0., .064 - vRest.z) * .34)); { vec3 q = pe * PELLE_K; pe = mix(vec3(dot(q, vec3(.3, .5, .2))), q, .82) / PELLE_K; } col = pe * t.rgb * PELLE_K; /* la stessa pelle del programma vero, così la tinta non cambia quando arriva */ vec4 v0 = grezza(55.), v1 = grezza(56.); vec3 ca = tinta(5.).rgb, ba = tinta(10.).rgb; float rasa = 0., gr = onde(vUvp * 900.) * .5 + onde(vUvp * 430. + 7.) * .5;
` + taglia('      { vec4 fo = grezza(58.); vec3 q = testaModello', '      { float du = grezza(58.).x') + /* glsl */`
      gRuvido = mix(mix(.50, .72, pb), .86, clamp(rasa, 0., 1.)); } }
  else if (tipo == 7 || tipo == 9) { col = (tipo == 9 ? mix(texture(pelli, vec3(vUvp, 3.)).rgb * vec3(.92, .885, .80), PELLE, versoPolso()) : PELLE) * tinta(0.).rgb * PELLE_K; gRuvido = .55; if (tipo == 7) { gNorm = vec3(.5, .5, 1.); gOcc = 1.; } }
  else if (strato == 12) { col = tinta(0.).rgb * .97; gRuvido = .72; gNorm = vec3(.5, .5, 1.); gOcc = 1.; }
  else if (tipo == 10) { vec4 t = tinta(0.); float k = vChi.x - 30.; col = t.rgb; gRuvido = k > 2.5 ? .82 : t.a; if (k > 3.5) { gMetallo = .9; gRuvido = .4; } gNorm = vec3(.5, .5, 1.); gOcc = clamp(.62 + vRest.y * 3.2, .5, 1.); }
` + taglia('  else if (tipo == 20) {', '  else if (tipo == 6) {') + /* glsl */`
  else if (tipo == 6) { float m = texture(masch, vec3(vUvp, 7.)).r; col = tinta(0.).rgb * (.20 + 1.55 * m * m + .15 * m); gRuvido = .54; gVello = .35; }
  else { vec4 t0 = tinta(0.); if (muso) t0 = vec4(lin(grezza(35.)), .95); vec3 t1 = tinta(1.).rgb; col = t0.rgb; gRuvido = max(t0.a, strato < 6 ? .75 : 0.); gStoffa = tipo == 15 ? .62 : 1.; gVello = .2;
    vec2 m = smoothstep(vec2(.4), vec2(.6), texture(masch, vec3(vUvp, float(min(strato, 7)))).rg); if (sarto && strato < 2) m.y = 0.; int mo = int(grezza(59.).w * 255. + .5) - 1;
    if (tipo == 2 || tipo == 3) col = mix(col, t1, .35); else if (strato < 6 && strato != 2 && tipo != 4 && tipo != 5 && tipo != 13 && tipo != 14) { col = mix(col, t1, m.x); if (strato != 5) col = mix(col, tinta(2.).rgb, m.y); }
    if (strato < 2 && vChi.x == 15. && (tipo == 0 || tipo == 15)) giaccaSvelta(col, t0.rgb, t1, tinta(3.).rgb, mo, m.y);
    if (strato == 3 && vChi.x == 25. && (tipo == 0 || tipo == 4 || tipo == 19)) { vec4 tg = grezza(29.); int ca = tipo == 0 ? int(tg.w * 255. + .5) - 1 : -1; float bo; if (ca < 7) col = taglioCalzone(col, lin(tg), ca, .001, bo); }
` + zoneSvelte(COLORE) + /* glsl */`    if (tipo != 5) col *= .94; if (vChi.x > 14.5 && vChi.x < 29.5 && tipo != 5) col = telaVera(col);
    if (vCav > 1.05) col *= .5; }
  if (tipo >= 7 && tipo <= 9) col = mix(col, vec3(dot(col, vec3(.3, .55, .15))), .16);
` + COLORE.slice(COLORE.lastIndexOf(BIANCO))
const NORMALE = /* glsl */`
  // Quanto si distinguono i fili di una ciocca: 1 larghi più pixel, 0 quando in un pixel ce ne sta già uno. Il rilievo e lo scarto del riflesso di ognuno valgono solo finché si vedono:
  // sotto il pixel ne restava acceso uno a caso, e i capelli sembravano pieni di forfora (prove/puntini-capelli.mjs).
  // Quando il filo sparisce lo sostituisce il suo mazzetto da cinque: così il nastro resta a righe sottili e non diventa plastica.
  float gFili, gMazzo, gRiga; { float qx_ = vUvp.x * 32., cl_ = floor(vUvp.x * 4.), nf_ = cl_ < .5 ? 5. : cl_ < 1.5 ? 12. : cl_ < 2.5 ? 34. : 64., l_ = fwidth(qx_) * nf_, m_ = fract(qx_) * nf_ / 5.;
    gFili = 1. - smoothstep(.35, .90, l_); gMazzo = (1. - gFili) * (1. - smoothstep(.35, .90, l_ / 5.)); gRiga = fract(m_) - .5; gFilo.xy = mix(vec2(gRiga, caso(vec2(floor(m_) + .5, floor(qx_) + 4.5)) - .5) * gMazzo, gFilo.xy, gFili); }
  { vec3 piana_ = normal; vec2 n2 = gNorm.xy * 2. - 1.; mat3 tn = getTangentFrame(-vViewPosition, normal, vUvp); normal = normalize(tn * vec3(n2 * mix(1.15, .8, smoothstep(6., 20., lont)), sqrt(max(.05, 1. - dot(n2, n2)))));
    if (tipo == 20) { if (!gl_FrontFacing) normal = -normal; /* un capello non ha rovescio */ normal = normalize(normal + tn[0] * gFilo.x * .9 * mix(1., gFilo.z, gFili)); vec3 T = tn[1]; float sh = gFilo.y * .18; gFilo = normalize(T + normal * sh + 1e-5); }
    if (gAlt != 0.) { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float de = dot(px, r1); vec3 g = sign(de) * (dFdx(gAlt) * r1 + dFdy(gAlt) * r2); normal = normalize(abs(de) * normal + clamp(g, -abs(de), abs(de)) * 1.); }
  #if NUM_DIR_LIGHTS > 0
  if (tipo != 20) { vec3 so_ = directionalLights[0].direction; float a_ = dot(piana_, so_), b_ = dot(normal, so_) - max(a_, 0.); if (b_ > 0. && a_ < .25) normal = normalize(normal - so_ * b_ * (1. - smoothstep(0., .25, a_))); } // rilievo e trama non girano verso il sole una stoffa che gli dà le spalle: coi fori della mappa delle ombre faceva puntini bianchi
  #endif
  }
`
// Come rispondono alla luce capelli, denti e pelle. La neve che schiarisce dal basso e le lampade della sera le dà già la scena (luce-pelle.js).
const RISPOSTE = /* glsl */`
  ${CORNEA}
  #if NUM_DIR_LIGHTS > 0
  if (tipo == 20 && gLuce > 0.) { float gChiari = 1. - .66 * smoothstep(.10, .42, dot(diffuseColor.rgb, vec3(.213, .715, .072))); // un capello chiaro rimanda già tanta luce da ogni parte: lo stesso lustro dei neri lo faceva di plastica
    // i due riflessi dei capelli: uno chiaro vicino alla radice, uno del loro colore più giù (la fibra è un cilindro, non un foglio)
    vec3 V = normalize(vViewPosition), H = normalize(directionalLights[0].direction + V); float al = clamp(dot(reflectedLight.directDiffuse, vec3(.33)) / max(1e-4, dot(diffuseColor.rgb * directionalLights[0].color, vec3(.33)) * RECIPROCAL_PI), 0., 1.), t1 = dot(gFilo, H), t2 = dot(normalize(gFilo - normal * .16), H);
    float lon = max(smoothstep(.8, 3.2, length(vViewPosition)), .7 * (1. - max(gFili, .6 * gMazzo))); // da qualche metro un filo è più stretto di un pixel: il suo riflesso acceso da solo diventava un puntino chiaro. Si allarga e si abbassa, come fanno tanti fili insieme
    reflectedLight.directSpecular *= mix(.35, .08, lon); reflectedLight.directSpecular += directionalLights[0].color * gLuce * mix(al, min(al, .55), lon) * gChiari * (mix(.055, .010, lon) * pow(max(0., 1. - t1 * t1), mix(46., 9., lon)) + (diffuseColor.rgb + mix(vec3(.040, .030, .022), vec3(.006), lon)) * mix(.66, .40, lon) * pow(max(0., 1. - t2 * t2), mix(12., 5., lon))) + directionalLights[0].color * gLuce * diffuseColor.rgb * .30 * min(1., al / max(.06, dot(normal, directionalLights[0].direction))) * pow(clamp(-dot(V, directionalLights[0].direction), 0., 1.), 4.);
    vec3 su1 = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float t3 = dot(gFilo, normalize(su1 + V)); reflectedLight.indirectSpecular += gLuce * gOcc * reflectedLight.indirectDiffuse / (diffuseColor.rgb + .004) * .021 * pow(max(0., 1. - t3 * t3), 9.); } // e il cielo, che fa la fascia chiara in cima alla testa
  if (gDente > .01) { reflectedLight.directDiffuse *= 1. - .4 * gDente; reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(.333))) * vec3(1.08, 1., .88), .7 * gDente); } // i denti stanno in ombra: col cielo azzurro sarebbero grigi
  if (tipo >= 7 && tipo <= 9) { float nl = dot(normal, directionalLights[0].direction); reflectedLight.directDiffuse += diffuseColor.rgb * RECIPROCAL_PI * gSole * mix(vec3(.13, .045, .024), vec3(.075, .030, .018), tipo == 7 ? 1. : tipo == 8 ? smoothstep(1.57, 1.49, vRest.y) : versoPolso()) * smoothstep(-.32, .02, nl) * smoothstep(.55, .08, nl) * gOcc * smoothstep(.84, .70, gRuvido); } // al confine dell'ombra la luce passa sotto la pelle e torna rossa
  #endif
`
/** I numeri interi dei vertici (0-255) viaggiano normalizzati e qui tornano interi. Se arrivassero grezzi, su Windows il programma pronto non andrebbe bene per quelle maglie: Chrome lo rifarebbe da capo
 *  al primo disegno, con la pagina ferma per secondi (prove/formati-vertice.mjs). */
export function interi(s, nomi = ['chi', 'ossa4']) { let v = s.vertexShader, inizio = ''; for (const n of nomi) { v = v.replace(new RegExp(`\\b${n}\\b`, 'g'), n + 'V').replace(`attribute vec4 ${n}V;`, `attribute vec4 ${n}; vec4 ${n}V;`); inizio += ` ${n}V = floor(${n} * 255. + .5);` } s.vertexShader = v.replace(/void main\(\)\s*\{/, (t) => t + inizio) }
/** Chi vuole aggiungere qualcosa alla pelle e ai vestiti di tutti (macchie, neve…) mette qui una funzione che riceve lo shader, prima che nasca la prima persona.
 *  Le caselle 198-206 della riga delle ossa sono libere per questo. */
export const GANCI = []
/** Un triangolo da niente con tutto quello che ha un corpo: la scheda grafica prepara il materiale della gente (è il più pesante del gioco) prima che si incontri qualcuno. */
export function provino() { const g = new THREE.BufferGeometry(); for (const [n, q] of [['position', 3], ['normal', 4], ['chi', 4], ['uvp', 2], ['ossa4', 4], ['pesi4', 4]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(q * 3), q)); return g }
// Testa e ciocche sono più di metà dei vertici di un corpo vicino, e pieghe, gonna, orli, accosciata e neve addosso su di loro non cambiano niente: qui le saltano tutte insieme.
// Le funzioni uscivano già da sole, ma la scheda poteva pagarle lo stesso. prove/teste-svelte.mjs controlla che la condizione resti esatta: chi aggiunge un conto sulla stoffa lo metta dentro queste graffe.
const STOFFE = 'float tT = mod(chi.w + .1, 32.) - .1; if (tT > 7.5 && tT < 8.5 || tT > 19.5) vBianca = cella(221).z; else { bA = cella(0); bB = cella(1); bC = cella(2); '
const STOFFE_VIVE = new Set() // tutti i materiali della gente ancora in uso: passano di stadio insieme, così chi cade a terra (arti-fini.js) non chiede un programma che non c'è ancora
let stadio = { CON_FERITE: '' }
/** Il programma di tutta la gente: {} senza ferite, { CON_FERITE: '' } intero, { RIPIEGO: '' } quello svelto dell'inizio. Chi chiama ha già preparato il programma (persone.js). */
export function passaA(q) { stadio = q; for (const m of STOFFE_VIVE) { delete m.defines.CON_FERITE; delete m.defines.RIPIEGO; Object.assign(m.defines, q); m.needsUpdate = true } }
export const aStadio = () => stadio, stoffe = () => [...STOFFE_VIVE]
export function materiale() {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1, metalness: 1, ...BORDI }), d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })
  Object.assign(m.defines, stadio); STOFFE_VIVE.add(m); m.addEventListener('dispose', () => STOFFE_VIVE.delete(m))
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, comune)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <beginnormal_vertex>', 'vec4 oA, oB, oC; posa(oA, oB, oC); vec3 objectNormal = vec3(dot(oA.xyz, normal.xyz), dot(oB.xyz, normal.xyz), dot(oC.xyz, normal.xyz)); vec4 pR = vec4(position, 1.); vec3 nC = normal.xyz; \n#ifndef SNELLA\nmimica(pR.xyz, nC);\n#endif\ncopre(pR, nC, oA, oB, oC); objectNormal = vec3(dot(oA.xyz, nC), dot(oB.xyz, nC), dot(oC.xyz, nC)); vec3 vivo = vec3(dot(oA, pR), dot(oB, pR), dot(oC, pR)); ' + STOFFE + 'snoda(oA, oB, oC, normal.xyz, vivo, objectNormal); drappeggia(oA, normal.xyz, objectNormal, vivo); orla(oA, oB, oC, objectNormal, vivo); accoscia(oA, oB, oC, objectNormal, vivo); imbianca(objectNormal, vivo); } cadeChioma(vivo, objectNormal); vUvp = uvp; { float z = floor(chi.z + .5), k = z > 254.5 ? 0. : floor(z / 16. + .001); vCav = k < .5 ? -9. : (k - 8.) / 6.; vChi = vec4(chi.xy, z > 254.5 ? 255. : z - k * 16., mod(chi.w + .1, 32.) - .1); if (chi.x > 63.5) vChi.x -= 49.; } /* nel terzo numero: la mappa del capo + 16 × quanto il punto sta in una piega (8 = piano, 15 = fodera, 0 = capo senza sartoria) */ vRest = position; if (abs(vChi.w - 8.) < .1) vCav = gMimica;').replace('#include <begin_vertex>', 'vec3 transformed = vivo + soffia(); vAlt = transformed.y;').replace('#include <project_vertex>', `#include <project_vertex>
      // La coscia che si alza bucherebbe l'orlo della giacca a denti di sega. In cima i calzoni passano sempre dietro: stessa posizione sullo schermo, qualche centimetro più in fondo.
      if (chi.x > 24.5 && chi.x < 29.5 || chi.x < .5 && abs(mod(chi.w + .1, 32.) - 7.1) < .5) { float k = clamp(.05 - mvPosition.z * .009, .06, mix(.085, .19, smoothstep(24., 45., -mvPosition.z))); // di più, da vicino, finiva dietro anche il davanti della giacca: macchie sull'orlo dei bambini
       
        if (chi.x > 24.5 && chi.w < 63.5 && position.y > .52) {
          float piega = smoothstep(.25,1.37,cella(position.x < 0. ? 213 : 212).w);
          k = max(k,.06 + .083 * piega) * (1. - .85 * smoothstep(1.65, 2.1, cella(position.x < 0. ? 213 : 212).w)); // coscia al petto: l'orlo ci si posa sopra davvero, spingerla dietro la tagliava a denti
        }
        k *= min(1., dot(oA.xyz, oA.xyz)); // un bambino è più sottile: a misura sua
        k *= 1. - .9 * smoothstep(.95, .8, dot(oA.xyz, oA.xyz)) * smoothstep(.13, .05, abs(position.x)) * smoothstep(.86, .78, position.y) * smoothstep(.01, -.04, position.z); // e dietro, nel cavallo, resta dov'è: spinto indietro lasciava spuntare il davanti della giacca fra le gambe
        k *= smoothstep(.52,.703,position.y) * (1. - smoothstep(.88,.93,position.y));
        if (chi.x > 24.5 && mod(floor(chi.z + .5), 16.) == 13.) k -= .013; // toppe, ghette e zip hanno una maglia più rada della tela: senza questo, sulle pieghe la tela le bucava a macchie
        if (abs(k) > .0001) { vec4 q = projectionMatrix * (mvPosition - vec4(0., 0., k, 0.)); gl_Position.z = q.z / q.w * gl_Position.w; } }`).replace('#include <shadowmap_vertex>', THREE.ShaderChunk.shadowmap_vertex.replace(/shadowNormalBias/g, 'shadowNormalBias * 2.5'))
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n#define USE_TANGENTE_DA_UV\n' + FRAG).replace('#include <normalmap_pars_fragment>', `#include <normalmap_pars_fragment>
mat3 getTangentFrame(vec3 eye_pos, vec3 surf_norm, vec2 uv){ vec3 q0 = dFdx(eye_pos), q1 = dFdy(eye_pos); vec2 st0 = dFdx(uv), st1 = dFdy(uv); vec3 N = surf_norm, q1perp = cross(q1, N), q0perp = cross(N, q0); vec3 T = q1perp * st0.x + q0perp * st1.x, B = q1perp * st0.y + q0perp * st1.y; float det = max(dot(T, T), dot(B, B)); float sc = det == 0. ? 0. : inversesqrt(det); return mat3(T * sc, B * sc, N); }`)
      .replace('#include <map_fragment>', '#ifndef RIPIEGO\n' + COLORE + '\n#else\n' + RIPIEGO + '\n#endif\n').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gRuvido, .05, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetallo;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n' + DRITTA).replace('#include <normal_fragment_maps>', NORMALE)
      .replace('#include <aomap_fragment>', 'luceStoffa(reflectedLight,normal,vViewPosition,gStoffa,roughnessFactor,gVello); reflectedLight.indirectDiffuse *= gOcc; reflectedLight.indirectSpecular *= gOcc * gOcc;' + RISPOSTE + '{ float bordo = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.); reflectedLight.indirectDiffuse *= 1. + (1.-gStoffa) * gVello * bordo * 1.6; if (tipo >= 7 && tipo <= 9) reflectedLight.directDiffuse += (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * vec3(.10, .025, .012) * bordo * (tipo == 7 ? .8 : tipo == 9 ? mix(2., .8, versoPolso()) : 2.); }' + luceDentro('grezza(60.).x * gOcc'))
    s.fragmentShader = '#define SENZA_ORME\n' + conSole(s.fragmentShader) // le impronte sul legno (src/luce.js) sono del pavimento, non delle scarpe: un'immagine in meno. Ne leggeva 16, il massimo di una scheda, e una in più faceva sparire tutti
    for (const f of GANCI) f(s); interi(s)
  }
  d.onBeforeCompile = (s) => { Object.assign(s.uniforms, comune); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#define SNELLA\n' + VERT).replace('#include <begin_vertex>', 'vec4 oA, oB, oC; posa(oA, oB, oC); vec4 pR = vec4(position, 1.); vec3 nC = normal; \n#ifndef SNELLA\nmimica(pR.xyz, nC);\n#endif\ncopre(pR, nC, oA, oB, oC); vec3 nR = vec3(dot(oA.xyz, nC), dot(oB.xyz, nC), dot(oC.xyz, nC)), transformed = vec3(dot(oA, pR), dot(oB, pR), dot(oC, pR)); ' + STOFFE + 'snoda(oA, oB, oC, normal, transformed, nR); drappeggia(oA, normal, nR, transformed); orla(oA, oB, oC, nR, transformed); accoscia(oA, oB, oC, nR, transformed); imbianca(nR, transformed); } cadeChioma(transformed, nR); transformed += soffia() - nR * .012; vCioc = vec3(uvp.x * 32., 0., 0.); if (abs(mod(chi.w + .1, 32.) - 20.1) < .5 && position.z > .055 && position.y > 1.5 && texelFetch(tinteT, ivec2(58, int(chi.y + .5)), 0).y > .42) vCioc.y = 1.; if (abs(mod(chi.w + .1, 32.) - 20.1) < .5 && abs(chi.x - 9.) < .5 && position.z > .05) { vec4 cR = vec4(0., 1.70, .005, 1.); transformed = vec3(dot(oA, cR), dot(oB, cR), dot(oC, cR)); }') /* ciglia e sopracciglia (tinta 4) non fanno ombra: col sole di fianco quella delle ciglia tirava una riga scura sullo zigomo */ .replace('#include <project_vertex>', '#include <project_vertex>\n{ float tp = mod(chi.w + .1, 32.); if (position.y > 1.5) gl_Position.z -= projectionMatrix[2][2] * (abs(tp - 8.1) < .5 ? uSpinta.x : abs(tp - 20.1) < .5 ? uSpinta.y : 0.); }').replace('void main() {', 'uniform vec2 uSpinta; varying vec3 vCioc;\nvoid main() {'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vCioc;\nvoid main() {\n  if (vCioc.y > .5 && mod(floor(vCioc.x), 3.) > .5) discard; // le ciocche sulla fronte dei bambini: ne fa ombra una su tre, se no sul viso restano strisce nere'); for (const f of GANCI) f.ombra?.(s); interi(s) }
  m.userData.stadi = true; m.customProgramCacheKey = () => 'persone'; d.customProgramCacheKey = () => 'personeOmbra'; return { m, d }
}
