// Lo spazio attorno a chi scia. Il cervello decide per tempo da che parte passare; qui c'è il corpo: chi si trova troppo vicino a un altro si stringe,
// si allarga o molla un attimo, come si fa davvero quando ci si affianca. Mai a scatti: ci si sposta al massimo di un metro e mezzo al secondo.
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), MOSSI = [], DA = new Map(), CELLA = 6
/** raggio: metri fra i corpi sotto i quali ci si fa posto · tocca: qui ci si sposta con tutta la forza · largo: metri al secondo di lato · avvisa: secondi guardati in avanti */
export const SPAZIO = { raggio: 1.75, tocca: 0.95, largo: 1.5, avvisa: 0.55 }

/** Chi può farsi da parte: chi scia. Gli altri (fermi, a terra, al lavoro, i bambini in fila) restano dove sono e tocca a chi arriva. */
const cede = (n) => (n.stato !== 'scia' && n.stato !== 'arriva' ? 0 : n.classe || n.serve === 'soccorso' ? 0.15 : 1)
const fuori = (n) => !n.vivo || n.giu > 0 || n.azione || n.alto > 0.2

function sposta(G, n, l, dt) { // l: metri al secondo di lato, + verso destra della pista (come lat)
  if (n.ruolo === 'allievo') { n.scansa = limita((n.scansa ?? 0) + l * dt, -1.6, 1.6); return }
  const mezza = n.q.mezza(n.s) - 0.7, lat = G.lat(n, n.s); if (Math.abs(lat) > mezza && lat * l > 0) return
  if (n.stato === 'arriva') { const p = n.spinto ?? 0; const o = Math.sign(n.latoPosto ?? n.posto?.lat ?? 0) || 1; n.spinto = limita(p + l * dt, o > 0 ? -0.2 : -0.9, o > 0 ? 0.9 : 0.2); n.latoPosto += n.spinto - p; return } // ha già scelto dove fermarsi: si scosta di un passo, non di più
  n.scarto += l * dt; if (n.blend > 0) n.latoPosto += l * dt; n.vs += l * dt * 0.8 // si inclina dalla parte dove va
}
/** A ogni quadro, prima che ognuno si muova. */
export function spazio(G, dt) {
  const S = SPAZIO; MOSSI.length = 0; for (const L of DA.values()) L.length = 0
  for (const n of G.lista) { if (fuori(n) || !n.q) continue; MOSSI.push(n); const k = Math.floor(n.x / CELLA) * 4099 + Math.floor(n.z / CELLA); (DA.get(k) ?? DA.set(k, []).get(k)).push(n) } if (DA.size > 600) DA.clear()
  for (const a of MOSSI) {
    const ca = cede(a); if (!ca) continue; const I = Math.floor(a.x / CELLA), J = Math.floor(a.z / CELLA), va = a.vc ?? 0, ax = Math.sin(a.yaw), az = Math.cos(a.yaw), V = a.q, k = Math.min(V.n - 1, Math.max(0, Math.round(a.s / V.h))), tx = V.TX[k], tz = V.TZ[k]
    let largo = 0, frena = 0, sosta = false; const R = S.raggio + (a.va ? 0.9 : 0), T = a.va ? 1.1 : S.avvisa // chi è lontano pensa meno spesso: si tiene più largo
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = DA.get((I + i) * 4099 + J + j); if (L) for (const b of L) {
      if (b === a || (a.classe && a.classe === b.classe)) continue; const x = b.x - a.x, z = b.z - a.z; if (x * x + z * z > 36) continue
      const vb = b.stato === 'fermo' ? 0 : b.vc ?? 0, ux = Math.sin(b.yaw) * vb - ax * va, uz = Math.cos(b.yaw) * vb - az * va, w = ux * ux + uz * uz, t = w > 0.04 ? limita(-(x * ux + z * uz) / w, 0, T) : 0, mx = x + ux * t, mz = z + uz * t, r = Math.hypot(mx, mz); if (r > R) continue
      const forza = limita((R - r) / (R - S.tocca), 0, 1.6), cb = cede(b), parte = ca / (ca + cb), lato = mx * tz - mz * tx, avanti = x * tx + z * tz
      const verso = Math.abs(lato) > 0.12 ? -Math.sign(lato) : a.i > b.i ? 1 : -1 // proprio in fila: uno di qua e uno di là
      largo += verso * S.largo * forza * (0.5 + parte); if (b.stato === 'fermo') sosta = true
      if (avanti > 0.25 && va > vb - 0.3 && !(b.stato === 'fermo' && Math.abs(lato) > 0.6 && va < 2.5)) frena = Math.max(frena, forza * (Math.abs(lato) < 0.9 ? 1 : 0.35)) // davanti c'è lui: si molla
    } }
    // ci si scosta e si frena con un corpo che pesa: la spinta cresce e cala, non scatta
    const L = a.spL ?? 0, F = a.spF ?? 0; a.spL = L + (limita(largo, -S.largo, S.largo) * (sosta ? 1 : Math.min(1, 0.45 + va * 0.2)) - L) * Math.min(1, dt * 11); a.spF = F + (frena - F) * Math.min(1, dt * 13)
    if (Math.abs(a.spL) > 0.004) sposta(G, a, a.spL, dt); if (a.spF > 0.01) a.vc = Math.max(Math.min(va, 0.9), va - 5.5 * a.spF * dt)
  }
}
