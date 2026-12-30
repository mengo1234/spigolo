// La gente in pista da vicino: il corpo con le ossa di persone-corpo.js (viso, dita, pieghe, orlo, colletto) al posto della figura leggera di folla.js.
// È la stessa persona: stessi colori, stesso casco o berretto, stesso zaino, stesse mosse. Di ogni mossa di folla.js si tengono i punti (bacino, mani,
// gomiti, ginocchia, piedi, sci, bastoni) e il corpo ci arriva con la cinematica inversa; fra una figura e l'altra si passa sciogliendo.
// Chi è spaventato o colpito (n.azione) e ha già il suo corpo lo tiene, con le mosse di figure-azione.js; gli altri li veste corpo-vero.js. Il metodo dei punti è di quel file.
import { propone } from './visi-vicini.js'
import { scegliRifiniture } from './rifiniture-pista.js'
import { primoDavanti } from './primo-vertice.js'
import { BARBE, TAGLI, taglioPiano } from './capelli.js'
import { DONNE_PRIMA, chiomaPista, tinteChioma } from './scelta-chioma.js'
import { labbra } from './labbra-voce.js'
import { pesoPista } from './movimenti.js'
import { stile } from './stile-pista.js'
import { pesoTavola, guidaTavola, palmoTavola } from './curva-snowboard.js'
import { inclinaBacino, distendiGambe } from './angolazione-sci.js'
import { mosseSoccorso } from './figure-soccorso.js'
import { tecnicaGesti } from './tecnica-gesti.js'
import { specchio, tecnica } from './tecnica.js'
import { passoPista, appoggioBastone } from './passo-pista.js'
import { esceDiPista, cambioInPista, fineDissolvenza, preparaCambio, raccordaCambio, passaStato } from './cambio-presa.js'
import { impugnaPista, imbottisciPresa } from './presa-pista.js'
import { scansaCorpo } from './asta-libera.js'
import { cosaInMano } from './in-mano.js'
import { gestoInPista, liberaPunta, ditaGesto } from './gesti-pista.js'
import * as THREE from 'three'
import { disegnabile } from './guardia.js'
import { conFasce, fascia, fasceDi, ombraCorta } from './ordine-triangoli.js'
import * as K from './persone-corpo.js'
import { cuciFuori } from './sarto-fuori.js'
import { buttaScoperto, capoScoperto } from './capo-scoperto.js'
import { Posa, spegni } from './persone-ossa.js'
import { ANNI_PISTA } from './anni-bambini.js'
import { dado, tinteggia, vesti } from './persone-guardaroba.js'
import { calzaLana } from './figure-forme.js'
import { misuraCapo, misuraSchiena, livelloDi } from './persone.js'
import { schiena, zainoGente } from './persone-cose.js'
import { zainoFermo } from './zaini.js'
import { SOPRA, buttaZaino, ombraZaino, stoffaDi, suMisura } from './zaino-gente.js'
import { qualita } from './qualita.js'
import { coloriPista } from './giacche-pista.js'
import { FERMO, sarto as F, officina, panniPista } from './folla.js'
import { accompagnaMani } from './braccia-seduta.js'
import { PIEDE, calzataMorbida } from './scarpe-gente.js'
import * as NeveA from './neve-attrezzi-gente.js'
import { PIEDI_TAVOLA, angoloPiede, pianoSuola, geometriaPersa, geometriaPista, materiaGente, sceltaGente } from './attrezzi-gente.js'
import { geometriaBastone } from './attacchi.js'
import { SCI } from './attrezzi-grafiche.js'
import { laccioAppeso, laccioGente } from './laccio-gente.js'
import { casco, occhiali } from './caschi.js'
import { ALTRI, GenteMedia } from './gente-media.js'
import { calzaGente, lana, premi, taglia } from './mascherine.js'
import { Carne } from './ferite-ossa.js'
import { mosseSpavento, mosseSpaventoTavola } from './figure-azione.js'
import { smorfia, vivacizza } from './scontro-conti.js'
import { sdraia } from './arti-fini.js'
import { cappello } from './berretti.js'

/**
 * Quanti e fin dove, per livello di grafica:
 *   quanti    corpi veri insieme (0 = resta la figura leggera)      tieni    corpi tenuti pronti, anche se in quel momento lontani
 *   entra     a che distanza compare (m); sparisce 5 m più in là    fine     sotto questa distanza il corpo intero, sopra quello medio
 *   caschi    le due finezze di caschi.js, berretti.js e zaini.js   ms       millesimi per quadro per cucirli
 */
export const QUALITA_PISTA = {
  leggera: { quanti: 2, tieni: 3, entra: 9, oltre: 26, inPiu: 1, fine: 0, caschi: [2, 2], ms: 1.5 },
  media: { quanti: 3, tieni: 4, entra: 14, oltre: 38, inPiu: 2, fine: 3.5, caschi: [1, 2], ms: 2 },
  alta: { quanti: 4, tieni: 6, entra: 18, oltre: 55, inPiu: 3, fine: 5, caschi: [1, 2], ms: 2 },
  ultra: { quanti: 9, tieni: 14, entra: 40, oltre: 85, inPiu: 4, fine: 14, caschi: [0, 1], ms: 4, medie: true },
}
const N = 83, LIV = 215 * 4, AVANTI = 0.03, CARNAGIONE = [0xcf9e85, 0xc79379, 0xc08c70, 0xd2a48d, 0xa87454, 0x8a5d42, 0xc8967d, 0x63402e]
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q_ = () => new THREE.Quaternion(), Y = V(0, 1, 0), MEZZO = Q_().setFromAxisAngle(Y, Math.PI), M4 = new THREE.Matrix4(), UNO = V(1, 1, 1), respiro = () => new Promise((r) => setTimeout(r, 0))

// ───────── Le mosse come numeri
const QUATERNI = [33, 37, 41, 51, 55, 79]
function punti(mossa, prima, k) {
  const J = F.giunti(mossa), o = new Float32Array(N), v = (i, q) => { o[i] = q.x * k; o[i + 1] = q.y * k; o[i + 2] = q.z * k }, d = (i, q) => { o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z }, r = (i, q) => { o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z; o[i + 3] = q.w }
  v(0, J.anca); d(3, J.su); d(6, J.fr); d(71, J.assB); r(41, J.qTesta)
  if (J.spalla) { officina.conPaio(J); const q = J.spalla.q; J.sci = [-1, 1].map((s) => ({ p: J.spalla.p.clone().add(V(s * .004, 0, 0).applyQuaternion(q)), q: q.clone().multiply(Q_().setFromAxisAngle(V(0, 0, 1), -s * Math.PI / 2)) })) } // il paio in spalla, soletta contro soletta
  const S = J.sci ?? J.piedi.map((f) => ({ p: f.p.clone().add(V(0, -F.SUOLA, 0).applyQuaternion(f.q)), q: f.q })), B = J.bastoni ?? []
  for (let i = 0; i < 2; i++) {
    v(9 + i * 3, J.mani[i]); v(15 + i * 3, J.gomiti[i]); v(21 + i * 3, J.ginocchia[i]); v(27 + i * 3, J.piedi[i].p); r(33 + i * 4, J.piedi[i].q); v(45 + i * 3, S[i].p); r(51 + i * 4, S[i].q)
    const b = B[i]; v(59 + i * 3, b?.p ?? J.mani[i]); d(65 + i * 3, b ? b.d.clone().normalize() : V(0, -1, 0)); o[74 + i] = b && b.p.distanceTo(J.mani[i]) < 0.12 ? 1 : 0
  }
  if (J.tavola?.sotto) { v(76, J.tavola.p); r(79, J.tavola.q) } else if (J.tavola) { // la tavola guarda sempre le punte dei piedi col proprio asse +x
    const T = J.tavola.q.clone(), punte = V(0, 0, 1).applyQuaternion(J.piedi[0].q).add(V(0, 0, 1).applyQuaternion(J.piedi[1].q)); if (punte.dot(V(1, 0, 0).applyQuaternion(T)) < 0) T.multiply(MEZZO); v(76, J.tavola.p); r(79, T)
  } else {
    // Con gli sci le prime due celle della tavola sono libere. Una rotazione
    // indipendente segnala lo sgancio di cadutaSci. Il solo rialzo della
    // soletta per non bucare la neve non è uno sgancio.
    for (let i = 0; i < 2; i++) o[76 + i] = J.piedi[i].q.angleTo(S[i].q) > .00001 ? 1 : 0
    o[82] = 1
  }
  if (prima) for (const i of QUATERNI) { let s = 0; for (let j = 0; j < 4; j++) s += o[i + j] * prima[i + j]; if (s < 0) for (let j = 0; j < 4; j++) o[i + j] *= -1 }
  return o
}
const MOSSE = new Map()
/** Le mosse di chi scia o di chi è fermo, con gli sci o la tavola; k rimpicciolisce i bambini, come fa folla.js. */
const CINGHIE = new Map(), maniAllaCinghia = (k) => { let f = CINGHIE.get(k); if (!f) { const L = F.mosse(true, true); CINGHIE.set(k, f = accompagnaMani(F.giunti(L[FERMO.seduto]), F.giunti(L[FERMO.allaccia]), k)) } return f } // chi si allaccia la tavola da seduto
function mosse(tavola, ferma, k) { const c = `${+tavola}${+ferma}${k}`; let L = MOSSE.get(c); if (!L) { L = []; for (const m of F.mosse(tavola, ferma)) L.push(punti(m, L[0], k)); MOSSE.set(c, L) } return L }

