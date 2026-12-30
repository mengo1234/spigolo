// node prove/mondo-sorriso.mjs · SORRISO_PRIMA=1 per il confronto sulla base.
import assert from 'node:assert/strict'
import { Group, Mesh, Ray, Vector3 } from 'three'
import { modelli } from './volti-modello.mjs'
import { VisoMio } from '../src/viso-mio.js'
import { arcate } from '../src/arcate.js'
const misura=process.env.SORRISO_PRIMA==='1'
const I=[], sotto=[]
arcate([],[],I,sotto,1.6141)
for(const tipo of ['tu','maestro']){
  const gruppo = new Group()
  gruppo.add(modelli[tipo].clone())
  const viso = new VisoMio({ atleta: { tipo, gruppo, bocca:{}, sciarpaGiu:{}, gola:{value:0} } })
  viso.comincia()
  const [,bocca]=viso.teste, g=bocca.geometry
  viso.fai(tipo==='tu'?'sorride':'beve')
  // Primo anello sul bordo delle labbra, subito dopo le due arcate.
  // Coordinate locali dopo i morph, prima della rotazione della testa.
  const punto=i=>Mesh.prototype.getVertexPosition.call(bocca,i,new Vector3())
  const inizio=sotto.length, indici=g.index.array
  // Il secondo indice del primo triangolo di parete apre l'anello interno.
  const n=indici[I.length+1]-inizio, passoBordo=n/48
  assert(Number.isInteger(passoBordo) && passoBordo>0)
  // Le commissure interpolate possono spostare l'origine di mezzo passo.
  let asse=36*passoBordo
  const distanza=h=>Math.abs(g.attributes.position.getX(inizio+h))
  for(let h=35*passoBordo;h<=37*passoBordo;h++) if(distanza(h)<distanza(asse))asse=h
  const bordo=h=>inizio+(asse+(h-36)*passoBordo+n)%n
  // La volta non deve scendere davanti alle corone nel passaggio
  // da riposo al gesto, nel sorriso dopo la bevuta o nel rilascio.
  let minimo=Infinity
  function passo(){
    viso.passo(1/60)
    for(let h=32;h<=40;h++){
      const i=bordo(h)
      minimo=Math.min(minimo,1000*(punto(i+n).y-punto(i).y))
    }
  }
  for(let f=0;f<=35;f++) passo()
  const p=Array.from({length:g.attributes.position.count},(_,i)=>punto(i))
  const anello=Array.from({length:48},(_,h)=>p[bordo(h)])
  assert(anello[36].y>anello[12].y && Math.abs(anello[36].x)<.001)
  const centro=bordo(36)
  const calo=(p[centro].y-p[centro+n].y)*1000
  // Raggi paralleli appena sotto il bordo superiore, alle angolazioni
  // dello studio e di fronte. Conta solo dove dietro c'è un dente superiore.
  const tmp=new Vector3()
  for(const gradi of [0,tipo==='tu'?-25:35]){
    const a=gradi*Math.PI/180, dir=new Vector3(Math.sin(a),0,-Math.cos(a))
    const r=new Ray(new Vector3(),dir)
    let denti=0, coperti=0, anteriori=0, fascia=0
    for(let h=32;h<=40;h++) for(let j=1;j<=8;j++){
      r.origin.copy(anello[h])
      r.origin.y-=j*.00025
      r.origin.addScaledVector(dir,-.1)
      let quota, d=Infinity, parete=Infinity
      for(let k=0;k<indici.length;k+=3){
        const i=indici[k], x=p[i], y=p[indici[k+1]], z=p[indici[k+2]]
        if(r.origin.y<Math.min(x.y,y.y,z.y)||r.origin.y>Math.max(x.y,y.y,z.y))continue
        if(!r.intersectTriangle(x,y,z,false,tmp))continue
        const dist=r.origin.distanceToSquared(tmp)
        if(k<I.length && !sotto[i] && dist<d){ d=dist; quota=tmp.z }
        if(k>=I.length) parete=Math.min(parete,dist)
      }
      if(Number.isFinite(d)){
        denti++
        if(parete<d)coperti++
        // A 116 mm si separano i punti frontali dai denti in profondità.
        if(quota>.116){
          anteriori++
          if(parete<d)fascia++
        }
      }
    }
    console.log({tipo,gradi,calo,denti,coperti,anteriori,fascia})
    if(misura)continue
    assert(calo<=0)
    assert(anteriori >= (tipo==='tu'?62:19) && fascia===0)
    assert(denti-coperti >= (tipo==='tu'?60:19))
  }
  viso.fai('sorride')
  for(let f=0;f<36;f++) passo()
  viso.fai(null)
  for(let f=0;f<36;f++) passo()
  console.log({tipo,minimo})
  if(!misura)assert(minimo>=0)
}
