// node prove/guanti-sagome.mjs. Distanze sulle maglie usate da O.vesti e
// F.figura, con i delta di posizione effettivamente inviati alla GPU.
import assert from 'node:assert/strict'
import { Vector3, Triangle } from 'three'
import { appoggiaAste } from '../src/aste-folla.js'
import { modella, sarto as F } from '../src/folla.js'
const V=()=>new Vector3()
const {guanto,imbottito,bastone}=F.PARTE
const media=(v)=>v.reduce((p,q)=>p.add(q),V()).divideScalar(v.length)
const minimi={margine:Infinity,polso:1, contatto:1, area:1, orientamento:1}
const massimi={manica:0,dueAste:0,contatto:0, punta:0, polso:0, falange:0, pollice:0}
let afferrati=0, liberi=0, movimenti=0, facce=0, dita=0, invertiti=0
const delta=V(), prova=V(), q=V()
const intero=(g,k,P,D,j)=>P.fromBufferAttribute(g.attributes[k],j).add(D ? delta.fromBufferAttribute(D,j):delta.setScalar(0))
const parte=(g,zona,indice=false)=>Array.from(indice ? g.index.array:g.userData.zone.keys()).filter(k=>zona(g.userData.zone[k]>>6,g.userData.zone[k]&63))
function studia(serie,id,lod,pose,lato,passo=false) {
  const fine=serie==='imbarco'||serie==='fila-imbottita'
  const g=modella(serie,id,lod), l=fine?1:lod, settori=l?5:7
  const maniche=parte(g,(z,k)=>z===F.PARTE.braccio&&k===4,true)
  const guanti=parte(g,z=>z===guanto), aste=parte(g,z=>z===bastone,true)
  const passoManico=(l?77:187)*3, quanti=aste.length/passoManico
  assert(quanti===1 || quanti===2)
  const mani=[0,1].map(i=>parte(g,(z,k)=>fine ?
    z===imbottito && (k>>5)===i && (k&31)>=5 && (k&31)<=8 :
    z===guanto,true))
  const n=guanti.length/2, lati=l?7:9
  assert.equal(n,l?63:127)
  const lunghezza=fine?8*14+4*42+48:l?3*6:5*8+3*6
  const regioni=fine?[112,42,42,42,42,48]:l?[18]:[40,18]
  for(const [a,b=a,t=0] of pose) {
    const leggi=(k,j)=>{
      const D=g.morphAttributes[k]||[], p=intero(g,k,V(),D[a-1],j)
      return a===b?p:p.lerp(intero(g,k,V(),D[b-1],j),t)
    }
    const punto=j=>leggi('position',j)
    const posa=!fine&&a===b ? F.giunti(F.mosse(false,serie==='fermo')[a]) : null
    if(posa)appoggiaAste(posa)
    for(const i of lato) {
      // La seconda asta è nella stessa mano solo a piedi verso la cabina.
      const mano=passo?0:i
      if(passo && i===1 && quanti===1)continue
      const inizioManico=i*passoManico+12*(l?3:5), fineManico=inizioManico+6*settori*(l?4:6)
      const presa=inizioManico+6*settori*(l?1:2)
      const indice=aste.slice(presa,presa+6*settori)
      const anello=(I,N,f)=>media(Array.from({length:N},(_,j)=>punto(I[6*j+f])))
      const A=anello(indice,settori,1), B=anello(indice,settori,0)
      const D=B.clone().sub(A).normalize()
      if(a===b){
        for(let j=fineManico;j<fineManico+(settori-2)*3;j+=3){
          const tappo=new Triangle(...aste.slice(j,j+3).map(punto))
          assert(tappo.getNormal(prova).dot(D)<-.9999)
          assert(tappo.getArea()>1e-6)
        }
      }
      const vecchio=posa?.bastoni[i]
      if(vecchio){
        const N=l?3:5
        const punta=anello(aste.slice(i*passoManico+6*N),N,0)
        const errore=punta.distanceTo(vecchio.p.clone().addScaledVector(vecchio.d.clone().normalize(),1.1))
        massimi.punta=Math.max(massimi.punta,errore)
        if(vecchio.p.distanceTo(posa.mani[i])>.06){liberi++;continue}
      }
      const medio=A.clone().lerp(B,.5)
      // Nel manicotto, l'anello a -1 mm condivide la zona con
      // quello precedente, mentre l'anello a +20 mm è l'ultimo.
      const polso=media(Array.from({length:lati-1},(_,j)=>punto(guanti[mano*n+2*lati+1+2*j])
        .lerp(punto(guanti[mano*n+4*lati+j]),1/21)))
      if(posa){
        assert(polso.distanceTo(posa.mani[i])<1e-6)
        const fineManica=maniche.length/2*(i+1), latiManica=l?6:9
        // La manica finisce 44 mm prima del polso, dentro il primo
        // tronco del manicotto. Intersechiamo i suoi spigoli con quel
        // piano e controlliamo tutti i semipiani del poligono reale.
        const asse=polso.clone().sub(posa.gomiti[i]).normalize()
        const centro=polso.clone().addScaledVector(asse,-.044)
        const sezione=Array.from({length:lati-1},(_,k)=>{
          const u=punto(guanti[mano*n+2*k]), v=punto(guanti[mano*n+2*k+1])
          const du=u.clone().sub(centro).dot(asse), dv=v.clone().sub(centro).dot(asse)
          assert(du<0 && dv>0, 'Polsino fuori dalla fascia di copertura')
          return u.lerp(v,-du/(dv-du))
        })
        for(let j=fineManica-latiManica*6;j<fineManica;j+=6){
          const p=punto(maniche[j+1])
          const r=p.clone().sub(centro)
          assert(Math.abs(r.dot(asse))<1e-6, 'Bordo manica fuori piano')
          massimi.manica=Math.max(massimi.manica,r.length())
          sezione.forEach((v,k)=>{
            const normale=sezione[(k+1)%sezione.length].clone().sub(v).cross(asse).normalize()
            if(normale.dot(centro.clone().sub(v))<0)normale.negate()
            minimi.margine=Math.min(minimi.margine,normale.dot(p.clone().sub(v)))
          })
        }
      }
      const distanza=p=>q.subVectors(p,medio).addScaledVector(D,-q.dot(D)).length()
      const w=distanza(polso)
      if(serie==='fila-imbottita'&&w>.14){liberi++;continue} // in coda una mano può lasciare il bastone piantato e andare alla maschera
      minimi.polso=Math.min(minimi.polso,w)
      massimi.polso=Math.max(massimi.polso,w)
      if (a===b)afferrati++
      else movimenti++
      const maniglia=[]
      for(let j=0;j<indice.length;j+=3)maniglia.push(new Triangle(...indice.slice(j,j+3).map(punto)))
      let vicino=Infinity,distanze=[]
      const I=mani[mano], inizio=(fine ? I.length : I.length/2*(mano+1))-6*lunghezza
      let k=inizio
      for(const [r,m] of regioni.entries()){
        const ultimo=k+m*6
        let contatto=Infinity
        for(;k<ultimo;k+=3){
          const xyz=I.slice(k,k+3).map(punto)
          for(const p of xyz)for(const triangolo of maniglia){
            triangolo.closestPointToPoint(p,prova)
            contatto=Math.min(contatto,p.distanceTo(prova))
          }
          const f=new Triangle(...xyz), s=f.getArea()
          const N=media(I.slice(k,k+3).map(j=>leggi('normal',j))).normalize()
          const prodotto=f.getNormal(prova).dot(N)
          if(prodotto<0){if(process.env.DETTAGLIO)console.log('invertito',serie,i,r,(k-inizio)/3,prodotto);invertiti++}
          minimi.orientamento=Math.min(minimi.orientamento,prodotto)
          minimi.area=Math.min(minimi.area,s)
          facce++
        }
        distanze.push(contatto);vicino=Math.min(vicino,contatto)
        if(r && r<regioni.length-1 && !passo){massimi.falange=Math.max(massimi.falange,contatto);dita++}
        if(r && r===regioni.length-1 && !passo)massimi.pollice=Math.max(massimi.pollice,contatto)
      }
      // Per un paio ogni dito stringe il manico più esterno e il
      // pollice il primo. La distanza al secondo è volutamente maggiore.
      if(passo && quanti===2 && i===1){
        massimi.dueAste=Math.max(massimi.dueAste,...distanze.slice(1,5))
      }
      if(!l||fine){
        minimi.contatto=Math.min(minimi.contatto,vicino)
        massimi.contatto=Math.max(massimi.contatto,vicino)
      }
      if(process.env.DETTAGLIO)console.log(serie,id,a,b,t,i,(w*1000).toFixed(2),(vicino*1000).toFixed(2),distanze.map(x=>(1000*x).toFixed(2)).join(' '))
    }
  }
  g.dispose()
}
const mosse=(tipo)=>F.mosse(false,tipo==='fermo').map((_,j)=>[j])
for(const tipo of ['scia','fermo'])for(const l of [0,1])studia(tipo,0,l,mosse(tipo),[0,1])
const transizioni=(archi)=>archi.flatMap(([a,b])=>Array.from({length:11},(_,i)=>[a,b,(i+1)/12]))
studia('scia',0,0,transizioni([[0,1],[0,2],[0,3],[1,12],[2,13],[0,14]]),[0,1])
studia('fermo',0,0,transizioni([[0,4],[4,5],[0,1]]),[0,1])
for(const id of [1,9,0,2,12,19])studia('fila-imbottita',id,'coda',[[0]],[0,1])
for(const id of [1,6])studia('imbarco',id,'vicino',[
  ...Array.from({length:7},(_,i)=>[i]),...transizioni([[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6]])
],[0,1],true)
console.log({afferrati,liberi,movimenti,facce,dita,invertiti,minimi,massimi})

assert(afferrati>=180 && liberi>=26 && movimenti>=400 && dita===44)
assert(facce>200000 && minimi.area>1e-10 && invertiti===0)
assert(massimi.manica < .037001 && minimi.margine > .007, 'Bordo fuori dal manicotto o copertura insufficiente')
assert(massimi.punta<1e-6, 'Punta spostata sulla neve')
assert(minimi.polso>.056 && massimi.polso<.105, 'Manopola nel polso o fuori portata')
assert(massimi.contatto<.002, 'Presa persa durante il movimento')
assert(massimi.falange<.002 && massimi.pollice<.002, 'Dita staccate dal bastone')
assert(massimi.dueAste>0 && massimi.dueAste<.003, 'Dita lontane dal secondo manico')
