// Le inquadrature di un dialogo: campo e controcampo dalla stessa parte, la distanza che dipende da quello che si dice, e i tagli su chi ascolta.
// Montaggio decide chi si guarda e da quanto vicino (solo numeri, le prove lo giocano senza schermo); inquadra() mette la camera. Lo chiama regia.js.
//   const m = new Montaggio() · m.passo(dt, D) → { chi: nome | 'tu', piano: 'primo' | 'spalla' | 'due' | 'totale', stretto: 0..1, reazione, n }   (n cambia a ogni taglio)
import * as THREE from 'three'
import { pezzi } from './volto-vivo.js'

const lim = (x, a, b) => Math.min(b, Math.max(a, x))
/** Quanto pesa quello che si sta dicendo: con le cose pesanti la camera è più vicina. */
export function peso(C, testo = '') { const U = C?.umore ?? {}, L = pezzi(testo), t = L.some((p) => p.tinta === 'triste' || p.tinta === 'rabbia') ? 0.35 : L.some((p) => p.tinta) ? 0.15 : 0; return lim(0.55 * Math.max(U.triste ?? 0, U.rabbia ?? 0) + 0.3 * (U.stupore ?? 0) + 0.12 * (U.sorriso ?? 0) + t, 0, 1) }

export class Montaggio {
  constructor() { this.D = null; this.n = 0; this.ora = { chi: 'tu', piano: 'primo', stretto: 0, reazione: false, n: 0 } }
  /** La scaletta di una battuta: [{ da: secondi, chi, piano, stretto, reazione }]. Si decide quando comincia e poi non si tocca. */
  scaletta(D) {
    const r = D.riga, parla = r?.chi in D.persone ? r.chi : r?.chi ? 'tu' : null
    if (D.scelta) return [{ da: 0, chi: D.chi, piano: this.battute % 2 ? 'spalla' : 'due', stretto: 0.2 }] // si aspetta te
    if (!parla) return [{ da: 0, chi: D.chi, piano: 'due', stretto: 0 }]
    this.battute = (this.battute ?? 0) + 1; const voluto = D.copione?.[D.i - 1]?.[2]?.p, testo = r.testo ?? '', dura = r.dura, C = D.persone[parla], w = peso(C, testo), L = [], prima = this.battute === 1, piano = voluto && voluto !== 'tu' ? voluto : parla !== 'tu' && this.battute % 5 === 3 && w < 0.5 ? 'spalla' : 'primo'
    const tagli = pezzi(testo).filter((p) => p.fine).map((p) => p.b * dura) // si taglia dove finisce una frase, mai in mezzo a una parola
    let da = 0; if (prima && !voluto && dura > 1.9) { L.push({ da: 0, chi: parla, piano: 'due', stretto: 0 }); da = tagli.find((t) => t > 1.2 && t < dura - 0.9) ?? (dura > 3 ? 1.7 : null) } // si comincia vedendo chi c'è e dove
    if (da !== null) L.push({ da, chi: parla, piano, stretto: w })
    // chi ascolta: nelle battute lunghe o pesanti si va a vedere che effetto fa. Non sempre, e mai due volte di fila.
    const altro = this.ascolta(D, parla), t = tagli.find((t) => t > (da ?? 0) + 1.5 && t < dura - 0.7) ?? (dura > 5.2 && (da ?? 0) < 2 ? dura * 0.56 : null)
    if (altro && t !== null && !voluto && (dura > 3.1 || w > 0.4) && !(this.reagito && w < 0.45 && dura < 4.5)) { const fine = Math.min(dura, t + 1.15 + 0.5 * w); L.push({ da: Math.max(0, t - 0.12), chi: altro, piano: 'primo', stretto: Math.max(0.35, w), reazione: true }); if (dura - fine > 1.3) L.push({ da: fine, chi: parla, piano: 'primo', stretto: Math.min(1, w + 0.2) }); this.reagito = true } else this.reagito = false
    return L
  }
  /** Chi reagisce: quello a cui si parla. Con più persone, a turno. */
  ascolta(D, parla) { const A = Object.keys(D.persone).filter((k) => k !== parla && D.persone[k].visibile !== false && Math.hypot(D.persone[k].x - (D.persone[parla] ?? D.tu ?? D.persone[k]).x, D.persone[k].z - (D.persone[parla] ?? D.tu ?? D.persone[k]).z) < 7); if (parla === 'tu') return A.includes(D.chi) ? D.chi : A[0] ?? null; A.push('tu'); return A[(this.battute ?? 0) % A.length] }
  passo(dt, D) {
    if (D !== this.D) { this.D = D; this.battute = 0; this.reagito = false; this.cambi = null }
    if (D.cambi !== this.cambi || D.riga !== this.riga) { this.cambi = D.cambi; this.riga = D.riga; this.t = 0; this.i = -1; this.L = this.scaletta(D) }
    this.t = D.riga ? Math.max(this.t + dt, D.riga.t ?? 0) : this.t + dt; let i = 0; while (i < this.L.length - 1 && this.t >= this.L[i + 1].da) i++
    if (i !== this.i) { this.i = i; Object.assign(this.ora, { reazione: false }, this.L[i], { n: ++this.n }) }
    return this.ora
  }
}

