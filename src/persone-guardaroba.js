// Il guardaroba: da un tipo e da un seme nasce una persona, sempre la stessa. Nessun marchio: solo tinte e disegni.
import { rifinisciVestito } from './capi-gente.js'
import { POSTO as P, DISEGNO as D, tingi, numeri, copri, cresceTesta } from './persone-corpo.js'
import { marcaPer, POSTI_ATLANTE } from './marche.js'
import { SCARPE } from './scarpe-gente.js'
import { viso } from './visi.js'
import { corporatura } from './figure-forme.js'
import { BARBE, CHIOME, GRANDI, stempioDi } from './capelli.js'
import { taglioDi, colCappuccio, tinteChioma, misureChioma } from './scelta-chioma.js'
import { RASATURA, scegliBarba } from './barbe.js'
export function dado(seme) { let a = seme * 2654435761 >>> 0; const r = () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }; r.fra = (x, y) => x + (y - x) * r(); r.uno = (l) => l[Math.min(l.length - 1, r() * l.length | 0)]; r.si = (p) => r() < p; return r }
const PELLI = [0xd9b29c, 0xcb9f88, 0xc29077, 0xe2c1b0, 0xbd8c72, 0xb0806a, 0x8e6450, 0x63402e, 0xd6b3a2], CAPELLI = [0x2a1a10, 0x3d2616, 0x573820, 0x7a5430, 0x917551, 0xb29b76, 0x15100c, 0x6e3318, 0x8f8a84], IRIDI = [0x5a7f9a, 0x4b6b52, 0x5b3d22, 0x7a5a34, 0x3a2616, 0x6f8c8e]
const VIVI = [0x96201d, 0xb65a1e, 0xc4952a, 0x2f5a3a, 0x2a5688, 0x1d2f50, 0x4a2c52, 0x235f68, 0x93385a, 0x7c8a3a, 0x7e1f28, 0x34506e], SCURI = [0x15181d, 0x23272e, 0x2c3340, 0x3a3530, 0x1c2b26, 0x40242a], CHIARI = [0xe4e2da, 0xcfd3d6, 0xd8cbb2, 0xb9c4cc], NEON = [0xff2f92, 0x16d6c2, 0xf5e019, 0x7a35ff, 0xff6a1a, 0x23c2ff], LANA = [0x7c1f22, 0x1f3454, 0x3b4a35, 0x8c7a62, 0xd9d2c2, 0x4a4a4e, 0x935c2c, 0x275a5e]
/** Berretti e fasce di maglia: modello di src/berretti.js e colori (base, secondo, terzo, seme). */
export const LANE = {
  tirolese0: ['tirolese', '#2c4030', '#8c1d1a', '#d9b45a', 1],
  tirolese1: ['tirolese', '#3b3f3c', '#14161a', '#c9ced2', 2],
  tirolese2: ['tirolese', '#4a3b2a', '#2f6b3c', '#d9cfb8', 3],
  colbacco0: ['colbacco', '#4a3422', '#5c2a22', '#3a2718', 1],
  colbacco1: ['colbacco', '#8b8479', '#23262c', '#3a2718', 2],
  colbacco2: ['colbacco', '#b98a3e', '#7a1c2c', '#3a2718', 3],
  corna0: ['corna', '#eeeae2', '#1a1714', '#d9a0a0', 2],
  berretto0: ['pompon', '#a5232b', '#f0ede4', '#22365c'],
  berretto1: ['trecce', '#e6dcc6', '#e6dcc6', '#cdbf9f', 4],
  berretto2: ['marinaio', '#22365c', '#22365c', '#e8e6e0', 7],
  berretto3: ['norvegese', '#24406e', '#f0ede4', '#b3262e', 9],
  berretto4: ['morbido', '#5a5d63', '#8c9096', '#c9cdd1', 12],
  berretto5: ['pompon', '#2f5a3a', '#e6dcc6', '#c4952a', 15],
  berretto6: ['marinaio', '#e0721a', '#e0721a', '#17191d', 18],
  berretto7: ['trecce', '#235f68', '#235f68', '#e6dcc6', 21],
  berretto8: ['cappellino', '#1f2a3a', '#e8e6e0', '#b3262e', 24],
  berretto9: ['trecce', '#6d1f2b', '#e6dcc6', '#e6dcc6', 27],
  fascia0: ['fascia', '#b3262e', '#f0ede4', '#22365c'],
  fascia1: ['fascia', '#22365c', '#f0ede4', '#c4952a', 3],
  fascia2: ['fascia', '#e4e2da', '#235f68', '#235f68', 5],
  fascia3: ['fascia', '#ff2f92', '#16d6c2', '#f5e019', 8],
}
/** Chi non scia ha le pedule di cuoio coi lacci; gli altri gli scarponi (src/scarpe-gente.js). */
const PEDULE = ['montanaro', 'nonno', 'nonna', 'tirolese', 'dirndl', 'cameriere', 'cameriera', 'dj'], CUOI = [[0x5a3a22, 0x2b2119, 0xb03a28], [0x3b2618, 0x1d1a18, 0xc8b48a], [0x7a5230, 0x3a2a1c, 0x2f5a3a], [0x2a2320, 0x17181a, 0xa8332a], [0x6a4a34, 0x4a4038, 0xd9cfb8]]
const inCuoio = (a, seme, t) => { const [x, y, z] = CUOI[seme * 7 % CUOI.length]; t(P.scarponi, a ?? x, .60); t(P.scarponi + 1, y, .60); t(P.scarponi + 2, z, .60) }
const GUANTI = [[0x15171a, 0xa8332a], [0x4a3323, 0x15171a], [0x2a2d33, 0xc4952a], [0x15171a, 0x2a5688], [0x5c4430, 0xd9cfb8], [0x202226, 0x5a6068]] // palmo e nocche, cinturino
export const TIPI = ['sciatore', 'sciatrice', 'piumino', 'montanaro', 'tirolese', 'dirndl', 'anni80', 'marmotta', 'mucca', 'leopardo', 'bagnante', 'bagnina', 'cameriere', 'cameriera', 'dj', 'nonno', 'nonna', 'bambino', 'bambina', 'maestro']
/** { capi, forma, scala, tinte: [[slot, hex, a]], num: [[slot, a,b,c,d]], bambino, tipo, donna } */
export function vesti(tipo, seme, senza = {}) {
  const r = dado(seme * 97 + TIPI.indexOf(tipo) * 13 + 5), bimbo = tipo.startsWith('bambin'), donna = /sciatrice|dirndl|bagnina|cameriera|nonna|bambina/.test(tipo) || (['piumino', 'anni80', 'mucca', 'leopardo', 'maestro'].includes(tipo) && r.si(.5)), vecchio = /^nonn/.test(tipo) || (['montanaro', 'tirolese'].includes(tipo) && r.si(.45))
  const eta = bimbo ? 8 : vecchio ? r.fra(60, 74) : r.fra(22, 48), capi = [], tinte = [], num = [], t = (s, h, a = .7) => tinte.push([s, h, a]), cuoio = PEDULE.includes(tipo) || !!senza.pedule /* chi sale a piedi: gente-sentieri.js */, c = (n, posto, disegno, x) => capi.push({ n, posto, disegno, ...x })
  const nudo = tipo === 'bagnante' || tipo === 'bagnina', forma = { nudo, donna: donna ? r.fra(.8, 1) : 0, petto: bimbo ? 0 : r.fra(.2, .75), robusto: bimbo ? r.fra(-.1, .15) : vecchio || tipo === 'montanaro' ? r.fra(.1, .85) : Math.max(-.25, r.fra(-.35, .6) * r.fra(.3, 1)), bambino: bimbo ? 1 : 0, spalle: r.fra(-.6, .8), naso: r.fra(-.7, 1), punta: r.fra(-.8, .8), narici: r.fra(-.5, .9), mandibola: r.fra(-.8, 1), guance: r.fra(-.8, 1), mento: r.fra(-.7, 1), fronte: r.fra(-.7, .7) }
  forma.tratti = viso(dado(seme * 131 + TIPI.indexOf(tipo) * 29 + 11), seme * 3 + TIPI.indexOf(tipo), { donna, bambino: bimbo, vecchio })
  if (bimbo) { forma.viso = donna ? .35 : 0; forma.donna = forma.petto = forma.vita = forma.fianchi = forma.sedere = forma.pancia = 0 } /* i minori non hanno forme da adulto: mai */ else if (!nudo) { const { tipo: figura, petto: _, ...m } /* il petto resta quello di prima: la forma nuova costa ms e sta nel ramo claude/spigolo-figure-petto */ = corporatura(dado(seme * 131 + TIPI.indexOf(tipo) * 17 + 9), donna, vecchio, tipo === 'cameriera' || tipo === 'dirndl'); Object.assign(forma, m, { figura }) } const scala = (bimbo ? r.fra(.64, .78) : donna ? r.fra(.90, .975) : r.fra(.955, 1.05)) * (forma.statura ?? 1), maestra = donna || r.si(.5), pelle = r.uno(r.si(.82) ? PELLI.slice(0, 6) : PELLI), capello = vecchio && r.si(.8) ? r.uno(donna ? [0xc9c4bb, 0xdedad2, 0xaba59c] : [0x8f8a84, 0xb9b5ae, 0x6b6560]) : ((h) => { const a = [h >> 16, h >> 8 & 255, h & 255]; return Math.max(...a) - Math.min(...a) < 28 && a[0] > 80 ? 0x6b4a2c : h })(r.uno(CAPELLI)) // chi è giovane non ha i capelli grigi
  forma.maestra = maestra ? 1 : 0; forma.gonnella = capi.some((c) => c.n === 'dirndl') || tipo === 'cameriera' || tipo === 'dirndl' ? 1 : 0; forma.vecchio = vecchio ? 1 : 0; t(P.pelle, pelle); for (let k = 0; k < 5; k++) t(P.capelli + k, k === 1 ? r.uno(VIVI) : capello, .5); if (donna) { const q = [16, 8, 0].map((b) => Math.round((capello >> b & 255) * .52)); t(P.capelli + 4, q[0] << 16 | q[1] << 8 | q[2], .6) } const pelo = capello; // sopracciglia e ciglia più scure dei capelli
  { const q = [16, 8, 0].map((b) => pelo >> b & 255), grigia = Math.max(...q) - Math.min(...q) < 22 && q[0] > 80, calda = grigia ? pelo : Math.min(255, q[0] * 1.10 + 4) << 16 | q[1] << 8 | q[2] * .88; for (let k = 0; k < 5; k++) t(P.barba + k, k === 4 && eta > 36 && !grigia ? 0x8d8880 : calda, .7) } // un filo più calda dei capelli; la quinta tinta è dei peli grigi, che vengono con l'età
  let barba = 0, baffi = 0, peli = null; if (!donna && !bimbo) { const b = r(), a = r(), v = vecchio || tipo === 'montanaro' || tipo === 'tirolese'; void a; peli = senza.barba !== undefined ? senza.barba : scegliBarba((seme * .7695397654 + TIPI.indexOf(tipo) * .2718) % 1 /* chi ha semi vicini ha facce diverse */, v); const alone = (senza.barba !== undefined ? !senza.barba : b >= (v ? .9 : .72)) ? r.fra(0, .12) : .06 /* il dado gira quando girava prima: i vestiti di ognuno restano i suoi */; [barba, baffi] = RASATURA[peli] ?? [alone, .04] } // sotto le ciocche la pelle è già scura
  num.push([P.viso, (donna ? 2 : maestra ? 1 : 0) / 4, barba, baffi, bimbo ? 0 : vecchio ? r.fra(.7, 1) : Math.max(0, (eta - 28) / 40) * (donna ? .35 : 1)], [P.viso + 1, bimbo ? .5 : donna ? .42 : 1, r.fra(.25, donna ? .6 : 1), 0, 0]); tinte.push([P.viso + 2, r.uno(IRIDI), 1]); c(maestra ? 'testa_maestro' : 'testa_tu', P.pelle, D.testa); c('sopracciglia', P.capelli, D.ciocche, { testa: maestra ? 'maestro' : 'tu', seme: (bimbo ? 2 : (seme * 7 + 1) % 3) * 2 + (donna ? 1 : 0) }); if (peli) c(peli, P.barba, D.ciocche, { testa: maestra ? 'maestro' : 'tu', seme: seme % 3 })
  // --- testa: capelli e cappello
  let cappello = null, chioma = bimbo ? (donna ? r.uno(['coda', 'lunghi', 'trecce']) : 'corti') : donna ? r.uno(vecchio ? ['caschetto', 'ricci', 'raccolti'] : ['lunghi', 'lunghi', 'coda', 'raccolti', 'ricci', 'caschetto']) : r.uno(vecchio ? ['corona', 'corona', 'corti', null] : ['corti', 'corti', 'corti', 'ciuffo', 'ciuffo', 'ricci', 'lunghi', null, 'corti'])
  const pettine = dado(seme * 61 + TIPI.indexOf(tipo) * 43 + 29); chioma = taglioDi(pettine, { bimbo, donna, vecchio, tipo }); { const [a, b, m] = tinteChioma(pettine, capello, { donna, vecchio, bimbo }); t(P.capelli, a, .5); t(P.capelli + 2, b, .5); t(P.capelli + 3, m, .5) } // la riga sopra tira ancora il dado di tutti, così ognuno resta vestito com'era: il taglio lo decide scelta-chioma.js
  const k5 = (posto, a, b, cc, d, e, rv = .75) => { t(posto, a, rv); t(posto + 1, b, rv); t(posto + 2, cc, rv); t(posto + 3, d ?? 0x0c0c0e, .3); t(posto + 4, e ?? 0xdccfae, .5) }, berretto = () => { cappello = 'berretto'; const a = r.uno(r.si(.6) ? LANA : VIVI); k5(P.cappello, a, r.si(.5) ? r.uno(CHIARI) : a, 0, null, null, .95) }, fascia = () => { cappello = 'fascia'; k5(P.cappello, r.uno(VIVI), r.uno(CHIARI), 0, null, null, .95) }
  const scarponi = (a, b, cc) => (c(cuoio ? 'pedule' : 'scarponi', P.scarponi, D.scarpone), k5(P.scarponi, a ?? r.uno([0x17191d, 0x17191d, 0xe6e6e2, 0xd8d9d6, 0x2a3140, 0x3a3f49, ...VIVI.slice(0, 5)]), b ?? r.uno([0x17191d, 0xdfe1e2, 0x3a3f49]), cc ?? r.uno(VIVI), 0x121315, 0xb7bcc2, .38), cuoio && inCuoio(a, seme, t)), guanti = () => { c('guanti', P.guanti, D.liscio); const g = r.uno(SCURI); k5(P.guanti, g, GUANTI[seme % GUANTI.length][0], GUANTI[seme % GUANTI.length][1], null, null, .7) }, mani = () => c('mani', P.pelle, D.mani)
  const giu = (a, dis = D.liscio, b = null) => { c('calzoni', P.gambe, dis); const x = a ?? r.uno(r.si(.84) ? SCURI : VIVI), q = b ?? (r.si(.5) ? x : r.uno(SCURI)); k5(P.gambe, x, q, q, q, null, .72); t(P.gambe + 3, q, 0) }
  const su = (n, dis, a, b, cc, d = null, rv = .7) => { c(n, P.sopra, dis); k5(P.sopra, a, b, cc, d ?? cc, null, rv); if (n === 'maglione') t(P.sopra + 3, d ?? 0, d === null ? 0 : .5); else if (d !== null) t(P.sopra + 3, d, rv) }
  const giacca = (dis = D.liscio) => { const a = r.uno(r.si(.52) ? VIVI : r.si(.75) ? SCURI : CHIARI), b = r.si(.45) ? r.uno([...SCURI, ...SCURI, ...CHIARI, ...VIVI]) : a; su('giacca', dis, a, b, r.uno([0x0e1013, 0xe8e8e4, ...VIVI]), null, r.fra(.5, .78)); if (r.si(.8)) { c('cappuccio', P.cappuccio, D.liscio); k5(P.cappuccio, b, a, a, null, null, .7) } }
  switch (tipo) {
    case 'sciatore': case 'sciatrice': giacca(); giu(); scarponi(); r.si(.45) ? guanti() : mani(); if (r.si(.55)) berretto(); else if (r.si(.4)) fascia(); break
    case 'maestro': su('giacca', D.liscio, 0xb8141a, 0xb8141a, 0xf0eee8, null, .6); giu(0x14161b); scarponi(0xe6e6e2); mani(); r.si(.5) && berretto(); break
    case 'piumino': { const a = r.uno([...VIVI, ...SCURI]); su('piumino', D.trapunta, a, r.si(.5) ? r.uno([...VIVI, ...CHIARI]) : a, r.uno(CHIARI), null, .6); if (r.si(.7)) { c('cappuccio', P.cappuccio, D.trapunta); capi.at(-1).gonfia = .024; k5(P.cappuccio, a, a, a, null, null, .6) } giu(); scarponi(); mani(); r.si(.6) && berretto(); break }
    case 'montanaro': su('maglione', D.quadri, r.uno([0x8c1d1a, 0x27433a, 0x233a5e, 0xa3641f]), r.uno([0x16181c, 0x20242c]), 0xd9d2c0, r.si(.45) ? 0x4a2c18 : null, .85); giu(r.uno([0x3a3530, 0x2c3340, 0x4b4335])); scarponi(); mani(); r.si(.5) ? berretto() : r.si(.5) && (cappello = 'colbacco', k5(P.cappello, 0x4a3422, 0x5c2a22, 0x3a2718, null, null, .95)); break
    case 'nonno': case 'nonna': su('maglione', r.si(.6) ? D.norvegese : D.maglia, r.uno(LANA), 0xe0d8c6, r.uno([0x7c1f22, 0x1f3454]), null, .92); giu(r.uno(SCURI)); scarponi(); mani(); r.si(.7) && berretto(); break
    case 'tirolese': su('maglione', D.quadri, r.uno([0xe6e2d8, 0xd8dfe6]), r.uno([0x9c2320, 0x23508c, 0x2f6b3c]), 0xffffff, r.uno([0x4b2e1a, 0x3a2414]), .85); c('cuoio', P.sotto, D.cuoio); { const l = r.uno([0x5a3a20, 0x46301f, 0x6b4a2c, 0x33261b]); k5(P.sotto, l, l + 0x0a0805, 0x2b1c10, null, null, .75); t(P.sotto + 3, l, 0) } c('gambe', P.costume, D.maglia); k5(P.costume, 0xd9d3c4, 0xd9d3c4, 0xd9d3c4, 0xd9d3c4, null, .95); scarponi(); mani(); if (r.si(.8)) { cappello = 'tirolese'; k5(P.cappello, r.uno([0x2c4030, 0x3b3f3c, 0x4a3b2a]), r.uno([0x8c1d1a, 0x14161a, 0x2f6b3c]), 0xd9cfb8, null, null, .95) } break
    case 'dirndl': case 'cameriera': { const [a, b, g] = r.uno([[0x7a1626, 0x1c4632, 0xe6ddc8], [0x1d3a5f, 0xb7c7d9, 0xefe9dc], [0x1f4a37, 0x8e1f2c, 0xe8dfcc], [0x3a1f4a, 0xc98fa8, 0xefe4e0], [0x15181f, 0x7a1626, 0xd9c79a]]); c('dirndl', P.sopra, tipo === 'dirndl' && r.si(.5) ? D.fiori : D.liscio); k5(P.sopra, a, b, g, 0xf1ede4, null, .8); t(P.sopra + 3, 0xf1ede4, .8); c('busto', P.pelle, D.pelle, { sfila: 1.30 }); c('braccia', P.pelle, D.pelle); c('gambe', P.costume, D.maglia); const cz = r.uno([0xe9e4d8, 0x2a2a2e]); k5(P.costume, cz, cz, cz, cz, null, .95); t(P.costume + 4, 0, 0); scarponi(); mani(); r(); break }
    case 'cameriere': su('maglione', D.liscio, 0xeeeae2, 0xffffff, 0xffffff, 0x17181b, .8); c('cuoio', P.sotto, D.cuoio); k5(P.sotto, 0x2a2019, 0x33281f, 0x2b1c10, null, null, .75); t(P.sotto + 3, 0x2a2019, 0); c('gambe', P.costume, D.maglia); k5(P.costume, 0xe6e0d2, 0xe6e0d2, 0xe6e0d2, 0xe6e0d2, null, .95); scarponi(0x2a1d14, 0x2a1d14, 0x4a3524); mani(); break
    case 'anni80': { const n = [...NEON].sort(() => r() - .5); su('giacca', D.anni80, n[0], n[1], n[2], n[3], .5); t(P.sopra + 3, n[3], .5); c('calzoni', P.gambe, D.anni80); k5(P.gambe, n[0], n[1], n[2], n[3], null, .5); t(P.gambe + 3, n[3], .5); scarponi(n[1], 0xf0f0f0, n[2]); mani(); if (r.si(.5)) fascia(); else chioma = donna ? 'boccoli' : seme % 2 ? 'mediolungo' : 'ricci'; k5(P.cappello, n[2], n[1], n[0], null, null, .9); break }
    case 'mucca': case 'leopardo': { const v = tipo === 'mucca' ? [0xeeeae2, 0x1a1714, 0xd9a0a0] : [0xc99642, 0x20160c, 0x7a4a1c]; su('giacca', tipo === 'mucca' ? D.mucca : D.leopardo, v[0], v[1], v[2], v[2], .95); c('calzoni', P.gambe, tipo === 'mucca' ? D.mucca : D.leopardo); k5(P.gambe, v[0], v[1], v[2], v[2], null, .95); scarponi(); mani(); if (tipo === 'mucca') { cappello = 'corna'; k5(P.cappello, 0xeeeae2, 0x1a1714, 0xd9a0a0, null, 0xd6c49a, .9) } else { cappello = 'colbacco'; k5(P.cappello, 0xb98a3e, 0x7a1c2c, 0, null, null, .95) } break }
    case 'marmotta': su('giacca', D.pelliccia, 0x6e4a2b, 0xc9a77c, 0xc9a77c, null, .97); capi.at(-1).gonfia = .022; c('calzoni', P.gambe, D.pelliccia); capi.at(-1).gonfia = .012; k5(P.gambe, 0x5e3f25, 0x5e3f25, 0x5e3f25, null, null, .97); scarponi(0x3a2a1c); guanti(); k5(P.guanti, 0x4a321e, 0x4a321e, 0, null, null, .95); cappello = 'marmotta'; k5(P.cappello, 0x7a5231, 0xcdb08a, 0, 0x080808, 0xf2ecd8, .95); chioma = null; break
    case 'dj': su('maglione', D.liscio, 0x141519, 0x141519, 0x2a2d34, null, .85); giu(0x1b1d22); scarponi(0xe6e6e2, 0x17191d, NEON[0]); mani(); berretto(); k5(P.cappello, 0xe0721a, 0xe0721a, 0, null, null, .95); break
    case 'bagnante': case 'bagnina': { const su = donna ? 'corpo_donna' : 'corpo_uomo'; c(su, P.pelle, D.pelle); scarponi(); mani(); for (const x of capi) if (x.n === 'mani' || x.n.startsWith('testa')) x.su = su } if (donna) { const a = r.uno([...NEON, 0xb3201c, 0x1b2f57]), b = r.si(.5) ? r.uno(CHIARI) : a; t(P.costume, a, b === a ? .3 : .6); t(P.costume + 1, b, .6) } else { c('pantaloncini', P.gambe, r.uno([D.righe, D.liscio, D.fiori])); const a = r.uno(NEON); k5(P.gambe, a, r.uno(CHIARI), r.uno(NEON), null, null, .7); t(P.gambe + 3, a, 0) }
      t(P.costume + 4, donna ? 0x80ff00 : (0x800000 | Math.round(r.fra(20, 230))), 1) /* pelle umida, costume disegnato, peli */; cappello = r.uno(['berretto', 'colbacco', 'corna', 'tirolese', null]); cappello && k5(P.cappello, r.uno(cappello === 'colbacco' ? [0x6a4a30, 0xe8e2d6] : VIVI), r.uno(CHIARI), 0xd9cfb8, null, 0xdccfae, .92); break
    case 'bambino': case 'bambina': { const a = r.uno(VIVI), b = r.uno(VIVI); su(r.si(.5) ? 'piumino' : 'giacca', r.si(.35) ? D.righe : D.liscio, a, b, r.uno(CHIARI), null, .55); giu(r.uno([b, ...SCURI])); scarponi(r.uno(VIVI)); guanti(); k5(P.guanti, b, b, b, null, null, .7); berretto(); break }
  }
  const tuta = capi.find(x => x.n === 'giacca' || x.n === 'piumino' || x.n === 'maglione')
  if (tuta && capi.some(x => x.n === 'calzoni')) {
    tuta.manicaFesta = true
    c(capi.some(x => x.n === 'guanti') ? 'sottoGuanto' : tuta.n === 'piumino' ? 'sottoTrapunta' : 'sottoManica', P.sopra, D.liscio)
  }
  // chi sta sotto e chi sopra: i calzoni entrano sotto la giacca, la camicia dentro i calzoni di cuoio
  for (const x of capi) { if (x.n === 'gambe' && capi.some((q) => q.n === 'cuoio')) x.taglia = 'calze'; if (x.n === 'calzoni') { x.stringi = [.82, .87, -.026]; x.cima = .95; x.cavallo = .17 } if (x.n === 'maglione' && capi.some((q) => q.n === 'cuoio')) { x.taglia = 'camicia'; x.fondo = .99; x.stringi = [1.24, 1.06, -.014] } if (x.n === 'cuoio') { x.gonfia = nudo ? .002 : .012; if (nudo) x.cima = .965 } }
  if (donna && !nudo && !bimbo && capi.some((x) => x.n === 'dirndl')) for (const x of capi) if (x.n === 'busto') { x.sfila = 1.30; x.stringi = [1.368, 1.322, -.026] }   // sotto il corpetto la pelle non serve
  if (!capi.some((x) => x.n === 'calzoni')) for (const x of capi) if (SCARPE.includes(x.n)) x.alto = 1

  // sotto il casco si vedono solo basette e margine della nuca: chi ha una chioma che non ci sta porta la fascetta, non il casco
  if (senza.cappello) cappello = null; if (senza.chioma !== undefined) chioma = senza.chioma; const casco = !!senza.casco && !GRANDI.includes(chioma); if (senza.casco && !casco) fascia()
  if (cappello === 'marmotta') { const i = capi.findIndex((x) => x.n.startsWith('testa')); capi.splice(i, 1); const j = capi.findIndex((x) => BARBE.includes(x.n)); j >= 0 && capi.splice(j, 1) }
  if (donna && cappello && cappello !== 'fascia' && ['corti', 'ricci', 'raccolti', 'mosso', 'scalato'].includes(chioma)) chioma = vecchio ? 'caschetto' : r.uno(['coda', 'lunghi', 'trecce'])   // sotto il berretto i capelli si vedono uscire
  if (['tirolese', 'colbacco', 'corna'].includes(cappello) && ['ricci', 'ciuffo'].includes(chioma)) chioma = 'scalato'
  if (capi.some((c) => c.n === 'cappuccio')) chioma = colCappuccio(chioma, seme, donna) // i capelli lunghi passerebbero dentro il cappuccio
  const testa = maestra ? 'maestro' : 'tu', taglio6 = vecchio && chioma === 'caschetto' ? 5 : (seme * 5 + TIPI.indexOf(tipo)) % 6 // le nonne hanno il taglio corto mosso
  const misure = misureChioma(pettine, chioma); num[1][1] = chioma === null ? r.fra(.30, .55) : 1; num[1][3] = stempioDi(chioma); num[1][4] = casco ? 1 : 0; num.push([P.viso + 5, forma.tratti.lentiggini, forma.tratti.trucco, (1 + forma.tratti.rosso) / 4, vecchio ? num[0][4] : 0]); forma.stempio = num[1][3]; num.push([P.viso + 3, forma.viso ?? forma.donna, bimbo ? 1 : cresceTesta(forma) * 4, nudo ? 1 : 0, (chioma === 'corona' ? .5 : 0) + (vecchio && !nudo ? .25 : 0)]) // capelli dipinti sotto le ciocche, stempiatura; e la forma della testa, per disegnare al posto giusto
  if (chioma && casco && cappello !== 'marmotta') c('sottoCasco', P.capelli, D.ciocche, { testa, seme: taglio6 })
  if (chioma && !casco && cappello !== 'marmotta') c(chioma, P.capelli, D.ciocche, { testa, seme: taglio6, ...misure }); const lana = cappello === 'berretto' ? 'berretto' + (tipo === 'dj' ? 6 : [0, 1, 2, 3, 4, 5, 7, 9, bimbo ? 0 : 8, bimbo ? 3 : 2][(seme * 7 + TIPI.indexOf(tipo) * 3) % 10]) : cappello === 'fascia' ? 'fascia' + (tipo === 'anni80' ? 3 : seme % 3) : ['tirolese', 'colbacco'].includes(cappello) ? cappello + (tipo === 'leopardo' ? 2 : seme % (cappello === 'colbacco' ? 2 : 3)) : cappello === 'corna' ? 'corna0' : null // di maglia: le forme stanno in berretti.js, qui solo quale
  if (lana) { const [, a, b] = LANE[lana]; t(P.cappello, parseInt(a.slice(1), 16), .95); t(P.cappello + 1, parseInt(b.slice(1), 16), .95); c(cappello, P.cappello, D.liscio); capi.at(-1).da = 3 } // la forma leggera, solo per chi è oltre i 50 metri
  else if (cappello) c(cappello, P.cappello, cappello === 'marmotta' ? D.muso : cappello === 'colbacco' ? D.pelliccia : cappello === 'tirolese' ? D.feltro : cappello === 'corna' ? D.feltro : D.liscio)
  if (cappello && cappello !== 'fascia') for (const x of capi) if (x.n === 'coda') x.cala = 1
  if (cappello) for (const x of capi) if (CHIOME.includes(x.n) || lana && x.n.startsWith('testa')) x.lana = cappello === 'berretto' ? LANE[lana][0] : cappello // i capelli restano sotto la maglia
  { const m = tipo === 'maestro' ? 'maestro' : marcaPer(capi.some((c) => c.n === 'piumino') ? 'piumino' : 'giacca', seme * 7 + TIPI.indexOf(tipo)); num.push([P.viso + 4, (POSTI_ATLANTE.indexOf(m) + 1) / 255, (tipo === 'maestro' ? 3 : seme % 3 ? 0 : capi.some((c) => c.n === 'cappuccio') ? 2 : 1) / 255, seme * .618 % 1, 0]) } // la marca sul giaccone
  rifinisciVestito({ tipo, seme, capi, num, tinte }, P, D)
  return { pettine: chioma ? { posto: P.capelli, disegno: D.ciocche, testa, seme: taglio6, ...misure } : null, lana, tipo, seme, capi, forma, scala, tinte, num, bambino: bimbo, donna, eta, cappello, casco, chioma, nudo }
}
/** La stessa persona quando il cappello o il casco non c'è più: i capelli che aveva sotto, un po' schiacciati, e le orecchie libere. */
export function scoperta(spec) {
  const capi = spec.capi.filter((c) => c.n !== 'sottoCasco' && c.da !== 3).map((c) => (c.lana ? { ...c, lana: undefined, cala: undefined, ...(c.vol && { vol: c.vol * .6 }) } : c))
  if (spec.chioma && !capi.some((c) => CHIOME.includes(c.n))) capi.push({ n: spec.chioma, ...spec.pettine, vol: spec.pettine.vol * .6 })
  return { ...spec, capi, coperta: spec }
}
export function tinteggia(spec, riga) { copri(riga, 0, 1); for (const [s, h, a] of spec.tinte) tingi(riga, s, h, a); for (const [s, a, b, c, d] of spec.num) numeri(riga, s, a, b, c, d) }
