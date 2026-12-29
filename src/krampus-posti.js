// Il villaggio dei Krampus: dove sta ogni cosa. Solo numeri e conti, niente grafica: lo leggono il villaggio, la giornata, i gesti e le prove.
// x e z del mondo; `giro` è quello della gente: 0 guarda verso +z, e si va verso (sin giro, cos giro). La quota la dà sempre il terreno.
// Il posto è una conca chiusa su tre lati (prove/krampus-cerca.mjs): si arriva da est lasciando la pista, si riparte in discesa verso nord.
const PI = Math.PI
export const CENTRO = { x: 212, z: 1306, raggio: 105 }
/** Da coordinate di una capanna (o di qualunque cosa con x, z, giro) a quelle del mondo. */
export const nelMondo = (o, a, b, giro = 0) => { const s = Math.sin(o.giro), c = Math.cos(o.giro); return { x: o.x + a * c + b * s, z: o.z - a * s + b * c, giro: o.giro + giro } }
export const versoLocale = (o, x, z) => { const s = Math.sin(o.giro), c = Math.cos(o.giro), dx = x - o.x, dz = z - o.z; return [dx * c - dz * s, dx * s + dz * c] }

const FUOCO = { x: 214, z: 1322, giro: PI, raggio: 0.9 }, FUOCO2 = { x: 242.2, z: 1336, giro: 0, raggio: 0.8 }
/** Le capanne, con la porta (+z loro) verso il fuoco. w e d sono fuori tutto; i letti stanno contro il fondo; nella yurta (`tonda`) a raggiera. `dove`: di chi è ogni letto e quanto sta a destra del centro. `porta`: quanto sta a destra la porta; `scala`: quanto sporge davanti. */
const CAPANNE = [
  { id: 'capo', x: 214, z: 1340, giro: PI, w: 6.4, d: 5, dove: { murl: -1.425 } },
  { id: 'lunga', x: 198.5, z: 1334, giro: Math.atan2(15.5, -12), w: 7.6, d: 4.8, dove: { zottel: -2.3, ploff: 0, lumpi: 2.3 }, porta: 0.825 },
  { id: 'carro', x: 231, z: 1336, giro: Math.atan2(-17, -14), w: 5.6, d: 3.4, dove: { vroni: -1.225 }, porta: -0.4 },
  { id: 'yurta', x: 238.4, z: 1345, giro: Math.atan2(3.6, -9), w: 7.4, d: 7.4, dove: { nandl: 0 }, tonda: [-1.40] },
  { id: 'vagoncino', x: 255.6, z: 1329.8, giro: -PI / 2 - 0.12, w: 5.2, d: 3.2, dove: { burga: -1.5 } },
  { id: 'palafitta', x: 214.8, z: 1299.6, giro: 0.05, w: 3.8, d: 3.6, dove: { zack: -1.1 }, scala: 2.7 },
  { id: 'cucina', x: 194.6, z: 1323.9, giro: PI / 2 + 0.06, w: 5.4, d: 4.2, dove: { perchta: -1.9 } },
  { id: 'cantiere', x: 241.2, z: 1305.6, giro: -0.22, w: 5, d: 4, dove: { gidi: -1.7 } },
  { id: 'officina', x: 258.2, z: 1343.6, giro: Math.atan2(-15.5, -7), w: 6.4, d: 5, dove: { urschl: -2.2 } },
  { id: 'doppia', x: 250.6, z: 1301.6, giro: 0.08, w: 7.2, d: 4, dove: { hias: -2.75, hois: 2.75 }, porta: -1.55 },
  { id: 'secchio', x: 238.4, z: 1320.4, giro: PI + 0.18, w: 3.6, d: 3.3, dove: { vigil: -1.0 } },
]
const TAVOLO = { x: 205.5, z: 1321.5, giro: PI / 2, w: 7, d: 0.95, alto: 0.78 }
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
/** Dove si lavora: la mezza officina di Urschl, il palco di Burga, il muro bianco di Nandl, i cavalletti di Gidi. */
const OFFICINA = CAPANNE.find((c) => c.id === 'officina'), PALCO = { x: 249.2, z: 1333.8, giro: Math.atan2(-7, 2.2), w: 4.4, d: 2.2 }, MURO = { x: 227.6, z: 1345.2, giro: Math.atan2(-13, -22), w: 5, d: 0.5 }, CAVALLETTI = { x: 231, z: 1304.4, giro: -0.5, w: 3.6, d: 1.6 }
/** Il recinto delle mucche (`w, d` la staccionata; il cancello sta sul lato +z, verso la piazza) e la serra di vetri vecchi. */
const RECINTO = { x: 250.4, z: 1355.8, giro: PI, w: 12, d: 9 }, SERRA = { x: 239.2, z: 1356.4, giro: PI, w: 6, d: 3.4 }
const RASTRELLIERE = [{ id: 'ganci1', x: 209.2, z: 1329.8, giro: Math.atan2(4.8, -7.8), w: 2.7, d: 0.4 }, { id: 'ganci2', x: 233.6, z: 1340.2, giro: Math.atan2(8.6, -4.2), w: 2.7, d: 0.4 }]
/** Un gancio a testa per la maschera, nell'ordine dei letti: `alto` dalla neve, `giro` verso chi la appende. */
const GANCI = RASTRELLIERE.flatMap((q) => Array.from({ length: 7 }, (_, k) => ({ ...nelMondo(q, (k - 3) * 0.36, 0.12), alto: 1.62 }))).map((p, k) => ({ ...p, di: CHI[k] }))
const LAVORI = {
  gidi: nelMondo(CAVALLETTI, 0, CAVALLETTI.d / 2 + 0.75, PI), urschl: nelMondo(OFFICINA, -0.7, OFFICINA.d / 2 + 0.75, PI), burga: nelMondo(PALCO, 0, PALCO.d / 2 + 0.75), nandl: [-1.5, 0, 1.4].map((a) => nelMondo(MURO, a, MURO.d / 2 + 0.75, PI)),
  vigil: { x: 221.7, z: 1327.7, giro: 0.35 }, murl: { x: 226.1, z: 1332.4, giro: -0.45 }, perchta: { x: 217.9, z: 1316.6, giro: 0.8 },
}
export const POSTI = {
  centro: CENTRO, capanne: CAPANNE, letti, porte,
  /** Le sedute sono 14 in un elenco solo: le prime sette attorno al primo fuoco, le altre al secondo. */
  fuoco: { ...FUOCO, sedute: [...attornoFuoco, ...attornoFuoco2].map((p, k) => ({ ...p, di: CHI[k] })) }, fuochi: [{ ...FUOCO, sedute: attornoFuoco }, { ...FUOCO2, sedute: attornoFuoco2 }], tavolo: { ...TAVOLO, sedute: attornoTavolo },
  rampe,
  /** Dove si sta a guardare chi salta, a tifare o a prendere in giro. */
  spalti: [{ x: 239, z: 1300, giro: -0.6 + PI, alto: 0.46 }, { x: 236.6, z: 1301.6, giro: -0.6 + PI, alto: 0.46 }, { x: 172, z: 1309, giro: PI, alto: 0.46 }, { x: 174.4, z: 1309.4, giro: PI, alto: 0.46 }],
  attrezzi: { x: 222.5, z: 1329.5, giro: PI + 0.3 },
  /** Per andare in pista: ci si mette gli sci qui e si scende verso nord. */
  partenza: { x: 212, z: 1311, giro: PI, via: [[212, 1311], [207.5, 1290], [206, 1266], [211, 1233]] },
  /** Da dove si torna: si lascia la pista qui e si scende nella conca. Al ritorno ci si ferma ad `arrivo`. */
  entrata: { x: 330, z: 1262, giro: -0.93, via: [[330, 1262], [314, 1274], [303, 1292], [286, 1305], [262, 1312], [240, 1314], [224, 1314]] },
  /** L'imbocco nord, quello nascosto: si stacca dalla pista e passa la palizzata sette metri dopo il primo punto. Da qui si esce anche. */
  imbocco: { x: 208, z: 1258, giro: 0, via: [[209.5, 1246], [206, 1266], [207.5, 1290]] },
  arrivo: { x: 224, z: 1314, giro: -PI / 2 },
  /** Le cose strane del villaggio (krampus-strane.js): non cambiano letti, sedute e porte. `giro`: dove guardano. `r` o `w, d`: l'ingombro di chi scia; `vuoto` si attraversa. */
  altre: [
    { id: 'cerchio', x: 209, z: 1361.5, giro: PI, r: 6.4, vuoto: true }, { id: 'bottega', x: 247.5, z: 1345.5, giro: -PI / 2 - 0.55, w: 5.8, d: 4, dentro: true }, { id: 'tenda', x: 241, z: 1327.5, giro: -PI / 2 - 0.1, r: 2.9, dentro: true },
    { id: 'vedetta', x: 259.5, z: 1321, giro: -PI / 2, r: 1.7 }, { id: 'albero', x: 233.5, z: 1350, giro: PI, r: 0.6 }, { id: 'gigante', x: 229.6, z: 1322.6, giro: PI / 2 + 0.35, r: 1.4 }, { id: 'giogo', x: 199.6, z: 1318.4, giro: PI / 2 - 0.1, w: 5.2, d: 0.6 }, { id: 'carbonaia', x: 250, z: 1321.5, giro: 0.4, r: 2.2 },
    { id: 'palco', ...PALCO }, { id: 'muro', ...MURO }, { id: 'cavalletti', ...CAVALLETTI }, ...RASTRELLIERE,
    { id: 'recinto', ...RECINTO, vuoto: true }, { id: 'serra', ...SERRA, dentro: true },
  ],
  lavori: LAVORI, ganci: GANCI, luoghi: [['cancello', RECINTO, 0, 5.6], ['serra', SERRA, 0, 2.7]].map(([id, c, a, b]) => ({ id, ...nelMondo(c, a, b, PI) })), // dove si sta in piedi, e da che parte si guarda
}
/** Le cose grosse in mezzo al villaggio: chi cammina ci gira attorno. Capanne, primo fuoco e tavola li sa già chi legge. */
POSTI.ingombri = [{ x: FUOCO2.x, z: FUOCO2.z, giro: 0, w: 1.9, d: 1.9 }, ...POSTI.altre.filter((c) => !c.vuoto).map((c) => ({ id: c.id, x: c.x, z: c.z, giro: c.giro, w: c.w ?? c.r * 1.8, d: c.d ?? c.r * 1.8 }))]

