// I visi delle donne adulte e degli anziani, uomini e donne: chi sono (lineamenti, anni, origine, carnagione), che pelle hanno da vicino, che faccia fanno quando stanno fermi. Che cosa si può esportare: visi-di.js.
// Le forme in più stanno nel pacchetto «adulti» (strumenti/volti-nuovi/forme_adulti.py), la pelle con gli anni in nonna_* e nonno_* (rughe.py), i ritocchi di colore in visi-adulti.js.
export const pacchetto = 'adulti'
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), caso = (seme, k) => { const x = Math.sin(seme * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }

/** La carnagione vera: quanta luce rimanda la pelle. Quella chiara ne rimanda poco più di metà nel rosso; le tinte di prima arrivavano a tre quarti, come il gesso. */
const NOSTRANA = [0xcf9e85, 0xc79379, 0xc08c70, 0xca9880, 0xb58166, 0xc28f78], CARNAGIONI = { asia: [0xc49877, 0xb88b69, 0xad7d5b], latina: [0xb58365, 0xa57556, 0x916247], africa: [0x7d5641, 0x6a4633, 0x5a392a, 0x4a2f22] }
/** Le teste di base: donne, anziane, anziani. Ognuna con la sua origine; quelle senza sono di qui. */
const DONNE = ['chiara', 'nora', 'giulia', 'irene', 'elena', 'alma', 'berta', 'dora', 'rosa'], ALTROVE = ['marta', 'hana', 'amina', 'zola', 'sari', 'fatima'], NONNE = ['rosa', 'agnes', 'nora', 'irene', 'berta', 'elena'], NONNI = ['alois', 'bruno', 'hannes', 'toni', 'piero', 'marco']
const ORIGINE = { marta: 'asia', hana: 'asia', amina: 'africa', zola: 'africa', sari: 'latina', fatima: 'latina' }
/** Le teste nate con gli occhi spalancati: a queste si abbassa un poco la palpebra. */
const SPALANCATE = { chiara: .9, nora: .8, giulia: 1, irene: .5, elena: .7, amina: .8, sari: .6, marta: .4, piero: .6, marco: .5, hannes: .4 }

export function ricetta(r, { donna, vecchio, robusto = 0 }, R) {
  const f = {}, s = R.s, g = () => (r() + r() + r() - 1.5) * 1.35, T = (n, k, c = 0) => { f[n] = c + g() * k }, da = !vecchio && r.si(.17), L = vecchio ? (donna ? NONNE : NONNI) : da ? ALTROVE : DONNE, prima = r.uno(L), O = ORIGINE[prima], altre = L.filter((n) => n !== prima && ORIGINE[n] === O), seconda = altre.length ? r.uno(altre) : null, k = r.fra(-.12, .42)
  f[prima] = (seconda ? 1 - Math.max(0, k) : 1) * r.fra(.92, 1.15); if (seconda) f[seconda] = k
  // gli anni di ciascuna: metà ha meno di trentotto anni, una su sei più di cinquanta
  const x = r(), anni = vecchio ? r.fra(64, 82) : x < .52 ? r.fra(20, 38) : x < .84 ? r.fra(38, 51) : r.fra(51, 65), e = vecchio ? r.fra(.62, 1) : lim((anni - 34) / 38) ; R.anni = Math.round(anni)
  // i lineamenti suoi, sopra quelli delle teste
  T('naso_largo', .75); T('naso_fuori', .8, vecchio ? .25 : -.1); T('naso_su', .8, vecchio ? -.35 : .1); T('gobba', .55, vecchio ? .2 : -.05); T('mandibola', .7, donna ? -.2 : 0); T('zigomi', .85); T('mento_giu', .75); T('mento_fuori', .6); T('occhi_larghi', .6); T('mandorla', .65, .1); T('bocca', .95); T('fronte', .45); T('orecchie', .4, vecchio ? .45 : -.1)
  T('labbra', .8, vecchio ? -.1 : .1 - e * .35); if (vecchio) f.labbra = Math.max(-.35, f.labbra) // più sottili di così le labbra si staccano e la bocca resta mezza aperta: a quell'età rientrano, lo fa bocca_eta
  f.occhi_alti = g() * .35 - (vecchio ? .15 : .22) - .75 * ((SPALANCATE[prima] ?? 0) * f[prima] + (SPALANCATE[seconda] ?? 0) * (f[seconda] ?? 0)); f.peso = lim(robusto * .9 + g() * .35 + (vecchio ? .05 : 0), -.6, 1.1)
  // gli anni, a pezzi: a chi scende la palpebra, a chi la guancia, chi si asciuga e chi no
  const p = (n, a, b) => { f[n] = e * r.fra(a, b) }
  f.eta = vecchio ? r.fra(.45, .85) : e * .45; if (e > .05) { p('palpebre', .15, vecchio ? .8 : .7); p('borse', .05, 1); p('solchi', .25, .95); p('guance_giu', 0, donna ? .75 : .7); p('collo_eta', .3, 1.1); p('bocca_eta', .15, .9); f.scavato = e * Math.max(0, r.fra(-.4, .9) - Math.max(0, f.peso) * .8) }
  f.allegro = vecchio ? r.fra(.35, 1) : r.fra(0, .6) // il sorriso negli occhi
  R.f = f; R.origine = O ?? null; R.ciglia = vecchio ? .62 : donna ? r.fra(.85, 1.12) : 1; R.pelle = r.uno(O ? CARNAGIONI[O] : NOSTRANA)
}

/** Come si vede da vicino: i campi di a sono spiegati in visi-vicini.js. */
export function pelle(spec, a, seme) {
  const R = spec.forma.tratti.ricetta, vecchio = !!spec.forma.vecchio, donna = !!spec.donna, c = (k) => caso(seme + (spec.tinte[0]?.[1] ?? 0) % 101, k), T = spec.tinte.filter((t) => t[0] === 0).at(-1)?.[1] // l'ultima tinta scritta è quella che ha anche il collo
  if (T !== undefined) a.pelle = [T >> 16, T >> 8 & 255, T & 255].map((x) => { x /= 255; return x < .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4 })
  const scura = a.pelle[1] < .15, anni = R.anni ?? spec.eta, scia = /sciat|maestro|montanaro/.test(spec.tipo)
  a.eta = vecchio ? lim((anni - 40) / 34, .7, 1) : lim((anni - 32) / 46) * .85
  a.freddo = scura ? .12 : .22 + .62 * c(1); a.sole = scura || !scia || c(2) > .5 ? 0 : .35 + .45 * c(3); a.lucido = vecchio ? .55 + .4 * c(4) : .65 + .55 * c(4)
  a.labbra = vecchio ? .16 + .20 * c(5) : .34 + .42 * c(5); if (!donna) a.labbra *= .5; if (vecchio) { a.trucco = donna && c(6) < .3 ? .4 : 0; a.rossetto = a.trucco ? 1 : 0 } else a.trucco *= .85
  a.sopracciglia = vecchio ? .16 : .26 + .14 * c(7)
  a.riposo = { sorriso: vecchio ? .24 + .34 * c(8) : .14 + .36 * c(8), stretta: vecchio ? -.16 : -.08 - .10 * c(9), chiudi: .03 + .08 * c(10), stupore: 0 }
}
