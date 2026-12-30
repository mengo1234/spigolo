// I visi delle donne adulte e degli anziani, uomini e donne: chi sono (lineamenti, anni, origine, carnagione), che pelle hanno da vicino, che faccia fanno quando stanno fermi. Che cosa si può esportare: visi-di.js.
// Le forme in più stanno nel pacchetto «adulti» (strumenti/volti-nuovi/forme_adulti.py), la pelle con gli anni in nonna_* e nonno_* (rughe.py), i ritocchi di colore in visi-adulti.js.
import { aggiusta, mischia } from './visi-forme.js'
export const pacchetto = 'adulti'
/** Due pelli in più, vere: quella di chi ha passato i quarant'anni (nei, righe sottili) e quella scura, che ha altri contrasti (pelli_adulti.py). */
export const foto = [{ nome: 'p_berta', media: [.520, .275, .179] }, { nome: 'p_zola', media: [.167, .079, .045] }]
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), caso = (seme, k) => { const x = Math.sin(seme * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }

/** La carnagione vera: quanta luce rimanda la pelle. Quella chiara ne rimanda poco più di metà nel rosso; le tinte di prima arrivavano a tre quarti, come il gesso. */
const NOSTRANA = [0xcf9e85, 0xc79379, 0xc08c70, 0xca9880, 0xb58166, 0xc28f78], CARNAGIONI = { asia: [0xc69c82, 0xba8f74, 0xab7d63], latina: [0xb58365, 0xa57556, 0x916247], africa: [0x7d5641, 0x6a4633, 0x5a392a, 0x4a2f22] }
/** Le teste vere (strumenti/volti-nuovi/teste_adulti.py), con gli anni che hanno. Ognuna è una persona intera; le altre le prestano una zona, solo fra età vicine. */
const DONNE = { d_alma: 28, d_dora: 22, d_fatima: 33, d_berta: 46 }, ALTROVE = { d_fatima: 33, d_hana: 30, d_zola: 26 }, NONNE = { d_rosa: 74, d_agnes: 68 }, NONNI = { d_alois: 77, d_bruno: 70 }, TUTTE = Object.keys({ ...DONNE, ...ALTROVE }), VECCHI = Object.keys({ ...NONNE, ...NONNI })
const ORIGINE = { d_hana: 'asia', d_zola: 'africa', d_fatima: 'latina' }
/** Quanto ogni forma stacca le labbra (mm) e quanto apre l'occhio (1 = quello del modello): misurati, prove/visi-adulti-conti.mjs. Gli occhi delle teste sono già aperti il giusto; qui si toglie quello che ci aggiungono tratti e anni, e si chiude la bocca della testa che la presta. */
const STACCA = { naso_largo: .11, labbra: -.26, fronte: .08, eta: 1.04, peso: -.13, d_alma: 1.55, d_berta: 1.07, d_dora: .87, d_fatima: .78, d_hana: 1.14, d_zola: .34, d_rosa: 1.78, d_agnes: .65, d_alois: 1.08, d_bruno: .77 }, APRE = { eta: -.099, peso: -.057, palpebre: -.028, allegro: -.046 }, somma = (T, f) => { let s = 0; for (const n in f) s += (T[n] ?? 0) * f[n]; return s }

export function ricetta(r, { donna, vecchio, robusto = 0 }, R) {
  const f = {}, s = R.s, g = () => (r() + r() + r() - 1.5) * 1.55, T = (n, k, c = 0) => { f[n] = c + g() * k }, da = !vecchio && r.si(.2), L = vecchio ? (donna ? NONNE : NONNI) : da ? ALTROVE : DONNE, nomi = Object.keys(L), prima = r.uno(nomi), O = da ? ORIGINE[prima] : null
  f[prima] = r.fra(.94, 1.06); const anni = L[prima] + r.fra(-5, vecchio ? 6 : 16), e = lim((anni - (L[prima] > 45 ? L[prima] : 34)) / (vecchio ? 38 : 24)); R.anni = Math.round(anni) // gli anni che la testa ha già non si aggiungono due volte
  // i tratti suoi: poco, le teste sono già diverse
  T('naso_largo', .4); T('naso_fuori', .4); T('naso_su', .4); T('gobba', .35, .05); T('mandibola', .35); T('zigomi', .4); T('mento_giu', .4); T('mento_fuori', .3); T('occhi_larghi', .3); T('mandorla', .3); T('bocca', .5, prima === 'd_zola' ? -.4 : 0 /* la sua è già la più larga di tutte */); T('fronte', .3); T('orecchie', .3, vecchio ? .2 : -.1); T('labbra', .5)
  f.peso = lim(robusto * .55 + g() * .3 - .1, -.5, .9)
  const p = (n, a, b) => { f[n] = r.fra(a, b) }
  if (vecchio) { p('eta', -.1, .3); p('palpebre', -.25, .3); p('borse', -.35, .4); p('solchi', -.3, .4); p('guance_giu', -.3, .4); p('collo_eta', -.2, .3); p('bocca_eta', -.2, .3); p('scavato', -.15, .3) } else if (e > .02) { f.eta = e * .4; for (const [n, a, b] of [['palpebre', .1, .8], ['borse', .1, 1.1], ['solchi', .4, 1.3], ['guance_giu', .1, .9], ['collo_eta', .3, 1]]) f[n] = e * r.fra(a, b) }
  if (!vecchio && anni > 44) { const q = lim((anni - 42) / 20); for (const [n, a, b] of [['palpebre', .5, 1], ['borse', .5, 1.1], ['solchi', 1.0, 1.7], ['guance_giu', .7, 1.2], ['collo_eta', .9, 1.5], ['bocca_eta', .2, .6]]) f[n] = Math.max(f[n] ?? 0, q * r.fra(a, b)); f.eta = Math.max(f.eta ?? 0, q * .38); R.grigi = Math.round(lim(q * .9 + r.fra(-.25, .3)) * 100) / 100 } // dopo i quarantacinque gli anni si vedono: pieghe naso-bocca, palpebra scesa, mandibola meno tesa, collo, i primi grigi
  if (vecchio) R.grigi = Math.round(lim((anni - 45) / 28) * 100) / 100 // serve solo a chi ha ancora i capelli scuri
  p('allegro', vecchio ? -.2 : 0, .35)
  f.occhi_alti = lim((r.fra(-.035, .04) - somma(APRE, f)) / .085, -1, 2)
  R.f = f; R.origine = O; R.ciglia = vecchio ? .62 : donna ? r.fra(.8, 1.05) : 1; R.pelle = r.uno(O ? CARNAGIONI[O] : NOSTRANA)
  // zona per zona, da teste di età vicina. Chi viene da lontano resta coi suoi lineamenti
  const altre = nomi.filter((n) => n !== prima && Math.abs(L[n] - L[prima]) < 20 && (!da || ORIGINE[n] === O)); R.zone = mischia(r, prima, altre, vecchio ? .55 : .7); if (vecchio || !Object.keys(R.zone).length) for (const n of ['naso_largo', 'naso_fuori', 'naso_su', 'mandibola', 'zigomi', 'mento_giu', 'bocca', 'fronte']) f[n] *= vecchio ? 1.4 : 1.6 /* chi ha una testa sola si distingue coi tratti */; aggiusta(R, vecchio ? VECCHI : TUTTE, .25)
  const h = Math.round(Math.abs(f.naso_largo) * 1e5) % 9973; { const k = caso(h, 22), j = caso(h, 23); R.iride = O ? (j < .6 ? 0x3a2616 : 0x5b3d22) : k < .38 ? (j < .5 ? 0x5b3d22 : 0x7a5a34) : k < .72 ? 0x5a7f9a : 0x4b6b52 } // in montagna gli occhi chiari sono tanti quanto quelli scuri
  if (donna && !vecchio) { const k = caso(h, 21); R.arco = /fatima|zola/.test(prima) ? (k < .5 ? 7 : 9) : [7, 9, 11, 11, 13][k * 5 | 0] } // quattro forme di sopracciglia
  const m = R.zone?.bocca; f.chiusa = lim((somma(STACCA, m ? { ...f, [prima]: 0, [m]: 1 } : f) - .22) / .48, -.6, 5)
}

/** Come si vede da vicino: i campi di a sono spiegati in visi-vicini.js. */
export function pelle(spec, a, seme) {
  const R = spec.forma.tratti.ricetta, vecchio = !!spec.forma.vecchio, donna = !!spec.donna, c = (k) => caso(seme + (spec.tinte[0]?.[1] ?? 0) % 101, k), T = spec.tinte.filter((t) => t[0] === 0).at(-1)?.[1] // l'ultima tinta scritta è quella che ha anche il collo
  if (T !== undefined) a.pelle = [T >> 16, T >> 8 & 255, T & 255].map((x) => { x /= 255; return x < .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4 })
  const scura = a.pelle[1] < .15, anni = R.anni ?? spec.eta, scia = /sciat|maestro|montanaro/.test(spec.tipo)
  a.eta = vecchio ? lim((anni - 40) / 34, .7, 1) : anni < 39 ? 0 : lim((anni - 39) / 26) * .75 + lim((anni - 44) / 8) * .18; if (donna && !vecchio) a.foto = [scura ? 'p_zola' : anni > 38 ? 'p_berta' : 'f001', 'nonna']
  a.freddo = scura ? .12 : (vecchio ? .05 : .08) + (vecchio ? .13 : .26) * c(1) /* di più, in ombra diventa una fascia viola */; a.sole = scura || !scia || c(2) > .5 ? 0 : .35 + .45 * c(3); a.lucido = vecchio ? .35 + .4 * c(4) : .45 + .6 * c(4); a.pori = vecchio ? 1.1 : .5 + .4 * c(11) + (anni > 40 ? .3 : 0); a.macchie = .5 + .7 * c(12) + (anni > 45 ? .35 : 0); a.orecchie = a.freddo * (.8 + .6 * c(13))
  a.labbra = scura ? .04 : vecchio ? .08 + .14 * c(5) : .24 + .30 * c(5); if (!donna) a.labbra *= .5; if (vecchio) { a.trucco = donna && c(6) < .3 ? .4 : 0; a.rossetto = a.trucco ? 1 : 0 } else { a.trucco *= .35; if (c(6) > .25) a.rossetto = 0 }
  a.luceIride = a.iride === 'nocciola' ? (R.origine ? .62 + .3 * c(16) : .8 + .45 * c(16)) : .8 + .25 * c(16) // quelli scuri non sono mai neri
  a.sopracciglia = vecchio ? .16 : .38 + .14 * c(7) + (R.arco < 10 ? .14 : 0)
  // ognuno ha la sua aria: serena, allegra, mezzo sorriso da una parte, curiosa, calda (gli occhi sorridono con la bocca). Le labbra restano chiuse
  const ARIE = [{ sorriso: .42 }, { sorriso: .62, chiudi: .05 }, { sorriso: .46, storto: .26 }, { sorriso: .34, stupore: .14 }, { sorriso: .54, chiudi: .09, storto: -.14 }], z = ARIE[c(8) * 5 | 0], q = vecchio ? .85 : 1
  a.riposo = { sorriso: z.sorriso * q + .06 * c(9), stretta: (vecchio ? -.16 : -.08 - .08 * c(9)) - (z.sorriso > .5 ? .10 : 0), chiudi: .01 + (z.chiudi ?? 0) + .03 * c(10), stupore: z.stupore ?? 0, storto: (z.storto ?? 0) * (vecchio ? .45 : 1) }
}
