// I visi degli uomini adulti. Che cosa può esportare: visi-di.js. Lo cura l'agente passanti.
import { aggiusta, mira, mischia } from './visi-forme.js'
const caso = (seme, k) => { const x = Math.sin(seme * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }
/** Le teste vere, per origine. I dodici non ci sono: restano unici. Le u_… sono nel pacchetto (strumenti/volti-nuovi/uomini.json). */
export const pacchetto = 'uomini'
const TESTE = { qui: ['piero', 'luca', 'hannes', 'marco', 'toni', 'u_matteo', 'u_josef', 'u_davide', 'u_florian', 'u_bruno'], africa: ['omar', 'u_kofi', 'u_amadou', 'u_samuel'], asia: ['kenji', 'u_wei', 'u_hiro', 'u_jin'], latina: ['rafael', 'u_diego'] }
/** Le misure di ogni testa vera (strumenti/volti-nuovi/misura-teste.mjs). Millimetri: quanto stacca le labbra rispetto alla testa media, spessore delle labbra, larghezza della bocca, quanto sporge l'orecchio dalla tempia, larghezza delle guance; APRE: quanto apre l'occhio in più. */
const mm = (t) => Object.fromEntries('piero luca hannes marco toni omar kenji rafael u_matteo u_josef u_davide u_florian u_bruno u_kofi u_wei u_diego u_amadou u_samuel u_hiro u_jin'.split(' ').map((n, i) => [n, t[i]]))
const STACCA = mm([0.92, 0.20, 0.16, 0.31, 0.25, -0.76, 0.03, -0.55, 0.56, 1.19, 0.01, 0.79, 0.59, -0.09, -0.66, -0.29, 0.15, 0.00, 1.24, 0.92]), APRE = mm([0.031, 0.074, -0.088, 0.025, -0.041, 0.049, -0.034, 0.197, 0.016, -0.078, -0.082, -0.026, -0.121, 0.081, -0.010, -0.170, -0.057, -0.031, 0.095, 0.066])
const SPESSE = mm([19.7, 21.8, 20.6, 18.9, 23.4, 30.1, 23.6, 23.3, 23.8, 18.9, 22.8, 20.2, 23.5, 27.6, 27.6, 28.9, 24.0, 23.0, 21.5, 19.7]), LARGA = mm([54.8, 55.9, 54.8, 61.3, 54.9, 58.7, 58.6, 53.0, 56.7, 59.2, 57.6, 55.5, 57.1, 64.2, 57.5, 57.6, 58.1, 60.9, 53.1, 55.4]), SPORGE = mm([14.5, 13.6, 13.3, 16.1, 13.3, 14.4, 12.6, 17.1, 12.1, 11.4, 20.5, 15.5, 12.6, 13.3, 16.1, 13.0, 16.3, 15.4, 12.7, 12.0]), GUANCIA = mm([89.7, 90.9, 89.0, 94.5, 90.3, 92.0, 94.4, 86.5, 94.8, 90.6, 92.6, 86.8, 94.2, 97.5, 93.8, 92.3, 94.7, 95.8, 92.6, 87.7])
/** Le carnagioni stanno intorno a quella dei dodici, che è la foto com'è (0xbd856a): prima erano molto più chiare, da gesso. */
const CARNAGIONI = { qui: [0xba8366, 0xb88064, 0xb3795d, 0xbb8569, 0xab7155, 0xb57d61, 0xb17659, 0xa86f52], latina: [0xa56f4f, 0x986345, 0x88563a], asia: [0xba8b69, 0xb07f5e, 0xa37150], africa: [0x79533d, 0x674330, 0x573727, 0x482d20] }
const lim = (x, a, b) => Math.min(b, Math.max(a, x))
const TUTTE = Object.values(TESTE).flat()
/** Il carattere: un naso, una mandibola e un'ossatura per ciascuno, dosi piene. Senza, i lineamenti restano tutti vicini alla media, corti e tondi, da ragazzo. */
const NASI = [{ gobba: 1.5, naso_fuori: 1.1, naso_su: -.9 }, { naso_su: -1.7, naso_fuori: .7, naso_largo: -.8 }, { naso_largo: 1.5, naso_su: -.5 }, { naso_largo: -1.2, naso_fuori: 1.3, naso_su: -.3 }, { naso_su: -1.2, gobba: .6, naso_largo: .8 }, { naso_su: .5, naso_fuori: -.3 }, { gobba: -.8, naso_su: -.6, naso_fuori: .9 }]
const MASCELLE = [{ mandibola: 1.4, mento_fuori: 1 }, { mandibola: -.9, mento_giu: 1.6 }, { mandibola: .7, mento_giu: 1.1, mento_fuori: .6 }, { mandibola: -1.2, zigomi: 1 }, { mandibola: .3, mento_fuori: 1.3 }, { mandibola: .4, mento_giu: -.5 }]
const OSSA = [{ zigomi: 1.2, fronte: .5 }, { zigomi: -1, fronte: .9 }, { occhi_larghi: -1, zigomi: .4 }, { occhi_larghi: .9 }, { mandorla: 1.1, zigomi: .7 }, { mandorla: -.9, fronte: -.4 }]
export function ricetta(r, chi, R) {
  const x = r(), O = x < .64 ? 'qui' : x < .80 ? 'latina' : x < .90 ? 'africa' : 'asia', L = TESTE[O], prima = r.uno(L), f = {}; for (const n in R.f) if (!TUTTE.includes(n)) f[n] = R.f[n] * (n === 'peso' || n === 'eta' ? 1 : .8) // le teste vere sono già diverse: i tratti le variano appena
  f[prima] = r.fra(.92, 1.12); f.occhi_alti = (f.occhi_alti ?? 0) + .18; R.f = f; R.origine = O === 'qui' ? null : O
  R.zone = mischia(r, prima, (O === 'qui' ? L : [...L, ...(O === 'latina' ? ['marco', 'u_davide'] : [])]).filter((n) => n !== prima)); for (const L of [NASI, MASCELLE, OSSA]) { const c = r.uno(L), k = r.fra(.7, 1.1); for (const n in c) f[n] = (f[n] ?? 0) * .6 + c[n] * k }
  // gli anni: uno su quattro è un ragazzo, più di uno su tre ha passato i quaranta; agli altri la pelle si segna e le guance si asciugano
  const y = r(), anni = R.anni = Math.round(y < .24 ? r.fra(20, 29) : y < .62 ? r.fra(29, 41) : r.fra(41, 64)), e = lim((anni - 24) / 32, 0, 1.2); f.eta = e * r.fra(.15, .42); f.solchi = e * r.fra(.3, 1.2); f.borse = e * r.fra(.1, .9); f.palpebre = e * r.fra(0, .6); f.scavato = Math.max(0, r.fra(-.25, .8) - Math.max(0, f.peso ?? 0)) * (.35 + .65 * e); aggiusta(R, TUTTE, .5)
  // l'ossatura: un terzo asciutti (viso stretto e lungo, guance scavate), un terzo di mezzo, gli altri pieni
  const c = r(); R.stretto = c < .36 ? r.fra(.65, 1) : c < .72 ? r.fra(.2, .6) : r.fra(-.25, .15); if (R.stretto > 0 && GUANCIA[prima] < 90) R.stretto *= .85; if (R.stretto > 0 && (GUANCIA[prima] < 89 || (f.zigomi ?? 0) < -.45 || (f.mandibola ?? 0) < -.55)) R.stretto *= .5; /* chi è già stretto di suo non si stringe due volte */ R.lungo = lim(R.stretto * .7 + r.fra(-.35, .45), -.4, 1); R.scavo = c < .36 ? r.fra(.45, 1) : c < .72 ? r.fra(0, .45) : 0; if (c < .36) f.peso = Math.min(f.peso ?? 0, r.fra(-.6, -.1)); const magro = c < .36
  // capelli che ingrigiscono e occhi: metà marroni, pochi celesti
  if (anni > 44 && r() < (anni - 38) / 24) R.capelli = r.uno(anni > 55 ? [0x8f8a84, 0xa39e97, 0x77716b, 0x5e5852] : [0x5a5048, 0x6b625a, 0x4a423c, 0x77716b])
  const i = r(); if (O === 'qui' || O === 'latina') R.iride = i < .52 ? r.uno([0x5b3d22, 0x3a2616, 0x4a2e1a]) : i < .70 ? 0x7a5a34 : O === 'latina' || i < .82 ? 0x4b6b52 : i < .92 ? 0x6b7a72 : 0x5a7f9a
  // labbra chiuse e occhi aperti il giusto: ogni testa stacca le labbra di un tanto e apre l'occhio di un tanto (misurati), e conta quella che dà la bocca, o gli occhi
  const g = R.f, boc = R.zone?.bocca ?? prima, ore = R.zone?.orecchie ?? prima, fine = O === 'qui' ? [16, 24] : [18.5, 27.5] // labbra: quanto sono spesse e larghe lo decide una misura, non il caso; le orecchie sporgono da 10 a 16 mm; niente guance gonfie
  g.labbra = lim((r.fra(...fine) - SPESSE[boc]) / 1.7, -1.8, 1.5); g.bocca = lim((r.fra(49, 59.5) - LARGA[boc]) / 2.8, -1.6, 1); g.orecchie = lim((r.fra(10, 16) - SPORGE[ore]) / 4.4, -1.8, .6); g.peso = Math.min(g.peso ?? 0, magro ? 0 : .75) - Math.max(0, GUANCIA[prima] * .5 + GUANCIA[boc] * .5 - 90) / 4.2 * .6
  g.chiusa = lim((STACCA[boc] + .98 * Math.max(0, g.eta ?? 0) - .27 * g.labbra - .29 * g.peso + .10) / .6, -.4, 2); g.occhi_alti = lim((r.fra(1.0, 1.15) - 1.06 - APRE[R.zone?.occhi ?? prima] + .099 * Math.max(0, g.eta ?? 0)) / .085, -2, 3)
  R.ciglia = r.fra(.55, .78); R.pelle = r.uno(CARNAGIONI[O])
  mira(R, TUTTE, { largo: O === 'qui' ? r.fra(-.3, .8) : r.fra(.1, 1.15), lungo: r.fra(-.3, 1.3), fuori: r.fra(.12, 1.25) }, 2.4); if (R.f.naso_largo < -1.4 && R.stretto > 0) R.stretto *= .5; return R // il naso si sceglie a misura: stretto o largo, corto o lungo, piatto o sporgente
}
/** Mai due uomini con la stessa pelle: più o meno rossi di freddo, lustri o opachi, il viso fermo ognuno a modo suo. */
export function pelle(spec, a, seme) {
  const scura = a.pelle[1] < .17; a.freddo = scura ? .15 : .20 + .26 * caso(seme, 1); a.lucido = .5 + .9 * caso(seme, 2); a.pori = .9 + .5 * caso(seme, 6); a.macchie = .6 + .9 * caso(seme, 7); const R = spec.forma.tratti.ricetta, T = spec.tinte.filter((t) => t[0] === 0).at(-1)?.[1]; if (T !== undefined) a.pelle = [T >> 16, T >> 8 & 255, T & 255].map((x, i) => ((x / 255 + .055) / 1.055) ** 2.4 * [1.19, 1.23, 1.32][i]) // il rapporto fra questa pelle e quella del viso cucito, misurato in foto: avvicinandosi il colore non deve cambiare
  a.sopracciglia = .48 + .16 * caso(seme, 11)
  if (R.anni) a.eta = lim((R.anni - 27) / 42, 0, .75); a.orecchie = a.freddo * (.7 + .6 * caso(seme, 8)); a.labbra = .03 + .12 * caso(seme, 3)
  // a riposo ognuno ha la sua bocca: neutra, appena sorridente, sorriso da un lato, labbra strette, angoli in giù
  const q = caso(seme, 4), k = caso(seme, 5), sole = caso(seme, 10), B = q < .20 ? { sorriso: .18 + .10 * k, stretta: -.05 } : q < .36 ? { sorriso: .34 + .16 * k, stretta: -.08 } : q < .54 ? { sorriso: .58 + .22 * k, stretta: -.10, chiudi: .02 + .06 * k } : q < .66 ? { sorriso: .34, storto: k < .5 ? .8 : -.8, stretta: -.04 } : q < .76 ? { sorriso: .20, apri: .07 + .05 * k, stretta: -.05 } : q < .88 ? { sorriso: .16, stretta: .10 + .10 * k } : { sorriso: .12, giu: .04 + .06 * k, stretta: 0 }; if (sole > .78) B.chiudi = .08 + .08 * k // uno su cinque stringe gli occhi al sole
  a.riposo = { chiudi: -.10 + .08 * caso(seme, 9) /* la palpebra scopre la pupilla e il puntino del sole */, stupore: sole < .2 ? .10 : 0, ...B }
}
const S = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** L'ossatura, uguale sul viso cucito e sulla testa da vicino: stringe zigomi, guance e mandibola, allunga sotto gli occhi, scava la guancia. Non tocca occhi, cranio e collo. */
export function ritocca(p, R) {
  if (!R.stretto && !R.lungo && !R.scavo || p[1] < 1.53 || p[1] > 1.73) return; const x = Math.abs(p[0]), y = p[1], z = p[2]
  const giu = S(1.535, 1.575, y), su = 1 - S(1.662, 1.676, y), alto = (1 - S(1.70, 1.73, y)) * S(.044, .060, x), k = giu * Math.max(su * S(.012, .040, x), alto), davanti = S(-.01, .045, z)
  p[0] *= 1 - R.stretto * .072 * k; const g = (y - 1.628) / .020, h = (x - .052) / .016; p[0] -= Math.sign(p[0]) * R.scavo * .0042 * Math.exp(-g * g - h * h) * S(.03, .06, z)
  p[1] -= R.lungo * .0065 * S(1.668, 1.585, y) * S(1.530, 1.572, y) * davanti
}
