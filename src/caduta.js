// Cadute: quanto sei in equilibrio, e cosa succede quando lo perdi. Vale nelle gare e nello sci libero.
// Ogni causa ha la sua caduta, scritta a fotogrammi chiave per tutto il corpo: urto, perdita dell'equilibrio,
// tuffo in avanti, sedere a terra, ruzzolone. Poi ci si tira su puntando i bastoni e si rimettono gli sci.
// Quanto è forte la botta lo dice botta.js (salto, velocità, sci storti, neve): decide lei se è uno scivolone o un ruzzolone lungo, e quanto male fa.
// La stessa causa non dà sempre la stessa caduta: MODI è il catalogo, `scegliModo` pesa causa, velocità, neve e pendio e scarta le ultime due.
import { pendio, rotolamento, spazioAValle } from './ruzzolone.js'
import { impatto, torsione } from './inerzia-caduta.js'
import { limita } from './corpo.js'
import { aMonte, angoloFermo, finestra, lentoCalza, raccoglie, SCATTO, sciFermo, suoleGiu } from './calza-sci.js'
import { botta, corsaDi, maleDi, rimbalzo } from './botta.js'
import { ferisci, lentezza } from './male.js'
import { maniArrivano, pesa, schiena } from './corpo-molle.js'
import { alLacciolo, attesa, IN_PIEDI_DA, LACCIOLI, maniSopra, piantaAppoggi, posaPeso, puntaliFuori, ripresa, pieghe, presaNeve, siGira, sottoSchiena, talloniGiu } from './appoggi-caduta.js'

export const DURATA = 3.4
export const PERCHE = {
  urto: 'Che botta!',
  trick: 'Trick mancato!',
  scontro: 'Scontro!',
  interno: 'Peso fuori!',
  busto: 'Busto dritto!',
  avanti: 'Piega le gambe!',
  gobbe: 'Ammortizza le gobbe!',
  veloce: 'Troppo veloce!',
  atterraggio: 'Atterra morbido!',
  ghiaccio: 'Ghiaccio: frena prima!',
  valanga: 'Travolto dalla valanga!',
  colpo: 'Colpito!',
  botto: 'Saltato in aria!',
  placcato: 'Placcato!',
}

/** `grave` 0..1, se c'è, dice quanto male è andata: poco è un sederata, tutto è un volo. */
export function cadi(d, causa, lato, grave, urto) {
  if (!d.cade || d.caduta || d.immune > 0) return false
  const u = urto && impatto(d, urto)
  if (u && Math.abs(u.lato) > .02) lato = Math.sign(u.lato)
  d.caduta = { t: 0, causa, urto: u, lato: lato ?? (Math.sign(d.spigolo) || 1), s: 0, v0: d.v, grave, tavola: d.attrezzo === 'tavola' }; scegliModo(d, d.caduta); d.rischio = 0; d.aria = 0; d.spinta = 0; d.daAtterrare = 0
  d.eventi.push({ tipo: 'caduta', causa })
  return true
}

/** Un passo dell'equilibrio. `rischio` sale solo se l'errore dura: un attimo di disturbo nella lettura non ti butta giù. */
export function equilibrio(d, m, dt) {
  d.immune = Math.max(0, (d.immune ?? 0) - dt)
  if (d.caduta) return true
  let colpa = null, peso = 0
  if (d.cade && m && !d.aria && d.immune <= 0 && (m.visto ?? 1) > 0.5 && m.piegaS != null) {
    const lato = Math.sign(d.spigolo) || 1, esterno = lato > 0 ? 1 - m.caricoD : m.caricoD, piega = (m.piegaS + m.piegaD) / 2
    if (d.v > 8 && Math.abs(d.spigolo) > 26 && esterno < 0.22) { colpa = 'interno'; peso = 0.8 }
    if (d.v > 5 && Math.abs(m.busto ?? 0) > 28) { colpa = 'busto'; peso = 1.1 }
    if (d.v > 6 && piega < 20 && (m.bustoAvanti ?? 0) > 68) { colpa = 'avanti'; peso = 1 }
  }
  d.rischio = limita((d.rischio ?? 0) + (colpa ? peso * dt / (1.3 + 1.6 * (d.aiuto ?? 0)) : -dt * 1.4), 0, 1)
  if (colpa) d.colpa = colpa
  if (d.rischio >= 1) cadi(d, d.colpa)
  return !!d.caduta
}

/** Di quanto gli sci sono girati rispetto alla massima pendenza (radianti, + = a destra guardando a valle). */
function traverso(d) {
  let r = d.rotta ?? 0
  if (d.mondo?.altezza && d.z !== undefined) { const h = (x, z) => d.mondo.altezza(d.x + x, d.z + z), gx = h(1.5, 0) - h(-1.5, 0), gz = h(0, 1.5) - h(0, -1.5); if (Math.hypot(gx, gz) > 0.06) r -= Math.atan2(-gx, gz); else r = 0 }
  return limita(Math.atan2(Math.sin(r), Math.cos(r)), -1.5, 1.5)
}

/** Quanto frena la neve chi è a terra (1 al secondo, moltiplica 5 + v). */
const freno = (c) => 0.95 * (c.secco ?? (c.causa === 'urto' ? 5 : c.causa === 'scontro' ? 2 : c.causa === 'placcato' ? 1.6 : c.causa === 'botto' ? 0.7 : c.causa === 'atterraggio' ? 1.1 : c.causa === 'avanti' ? 0.8 : 1)) * (c.B ? 0.4 + 0.6 * (c.frena ?? 1) : 1)
/** Mentre sei a terra: scivoli, rimbalzi, rallenti, poi ti rialzi. Lo spostamento lo fa chi chiama. */
export function aTerra(d, dt) {
  if (d.caduta.sepolto) { d.v = 0; d.giro = 0; return } // sotto la neve non ci si muove: valanga.js
  const c = d.caduta; c.v0 ??= Math.max(d.v, 8); const era = c.t, pietra = !!d.sasso?.t, vola = d.aria > 0.06 && !pietra, batte = c.batte ?? 0.45; for (let n = Math.max(1, Math.ceil(dt * 240 - 1e-6)), k = n; k--;) c.t += dt / n * ritmo(c) // a passi fini: l'attesa a terra è breve e a 30 fotogrammi verrebbe saltata
  if (c.trascina && c.modo) c.t = Math.min(c.t, Math.max(era, (stileDi(c).da ?? 0.5) + 0.5)) // finché la neve ti porta si continua a ruzzolare
  if (c.pianta && (c.vero ?? 0) < c.pianta) { c.t = Math.min(c.t, 0.04); d.v *= Math.exp(-9 * dt) } // infilato di testa nella neve fonda: src/tuffo.js
  if (vola && era < batte) c.t = Math.max(era, Math.min(c.t, batte - 0.04)) // chi è ancora per aria batte quando tocca, non prima
  c.vero = (c.vero ?? 0) + dt
  // ci si tira su quando la neve ha finito di portarti via, non in corsa
  if (c.modo) { c.attesa = attesa(MODI[c.modo].chiavi, MODI[c.modo].a, vola || pietra ? 99 : d.v); if (era <= c.attesa && c.t > c.attesa) c.t = Math.max(era, c.attesa); if (c.sci?.length && !c.tavola && c.resta > 0.03 && era <= 1.9 && c.t > 1.9) c.t = Math.max(era, 1.9) } // e quando gli sci sono arrivati
  c.rotta ??= traverso(d)
  const stile = stileDi(c)
  if (stile.da !== undefined) {
    // In pista il punto arriva dal passo già risolto, inclusi gli urti.
    // In lezione la coordinata longitudinale è s.
    const z = d.z ?? -d.s
    const misurato = Number.isFinite(z) && Number.isFinite(d.x)
    const metri = misurato ? Math.hypot(d.x - (c.ultimoX ?? d.x), z - (c.ultimoZ ?? z)) : d.v * dt
    if (dt > 0) {
      c.ultimoX = d.x; c.ultimoZ = z
      c.percorso = (c.percorso ?? 0) + Math.min(metri, 42 * dt)
    }
    if (!vola && !pietra) pendio(d, c, dt)
    rotolamento(c, stile, era, Math.min(metri, 42 * dt), dt)
  }
  // contro un albero ci si ferma di colpo; in uno scontro quasi; il resto scivola: sulla schiena lontano, con la faccia nella farina ci si pianta
  // (l'esponenziale esatta: a 30 e a 120 fotogrammi si perde la stessa velocità)
  const presa = c.modo && !vola && !pietra ? presaNeve(c, d.v, freno(c), dt) : freno(c)
  const prima = d.v; d.v = Math.max(0, (5 + d.v) * Math.exp(-dt * (c.t < 0.25 ? 1.45 : 1) * presa * (vola || pietra ? 0.12 : 1)) - 5)
  if (c.t > IN_PIEDI_DA && !d.piedi) { c.direzione = undefined; c.riparte = (c.riparte ?? 0) + 2.2 * dt; d.v = Math.max(d.v, c.riparte) } // in piedi gli sci ricominciano a scorrere da fermi: il resto lo fa la discesa
  if (dt > 0) c.tira = (c.tira ?? 0) + ((prima - d.v) / dt - (c.tira ?? 0)) * (1 - Math.exp(-12 * dt)) // quanto la neve ti sta frenando: braccia e gambe proseguono
  d.giro = 0; d.sbando = c.t < 1 ? 1 : 0; d.piega = 0
  c.s = (c.s ?? 0) + d.v * dt
  if (c.modo) { const tronco = c.dura && c.rotoli; siGira(c, d.v, tronco ? stile.a - .1 : .12, tronco ? .5 : 1.45, dt) } // chi rotola come un tronco resta di traverso alla sua corsa: gli sci si girano quando ha finito
  d.spigolo += -d.spigolo * Math.min(1, dt * 6)
  if (c.B) { colpi(d, c, era, dt); c.resta = c.t < 0.32 ? 0 : d.v > 3.5 && c.t < 1.7 ? Math.min(2.6, (c.resta ?? 0) + 0.5 * d.v * dt) : Math.max(0, (c.resta ?? 0) - limita(3 * (c.resta ?? 0), 0.35, 3.2) * dt) } // gli sci persi restano indietro, poi scivolano giù fino a te
  if (c.t >= DURATA) { d.caduta = null; d.immune = 2.6 + 2 * (d.aiuto ?? 0); d.v = c.modo ? c.riparte ?? 0 : 3; d.sbando = 0; d.eventi.push({ tipo: 'rialzo' }) }
}
/** I colpi veri: il corpo batte, rimbalza e ribatte più piano; al primo ci si fa male, ruzzolando magari un'altra volta. h: quanto il corpo è staccato dalla neve. */
function colpi(d, c, era, dt) {
  const batte = c.batte ?? 0.45, B = c.B
  if (era < batte && c.t >= batte) { c.vh = c.su0; male(d, c, c.tocca, maleDi(B, dado(c, 40))) }
  if (c.vh !== undefined || c.h > 0) {
    c.vh = (c.vh ?? 0) - 9.81 * dt; c.h = (c.h ?? 0) + c.vh * dt
    if (c.h <= 0) { const q = -c.vh; c.h = 0; c.vh = undefined; if (q > 0.7) { const f = limita(q / 4, 0.15, 1); c.tocco = f; d.scossa = Math.max(d.scossa ?? 0, 0.5 * f); d.eventi.push({ tipo: 'ribatte', forza: f, soffice: 1 - B.dura }); if (q > 1.5) c.vh = q * 0.46 } }
  }
  // chi ruzzola batte a ogni mezzo giro, finché c'è velocità
  const S = stileDi(c); if (c.capriole > 1 && !c.assesta && c.t > S.da && c.t < S.a) { const g = Math.floor(giri(c, S) * c.capriole * 2); if (g > (c.mezzi ?? 0)) { c.mezzi = g; if (!(c.h > 0.05)) { c.vh = limita(0.14 * d.v * (0.6 + 0.4 * B.dura), 0.5, 2.3); c.h = 0.001 } if (g === 2) male(d, c, dado(c, 41) < 0.5 ? 'braccio' : 'gamba', 0.6 * maleDi(B, dado(c, 42))) } }
}
/** Solo nel mondo aperto, dove si può zoppicare e guarire. In gara ci si rialza e via. */
function male(d, c, dove, quanto) { if (!d.mondo || c.causa === 'colpo' || quanto < 0.06) return; ferisci(d, { dove, quanto: c.causa === 'valanga' ? quanto * 0.5 : quanto, lato: c.lato * (dado(c, 43) < 0.8 ? 1 : -1) }); c.lento = lentezza(d) }

/** Quanto sei sdraiato: 0 in piedi, 1 a terra. */
export const sdraiato = (c) => !c ? 0 : Math.min(1, c.t / 0.32) * Math.min(1, (DURATA - c.t) / 0.8)

// ───────── I fotogrammi chiave
// Coordinate dello sciatore: x a destra, y su (0 = neve), −z avanti. Scritti per chi cade verso destra; a sinistra si specchiano.
//   a anche · su direzione del busto · fr dove guarda il petto · m mani · g gomiti (direzione) · p caviglie
//   gi ginocchia (direzione) · sc punte degli sci · as bastoni · te testa [su, a destra] in gradi · duro = colpo a terra
const K = (t, o, duro = false) => ({ t, duro, ...o })
const sci = [[0, 0, -1], [0, 0, -1]], giu = [[-0.2, -0.85, 0.45], [0.2, -0.85, 0.45]], avantiG = [[-0.15, 0.2, -1], [0.15, 0.2, -1]]

