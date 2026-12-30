// La gente fra dieci e più di cento metri: la stessa persona del corpo vero (corpi-pista.js), non un'altra figura che le somiglia.
// Si cuce una volta il corpo vero con giacca, calzoni, scarponi, casco, occhiali, zaino, capelli e attrezzi, si riduce a tre elenchi di triangoli presi dagli stessi vertici, e si mette in una casella
// di un cassetto solo, grande sempre uguale. Tutti insieme sono una chiamata di disegno (più una per ombra); le ossa di tutti stanno in un'immagine piccola.
// La posa è quella di corpi-pista.js, con lo scheletro corto (le dita sono già chiuse sul guanto): a ogni quadro se ne rifanno poche, prima chi è grande sullo schermo, e in mezzo si passa dolcemente.
import * as THREE from 'three'
import * as K from './persone-corpo.js'
import { Posa } from './persone-ossa.js'
import { GIACCHE } from './giacche-pista.js'
import { LUCE_STOFFA } from './luce-stoffa.js'
import { sera } from './lanterne.js'
import { fineDissolvenza, passaStato } from './cambio-presa.js'

/** Chi non sta nella lista della pista ma usa le stesse figure: la fila, le seggiole (gente-impianti.js). Ognuno è una scheda come quelle di gente-pista.js. */
export const ALTRI = new Set()
/** Dove sta: chi è seduto su un mezzo ha il gruppo dentro il mezzo, e dice lui il posto nel mondo (gente-affidata.js). */
const posto = (n) => n.dove ?? n.g.position, siVede = (n) => n.vivo && n.g.visible && !n.nascosta
/** La maglia leggera di chi ha il corpo vero di un altro mestiere la accende e la spegne corpo-vero.js: qui si toglie solo dal disegno. */
const vela = (n, si) => { if (!!n.velata === si) return; n.velata = si; for (const m of n.maglie) m.layers?.set(si ? 31 : 0) }
/** posti: quante persone; vertici e indici: la casella di ognuna; pose: quante se ne rifanno al massimo in un quadro; riserva: caselle che chi non si vede ancora non può prendere. */
export const MEDIA = { posti: 160, vertici: 4900, indici: 24600, pose: 14, fini: 46, medie: 17, ombra: 45, riserva: 30 }
/** Triangoli di ogni pezzo ai tre livelli, e quanti millimetri può sbagliare. */
const QUANTI = { corpo: [2700, 1000, 330], capelli: [420, 170, 60], guscio: [300, 180, 90], sotto: [360, 200, 70], lente: [100, 40, 16], cappuccio: [200, 90, 36], zaino: [300, 130, 50], sci: [210, 110, 44], tavola: [430, 240, 90], asta: [130, 64, 30] }, MM = [5, 16, 60], PRECISI = [3, 6, 24]
const SUBITO = 25 // metri come li vede l'occhio, contando lo zoom
const TIPO = { liscio: 0, giacca: 1, calzoni: 2, pelle: 3, lucido: 4, capelli: 5, lente: 6, asta: 7, stoffa: 8 }

// ───── Lo scheletro corto: le ossa che muovono il corpo, più i due aiuti delle spalle e quattro posti per gli attrezzi
const NOMI = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'L_Clavicle', 'L_UpperArm', 'L_Forearm', 'L_Hand', 'R_Clavicle', 'R_UpperArm', 'R_Forearm', 'R_Hand', 'L_Thigh', 'L_Calf', 'L_Foot', 'L_Toe0', 'R_Thigh', 'R_Calf', 'R_Foot', 'R_Toe0']
const AIUTI = 22, FERRI = 24, OSSA = 28, NUMERI = OSSA * 12, LARGA = OSSA * 3 + 12, MONDO = OSSA * 3, SCALA = 8192
let ossa = null
export function scheletro() { // si chiede solo dopo caricaCorpi: prima i numeri delle ossa non ci sono
  if (ossa) return ossa; const I = K.INDICE, corte = NOMI.map((n) => I[n]), verso = new Uint8Array(256)
  for (let i = 0; i < K.NOSSA; i++) { let p = i; while (p >= 0 && !corte.includes(p)) p = K.PADRE[p]; verso[i] = corte.indexOf(p) }
  verso[K.NOSSA] = AIUTI; verso[K.NOSSA + 1] = AIUTI + 1
  const dita = [I.L_Finger2, I.R_Finger2], ordine = K.ORDINE.filter((i) => corte.includes(i) || dita.includes(i)); return (ossa = { corte, verso, ordine })
}
/** La posa di chi si vede da lontano: niente dita, niente viso, niente pieghe vive; scrive le sue poche ossa in `fuori`. */
class PosaCorta extends Posa {
  constructor(forma, scala) { super(forma, scala); this.fuori = new Float32Array(NUMERI) }
  avanti() { return super.avanti(0, ossa.ordine) }
  /** Le ossa di un'altra Posa della stessa persona (quella intera). */
  ricopia(v) { const { R, P } = this; this.R = v.R; this.P = v.P; this.scrivi(); this.R = R; this.P = P }
  dita() {} viso() {} marcia() {} presa() {}
  scrivi() {
    const { R, P, r, scala: k, fuori: D } = this, { corte } = ossa, I = K.INDICE
    for (let j = 0; j < corte.length; j++) { const i = corte[j], b = i * 4; riga(D, j * 12, R[b], R[b + 1], R[b + 2], R[b + 3], P, r, i * 3, k) }
    // l'osso d'aiuto della spalla: perno sulla spalla, rotazione a metà fra clavicola e braccio (come _aiuto di Posa, che però scrive nella riga di tutti)
    for (let j = 0; j < 2; j++) {
      const c = (j ? I.R_Clavicle : I.L_Clavicle) * 4, i = j ? I.R_UpperArm : I.L_UpperArm, h = i * 4, g = R[c] * R[h] + R[c + 1] * R[h + 1] + R[c + 2] * R[h + 2] + R[c + 3] * R[h + 3] < 0 ? -1 : 1
      const x = R[c] + R[h] * g, y = R[c + 1] + R[h + 1] * g, z = R[c + 2] + R[h + 2] * g, w = R[c + 3] + R[h + 3] * g, n = 1 / Math.sqrt(x * x + y * y + z * z + w * w || 1); riga(D, (AIUTI + j) * 12, x * n, y * n, z * n, w * n, P, r, i * 3, k)
    }
  }
}
/** Tre righe di matrice: rotazione (x y z w) attorno al perno a, da riposo (r) a dove sta adesso (P), in scala k. */
function riga(D, o, x, y, z, w, P, r, a, k) {
  const rx = r[a], ry = r[a + 1], rz = r[a + 2], m0 = (1 - 2 * (y * y + z * z)) * k, m1 = 2 * (x * y - z * w) * k, m2 = 2 * (x * z + y * w) * k, m4 = 2 * (x * y + z * w) * k, m5 = (1 - 2 * (x * x + z * z)) * k, m6 = 2 * (y * z - x * w) * k, m8 = 2 * (x * z - y * w) * k, m9 = 2 * (y * z + x * w) * k, m10 = (1 - 2 * (x * x + y * y)) * k
  D[o] = m0; D[o + 1] = m1; D[o + 2] = m2; D[o + 3] = P[a] * k - (m0 * rx + m1 * ry + m2 * rz); D[o + 4] = m4; D[o + 5] = m5; D[o + 6] = m6; D[o + 7] = P[a + 1] * k - (m4 * rx + m5 * ry + m6 * rz); D[o + 8] = m8; D[o + 9] = m9; D[o + 10] = m10; D[o + 11] = P[a + 2] * k - (m8 * rx + m9 * ry + m10 * rz)
}

