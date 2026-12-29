// Faro e testa ottica sotto il muso dell'elicottero di strumenti/mezzi.py.
// Si spostano i pezzi scolpiti in Blender, conservando UV, materiali e occlusione.
import * as T from 'three'
import { snodiFaro } from './snodi-mezzi.js'

const faro = new T.Vector3(0,.50,-1.33), camera = new T.Vector3(-.30,.60,-1.88)
const intervalli = {
  scuro: [12526, [4464,4752,'faro'], [4752,5280,'staffa']],
  acciaio: [2682, [422,998,'faro']],
  lente: [618, [282,618,'camera']],
  polimero: [2182, [0,482,'camera']],
  faro: [436, [0,436,'faro']]
}
const divise = new WeakMap()
function dividi(g, [, ...tagli]) {
  if (divise.has(g)) return divise.get(g)
  const indici = new Map(), I = g.index.array
  for (let k=0; k<I.length; k+=3) {
    const t = tagli.find(([a,b]) => I[k]>=a && I[k]<b)?.[2] ?? 'fissa'
    if (!indici.has(t)) indici.set(t,[])
    indici.get(t).push(I[k],I[k+1],I[k+2])
  }
  const parti = new Map()
  for (const [nome, ind] of indici) {
    if (ind.length === I.length) { parti.set(nome,g); continue }
    const p = new T.BufferGeometry()
    for (const [a,v] of Object.entries(g.attributes)) p.setAttribute(a,v)
    p.setIndex(ind)
    parti.set(nome,p)
  }
  divise.set(g,parti)
  return parti
}

export class Ricerca {
  constructor() {
    this.staffa = new T.Group()
    this.staffa.position.copy(faro)
    this.faro = new T.Group()
    this.staffa.add(this.faro)
    this.camera = new T.Group()
    this.camera.position.copy(camera)
    this.locale = new T.Vector3()
    this.inversa = new T.Matrix4()
    this.v = new T.Vector3()
  }
  monta(modello) {
    const pezzi = modello.children.filter(o => intervalli[o.name])
    if (pezzi.length !== Object.keys(intervalli).length ||
      pezzi.some(o => o.geometry.attributes.position.count !== intervalli[o.name][0])) return false
    const [tele,ghiera,forcella]=snodiFaro()
    this.camera.add(tele)
    this.faro.add(ghiera)
    this.staffa.add(forcella)
    for (const o of pezzi) {
      const parti = dividi(o.geometry,intervalli[o.name])
      for (const [nome,g] of parti) if (nome!=='fissa') {
        const q=o.clone()
        q.geometry=g
        q.position.copy(nome==='camera' ? camera : faro).negate()
        this[nome].add(q)
      }
      if (parti.has('fissa')) o.geometry=parti.get('fissa')
      else modello.remove(o)
    }
    modello.add(this.staffa,this.camera)
    return true
  }
  // Il punto è in coordinate del mondo. La rotazione del corpo comprende
  // imbardata, beccheggio e rollio. Il fascio parte oltre la griglia del faro.
  punta(nave, punto, origine) {
    nave.updateWorldMatrix(true,false)
    const m=nave.matrixWorld, p=this.locale.copy(punto).applyMatrix4(this.inversa.copy(m).invert())
    const v=this.v.subVectors(p,camera)
    this.camera.rotation.set(Math.atan2(v.y, Math.hypot(v.x,v.z)),Math.atan2(-v.x,-v.z),0,'YXZ')
    v.subVectors(p,faro)
    this.staffa.rotation.y=Math.atan2(-v.x,-v.z)
    this.faro.rotation.x=Math.atan2(v.y,Math.hypot(v.x,v.z))
    origine.copy(faro).addScaledVector(v.normalize(),.165).applyMatrix4(m)
  }
}

// Scie legate all'angolo reale della pala. Da due a quattro passaggi per
// giro, con il colore delle bande nella posizione esatta lungo la corda.
export function sciaRotore(coda) {
  const c=document.createElement('canvas'), N=coda?128:256, r=N/2
  c.width=c.height=N
  const x=c.getContext('2d')
  const raggi=coda ? [0,.08,.66,.76,.88] : [0,.70,4.02,4.17,4.32,4.47,4.78]
  const colori=coda ? ['#191c21','#b72023','#191c21'] : ['#191c21','#b72023','#e9e9ee','#b72023','#191c21']
  const pale=coda?2:4, esposizione=(coda?90:33)/50
  for (let i=0; i<pale; i++) {
    const a=2*Math.PI*i/pale+(coda ? Math.PI/2 : 0)
    for (const [j,colore] of colori.entries()) {
      const u=r*raggi[j+1]/raggi.at(-1), v=r*raggi[j+2]/raggi.at(-1)
      const scia=x.createConicGradient(a,r,r)
      scia.addColorStop(0,colore+'34')
      scia.addColorStop(esposizione/(2*Math.PI),colore+'00')
      x.strokeStyle=scia
      x.lineWidth=v-u
      x.beginPath()
      x.arc(r,r,(u+v)/2,a,a+esposizione)
      x.stroke()
    }
  }
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace
  const g=coda ? new T.CircleGeometry(.88,28).rotateY(Math.PI/2) : new T.CircleGeometry(4.78,48).rotateX(-Math.PI/2)
  const o=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide}))
  return o
}
