// I visi delle donne adulte e degli anziani, uomini e donne: chi sono (lineamenti, anni, origine, carnagione), che pelle hanno da vicino, che faccia fanno quando stanno fermi. Che cosa si può esportare: visi-di.js.
// Le forme in più stanno nel pacchetto «adulti» (strumenti/volti-nuovi/forme_adulti.py), la pelle con gli anni in nonna_* e nonno_* (rughe.py), i ritocchi di colore in visi-adulti.js.
export const pacchetto = 'adulti'
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), caso = (seme, k) => { const x = Math.sin(seme * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }

/** La carnagione vera: quanta luce rimanda la pelle. Quella chiara ne rimanda poco più di metà nel rosso; le tinte di prima arrivavano a tre quarti, come il gesso. */
const NOSTRANA = [0xcf9e85, 0xc79379, 0xc08c70, 0xca9880, 0xb58166, 0xc28f78], CARNAGIONI = { asia: [0xc49877, 0xb88b69, 0xad7d5b], latina: [0xb58365, 0xa57556, 0x916247], africa: [0x7d5641, 0x6a4633, 0x5a392a, 0x4a2f22] }
/** Le teste di base: donne, anziane, anziani. Ognuna con la sua origine; quelle senza sono di qui. */
const DONNE = ['chiara', 'nora', 'giulia', 'irene', 'elena', 'alma', 'berta', 'dora', 'rosa'], ALTROVE = ['marta', 'hana', 'amina', 'zola', 'sari', 'fatima'], NONNE = ['rosa', 'agnes', 'nora', 'irene', 'berta', 'elena'], NONNI = ['alois', 'bruno', 'hannes', 'toni', 'piero', 'marco']
const ORIGINE = { marta: 'asia', hana: 'asia', amina: 'africa', zola: 'africa', sari: 'latina', fatima: 'latina' }
/** Quanto ogni forma stacca le labbra (mm) e quanto apre l'occhio (1 = quello del modello): misurati, prove/visi-adulti-conti.mjs. Sommando le teste la bocca restava mezza aperta e gli occhi venivano sbarrati o mezzi chiusi: qui si rimettono a posto. */
const STACCA = { chiara: -.06, nora: .56, marta: .54, amina: -.41, piero: .84, hannes: .14, giulia: -.06, irene: -.05, elena: -.2, sari: .25, marco: .29, toni: .24, alma: .81, berta: 1.36, dora: .25, hana: .15, zola: -.46, rosa: .78, agnes: 1.26, alois: .78, bruno: .94, naso_largo: .11, labbra: -.26, fronte: .08, eta: 1.04, peso: -.13 }
const APRE = { chiara: .05, nora: -.137, marta: .053, piero: .031, hannes: -.088, giulia: .101, irene: .037, elena: .237, marco: .025, toni: -.041, alma: .037, berta: -.175, dora: -.077, fatima: .017, hana: -.113, zola: .123, rosa: -.105, agnes: -.224, alois: -.09, bruno: -.293, eta: -.099, peso: -.057, palpebre: -.028, allegro: -.046 }, somma = (T, f) => { let s = 0; for (const n in f) s += (T[n] ?? 0) * f[n]; return s }

export function ricetta(r, { donna, vecchio, robusto = 0 }, R) {
  const f = {}, s = R.s, g = () => (r() + r() + r() - 1.5) * 1.55, T = (n, k, c = 0) => { f[n] = c + g() * k }, da = !vecchio && r.si(.17), L = vecchio ? (donna ? NONNE : NONNI) : da ? ALTROVE : DONNE, prima = r.uno(L), O = ORIGINE[prima], altre = L.filter((n) => n !== prima && ORIGINE[n] === O), seconda = altre.length ? r.uno(altre) : null, k = r.fra(-.12, .42)
  f[prima] = (seconda ? 1 - Math.max(0, k) : 1) * r.fra(.92, 1.15); if (seconda) f[seconda] = k
  // gli anni di ciascuna: metà ha meno di trentotto anni, una su sei più di cinquanta
  const x = r(), anni = vecchio ? r.fra(64, 82) : x < .52 ? r.fra(20, 38) : x < .84 ? r.fra(38, 51) : r.fra(51, 65), e = vecchio ? r.fra(.62, 1) : lim((anni - 34) / 38) ; R.anni = Math.round(anni)
  // i lineamenti suoi, sopra quelli delle teste
  T('naso_largo', .75); T('naso_fuori', .8, vecchio ? .25 : -.1); T('naso_su', .8, vecchio ? -.35 : .1); T('gobba', .55, vecchio ? .2 : -.05); T('mandibola', .7, donna ? -.2 : 0); T('zigomi', .85); T('mento_giu', .75); T('mento_fuori', .6); T('occhi_larghi', .6); T('mandorla', .65, .1); T('bocca', 1.2); T('fronte', .45); T('orecchie', .4, vecchio ? .45 : -.1)
  T('labbra', 1.05, vecchio ? -.35 : .05 - e * .4); f.peso = lim(robusto * .9 + g() * .35 + (vecchio ? .05 : 0), -.6, 1.1)
  // gli anni, a pezzi: a chi scende la palpebra, a chi la guancia, chi si asciuga e chi no
  const p = (n, a, b) => { f[n] = e * r.fra(a, b) }
  f.eta = vecchio ? r.fra(.65, 1.1) : e * .45; if (e > .05) { p('palpebre', vecchio ? .55 : .15, vecchio ? 1.25 : .85); p('borse', vecchio ? .55 : .15, vecchio ? 1.5 : 1.3); p('solchi', vecchio ? .85 : .5, vecchio ? 1.6 : 1.45); p('guance_giu', .1, 1); p('collo_eta', .3, 1.1); p('bocca_eta', .3, 1.2); f.scavato = e * Math.max(0, r.fra(-.4, .9) - Math.max(0, f.peso) * .8) }
  f.allegro = vecchio ? r.fra(.2, .9) : r.fra(0, .3) // il sorriso negli occhi
  f.occhi_alti = lim((r.fra(...(vecchio ? [.93, 1.07] : [1.04, 1.18])) - 1.06 - somma(APRE, f)) / .085, -2, 3.4); f.chiusa = lim((somma(STACCA, f) + .15) / .48, -.4, 5)
  R.f = f; R.origine = O ?? null; R.ciglia = vecchio ? .62 : donna ? r.fra(.85, 1.12) : 1; R.pelle = r.uno(O ? CARNAGIONI[O] : NOSTRANA)
}

/** Come si vede da vicino: i campi di a sono spiegati in visi-vicini.js. */
export function pelle(spec, a, seme) {
  const R = spec.forma.tratti.ricetta, vecchio = !!spec.forma.vecchio, donna = !!spec.donna, c = (k) => caso(seme + (spec.tinte[0]?.[1] ?? 0) % 101, k), T = spec.tinte.filter((t) => t[0] === 0).at(-1)?.[1] // l'ultima tinta scritta è quella che ha anche il collo
  if (T !== undefined) a.pelle = [T >> 16, T >> 8 & 255, T & 255].map((x) => { x /= 255; return x < .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4 })
  const scura = a.pelle[1] < .15, anni = R.anni ?? spec.eta, scia = /sciat|maestro|montanaro/.test(spec.tipo)
  if (vecchio && !donna) a.pelle = a.pelle.map((x, i) => x * [1.18, 1.34, 1.48][i]) // lo stesso colore del viso cucito, misurato in foto: avvicinandosi non si abbronzano
  a.eta = vecchio ? lim((anni - 40) / 34, .7, 1) : lim((anni - 32) / 46) * .85
  a.freddo = scura ? .12 : .14 + (vecchio ? .36 : .46) * c(1); a.sole = scura || !scia || c(2) > .5 ? 0 : .35 + .45 * c(3); a.lucido = vecchio ? .3 + .35 * c(4) : .35 + .45 * c(4)
  a.labbra = scura ? .04 : vecchio ? .08 + .16 * c(5) : .14 + .26 * c(5); if (!donna) a.labbra *= .5; if (vecchio) { a.trucco = donna && c(6) < .3 ? .4 : 0; a.rossetto = a.trucco ? 1 : 0 } else a.trucco *= .5
  a.sopracciglia = vecchio ? .16 : .26 + .14 * c(7)
  a.riposo = { sorriso: vecchio ? .18 + .30 * c(8) : .08 + .26 * c(8), stretta: vecchio ? -.16 : -.08 - .10 * c(9), chiudi: vecchio ? .15 + .09 * c(10) /* le palpebre pesano anche da vicino */ : .01 + .05 * c(10), stupore: 0 }
}