/** Quanto le cose del campo alzano la neve in (x, z): la fisica lo somma al terreno, e dal ciglio si vola. Zero ovunque altro. */
export function quotaPark(x, z) {
  if (Math.abs(x - CENTRO.x) > 100 || Math.abs(z - CENTRO.z) > 75) return 0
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
  if (x < 100 - m || x > 340 + m || z < 1240 || z > 1372 + m) return false
  if (Math.hypot((x - CENTRO.x) / 1.05, (z - CENTRO.z) / 0.62) < 100 + m) return true
  const V = POSTI.entrata.via; for (let i = 1; i < 4; i++) { const [a, b] = V[i - 1], u = V[i][0] - a, v = V[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); if (Math.hypot(x - a - u * t, z - b - v * t) < 5 + m) return true } // la striscia da cui si arriva da est
  return false
}
/** La quota del pavimento di una capanna: sopra il punto più alto del terreno che ha sotto. `alt(x, z)` è quella della neve. Il carro sta sulle ruote. */
export const pavimento = (c, alt) => Math.max(...[-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => { const p = nelMondo(c, a * c.w / 2, b * c.d / 2); return alt(p.x, p.z) }))) + ({ carro: 0.52, vagoncino: 0.34, palafitta: 1.25 }[c.id] ?? 0.12)