/** Chi è a terra o aiuta, senza sci: figure-soccorso.js. */
function senzaSci(k, C) { const c = 's' + k + !!C.tavola; let L = MOSSE.get(c); if (!L) { L = []; for (const m of mosseSoccorso(C)) L.push(punti(m, L[0], k)); MOSSE.set(c, L) } return L }
/** In coda e seduti sulla seggiola: le pose di folla.js, sugli stessi corpi. */
const FILE_ = new Map()
export function filaDi(n, k) { let L = n.mosse_; if (L) return L; L = []; for (const p of n.pose) { let m = FILE_.get(p); if (!m) FILE_.set(p, m = {}); m = m[k] ??= punti(p, null, k); if (L.length) for (const i of QUATERNI) { let s = 0; for (let j = 0; j < 4; j++) s += m[i + j] * L[0][i + j]; if (s < 0) { m = m.slice(); for (let j = 0; j < 4; j++) m[i + j] *= -1 } } L.push(m) } return n.mosse_ = L }
/** Le mosse di chi ha paura o cade, sugli stessi corpi. */
function paura(tavola, k) { const c = `p${+tavola}${k}`; let L = MOSSE.get(c); if (!L) { L = []; for (const m of tavola ? mosseSpaventoTavola() : mosseSpavento()) L.push(punti(m, L[0], k)); MOSSE.set(c, L) } return L }

// ───────── L'attrezzatura: gli stessi sci, bastoni e tavole di chi gioca (attrezzi-gente.js), ognuno col suo disegno; due copie per persona, una chiamata
const ASTE = new Map(), asta = (id, l) => { const k = `${id}${l}`; if (!ASTE.has(k)) ASTE.set(k, geometriaBastone(id, l, null, true)); return ASTE.get(k) }
/** Quelli che la persona ha già ai piedi da lontano: [forma fine, forma leggera, forma di mezzo] di sci (o tavola) e bastoni.
 *  La fine ha viti, giunte e raccordi tondi: serve a un passo. Oltre A_UN_PASSO metri quella di mezzo ha gli stessi pezzi con meno facce. */
const A_UN_PASSO = 4.5, formaAttrezzo = (m, dist, fine) => { const f = m.userData.forme; return dist >= fine * 1.2 ? f[1] : !f[2] || dist < A_UN_PASSO * (m.geometry === f[0] ? 1.06 : 0.94) ? f[0] : f[2] }
function modello(i, C) { const A = sceltaGente(i * 5 + 2, C.bimbo); return C.tavola ? A.tavola : A.sci }
function attrezzi(i, C) { const id = modello(i, C); return { perso: C.tavola ? null : () => geometriaPersa(id, 'calzato'), assi: ['vicino', 'medio', 'calzato'].map((l) => geometriaPista(id, l)), aste: C.tavola ? null : [0, 2, 1].map((l) => asta(id, l)), lacci: C.tavola ? null : [0, 1, 1].map((l) => laccioGente(l, SCI[id]?.c1 ?? 0xd9dde2)) } }

// ───────── Come si veste
const hex = (P, parte, k = 0) => F.tinta(P, F.PARTE[parte] * 64 + k).getHex(), css = (n) => `#${n.toString(16).padStart(6, '0')}`
/** Sullo sci il puntale deve prendere anche la suola più corta. Si adatta
 * soltanto la lunghezza, seguendo l'asse del piede. Il raccordo termina sotto
 * il gambale, così restano al loro posto anche ganci, fibbie e pantaloni. */
export function scarponiPista(forma, scala, k, tavola) {
  const capo = { n: 'scarponi', posto: K.POSTO.scarponi, disegno: K.DISEGNO.scarpone }
  if (tavola) return { ...capo, n: 'morbidi', foggia: calzataMorbida(forma, scala, k < 1, K.deforma) }
  const taglia = scala / k, fattore = THREE.MathUtils.clamp(taglia, .96, 1.01) / taglia - 1
  if (fattore === 0) return capo
  const si = Math.sin(PIEDE.gira), co = Math.cos(PIEDE.gira)
  capo.foggia = (p) => {
    K.deforma(p, forma)
    if (p[1] >= .12) return
    const l = p[0] < 0 ? -1 : 1, w = (l * p[0] - PIEDE.x) * si + (p[2] - PIEDE.z) * co
    const d = w * fattore * (1 - THREE.MathUtils.smoothstep(p[1], .026, .12))
    p[0] += l * si * d; p[2] += co * d
  }
  return capo
}

// In pista è la piastra che prende la misura del piede. Per le divise
// con attrezzi fissi resta disponibile la regolazione della suola.
export function calzaturaPista(forma, scala, k, tavola) {
  return scarponiPista(forma, scala, tavola ? k : scala, tavola)
}

