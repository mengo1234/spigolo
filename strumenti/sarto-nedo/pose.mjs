// Le pose del sarto, le stesse per la simulazione (scena.mjs) e per lo studio (prove/tessuto-studio.html).
// Dove poggia il bacino da seduti in cabina: SEDE_CABINA di src/salita.js
const SEDUTO = { y: .61, z: .325, appesi: false }
const B = (o, s) => ({ sopraS: [-o[0], o[1], o[2]], sottoS: [-s[0], s[1], s[2]], sopraD: o, sottoD: s })
export const pose = (posaIdeale) => ({
  inpiedi: { ...posaIdeale(0), rotta: 0, scalzo: 1, piega: 10, bustoAvanti: 4, braccia: B([.20, -.97, .04], [.06, -.95, .28]) },
  curva: { ...posaIdeale(0), rotta: 0, piega: 96, bustoAvanti: 54, braccia: B([.34, -.52, .78], [-.10, .10, .98]) },
  seduto: { ...posaIdeale(0), rotta: 0, scalzo: 1, piega: 98, bustoAvanti: 4, sede: { w: 1, ...SEDUTO }, braccia: B([.20, -.80, .55], [-.12, -.18, .97]) },
})
