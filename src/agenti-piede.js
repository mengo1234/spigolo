// I carabinieri che lasciano gli sci: la testa. Se scappi a piedi e ti sono addosso si fermano, sganciano gli scarponi e ti corrono dietro;
// se riparti, o se resti lontano, tornano dove hanno lasciato gli sci e li rimettono. Solo numeri: prove/agenti-piede.mjs. Il corpo è in agenti-passo.js.
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), verso = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), hyp = Math.hypot
/** togli, metti: secondi. corsa: poco più della tua (4,7), ma il fiato finisce. lena: quanti secondi di corsa piena. */
export const PIEDE = { togli: 1.2, metti: 1.25, corsa: 4.95, stanco: 3.5, passo: 1.9, lena: 9, riposo: 6, vicino: 15, presa: 1.45, lontano: 42, butta: 1.9, ogni: 9 }

/** Uno sugli sci, sotto inseguimento. Torna vero se qui ci ha pensato lui: chi chiama non lo muove più. u.corpo: da vicino ha il corpo vero, e si può vedere mentre si slaccia. */
export function aPiedi(C, u, dt, d, L = {}) {
  const l = hyp(d.x - u.x, d.z - u.z), P = u.piede
  if (!P) {
    if (!u.corpo || u.tipo !== 'sci' || !d.piedi || d.nascosto || C.stato !== 'insegue' || u.varco || u.mira > 0 || l < 1.9 || l > PIEDE.vicino) return false
    u.carica = 0; u.mira = 0; u.curva *= Math.exp(-dt * 6); u.v = Math.max(0, u.v - dt * 8.5); avanza(C, u, dt) // prima ci si ferma
    if (u.v < 0.25) { u.v = 0; u.curva = 0; u.piede = { fase: 'scende', t: 0, lena: 1, sci: { x: u.x, z: u.z, yaw: u.yaw } }; C.manda('scende', { u }) }
    return true
  }
  P.t += dt; u.carica = 0; u.mira = 0; u.varco = null; u.curva = 0; u.pend = 0
  if (P.fase === 'scende') { u.v = 0; if (P.t > PIEDE.togli) { P.fase = 'corre'; P.t = 0 } return true }
  if (P.fase === 'sale') return sale(u, dt)
  if (P.fase === 'butta') return tuffo(C, u, dt, l)
  if (C.stato === 'insegue' && l < 40 && (u.fiato -= dt) < 0) { u.via = true; C.manda('stanco', { u }); return true }
  const sulloro = !d.piedi || d.nascosto === 'su' || l > PIEDE.lontano || (C.stato !== 'insegue' && C.perso > 7)
  P.dubbio = sulloro ? (P.dubbio ?? 0) + dt : 0
  if (P.dubbio > 0.5) return rientra(C, u, dt, d)
  P.fase = 'corre'; let x, z, v
  // dal terzo livello, se corri ancora, uno si butta: ti prende alle gambe o finisce lungo nella neve
  if (L.placca && C.stato === 'insegue' && l < 1.9 && u.v > 3.1 && d.v > 2.4 && !d.caduta && P.t > 1 && C.t - (C.placcato ?? -99) > PIEDE.ogni && Math.abs(verso(u.yaw, Math.atan2(d.x - u.x, d.z - u.z))) < 0.5) {
    C.placcato = C.t; P.fase = 'butta'; P.t = 0; P.preso = C.caso() < 0.55; P.detto = false; return true
  }
  if (C.stato === 'insegue') {
    // il più vicino ti viene addosso, gli altri ti chiudono ai lati
    const primo = C.unita.filter((q) => q.piede && !q.terra && !q.via).reduce((a, b) => (hyp(a.x - d.x, a.z - d.z) <= hyp(b.x - d.x, b.z - d.z) ? a : b), u) === u
    const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta), s = primo ? 0 : (u.n % 2 ? 1 : -1) * limita(l * 0.35, 0.9, 2.6), a = Math.min(l / PIEDE.corsa * d.v * 0.5, 4)
    x = d.x + fx * a - fz * s; z = d.z + fz * a + fx * s; v = l < 1 ? Math.min(d.v, 3) : l < 2 && d.v < 1 ? 1.8 : PIEDE.corsa
  } else { // ti ha perso: cerca al passo, attorno a dove eri
    const q = C.ultimo; if (!P.meta || hyp(P.meta[0] - u.x, P.meta[1] - u.z) < 1 || (P.metaT -= dt) < 0) { const a = C.caso() * 6.28, r = 3 + C.caso() * 9; P.meta = [q.x + Math.sin(a) * r, q.z + Math.cos(a) * r]; P.metaT = 6 } [x, z] = P.meta; v = PIEDE.passo
  }
  cammina(C, u, dt, x, z, v, l < 0.75 ? d : null, P); return true
}

/** Il tuffo: vola in avanti, striscia, si rialza. Chi è preso cade al contatto, non prima. */
function tuffo(C, u, dt, l = 9) {
  const P = u.piede; u.v = P.t < 0.3 ? Math.max(u.v, 4.6) : Math.max(0, u.v - dt * 11); if (!P.detto && P.t > 0.2) { P.detto = true; C.manda(P.preso && l < 1.7 ? 'placca' : 'vuoto', { u, piedi: true }) }
  avanza(C, u, dt); if (P.t > PIEDE.butta) { P.fase = 'corre'; P.t = 0; P.lena = Math.min(P.lena, 0.5) } return true
}