/** Aderente, dritto o largo: chi va in tavola porta la gamba larga, i bambini sempre un po' abbondante, gli altri come capita. */
const tagliaGamba = (i, C) => { const x = Math.sin(i * 53.17 + 2.9) * 43758.5453, d = x - Math.floor(x); return C.tavola ? .5 + .5 * d : C.bimbo ? .1 + .4 * d : C.donna ? -.9 + 1.1 * d : -.6 + 1.2 * d }
function abito(n, P, C) {
  const s = vesti(C.bimbo ? (n.i % 2 ? 'bambina' : 'bambino') : C.donna ? 'sciatrice' : 'sciatore', n.i * 7 + 3, { cappello: true, casco: true, anni: ANNI_PISTA }), S = K.POSTO, D = K.DISEGNO, chioma = chiomaPista(C, n.i, s.chioma), piuma = C.piuma, gamba = tagliaGamba(n.i, C)
  s.scala *= C.bimbo ? 1 : 0.96
  s.capi = [...s.capi.filter((c) => c.n.startsWith('testa') || c.n === 'sopracciglia' || BARBE.includes(c.n)), { n: piuma ? 'piumino' : 'giacca', posto: S.sopra, disegno: piuma ? D.trapunta : D.liscio }, { n: 'calzoni', posto: S.gambe, disegno: D.liscio, stringi: [0.82, 0.87, -0.026], cima: 0.95, gamba }, { n: 'guanti', posto: S.guanti, disegno: D.liscio }, calzaturaPista(s.forma, s.scala, C.bimbo ? .73 : 1, C.tavola)]
  if (C.bimbo && !C.berretto) for (const c of s.capi) if (c.n.startsWith('testa')) c.lana = 'casco' // il cranio dei bambini arriva a filo del guscio: rientra come sotto un berretto, se no in cima usciva di 2-4 mm (visi-cuce.js)
  s.capi.push({ n: chioma ?? 'sottoCasco', posto: S.capelli, disegno: D.ciocche, testa: s.capi.some((c) => c.n === 'testa_maestro') ? 'maestro' : 'tu', seme: n.i % 6, ...(chioma && { ...s.pettine, ...(DONNE_PRIMA && C.bimbo && n.i % 2 && { prima: 2 }), seme: n.i % 6, lana: C.berretto ? 'berretto' : 'casco' }), ...(chioma === 'coda' && { cala: 1 }) }) // sotto il casco escono comunque la nuca e le basette
  if (C.bimbo && !C.berretto && C.maschera === 'giu') { s.sottoMaschera = s.capi.filter((c) => c.n === 'sopracciglia'); s.capi = s.capi.filter((c) => c.n !== 'sopracciglia') } // la testa di un bambino riempie la maschera: i peli delle sopracciglia bucavano la lente. Tornano se perde il casco (capo-scoperto.js)
  if (C.bimbo) s.chioma = chioma ?? s.chioma
  if (!C.zaino && !C.capelli && !(C.bimbo && chioma) && n.i % 3 !== 1) s.capi.push({ n: 'cappuccio', posto: S.cappuccio, disegno: piuma ? D.trapunta : D.liscio })
  const R = scegliRifiniture(n.i, { piuma, zaino: C.zaino, bimbo: C.bimbo, tavola: C.tavola }), sotto = { stringi: [0.82, 0.87, -0.026], cima: 0.95, gamba }
  for (const g of R.busto) s.capi.push({ n: g, come: piuma ? 'piumino' : 'giacca', posto: S.sopra, disegno: piuma ? D.trapunta : D.liscio })
  for (const g of R.gambe) s.capi.push({ n: g, come: 'calzoni', posto: S.gambe, disegno: D.liscio, ...sotto })
  const t = (p, l, r) => l.forEach((h, k) => s.tinte.push([p + k, h, r])), A = hex(P, 'busto', 4), B = hex(P, 'busto', 10), c = hex(P, 'busto', 8), g = hex(P, 'gamba', 4), q = hex(P, 'guanto'), z = hex(P, 'scarpa', C.tavola ? 5 : 0), pelo = hex(P, 'capelli')
  t(S.sopra, [A, B, c, c], 0.62); t(S.cappuccio, [A, B, B], 0.66); t(S.gambe, [g, g, hex(P, 'gamba', 3), g], 0.7); t(S.guanti, [q, hex(P, 'guanto', 1), q], 0.7); t(S.scarponi, C.tavola ? [5, 7, 8, 9, 6].map(k => hex(P, 'scarpa', k)) : [z, 0x17191d, hex(P, 'busto', 4), 0x121315], C.tavola ? 0.72 : 0.38); { const [a, b, m] = DONNE_PRIMA && (C.donna || C.bimbo && n.i % 2) ? [pelo, pelo, pelo] : tinteChioma(dado(n.i * 61 + 29), pelo, { donna: !!C.donna, vecchio: false, bimbo: !!C.bimbo }); t(S.capelli, [a, pelo, b, m, pelo], 0.5) } t(S.barba, [pelo, pelo, pelo, pelo, pelo], 0.7)
  coloriPista(s, P, S)
  s.tinte.push([S.pelle, CARNAGIONE[Math.max(0, F.PELLI.indexOf(P.pelle))], 0.7]); return s
}
/** Casco (o berretto) e occhiali, girati come vuole l'osso della testa. */
/** Quello che ha in testa la persona n, e la sua tavola, detto a parole: { casco: { tipo, colori }, occhiali: { tipo, colori, dove }, tavola }. Per chi glielo porta via (refurtiva.js). */
export function capoGente(n) { const C = n.stoffa ?? F.corporatura(n.i, n.taglia), P = n.panni ?? panniPista(n.i, n.taglia); return { ...inTesta(P, C), tavola: modello(n.i, { ...C, tavola: true }) } }
function inTesta(P, C) {
  const base = css(hex(P, 'casco')), riga = css(hex(P, 'casco', 1)), l = new THREE.Color(P.lente), lente = { colori: [P.lente, css(l.clone().lerp(new THREE.Color('#ffd98a'), 0.4).getHex()), css(l.clone().lerp(new THREE.Color('#9fe0ff'), 0.5).getHex())] }, col = { fascia: css(hex(P, 'maschera', 3)), scritta: '#f4f6f8', filo: riga, lente }, dove = C.maschera === 'su' ? 'casco' : 'occhi'
  if (C.berretto) return { occhiali: C.maschera === 'su' ? { tipo: C.occhiali, colori: col, dove } : { tipo: 'sportivi', colori: { telaio: '#15171a' }, nudo: true } }
  return { casco: { tipo: C.casco, colori: { base, riga, terzo: css(hex(P, 'casco', 3)), mento: [0, -0.148, -0.058], seme: P.corpo * 7 + P.posa, ...(C.casco === 'visiera' && { lente }) } }, occhiali: C.casco === 'visiera' ? null : { tipo: C.occhiali, colori: col, dove } }
}
function testa(P, C, fine, spec, capo) {
  const G = new THREE.Group(), { casco: c, occhiali: o } = inTesta(P, C), misura = taglia(capo[1], C.bimbo)
  if (C.berretto) { const tipo = C.berretto === 'pompon' ? (P.posa % 2 ? 'trecce' : 'pompon') : P.posa % 2 ? 'morbido' : 'marinaio', B = cappello(tipo, { base: css(hex(P, 'berretto')), secondo: css(hex(P, 'berretto', 1)), terzo: css(hex(P, 'berretto', 2)), seme: P.posa + 1 }, fine), M = occhiali(o.tipo, o.colori, fine, o.nudo ? { casco: null } : { lana: lana(tipo, P.posa + 1), dove: 'casco', misura }); G.add(premi(B, M), M) } else { G.add(casco(c.tipo, c.colori, fine)); if (o) G.add(occhiali(o.tipo, o.colori, fine, { casco: c.tipo, dove: o.dove, misura })) }
  calzaGente(G, spec, capo)
  G.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.condivisa = true } }); return G
}
/** Una persona di pista da sola, per le prove in studio: il vestito e quello che ha in testa. */
export function figuraPista(i, C) { const P = panniPista(i), spec = abito({ i }, P, C); return { C, spec, testa: (capo) => testa(P, C, 0, spec, capo) } }
/** Una persona di pista da sola, per le prove dei visi (prove/visi-studio.html): il guardaroba e quello che ha in testa. */
export function unoDiPista(i, C) { const P = panniPista(i), spec = abito({ i }, P, C), capo = misuraCapo(spec.forma), T = testa(P, C, 0, spec, capo); T.scale.setScalar(capo[1] * spec.scala); if (C.berretto) { const t = calzaLana(spec.forma, K, capo[0]), k = capo[1]; for (const h of T.children) if (!h.userData.impronta?.punto) { h.scale.set(t.x / k, t.y / k, t.z / k); h.position.z = -t.dz / k } } return { spec, T, capo } }
/** I calzoni delle feste hanno il cavallo a mezza coscia: per sciare sale di una spanna, e le gambe si vedono. */
function cavallo(g) {
  const p = g.attributes.position, chi = g.attributes.chi, S = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u) }
  for (let i = 0; i < p.count; i++) { const z = chi.array[i * 4]; if (z < K.POSTO.gambe || z >= K.POSTO.scarponi) continue; const x = p.getX(i), y = p.getY(i), h = K.RIPOSO[K.INDICE.L_Thigh][1] / 0.93; if (y > 0.44 * h && y < 0.82 * h) p.setY(i, y + 0.19 * h * Math.exp(-((x / 0.062) ** 2)) * S(0.44, 0.56, y / h) * (1 - S(0.62, 0.82, y / h))) }
}
/** Lo scollo, spicchio per spicchio: il punto più alto della giacca da quella parte. I punti buoni sono poche centinaia su settantamila: si scelgono una volta sola. */
export function scollo(P, chi, nu) {
  const S = K.POSTO, p = P.array, q = chi.array, buoni = [], rim = []
  for (let i = 0; i < P.count; i++) { const c = q[i * 4], y = p[i * 3 + 1]; if (c < S.sopra || c >= S.sotto || y < 1.3 || Math.abs(p[i * 3]) > 0.13) continue; buoni.push(i, y, Math.atan2(p[i * 3], p[i * 3 + 2] - 0.012)) }
  for (let j = 0; j < nu; j++) {
    const a0 = j / nu * 2 * Math.PI; let m = -1, alto = -1
    for (let k = 0; k < buoni.length; k += 3) { const y = buoni[k + 1]; if (y <= alto) continue; const g = buoni[k + 2] - a0, d = Math.abs(Math.atan2(Math.sin(g), Math.cos(g))); if (d < 0.32 && y - d * 0.03 > alto) { alto = y - d * 0.03; m = buoni[k] } } rim.push(m)
  }
  return rim
}
/** Il colletto chiuso fin sotto il mento: nasce dallo scollo della giacca (stessa stoffa e stesso colore) e segue schiena, collo e testa. */
const ORLO = [[0, -0.003], [0.3, 0.004], [0.75, 0.005], [0.97, 0.002], [1, -0.003], [0.9, -0.007], [0.45, -0.009]]
export function colletto(g, forma, L) {
  const bi = forma.bambino || 0 /* sul collo sottile dei piccoli il colletto si stringe */, A = g.attributes, P = A.position, chi = A.chi, nu = L ? 16 : 32, nr = ORLO.length, I = K.INDICE, da = P.count, su_ = (v) => { K.deforma(v, forma); return v }, rim = scollo(P, chi, nu)
  if (rim.includes(-1)) return g; const nv = nu * nr, G = new THREE.BufferGeometry(), D = {}
  for (const [n, a] of Object.entries(A)) { const v = new a.array.constructor((da + nv) * a.itemSize); v.set(a.array); D[n] = v; G.setAttribute(n, new THREE.BufferAttribute(v, a.itemSize, a.normalized)) }
  const f = D.position, base = new Float32Array(nu * 3), cima = []; for (let j = 0; j < nu; j++) for (const n of [-1, 0, 1]) for (let c = 0; c < 3; c++) base[j * 3 + c] += P.getComponent(rim[(j + n + nu) % nu], c) / 3 // un filo più dolce dei vertici
  for (let j = 0; j < nu; j++) { const a = j / nu * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), d = (1 + c) / 2; cima.push(su_([s * (0.082 - 0.010 * bi), 1.612 - 0.03 * d ** 1.5, 0.016 + c * (c > 0 ? 0.128 : 0.097 - 0.014 * bi)])) }
  for (let r = 0; r < nr; r++) for (let j = 0; j < nu; j++) {
    const o = da + r * nu + j, [t, e] = ORLO[r], a = j / nu * 2 * Math.PI, q = cima[j], i = rim[j], piega = L ? 0 : 0.0012 * Math.sin(a * 9 + t * 5) * Math.sin(t * Math.PI)
    f[o * 3] = base[j * 3] + (q[0] - base[j * 3]) * t + Math.sin(a) * (e + piega); f[o * 3 + 1] = base[j * 3 + 1] - 0.008 + (q[1] - base[j * 3 + 1] + 0.008) * t; f[o * 3 + 2] = base[j * 3 + 2] + (q[2] - base[j * 3 + 2]) * t + Math.cos(a) * (e + piega)
    for (const n of ['chi', 'uvp']) { const k = A[n].itemSize; for (let c = 0; c < k; c++) D[n][o * k + c] = A[n].array[i * k + c] } D.ossa4.set([I.Spine2, I.Neck, I.Head, 0], o * 4); D.pesi4.set(t < 0.2 ? [235, 20, 0, 0] : [255 - Math.round(125 * t) - Math.round(35 * t), Math.round(125 * t), Math.round(35 * t), 0], o * 4)
  }
  // Il corpo arriva con più elenchi di triangoli in fila, il pieno e quelli corti per chi è lontano (ordine-triangoli.js): il colletto va in coda a ognuno. Con un elenco solo si disegnavano tutti insieme, uno sopra l'altro.
  const vecchie = fasceDi(g) ?? [[0, g.index.count, 0]], giro = (nr - 1) * nu * 6, orlo = new Uint32Array(giro); let k = 0; const N = new Float32Array(nv * 3), v = (o) => a.set(f[o * 3], f[o * 3 + 1], f[o * 3 + 2])
  for (let r = 0; r + 1 < nr; r++) for (let j = 0; j < nu; j++) {
    const p = da + r * nu + j, q = da + r * nu + (j + 1) % nu, p1 = p + nu, q1 = q + nu; orlo.set([p, q, p1, q, q1, p1], k); k += 6; t.copy(v(p)); b.copy(v(q)).sub(t); c.copy(v(p1)).sub(t); b.cross(c); for (const o of [p, q, p1, q1]) { N[(o - da) * 3] += b.x; N[(o - da) * 3 + 1] += b.y; N[(o - da) * 3 + 2] += b.z }
  }
  for (let i = 0; i < nv; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; for (let c = 0; c < 3; c++) D.normal[(da + i) * 4 + c] = Math.round(N[i * 3 + c] / l * 127) }
  primoDavanti(orlo, D.chi); const idx = new (da + nv > 65535 ? Uint32Array : Uint16Array)(vecchie.reduce((n, f) => n + f[1] + giro, 0)), fasce = []; let qui = 0
  for (const [inizio, n, mm] of vecchie) { idx.set(g.index.array.subarray(inizio, inizio + n), qui); idx.set(orlo, qui + n); fasce.push([qui, n + giro, mm]); qui += n + giro }
  G.setIndex(new THREE.BufferAttribute(idx, 1)); g.dispose(); return conFasce(G, fasce)
}
/** Lo zaino di folla.js con le forme vere di zaini.js: stessi colori, cucito sulla giacca di chi lo porta (zaino-gente.js). */
const coloriZaino = (P) => { const z = F.ZAINI[(P.posa * 5 + P.corpo * 3 + P.fantasia) % F.ZAINI.length]; return { base: z[0], secondo: z[1], nastri: '#14181d', vivo: z[2], scritta: '#f4f6f8' } }
function zaino(P, C, fine, addosso) { const colori = coloriZaino(P); return addosso ? suMisura(schiena(), C.zaino, colori, fine, addosso) : zainoFermo(schiena(), C.zaino, colori, fine) }
// ───────── I corpi
const su = V(), fr = V(), sx = V(), ab = V(), a = V(), b = V(), c = V(), t = V(), qT = Q_(), qB = Q_(), qP = Q_(), q = Q_(), q2 = Q_(), base = (o, x, y, z) => o.setFromRotationMatrix(M4.makeBasis(x, y, z))
const SPL = Q_().setFromAxisAngle(Y, -PIEDE.gira), SPR = Q_().setFromAxisAngle(Y, PIEDE.gira)
const APERTURA = [-1, 1].map(s => Q_().setFromAxisAngle(Y, angoloPiede(s)))

