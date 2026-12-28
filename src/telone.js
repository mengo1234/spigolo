import { BufferGeometry,Color,Float32BufferAttribute,Mesh,MeshStandardMaterial,Vector3,Quaternion,CylinderGeometry,TorusGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Un'unica maglia opaca per tela, cinghie e ferramenta. Il profilo è
// continuo sui due spigoli alti. La tela cede fra le centine, è tesa sui tubi.
export function officina() {
  const parti=[], up=new Vector3(0,1,0)
  function aggiungi(g,h) {
    if(g.index) g=g.toNonIndexed()
    g.deleteAttribute('uv')
    const c=new Color(h), a=[]
    for(let i=0;i<g.attributes.position.count;i++) a.push(c.r,c.g,c.b)
    g.setAttribute('color',new Float32BufferAttribute(a,3));parti.push(g)
  }
  function pezzo(x,y,z,w,h,d,col,r=.015) {
    const g=new RoundedBoxGeometry(w,h,d,1,r)
    aggiungi(g.translate(x,y,z),col)
  }
  function tubo(a,b,r,col) {
    const v=new Vector3(...a),d=new Vector3(...b).sub(v)
    const g=new CylinderGeometry(r,r,d.length(),8).applyQuaternion(new Quaternion().setFromUnitVectors(up,d.clone().normalize()))
    v.addScaledVector(d,.5);aggiungi(g.translate(v.x,v.y,v.z),col)
  }
  function chiudi(nome,roughness=.83) {
    const m=new Mesh(mergeGeometries(parti),new MeshStandardMaterial({vertexColors:true,roughness}))
    m.castShadow=m.receiveShadow=true;m.name=nome
    return m
  }
  return {pezzo,tubo,aggiungi,chiudi}
}
export function cassone() {
  const {pezzo,tubo,aggiungi,chiudi}=officina()
  const bordo=0x32392e, fibbia=0x82867b, oliva=0x4c553e
  const forma=[[-.949,1.02],[-.949,1.91],[-.927,2.01],[-.86,2.10],[-.77,2.14],[0,2.21],[.77,2.14],[.86,2.10],[.927,2.01],[.949,1.91],[.949,1.02]]
  const pos=[],ind=[],N=60
  for(let i=0;i<=N;i++) {
    const f=i/N,z=-2.51+2.01*f, piega=Math.sin(Math.PI*f*3)**2
    for(let j=0;j<=80;j++) {
      const k=Math.min(9,j>>3), q=j/8-k,[a,b]=forma[k],[c,d]=forma[k+1]
      const x=a+(c-a)*q, y=b+(d-b)*q
      const grinza=.015*Math.sin(53*f+8*y)+.006*Math.sin(87*f-12*y)
      const sx=x+Math.sign(x)*Math.max(0,1.99-y)*piega*(grinza-.025)
      pos.push(sx,y-(y>2.1 ? .037 : .009)*piega,z)
      if(i && j) {const t=i*81+j;ind.push(t-82,t,t-81,t-82,t-1,t)}
    }
  }
  const telo=new BufferGeometry()
  telo.setAttribute('position',new Float32BufferAttribute(pos,3));telo.setIndex(ind);telo.computeVertexNormals()
  aggiungi(telo,0x59644b)
  for(const z of [-2.49,-.52]) {
    pezzo(0,1.51,z,1.88,1.10,.052,oliva)
    pezzo(0,2.064,z,1.70,.137,.064,oliva,.031)
    pezzo(0,2.14,z,.98,.08,.08,oliva)
  }
  for(const z of [-2.486,-1.84,-1.17,-.53]) {
    for(let i=1;i<forma.length;i++) tubo([...forma[i-1],z],[...forma[i],z],.013,bordo)
  }
  pezzo(0,.614,-2.523,1.882,.176,.163,0x272d2c,.032)
  pezzo(0,.703,-2.54,1.74,.026,.13,0x565c55)
  for(const l of [-1,1]) {
    pezzo(.96*l,1.05,-1.51,.024,.064,2.02,bordo)
    for(let i=0;i<7;i++) {
      const z=-2.435+i*.31
      const o=new TorusGeometry(.023,.005,5,10).rotateY(Math.PI/2)
      aggiungi(o.translate(.977*l,1.06,z),fibbia)
      tubo([.98*l,1.064,z],[.985*l,.88,z+.04],.007,0x252721)
    }
    for(const z of [-2.40,-.62]) {
      pezzo(l*.957,1.56,z,.026,1.02,.057,bordo)
      pezzo(l*.975,1.22,z,.022,.085,.084,fibbia)
      pezzo(l*.99,1.22,z,.017,.041,.048,0x212721)
    }
    // Paraspruzzi, predellino, fanali e cinghie posteriori.
    pezzo(l*.827,.336,-2.14,.335,.45,.041,0x232627)
    pezzo(l*.80,.64,-2.604,.25,.084,.05,0xa12a24)
    pezzo(l*.65,1.49,-2.53,.056,1.02,.046,bordo)
    pezzo(l*.65,1.09,-2.56,.082,.085,.034,fibbia)
    tubo([l*.48,.6,-2.56],[l*.48,.43,-2.70],.033,bordo)
    tubo([l*.82,1.93,-2.537],[l*.82,1.1,-2.537],.011,0x292f26)
  }
  pezzo(0,.433,-2.703,1.11,.056,.19,0x383e3c)
  for(let i=-6;i<=6;i++) pezzo(i*.078,.464,-2.70,.025,.009,.15,fibbia,.003)
  pezzo(0,1.95,-2.54,1.58,.115,.118,0x444f3d,.05)
  pezzo(0,1.485,-2.529,.039,.89,.036,bordo)
  return chiudi('Cassone telonato')
}
