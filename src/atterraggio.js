// L'atterraggio, coi conti soltanto: quanto si sprofonda, quanto è secco il colpo, quanto si rallenta, se si cade, e come si riemerge.
// La neve è una molla che cede: dura come un pavimento in pista, soffice fuori. Si scende finché ha mangiato tutta la velocità di
// caduta; le ginocchia che si piegano ne mangiano una parte prima di lei. Da queste due corse viene il colpo in g, che decide il resto.
// Funzioni pure, provate in prove/atterraggi.mjs: niente orologi, niente scena, niente caso.
import { limita } from './corpo.js'
import { cadi } from './caduta.js'
import { diTesta, pianta } from './tuffo.js'

const g = 9.81, liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Di testa ci si pianta e le gambe passano sopra: è lo scorpione di src/caduta.js, che parte da come si arriva. */
function giuDiTesta(d, grave) { const suo = d.modo, H = pianta(d); d.modo ??= H ? 'faccia' : 'scorpione'; const giu = cadi(d, 'atterraggio', undefined, grave); d.modo = suo; if (giu && H) { d.caduta.pianta = H; d.v *= 0.15 } return giu } // nella neve fonda ci si infila e si resta lì a scalciare
/** Quanto resiste la neve: metri al secondo quadrato persi per ogni metro di affondo. */
const DURA = { ghiaccio: 4e5, battuta: 1.6e5, soffice: 95 }
/** Sotto questa velocità contro la neve (m/s) non è un atterraggio, è una gobba. */
export const SOGLIA = 1.3

/** Quanto è soffice la neve sotto di te, 0 (pavimento) … 1 (mezzo metro di farina). */
export const soffice = ({ fresca = 0, fonda = fresca * 0.36 }) => fresca * limita(fonda / 0.36, 0, 1) ** 0.4
/** Il nome della neve: 'ghiaccio' · 'battuta' · 'fuoripista' (crosta, bordi) · 'fresca'. */
export const nomeNeve = (n) => { const m = soffice(n); return m > 0.62 ? 'fresca' : m > 0.12 ? 'fuoripista' : (n.gelo ?? 0) > 0.5 ? 'ghiaccio' : 'battuta' }
/** Quanto ammortizzano le gambe, 0 rigide … 1 pronte, dai gradi delle ginocchia quando tocchi. Troppo rannicchiati non resta corsa. */
export const assorbe = (piega) => liscio(8, 46, piega) * (1 - 0.35 * liscio(72, 100, piega))

/**
 * Il tonfo. Tutto in metri, secondi e radianti:
 *   caduta   velocità contro la neve, in verticale, tolta quella con cui il pendio ti scappa sotto (m/s)
 *   alto     quanto eri in alto · pendio  l'angolo del terreno · storto  di quanto gli sci non puntano dove vai
 *   piega    gradi delle ginocchia · v  velocità · attrezzo 'sci' | 'tavola' · fresca, fonda, gelo: come in neve.js
 * Torna null se è solo una gobba, se no:
 *   neve, soffice · vn (velocità contro il pendio) · fondo (quanto vai giù) · colpo (g) · secco 0..1 · frena (parte di velocità persa)
 *   rischio (oltre 1 si cade) · tuffo 0..1 (quanto è un tuffo bello nella farina) · giu, fermo, su: i tempi dell'affondo
 */
export function tonfo({ caduta, alto = 0, pendio = 0, storto = 0, piega = 45, v = 10, attrezzo = 'sci', fresca = 0, fonda, gelo = 0 }) {
  const vn = caduta * Math.cos(pendio); if (!(vn > SOGLIA)) return null
  const m = soffice({ fresca, fonda }), gambe = assorbe(piega), T = attrezzo === 'tavola'
  const duro = DURA.battuta * (DURA.ghiaccio / DURA.battuta) ** gelo, k = duro ** (1 - m) * DURA.soffice ** m * (T ? 1.22 : 1) // la tavola è più larga e va giù meno
  const ve = vn * (1 - 0.2 * gambe), peso = g * m // nella farina anche il peso ti porta giù
  const fondo = Math.min(1.12, (peso + Math.sqrt(peso * peso + k * ve * ve)) / k)
  const corsa = fondo * 0.8 + 0.1 + 0.36 * gambe, colpo = vn * vn / (2 * g * corsa), secco = (1 - m) * liscio(0.5, 5, colpo)
  const giu = limita(2 * fondo / vn, 0.045, 0.36), fermo = 0.03 + 0.26 * fondo * m, su = (0.1 + 1.15 * Math.min(1, fondo) * m) * (1.12 - 0.34 * liscio(4, 15, v)) // forte si galleggia prima
  const traverso = Math.abs(Math.sin(storto)) * liscio(3, 9, v)
  const rischio = limita((colpo - 13) / 6, 0, 1.6) + traverso * (0.75 + 0.5 * m) + m * (1 - gambe) * (0.3 + 0.35 * fondo) + 0.25 * m * liscio(0.55, 1, fondo) * liscio(15, 24, v)
  const frena = (1 - m) * limita(0.012 * (colpo - 8), 0, 0.08) + m * 0.42 * Math.min(1, fondo)
  return { neve: nomeNeve({ fresca, fonda, gelo }), soffice: m, vn, alto, v, storto, fondo, colpo, secco, frena, rischio, tuffo: m * liscio(0.18, 0.6, fondo) * (1 - limita(rischio, 0, 1)), gambe, giu, fermo, su, dura: giu + fermo + su, tavola: T }
}

