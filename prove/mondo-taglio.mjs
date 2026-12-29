import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { caricaPezze, foderaGente } from '../src/tute-dettagli.js'

const hook = registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx)
    if (url.endsWith('/persone-corpo.js')) m.source += '\nexport { B, VICINI }'
    if (url.endsWith('/corpi-pista.js')) m.source += '\nexport { cavallo }'
    return m
  },
})
await import('./figurante-pista.mjs')

const { cuciCapo } = await import('../src/sartoria.js')
const { cavallo } = await import('../src/corpi-pista.js')
const { vesti } = await import('../src/persone-guardaroba.js')
const { B, VICINI, POSTO, caricaCorpi, cuci } = await import('../src/persone-corpo.js')
hook.deregister()
const d = await caricaCorpi()
const taglio = cuciCapo(B, d.pezzi.calzoni, 'calzoni', d.scala)
let r
do { r = taglio.next() } while (!r.done)
const base = r.value
const rete = globalThis.fetch
let pezze
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  pezze = await caricaPezze('/gente/')
} finally { globalThis.fetch = rete }
assert.equal(pezze.calzoni.base, base.n)
VICINI.calzoni = foderaGente(base, pezze.calzoni)
const spec = vesti('sciatrice', 6)
const capi = [{ n: 'calzoni', posto: POSTO.gambe, disegno: 0, stringi: [.82,.87,-.026], cima: .95 }]
const g = cuci([{ ...spec, riga: 0, capi }], 0)
cavallo(g)
const { position: A } = g.attributes
assert.equal(A.count, base.n + pezze.calzoni.n)
const riposo = Array.from({length: A.count}, (_, i) => new Vector3().fromBufferAttribute(A, i))
// Sezioni orizzontali sul pantalone della sciatrice in posa di riposo.
// Interseca i triangoli della tela, escludendo inserti e cerniere.
const sezioni=[]
for(let mm=210;mm<=800;mm+=10){
  const y=mm/1000, punti=[]
  for(let k=0;k<base.m;k++){
    const i=g.index.array[k],j=g.index.array[k%3===2?k-2:k+1]
    const a=riposo[i],b=riposo[j]
    if((a.y>y)===(b.y>y)) continue
    const p=a.clone().lerp(b,(y-a.y)/(b.y-a.y))
    if(p.x>0) punti.push(p)
  }
  assert(punti.length>=6)
  const x=punti.map(p=>p.x*1000),z=punti.map(p=>p.z*1000)
  const interno=Math.min(...x), esterno=Math.max(...x), retro=Math.min(...z), fronte=Math.max(...z)
  sezioni.push({mm,interno,esterno,retro,fronte,larghezza:esterno-interno,spessore:fronte-retro})
}
for(const s of sezioni) if(s.mm%30===0) console.log(...Object.values(s).map(x=>+x.toFixed(1)))


// Il rinforzo anteriore e l'orlo devono conservare la propria sede.
// Controlla la continuità del fianco senza imporre un cilindro alla gamba.
const sezione = mm => sezioni.find(s=>s.mm===mm)
const tra = (v, min, max) => assert(v>=min && v<=max, [v,min,max].join(' '))
tra(sezione(210).larghezza,199,201)
tra(sezione(540).fronte,107,108)
tra(sezione(540).larghezza-sezione(450).larghezza,5,14)
tra(sezione(360).larghezza-sezione(450).larghezza,1,7)
tra(sezione(450).retro-sezione(600).retro,11,20)
for (const s of sezioni.filter(s=>s.mm>=480 && s.mm<=630)) {
  const precedente=sezione(s.mm-10)
  assert(s.esterno>=precedente.esterno-1.6, 'Rientro sul fianco a '+s.mm)
  assert(s.interno>=18, 'Spazio interno insufficiente a '+s.mm)
}
g.dispose()
