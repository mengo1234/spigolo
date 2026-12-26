// Misure in millimetri, +x verso l'altoparlante, +z sul lato del vetro.
// Gli esemplari condividono tre materiali e una sola anteprima dipinta localmente.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const bordo = new T.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .76 })
const cassa = new T.MeshStandardMaterial({ vertexColors: true, roughness: .41, metalness: .19 })
let display
function vetro() {
  if (display) return display
  let map
  if (typeof document !== 'undefined') {
    const tela = document.createElement('canvas')
    tela.width = 512; tela.height = 256
    const x = tela.getContext('2d')
    x.translate(0,256); x.rotate(-Math.PI / 2)
    const cielo = x.createLinearGradient(0,0,0,512)
    cielo.addColorStop(0,'#1c406b'); cielo.addColorStop(.46,'#85cde1'); cielo.addColorStop(.56,'#ffecbe'); cielo.addColorStop(1,'#426294')
    x.fillStyle = cielo; x.fillRect(0,0,256,512)
    const disco = (u,v,r,col) => { x.fillStyle=col; x.beginPath(); x.arc(u,v,r,0,2*Math.PI); x.fill() }
    const profilo = (col,p) => {
      x.fillStyle=col; x.beginPath(); x.moveTo(...p[0])
      for (let i=1;i<p.length;i++) x.lineTo(...p[i])
      x.closePath(); x.fill()
    }
    disco(179,177,28,'#fff5cd')
    profilo('#eff8ff',[[0,201],[31,222],[91,145],[111,183],[127,169],[177,248],[211,201],[256,226],[256,357],[0,357]])
    profilo('#6584ad',[[0,227],[38,231],[91,145],[72,219],[97,202],[73,260],[111,233],[129,174],[135,221],[177,248],[202,227],[256,258],[256,360],[0,362]])
    for (let i=0;i<2;i++) {
      const col = i?'#16324b':'#325a7d'
      for (let u=-4;u<=260;u+=6) {
        const y=301+48*i+35*Math.sin(u/72+i), h=9+21*Math.sin(u*19.7)**2
        x.fillStyle=col; x.fillRect(u,y,7,450-y)
        profilo(col,[[u-6,y+3],[u,y-h],[u+6,y+3]])
      }
    }
    profilo('#c9e6f4',[[0,374],[141,419],[256,383],[256,451],[0,451]])
    x.fillStyle='#081424'; x.fillRect(0,0,256,65); x.fillRect(0,421,256,91)
    x.strokeStyle='#ffffff'; x.lineWidth=3
    for(const s of [-1,1]) for(const v of [-1,1]) {
      const a=128+s*47,b=251+v*60
      x.beginPath(); x.moveTo(a-15*s,b); x.lineTo(a,b); x.lineTo(a,b-15*v); x.stroke()
    }
    disco(128,462,29,'#fff'); disco(128,462,25,'#101721'); disco(128,462,22,'#fff')
    disco(54,462,16,'#789ebc'); disco(202,462,14,'#536272')
    x.fillStyle='#d2e7fb'; x.fillRect(91,500,74,3)
    map = new T.CanvasTexture(tela)
    map.colorSpace = T.SRGBColorSpace
  }
  display = new T.MeshStandardMaterial({ ...(map && {map, emissiveMap:map}), emissive:0xffffff, emissiveIntensity:.42, roughness:.13, metalness:.16 })
  return display
}

// Anelli concentrici per raccordare i fianchi con il vetro.
function guscio(lungo,largo,r,profili) {
  const pos=[], index=[], uv=[], passi=6, n=4*(passi+1)
  for(const [z,d] of profili) for(let j=0;j<4;j++) for(let i=0;i<=passi;i++){
    const a=(j+i/passi)*Math.PI/2
    const x=(j===0||j===3?1:-1)*(lungo/2-r)+(r-d)*Math.cos(a)
    const y=(j<2?1:-1)*(largo/2-r)+(r-d)*Math.sin(a)
    pos.push(x,y,z); uv.push(x/lungo+.5, y/largo+.5)
  }
  const ultima=(profili.length-1)*n
  for(let k=0;k<ultima;k+=n)for(let i=0;i<n;i++){
    const a=k+i,b=k+(i+1)%n
    index.push(a,b,b+n,a,b+n,a+n)
  }
  for(let i=1;i<n-1;i++)index.push(0,i+1,i,ultima,ultima+i,ultima+i+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index); g.computeVertexNormals()
  return g
}
export function telefono() {
  const metalli=[], parti=[]
  const aggiungi = (g,col,lista=parti) => {
    const c=new T.Color(col), dati=new Float32Array(g.attributes.position.count*3)
    for (let j=0;j<dati.length;j+=3)c.toArray(dati,j)
    g.deleteAttribute('uv')
    lista.push(g.setAttribute('color',new T.BufferAttribute(dati,3)))
  }
  const tondo=(x,y,z,r,h,col,lista)=>aggiungi(new T.CylinderGeometry(r,r,h,18).rotateX(Math.PI/2).translate(x,y,z),col,lista)
  aggiungi(guscio(152,74,11,[[-4.17,1.2],[-4,.42],[-3.4,.05],[-3,0],[3,0],[3.75,.18],[4.12,.8]]),0x637889,metalli)
  aggiungi(guscio(150.7,72.7,10.4,[[-4.45,.65],[-4.32,.1],[-4.02,0]]),0x234859)
  aggiungi(guscio(151,73,10.4,[[4,0],[4.5,.3],[4.83,1.15]]),0x0b1318)
  const schermo=guscio(144,67,8.5,[[4.8,0],[5.01,.12]])
  tondo(66,0,5.08,1.79,.24,0x0e1520)
  tondo(66,.24,5.26,.75,.19,0x476483)
  // Modulo ottico con protezioni metalliche, lenti, riflesso e flash.
  aggiungi(guscio(33,28,8,[[-5.58,.85],[-5.24,.19],[-4.2,0]]).translate(52,16,0),0x172b37)
  for (const [x,y] of [[59,22],[44.5,13]]) {
    tondo(x,y,-5.98,6.65,1.13,0x9caab2,metalli)
    tondo(x,y,-6.49,5.95,.59,0x0c1120)
    tondo(x,y,-6.80,4,.32,0x364b65,metalli)
    tondo(x,y,-7.03,2.95,.27,0x080916)
    tondo(x+.98,y+.66,-7.18,.88,.13,0x7584b1)
  }
  tondo(59,10,-5.64,2.8,.33,0xf5ebce)
  tondo(44,24,-5.70,1.35,.47,0x101318)
  for(const [x,y,l] of [[22,37,18],[4,37,11],[17,-37,16]])
    aggiungi(guscio(l,2.8,1.24,[[-.55,.22],[.42,.02],[.84,.32]]).rotateX(Math.sign(y)*-Math.PI/2).translate(x,y,0),0x9caebe,metalli)
  aggiungi(guscio(10,3.8,1.8,[[-.1,0],[.35,.35]]).rotateY(-Math.PI/2).rotateX(Math.PI/2).translate(-76,0,0),0x060c10)
  for(const l of [-1,1])for(let i=0;i<5;i++)
    aggiungi(new T.CylinderGeometry(.76,.76,.32,9).rotateZ(Math.PI/2).translate(-76,l*(10+2.55*i),0),0x080b0f)
  return [[mergeGeometries(metalli),bordo],[mergeGeometries(parti),cassa],[schermo,vetro()]].map(([g,m])=>[g.scale(.001,.001,.001),m,0,true])
}
