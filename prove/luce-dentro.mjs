// Le plafoniere addosso alle persone (interno): una casella per persona, zero all'inizio e a ogni persona nuova, spedita alla scheda solo quando cambia; la formula è quella di autobus-dentro.js.   node prove/luce-dentro.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const K = await import('../src/persone-corpo.js'), { tinteggia, vesti, TIPI } = await import('../src/persone-guardaroba.js'), { luceDentro } = await import('../src/luce-stoffa.js')
const T = K.comune.tinteT.value, L = T.image.width, casa = (r) => K.datiTinte[(r * L + 60) * 4]
for (const t of TIPI) for (let s = 0; s < 12; s++) { const v = vesti(t, s); for (const [p] of [...v.tinte, ...v.num]) assert.notEqual(Math.round(p), 60, `${t} ${s}: la casella 60 è già occupata`) }
K.interno(7, .5); assert.equal(casa(7), 128); assert.equal(casa(6), 0); assert.equal(casa(8), 0)
const v = T.version; K.interno(7, .5); assert.equal(T.version, v, 'spedisce le tinte anche se non cambia niente'); K.interno(7, 9); assert.equal(casa(7), 255); assert(T.version > v)
tinteggia(vesti('nonno', 3), 7); assert.equal(casa(7), 0, 'chi prende il posto di un altro resta illuminato')
const pulito = (t) => t.replace(/\s/g, '').replace(/\b0\./g, '.').replace(/(\d\.)0+\b/g, '$1'), bus = pulito(readFileSync(new URL('../src/autobus-dentro.js', import.meta.url), 'utf8')), mia = pulito(luceDentro('x'))
for (const n of ['vec3(1.,.93,.80)', '.42*clamp(.35+.65*', '.10*(1.-abs(']) assert(bus.includes(n) && mia.includes(n), 'le due luci non sono più uguali: ' + n)
console.log('tutto ok'); process.exit(0)
