// Il villaggio dei Krampus: dove sta ogni cosa. Solo numeri e conti, niente grafica: lo leggono il villaggio, la giornata, i gesti e le prove.
// x e z del mondo; `giro` è quello della gente: 0 guarda verso +z, e si va verso (sin giro, cos giro). La quota la dà sempre il terreno.
// Il posto è una conca chiusa su tre lati (prove/krampus-cerca.mjs): si arriva da est lasciando la pista, si riparte in discesa verso nord.
const PI = Math.PI
export const CENTRO = { x: 212, z: 1306, raggio: 105 }
/** Da coordinate di una capanna (o di qualunque cosa con x, z, giro) a quelle del mondo. */
export const nelMondo = (o, a, b, giro = 0) => { const s = Math.sin(o.giro), c = Math.cos(o.giro); return { x: o.x + a * c + b * s, z: o.z - a * s + b * c, giro: o.giro + giro } }
export const versoLocale = (o, x, z) => { const s = Math.sin(o.giro), c = Math.cos(o.giro), dx = x - o.x, dz = z - o.z; return [dx * c - dz * s, dx * s + dz * c] }

const FUOCO = { x: 214, z: 1322, giro: PI, raggio: 0.9 }, FUOCO2 = { x: 237.4, z: 1332.6, giro: 0, raggio: 0.8 }
/** Le case fanno cerchio: a `gradi` dal sud, con la facciata a `r` metri dal fuoco e la porta verso di lui (`storta`: quanto si gira di suo). */
const cerchio = (F, gradi, r, d, storta = 0) => { const a = gradi * PI / 180; return { x: F.x + Math.sin(a) * (r + d / 2), z: F.z + Math.cos(a) * (r + d / 2), giro: a + PI + storta } }
/** Le capanne, con la porta (+z loro) verso il fuoco. w e d sono fuori tutto; i letti stanno contro il fondo; nella yurta (`tonda`) a raggiera. `dove`: di chi è ogni letto e quanto sta a destra del centro. `porta`: quanto sta a destra la porta; `scala`: quanto sporge davanti. */
const CAPANNE = [
  { id: 'capo', ...cerchio(FUOCO, 3, 11, 5), w: 6.4, d: 5, dove: { murl: -1.425 } },
  { id: 'lunga', ...cerchio(FUOCO, -47, 10.6, 4.8), w: 7.6, d: 4.8, dove: { zottel: -2.3, ploff: 0, lumpi: 2.3 }, porta: 0.825 },
  { id: 'carro', ...cerchio(FUOCO, 49, 10.6, 3.4), w: 5.6, d: 3.4, dove: { vroni: -1.225 }, porta: -0.4 },
  { id: 'yurta', ...cerchio(FUOCO2, -39, 6.9, 7.4), w: 7.4, d: 7.4, dove: { nandl: 0 }, tonda: [-1.40] },
  { id: 'vagoncino', ...cerchio(FUOCO2, 118, 8.4, 3.2), w: 5.2, d: 3.2, dove: { burga: -1.5 } },
  { id: 'palafitta', ...cerchio(FUOCO, -137, 10.2, 3.6), w: 3.8, d: 3.6, dove: { zack: -1.1 }, scala: 2.7 },
  { id: 'cucina', ...cerchio(FUOCO, -95, 10.8, 4.2), w: 5.4, d: 4.2, dove: { perchta: -1.9 } },
  { id: 'cantiere', x: 229.4, z: 1307.6, giro: -0.12, w: 5, d: 4, dove: { gidi: -1.7 } },
  { id: 'officina', ...cerchio(FUOCO2, 67, 9.4, 5), w: 6.4, d: 5, dove: { urschl: -2.2 } },
  { id: 'doppia', ...cerchio(FUOCO, 146, 9.6, 4), w: 7.2, d: 4, dove: { hias: -2.75, hois: 2.75 }, porta: -1.55 },
  { id: 'secchio', ...cerchio(FUOCO, 88, 10.2, 3.3), w: 3.6, d: 3.3, dove: { vigil: -1.0 } },
]
const TAVOLO = { x: 207.3, z: 1321.5, giro: PI / 2, w: 7, d: 0.95, alto: 0.78 }
/** Un letto: la testa verso il fondo della capanna. `x, z` è il centro del materasso, `sponda` dove si sta in piedi prima di sdraiarsi. */
const nelletto = (c, k, a, b, g) => ({ id: `${c.id}-${k + 1}`, di: Object.keys(c.dove)[k], capanna: c.id, ...nelMondo(c, a, b, g), alto: 0.48, lungo: 2.05, largo: 1.05, sponda: nelMondo(c, a + (c.tonda ? Math.sin(g) * 1.45 : 0.2), b + (c.tonda ? Math.cos(g) * 1.45 : 1.45), g + PI) })
for (const c of CAPANNE) c.letti = Object.keys(c.dove).length
/** L'ordine dei Krampus: letti, sedute al fuoco e ganci lo seguono, e ognuno porta il suo nome in `di`. */
export const CHI = ['murl', 'vroni', 'zottel', 'zack', 'perchta', 'ploff', 'lumpi', 'gidi', 'urschl', 'hias', 'hois', 'burga', 'vigil', 'nandl']
const letti = CAPANNE.flatMap((c) => Object.values(c.dove).map((a, k) => c.tonda ? nelletto(c, k, 2.2 * Math.sin(c.tonda[k]), -2.2 * Math.cos(c.tonda[k]), -c.tonda[k]) : nelletto(c, k, a, -c.d / 2 + 1.3, 0))).sort((a, b) => CHI.indexOf(a.di) - CHI.indexOf(b.di))
const porte = Object.fromEntries(CAPANNE.map((c) => [c.id, { dentro: nelMondo(c, c.porta ?? 0, c.d / 2 - 0.7), fuori: nelMondo(c, c.porta ?? 0, c.d / 2 + (c.scala ?? 1.1)) }]))
const attorno = (F, da, giro) => Array.from({ length: 7 }, (_, k) => { const a = da + k * giro / 7, r = 2.35; return { x: F.x + Math.sin(a) * r, z: F.z + Math.cos(a) * r, giro: Math.atan2(-Math.sin(a), -Math.cos(a)), alto: 0.44 } })
const attornoFuoco = attorno(FUOCO, 0.2, PI * 2 - 1.1), attornoFuoco2 = attorno(FUOCO2, 0.45, PI * 2)
const attornoTavolo = [-1, 1].flatMap((l) => [-1, 0, 1].map((k) => [l, k])).concat([-1, 1].flatMap((l) => [-2, 2, -3, 3].map((k) => [l, k]))).map(([l, k]) => ({ ...nelMondo(TAVOLO, k, l * 0.82, l > 0 ? PI : 0), alto: 0.45 }))