// ───── Cucire
const C3 = new THREE.Color(), M4 = new THREE.Matrix4(), M3 = new THREE.Matrix3(), V3 = new THREE.Vector3(), N3 = new THREE.Vector3()
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
let M = null
async function riduttore() { if (!M) { const m = (await import('three/examples/jsm/libs/meshopt_simplifier.module.js')).MeshoptSimplifier; await m.ready; M = m } return M }
const vuoto = (n, m) => ({ n, pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), uv: new Float32Array(n * 2), tin: new Uint8Array(n * 4), oss: new Uint8Array(n * 4), pes: new Uint8Array(n * 4), idx: new Uint32Array(m) })
/** Un pezzo in tre finezze dagli stessi vertici: [{indici fini}, {medi}, {lontani}], tenendo solo i vertici che servono. */
function riduci(z, quanti, mm = MM) {
  z = salda(z); const A = new Float32Array(z.n * 8), e = M.getScale(z.pos, 3) || 1; for (let i = 0; i < z.n; i++) { for (let c = 0; c < 3; c++) { A[i * 8 + c] = z.nor[i * 3 + c]; A[i * 8 + 3 + c] = z.tin[i * 4 + c] / 255 } A[i * 8 + 6] = z.uv[i * 2]; A[i * 8 + 7] = z.uv[i * 2 + 1] }
  let I = z.idx; const L = []; for (let l = 0; l < 3; l++) { const q = quanti[l] * 3; for (const largo of [1, 4]) if (I.length > q * 1.15) I = M.simplifyWithAttributes(I, z.pos, 3, A, 8, l ? [.06, .06, .06, .2, .2, .2, .1, .1] : [.2, .2, .2, .5, .5, .5, .4, .4], null, q, mm[l] * largo / 1000 / e, l || largo > 1 ? ['Prune', 'Permissive'] : ['Prune'])[0]; L.push(I) }
  const nuovo = new Int32Array(z.n).fill(-1), vecchi = []; for (const v of L[0]) if (nuovo[v] < 0) { nuovo[v] = vecchi.length; vecchi.push(v) }
  const o = vuoto(vecchi.length, 0); vecchi.forEach((v, i) => { for (const [k, q] of [['pos', 3], ['nor', 3], ['uv', 2], ['tin', 4], ['oss', 4], ['pes', 4]]) for (let c = 0; c < q; c++) o[k][i * q + c] = z[k][v * q + c] })
  if (globalThis.SPIA) console.log('   pezzo', z.idx.length / 3, z.n, '→', o.n, L.map((I) => I.length / 3).join('/'))
  o.livelli = L.map((I) => Uint32Array.from(I, (v) => nuovo[v])); return o
}
/** Vertici uguali (posto, verso, colore, stoffa) diventano uno: dove le facce sono staccate non si riduce niente. */
function salda(z) {
  const gia = new Map(), a = new Uint32Array(z.n); for (const i of new Set(z.idx)) { const k = `${Math.round(z.pos[i * 3] * 5e3)},${Math.round(z.pos[i * 3 + 1] * 5e3)},${Math.round(z.pos[i * 3 + 2] * 5e3)},${Math.round(z.nor[i * 3] * 3)},${Math.round(z.nor[i * 3 + 1] * 3)},${Math.round(z.nor[i * 3 + 2] * 3)},${z.tin[i * 4] >> 4},${z.tin[i * 4 + 1] >> 4},${z.tin[i * 4 + 2] >> 4},${Math.round(z.uv[i * 2] * 512)},${Math.round(z.uv[i * 2 + 1] * 512)},${z.oss[i * 4]},${z.oss[i * 4 + 3]}`; let v = gia.get(k); if (v === undefined) gia.set(k, v = i); a[i] = v }
  return { ...z, idx: z.idx.map((i) => a[i]) }
}
const byte = (x) => Math.max(0, Math.min(255, Math.round(x * 255)))
/** Il corpo cucito da persone-corpo.js (livello 1) con le sue tinte: due pezzi, stoffe e capelli. */
function pezziCorpo(g, spec, P) {
  const { verso } = scheletro(), A = g.attributes, S = K.POSTO, chi = A.chi.array, T = new Map(spec.tinte.map(([s, h]) => [s, h])), Q = new Map(spec.num.map(([s, ...q]) => [s, q])), I = g.index.array, n = A.position.count
  // Il pugno: le dita si chiudono qui, una volta sola, e poi seguono la mano. La posa è quella di chi impugna un bastone.
  const p = new Posa(spec.forma, 1); p.dita('L', .82, .55); p.dita('R', .82, .55); p.avanti(); const R = p.R, W = p.P, r = p.r, q = new THREE.Quaternion(), d = new THREE.Vector3(), somma = new THREE.Vector3(), versoN = new THREE.Vector3()
  const dito = (i) => verso[i] === 9 || verso[i] === 13 ? K.OSSA[i].includes('Finger') : false, capelli = [], stoffe = [], cappuccio = []; for (let i = 0; i < I.length; i += 3) (((chi[I[i] * 4 + 3] % 32) === K.DISEGNO.ciocche) ? capelli : chi[I[i] * 4] >= S.cappuccio && chi[I[i] * 4] < S.cappuccio + 5 ? cappuccio : stoffe).push(I[i], I[i + 1], I[i + 2])
  const z = vuoto(n, 0), ha = T.has(S.capelli) ? T.get(S.capelli) : 0x2a211b; let strati = new Uint8Array(n)
  for (let i = 0; i < n; i++) {
    const c = i * 4, x = A.position.getX(i), y = A.position.getY(i), w = A.position.getZ(i); let posto = chi[c], zz = chi[c + 2], dis = chi[c + 3] % 32; if (posto > 63) posto -= 49
    const piega = zz > 254 ? 0 : zz >> 4, strato = zz > 254 ? 9 : zz & 15; V3.set(x, y, w); N3.set(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)); strati[i] = strato
    // ossa: si sommano i pesi che finiscono sullo stesso osso corto, e si tengono i tre più grandi
    const pesi = {}; let conDita = 0; for (let k = 0; k < 4; k++) { const u = A.pesi4.array[c + k]; if (!u) continue; const os = A.ossa4.array[c + k]; pesi[verso[os]] = (pesi[verso[os]] ?? 0) + u; if (dito(os)) conDita += u }
    if (conDita) { somma.set(0, 0, 0); versoN.set(0, 0, 0); let t = 0; for (let k = 0; k < 4; k++) { const u = A.pesi4.array[c + k], os = A.ossa4.array[c + k]; if (!u || os >= K.NOSSA) continue; t += u; q.fromArray(R, os * 4); d.set(x - r[os * 3], y - r[os * 3 + 1], w - r[os * 3 + 2]).applyQuaternion(q); d.x += W[os * 3]; d.y += W[os * 3 + 1]; d.z += W[os * 3 + 2]; somma.addScaledVector(d, u); versoN.addScaledVector(d.copy(N3).applyQuaternion(q), u) } if (t) { V3.copy(somma).multiplyScalar(1 / t); N3.copy(versoN).normalize() } }
    if (dis === K.DISEGNO.ciocche) V3.addScaledVector(N3, .006); else if (posto >= S.cappuccio && posto < S.cappuccio + 5) V3.addScaledVector(N3, .004) // posato sulla schiena: ridotto ci affonderebbe
    V3.toArray(z.pos, i * 3); N3.toArray(z.nor, i * 3); z.uv[i * 2] = A.uvp.getX(i); z.uv[i * 2 + 1] = A.uvp.getY(i)
    const L = Object.entries(pesi).sort((a, b) => b[1] - a[1]).slice(0, 3); let t = 0; for (const [, u] of L) t += u; L.forEach(([o, u], k) => { z.oss[c + k] = +o; z.pes[c + k] = Math.round(u / t * 255) })
    // che cos'è: giacca e calzoni si tagliano nel disegno, sugli stessi confini di quelli veri; il resto porta il suo colore
    let tipo = TIPO.stoffa, h = T.get(posto) ?? T.get(Math.floor(posto / 5) * 5) ?? 0x808080
    if (dis === K.DISEGNO.testa) { tipo = TIPO.pelle; h = T.get(S.pelle) } else if (dis === K.DISEGNO.ciocche) tipo = TIPO.capelli
    else if (dis === K.DISEGNO.pelle || dis === K.DISEGNO.mani) { h = T.get(S.pelle); tipo = TIPO.liscio } else if (dis === K.DISEGNO.scarpone) tipo = TIPO.lucido
    else if (strato < 3 && posto >= S.sopra && posto < S.sopra + 4) tipo = TIPO.giacca; else if (strato === 3 && posto >= S.gambe && posto < S.gambe + 4) tipo = TIPO.calzoni
    // l'ombra che sta ferma fra le parti: pieghe cucite, sotto l'orlo della giacca, interno coscia, ascelle, sotto il mento
    let ao = piega && piega < 15 ? 1 - .55 * Math.max(0, -(piega - 8) / 6) : 1; const ax = Math.abs(x)
    if (tipo === TIPO.calzoni) ao *= (1 - .45 * liscio(.76, .84, y)) * (1 - .32 * liscio(.10, .03, ax) * liscio(.30, .62, y))
    if (tipo === TIPO.giacca || posto === S.cappuccio) ao *= 1 - .38 * Math.exp(-(((ax - .185) / .035) ** 2) - (((y - 1.27) / .07) ** 2))
    if (tipo === TIPO.pelle) ao *= 1 - .45 * liscio(1.575, 1.53, y); if (tipo === TIPO.capelli) ao *= .8
    z.tin[c] = h >> 16 & 255; z.tin[c + 1] = h >> 8 & 255; z.tin[c + 2] = h & 255; z.tin[c + 3] = byte(ao); z.oss[c + 3] = tipo + 16 * Math.min(15, strato)
  }
  const num = (s) => Q.get(s) ?? [0, 0, 0, 0], colore = (h) => { C3.setHex(h ?? 0x808080, THREE.LinearSRGBColorSpace); return [C3.r ** 2.2, C3.g ** 2.2, C3.b ** 2.2] }, viso = num(S.viso), ac = num(S.gambe + 4)
  const dati = [...colore(T.get(S.sopra)), Math.round((num(S.viso + 4)[3] ?? 0) * 255) - 1, ...colore(T.get(S.sopra + 1)), spec.capi.some((c) => c.n === 'piumino') ? 1 : 0, ...colore(T.get(S.sopra + 3)), Math.floor(viso[0] * 4 + .5), ...ac.slice(0, 3).map((v) => Math.max(0, v) ** 2.2), Math.round((ac[3] ?? 0) * 255) - 1]
  return { stoffe: { ...z, idx: Uint32Array.from(stoffe) }, capelli: capelli.length ? { ...z, idx: Uint32Array.from(capelli) } : null, cappuccio: cappuccio.length ? { ...z, idx: Uint32Array.from(cappuccio) } : null, dati }
}
/** Un oggetto rigido (casco, occhiali, zaino, sci) legato a un osso: colore del materiale, dei vertici e del disegno, cotto sui vertici. in_: da spazio dell'oggetto a spazio di riposo dell'osso. */
function pezzoRigido(g, m, in_, osso, tipo, lente = null) {
  const a = g.attributes, n = a.position.count, z = vuoto(n, 0), base = m.color ?? C3.set(1, 1, 1), br = base.r, bg = base.g, bb = base.b, tela = !lente && a.uv && !(m.vertexColors && m.map && !a.strato) ? pixel(m.map) : null; M3.getNormalMatrix(in_)
  for (let i = 0; i < n; i++) {
    V3.fromBufferAttribute(a.position, i).applyMatrix4(in_).toArray(z.pos, i * 3); N3.fromBufferAttribute(a.normal, i).applyMatrix3(M3).normalize().toArray(z.nor, i * 3); let r = br, gr = bg, b = bb
    if (m.vertexColors && a.color) { r *= a.color.getX(i); gr *= a.color.getY(i); b *= a.color.getZ(i) }
    const cosa = a.strato ? Math.round(a.strato.getX(i)) : -1
    if (tela && (cosa < 0 || cosa === 0 || cosa === 3)) { const x = Math.min(tela.w - 1, Math.max(0, (a.uv.getX(i) % 1 + 1) % 1 * tela.w | 0)), y = Math.min(tela.h - 1, Math.max(0, (1 - a.uv.getY(i)) * tela.h | 0)), k = (y * tela.w + x) * 4; if (tela.d[k + 3] > 100) { C3.setRGB(tela.d[k] / 255, tela.d[k + 1] / 255, tela.d[k + 2] / 255, THREE.SRGBColorSpace); r *= C3.r; gr *= C3.g; b *= C3.b } }
    if (lente) { const t = Math.min(1, Math.max(0, (a.orlo?.getY(i) ?? 0) * .62 + .35)), q = t < .5 ? C3.set(lente[0]).lerp(C4.set(lente[1] ?? lente[0]), t * 2) : C3.set(lente[1] ?? lente[0]).lerp(C4.set(lente[2] ?? lente[1] ?? lente[0]), t * 2 - 1); r = q.r; gr = q.g; b = q.b }
    const f = (v) => byte(Math.max(0, v) ** (1 / 2.2)); z.tin.set([f(r), f(gr), f(b), 255], i * 4); z.oss.set([osso, 0, 0, tipo + 240], i * 4); z.pes[i * 4] = 255
  }
  z.idx = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: n }, (_, i) => i); if (g.drawRange.count !== Infinity) z.idx = z.idx.slice(g.drawRange.start, g.drawRange.start + g.drawRange.count); return z
}
/** Le ossa vere di un pezzo cucito addosso (ossaZ, pesiZ), portate sulle ossa corte: le tre che pesano di più. */
function conOssa(z, g) { const { verso } = scheletro(), O = g.attributes.ossaZ.array, W = g.attributes.pesiZ.array; for (let i = 0; i < z.n; i++) { const c = i * 4, p = {}; for (let k = 0; k < 4; k++) if (W[c + k]) { const o = verso[O[c + k]]; p[o] = (p[o] ?? 0) + W[c + k] } const L = Object.entries(p).sort((a, b) => b[1] - a[1]).slice(0, 3); let t = 0; for (const [, u] of L) t += u; for (let k = 0; k < 3; k++) { z.oss[c + k] = L[k] ? +L[k][0] : 0; z.pes[c + k] = L[k] ? Math.round(L[k][1] / t * 255) : 0 } } return z }
/** Un velo di neve su quello che guarda in alto: il corpo vero porta la neve su sci e tavola (neve-attrezzi-gente.js), e senza questa nel passaggio cambiavano colore. */
function imbianca(z) { for (let i = 0; i < z.n; i++) { const q = .62 * liscio(.25, .8, z.nor[i * 3 + 1]); for (const [c, v] of [[0, 222], [1, 230], [2, 240]]) z.tin[i * 4 + c] += (v - z.tin[i * 4 + c]) * q } return z }
const C4 = new THREE.Color(), TELE = new WeakMap()
function pixel(t) { const im = t?.image; if (!im?.getContext) return null; let q = TELE.get(im); if (!q || q.v !== t.version) { q = { v: t.version, w: im.width, h: im.height, d: im.getContext('2d').getImageData(0, 0, im.width, im.height).data }; TELE.set(im, q) } return q }
function unisci(L) { const z = vuoto(L.reduce((s, q) => s + q.n, 0), L.reduce((s, q) => s + q.idx.length, 0)); let v = 0, k = 0; for (const q of L) { for (const [n, c] of [['pos', 3], ['nor', 3], ['uv', 2], ['tin', 4], ['oss', 4], ['pes', 4]]) z[n].set(q[n], v * c); for (const i of q.idx) z.idx[k++] = i + v; v += q.n } return z }

