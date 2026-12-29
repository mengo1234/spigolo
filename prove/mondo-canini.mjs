// node prove/mondo-canini.mjs dalla radice. CANINI_PRIMA=1 per la base.
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { modelli } from './volti-modello.mjs'
import { VisoMio } from '../src/viso-mio.js'
import { arcate } from '../src/arcate.js'

const prima = process.env.CANINI_PRIMA==='1'
const P=[],C=[],I=[],sotto=[]
arcate(P,C,I,sotto,1.6141)
assert.equal(I.length,1664*3)
// Un lato comprende tre corone anteriori e due posteriori.
function dente(k) {
  const t=k/3%416
  return 1+(t<282 ? Math.floor(t/94) : t<348 ? 3 : 4)
}

// Proiezione locale della testa come nello studio, 30° a 28 cm.
// Campionamento ogni pixel nella sola finestra della bocca, con profondità
// reciproca per risolvere la copertura di labbra, guance e lingua.
function proietta([testa,bocca],gradi) {
  // Scala della gamba e inclinazione della testa in atleta e sciatore.
  const osso=n=>testa.skeleton.getBoneByName('L_'+n).getWorldPosition(new Vector3())
  const ginocchio=osso('Calf')
  const scala=.87/(ginocchio.distanceTo(osso('Thigh'))+ginocchio.distanceTo(osso('Foot')))
  assert.ok(scala>.9 && scala<1.1)
  const a=gradi*Math.PI/180, s=Math.sin(a), c=Math.cos(a)
  const focale=600/Math.tan(Math.PI/12), W=580, H=370
  const z=new Float32Array(W*H), id=new Int8Array(W*H)
  for(const mesh of [testa,bocca]) {
    const g=mesh.geometry, {position,uv}=g.attributes, ind=g.index.array
    const punti=Array.from({length:position.count},(_,i)=>{
      const p=new Vector3().fromBufferAttribute(position,i), delta=new Vector3()
      mesh.morphTargetInfluences.forEach((w,k)=>{
        if(w)p.addScaledVector(delta.fromBufferAttribute(g.morphAttributes.position[k],i),w)
      })
      const h=p.y-1.6105, l=p.z-.1235
      const dy=scala*(Math.cos(.08)*h-Math.sin(.08)*l)
      const dz=.01+scala*(Math.cos(.08)*l+Math.sin(.08)*h), q=1/(.28+s*p.x*scala-c*dz)
      return {x:W/2+focale*q*(c*p.x*scala+s*dz),y:120-focale*q*dy,q}
    })
    for(let k=0;k<ind.length;k+=3) {
      const i=ind[k]
      if(mesh===testa && uv.getX(i)<.196 && uv.getY(i)>.6 && position.getY(i)<1.65)continue
      const A=punti[i], B=punti[ind[k+1]], D=punti[ind[k+2]]
      const x0=Math.max(0,Math.ceil(Math.min(A.x,B.x,D.x))), x1=Math.min(W-1,Math.max(A.x,B.x,D.x))
      const y0=Math.max(0,Math.ceil(Math.min(A.y,B.y,D.y))), y1=Math.min(H-1,Math.max(A.y,B.y,D.y))
      if(x0>x1 || y0>y1)continue
      const bx=B.x-A.x, by=B.y-A.y, dx=D.x-A.x, dy=D.y-A.y
      const det=bx*dy-by*dx
      if(Math.abs(det)<1e-10)continue
      const valore=mesh===bocca && k<I.length ? (sotto[i]?-1:1)*dente(k) : 0
      for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) {
        const u=((x-A.x)*dy-(y-A.y)*dx)/det, v=((y-A.y)*bx-(x-A.x)*by)/det
        if(u<0 || v<0 || u+v>1)continue
        const q=A.q+u*(B.q-A.q)+v*(D.q-A.q), j=y*W+x
        if(q>z[j]) {z[j]=q; id[j]=valore}
      }
    }
  }
  const alto=[0,0,0,0,0], basso=[0,0,0,0,0]
  for(const v of id)if(v)(v>0?alto:basso)[Math.abs(v)-1]++
  // Spazi aperti fra le corone anteriori all'interno di ciascuna riga.
  let vuoti=0
  for(let y=0;y<H;y++) {
    let ultimo=-1
    for(let x=0;x<W;x++) {
      const t=id[y*W+x]
      if(t<1 || t>3)continue
      if(ultimo>=0)vuoti+=x-ultimo-1
      ultimo=x
    }
  }
  return {alto,basso,vuoti}
}
// Punta dei due canini superiori rispetto alle spalle simmetriche.
// Due incisivi per lato, quinta fila di quad, sei intervalli per fila.
for(const lato of [0,416]) {
  const inizio=3*(lato+2*94+5*12)
  const y=i=>P[3*I[inizio+6*i]+1]*1000
  const punta=(y(2)+y(4))/2-y(3)
  console.log('Cuspide mm',punta)
  if(!prima)assert.ok(punta>.08 && punta<.2)
}
for(const tipo of ['tu','maestro']) for(const gesto of ['sorride','beve','apre']) {
  const gruppo=new Group()
  gruppo.add(modelli[tipo].clone())
  const viso=new VisoMio({atleta:{tipo,gruppo,bocca:{},sciarpaGiu:{},gola:{value:0}}})
  viso.comincia()
  viso.fai(gesto)
  for(let f=0;f<=(gesto==='beve'?40:35);f++) {
    viso.passo(1/60)
    if(gesto==='beve' ? f<30 : f!==35)continue
    const angoli=gesto==='sorride'?[-25,25]:gesto==='beve'?(f===35?[34,35,36]:[35]):[0]
    for(const gradi of angoli) {
      const {alto,basso,vuoti}=proietta(viso.teste,gradi)
      if(f===35 || (gesto==='beve' && basso.some(Boolean)))console.log(tipo,gesto,f,gradi,alto,basso,vuoti)
      if(prima)continue
      if(gesto==='sorride') {
        assert.ok(alto[0]>5200 && alto[1]>3000 && alto[2]>2350,'Sorriso coperto')
        assert.ok(vuoti<500,'Fessure fra le corone')
      } else if(gesto==='beve') {
        assert.ok(alto[0]>400)
        assert.ok(!basso.some(Boolean),'Frammenti sopra il labbro inferiore')
      } else {
        assert.ok(alto[0]>2500 && basso[0]>500 && basso[1]>80,'Incisivi a bocca aperta')
      }
    }
  }
}
