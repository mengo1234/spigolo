// Le code agli impianti, senza schermo: due ore per ogni linea vera, contando chi aspetta dietro il cancelletto e quante seggiole arrivano occupate.
// node prove/code-impianti.mjs · SRC=cartella di un'altra versione, per il confronto (allora si misura e basta)
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'
import { Group } from 'three'
registerHooks({ load(url, contesto, poi) {
  const file = poi(url, contesto)
  if (url.endsWith('/folla.js')) return { ...file, source: file.source.toString().replace('banca ??= atlante().then', 'banca ??= Promise.resolve().then') }
  if (url.endsWith('/tavola-scena.js')) return { ...file, source: 'export const inTavolaAPiedi = null, siedi = null' }
  if (url.endsWith('/sciatore.js')) return { ...file, source: 'export const BRACCIA = null, posaIdeale = null' }
  return file
} })
const SRC = process.env.SRC ? pathToFileURL(process.env.SRC + '/') : new URL('../src/', import.meta.url), usa = (n) => import(new URL(n, SRC)), prima = !!process.env.SRC
const { Figuranti } = await usa('figuranti.js'), { folla } = await usa('folla.js'), { imbarca } = await usa('salita.js'), C = prima ? null : await usa('chi-sale.js')
const F = await folla(), L = 900, CANCELLO = { Blosegg: 8.9 }
const linea = (nome, posti, da, a, rifugio, cabina = false) => ({ nome, posti, tipo: cabina ? 'cabinovia' : 'seggiovia', L, puntaRifugio: rifugio, punto: (s) => [0, s], giro: () => 0, suolo: () => 0, quota: () => 3.62, valle0: [0, 0], monte0: [0, L], nastro: { y: 0, zN: 7.4 }, piloni: [{ s: 300 }], corsa: { T: 720, n: 80, ogni: 9, v: 5, da, a, quando: (d) => d / (cabina ? 0.9 : 1.2), passo: () => 1.2 } })
const LINEE = [['Racines-Giovo', 8, -6.4, L + 6.4, true, true], ['Wasserfalleralm', 4, 0.6, L + 2.6, true], ['Saxner', 6, -2.2, L + 2.2, false], ['Malga Calice', 4, 0.6, L + 2.6, true], ['Rinneralm', 6, -2.2, L + 2.2, true], ['Enzian', 8, -2.6, L + 2.6, true], ['Blosegg', 2, 3.4, L - 3.4, true]]
let tutto = 0, corte = 0, lunghe = 0, peggio = 0, dura = 0, piu = 0
for (const [nome, posti, da, a, rif, cab] of LINEE) {
  const imp = linea(nome, posti, da, a, rif, cab), K = imp.corsa, fig = new Figuranti(imp, new Group(), F); await fig.pronti
  const persone = () => { // [di lato, quanto è lontano] di chi sta dietro il cancelletto
    if (cab) return fig.piedi.filter((o) => o.visible && -o.position.z > 7).map((o) => [-o.position.x, -o.position.z])
    const g = fig.gente[0], out = []; if (!g?.visible) return out
    for (let k = 0; k < g.count; k++) { const e = g.instanceMatrix.array, z = -e[k * 16 + 14], x = -e[k * 16 + 12]; if (z < (CANCELLO[nome] ?? 9.9) - 0.6) continue; for (let n = 0; n < fig.posti.length; n++) { const A = fig.scarti[n >> 1].array, i = k * 4 + (n & 1) * 2; if (A[i + 1] < 500) out.push([x - fig.centri[n] - A[i], z + A[i + 1]]) } } return out
  }
  let N = 0, somma = 0, max = 0, poche = 0, serie = 0, lunga = 0, vuote = 0, veicoli = 0, varco = 99
  for (let t = 700; t < 700 + 7200; t += 1) {
    fig.muovi(0, -60, t, t); const q = persone().length; N++; somma += q; max = Math.max(max, q); if (q <= 4) { poche++; serie = 0 } else { serie++; lunga = Math.max(lunga, serie) }
    if (t % 60 < 1) { // qualcuno arriva sciando nella corsia e la gente gli lascia posto
      for (let z = 26; z > 13; z -= 0.7) { fig.muovi(2.5 * 1 + 0, -z, t, t); for (const [x, v] of persone()) if (Math.abs(v - z) < 1.2) varco = Math.min(varco, Math.abs(x + 2.5)) }
      if (C) for (let i = 0; i < K.n; i++) { veicoli++; if (!C.equipaggio(imp, C.numero(K, i, t))) vuote++ }
    }
  }
  const S = imbarca(imp), partenza = 13 / 5 + S.attesa // dal cancelletto (13 m, a 5 m/s) alla seggiola
  tutto += N; corte += poche; lunghe += N - poche; peggio = Math.max(peggio, max); dura = Math.max(dura, lunga); piu++
  console.log(nome.padEnd(16), 'in fila', (somma / N).toFixed(1), '· al massimo', max, '· 0–4 persone', Math.round(100 * poche / N) + '%', '· fila lunga più lunga', lunga + ' s', '· varco', varco === 99 ? 'libero' : varco.toFixed(1) + ' m', veicoli ? '· veicoli liberi ' + Math.round(100 * vuote / veicoli) + '%' : '', '· dal cancelletto alla partenza', partenza.toFixed(2) + ' s')
  if (!prima) {
    assert.ok(poche / N > 0.9, nome + ': le code devono essere quasi sempre corte'); assert.ok(lunga <= 75, nome + ': la fila deve smaltirsi in fretta'); assert.ok(vuote / veicoli > 0.6, nome + ': i veicoli in arrivo devono essere per lo più liberi')
    for (const k of [-2, -1, 0, 1, 2]) assert.equal(C.equipaggio(imp, k), 0, 'qui siede chi gioca'); assert.equal(S.attesa, 0.15); assert.ok(varco > 0.85, nome + ': chi gioca deve avere il passaggio libero ' + varco)
  }
}
console.log('in tutto: 0–4 persone', Math.round(100 * corte / tutto) + '% del tempo · fila più lunga', peggio, 'persone, per', dura, 's')
