import assert from 'node:assert/strict'
import { EffettiNeve } from '../src/effetti-neve.js'
import { tonfo } from '../src/atterraggio.js'
const chiamate = []
const fx = Object.create(EffettiNeve.prototype)
fx.s = {c:{currentTime:0}}
fx.buffer = fx.salto = true
fx.emetti = (...a) => { chiamate.push(a); return true }
function ascolta(fn) {
  chiamate.length = 0
  fx.s.c.currentTime += 3
  fn()
  return chiamate.map(a=>a[0])
}
const prova = (neve,tavola=false) => ascolta(()=>fx.atterra(1,tonfo({caduta:7,...neve}),tavola))
assert.deepEqual(prova({fresca:1}),[1])
assert.deepEqual(prova({fresca:.55}),[1,2,2])
assert.deepEqual(prova({}),[2,2])
assert.deepEqual(prova({},true),[2])
assert.deepEqual(prova({gelo:1}),[2,2,4,2])
assert.deepEqual(ascolta(()=>{fx.stacco({fresca:1});fx.stacco({})}),[1,0])
assert.deepEqual(ascolta(()=>fx.dolore(.2)),[])
assert.deepEqual(ascolta(()=>{fx.dolore(.7);fx.dolore(1)}),[4])
assert.deepEqual(ascolta(()=>fx.caduta({fresca:.8})),[3,1])
assert.deepEqual(ascolta(()=>{fx.pugno(.75);fx.pugno(1)}),[0,1])
console.log('OK · superfici, sci e tavola, stacco, caduta, dolore, pugni')
