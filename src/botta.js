// Quanto è forte la botta di chi cade, con i conti: la velocità contro la neve, quella in avanti che la neve ferma, gli sci di traverso, la neve soffice che perdona.
// Da qui caduta.js sceglie come si cade, quante volte si rimbalza e si ruzzola, quali sci si sganciano, e quanto male ci si fa. Funzioni pure, provate in prove/cadute.mjs.
import { limita } from './corpo.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Contro cosa si finisce, oltre alla neve: quanta della velocità in avanti si ferma in un colpo solo. */
const FERMA = { urto: 0.85, scontro: 0.42, controlamina: 0.42, colpo: 0.2, placcato: 0.24, botto: 0.4, trick: 0.2 }

/**
 *   vn velocità contro la neve (m/s) · v in avanti · storto radianti fra sci e corsa · soffice 0..1 · ripido 0..1 · gambe 0 rigide … 1 pronte
 * Torna { forza 0..1.3 (0.2 uno scivolone, 0.5 una brutta botta, 1 il peggio), dura (quanto la neve è dura), traverso, ripido, rigido, vn, v }
 */
export function botta({ causa, vn = 0, v = 0, storto = 0, soffice = 0, ripido = 0, gambe = 0.5 }) {
  const giu = Math.max(vn, 2.2), traverso = Math.abs(Math.sin(storto)) * liscio(3, 9, v), ferma = Math.max(FERMA[causa] ?? 0.11, 0.11 + 0.2 * traverso)
  const e = giu * giu * (1 - 0.6 * soffice) + v * v * ferma * (1 - 0.42 * soffice)
  return { forza: limita((e - 3) / 128, 0, 1.3), dura: 1 - soffice, traverso, ripido, rigido: 1 - gambe, vn: giu, v }
}
/** Quanto si va avanti ruzzolando prima di fermarsi: secondi e metri, partendo a v con questo freno (lo stesso conto di aTerra). */
export function corsaDi(v, k, fine = 1.6) { if (v <= fine) return { tempo: 0, metri: 0 }; const tempo = Math.log((5 + v) / (5 + fine)) / k; return { tempo, metri: (v - fine) / k - 5 * tempo } }
/** I rimbalzi: la velocità verso l'alto dopo il primo colpo. Sul duro si rimbalza, nella farina ci si pianta. */
export const rimbalzo = (B) => limita((0.1 + 0.24 * B.forza) * B.vn * B.dura ** 1.6 + 0.9 * liscio(12, 22, B.v) * B.dura, 0, 3.4)
/** Quanto male fa, 0..1: sotto una botta di 0,2 niente. caso 0..1: la stessa caduta a volte va bene e a volte no. */
export const maleDi = (B, caso) => limita((B.forza - 0.2) * 1.05 * (0.65 + 0.7 * caso), 0, 1)
