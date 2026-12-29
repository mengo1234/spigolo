// Il tuffo dall'alto: chi cade da un precipizio o da un salto enorme non resta in piedi per aria. Si stende a pancia in giù, tenendo avanti
// va giù di testa e accelera, indietro si riapre e frena, di lato si piega e si sposta. Poco prima della neve le gambe tornano sotto, se non è di testa.
// Un salto normale non passa mai di qui: servono 1,2 secondi d'aria, 12 metri sotto (o dieci già caduti lungo una parete) e più di un altro secondo di caduta davanti.
//   Campi fermi, li legge anche il parapendio (src/parapendio.js): d.tuffo.stato 'pancia' | 'testa' | 'aperto' | 'piedi' · manca: secondi alla neve
//   velocita: metri al secondo verso il basso · assetto: gradi, 0 in piedi, -90 a pancia, -180 a testa in giù. Chi mette d.mezzo chiude il tuffo.
//   d.tuffo  { k: quanto è steso, testa: quanto va di testa, apre: quanto frena, lato: quanto si piega (+ destra), piedi: gambe sotto }  0..1
import * as THREE from 'three'
import { limita } from './corpo.js'
import { dolce, Molla } from './volo-corpo.js'

const g = 9.81, R = Math.PI / 180, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const TUFFO = { aria: 1.2, sotto: 12, cade: 14, manca: 1, pancia: 34, testa: 62, frena: 25, piedi: 40, sposta: 8, gira: 0.45, raddrizza: 0.9 } // secondi in volo · metri sotto · oppure m/s già presi cadendo, dieci metri di caduta · secondi alla neve · velocità limite in m/s, a pancia, di testa, aperto e in piedi · m/s di lato · radianti al secondo · a quanti secondi dalla neve tornano sotto le gambe
/** Gradi del corpo rispetto a chi sta in piedi: a pancia in giù, di testa, aperto per frenare. */
const ASSETTO = { pancia: -96, testa: -172, frena: -56 }

/** Secondi alla neve seguendo la caduta sul terreno vero, al massimo 4,5: lungo una parete la neve ti scappa da sotto, e conta. */
export function manca(d) {
  const M = d.mondo, P = 0.15, l = d.tuffo ? limite(d.tuffo) : 1e9, k = d.tuffo?.scivola ?? 0, s = Math.sin(d.rotta), c = Math.cos(d.rotta), sx = s * d.v + c * k, sz = -c * d.v + s * k
  let y = d.y, v = d.vy, prima = y - d.terreno(d.x, d.s); if (!(prima > 0)) return 0
  for (let t = P; t < 4.6; t += P) { y += v * P - g * P * P / 2; v = Math.max(v - g * P, Math.min(v, -l)); const h = y - M.altezza(d.x + sx * t, d.z + sz * t); if (h <= 0) return t - P + P * prima / (prima - h); prima = h }
  return 4.5
}

/** Quello che chiede chi gioca: avanti (+) o indietro, e di lato. Con le levette è la levetta; col corpo contano il busto e le gambe. */
export function chiede(m) {
  if (!m) return [0, 0]; if (m.leva) return [limita(m.picchia ?? 0, -1, 1), limita(m.avvita ?? 0, -1, 1)]
  const b = m.bustoAvanti ?? 28; return [b > 42 ? limita((b - 42) / 22, 0, 1) : b < 14 ? -limita((14 - b) / 12, 0, 1) : 0, limita((m.gambe ?? 0) / 14, -1, 1)]
}

