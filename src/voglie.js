// Perché ci si ferma, e che cosa si fa lì. Ognuno ha i suoi bisogni che crescono coi minuti (fiato, freddo, fame, uno scarpone che stringe, la voglia di una foto,
// il telefono che vibra, un amico da aspettare). A ogni slargo a bordo pista li mette sulla bilancia con quel posto: la foto dove si apre la valle, la cartina
// all'incrocio, un'occhiata giù dal muro per chi ha paura. Se niente pesa abbastanza tira dritto. Fatta una cosa può venirgliene in mente un'altra.
// E qui si sceglie anche da che parte della pista scendere. gente-pista.js chiede e muove; le pose stanno in tecnica.js.
import { gusti } from './persona.js'
import { geloA } from './neve-gente.js'
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), fra = (a, b) => a + Math.random() * (b - a), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))

/** Secondi perché un bisogno arrivi a 1 in chi lo sente molto. */
const TEMPI = { freddo: 260, gola: 420, scarpe: 340, occhi: 110, telefono: 300, compagnia: 330 }
/** I bisogni di adesso. */
export function bisogni(G, n) {
  const g = gusti(n), t = G.t, B = n.bisogni ??= { t, freddo: Math.random() * 0.7, gola: Math.random() * 0.8, scarpe: Math.random() ** 2 * 0.9, occhi: Math.random(), telefono: Math.random() * 0.8, compagnia: Math.random() * 0.9, sosta: t - fra(0, 90) }, dt = Math.max(0, t - B.t); B.t = t
  const k = { freddo: 0.25 + g.freddo * (n.fiocca ? 1.6 : 1), gola: 0.2 + g.gola, scarpe: n.tavola ? 0.15 : n.liv === 0 ? 1 : 0.45, occhi: 0.15 + g.vista, telefono: n.bimbo ? 0 : g.telefono, compagnia: g.chiacchiera }
  for (const v in TEMPI) B[v] = Math.min(1.2, B[v] + dt / TEMPI[v] * k[v]); return B
}

/** Quello che si può fare fermi: peso (bisogni, gusti, posto, persona) → 0..1 e oltre · tempo: secondi · toglie: il bisogno che passa. */
const FARE = {
  riposa: { peso: (B, g, p, n) => 1.25 * (n.stanco ?? 0) + (p.perche === 'fondo' ? 0.12 : 0), tempo: [9, 26] },
  seduto: { peso: (B, g, p, n) => (n.tavola ? 0.28 + 0.8 * (n.stanco ?? 0) : n.liv === 0 ? 0.95 * (n.stanco ?? 0) : 0), tempo: [14, 45] },
  allaccia: { peso: (B) => 0.95 * B.scarpe, tempo: [10, 20], toglie: 'scarpe' },
  foto: { peso: (B, g, p) => B.occhi * (0.35 + 0.65 * g.vista) * (0.25 + 1.1 * p.vista), tempo: [9, 24], toglie: 'occhi' },
  cartina: { peso: (B, g, p, n) => (p.perche === 'incrocio' ? 0.62 : p.perche === 'arrivo' ? 0.5 : 0) * (n.liv === 2 ? 0.45 : 1) * (0.5 + 0.6 * (1 - g.costanza)), tempo: [10, 22] },
  telefono: { peso: (B, g) => 0.9 * B.telefono * (0.3 + g.telefono), tempo: [12, 40], toglie: 'telefono' },
  spuntino: { peso: (B) => 0.85 * B.gola, tempo: [14, 30], toglie: 'gola' },
  scalda: { peso: (B) => 0.85 * B.freddo, tempo: [8, 18], toglie: 'freddo' },
  studia: { peso: (B, g, p, n) => (p.perche === 'muro' ? 1.05 * (1 - g.coraggio) * (n.liv === 2 ? 0.4 : 1) : 0), tempo: [7, 19] },
  stira: { peso: (B, g, p, n) => (p.perche === 'arrivo' ? 0.5 : 0.18) * g.ordine + 0.5 * (n.stanco ?? 0) * g.costanza, tempo: [8, 15] },
  guarda: { peso: (B, g, p) => 0.2 + 0.25 * g.vista + 0.2 * (p.perche === 'fondo' || p.perche === 'incrocio' ? 1 : 0), tempo: [7, 22] },
  aspetta: { peso: (B, g, p) => 0.8 * B.compagnia * (p.perche === 'bordo' ? 0.8 : 1.1), tempo: [22, 55], toglie: 'compagnia' },
}
function meglio(G, n, p, senza = null) {
  const B = bisogni(G, n), g = gusti(n); let m = null; for (const k in FARE) { if (k === senza || (n.bimbo && (k === 'telefono' || k === 'cartina' || k === 'aspetta'))) continue; const v = FARE[k].peso(B, g, p, n) * fra(0.82, 1.18); if (!m || v > m.v) m = { k, v } } return m
}
/** Arriva a un posto dove ci si può fermare: gli va? → { fai, quanto, amico } o niente. */
export function siFerma(G, n, p) {
  const B = bisogni(G, n), da = G.t - B.sosta, g = gusti(n)
  // c'è uno che aspetta compagnia: due che si trovano, si fermano insieme e poi scendono insieme
  const o = p.preso ?? p.qui; if (o?.aspettaTe && o.vivo && o.stato === 'fermo' && !o.gruppo && Math.abs(o.liv - n.liv) < 2 && !n.gruppo) return { fai: 'chiacchiera', quanto: 30, amico: o }
  const m = meglio(G, n, p), soglia = 0.66 + 0.55 * Math.exp(-da / 45) + 0.18 * g.costanza + (n.davanti ? 0.12 : 0) + (n.fiocca ? 0.12 : 0); if (!m || m.v < soglia) return null
  return { fai: m.k, quanto: fra(...FARE[m.k].tempo) }
}
/** Fermo da un po', ha finito: riparte (null) o gli viene in mente altro. */
export function eAncora(G, n) {
  const B = bisogni(G, n), F = FARE[n.voglia]; if (F?.toglie) B[F.toglie] = 0; B.sosta = G.t; if ((n.cose = (n.cose ?? 0) + 1) > 2 || n.fuga > 0) return null
  const m = meglio(G, n, n.posto ?? { perche: 'bordo', vista: 0 }, n.voglia); return m && m.v > 0.62 + 0.14 * n.cose && m.k !== 'seduto' && m.k !== 'aspetta' ? { fai: m.k, quanto: fra(...FARE[m.k].tempo) } : null
}
/** La posa di chi fa quella cosa (tecnica.js, folla.js): 'aspetta' è guardarsi intorno. */
export const inPosa = (k) => (k === 'aspetta' ? 'guarda' : k)