/** Un salto: `x, z` è il ciglio. Si prende velocità da `ingresso` e si riprende fiato a `uscita`; `atterra` è il tratto dove si tocca, in metri dal ciglio. */
const salto = (id, nome, da, a, ciglio, lungo, alto, largo, atterra, fatto) => { const L = Math.hypot(a[0] - da[0], a[1] - da[1]), tx = (a[0] - da[0]) / L, tz = (a[1] - da[1]) / L, giro = Math.atan2(tx, tz); return { id, nome, tipo: 'salto', x: da[0] + tx * ciglio, z: da[1] + tz * ciglio, giro, lungo, alto, largo, atterra, fatto, ingresso: { x: da[0], z: da[1], giro }, uscita: { x: a[0], z: a[1], giro }, rincorsa: ciglio } }
/** Una cosa su cui si scivola: `x, z` è l'imbocco. */
const grind = (id, nome, tipo, x, z, giro, lungo, alto, largo, fatto) => ({ id, nome, tipo, x, z, giro, lungo, alto, largo, fatto, ingresso: { x: x - Math.sin(giro) * 9, z: z - Math.cos(giro) * 9, giro }, uscita: { x: x + Math.sin(giro) * (lungo + 6), z: z + Math.cos(giro) * (lungo + 6), giro } })
const rampe = [
  salto('est', 'Il Dente', [294, 1284], [226, 1284], 18, 6, 1.6, 4.6, [8, 15], 'balle di paglia'),
  salto('ovest', 'La Schiena', [126, 1284], [181, 1284], 30, 7, 2.4, 4.6, [9, 12.5], 'pallet e gomme'),
  salto('sud', 'La Lingua', [184, 1361], [191, 1299], 26, 7, 2, 4.2, [5, 13], 'vecchie porte e paglia'),
  grind('tubo', 'La Costola', 'tubo', 199, 1291, PI, 8, 0.55, 0.3, 'tubo di ferro su due gomme'),
  grind('pallet', 'La Bara', 'box', 221, 1296, PI, 6, 0.42, 1.2, 'pallet inchiodati'),
  grind('seggiolino', 'La Forca', 'bonk', 190, 1277, PI * 0.96, 1.7, 0.75, 0.7, 'un vecchio seggiolino di seggiovia'),
]
/** La Scala dei Diavoli: cinque salti in fila sulla parete nord, ognuno più alto dell'altro, dalla pista di sopra a quella di sotto (`s` metri lungo la linea, `l` di lato; prove/krampus-salti.mjs).
 *  Ogni gradino: il ciglio a `s`, la neve lavorata lunga `lungo` che sale di `alto` con la curva `curva`. L'ultimo ha il suo atterraggio: dopo `da` metri dal ciglio un dosso di neve spinta su dai gatti, in piano per `piano`, poi giù ripido per `giu`. */