// ───────── Come ci si rialza: ognuno a modo suo, secondo come è finito a terra e quali sci ha ancora ai piedi
const IN_PIEDI = K(2.92, { a: [0.01, 0.84, 0.06], su: [0.02, 0.96, -0.28], fr: [0, -0.28, -0.96], m: [[-0.4, 0.98, -0.32], [0.4, 0.96, -0.32]], g: [[-0.8, -0.1, 0.5], [0.8, -0.1, 0.5]], p: [[-0.18, 0.13, 0], [0.18, 0.13, -0.02]], gi: [[-0.1, 0.1, -1], [0.1, 0.1, -1]], sc: sci, as: [[-0.2, -0.8, 0.55], [0.2, -0.8, 0.55]], te: [2, 0] })
/** Su un fianco con gli sci ai piedi: la mano a monte spinge sulla neve, il bacino risale sopra gli sci, l'altra si appoggia al bastone. */
const DAL_FIANCO = [
  K(1.94, { a: [0.27, 0.27, 0.12], su: [0.5, 0.72, -0.48], fr: [0.05, -0.52, -0.85], m: [[0.02, 0.44, -0.46], [0.86, 0.08, -0.04]], g: [[-0.8, 0.3, 0.3], [1, 0.4, 0.2]], p: [[-0.2, 0.13, -0.12], [0.08, 0.13, -0.2]], gi: [[-0.1, 0.6, -0.8], [0.1, 0.7, -0.7]], sc: sci, as: [[-0.3, -0.6, 0.7], [0.4, -0.2, 0.9]], te: [4, 10] }),
  K(2.36, { a: [0.14, 0.46, 0.1], su: [0.3, 0.72, -0.62], fr: [0, -0.64, -0.77], m: [[-0.38, 0.62, -0.5], [0.66, 0.2, -0.12]], g: [[-0.9, 0.1, 0.4], [1, 0.3, 0.3]], p: [[-0.18, 0.13, -0.04], [0.16, 0.13, -0.08]], gi: [[-0.1, 0.3, -1], [0.1, 0.3, -1]], sc: sci, as: [[-0.35, -0.8, 0.4], [0.3, -0.5, 0.8]], te: [6, 4] }), IN_PIEDI,
]
/** Seduti senza sci: mani dietro, talloni sotto, e con un dondolio si è accovacciati; le braccia avanti fanno da contrappeso. */
const DONDOLO = [
  K(2.02, { a: [0.1, 0.27, 0.27], su: [0.06, 0.95, -0.28], fr: [0, -0.28, -0.96], m: [[-0.44, 0.08, 0.5], [0.52, 0.08, 0.48]], g: [[-0.5, 0.4, -0.8], [0.5, 0.4, -0.8]], p: [[-0.18, 0.13, -0.12], [0.22, 0.13, -0.14]], gi: [[-0.2, 1, -0.6], [0.2, 1, -0.6]], sc: sci, as: [[-0.2, -0.3, 0.93], [0.2, -0.3, 0.93]], te: [-6, 0] }),
  K(2.36, { a: [0.03, 0.42, 0.19], su: [0.02, 0.58, -0.81], fr: [0, -0.81, -0.58], m: [[-0.42, 0.56, -0.66], [0.44, 0.6, -0.68]], g: [[-0.8, -0.3, 0.3], [0.8, -0.3, 0.3]], p: [[-0.19, 0.13, -0.02], [0.2, 0.13, -0.04]], gi: [[-0.25, 0.3, -1], [0.25, 0.3, -1]], sc: sci, as: [[-0.3, -0.4, 0.85], [0.3, -0.4, 0.85]], te: [16, 0] }), IN_PIEDI,
]
/** Da pancia sotto: a quattro zampe, un piede avanti, mano sul ginocchio e su. */
const GINOCCHIO = K(2.12, { a: [0.02, 0.53, 0.16], su: [0.03, 0.88, -0.47], fr: [0, -0.47, -0.88], m: [[-0.19, 0.66, -0.3], [0.5, 0.5, -0.34]], g: [[-1, 0.1, 0.4], [0.9, -0.2, 0.4]], p: [[-0.18, 0.13, -0.24], [0.16, 0.16, 0.55]], gi: [[-0.12, 0.6, -0.9], [0.05, -1, -0.5]], sc: [[0, 0, -1], [0, -0.7, -0.7]], as: [[-0.2, -0.5, 0.85], [0.15, -0.75, 0.6]], te: [6, 0] })
const SPINGE = K(2.5, { a: [-0.02, 0.64, 0.02], su: [0.02, 0.68, -0.73], fr: [0, -0.73, -0.68], m: [[-0.2, 0.62, -0.3], [0.46, 0.6, -0.42]], g: [[-1, 0.3, 0.3], [0.9, -0.1, 0.4]], p: [[-0.18, 0.13, -0.16], [0.17, 0.2, 0.2]], gi: [[-0.1, 0.4, -1], [0.1, -0.2, -1]], sc: [[0, 0, -1], [0, -0.2, -1]], as: [[-0.2, -0.6, 0.78], [0.15, -0.8, 0.55]], te: [12, 0] })
/** Seduti con gli sci ai piedi: i bastoni piantati davanti, ci si tira su con le braccia. */
const BASTONI = [
  K(2.02, { a: [0.07, 0.25, 0.27], su: [0.06, 0.76, -0.65], fr: [0, -0.65, -0.76], m: [[-0.34, 0.6, -0.42], [0.38, 0.58, -0.4]], g: [[-1, -0.1, 0.2], [1, -0.1, 0.2]], p: [[-0.18, 0.13, -0.08], [0.18, 0.13, -0.1]], gi: [[-0.15, 0.9, -0.7], [0.15, 0.9, -0.7]], sc: sci, as: [[-0.25, -0.55, -0.7], [0.25, -0.55, -0.7]], te: [2, 0] }),
  K(2.42, { a: [0.03, 0.47, 0.15], su: [0.03, 0.66, -0.75], fr: [0, -0.75, -0.66], m: [[-0.32, 0.72, -0.44], [0.34, 0.7, -0.42]], g: [[-1, 0.1, 0.4], [1, 0.1, 0.4]], p: [[-0.18, 0.13, 0], [0.18, 0.13, -0.02]], gi: [[-0.1, 0.4, -1], [0.1, 0.4, -1]], sc: sci, as: [[-0.25, -0.65, -0.5], [0.25, -0.65, -0.5]], te: [8, 0] }), IN_PIEDI,
]
/** Storditi: seduti con la mano sul casco, poi su un ginocchio e in piedi con calma. */
const STORDITO = [
  K(1.96, { a: [0.05, 0.18, 0.42], su: [0.06, 0.95, -0.3], fr: [0, -0.3, -0.95], m: [[-0.13, 1.0, 0.06], [0.46, 0.08, 0.66]], g: [[-1, -0.1, 0.1], [0.5, 0.4, -0.8]], p: [[-0.2, 0.14, -0.16], [0.2, 0.14, -0.14]], gi: [[-0.15, 1, -0.4], [0.15, 1, -0.4]], sc: sci, as: [[-0.5, -0.4, 0.75], [0.15, -0.35, 0.92]], te: [22, -10] }),
  { ...GINOCCHIO, t: 2.36 }, { ...SPINGE, t: 2.64 }, { ...IN_PIEDI, t: 2.96 },
]
/** Dal fianco si gira a quattro zampe, poi alza il bacino e cammina all'indietro con le mani fino ad avere i piedi sotto. */
const CARPONI = [
  K(1.96, { a: [0.1, 0.42, 0.14], su: [0.12, 0.42, -0.9], fr: [0, -0.9, -0.42], m: [[-0.24, 0.08, -0.5], [0.46, 0.08, -0.46]], g: [[-1, 0.4, 0.3], [1, 0.4, 0.3]], p: [[-0.2, 0.13, -0.02], [0.18, 0.16, 0.5]], gi: [[-0.5, 0.3, -0.9], [0.1, -1, -0.5]], sc: [[0, 0, -1], [0, -0.6, -0.8]], as: [[-0.3, -0.1, 0.95], [0.3, -0.1, 0.95]], te: [24, 6] }),
  K(2.34, { a: [0.04, 0.6, 0.1], su: [0.03, 0.22, -0.975], fr: [0, -0.975, -0.22], m: [[-0.32, 0.12, -0.54], [0.34, 0.12, -0.52]], g: [[-1, 0.3, 0.3], [1, 0.3, 0.3]], p: [[-0.2, 0.13, -0.02], [0.2, 0.15, 0.08]], gi: [[-0.2, 0.1, -1], [0.2, 0.1, -1]], sc: sci, as: [[-0.3, -0.05, 0.95], [0.3, -0.05, 0.95]], te: [16, -8] }),
  K(2.64, { a: [0.02, 0.62, 0.1], su: [0.02, 0.6, -0.8], fr: [0, -0.8, -0.6], m: [[-0.24, 0.56, -0.3], [0.24, 0.56, -0.32]], g: [[-1, 0.2, 0.4], [1, 0.2, 0.4]], p: [[-0.18, 0.13, 0], [0.18, 0.13, 0]], gi: [[-0.1, 0.1, -1], [0.1, 0.1, -1]], sc: sci, as: [[-0.3, -0.5, 0.8], [0.3, -0.5, 0.8]], te: [10, 0] }), { ...IN_PIEDI, t: 2.96 },
]

