// Lo spazio attorno a chi scia. Il cervello decide per tempo da che parte passare; qui c'è il corpo con la sua forma vera: gli sci (o la tavola) lunghi
// quanto sono, e le spalle con le braccia. Tre cose: `spazio` guarda dove saremo tutti nel prossimo secondo, curve comprese, e scosta o frena chi finirebbe
// addosso a un altro; `stacca` è l'ultima parola, due corpi non si passano mai attraverso; `ingombro` dice se in una posa ci si sta, prima di girarsi o partire.
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), MOSSI = [], DA = new Map(), CELLA = 8, PASSI = 5, OGNI = 0.28
/** sci: metri fra gli sci di due persone · corpo: fra i due centri · agio: quanto in più ci si tiene se si può · largo: metri al secondo di lato, al massimo */
export const SPAZIO = { sci: 0.48, corpo: 0.92, agio: 0.55, largo: 2.3 }

/** Mezza lunghezza di quello che ha ai piedi. */
export const mezzoSci = (n) => (n.bimbo ? 0.6 : n.tavola ? 0.76 : 0.84)
/** Chi può farsi da parte: chi scia. Gli altri (fermi, a terra, al lavoro, i bambini in fila) restano dove sono e tocca a chi arriva. */
const cede = (n) => (n.stato !== 'scia' && n.stato !== 'arriva' ? 0 : n.classe || n.serve === 'soccorso' ? 0.15 : 1)
const fuori = (n) => !n.vivo || n.giu > 0 || n.azione || n.alto > 0.2
const fermo = (n) => n.stato === 'fermo' || n.stato === 'parte'
const insieme = (a, b) => (a.recita && a.recita === b.recita) || (a.diverbio && a.diverbio === b.diverbio && a.diverbio.fase === 'arriva') // chi non si è accorto dell'altro (diverbi-pista.js)

const punto = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = limita(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), u = ax + dx * t - x, v = az + dz * t - z; return u * u + v * v }
/** Distanza fra due paia di sci: centro della seconda rispetto alla prima (x, z), direzioni (s, c) e mezze lunghezze. Zero se si incrociano. */
function fraSci(x, z, sa, ca, la, sb, cb, lb) {
  const ax = sa * la, az = ca * la, bx = sb * lb, bz = cb * lb, X = x - bx, Z = z - bz, U = x + bx, W = z + bz
  const l = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px)
  if (l(-ax, -az, ax, az, X, Z) * l(-ax, -az, ax, az, U, W) < 0 && l(X, Z, U, W, -ax, -az) * l(X, Z, U, W, ax, az) < 0) return 0
  return Math.sqrt(Math.min(punto(-ax, -az, X, Z, U, W), punto(ax, az, X, Z, U, W), punto(X, Z, -ax, -az, ax, az), punto(U, W, -ax, -az, ax, az)))
}
const corpo = (a, b) => SPAZIO.corpo - (a.bimbo ? 0.16 : 0) - (b.bimbo ? 0.16 : 0)
/** Quanto si è troppo vicini (metri, + è troppo) con la seconda persona a (x, z) dalla prima. */
function stretto(a, sa, ca, b, sb, cb, x, z) {
  const r2 = x * x + z * z; if (r2 > 5.76) return -1; const r = Math.sqrt(r2)
  return Math.max(SPAZIO.sci - fraSci(x, z, sa, ca, mezzoSci(a), sb, cb, mezzoSci(b)), corpo(a, b) - r)
}
function vicini(x, z, fa) { const I = Math.floor(x / CELLA), J = Math.floor(z / CELLA); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = DA.get((I + i) * 4099 + J + j); if (L) for (const b of L) fa(b) } }