/** Dove si apre la valle, visto da lì: vista 0..1 e la direzione. */
export function panorama(altezza, x, z) {
  const y = altezza(x, z) + 1.7; let m = -1e9, a = 0; for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6, sx = Math.sin(t), sz = Math.cos(t); let v = 0; for (const r of [25, 90, 220]) { const g = (y - altezza(x + sx * r, z + sz * r)) / r; v += limita(g, -0.3, 0.45) } if (v > m) { m = v; a = t } } return { vista: limita((m - 0.25) / 0.85, 0, 1), dove: a }
}

// ───────── Da che parte della pista
const L_ = []
/** Sceglie la linea: guarda avanti chi c'è, dove la neve tiene, dove gli piace stare; cambia solo se ne vale la pena. `subito`: è appena comparso, può stare già lì. */
export function linea(G, n, d, dist, subito = false) {
  const g = gusti(n), V = n.q, s = Math.min(V.lunga - 4, n.s + 10 + n.vc * 1.5), lib = Math.min(V.mezza(n.s), V.mezza(s)) - 2.2, qui = n.linea ?? 0; if (lib < 1.5) return (n.linea = 0)
  const guarda = 14 + n.vc * 4, vicini = L_; vicini.length = 0; for (const o of G.lista) if (o !== n && o.vivo && o.qi === n.qi && o.q) { const ds = o.s - n.s; if (ds > -4 && ds < guarda) vicini.push([ds, G.lat(o, o.s), o]) }
  const tuo = d && !d.a && dist < 50 ? V.trova(d.x, d.z, n.s - 30, n.s + 60) : null; let voto = 1e9, m = qui; const vedeNeve = dist < 90 && G.gelo
  for (let k = -4; k <= 4; k++) {
    const l = lib * k / 4, u = k / 4; let c = 0.9 * g.attacca * Math.abs(u - g.sponda) + 0.16 * Math.random() + (subito ? 0.5 * Math.random() : 0.035 * Math.abs(l - qui) + 0.25 * (Math.abs(l - qui) > 1.2))
    for (const [ds, la, o] of vicini) { const x = (la - l) / 3.4; if (Math.abs(x) < 2) c += (1.35 - g.folla * 0.7) * Math.exp(-x * x) * (1 - Math.max(0, ds) / guarda) * (o.stato === 'fermo' || o.giu ? 0.7 : o.classe ? 1.6 : 1) }
    if (tuo && tuo.s > n.s - 12 && tuo.r < 40) { const x = (tuo.lat - l) / 4; c += 0.9 * Math.exp(-x * x) }
    if (vedeNeve) c += 1.1 * (0.6 + 0.6 * (1 - g.coraggio)) * geloA(G, V, s, l)
    if (n.liv === 0) c += 0.35 * Math.abs(u) // chi impara sta lontano dai bordi
    if (c < voto) { voto = c; m = l }
  }
  return (n.linea = m)
}