/** Appoggia la suola dopo la fusione delle mosse. Interpolare i piedi a parte
 * farebbe percorrere ai talloni la corda invece dell'arco descritto dalla tavola.
 * I due attacchi restano a ±27 cm anche sulla tavola corta, la quota della piastra resta riferita alla posa. */
function appoggi(o, n) {
  const { X, P, cav, qp, k } = o
  const quota = n.aPiedi ? 0 : o.quotaSuola ??= pianoSuola(modello(n.i, o.C))
  const h = P.L.caviglia * P.scala + quota * (o.tavola ? 1 : k)
  if (o.tavola) q.fromArray(X, 79).normalize()
  for (let i = 0; i < 2; i++) {
    const p = cav[i], r = qp[i]
    if (n.forma === 'fila' && (o.tavola || n.aPiedi)) { // un piede solo nell'attacco, l'altro è libero
      r.fromArray(X, 33 + i * 4).normalize(); p.set(0, h - F.SUOLA * k, 0).applyQuaternion(r).add(b.fromArray(X, 27 + i * 3))
    } else if (n.forma === 'soccorso' || o.scioglie > 0) {
      // Gli sci della figura di soccorso sono nascosti sotto la neve.
      // Le coordinate delle scarpe hanno già attraversato la dissolvenza.
      const e = o.scioglie || 0, da = e*e*(3-2*e), aTerra = n.forma === 'soccorso' ? 1-da : da
      r.fromArray(X, 33 + i*4).normalize()
      p.set(0, h + ((.045-quota)*aTerra - F.SUOLA)*k, 0).applyQuaternion(r).add(b.fromArray(X, 27 + i*3))
    } else if (o.tavola) {
      // Con le punte verso +x la sinistra è sempre a -z, anche in switch.
      r.copy(q).multiply(APERTURA[i])
      p.set(0, 0, (i ? 1 : -1) * PIEDI_TAVOLA).applyQuaternion(q).add(b.fromArray(X, 76))
      p.add(b.set(0, h, -AVANTI * P.scala).applyQuaternion(r))
    } else {
      r.fromArray(X, 51 + i * 4).normalize()
      p.set(0, h, 0).applyQuaternion(r).add(b.fromArray(X, 45 + i * 3))
      if (n.giu && X[76 + i] > 0) {
        // Si libera soltanto lo scarpone dello sci che sta volando via.
        r.fromArray(X, 33 + i * 4).normalize()
        b.set(0, h - F.SUOLA * k, 0).applyQuaternion(r).add(c.fromArray(X, 27 + i * 3))
        p.lerp(b, X[76 + i])
      }
    }
    p.divideScalar(P.scala)
  }
}
/** Fissa come sta un osso nel mondo della persona; i figli si rifanno con avanti(). */
const fissa = (P, i, w) => { const p = K.PADRE[i], R = P.R; if (p >= 0) q2.set(-R[p * 4], -R[p * 4 + 1], -R[p * 4 + 2], R[p * 4 + 3]).multiply(w); else q2.copy(w); q2.toArray(P.q, i * 4); w.toArray(R, i * 4) }

/** Chi è stato colpito, da un urto o da altro, finché non torna a sciare: il corpo vero gli serve anche da lontano, per cadere e tenersi dove fa male. */
const preso = (n) => !!(n.azione && (n.azione.terra || n.azione.urto || n.azione.fer))