/** Quanto starebbe stretto n in quella posa: + tocca qualcuno, − c'è posto. Con `solo` conta soltanto chi va piano o sta fermo. */
export function ingombro(G, n, x, z, yaw, solo = false) {
  let m = -1; const s = Math.sin(yaw), c = Math.cos(yaw); vicini(x, z, (b) => { if (b === n || !b.vivo || insieme(n, b) || (solo && (fermo(b) ? b.stato === 'parte' && n.s > b.s - 0.6 && (n.s > b.s + 0.6 || n.i < b.i) : b.vc > 1.6))) return; m = Math.max(m, stretto(n, s, c, b, Math.sin(b.yaw), Math.cos(b.yaw), b.x - x, b.z - z)) }); return m
}
/** Da dove si esce ripartendo: dritti a valle, o prima un po' verso la pista se davanti c'è gente. Restituisce l'angolo verso il mezzo, o null: non si passa. */
export function uscita(G, n, tx, tz, lato) {
  for (const a of [0, 0.5, 0.95, 1.3]) { const C = Math.cos(a), D = Math.sin(a) * -lato, dx = C * tx + D * tz, dz = C * tz - D * tx, yaw = Math.atan2(dx, dz); if (ingombro(G, n, n.x + dx * 0.8, n.z + dz * 0.8, yaw, true) < 0 && ingombro(G, n, n.x + dx * 1.9, n.z + dz * 1.9, yaw, true) < 0 && ingombro(G, n, n.x + dx * 3, n.z + dz * 3, yaw, true) < 0) return a }
  return null
}

/** Dove sarà nel prossimo secondo: posizione e direzione degli sci, ogni OGNI secondi, seguendo le curve che sta per fare. */
function domani(G, n) {
  const P = n.domani_ ??= new Float32Array(PASSI * 4); if (n.domaniQ === G.t) return P; n.domaniQ = G.t
  const v = fermo(n) ? 0 : n.vc ?? 0, s0 = Math.sin(n.yaw), c0 = Math.cos(n.yaw)
  if (v < 0.4 || n.va || n.ruolo === 'allievo' || n.recita || !n.q) { for (let k = 0; k < PASSI; k++) { const t = k * OGNI * v; P[k * 4] = n.x + s0 * t; P[k * 4 + 1] = n.z + c0 * t; P[k * 4 + 2] = s0; P[k * 4 + 3] = c0 } return P }
  let x = n.x, z = n.z, X = 0, Z = 0; const avanza = v * OGNI * (n.lungo_ ?? 0.95)
  for (let k = 0; k < PASSI; k++) {
    const o = k ? G.dove(n, Math.min(n.q.lunga - 2, n.s + avanza * k)) : null; if (o) { X = o[0]; Z = o[1] } else { X = x; Z = z }
    let s = s0, c = c0; if (k) { const dx = X - x, dz = Z - z, l = Math.hypot(dx, dz); if (l > 0.05) { s = dx / l; c = dz / l } }
    P[k * 4] = x = X; P[k * 4 + 1] = z = Z; P[k * 4 + 2] = s; P[k * 4 + 3] = c
  }
  return P
}

