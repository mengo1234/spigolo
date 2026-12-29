import { strict as assert } from 'node:assert'
import { Color } from 'three'
import { cappello } from '../src/berretti.js'
import { LANE } from '../src/persone-guardaroba.js'

// Due varianti del guardaroba con i veri parametri, senza renderer.
function misura(nome,d) {
  const [tipo,base,secondo,terzo,seme]=LANE[nome]
  const g=cappello(tipo,{base,secondo,terzo,seme},d)
  const tri=g.children.reduce((n,m)=>n+m.geometry.index.count/3,0)
  assert.equal(tri,[81889,14328,992][d])
  assert.equal(g.children.length,d===2?1:2)
  const {position,uv,color}=g.children[0].geometry.attributes
  // La falda occupa 2,7 ripetizioni in orizzontale e 1,2 in verticale.
  let bordo=-1
  for(let i=0;i<uv.count;i++)
    if(Math.abs(uv.getX(i)-2.7)<1e-5 && Math.abs(uv.getY(i)-1.2)<1e-5)bordo=i
  assert(bordo>=0)
  const centro=bordo-[18,10,5][d]
  const profilo=position.getY(centro)*1000
  const rosso=new Color(base).r
  const ombra=color.getX(centro)/color.getX(centro-[37,21,11][d]*[6,4,2][d])
  // Al fondo dei lacci la sezione piatta ruota. Misura il diametro
  // nello spazio, indipendentemente dal lato che guarda la camera.
  if(d<2){
    let fondo=Infinity
    for(let i=0;i<position.count;i++)fondo=Math.min(fondo,position.getY(i))
    for(const lato of [-1,1]){
      const punti=[]
      for(let i=0;i<position.count;i++)
        if(position.getY(i)<fondo+1e-5 && position.getX(i)*lato>0)
          punti.push([position.getX(i),position.getZ(i)])
      let diametro=0
      for(const [x,z] of punti)for(const [a,b] of punti)
        diametro=Math.max(diametro,Math.hypot(x-a,z-b))
      assert(Math.abs(diametro-.0104)<1e-5,'Laccio fuori misura')
    }
  }
  let picco=0, punte=[]
  if(d<2){
    const a=g.children[1].geometry.attributes
    for(let i=6;i<a.position.count;i+=7){
      picco=Math.max(picco,a.color.getX(i)/rosso)
      if(i<700)punte.push(a.position.getY(i))
    }
  }
  g.userData.libera()
  return {profilo,ombra,picco,punte}
}
for(const d of [0,1,2]){
  const a=misura('colbacco1',d), b=misura('colbacco2',d)
  for(const {profilo,ombra,picco} of [a,b]){
    console.log({d,profilo,ombra,picco})
    assert(profilo>124 && profilo<136)
    assert(ombra>.55 && ombra<.95,'Bordo della falda indistinto')
    if(d<2)assert(picco>1 && picco<1.8,'Punte isolate troppo chiare')
  }
  assert(Math.abs(a.profilo-b.profilo)>.5,'Identico profilo')
  if(d<2)assert.notDeepEqual(a.punte,b.punte)
  assert.deepEqual(misura('colbacco1',d),a)
}
