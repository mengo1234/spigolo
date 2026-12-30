// I visi degli uomini adulti. Che cosa può esportare: visi-di.js. Lo cura l'agente passanti.
import { aggiusta, mischia } from './visi-forme.js'
const caso = (seme, k) => { const x = Math.sin(seme * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }
/** Le teste vere, per origine. I dodici non ci sono: restano unici. Le u_… sono nel pacchetto (strumenti/volti-nuovi/uomini.json). */
export const pacchetto = 'uomini'
const TESTE = { qui: ['piero', 'luca', 'hannes', 'marco', 'toni', 'u_matteo', 'u_josef', 'u_davide', 'u_florian', 'u_bruno'], africa: ['omar', 'u_kofi'], asia: ['kenji', 'u_wei'], latina: ['rafael', 'u_diego'] }
const TUTTE = Object.values(TESTE).flat()
export function ricetta(r, chi, R) {
  const x = r(), O = x < .83 ? 'qui' : x < .90 ? 'latina' : x < .95 ? 'africa' : 'asia', L = TESTE[O], prima = r.uno(L), f = {}; for (const n in R.f) if (!TUTTE.includes(n)) f[n] = R.f[n] * (n === 'peso' || n === 'eta' ? 1 : .62) // le teste vere sono già diverse: i tratti le variano appena
  f[prima] = r.fra(.92, 1.12); f.occhi_alti = (f.occhi_alti ?? 0) + .18; R.f = f; R.origine = O === 'qui' ? null : O
  R.zone = mischia(r, prima, (O === 'qui' ? L : [...L, ...(O === 'latina' ? ['marco', 'u_davide'] : [])]).filter((n) => n !== prima)); aggiusta(R, TUTTE)
}
/** Mai due uomini con la stessa pelle: più o meno rossi di freddo, lustri o opachi, il viso fermo ognuno a modo suo. */
export function pelle(spec, a, seme) {
  const scura = a.pelle[1] < .17; a.freddo = scura ? .15 : .42 + .5 * caso(seme, 1); a.lucido = .5 + .9 * caso(seme, 2); a.pori = .9 + .5 * caso(seme, 6); a.macchie = .6 + .9 * caso(seme, 7); a.orecchie = a.freddo * (.7 + .6 * caso(seme, 8)); a.labbra = .10 + .22 * caso(seme, 3)
  a.riposo = { sorriso: .16 + .24 * caso(seme, 4), stretta: -.15, chiudi: .02 + .05 * caso(seme, 5), stupore: 0 }
}