/** Perdita laterale: anca, fianco, spalla; lo sci esterno si alza, il braccio di sotto cerca la neve. */
const LATO = [
  K(0.22, { a: [0.24, 0.62, 0.04], su: [0.4, 0.84, -0.36], fr: [0.05, -0.38, -0.92], m: [[-0.62, 1.2, -0.3], [0.72, 0.72, -0.35]], g: [[-1, 0.1, 0.2], [0.8, -0.4, 0.3]], p: [[-0.14, 0.24, -0.06], [0.22, 0.13, -0.08]], gi: [[-0.15, 0.2, -1], [0.3, 0.2, -1]], sc: [[0.12, 0.08, -1], [0.1, 0, -1]], as: [[-0.6, -0.3, 0.75], [0.6, -0.6, 0.5]], te: [-4, -12] }),
  K(0.52, { a: [0.42, 0.19, 0.1], su: [0.86, 0.34, -0.36], fr: [0.14, -0.05, -0.99], m: [[0.18, 0.86, -0.42], [1.06, 0.09, -0.46]], g: [[-0.4, 0.9, 0.2], [0.3, 0.1, 0.9]], p: [[-0.18, 0.5, -0.12], [-0.18, 0.14, -0.34]], gi: [[-0.1, 1, -0.6], [-0.2, 0.45, -1]], sc: [[0.05, 0.3, -0.95], [-0.25, 0, -0.97]], as: [[-0.2, 0.45, 0.87], [0.75, -0.05, 0.66]], te: [2, -20] }, true),
  K(1.05, { a: [0.44, 0.17, 0.14], su: [0.93, 0.22, 0.2], fr: [0.05, 0.3, -0.95], m: [[0.42, 0.52, -0.38], [1.15, 0.08, 0.02]], g: [[-0.2, 1, 0.3], [0.2, 0.2, -1]], p: [[-0.25, 0.3, -0.24], [-0.3, 0.14, -0.14]], gi: [[-0.2, 1, -0.4], [-0.2, 0.7, -0.75]], sc: [[-0.3, 0.12, -0.95], [-0.45, 0, -0.9]], as: [[-0.1, -0.2, 0.97], [0.55, -0.02, 0.83]], te: [6, -12] }),
  K(1.5, { a: [0.34, 0.19, 0.18], su: [0.62, 0.72, -0.16], fr: [0.0, -0.1, -0.99], m: [[0.0, 0.5, -0.5], [0.86, 0.09, 0.1]], g: [[-0.7, 0.4, 0.4], [1, 0.4, 0.2]], p: [[-0.24, 0.16, -0.3], [-0.04, 0.13, -0.36]], gi: [[-0.3, 0.9, -0.6], [0, 0.9, -0.6]], sc: [[-0.12, 0.02, -1], [-0.18, 0, -1]], as: [[-0.2, -0.5, 0.85], [0.35, -0.3, 0.9]], te: [8, 6] }),
]
/** Si perde lo spigolo: gli sci scappano via di sotto, l'anca cade dentro la curva, le gambe rimbalzano e si striscia sull'anca con le lamine che tornano a mordere. */
const PERSO = [
  // la lamina molla: i piedi scivolano in fuori, il braccio esterno vola su per riprendere l'equilibrio
  K(0.13, { a: [0.08, 0.72, 0.03], su: [0.14, 0.92, -0.36], fr: [0.04, -0.37, -0.93], m: [[-0.66, 1.12, -0.26], [0.66, 0.84, -0.32]], g: [[-1, 0, 0.2], [0.9, -0.3, 0.3]], p: [[-0.3, 0.15, -0.06], [0.02, 0.13, -0.08]], gi: [[-0.1, 0.2, -1], [0.25, 0.2, -1]], sc: [[0.06, 0.04, -1], [0.1, 0, -1]], as: [[-0.6, -0.2, 0.75], [0.6, -0.55, 0.55]], te: [-6, -10] }),
  // non c'è più niente sotto: l'anca scende, la mano cerca la neve dietro
  K(0.31, { a: [0.24, 0.43, 0.08], su: [0.46, 0.84, -0.28], fr: [0.1, -0.3, -0.95], m: [[-0.36, 1.12, -0.3], [0.82, 0.3, 0.02]], g: [[-0.8, 0.5, 0.2], [0.7, 0.2, 0.6]], p: [[-0.42, 0.24, -0.12], [-0.24, 0.13, -0.2]], gi: [[-0.1, 0.6, -0.9], [0.1, 0.5, -1]], sc: [[0.1, 0.14, -0.98], [0.02, 0, -1]], as: [[-0.4, 0.15, 0.9], [0.7, -0.15, 0.7]], te: [4, -20] }),
  // l'anca batte, il gomito cede
  K(0.5, { a: [0.36, 0.18, 0.12], su: [0.7, 0.64, -0.3], fr: [0.16, 0.2, -0.96], m: [[-0.02, 0.86, -0.42], [0.98, 0.08, 0.06]], g: [[-0.5, 0.8, 0.2], [0.8, 0.3, 0.5]], p: [[-0.4, 0.42, -0.2], [-0.42, 0.16, -0.26]], gi: [[-0.1, 1, -0.6], [-0.1, 0.6, -1]], sc: [[-0.02, 0.3, -0.95], [-0.2, 0.04, -0.98]], as: [[-0.2, 0.35, 0.9], [0.6, 0, 0.8]], te: [12, -26] }, true),
  // il colpo passa alla spalla e le gambe rimbalzano
  K(0.76, { a: [0.42, 0.17, 0.14], su: [0.94, 0.3, 0.02], fr: [0.04, 0.06, -0.99], m: [[0.3, 0.62, -0.46], [1.14, 0.09, -0.1]], g: [[-0.3, 1, 0.2], [0.3, 0.2, -1]], p: [[-0.3, 0.44, -0.3], [-0.38, 0.2, -0.16]], gi: [[-0.1, 1, -0.5], [-0.1, 0.8, -0.7]], sc: [[-0.18, 0.34, -0.92], [-0.34, 0.14, -0.93]], as: [[-0.1, 0.1, 1], [0.6, 0, 0.8]], te: [16, 8] }),
  // striscia sull'anca: una gamba raccolta, l'altra lunga con la lamina che gratta, la mano che frena
  K(1.14, { a: [0.38, 0.17, 0.14], su: [0.88, 0.44, 0.06], fr: [0.06, 0.1, -0.99], m: [[0.3, 0.36, -0.42], [1.02, 0.08, -0.12]], g: [[-0.4, 0.9, 0.3], [0.6, 0.5, 0.3]], p: [[-0.12, 0.2, -0.46], [-0.42, 0.13, -0.12]], gi: [[-0.1, 1, -0.4], [-0.1, 0.6, -0.9]], sc: [[-0.2, 0.06, -0.98], [-0.4, 0, -0.92]], as: [[-0.1, -0.2, 0.97], [0.5, -0.04, 0.86]], te: [4, -18] }),
  K(1.54, { a: [0.33, 0.18, 0.18], su: [0.6, 0.76, -0.2], fr: [0, -0.18, -0.98], m: [[0.02, 0.46, -0.48], [0.88, 0.08, 0.12]], g: [[-0.7, 0.4, 0.4], [1, 0.4, 0.2]], p: [[-0.2, 0.15, -0.38], [-0.14, 0.13, -0.24]], gi: [[-0.3, 0.9, -0.6], [0, 0.9, -0.6]], sc: [[-0.12, 0.02, -1], [-0.18, 0, -1]], as: [[-0.2, -0.5, 0.85], [0.35, -0.3, 0.9]], te: [16, 8] }),
]
/** Ruzzolone di lato con un giro sulla schiena: chi si è inclinato troppo rotola. */
const ROTOLA = [
  LATO[0], LATO[1],
  K(0.92, { a: [0.36, 0.16, 0.2], su: [0.5, 0.14, 0.855], fr: [0.3, 0.95, -0.1], m: [[-0.3, 0.55, 0.45], [1.05, 0.07, 0.6]], g: [[-1, 0.3, 0], [0.8, 0.2, -0.5]], p: [[-0.05, 0.62, -0.02], [0.34, 0.48, -0.3]], gi: [[-0.3, 1, -0.4], [0.3, 1, -0.3]], sc: [[-0.2, 0.55, -0.8], [0.25, 0.6, -0.75]], as: [[-0.7, 0.3, 0.6], [0.9, 0.05, 0.3]], te: [22, -15] }, true),
  K(1.4, { a: [0.28, 0.16, 0.24], su: [0.55, 0.16, 0.82], fr: [-0.1, 0.99, -0.12], m: [[-0.55, 0.07, 0.3], [1.0, 0.07, 0.4]], g: [[-0.3, 0.1, -1], [0.3, 0.1, -1]], p: [[-0.02, 0.2, -0.3], [0.38, 0.16, -0.26]], gi: [[-0.1, 1, -0.2], [0.1, 1, -0.2]], sc: [[-0.1, 0.1, -1], [0.1, 0.1, -1]], as: [[-0.3, -0.02, 0.95], [0.3, -0.02, 0.95]], te: [30, 18] }),
  K(1.72, { a: [0.18, 0.18, 0.3], su: [0.12, 0.9, -0.42], fr: [0, -0.42, -0.9], m: [[-0.48, 0.08, 0.55], [0.6, 0.08, 0.5]], g: [[-0.6, 0.4, -0.7], [0.6, 0.4, -0.7]], p: [[-0.14, 0.14, -0.3], [0.26, 0.14, -0.3]], gi: [[-0.1, 1, -0.45], [0.1, 1, -0.45]], sc: sci, as: [[-0.2, -0.35, 0.92], [0.2, -0.35, 0.92]], te: [4, 0] }),
]
/** Gli sci si fermano di colpo: i talloni si staccano, le mani e il petto prendono la botta, le gambe rimbalzano su e si striscia lunghi a pancia in giù. */
const TUFFO = [
  K(0.12, { a: [0, 0.8, -0.16], su: [0, 0.8, -0.6], fr: [0, -0.6, -0.8], m: [[-0.5, 0.92, -0.62], [0.52, 0.98, -0.56]], g: [[-1, -0.3, 0], [1, -0.3, 0]], p: [[-0.17, 0.18, 0.14], [0.18, 0.16, 0.1]], gi: avantiG, sc: [[0, -0.12, -1], [0, -0.08, -1]], as: giu, te: [-14, 0] }),
  // una mano arriva prima dell'altra, la testa si gira via
  K(0.27, { a: [0.02, 0.7, -0.36], su: [0.08, 0.16, -0.98], fr: [0.05, -0.98, -0.16], m: [[-0.36, 0.42, -1.02], [0.34, 0.2, -1.06]], g: [[-1, 0.2, 0], [1, 0.3, 0]], p: [[-0.2, 0.36, 0.18], [0.2, 0.26, 0.2]], gi: [[-0.15, -0.3, -1], [0.15, -0.3, -1]], sc: [[-0.1, -0.35, -0.93], [0.12, -0.3, -0.94]], as: [[-0.5, 0.1, 0.86], [0.5, 0.05, 0.86]], te: [30, 14] }),
  // i gomiti cedono: petto e guancia nella neve mentre il bacino è ancora alto
  K(0.42, { a: [0.03, 0.52, -0.42], su: [0.14, -0.42, -0.9], fr: [0.06, -0.9, 0.42], m: [[-0.42, 0.08, -1.0], [0.44, 0.08, -0.86]], g: [[-1, 0.5, 0.2], [1, 0.6, 0.2]], p: [[-0.24, 0.42, 0.14], [0.24, 0.24, 0.12]], gi: [[-0.25, -0.5, -0.85], [0.3, -0.3, -0.9]], sc: [[-0.25, -0.4, -0.88], [0.25, -0.35, -0.9]], as: [[-0.55, 0.05, 0.85], [0.55, 0.05, 0.83]], te: [16, 32] }, true),
  // la frustata: il bacino batte e le gambe, piegate, salgono e ricadono una dopo l'altra
  K(0.6, { a: [0.04, 0.22, -0.32], su: [0.14, 0.0, -0.99], fr: [0.05, -0.99, 0], m: [[-0.46, 0.08, -0.98], [0.42, 0.08, -0.7]], g: [[-1, 0.5, 0.3], [1, 0.5, 0.4]], p: [[-0.28, 0.44, 0.24], [0.3, 0.26, 0.36]], gi: [[-0.4, -0.8, -0.4], [0.45, -0.6, -0.5]], sc: [[-0.4, -0.45, -0.8], [0.5, -0.25, -0.83]], as: [[-0.6, 0.05, 0.8], [0.5, 0.05, 0.86]], te: [26, 38] }, true),
  // resta giù storto: un ginocchio tirato su di fianco, un braccio sotto, l'altro lungo
  K(0.88, { a: [0.06, 0.16, -0.2], su: [0.22, 0.08, -0.97], fr: [0.16, -0.98, -0.05], m: [[-0.5, 0.08, -1.02], [0.36, 0.08, -0.48]], g: [[-1, 0.4, 0.2], [1, 0.4, 0.3]], p: [[-0.22, 0.13, 0.56], [0.42, 0.13, 0.22]], gi: [[-0.3, -0.8, -0.3], [0.95, 0.05, -0.35]], sc: [[-0.6, -0.1, -0.8], [0.85, -0.1, -0.5]], as: [[-0.6, 0.05, 0.8], [0.5, 0.05, 0.86]], te: [30, 30] }),
  K(1.24, { a: [0.05, 0.16, -0.16], su: [0.14, 0.12, -0.98], fr: [0.08, -0.98, -0.12], m: [[-0.42, 0.08, -0.78], [0.4, 0.08, -0.5]], g: [[-1, 0.5, 0.3], [1, 0.5, 0.3]], p: [[-0.2, 0.13, 0.58], [0.38, 0.13, 0.3]], gi: [[-0.3, -0.8, -0.3], [0.9, -0.05, -0.4]], sc: [[-0.55, -0.1, -0.83], [0.8, -0.1, -0.6]], as: [[-0.6, 0.05, 0.8], [0.5, 0.05, 0.86]], te: [44, -18] }),
  // le mani sotto le spalle: si spinge via dalla neve e tira sotto le ginocchia
  K(1.54, { a: [0.02, 0.25, -0.02], su: [0.05, 0.5, -0.86], fr: [0, -0.86, -0.5], m: [[-0.3, 0.08, -0.5], [0.34, 0.08, -0.48]], g: [[-1, 0.2, 0.4], [1, 0.2, 0.4]], p: [[-0.19, 0.14, 0.56], [0.24, 0.14, 0.4]], gi: [[-0.15, -0.9, -0.3], [0.3, -0.8, -0.5]], sc: [[0, -0.05, -1], [0.2, 0, -1]], as: [[-0.3, -0.1, 0.95], [0.3, -0.1, 0.95]], te: [10, 0] }),
  K(1.8, { a: [0.02, 0.45, 0.1], su: [0.04, 0.5, -0.86], fr: [0, -0.86, -0.5], m: [[-0.32, 0.09, -0.5], [0.34, 0.09, -0.5]], g: [[-1, 0.5, 0.3], [1, 0.5, 0.3]], p: [[-0.19, 0.16, 0.42], [0.2, 0.14, 0.2]], gi: [[-0.15, -0.7, -0.7], [0.15, 0, -1]], sc: [[0, -0.05, -1], [0, 0, -1]], as: [[-0.3, -0.1, 0.95], [0.3, -0.1, 0.95]], te: [26, 0] }),
]
/** Atterraggio duro: le anche finiscono dietro i talloni, si striscia sul sedere e sulla schiena. */
const SEDUTA = [
  K(0.18, { a: [0, 0.46, 0.3], su: [0, 0.88, -0.47], fr: [0, -0.47, -0.88], m: [[-0.66, 0.95, -0.3], [0.66, 0.92, -0.26]], g: [[-1, 0, 0.3], [1, 0, 0.3]], p: [[-0.2, 0.13, -0.14], [0.2, 0.13, -0.16]], gi: avantiG, sc: sci, as: [[-0.7, -0.3, 0.65], [0.7, -0.3, 0.65]], te: [-8, 0] }),
  K(0.46, { a: [0.06, 0.17, 0.46], su: [0.14, 0.82, 0.55], fr: [0.05, 0.55, -0.83], m: [[-0.66, 0.6, 0.2], [0.56, 0.09, 0.82]], g: [[-1, 0.2, 0.3], [0.9, 0.3, 0.4]], p: [[-0.2, 0.22, -0.24], [0.2, 0.2, -0.28]], gi: [[-0.15, 1, -0.3], [0.15, 1, -0.3]], sc: [[-0.05, 0.32, -0.95], [0.05, 0.28, -0.96]], as: [[-0.6, 0.4, 0.7], [0.3, -0.05, 0.95]], te: [-18, 0] }, true),
  K(1.05, { a: [0.2, 0.15, 0.5], su: [0.45, 0.24, 0.86], fr: [0, 0.95, -0.3], m: [[-0.5, 0.42, 0.55], [1.0, 0.07, 0.72]], g: [[-1, 0.5, 0], [0.8, 0.2, -0.6]], p: [[-0.12, 0.5, -0.14], [0.26, 0.2, -0.3]], gi: [[-0.2, 1, -0.4], [0.2, 1, -0.2]], sc: [[-0.15, 0.55, -0.82], [0.1, 0.15, -0.98]], as: [[-0.6, 0.3, 0.75], [0.7, -0.02, 0.7]], te: [32, -10] }),
  K(1.65, { a: [0.16, 0.18, 0.4], su: [0.2, 0.93, -0.3], fr: [0, -0.3, -0.95], m: [[-0.44, 0.08, 0.66], [0.56, 0.08, 0.6]], g: [[-0.5, 0.4, -0.8], [0.5, 0.4, -0.8]], p: [[-0.18, 0.14, -0.22], [0.2, 0.14, -0.24]], gi: [[-0.1, 1, -0.4], [0.1, 1, -0.4]], sc: sci, as: [[-0.15, -0.35, 0.92], [0.15, -0.35, 0.92]], te: [2, 0] }),
]
/** Contro un ostacolo: le braccia si parano, si rimbalza indietro, lunghi sulla schiena, un attimo storditi. */
const BOTTA = [
  K(0.1, { a: [0, 0.82, 0.1], su: [0, 0.66, -0.75], fr: [0, -0.75, -0.66], m: [[-0.22, 1.12, -0.66], [0.24, 1.08, -0.68]], g: [[-1, -0.6, 0], [1, -0.6, 0]], p: [[-0.17, 0.13, 0], [0.18, 0.13, -0.04]], gi: avantiG, sc: sci, as: [[-0.5, -0.3, 0.8], [0.5, -0.3, 0.8]], te: [-20, 0] }, true),
  K(0.34, { a: [0, 0.56, 0.36], su: [0.04, 0.84, 0.54], fr: [0, 0.54, -0.84], m: [[-0.76, 1.22, 0.1], [0.74, 1.3, 0.02]], g: [[-1, -0.2, 0], [1, -0.2, 0]], p: [[-0.2, 0.24, -0.04], [0.22, 0.34, -0.1]], gi: avantiG, sc: [[-0.1, 0.25, -0.96], [0.15, 0.4, -0.9]], as: [[-0.8, 0.3, 0.5], [0.8, 0.2, 0.55]], te: [14, 0] }),
  K(0.66, { a: [0.03, 0.15, 0.6], su: [0.07, 0.12, 0.99], fr: [0, 0.99, -0.12], m: [[-0.82, 0.07, 0.95], [0.84, 0.07, 1.05]], g: [[-0.5, 0.2, -0.85], [0.5, 0.2, -0.85]], p: [[-0.26, 0.46, 0.02], [0.3, 0.64, 0.14]], gi: [[-0.2, 1, -0.2], [0.2, 0.8, 0.4]], sc: [[-0.2, 0.55, -0.8], [0.25, 0.75, -0.6]], as: [[-0.85, 0.02, 0.5], [0.85, 0.02, 0.5]], te: [14, 0] }, true),
  K(1.25, { a: [0.03, 0.15, 0.6], su: [0.07, 0.13, 0.99], fr: [0.08, 0.99, -0.12], m: [[-0.7, 0.07, 0.8], [0.3, 0.34, 1.1]], g: [[-0.5, 0.2, -0.85], [0.9, 0.5, -0.4]], p: [[-0.26, 0.16, -0.02], [0.24, 0.15, -0.14]], gi: [[-0.15, 1, -0.2], [0.15, 1, -0.2]], sc: [[-0.15, 0.12, -0.98], [0.2, 0.05, -0.97]], as: [[-0.85, 0.02, 0.5], [0.4, 0.2, 0.9]], te: [20, -32] }),
  K(1.68, { a: [0.05, 0.18, 0.46], su: [0.08, 0.86, -0.5], fr: [0, -0.5, -0.87], m: [[-0.46, 0.08, 0.72], [0.48, 0.08, 0.7]], g: [[-0.5, 0.4, -0.8], [0.5, 0.4, -0.8]], p: [[-0.2, 0.14, -0.16], [0.2, 0.14, -0.2]], gi: [[-0.15, 1, -0.4], [0.15, 1, -0.4]], sc: sci, as: [[-0.15, -0.35, 0.92], [0.15, -0.35, 0.92]], te: [-10, 26] }),
]
/** Scontro o trick mancato: in aria di traverso, giù di schiena a gambe all'aria, si rotola sul fianco. */
const VOLO = [
  K(0.2, { a: [0.14, 0.72, 0.14], su: [0.38, 0.8, 0.46], fr: [-0.2, 0.45, -0.87], m: [[-0.72, 1.42, 0.05], [0.66, 0.9, -0.55]], g: [[-1, 0.2, 0], [0.8, -0.5, 0.2]], p: [[-0.32, 0.42, 0.14], [0.26, 0.2, -0.16]], gi: [[-0.4, 0.2, -0.9], [0.3, 0.2, -0.9]], sc: [[-0.5, 0.3, -0.8], [0.35, 0.1, -0.93]], as: [[-0.8, 0.4, 0.4], [0.7, -0.5, 0.5]], te: [-6, 24] }),
  K(0.55, { a: [0.2, 0.16, 0.34], su: [0.3, 0.13, 0.945], fr: [0.05, 0.99, -0.14], m: [[-0.66, 0.5, 0.6], [0.92, 0.07, 0.62]], g: [[-1, 0.4, -0.3], [0.7, 0.2, -0.7]], p: [[-0.12, 0.72, 0.1], [0.42, 0.56, -0.14]], gi: [[-0.4, 0.8, -0.5], [0.4, 0.8, -0.3]], sc: [[-0.45, 0.6, -0.66], [0.4, 0.45, -0.8]], as: [[-0.6, 0.6, 0.5], [0.95, 0.05, 0.3]], te: [30, 12] }, true),
  K(1.05, { a: [0.34, 0.17, 0.32], su: [0.88, 0.2, 0.43], fr: [-0.3, 0.6, -0.74], m: [[0.3, 0.62, -0.05], [1.15, 0.08, 0.34]], g: [[-0.4, 0.9, 0.2], [0.3, 0.1, -0.95]], p: [[-0.3, 0.36, -0.14], [-0.24, 0.14, -0.04]], gi: [[-0.2, 1, -0.4], [-0.1, 0.7, -0.7]], sc: [[-0.3, 0.3, -0.9], [-0.45, 0.02, -0.89]], as: [[-0.3, 0.1, 0.95], [0.5, -0.02, 0.86]], te: [16, -14] }),
  K(1.6, { a: [0.24, 0.19, 0.28], su: [0.42, 0.86, -0.28], fr: [0, -0.3, -0.95], m: [[-0.2, 0.34, -0.4], [0.78, 0.09, 0.34]], g: [[-0.7, 0.4, 0.4], [1, 0.4, 0.2]], p: [[-0.2, 0.15, -0.26], [0.06, 0.14, -0.3]], gi: [[-0.2, 1, -0.5], [0.05, 1, -0.5]], sc: [[-0.05, 0.02, -1], [-0.1, 0, -1]], as: [[-0.2, -0.4, 0.9], [0.35, -0.3, 0.9]], te: [4, 8] }),
]

