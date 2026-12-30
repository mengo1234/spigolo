// node prove/mondo-mucosa.mjs · MUCOSA_PRIMA=1 sulla base 0e55a0a7.
import assert from 'node:assert/strict'
import { Group, Mesh, Ray, Vector3 } from 'three'
import { modelli } from './volti-modello.mjs'
import { VisoMio } from '../src/viso-mio.js'
import { arcate } from '../src/arcate.js'
const misura=process.env.MUCOSA_PRIMA==='1'
const I=[], sotto=[]
arcate([],[],I,sotto,1.6141)
for(const tipo of ['tu','maestro']){
  const gruppo = new Group()
  gruppo.add(modelli[tipo].clone())
  const viso = new VisoMio({ atleta: { tipo, gruppo, bocca:{}, sciarpaGiu:{}, gola:{value:0} } })
  viso.comincia()
  const [,bocca]=viso.teste, g=bocca.geometry
  viso.fai(tipo==='tu'?'sorride':'apre')
  for(let f=0;f<=35;f++){
    viso.passo(1/60)
    if(![12,25,35].includes(f))continue
    const p=Array.from({length:g.attributes.position.count},(_,i)=>Mesh.prototype.getVertexPosition.call(bocca,i,new Vector3()))
    const N=sotto.length, n=g.index.array[I.length+1]-N
    const pos=(h,j)=>p[N+(h+n)%n+j*n]
    assert.equal(n,96)
    if(tipo==='maestro'){
      // Sezioni orizzontali della guancia all'altezza delle commissure.
      for(const lato of [-1,1]){
        function sezione(j,y){
          for(let h=-13;h<13;h++){
            const k=(lato<0?n/2:0)+h*lato, a=pos(k,j), b=pos(k+lato,j)
            if(a.y>=y && b.y<=y)return a.clone().lerp(b,(a.y-y)/(a.y-b.y))
          }
          assert.fail('sezione mancante')
        }
        let picco=0, rientro=0
        for(let mm=-20;mm<=-11;mm++){
          const fila=Array.from({length:5},(_,j)=>sezione(j,1.6141+mm*.001))
          rientro=Math.max(rientro,lato*1000*(fila[0].x-fila[1].x))
          for(let j=1;j<=3;j++){
            const da=fila[j].clone().sub(fila[j-1]), a=fila[j+1].clone().sub(fila[j])
            picco=Math.max(picco,da.angleTo(a)*180/Math.PI)
          }
        }
        console.log({tipo,f,lato,picco,rientro})
        if(!misura)assert(picco<15 && rientro<1)
      }
      continue
    }
    // Dal bordo superiore verso il basso, su entrambi i lati del sorriso.
    // Limita i raggi alla parte interna del contorno proiettato.
    const indici=g.index.array, tmp=new Vector3()
    for(const gradi of [-25,25]){
      const a=gradi*Math.PI/180, dir=new Vector3(Math.sin(a),0,-Math.cos(a))
      const r=new Ray(new Vector3(),dir), proietta=v=>v.x+Math.tan(a)*v.z
      function dentro(v){
        let ok=false
        for(let i=0;i<n;i++){
          const u=pos(i,0), w=pos(i+1,0)
          if((u.y>v.y)===(w.y>v.y))continue
          const t=(v.y-u.y)/(w.y-u.y)
          if(proietta(u)*(1-t)+proietta(w)*t>proietta(v))ok=!ok
        }
        return ok
      }
      let totale=0, coperti=0
      for(let h=7;h<=12;h++)for(let j=1;j<=16;j++){
        r.origin.copy(pos(gradi<0?-h:n/2+h,0))
        r.origin.y-=j*.00025
        if(!dentro(r.origin))continue
        r.origin.addScaledVector(dir,-.1)
        let d=Infinity,w=Infinity
        for(let k=0;k<indici.length;k+=3){
          const i=indici[k],x=p[i],y=p[indici[k+1]],z=p[indici[k+2]]
          if(r.origin.y<Math.min(x.y,y.y,z.y)||r.origin.y>Math.max(x.y,y.y,z.y))continue
          if(!r.intersectTriangle(x,y,z,false,tmp))continue
          const dist=r.origin.distanceToSquared(tmp)
          if(k<I.length && !sotto[i])d=Math.min(d,dist)
          if(k>=I.length)w=Math.min(w,dist)
        }
        if(!Number.isFinite(d))continue
        totale++
        if(w<d)coperti++
      }
      console.log({tipo,f,gradi,totale,coperti})
      if(!misura)assert(totale>=65 && coperti===0)
    }
  }
}