/** `folla`: in tre o più, coi due insieme nel quadro. */
/** Di quanto si arretra rispetto al posto scelto: 1 = da dove il quadro è più pulito. Si prende il primo valore, o uno vicino se lì la camera tocca qualcosa, qualcuno copre o resta tagliato a metà sul bordo. `minimo`: metri sotto cui non si stringe mai, neanche nei momenti pesanti: [schermo largo, telefono in piedi]. `alto`: sul telefono in piedi il primo piano resta alla distanza di sempre, se no il viso scendeva sotto un decimo dello schermo. */
export const LONTANO = { primo: [1.28, 1.36, 1.2, 1.1, 1], altri: [1.17, 1.24, 1.1, 1], minimo: [2.25, 3.4], alto: [1], folla: [1.42, 1.5, 1.32, 1.24, 1.17, 1.08, 1] }
const V = () => new THREE.Vector3(), A = V(), B = V(), P = V(), M = V(), L = V()
const posto = (C, compagnia, mondo, v) => { const a = compagnia.attori.get(C.chi.id); return a?.pronto && a.s.gruppo.visible ? a.occhio(v) : v.set(C.x, mondo.altezza(C.x, C.z) + (C.fa === 'seduto' || C.fa === 'caduto' ? 0.9 : 1.62), C.z) }