// Per causa: la caduta, quali sci si sganciano e quale bastone scappa di mano; giro = giri su se stessi scivolando,
// rotoli = quante volte ruzzola attorno al corpo, capriole = quante a testa in giù, a tutta velocità (di più, più andavi forte);
// `da` e `a` = quando ruzzola.
const STILI = {
  interno: { chiavi: [...PERSO, ...DAL_FIANCO], giro: 0, sci: [], asta: [] },
  busto: { chiavi: [...ROTOLA, ...DONDOLO], giro: 0, sci: [0, 1], asta: [], rotoli: 2, da: 0.5, a: 1.55 },
  avanti: { chiavi: [...TUFFO, GINOCCHIO, SPINGE, IN_PIEDI], giro: 0, sci: [0, 1], asta: [1] },
  atterraggio: { chiavi: [...SEDUTA, ...BASTONI], giro: 0, sci: [], asta: [1] },
  urto: { chiavi: [...BOTTA, ...STORDITO], giro: 0, sci: [1], asta: [0] },
  scontro: { chiavi: [...VOLO, ...CARPONI], giro: 1, sci: [1], asta: [0] },
  valanga: { chiavi: [...ROTOLA, ...CARPONI], giro: 1, sci: [0, 1], asta: [0], rotoli: 2, capriole: 1, da: 0.3, a: 1.6 },
  trick: { chiavi: [...VOLO, ...CARPONI], giro: 0, sci: [0, 1], asta: [1], capriole: 1, rotoli: 1, da: 0.12, a: 1.35 },
  colpo: { chiavi: [...BOTTA, ...STORDITO], giro: 0, sci: [1], asta: [0, 1] },
  botto: { chiavi: [...VOLO, ...CARPONI], giro: 1, sci: [0, 1], asta: [0, 1], capriole: 1, rotoli: 1, da: 0.08, a: 1.3 },
  placcato: { chiavi: [...ROTOLA, ...CARPONI], giro: 0, sci: [1], asta: [0], rotoli: 1, da: 0.4, a: 1.3 },
}

const POI = (chiavi, t) => ({ ...chiavi, t }) // lo stesso fotogramma in un altro momento
/** Lo sci scappa e si va giù lunghi sull'anca e sulla schiena, piedi a valle: le gambe volano su, un tallone cerca di piantarsi, una mano raspa per fermarsi. */
const SCIVOLA = [
  POI(PERSO[0], 0.13), POI(PERSO[1], 0.29),
  K(0.48, { a: [0.32, 0.17, 0.18], su: [0.56, 0.5, 0.66], fr: [-0.24, 0.8, -0.55], m: [[-0.36, 0.94, 0.16], [0.96, 0.08, 0.46]], g: [[-1, 0.3, 0], [0.7, 0.3, -0.6]], p: [[-0.14, 0.38, -0.44], [0.12, 0.2, -0.48]], gi: [[-0.2, 1, -0.4], [0.1, 1, -0.4]], sc: [[-0.1, 0.36, -0.93], [0.1, 0.2, -0.98]], as: [[-0.7, 0.5, 0.5], [0.8, 0, 0.6]], te: [26, -10] }, true),
  // la schiena arriva giù e le gambe volano su
  K(0.74, { a: [0.33, 0.13, 0.22], su: [0.46, 0.42, 0.78], fr: [-0.2, 0.9, -0.38], m: [[-0.56, 0.42, 0.44], [1.04, 0.08, 0.7]], g: [[-1, 0.3, -0.2], [0.7, 0.2, -0.7]], p: [[-0.16, 0.46, -0.42], [0.22, 0.28, -0.5]], gi: [[-0.2, 1, -0.2], [0.2, 1, -0.3]], sc: [[-0.2, 0.62, -0.76], [0.2, 0.42, -0.88]], as: [[-0.8, 0.2, 0.55], [0.8, 0, 0.6]], te: [34, 12] }),
  // un tallone scende a piantarsi, la mano raspa
  K(1.06, { a: [0.3, 0.16, 0.24], su: [0.46, 0.34, 0.82], fr: [-0.2, 0.92, -0.32], m: [[-0.42, 0.42, 0.2], [0.94, 0.07, 0.24]], g: [[-1, 0.3, 0.2], [0.8, 0.5, -0.3]], p: [[-0.2, 0.14, -0.56], [0.26, 0.4, -0.3]], gi: [[-0.2, 1, -0.3], [0.25, 1, -0.2]], sc: [[-0.15, 0.24, -0.96], [0.25, 0.42, -0.87]], as: [[-0.6, 0.2, 0.75], [0.6, -0.02, 0.8]], te: [38, 4] }),
  K(1.38, { a: [0.28, 0.16, 0.26], su: [0.46, 0.56, 0.68], fr: [-0.25, 0.78, -0.56], m: [[0.06, 0.4, -0.06], [0.9, 0.07, 0.3]], g: [[-0.7, 0.5, 0.4], [0.9, 0.4, -0.2]], p: [[-0.2, 0.16, -0.42], [0.2, 0.15, -0.38]], gi: [[-0.15, 1, -0.35], [0.15, 1, -0.35]], sc: [[-0.15, 0.1, -0.98], [0.1, 0.06, -0.99]], as: [[-0.3, -0.2, 0.93], [0.5, -0.05, 0.86]], te: [26, -10] }), POI(SEDUTA[3], 1.72),
]
/** I piedi partono avanti: giù piatti sulla schiena, gambe e braccia larghe, e si gira come una trottola. */
const SCHIENA = [
  POI(SEDUTA[0], 0.16), POI(BOTTA[2], 0.44),
  K(0.9, { a: [0.02, 0.15, 0.5], su: [-0.1, 0.12, 0.99], fr: [0.05, 0.99, -0.12], m: [[-0.9, 0.12, 0.6], [0.72, 0.34, 1.16]], g: [[-0.6, 0.3, -0.7], [0.6, 0.4, -0.7]], p: [[-0.36, 0.3, -0.1], [0.3, 0.7, 0.04]], gi: [[-0.4, 1, -0.2], [0.3, 0.9, 0.1]], sc: [[-0.4, 0.3, -0.87], [0.3, 0.7, -0.65]], as: [[-0.9, 0.05, 0.4], [0.7, 0.3, 0.6]], te: [24, 20] }),
  K(1.35, { a: [0.02, 0.15, 0.5], su: [0.04, 0.18, 0.98], fr: [0, 0.98, -0.18], m: [[-0.72, 0.08, 0.5], [0.74, 0.08, 0.52]], g: [[-0.5, 0.2, -0.85], [0.5, 0.2, -0.85]], p: [[-0.28, 0.18, -0.12], [0.26, 0.18, -0.16]], gi: [[-0.2, 1, -0.2], [0.2, 1, -0.2]], sc: [[-0.2, 0.12, -0.97], [0.2, 0.1, -0.97]], as: [[-0.7, 0.02, 0.7], [0.7, 0.02, 0.7]], te: [30, -20] }), POI(BOTTA[4], 1.74),
]
/** Gli sci si incrociano: le punte si accavallano, i piedi si fermano e il busto no. Braccia a mulinello, faccia dentro col sedere in aria, poi ci si tira fuori sputando neve. */
const FACCIA = [
  K(0.12, { a: [0.02, 0.8, -0.08], su: [0.1, 0.88, -0.46], fr: [0, -0.46, -0.88], m: [[-0.7, 1.0, 0.0], [0.64, 1.18, -0.36]], g: [[-1, 0, 0.3], [1, 0, 0.2]], p: [[-0.1, 0.13, -0.04], [0.1, 0.17, 0.06]], gi: [[0.1, 0.1, -1], [-0.1, 0.1, -1]], sc: [[0.34, 0, -0.94], [-0.32, -0.04, -0.94]], as: [[-0.7, -0.1, 0.7], [0.7, -0.2, 0.66]], te: [22, 0] }),
  K(0.27, { a: [0.02, 0.72, -0.3], su: [0.06, 0.3, -0.95], fr: [0, -0.95, -0.3], m: [[-0.6, 0.98, -0.72], [0.5, 0.56, -1.04]], g: [[-1, 0.2, 0], [1, -0.1, 0]], p: [[-0.1, 0.24, 0.16], [0.12, 0.34, 0.2]], gi: [[0, -0.2, -1], [0, -0.3, -1]], sc: [[0.3, -0.3, -0.9], [-0.3, -0.4, -0.87]], as: [[-0.6, 0.2, 0.75], [0.6, 0, 0.8]], te: [20, -6] }),
  K(0.42, { a: [0.01, 0.52, -0.42], su: [0.02, -0.26, -0.965], fr: [0, -0.965, 0.26], m: [[-0.46, 0.1, -1.06], [0.42, 0.08, -1.12]], g: [[-1, 0.4, 0], [1, 0.4, 0]], p: [[-0.04, 0.3, 0.26], [0.2, 0.62, 0.1]], gi: [[-0.2, -0.3, -1], [0.3, -0.7, -0.8]], sc: [[0.5, -0.3, -0.8], [-0.62, -0.5, -0.6]], as: [[-0.6, 0.2, 0.75], [0.6, 0.2, 0.75]], te: [28, 6] }, true),
  K(0.66, { a: [0.03, 0.5, -0.4], su: [0.06, -0.38, -0.92], fr: [0.02, -0.92, 0.38], m: [[-0.62, 0.08, -0.9], [0.58, 0.08, -0.98]], g: [[-1, 0.5, 0.2], [1, 0.5, 0.2]], p: [[-0.2, 0.34, 0.26], [0.22, 0.2, 0.22]], gi: [[-0.2, -0.6, -0.8], [0.2, -0.4, -0.9]], sc: [[-0.2, -0.5, -0.84], [0.25, -0.25, -0.93]], as: [[-0.8, 0.05, 0.6], [0.75, 0.05, 0.65]], te: [14, 14] }),
  // il sedere ricade di lato, la faccia ancora dentro
  K(1.02, { a: [0.1, 0.3, -0.2], su: [0.02, -0.1, -0.995], fr: [0.12, -0.98, 0.1], m: [[-0.5, 0.08, -0.78], [0.5, 0.08, -0.66]], g: [[-1, 0.5, 0.3], [1, 0.5, 0.3]], p: [[-0.2, 0.16, 0.4], [0.3, 0.16, 0.36]], gi: [[-0.2, -0.8, -0.6], [0.35, -0.7, -0.6]], sc: [[-0.3, -0.2, -0.93], [0.4, -0.2, -0.9]], as: [[-0.7, 0.05, 0.7], [0.7, 0.05, 0.7]], te: [30, -16] }),
  // su sui gomiti, scuote la testa
  K(1.6, { a: [0.02, 0.4, 0.02], su: [0.02, 0.34, -0.94], fr: [0, -0.94, -0.34], m: [[-0.32, 0.08, -0.6], [0.34, 0.08, -0.58]], g: [[-1, 0.4, 0.3], [1, 0.4, 0.3]], p: [[-0.2, 0.16, 0.46], [0.2, 0.16, 0.4]], gi: [[-0.15, -0.9, -0.5], [0.15, -0.9, -0.5]], sc: [[0, -0.05, -1], [0, -0.05, -1]], as: [[-0.4, -0.05, 0.9], [0.4, -0.05, 0.9]], te: [46, 18] }),
]
/** Capriola: le mani piantano, la testa si infila, ci si raccoglie attorno alle ginocchia, un giro intero e si finisce seduti, increduli. */
const CAPRIOLA = [
  POI(TUFFO[0], 0.13),
  // una mano sola cerca la neve, il mento si chiude e la spalla passa sotto: il corpo è di sghembo, mai dritto sulla testa
  K(0.3, { a: [0.02, 0.58, -0.26], su: [0.5, 0.2, -0.84], fr: [-0.2, -0.95, -0.3], m: [[0.0, 0.42, -0.92], [0.5, 0.2, -0.78]], g: [[-1, 0.2, 0.1], [0.9, 0.4, 0.3]], p: [[-0.24, 0.34, 0.2], [0.1, 0.24, 0.16]], gi: [[-0.3, -0.2, -1], [0.2, -0.2, -1]], sc: [[-0.18, -0.2, -0.96], [0.18, -0.2, -0.96]], as: [[-0.6, 0.1, 0.8], [0.6, 0.1, 0.8]], te: [38, -24] }),
  K(0.46, { a: [0.08, 0.42, -0.16], su: [0.74, 0.34, -0.58], fr: [-0.3, -0.78, -0.55], m: [[0.12, 0.42, -0.58], [0.66, 0.16, -0.3]], g: [[-0.8, 0.4, 0.2], [0.7, 0.5, 0.5]], p: [[-0.36, 0.3, -0.06], [-0.02, 0.44, -0.3]], gi: [[-0.4, 0.2, -1], [0.3, 0.5, -0.8]], sc: [[-0.5, -0.2, -0.84], [0.4, 0.15, -0.9]], as: [[-0.8, 0.1, 0.6], [0.8, 0.1, 0.6]], te: [42, -20] }),
  K(0.74, { a: [0.1, 0.24, 0.12], su: [0.7, 0.54, -0.46], fr: [-0.2, -0.45, -0.86], m: [[0.1, 0.4, -0.36], [0.72, 0.16, 0.06]], g: [[-0.8, 0.3, 0.4], [0.7, 0.4, 0.4]], p: [[-0.34, 0.2, -0.16], [-0.04, 0.34, -0.36]], gi: [[-0.2, 0.9, -0.6], [0.2, 0.9, -0.6]], sc: [[-0.2, 0.06, -0.97], [0.2, 0.1, -0.97]], as: [[-0.7, 0.1, 0.7], [0.7, 0.1, 0.7]], te: [34, -10] }),
  // arriva sull'anca e sul gomito, le gambe battono una dopo l'altra
  K(0.98, { a: [0.14, 0.17, 0.3], su: [0.66, 0.42, 0.62], fr: [-0.14, 0.78, -0.6], m: [[-0.16, 0.5, 0.06], [0.86, 0.08, 0.46]], g: [[-0.8, 0.5, 0.2], [0.6, 0.4, -0.6]], p: [[-0.34, 0.14, -0.3], [0.02, 0.3, -0.4]], gi: [[-0.3, 1, -0.3], [0.1, 1, -0.3]], sc: [[-0.2, 0.1, -0.97], [0.1, 0.2, -0.97]], as: [[-0.6, 0.2, 0.75], [0.7, 0, 0.7]], te: [30, -16] }, true),
  K(1.26, { a: [0.16, 0.17, 0.32], su: [0.5, 0.56, 0.66], fr: [-0.1, 0.72, -0.62], m: [[-0.12, 0.3, -0.04], [0.8, 0.08, 0.6]], g: [[-0.8, 0.4, 0.3], [0.6, 0.3, -0.7]], p: [[-0.3, 0.14, -0.36], [0.16, 0.14, -0.42]], gi: [[-0.3, 1, -0.3], [0.2, 1, -0.3]], sc: [[-0.2, 0.05, -0.98], [0.15, 0.03, -0.98]], as: [[-0.5, 0, 0.85], [0.6, 0, 0.8]], te: [36, 14] }), POI(SEDUTA[3], 1.66),
]
/** Piano: uno sci si incrocia, si allarga il passo, giù bassi col pugno che sfiora la neve, e via. Con gli sci ai piedi in ginocchio non ci si va. */
const INCIAMPO = [
  K(0.14, { a: [0.04, 0.77, 0], su: [0.12, 0.88, -0.46], fr: [0, -0.46, -0.88], m: [[-0.66, 1.1, -0.22], [0.64, 0.98, -0.4]], g: [[-1, 0.1, 0.2], [1, 0, 0.2]], p: [[-0.19, 0.13, -0.08], [0.08, 0.2, 0.02]], gi: [[-0.1, 0.2, -1], [0.1, 0.1, -1]], sc: [[0.04, 0, -1], [-0.2, 0.04, -0.98]], as: [[-0.7, -0.2, 0.7], [0.5, -0.4, 0.75]], te: [6, -10] }),
  K(0.33, { a: [0.14, 0.62, 0.1], su: [0.34, 0.72, -0.6], fr: [0.05, -0.62, -0.78], m: [[-0.7, 0.96, -0.12], [0.62, 0.44, -0.56]], g: [[-1, 0.2, 0.2], [1, 0, 0.2]], p: [[-0.22, 0.13, -0.12], [0.3, 0.2, -0.04]], gi: [[-0.1, 0.4, -1], [0.3, 0.4, -1]], sc: [[0.02, 0, -1], [0.2, 0.06, -0.98]], as: [[-0.7, -0.1, 0.7], [0.4, -0.35, 0.85]], te: [10, -14] }),
  K(0.56, { a: [0.17, 0.44, 0.2], su: [0.38, 0.62, -0.69], fr: [0.05, -0.7, -0.7], m: [[-0.52, 0.72, -0.34], [0.64, 0.24, -0.36]], g: [[-1, 0.2, 0.3], [1, 0.3, 0.2]], p: [[-0.2, 0.13, -0.1], [0.32, 0.13, -0.08]], gi: [[-0.2, 0.7, -0.8], [0.35, 0.6, -0.9]], sc: [[0, 0, -1], [0.1, 0, -1]], as: [[-0.5, -0.3, 0.8], [0.35, -0.2, 0.9]], te: [16, 6] }, true),
  K(1.2, { a: [0.13, 0.46, 0.2], su: [0.26, 0.7, -0.66], fr: [0.03, -0.68, -0.73], m: [[-0.36, 0.62, -0.42], [0.6, 0.27, -0.36]], g: [[-1, 0.2, 0.4], [1, 0.2, 0.3]], p: [[-0.19, 0.13, -0.08], [0.28, 0.13, -0.07]], gi: [[-0.15, 0.7, -0.85], [0.3, 0.6, -0.9]], sc: [[0, 0, -1], [0.06, 0, -1]], as: [[-0.3, -0.4, 0.86], [0.35, -0.22, 0.9]], te: [4, -14] }),
]