/** Un passo, prima della fisica: decide se si è in tuffo e muove l'assetto. Torna vero se si è in tuffo. */
export function leggiTuffo(d, m, dt) {
  let T = d.tuffo
  if (!d.aria || d.mezzo || d.piedi) { if (T && !d.caduta) d.tuffo = null; return false }
  if (!T) {
    if (!d.mondo || !d.terreno || d.aria < TUFFO.aria || d.vy > 0) return false
    const parete = d.vy < -TUFFO.cade // giù per una parete la neve resta vicina, ma si sta precipitando lo stesso
    if (!parete && d.y - d.terreno(d.x, d.s) < TUFFO.sotto || manca(d) < TUFFO.manca + (parete ? 0.2 : 0)) return false
    T = d.tuffo = { t: 0, k: 0, testa: 0, apre: 0, lato: 0, piedi: 0, scivola: 0, resto: d.trick?.libera ? giro(d.trick.angolo ?? 0) : 0, fianco: 0, M: { k: new Molla(3.4), testa: new Molla(2.9), apre: new Molla(3.2), lato: new Molla(5), piedi: new Molla(7.5) }, seme: Math.random() * 1000, conta: 0, cambia: 0, C: [0, 0, 0, 0, 0, 0, 0, 0], vuole: [0, 0, 0, 0, 0, 0, 0, 0], V: new Molla(7.5) }
    for (const n in T.M) T.M[n].metti([0]); if (d.attrezzo === 'tavola') { const c = d.corsa ?? d.moto ?? d.rotta; T.resto += giro(d.rotta - c); d.rotta = c; T.fianco = -Math.PI / 2 * ((d.guardia === 'goofy') !== !!d.fakie ? -1 : 1) } // la tavola si mette di traverso, così il petto guarda avanti
    d.eventi.push({ tipo: 'tuffo' })
  }
  T.t += dt; const [su, x] = chiede(m), resta = T.manca = manca(d)
  if (T.velocita > 8 && d.vy > -4) T.giu = true // fermati per aria da una roccia o da un tetto: di nuovo in piedi
  if (resta < TUFFO.raddrizza && T.testa < 0.45 && su < 0.5) T.giu = true // chi è ancora di testa, o ci vuole restare, arriva così
  const va = (n, a) => { T[n] = T.M[n].va([a], dt)[0] }
  va('k', 1); va('testa', T.giu ? 0 : Math.max(0, su)); va('apre', T.giu ? 0 : Math.max(0, -su)); va('lato', T.giu ? 0 : x); T.sotto = T.giu ? Math.min(1, (T.sotto ?? 0) + dt / 0.28) : 0; va('piedi', T.sotto)
  corregge(T, d, dt)
  T.resto *= Math.exp(-dt * 4); d.rotta += T.lato * TUFFO.gira * dt
  T.scivola += (T.lato * TUFFO.sposta * (1 - 0.35 * T.testa) - T.scivola) * (1 - Math.exp(-dt * 1.8)); d.v *= 1 - Math.min(1, dt * (0.22 * T.testa + 0.35 * T.apre)) // di testa e aperti si perde la corsa in avanti
  d.spigolo *= Math.exp(-dt * 6)
  T.stato = T.giu ? 'piedi' : T.testa > 0.5 ? 'testa' : T.apre > 0.5 ? 'aperto' : 'pancia'; T.velocita = -d.vy; T.assetto = assetto(T); return true
}
/** L'aria non è mai ferma: ogni mezzo secondo circa il corpo corregge qualcosa, più spesso quando si va forte, e mai due tuffi uguali.
 *  C: braccio sinistro, braccio destro, gambe, busto che ruota, busto che si piega, testa di lato, testa su, tutto il corpo di lato. -1..1 */
function corregge(T, d, dt) {
  const caso = (i) => { const q = Math.sin(i * 127.1 + T.seme) * 43758.5; return q - Math.floor(q) }
  if ((T.cambia -= dt) <= 0) {
    const n = 20 * ++T.conta, forte = limita(-d.vy / 40, 0, 1); T.cambia = 0.3 + (0.75 - 0.3 * forte) * caso(n)
    for (let i = 0; i < 8; i++) T.vuole[i] = caso(n + i + 1) < 0.62 ? (caso(n + i + 10) * 2 - 1) * (0.8 + 0.4 * forte) : 0.25 * T.vuole[i]
    if (T.conta % 5 === 3) { // ogni tanto un gesto ampio e lento, che si vede anche da lontano: braccia che si aprono, una sola, o le ginocchia che si raccolgono
      const q = caso(n + 18); T.cambia = 1.1 + 0.4 * caso(n + 17); T.vuole[0] = q < 0.7 ? 1.7 : -0.6; T.vuole[1] = q < 0.35 || q > 0.7 ? 1.7 : -0.6; T.vuole[2] = q > 0.5 ? 1.25 : 0.3
    }
    if (caso(n + 19) < 0.5) T.vuole[3] = 0.6 * (T.vuole[1] - T.vuole[0]) // un braccio che si apre porta con sé le spalle
  }
  T.C = [...T.V.va(T.vuole, dt)]
}
/** Di quanto ci si sposta di lato in questo passo: [x, z]. */
export const spostaTuffo = (d, dt) => { const l = (d.tuffo?.scivola ?? 0) * dt; return [Math.cos(d.rotta) * l, Math.sin(d.rotta) * l] }
/** La velocità limite con questo assetto, in m/s. */
export function limite(T) { const a = TUFFO.pancia + (TUFFO.testa - TUFFO.pancia) * T.testa + (TUFFO.frena - TUFFO.pancia) * T.apre; return a + (TUFFO.piedi - a) * T.piedi }
/** Quanto si accelera verso il basso: il peso meno l'aria, che in tuffo si sente. */
export function cade(d) { const T = d.tuffo; if (!T) return g; const v = Math.min(0, d.vy), l = limite(T); return Math.max(-25, g * (1 - T.k * v * v / (l * l))) }
/** Quando si tocca di testa: quanto è grave, 0..1; la neve fonda toglie poco. Null se si arriva coi piedi. */
export const diTesta = (d) => (d.tuffo && d.tuffo.testa * d.tuffo.k > 0.4 && d.tuffo.piedi < 0.5 ? 1 - 0.18 * limita(d.fresca ?? 0, 0, 1) : null)

