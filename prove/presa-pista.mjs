// node prove/presa-pista.mjs — guanti della gente, pose del corpo vero,
// cinque dita su ciascuna mano. Confronto sulla geometria senza renderer.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3, Quaternion, Matrix4, Triangle } from 'three'
import { INDICE, OSSA, carica, cuci, datiOssa } from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { vesti } from '../src/persone-guardaroba.js'
import { formaTavola } from '../src/attrezzi-grafiche.js'
import { taglio } from '../src/attrezzi-forme.js'
import { sceltaGente, geometriaGente } from '../src/attrezzi-gente.js'
import { PRESE } from '../src/prese.js'
import { imbottisciPresa } from '../src/presa-pista.js'
import { sciatore } from './figurante-pista.mjs'
import { centroPresa } from './centro-presa.mjs'
import { Cervello } from '../src/cervello.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await carica()
} finally { globalThis.fetch = rete }

const V = () => new Vector3(), v = V(), p = V(), matrice = new Matrix4()
const dita = OSSA.map(n => Number(n.match(/Finger(\d)/)?.[1] ?? 5))

// Applica ai vertici di cuci() le matrici che il gioco invia alla scheda.
function contatto(g,o,i,superficie) {
  const { position, ossa4, pesi4 } = g.attributes, D = datiOssa
  const gap = Array(6).fill(Infinity)
  matrice.copy(superficie ? o.tavola.m[0] : o.aste.m[i]).invert()
  for (let j = 0; j < position.count; j++) {
    if ((position.getX(j)<0) !== !!i) continue
    const {x,y,z} = v.fromBufferAttribute(position,j)
    p.set(0,0,0)
    let dito, massimo = 0
    for (let a=0;a<4;a++) {
      const w = pesi4.getComponent(j,a)
      if (!w) continue
      const b = ossa4.getComponent(j,a), h = b*12
      if (w > massimo) { massimo=w; dito=dita[b] }
      p.x += w*(x*D[h]+y*D[h+1]+z*D[h+2]+D[h+3])
      p.y += w*(x*D[h+4]+y*D[h+5]+z*D[h+6]+D[h+7])
      p.z += w*(x*D[h+8]+y*D[h+9]+z*D[h+10]+D[h+11])
    }
    p.applyMatrix4(matrice)
    const d = superficie ? superficie(p,dito)*1000 : PRESE.bastone.forma(p.x,p.y,p.z)*o.k*1000
    gap[dito] = Math.min(d,gap[dito])
  }
  return gap
}

// Colonne degli sci in mm, gradi, gradi per fotogramma a 60 Hz e m/s.
// Asse, polso, flessione locale, gomito, rotazione, velocità del gomito,
// minimo e massimo contatto col guanto vicino, poi con quello medio.
const c = new Cervello(null,null)
const casi = [
  [4,'sciatore','spinta',60], [21,'sciatrice','spinta',30], [14,'sciatore','spinta',90],
  [13,'sciatrice','curva',60], [27,'bambina','curva',60], [15,'bambino','spinta',60],
  [18,'sciatore','saluta',60], [4,'sciatrice','pugno',60], [5,'sciatore','esulta',60],
  [18,'sciatore','sbraccia',60], [18,'sciatore','afferra',60], [18,'sciatore','fermo',60],
  [12,'sciatrice','frena',60], [4,'sciatore','spazzaneve',60],
]

