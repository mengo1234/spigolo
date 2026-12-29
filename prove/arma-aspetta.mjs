// Un'arma appena presa non si vede a pezzi: finché la scheda grafica non sa disegnarla resta nello zaino e le mani non ricaricano il vuoto. node prove/arma-aspetta.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const s = readFileSync('src/armi.js', 'utf8'), riga = s.split('\n').find((r) => r.includes('const nuova ='))
const nuova = (arma, si, dt) => new Function('disegnabile', 'dt', riga.replace(/\/\/ .*$/, '') + '\nreturn nuova').call(arma, () => si, dt)
const arma = (pezzi = {}) => ({ cambio: { t: .1 }, gruppo: { userData: { pezzi } } })
assert(nuova(arma(), false, .016)); assert(!nuova(arma(), true, .016)); assert(nuova(arma(null), true, .016))
{ const a = arma(); let t = 0; while (nuova(a, false, .1)) assert((t += .1) < 6); assert(t > 4) } // se qualcosa va storto non si resta senz'arma
{ const a = arma(); a.cambio.t = .3; assert(!nuova(a, false, .016)) } // già in mano: non sparisce
assert(!nuova({ cambio: null, gruppo: {} }, false, .016)); assert(/!this\.bloccate && !nuova/.test(s)); assert(/this\.cambio && !nuova\)/.test(s))
console.log('Arma appena presa: compare intera o aspetta · tutto giusto')