function sposta(G, n, l, dt) { // l: metri al secondo di lato, + verso destra della pista (come lat)
  if (n.ruolo === 'allievo') { n.scansa = limita((n.scansa ?? 0) + l * dt, -1.6, 1.6); return }
  const mezza = n.q.mezza(n.s) - 0.7, lat = G.lat(n, n.s); if (Math.abs(lat) > mezza && lat * l > 0) return
  if (n.stato === 'arriva') { const p = n.spinto ?? 0; const o = Math.sign(n.latoPosto ?? n.posto?.lat ?? 0) || 1; const q = (n.latoPosto ?? n.posto?.lat ?? 0) - p, dentro = limita(3.9 - (n.q.mezza(n.posto?.s ?? n.s) - Math.abs(q)), 0.25, 1.2); n.spinto = limita(p + l * dt, o > 0 ? -dentro : -0.9, o > 0 ? 0.9 : dentro); n.latoPosto += n.spinto - p; return } // ha già scelto dove fermarsi: si scosta di un passo, non di più, e mai fin dove passano gli altri
  n.scarto += l * dt; if (n.blend > 0) n.latoPosto += l * dt; n.vs += l * dt * 0.8 // si inclina dalla parte dove va
}
/** A ogni quadro, prima che ognuno si muova. */
export function spazio(G, dt) {
  const S = SPAZIO; MOSSI.length = 0; for (const L of DA.values()) L.length = 0
  for (const n of G.lista) { if (fuori(n) || !n.q) continue; MOSSI.push(n); const k = Math.floor(n.x / CELLA) * 4099 + Math.floor(n.z / CELLA); (DA.get(k) ?? DA.set(k, []).get(k)).push(n) } if (DA.size > 600) DA.clear()
  for (const a of MOSSI) {
    const ca = cede(a); if (!ca) continue; const va = a.vc ?? 0, V = a.q, h = Math.min(V.n - 1, Math.max(0, Math.round(a.s / V.h))), tx = V.TX[h], tz = V.TZ[h]
    let largo = 0, frena = 0, piano = 9, sosta = false, A = null
    vicini(a.x, a.z, (b) => {
      if (b === a || insieme(a, b) || (a.classe && a.classe === b.classe)) return; const x = b.x - a.x, z = b.z - a.z, r2 = x * x + z * z, vb = fermo(b) ? 0 : b.vc ?? 0; if (r2 > (3 + (va + vb) * 1.15) ** 2 || r2 > 170) return
      const avanti = x * tx + z * tz; if (avanti < -2.6 && va >= vb - 0.2) return // l'ho già passato
      A ??= domani(G, a); const B = domani(G, b); let peggio = 0, K = 0
      for (let k = 0; k < PASSI; k++) { const p = stretto(a, A[k * 4 + 2], A[k * 4 + 3], b, B[k * 4 + 2], B[k * 4 + 3], B[k * 4] - A[k * 4], B[k * 4 + 1] - A[k * 4 + 1]) + S.agio; if (p > 0 && p * (1 - 0.13 * k) > peggio) { peggio = p * (1 - 0.13 * k); K = k } }
      if (!peggio) return
      const lato = (B[K * 4] - A[K * 4]) * tz - (B[K * 4 + 1] - A[K * 4 + 1]) * tx, M = a.scelto, ricorda = M && M.b === b && G.t - M.t < 0.7
      let verso = ricorda ? M.v : Math.abs(lato) > 0.12 ? -Math.sign(lato) : a.i > b.i ? 1 : -1 // la parte si sceglie una volta: niente ripensamenti a metà
      if (a.stato === 'scia' && !a.classe && !vb) { const q = G.lat(a, a.s); if (verso * q > 0 && Math.abs(q) > a.q.mezza(a.s) - 1.8) { verso = -verso; if (ricorda) M.v = verso } } // di là finisce la pista: contro uno fermo ci si pianterebbe lì
      if (ricorda) M.t = G.t; else if (!M || G.t - M.t > 0.25) a.scelto = { b, v: verso, t: G.t }
      const cb = cede(b), dietro = avanti > 0.6, parte = cb ? (ca / (ca + cb)) * (dietro ? 1.35 : 0.65) : 1 // chi sta dietro vede, e ci pensa di più
      largo += verso * limita((peggio / Math.max(0.3, K * OGNI)) * parte, 0, S.largo); if (!vb) sosta = true
      if (dietro && va > vb - 0.3) { const f = limita(peggio / 0.6, 0, 1.3) * (K < 4 ? 1 : 0.5); if (f > frena) { frena = f; piano = K < 2 && peggio > S.agio ? vb * 0.85 : Math.max(vb * 0.9, 0.9) } } // davanti c'è lui: si molla
    })
    // ci si scosta e si frena con un corpo che pesa: la spinta cresce e cala, non scatta
    const L = a.spL ?? 0, F = a.spF ?? 0; a.spL = L + (limita(largo, -S.largo, S.largo) * (sosta ? 1 : Math.min(1, 0.45 + va * 0.2)) - L) * Math.min(1, dt * 11); a.spF = F + (frena - F) * Math.min(1, dt * 13)
    if (Math.abs(a.spL) > 0.004) sposta(G, a, a.spL, dt); if (a.spF > 0.01) a.vc = Math.max(Math.min(va, piano < 9 ? piano : 0.9), va - 6 * a.spF * dt)
  }
}

