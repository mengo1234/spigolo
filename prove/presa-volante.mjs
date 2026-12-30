// Le mani di chi guida stanno davvero su volante e manopole: per ogni mezzo, dritto e girato, quanto manca fra dita e corona, quanto si piega il polso, quanto è teso il gomito.
//   node prove/presa-volante.mjs     (le misure le fa strumenti/anteprima-guida.mjs sul corpo vero; più d'uno alla volta, metà dei processori restano liberi)
import { execFile } from 'node:child_process'
import assert from 'node:assert/strict'
import { availableParallelism } from 'node:os'
const giri = ['compatta', 'berlina', 'familiare', 'suv', 'furgoncino', 'pickup', 'fuoristrada', 'gatto', 'slitta:sportiva'].flatMap((m) => (m === 'gatto' ? [0, 1, -1] : /compatta|familiare|slitta/.test(m) ? [0, 0.35, -0.35] : [0]).map((g) => [m, g]))
let n = 0; const male = [], stretto = [], va = (nome, si) => { n++; if (!si) male.push(nome) }
const uno = ([m, g]) => new Promise((ok, no) => execFile(process.execPath, ['strumenti/anteprima-guida.mjs', '-', m, String(g)], { timeout: 60000 }, (e, testo) => {
  if (e) return no(e); const righe = testo.split('\n').filter((r) => /mm dalla corona/.test(r)); va(`${m} ${g}: due mani`, righe.length === 2)
  for (const r of righe) {
    const [, p, d1, d2, d3, d4, palmo] = r.match(/pollice (\S+) (\S+) (\S+) (\S+) (\S+) palmo (\S+)/).map(Number), polso = +r.match(/tutto (\d+)°/)[1], gomito = +r.match(/gomito (\d+)°/)[1], [, dentro, tutti] = r.match(/dentro (\d+) \/ (\d+)/).map(Number), chi = `${m} ${g} ${r.slice(0, 8).trim()}`
    va(`${chi}: palmo appoggiato (${palmo} mm)`, palmo > -2.5 && palmo < 4); va(`${chi}: pollice e tre dita stringono`, [p, d1, d2, d3, d4].filter((x) => x < 3).length >= 4); va(`${chi}: niente attraversa la corona`, Math.min(p, d1, d2, d3, d4, palmo) > -8 && dentro / tutti < 0.03)
    const lam = r.match(/lamiera (\S+) gomito esatto (\S+)/); if (lam && lam[1] !== 'undefined' && /^sin/.test(r)) { const agio = +lam[1] - +lam[2] - 0.07; stretto.push(`${m} ${g}: ${(agio * 100).toFixed(1)} cm`); va(`${chi}: il gomito resta dentro la portiera (${(agio * 100).toFixed(1)} cm)`, agio > 0) }
    va(`${chi}: polso naturale (${polso}°)`, polso <= 40); va(`${chi}: gomito piegato (${gomito}°)`, gomito > 75 && gomito < 155)
  }
  console.log(m.padEnd(16), String(g).padStart(5), righe.map((r) => r.replace(/ · punti dentro.*polso: /, ' · polso ').replace(/, alto.*/, '').replace('mm dalla corona: ', '')).join('\n' + ' '.repeat(23))); ok()
}))
const coda = [...giri]; await Promise.all(Array.from({ length: Math.max(2, Math.min(8, availableParallelism() >> 1)) }, async () => { while (coda.length) await uno(coda.shift()) }))
console.log('gomito e portiera:', stretto.sort().join(', ')); assert.deepEqual(male, []); console.log(`presa: ${n} controlli passati`)
