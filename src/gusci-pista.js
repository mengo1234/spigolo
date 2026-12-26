// Sagome in pista e all'imbarco. Quote in mm rispetto al centro della caviglia.
// Ogni stazione segue la stessa ossatura nelle pose di riposo e in curva.
// Tallone, scafo, puntale e suola restano solidali al piede. Il gambetto
// si inclina con la tibia e conserva la sede del perno laterale.
import { Vector3 } from 'three'
import { leveSagome } from './leve-sagome.js'

// Distanza in avanti, semilarghezza, quota della cresta, rialzo del fondo,
// spostamento della pianta verso l'alluce. Le fasce dei ganci sono centrate
// sulle due stazioni a 82 e 123 mm, i lacci sulla lingua imbottita.
const rigido = [
  [-120,28,-48,5,0],[-116,42,-25,2,0],[-104,49,1,0,0],[-80,52,15,0,0],
  [-48,52,30,1,0],[-11,49,31,9,1],[32,50,21,7,2],[64,55,0,0,3],
  [89,57,-14,0,4],[119,56,-23,0,5],[146,52,-29,1,7],[162,46,-37,2,7],
  [171,40,-52,3,7],[178,34,-66,4,6],[181,27,-71,7,6]
]
const morbido = [
  [-118,26,-32,7,0],[-114,42,-10,1,0],[-102,51,9,0,0],[-80,55,24,0,0],
  [-46,56,35,0,0],[-10,55,38,3,1],[31,55,28,2,2],[60,58,8,0,3],
  [86,60,-11,0,5],[116,59,-21,0,7],[143,56,-27,1,8],[161,51,-34,3,9],
  [174,43,-42,6,9],[182,31,-53,11,9],[186,19,-61,16,8]
]
const stazioni = [[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14],[0,2,4,6,8,10,12,14],[0,4,8,12,14]]
// Sezioni trasversali. Battistrada piano, scalino della gomma, fianchi
// rientranti sul collo e cupola continua, anche nel profilo intermedio.
const sezioni = [
  [[0,0],[.79,0],[.986,.16],[1,.30],[.91,.65],[.63,.92],[0,1]],
  [[0,0],[.98,.14],[1,.46],[.76,.86],[0,1]],
  [[0,0],[.97,.11],[.88,.75],[0,1]]
]
// Quota, raggi esterno e anteriore e arretramento del collo.
const cuffie = [
  [[-49,42,45,-8],[-32,57,62,-4],[2,60,67,0],[20,55,62,1],[67,58,65,3],[92,62,69,4],[100,64,70,4],[154,61,68,6]],
  [[-46,49,54,-7],[0,60,67,0],[22,54,62,1],[87,62,69,4],[152,61,68,6]],
  [[-39,52,59,-6],[5,58,65,0],[148,62,67,5]]
]
const v=()=>new Vector3()
export function guscioPista(B,J,C,i,lod,griglia,quadro,zona,uv) {
  const f=J.piedi[i], lato=i?-1:1, tavola=!!C.tavola, profilo=tavola?morbido:rigido
  const tagli=stazioni[lod], sezione=sezioni[lod], n=(sezione.length-1)*2
  const base=f.sci ? -93 : -130, gomma=tavola?4:1
  // Sotto .5 il materiale di folla conserva la ruvidità assegnata.
  // I pannelli in TPU diffondono la luce più della vernice degli sci.
  const lucido=z=>tavola||z===zona(gomma)?0:z===zona(0)?.43:.46
  const suola=B.I.length
  griglia(B,tagli.length+1,n,(k,j,p)=>{
    const r=tagli[Math.min(tagli.length-1,Math.max(0,k-1))]
    const [z,w,h,alza,asse]=profilo[r], [x,y]=sezione[Math.min(j,n-j)]
    const bordo=k===0||k>tagli.length, a=bordo?.045:1
    const fondo=base+alza
    // Il lato interno del mesopiede è scavato sopra il ponte.
    const segno=j>n/2?1:-1
    const pianta=w-(r===5&&segno!==lato?5:0)
    // Senza sci il battistrada scende fino al piano di camminata.
    const livello=!f.sci && y<.35?y*.60:y
    p.set(segno*x*pianta*a-lato*asse,fondo+(h-fondo)*(.5+(livello-.5)*a),z)
      .multiplyScalar(.001).applyQuaternion(f.q).add(f.p)
  },(k,j)=>{
    const a=tagli[Math.min(k,tagli.length-1)], b=Math.min(j,n-j-1)
    if(b===0 || k===0 || k===tagli.length || b===1 && !lod) return zona(gomma)
    if(a>=13 || a<2 || (tavola && (a>=11 || b===1))) return zona(tavola?2:1)
    if(!tavola && (a<4 && b<=2 || b===2 && a>9 && !lod)) return zona(2)
    if(!lod && b===2 && a>=4 && a<=6) return zona(1)
    return zona(0)
  }, (k,j)=>{
    const a=tagli[Math.max(0,Math.min(tagli.length-1,k-1))]
    return uv(j/n,(4+54*(profilo[a][0]+120)/306)/124)
  },lucido)

  const tibia=v().subVectors(J.ginocchia[i],f.p).normalize()
  const su=v().set(0,1,0).applyQuaternion(f.q).lerp(tibia,tavola?.92:.65).normalize()
  const dx=v().set(1,0,0).applyQuaternion(f.q)
  dx.addScaledVector(su,-dx.dot(su)).normalize()
  const fronte=v().crossVectors(dx,su)
  const origine=v().set(0,0,-.015).applyQuaternion(f.q).add(f.p)
  const anelli=cuffie[lod], cuffia=B.I.length
  griglia(B,anelli.length-1,n,(k,j,p)=>{
    const [h,w,r,z]=anelli[k], t=2*Math.PI*j/n, c=Math.sin(t), s=-Math.cos(t)
    const linguetta=Math.max(0,s)**6
    p.copy(origine).addScaledVector(su,.001*(h+(k===0?10*c*c:0)))
      .addScaledVector(dx,.001*c*(w+(tavola?4:0)))
      .addScaledVector(fronte,.001*(z+s*r+linguetta*(tavola?8:4)))
  },(k,j)=>{
    const h=anelli[k][0], davanti=Math.abs(j+.5-n/2)
    if(tavola)return zona(davanti<1.1?1:h<2?2:0)
    return zona(h>=92||davanti<1&&h>=20?1:h<2&&davanti>4?0:2)
  },(k,j)=>uv(j/n,(67+.25*(anelli[k][0]+49))/124),lucido)
  if(lod===2)return
  leveSagome(B,suola,cuffia,lato,tavola,quadro,zona,n,lod)
}

