// Proposta isolata sul capo già cucito della pista. Nessuna modifica alle divise.
import { registerHooks } from 'node:module'
import assert from 'node:assert/strict'

function riprendi(g) {
  const p=g.attributes.position
  const S=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i)
    const t=(1-S(.79,.99,y))*S(.035,.13,-z)*(1-S(.065,.19,Math.abs(x)))
    if(t) p.setY(i,y-.024*t)
  }
}

const banco=new URL('./mondo-abiti-npc-orlo.mjs',import.meta.url).href
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url!==banco) return m
  const da='const centro=osso(0,0,.90,0)'
  const testo=m.source.toString()
  const inizio='assert.equal(bordo.length,104)'
  assert(testo.includes(da) && testo.includes(inizio))
  const source=testo.replace(inizio,()=>inizio+`
  const originale={...A,position:A.position.clone()}
  if(nome==='giacca') (${riprendi.toString()})(g)
  `).replace(da,()=>da+`
    const arretrato=bordo.filter(q=>Math.abs(q.a)<.3)
    const lato=bordo.filter(q=>Math.abs(Math.abs(q.a)-1.4)<.18)
    function misura(attributi){
      const media=r=>r.reduce((somma,q)=>somma+posa(attributi,q.i-3,true).y,0)/r.length
      return 1000*(media(arretrato)-media(lato))
    }
    const prima=misura(originale), dopo=misura(A)
    console.log(nome,f,'dislivello retro - fianchi (mm)',prima.toFixed(2),dopo.toFixed(2))
    if(nome==='giacca')assert(prima-dopo>12 && dopo>0)
    else assert.equal(dopo,prima)
    `)
  return {...m,source}
}})
try { await import(banco) } finally { hook.deregister() }
