// Quello che i contorni di OpenStreetMap non dicono, edificio per edificio, guardato in Street View e sulle foto pubbliche.
/** Impronte già comprese nei modelli dei rifugi (il pub della Wasserfaller, i vecchi tondi della Rinneralm, la Fleckner, il Sepp, i Tenne). */
export const TOLTE = [[-627.6, 781.2], [50.7, 429.8], [53.1, 438.3], [-1434, 1434], [792.4, -1436], [34.2, -1385], [89, -1397], [59.3, -1402], [256.5, -1315.2], [269.2, -1301.4]]

/** Come sono fatte le case di qui, tipo per tipo. Lettere dei lati: F davanti (+v), R dietro, D destra (+u), S sinistra.
 *  Balconi: 'F1' = primo piano davanti; 'F*' = tutti i piani; 'D2:0.5@-0.2' = largo mezza facciata, spostato a sinistra di un quinto.
 *  I materiali (muro, legno, timpano…) sono i nomi delle tinte di edile.js. */
const base = {
  hp: 2.75, muro: 'intonaco', terra: 'finestre', legnoDa: 99, legno: 'miele', timpano: 'mieleV', balconi: ['F1'], ringhiera: 'assi', ringhieraM: 'larice', sbalzo: 1.25, fiori: 0.22,
  ante: null, telaio: 'telaioLegno', cornice: null, legnoScuro: 'vecchio', tetto: 'Grigie', pend: 0.36, sporto: 1.15, sf: 1.5, coltre: 0.38, neve: 1,
  portaLato: 'F', portaW: 1.1, portaM: 'vecchio', passo: 3.1, fw: 1.0, larghe: true, cieche: 0.22, zoccolo: 0.42, base: 'cemento',
}
const scegli = (v, ...q) => q[Math.min(q.length - 1, Math.floor(v * q.length))]
const manto = (r) => ({ tetto: scegli(r(1), 'Grigie', 'Scure', 'Grigie', 'Cotto', 'Ardesia'), neve: scegli(r(2), 1, 1, 0.82, 0.66) })
/** I tagli delle assi dei balconi: ogni falegname ha il suo. */
export const taglio = (v) => scegli(v, 'cuori', 'barocco', 'fessure', 'rombi', 'fessure', 'barocco')
/** L'intonaco: quasi sempre bianco, ogni tanto una tinta di terra. */
const muro = (v) => scegli(v, 'intonaco', 'panna', 'intonaco', 'crema', 'intonaco', 'perla', 'sabbia', 'rosato', 'panna', 'salvia')
/** Il box dell'auto sta sul fianco: a destra, a sinistra o non c'è. */
const box = (v) => scegli(v, null, 'D', null, 'S', null)
const VERSI = {
  // la casa di sempre: intonaco, frontone di legno, balcone intagliato, imposte
  tradizione: (r) => ({ muro: muro(r(8)), ante: scegli(r(3), 'miele', 'verdone', 'larice', 'vecchio'), balconi: scegli(r(4), ['F1', 'F2:0.62'], ['F1', 'F2'], ['F2'], ['F1:0.7', 'F2:0.7']), timpano: scegli(r(5), 'mieleV', 'vecchioV', 'rossiccioV', 'legnoV'), legnoScuro: scegli(r(5), 'larice', 'scuro', 'rossiccio', 'vecchio'), ringhieraM: scegli(r(5), 'larice', 'vecchio', 'rossiccio', 'miele'), base: scegli(r(6), 'cemento', 'pietra', 'pietraChiara'), fioriF: r(7) > 0.4, larghe: false }),
  // l'ultimo piano tutto di legno sopra l'intonaco
  mezza: (r, e) => ({ muro: muro(r(8)), legnoDa: Math.max(1, e.piani - 1), legno: scegli(r(3), 'miele', 'vecchio', 'larice', 'scuro'), timpano: scegli(r(3), 'mieleV', 'vecchioV', 'larice', 'scuroV'), legnoScuro: scegli(r(3), 'arancio', 'scuro', 'vecchio', 'nero'), ringhieraM: scegli(r(3), 'miele', 'vecchio', 'larice', 'scuro'), balconi: scegli(r(4), ['F1', 'F2'], ['F2'], ['F1', 'D2:0.6'], ['F2', 'S2:0.6']), base: scegli(r(6), 'pietra', 'pietraChiara') }),
  // gli anni Settanta: larga, tinta calda, balconi chiusi per tutta la facciata, tegole rosse, il garage sotto
  settanta: (r) => ({ muro: scegli(r(8), 'crema', 'panna', 'sabbia', 'rosato'), timpano: scegli(r(5), 'scuroV', 'rossiccioV', null), legnoScuro: 'scuro', ringhieraM: scegli(r(5), 'scuro', 'rossiccio', 'vecchio'), balconi: ['F1', 'F2'], tetto: scegli(r(1), 'Rosse', 'Cotto', 'Scure'), pend: 0.3, telaio: 'telaio', passo: 3.4, fiori: 0.35, rimessa: box(0.3 + 0.6 * r(9)), cieche: 0.4 }),
  // rifatta da poco: larice chiaro in verticale, telai scuri, ringhiere leggere, tetto grigio
  nuova: (r, e) => ({ muro: scegli(r(8), 'intonaco', 'perla'), legnoDa: scegli(r(3), 1, Math.max(1, e.piani - 1), 99), legno: scegli(r(5), 'argentoV', 'chiaroV', 'mieleV'), timpano: scegli(r(5), 'argentoV', 'chiaroV', 'mieleV'), legnoScuro: scegli(r(5), 'grigio', 'miele', 'arancio'), telaio: 'telaioScuro', portaM: 'scuro', ringhiera: scegli(r(4), 'vetro', 'orizz', 'doghe', 'ferro'), ringhieraM: scegli(r(5), 'argento', 'chiaro', 'miele'), balconi: scegli(r(6), ['F1', 'F2'], ['F1', 'D1:0.5'], ['F2']), fiori: 0, tetto: scegli(r(1), 'Ardesia', 'Nere', 'lamiera'), pend: 0.34, vetri: r(7) > 0.5 ? 2.2 : undefined, rimessa: box(r(9)), base: 'antracite', zoccolo: 0.25 }),
  // la casetta semplice: finestre piccole, niente legno sul frontone, un balconcino e basta
  semplice: (r) => ({ muro: muro(r(8)), timpano: scegli(r(5), null, null, 'vecchioV'), ante: scegli(r(3), 'verdone', 'vecchio', null, 'rossiccio'), balconi: scegli(r(4), ['F2:0.45'], ['F1:0.5'], []), larghe: false, fw: 0.85, cieche: 0.35, telaio: 'telaio', cornice: r(6) > 0.6 ? 'bianco' : null, sporto: 0.95, sf: 1.1, legnoScuro: 'vecchio', ringhieraM: 'vecchio', rimessa: box(r(9)) }),
}
/** Che casa è: le grandi sono più spesso degli anni Settanta, le piccole semplici; a monte del paese vince la tradizione. */
const verso = (r, e) => { const A = e.w * e.d, v = r(20); return VERSI[A > 260 ? scegli(v, 'settanta', 'tradizione', 'mezza', 'settanta', 'nuova') : A < 120 ? scegli(v, 'semplice', 'tradizione', 'semplice', 'nuova') : scegli(v, 'tradizione', 'mezza', 'nuova', 'settanta', 'tradizione', 'semplice', 'mezza')](r, e) }
export const STILI = {
  base,
  casa: (r, e) => ({ ...manto(r), ...verso(r, e) }),
  giallo: (r, e) => ({ ...manto(r), ...VERSI[scegli(r(20), 'tradizione', 'settanta', 'semplice')](r, e), muro: scegli(r(8), 'crema', 'sabbia', 'ocraMuro') }),
  rosa: (r) => ({ ...manto(r), muro: 'rosato', balconi: ['F1', 'F2'], timpano: 'mieleV', abbaini: 2, legnoScuro: 'larice' }),
  chalet: (r) => ({ ...manto(r), terraM: scegli(r(8), 'intonaco', 'pietraChiara', 'pietra'), legnoDa: 1, legno: scegli(r(3), 'miele', 'legno', 'rossiccio', 'vecchio', 'chiaroV', 'argentoV'), balconi: scegli(r(4), ['F1', 'F2'], ['F1', 'S1:0.6'], ['F1'], ['F1', 'D1:0.6']), timpano: scegli(r(3), 'mieleV', 'legnoV', 'rossiccioV', 'vecchioV', 'chiaroV', 'argentoV'), legnoScuro: scegli(r(3), 'arancio', 'vecchio', 'scuro', 'scuro', 'miele', 'grigio'), ringhieraM: scegli(r(3), 'miele', 'larice', 'rossiccio', 'vecchio', 'chiaro', 'argento'), ringhiera: r(3) > 0.66 ? 'orizz' : 'assi', ante: scegli(r(5), null, 'verdone', null, 'vecchio'), base: 'pietra' }),
  maso: (r, e) => ({ ...manto(r), muro: scegli(r(8), 'intonaco', 'panna', 'intonaco', 'sabbia'), terraM: scegli(r(3), 'pietraChiara', 'intonaco', 'pietra', undefined), legnoDa: scegli(r(4), 1, Math.max(1, e.piani - 1), 99), legno: scegli(r(5), 'vecchio', 'scuro', 'nero', 'argento'), timpano: scegli(r(5), 'vecchioV', 'scuroV', 'neroV', 'argentoV'), legnoScuro: 'scuro', ringhieraM: scegli(r(5), 'vecchio', 'scuro', 'scuro', 'argento'), balconi: scegli(r(6), ['F1', 'F2:0.6'], ['F1'], ['F2'], ['F1', 'S1:0.7']), ante: scegli(r(7), null, 'verdone', 'rossiccio', null), larghe: false, fw: 0.85, base: 'pietra' }),
  albergo: (r) => ({ ...manto(r), balconi: ['F*', 'D2'], ringhieraM: 'miele', timpano: 'mieleV', abbaini: 0, passo: 3.3 }),
  wsh: { tetto: 'Cotto', neve: 0.72 },
  negozio: { terra: 'vetrate', balconi: ['F1'], passo: 3.4 },
  stalla: (r) => ({ rustico: true, hp: 2.45, terra: 'stalla', terraM: scegli(r(3), 'pietraChiara', 'pietra', 'vecchioV'), legnoDa: 1, legno: scegli(r(5), 'vecchioV', 'scuroV', 'argentoV', 'neroV', 'vecchio', 'rossiccioV'), timpano: scegli(r(5), 'vecchioV', 'scuroV', 'argentoV', 'neroV', 'vecchio', 'rossiccioV'), legnoScuro: scegli(r(5), 'scuro', 'nero', 'grigio', 'nero', 'scuro', 'scuro'), balconi: [], tetto: scegli(r(1), 'Scure', 'Nere', 'Grigie', 'lamiera', 'Scure', 'Rosse'), pend: 0.36 + 0.12 * r(6), sporto: 0.7, sf: 0.8, base: 'pietra', camini: 0, croci: r(4) > 0.6 ? 'F' : '' }),
  stallaRossa: { rustico: true, hp: 2.45, terra: 'stalla', terraM: 'intonaco', legnoDa: 1, legno: 'rossiccioV', timpano: 'rossiccioV', legnoScuro: 'rossiccio', balconi: [], tetto: 'Rosse', pend: 0.4, sporto: 0.7, sf: 0.8, camini: 0 },
  solare: { rustico: true, hp: 2.6, terra: 'stalla', terraM: 'pietra', legnoDa: 1, legno: 'vecchioV', timpano: 'vecchioV', balconi: [], tetto: 'Nere', neve: 0.3, sporto: 0.7, sf: 0.8, camini: 0 },
  pompieri: { terra: 'garage', garageM: 'rosso', muro: 'panna', balconi: [], piatto: true, hp: 3.3, passo: 3.9, larghe: true, bordoM: 'antracite' },
  garage: { terra: 'garage', balconi: [], piatto: true, camini: 0, hp: 2.7, cornicione: 0.25, passo: 3.2 },
}

