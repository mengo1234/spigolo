// Visi di donne adulte, anziani e anziane: chi sono (tratti, età, origine, carnagione), che pelle hanno da vicino e come stanno a riposo. Le forme in più stanno in public/gente/teste/adulti.* (strumenti/volti-nuovi/forme_adulti.py).
// Lo leggono visi.js (ricetta e tinte) e visi-vicini.js (pelle e mosse). Niente three.js: passa anche dall'operaio che cuce.
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))

/** La carnagione vera al sole: quanta luce rimanda la pelle, dalla più chiara alla più scura. Le tinte di prima arrivavano a tre quarti, come il gesso; la pelle chiara vera ne rimanda poco più di metà nel rosso. */
const NOSTRANE = [0xcf9e85, 0xc79379, 0xc08c70, 0xbd8a72, 0xb58166, 0xad7a5e]
export const CARNAGIONI = { nostrana: NOSTRANE, asia: [0xc49877, 0xb88b69, 0xad7d5b], latina: [0xb07f62, 0xa17152, 0x8f6146], africa: [0x7d5641, 0x6a4633, 0x573727, 0x472c1f] }

/** Le foto della pelle con gli anni e il loro colore medio sulla guancia (strumenti/volti-nuovi/rughe.py): prendono il posto di f001v e m002v, che restano a Greta e Toni. */
export const FOTO_ANNI = ['nonna', 'nonno'], MEDIE_ANNI = [[.513, .275, .180], [.412, .234, .165]]
/** Quanto conta il rilievo della pelle: con gli anni di più. a0.w: quanti anni, da 0 a 1. */
export const RILIEVO_ADULTI = 'mix(.9, 1.5, a0.w)'
/** Dentro il colore della pelle da vicino, dopo il rossetto. u: posto nella foto; q, av, pe, a0..a6: vedi visi-vicini.js. Riga 7: z trucco degli occhi, w couperose. */
export const COLORE_ADULTI = ''
/** Le caselle di questa persona, dopo quelle comuni. o: dove comincia la sua riga. */
export function pelleAdulti(D, o, spec) { }
/** Le mosse a riposo, dopo quelle comuni. m: nome → numero della mossa. */
export function mosseAdulti(D, o, m, q, t) { }