/** La maglia si disegna davvero in questo fotogramma? Si chiede ogni volta: chi viene colpito fa arrivare le stoffe fini, e finché la scheda non le ha prese il corpo mancava per un decimo di secondo (casco e zaino per aria). Se manca la maglia fine resta la media; se manca anche quella resta la figura leggera. */
const subito = (m) => { m.userData.disegnabile = false; return disegnabile(m) }
/** Chi va a terra cambia materiale, e cambiandolo a metà fotogramma il corpo saltava un disegno: restavano casco, bastoni e sci. Tiene quello di prima finché la scheda non ha pronto l'altro. */
export function stendi(o, giu) { if (!giu) o.steso = false; sdraia(o, giu); if (giu && !o.steso && !(o.steso = o.maglie.every((m) => !m || subito(m)))) sdraia(o, false) }
export class CorpiPista {
  /** persone: () => la folla delle feste (src/persone.js), per dividere con lei le righe delle ossa e i materiali; senza, se li fa da solo. */
  constructor({ persone = () => null, livello = livelloDi() } = {}) { this.persone = persone; this.Q = {}; this.qualita(livello); qualita.suCambio(() => this.qualita(livelloDi())); this.pronti = new Map(); this.usati = 0; this.lavoro = null; this.attesa = null; this.vicino = 1e9; this.guasti = 0 }
  qualita(l) { Object.assign(this.Q, typeof l === 'object' ? l : QUALITA_PISTA[l] ?? QUALITA_PISTA.alta) }
  get fonte() { return this.persone() ?? (this.mia ??= { righe: [...Array(K.PESO.posti).keys()].reverse(), mat: K.materiale(), gruppi: [] }) }

  /** All'arrivo nel mondo, mentre si carica: attrezzi, tavola e zaini si cuciono qui, così dopo non c'è nessuno scatto. gente: [[numero, corporatura]]. */
  async scalda(gente) {
    if (!this.Q.quanti) return; await K.caricaCorpi(); await K.caricaTrame(); await materiaGente().userData.pronta
    for (const [i, C] of gente) { if (this.chiuso) return; attrezzi(i, C); await respiro(); if (C.zaino) for (const f of this.Q.caschi) { zaino(F.vestito(i * 5 + 2), C, f); await respiro() } }
    for (const [i, C] of gente) { let t0 = performance.now(); for (const c of abito({ i }, F.vestito(i * 5 + 2), C).capi) if (TAGLI[c.n]) for (const _ of taglioPiano(c.n, 1, c.testa, c.seme)) if (performance.now() - t0 > this.ritmo) { await respiro(); if (this.chiuso) return; t0 = performance.now() } } // barbe e capelli di media distanza: già pettinati quando servono
  }

  /** A ogni quadro, per ogni sciatore vivo, dopo che si è mosso. C: la sua corporatura in folla.js. */
  veste(n, C, dist, dt) { n.stoffa = C; if (this.medie) dist = this.medie.apparente(n, dist); if (this.strada) dist = this.strada(n, dist) // chi sta davanti a un mezzo che corre si prepara prima: src/investire.js
    const o = n.corpoVero, Q = this.Q, male = preso(n), entra = male ? Q.oltre : Q.entra
    if (n.ossuto || (n.azione && !o && !male && !this.veste1(n, dist))) { if (o) this.svesti(n); return }
    if (!o) {
      const p = this.pronti.get(n); if (!p) { const u = this.urgenza(n, dist, male); if (u < this.vicino) { this.vicino = u; this.attesa = n } return }
      if (dist > entra || this.usati >= Q.quanti + (male ? Q.inPiu : 0)) return
      if (!disegnabile(p.g)) return // la figura leggera resta finché il corpo vero non è pronto anche sulla scheda grafica
      const m = n.media; if (m && m.mix < 1 && !male && !n.azione && n.g.visible) return // la media sta ancora prendendo il posto della leggera: un cambio per volta
      if (m && m.cop && m.dentro && m.pari < 1 && !male && !n.azione && n.g.visible) { m.chiama = true; return }
      p.passo = p.peso = p.stile = null; p.daMedia = m?.mix >= 1; if (p.daMedia) { passaStato(m, p); if (m.quando >= 0) p.recupera = Math.min(.3, this.medie.ora + dt - m.quando) }
      n.corpoVero = p; p.mix = 0; p.esce = false; this.usati++; n.corpo.add(p.g); this.anima(n, p, dist, 0); if (n.azione?.fer && !p.carne.scritta) { p.g.updateWorldMatrix(true, false); this.eredita?.(n, p) } return // già ferito da lontano: le macchie passano sul corpo nuovo
    }
    const esce = esceDiPista(dist, entra); if (esce && !o.esce && o.mix >= 1 && n.media) o.daMedia = true // esce verso la media, anche se era entrato dalla leggera
    o.esce = esce; this.anima(n, o, dist, dt)
  }
  /** Chi si cuce prima (il numero più basso): chi è a terra, poi quello contro cui si sta andando, poi il più vicino. */
  urgenza(n, dist, male) {
    const Q = this.Q, d = this.d; if (male) return dist < Q.oltre && this.usati < Q.quanti + Q.inPiu ? dist - 1e3 : 1e9
    if (d?.v > 4 && dist < Q.entra + d.v * 1.5) { const x = n.x - d.x, z = n.z - d.z, s = Math.sin(d.rotta), c = -Math.cos(d.rotta); if (x * s + z * c > 0 && Math.abs(x * c - z * s) < 2.5) return dist - 500 }
    return dist > Q.entra || this.usati >= Q.quanti ? 1e9 : dist
  }
  /** Uno a cui sta succedendo qualcosa: ha già il suo corpo, o ce l'ha pronto? Allora lo tiene, e non cambia persona a metà caduta. */
  veste1(n, dist) { return !!n.corpoVero || (!n.ossuto && this.pronti.has(n) && dist <= (preso(n) ? this.Q.oltre : this.Q.entra) && this.usati < this.Q.quanti + (preso(n) ? this.Q.inPiu : 0)) }
  anima(n, o, dist, dt) {
    const cambio = cambioInPista(n)
    o.mix = Math.min(1, Math.max(0, o.mix + (o.esce ? -dt : dt) * (cambio ? 3 : 5))); if (o.esce && !o.mix) return this.svesti(n)
    const Q = this.Q, L = o.maglie[0] && dist < this.daVicino(o) * (o.L ? 0.9 : 1.1) && subito(o.maglie[0]) ? 0 : 1, nudo = !subito(o.maglie[L]), D = K.datiOssa, k = o.riga * K.RIGA + LIV, cose = !nudo && (cambio ? o.mix >= fineDissolvenza : o.mix > 0.5)
    const copertura = nudo ? 0 : cambio ? Math.min(1,o.mix/fineDissolvenza) : o.mix
    o.L = L; o.visto = this.giro; o.g.visible = true; D[k] = L; D[k + 1] = -5; D[k + 2] = copertura; D[k + 3] = 1; if (o.maglie[0]) o.maglie[0].visible = !L; o.maglie[1].visible = !!L; if (!L) { const punti = this.persone?.()?.punti; if (punti) fascia(o.maglie[0].geometry, punti / Math.max(.3, dist - .6)) } n.maglie[0].parent.visible = copertura < 1 && !o.daMedia; o.copre = copertura; o.cose = cose
    for (const m of o.ferri) { m.visible = cose; m.geometry = formaAttrezzo(m, dist, Q.fine) } o.teste[0].visible = cose && dist < Q.fine * 1.2; o.teste[1].visible = cose && !o.teste[0].visible; if (o.zaini) { const v = cose && dist < Q.fine * 1.2; o.zaini[1].visible = cose && !v; if (o.zaini[0] !== o.zaini[1]) o.zaini[0].visible = v; else o.zaini[0].visible = cose }
    const ombra = n.ombra !== false; if (o.ombra !== ombra) { o.ombra = ombra; for (const m of o.maglie) if (m) m.castShadow = ombra }
    NeveA.passo(o, n, dist, dt, this.persone?.()?.mondo); o.dt = o.recupera || dt; o.recupera = 0; const mix = o.mix; if (o.daMedia) o.mix = 1 /* la posa non riparte dalla leggera */; this.posa(o, n.maglie[0].morphTargetInfluences, n.forma === 'fila' ? filaDi(n, o.k) : n.forma === 'soccorso' ? senzaSci(o.k, o.C) : n.forma === 'paura' ? paura(n.tavola, o.k) : mosse(n.tavola, n.forma === 'ferma', o.k), n); o.mix = mix; const perso = n.azione?.perso; if (perso?.casco === 'vuole') this.salta?.(n, o, o.teste[0].visible ? 0 : 1); this.viso?.(n, o); if (perso?.casco === 'via') for (const T of o.teste) T.visible = false; capoScoperto(o, perso?.casco === 'via', o.maglie[0]?.visible ? 0 : 1)
    if (dist < 24 && !n.azione?.monco && !n.azione?.aperto) { const q = o.primoPiano ??= { chi: o, spec: o.spec, posa: o.P, riga: o.riga, maglia: null, dist: 0 }; q.maglia = o.maglie[L] ?? o.maglie[1 - L]; q.maglie = o.maglie; q.qui = o.mix >= 1; q.dist = dist; propone(q) } // il viso da vicino: src/visi-vicini.js
  }
  /** Fin dove si vede la maglia più fine. Chi è ferito a fondo la porta anche col livello leggero, e da un po' più lontano: è lì che si guarda. */
  daVicino(o) { const a = o.n.azione; return a?.monco || a?.aperto ? Math.max(4.5, this.Q.fine * 1.6) : this.Q.fine }
  svesti(n) { const o = n.corpoVero; if (!o) return; o.g.visible = false; o.g.removeFromParent(); n.corpoVero = null; this.usati--; n.maglie[0].parent.visible = !(o.daMedia && n.media && !n.ossuto); if (o.daMedia && n.media) passaStato(o, n.media); o.daMedia = false }

