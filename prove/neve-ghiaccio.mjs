// Il ghiaccio della pista si calcola solo dove c'è: dentro il suo «se» niente letture con la pendenza implicita (texture2D, fwidth, dFdx), se no Direct3D fa i conti in ogni punto della neve. Costava 5 ms.
import assert from 'node:assert/strict'
import { GLSL_LASTRA, GLSL_LASTRA_COLORE as C } from '../src/lastra-disegno.js'
const nudo = (t) => t.replace(/\/\/.*$/gm, ''), k = C.indexOf('if(geloV>.02){'), dentro = nudo(C.slice(k)), fuori = nudo(C.slice(0, k)); assert(k > 0)
for (const [n, t] of [['il ghiaccio', dentro], ['crepe e bolle', nudo(GLSL_LASTRA)]]) for (const v of [/\btexture2D\s*\(/, /\btexture\s*\(/, /\bfwidth\s*\(/, /\bdFd[xy]\s*\(/]) assert(!v.test(t), `${n}: ${v}`)
assert(/dFdx\(vM\.xz\)/.test(fuori) && /dFdy\(giuL\)/.test(fuori), 'le pendenze si prendono fuori')
assert(/#ifdef TONE_MAPPING\s+float filL=exp2\(uScarto\)/.test(fuori), 'uScarto c\'è solo con la curva dei toni: negli specchi la neve non si compilerebbe')
// ogni lettura semplice usa la stessa misura per il punto e per le due pendenze
let n = 0; for (const [t, p, m, a, ma, b, mb] of dentro.matchAll(/RUL\(vM\.(xz|zx)\/([\d.]+),dxL(\.yx)?\/([\d.]+),dyL(\.yx)?\/([\d.]+)\)/g)) { n++; assert(m === ma && m === mb && !!a === (p === 'zx') && !!b === (p === 'zx'), t) } assert.equal(n, 5)
let par = 0; for (const c of nudo(C)) { par += c === '{' ? 1 : c === '}' ? -1 : 0; assert(par >= 0) } assert.equal(par, 0)
console.log('ghiaccio: calcolato solo dove c\'è,', n, 'letture controllate')
