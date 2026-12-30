// Le teste vere restano a chi le ha anche quando nello stesso quadro si aggiorna la gente dentro il rifugio. node prove/visi-una-volta.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const { Persone } = await import('../src/persone.js'), testo = await readFile('src/stubn-viva.js', 'utf8')
assert(/class GenteStanza extends Persone/.test(testo) && /this\.vera = P/.test(testo), 'la gente della stanza non si riconosce più da «vera»')
const src = Persone.prototype.passo.toString(); assert(/if \(!this\.vera\) passoVisi\(/.test(src), 'passoVisi si chiama anche per la gente della stanza')
assert.equal((src.match(/passoVisi\(/g) ?? []).length, 1); console.log('una volta per quadro'); process.exit(0)