// ───── Il disegno
const VERT = /* glsl */`
attribute vec4 tinta; attribute vec2 uvp; attribute vec4 ossa4; attribute vec4 pesi4; uniform highp sampler2D mediaT; uniform float uPunto;
varying vec4 vTinta; varying vec2 vUvp; varying vec3 vRest; flat varying float vTipo; flat varying float vRiga; flat varying float vCop;
vec4 mt(int x){ return texelFetch(mediaT, ivec2(x, int(pesi4.w + .5)), 0); }
void ossatura(out vec4 a, out vec4 b, out vec4 c){ a = b = c = vec4(0.); for (int k = 0; k < 3; k++) { float w = pesi4[k] / 255.; if (w > .003) { int o = int(ossa4[k] + .5) * 3; a += w * mt(o); b += w * mt(o + 1); c += w * mt(o + 2); } } }
`
const DOVE = /* glsl */`
  vec4 oA, oB, oC; ossatura(oA, oB, oC); vec4 pR = vec4(position / ${SCALA}., 1.); vec4 w0 = mt(${MONDO}), w1 = mt(${MONDO + 1}), w2 = mt(${MONDO + 2});
  mat4 batchingMatrix = mat4(w0.x, w1.x, w2.x, 0., w0.y, w1.y, w2.y, 0., w0.z, w1.z, w2.z, 0., w0.w, w1.w, w2.w, 1.);
  vec3 posato = vec3(dot(oA, pR), dot(oB, pR), dot(oC, pR)), nPosata = vec3(dot(oA.xyz, normal), dot(oB.xyz, normal), dot(oC.xyz, normal)); float che = mod(ossa4.w + .1, 16.) - .1;`