/** Gli edifici guardati uno per uno. `corpi` = [u, v, largo, fondo, particolari] nel sistema della casa; `mondo` = [x, z, largo, fondo, giro, particolari]. */
export const SEGNI = [
  // ── il centro: gli alberghi attorno alla piazza
  { p: [377.2, -1367.1], nome: 'Sporthotel Ratschings', terra: 'arcate', hp: 2.9, legnoDa: 3, legno: 'taupe', timpano: 'taupeV', legnoScuro: 'scuro', tetto: 'Cotto', neve: 0.7, pend: 0.3, ringhiera: 'ferro', balconi: ['F1', 'F2', 'F3:0.7'], fiori: 0, telaio: 'telaioScuro', sbalzo: 1.5, passo: 3.4, base: 'pietraChiara', camini: 1,
    mondo: [[349, -1368, 17.5, 30, 21, { n: 4, balconi: ['F1', 'F2', 'F3:0.7', 'S1', 'S2'], portaLato: 'D' }], [361.9, -1375.9, 13.4, 23, 19, { n: 4 }], [374.1, -1380.1, 13.4, 23, 19, { n: 4 }], [382, -1384.2, 14.2, 19, -41, { n: 4 }], [391.6, -1373.9, 14, 22, -41, { n: 4 }], [399.8, -1363.5, 14, 27, -41, { n: 3, balconi: ['F1', 'F2:0.7', 'D1', 'D2'], scritta: ['Sporthotel Ratschings', 'D', 3, 9] }]] },
  { p: [328, -1382.2], nome: 'Sporthotel, il padiglione', n: 2, terra: 'vetrate', piatto: true, balconi: [], bordoM: 'bianco', cornicione: 0.9, camini: 0, telaio: 'telaioScuro', legnoDa: 1, legno: 'grigio' },
  { p: [371.3, -1455.6], nome: 'Berghotel', n: 4, piatto: true, pannelli: true, terra: 'vetrate', hp: 2.95, legnoDa: 1, legno: 'nero', legnoScuro: 'nero', ringhieraM: 'scuro', ringhiera: 'orizz', balconi: ['F*', 'R2'], vetri: 2.4, telaio: 'telaioScuro', cornicione: 1.1, sbalzo: 1.6, fiori: 0, portaW: 2.2, passo: 3.6, scritta: ['Berghotel', 'F', 1, 5, '#f4efe4'] },
  { p: [351.5, -1471.5], nome: 'Berghotel, la casa dietro', n: 3, corpi: [[0, 0, 22.2, 14.4, { colmo: 'u' }]], balconi: ['F1', 'F2', 'D2'], timpano: 'arancioV', legnoScuro: 'arancio', tetto: 'Rosse' },
  { p: [415.8, -1436.9], nome: "Berghotel, l'ingresso", n: 3, terra: 'finestre', timpano: 'mieleV', legnoScuro: 'arancio', ringhieraM: 'miele', tetto: 'Rosse', neve: 0.85, base: 'pietraChiara', balconi: ['F1', 'F2:0.7'], portaW: 2,
    corpi: [[-8.8, 5, 20.4, 18, { n: 3 }], [7.8, 5.6, 13, 16.6, { n: 2, terra: 'vetrate', timpano: 'arancioV', balconi: ['D1:0.6'], ringhiera: 'ferro' }], [12.5, -9, 27.4, 12.5, { colmo: 'u', n: 2, balconi: [] }], [-22.7, -0.7, 7.4, 6.5, { n: 1, piatto: true, balconi: [], terra: 'vetrate' }]] },
  { p: [445.4, -1460.9], nome: 'Haus der Vereine', quotaDa: ['R'], n: 2, muro: 'intonaco', legnoDa: 99, timpano: 'arancioV', legnoScuro: 'arancio', portaLato: 'D', portaM: 'miele', portaW: 1.9, balconi: [], terra: 'vetrate', telaioV: 'telaioLegno', telaio: 'telaioLegno', ante: null, tetto: 'Rosse', neve: 0.85, pend: 0.27, sf: 2.2, sporto: 1.4, passo: 2.9, camini: 1,
    corpi: [[-0.3, 0, 15.1, 22.8, { colmo: 'u' }], [-9, -6.4, 2.8, 9.9, { n: 1, piatto: true, terra: 'finestre' }]] },
  { p: [465.3, -1470.6], nome: 'Via Colle 8', quotaDa: ['F'], n: 3, muro: 'intonaco', terra: 'garage', garageM: 'bianco', portaLato: 'F', legnoDa: 99, timpano: null, legnoScuro: 'arancio', ringhiera: 'ferro', balconi: ['F2:0.6'], fiori: 0, telaio: 'telaioScuro', ante: null, tetto: 'Grigie', pend: 0.24, sf: 2, sporto: 1.3, passo: 3.6, fw: 1.3, larghe: true, cieche: 0.1, camini: 1, abbaini: 0 },
  { p: [494.8, -1440.3], nome: 'Hotel Schölzhorn', n: 5, muro: 'crema', timpano: null, legnoScuro: 'rossiccio', ringhieraM: 'rossiccio', tetto: 'Scure', pend: 0.2, sporto: 1.5, sf: 1.4, hp: 2.8, passo: 2.95, telaio: 'telaio', fiori: 0, terra: 'vetrate', telaioV: 'telaioLegno', portaW: 2, camini: 2, scritta: ['Hotel Schölzhorn', 'F', 5, 7],
    corpi: [[4.5, 0, 34, 14.4, { colmo: 'u', balconi: ['F1:0.24@-0.33', 'F2:0.24@-0.33', 'F3:0.24@-0.33', 'F4:0.24@-0.33', 'F1:0.24@0.3', 'F2:0.24@0.3', 'F3:0.24@0.3', 'F4:0.24@0.3', 'S1:0.7', 'S2:0.7', 'S3:0.7', 'S4:0.7', 'D2:0.7', 'D3:0.7'] }], [-17.4, 0.6, 10.2, 12.8, { n: 4, piatto: true, ringhiera: 'vetro', vetri: 2.4, telaio: 'telaioScuro', balconi: ['F1', 'F2', 'F3'] }]] },
  { p: [469.9, -1415.6], nome: 'la casa accanto alla chiesa', n: 3, legnoDa: 2, muro: 'panna', legno: 'mieleV', timpano: 'mieleV', legnoScuro: 'arancio', balconi: ['R1', 'R2', 'F2'], croci: 'D', tetto: 'Rosse', neve: 0.85, sf: 2, portaLato: 'D' },
  { p: [298.8, -1434.3], nome: 'Hotel Seeber', n: 4, terra: 'arcate', balconi: ['F*'], ringhieraM: 'vecchio', legnoScuro: 'vecchio', timpano: 'legnoV', tetto: 'Rosse', pend: 0.32, neve: 0.85, portaW: 2, scritta: ['Hotel Seeber', 'F', 4, 6],
    corpi: [[-0.6, -2.4, 17, 22, { colmo: 'v' }], [16.6, -1.6, 18, 20, { colmo: 'v', balconi: ['F*', 'D2', 'D3'] }], [-18, -4, 18.4, 12.6, { colmo: 'u', n: 3, balconi: ['F1', 'F2', 'S2'] }], [-9, 11.6, 7, 6.4, { n: 1, piatto: true, terra: 'vetrate', balconi: [] }]] },
  // ── Unterdorf
  { p: [848.7, -1485.7], nome: 'Hotel Rosenheim', n: 3, muro: 'intonaco', timpano: 'arancioV', legnoDa: 3, ringhieraM: 'miele', legnoScuro: 'arancio', tetto: 'Grigie', balconi: ['F1', 'F2', 'S1', 'S2'], fiori: 0.5, terra: 'arcate', portaW: 1.8, scritta: ['Hotel Rosenheim', 'F', 3, 5], corpi: [[-5.5, 0, 11.6, 17.2, { colmo: 'v' }], [5.8, 1, 11, 15.2, { colmo: 'v', balconi: ['F1', 'F2'] }]] },
  { p: [806.5, -1447.1], nome: 'Unterdorf 5', n: 2, corpi: [[2.5, 0, 13.4, 17.9, { colmo: 'v', portaLato: 'D' }], [-6.7, 4, 5, 9.9, { n: 1 }]], balconi: ['D1:0.4'], ringhieraM: 'miele', tetto: 'Grigie', timpano: null, neve: 1, larghe: false },
  { p: [818.5, -1476], nome: 'Unterdorf 9', n: 3, muro: 'panna', timpano: 'vecchioV', balconi: ['F2:0.6'], legnoScuro: 'scuro', tetto: 'Ardesia', larghe: false },
  { p: [790.3, -1480.5], nome: 'il fienile di Unterdorf 12', n: 2, rustico: true, hp: 2.2, terra: 'stalla', terraM: 'intonaco', legnoDa: 1, legno: 'vecchioV', timpano: 'vecchioV', balconi: [], tetto: 'Grigie', camini: 0 },
  { p: [799.3, -1487.8], nome: 'Unterdorf 16', n: 3, balconi: ['D2:0.7', 'F2'], timpano: 'vecchioV', legnoScuro: 'scuro', ringhieraM: 'rossiccio', fiori: 0.7, tetto: 'Scure' },
  { p: [813.5, -1493.1], nome: 'Unterdorf 14', n: 3, legnoDa: 2, legno: 'miele', balconi: ['D2'], ringhieraM: 'miele', legnoScuro: 'arancio', timpano: 'mieleV', tetto: 'Rosse', portaLato: 'D', corpi: [[0, 0, 12.3, 12.5, { colmo: 'u' }]] },
  { p: [813.6, -1517.4], nome: 'Unterdorf 15', n: 3, ante: 'miele', fioriF: true, larghe: false, fw: 0.95, balconi: ['F2'], corpi: [[0, 0, 13, 13.5, { colmo: 'v' }]], ringhieraM: 'miele', timpano: 'mieleV', legnoScuro: 'vecchio', tetto: 'Cotto', portaLato: 'F', sf: 2 },
  { p: [816.8, -1508.7], nome: 'la rimessa di Unterdorf 15', n: 1, rustico: true, hp: 2.5, terra: 'stalla', legnoDa: 0, legno: 'arancioV', timpano: 'arancioV', balconi: [], tetto: 'Cotto', camini: 0 },
  { p: [796.4, -1534.8], nome: 'Pension Brunner', n: 3, corpi: [[-4, -1, 15.6, 17, { colmo: 'v' }], [7.4, 1.6, 9.6, 17.6, { colmo: 'v', balconi: ['F2'] }]], legnoDa: 3, timpano: 'neroV', timpanoGiu: 0.6, legnoScuro: 'nero', ringhieraM: 'scuro', balconi: ['F2', 'F3:0.3'], ante: 'larice', larghe: false, base: 'pietraScura', zoccolo: 0.8, fiori: 0.8, tetto: 'Scure', scritta: ['Pension Brunner', 'D', 2, 3.6], neve: 1 },
  { p: [786.2, -1507.8], nome: 'Pension Eisendle', n: 3, corpi: [[0, 0, 24, 14.8, { colmo: 'u' }]], balconi: ['F1', 'F2', 'D1', 'D2'], timpano: 'mieleV', legnoScuro: 'vecchio', ringhieraM: 'miele', tetto: 'Grigie', abbaini: 2, abbainiLato: [1], fiori: 0.4 },
  { p: [772.9, -1528.7], nome: 'Zirmaiderhof', n: 3, legnoDa: 2, legno: 'miele', balconi: ['F1', 'F2'], timpano: 'mieleV', ringhieraM: 'miele', tetto: 'Grigie', corpi: [[0, 0, 14.3, 16.6, { colmo: 'v' }]] },
  { p: [776.6, -1483.6], nome: 'Unterdorf 18', n: 3, balconi: ['F1', 'F2'], timpano: 'larice', tetto: 'Grigie', corpi: [[0, 0, 15.3, 21.3, { colmo: 'v' }]] },
  { p: [755.6, -1504.3], nome: 'Unterdorf 29', n: 3, muro: 'intonaco', balconi: ['F1', 'F2'], ringhieraM: 'miele', timpano: 'mieleV', tetto: 'Ardesia', neve: 0.85 },
  { p: [787.3, -1460.8], nome: 'Unterdorf 10', n: 3, legnoDa: 2, legno: 'miele', balconi: ['F1', 'F2'], corpi: [[-5.8, 3.7, 15.5, 16.4, { colmo: 'v' }], [6.6, -4, 14, 15.9, { colmo: 'v', balconi: ['F2'], neve: 0.6 }]], tetto: 'Ardesia', timpano: 'mieleV' },
  { p: [827, -1542.5], nome: 'Unterdorf 20', n: 3, balconi: ['F1', 'F2', 'S1', 'S2', 'F3:0.4'], ringhieraM: 'grigio', timpano: 'grigioV', legnoScuro: 'vecchio', tetto: 'Rosse', neve: 1, sf: 1.9 },
  { p: [843.4, -1527.2], nome: 'Unterdorf 19', n: 3, muro: 'intonaco', balconi: ['F1', 'F2'], timpano: 'mieleV', tetto: 'Rosse' },
  { p: [861.7, -1548.3], nome: 'Unterdorf 21', n: 3, corpi: [[-10, 0.6, 17, 17.6, { colmo: 'v' }], [9, -0.7, 23, 15, { colmo: 'u' }]], balconi: ['F1', 'F2'], timpano: 'legnoV', tetto: 'Nere', neve: 0.8, ringhieraM: 'legno' },
  { p: [842.2, -1461.2], nome: 'Unterdorf 8', n: 2, balconi: ['F1:0.6'], ringhieraM: 'miele', timpano: 'mieleV', tetto: 'Cotto' },
  { p: [680, -1471.9], nome: 'Leitnerhof', n: 3, corpi: [[0, -1.5, 17.6, 17.6, { colmo: 'v' }], [7.6, 6, 8, 8, { colmo: 'v', n: 3 }]], balconi: ['F1', 'F2', 'S1'], timpano: 'mieleV', tetto: 'Cotto', ringhieraM: 'miele', neve: 1 },
  { p: [725.6, -1428.9], nome: 'il maso dei Leitner', n: 2, rustico: true, hp: 3, terra: 'stalla', terraM: 'intonaco', legnoDa: 1, legno: 'rossiccioV', timpano: 'rossiccioV', legnoScuro: 'scuro', balconi: [], tetto: 'Grigie', sporto: 1.1, sf: 1.2, camini: 0, corpi: [[1.2, -2, 21.4, 14.1, { colmo: 'u' }], [-10.7, 5, 4, 8, { n: 1 }]] },
  { p: [755.6, -1424.2], nome: 'il fienile lungo', n: 2, rustico: true, hp: 2.7, terra: 'stalla', terraM: 'pietraChiara', legnoDa: 1, legno: 'rossiccioV', timpano: 'rossiccioV', legnoScuro: 'scuro', croci: 'F', balconi: [], tetto: 'Scure', sporto: 1.1, camini: 0 },
  { p: [893.6, -1355.2], nome: 'Vigili del fuoco', n: 2, terra: 'garage', garageM: 'rosso', muro: 'panna', piatto: true, hp: 3.2, passo: 4, balconi: [], bordoM: 'antracite', cornicione: 0.7, camini: 0, corpi: [[-4, 0, 22, 17.8], [11.4, 1, 9, 14, { n: 1 }]] },
  // ── Gande e l'Alpenspitz
  { p: [-275.8, -1481.9], nome: 'Hotel Alpenspitz', n: 4, muro: 'intonaco', terra: 'arcate', balconi: ['F1:0.36@-0.31', 'F2:0.36@-0.31', 'F3:0.36@-0.31', 'F1:0.36@0.31', 'F2:0.36@0.31', 'F3:0.36@0.31'], ringhieraM: 'scuro', legnoScuro: 'scuro', timpano: 'scuroV', tetto: 'Scure', fiori: 0.8, scritta: ['Hotel Alpenspitz', 'F', 4, 6],
    corpi: [[3.2, -5, 27.4, 12.6, { colmo: 'u' }], [3.2, 2.6, 5.4, 4.6, { colmo: 'v', n: 4, terra: 'arcate', timpano: null, balconi: [], sf: 0.8, sporto: 0.6 }], [-15.4, -4, 10.8, 13.4, { n: 3, colmo: 'v', balconi: ['F1', 'F2'] }], [3.2, 9.4, 27, 7.4, { n: 1, piatto: true, terra: 'garage', balconi: [], muro: 'pietraChiara', cornicione: 0.2 }]] },
  { p: [-219.8, -1464.3], nome: 'Via Colle 33, la schiera', n: 3, corpi: [[-16.2, 0, 16, 12.8, { colmo: 'v' }], [0, -0.6, 16.4, 12, { colmo: 'v' }], [16.2, 0, 16, 12.8, { colmo: 'v', balconi: ['F1', 'F2', 'D1', 'D2'] }]], muro: 'intonaco', balconi: ['F1', 'F2', 'S1'], ringhieraM: 'miele', legnoScuro: 'arancio', timpano: 'mieleV', tetto: 'Rosse', fiori: 0.8, neve: 0.85 },
  { p: [-225.3, -1492.1], nome: 'Via Gande, la schiera', n: 3, corpi: [[0, 0, 37.1, 13.3, { colmo: 'u' }]], abbaini: 5, abbainiLato: [1], balconi: ['F1', 'F2:0.5'], tetto: 'Nere', timpano: 'mieleV', ringhieraM: 'miele' },
  { p: [-272.3, -1436], nome: "l'aparthotel dell'Alpenspitz", n: 3, terraM: 'pietraChiara', balconi: ['F1', 'F2'], ringhieraM: 'miele', timpano: 'mieleV', tetto: 'Ardesia', neve: 0.85, pend: 0.28 },
  { p: [-300, -1442.7], nome: "l'aparthotel dell'Alpenspitz, a monte", n: 3, terraM: 'pietraChiara', muro: 'intonaco', balconi: ['F1', 'F2'], ringhieraM: 'miele', timpano: 'mieleV', tetto: 'Ardesia', neve: 0.85, pend: 0.28 },
]
