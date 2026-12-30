// I visi degli uomini adulti. Che cosa può esportare: visi-di.js. Lo cura l'agente passanti.
import { aggiusta, mischia } from './visi-forme.js'
const caso = (seme, k) => { const x = Math.sin(seme * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }
/** Le teste vere, per origine. I dodici non ci sono: restano unici. Le u_… sono nel pacchetto (strumenti/volti-nuovi/uomini.json). */
export const pacchetto = 'uomini'
const TESTE = { qui: ['piero', 'luca', 'hannes', 'marco', 'toni', 'u_matteo', 'u_josef', 'u_davide', 'u_florian', 'u_bruno'], africa: ['omar', 'u_kofi', 'u_amadou', 'u_samuel'], asia: ['kenji', 'u_wei', 'u_hiro', 'u_jin'], latina: ['rafael', 'u_diego'] }
/** Le misure di ogni testa vera (strumenti/volti-nuovi/misura-teste.mjs). Millimetri: quanto stacca le labbra rispetto alla testa media, spessore delle labbra, larghezza della bocca, quanto sporge l'orecchio dalla tempia, larghezza delle guance; APRE: quanto apre l'occhio in più. */
const mm = (t) => Object.fromEntries('piero luca hannes marco toni omar kenji rafael u_matteo u_josef u_davide u_florian u_bruno u_kofi u_wei u_diego u_amadou u_samuel u_hiro u_jin'.split(' ').map((n, i) => [n, t[i]]))
const STACCA = mm([0.92, 0.20, 0.16, 0.31, 0.25, -0.76, 0.03, -0.55, 0.56, 1.19, 0.01, 0.79, 0.59, -0.09, -0.66, -0.29, 0.15, 0.00, 1.24, 0.92]), APRE = mm([0.031, 0.074, -0.088, 0.025, -0.041, 0.049, -0.034, 0.197, 0.016, -0.078, -0.082, -0.026, -0.121, 0.081, -0.010, -0.170, -0.057, -0.031, 0.095, 0.066])
const SPESSE = mm([19.7, 21.8, 20.6, 18.9, 23.4, 30.1, 23.6, 23.3, 23.8, 18.9, 22.8, 20.2, 23.5, 27.6, 27.6, 28.9, 24.0, 23.0, 21.5, 19.7]), LARGA = mm([54.8, 55.9, 54.8, 61.3, 54.9, 58.7, 58.6, 53.0, 56.7, 59.2, 57.6, 55.5, 57.1, 64.2, 57.5, 57.6, 58.1, 60.9, 53.1, 55.4]), SPORGE = mm([14.5, 13.6, 13.3, 16.1, 13.3, 14.4, 12.6, 17.1, 12.1, 11.4, 20.5, 15.5, 12.6, 13.3, 16.1, 13.0, 16.3, 15.4, 12.7, 12.0]), GUANCIA = mm([89.7, 90.9, 89.0, 94.5, 90.3, 92.0, 94.4, 86.5, 94.8, 90.6, 92.6, 86.8, 94.2, 97.5, 93.8, 92.3, 94.7, 95.8, 92.6, 87.7])
/** Le carnagioni stanno intorno a quella dei dodici, che è la foto com'è (0xbd856a): prima erano molto più chiare, da gesso. */
const CARNAGIONI = { qui: [0xbf886c, 0xbd856a, 0xb87e62, 0xc08a6f, 0xb0765a, 0xba8267, 0xb67b5e, 0xad7357], latina: [0xaa7354, 0x9c6749, 0x8c5a3e], asia: [0xbf906f, 0xb58463, 0xa87655], africa: [0x7d5641, 0x6a4633, 0x5a392a, 0x4a2f22] }
const lim = (x, a, b) => Math.min(b, Math.max(a, x))
const TUTTE = Object.values(TESTE).flat()
/** Il carattere: un naso, una mandibola e un'ossatura per ciascuno, dosi piene. Senza, i lineamenti restano tutti vicini alla media, corti e tondi, da ragazzo. */
const NASI = [{ gobba: 1.5, naso_fuori: 1.1, naso_su: -.9 }, { naso_su: -1.7, naso_fuori: .7, naso_largo: -.8 }, { naso_largo: 1.5, naso_su: -.5 }, { naso_largo: -1.2, naso_fuori: 1.3, naso_su: -.3 }, { naso_su: -1.2, gobba: .6, naso_largo: .8 }, { naso_su: .5, naso_fuori: -.3 }, { gobba: -.8, naso_su: -.6, naso_fuori: .9 }]
const MASCELLE = [{ mandibola: 1.4, mento_fuori: 1 }, { mandibola: -.9, mento_giu: 1.6 }, { mandibola: .7, mento_giu: 1.1, mento_fuori: .6 }, { mandibola: -1.2, zigomi: 1 }, { mandibola: .3, mento_fuori: 1.3 }, { mandibola: .4, mento_giu: -.5 }]
const OSSA = [{ zigomi: 1.2, fronte: .5 }, { zigomi: -1, fronte: .9 }, { occhi_larghi: -1, zigomi: .4 }, { occhi_larghi: .9 }, { mandorla: 1.1, zigomi: .7 }, { mandorla: -.9, fronte: -.4 }]
export function ricetta(r, chi, R) {
  const x = r(), O = x < .83 ? 'qui' : x < .90 ? 'latina' : x < .95 ? 'africa' : 'asia', L = TESTE[O], prima = r.uno(L), f = {}; for (const n in R.f) if (!TUTTE.includes(n)) f[n] = R.f[n] * (n === 'peso' || n === 'eta' ? 1 : .8) // le teste vere sono già diverse: i tratti le variano appena
  f[prima] = r.fra(.92, 1.12); f.occhi_alti = (f.occhi_alti ?? 0) + .18; R.f = f; R.origine = O === 'qui' ? null : O
  R.zone = mischia(r, prima, (O === 'qui' ? L : [...L, ...(O === 'latina' ? ['marco', 'u_davide'] : [])]).filter((n) => n !== prima)); for (const L of [NASI, MASCELLE, OSSA]) { const c = r.uno(L), k = r.fra(.7, 1.1); for (const n in c) f[n] = (f[n] ?? 0) * .6 + c[n] * k }
  // gli anni: solo uno su quattro è un ragazzo; agli altri la pelle si segna e le guance si asciugano
  const y = r(), anni = R.anni = Math.round(y < .25 ? r.fra(20, 30) : y < .70 ? r.fra(30, 44) : r.fra(44, 58)), e = lim((anni - 24) / 34, 0, 1); f.eta = e * r.fra(.15, .42); f.solchi = e * r.fra(.3, 1.2); f.borse = e * r.fra(.1, .9); f.palpebre = e * r.fra(0, .6); f.scavato = Math.max(0, r.fra(-.25, .8) - Math.max(0, f.peso ?? 0)) * (.35 + .65 * e); aggiusta(R, TUTTE, .5)
  // labbra chiuse e occhi aperti il giusto: ogni testa stacca le labbra di un tanto e apre l'occhio di un tanto (misurati), e conta quella che dà la bocca, o gli occhi
  const g = R.f, boc = R.zone?.bocca ?? prima, ore = R.zone?.orecchie ?? prima, fine = O === 'qui' ? [17.8, 22] : [19.5, 26.5] // labbra: quanto sono spesse e larghe lo decide una misura, non il caso; le orecchie sporgono da 10 a 16 mm; niente guance gonfie
  g.labbra = lim((r.fra(...fine) - SPESSE[boc]) / 1.7, -1.6, 1); g.bocca = lim((r.fra(51.5, 57) - LARGA[boc]) / 2.8, -1.6, .6); g.orecchie = lim((r.fra(10, 16) - SPORGE[ore]) / 4.4, -1.8, .6); g.peso = Math.min(g.peso ?? 0, .75) - Math.max(0, GUANCIA[prima] * .5 + GUANCIA[boc] * .5 - 90) / 4.2 * .6
  g.chiusa = lim((STACCA[boc] + .98 * Math.max(0, g.eta ?? 0) - .27 * g.labbra - .29 * g.peso + .10) / .6, -.4, 2); g.occhi_alti = lim((r.fra(1.05, 1.17) - 1.06 - APRE[R.zone?.occhi ?? prima] + .099 * Math.max(0, g.eta ?? 0)) / .085, -2, 3)
  R.ciglia = r.fra(.55, .78); R.pelle = r.uno(CARNAGIONI[O]); return R
}
/** Mai due uomini con la stessa pelle: più o meno rossi di freddo, lustri o opachi, il viso fermo ognuno a modo suo. */
export function pelle(spec, a, seme) {
  const scura = a.pelle[1] < .17; a.freddo = scura ? .15 : .42 + .5 * caso(seme, 1); a.lucido = .5 + .9 * caso(seme, 2); a.pori = .9 + .5 * caso(seme, 6); a.macchie = .6 + .9 * caso(seme, 7); const R = spec.forma.tratti.ricetta, T = spec.tinte.filter((t) => t[0] === 0).at(-1)?.[1]; if (T !== undefined) a.pelle = [T >> 16, T >> 8 & 255, T & 255].map((x) => ((x / 255 + .055) / 1.055) ** 2.4) // la stessa del collo, com'è: schiarita e raffreddata diventava gesso
  if (R.anni) a.eta = lim((R.anni - 27) / 42, 0, .75); a.orecchie = a.freddo * (.7 + .6 * caso(seme, 8)); a.labbra = .10 + .22 * caso(seme, 3)
  a.riposo = { sorriso: .06 + .20 * caso(seme, 4), stretta: -.04, chiudi: .02 + .05 * caso(seme, 5), stupore: 0 }
}