const FRAG = /* glsl */`
varying vec4 vTinta; varying vec2 vUvp; varying vec3 vRest; flat varying float vTipo; flat varying float vRiga; flat varying float vCop;
uniform highp sampler2D mediaT; uniform mediump sampler2DArray rilievo; uniform mediump sampler2DArray pelli; uniform float seraLume;
float gStoffa, gRuvido, gOcc, gVello, gAlt; vec3 gLente;
float caso(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float onde(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(caso(i), caso(i + vec2(1, 0)), f.x), mix(caso(i + vec2(0, 1)), caso(i + vec2(1, 1)), f.x), f.y); }
vec4 cella(int x){ return vec4(0.); }
vec4 suo(int x){ return texelFetch(mediaT, ivec2(${MONDO} + x, int(vRiga + .5)), 0); }
${LUCE_STOFFA}
${GIACCHE}
`
const COLORE = /* glsl */`
  // sul bordo, con l'antialias, i valori interpolati escono dai limiti: senza la stretta qui sotto una potenza di un numero negativo lasciava puntini neri
  { float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); bool sue = vCop < -1.5; if (vCop >= 0. ? n > vCop : vTipo > 239. ? sue : n < -(sue ? vCop + 2. : vCop)) discard; } // casco, sci e zaino del corpo vero arrivano di colpo: i miei restano fino a quel momento
  int strato = int(vTipo / 16. + .01), tipo = int(mod(vTipo + .1, 16.)); vec4 tin = clamp(vTinta, 0., 1.); vec3 col = pow(tin.rgb, vec3(2.2)), gNorm = vec3(.5, .5, 1.); gStoffa = 0.; gVello = 0.; gAlt = 0.; gOcc = 1.; gRuvido = .8; gLente = vec3(0.);
  float pmm = length(fwidth(vRest)) * 600.;
  if (tipo == 1) { vec4 a = suo(4), b = suo(5), c = suo(6); gRuvido = .8; col = a.rgb; giaccaNeve(col, a.rgb, b.rgb, c.rgb, int(floor(a.w + .5)), b.w > .5, false, max(pmm, 12.), 0., .5, .5, 0.); }
  else if (tipo == 2) { vec4 a = suo(7); float bo; int mo = int(floor(a.w + .5)); if (mo >= 0 && mo < 7) col = taglioCalzone(col, a.rgb, mo, max(.0004, pmm * .0006), bo); float pw = max(fwidth(vRest.y), .001); col = mix(col, vec3(.03, .034, .043), .8 * smoothstep(.262 + pw, .262 - pw, vRest.y)); gStoffa = 1.; gRuvido = .84; gVello = .25; }
  else if (tipo == 3) { vec3 pe = texture(pelli, vec3(vUvp, suo(6).w), -.5).rgb; pe = mix(vec3(.500, .223, .134), pe, smoothstep(.004, .075, vRest.y - 1.479)); col = pe * col * vec3(1.85, 3.85, 6.1) /* PELLE_K di pelle-nuda.js */; col = mix(col, vec3(dot(col, vec3(.3, .55, .15))), .16); gRuvido = .55; }
  else if (tipo == 4) gRuvido = .36;
  else if (tipo == 5) { float v = fract(vUvp.y * 16.), a = fract(vUvp.x * 32.); if (v > .62 + .36 * caso(vec2(floor(a * 7.), floor(vUvp.x * 32.)))) discard; col = max(col, vec3(.013, .0105, .009)) * (.74 + .42 * v + .22 * sin(a * 25.)); gRuvido = .5; }
  else if (tipo == 6) { gLente = col; col = vec3(.01); gRuvido = .2; }
  else if (tipo == 7) gRuvido = .4;
  else if (tipo == 8) { gStoffa = 1.; gVello = .25; }
  if (gStoffa > 0. && strato < 6) { gNorm = texture(rilievo, vec3(vUvp, float(strato)), -.6).xyz; if (textureSize(rilievo, 0).z > 12) { vec2 inc = texture(rilievo, vec3(vUvp, float(12 + strato / 2)), -.6).xy; gNorm.z = strato % 2 == 0 ? inc.x : inc.y; } /* la pila stretta tiene l'incavo a parte: src/stoffe-strette.js */ float o = clamp(1. - (1. - gNorm.z) * 1.35, 0., 1.); gOcc = tipo == 8 ? 1. : mix(1., o, .75); }
  if (gStoffa > 0.) col = telaVera(col);
  gOcc *= tin.a; col *= mix(1., gOcc, .5); diffuseColor.rgb = col;
`
const LUCE = /* glsl */`
  luceStoffa(reflectedLight, normal, vViewPosition, gStoffa, roughnessFactor, gVello); reflectedLight.indirectDiffuse *= gOcc; reflectedLight.indirectSpecular *= gOcc * gOcc;
  #if NUM_DIR_LIGHTS > 0
  { vec3 su = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float alto = max(0., dot(directionalLights[0].direction, su)), giu = .5 - .5 * dot(normal, su); reflectedLight.indirectDiffuse += diffuseColor.rgb * RECIPROCAL_PI * directionalLights[0].color * vec3(.86, .85, .84) * alto * giu * (tipo == 3 ? .95 : .26) * mix(1., gOcc, .6);
    if (tipo == 3) { float nl = dot(normal, directionalLights[0].direction); reflectedLight.directDiffuse += diffuseColor.rgb * RECIPROCAL_PI * directionalLights[0].color * mix(vec3(.30, .075, .035), vec3(.105, .036, .020), smoothstep(1.57, 1.49, vRest.y)) * smoothstep(-.32, .02, nl) * smoothstep(.55, .08, nl) * gOcc; } } // come nel corpo vero: al confine dell'ombra la pelle è rossa
  #endif
`
function materiali(uniformi) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1, metalness: 0 }), d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })
  const testa = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <batching_pars_vertex>', '').replace('#include <batching_vertex>', '') }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniformi, { rilievo: K.comune.rilievo, pelli: K.comune.pelli, seraLume: sera }); testa(s)
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', DOVE + ' vec3 objectNormal = nPosata; vTinta = tinta; vUvp = uvp; vRest = pR.xyz; vTipo = ossa4.w; vRiga = pesi4.w; vCop = mt(' + (MONDO + 3) + ').x;')
      .replace('#include <begin_vertex>', `vec3 transformed = posato; if (abs(che - 7.) < .4) { float l = distance(cameraPosition, vec3(w0.w, w1.w, w2.w)); transformed += normalize(nPosata) * max(0., .42 * uPunto * l - .006); } // un bastone più stretto di un punto si spezzava in trattini`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      if (abs(che - 2.) < .4) { float k = clamp(.05 - mvPosition.z * .001, .05, .11) * smoothstep(.56, .72, pR.y); vec4 q = projectionMatrix * (mvPosition - vec4(0., 0., k, 0.)); gl_Position.z = q.z / q.w * gl_Position.w; } // la coscia passa dietro l'orlo della giacca, come nel corpo vero`)
      .replace('#include <shadowmap_vertex>', THREE.ShaderChunk.shadowmap_vertex.replace(/shadowNormalBias/g, 'shadowNormalBias * 2.5'))
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG).replace('#include <map_fragment>', COLORE).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gRuvido, .05, 1.);')
      .replace('#include <normal_fragment_maps>', `if (gStoffa > 0. && strato < 6) { vec2 n2 = (gNorm.xy * 2. - 1.) * 1.25; vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vUvp), s1 = dFdy(vUvp); vec3 p1 = cross(q1, normal), p0 = cross(normal, q0), T = p1 * s0.x + p0 * s1.x, B = p1 * s0.y + p0 * s1.y; float de = max(dot(T, T), dot(B, B)), sc = de == 0. ? 0. : inversesqrt(de); normal = normalize(T * sc * n2.x + B * sc * n2.y + normal * sqrt(max(.05, 1. - min(1., dot(n2, n2))))); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .62, .32) * seraLume * 1.05 * (.55 + .45 * dot(normal, normalize((viewMatrix * vec4(.35, .8, .3, 0.)).xyz)));
      if (tipo == 6) { vec3 V = normalize(vViewPosition), R = inverseTransformDirection(reflect(-V, normal), viewMatrix); float fr = pow(1. - saturate(dot(V, normal)), 3.); vec3 r = mix(vec3(.95, .97, 1.), mix(vec3(.62, .78, 1.), vec3(.12, .27, .64), smoothstep(.15, .9, R.y)), smoothstep(.10, .22, R.y)); totalEmissiveRadiance += r * gLente * .85 * (.62 + .38 * fr) + r * fr * .35; }`)
      .replace('#include <aomap_fragment>', LUCE)
  }
  d.onBeforeCompile = (s) => { Object.assign(s.uniforms, uniformi); testa(s); s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', DOVE + ' vec3 transformed = posato - nPosata * .012;') }
  m.customProgramCacheKey = () => 'genteMedia'; d.customProgramCacheKey = () => 'genteMediaOmbra'; return { m, d }
}

