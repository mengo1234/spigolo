// node prove/mondo-guanto43.mjs [--misura] dalla radice. Solo i guanti di livello 0.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Vector3, PerspectiveCamera } from 'three'
import { mani, GUANTO } from '../src/mani-gente.js'
import { SCALA } from '../src/capelli.js'
import { chiCuce, carica, cuci, INDICE, RIPOSO, POSTO, datiOssa } from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { vesti } from '../src/persone-guardaroba.js'
import { AltriSciatori } from '../src/gente-pista.js'
import { QUALITA_PISTA } from '../src/corpi-pista.js'
import { metti } from '../src/qualita.js'
import { sciatore } from './figurante-pista.mjs'
import { arcoPista } from './arco-pista.mjs'

const misura = process.argv.includes('--misura')
metti('ultra')
const d = JSON.parse(readFileSync('public/gente/persone.json'))
const bytes = readFileSync('public/gente/persone.bin')
const b = bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
const B = { i16:new Int16Array(b), u16:new Uint16Array(b), i8:new Int8Array(b),
  u8:new Uint8Array(b), i:new Uint16Array(b,d.vertici*d.passo) }
const guanti = mani(B,d.pezzi.guanti,RIPOSO,INDICE,true)
assert.equal(guanti.strato,12)
// Inietta il solo pezzo appena cucito, evitando pelle, vestiti e capelli.
chiCuce(async passo => ({ V:passo==='vestiti'?{guanti}:{}, N:{}, R:{}, T:{} }))
try { await carica() } finally { chiCuce(null) }

const spec = vesti('sciatrice',43*7+3,{cappello:true,casco:true})
spec.scala *= .96
const g = cuci([{forma:spec.forma,riga:0,capi:[{n:'guanti',posto:POSTO.guanti,disegno:0}]}],0)
const { position, uvp, ossa4, pesi4 } = g.attributes, indici = guanti.i
assert.equal(position.count,guanti.n)
assert.equal(g.drawRange.count,guanti.m)
const punti = Array.from({length:guanti.n}, (_,i) => {
  const p = new Vector3().fromArray(guanti.i16,11*i).multiplyScalar(SCALA*1000)
  const lato = p.x>0 ? 'L_' : 'R_'
  const osso = id => new Vector3(...RIPOSO[INDICE[lato+id]]).multiplyScalar(1000)
  const polso = osso('Hand'), asse = osso('Finger2').sub(polso).normalize()
  const h = (uvp.getX(i)*GUANTO.largo-GUANTO.da)*1000, q = uvp.getY(i)*2-1
  const quota = p.sub(polso).dot(asse)
  return { h,q,quota, pos:new Vector3(), riposo:new Vector3().fromBufferAttribute(position,i) }
})
let salto = 0, grandi = 0, polsino = 0, eccessi = 0, massimo = 0
for(let k=0;k<indici.length;k++) {
  const u = punti[indici[k]], v = punti[indici[k%3===2?k-2:k+1]]
  if(Math.abs(u.h)<9) polsino=Math.max(polsino,Math.abs(u.h-u.quota))
  if(Math.min(u.q,v.q)<.4 || Math.min(u.quota,v.quota)<30)continue
  const distanza = u.riposo.distanceTo(v.riposo)*1000
  const pendenza = Math.abs(u.h-v.h)/distanza
  if(pendenza>1.5)eccessi++
  massimo=Math.max(massimo,pendenza)
  const errore = Math.abs((u.h-v.h)-(u.quota-v.quota))
  salto=Math.max(salto,errore)
  if(errore>1)grandi++
}
if(!misura) assert(salto<8 && eccessi<=4 && polsino<1.2)
console.log({vertici:guanti.n,triangoli:guanti.m/3,salto,grandi,polsino,eccessi,massimo})

