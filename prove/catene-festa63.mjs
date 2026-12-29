// node prove/catene-festa63.mjs · il profilo dei tempi è separato, FESTA63=1 node prove/cpu-festa.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { caricaCorpi, ORDINE, datiOssa, RIGA, comune } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI, MOTO_FESTA } from '../src/movimenti.js'
import { Caduta } from '../src/cadere.js'
import { rialzati } from '../src/rialzarsi.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

// Sul secondo corpo, cancella le coordinate precedenti prima della cinematica.
// Una sola lettura di un giunto non ancora aggiornato farà divergere i due risultati.
class Conta extends Posa {
  avanti(da = 0, ordine = ORDINE) {
    if (this.visite === 0 && ordine !== ORDINE) { this.P.fill(NaN); this.R.fill(NaN) }
    this.visite += ordine.length - da
    return super.avanti(da, ordine)
  }
}
let compatti = 0, integrali = 0, visite = 0
const confronta = (a,b,nota) => {
  assert(a.every(Number.isFinite), nota)
  assert.equal(Buffer.compare(Buffer.from(a.buffer,a.byteOffset,a.byteLength), Buffer.from(b.buffer,b.byteOffset,b.byteLength)), 0, nota)
}
for (const [seme,tipo] of [[11,'sciatrice'],[1,'montanaro'],[26,'nonno'],[8,'piumino']]) {
  const d = vesti(tipo,seme), crea = () => new Corpo(new Conta(d.forma, d.scala), seme, .82)
  const coppia = [crea(),crea()]
  let t = 0
  for (const azione of ['balla','brinda','siede','beve','parla','vassoio','dj','selfie','sta','giu','rialza','balla']) {
    const m = coppia.map(() => ({ bicchiere: seme % 2, punto:{x:0,y:1.55,z:.5}, fa:'mangia', tiene:true, ang:1 }))
    for (let j = 0; j < 140; j++) {
      const dt = [1/60,1/30,1/24,.073,.018][j%5]
      comune.ora.value = t += dt
      for (const [i,c] of coppia.entries()) {
        MOTO_FESTA.prima63 = i === 0
        if (azione === 'giu') {
          if (!j) { c.fermi = true; c.cade = new Caduta(c,{vx:1.15,vz:-1.6}) }
          c.cade.avanti(c,dt,()=>0)
          m[i].verso = c.cade.prono ? 1 : -1
        }
        if (azione === 'rialza' && !j) {
          const fine = c.cade.finita(c)
          c.cade = null; c.fermi = false
          rialzati(c,fine)
        }
        c.vz = azione === 'vassoio' ? .95 : 0
        c.z += c.vz * dt
        m[i].b = t * 2.25; m[i].fase = j / 139
        AZIONI[azione === 'rialza' ? 'sta' : azione](c,t,m[i])
        c.posa.visite = 0
        const intero = c.cade || c.leva
        c.quadro(dt,i)
        if (!i || intero) { assert(c.posa.visite >= 2*ORDINE.length); if (i) integrali++ }
        else { assert(c.posa.visite <= ORDINE.length+4); visite += c.posa.visite; compatti++ }
      }
      const nota = tipo+' '+azione+' '+j
      for (const k of ['q','P','R','sposta']) confronta(coppia[0].posa[k],coppia[1].posa[k],nota+' '+k)
      confronta(datiOssa.subarray(0,RIGA),datiOssa.subarray(RIGA,2*RIGA),nota+' texture')
    }
  }
}
assert(compatti > 0 && integrali > 0)
console.log({ compatti, integrali, prima: ORDINE.length*2, dopo:visite/compatti })