/** Giù piatti da in alto: i piedi scappano avanti, un istante distesi per aria, e la schiena batte tutta insieme. */
const SCHIENATA = [
  K(0.15, { a: [0, 0.74, 0.16], su: [0.03, 0.5, 0.866], fr: [0, 0.866, -0.5], m: [[-0.7, 1.35, 0.1], [0.74, 1.28, 0.2]], g: [[-1, 0, 0.2], [1, 0, 0.2]], p: [[-0.2, 0.86, -0.5], [0.22, 0.66, -0.56]], gi: [[-0.15, 0.6, -0.8], [0.15, 0.6, -0.8]], sc: [[-0.05, 0.6, -0.8], [0.1, 0.45, -0.9]], as: [[-0.8, 0.3, 0.5], [0.8, 0.2, 0.55]], te: [26, 0] }),
  { ...BOTTA[2], t: 0.33 }, { ...SCHIENA[2], t: 0.72 }, POI(SCHIENA[3], 1.25), POI(BOTTA[4], 1.74),
]
/** Lo scorpione: petto e faccia sul duro, e le gambe passano sopra la schiena prima di ricadere. */
const SCORPIONE = [
  POI(TUFFO[0], 0.13),
  K(0.34, { a: [0.01, 0.34, -0.22], su: [0.02, -0.16, -0.987], fr: [0, -0.987, 0.16], m: [[-0.5, 0.1, -1.02], [0.52, 0.12, -0.9]], g: [[-1, 0.4, 0.1], [1, 0.4, 0.1]], p: [[-0.18, 0.72, 0.42], [0.2, 0.6, 0.46]], gi: [[-0.2, -0.7, 0.5], [0.2, -0.7, 0.5]], sc: [[-0.1, -0.7, 0.6], [0.1, -0.7, 0.6]], as: [[-0.6, 0.1, 0.8], [0.6, 0.1, 0.8]], te: [40, 6] }, true),
  K(0.62, { a: [0.02, 0.4, -0.3], su: [0.03, -0.42, -0.907], fr: [0, -0.907, 0.42], m: [[-0.62, 0.08, -0.86], [0.6, 0.08, -0.72]], g: [[-1, 0.5, 0.3], [1, 0.5, 0.3]], p: [[-0.2, 1.08, -0.18], [0.24, 0.94, 0.06]], gi: [[-0.3, 0.4, 0.9], [0.3, 0.4, 0.9]], sc: [[-0.15, 0.3, 0.95], [0.2, 0.1, 0.97]], as: [[-0.8, 0.05, 0.6], [0.8, 0.05, 0.6]], te: [44, 12] }),
  K(0.95, { a: [0.04, 0.17, -0.12], su: [0.08, 0.06, -0.995], fr: [0.05, -0.995, -0.08], m: [[-0.56, 0.08, -0.92], [0.44, 0.08, -0.5]], g: [[-1, 0.6, 0.2], [1, 0.6, 0.4]], p: [[-0.28, 0.2, 0.66], [0.3, 0.3, 0.62]], gi: [[-0.2, -0.6, -0.5], [0.3, -0.3, -0.6]], sc: [[-0.55, -0.1, 0.83], [0.7, -0.1, 0.7]], as: [[-0.6, 0.05, 0.8], [0.5, 0.05, 0.86]], te: [44, 26] }, true),
  POI(TUFFO[4], 1.3), POI(TUFFO[5], 1.76),
]
/** Preso di lato: il busto è spinto via, le gambe restano indietro, la spalla batte per prima, la schiena dopo e le gambe passano sopra. */
const SPALLA = [
  // il colpo: il busto si piega via, un braccio para e lo sci scarico si alza
  K(0.1, { a: [0.08, 0.8, 0], su: [0.46, 0.84, -0.28], fr: [-0.12, -0.26, -0.96], m: [[-0.2, 1.24, -0.34], [0.86, 1.04, -0.14]], g: [[-0.7, 0.6, 0.3], [0.8, 0.2, 0.5]], p: [[-0.24, 0.3, 0.02], [0.18, 0.13, 0]], gi: [[-0.3, 0.2, -1], [0.3, 0.1, -1]], sc: [[-0.12, 0.14, -0.98], [0.06, 0, -1]], as: [[-0.6, 0.2, 0.75], [0.7, -0.1, 0.7]], te: [-8, 22] }),
  K(0.22, { a: [0.28, 0.5, -0.04], su: [0.8, 0.34, -0.46], fr: [-0.2, -0.5, -0.84], m: [[0.16, 1.02, -0.5], [1.04, 0.34, -0.4]], g: [[-0.6, 0.8, 0.2], [0.5, 0.2, 0.8]], p: [[-0.42, 0.4, 0.06], [-0.1, 0.13, 0.06]], gi: [[-0.4, 0.3, -0.9], [0, 0, -1]], sc: [[-0.3, 0.2, -0.93], [0, -0.06, -1]], as: [[-0.6, 0.3, 0.7], [0.7, 0.1, 0.7]], te: [8, -24] }),
  K(0.37, { a: [0.38, 0.34, -0.08], su: [0.84, -0.3, -0.44], fr: [-0.1, -0.84, 0.36], m: [[0.42, 0.42, -0.66], [1.0, 0.08, -0.1]], g: [[-0.6, 0.5, 0.3], [0.5, 0.6, 0.7]], p: [[-0.22, 0.54, 0.04], [-0.24, 0.24, 0.06]], gi: [[-0.2, 0.2, -1], [-0.1, -0.1, -1]], sc: [[-0.4, 0.05, -0.9], [-0.2, -0.2, -0.95]], as: [[-0.6, 0.3, 0.7], [0.8, 0.05, 0.5]], te: [30, -30] }, true),
  // passa sulla spalla: il petto gira da sotto in avanti, e poi su
  K(0.49, { a: [0.38, 0.28, -0.02], su: [0.94, -0.16, -0.08], fr: [0, 0.05, -1], m: [[0.42, 0.64, -0.36], [1.1, 0.08, 0.2]], g: [[-0.6, 0.6, 0.3], [0.5, 0.5, -0.2]], p: [[-0.1, 0.5, -0.2], [-0.22, 0.28, -0.24]], gi: [[-0.2, 0.6, -0.9], [-0.1, 0.2, -1]], sc: [[-0.25, 0.35, -0.9], [-0.25, 0.1, -0.95]], as: [[-0.5, 0.3, 0.8], [0.9, 0, 0.4]], te: [30, -8] }),
  K(0.62, { a: [0.36, 0.2, 0.06], su: [0.92, 0.06, 0.32], fr: [0.06, 0.94, -0.34], m: [[0.42, 0.74, -0.06], [1.2, 0.08, 0.5]], g: [[-0.6, 0.6, 0.2], [0.4, 0.3, -0.8]], p: [[-0.02, 0.44, -0.36], [-0.3, 0.26, -0.24]], gi: [[-0.1, 1, -0.3], [-0.2, 0.8, -0.6]], sc: [[-0.1, 0.6, -0.78], [-0.3, 0.36, -0.88]], as: [[-0.5, 0.2, 0.85], [0.9, 0, 0.4]], te: [30, 12] }),
  K(1.0, { a: [0.36, 0.17, 0.18], su: [0.94, 0.16, 0.22], fr: [0, 0.6, -0.78], m: [[0.34, 0.4, -0.2], [1.16, 0.08, 0.16]], g: [[-0.5, 0.8, 0.2], [0.3, 0.2, -0.95]], p: [[-0.2, 0.2, -0.3], [-0.38, 0.2, -0.12]], gi: [[-0.1, 1, -0.4], [-0.2, 0.8, -0.7]], sc: [[-0.2, 0.08, -0.97], [-0.4, 0.05, -0.91]], as: [[-0.2, 0, 0.98], [0.6, 0, 0.8]], te: [18, -14] }),
  // la mano va alla spalla che ha battuto
  K(1.4, { a: [0.32, 0.17, 0.2], su: [0.72, 0.66, 0.02], fr: [-0.06, 0.1, -0.99], m: [[0.48, 0.66, -0.12], [0.86, 0.08, 0.3]], g: [[-0.7, 0, -0.7], [0.9, 0.3, 0.3]], p: [[-0.18, 0.16, -0.32], [-0.2, 0.13, -0.16]], gi: [[-0.2, 1, -0.4], [-0.1, 0.9, -0.6]], sc: [[-0.15, 0.04, -0.98], [-0.25, 0, -0.97]], as: [[-0.4, -0.1, 0.9], [0.5, -0.05, 0.86]], te: [14, 20] }), POI(LATO[3], 1.74),
]
/** La stella: si vola via a braccia e gambe larghe, testa sotto e sopra, battendo a ogni mezzo giro. */
const larga = (t, o) => K(t, { a: [0.04, 0.58, 0], su: [0.1, 0.95, -0.28], fr: [0.05, -0.28, -0.95], m: [[-0.74, 1.2, -0.12], [0.76, 1.1, -0.2]], g: [[-0.6, 0.2, 0.7], [0.6, 0.2, 0.7]], p: [[-0.4, 0.02, 0.12], [0.38, 0.05, -0.16]], gi: avantiG, sc: [[-0.4, -0.1, -0.9], [0.4, 0, -0.92]], as: [[-0.8, 0.4, 0.4], [0.8, 0.3, 0.5]], te: [-4, 8], ...o })
const STELLA = [
  POI(VOLO[0], 0.17), larga(0.42, {}), larga(0.8, { m: [[-0.6, 0.86, 0.34], [0.66, 1.34, 0.02]], p: [[-0.26, 0.14, -0.34], [0.46, 0.06, 0.24]], te: [16, -14] }), larga(1.15, { a: [0.1, 0.46, 0.06], m: [[-0.7, 1.12, 0.1], [0.62, 0.62, -0.42]], p: [[-0.42, 0.1, 0.2], [0.26, 0.1, -0.3]], te: [6, 16] }),
  POI(VOLO[2], 1.45), POI(VOLO[3], 1.76),
]
/** Il ruzzolone lungo: di traverso al pendio, si rotola giù come un tronco, con le gambe e le braccia che sbattono. */
const steso = (t, o) => K(t, { a: [0, 0.2, 0.02], su: [0.97, 0.1, 0.16], fr: [0.05, -0.2, -0.98], m: [[0.5, 0.3, -0.34], [0.86, 0.12, -0.3]], g: [[-0.3, 0.6, 0.6], [0.5, 0.3, 0.8]], p: [[-0.66, 0.2, -0.2], [-0.74, 0.14, 0.1]], gi: [[-0.2, 0.3, -1], [-0.2, 0.1, -1]], sc: [[-0.5, 0.1, -0.85], [-0.6, 0, -0.8]], as: [[-0.3, 0.2, 0.9], [0.5, 0.05, 0.85]], te: [14, -8], ...o })
const TRONCO = [
  // il peso scappa verso valle: un braccio in alto e lo sci scarico provano a rimetterlo in mezzo
  K(0.15, { a: [0.1, 0.72, 0.03], su: [0.12, 0.93, -0.35], fr: [0.02, -0.36, -0.93], m: [[-0.6, 1.06, -0.32], [0.62, 1.0, -0.34]], g: [[-1, 0, 0.2], [0.9, -0.3, 0.3]], p: [[-0.16, 0.2, -0.04], [0.2, 0.13, -0.04]], gi: [[-0.15, 0.2, -1], [0.2, 0.2, -1]], sc: [[0.04, 0.06, -1], [0.06, 0, -1]], as: [[-0.6, -0.2, 0.75], [0.5, -0.5, 0.65]], te: [-4, -8] }),
  // non basta: l'anca passa oltre i piedi e la mano di sotto scende a cercare la neve
  K(0.31, { a: [0.28, 0.5, 0.06], su: [0.5, 0.78, -0.37], fr: [0.08, -0.38, -0.92], m: [[-0.42, 1.16, -0.32], [0.94, 0.42, -0.42]], g: [[-0.8, 0.5, 0.2], [0.6, -0.1, 0.7]], p: [[-0.16, 0.34, -0.08], [0.06, 0.13, -0.16]], gi: [[-0.15, 0.6, -0.9], [0.1, 0.4, -1]], sc: [[0.08, 0.18, -0.98], [0, 0, -1]], as: [[-0.4, 0.1, 0.9], [0.75, -0.2, 0.62]], te: [0, -16] }),
  POI(LATO[1], 0.46),
  // la mano cede, il peso passa dall'anca alla spalla e le gambe si staccano
  steso(0.64, { a: [0.2, 0.2, 0.05], su: [0.95, 0.06, -0.12], m: [[0.42, 0.42, -0.4], [0.92, 0.09, -0.42]], p: [[-0.5, 0.34, -0.16], [-0.56, 0.22, -0.02]], te: [10, -18] }),
  steso(0.9, { m: [[0.62, 0.5, -0.5], [0.7, 0.1, 0.42]], p: [[-0.42, 0.44, -0.34], [-0.66, 0.14, 0.12]], te: [18, 14] }), steso(1.2, { m: [[0.3, 0.46, -0.52], [1.04, 0.1, -0.44]], p: [[-0.4, 0.4, -0.36], [-0.68, 0.14, 0.16]], te: [24, -10] }),
  // si apre: il braccio lungo e le gambe larghe fermano il giro, poi si striscia sull'anca con la mano che raspa
  POI({ ...LATO[2], a: [0.3, 0.17, 0.12], m: [[0.38, 0.46, -0.4], [1.0, 0.08, -0.2]] }, 1.52), POI(LATO[3], 1.8),
]
/** Lo scivolone: si siede su un'anca, si striscia un metro e con la mano a monte si è già su. */
const ANCA = [
  LATO[0], K(0.5, { a: [0.36, 0.2, 0.14], su: [0.56, 0.74, -0.36], fr: [0.06, -0.3, -0.95], m: [[-0.26, 0.92, -0.42], [0.92, 0.09, -0.06]], g: [[-1, 0.2, 0.2], [0.8, 0.4, 0.4]], p: [[-0.2, 0.3, -0.24], [-0.06, 0.14, -0.34]], gi: [[-0.2, 0.8, -0.7], [-0.1, 0.8, -0.7]], sc: [[0, 0.14, -0.99], [-0.12, 0, -0.99]], as: [[-0.5, -0.1, 0.85], [0.5, -0.1, 0.86]], te: [0, -8] }, true), POI(LATO[3], 1.1),
]

