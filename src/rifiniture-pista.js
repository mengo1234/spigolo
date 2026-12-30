// Chi porta che cosa: le rifiniture cucite (strumenti/tute-rifiniture.mjs) sono gruppi separati e ogni sciatore di pista ha i suoi.
// Così due giacche dello stesso taglio non sono la stessa giacca ricolorata: una ha i tasconi da parka e la pattina con gli automatici,
// un'altra le lampo a vista e i cordini. I gruppi stanno nella stessa maglia del vestito: nessuna chiamata in più. Oltre il primo livello non ci sono.
const BUSTO = ['orlo', 'pattina', 'petto', 'tasconi', 'skipass', 'cordini', 'filetto', 'tessera'], GAMBE = ['orlo', 'sfiato', 'tagliata', 'filetto', 'automatici']
/** L'ordine è quello dei numeri nel file: in coda se ne aggiungono, non si cambiano. */
export const GRUPPI = [...BUSTO.map((g) => 'giacca-' + g), ...BUSTO.map((g) => 'piumino-' + g), ...GAMBE.map((g) => 'calzoni-' + g)]
/** Di che cosa è fatto un pezzo: la corsia da 200 mm nella seconda coordinata, letta da tute-tessuto.js. */
export const CORSIA = { tasca: 1, patta: 2, pattina: 3, filetto: 4, pass: 4.5, corda: 5, metallo: 6, plastica: 7, tessera: 8, orlo: 9, nastro: 9.5 }

const dado = (i, k) => { const x = Math.sin(i * 91.17 + k * 47.31 + 5.3) * 43758.5453; return x - Math.floor(x) }
/** I gruppi della persona i. piuma: porta il piumino; zaino: gli spallacci coprono petto e cordini, la fascia copre l'orlo. */
export function scegliRifiniture(i, { piuma, zaino, bimbo, tavola } = {}) {
  const busto = ['orlo'], gambe = ['orlo'], p = (k, q) => dado(i, k) < q
  // tre generi di giacca: parka coi tasconi, guscio con le lampo a vista, softshell liscia col filetto
  const genere = piuma ? (p(1, .4) ? 0 : 1) : Math.floor(dado(i, 1) * 3)
  if (genere === 0) { if (!zaino) busto.push('tasconi'); if (p(2, .75)) busto.push('pattina') }
  if (genere === 1) { if (!zaino) busto.push('petto'); if (p(3, .5)) busto.push('skipass') }
  if (genere === 2) { if (!zaino) busto.push('filetto'); busto.push('skipass') }
  if (!zaino && p(4, .45)) busto.push('cordini')
  if (genere !== 0 && !zaino && p(5, .45)) busto.push('tessera')
  // chi va in tavola porta calzoni larghi con tasche e automatici; chi scia più spesso lampo e filetto
  if (p(6, tavola ? .75 : .4)) gambe.push('automatici')
  gambe.push(p(7, tavola ? .3 : .55) ? 'filetto' : 'sfiato')
  if (!bimbo && p(8, .5)) gambe.push('tagliata')
  return { busto: busto.map((g) => (piuma ? 'piumino-' : 'giacca-') + g), gambe: gambe.map((g) => 'calzoni-' + g) }
}