/** Una maglia sola per tutti. three.js la tratta come una BatchedMesh (disegno multiplo), ma gli elenchi li decide chi la possiede. */
class Tutti extends THREE.Mesh {
  constructor(g, m, d, padrona, posti) { super(g, m); this.isBatchedMesh = true; this._colorsTexture = null; this._multiDrawStarts = new Int32Array(posti); this._multiDrawCounts = new Int32Array(posti); this._multiDrawCount = 0; this.customDepthMaterial = d; this.frustumCulled = false; this.castShadow = this.receiveShadow = true; this.matrixAutoUpdate = false; this.userData.condivisa = true; this.p = padrona }
  raycast() {} // chi mira trova la persona, non la sua maglia
  onBeforeRender(r, s, camera) { this.p.elenca(this, camera, false, r) }
  onBeforeShadow(r, o, camera, luce) { this.p.elenca(this, luce, true, r) }
}
const TRONCO = new THREE.Frustum(), PV = new THREE.Matrix4(), PALLA = new THREE.Sphere(new THREE.Vector3(), 1.6), DOVE_C = new THREE.Vector3()
const coppia = () => { const m = [new THREE.Matrix4(), new THREE.Matrix4()]; return { m, setMatrixAt(i, M) { m[i].copy(M) }, getMatrixAt(i, M) { M.copy(m[i]) }, instanceMatrix: {}, userData: { forme: [null, null] }, geometry: null, visible: true } }