// ───────── Il catalogo. fine: come si resta (fianco, seduto, pancia) · frena: quanto la neve ti ferma · giro, rotoli, capriole, da, a: come in STILI
// tieni: gli sci non si staccano · svelto: ci si rialza subito · batte, tocca: quando e con che parte si colpisce · giace: a che punto si resta giù · largo: ruzzola a braccia aperte
// ruzzola: capriole o rotoli si contano dai metri che si fanno, metri per ogni giro
const MODI = {
  fianco: { chiavi: PERSO, fine: 'fianco', batte: 0.52, tocca: 'fianco', giace: 1.05 },
  scivola: { chiavi: SCIVOLA, fine: 'seduto', frena: 0.72, batte: 0.5, tocca: 'fianco', giace: 0.95 },
  trottola: { chiavi: SCHIENA, fine: 'seduto', giro: 1.5, frena: 0.68, batte: 0.44, tocca: 'schiena', giace: 1.35 },
  rotola: { chiavi: ROTOLA, fine: 'seduto', rotoli: 2, da: 0.45, a: 1.5, frena: 0.85, batte: 0.52, tocca: 'fianco', giace: 1.4 },
  tuffo: { chiavi: TUFFO, fine: 'pancia', suo: 'ginocchio', frena: 0.9, batte: 0.42, tocca: 'mani', giace: 1.2 },
  faccia: { chiavi: FACCIA, fine: 'pancia', frena: 2.1, perde: 1, batte: 0.4, tocca: 'viso', giace: 0.95 },
  capriola: { chiavi: CAPRIOLA, fine: 'seduto', suo: 'dondolo', capriole: 1, da: 0.2, a: 0.98, obliquo: 0.8, frena: 0.95, batte: 0.42, tocca: 'spalla', giace: 1.55 },
  seduta: { chiavi: SEDUTA, fine: 'seduto', tieni: 1, batte: 0.46, tocca: 'sedere', giace: 1.05 },
  volo: { chiavi: VOLO, fine: 'fianco', capriole: 1, rotoli: 1, da: 0.12, a: 1.35, batte: 0.55, tocca: 'schiena', giace: 1.4 },
  schiaffo: { chiavi: VOLO, fine: 'fianco', giro: 1, batte: 0.55, tocca: 'schiena', giace: 1.05 },
  botta: { chiavi: BOTTA, fine: 'seduto', stordito: 1, batte: 0.1, tocca: 'busto', giace: 1.25 },
  rimbalzo: { chiavi: BOTTA, fine: 'seduto', giro: 0.5, stordito: 1, batte: 0.1, tocca: 'spalla', giace: 1.25 },
  inciampo: { chiavi: INCIAMPO, fine: 'pancia', svelto: 1, tieni: 1, frena: 1.3, batte: 0.56, tocca: 'mani', giace: 1.3 },
  anca: { chiavi: ANCA, fine: 'fianco', svelto: 1, tieni: 1, rialzo: 'fianco', frena: 1.1, batte: 0.5, tocca: 'fianco', giace: 1.1 },
  schienata: { chiavi: SCHIENATA, fine: 'seduto', stordito: 1, frena: 0.8, batte: 0.33, tocca: 'schiena', giace: 1.25 },
  scorpione: { chiavi: SCORPIONE, fine: 'pancia', frena: 1.15, batte: 0.34, tocca: 'viso', giace: 1.3 },
  spalla: { chiavi: SPALLA, fine: 'fianco', capriole: 1, da: 0.34, a: 1.02, obliquo: 0.75, frena: 0.85, batte: 0.36, tocca: 'spalla', giace: 1.3 },
  stella: { chiavi: STELLA, fine: 'fianco', capriole: 2, rotoli: 0.4, da: 0.2, a: 1.42, obliquo: 0.4, largo: 1, ruzzola: 4.6, frena: 0.2, batte: 0.36, tocca: 'testa', giace: 1.5 },
  tronco: { chiavi: TRONCO, fine: 'fianco', rotoli: 3, da: 0.44, a: 1.5, ruzzola: 2.9, frena: 0.12, batte: 0.46, tocca: 'fianco', giace: 1.58 },
}
/** Quanto è probabile ogni modo, per causa: v velocità, m neve soffice 0..1, r ripido 0..1, f forza della botta (botta.js), B il resto del conto. */
const va = (x, a, b) => limita((x - a) / (b - a), 0, 1), PIANO = (f, v) => (f < 0.2 ? 3 * va(0.26 - f, 0, 0.1) * va(12 - v, 0, 5) : 0)
const FORTI = (v, m, r, f) => ({ stella: 3.4 * va(f, 0.42, 0.8) * va(v, 9, 14), tronco: 4 * va(f, 0.25, 0.5) * va(v, 11, 16) * va(r, 0.15, 0.6), spalla: 1.8 * va(f, 0.14, 0.35) })
const PESI = {
  interno: (v, m, r, f) => ({ ...FORTI(v, m, r, f), anca: PIANO(f, v), fianco: 3 * va(0.7 - f, 0, 0.3), scivola: 2 + 2 * r, rotola: v > 10 ? 1.5 : 0, trottola: v > 11 ? 1 : 0, inciampo: v < 7 ? 2 : 0 }),
  busto: (v, m, r, f) => ({ ...FORTI(v, m, r, f), anca: PIANO(f, v), rotola: 2, fianco: 2 * va(0.7 - f, 0, 0.3), scivola: 1 + r, trottola: v > 9 ? 1.2 : 0, inciampo: v < 7 ? 2 : 0 }),
  avanti: (v, m, r, f) => ({ ...FORTI(v, m, r, f), tuffo: 3 - 1.5 * m, scorpione: 2 * (1 - m) * va(v, 9, 15), faccia: 0.4 + 3 * m, capriola: v > 8 ? 0.8 + 2 * m : 0, rotola: 0.8, inciampo: v < 7 ? 3 : 0 }),
  gobbe: (v, m, r, f) => ({ ...FORTI(v, m, r, f), tuffo: 2.4 - m, capriola: v > 9 ? 1.4 : 0.3, seduta: 1.6 * va(0.6 - f, 0, 0.3), rotola: 1.2, scorpione: 1.2 * (1 - m) * va(v, 10, 16), faccia: 0.4 + 2 * m, inciampo: v < 8 ? 2.4 : 0 }),
  veloce: (v, m, r, f) => ({ ...FORTI(v, m, r, f), rotola: 2, trottola: 1.6, capriola: 1.2, stella: 1.4 * va(f, 0.5, 0.9), scivola: 1.4 + r, tuffo: 1 }),
  atterraggio: (v, m, r, f, B) => { const F = FORTI(v, m, r, f), s = B.traverso, g = B.rigido; return { ...F, spalla: (F.spalla + 0.4) * (0.5 + 1.1 * s) * va(f, 0.12, 0.3), stella: F.stella * (0.7 + s), anca: 1.4 * PIANO(f, v) * (1 - 0.4 * m), seduta: 2.4 * va(0.45 - f, 0, 0.25), fianco: (0.6 + s) * va(f, 0.1, 0.2) * va(0.7 - f, 0, 0.2), schienata: 3 * (1 - m) * va(f, 0.3, 0.55) * (1 - 0.7 * s), scorpione: 2.6 * (1 - m) * va(f, 0.3, 0.55) * va(v, 6, 11) * (0.4 + 0.6 * g), trottola: (1 - m) * va(f, 0.1, 0.25) * va(0.8 - f, 0, 0.3), capriola: 2.2 * m * va(v, 6, 10), faccia: 3 * m * (0.4 + g), tuffo: 0.7 * va(f, 0.1, 0.2) * va(0.6 - f, 0, 0.2) } },
  trick: (v, m, r, f) => ({ ...FORTI(v, m, r, f), volo: 2, schienata: 2 * (1 - m) * va(f, 0.25, 0.5), capriola: 1.2, trottola: 1.2 * va(0.8 - f, 0, 0.3), rotola: 1, tuffo: 0.8 * va(0.6 - f, 0, 0.2), faccia: 2 * m }),
  urto: (v) => ({ botta: 3, rimbalzo: 2, schiaffo: v > 9 ? 1.4 : 0.4, seduta: v < 9 ? 1 : 0 }),
  scontro: (v, m, r, f) => ({ spalla: 2 * va(f, 0.2, 0.4), stella: 1.6 * va(f, 0.6, 0.9), schiaffo: 2, rotola: 1.2, trottola: 1.2, seduta: 1, fianco: 1, inciampo: v < 6 ? 2 : 0 }),
  ghiaccio: (v, m, r, f) => ({ scivola: 3, trottola: 2.4 * va(v, 7, 11), schienata: 2 * va(v, 6, 10), seduta: 1.4 * va(12 - v, 0, 5), anca: PIANO(f, v), fianco: 1.4 }), // le gambe se ne vanno di sotto e si scivola via
  valanga: () => ({ rotola: 1, stella: 1.6, tronco: 1.8 }), // la neve in moto non lascia scivolare: impasta e fa ruzzolare
  colpo: () => ({ botta: 2, fianco: 1, seduta: 1, rimbalzo: 1.5 }),
  botto: () => ({ volo: 2, trottola: 1, capriola: 1 }),
  placcato: () => ({ rotola: 2, tuffo: 1.2, fianco: 1.2, schiaffo: 1 }),
  controlamina: (v, m, r, f) => ({ ...FORTI(v, m, r, f), tuffo: 2, rotola: 1, seduta: 1.4 * va(0.6 - f, 0, 0.3), scorpione: 1.4 * (1 - m) * va(f, 0.3, 0.5), faccia: 1.5 * m }),
  brillo: () => ({ inciampo: 2, seduta: 1.4, fianco: 1 }),
}
/** Il trick sbagliato di poco e quello sbagliato tutto. */
const LEGGERA = (m) => ({ seduta: 2, anca: 2, inciampo: 1.4, fianco: 1, faccia: 0.6 * m }), PESSIMA = (v, m) => ({ volo: 2, schienata: 2 * (1 - m), capriola: 1.5, stella: v > 8 ? 2 : 0.6, scorpione: 1.2 * (1 - m), rotola: 0.8 })
const RIALZI = { fianco: DAL_FIANCO, dondolo: DONDOLO, ginocchio: [GINOCCHIO, SPINGE, IN_PIEDI], bastoni: BASTONI, stordito: STORDITO, carponi: CARPONI }
/** Come si rialza chi è finito così: senza sci si può inginocchiare e andare a quattro zampe; con uno sci ancora al piede no, la punta si pianterebbe. */
const rialzi = (fine, sciVia, stordito) => stordito ? (sciVia ? ['stordito', 'dondolo'] : ['dondolo', 'bastoni']) : fine === 'pancia' ? ['ginocchio', 'carponi'] : fine === 'fianco' ? (sciVia ? ['dondolo', 'ginocchio'] /* a quattro zampe dal fianco un piede passava sotto il bacino in un lampo */ : ['fianco', 'bastoni']) : sciVia ? ['dondolo', 'stordito', 'carponi'] : ['bastoni', 'fianco']
/** Un numero 0..1 che dipende dalla caduta, sempre lo stesso. */
export const dado = (c, i) => { const n = Math.sin(c.seme * 91.7 + i * 37.3) * 43758.5453; return n - Math.floor(n) }
/** Pesca fra i pesi, lasciando fuori quelli appena usati (se resta altro). */
function pesca(pesi, usati, caso) { const L = Object.entries(pesi).filter(([, p]) => p > 0.05), N = L.filter(([n]) => !usati.includes(n)), O = L.filter(([n]) => n !== usati.at(-1)), Q = N.length ? N : O.length ? O : L; let x = caso * Q.reduce((a, [, p]) => a + p, 0); for (const [n, p] of Q) if ((x -= p) <= 0) return n; return Q.at(-1)[0] }