/** Torna agli sci e li rimette. Lontano da loro non ci torna: esce di scena. */
export function rientra(C, u, dt, d) {
  const P = u.piede, S = P.sci, l = hyp(S.x - u.x, S.z - u.z); if (P.fase === 'scende') { u.v = 0; if ((P.t += dt) > PIEDE.togli) { P.fase = 'torna'; P.t = 0 } return true }
  if (P.fase === 'sale') { P.t += dt; return sale(u, dt) }
  if (P.fase === 'butta') { P.t += dt; return tuffo(C, u, dt) }
  if (P.fase !== 'torna') { P.fase = 'torna'; P.t = 0; P.meta = null }
  if (P.t > 14 && hyp(u.x - d.x, u.z - d.z) > 30) { u.finito = true; return true }
  if (l < 0.3 || (l < 0.9 && P.fermo > 0.4)) { // si rimette fra i suoi sci, girato come loro
    const k = Math.min(1, dt * 7); u.x += (S.x - u.x) * k; u.z += (S.z - u.z) * k; u.v = 0; const g = verso(u.yaw, S.yaw); u.yaw += limita(g, -4 * dt, 4 * dt)
    if (Math.abs(g) < 0.05 && l < 0.04) { u.x = S.x; u.z = S.z; u.yaw = S.yaw; P.fase = 'sale'; P.t = 0 } return true
  }
  cammina(C, u, dt, S.x, S.z, Math.min(l < 2 ? 1.7 : 3.9, PIEDE.corsa), null, P); return true
}
function sale(u, dt) { u.v = 0; if (u.piede.t > PIEDE.metti) { u.piede = null; u.v = 0.8; u.attesa = Math.max(u.attesa ?? 0, 2) } return true }

const pieno = (C, x, z) => (C.T.solido ? C.T.solido(x, z) : C.T.urto(x, z))
function avanza(C, u, dt) { const x = u.x + Math.sin(u.yaw) * u.v * dt, z = u.z + Math.cos(u.yaw) * u.v * dt; if (pieno(C, x, z)) u.v = 0; else { u.x = x; u.z = z } }
const PARTI = [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2, -2]
function cammina(C, u, dt, x, z, tetto, accanto, P) {
  const T = C.T, lx = x - u.x, lz = z - u.z, l = hyp(lx, lz); let meta = l > 0.05 ? Math.atan2(lx, lz) : u.yaw
  // attorno alle cose: fra le strade libere la più dritta, e chi ha scelto una parte ci resta
  if ((P.guarda = (P.guarda ?? 0) - dt) <= 0) {
    P.guarda = 0.12; const r = Math.min(l, 1.9); let costo = 1e9, scelto = 0
    for (const a of PARTI) { let libero = r; for (let q = 0.35; q <= r + 0.01; q += 0.35) if (pieno(C, u.x + Math.sin(meta + a) * q, u.z + Math.cos(meta + a) * q)) { libero = q - 0.35; break } const c = Math.abs(a) * 0.8 + (r - libero) * 3 + (a * (P.giro ?? 0) < 0 ? 0.9 : 0); if (c < costo) { costo = c; scelto = a } }
    P.giro = scelto || (P.giro ?? 0) * 0.6; P.dev = scelto
  }
  meta += P.dev ?? 0
  const pend = (T.altezza(u.x, u.z) - T.altezza(u.x + Math.sin(u.yaw) * 1.2, u.z + Math.cos(u.yaw) * 1.2)) / 1.2
  if (P.fiatone) { tetto = Math.min(tetto, PIEDE.stanco); if ((P.lena += dt / PIEDE.riposo) >= 0.85) P.fiatone = false } else { P.lena = limita(P.lena + (u.v > 3.7 ? -dt / PIEDE.lena * (1 + 2 * Math.max(0, -pend)) : dt / PIEDE.riposo), 0, 1); if (P.lena <= 0) P.fiatone = true }
  tetto *= limita(1 + (pend < 0 ? 1.3 : 0.25) * pend, 0.45, 1.06) * (1 - 0.3 * limita(T.coperto?.(u.x, u.z) ?? 0, 0, 1))
  const g = verso(u.yaw, meta), stretta = Math.max(0.15, 1 - Math.abs(g) * 0.55); u.yaw += limita(g, -1, 1) * Math.min(1, dt * 1) * (u.v > 2.5 ? 5.2 : 7.5) // girarsi di scatto correndo non si può
  const v = Math.min(tetto * stretta, l * 3.2); u.v += limita(v - u.v, -8 * dt, 4.6 * dt)
  const prima = [u.x, u.z]; for (const o of C.unita) if (o !== u && !o.terra && o.tipo !== 'eli') { const q = hyp(u.x - o.x, u.z - o.z); if (q < 0.95 && q > 0.01) { const ax = u.x + (u.x - o.x) / q * dt * 1.6, az = u.z + (u.z - o.z) / q * dt * 1.6; if (!pieno(C, ax, az)) { u.x = ax; u.z = az } } }
  if (accanto) { const q = hyp(u.x - accanto.x, u.z - accanto.z) || 0.01, k = Math.min(1, dt * 8) * (0.75 - q); if (k > 0) { const ax = u.x + (u.x - accanto.x) / q * k, az = u.z + (u.z - accanto.z) / q * k; if (!pieno(C, ax, az)) { u.x = ax; u.z = az } } }
  avanza(C, u, dt); P.fermo = hyp(u.x - prima[0], u.z - prima[1]) < tetto * dt * 0.1 && l > 0.5 ? (P.fermo ?? 0) + dt : 0
}