export class GenteMedia {
  /** corpi: il CorpiPista a cui fa da secondo livello; pezzi: le sue forbici (abito, testa, zaino, attrezzi, cavallo, colletto, cuci, mosse, senzaSci, paura). */
  constructor(corpi, pezzi, scena) {
    Object.assign(this, { corpi, pezzi, scena }); const { posti, vertici, indici } = MEDIA, v = posti * vertici, g = new THREE.BufferGeometry(), a = (n, A, q, norma) => { const b = new THREE.BufferAttribute(new A(v * q), q, norma); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b }
    this.A = { position: a('position', Int16Array, 4, false), normal: a('normal', Int8Array, 4, true), uvp: a('uvp', Uint16Array, 2, true), tinta: a('tinta', Uint8Array, 4, true), ossa4: a('ossa4', Uint8Array, 4, false), pesi4: a('pesi4', Uint8Array, 4, false) }
    this.I = new THREE.BufferAttribute(new Uint32Array(posti * indici), 1); this.I.setUsage(THREE.DynamicDrawUsage); g.setIndex(this.I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)
    this.D = new Float32Array(LARGA * posti * 4); this.T = new THREE.DataTexture(this.D, LARGA, posti, THREE.RGBAFormat, THREE.FloatType); this.T.needsUpdate = true; this.U = { mediaT: { value: this.T }, uPunto: { value: .0008 } }
    const { m, d } = materiali(this.U); this.maglia = new Tutti(g, m, d, this, posti); scena.add(this.maglia)
    this.libere = [...Array(posti).keys()].reverse(); this.di = new Map(); this.inCorso = new Map(); this.lavoro = null; this.guasti = 0; this.conto = { pose: 0, disegnate: 0, triangoli: 0, livelli: [0, 0, 0] }; this.occhio = { c: null, x: 0, y: 0, z: 0, ppm: 1272, pv: new THREE.Matrix4() }; this.ora = 0
  }
  get mb() { let b = this.D.byteLength + this.I.array.byteLength; for (const q of Object.values(this.A)) b += q.array.byteLength; return b / 1048576 }

  /** Cuce una persona. Torna la sua scheda. */
  cuoci(n) { if (n.media) return Promise.resolve(n.media); let q = this.inCorso.get(n); if (!q) this.inCorso.set(n, q = this.cuci(n).finally(() => this.inCorso.delete(n))); return q }
  async cuci(n) {
    const { pezzi: Z } = this, respiro = Z.respiro, C = n.stoffa, P = n.panni ?? Z.panni(n), spec = Z.abito(n, P, C); await K.caricaCorpi(); await K.caricaTrame(); await riduttore(); scheletro(); const k = C.bimbo ? .73 : 1
    const f = Z.cuci([{ ...spec, riga: 0 }], 1); let r, t0 = performance.now(); while (!(r = f.next()).done) if (r.value?.then) { await r.value; t0 = performance.now() } else if (performance.now() - t0 > 3) { await respiro(); t0 = performance.now() }
    let g = r.value; Z.cavallo(g); await respiro(); g = Z.colletto(g, spec.forma, 1); await respiro(); const corpo = pezziCorpo(g, spec, P); await respiro()
    // lo zaino è quello del corpo vero, cucito su questa stessa giacca (zaino-gente.js): spallacci e cinture seguono spalle e braccia anche da lontano
    let zaino = null; if (C.zaino) { const f = Z.zaino(P, C, 1, { g, forma: spec.forma, riga: 0, largo: Z.misuraSchiena(spec.forma)[0], sopra: Z.SOPRA + (C.piuma ? .004 : 0) }); let r; t0 = performance.now(); while (!(r = f.next()).done) if (performance.now() - t0 > 3) { await respiro(); t0 = performance.now() } const { geometria: G, materiale } = r.value; zaino = riduci(conOssa(pezzoRigido(G, materiale, new THREE.Matrix4(), 3, TIPO.liscio), G), QUANTI.zaino); Z.buttaZaino(G); await respiro() } g.dispose()
    const parti = [riduci(corpo.stoffe, QUANTI.corpo)]; await respiro(); if (corpo.cappuccio) parti.push(riduci(corpo.cappuccio, QUANTI.cappuccio)); if (corpo.capelli) { parti.push(riduci(corpo.capelli, QUANTI.capelli)); await respiro() }
    // testa e zaino seguono un osso solo: si portano nel suo riposo, così non serve un osso in più
    const posa = new PosaCorta(spec.forma, spec.scala), I = K.INDICE, capo = Z.misuraCapo(spec.forma), riposo = (osso) => new THREE.Vector3().fromArray(posa.r, I[osso] * 3), inv = 1 / spec.scala
    { const I_testa = riposo('Head').toArray(), T = Z.testa(P, C, 2, spec, capo), s = capo[1] * spec.scala; T.scale.setScalar(s); Z.lana?.(T, C, spec, capo); T.quaternion.set(0, 1, 0, 0); T.position.set(0, (capo[0] + .004) * spec.scala, (.01 * capo[1] - .004) * spec.scala); T.updateMatrixWorld(true); const base = new THREE.Matrix4().compose(riposo('Head'), new THREE.Quaternion(), new THREE.Vector3(inv, inv, inv)), L = { guscio: [], sotto: [], lente: [] }, lente = Z.lente(P, C)
      T.traverse((o) => { if (!o.isMesh || o.visible === false) return; const v = !!o.geometry.attributes.orlo, im = base.clone().multiply(o.matrixWorld); L[v ? 'lente' : o.material.isMeshPhysicalMaterial ? 'guscio' : 'sotto'].push(pezzoRigido(o.geometry, o.material, im, 5, v ? TIPO.lente : o.material.isMeshPhysicalMaterial ? TIPO.lucido : TIPO.liscio, v ? lente : null)) }); for (const k in L) if (L[k].length) { const u = unisci(L[k]); if (k === 'sotto') { const asse = I_testa[2]; let alto = -9; for (let i = 0; i < u.n; i++) alto = Math.max(alto, u.pos[i * 3 + 1]); for (let i = 0; i < u.n; i++) { const q = .006 * liscio(.05, .09, alto - u.pos[i * 3 + 1]) * liscio(.02, .07, u.pos[i * 3 + 2] - asse); for (let c = 0; c < 3; c++) u.pos[i * 3 + c] -= u.nor[i * 3 + c] * q } } /* l'imbottitura rientra dal bordo: a 60 metri, larga un punto, faceva una fascia scura in fronte. Solo davanti: dietro c'è l'elastico della maschera, che deve restare fuori */ parti.push(riduci(u, QUANTI[k], PRECISI)) } Z.buttaTesta(T); await respiro() }
    if (zaino) parti.push(zaino)
    { const A = Z.attrezzi(n.i, C), uno = new THREE.Matrix4(), mat = Z.materiaGente(); await mat.userData.pronta; const due = (g, tipo, da, q) => { const u = riduci(pezzoRigido(g, mat, uno, da, tipo), q); if (tipo === TIPO.lucido) imbianca(u); const v = { ...u, oss: u.oss.slice() }; for (let i = 0; i < v.n; i++) v.oss[i * 4] = da + 1; parti.push(u, v) } // si riduce uno e si copia: insieme, nello stesso posto, si confondevano
      if (C.tavola) parti.push(imbianca(riduci(pezzoRigido(A.assi[1], mat, uno, FERRI, TIPO.lucido), QUANTI.tavola))); else { due(A.assi[1], TIPO.lucido, FERRI, QUANTI.sci); due(A.aste[1], TIPO.asta, FERRI + 2, QUANTI.asta) } await respiro() }
    if (this.chiusa || !this.libere.length) return null; const o = { n, C, k, spec, media: true, riga: this.libere.pop(), P: posa, X: new Float32Array(83), g: n.corpo, maglie: [null, null], ferri: [], teste: [], mix: 0, pari: 0, chiama: false, L: 1, capo, cav: [new THREE.Vector3(), new THREE.Vector3()], qp: [new THREE.Quaternion(), new THREE.Quaternion()], da: null, prima: new Float32Array(NUMERI), poi: new Float32Array(NUMERI), quando: -1, dura: 0, liv: 1, cop: 0, vista: 0 }
    if (C.tavola) o.tavola = coppia(); else { o.sci = coppia(); o.aste = coppia() }; o.da = null; o.pezzi = this.riponi(o.riga, parti); const D = this.D, b = (o.riga * LARGA + MONDO + 4) * 4; D.set(corpo.dati, b); this.di.set(n, o); n.media = o; return o
  }
  /** Mette i pezzi nella casella della persona. Torna [da, quanti] in indici per ogni livello. */
  riponi(riga, parti) {
    const { vertici, indici } = MEDIA, A = this.A, v0 = riga * vertici, i0 = riga * indici; let v = 0, k = 0; const L = []; const n = parti.reduce((s, q) => s + q.n, 0); if (n > vertici) console.warn('[gente media]', n, 'vertici: la casella ne tiene', vertici)
    const basi = []; for (const q of parti) { basi.push(v); for (let i = 0; i < q.n && v < vertici; i++, v++) { const o = v0 + v; for (let c = 0; c < 3; c++) { A.position.array[o * 4 + c] = Math.max(-32767, Math.min(32767, Math.round(q.pos[i * 3 + c] * SCALA))); A.normal.array[o * 4 + c] = Math.round(q.nor[i * 3 + c] * 127) } A.uvp.array[o * 2] = Math.max(0, Math.min(1, q.uv[i * 2])) * 65535; A.uvp.array[o * 2 + 1] = Math.max(0, Math.min(1, q.uv[i * 2 + 1])) * 65535; for (let c = 0; c < 4; c++) { A.tinta.array[o * 4 + c] = q.tin[i * 4 + c]; A.ossa4.array[o * 4 + c] = q.oss[i * 4 + c]; A.pesi4.array[o * 4 + c] = c < 3 ? q.pes[i * 4 + c] : riga } } }
    for (let l = 0; l < 3; l++) { const da = k; parti.forEach((q, j) => { const I = q.livelli[l]; for (let i = 0; i < I.length && k + 3 <= indici; i += 3) { const a = basi[j] + I[i], b = basi[j] + I[i + 1], c = basi[j] + I[i + 2]; if (Math.max(a, b, c) >= vertici) continue; this.I.array[i0 + k++] = v0 + a; this.I.array[i0 + k++] = v0 + b; this.I.array[i0 + k++] = v0 + c } }); L.push([i0 + da, k - da]) }
    for (const q of Object.values(A)) { q.addUpdateRange(v0 * q.itemSize, vertici * q.itemSize); q.needsUpdate = true } this.I.addUpdateRange(i0, indici); this.I.needsUpdate = true; return Object.assign(L, { vertici: n })
  }
  togli(n) { const o = this.di.get(n); if (!o) return; this.di.delete(n); n.media = null; this.libere.push(o.riga); if (n.soloMedia) return vela(n, false); const lod = n.maglie?.[0]?.parent; if (lod && !(n.corpoVero?.copre >= 1)) lod.visible = true } // senza di me torna la figura leggera: se no, cambiando qualità, la gente spariva