// Due isole nell'atlante di folla. L'ascissa segue la circonferenza,
// l'ordinata i mm di lunghezza del piede o di altezza del gambetto.
// Sedi delle leve e rilievi rimangono così centrati anche da lontano.
const sat = x => Math.max(0,Math.min(1,x))
const riga = (x,r) => sat(r+.5-Math.abs(x))
function ombra(x,y,gambetto) {
  const fianco = riga(x-69,38)
  if(gambetto) {
    const nervo = 59+.24*(y-12)
    const incavo = riga(x-nervo,8)*sat((y-9)/6)
    const asse = Math.hypot((x-63)/1.52,y-13.5)
    return 241 - .61*Math.max(0,x-78) - 46*incavo
      - 86*riga(x-nervo-8,.9)*sat((y-8)/4)
      - 75*riga(asse-4.1,1.1) - 32*riga(asse,6)
      - 84*riga(y-24,3.8)*sat((48-x)/8)
      - 79*riga(y-36,2.1) - 35*riga(y-30,.75)*fianco
      - 42*riga(x-111,4)*sat(y/8)
  }
  const ent = sat((x-35)/31)
  const bordo = 69+15*sat((y-19)/22)+4*sat((y-41)/6)
  const battistrada = sat((x-86)/4)
  // La sede di ciascuna chiusura sfuma dietro l'ala sul lato dello scafo.
  const ombraFibbia = (riga(y-42,2.4)+riga(y-35.5,2.2))*sat((52-x)/9)
  const taglio = riga(y-12-.38*(x-70),1.1)*fianco*sat((y-3)/3)
  return 247-50*ent - 54*sat((x-bordo)/3)
    - 88*riga(x-bordo,.8) + 35*riga(x-bordo+2,1.2)
    - 91*taglio - 72*ombraFibbia - 50*riga(y-30,4)*sat((39-x)/7)
    - 42*riga(y-50+.08*x,.7)*sat((85-x)/14)
    - 43*battistrada*riga((y+1)%4-2,.8) - 55*riga(x-5,.8)*sat((y-25)/6)
}
export function improntaGuscio() {
  const dati=new Uint8ClampedArray(256*128*4)
  for(let j=0,k=0;j<128;j++) for(let i=0;i<256;i++,k+=4) {
    const x=Math.abs(i+.5-128), y=125.5-j
    const a=ombra(x,y>62 ? y-67 : y,y>62)
    dati[k]=dati[k+1]=dati[k+2]=a
    dati[k+3]=255
  }
  return dati
}
export function atlanteGuscio(ctx,[x,y,w,h]) {
  const pezzo=ctx.createImageData(w,h)
  pezzo.data.set(improntaGuscio())
  ctx.putImageData(pezzo,x,y)
}