const SCALA_O = { x: 310, z: 1180, giro: PI * 1.25 }, SCALA_DA = -44, SCALA_A = 142
export const sullaScala = (s, l = 0, giro = 0) => nelMondo(SCALA_O, l, s, giro)
/** Vero sulla striscia dei salti: `lungo` e `lato` la allargano. Lontano da lì costa un confronto. */
export const nellaScala = (x, z, lungo = 0, mezza = 9.5) => { if (x < 185 || x > 365 || z < 1055 || z > 1232) return false; const [l, s] = versoLocale(SCALA_O, x, z); return Math.abs(l) < mezza && s > SCALA_DA - lungo && s < SCALA_A + lungo }
const gradino = (id, nome, s, lungo, alto, largo, atterra, fatto, altro) => ({ id, nome, tipo: 'salto', s, ...sullaScala(s), lungo, alto, largo, atterra, fatto, ...altro })
const GRADINI = [
  gradino('sonaglio', 'Il Sonaglio', -20.8, 5.64, 1.1, 4.6, [4, 13], 'tronchi e cassette'),
  gradino('gerla', 'La Gerla', -3, 5.5, 1.78, 4.8, [9, 16], 'gomme impilate'),
  gradino('catenaccio', 'Il Catenaccio', 17.97, 6.54, 2.34, 5.2, [12, 20], 'lamiere e catene'),
  gradino('batacchio', 'Il Batacchio', 46.05, 7.87, 3.31, 5.6, [20, 24], 'tronchi, balle e pallet'),
  gradino('gola', 'La Gola', 81.76, 11.03, 7.58, 6.6, [42, 50], 'un castello di tronchi con la faccia di un Krampus', { curva: 1.665, dosso: { da: 40.1, sale: 12.95, piano: 1.21, giu: 11, alto: 7.3, largo: 11, spalla: 3.6 } }),
]
export const SCALA = { ...SCALA_O, nome: 'La Scala dei Diavoli', da: SCALA_DA, a: SCALA_A, salti: GRADINI, ingresso: { s: -34, ...sullaScala(-34) }, uscita: { s: 194, ...sullaScala(194, 2) },
  /** Quello che si costruisce, ognuno con la sua origine: così da vicino e da lontano le misure si prendono da lì. */
  pezzi: [{ id: 'invito', s: -40, ...sullaScala(-40) }, ...GRADINI, { id: 'sonagliera', s: 95, ...sullaScala(95), volo: 17.8 }, { id: 'carcassa', s: 104, ...sullaScala(104, 0.6, 0.5) }, { id: 'ventre', s: 121, ...sullaScala(121), dosso: GRADINI[4].dosso, dal: GRADINI[4].s - 121 }],
  /** Contro che cosa si sbatte: [s, l, mezza larghezza, mezza lunghezza, quanto è alto]. I pali stanno ai lati, chi vola ci passa in mezzo. */
  corpi: [...[-1, 1].flatMap((l) => [[-40, l * 5.2, 0.3, 0.3, 5], [95, l * 6.4, 0.45, 0.45, 23]]), [104, 0.6, 2.6, 1.8, 3]] }