/** Quanti metri sei sotto dopo `t` secondi: giù di colpo, un attimo fermi, poi si spinge e si riemerge. `resta`: l'affondo di chi scia lì normalmente. */
export function affondoA(T, t, resta = 0) {
  if (t < T.giu) { const u = 1 - Math.max(0, t) / T.giu; return T.fondo * (1 - u * u) }
  if (t < T.giu + T.fermo) return T.fondo
  const u = limita((t - T.giu - T.fermo) / T.su, 0, 1); return resta + (T.fondo - resta) * (1 - u * u * (3 - 2 * u))
}
/** Le ginocchia: gradi in più, giù col colpo e poi distese dalla spinta. In pista è una botta corta, nella farina un accucciarsi lungo. */
export function gambeA(T, t) {
  const m = T.soffice, forte = limita(T.colpo / 5, 0.25, 1) * 26 * (1 - m) + (18 + 22 * Math.min(1, T.fondo)) * m, fine = T.giu + T.fermo
  if (t < T.giu) return forte * (t / T.giu)
  if (t < fine) return forte
  const dopo = 0.22 + 0.8 * T.su, u = (t - fine) / dopo; return u >= 1 ? 0 : forte * (1 - liscio(0, 0.55, u)) - 9 * m * Math.sin(Math.PI * liscio(0.35, 1, u)) // oltre il dritto: la spinta che ti tira fuori
}
/** Quanto stai spingendo per uscire, 0..1 (braccia larghe, busto che si apre). */
export const spintaA = (T, t) => { const u = (t - T.giu - T.fermo * 0.6) / (T.su * 0.85 + 0.05); return u <= 0 || u >= 1 ? 0 : T.soffice * Math.min(1, T.fondo * 1.6) * Math.sin(Math.PI * u) }
/** La camera: [metri che scende, ampiezza del tremito]. Sul duro un colpo corto che trema, nella farina una discesa molle e lunga. */
export function cameraA(T, t) {
  const m = T.soffice, duro = (1 - m) * limita(T.colpo / 7, 0, 1), y = 0.52 * affondoA(T, t) * m + 0.26 * duro * Math.sin(Math.PI * Math.min(1, t / 0.26)) * Math.exp(-t * 3)
  return [y, 0.055 * duro * Math.exp(-t * 11) + 0.016 * m * limita(T.vn / 7, 0, 1) * Math.exp(-t * 5)]
}

/** Quando gli sci toccano (la chiama fisica.js). Nel mondo aperto rallenta e, se è andata male, fa cadere; la figura riuscita non si perde per questo. */
export function tocca(d, caduta, alto, piega) {
  const M = d.mondo; let pendio = 0
  if (M?.altezza) pendio = Math.atan(Math.hypot(M.altezza(d.x + 1.2, d.z) - M.altezza(d.x - 1.2, d.z), M.altezza(d.x, d.z + 1.2) - M.altezza(d.x, d.z - 1.2)) / 2.4)
  const T = tonfo({ caduta, alto, pendio, piega, v: d.v, attrezzo: d.attrezzo, fresca: d.fresca ?? 0, fonda: d.fonda, gelo: d.gelo ?? 0, storto: d.corsa === undefined ? 0 : d.rotta - d.corsa })
  if (!T) return null
  T.t = 0; T.x = d.x; T.z = d.z; T.nuovo = true; d.tonfo = T // `nuovo`: lo spegne chi ne disegna il cratere
  if (!M || d.caduta) return T
  const G = M.gobbe, sn = Math.sin(d.rotta), cs = -Math.cos(d.rotta), muro = G?.k > 0.05 ? limita((G.alza(d.x + sn * 0.9, d.z + cs * 0.9) - G.alza(d.x - sn * 0.3, d.z - cs * 0.3)) / 0.35, 0, 1) : 0 // si atterra contro il fianco che sale della gobba: molto peggio che sul rovescio
  T.muro = muro; if (muro > 0) T.rischio += muro * liscio(1.8, 6, T.vn) * (1.25 - 0.75 * T.gambe)
  const testa = diTesta(d), r = testa !== null ? 9 : T.rischio - 0.25 * (d.aiuto ?? 0); if (r >= 1 && (testa !== null ? giuDiTesta(d, testa) : !d.trick && cadi(d, 'atterraggio'))) { d.v *= 1 - 0.35 * T.frena; return T } // chi cade ci arriva con tutta la sua velocità: la perde ruzzolando
  d.v *= 1 - T.frena; if (d.cade && !(d.immune > 0)) d.rischio = Math.max(d.rischio ?? 0, limita(r * 0.8, 0, 0.8)) // male ma in piedi: si barcolla
  return T
}
/** Il tonfo va avanti: torna i metri di affondo e la velocità con cui cambiano, o null quando è finito. `tetto`: quanta neve c'è sotto adesso. */
export function avanzaTonfo(d, dt, resta, tetto) {
  const T = d.tonfo; if (!T) return null
  const prima = d.affondo ?? 0; T.t += dt; if (T.t > T.dura || d.aria) { d.tonfo = null; return null }
  const y = Math.min(affondoA(T, T.t, resta), Math.max(tetto, prima - 2.4 * dt)); return [y, (y - prima) / Math.max(dt, 1e-4)]
}