for (const [i,tipo,nome,fps] of casi) {
  const {n,o,vai}=sciatore(i,2,false,tipo)
  const spec = vesti(tipo,i*7+3), bambino = spec.bambino
  o.k = bambino ? .73 : 1
  o.P = new Posa(spec.forma, spec.scala*(bambino ? 1 : .96))
  const guanti=[0,1].map(l=> cuci([{forma:spec.forma,riga:0,capi:[{n:'guanti',posto:40,disegno:0}]}],l))
  imbottisciPresa(guanti[1],o.P)
  const salto = ['esulta','afferra'].includes(nome)
  n.vc = nome==='spinta'?3.2:9
  if (nome==='fermo') { n.forma = 'ferma'; n.stato = 'fermo'; n.vc=0 }
  if (nome==='frena') { n.stato='frena';n.frenata=.95 }
  if (nome==='spazzaneve') n.plow = .95
  const delta = [null,null], limite=[0,0,0,0]
  let centro=0,polso=0,rotazione=0,flessione=0,gomito=0,vel=0
  for (let f=-fps;f<2*fps;f++) {
    if (!f) {
      if (salto) n.salto={t:0,su:.97,giro:1,posa:nome}
      else if (['saluta','pugno','sbraccia'].includes(nome)) c.fa(n,nome,1.65)
    }
    if (n.gesto&&(n.gesto.t+=1/fps)>n.gesto.dura) n.gesto=null
    if (n.salto) c.salta(n,1/fps)
    if (nome==='curva') n.curva=.86*Math.sin(f*5.2/fps)
    const pesi=n.maglie[0].morphTargetInfluences
    pesi[0]=Math.max(0,n.curva); pesi[1]=Math.max(0,-n.curva)
    pesi[2]=(n.molla??0)*(1-Math.abs(n.curva))
    pesi[13]=n.plow??0; pesi[21]=n.frenata??0
    vai(1/fps,f%17<8?3:16)
    if (f<0) continue
    const {P}=o
    for (let h=0;h<2;h++) {
      const l=h?'R_':'L_', punto=s=>P.punto(V(), INDICE[l+s])
      const mano=punto('Hand'), e=punto('Forearm'), spalla=punto('UpperArm')
      const a=e.clone().sub(spalla), b=mano.clone().sub(e)
      const asse=V().setFromMatrixPosition(o.aste.m[h])
      const q = new Quaternion().fromArray(P.R,INDICE[l+'Hand']*4).normalize()
      assert(Math.abs(a.length()-P.L.braccio*P.scala)<.00001)
      assert(Math.abs(b.length()-P.L.avambraccio*P.scala)<.00001)
      centro=Math.max(centro,asse.distanceTo(centroPresa(P,o.k,h,v))*1000)
      polso=Math.max(polso,b.angleTo(punto('Finger2').sub(mano)))
      gomito=Math.max(gomito,b.angleTo(a))
      flessione=Math.max(flessione,2*Math.acos(Math.min(1,Math.abs(P.q[INDICE[l+'Hand']*4+3]))))
      if (delta[h]) {
        rotazione=Math.max(rotazione,delta[h].q.angleTo(q)*fps/60)
        vel=Math.max(vel,delta[h].e.distanceTo(e)*fps)
      }
      delta[h]={q,e}
      if (f%Math.ceil(fps/4)===0) for(const [livello,g] of guanti.entries()) {
        const pressioni=contatto(g,o,h)
        const basso=2*livello
        limite[basso]=Math.min(limite[basso],...pressioni)
        limite[basso+1]=Math.max(limite[basso+1],...pressioni)
      }
    }
  }
  console.log(i,tipo,nome,[centro,polso*180/Math.PI,flessione*180/Math.PI,gomito*180/Math.PI,rotazione*180/Math.PI,vel,...limite].map(t=>t.toFixed(2)).join(' '))
  assert(centro < .05, 'asse del manico nella mano')
  assert(polso*180/Math.PI < 51 && flessione*180/Math.PI < 55, 'polso e pronazione')
  assert(gomito*180/Math.PI < 140 && vel < 5, 'gomito')
  assert(rotazione*180/Math.PI < 30, 'continuità del palmo')
  assert(limite[0]>-4 && limite[1]<1, 'presa da vicino')
  assert(limite[2]>-3 && limite[3]<1, 'presa a media distanza')
  for(const g of guanti) g.dispose()
}

