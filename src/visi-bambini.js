// I visi di bambini e ragazzi. Che cosa può esportare: visi-di.js. Lo cura l'agente bambini.
// Un bambino non è un adulto rimpicciolito: l'età decide statura, testa rispetto al corpo e proporzioni del viso («piccolo» a cinque anni, «ragazzo» a dodici: strumenti/volti-nuovi/bambini.py), e sopra ognuno ha la sua faccia: una testa vera di bambino coi pezzi di altre (b_…, visi-forme.js).
// La pelle è una foto sola per tutti (b001, dalla f001 senza trucco, ombre, pori e labbra rosse, con la grana vera: strumenti/volti-nuovi/pelle_bimbi2.py). Qui niente luce: la dà la scena.
import { aggiusta, mischia } from './visi-forme.js'
export const pacchetto = 'bimbi', foto = [{ nome: 'b001', media: [.578, .292, .178] }]
import { caso, lim, lungo } from './anni-bambini.js'
/** Le teste vere (strumenti/volti-nuovi/folla.json: sedici persone intere ringiovanite alla loro età). anni: quelli della testa; chi: f, m; colori: di che capelli può essere, perché pelle, capelli e occhi vadano d'accordo coi lineamenti. */
const V = (dove, anni, chi, ...colori) => ({ dove, anni, chi, colori }), TESTE = {
  b_tea: V('qui', 6, 'f', 'bionda', 'castana'), b_emil: V('qui', 6, 'm', 'castana', 'bionda'), b_zoe: V('qui', 5, 'f', 'mora', 'castana'), b_jonas: V('qui', 8, 'm', 'bionda', 'castana'), b_finn: V('qui', 8, 'm', 'rossa', 'castana'), b_leo: V('qui', 9, 'm', 'castana', 'mora'),
  b_ida: V('qui', 10, 'f', 'mora', 'castana'), b_alma: V('qui', 12, 'f', 'rossa', 'bionda'), b_sofia: V('qui', 13, 'f', 'castana', 'bionda'), b_nico: V('qui', 13, 'm', 'mora', 'castana'),
  b_mei: V('asia', 9, 'f', 'asia'), b_ren: V('asia', 12, 'm', 'asia'), b_kofi: V('africa', 6, 'm', 'africa'), b_amara: V('africa', 11, 'f', 'africa'), b_lucia: V('latina', 8, 'f', 'latina', 'mora'), b_pablo: V('latina', 10, 'm', 'latina', 'mora'),
}, NOMI = Object.keys(TESTE)
/** Misurate con strumenti/volti-nuovi/misura-teste.mjs, millimetri: quanto ogni testa stacca le labbra rispetto alla testa media, quanto sporge l'orecchio, quanto sono larghe le guance. */
const mm = (t) => Object.fromEntries('b_tea b_kofi b_mei b_leo b_alma b_nico b_emil b_zoe b_jonas b_finn b_lucia b_pablo b_ida b_amara b_ren b_sofia'.split(' ').map((n, i) => [n, t[i]]))
const STACCA = mm([.68, -.22, .72, .18, .39, .57, .12, .31, .50, .23, .17, .03, .49, 0, .11, .50]), SPORGE = mm([13.1, 13.4, 12.4, 13.2, 11.5, 13.5, 13.1, 14.8, 16.1, 14.1, 13, 14.5, 11.8, 14, 14.5, 13])
const ALTRE = { latina: [0xb07c5e, 0xa67152, 0x966347], africa: [0x7d5641, 0x6a4633, 0x5a392a], asia: [0xc49878, 0xba8a69] }
export const tinte = {
  bionda: { pelle: [0xc9977f, 0xcc9d85, 0xc48f76], capelli: [0xa67c48, 0xb8935a, 0x8a6538, 0xc2a26c], iride: [0x5a7f9a, 0x6f8c8e, 0x4b6b52, 0x5a7f9a, 0x7a5a34] },
  castana: { pelle: [0xc39076, 0xba8668, 0xc7977f], capelli: [0x573820, 0x6a4527, 0x3d2616, 0x7a5430], iride: [0x5b3d22, 0x4b6b52, 0x7a5a34, 0x5a7f9a, 0x5b3d22] },
  rossa: { pelle: [0xcd9f88, 0xca9982], capelli: [0x8a4218, 0x9a5526, 0x7a3a1a], iride: [0x4b6b52, 0x5a7f9a, 0x7a5a34, 0x6f8c8e] },
  mora: { pelle: [0xb58266, 0xbd8b6e, 0xa87558], capelli: [0x2a1a10, 0x1c120c, 0x3d2616], iride: [0x3a2616, 0x5b3d22, 0x7a5a34, 0x3a2616] },
}
/** Come si sente, da fermo: angoli della bocca, labbra (meno: chiuse), palpebre, stupore; e se serve denti, bocca aperta o tonda, sopracciglia aggrottate. */
const UMORI = {
  contento: { sorriso: .36, stretta: -.06, chiudi: .08, stupore: .04 },
  ride: { sorriso: .38, stretta: .08, chiudi: .24, stupore: .04, riso: .30, apri: .22 } /* gli angoli salgono, la bocca non si allarga e i denti fanno una fila sola */,
  curioso: { sorriso: .02, stretta: 0, chiudi: -.08, stupore: .46, apri: .05, tonda: .12 },
  infreddolito: { sorriso: -.06, stretta: .36, chiudi: .22, stupore: 0, giu: .12 },
  concentrato: { sorriso: -.04, stretta: -.34, chiudi: .12, stupore: 0, ira: .34 },
  serio: { sorriso: -.06, stretta: -.10, chiudi: .02, stupore: 0, giu: .10 },
}, MOSSI = Object.keys(UMORI)
/** Una testa vera, con occhi, naso, bocca, orecchie e mento di altri bambini della stessa origine e di età vicina, e sopra le proporzioni della sua età. */
export function ricetta(r, chi, R) {
  const anni = chi.anni ?? 8, g = () => (r() + r() + r() - 1.5) * 1.1, x = r(), dove = x < .80 ? 'qui' : x < .88 ? 'latina' : x < .94 ? 'africa' : 'asia', sesso = chi.donna ? 'f' : 'm', lista = NOMI.filter((n) => TESTE[n].dove === dove), suoi = lista.filter((n) => anni < 11 || TESTE[n].chi === sesso) /* prima degli undici anni il viso non dice se è maschio o femmina */, vicini = suoi.filter((n) => Math.abs(TESTE[n].anni - anni) <= 4)
  const prima = r.uno(vicini.length ? vicini : suoi), f = R.f = { [prima]: r.fra(.94, 1.1) }, s = R.s = {}, P = lungo([[4, 1.22], [5, 1.16], [6, 1.10], [8, .98], [10, .78], [12, .54], [14, .32], [16, .12]], anni), Q = lungo([[5, 0], [6, .1], [8, .2], [10, .4], [12, .6], [14, .62], [16, .5]], anni)
  // i tratti: larghi, perché due bambini non si somiglino; giù: di quanto un viso piccolo ha mandibola più stretta e naso più in dentro e all'insù
  const giu = lungo([[4, 1], [9, .9], [12, .5], [15, .15]], anni), t = (n, q, c = 0) => { f[n] = g() * q * (dove === 'qui' ? 1 : 1.25) + c }
  t('naso_largo', .75, dove === 'qui' ? -.35 : -.1); t('naso_su', .55, .30 * giu); t('naso_fuori', .45, -.30 * giu); t('zigomi', .65); t('mandibola', .55, -.95 * giu); t('occhi_larghi', .45); t('occhi_alti', .35, .12 * giu); t('mandorla', .45); t('labbra', .36, -.34 * giu); t('bocca', .50, -.12 * giu); t('mento_giu', .60, -.25 * giu); t('mento_fuori', .35, -.15 * giu); t('fronte', .25)
  f.peso = lim(r.fra(-.45, .45) + .05 * P, -.4, .5); for (const n of ['zigomi', 'occhi_alti', 'bocca', 'orecchie']) s[n] = g() * .16
  if (prima === 'b_jonas') f.b_jonas *= .45 // fra le sopracciglia ha un solco da adulto: pesa meno della metà, e gli occhi restano i suoi (sotto)
  R.zone = mischia(r, prima, [...lista, ...(dove === 'latina' ? ['b_nico', 'b_ida'] : [])].filter((n) => n !== prima && (dove !== 'qui' || Math.abs(TESTE[n].anni - TESTE[prima].anni) <= 6)), .85); if (anni < 10 && ['b_ida', 'b_finn', 'b_pablo'].includes(R.zone.mento)) delete R.zone.mento /* menti larghi, da più grandi */; if (prima === 'b_jonas') delete R.zone.occhi; if (prima === 'b_emil') f.mento_fuori = .4 /* il suo mento è molto indietro */; if (aggiusta(R, NOMI, .28) > 3) delete R.zone.mento; // prima dell'età: i limiti vengono dalle teste senza «piccolo» e «ragazzo»
  const boc = R.zone.bocca ?? prima, ore = R.zone.orecchie ?? prima; f.piccolo = P * (1 + .10 * g()); f.ragazzo = Q * (1 + .25 * g()) /* alla stessa età c'è chi ha ancora il viso da piccolo e chi no */; f.orecchie = lim((r.fra(11.5, 17) - SPORGE[ore]) / 4.4, -.8, .8)
  f.chiusa = lim((STACCA[boc] + .20 * P + .10 * Q - .27 * (f.labbra ?? 0) - .29 * (f.peso ?? 0) + .10) / .6, -.4, 2) // labbra che si toccano
  R.origine = r() < .62 ? TESTE[prima].colori[0] : r.uno(TESTE[prima].colori); R.pelle = r.uno(tinte[R.origine]?.pelle ?? ALTRE[R.origine]); R.ciglia = .55; R.anni = anni; R.umore = MOSSI[r() * MOSSI.length | 0]
  const si = r(), quante = r(); R.lentiggini = R.origine === 'rossa' ? .55 + .30 * quante : R.origine === 'bionda' && si < .4 || R.origine === 'castana' && si < .25 ? .25 + .3 * quante : 0
}
/** Da vicino: la pelle dei dodici (pelle-dodici.js) coi numeri dei bambini: pori quasi niente, freddo su guance, naso e orecchie, labbra del colore loro, niente trucco. */
export function pelle(spec, a, seme) {
  const R = spec.forma.tratti.ricetta, scura = a.pelle[1] < .17; a.foto = ['b001', 'b001']; a.eta = a.trucco = a.rossetto = a.barba = a.baffi = a.sole = a.uomo = 0; const k = lim(((R.anni ?? 8) - 5) / 9, 0, 1)
  a.freddo = scura ? .2 : .60 + .35 * caso(seme, 1); a.orecchie = scura ? .7 : .85 + .3 * caso(seme, 5); a.pori = .12 + .22 * k; a.macchie = .3 + .3 * caso(seme, 7); a.lucido = .62 + .3 * caso(seme, 2); a.labbra = .12; a.lentiggini = scura ? 0 : R.lentiggini ?? 0; a.sopracciglia = .16; if (['coda', 'trecce', 'raccolti'].includes(spec.chioma)) a.radice = .95 /* capelli tirati: la cute fra le ciocche è già del loro colore */; a.sorrisi = { molla: .55, sorriso: .46, riso: .32 } /* su un viso piccolo il sorriso intero degli adulti arriva alle guance e fa paura */; a.riposo = { ...UMORI[R.umore ?? 'curioso'] }; if (a.riposo.ira) a.riposo.ira *= .35 + .65 * k /* un bambino piccolo si concentra senza corrugare la fronte */; if (R.umore === 'infreddolito' && !scura) { a.freddo = 1; a.orecchie = 1.15 }
}
