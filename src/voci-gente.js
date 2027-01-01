// Che voce ha una persona qualunque. Sempre la stessa per la stessa persona, scelta per sesso, età, carattere e lingua; due che stanno vicini non hanno mai la stessa.
// I timbri sono miscele fatte per questo gioco (strumenti/cast-timbri.json): 1 timido e giovane, 2 sbruffone, 3 adulto e genitore, n anziano, t turista di lingua tedesca, b bambino; m e f il sesso.
import { chiParla } from './parlata.js'
import { registro } from './profili-voci.js'

const due = (L) => L.flatMap((x) => [x + 'm', x + 'f'])
/** Chi (parlata.js) → le voci che può avere. Il copione da incidere nasce da qui: chi cambia questa tabella deve incidere. */
export const VOCI_PER = {
  gente: due(['g1', 'g2', 'g3']), principiante: due(['g1']), sbruffone: due(['g2']), padre: due(['g3']), maestro: due(['g3']), soccorso: due(['g3']), anziano: due(['n']), turista: due(['t']), bimbo: due(['b']),
  autista: due(['g2', 'g3', 'n']), ospite: due(['g1', 'g3', 'n']), gattista: ['g3m'], carabiniere: ['fermo-moroder', 'fermo-pichler'],
}
/** Com'è fatta: chi è, uomo o donna. Il corpo vero, quando c'è, sta in `persona` (persone.js): il fumetto da solo non lo sa. */
export function comE(n) {
  const p = n.persona, s = p?.spec ?? n.stoffa ?? n.spec, tipo = p?.d?.tipo ?? n.chi?.nome ?? '', donna = !!(s?.donna ?? n.donna), vecchio = /^nonn/.test(tipo)
  if (s?.bambino || p?.rif?.bambino || n.bimbo) return { chi: 'bimbo', donna }
  if (n.auto) return { chi: vecchio ? 'anziano' : 'autista', donna }
  if (n.q?.T?.di) return { chi: 'gattista', donna: false }
  if (n.ruolo === 'festa') return { chi: vecchio ? 'anziano' : 'ospite', donna }
  return { chi: n.preso ? 'carabiniere' : chiParla(n), donna }
}
/** Le frasi che dice lei, in un elenco lungo: gli uomini una sì e una no, le donne le altre. Così due persone non hanno lo stesso repertorio e se ne incide la metà. Gli elenchi di tre o meno restano interi. */
export const meta = (L, donna) => (L.length < 4 ? L : L.filter((_, i) => i % 2 === (donna ? 1 : 0)))
export const sue = (n, L) => { const { chi, donna } = comE(n); return chi === 'bimbo' ? L : meta(L, donna && chi !== 'carabiniere') }
const DATE = new WeakMap(), VICINI = 14
const stabile = (n) => { const p = n.persona; return p && Number.isInteger(p.seme) ? p.seme * 7 + 3 : registro(n) }
/** La voce di questa persona. `intorno`: chi ha già una voce ed è a portata d'orecchio. */
export function voceDi(n, intorno = []) {
  const io = n.persona ?? n.parlante ?? n; let v = DATE.get(io); if (v) return v
  const { chi, donna } = comE(n), L = VOCI_PER[chi] ?? VOCI_PER.gente, mie = L.length > 1 && chi !== 'carabiniere' ? L.filter((x) => x.endsWith(donna ? 'f' : 'm')) : L
  if (mie.length === 1) v = mie[0]
  else { // si parte dalla sua, che non cambia mai; si passa oltre solo se chi gli sta accanto ha già quella
    const prese = new Set(); for (const q of [...(n.gruppo?.gente ?? []), ...intorno]) { const w = q !== n && DATE.get(q.persona ?? q.parlante ?? q); if (w && Math.hypot((q.x ?? 0) - (n.x ?? 0), (q.z ?? 0) - (n.z ?? 0)) < VICINI) prese.add(w) }
    const adulte = chi === 'ospite' || chi === 'autista' ? mie.filter((x) => x[0] !== 'n') : mie, da = Math.abs(stabile(n)) % adulte.length; v = adulte[da]
    for (let k = 0; k < adulte.length; k++) { const w = adulte[(da + k) % adulte.length]; if (!prese.has(w)) { v = w; break } }
  }
  DATE.set(io, v); return v
}
/** Le prese di questa frase con questa voce, o null. */
export const preseDi = (frasi, voce, testo) => frasi[voce + '/' + testo.replace(/[«»“”]/g, '')] ?? null