// Scala del copione f6de8a47, in locale. Stima affine di fwidth(h) su
// triangoli dorsali rivolti verso la camera, senza test di occlusione.
function campiona(f) {
  const lato = f<90 ? 0 : 1, presa = o.prese[lato]
  assert(presa.attiva)
  const mira = o.P.punto(new Vector3(),presa.spalla).lerp(presa.centro,.5)
    .lerp(o.P.punto(new Vector3(),presa.gomito),.22)
  const camera = new PerspectiveCamera(58,16/9,.01,5)
  camera.position.set(lato ? -1:1,.09,.38).setLength(.91).add(mira)
  camera.lookAt(mira)
  camera.updateMatrixWorld()
  const schermo = punti.map(p => p.pos.clone().project(camera))
  let area = 0, fini = 0, spenti = 0
  for(let k=0;k<indici.length;k+=3) {
    const i=indici[k], j=indici[k+1], l=indici[k+2]
    const a=punti[i], b=punti[j], c=punti[l]
    if ((a.riposo.x<0)!==!!lato || Math.min(a.q,b.q,c.q)<.35 || a.h<30 || a.h>145)continue
    const u=schermo[i], v=schermo[j], w=schermo[l]
    const x=(v.x-u.x)*800, y=(v.y-u.y)*450, X=(w.x-u.x)*800, Y=(w.y-u.y)*450
    const det=x*Y-X*y
    if (det<=0)continue
    const h=b.h-a.h, H=c.h-a.h
    const dx=(h*Y-H*y)/det, dy=(H*x-h*X)/det
    const ph=Math.abs(dx)+Math.abs(dy)
    area+=det
    if(ph>=2.2)spenti+=det
    else if(Math.max(Math.abs(dx),Math.abs(dy))*.55>.5)fini+=det
  }
  assert(area>0)
  console.log({f,areaPx:Math.round(area/2),tramaFine:fini/area,rilievoSpento:spenti/area})
}

// Ricostruisci le isolinee dello strato 12 del materiale: solchi a 40,
// 78 e 100 mm dal polso e imbottiture delle dita a passo 11,5 mm.
function traccia(f) {
  for (const [i,p] of punti.entries()) {
    const {x,y,z} = p.riposo
    p.pos.set(0,0,0)
    for(let j=0;j<4;j++) {
      const o = 12*ossa4.getComponent(i,j), w = pesi4.getComponent(i,j)
      for(let k=0;k<3;k++){
        const a = o+4*k
        p.pos.setComponent(k,p.pos.getComponent(k)+w*(x*datiOssa[a]+y*datiOssa[a+1]+z*datiOssa[a+2]+datiOssa[a+3]))
      }
    }
  }
  for(const zona of ['dorso','nocche','dita']){
    const angoli=[]
    for(const quota of zona==='dorso' ? [40] : zona==='nocche' ? [78,100] : [109.75,121.25,132.75,144.25]){
      const passaggi = new Map()
      for(let k=0;k<indici.length;k+=3){
        const tagli=[]
        for(let j=0;j<3;j++){
          const a=indici[k+j], b=indici[k+(j+1)%3], u=punti[a], v=punti[b]
          if((u.h<quota)===(v.h<quota))continue
          const t=(quota-u.h)/(v.h-u.h)
          if(u.q+(v.q-u.q)*t<.35)continue
          tagli.push({lato:Math.min(a,b)*punti.length+Math.max(a,b),p:u.pos.clone().lerp(v.pos,t)})
        }
        if(tagli.length!==2)continue
        for(let j=0;j<2;j++){
          const {lato,p}=tagli[j], verso=tagli[1-j].p.clone().sub(p)
          const prima=passaggi.get(lato)
          if(prima)angoli.push(180-prima.angleTo(verso)*180/Math.PI)
          else passaggi.set(lato,verso)
        }
      }
    }
    const picco=Math.max(...angoli), spezzate=angoli.filter(a=>a>30).length
    console.log({f,zona,n:angoli.length,picco,spezzate})
    const [minimo,limite,quante] = { dorso:[50,26,0], nocche:[160,78,30], dita:[240,60,70] }[zona]
    assert(angoli.length>=minimo && angoli.every(Number.isFinite))
    if(!misura) assert(picco<limite && spezzate<=quante,zona)
  }
}

// Stesso copione della sciatrice 43, trenta passi iniziali sulla prima posa.
const { n,o,vai } = sciatore(43,2,false,'sciatrice')
o.P = new Posa(spec.forma,spec.scala)
const A = Object.assign(Object.create(AltriSciatori.prototype),{corpi:{Q:QUALITA_PISTA.ultra}})
Object.assign(n,{corpoVero:o,basso:0,vc:10,v:10,spinta:0,blend:0})
n.maglie.push(...[1,2].map(()=>({morphTargetInfluences:[]})))
for(let f=-29; f<=120; f++){
  const t = Math.max(0,f)/60, tempo=t+18/60, fase=6.283*tempo/2.4
  const arco=arcoPista(2,tempo,.7)
  A.t=f/60+1
  n.curva=arco.n.curva
  n.s=200+10*t
  n.g.position.set(-1.4*Math.sin(fase),0,n.s-10/60)
  n.g.rotation.y=Math.atan(-1.4*6.283/24*Math.cos(fase))
  A.muovi(n,...arco.mosse)
  vai(1/60,12)
  if(f===45 || f===120){
    assert.equal(o.L,0)
    traccia(f)
    campiona(f)
  }
}