/** Quanto tocca a lui spostarsi se i corpi arrivano a contatto. */
const pesa = (n) => (n.recita || n.serve === 'soccorso' ? 0 : n.stato === 'fermo' ? 0.25 : n.stato === 'parte' ? 0.5 : n.classe ? 0.5 : 1)
/** L'ultima parola, appena uno si è mosso: se è entrato nell'ingombro di un altro ne esce, piano se è fermo (un passo di lato), svelto se scia. */
export function stacca(G, n, dt) {
  if (fuori(n) || !n.q || n.recita || !(dt > 0)) return; const io = pesa(n); if (!io) return; let X = 0, Z = 0, svelto = 0; const s = Math.sin(n.yaw), c = Math.cos(n.yaw)
  vicini(n.x, n.z, (b) => {
    if (b === n || fuori(b) || insieme(n, b)) return; const x = b.x - n.x, z = b.z - n.z; if (x * x + z * z > 5.8) return
    const sb = Math.sin(b.yaw), cb = Math.cos(b.yaw), p = stretto(n, s, c, b, sb, cb, x, z); if (p <= 0) return
    if (n.stato === 'fermo' && !fermo(b) && b.vc > 1.2) return // tocca a chi scia
    const lui = pesa(b), l = Math.hypot(x, z); let ux = -x / (l || 1), uz = -z / (l || 1); if (l < 0.05) { ux = c * (n.i > b.i ? 1 : -1); uz = -s * (n.i > b.i ? 1 : -1) }
    else { const w = -x * cb + z * sb, q = Math.sign(w) || 1, f = Math.abs(w) / l; ux = ux * f + cb * q * (1 - f); uz = uz * f - sb * q * (1 - f); const m = Math.hypot(ux, uz) || 1; ux /= m; uz /= m } // si esce di fianco agli sci dell'altro, non passandoci sopra
    const k = p * (io / (io + lui)); X += ux * k; Z += uz * k; svelto = Math.max(svelto, Math.abs((n.vc ?? 0) - (b.vc ?? 0)))
  })
  const l = Math.hypot(X, Z), tocca = l > 0.004, m = tocca ? Math.min(l * 16, n.stato === 'fermo' ? 0.6 : 1.7 + 0.5 * svelto) / l : 0, k = Math.min(1, dt * (tocca ? 16 : 7)) // metri al secondo, che crescono e calano
  n.kx = (n.kx ?? 0) + (X * m - (n.kx ?? 0)) * k; n.kz = (n.kz ?? 0) + (Z * m - (n.kz ?? 0)) * k; if (Math.abs(n.kx) + Math.abs(n.kz) < 0.01) { n.kx = n.kz = 0; return } X = n.kx * dt; Z = n.kz * dt
  if (n.stato === 'fermo' || n.stato === 'parte') G.posa(n, n.x + X, n.z + Z, n.yaw, n.tavola ? 0.065 : 0.035)
  else {
    let U = X, W = Z; if (tocca) n.contatto = 0.35 // di lato ci resta; avanti e indietro lo riassorbe scendendo, ma non finché l'altro è lì
    if (n.stato === 'scia' && !n.classe) { const V = n.q, h = limita(Math.round(n.s / V.h), 0, V.n - 1), tx = V.TX[h], tz = V.TZ[h], a = X * tz - Z * tx, q = G.lat(n, n.s); if (Math.abs(q) < V.mezza(n.s) - 0.7 || q * a < 0) { n.scarto += a; if (n.blend > 0) n.latoPosto += a; U -= a * tz; W += a * tx } }
    n.ox = (n.ox || 0) + U; n.oz = (n.oz || 0) + W; n.x += X; n.z += Z; n.g.position.x += X; n.g.position.z += Z
  }
}
