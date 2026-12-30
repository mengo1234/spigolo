// Il ghiaccio della pista si calcola solo dove c'è: dentro il suo «se» niente letture con la pendenza implicita (texture2D, fwidth, dFdx), se no Direct3D fa i conti in ogni punto della neve. Costava 5 ms.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GLSL_PENDENZE } from '../src/neve-pendenze.js'
import { GLSL_LASTRA, GLSL_LASTRA_COLORE as C } from '../src/lastra-disegno.js'
const nudo = (t) => t.replace(/\/\/.*$/gm, ''), k = C.indexOf('if(geloV>.02){'), dentro = nudo(C.slice(k)), fuori = nudo(C.slice(0, k)); assert(k > 0)
for (const [n, t] of [['il ghiaccio', dentro], ['crepe e bolle', nudo(GLSL_LASTRA)]]) for (const v of [/\btexture2D\s*\(/, /\btexture\s*\(/, /\bfwidth\s*\(/, /\bdFd[xy]\s*\(/]) assert(!v.test(t), `${n}: ${v}`)
assert(/dFdy\(giuL\)\*fil_/.test(fuori), 'le pendenze si prendono fuori')
assert(/#ifdef TONE_MAPPING\s+fil_=exp2\(uScarto\)/.test(GLSL_PENDENZE), 'uScarto c\'è solo con la curva dei toni: negli specchi la neve non si compilerebbe')
// ogni lettura semplice usa la stessa misura per il punto e per le due pendenze
let n = 0; const pari = (t, re, z) => { for (const [k, p, m, a, ma, b, mb] of nudo(t).matchAll(re)) { n++; assert(m === ma && m === mb && a === z(p) && b === z(p), k) } }
pari(C, /RUL\(vM\.(xz|zx)\/([\d.]+),dxL(\.yx)?\/([\d.]+),dyL(\.yx)?\/([\d.]+)\)/g, (p) => (p === 'zx' ? '.yx' : undefined)); assert.equal(n, 5)
const A = readFileSync(new URL('../src/aperto.js', import.meta.url), 'utf8'); pari(A, /RU[RDSB]\(vM\.(xz|zx)\/([\d.]+),gX_\.(xz|zx)\/([\d.]+),gY_\.(xz|zx)\/([\d.]+)\)/g, (p) => p); assert(n > 12, 'letture di aperto.js: ' + n)
// i rami che si devono saltare: dentro, niente pendenze implicite
for (const [nome, da, fino] of [['roccia', 'if(aspro>.075){ vec4 q1', '          vec2 largo_='], ['dossi', 'SE(posto_>0.){ vec4 r6', '// il pietrisco sotto'], ['sassi', 'if(campo>.01){', 'colSasso,roccia);'], ['sottobosco', 'if(cade_>.01){ vec4 a1', '// sotto gli alberi: aghi'], ['neve smossa', 'if(sciolta_>.01){', 'diffuseColor.rgb*=1.-pd.z']]) { const a = A.indexOf(da), b = A.indexOf(fino, a); assert(a > 0 && b > a, nome); assert(!/texture2D\s*\(|fwidth\s*\(|dFd[xy]\s*\(|\bru3\(|\bsasso\(|\bstrato\(/.test(nudo(A.slice(a, b))), nome) }
let par = 0; for (const c of nudo(C)) { par += c === '{' ? 1 : c === '}' ? -1 : 0; assert(par >= 0) } assert.equal(par, 0)
console.log('ghiaccio: calcolato solo dove c\'è,', n, 'letture controllate')