  /** Quanto è lontano per l'occhio: metri veri, corretti da cannocchiale, mirino o cinepresa. Fuori dall'inquadratura conta di più. */
  apparente(n, dist) { const o = this.occhio; if (!o.c) return dist; const p = posto(n), l = Math.hypot(p.x - o.x, p.y - o.y, p.z - o.z); return Math.max(.1, Math.min(dist, l) * 1272 / o.ppm) }

  /** Una volta per quadro, quando tutti si sono mossi. */
  passo(lista, dt) {
    this.ora += dt; this.sporca = true; const O = this.occhio, fila = []; let attesa = null, dopo = null, vicino = 1e9; if (O.c) TRONCO.setFromProjectionMatrix(O.pv)
    for (const n of lista) {
      const o = n.media, lod = n.maglie[0].parent, vero = n.corpoVero; if (!siVede(n)) { if (!o && !dopo && n.stoffa && !n.ossuto && !ALTRI.has(n)) dopo = n; if (n.soloMedia) vela(n, false); if (!o && n.prepara && vicino > 200) { vicino = 200; attesa = n } if (o) { o.cop = 0; o.quando = -1; o.mix = 1 } continue }
      const p = posto(n), l = O.c ? Math.hypot(p.x - O.x, p.y + 1 - O.y, p.z - O.z) : 50
      if (!o) { if (n.stoffa && l < vicino && !n.ossuto) { vicino = l; attesa = n } continue }
      const suo = n.soloMedia && n.ossuto, strano = n.ossuto && !suo || n.azione && (n.azione.monco || n.azione.aperto || n.azione.perso), c = vero ? vero.copre ?? 1 : 0 // ferite e pezzi persi li sa mostrare solo il corpo vero, o la figura leggera
      if (strano) { o.cop = o.mix = 0; if (n.soloMedia) vela(n, false); else if (!vero && !n.ossuto) lod.visible = true; continue }
      // Tre figure, una posa sola. Dalla leggera: si nasce nella posa sua, a dissolvenza finita si prende la propria (cambio-presa.js). Col corpo vero: finché si vedono tutti e due la posa è la sua, osso per osso.
      if (vero && !vero.daMedia) { o.cop = o.mix = 0; o.quando = -1; continue } // è venuto dalla leggera: finisce il suo cambio con lei
      // chi non è inquadrato cambia di colpo
      if (vero) o.mix = 1; else if (o.mix < 1) o.mix = O.c && !TRONCO.intersectsSphere(PALLA.set(DOVE_C.copy(p).setY(p.y + .9), PALLA.radius)) ? 1 : o.mix < fineDissolvenza ? Math.min(1, o.mix + dt * 3) : l * 1272 / O.ppm > SUBITO ? Math.min(1, o.mix + dt) : 1; /* le maglie si scambiano in un lampo, a parità di posa; poi le braccia prendono la posa loro in tre quarti di secondo: in un quarto si vedevano saltare. Sotto i 25 metri niente attesa: il corpo vero, che aspetta la fine, deve entrare subito */ const nasce = Math.min(1, o.mix / fineDissolvenza)
      o.cop = vero ? (c >= 1 ? 0 : c > 0 ? -c - (vero.cose ? 2 : 0) : 2) : nasce >= 1 ? 2 : nasce; if (n.soloMedia) { vela(n, nasce >= 1); if (suo?.mix > 0) o.cop = suo.mix >= 1 ? 0 : -suo.mix - 2 } else lod.visible = nasce < 1; o.l = l; if (n.sfuma > 0 && !vero) o.cop = Math.min(o.cop, Math.max(0, 1 - n.sfuma)); if (!o.cop) { o.quando = -1; continue }
      if (vero) { this.copia(o, vero); continue }
      PALLA.center.set(p.x, p.y + .9, p.z); o.dentro = !O.c || TRONCO.intersectsSphere(PALLA); const ppm = O.ppm / Math.max(1, l)
      // quanto passa fra una posa e l'altra: chi è grande a ogni quadro, chi è piccolo quattro volte al secondo
      o.pari = o.chiama ? Math.min(1, o.pari + dt * 6) : 0; const subito = o.mix < 1 || o.chiama; o.chiama = false // il corpo vero sta per entrare: la posa mostrata, che è indietro di un attimo, si mette in pari
      const vuole = o.dentro ? ppm > 60 || subito ? 0 : ppm > 30 ? .045 : ppm > 17 ? .08 : ppm > 8 ? .16 : .25 : .5; const eta = this.ora - o.quando; if (o.quando < 0 || eta >= vuole * .98) fila.push([o.quando < 0 || subito ? 1e6 : (eta + dt) / (vuole + .012) * (o.dentro ? 1 : .2), o, vuole])
    }
    fila.sort((a, b) => b[0] - a[0]); let q = 0; for (const [, o, vuole] of fila) { if (q >= MEDIA.pose && !(o.quando < 0 && q < MEDIA.pose * 3)) break; q++; this.posa(o, vuole) } this.conto.pose = q
    // Chi deve ancora comparire si cuce quando nessuno in vista aspetta: nasce già con la figura sua e la leggera non si vede mai. Trenta caselle restano a chi arriva.
    if (!attesa && dopo && this.libere.length > MEDIA.riserva) attesa = dopo
    if (attesa && !this.libere.length) for (const q of this.di.keys()) if (!q.vivo && !ALTRI.has(q) && !this.inCorso.has(q)) { this.togli(q); break } // cassetto pieno: chi non si vede lascia il posto a chi si vede
    if (!this.lavoro && attesa && this.libere.length && this.guasti < 4) { const n = attesa; this.lavoro = this.cuoci(n).catch((e) => { this.guasti++; console.warn('[gente media]', e) }).finally(() => { this.lavoro = null }) }
  }
  /** La posa del corpo vero, com'è adesso: nel passaggio le due figure non si staccano di un millimetro. */
  copia(o, v) {
    o.P.ricopia(v.P); passaStato(v, o); if (o.tavola) o.tavola.setMatrixAt(0, (v.tavola.getMatrixAt(0, M4), M4)); else for (let i = 0; i < 2; i++) { v.sci.getMatrixAt(i, M4); o.sci.setMatrixAt(i, M4); v.aste.getMatrixAt(i, M4); o.aste.setMatrixAt(i, M4) }
    this.ferri(o); o.prima.set(o.P.fuori); o.poi.set(o.P.fuori); o.dura = 0; o.quando = this.ora
  }
  /** Sci e bastoni in coda alle ossa. */
  ferri(o) { const D = o.P.fuori, F = o.tavola ? [o.tavola.m[0]] : [...o.sci.m, ...o.aste.m]; F.forEach((m, i) => { const e = m.elements, b = (FERRI + i) * 12; for (let r = 0; r < 3; r++) { D[b + r * 4] = e[r]; D[b + r * 4 + 1] = e[4 + r]; D[b + r * 4 + 2] = e[8 + r]; D[b + r * 4 + 3] = e[12 + r] } }) }
  posa(o, vuole) {
    const n = o.n, Z = this.pezzi, primo = o.quando < 0, dt = primo ? 0 : Math.min(.3, this.ora - o.quando); o.dt = dt
    this.corpi.posa(o, n.maglie[0].morphTargetInfluences, n.forma === 'fila' ? Z.fila(n, o.k) : n.forma === 'soccorso' ? Z.senzaSci(o.k, o.C) : n.forma === 'paura' ? Z.paura(n.tavola, o.k) : Z.mosse(n.tavola, n.forma === 'ferma', o.k), n)
    this.ferri(o); const D = o.P.fuori
    if (!primo && o.pari > 0 && o.pari < 1) { const R = this.mezzo(o); for (let i = 0; i < NUMERI; i++) D[i] = R[i] + (D[i] - R[i]) * o.pari }
    if (primo || !vuole) { o.prima.set(D); o.poi.set(D); o.dura = 0 } else { this.mezzo(o); o.prima.set(o.ora_); o.poi.set(D); o.dura = Math.max(dt, vuole) } o.quando = this.ora
  }
  /** Dove sono le ossa adesso, fra l'ultima posa e quella prima. */
  mezzo(o) { const A = o.prima, B = o.poi, R = o.ora_ ??= new Float32Array(NUMERI), t = o.dura ? Math.min(1, (this.ora - o.quando) / o.dura) : 1; if (t >= 1) R.set(B); else for (let i = 0; i < NUMERI; i++) R[i] = A[i] + (B[i] - A[i]) * t; return R }