/** Sceglie come si cade e come ci si rialza. Scrive in c: modo, rialzo, seme, frena, sci (persi), asta (persa). `modo` si può imporre (prove, storie). */
export function scegliModo(d, c, modo = d.modo) {
  const P = PESI[c.causa]; if (!P) return
  const v = c.v0 ?? d.v ?? 8, m = limita(d.fresca ?? 0, 0, 1), U = d.cadute ??= [], r = d.mondo?.altezza && d.z !== undefined ? limita((Math.hypot(d.mondo.altezza(d.x + 2, d.z) - d.mondo.altezza(d.x - 2, d.z), d.mondo.altezza(d.x, d.z + 2) - d.mondo.altezza(d.x, d.z - 2)) / 4 - 0.2) / 0.4, 0, 1) : 0.3
  const T0 = d.tonfo?.t < 0.3 ? d.tonfo : null, B = c.B = botta({ causa: c.causa, vn: T0?.vn, v: c.urto ? Math.hypot(c.urto.impulso, .18 * c.urto.vt) : v, storto: T0?.storto ?? 0, soffice: T0?.soffice ?? m, ripido: r, gambe: T0?.gambe }), G = c.grave; if (G !== undefined) B.forza = limita(G < 0.5 ? B.forza * 0.45 : Math.max(B.forza, 0.2 + 0.7 * G) * (0.7 + 0.5 * G), 0, G < 0.5 ? 0.3 : 1.3); const f = B.forza
  // Un impatto centrato arresta il busto. Una spalla presa di sbieco
  // cede di lato. Conserviamo le varianti e i modi imposti dagli studi.
  const urto = c.urto
  const valle = urto ? spazioAValle(d, urto) * (1 - .75 * m) : 0
  const reazione = urto && !modo && G === undefined && (c.causa === 'urto' || c.causa === 'scontro')
    ? Math.abs(urto.lato) > .42
      ? { fianco: 3, scivola: 2, schiaffo: 1 + f * 2, rotola: 3 * valle, tronco: 5 * valle * va(f,.16,.6) }
      : urto.presa === 'gambe' ? { tuffo: 2, capriola: 1 + 2 * f, volo: 2 * f, spalla: 1 } // la pietra ferma le gambe e il busto prosegue
      : urto.presa === 'testa' && d.tuffo ? { scorpione: 3, spalla: 1, schienata: 1 }
      : { botta: 3, rimbalzo: 1 + f, seduta: 2, schiaffo: 1 }
    : null
  c.seme = Math.random(); c.modo = modo ?? pesca(G !== undefined && G < 0.5 ? LEGGERA(m) : G > 0.84 ? PESSIMA(v, m) : reazione ?? P(v, m, r, f, B), U.slice(-2).map((q) => q[0]), Math.random())
  const T = MODI[c.modo], forte = limita((f - 0.16) / 0.5, 0, 1) // gli attacchi si aprono con la botta, non per caso: uno scivolone non sgancia niente
  c.sci = T.perde ? [0, 1] : T.tieni ? [] : [0, 1].filter((j) => dado(c, j) < 0.95 * forte); if (c.sci.length === 1) c.sci = [0] // ne parte uno solo: quello a valle, che lavora
  if (T.ruzzola && !T.capriole) c.sci = [0, 1] // chi rotola come un tronco pianta le code al primo mezzo giro: partono tutti e due, se no uno gira in aria per tutta la discesa
  if (T.fine === 'pancia' && !T.svelto) c.sci = [0, 1] // da pancia sotto ci si inginocchia: gli sci sono via
  c.prono = T.fine === 'pancia' && !T.svelto; c.asta = LACCIOLI.has(c.modo) ? [0, 1] : [0, 1].filter((j) => dado(c, 2 + j) < 0.8 * forte)
  c.rialzo = T.rialzo ?? (T.svelto ? 'svelto' : pesca(Object.fromEntries(rialzi(T.fine, c.sci.length > 1, T.stordito).map((n) => [n, n === T.suo ? 6 : 1])), U.slice(-1).map((q) => q[1]), Math.random()))
  c.frena = (T.frena ?? 1) * (1 + 0.7 * m) * (1 - 0.35 * (d.gelo ?? 0)) * (1 - 0.3 * r); U.push([c.modo, c.rialzo]); if (U.length > 4) U.shift()
  c.batte = T.batte; c.tocca = T.tocca; c.su0 = rimbalzo(B) * (T.capriole ? 0.55 : 1) * (0.8 + 0.4 * dado(c, 44)); c.giace = T.svelto ? 0 : 2 * limita((f - 0.3) / 0.8, 0, 1) * (0.7 + 0.6 * dado(c, 45)); c.lento = 1
  // La parete ha già tolto la componente normale della velocità.
  // Se si rotola lungo il bordo, è la neve a frenare la parte rimasta.
  if (valle && T.rotoli && !T.capriole) c.secco = 1.15 - .27 * valle
  if (T.capriole && !T.ruzzola && !c.B?.vn && corsaDi(v, freno(c)).metri < 5) c.capriole = 0 // chi si ferma in pochi metri non ha la corsa per girare su se stesso
  if (T.ruzzola) { // si ruzzola finché c'è velocità: i giri vengono dai metri, il tempo dal freno della neve
    const C = corsaDi(v, freno(c)), n = Math.max(1, Math.round(C.metri / (T.ruzzola * (0.85 + 0.3 * dado(c, 46))))); c.dura = limita(C.tempo, 0.9, 4.6); if (T.capriole) { c.capriole = Math.min(n, Math.floor(c.dura / .78) || 1); c.rotoli = 0 } else { c.rotoli = Math.min(n, Math.floor(c.dura / .68) || 1); c.capriole = 0 }
  }
}
/** I tempi cambiano: chi va piano è già su, chi ruzzola dura finché dura la discesa, chi ha preso una botta resta giù un po' e si alza più piano. */
function ritmo(c) {
  if (!c.modo) return 1
  const T = MODI[c.modo], t = c.t; if (t < 0.2) return 0.94 + 0.12 * dado(c, 5)
  if (c.dura && t >= T.da && t < T.a) return (T.a - T.da) / c.dura
  if (t < 1.9) { if (c.giace > 0.05 && t >= T.giace && t < T.giace + 0.08) return 0.08 / c.giace; return T.svelto ? 1.9 : 1.12 - 0.3 * dado(c, 6) * limita(c.v0 / 12, 0.3, 1) }
  return (T.svelto ? 1.35 : 0.92 + 0.2 * dado(c, 7)) * Math.max((c.lento ?? 1) * lentoCalza(c), Math.min(0.34, c.lento ?? 1)) // chi è già lento per il male non rallenta due volte
}
/** A che punto dei giri si è, 0..1: veloci all'inizio, poi si spengono. */
export function giri(c, S) {
  if (c.faseRotolo !== undefined) return c.faseRotolo
  const u = limita((c.t - S.da) / (S.a - S.da), 0, 1)
  // Accelerazione iniziale breve e arresto tangente alla posa a terra.
  return u * u * (3 - 2 * u) + 1.7 * u * u * (1 - u) ** 2
}
const fatti = new Map()
/** Una mano scritta più lontano di quanto arriva il braccio lo tende tutto, e il gomito si ribalta: la si porta a tiro. Se poggia sulla neve resta sulla neve. */
function aTiro(q) {
  const su = unita(q.su), x = unita(vetto(q.fr, su)), m = q.m.map((v, i) => {
    const sp = piu(piu(q.a, su, 0.458), x, i ? 0.172 : -0.172), d = meno(v, sp), giu = v[1] < 0.12, l = giu ? Math.hypot(d[0], d[2]) : Math.hypot(...d), max = giu ? Math.sqrt(Math.max(0.01, 0.505 ** 2 - d[1] ** 2)) : 0.505, k = Math.min(1, max / l)
    return [sp[0] + d[0] * k, giu ? v[1] : sp[1] + d[1] * k, sp[2] + d[2] * k]
  })
  return { ...q, m }
}
/** Il modo pronto da disegnare: caduta più rialzo. Senza `modo` vale la caduta di sempre per quella causa (figure ferme, manifesti). */
export function stileDi(c) {
  if (!c.modo) return STILI[c.causa] ?? STILI.interno
  const k = c.modo + c.rialzo; let S = fatti.get(k); if (!S) { const T = MODI[c.modo]; fatti.set(k, (S = { giro: 0, ...T, chiavi: [...T.chiavi, ...(c.rialzo === 'svelto' ? [BASTONI[1], IN_PIEDI] : RIALZI[c.rialzo])].map(aTiro) })) }
  return S
}
/** Ogni volta il corpo cade un po' diverso: mani, piedi, busto e testa si spostano di quanto dice il seme; rialzandosi tornano al loro posto. */
function varia(F, c) {
  if (c.seme === undefined) return
  const k = sfuma(c.t / 0.3) * (1 - sfuma((c.t - 1.5) / 0.5)), q = (i) => (dado(c, 20 + i) * 2 - 1) * k; if (k <= 0) return
  for (let i = 0; i < 2; i++) { for (let j = 0; j < 3; j++) { F.m[i][j] += q(i * 3 + j) * (j === 1 ? 0.1 : 0.2); F.p[i][j] += q(6 + i * 3 + j) * (j === 1 ? 0.08 : 0.11) } F.sc[i][0] += q(12 + i) * 0.3 }
  if (c.B && c.t < 1.5) { const w = (c.vero ?? c.t) * 6.283, A = 0.17 * limita(c.B.forza * 1.6, 0, 1) * k * sfuma((c.t - 0.12) / 0.2) * (1 - sfuma((c.t - 1.1) / 0.4)); for (let i = 0; i < 4; i++) { const V = i < 2 ? F.m[i] : F.p[i - 2]; for (let j = 0; j < 3; j++) V[j] += A * (i < 2 ? 1.2 : 0.8) * Math.sin(w * (1.3 + 0.8 * dado(c, 50 + i * 3 + j)) + 6.283 * dado(c, 65 + i * 3 + j)) } } // braccia e gambe sbattono, ognuna per conto suo
  F.su[0] += q(14) * 0.22; F.su[2] += q(15) * 0.12; F.te[0] += q(16) * 14; F.te[1] += q(17) * 18
}

