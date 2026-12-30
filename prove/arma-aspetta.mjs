// Un'arma appena presa non si vede a pezzi: finché la scheda grafica non sa disegnarla resta nello zaino e le mani non ricaricano il vuoto. node prove/arma-aspetta.mjs
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
const s = readFileSync('src/armi.js', 'utf8'), riga = s.split('\n').find((r) => r.includes('const nuova ='))
const nuova = (arma, si, dt) => new Function('disegnabile', 'dt', riga.replace(/\/\/ .*$/, '') + '\nreturn nuova').call(arma, () => si, dt)
const arma = (pezzi = {}) => ({ cambio: { t: .1 }, gruppo: { userData: { pezzi } } })
assert(nuova(arma(), false, .016)); assert(!nuova(arma(), true, .016)); assert(nuova(arma(null), true, .016))
{ const a = arma(); let t = 0; while (nuova(a, false, .1)) assert((t += .1) < 6); assert(t > 4) } // se qualcosa va storto non si resta senz'arma
{ const a = arma(); a.cambio.t = .5; a.cambio.vista = true; assert(!nuova(a, false, .016)) } // già in mano: non sparisce
assert(!nuova({ cambio: null, gruppo: {} }, false, .016)); assert(/!this\.bloccate && !nuova/.test(s)); assert(/this\.cambio && !nuova\)/.test(s))
{ // i materiali preparati prima sono proprio quelli dei file
  const lista = readFileSync('src/armi-modelli.js', 'utf8').match(/DELLE_ARMI = '([^']+)'/)[1].split(' ')
  for (const f of readdirSync('public/armi').filter((f) => /^(pistola|caccia|doppietta|biathlon|neve|pompa|mitraglietta|lanciavernice)\.json$/.test(f))) for (const p of JSON.parse(readFileSync('public/armi/' + f, 'utf8')).parti) assert(lista.includes(p.m), f + ': manca ' + p.m) }
console.log('Arma appena presa: compare intera o aspetta · tutto giusto')
