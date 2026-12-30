// Come si veste chi lavora, per la gente di persone.js: soccorso piste, gattisti, carabinieri al volante. Si passa come `abito` a una persona di Persone.gruppo().
// Le stoffe, i tagli e le scritte sono quelli di tutti (persone-guardaroba.js, corpo-vero.js): qui cambiano solo tinte e distintivo.
import { POSTO as P } from './persone-corpo.js'
import { vesti } from './persone-guardaroba.js'
import { divisa } from './corpo-vero.js'
import { POSTI_ATLANTE } from './marche.js'

const sigla = (s, nome, foggia) => { s.num.push([P.viso + 4, (POSTI_ATLANTE.indexOf(nome) + 1) / 255, foggia / 255, 0, 0]); return s }
const tinte = (s, posto, L, ruvida) => L.forEach((h, i) => h !== null && s.tinte.push([posto + i, h, ruvida]))
const dellaTesta = (c) => [P.pelle, P.capelli, P.barba].includes(c.posto) && !/^(mani|busto|braccia|corpo)/.test(c.n)
const CHIOMA = (seme) => ['corti', 'ciuffo', 'ricci'][seme % 3] // niente teste rasate
export const MESTIERI = {
  /** Rosso con le spalle scure, la croce del soccorso piste sul petto e sulla schiena: lo stesso taglio della giacca dei maestri. */
  soccorso(seme) { const s = vesti('maestro', seme, { pedule: true, cappello: true, chioma: CHIOMA(seme) }); tinte(s, P.sopra, [0xc8201c, 0x24262c, 0xf0c419], 0.62); tinte(s, P.gambe, [0x17191e, 0x17191e, 0xf0c419], 0.72); return sigla(s, 'soccorso', 3) },
  /** Tuta da lavoro blu e arancio di chi batte le piste di notte. */
  gattista(seme) { const s = vesti('sciatore', seme, { pedule: true, cappello: true, chioma: CHIOMA(seme) }); tinte(s, P.sopra, [0x1d2c44, 0xd8641a, 0xe8e8e4, 0xd8641a], 0.74); tinte(s, P.cappuccio, [0x1d2c44, 0x1d2c44, 0x1d2c44], 0.74); tinte(s, P.gambe, [0x1d2c44, 0x1d2c44, 0xd8641a], 0.78); return s },
  /** Il carabiniere in auto: la divisa di corpo-vero.js, col suo viso e i capelli, senza casco. */
  carabiniere(seme) {
    const s = vesti('sciatore', seme, { cappello: true, chioma: 'corti', pedule: true }), u = divisa(seme)(), testa = s.capi.filter(dellaTesta), corpo = u.capi.filter((c) => !dellaTesta(c)), suoi = new Set(corpo.flatMap((c) => [0, 1, 2, 3, 4].map((i) => c.posto + i)))
    return { ...s, capi: [...testa, ...corpo], tinte: [...s.tinte, ...u.tinte.filter(([p]) => suoi.has(p))], num: [...s.num, u.num.at(-1)], lana: null, cappello: null, divisa: true }
  },
}
