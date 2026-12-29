// Come si comporta ogni specie: misure del movimento, abitudini, luoghi.
// Velocità in m/s. «galoppa»: dove si passa dal trotto al galoppo, misurato sui quadrupedi di quel peso (public/animali/LICENZE.md).
// vede: da quanto lontano alza la testa; fugge: da quanto lontano scappa; largo: quanto ci sta attorno chi ci va addosso; orma: [forma, mezza lunghezza].
const Z = 0, D = 1, L = 2
export const SPECIE = {
  cervo: { punte: [0.37, 2.33, 0.80], brucaCollo: 1.0, passo: 1.1, trotta: 3.2, corre: 12.5, galoppa: 4.55, sale: 0.5, vede: 85, fugge: 42, raggio: 0.55, peso: 150, orma: [Z, 0.045], affonda: 0.17, gruppo: [4, 7], vita: 2, corsa: 'galoppo', cerca: 'bosco' },
  capriolo: { brucaCollo: 1.05, passo: 0.9, trotta: 2.4, corre: 12, galoppa: 3.09, sale: 0.4, vede: 70, fugge: 34, raggio: 0.36, peso: 24, orma: [Z, 0.026], affonda: 0.14, gruppo: [3, 5], vita: 1, corsa: 'balzi', cerca: 'bosco' },
  camoscio: { passo: 0.9, trotta: 2.6, corre: 11, galoppa: 3.32, sale: 1.0, vede: 95, fugge: 45, raggio: 0.42, peso: 35, orma: [Z, 0.032], affonda: 0.12, gruppo: [5, 8], vita: 1, corsa: 'balzi', cerca: 'su' },
  stambecco: { punte: [0.20, 1.50, 0.12], passo: 0.8, trotta: 2.2, corre: 8.5, galoppa: 3.97, sale: 1.0, vede: 60, fugge: 24, raggio: 0.5, peso: 80, orma: [Z, 0.038], affonda: 0.13, gruppo: [3, 6], vita: 2, corsa: 'galoppo', cerca: 'su' },
  lupo: { codaCorsa: .95, chiudi: -0.19, passo: 1.3, trotta: 3.0, corre: 13, galoppa: 3.42, sale: 0.2, vede: 120, fugge: 0, raggio: 0.42, peso: 38, orma: [D, 0.050], affonda: 0.10, gruppo: [5, 5], vita: 1, corsa: 'galoppo', cerca: 'bosco' },
  volpe: { codaCorsa: .72, passo: 0.9, trotta: 2.2, corre: 11, galoppa: 2.27, sale: 0, vede: 60, fugge: 22, raggio: 0.25, peso: 6, orma: [D, 0.027], affonda: 0.05, gruppo: [1, 1], vita: 1, corsa: 'galoppo', cerca: 'bosco' },
  cane: { codaCorsa: .80, passo: 1.0, trotta: 2.6, corre: 8, galoppa: 3.09, sale: 0, vede: 30, fugge: 0, raggio: 0.4, peso: 45, orma: [D, 0.045], affonda: 0.05, gruppo: [1, 1], vita: 9, corsa: 'galoppo', cerca: 'casa' },
  lepre: { orecchieSu: 0.55, siede: 0.5, passo: 0.8, trotta: 1.6, corre: 13, galoppa: 0.4, sale: 0.4, vede: 34, fugge: 13, raggio: 0.18, peso: 3, orma: [L, 0.055], affonda: 0.02, gruppo: [1, 2], vita: 1, corsa: 'lepre', cerca: 'bosco' },
  marmotta: { siede: 0.75, passo: 0.6, trotta: 1.3, corre: 4.2, galoppa: 2.18, sale: 0, vede: 60, fugge: 26, raggio: 0.22, peso: 5, orma: [D, 0.024], affonda: 0.03, gruppo: [2, 3], vita: 1, corsa: 'galoppo', cerca: 'tana' },
  mucca: { punte: [0.194, 1.565, 1.250], campana: [0, 1.0859, 1.0894], campanaPesi: [[2, 0.126], [3, 0.834], [4, 0.04]], campanaFuori: [-0.86, 0.51], tozza: 0.33, colloCorto: 0.9, distesa: 0.96, colloCorsa: 0, falcata: 0.86, piegaCarpo: 0.72, brucaCollo: 0.95, brucaTesta: 0.80, codaFreq: 1.7, passo: 1.1, trotta: 2.4, corre: 6, galoppa: 5.0, sale: 0, vede: 0, fugge: 0, raggio: 0.75, peso: 600, orma: [Z, 0.062], affonda: 0.07, gruppo: [4, 4], vita: 3, corsa: 'carica', cerca: 'casa' }, // solo nel recinto dei Krampus: src/krampus-mucche.js. campana: dove pende dalla cinghia; colloCorto: quanto la testa può venire verso il ventre quando cade; distesa: quanto restano lunghe le zampe da morta
  aquila: { battito: 1.6, ampiezza: 0.55, raggio: 0.45, peso: 4, vita: 1, gruppo: [1, 1] },
  gracchio: { battito: 3.4, ampiezza: 0.8, raggio: 0.16, peso: 0.25, vita: 1, vede: 22, fugge: 7, gruppo: [6, 9] },
}
export const TERRA = ['cervo', 'capriolo', 'camoscio', 'stambecco', 'lepre', 'volpe', 'marmotta', 'lupo', 'cane'], CIELO = ['aquila', 'gracchio']
/** Chi ha bisogno di una comparsa (src/bosco-segreto.js) la chiede qui: finché gli animali non ci sono è vuoto. */
export const PALCO = { animali: null }