// Distanza dal triangolo più vicino della tavola vera, nel tratto tra
// gli attacchi. La mano va controllata sia sopra sia sotto la lamina.
function bordo(id,livello) {
  const g=geometriaGente(id,livello,{},true), pos=g.attributes.position
  const indice=i=>g.index ? g.index.getX(i) : i, facce=[], q=V()
  for(let i=0;i<(g.index?.count??pos.count);i+=3) {
    const t=new Triangle().setFromAttributeAndIndices(pos,indice(i),indice(i+1),indice(i+2))
    if([t.a,t.b,t.c].some(p=>p.x>.06&&Math.abs(p.z)<.09)) facce.push(t)
  }
  assert(facce.length>0)
  return p=>{
    let d=Infinity
    for(const t of facce) d=Math.min(d,t.closestPointToPoint(p,q).distanceToSquared(p))
    return Math.sqrt(d)
  }
}
// Tavole. Polso, flessione locale, rotazione mano e omero, gomito, velocità,
// passaggio al ginocchio in metri, scarto e pressione in mm, le cinque dita
// e il palmo ai due livelli (distanza in mm dai triangoli del bordo).
const gradi=180/Math.PI
for(const [i,tipo,fps] of [[0,'sciatore',60],[1,'sciatrice',30],[2,'sciatore',60],[3,'sciatrice',90],[4,'sciatore',60],[5,'sciatrice',60],[7,'bambina',60],[15,'bambino',60]]) {
  const {n,o,vai}=sciatore(i,2,true,tipo), spec=vesti(tipo,i*7+3)
  o.C.bimbo=spec.bambino
  o.k = spec.bambino ? .73 : 1
  o.P = new Posa(spec.forma, spec.scala*(spec.bambino ? 1 : .96))
  const guanti=[0,1].map(l=> cuci([{forma:spec.forma,riga:0,capi:[{n:'guanti',posto:40,disegno:0}]}],l))
  const id=sceltaGente(i*5+2,o.C.bimbo).tavola
  n.vc=9
  const sezione=taglio(formaTavola(id),0)
  let pressione=0, precedente, polso=0,vel=0,rotazione=0,omero=0,flessione=0,contatti,scarto=0,gamma=0,ginocchio=Infinity
  const {P}=o, punto=b=>P.punto(V(),INDICE['R_'+b])
  for(let f=-fps;f<1.6*fps;f++) {
    if(!f)n.salto={t:0,su:.91,giro:(i%3)-1,posa:'afferra'}
    if(n.gesto&&(n.gesto.t+=1/fps)>n.gesto.dura)n.gesto=null
    if(n.salto)c.salta(n,1/fps)
    n.maglie[0].morphTargetInfluences[2]=n.molla??0
    vai(1/fps)
    if(f<0)continue
    const u=((n.salto?.t??2)-.38)/(.62*.91)
    const mano=punto('Hand'), e=punto('Forearm'), spalla=punto('UpperArm'), g=punto('Calf')
    const q = new Quaternion().fromArray(P.R,INDICE.R_Hand*4).normalize()
    const r = new Quaternion().fromArray(P.R,INDICE.R_UpperArm*4).normalize()
    const a=e.clone().sub(spalla), b=mano.clone().sub(e)
    assert(Math.abs(a.length()-P.L.braccio*P.scala)<.00001 && Math.abs(b.length()-P.L.avambraccio*P.scala)<.00001)
    polso=Math.max(polso,b.angleTo(punto('Finger2').sub(mano))*gradi)
    gamma=Math.max(gamma,b.angleTo(a)*gradi)
    flessione=Math.max(flessione,2*Math.acos(Math.min(1,Math.abs(P.q[INDICE.R_Hand*4+3])))*gradi)
    if(precedente) {
      vel=Math.max(vel,precedente.e.distanceTo(e)*fps)
      rotazione=Math.max(rotazione,precedente.q.angleTo(q)*fps/60*gradi)
      omero=Math.max(omero,precedente.r.angleTo(r)*fps/60*gradi)
    }
    precedente={q,e,r}
    if(u>.15&&u<1.3)ginocchio=Math.min(ginocchio,g.distanceTo(e),g.distanceTo(mano))
    if(u>.38&&u<.62) {
      const bordoMano=mano.applyMatrix4(matrice.copy(o.tavola.m[0]).invert())
      const d=bordoMano.clone().sub(V().set(sezione.w+.026*P.scala,sezione.sp*.5+.088*P.scala,0))
      scarto=Math.max(scarto,d.length()*1000)
      if (!contatti) {
        contatti=guanti.map((g,l)=>contatto(g,o,1,bordo(id,l?'medio':'vicino')))
        // Inviluppo conservativo della lamina alla vita, senza smussi.
        const pressioneDita=contatto(guanti[0],o,1,(p,dito)=>{
          const sopra=p.y-sezione.sp, sotto=-p.y
          return Math.max(p.x-sezione.w, dito===0 ? sopra : dito===5 ? Math.max(sopra,sotto) : sotto)
        })
        pressione=Math.min(...pressioneDita)
      }
    }
  }
  console.log(id,tipo,[polso,flessione,rotazione,omero,gamma,vel,ginocchio,scarto,pressione,...contatti.flat()].map(x=>x.toFixed(2)).join(' '))
  assert(polso < 57 && gamma < 108 && flessione < 85, 'angoli di polso e gomito')
  assert(rotazione < 13 && omero < 19 && vel < 4.7, 'continuità in stacco e in rientro')
  assert(ginocchio > .095 && scarto < .1, 'passaggio sul ginocchio e presa stabile')
  assert(Math.max(...contatti[0].slice(0,5)) < 1.8, 'cinque dita sul bordo vicino')
  assert(Math.max(...contatti[1].slice(0,5)) < 4, 'cinque dita sul bordo medio')
  assert(pressione > -2.5, 'pollice sul dorso e dita sotto la soletta')
  for(const g of guanti) g.dispose()
}