const sfuma = (x) => { const t = limita(x, 0, 1); return t * t * (3 - 2 * t) }
/** Curva morbida fra i fotogrammi: tangenti continue, tranne sui colpi (si arriva veloci e ci si ferma). */
function fra(chiavi, i, u, prendi) {
  const A = chiavi[i], B = chiavi[i + 1], a = prendi(A), b = prendi(B)
  const P = i > 0 ? prendi(chiavi[i - 1]) : a, N = i + 2 < chiavi.length ? prendi(chiavi[i + 2]) : b
  const h = B.t - A.t, ta = A.duro || i === 0 ? 0 : h / (B.t - chiavi[i - 1].t), tb = B.duro || i + 2 >= chiavi.length ? 0 : h / (chiavi[i + 2].t - A.t)
  const u2 = u * u, u3 = u2 * u, f = 2 * u3 - 3 * u2 + 1, g = -2 * u3 + 3 * u2, m = u3 - 2 * u2 + u, n = u3 - u2
  return a.map((v, k) => {
    const va = (b[k] - P[k]) * ta, vb = (N[k] - v) * tb
    return f * v + g * b[k] + m * (B.duro ? (b[k] - v) * 0.7 : va) + n * (B.duro ? (b[k] - v) * 1.7 : vb)
  })
}

/** Tutto il corpo in questo istante. */
function fotogramma(c) {
  const stile = stileDi(c), K2 = stile.chiavi, t = limita(c.t, K2[0].t, K2.at(-1).t)
  let i = 0; while (i < K2.length - 2 && t > K2[i + 1].t) i++
  const u = (t - K2[i].t) / (K2[i + 1].t - K2[i].t)
  const uno = (nome) => fra(K2, i, u, (k) => k[nome]), due = (nome) => [0, 1].map((j) => fra(K2, i, u, (k) => k[nome][j]))
  const F = { a: uno('a'), su: uno('su'), fr: uno('fr'), m: due('m'), g: due('g'), p: due('p'), gi: due('gi'), sc: due('sc'), as: due('as'), te: uno('te') }
  varia(F, c)
  // il contraccolpo: dopo ogni botta il corpo rimbalza e vibra un attimo
  let scossa = 0
  for (const k of K2) if (k.duro && c.t > k.t && c.t < k.t + 0.5) { const q = c.t - k.t; scossa += 0.05 * Math.exp(-q * 9) * Math.abs(Math.sin(q * 22)) }
  F.a[1] += scossa; F.m[0][1] += scossa * 1.6; F.m[1][1] += scossa * 1.3; F.p[0][1] += scossa * 0.7
  // storditi dalla botta: la testa dondola
  if (c.causa === 'urto' && c.t > 0.8 && c.t < 1.7) F.te[1] += 16 * Math.sin((c.t - 0.8) * 9)
  return { F, stile }
}

// ───────── Quello che rende vera ogni caduta: si ruzzola, ci si mette di traverso al pendio, gli arti seguono in ritardo
const specchia = (v) => [-v[0], v[1], v[2]]
const piu = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], misto = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unita = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }, vetto = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
/** Ruota v di `ang` attorno all'asse unitario u. */
const attorno = (v, u, ang) => { const c = Math.cos(ang), s = Math.sin(ang), w = vetto(u, v), k = punto(u, v) * (1 - c); return [v[0] * c + w[0] * s + u[0] * k, v[1] * c + w[1] * s + u[1] * k, v[2] * c + w[2] * s + u[2] * k] }
/** Gira tutto il corpo attorno a un perno. */
function gira(F, perno, u, ang) {
  const P = (q) => piu(perno, attorno(meno(q, perno), u, ang)), D = (q) => attorno(q, u, ang)
  F.a = P(F.a); F.su = D(F.su); F.fr = D(F.fr)
  for (const n of ['m', 'p']) F[n] = F[n].map(P)
  for (const n of ['g', 'gi', 'sc', 'as']) F[n] = F[n].map(D)
}
/** Niente sotto la neve: se una parte del corpo ci entrerebbe, il corpo intero le passa sopra. */
function appoggia(F, c) {
  const su = unita(F.su), petto = piu(F.a, su, 0.47), x = vetto(unita(F.fr), su), testa = piu(piu(F.a, su, 0.8), unita(F.fr), 0.05)
  let sotto = Math.min(F.a[1] - 0.14, petto[1] - 0.13, testa[1] - 0.13, petto[1] + x[1] * 0.2 - 0.095, petto[1] - x[1] * 0.2 - 0.095)
  if (c?.modo) sotto = Math.min(sotto, sottoSchiena(petto, unita(F.fr)), testa[1] - 0.13 - 0.09 * Math.max(0, -su[1])) // a testa in giù c'è lo spessore del casco
  // Contatto unilaterale. Il vincolo vale subito in compressione,
  // il rilascio si smorza quando cambia il punto d'appoggio.
  if (c?.B) {
    const dt = limita((c.vero ?? c.t) - (c.quando ?? 0), 0, .1)
    c.quando = c.vero ?? c.t
    c.spinto = Math.max(0, -sotto, (c.spinto ?? 0) - 5 * dt)
    sotto = -c.spinto
  }
  if (sotto < 0) { F.a[1] -= sotto; for (const n of ['m', 'p']) for (const q of F[n]) q[1] -= sotto * 0.8 }
  for (const q of F.p) q[1] = Math.max(q[1], 0.06); for (const q of F.m) q[1] = Math.max(q[1], 0.07)
}
const RIPOSO = 1.3 // ci si ferma con gli sci di traverso al pendio e il corpo a monte, come si deve per rialzarsi

/** La posa mentre cadi. `caduto` porta allo sciatore il corpo intero: lui lo fonde con la posa normale secondo `k`. */
export function posaCaduta(p, c) {
  if (!c) return p
  const k = sfuma(c.t / 0.2) * sfuma((DURATA - c.t) / 0.42); if (k <= 0.001) return p
  const { F, stile } = fotogramma(c), sin = c.lato < 0, L = sin ? -1 : 1
  if (sin) {
    for (const n of ['a', 'su', 'fr']) F[n] = specchia(F[n])
    for (const n of ['m', 'g', 'p', 'gi', 'sc', 'as']) F[n] = [specchia(F[n][1]), specchia(F[n][0])]
    F.te = [F.te[0], -F.te[1]]
  }
  const quale = (j) => (sin ? 1 - j : j), persi = (parte, ritorno) => sfuma((c.t - parte) / 0.45) * (1 - sfuma((c.t - ritorno) / 0.35))
  const sganci = [0, 0], cadute = [0, 0], passo = [0, 0]
  const viaSci = c.sci ?? stile.sci, viaAste = c.asta ?? stile.asta
  const persiSci = [false, false], nuovo = !!c.modo && c.v0 !== undefined; for (const j of viaSci) persiSci[quale(j)] = true
  for (const j of viaSci) if (nuovo) { const f = finestra(c, quale(j), persiSci), fine = f[0] + (f[1] - f[0]) * SCATTO; sganci[quale(j)] = sfuma((c.t - 0.3 - j * 0.06) / 0.45) * (c.t < fine ? 1 : 0) } else { const r = 2.5 + (viaSci.length > 1 ? j * 0.2 : 0.1); sganci[quale(j)] = persi(0.3 + j * 0.06, r); passo[quale(j)] = Math.sin(Math.PI * limita((c.t - r - 0.02) / 0.4, 0, 1)) }
  for (const j of viaAste) cadute[quale(j)] = c.modo ? sfuma((c.t - 0.24) / 0.2) * (1 - sfuma((c.t - 2.62) / 0.26)) : persi(0.26, 1.85)
  F.p = F.p.map((q, i) => piu(q, [0, 0.12 * passo[i], 0])) // si alza il piede, lo sci arriva sotto, e si pesta il tallone nell'attacco
  const C = { k, ...F, sganci, cadute, s: c.s ?? 0, t: c.t, lato: c.lato, causa: c.causa }
  if (c.v0 === undefined) return { ...p, caduto: C } // senza la velocità di partenza resta il fotogramma pulito (così lo usa la folla)
  // ruzzoloni: attorno al corpo disteso e a testa in giù; veloci all'inizio, poi si spengono
  const u = stile.da === undefined ? 0 : limita((c.t - stile.da) / (stile.a - stile.da), 0, 1), corsa = stile.da === undefined ? 0 : giri(c, stile), largo = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.6
  const cap = c.capriole ?? (c.v0 > 7 || c.B?.vn > 5 ? stile.capriole ?? 0 : 0)
  const rot = cap ? 0 : c.rotoli ?? (stile.rotoli && c.v0 > 6 ? 1 : 0)
  const stretto = stile.largo ? 0.15 : 1 - 0.45 * !!c.dura
  if (u > 0 && u < 1 && (rot || cap)) {
    const su = unita(C.su), fr = unita(C.fr)
    if (rot) { // braccia e gambe si raccolgono, se no non si rotola
      C.m = C.m.map((q, i) => misto(q, piu(piu(C.a, su, 0.5), piu([(i ? 0.24 : -0.24), 0.06, 0], fr, 0.24)), 0.55 * stretto * largo)); C.p = C.p.map((q, i) => misto(q, piu(piu(C.a, su, -0.6), fr, 0.2 + 0.16 * i), 0.5 * stretto * largo))
    }
    if (cap) { C.a = piu(C.a, [0, (stile.ruzzola ? 0.42 : 0.24) * (c.B ? Math.sin(Math.PI * u) : largo) * (c.faseRotolo === undefined ? 1 : sfuma(c.giriFatti / .2) * (1 - sfuma((c.assesta?.t ?? 0) / .42))) * (1 - 0.6 * u), 0]); const sb = (stile.obliquo ?? 0.25) * (0.5 + dado(c, 48)) * L * Math.sin(Math.PI * u); gira(C, piu(C.a, su, 0.2), unita([1, 0.25 * sb, sb]), -Math.PI * 2 * cap * corsa) }
    if (rot) { const asse = unita(C.su); gira(C, C.a, asse, -L * Math.PI * 2 * rot * corsa) }
  }
  // Il bacino prende il colpo prima di mani e piedi. L'asse della
  // scivolata può cambiare senza far voltare il corpo verso il rimbalzo.
  const U = c.urto
  if (U) {
    const t = c.vero ?? c.t, spinta = Math.min(.25, .017 * U.impulso) * 11 * t * Math.exp(1 - 11 * t)
    const scarto = [U.lato * spinta, 0, U.dietro * spinta]
    C.a = piu(C.a, scarto)
    C.m = C.m.map(q => piu(q, scarto, .58))
    C.p = C.p.map(q => piu(q, scarto, .18))
  }
  const verso = (c.rotta ?? 0) - RIPOSO * L
  const fermo = limita(verso, -1.45, 1.45) * (U ? .28 + .72 * limita(Math.abs(U.vt) / 10, 0, 1) : 1)
  const corsaLibera = c.percorso === undefined ? 1 : limita(c.percorso / 4, 0, 1)
  const traverso = c.modo === 'inciampo' ? 0 : fermo * corsaLibera * sfuma(c.modo ? c.girato ?? 0 : (c.t - .12) / 1.45) // chi resta in piedi va dritto dove andava
  const inPiedi = c.modo ? angoloFermo(c, fermo) : 0, resto = inPiedi * (1 - sfuma((c.t - IN_PIEDI_DA) / 0.32))
  const angolo = limita(traverso + torsione(c, stile), -1.65, 1.65) * (1 - (c.modo ? sfuma((c.t - 1.98) / .92) : sfuma((c.t - 2.1) / 1.18))) + (c.modo ? resto * sfuma((c.t - 1.98) / .92) : 0)
  gira(C, C.a, [0, 1, 0], angolo)
  if (c.modo) { const m = attorno([L * aMonte(c), 0, 0], [0, 1, 0], angolo); C.a = piu(C.a, m); C.m = C.m.map((q) => piu(q, m)); C.p = C.p.map((q) => piu(q, m)) }
  const passato = limita((c.vero ?? c.t) - (c.posato ?? 0), 0, .25); c.posato = c.vero ?? c.t
  if (c.giace > 0.05) C.a[1] += 0.012 * Math.sin((c.vero ?? 0) * 5.2) * sfuma((c.t - 1) / 0.2) * (1 - sfuma((c.t - 1.9) / 0.2)) // giù, col fiatone
  appoggia(C, c); if (c.modo) posaPeso(c, C, cap > 0 && u > 0 && u < 1 || c.t > 0.3 && c.t < stile.a); if (c.h > 0) { C.a[1] += c.h; for (const n of ['m', 'p']) for (const q of C[n]) q[1] += c.h } pesa(c, C, u > 0 && u < 1 && (rot || cap) ? Math.sin(Math.PI * u) ** .5 : 0); if (c.modo) maniArrivano(C)
  const posto = (x, z, y = 0.012) => attorno([x, y, z], [0, 1, 0], fermo)
  C.sciVia = [0, 1].map((i) => { if (c.modo) return sciFermo(c, i, inPiedi, (n) => dado(c, n)); const dietro = (c.resta ?? 0) * (0.75 + 0.5 * dado(c, 80 + i)) * (1 - sfuma((c.t - 2.1) / 0.35)); const q = posto((i ? 1 : -1) * 0.2 + 0.1 * L, -0.12 - 0.12 * i), v = 1 - sfuma((c.t - 0.3) / 1.2); return { libero: true, p: [q[0] + (i ? 0.5 : -0.4) * v, 0.012, q[2] - 0.42 - (c.B ? 0 : 1.1 * v) + dietro], giro: fermo + (i ? 0.3 : -0.42) * (viaSci.length > 1 ? 0.24 + 0.76 * v : 1) + (i ? 1.9 : -2.4) * v } })
  if (c.modo) { suoleGiu(C, persiSci, c.t); raccoglie(c, C, persiSci, inPiedi); ripresa(c, C, (n) => dado(c, n)); piantaAppoggi(c, C, passato, persiSci, resto); talloniGiu(c, C); maniSopra(C); pieghe(c, C, passato); puntaliFuori(C) }
  schiena(C, 1 - .6 * sfuma((c.t - 2.3) / .5))
  // storditi dalla botta, e prima di ripartire ci si scrolla la neve di dosso
  if (!c.modo) C.te[1] += 17 * Math.sin((c.t - 2.35) * 17) * sfuma((c.t - 2.35) / 0.12) * (1 - sfuma((c.t - 2.75) / 0.2))
  // sci e bastoni persi: scivolano per conto loro e si fermano accanto, già di traverso, dove poi li riprendi
  C.astaVia = [0, 1].map((i) => { if (c.modo) return alLacciolo(c, C, i, passato); const q = posto((i ? 0.62 : -0.62), -0.45, 0.045), d = attorno(unita([(i ? 1 : -1) * 0.5, 0, 0.9]), [0, 1, 0], fermo); return { p: q, d } })
  return { ...p, caduto: C }
}

/** Un tempo girava lo sciatore qui; ora ogni rotazione sta nei punti del corpo (posaCaduta). Resta per chi la chiama. */
export function corica() {}