/** Di testa nella neve fonda ci si infila: quanti secondi si resta piantati prima di ricadere. 0 sulla neve battuta. */
export const pianta = (d) => { const f = limita(((d.fresca ?? 0) - 0.45) / 0.35, 0, 1); return f > 0.2 ? 0.55 + 0.55 * f : 0 }
/** Dopo l'arrivo di testa: quanto resta del tuffo nella posa e nel giro (1 → 0), quanti metri si è dentro la neve, quanto si scalcia. */
export function infilato(d) {
  const t = d.caduta.vero ?? 0, H = d.caduta.pianta ?? 0; if (!H) return { posa: 1 - dolce(0, 0.22, t), giro: 1 - dolce(0, 0.42, t), sotto: 0, scalcia: 0 }
  const via = dolce(H, H + 0.55, t); return { posa: 1 - dolce(H + 0.05, H + 0.45, t), giro: 1 - via, sotto: 0.78 * dolce(0, 0.13, t) * (1 - via), scalcia: dolce(0.16, 0.3, t) * (1 - dolce(H - 0.12, H + 0.1, t)) }
}

// ── Quello che si vede. Braccia: [x fuori, y verso la testa, z davanti al petto]
const POSE = {
  pancia: { piega: 44, bustoAvanti: -4, base: 1.3, apre: 0.42, testaS: 34, b: [[0.9, 0.2, -0.3], [0.5, 0.8, -0.3]] },
  testa: { piega: 9, bustoAvanti: 1, base: 0.68, apre: 0, testaS: 20, b: [[0.3, -0.93, -0.2], [0.1, -0.99, -0.1]] },
  frena: { piega: 70, bustoAvanti: 2, base: 1.5, apre: 0.7, testaS: 14, b: [[0.9, 0.42, 0.05], [0.45, 0.88, 0.1]] },
  piedi: { piega: 38, bustoAvanti: 18, base: 1.1, apre: 0.08, testaS: -8, b: [[0.75, -0.45, 0.45], [0.4, 0.02, 0.9]] },
}
/** La posa del corpo in tuffo, mischiata a quella che c'era. `p.tempo` muove braccia e gambe nell'aria. */
export function posaTuffo(p, d) {
  const T = d.tuffo; if (!T || T.k < 0.002) return p
  const giu = d.caduta ? infilato(d) : null, C = T.C, viva = 1 - T.piedi, k = dolce(0, 1, T.k) * (giu ? giu.posa : 1), /* a terra ci pensa la caduta, ma si parte da qui */ t = p.tempo ?? T.t, forte = limita(-d.vy / 40, 0, 1), P = {}, mix = (f) => { let v = f(POSE.pancia); v += (f(POSE.testa) - v) * T.testa; v += (f(POSE.frena) - v) * T.apre; return v + (f(POSE.piedi) - v) * T.piedi }
  for (const n of ['piega', 'bustoAvanti', 'base', 'apre', 'testaS']) P[n] = mix((q) => q[n])
  const larghe = (1 - 0.75 * T.testa) * (1 - T.piedi), trema = (f, s) => forte * (Math.sin(t * f + s) + 0.6 * Math.sin(t * f * 1.73 + 2 * s)) // l'aria scuote le braccia, di testa molto meno
  P.piega += 2.4 * trema(9, 1) * larghe + viva * (T.testa * (16 + 30 * C[2]) + (1 - T.testa) * 12 * C[2]); P.apre += viva * T.testa * 0.3 * Math.max(0, C[2] - 0.1); P.bustoAvanti += viva * 11 * C[4]
  P.testaS += viva * (T.testa * 13 + 11 * C[6]) // di testa si guarda dove si va a finire
  if (giu) { P.piega += 34 * giu.scalcia * (0.6 + 0.4 * Math.sin(t * 13)); P.apre += 0.3 * giu.scalcia }
  const out = { ...p, braccia: { ...p.braccia } }
  for (const n in P) { const da = p[n] ?? (n === 'base' ? 1 : 0); out[n] = da + (P[n] - da) * k }
  out.testaG = (p.testaG ?? 0) * (1 - k) + (26 * T.lato + viva * (24 * C[5] + 8 * Math.sin(t * 1.3 + T.seme))) * k; out.testaL = (p.testaL ?? 0) * (1 - k); out.giroSpalle = (p.giroSpalle ?? 0) * (1 - k) + (12 * T.lato + viva * 20 * C[3]) * k; for (const [n, s, f] of [['alzaS', 0, 1], ['alzaD', 2.6, -1]]) out[n] = (out[n] ?? 0) * (1 - k) + (giu ? 0.2 * giu.scalcia * Math.max(0, Math.sin(t * 9 + s)) : 0.13 * k * viva * T.testa * Math.max(0, f * C[7])) // una gamba cede, l'altra tiene; nella neve si scalcia
  for (const n of ['rollio', 'beccheggio', 'raccolta', 'uovo', 'angolazione', 'spigolo', 'spazza', 'avanti']) if (p[n]) out[n] = p[n] * (1 - k)
  out.presa = undefined; out.pattina = null; out.vento = Math.max(p.vento ?? 0, k * 0.45 + 0.9 * forte + 0.75 * limita((-d.vy - 22) / 28, 0, 1)) // più si va forte più giacca, cinghie e lacci sbattono
  const punta = (f, j) => { const piega = f * T.lato * (1 - T.testa) * (1 - T.piedi), c = viva * C[f < 0 ? 0 : 1], timone = viva * T.testa * (0.12 + 0.55 * Math.max(-0.15, c) + 0.34 * Math.max(0, f * T.lato) + 0.035 * forte * Math.sin(t * (17 + 3 * j) + f)) * (j ? 1.25 : 1), m = [f * (mix((q) => q.b[j][0]) + timone), mix((q) => q.b[j][1]) + 0.16 * c * (1 - T.testa) + 0.07 * trema(11 + j * 3, f + j) * larghe - 0.3 * piega, mix((q) => q.b[j][2]) + 0.07 * trema(13 + j * 2, 2 * f) * larghe + 0.35 * piega + 0.38 * c * T.testa + 0.3 * timone], s = Math.hypot(...m) || 1; return m.map((q) => q / s) }
  for (const [l, f] of [['S', -1], ['D', 1]]) for (const [n, j] of [['sopra', 0], ['sotto', 1]]) {
    const v = p.braccia[n + l], m = punta(f, j), w = v.map((q, i) => q + (m[i] - q) * k), s = Math.hypot(...w) || 1
    out.braccia[n + l] = w.map((q) => q / s)
  }
  if (d.attrezzo === 'tavola') { // il petto della tavola guarda di fianco (tavola-posa.js): le braccia si girano con lui, spalle e testa si mettono diritte
    const F = (d.guardia === 'goofy' ? -1 : 1) * (d.fakie ? -1 : 1), gira = (v) => [v[2] * F, v[1], -v[0] * F]
    for (const [l, f] of [['S', -1], ['D', 1]]) for (const [n, j] of [['sopra', 0], ['sotto', 1]]) out.braccia[n + l] = gira(punta(f, j))
    out.mischia = [k, k]; out.giroSpalle = 26.7 * F * k; out.testaG = -193 * F * k + 40 * T.lato * k
  }
  return out
}

