// node prove/tagli-vestiti.mjs
// I tagli disegnati dei vestiti: quanti modelli si incontrano, che stiano nelle caselle giuste e che la gente resti la stessa di prima.
import assert from 'node:assert/strict'
import { vestito } from '../src/folla.js'
import { coloriPista } from '../src/giacche-pista.js'
import { accentoCalzoni, TAGLI_CALZONI } from '../src/calzoni-pista.js'
import { CAPO } from '../src/capi-gente.js'
import { vesti } from '../src/persone-guardaroba.js'
import { POSTO, materiale } from '../src/persone-corpo.js'
const giacche = new Set(), calzoni = new Set()
for (let i = 0; i < 400; i++) {
  const P = vestito(i), s = { num: [[POSTO.viso + 4, 0, 0, 0, 0]], tinte: [] }; coloriPista(s, P, POSTO)
  const g = Math.round(s.num[0][4] * 255) - 1, c = s.num.find(([p]) => p === POSTO.gambe + 4); assert(g >= 0 && g < 14); giacche.add(g)
  const t = Math.round(c[4] * 255) - 1; assert(t >= 0 && t < TAGLI_CALZONI); calzoni.add(t); assert.match(accentoCalzoni(P), /^#[0-9a-f]{6}$/i)
  const d = { num: [[POSTO.viso + 4, 0, 0, 0, 0]], tinte: [] }; coloriPista(d, { ...P, divisa: () => null }, POSTO); assert.equal(d.num.length, 1); assert.equal(d.num[0][4], 0) // le divise non cambiano taglio
}
assert.equal(giacche.size, 14); assert.equal(calzoni.size, TAGLI_CALZONI)
const capo = (tipo, seme) => { const s = vesti(tipo, seme), n = s.num.findLast(([p]) => p === POSTO.sopra + 4); return Math.round(n[4] * 255) }
const camerieri = new Set(Array.from({ length: 30 }, (_, k) => capo('cameriere', k))); assert.deepEqual([...camerieri].sort(), [CAPO.camicia, CAPO.gilet])
assert.equal(capo('dj', 2), CAPO.felpa); assert.equal(capo('montanaro', 4), CAPO.camicia); assert.equal(capo('sciatore', 4), CAPO.niente)
assert.deepEqual(vesti('cameriere', 5), vesti('cameriere', 5)) // stesso seme, stessa persona
// ogni funzione dello shader è dichiarata prima di chi la chiama
const s = { uniforms: {}, vertexShader: '#include <common>\n#include <beginnormal_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <map_fragment>' }
materiale().m.onBeforeCompile(s, null); const F = s.fragmentShader
for (const f of ['calzoniNeve(', 'taglioCalzone(', 'stampaNeve(', 'camiciaGente(', 'cuoioGente(', 'mimeticaGente(', 'divisaGente(']) { const a = F.indexOf(f); assert(a > 0 && F.indexOf(f, a + 1) > a, f) }
assert(s.vertexShader.includes('accoscia(oA, oB, oC'))
console.log(giacche.size, 'giacche,', calzoni.size, 'tagli di calzoni, camicie, gilet, felpa e divise: verde')