  /** Prima del primo disegno del quadro: ossa e posto di ognuno nell'immagine piccola. */
  scrivi() {
    this.sporca = false; const D = this.D
    for (const o of this.di.values()) { if (!o.cop || !o.n.vivo || o.n.nascosta) continue; const b = o.riga * LARGA * 4, w = b + MONDO * 4, e = o.n.corpo.matrixWorld.elements; D.set(this.mezzo(o), b); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) D[w + r * 4 + c] = e[c * 4 + r]; D[w + 12] = o.cop }
    this.T.needsUpdate = true
  }
  elenca(maglia, camera, ombra, r) {
    if (this.sporca) this.scrivi(); const O = this.occhio, S = maglia._multiDrawStarts, N = maglia._multiDrawCounts, L = this.conto; let q = 0; PV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); TRONCO.setFromProjectionMatrix(PV); let ppm = O.ppm
    if (!ombra) { DOVE_C.setFromMatrixPosition(camera.matrixWorld); const H = r.getRenderTarget()?.height ?? r.domElement.height; ppm = H * .5 * camera.projectionMatrix.elements[5]; this.U.uPunto.value = 1 / ppm; if (camera.isPerspectiveCamera && !camera.userData.occhio && H > 300) { O.c = camera; O.x = DOVE_C.x; O.y = DOVE_C.y; O.z = DOVE_C.z; O.ppm = ppm * 1080 / H; O.pv.copy(PV) } L.triangoli = 0; L.livelli = [0, 0, 0] } else DOVE_C.set(O.x, O.y, O.z)
    for (const o of this.di.values()) {
      const n = o.n; if (!o.cop || !siVede(n)) continue; const e = n.corpo.matrixWorld.elements, l = Math.hypot(e[12] - DOVE_C.x, e[13] - DOVE_C.y, e[14] - DOVE_C.z); if (ombra && l > MEDIA.ombra * Math.max(1, ppm / 1272)) continue
      PALLA.center.set(e[12], e[13] + .9, e[14]); if (!TRONCO.intersectsSphere(PALLA)) continue; let k; const u = ppm / Math.max(.5, l)
      if (ombra) k = l < 16 ? 1 : 2; else { k = o.liv; if (u > MEDIA.fini * (k === 0 ? .92 : 1.08)) k = 0; else if (u > MEDIA.medie * (k <= 1 ? .92 : 1.08)) k = 1; else k = 2; o.liv = k; L.livelli[k]++; L.triangoli += o.pezzi[k][1] / 3 }
      S[q] = o.pezzi[k][0] * 4; N[q] = o.pezzi[k][1]; q++
    }
    maglia._multiDrawCount = q; if (!ombra) L.disegnate = q
  }
  chiudi() { this.chiusa = true; for (const n of [...this.di.keys()]) this.togli(n); this.maglia.removeFromParent(); this.maglia.geometry.dispose(); this.maglia.material.dispose(); this.maglia.customDepthMaterial.dispose(); this.T.dispose() }
}