const SU = new THREE.Vector3(0, 1, 0), P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), E = new THREE.Euler()
/** I gradi del corpo adesso. */
export const assetto = (T) => { const a = ASSETTO.pancia + (ASSETTO.testa - ASSETTO.pancia) * T.testa + (ASSETTO.frena - ASSETTO.pancia) * T.apre; return a * (1 - T.piedi) * dolce(0, 1, T.k) }
/** Dopo colloca(): il corpo intero si stende attorno al bacino. A terra, caduto di testa, quel che resta si scioglie nella caduta. */
export function giraTuffo(gruppo, d, dt = 0, piedi) {
  const T = d?.tuffo; if (!T) return; let k = 1, sotto = 0
  if (d.caduta) { T.fine = (T.fine ?? 0) + dt; const q = infilato(d); k = q.giro; sotto = q.sotto; if (k <= 0) { d.tuffo = null; return } }
  const diritto = k * dolce(0, 1, T.k) * (1 - T.piedi), alto = 0.86; P0.set(0, alto, 0).applyQuaternion(gruppo.quaternion).add(gruppo.position)
  if (diritto > 0) gruppo.quaternion.slerp(Q0.setFromAxisAngle(SU, -d.rotta), diritto) // per aria conta il cielo, non il pendio
  gruppo.quaternion.multiply(Q0.setFromEuler(E.set(0, 0, (-T.lato * 34 * (1 - 0.15 * T.testa) - (d.caduta ? 0 : 9 * T.C[7])) * R * diritto))).multiply(Q1.setFromEuler(E.set((k * assetto(T) + (d.caduta ? 0 : diritto * (7 * T.C[4] + T.testa * 9 * Math.abs(T.lato)))) * R, 0, 0)))
  const vita = T.resto * k + T.fianco * diritto; if (vita) gruppo.quaternion.multiply(Q0.setFromAxisAngle(SU, -vita))
  const forte = limita(-d.vy / 40, 0, 1) * diritto; if (piedi && !d.caduta && forte > 0.05) piedi.forEach((P, i) => P.quaternion.multiply(Q0.setFromEuler(E.set(0.013 * forte * Math.sin(T.t * 61 + i * 2), 0, 0.016 * forte * Math.sin(T.t * 47 + i * 3))))) // l'aria fa vibrare gli sci
  P0.y -= sotto; gruppo.position.copy(P0.sub(P1.set(0, alto, 0).applyQuaternion(gruppo.quaternion))); gruppo.updateMatrixWorld()
}