  /** Una scheda che non torna più: via il corpo, la figura media e quel che era pronto. */
  lascia(n) { if (n.corpoVero) this.svesti(n); this.medie?.togli(n); const o = this.pronti.get(n); if (o) this.butta(o); if (this.attesa === n) this.attesa = null }

  /** Il secondo livello, da qualche metro a oltre cento: una maglia sola per tutti (gente-media.js). Si chiama a ogni quadro, quando si sono mossi tutti. */
  conMedie(scena, lista, dt) {
    if (!this.Q.medie || this.chiuso) { if (this.medie) { this.medie.chiudi(); this.medie = null } return }
    (this.medie ??= new GenteMedia(this, FORBICI, scena)).passo(lista, dt)
  }

  /** A fine giro: si cuce un pezzetto del corpo che serve di più, e si buttano quelli che non servono da un po'. */
  fine() {
    this.giro = (this.giro ?? 0) + 1; const Q = this.Q, tieni = Q.tieni + (this.attesa && preso(this.attesa) ? Q.inPiu : 0)
    // Un corpo cucito che la scheda sta ancora preparando non si butta per farne un altro: si cucivano caschi e vernici all'infinito e non se ne vestiva nessuno. Chi è a terra passa davanti lo stesso.
    if (!this.lavoro && this.attesa && this.guasti < 3 && (preso(this.attesa) || ![...this.pronti.values()].some((o) => !o.n.corpoVero && !disegnabile(o.g)))) {
      if (this.pronti.size >= tieni) { let v = null; for (const o of this.pronti.values()) if (!o.n.corpoVero && (!v || o.visto < v.visto)) v = o; if (v) this.butta(v) }
      if (this.pronti.size < tieni) { const n = this.attesa; this.lavoro = this.cuci(n).catch((e) => { this.guasti++; console.warn('[corpi in pista]', e) }).finally(() => { this.lavoro = null }) }
    }
    if (!this.urgente) for (const o of [...this.pronti.values()].sort((a, b) => !!(b.n.azione?.monco || b.n.azione?.aperto) - !!(a.n.azione?.monco || a.n.azione?.aperto))) if (o.n.corpoVero === o && preso(o.n) && !o.maglie[0] && !o.finito && this.daVicino(o)) { this.urgente = o; o.finito = true; Promise.resolve(o.rifinisci()).finally(() => { this.urgente = null }); break } // chi è appena caduto lo si guarda da vicino: non aspetta dietro agli altri
    this.fretta = !!(this.attesa && preso(this.attesa)); this.attesa = null; this.vicino = 1e9
  }
  /** Quanti millisecondi alla volta si cuce. Se c'è qualcuno a terra che aspetta il suo corpo si va più svelti, anche a finire quello di prima. */
  get ritmo() { return this.fretta ? Math.max(8, this.Q.ms) : this.Q.ms }
  async cuci(n) {
    await K.caricaCorpi(); await K.caricaTrame(); const S = this.fonte, C = n.stoffa, Q = this.Q; if (this.chiuso || !S.righe.length) return
    const A = attrezzi(n.i, C), P = n.panni ?? panniPista(n.i,n.taglia), spec = abito(n, P, C), riga = S.righe.pop(), mento = n.maglie?.[0]?.material.userData.uViso; if (mento && spec.capi.some((c) => /barba(piena|lunga|corta|incolta)|montanara|pizz/.test(c.n))) mento.value = .75
    const k = C.bimbo ? 0.73 : 1; tinteggia(spec, riga); spegni(riga); await respiro()
    const o = { n, C, riga, spec, k, P: Object.assign(new Posa(spec.forma, spec.scala), { brina: n.i % 2 ? .25 + .06 * (n.i % 7) : 0 }), X: new Float32Array(N), g: new THREE.Group(), maglie: [null, null], ferri: [], teste: [], mix: 0, L: 1, visto: this.giro, capo: misuraCapo(spec.forma), cav: [V(), V()], qp: [Q_(), Q_()] }, mia = (m) => { m.frustumCulled = false; m.userData.condivisa = true; o.g.add(m); return m }
    const via = () => this.chiuso || this.pronti.get(n) !== o, maglia = async (l) => { if (!l) await K.carica(spec); const f = cuciFuori([{ ...spec, riga }], l); let r, t0 = performance.now(); while (!(r = f.next()).done) if (r.value?.then) { await r.value; if (!l && via()) return; t0 = performance.now() } else if (performance.now() - t0 > (l ? this.ritmo : this.urgente === o ? Math.max(5, Q.ms) : Q.ms)) { do await respiro(); while (!l && (this.urgente ? this.urgente !== o : this.fretta && this.lavoro)); if (!l && via()) return; t0 = performance.now() } if (!l && via()) return r.value.dispose(); cavallo(r.value); if (l === 1 && !C.tavola) imbottisciPresa(r.value,o.P); const m = o.maglie[l] = mia(ombraCorta(new THREE.Mesh(colletto(r.value, spec.forma, l), S.mat.m))); m.customDepthMaterial = S.mat.d; m.castShadow = m.receiveShadow = true; await respiro() }; await maglia(1)
    const copie = (forme, quante) => { const m = mia(new THREE.InstancedMesh(forme[0], materiaGente(), quante)); m.castShadow = m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.userData.forme = forme; o.ferri.push(m); return m }
    if (C.tavola) o.tavola = copie(A.assi, 1); else { o.sci = copie(A.assi, 2); o.perso = A.perso; o.aste = copie(A.aste, 2); o.lacci = copie(A.lacci, 2) } NeveA.vesti(o); await respiro()
    for (const f of Q.caschi) { const T = testa(P, C, f, spec, o.capo); T.scale.setScalar(o.capo[1] * spec.scala); if (C.berretto) { const t = calzaLana(spec.forma, K, o.capo[0]), k = o.capo[1], su = T.children.filter((h) => !h.userData.impronta?.punto); for (const h of su) { h.scale.set(t.x / k, t.y / k, t.z / k); h.position.z = -t.dz / k } } /* la lana segue il cranio e la mascherina alzata va con lei; quella sugli occhi resta sul naso */ T.visible = false; o.g.add(T); o.teste.push(T); await respiro() }
    if (C.zaino) { o.zaini = []; const come = { g: o.maglie[1].geometry, forma: spec.forma, riga, largo: misuraSchiena(spec.forma)[0], sopra: SOPRA + (C.piuma ? .004 : 0) }; come.G = stoffaDi(come.g); await respiro(); for (const f of Q.caschi) { if (o.zaini.length && f === Q.caschi[0]) { o.zaini.push(o.zaini[0]); break } const L = zaino(P, C, f, come); let r, t0 = performance.now(); while (!(r = L.next()).done) if (performance.now() - t0 > this.ritmo) { await respiro(); t0 = performance.now() } const M = mia(new THREE.Mesh(r.value.geometria, r.value.materiale)); M.customDepthMaterial = ombraZaino; M.castShadow = M.receiveShadow = true; o.zaini.push(M); await respiro() } }
    o.carne = new Carne(riga, () => o.maglie[1]); o.g.visible = false; if (this.chiuso) return this.libera(o); this.pronti.set(n, o); o.rifinisci = () => (o.finendo ??= via() || o.maglie[0] ? Promise.resolve() : maglia(0).catch((e) => console.warn('[corpi in pista]', e))); if (Q.fine) this.fini = (this.fini ?? Promise.resolve()).then(() => o.rifinisci()) // si fa vedere subito con la maglia media; quella da vicino si cuce con comodo, senza tenere in fila chi è appena caduto
  }
  butta(o) { this.pronti.delete(o.n); this.libera(o) }
  libera(o) { buttaScoperto(o); for (const m of o.maglie) m?.geometry.dispose(); for (const m of new Set(o.zaini)) buttaZaino(m.geometry); for (const m of o.ferri) m.dispose(); NeveA.via(o); for (const T of o.teste) for (const G of T.children) (G.userData.libera ?? (() => G.traverse((m) => m.geometry?.dispose())))() /* i berretti si buttano da soli; caschi e occhiali sono cuciti su misura e restavano sulla scheda per sempre */; spegni(o.riga); this.fonte.righe.push(o.riga) }
  togli() { this.chiuso = true; for (const n of ALTRI) if (n.maglie) n.maglie[0].parent.visible = true; ALTRI.clear(); this.medie?.chiudi(); this.medie = null; for (const o of [...this.pronti.values()]) { this.svesti(o.n); this.butta(o) } this.mia?.mat.m.dispose(); this.mia?.mat.d.dispose() }

