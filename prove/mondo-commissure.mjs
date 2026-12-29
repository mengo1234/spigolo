import assert from 'node:assert/strict'
import { Group, Vector2 } from 'three'
import { modelli } from './volti-modello.mjs'
import { VisoMio } from '../src/viso-mio.js'
import { MOSSE } from '../src/volti.js'

// Su ciascuna parete i 96 punti condividono la posizione del bordo
// delle labbra. Ricava l'ordine dalle facce, non dalla numerazione.
for (const tipo of ['tu','maestro']) {
  const gruppo = new Group()
  gruppo.add(modelli[tipo].clone())
  const viso = new VisoMio({ atleta: { tipo, gruppo, bocca:{}, sciarpaGiu:{}, gola:{value:0} } })
  viso.comincia()
  const g=viso.teste[0].geometry, P=g.attributes.position, M=g.morphAttributes.position
  const da=P.count-96-65, a=da+48, I=g.index.array, prossimo=new Map()
  const parete=i=>(i>=da && i<a) || (i>=P.count-96 && i<P.count-48)
  for(let k=0;k<I.length;k+=3) for(let j=0;j<3;j++){
    const u=I[k+j],v=I[k+(j+1)%3]
    if(parete(u) && parete(v)) prossimo.set(u,v)
  }
  assert.equal(prossimo.size,96)
  const punti=[]
  for(let i=da;!punti.includes(i);i=prossimo.get(i)) punti.push(i)
  assert.equal(punti.length,96)
  // Ogni nuovo punto deve seguire la pelle anche durante le espressioni.
  for (const A of [P,...M,g.attributes.skinIndex,g.attributes.skinWeight]) {
    const n=A.count, d=A.itemSize
    for(let i=n-96;i<n-48;i++) for(let h=0;h<d;h++)
      assert.equal(A.array[d*i+h],A.array[d*(i+48)+h])
  }
  for(const [apri,stretta,sorriso] of [[1,0,0],[.65,0,0],[.55,.65,0],[.5,0,.7]]){
    const pesi=[[MOSSE.apri,apri],[MOSSE.stretta,stretta],[MOSSE.sorriso,sorriso]]
    const contorno=punti.map(i=>pesi.reduce((p,[k,w])=>p.addScaledVector(new Vector2().fromBufferAttribute(M[k],i),w),new Vector2().fromBufferAttribute(P,i)))
    const lati=contorno.map((p,i)=>contorno[(i+1)%96].clone().sub(p))
    const gradi=lati.map((p,i)=>p.angleTo(lati[(i+1)%96])*180/Math.PI)
    const altezza=1000*(Math.max(...contorno.map(p=>p.y))-Math.min(...contorno.map(p=>p.y)))
    const picco=Math.max(...gradi)
    const somma=gradi.reduce((s,n)=>s+n,0)
    console.log(tipo,apri,stretta,sorriso,...[altezza,picco,somma].map(x=>x.toFixed(2)))
    assert(lati.every(p=>p.length()>.00005))
    assert(picco<15 && somma<365, 'spigolo sul contorno')
    if(apri===1)assert(altezza>31 && altezza<32)
  }
}
