// Come vive e si muove ogni uccello nuovo. Le forme nascono in strumenti/uccelli.py, le fonti stanno in public/uccelli/LICENZE.md.
// battito: colpi d'ala al secondo dalla formula di Pennycuick (1990) con peso, apertura e superficie veri; ritto: quanto sta su da fermo;
// fugge: metri a cui se ne va davanti a chi scia; velo: metri al secondo in volo.
export const SPECIE_UCCELLI = {
  corvoImperiale: { battito: 3.9, ampiezza: 0.62, ritto: 0.42, diedro: 0.05, coda: 0.25, raggio: 0.24, peso: 1.2, vita: 1, velo: 11, passo: 0.55, fugge: 26, orma: 0.052, mangia: 'carogne, resti attorno ai rifugi' },
  gipeto: { battito: 2.5, ampiezza: 0.42, ritto: 0.30, diedro: -0.03, coda: 0.1, raggio: 0.5, peso: 5.8, vita: 1, velo: 14, passo: 0.5, fugge: 90, orma: 0.085, mangia: 'ossa: le lascia cadere sulle rocce' },
  perniceBianca: { battito: 10.5, ampiezza: 0.72, ritto: 0.16, diedro: -0.10, coda: 0.55, raggio: 0.13, peso: 0.46, vita: 1, velo: 15, passo: 0.35, fugge: 9, orma: 0.034, mangia: 'gemme e rametti che spuntano dalla neve' },
  cinciaCiuffo: { battito: 20, ampiezza: 0.85, ritto: 0.48, diedro: 0.12, coda: 0.35, raggio: 0.05, peso: 0.0115, vita: 1, velo: 6.5, passo: 0.2, fugge: 4, orma: 0.011, mangia: 'semi di conifera e insetti nella corteccia' },
}
export const PRIMI = ['corvoImperiale', 'perniceBianca', 'cinciaCiuffo', 'gipeto']
