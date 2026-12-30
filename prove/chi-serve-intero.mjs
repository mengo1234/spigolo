// Chi serve compare tutto insieme: corpo, vestito e mani, in qualunque ordine siano pronti i loro programmi. E non resta mai fermo ad aspettare. Solo Node: node prove/chi-serve-intero.mjs
import { Guardia } from '../src/guardia.js'
let male = 0; const dice = (si, che) => { if (!si) { male++; console.log('NO', che) } }
for (let giro = 0; giro < 8; giro++) for (const lontano of [false, true]) {
  const nomi = ['corpo', 'vestito', 'mano', 'brocca'] /* corpo: la maglia vicina o quella semplice di chi è lontano, che aspettano allo stesso modo */, pronti = new Set(nomi.filter((_, i) => giro >> i & 1)), chiesti = new Set(), O = Object.fromEntries(nomi.map((n) => [n, { n, visible: true, material: n, userData: {}, parent: { visible: true } }]))
  const G = Object.assign(Object.create(Guardia.prototype), { solito: () => false, vede: (m) => { chiesti.add(m); return pronti.has(m) } }), corpi = () => [O.corpo]
  O.corpo.userData.veste = O.vestito; O.vestito.userData.corpi = O.mano.userData.corpi = O.brocca.userData.corpi = corpi; O.vestito.userData.mani = () => [O.mano]; O.mano.parent.visible = !lontano
  const si = (n) => G.insieme(O[n].userData, O[n], null, null) && pronti.has(n), quadro = () => nomi.filter((n) => (n !== 'mano' || !lontano) && si(n))
  for (let k = 0; k < 6; k++) { const q = quadro(), c = q.includes('corpo'), v = q.includes('vestito'), m = q.includes('mano'); dice(c === v, `${giro}: corpo ${c}, vestito ${v}`); dice(!m || c, `${giro}: mani da sole`); if (!lontano) dice(!c || m, `${giro}: maniche senza mani`); dice(!q.includes('brocca') || c, `${giro}: brocca da sola`); for (const n of chiesti) if (!pronti.has(n)) { pronti.add(n); break } }
  dice(quadro().includes('corpo'), `${giro}: non compare mai`); dice(pronti.has('mano'), `${giro}: le mani non si preparano ${lontano ? 'da lontano' : ''}`)
}
console.log(male ? `${male} errori` : 'chi serve compare sempre intero'); process.exit(male ? 1 : 0)