/** Il dosso d'atterraggio: 1 in cima, 0 dove finisce, dritto in mezzo e smussato ai capi. */
const scivolo = (t, e = 0.12) => (t <= -e ? 1 : t >= 1 + e ? 0 : t < e ? 1 - (t + e) ** 2 / (4 * e) : t > 1 - e ? (1 + e - t) ** 2 / (4 * e) : 1 - t)
/** Quanto la Scala alza la neve in (x, z). */
function quotaScala(x, z) {
  const [l, s] = versoLocale(SCALA_O, x, z), v = Math.abs(l); let q = 0
  for (const r of GRADINI) {
    const u = s - r.s, t = u + r.lungo; if (t > 0 && u <= 0 && v < r.largo / 2) q = Math.max(q, r.alto * (t / r.lungo) ** (r.curva ?? 1.6) * Math.min(1, (r.largo / 2 - v) / 0.5))
    const d = r.dosso; if (!d || u < d.da - d.sale || u > d.da + d.piano + d.giu * 1.12 || v > d.largo / 2 + d.spalla) continue
    const k = Math.min(1, 1 + (u - d.da) / d.sale), m = Math.min(1, (d.largo / 2 + d.spalla - v) / d.spalla); q = Math.max(q, d.alto * (u < d.da ? k * k * (3 - 2 * k) : scivolo((u - d.da - d.piano) / d.giu)) * m * m * (3 - 2 * m))
  }
  return q
}
/** Dove i salti dei Krampus contano: il campo del villaggio e la striscia della Scala. */
export const nelPark = (x, z) => (Math.abs(x - CENTRO.x) <= 100 && Math.abs(z - CENTRO.z) <= 75) || nellaScala(x, z)
/** Dove si lavora: la mezza officina di Urschl, il palco di Burga, il muro bianco di Nandl, i cavalletti di Gidi. */
const OFFICINA = CAPANNE.find((c) => c.id === 'officina'), PALCO = { ...cerchio(FUOCO2, -88, 5.2, 2.2), w: 4.4, d: 2.2 }, MURO = { x: 222.6, z: 1342.6, giro: PI + 0.25, w: 5, d: 0.5 }, CAVALLETTI = { x: 236.2, z: 1308, giro: -0.1, w: 3.6, d: 1.6 }
/** Il recinto delle mucche (`w, d` la staccionata; il cancello sta sul lato +z, verso la piazza) e la serra di vetri vecchi. */
const RECINTO = { x: 243.4, z: 1354, giro: PI, w: 12, d: 9 }, SERRA = { x: 229.8, z: 1351, giro: PI, w: 6, d: 3.4 }
const RASTRELLIERE = [{ id: 'ganci1', ...nelMondo(CAPANNE[0], -2.15, CAPANNE[0].d / 2 + 0.95), w: 2.7, d: 0.4 }, { id: 'ganci2', ...cerchio(FUOCO2, -140, 5.6, 0.4), w: 2.7, d: 0.4 }]
/** Un gancio a testa per la maschera, nell'ordine dei letti: `alto` dalla neve, `giro` verso chi la appende. */
const GANCI = RASTRELLIERE.flatMap((q) => Array.from({ length: 7 }, (_, k) => ({ ...nelMondo(q, (k - 3) * 0.36, 0.12), alto: 1.62 }))).map((p, k) => ({ ...p, di: CHI[k] }))
/** Il corno d'allarme: sta sulla vedetta, chi ci arriva lo suona guardando la strada. */
const CORNO = { x: 244.7, z: 1310.4, giro: 0.9, alto: 1.35 }
/** Le armi appese accanto a ogni porta, dalla parte dove c'è più muro: due ganci per chi ci abita, a portata di mano da fuori. */
const ARMI = CAPANNE.flatMap((c) => { const p = c.porta ?? 0, l = p > 0 ? -1 : 1; return Object.keys(c.dove).map((di, k) => ({ di, capanna: c.id, ...nelMondo(c, c.tonda ? l * 1.35 : p + l * (0.85 + 0.3 * k), c.d / 2 + (c.tonda ? -0.18 : 0.06)), alto: 1.45, prendi: nelMondo(c, p + l * 0.9, c.d / 2 + 0.75, PI) })) })
/** I vicoli: [fuoco, gradi, da, a] in metri dal fuoco. Fra due case della piazza si esce sempre dietro, e dietro le case gira un sentiero. */
const vicolo = (F, gradi, da, a) => [da, a].map((r) => { const q = cerchio(F, gradi, r, 0); return [q.x, q.z] })
const VICOLI = [vicolo(FUOCO, -21.5, 8.5, 18), vicolo(FUOCO, 26.5, 8.5, 17), vicolo(FUOCO, 70, 8.8, 16), vicolo(FUOCO, -72.5, 8.5, 17), vicolo(FUOCO, -117, 8.8, 17), vicolo(FUOCO2, -10.5, 6.5, 17), vicolo(FUOCO2, 41, 7, 16), vicolo(FUOCO2, 93.5, 7.4, 15), vicolo(FUOCO2, 144, 6.4, 13)]
/** Le cose grandi che riempiono i vuoti dietro le case: cataste, steccati, una slitta da carico. Chi cammina ci gira attorno. */
const RIEMPI = [
  { id: 'catasta', ...cerchio(FUOCO, 60, 16.4, 0.8), w: 3.2, d: 0.8, alto: 1.5 }, { id: 'catasta', ...cerchio(FUOCO, -84, 17.2, 0.8), w: 3.6, d: 0.8, alto: 1.4 }, { id: 'catasta', ...cerchio(FUOCO2, 30, 15.2, 0.8), w: 3.4, d: 0.8, alto: 1.6 }, { id: 'catasta', x: 233.9, z: 1304.2, giro: 0.1, w: 2.6, d: 0.8, alto: 1.3 },
  { id: 'steccato', ...cerchio(FUOCO, -31, 17.4, 0.3), w: 5.4, d: 0.3 }, { id: 'steccato', ...cerchio(FUOCO, 14.5, 18.2, 0.3), w: 4.6, d: 0.3 }, { id: 'steccato', ...cerchio(FUOCO2, 105, 14.4, 0.3), w: 4.2, d: 0.3 }, { id: 'steccato', x: 223.7, z: 1306.9, giro: 0.5, w: 3.6, d: 0.3 }, { id: 'steccato', ...cerchio(FUOCO, -128, 15.8, 0.3), w: 3.4, d: 0.3 },
  { id: 'carico', x: 231.4, z: 1324.2, giro: 0.9, w: 2.2, d: 1.1 },
]
const LAVORI = {
  gidi: nelMondo(CAVALLETTI, 0, CAVALLETTI.d / 2 + 0.75, PI), urschl: nelMondo(OFFICINA, -0.7, OFFICINA.d / 2 + 0.75, PI), burga: nelMondo(PALCO, 0, PALCO.d / 2 + 0.75), nandl: [-1.5, 0, 1.4].map((a) => nelMondo(MURO, a, MURO.d / 2 + 0.75, PI)),
  vigil: { x: 209.6, z: 1327.6, giro: 0.35 }, murl: { x: 227.1, z: 1335.4, giro: -0.45 }, perchta: { x: 217.9, z: 1317.3, giro: 0.8 },
}
export const POSTI = {
  centro: CENTRO, capanne: CAPANNE, letti, porte,
  /** Le sedute sono 14 in un elenco solo: le prime sette attorno al primo fuoco, le altre al secondo. */
  fuoco: { ...FUOCO, sedute: [...attornoFuoco, ...attornoFuoco2].map((p, k) => ({ ...p, di: CHI[k] })) }, fuochi: [{ ...FUOCO, sedute: attornoFuoco }, { ...FUOCO2, sedute: attornoFuoco2 }], tavolo: { ...TAVOLO, sedute: attornoTavolo },
  rampe,
  /** Dove si sta a guardare chi salta, a tifare o a prendere in giro. */
  spalti: [{ x: 239, z: 1300, giro: -0.6 + PI, alto: 0.46 }, { x: 236.6, z: 1301.6, giro: -0.6 + PI, alto: 0.46 }, { x: 172, z: 1309, giro: PI, alto: 0.46 }, { x: 174.4, z: 1309.4, giro: PI, alto: 0.46 }],
  attrezzi: { x: 222.2, z: 1318.4, giro: -1.9 },
  /** Per andare in pista: ci si mette gli sci qui e si scende verso nord. */
  partenza: { x: 212, z: 1311, giro: PI, via: [[212, 1311], [207.5, 1290], [206, 1266], [211, 1233]] },
  /** Da dove si torna: si lascia la pista qui e si scende nella conca. Al ritorno ci si ferma ad `arrivo`. */
  entrata: { x: 330, z: 1262, giro: -0.93, via: [[330, 1262], [314, 1274], [303, 1292], [286, 1305], [262, 1312], [240, 1313.6], [226, 1316.4]] },
  /** L'imbocco nord, quello nascosto: si stacca dalla pista e passa la palizzata sette metri dopo il primo punto. Da qui si esce anche. */
  imbocco: { x: 208, z: 1258, giro: 0, via: [[209.5, 1246], [206, 1266], [207.5, 1290]] },
  arrivo: { x: 226, z: 1316.4, giro: -1.1 },
  /** Le cose strane del villaggio (krampus-strane.js): non cambiano letti, sedute e porte. `giro`: dove guardano. `r` o `w, d`: l'ingombro di chi scia; `vuoto` si attraversa. */
  altre: [
    { id: 'cerchio', x: 209, z: 1361.5, giro: PI, r: 6.4, vuoto: true }, { id: 'bottega', ...cerchio(FUOCO2, 15, 8.6, 4), w: 5.8, d: 4, dentro: true }, { id: 'tenda', ...cerchio(FUOCO2, 170, 6.6, 5.8), r: 2.9, dentro: true },
    { id: 'vedetta', x: 246.6, z: 1308.8, giro: -0.4, r: 1.7 }, { id: 'albero', x: 223.4, z: 1347.2, giro: PI, r: 0.6 }, { id: 'gigante', x: 231.2, z: 1319.4, giro: PI / 2 + 0.5, r: 1.4 }, { id: 'giogo', x: 215, z: 1348.6, giro: PI + 0.15, w: 5.2, d: 0.6 }, { id: 'carbonaia', x: 248.8, z: 1321, giro: 0.4, r: 2.2 },
    { id: 'palco', ...PALCO }, { id: 'muro', ...MURO }, { id: 'cavalletti', ...CAVALLETTI }, ...RASTRELLIERE,
    { id: 'recinto', ...RECINTO, vuoto: true }, { id: 'serra', ...SERRA, dentro: true }, { id: 'faro', x: 221.1, z: 1359.2, giro: PI, r: 2.5 },
  ],
  vicoli: VICOLI, riempi: RIEMPI,
  lavori: LAVORI, ganci: GANCI, corno: CORNO, armi: ARMI, luoghi: [['cancello', RECINTO, 0, 5.6], ['serra', SERRA, 0, 2.7]].map(([id, c, a, b]) => ({ id, ...nelMondo(c, a, b, PI) })), // dove si sta in piedi, e da che parte si guarda
}
/** Le cose grosse in mezzo al villaggio: chi cammina ci gira attorno. Capanne, primo fuoco e tavola li sa già chi legge. */
POSTI.ingombri = [{ x: FUOCO2.x, z: FUOCO2.z, giro: 0, w: 1.9, d: 1.9 }, ...RIEMPI, ...POSTI.altre.filter((c) => !c.vuoto).map((c) => ({ id: c.id, x: c.x, z: c.z, giro: c.giro, w: c.w ?? c.r * 1.8, d: c.d ?? c.r * 1.8 }))]

