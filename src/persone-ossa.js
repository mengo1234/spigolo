// Lo scheletro delle persone: rotazioni rispetto al riposo (assi del mondo: x sinistra, y su, z davanti), cinematica inversa, dita e viso.
// Niente oggetti creati mentre si gioca: tutto in vettori già pronti.
import { PIEDE } from './scarpe-gente.js'
/** L'osso del piede guarda in dentro di tanto rispetto alla scarpa: la suola rotola attorno al suo asse, non a quello del corpo. */
export const VERSO_OSSO = .28
import { misura } from './pieghe.js'
import { molleggia } from './orli.js'
import { misuraViso, VISO } from './muscoli-viso.js'
import { NOSSA, ORDINE, PADRE, INDICE, scheletro, datiOssa, RIGA, comune } from './persone-corpo.js'
const T = new Float64Array(64)
// Seno e coseno degli angoli piccoli (sotto 46°): dita, viso e schiena ne chiedono più di cento a persona per quadro. Errore sotto un decimiliardesimo, meno di quanto tiene un Float32.
const PICCOLO = .8
const seno = (a) => { if (a > PICCOLO || a < -PICCOLO) return Math.sin(a); const q = a * a; return a * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110))))) }
const coseno = (a) => { if (a > PICCOLO || a < -PICCOLO) return Math.cos(a); const q = a * a; return 1 - q / 2 * (1 - q / 12 * (1 - q / 30 * (1 - q / 56 * (1 - q / 90 * (1 - q / 132))))) }
export const qAsse = (o, i, x, y, z, a) => { const s = seno(a / 2); o[i] = x * s; o[i + 1] = y * s; o[i + 2] = z * s; o[i + 3] = coseno(a / 2) }
export function qPer(o, i, a, ia, b, ib) { const ax = a[ia], ay = a[ia + 1], az = a[ia + 2], aw = a[ia + 3], bx = b[ib], by = b[ib + 1], bz = b[ib + 2], bw = b[ib + 3]; o[i] = aw * bx + ax * bw + ay * bz - az * by; o[i + 1] = aw * by - ax * bz + ay * bw + az * bx; o[i + 2] = aw * bz + ax * by - ay * bx + az * bw; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz }
export function ruota(o, i, q, k, x, y, z) { const a = q[k], b = q[k + 1], c = q[k + 2], w = q[k + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[i] = x + w * tx + b * tz - c * ty; o[i + 1] = y + w * ty + c * tx - a * tz; o[i + 2] = z + w * tz + a * ty - b * tx }
// qui la radice e non Math.hypot: stesso risultato a meno dell'ultima cifra, e costa un decimo (sono venti chiamate a persona per quadro)
const lungo = (r, a, b) => { const x = r[b] - r[a], y = r[b + 1] - r[a + 1], z = r[b + 2] - r[a + 2]; return Math.sqrt(x * x + y * y + z * z) }
function qTra(o, i, ax, ay, az, bx, by, bz) {   // la rotazione più corta che porta a su b (non normalizzati)
  const la = Math.sqrt(ax * ax + ay * ay + az * az) || 1, lb = Math.sqrt(bx * bx + by * by + bz * bz) || 1; ax /= la; ay /= la; az /= la; bx /= lb; by /= lb; bz /= lb; let w = 1 + ax * bx + ay * by + az * bz, x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx
  if (w < 1e-5) { x = -ay; y = ax; z = 0; if (Math.abs(x) + Math.abs(y) < 1e-3) { x = 0; y = -az; z = ay }; w = 0 } const l = Math.sqrt(x * x + y * y + z * z + w * w); o[i] = x / l; o[i + 1] = y / l; o[i + 2] = z / l; o[i + 3] = w / l
}
/** Chi ha un arto rotto o perso: arti.js corregge la riga appena scritta. */
export const RITOCCHI = { fa: null }
export class Posa {
  constructor(forma = {}, scala = 1) {
    this.q = new Float32Array(NOSSA * 4); this.r = scheletro(forma); this.R = new Float32Array(NOSSA * 4); this.forma = forma; this.P = new Float32Array(NOSSA * 3); this.scala = scala
    { const A = INDICE.AngoloS * 3, O = INDICE.OcchioS * 3; this.mimica = new Float32Array(8); misuraViso([this.r[A], this.r[A + 1]], [this.r[O], this.r[O + 1]], this.misure = [0, 0, 0]); this.mimica.set(this.misure, 4); this.lieve = 1 - 0.18 * (forma.bambino || 0) } this.tenero = 1 + 0.25 * Math.min(1, (forma.donna || 0) + (forma.bambino || 0)) // sui visi giovani e morbidi il broncio si legge meno: gli angoli della bocca partono più in su
    this.x = this.y = this.z = 0; this.giro = this.piega = this.lato = 0; this.su = 0; this.azzera()   // radice: piedi a terra, giro attorno a y
    const d = (a, b) => Math.hypot(this.r[a * 3] - this.r[b * 3], this.r[a * 3 + 1] - this.r[b * 3 + 1], this.r[a * 3 + 2] - this.r[b * 3 + 2]), I = INDICE
    this.L = { braccio: d(I.L_UpperArm, I.L_Forearm), avambraccio: d(I.L_Forearm, I.L_Hand), coscia: d(I.L_Thigh, I.L_Calf), stinco: d(I.L_Calf, I.L_Foot), bacino: this.r[I.Pelvis * 3 + 1], caviglia: this.r[I.L_Foot * 3 + 1] }
    this.bx = 0; this.by = 0; this.bz = 0            // spostamento del bacino rispetto al riposo
    // la mano: verso delle dita, normale del palmo e, per ogni falange, l'asse su cui si chiude
    this.M = {}; const r = this.r, vet = (a, b) => [r[b * 3] - r[a * 3], r[b * 3 + 1] - r[a * 3 + 1], r[b * 3 + 2] - r[a * 3 + 2]], cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }
    for (const l of ['L', 'R']) { const h = I[l + '_Hand'], s = l === 'L' ? 1 : -1, d = uni(vet(h, I[l + '_Finger2'])); let n = uni(cro(d, vet(I[l + '_Finger1'], I[l + '_Finger4']))); if (n[0] * -s - n[1] * .4 < 0) n = n.map((v) => -v); const f = []
      for (let k = 0; k < 5; k++) for (let g = 0; g < 3; g++) { const a = I[`${l}_Finger${k}${g || ''}`], b = g < 2 ? I[`${l}_Finger${k}${g + 1}`] : a, da = g < 2 ? a : I[`${l}_Finger${k}1`], v = uni(vet(da, b)); f.push({ i: a, k, g, asse: uni(cro(v, k ? n : uni([n[0] * .5 + (r[I[l + '_Finger4'] * 3] - r[I[l + '_Finger1'] * 3]) * 9, n[1] * .5 + (r[I[l + '_Finger4'] * 3 + 1] - r[I[l + '_Finger1'] * 3 + 1]) * 9, n[2] * .5 + (r[I[l + '_Finger4'] * 3 + 2] - r[I[l + '_Finger1'] * 3 + 2]) * 9]))) }) }
      // Gli indici non cambiano con la posa. Cercali una sola volta, quando nasce il personaggio.
      this.M[l] = { d, n, f, mano: h, braccio: I[l + '_UpperArm'], avambraccio: I[l + '_Forearm'], coscia: I[l + '_Thigh'], stinco: I[l + '_Calf'], piede: I[l + '_Foot'], punta: I[l + '_Toe0'] }
    }
  }
  azzera() { const q = this.q; for (let i = 0; i < NOSSA; i++) { q[i * 4] = q[i * 4 + 1] = q[i * 4 + 2] = 0; q[i * 4 + 3] = 1 } this.bx = this.by = this.bz = 0 }
  // qPer legge i due fattori prima di scrivere. Così ogni rotazione evita una vista temporanea di 4 valori.
  /** Rotazione di un osso in gradi: piega (x, avanti +), giro (y), lato (z). Si somma a quella che c'è. */
  gira(osso, x, y = 0, z = 0) { const i = (typeof osso === 'number' ? osso : INDICE[osso]) * 4, k = Math.PI / 180; if (y) { qAsse(T, 0, 0, 1, 0, y * k); qPer(this.q, i, this.q, i, T, 0) } if (x) { qAsse(T, 0, 1, 0, 0, x * k); qPer(this.q, i, this.q, i, T, 0) } if (z) { qAsse(T, 0, 0, 0, 1, z * k); qPer(this.q, i, this.q, i, T, 0) } return this }
  /** Posizioni e rotazioni di tutte le ossa nello spazio della persona (origine fra i piedi, scala 1). */
  avanti(da = 0, ordine = ORDINE) {
    const { q, r, R, P } = this
    for (let k = da; k < ordine.length; k++) { const i = ordine[k], p = PADRE[i], a = i * 3, b = i * 4
      if (p < 0) { P[a] = r[a] + this.bx; P[a + 1] = r[a + 1] + this.by; P[a + 2] = r[a + 2] + this.bz; for (let c = 0; c < 4; c++) R[b + c] = q[b + c] } else { ruota(P, a, R, p * 4, r[a] - r[p * 3], r[a + 1] - r[p * 3 + 1], r[a + 2] - r[p * 3 + 2]); P[a] += P[p * 3]; P[a + 1] += P[p * 3 + 1]; P[a + 2] += P[p * 3 + 2]; qPer(R, b, R, p * 4, q, b) } }
    return this
  }
  /** Fissa la rotazione nel mondo di un osso (dopo avanti()): ricalcola la locale. */
  _mondo(i, k) { const p = PADRE[i], R = this.R; if (p < 0) { for (let c = 0; c < 4; c++) this.q[i * 4 + c] = T[k + c] } else { T[60] = -R[p * 4]; T[61] = -R[p * 4 + 1]; T[62] = -R[p * 4 + 2]; T[63] = R[p * 4 + 3]; qPer(this.q, i * 4, T, 60, T, k) } for (let c = 0; c < 4; c++) R[i * 4 + c] = T[k + c] }
  _figlio(i, f) { const { r, R, P } = this; ruota(P, f * 3, R, i * 4, r[f * 3] - r[i * 3], r[f * 3 + 1] - r[i * 3 + 1], r[f * 3 + 2] - r[i * 3 + 2]); P[f * 3] += P[i * 3]; P[f * 3 + 1] += P[i * 3 + 1]; P[f * 3 + 2] += P[i * 3 + 2] }
  /** Due ossa verso un punto: a→b→c arriva a (x,y,z); il gomito/ginocchio guarda verso (px,py,pz). Chiede avanti() già fatto; aggiorna la catena. */
  due(a, b, c, x, y, z, px, py, pz, quanto = 1) {
    const { r, P } = this, ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2]; if (quanto < 1) { x = P[c * 3] + (x - P[c * 3]) * quanto; y = P[c * 3 + 1] + (y - P[c * 3 + 1]) * quanto; z = P[c * 3 + 2] + (z - P[c * 3 + 2]) * quanto }
    const l1 = lungo(r, a * 3, b * 3), l2 = lungo(r, b * 3, c * 3); let dx = x - ax, dy = y - ay, dz = z - az, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4; const tesa = l1 + l2, da = a === INDICE.L_UpperArm || a === INDICE.R_UpperArm ? .95 : this.morbida ? .975 : 9, D = d > tesa * da ? tesa * (da + (.995 - da) * (1 - Math.exp((da - d / tesa) / (.995 - da)))) : Math.min(tesa * .998, Math.max(Math.abs(l1 - l2) * 1.02 + .02, d)); /* gambe e braccia non arrivano mai dritte di schianto: il gomito si stende piano. In pista no: il piede deve arrivare allo sci */ dx /= d; dy /= d; dz /= d
    const k = px * dx + py * dy + pz * dz; let ex = px - k * dx, ey = py - k * dy, ez = pz - k * dz; const e = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1; ex /= e; ey /= e; ez /= e; const co = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), u = l1 * co, h = l1 * Math.sqrt(Math.max(0, 1 - co * co)), gx = dx * u + ex * h, gy = dy * u + ey * h, gz = dz * u + ez * h
    this._punta(a, b, gx, gy, gz); this._punta(b, c, dx * D - gx, dy * D - gy, dz * D - gz)
  }
  _punta(i, f, tx, ty, tz) {
    const { R, r } = this
    qPer(T, 24, R, PADRE[i] * 4, this.q, i * 4); ruota(T, 28, T, 24, r[f * 3] - r[i * 3], r[f * 3 + 1] - r[i * 3 + 1], r[f * 3 + 2] - r[i * 3 + 2]); qTra(T, 32, T[28], T[29], T[30], tx, ty, tz); qPer(T, 36, T, 32, T, 24)
    // L'IK riparte dalla rotazione precedente. Sui turni lunghi, senza normalizzazione,
    // l'errore dei Float32 si accumula dal braccio all'avambraccio fino a deformare il palmo.
    const norma = T[36] * T[36] + T[37] * T[37] + T[38] * T[38] + T[39] * T[39]
    if (Math.abs(norma - 1) > 1e-6 && norma > 0) {
      const k = 1 / Math.sqrt(norma)
      T[36] *= k; T[37] *= k; T[38] *= k; T[39] *= k
    }
    this._mondo(i, 36); this._figlio(i, f)
  }
  /** Mano verso un punto (spazio della persona). lato 'L' | 'R'. gomito: direzione. */
  mano(lato, x, y, z, gx = lato === 'L' ? .5 : -.5, gy = -1, gz = -.45, quanto = 1) { const m = this.M[lato]; z += this._davanti(x, y, z); this._spalla(m, lato === 'L' ? 1 : -1, x, y, z, quanto); this._svita(m.braccio); this._svita(m.avambraccio); this.due(m.braccio, m.avambraccio, m.mano, x, y, z, gx, gy, gz, quanto) }
  /** La superficie davanti del busto all'altezza y, senza seno né pancia: la stessa di _davanti. */
  davantiA(y) { const a = INDICE.Spine2 * 3; ruota(T, 44, this.R, INDICE.Spine2 * 4, 0, 0, 1); return this.P[a + 2] + (T[46] < .5 ? 0 : T[45] / T[46] * (y - this.P[a + 1]) * -1) + .230 }
  /** Quanto portare avanti una mano che finirebbe dentro il petto o la pancia di chi la muove: le azioni sono scritte per un busto solo, le corporature sono tante. */
  _davanti(x, y, z) {
    const f = this.forma; if (f.nudo && !f.donna) return 0; const i = INDICE.Spine2, a = i * 3, dy = y - this.P[a + 1]; if (dy > .10 || dy < -.42) return 0; ruota(T, 44, this.R, i * 4, 0, 0, 1); if (T[46] < .5) return 0
    const L = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) } // tutto entra ed esce morbido: con gli spigoli la mano di chi cammina scattava
    const d = f.bambino ? 0 : f.donna || 0, w = L(1 - (Math.abs(x - this.P[a]) - .11) / .10) * L((.10 - dy) / .06) * L((dy + .42) / .10), pe = d * (.030 + .055 * (f.petto ?? .5)) * Math.exp(-(((dy + .06) / .13) ** 2)), pa = f.bambino ? 0 : .075 * (f.pancia || 0) * Math.exp(-(((dy + .27) / .16) ** 2)) + .02 * Math.max(0, f.robusto || 0)
    const z0 = this.P[a + 2] - T[45] / T[46] * -dy * -1 + .230 + pe + pa, h = .02, t = z0 + .05 - z, u = t < -h ? 0 : t > h ? t : (t + h) * (t + h) / (4 * h); return u * 2 / 3 * w * L((z - z0 + .26) / .20) // due mani una sull'altra restano una sull'altra; quella che passa accanto al fianco non viene spinta
  }
  /** A braccio alzato clavicola e scapola salgono col braccio: senza, tutta l'alzata cadeva sul deltoide e l'ascella tirava il fianco. Aggiunge solo quello che manca, così chiamarla due volte non somma. */
  _spalla(m, s, x, y, z, quanto) {
    const { r, R, P, q } = this, a = m.braccio, c = PADRE[a], l = this.L.braccio + this.L.avambraccio, su = (y - P[a * 3 + 1]) / l, dav = Math.min(1, Math.max(0, (z - P[a * 3 + 2] - .04) / .14)), tr = Math.min(1, Math.max(0, (.10 - s * x) / .16)), oltre = tr * tr * (3 - 2 * tr) * dav * dav * (3 - 2 * dav) * quanto; if (oltre > .001) { this.gira(c, 0, -s * 15 * oltre, 0); qPer(R, c * 4, R, PADRE[c] * 4, q, c * 4); this._figlio(c, a) } /* la mano che passa davanti al petto porta avanti la spalla */ if (su < .12) return
    const t = Math.min(1, (su - .12) / .80), vuole = 33 * t * t * (3 - 2 * t) * quanto, ha = 2 * Math.atan2(q[c * 4 + 2], q[c * 4 + 3]) * 180 / Math.PI * s, manca = vuole - Math.max(0, ha); if (manca < .05) return
    this.gira(c, 0, 0, s * manca); qPer(R, c * 4, R, PADRE[c] * 4, q, c * 4); this._figlio(c, a)
  }
  /** Orienta la mano: le dita verso (dx,dy,dz), il palmo verso (px,py,pz). */
  palmo(lato, dx, dy, dz, px, py, pz, quanto = 1) {
    const { mano: i, d: vd, n: vn } = this.M[lato]; qTra(T, 8, vd[0], vd[1], vd[2], dx, dy, dz)
    ruota(T, 12, T, 8, vn[0], vn[1], vn[2]); const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; const k1 = T[12] * dx + T[13] * dy + T[14] * dz, k2 = px * dx + py * dy + pz * dz, ux = T[12] - k1 * dx, uy = T[13] - k1 * dy, uz = T[14] - k1 * dz, vx = px - k2 * dx, vy = py - k2 * dy, vz = pz - k2 * dz, an = Math.atan2(dx * (uy * vz - uz * vy) + dy * (uz * vx - ux * vz) + dz * (ux * vy - uy * vx), ux * vx + uy * vy + uz * vz); qAsse(T, 16, dx, dy, dz, an); qPer(T, 40, T, 16, T, 8)
    if (quanto < 1) { let d = 0; for (let c = 0; c < 4; c++) d += T[40 + c] * this.R[i * 4 + c]; const g = d < 0 ? -1 : 1; let n = 0; for (let c = 0; c < 4; c++) { T[40 + c] = this.R[i * 4 + c] * (1 - quanto) + T[40 + c] * g * quanto; n += T[40 + c] ** 2 } n = Math.sqrt(n); for (let c = 0; c < 4; c++) T[40 + c] /= n } this._mondo(i, 40)
  }
  /** Rotazione di un osso nello spazio della persona, a cose fatte (dopo mano o palmo). */
  orienta(i, x, y, z, w) { T[40] = x; T[41] = y; T[42] = z; T[43] = w; this._mondo(i, 40) }
  /** La gamba riparte ogni volta dal riposo. Se riparte dal quadro prima, camminando la coscia si avvita di qualche decimo di grado a passo e dopo due minuti è girata del tutto: le righe del fianco finiscono davanti (prove/gambe-dritte.mjs). */
  _dritta(i) { const q = this.q; i *= 4; q[i] = q[i + 1] = q[i + 2] = 0; q[i + 3] = 1 }
  /** Il braccio invece torna verso il riposo un poco a quadro: in due minuti si avvitava di 120 gradi, e ripartendo da zero ogni volta la manica girava di scatto quando la mano sale dalla parte opposta (prove/braccia-dritte.mjs). */
  _svita(i) { const q = this.q; i *= 4; const w = q[i + 3] < 0 ? -1 : 1, x = q[i] * .95, y = q[i + 1] * .95, z = q[i + 2] * .95, v = q[i + 3] * .95 + .05 * w, l = 1 / (Math.sqrt(x * x + y * y + z * z + v * v) || 1); q[i] = x * l; q[i + 1] = y * l; q[i + 2] = z * l; q[i + 3] = v * l }
  /** Piede: caviglia sul punto (altezza della suola), punta girata di `verso` gradi, suola inclinata di `punta` gradi (+ = in punta). */
  piede(lato, x, y, z, verso = 0, punta = 0, gx = 0, gz = 1, quanto = 1, gy = .15) {
    const m = this.M[lato], s = lato === 'L' ? 1 : -1, a = verso * Math.PI / 180, b = punta * Math.PI / 180, h = this.L.caviglia; this._dritta(m.coscia); this._dritta(m.stinco); this.morbida = true; this.due(m.coscia, m.stinco, m.piede, x + Math.sin(a - s * VERSO_OSSO) * h * Math.sin(b), y + h * Math.cos(b), z + Math.cos(a - s * VERSO_OSSO) * h * Math.sin(b), gx + Math.sin(a) * .8, gy, gz, quanto); this.morbida = false; qAsse(T, 8, 0, 1, 0, a - s * VERSO_OSSO); qAsse(T, 12, 1, 0, 0, b); qPer(T, 40, T, 8, T, 12); this._mondo(m.piede, 40)
    qAsse(this.q, m.punta * 4, Math.cos(PIEDE.gira), 0, -s * Math.sin(PIEDE.gira), -Math.min(.62, Math.max(0, b) * .85)) // spingendo, le dita restano a terra: la scarpa morbida si piega
  }
  /** Dita: chiusura 0 (tese) .. 1 (pugno); largo = il diametro di quello che tengono, così la presa non lo attraversa. */
  dita(lato, chiuse, pollice = chiuse, sparse = 0) { const F = this.M[lato].f; for (let j = 0; j < 15; j++) { const { i, k, g, asse } = F[j], a = k ? chiuse * (g === 0 ? 64 : g === 1 ? 84 : 50) * (1 + (k - 2.5) * .05) : pollice * (g === 0 ? 30 : 34); qAsse(this.q, i * 4, asse[0], asse[1], asse[2], a * Math.PI / 180); if (!g && k && sparse) this.gira(i, 0, (k - 2.4) * (lato === 'L' ? -1 : 1) * sparse * 9) } }
  /** Dita una per una (src/mani.js): P = 21 gradi. 0..11 le tre falangi di indice, medio, anulare e mignolo; 12..15 quanto ognuno va verso il pollice; 16 pollice contro il palmo, 17 verso l'indice, 18..20 le sue falangi. */
  presa(lato, P) {
    const M = this.M[lato], { d, n } = M, k = Math.PI / 180, q = this.q; if (!M.apre) { const I = INDICE, r = this.r, a = I[lato + '_Finger4'] * 3, b = I[lato + '_Finger1'] * 3, v = [r[b] - r[a], r[b + 1] - r[a + 1], r[b + 2] - r[a + 2]], s = v[0] * d[0] + v[1] * d[1] + v[2] * d[2], y = v.map((x, i) => x - d[i] * s), l = Math.hypot(...y), c = (e, f) => [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (let i = 0; i < 3; i++) y[i] /= l; M.apre = c(d, y); M.contro = c(y, n) }
    for (const { i, k: f, g, asse } of M.f) { const o = i * 4; qAsse(q, o, asse[0], asse[1], asse[2], (f ? P[(f - 1) * 3 + g] : P[18 + g]) * k); if (g) continue; const { apre: a, contro: c } = M; qAsse(T, 0, a[0], a[1], a[2], (f ? P[11 + f] : P[17]) * k); qPer(T, 4, T, 0, q, o); if (f) for (let z = 0; z < 4; z++) q[o + z] = T[4 + z]; else { qAsse(T, 0, c[0], c[1], c[2], P[16] * k); qPer(T, 8, T, 0, T, 4); for (let z = 0; z < 4; z++) q[o + z] = T[8 + z] } }
  }
  /** Rotazione locale di un osso da tre angoli in gradi (piega x, giro y, lato z), senza sommarsi a quella di prima. */
  metti(osso, x, y, z) { const i = typeof osso === 'number' ? osso * 4 : INDICE[osso] * 4, k = Math.PI / 360, a = seno(x * k), b = coseno(x * k), c = seno(y * k), d = coseno(y * k), e = seno(z * k), f = coseno(z * k), q = this.q; q[i] = a * d * f + b * c * e; q[i + 1] = b * c * f - a * d * e; q[i + 2] = b * d * e - a * c * f; q[i + 3] = b * d * f + a * c * e }
  /** Il viso: tutto 0..1 tranne sguardo (gradi). */
  cigliaSu = 0 // quanto alza i peli delle sopracciglia la testa da vicino, che ha l'arcata più alta (visi-vicini.js)
  viso({ bocca = 0, sorriso = 0, occhi = 0, stupore = 0, broncio = 0, sx = 0, sy = 0 }) {
    { const e = this.faccia ??= new Float32Array(5); e[0] = bocca; e[1] = sorriso; e[2] = occhi; e[3] = stupore; e[4] = broncio; this.sguardoY = sy } // la legge la testa da vicino (visi-vicini.js)
    const q = this.q, I = INDICE, r = (o, x, y = 0, z = 0) => { const i = I[o] * 4; q[i] = q[i + 1] = q[i + 2] = 0; q[i + 3] = 1; this.gira(o, x, y, z) }; r('Mandibola', bocca * 21); const s = this.sposta ??= new Float32Array(NOSSA * 3); const m = (o, x, y, z) => { const i = I[o] * 3; s[i] = x; s[i + 1] = y; s[i + 2] = z }
    broncio = Math.min(1.7, broncio * this.tenero); const M = this.mimica, pena = Math.min(1, 1.4 * Math.min(broncio, stupore)), ira = Math.max(0, broncio - 1.6 * stupore); M[0] = sorriso * this.lieve; M[1] = sorriso * Math.min(1, bocca * 8) * this.lieve; M[2] = pena * this.lieve; M[3] = Math.min(1.3, ira) * this.lieve // broncio da solo: sopracciglia giù in mezzo. Con lo stupore: su in mezzo, è paura
    for (const [l, k] of [['S', 1], ['D', -1]]) { r('Sopra' + l, 0, 0, k * (13 * ira - 17 * pena)); r('Palpebra' + l, occhi * 36 - stupore * 6 + 2 + sorriso * 2 + sy * .4); r('Occhio' + l, sy, sx); m('Sopra' + l, k * broncio * -.003, stupore * .0075 - broncio * .005 * (1 - pena) + sorriso * .0012 + this.cigliaSu, 0); m('Angolo' + l, -k * bocca * .003 * Math.max(0, 1 - sorriso), sorriso * .0008 - broncio * .0020, 0) } m('Labbro', 0, 0, 0)
  }
  /** Scrive la persona nella texture delle ossa. */
  scrivi(riga) {
    const { R, P, r, scala: k, sposta: s } = this, D = datiOssa; let o = riga * RIGA; for (let i = 0; i < 8; i++) D[o + VISO * 4 + i] = this.mimica[i] /* i muscoli del viso: muscoli-viso.js */; qAsse(T, 0, 0, 1, 0, this.giro); if (this.piega || this.lato) { qAsse(T, 4, 1, 0, 0, this.piega); qPer(T, 8, T, 0, T, 4); qAsse(T, 4, 0, 0, 1, this.lato); qPer(T, 0, T, 8, T, 4) }
    for (let i = 0; i < NOSSA; i++, o += 12) {
      qPer(T, 12, T, 0, R, i * 4); const x = T[12], y = T[13], z = T[14], w = T[15], a = i * 3; let px = P[a], py = P[a + 1], pz = P[a + 2]; if (s && (s[a] || s[a + 1] || s[a + 2])) { ruota(T, 24, R, PADRE[i] * 4, s[a], s[a + 1], s[a + 2]); px += T[24]; py += T[25]; pz += T[26] } ruota(T, 20, T, 0, px, py, pz); const rx = r[a], ry = r[a + 1], rz = r[a + 2]
      const m0 = (1 - 2 * (y * y + z * z)) * k, m1 = 2 * (x * y - z * w) * k, m2 = 2 * (x * z + y * w) * k, m4 = 2 * (x * y + z * w) * k, m5 = (1 - 2 * (x * x + z * z)) * k, m6 = 2 * (y * z - x * w) * k, m8 = 2 * (x * z - y * w) * k, m9 = 2 * (y * z + x * w) * k, m10 = (1 - 2 * (x * x + y * y)) * k
      D[o] = m0; D[o + 1] = m1; D[o + 2] = m2; D[o + 3] = this.x + T[20] * k - (m0 * rx + m1 * ry + m2 * rz); D[o + 4] = m4; D[o + 5] = m5; D[o + 6] = m6; D[o + 7] = this.y + T[21] * k - (m4 * rx + m5 * ry + m6 * rz); D[o + 8] = m8; D[o + 9] = m9; D[o + 10] = m10; D[o + 11] = this.z + T[22] * k - (m8 * rx + m9 * ry + m10 * rz)
    }
    this._aria(riga); for (let j = 0; j < 2; j++) this._aiuto(D, o + j * 12, INDICE[j ? 'R_Clavicle' : 'L_Clavicle'], INDICE[j ? 'R_UpperArm' : 'L_UpperArm'], k)
    if (!(D[riga * RIGA + 863] > .5 && D[riga * RIGA + 860] > 1.5)) misura(r, R, D, riga * RIGA, INDICE); this._orli = molleggia(this._orli, D, riga * RIGA, INDICE, comune.ora.value); if (this.guasti) RITOCCHI.fa?.(this, riga); manda(riga)
  }
  /** Chi si sposta con tutto il gruppo (sci, seggiovia): da chiamare prima di scrivi() con l'oggetto che lo porta, così i capelli sentono la velocità. */
  marcia(g) { const e = g.matrixWorld.elements, t = comune.ora.value, m = this._m ??= { x: e[12], y: e[13], z: e[14], t, v: [0, 0, 0] }, dt = t - m.t; if (dt < .004) return; const v = [e[12] - m.x, e[13] - m.y, e[14] - m.z].map((x) => x / dt), l = Math.hypot(...v), k = Math.min(1, dt * 5); m.x = e[12]; m.y = e[13]; m.z = e[14]; m.t = t; if (l > 45 || dt > .5) return; const s = Math.hypot(e[0], e[1], e[2]) || 1; for (let a = 0; a < 3; a++) m.v[a] += ((v[0] * e[a * 4] + v[1] * e[a * 4 + 1] + v[2] * e[a * 4 + 2]) / s - m.v[a]) * k }
  /** L'aria che sente la testa muovendosi: contraria al suo moto (cella 207 della riga: x y z, e in w la brina). La somma al vento la fa il disegno. */
  _aria(riga) { const i = INDICE.Head, D = datiOssa, o = riga * RIGA + 207 * 4, t = comune.ora.value, h = this._h ??= { x: 0, y: 0, z: 0, t: -1, v: [0, 0, 0] }, px = D[i * 12 + riga * RIGA + 3] + D[i * 12 + riga * RIGA + 1] * 1.7, py = D[i * 12 + riga * RIGA + 7] + D[i * 12 + riga * RIGA + 5] * 1.7, pz = D[i * 12 + riga * RIGA + 11] + D[i * 12 + riga * RIGA + 9] * 1.7, dt = t - h.t; if (dt > .004) { if (dt < .3) { const k = Math.min(1, dt * 7), f = (a, b) => Math.max(-6, Math.min(6, (a - b) / dt)); h.v[0] += (f(px, h.x) - h.v[0]) * k; h.v[1] += (f(py, h.y) - h.v[1]) * k; h.v[2] += (f(pz, h.z) - h.v[2]) * k } h.x = px; h.y = py; h.z = pz; h.t = t } const m = this._m?.v; D[o] = -h.v[0] - (m?.[0] ?? 0); D[o + 1] = -h.v[1] - (m?.[1] ?? 0); D[o + 2] = -h.v[2] - (m?.[2] ?? 0); D[o + 3] = this.brina ?? 0 }
  /** L'osso d'aiuto della spalla: perno sulla spalla, rotazione a metà fra clavicola e braccio (vedi spalle_tonde in strumenti/gente/cuci.py). Usa T[0..3] = la rotazione della persona, lasciata da scrivi(). */
  _aiuto(D, o, c, b, k) {
    const { R, P, r } = this; c *= 4; const h = b * 4, g = R[c] * R[h] + R[c + 1] * R[h + 1] + R[c + 2] * R[h + 2] + R[c + 3] * R[h + 3] < 0 ? -1 : 1; let n = 0; for (let a = 0; a < 4; a++) { T[40 + a] = R[c + a] + R[h + a] * g; n += T[40 + a] ** 2 } n = 1 / Math.sqrt(n || 1); for (let a = 0; a < 4; a++) T[40 + a] *= n
    qPer(T, 12, T, 0, T, 40); ruota(T, 20, T, 0, P[b * 3], P[b * 3 + 1], P[b * 3 + 2]); const x = T[12], y = T[13], z = T[14], w = T[15], rx = r[b * 3], ry = r[b * 3 + 1], rz = r[b * 3 + 2]
    D[o] = (1 - 2 * (y * y + z * z)) * k; D[o + 1] = 2 * (x * y - z * w) * k; D[o + 2] = 2 * (x * z + y * w) * k; D[o + 4] = 2 * (x * y + z * w) * k; D[o + 5] = (1 - 2 * (x * x + z * z)) * k; D[o + 6] = 2 * (y * z - x * w) * k; D[o + 8] = 2 * (x * z - y * w) * k; D[o + 9] = 2 * (y * z + x * w) * k; D[o + 10] = (1 - 2 * (x * x + y * y)) * k
    D[o + 3] = this.x + T[20] * k - (D[o] * rx + D[o + 1] * ry + D[o + 2] * rz); D[o + 7] = this.y + T[21] * k - (D[o + 4] * rx + D[o + 5] * ry + D[o + 6] * rz); D[o + 11] = this.z + T[22] * k - (D[o + 8] * rx + D[o + 9] * ry + D[o + 10] * rz)
  }
  /** Punto di un osso nel mondo del gruppo, con uno scarto nel suo sistema. */
  punto(o, osso, x = 0, y = 0, z = 0) { const i = typeof osso === 'string' ? INDICE[osso] : osso; ruota(T, 0, this.R, i * 4, x, y, z); const px = (this.P[i * 3] + T[0]) * this.scala, py = (this.P[i * 3 + 1] + T[1]) * this.scala, pz = (this.P[i * 3 + 2] + T[2]) * this.scala; qAsse(T, 4, 0, 1, 0, this.giro); if (this.piega || this.lato) { qAsse(T, 8, 1, 0, 0, this.piega); qPer(T, 12, T, 4, T, 8); qAsse(T, 8, 0, 0, 1, this.lato); qPer(T, 4, T, 12, T, 8) } ruota(T, 0, T, 4, px, py, pz); o.x = T[0] + this.x; o.y = T[1] + this.y; o.z = T[2] + this.z; return o }
}
/** Nasconde una riga (persona non disegnata in quel livello). */
export function spegni(riga) { datiOssa.fill(0, riga * RIGA, (riga + 1) * RIGA); manda(riga) }
/** Alla scheda vanno solo le righe cambiate. Ogni riga scritta si segna qui, sempre: se uno segna la sua e un altro no, quello resta senza corpo. */
let tutte = false // con una festa accesa cambiano quasi tutte: un viaggio solo, senza elenco
export function manda(riga) {
  const T = comune.ossaT.value; T.needsUpdate = true; T.onUpdate ??= () => { tutte = false }; if (tutte) return
  const da = riga * RIGA; if (T.updateRanges.some((r) => r.start === da)) return
  if (T.updateRanges.length < 20) T.addUpdateRange(da, RIGA); else { T.clearUpdateRanges(); tutte = true }
}
