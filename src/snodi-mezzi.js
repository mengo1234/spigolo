// Accessori meccanici montati sui perni del modello. Una maglia condivisa
// per l'intero treno di rotolamento e una per ciascuna testa orientabile.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const acciaio = 0xa2adb7, incavo = 0x32353a, vite = 0xced3db, ottone = 0xc1934a, rosso = 0xab2731
const asseX = (r, h, n = 12) => new T.CylinderGeometry(r, r, h, n).rotateZ(Math.PI/2)
const asseZ = (r, h, n = 12) => new T.CylinderGeometry(r, r, h, n).rotateX(Math.PI/2)
function banco() {
  const parti = []
  function metti(g, colore, x, y, z, j) {
    const n=g.attributes.position.count, c=new T.Color(colore), colori=new Float32Array(3*n)
    for (let k=0; k<n; k++) c.toArray(colori,3*k)
    g.deleteAttribute('uv')
    g.setAttribute('color',new T.BufferAttribute(colori,3))
    if (j!==undefined) g.setAttribute('giunto',new T.BufferAttribute(new Uint8Array(n).fill(j),1))
    parti.push(g.translate(x,y,z))
  }
  return { metti, unisci: () => mergeGeometries(parti) }
}
let metallo
function maglia(g, nome) {
  const o = new T.Mesh(g,metallo ??= new T.MeshStandardMaterial({vertexColors:true,metalness:.63,roughness:.34}))
  o.name=nome
  o.userData.condivisa=o.castShadow=o.receiveShadow=true
  return o
}

let ruote
export function mozzi(assi) {
  if (!ruote) {
    const { metti, unisci }=banco()
    // Supporto del triangolo inferiore. I terminali a z=-1,02 erano nel vuoto
    // sotto il muso. La traversa e le due guance li uniscono alla vasca.
    metti(asseX(.019,.434),incavo,0,.285,-1.02,0)
    for (const s of [-1,1]) {
      metti(new T.BoxGeometry(.041,.114,.075).rotateZ(.69*s),incavo,s*.18,.321,-1.02,0)
      metti(asseZ(.024,.07),acciaio,s*.215,.285,-1.02,0)
      metti(asseZ(.014,.011,6),vite,s*.215,.285,-1.059,0)
      for (let i=0; i<6; i++) {
        const y=i<2 ? .165 : .092, z=assi[i], j=45+i, fine=i<2 ? .171 : .148
        if (i<2) {
          // Parete interna del canale che ora lascia vedere i raggi.
          const canale=new T.CylinderGeometry(.083,.083,.024,36,1,true).rotateZ(Math.PI/2)
          const I=canale.index.array
          for(let k=0;k<I.length;k+=3) { const a=I[k]; I[k]=I[k+1]; I[k+1]=a }
          canale.attributes.normal.array.forEach((v,k,a)=>{ a[k]=-v })
          metti(canale,incavo,s*.12,y,z,j)
        }
        // Paraolio, flangia e dado. La tacca rossa consente di leggere il giro.
        metti(asseX(.024,.008),incavo,s*.143,y,z,j)
        metti(asseX(.019,fine-.145),acciaio,s*(fine+.145)/2,y,z,j)
        metti(asseX(.012,.006,6),vite,s*(fine+.003),y,z,j)
        metti(new T.BoxGeometry(.002,.006,.007),rosso,s*(fine+.001),y+.015,z,j)
      }
      const j=s<0 ? 51 : 52
      for (const lato of [-1,1]) {
        metti(asseX(.021,.008),incavo,s*.5+lato*.031,.105,-.88,j)
        metti(asseX(.017,.004),acciaio,s*.5+lato*.036,.105,-.88,j)
        metti(asseX(.013,.009,6),vite,s*.5+lato*.042,.105,-.88,j)
      }
    }
    ruote=unisci()
  }
  return maglia(ruote,'mozzi')
}

let tele, ghiera, forcella
export function snodiFaro() {
  if (!tele) {
    const obiettivo=banco(), faro=banco(), base=banco()
    obiettivo.metti(new T.TorusGeometry(.051,.004,6,24),acciaio,0,0,-.129)
    obiettivo.metti(new T.TorusGeometry(.044,.002,5,24),ottone,0,0,-.132)
    obiettivo.metti(new T.TorusGeometry(.026,.003,6,20).rotateY(-.15).rotateX(-.15),incavo,.064,-.054,-.114)
    for (const s of [-1,1]) {
      base.metti(asseX(.031,.035,16),incavo,s*.141,0,0)
      base.metti(asseX(.026,.006,16),acciaio,s*.16,0,0)
      base.metti(asseX(.015,.009,6),vite,s*.166,0,0)
    }
    // Ghiera, bulloni e griglia di protezione del vetro.
    faro.metti(new T.TorusGeometry(.1,.005,6,28),incavo,0,0,-.146)
    for (let i=0; i<8; i++) {
      const a=i*Math.PI/4
      faro.metti(asseZ(.006,.009,6),vite,.112*Math.cos(a),.112*Math.sin(a),-.146)
    }
    for (const y of [-.055,0,.055]) {
      const z=-.161+y*y*2.7
      faro.metti(asseX(.003,2*Math.sqrt(.112**2-y*y),8),acciaio,0,y,z)
      for (const s of [-1,1]) faro.metti(asseZ(.003,.026,8),acciaio,s*Math.sqrt(.112**2-y*y),y,z+.012)
    }
    tele=obiettivo.unisci()
    ghiera=faro.unisci()
    forcella=base.unisci()
  }
  return [maglia(tele,'obiettivo'),maglia(ghiera,'ghiera'),maglia(forcella,'forcella')]
}