/** Il villone del re (krampus-villone.js): sopra la piazza, dietro «lunga». La facciata guarda a est-sud-est quanto basta perché il sole del mattino la prenda in pieno dalle 8 alle 9 e mezza (prove/krampus-villone.mjs); `scalini` è la scala fin dove tocca la neve. w e d sono i muri; il pavimento sta `piano` metri sopra la neve del centro, cioè a alt(x, z) + piano.
 *  Tutti i posti qui sotto sono { x, z, giro } del mondo; `su` è l'altezza da alt(villone.x, villone.z). `corpi`: contro che cosa sbatte chi scia (mezze misure). */
const VILLONE = { id: 'villone', x: 196.5, z: 1349, giro: 2.0, w: 10.4, d: 7.4, piano: 1.45, scalini: 9, torre: { a: -7.5, b: 2.2, alta: 3.1, storta: 0.16 }, tettoia: { a: 6.35, b: -1.0, w: 1.9, d: 4.8 } }
{ const V = VILLONE, qui = (a, b, giro = 0, su = V.piano) => ({ ...nelMondo(V, a, b, giro), su })
  V.guardie = [-1, 1].map((l) => qui(l * 1.95, 4.75)) // ai lati del portone, sul portico, faccia alla scala
  V.guardieGiu = [-1, 1].map((l) => { const p = nelMondo(V, l * 1.25, 10.15); return { ...p, su: null } }) // le stesse due ai piedi della scala, sulla neve
  V.arrivo = nelMondo(V, 0, 12.05, PI) // dove si ferma chi arriva
  V.soglia = qui(0, 4.35, PI); V.interno = qui(0, 1.8, PI) // per entrarci un giorno: davanti al portone, e un passo oltre (non si chiama `dentro`, che per le altre case vuol dire «ci si entra»). Lì non c'è ancora niente
  V.portone = { ...qui(0, 3.85), w: 2.4, alto: 3 }
  V.balcone = qui(-0.6, 5.3, 0, V.piano + 3.98); V.trono = qui(1.45, 4.82, -0.12, V.piano + 3.98) // da dove il re guarda in piedi, e la poltrona
  V.corpi = [[-2.6, 0, 2.8, 3.9], [2.6, 0, 2.8, 3.9], [0, 5.1, 3.6, 1.2], [0, 7.6, 2.0, 1.4], [-6.9, 2.2, 1.9, 1.35], [6.35, -1.0, 1.05, 2.5], [-2.45, 8.44, 0.4, 0.4], [2.45, 8.44, 0.4, 0.4], [3.45, 7.65, 0.5, 0.95], [-2.95, 7.6, 0.45, 0.45], [6.5, 1.9, 0.5, 0.5], [2.6, -4.2, 0.75, 0.65]].map(([a, b, w, d]) => ({ ...nelMondo(V, a, b), w, d }))
  POSTI.villone = V; POSTI.altre.push(V); POSTI.ingombri.push({ id: V.id, x: V.x, z: V.z, giro: V.giro, w: V.w, d: V.d }, ...V.corpi.slice(2).map((c) => ({ ...c, w: c.w * 2, d: c.d * 2 }))) }
