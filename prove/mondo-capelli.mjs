// node prove/mondo-capelli.mjs · maglia quantizzata che entra in cuci().
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as K from '../src/persone-corpo.js'
import {vesti} from '../src/persone-guardaroba.js'
import {Posa} from '../src/persone-ossa.js'
import {taglio,SCALA,PASSO,CRANI,raggio} from '../src/capelli.js'
const mm=1000*SCALA
for(const liv of [1,2,3]){
  const J=[0,15,8,5][liv], sopra=[0,6,4,3][liv], sotto=[0,5,3,2][liv], K=sopra+sotto+1
  let spazio=Infinity, salto=0, ritorno=Infinity, cuciture=0
  for(const cranio of ['tu','maestro'])for(let seme=0;seme<6;seme++){
    const g=taglio('caschetto',liv,cranio,seme)
    const punto=(l,j,k,b=0)=>{
      const h=((l*J+j)*K*2+2*k+b)*PASSO/2
      return Array.from(g.i16.subarray(h,h+3),x=>x*mm)
    }
    const r=([x,,z])=>Math.hypot(x,z+12)
    for(let k=0;k<K;k++){
      assert.deepEqual(punto(0,J-1,k,1),punto(1,J-1,k,1),'Nuca aperta')
      for(let l=0;l<2;l++)for(let j=1;j<J;j++){
        assert.deepEqual(punto(l,j-1,k,1),punto(l,j,k),'Colonne separate')
        cuciture++
      }
    }
    for(let l=0;l<2;l++)for(let j=0;j<=J;j++){
      const p=Array.from({length:sotto+1},(_,k)=>punto(l,Math.min(j,J-1),sopra+k,+(j===J)))
      for(let k=1;k<=sotto;k++){
        assert(p[k][1]<p[k-1][1]-1,'Ordine delle sezioni')
        const [x,y,z]=p[k], v=[x,y-1703,z-12], h=Math.hypot(...v)
        spazio=Math.min(spazio,h-1000*raggio(v.map(a=>a/h),CRANI[cranio]))
        assert(r(p[k])>78 && r(p[k])<120,'Ingombro')
      }
      if(j/J>=.8){ // il caschetto corto (seme 2 e 5) finisce sopra la nuca: le sue punte seguono la testa
        salto=Math.max(salto,Math.abs(r(p[1])-r(p[0])))
        if(seme%3!==2) ritorno=Math.min(ritorno,Math.max(...p.slice(1,-1).map(r))-r(p.at(-1)))
      }
    }
  }
  console.log({liv,cuciture,spazioMm:spazio,saltoMm:salto,ritornoMm:ritorno})
  assert(spazio>4,'Telo nel cranio di riferimento')
  assert(salto<[0,9,13,16][liv],'Spigolo alla nuca')
  assert(ritorno>4,'Punte dritte o rivolte verso la schiena')
}

// Le due persone del confronto Mac, con la stessa posa e il guardaroba.
const rete=globalThis.fetch
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.caricaCorpi()
} finally {globalThis.fetch=rete}
for(const seme of [0,1]){
  const spec=vesti('sciatrice',seme,{cappello:true,chioma:'caschetto'})
  const capo=spec.capi.find(c=>c.n==='caschetto')
  assert(capo && capo.seme%2===1-seme,'Servono due varianti con e senza frangia')
  const p=new Posa(spec.forma,spec.scala)
  p.avanti()
  const testa=p.punto({},'Head',0,.075,0)
  assert(testa.y>1.45 && testa.y<1.85)
  for(const liv of [1,2,3]){
    const g=K.cuci([{...spec,riga:0}],liv)
    assert(K.quanti(capo,liv)>0)
    assert(g.index.count>0 && g.attributes.position.array.every(Number.isFinite))
    g.dispose()
  }
}