/** La camera: a pancia dietro e un po' sopra; di testa gira di lato e scende, così si vede il corpo e non solo gli sci. La mira resta sotto, dove si
 *  atterra. Cambia pos e mira sul posto e torna di quanto allargare il campo, in m/s. A terra torna dietro con calma: d.vistaTuffo è quanto resta girata. */
export function inquadraTuffo(d, yaw, x, y, z, pos, mira, dt = 1 / 60) {
  const T = d.tuffo, volo = T && !d.caduta; if (!volo) return d.vistaTuffo ? (gira(d, 0, x, z, pos, mira, dt, 1.7), 0) : 0
  const M = d.mondo, k = dolce(0, 1, T.k) * (1 - 0.75 * dolce(0, 1, T.piedi)), giu = Math.max(0, -d.vy), forte = limita((giu - 10) / 40, 0, 1), q = T.testa, arriva = 1 - limita((T.manca ?? 4) / 1.1, 0, 1)
  const fx = Math.sin(yaw), fz = -Math.cos(yaw), mix = (a, b) => a + (b - a) * q, die = mix(4.7 + 1.1 * forte, 5.1 + 0.6 * forte), su = mix(2.7 + 1.3 * forte, 1.35 + 0.5 * forte + 0.9 * arriva), c = y + 0.86
  P0.set(x - fx * die, c + su, z - fz * die); P1.set(x + fx * mix(1.6, 0.8), c - mix(1.1 + 1.7 * forte, Math.max(0.1, 1.3 - 1.4 * forte)), z + fz * mix(1.6, 0.8))
  const f = 1 - Math.exp(-dt * 9), resta = (a) => giu * dt * (1 - Math.min(1, a)) / Math.max(0.01, Math.min(1, a)); P0.y -= resta(f * 1.6); P1.y -= resta(f * 2.2) // la camera insegue: senza questo, a sessanta metri al secondo chi cade esce dal quadro
  pos.lerp(P0, k); mira.lerp(P1, k)
  // da che parte: dove il terreno sta più basso, e lontano da alberi e massi; se non c'è posto si resta dietro
  const posto = (l) => { const s = Math.sin(LATO * l), co = Math.cos(LATO * l), vx = -fx * die, vz = -fz * die, X = x + vx * co - vz * s, Z = z + vx * s + vz * co, h = M?.altezza?.(X, Z) ?? -1e9; return [c + su - h, c + su - h < 14 && (c + su - h < 0.8 || !!M?.urto?.(X, Z) || !!M?.urto?.((X + x) / 2, (Z + z) / 2))] }
  if (q < 0.05) T.da = 0
  if (!T.da && q >= 0.05) { const a = posto(1), b = posto(-1); T.da = a[1] !== b[1] ? (a[1] ? -1 : 1) : Math.abs(a[0] - b[0]) > 1 ? (a[0] > b[0] ? 1 : -1) : T.seme % 2 < 1 ? 1 : -1 }
  gira(d, T.da && !posto(T.da)[1] ? T.da * LATO * dolce(0, 1, q) * (1 - T.piedi) : 0, x, z, pos, mira, dt, 2.6)
  return k * giu * 0.36
}
const LATO = 1.02 // radianti: quasi sessanta gradi
/** Gira camera e mira attorno a chi cade, con calma. */
function gira(d, va, x, z, pos, mira, dt, w) {
  const V = (d.vistaTuffo ??= new Molla(2.6)); if (!V.x) V.metti([0]); const a = V.va([va], dt, w)[0], s = Math.sin(a), c = Math.cos(a)
  if (!va && Math.abs(a) < 0.004 && Math.abs(V.v[0]) < 0.004) { d.vistaTuffo = null; return }
  for (const p of [pos, mira]) { const vx = p.x - x, vz = p.z - z; p.x = x + vx * c - vz * s; p.z = z + vx * s + vz * c }
}
/** Chi è finito a terra si deve vedere: se fra lui e la camera c'è un masso o un dosso, la camera gli gira attorno fin dove è libero, e torna dietro
 *  quando riparte. Va chiamata per ultima, con la camera già alzata sopra le rocce. */
