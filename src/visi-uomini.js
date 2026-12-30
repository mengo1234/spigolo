// I visi degli uomini adulti. Che cosa può esportare: visi-di.js. Lo cura l'agente passanti.
import { aggiusta, mischia } from './visi-forme.js'
const caso = (seme, k) => { const x = Math.sin(seme * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }
/** Le teste vere, per origine. I dodici non ci sono: restano unici. Le u_… sono nel pacchetto (strumenti/volti-nuovi/uomini.json). */
export const pacchetto = 'uomini'
const TESTE = { qui: ['piero', 'luca', 'hannes', 'marco', 'toni', 'u_matteo', 'u_josef', 'u_davide', 'u_florian', 'u_bruno'], africa: ['omar', 'u_kofi'], asia: ['kenji', 'u_wei'], latina: ['rafael', 'u_diego'] }
/** Quanto ogni testa stacca le labbra (mm) e apre le palpebre rispetto alla testa media. */
const STACCA = { piero: .62, luca: .11, hannes: .07, marco: .25, toni: .22, omar: -.77, kenji: -.04, rafael: -.55, u_matteo: .28, u_josef: .78, u_davide: -.11, u_florian: .48, u_bruno: .51, u_kofi: -.08, u_wei: -.69, u_diego: -.35 }
const APRE = { piero: .031, luca: .074, hannes: -.088, marco: .025, toni: -.041, omar: .049, kenji: -.034, rafael: .197, u_matteo: .016, u_josef: -.078, u_davide: -.082, u_florian: -.026, u_bruno: -.121, u_kofi: .081, u_wei: -.01, u_diego: -.17 }
/** Le carnagioni stanno intorno a quella dei dodici, che è la foto com'è (0xbd856a): prima erano molto più chiare, da gesso. */
const CARNAGIONI = { qui: [0xc18a6f, 0xbd856a, 0xb87e62, 0xc6917a, 0xb0765a, 0xbb8268, 0xc48d70, 0xaa7054], latina: [0xaa7354, 0x9c6749, 0x8c5a3e], asia: [0xbf906f, 0xb58463, 0xa87655], africa: [0x7d5641, 0x6a4633, 0x5a392a, 0x4a2f22] }
const lim = (x, a, b) => Math.min(b, Math.max(a, x))
const TUTTE = Object.values(TESTE).flat()
export function ricetta(r, chi, R) {
  const x = r(), O = x < .83 ? 'qui' : x < .90 ? 'latina' : x < .95 ? 'africa' : 'asia', L = TESTE[O], prima = r.uno(L), f = {}; for (const n in R.f) if (!TUTTE.includes(n)) f[n] = R.f[n] * (n === 'peso' || n === 'eta' ? 1 : .62) // le teste vere sono già diverse: i tratti le variano appena
  f[prima] = r.fra(.92, 1.12); f.occhi_alti = (f.occhi_alti ?? 0) + .18; R.f = f; R.origine = O === 'qui' ? null : O
  R.zone = mischia(r, prima, (O === 'qui' ? L : [...L, ...(O === 'latina' ? ['marco', 'u_davide'] : [])]).filter((n) => n !== prima)); aggiusta(R, TUTTE)
  // labbra chiuse e occhi aperti il giusto: ogni testa stacca le labbra di un tanto e apre l'occhio di un tanto (misurati), e conta quella che dà la bocca, o gli occhi
  const g = R.f; g.chiusa = lim((STACCA[R.zone?.bocca ?? prima] + .98 * Math.max(0, g.eta ?? 0) - .27 * (g.labbra ?? 0) - .29 * (g.peso ?? 0) + .28) / .75, -.6, 2.2); g.occhi_alti = lim((r.fra(1.05, 1.17) - 1.06 - APRE[R.zone?.occhi ?? prima] + .099 * Math.max(0, g.eta ?? 0)) / .085, -2, 3)
  R.ciglia = r.fra(.55, .78); R.pelle = r.uno(CARNAGIONI[O]); return R
}
/** Mai due uomini con la stessa pelle: più o meno rossi di freddo, lustri o opachi, il viso fermo ognuno a modo suo. */
export function pelle(spec, a, seme) {
  const scura = a.pelle[1] < .17; a.freddo = scura ? .15 : .42 + .5 * caso(seme, 1); a.lucido = .5 + .9 * caso(seme, 2); a.pori = .9 + .5 * caso(seme, 6); a.macchie = .6 + .9 * caso(seme, 7); a.orecchie = a.freddo * (.7 + .6 * caso(seme, 8)); a.labbra = .10 + .22 * caso(seme, 3)
  a.riposo = { sorriso: .16 + .24 * caso(seme, 4), stretta: -.15, chiudi: .02 + .05 * caso(seme, 5), stupore: 0 }
}