/** R: la Regia, che tiene vista, fov, lato e il tempo. Va chiamata dopo la camera del gioco. */
export function inquadra(R, camera, D, compagnia, mondo, tu, dt) {
  if (!D || D.finito) { if (R.fov) { R.fov = 0; R.taglioDi = 0; R.montaggio = null } return }
  const m = (R.montaggio ??= new Montaggio()).passo(dt, D), S = m.chi === 'tu' ? null : D.persone[m.chi], C = S ?? D.persone[D.chi] ?? Object.values(D.persone)[0]; if (!C) return
  // fa: chi si guarda. fb: chi ha davanti.
  if (m.chi === 'tu') { tu.occhio(A); posto(C, compagnia, mondo, B) } else { posto(C, compagnia, mondo, A); const altro = D.riga && D.riga.chi !== m.chi ? D.persone[D.riga.chi] : null; if (altro) posto(altro, compagnia, mondo, B); else tu.occhio(B) }
  if (!Number.isFinite(A.x + A.y + A.z + B.x + B.y + B.z)) return // senza un posto vero nessuna inquadratura vince, e R.angolo restava vuoto: «undefined is not iterable»
  const nuovo = m.n !== R.taglioDi || D !== R.di; if (D !== R.di) { R.di = D; R.lato = 1 } if (nuovo) { R.taglioDi = m.n; R.scatto = 0; R.fermoA = A.clone(); R.fermoB = B.clone() }
  R.scatto += dt; const alto = camera.aspect < 0.8, fa = R.fermoA, fb = R.fermoB; fa.lerp(A, 1 - Math.exp(-dt * 5)); fb.lerp(B, 1 - Math.exp(-dt * 5)) // la testa si muove, l'operatore la segue con un attimo di ritardo
  let dx = fb.x - fa.x, dz = fb.z - fa.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l
  // Campo e controcampo stanno dalla stessa parte della linea fra i due: chi guarda a destra continua a guardare a destra. Girando la coppia si gira anche il lato.
  const verso = m.chi === 'tu' ? -1 : 1; let fov = 34, piano = nuovo ? m.piano : R.piano ?? m.piano, stretto = nuovo ? m.stretto : R.stretto ?? m.stretto; const entra = 1 - Math.exp(-R.scatto * (0.10 + 0.14 * m.stretto))
  const prova = (lato, u, v, q0 = 1, k0 = 1, aria = 0.10) => {
    const s = lato * verso, sx = -dz * s, sz = dx * s
    if (piano === 'spalla') { const d = k0 * Math.min(alto ? 3 : 2.5, Math.max(1.1, l * (alto ? 1.45 : 1.15))) /* a un passo di distanza, da lontano le due teste stanno una dietro l'altra e zaino e casco coprono chi parla: più sono vicini, più la camera è vicina e di lato */, w = k0 * (alto ? 1.75 : 1.2 * (1 + 0.6 * lim((fb.y - fa.y - 0.25) / 0.45, 0, 1))) /* chi è seduto sta più in basso: la linea passerebbe dalle mani di chi ha davanti, ci si sposta di lato */; P.set(fb.x + dx * d + sx * w, fb.y + 0.24, fb.z + dz * d + sz * w); M.set(fa.x + sx * (alto ? 0.05 : 0.2), fa.y - (alto ? 0.72 : 0.36), fa.z + sz * (alto ? 0.05 : 0.2)); fov = (alto ? 42 : 30) - 1.5 * entra }
    else if (piano === 'due' || piano === 'totale') { const mx = (fa.x + fb.x) / 2, mz = (fa.z + fb.z) / 2, largo = piano === 'totale', d = (largo ? 6.4 : 4.7) * k0 * q0 * (alto ? 1.32 : 1) * Math.max(1, l / 2.6) - 0.3 * entra, k = alto ? 0.5 : R.folla ? Math.sqrt(1 - u * u) : Math.abs(u) < 0.5 ? 0.97 : 0.86, q = Math.sign(u) * Math.sqrt(1 - k * k); P.set(mx + (sx * k + dx * q) * d, Math.max(fa.y, fb.y) + (largo ? 0.5 : 0.12), mz + (sz * k + dz * q) * d); M.set(mx, (fa.y + fb.y) / 2 - (alto ? 0.62 : 0.4), mz); fov = alto ? 46 : 34 }
    else { // da mezza figura a primo piano, secondo quello che si dice; poi si avvicina piano
      const d = Math.max(k0 > 1 ? LONTANO.minimo[+alto] : 0, ((alto ? 4.6 : 3.1) - (alto ? 1.6 : 1.15) * stretto) * (1 - 0.10 * entra) * q0 * k0); P.set(fa.x + (dx * u + sx * v) * d, fa.y - 0.02, fa.z + (dz * u + sz * v) * d); M.set(fa.x + dx * (alto ? 0 : aria) * d, fa.y - (alto ? 0.135 : 0.105) * d, fa.z + dz * (alto ? 0 : aria) * d); fov = 34 }
  }
  // Il posto si sceglie al taglio e poi non cambia: quello con meno roba davanti. Muri, alberi e pali contano più di tutto, poi una faccia coperta, poi una schiena che ruba il quadro; scavalcare la linea costa un poco.
  const lato0 = R.lato, scegli = () => {
    R.lato = lato0; BESTIE = (mondo.animali?.vivi ?? []).filter((b) => b.vivo !== false && !b.nascosto && Math.hypot(b.x - fa.x, b.z - fa.z) < 12) // il cane del rifugio
    const a = alto ? 0.8 : 0.66, escluso = m.chi === 'tu' ? null : C.chi.id, altro = piano === 'due' || piano === 'totale' ? C.chi.id : null, io = m.chi === 'tu' || piano !== 'primo' ? null : tu.occhio(new THREE.Vector3()), chiE = m.chi === 'tu' ? tu : compagnia.attori.get(C.chi.id), F = chiE?.fronte?.(new THREE.Vector3()) ?? null, G0 = F ? chiE.petto?.(new THREE.Vector3()) ?? F : null, G = G0 && G0.lengthSq() < 2 ? G0 : F /* una direzione, non un posto */, conta = piano === 'primo' ? 1 : 0.5; // anche in due si deve vedere in faccia chi parla
    // Due insieme: si devono vedere le facce di tutti e due, e un terzo di schiena non deve stare in mezzo (Ploff che copriva Bomba mentre parlava Murl).
    const due = altro !== null && !alto, FB = due ? (m.chi === 'tu' ? compagnia.attori.get(C.chi.id) : tu.occhio(new THREE.Vector3()).distanceTo(fb) < 1 ? tu : null)?.petto?.(new THREE.Vector3()) ?? null : null, B2 = FB && FB.lengthSq() > 0.1 && FB.lengthSq() < 2 ? FB : null
    const folla = R.folla = due && affollato(compagnia, fa, escluso), meta = () => Math.atan(Math.tan(fov * Math.PI / 360) * camera.aspect), davanti = m.chi === 'tu' ? C.chi.id : null, muro = () => alto ? 0 : muri(compagnia, escluso, davanti, fa, due ? fb : null, meta()), insieme = () => alto ? 0 : 4 * muro() + 1.5 * addosso(compagnia, escluso, altro, meta()) + (due ? 1.6 * copre(compagnia, m.chi === 'tu' ? null : C.chi.id, fa, fb, m.chi === 'tu' ? null : fa, m.chi === 'tu' ? C.chi.id : null) + (B2 ? 0.5 * diSpalle(B2, fb) : 0) + 0.25 * tagliati(compagnia, escluso, altro, null, fa, fov, camera.aspect) + 0.9 * schiene(compagnia, altro, fa, fb) : piano === 'primo' && !alto ? 0.9 * schiene(compagnia, escluso, fa, null, meta()) : 0)
    let meglio = 1e9
    for (const [s, costa] of [[1, 0], [-1, 0.14]]) for (const [i, u] of (piano === 'primo' ? [a, 0.88, 0.4, 0.98, 0.15, -0.2, -0.55, -0.85] : piano === 'spalla' ? [a, 0.88, 0.4, 0.98, 0.15] : folla ? [0.25, 0.5, -0.05, -0.25, -0.4, -0.55, -0.7, -0.82, -0.92] : [a, 0.88, 0.4, 0.98, 0.15, -0.2, -0.88]).entries()) for (const q0 of piano === 'primo' ? [1, 0.72] : folla ? [1, 0.82, 0.68] : [1]) {
      prova(R.lato * s, u, Math.sqrt(1 - u * u), q0); const x = costa + 0.03 * i + (q0 < 1 ? 0.05 : 0) + (occupato(mondo, P, M) ? 20 : 0) + ingombro(compagnia, escluso, altro, io, fa, fov, camera.aspect, D.evita?.()) + (F ? conta * (0.6 * diSpalle(F, fa) + diSpalle(G, fa)) : 0) + insieme(); if (x < meglio) { meglio = x; R.angolo = [s, u, q0] }
    }
    R.lato *= R.angolo[0]; const [, u0, q0] = R.angolo, K = piano === 'primo' ? alto ? LONTANO.alto : LONTANO.primo : folla ? LONTANO.folla : LONTANO.altri; meglio = 1e9; prova(R.lato, u0, Math.sqrt(1 - u0 * u0), q0); const pieno = muro() > 0.02
    for (const giu of piano === 'primo' ? [0, 0.1, 0.2, 0.3, 0.42, 0.55] : [0]) for (const aria of piano === 'primo' && !alto ? [0.10, 0.04, -0.03, -0.09, ...(pieno ? [0.2, 0.3, -0.18, -0.28] : [])] /* di lato, per lasciar fuori chi non c'entra */ : [0.10]) for (const k0 of K) { const u = Math.max(u0 > 0.45 ? 0.45 : -0.9, u0 - giu); /* di tre quarti sì, di profilo no: chi parla sembrava guardare fuori dal quadro */ prova(R.lato, u, Math.sqrt(1 - u * u), q0, k0, aria); const x = 0.6 * giu + 1.2 * Math.abs(0.10 - aria) + (giu && F ? 0.6 * diSpalle(F, fa) + diSpalle(G, fa) : 0) + 2.5 * Math.abs(k0 - K[0]) + (occupato(mondo, P, M) ? 20 : 0) + ingombro(compagnia, escluso, altro, io, fa, fov, camera.aspect, D.evita?.()) + 0.3 * tagliati(compagnia, escluso, altro, io, fa, fov, camera.aspect) + insieme(); if (x < meglio - 1e-6) { meglio = x; R.angolo[1] = u; R.angolo[3] = k0; R.angolo[4] = aria } } // lo stesso quadro, da più indietro; se così entra il braccio di chi gioca si gira un poco di lato, invece di riavvicinarsi
    prova(R.lato, R.angolo[1], Math.sqrt(1 - R.angolo[1] ** 2), R.angolo[2], R.angolo[3], R.angolo[4]); return muro()
  }
  // se un terzo si prende comunque un pezzo di quadro si va sul volto di chi parla, e se non basta ci si avvicina; si tiene la prima strada che lo lascia fuori, o la migliore
  if (nuovo) {
    let quanto = scegli(), tengo = [piano, stretto, R.lato, R.angolo, R.folla]
    if (quanto > 0.1) for (const [p, s] of [['primo', m.stretto], ['primo', Math.max(0.7, m.stretto)]]) { if (quanto <= 0.1 || (p === m.piano && s === m.stretto)) continue; piano = p; stretto = s; const q = scegli(); if (q < quanto - 0.04) { quanto = q; tengo = [p, s, R.lato, R.angolo, R.folla] } }
    [piano, stretto, R.lato, R.angolo, R.folla] = tengo; R.piano = piano; R.stretto = stretto
  }
  prova(R.lato, R.angolo[1], Math.sqrt(1 - R.angolo[1] ** 2), R.angolo[2], R.angolo[3], R.angolo[4])
  const h = mondo.altezza(P.x, P.z) + 0.42; if (P.y < h) P.y = h
  const t = R.t; P.x += Math.sin(t * 0.9) * 0.006; P.y += Math.sin(t * 1.3 + 1) * 0.005 // a mano, appena
  R.vista ??= { position: new THREE.Vector3() }; R.vista.position.copy(P); camera.position.copy(P); camera.up.set(0, 1, 0); camera.lookAt(M); R.fov = fov; if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix() } camera.updateMatrixWorld()
}
export function occupato(mondo, p, m) {
  const dx = m.x - p.x, dz = m.z - p.z, l2 = dx * dx + dz * dz || 1
  for (const q of mondo.segni?.qui ?? []) { const k = ((q.x - p.x) * dx + (q.z - p.z) * dz) / l2; if (k > -0.15 && k < 0.92 && Math.hypot(p.x + dx * k - q.x, p.z + dz * k - q.z) < 0.24) return true } // le paline della pista
  const passi = Math.max(3, Math.ceil(Math.sqrt(l2) * 1.5)); for (let i = 0; i <= passi; i++) { const k = i / passi; /* ogni mezzo metro: da lontano un muro sottile si saltava */ L.lerpVectors(p, m, k * 0.75); if (mondo.urto(L.x, L.z)) return true } return false
}
/** Dove è girato il petto di uno sciatore (sciatore.js), nel mondo. La testa si gira un attimo, il petto resta: la camera si sceglie su tutti e due. */
export function pettoDi(s, v) { const a = s.punti?.assS; if (!a) return null; s.gruppo.updateWorldMatrix(true, false); return v.set(a.z, 0, -a.x).transformDirection(s.gruppo.matrixWorld) }
/** Una faccia si guarda da davanti o di tre quarti: di profilo costa un po', di nuca tanto quanto averla coperta. */
function diSpalle(F, faccia) { const x = P.x - faccia.x, z = P.z - faccia.z, k = (F.x * x + F.z * z) / ((Math.hypot(x, z) * Math.hypot(F.x, F.z)) || 1); return k > 0.75 ? 0 : 1.1 * (0.75 - k) + (k < 0 ? 2 : 0) }
const O = V(), E_ = V(); let BESTIE = []
/** Quanto quadro si prende la gente che sta fra l'obiettivo e chi si guarda: 0 niente, 1 tutto; molto di più se copre la faccia. io: gli occhi di chi gioca, o null se è lui il soggetto. */
function ingombro(compagnia, chi, altro, io, faccia, fov, aspect, evita = []) {
  const dx = faccia.x - P.x, dz = faccia.z - P.z, l = Math.hypot(dx, dz) || 1, mx = M.x - P.x, mz = M.z - P.z, ml = Math.hypot(mx, mz) || 1, meta = Math.atan(Math.tan(fov * Math.PI / 360) * aspect), viso = Math.atan2(mx * dz - mz * dx, mx * dx + mz * dz)
  const uno = (q, largo) => {
    const x = q.x - P.x, z = q.z - P.z, d = Math.hypot(x, z); if (d < largo + 0.12) return 5; if (d > l - 0.1 || x * mx + z * mz <= 0) return 0 // dietro l'obiettivo o dietro chi si guarda
    const c = Math.atan2(mx * z - mz * x, mx * x + mz * z), w = Math.asin(Math.min(1, largo / d)); return Math.max(0, Math.min(meta, c + w) - Math.max(-meta, c - w)) / (2 * meta) + (Math.abs(c - viso) < w + 0.1 / l ? 3 : 0)
  }
  let s = io ? uno(io, 0.4) : 0; for (const a of compagnia.attori.values()) if (a.pronto && a.s.gruppo.visible && a.chi.id !== chi && a.chi.id !== altro) s += uno(a.occhio(O), 0.4)
  for (const q of evita) s += uno(q, 0.4) // chi parla ma non è della compagnia: i due agenti di un fermo
  for (const b of BESTIE) s += 1.5 * Math.min(1, uno(b, 0.5)) // il cane davanti all'obiettivo: resta tagliato dal bordo basso
  for (const b of compagnia.piantati ?? []) if (b.visible) s += 0.6 * uno(b.position, 0.05) // i bastoni piantati nella neve
  return s
}
/** Quante facce dei due che si guardano restano dietro un corpo: 0, 1 o 2. Conta anche una spalla larga accanto alla faccia. */
function copre(compagnia, id, fa, fb, davanti, sua) {
  let n = 0; for (const f of [fa, fb]) { const dx = f.x - P.x, dz = f.z - P.z, l = Math.hypot(dx, dz) || 1, uno = (q) => { const x = q.x - P.x, z = q.z - P.z, t = (x * dx + z * dz) / l; return t > 0 && t < l - 0.25 && Math.abs(x * dz - z * dx) / l < 0.42 + 0.14 * t / l }
    let si = f === fb && davanti ? uno(davanti) : f === fa && sua ? uno(fb) : false; for (const a of compagnia.attori.values()) if (!si && a.pronto && a.s.gruppo.visible && a.chi.id !== id && a.chi.id !== sua) si = uno(a.occhio(O)); if (si) n++ }
  return n
}
/** I terzi che stanno in mezzo al quadro fra i due, più vicini all'obiettivo di chi è più lontano, e danno la schiena: 0 nessuno, 1 una schiena piena. */
function schiene(compagnia, id, fa, fb, meta = 0) { // senza fb: quelli dentro il quadro, largo `meta` per parte
  const giro = (q) => Math.atan2(q.x - P.x, q.z - P.z), c = giro(fa), D = (a) => Math.atan2(Math.sin(a - c), Math.cos(a - c)), b = fb ? D(giro(fb)) : 0, lontano = Math.max(Math.hypot(fa.x - P.x, fa.z - P.z), fb ? Math.hypot(fb.x - P.x, fb.z - P.z) : 0); let n = 0
  for (const a of compagnia.attori.values()) { if (!a.pronto || !a.s.gruppo.visible || a.chi.id === id) continue; a.occhio(O); const d = Math.hypot(O.x - P.x, O.z - P.z), g = D(giro(O)), w = 0.45 / Math.max(0.5, d); if (d > lontano - 0.1 || g + w < Math.min(-meta, b) || g - w > Math.max(meta, b)) continue
    const v = a.petto?.(E_); n += v && v.lengthSq() < 2 ? Math.max(0, -(v.x * (P.x - O.x) + v.z * (P.z - O.z)) / d) + 0.25 : 0.6 }
  return n
}
/** Quanto quadro si prendono i terzi più vicini all'obiettivo di chi si guarda, col pelo addosso: fino a un dodicesimo ciascuno non disturba, poi costa (Zottel che riempiva mezzo schermo mentre parlava Bomba). */
function muri(compagnia, id, altro, fa, fb, meta) {
  const mx = M.x - P.x, mz = M.z - P.z, lontano = Math.max(Math.hypot(fa.x - P.x, fa.z - P.z), fb ? Math.hypot(fb.x - P.x, fb.z - P.z) : 0); let n = 0
  for (const a of compagnia.attori.values()) { if (!a.pronto || !a.s.gruppo.visible || a.chi.id === id || a.chi.id === altro) continue; a.occhio(O); const x = O.x - P.x, z = O.z - P.z, d = Math.hypot(x, z), v = a.petto?.(E_), schiena = v && v.lengthSq() < 2 && v.x * x + v.z * z > 0.3 * d /* di schiena ruba il quadro anche stando accanto a chi parla */; if (d > lontano + (schiena ? 0.8 : -0.3)) continue
    const g = Math.atan2(mx * z - mz * x, mx * x + mz * z), w = Math.asin(Math.min(1, 0.55 / Math.max(d, 0.56))); n += Math.max(0, (Math.min(meta, g + w) - Math.max(-meta, g - w)) / (2 * meta) - 0.08) }
  return n
}
/** Corpi a meno di due metri dall'obiettivo che entrano nel quadro: un muro di pelo sul bordo. */
function addosso(compagnia, id, altro, meta) { const mx = M.x - P.x, mz = M.z - P.z; let n = 0; for (const a of compagnia.attori.values()) { if (!a.pronto || !a.s.gruppo.visible || a.chi.id === id || a.chi.id === altro) continue; a.occhio(O); const x = O.x - P.x, z = O.z - P.z, d = Math.hypot(x, z); if (d < 2 && Math.abs(Math.atan2(mx * z - mz * x, mx * x + mz * z)) - Math.asin(Math.min(1, 0.42 / d)) < meta) n++ } return n }
/** C'è un terzo a meno di due metri e mezzo da chi si guarda? */
function affollato(compagnia, f, id) { for (const a of compagnia.attori.values()) if (a.pronto && a.s.gruppo.visible && a.chi.id !== id) { a.occhio(O); if (Math.hypot(O.x - f.x, O.z - f.z) < 2.5) return true } return false }
/** Quante persone resterebbero tagliate a metà dal bordo del quadro, vicine o dietro chi si guarda. */
function tagliati(compagnia, chi, altro, io, faccia, fov, aspect) {
  const mx = M.x - P.x, mz = M.z - P.z, ml = Math.hypot(mx, mz) || 1, meta = Math.atan(Math.tan(fov * Math.PI / 360) * aspect); let n = 0
  const uno = (q) => { const x = q.x - P.x, z = q.z - P.z, d = Math.hypot(x, z); if (d < 0.5 || d > 14 || x * mx + z * mz <= 0) return; const c = Math.abs(Math.atan2(mx * z - mz * x, mx * x + mz * z)), w = Math.asin(Math.min(1, 0.36 / d)); if (c - w < meta && c + w > meta) n++ }
  if (io) { const gx = faccia.x - io.x, gz = faccia.z - io.z, gl = Math.hypot(gx, gz) || 1; for (const s of [-1, 1]) for (const [w, av] of [[0.46, 0.05], [0.42, 0.32]]) { const x = io.x + (gz * s * w + gx * av) / gl - P.x, z = io.z + (-gx * s * w + gz * av) / gl - P.z; if (x * mx + z * mz > 0 && Math.abs(Math.atan2(mx * z - mz * x, mx * x + mz * z)) < meta) n += 1.6 } } for (const a of compagnia.attori.values()) if (a.pronto && a.s.gruppo.visible && a.chi.id !== chi && a.chi.id !== altro) uno(a.occhio(O)); return n
}
