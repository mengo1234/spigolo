// Come vive e si muove ogni uccello nuovo. Le forme nascono in strumenti/uccelli.py, le fonti stanno in public/uccelli/LICENZE.md.
// battito: colpi d'ala al secondo dalla formula di Pennycuick (1990) con peso, apertura e superficie veri; ritto: quanto sta su da fermo;
// fugge: metri a cui se ne va davanti a chi scia; velo: metri al secondo in volo.
export const SPECIE_UCCELLI = {
  corvoImperiale: { battito: 3.9, ampiezza: 0.62, ritto: 0.42, diedro: 0.05, coda: 0.55, raggio: 0.24, peso: 1.2, vita: 1, velo: 11, passo: 0.55, fugge: 26, orma: 0.052, mangia: 'carogne, resti attorno ai rifugi' },
  gipeto: { battito: 2.5, ampiezza: 0.42, ritto: 0.30, diedro: -0.03, coda: 0.5, raggio: 0.5, peso: 5.8, vita: 1, velo: 14, passo: 0.5, fugge: 90, orma: 0.085, mangia: 'ossa: le lascia cadere sulle rocce' },
  perniceBianca: { battito: 10.5, ampiezza: 0.72, ritto: 0.16, diedro: -0.10, coda: 0.55, raggio: 0.13, peso: 0.46, vita: 1, velo: 15, passo: 0.35, fugge: 9, orma: 0.034, mangia: 'gemme e rametti che spuntano dalla neve' },
  cinciaCiuffo: { battito: 20, ampiezza: 0.85, ritto: 0.48, diedro: 0.12, coda: 0.35, raggio: 0.05, peso: 0.0115, vita: 1, velo: 6.5, passo: 0.2, fugge: 4, orma: 0.011, mangia: 'semi di conifera e insetti nella corteccia' },
}
// Secondo gruppo. fitto: vola fra i tronchi, non sopra le chiome; quota: a che altezza passa quando fugge.
Object.assign(SPECIE_UCCELLI, {
  galloForcello: { chiudeCoda: -0.10, battito: 8.2, ampiezza: 0.68, ritto: 0.30, diedro: -0.08, coda: 0.25, raggio: 0.2, peso: 1.25, vita: 1, velo: 16, passo: 0.4, fugge: 6, quota: [8, 15], orma: 0.055, mangia: 'aghi di mugo e di cirmolo, gemme' },
  picchioNero: { battito: 4.6, ampiezza: 0.66, ritto: 0.26, diedro: 0.04, coda: 0.15, raggio: 0.15, peso: 0.32, vita: 1, velo: 9, passo: 0.1, fugge: 17, fitto: true, orma: 0.03, mangia: 'formiche e larve dentro il legno' },
  nocciolaia: { battito: 6.4, ampiezza: 0.64, ritto: 0.45, diedro: 0.06, coda: 0.25, raggio: 0.12, peso: 0.17, vita: 1, velo: 10, passo: 0.4, fugge: 13, orma: 0.03, mangia: 'pinoli di cirmolo, che nasconde sotto la neve e ritrova' },
  civettaCapogrosso: { battito: 5.6, ampiezza: 0.60, ritto: 0.98, diedro: 0.05, coda: 0.2, raggio: 0.12, peso: 0.11, vita: 1, velo: 7, passo: 0.1, fugge: 6, fitto: true, orma: 0.02, mangia: 'arvicole e topi, di notte' },
})
export const SECONDI = ['galloForcello', 'picchioNero', 'nocciolaia', 'civettaCapogrosso']
export const PRIMI = ['corvoImperiale', 'perniceBianca', 'cinciaCiuffo', 'gipeto']
