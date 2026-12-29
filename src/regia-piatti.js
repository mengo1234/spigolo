// Un solo disegno vicino per le etichette rotanti e gli indicatori del banco.
// Il tempo è quello di ballerini e musica. Le barre sono coreografate,
// non richiedono un analizzatore audio né il permesso di usare il microfono.
import * as THREE from 'three'
import { battito, BPM } from './schlager.js'

const TAU=2*Math.PI
const RITARDI=[0,.25,.5,.75]
export function regiaPiatti(x,y,z) {
  const pos=[], colori=[], indici=[]
  const tinta=new THREE.Color()
  function rettangolo(x,y,z,w,h,colore) {
    const i=pos.length/3
    pos.push(x-w,y,z-h, x-w,y,z+h, x+w,y,z+h, x+w,y,z-h)
    indici.push(i,i+1,i+2,i,i+2,i+3)
    tinta.setHex(colore)
    for(let k=0;k<4;k++) colori.push(tinta.r,tinta.g,tinta.b)
    return i
  }
  // Motivo asimmetrico sull'etichetta. La testina è fissa al telaio.
  for(const s of [-1,1]) {
    const x=s*.55
    for(let j=-1;j<=1;j++)rettangolo(x+.032,1.0366,.02+j*.007,.010-.004*Math.abs(j),.002,0x151825)
    rettangolo(x-.032,1.0366,.02,.004,.015,0xfff6cf)
    rettangolo(x-.023,1.0366,.02,.0015,.011,0xfff6cf)
  }
  const inizioBarre=pos.length/3
  for(let i=0;i<4;i++)for(let j=0;j<8;j++){
    rettangolo((i-1.5)*.068-.023,1.0324,.078+j*.012,.004,.0038,j===7?0xff4322:j>4?0xffac20:0x50e38f)
  }
  const inizioSchermi=pos.length/3
  for(const s of [-1,1])for(let j=0;j<24;j++){
    rettangolo(s*.222+(j-11.5)*.005,1.0326,.131,.0016,.026,j===12?0xfff3cd:s===1?0x25d1f6:0xff9a32)
  }
  const G=new THREE.BufferGeometry()
  const P=new THREE.Float32BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage)
  const C=new THREE.Float32BufferAttribute(colori,3).setUsage(THREE.DynamicDrawUsage)
  G.setIndex(indici)
  G.setAttribute('position',P)
  G.setAttribute('color',C)
  G.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.035,.02),.62)
  const o=new THREE.Mesh(G,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
  o.position.set(x,y,z)
  o.name='Indicatori del DJ'
  // Rotazione oraria a 33 1/3 giri. Si ricalcola dalla fase assoluta
  // così, quando si riavvicina la camera, la velocità rimane la stessa.
  function disegna(b,suona) {
    const a=TAU*(100/3)*b/BPM, c=Math.cos(a), s=Math.sin(a)
    for(let i=0;i<inizioBarre;i++){
      const x=i<inizioBarre/2?-.55:.55, u=pos[3*i]-x, v=pos[3*i+2]-.02
      P.setXYZ(i,x+u*c-v*s,1.0366,.02+u*s+v*c)
    }
    for(let i=0;i<4;i++){
      const fase=b*(i===1?2:1)+RITARDI[i]
      const pieno=suona?Math.floor(1.6+6.6*Math.exp(-3.3*(fase%1))):0
      for(let j=0;j<8;j++){
        const f=j<pieno?1:.065, a=inizioBarre+(8*i+j)*4
        for(let k=a;k<a+4;k++) C.setXYZ(k,colori[k*3]*f,colori[k*3+1]*f,colori[k*3+2]*f)
      }
    }
    for(let j=0;j<48;j++){
      const fase=b+(j%24-12)/8+(j>=24?.5:0), t=fase-Math.floor(fase)
      const h=suona ? .003+.023*Math.exp(-3*t)*(.68+.32*Math.cos(fase*TAU*3)) : .001
      const i=inizioSchermi+j*4
      P.setZ(i,.131-h);P.setZ(i+1,.131+h);P.setZ(i+2,.131+h);P.setZ(i+3,.131-h)
    }
    P.needsUpdate=C.needsUpdate=true
  }
  disegna(0,true)
  o.visible=false
  return {o,passo(g,dt,p,b=battito()){
    o.visible=g.visto<22
    if(o.visible)disegna(b,!(p.mondo?.festa?.tace>0))
  }}
}
