// PORTA=5420 CHROME=… node prove/scale-rifugi-studio.mjs prove/uscite/scale-dopo [kalcher saxner …]
// Le due versioni del server usano lo stesso copione. Il piano di neve si trova
// alla quota DEM + preparazione pista misurata sull'asse del sentiero.
export const scale = {
  kalcher: ['Kalcheralm', [2.83,1.36,15.75], [.21,.66,12.92], 42, .00],
  dettaglio: ['Kalcheralm', [-.45,.84,14.18], [-1.4,.48,13.07], 43, .00],
  saxner: ['Saxnerhütte', [.43,1.54,16.54], [2.92,.69,13.51], 43, .006],
  wald: ['Waldhütte', [10.87,1.54,12.65], [8.52,.62,9.79], 40, .1],
  midls: ['Midls Kostn', [2.15,2.32,12.36], [3.43,1.02,13.96], 48, 1.11, 14.28],
  wasser: ['Wasserfaller Alm', [4.57,1.47,19.71], [3.08,.7,16.96], 44, .36],
  jaufen: ['Jaufenalm', [2.03,1.49,14.75], [1,.62,12.07], 43, .26],
  enzian: ['Enzianhütte', [-2.7,1.65,13.53], [0,.68,10.96], 41, .15],
  summit: ['Bergrestaurant Rinneralm', [-4.25,1.73,22.58], [-1.17,.73,18.16], 49, .10],
  fleckner: ['Flecknerhütte', [2.41,1.29,15.35], [-.11,.7,12.37], 43, .19],
  stubn: ["Ratschingser Stub'n", [-3.88,1.52,12.17], [-2.06,.65,9.73], 43, .41]
}
const { riprendi } = await import('./rifugi-studio.mjs')
await riprendi(scale)