export { VILLONE }

/** Quanto le cose del campo alzano la neve in (x, z): la fisica lo somma al terreno, e dal ciglio si vola. Zero ovunque altro. */
export function quotaPark(x, z) {
  if (!nelPark(x, z)) return 0
  if (nellaScala(x, z)) return quotaScala(x, z)
  let q = 0
  for (const r of rampe) {
    const dx = x - r.x, dz = z - r.z, s = Math.sin(r.giro), c = Math.cos(r.giro), u = dx * s + dz * c, v = Math.abs(dx * c - dz * s)
    if (r.tipo === 'salto') { const t = u + r.lungo; if (t > 0 && u <= 0 && v < r.largo / 2) q = Math.max(q, r.alto * (t / r.lungo) ** 1.6 * Math.min(1, (r.largo / 2 - v) / 0.5)) } else {
      const su = 2.4, giu = 1.2, m = Math.max(0.6, r.largo / 2) + 0.15; if (u < -su || u > r.lungo + giu || v > m) continue
      const k = u < 0 ? 1 + u / su : u > r.lungo ? 1 - (u - r.lungo) / giu : 1; q = Math.max(q, r.alto * k * k * (3 - 2 * k) * Math.min(1, (m - v) / 0.25)) }
  }
  return q
}
/** Vero dentro il villaggio e il suo campo: qui niente alberi, massi, animali o gente di passaggio. */
export const nelVillaggio = (x, z, m = 0) => {
  if (nellaScala(x, z)) return true // la striscia dei salti e basta: `m` allarga il villaggio, non lei
  if (x < 100 - m || x > 340 + m || z < 1240 || z > 1372 + m) return false
  if (Math.hypot((x - CENTRO.x) / 1.05, (z - CENTRO.z) / 0.62) < 100 + m) return true
  const V = POSTI.entrata.via; for (let i = 1; i < 4; i++) { const [a, b] = V[i - 1], u = V[i][0] - a, v = V[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); if (Math.hypot(x - a - u * t, z - b - v * t) < 5 + m) return true } // la striscia da cui si arriva da est
  return false
}
/** La quota del pavimento di una capanna: sopra il punto più alto del terreno che ha sotto. `alt(x, z)` è quella della neve. Il carro sta sulle ruote. */
export const pavimento = (c, alt) => Math.max(...[-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => { const p = nelMondo(c, a * c.w / 2, b * c.d / 2); return alt(p.x, p.z) }))) + ({ carro: 0.52, vagoncino: 0.34, palafitta: 1.25 }[c.id] ?? 0.12)
