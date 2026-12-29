// La neve sotto la gente: la stessa che senti tu (neve.js). Sulle lastre chi impara rallenta e scivola di lato, gli sbagli arrivano prima e si cade di più;
// chi vede la lastra passa dove tiene, e nessuno si ferma lì sopra. Quando nevica si va un po' più piano e ci si ferma meno in mezzo alla montagna.
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), O = []
/** piano: quanto passo si perde sul ghiaccio, per livello · fiocca: il passo quando nevica · soste: quanta voglia di fermarsi quando nevica · duro: oltre, è una lastra */
export const NEVE = { piano: [0.3, 0.16, 0.08], fiocca: 0.92, soste: 0.55, duro: 0.4, ogni: 0.5, vede: 130 }

/** Quanto ghiaccio c'è a `s` metri, `lat` di lato, sulla pista V. */
export function geloA(G, V, s, lat) { const o = V.qui(s, O); return G.gelo(o[0] + o[3] * lat, o[1] - o[2] * lat) }
/** È un posto dove fermarsi? Non su una lastra. */
export const lastra = (G, p) => (p.gelo ??= Math.max(p.x !== undefined ? G.gelo(p.x, p.z) : 0, ...[0, 3, 6].map((k) => geloA(G, G.percorsi[p.q], Math.max(1, p.s - k), p.lat)))) > NEVE.duro // e nemmeno appena sopra: i gruppi si mettono in fila verso monte

/** Aggiorna n.gelo (0..1 sotto gli sci) e n.schiva (metri di lato per passare dove tiene). Restituisce quanto del suo passo tiene. */
export function terreno(G, n, dt, dist) {
  if (dist > NEVE.vede) { n.gelo = n.schiva = 0; return 1 }
  if ((n.sente = (n.sente ?? (n.i % 5) * 0.1) - dt) < 0) {
    n.sente = NEVE.ogni; const V = n.q, lat = G.lat(n, n.s); n.sotto = geloA(G, V, n.s, lat)
    const s = Math.min(V.lunga - 2, n.s + 4 + n.vc * 1.3), avanti = geloA(G, V, s, G.lat(n, s)); let meglio = 0
    if (avanti > NEVE.duro && !n.classe && !n.gruppo && !n.serve) { let m = avanti - 0.15; for (const l of [-3.4, 3.4, -6.5, 6.5]) if (Math.abs(lat + l) < V.mezza(s) - 1.5) { const g = geloA(G, V, s, G.lat(n, s) + l); if (g < m) { m = g; meglio = l } } }
    n.schiva = meglio; n.fiocca = ['nevicata', 'bufera'].includes(G.clima?.()?.meteo)
  }
  n.gelo = (n.gelo ?? 0) + ((n.sotto ?? 0) - (n.gelo ?? 0)) * limita(dt * 4, 0, 1)
  return (1 - NEVE.piano[n.liv] * n.gelo) * (n.fiocca ? NEVE.fiocca : 1)
}