  /** Il corpo nella mossa: w sono i pesi delle mosse di folla.js (la prima è la base). */
  posa(o, w, FF, n) {
    const X = o.X, P = o.P, k = P.scala, I = K.INDICE, sopra = P.P, f0 = FF[0]; X.set(f0); for (let i = 0; i < w.length; i++) { const u = w[i], f = FF[i + 1]; if (f && (u > 0.003 || u < -0.003)) for (let j = 0; j < N; j++) X[j] += (f[j] - f0[j]) * u }
    if (n.tavola && n.forma === 'ferma') maniAllaCinghia(o.k)(X, w[FERMO.seduto - 1], w[FERMO.allaccia - 1])
    const z = n.azione, a_ = n.forma === 'soccorso' || n.forma === 'fila' || !!z; if (z) vivacizza(X, z, o.k); stendi(o, !!z?.terra)
    if (o.forma !== n.forma) { if (o.forma && o.fatta && (n.forma === 'soccorso' || o.forma === 'soccorso')) { (o.da ??= new Float32Array(N)).set(o.fatta); o.scioglie = 1 } else if (o.fatta && n.daTerra) { (o.da ??= new Float32Array(N)).set(o.fatta); o.leva = 1 } o.forma = n.forma }
    const cambio = !a_ && cambioInPista(n) && (o.mix < 1 || w[9] > 0 || w[10] > 0)
    if (cambio) preparaCambio(o, w, FF)
    // I pesi delle proteste sono quelli della sagoma originale. Allo specchio
    // vanno sia la posa di partenza sia quella che riceverà il gesto vicino.
    if (n.tavola && tecnica(n).goffo) { specchio(X); if (cambio) specchio(o.lontano) }
    if (!n.giu && !a_) tecnicaGesti(o, X, n, o.dt ?? 0) // la sua tecnica: gambe, bacino, spalle
    if (!n.giu && !a_) stile(o, X, n, o.dt ?? 0, this.tempo ?? (o.tempo = (o.tempo ?? 0) + (o.dt ?? 0))) // ognuno a modo suo
    if (!n.giu && !a_) pesoPista(o, X, o.dt ?? 0, n.y ?? 0, n.i, n.stato === 'fermo'); else o.peso = null
    if (cambio) raccordaCambio(o)
    passoPista(o, X, n, o.dt ?? 0); n.aggiusta?.(X, o)
    if (!a_) gestoInPista(o, X, n)
    if (o.tavola && !a_ && n.forma !== 'soccorso') pesoTavola(o, n); else if (o.tavola) o.guidaTavola = 0
    n.addosso?.scrivi(X, o.k) // una palla di neve presa o tirata: palle-corpo.js
    if (o.leva > 0 && !(o.scioglie > 0)) { o.leva = Math.max(0, o.leva - (o.dt ?? 0) / 0.6); const e = o.leva * o.leva * (3 - 2 * o.leva), D = o.da; for (const i of QUATERNI) { let s = 0; for (let j = 0; j < 4; j++) s += X[i + j] * D[i + j]; if (s < 0) for (let j = 0; j < 4; j++) D[i + j] *= -1 } for (let j = 0; j < N; j++) X[j] += (D[j] - X[j]) * e } // si raddrizza dopo la caduta senza scatti
    if (o.scioglie > 0) { o.scioglie = Math.max(0, o.scioglie - (o.dt ?? 0) / 0.7); const e = o.scioglie * o.scioglie * (3 - 2 * o.scioglie), D = o.da; for (const i of QUATERNI) { let s = 0; for (let j = 0; j < 4; j++) s += X[i + j] * D[i + j]; if (s < 0) for (let j = 0; j < 4; j++) D[i + j] *= -1 } for (let j = 0; j < N; j++) if (j < 45 || (j > 70 && (j < 76 || !a_))) X[j] += (D[j] - X[j]) * e } (o.fatta ??= new Float32Array(N)).set(X) // da una serie di mosse all'altra senza scatti; gli sci no, quelli si staccano
    P.azzera(); su.fromArray(X, 3).normalize(); fr.fromArray(X, 6); fr.addScaledVector(su, -fr.dot(su)).normalize(); sx.crossVectors(su, fr); base(qT, sx, su, fr); ab.fromArray(X, 71); ab.addScaledVector(su, -ab.dot(su)).normalize(); base(qB, ab, su, a.crossVectors(ab, su)); qP.copy(qB).slerp(qT, 0.3)
    if (o.passo?.arco) inclinaBacino(o.passo, qP)
    P.avanti(); fissa(P, I.Pelvis, qP); fissa(P, I.Spine, q.copy(qP).slerp(qT, 0.25)); fissa(P, I.Spine1, q.copy(qP).slerp(qT, 0.65)); fissa(P, I.Spine2, qT); q.fromArray(X, 41).normalize(); fissa(P, I.Neck, qB.copy(qT).slerp(q, 0.5)); fissa(P, I.Head, q); P.avanti()
    // il bacino va dove dice la mossa, ma scende se le gambe non arrivano ai piedi
    const aS = I.L_Thigh * 3, aD = I.R_Thigh * 3, lg = (P.L.coscia + P.L.stinco) * 0.995, { cav, qp } = o, terra = (X[28] + X[31]) / 2, corte = Math.min(1, lg * k / (0.866 * o.k)); a.set(X[0] / k - (sopra[aS] + sopra[aD]) / 2, (terra + (X[1] - terra) * corte) / k - (sopra[aS + 1] + sopra[aD + 1]) / 2, X[2] / k - (sopra[aS + 2] + sopra[aD + 2]) / 2)
    appoggi(o, n)
    if (o.passo?.arco) distendiGambe(o, a)
    for (let g = 0; g < 4; g++) for (let i = 0; i < 2; i++) { b.fromArray(sopra, i ? aD : aS).add(a); const d = b.distanceTo(cav[i]) - lg; if (d > 0) a.addScaledVector(c.copy(cav[i]).sub(b).normalize(), d) }
    P.bx = a.x; P.by = a.y; P.bz = a.z; P.avanti()
    for (let i = 0; i < 2; i++) { const F_ = i ? I.R_Foot : I.L_Foot; if (o.tavola && !a_ && n.forma !== 'soccorso') { b.set(0, 0.2, 1).applyQuaternion(qp[i]); guidaTavola(o, i, b, su, fr, sx) } else { const h = i ? aD : aS; b.set(X[21 + i * 3] / k - (sopra[h] + a.x + cav[i].x) / 2, X[22 + i * 3] / k - (sopra[h + 1] + a.y + cav[i].y) / 2, X[23 + i * 3] / k - (sopra[h + 2] + a.z + cav[i].z) / 2).addScaledVector(fr, 0.03) } // quanto il ginocchio sporge dalla riga anca-piede: misurato dal bacino le gambe si aprivano ad arco // sulla tavola il ginocchio guarda dove guarda la punta
      P.due(i ? I.R_Thigh : I.L_Thigh, i ? I.R_Calf : I.L_Calf, F_, cav[i].x, cav[i].y, cav[i].z, b.x, b.y, b.z); fissa(P, F_, q.copy(qp[i]).multiply(i ? SPR : SPL)) }
    for (let i = 0; i < 2; i++) {
      if (impugnaPista(o, n, i)) { ditaGesto(o, n, i ? 'R' : 'L'); continue }
      const l = i ? 'R' : 'L', S = i ? -1 : 1, u = (i ? I.R_UpperArm : I.L_UpperArm) * 3; a.set(X[9 + i * 3], X[10 + i * 3], X[11 + i * 3]).divideScalar(k); b.set(X[15 + i * 3], X[16 + i * 3], X[17 + i * 3]).divideScalar(k); P.mano(l, a.x, a.y, a.z, b.x - (sopra[u] + a.x) / 2, b.y - (sopra[u + 1] + a.y) / 2, b.z - (sopra[u + 2] + a.z) / 2)
      // Il bordo del guanto segue l'avambraccio risolto, anche a braccio teso.
      if (o.tavola && o.guidaTavola) b.lerp(c.fromArray(P.P, (i ? I.R_Forearm : I.L_Forearm) * 3), .82 * o.guidaTavola)
      const f = c.copy(a).sub(b).normalize(), tiene = X[74 + i], v = f.dot(su), z = Math.abs(v); t.copy(su).multiplyScalar(1 - z).addScaledVector(v > 0 ? sx : fr, z * (v > 0 ? -S : 1)); if (tiene > 0.02) t.lerp(b.set(-X[65 + i * 3], -X[66 + i * 3], -X[67 + i * 3]), tiene)
      t.addScaledVector(f, -t.dot(f)).normalize(); b.crossVectors(f, t).multiplyScalar(S)
      if (o.tavola) palmoTavola(o, i, f, b)
      P.palmo(l, f.x, f.y, f.z, b.x, b.y, b.z); P.dita(l, 0.22 + 0.66 * tiene, 0.2 + 0.4 * tiene)
      ditaGesto(o, n, l)
    }
    const T = P.R, VISO_ = VISO; VISO_.occhi = Math.sin(this.giro * 0.05 + n.i * 9) > 0.995 ? 1 : 0; VISO_.sorriso = n.stato === 'fermo' && n.fai === 'litiga' ? 0 : n.fai === 'chiacchiera' ? 0.55 : n.giu ? 0 : 0.18; VISO_.bocca = labbra(n)?.apertura ?? (n.parla > 0 ? 0.35 + 0.35 * Math.sin(this.giro * 0.4) : n.giu && n.giu < 2 ? 0.7 : 0); VISO_.stupore = n.giu && n.giu < 2 ? 1 : 0; VISO_.broncio = n.giu >= 2 || (n.stato === 'fermo' && n.fai === 'litiga') ? 1 : 0; { const F = z?.semi ? smorfia(z) : VISO_; n.addosso?.viso(F); P.viso(F) }; P.avanti(); P.marcia(o.g); P.scrivi(o.riga)
    if (!o.media) cosaInMano(o, n, P, I, su, fr, sx) // il telefono, la cartina, la borraccia di chi si è fermato
    // gli attrezzi, il casco e lo zaino seguono le ossa
    if (o.sci) {
      for (let i = 0; i < 2; i++) { q.fromArray(X, 51 + i * 4).normalize(); a.set(0, 0, AVANTI * P.scala).applyQuaternion(q); a.x += X[45 + i * 3]; a.y += X[46 + i * 3]; a.z += X[47 + i * 3]; o.sci.setMatrixAt(i, M4.compose(a, q, c.set(o.k, o.k, P.scala)))
        const presa = o.prese?.[i]
        if (presa?.attiva) { o.aste.setMatrixAt(i, M4.compose(presa.centro, presa.rotazione, c.setScalar(o.k))); if (o.lacci) { o.lacci.setMatrixAt(i, M4.compose(presa.centro, presa.rotazione, c.set(i ? -o.k : o.k, o.k, o.k))); const s = (o.molli ??= [{}, {}])[i]; (s.q ??= Q_()).copy(presa.rotazione); s.molle = 0 } continue }
        P.punto(a, i ? I.R_Hand : I.L_Hand, 0, 0, 0); P.punto(t, i ? I.R_Finger2 : I.L_Finger2, 0, 0, 0); a.lerp(t, 0.9); a.lerp(c.fromArray(X, 59 + i * 3), 1 - X[74 + i]); b.fromArray(X, 65 + i * 3).normalize(); appoggioBastone(o, i, a, b); liberaPunta(o, n, a, b); if (scansaCorpo(b.negate(), a, i ? -1 : 1, 1.113 * o.k, P) && !n.alto) { const su_ = (a.y + .01) / (1.113 * o.k); if (b.y > su_ && su_ > 0) { const h = Math.sqrt((1 - su_ * su_) / Math.max(1e-6, 1 - b.y * b.y)); b.set(b.x * h, su_, b.z * h) } } b.negate(); q.setFromUnitVectors(c.set(0, -1, 0), b); o.aste.setMatrixAt(i, M4.compose(a, q, c.set(o.k, o.k, o.k)))
        // la mano ha lasciato la presa: il nastro resta appeso al fermo
        if (o.lacci) o.lacci.setMatrixAt(i, laccioAppeso(M4, a, q, o.k, i, -(n.alto || 0), (o.molli ??= [{}, {}])[i], o.dt ?? 1 / 60, .1 * Math.sin(this.giro * .07 + i + n.i))) }
      sganciato(o, n)
      for (const j of [0, 1]) if (z?.perso?.sci || z?.perso?.via?.[j]) o.sci.setMatrixAt(j, NIENTE); if (z?.perso?.asta) { o.aste.setMatrixAt(1, NIENTE); o.lacci?.setMatrixAt(1, NIENTE) } // volati via: src/urti.js
      o.sci.instanceMatrix.needsUpdate = o.aste.instanceMatrix.needsUpdate = true; if (o.lacci) o.lacci.instanceMatrix.needsUpdate = true
    } else { q.fromArray(X, 79).normalize(); a.fromArray(X, 76); o.tavola.setMatrixAt(0, M4.compose(a, q, UNO)); o.tavola.instanceMatrix.needsUpdate = true }
    if (n.scalzo) { for (let i = 0; i < (o.sci ? 2 : 0); i++) { o.sci.setMatrixAt(i, NIENTE); if (n.scalzo !== 'sci') { o.aste.setMatrixAt(i, NIENTE); o.lacci?.setMatrixAt(i, NIENTE) } } if (o.tavola) o.tavola.setMatrixAt(0, NIENTE) } // a piedi: chi disegna gli sci in mano o in spalla ci pensa da sé; 'sci' = i bastoni restano in mano
    P.punto(a, I.Head, 0, o.capo[0] + 0.004, 0.01 * o.capo[1] - 0.004); q.fromArray(T, I.Head * 4).multiply(MEZZO); for (const G of o.teste) { G.position.copy(a); G.quaternion.copy(q) }
  }
}
/** Lo sci volato via in una caduta ha l'attacco scattato e lo ski-stopper giù. La maglia in più nasce alla prima caduta vista da vicino e si disegna solo finché serve. */
function sganciato(o, n) {
  let vede = false; const vicino = o.sci.geometry !== o.sci.userData.forme[1]
  for (let i = 0; i < 2; i++) {
    const via = vicino && !!o.perso && !!n.giu && o.X[76 + i] > .5; if (via) vede = true
    if (via && !o.aperti) { const m = o.aperti = new THREE.InstancedMesh(o.perso(), o.mN ?? materiaGente(), 2); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.condivisa = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.userData.forme = [m.geometry, m.geometry]; o.ferri.push(m); o.g.add(m) }
    if (!o.aperti) continue
    if (via) { o.sci.getMatrixAt(i, M4); o.aperti.setMatrixAt(i, M4); o.sci.setMatrixAt(i, NIENTE) } else o.aperti.setMatrixAt(i, NIENTE)
  }
  if (o.aperti) { o.aperti.visible = vede && o.sci.visible; o.aperti.instanceMatrix.needsUpdate = true }
}
/** Le forbici che gente-media.js prende in prestito: la persona è la stessa, cucita con le stesse mani. */
const FORBICI = { abito, testa, zaino, buttaZaino, SOPRA, attrezzi, cavallo, colletto, cuci: cuciFuori, mosse, senzaSci, paura, fila: filaDi, respiro, misuraCapo, misuraSchiena, materiaGente, panni: (n) => panniPista(n.i, n.taglia), lente: (P, C) => { const { casco: c, occhiali: o } = inTesta(P, C); return (o?.colori?.lente ?? c?.colori?.lente)?.colori ?? ['#1a1512', '#2a2320', '#3a322c'] }, lana(T, C, spec, capo) { if (!C.berretto) return; const t = calzaLana(spec.forma, K, capo[0]), k = capo[1]; for (const h of T.children) if (!h.userData.impronta?.punto) { h.scale.set(t.x / k, t.y / k, t.z / k); h.position.z = -t.dz / k } }, buttaTesta(T) { for (const G of T.children) (G.userData.libera ?? (() => G.traverse((m) => m.geometry?.dispose())))() } }
const NIENTE = new THREE.Matrix4().makeScale(0, 0, 0)
const VISO = { bocca: 0, sorriso: 0, occhi: 0, stupore: 0, broncio: 0, sx: 0, sy: 0 }