export function vediChiCade(d, M, yaw, x, y, z, pos, mira, dt) {
  let A = d.vistaCaduta; if (!d.caduta && !A) return
  const S = M.paesaggio?.sagome, alto = (X, Z) => Math.max(M.altezza(X, Z), S?.cima?.(X, Z) ?? -Infinity), fermo = d.caduta || d.v < 2.5
  // `tutto`: si devono vedere anche il bacino e i due fianchi, non solo un pezzo di casco dietro l'orlo del masso
  const raggio = (X, Y, Z, su, lato) => { const D = Math.hypot(X - x, Z - z) || 1, x0 = x - (Z - z) / D * lato, z0 = z + (X - x) / D * lato, n = Math.ceil(D / 0.35); for (let i = 2; i <= n; i++) { const t = i / n; if (alto(x0 + (X - x0) * t, z0 + (Z - z0) * t) + 0.12 > y + su + (Y - y - su) * t) return false } return true }
  const libero = (X, Y, Z, tutto) => raggio(X, Y, Z, 0.55, 0) && (!tutto || (raggio(X, Y, Z, 0.3, 0) && raggio(X, Y, Z, 0.5, 0.55) && raggio(X, Y, Z, 0.5, -0.55)))
  const posto = (a) => { const f = yaw + a, X = x - Math.sin(f) * 4.9, Z = z + Math.cos(f) * 4.9; return [X, Math.max(alto(X, Z) + 1.3, y + 2.1), Z] }
  A ??= { m: new Molla(2.7), va: 0, t: 0, chiusa: 0 }; if (!A.m.x) A.m.metti([0])
  if ((A.t -= dt) <= 0) { A.t = 0.15
    if (!fermo) A.va = 0
    else if (A.va ? libero(...posto(A.va)) : libero(pos.x, pos.y, pos.z)) A.chiusa = 0
    else if (++A.chiusa > 1) for (const tutto of [true, false]) { let meglio = null; for (let i = 1; i <= 16; i++) { const a = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8; if (libero(...posto(a), tutto) && (!meglio || Math.abs(a - A.m.x[0]) < Math.abs(meglio - A.m.x[0]))) meglio = a } if (meglio) { A.va = meglio; A.chiusa = 0; break } }
  }
  d.vistaCaduta = A; const a = A.m.va([A.va], dt)[0], k = dolce(0, 0.5, Math.abs(a)); if (!A.va && Math.abs(a) < 0.004) { if (!d.caduta) d.vistaCaduta = null; return }
  pos.lerp(P0.set(...posto(a)), k); mira.lerp(P1.set(x, y + 0.7, z), k)
}
