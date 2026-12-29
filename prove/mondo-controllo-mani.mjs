// Node 24, nessun aggancio. Il gioco fornisce la sequenza originale.
// La proposta agisce soltanto su una copia locale dei pesi di ogni fotogramma.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { Box3, Ray, Vector3 } from 'three'
import { FERMO as F, modella, sarto } from '../src/folla.js'
import { AltriSciatori } from '../src/gente-pista.js'
import { maniAllaccio } from '../src/allaccio-tavola.js'

const git=(...args)=>execFileSync('git',args,{cwd:new URL('../',import.meta.url),encoding:'utf8'}).trimEnd()
const file='src/allaccio-tavola.js'
assert.equal(git('diff','--name-only','31238c81','7720dd02','--','src'),file)
assert(git('show','7720dd02:'+file).startsWith(git('show','31238c81:'+file)))
assert.equal(git('diff','7720dd02','--','src'),'','Serve la revisione isolata')
const V=()=>new Vector3()
const pesi=()=>new Float32Array(Object.keys(F).length-1)
const giunti=sarto.mosse(true,true).map(m=>sarto.giunti(m))
const mm=x=>Math.round(x*1000)/1000
const S=F.seduto-1, A=F.allaccia-1, P=F.spinta-1
assert.deepEqual([A,S,P],[5,6,7])
function coppia(w,nome){
  const b=w.slice()
  maniAllaccio({tavola:true},b,F)
  assert(b.every(v=>Number.isFinite(v) && v>=0))
  const diff=[]
  for(let i=0;i<w.length;i++) if(w[i]!==b[i]) diff.push([i,b[i]-w[i]])
  return {a:w,b,diff,nome}
}
function diretto(t){
  const w=pesi()
  w[A]=t
  w[S]=1-t
  const c=coppia(w,'seduta '+t)
  assert.equal(c.b[P],2*t*(1-t))
  assert.equal(c.b[S],(1-t)**2)
  assert.equal(c.b[A],t*t)
  if(t===0 || t===1) assert.deepEqual(c.a,c.b)
  return c
}
const curva=Array.from({length:33},(_,i)=>diretto(i/32))
const centro=curva[16]
function punto(w,leggi){
  const origine=leggi(giunti[0]), p=origine.clone()
  for(let i=0;i<w.length;i++) if(w[i])
    p.addScaledVector(leggi(giunti[i+1]).clone().sub(origine),w[i])
  return p.multiplyScalar(1000)
}
const riferimenti={
  anca:j=>j.anca,petto:j=>j.petto,ginocchio:j=>j.ginocchia[0],
  piede:j=>j.piedi[0].p,tavola:j=>j.tavola.p,polso:j=>j.mani[0]
}
function anatomia({a,b}){
  return Object.fromEntries(Object.entries(riferimenti).map(([nome,f])=>{
    const v=punto(a,f),u=punto(b,f)
    return [nome,{yA:mm(v.y),yB:mm(u.y),dy:mm(u.y-v.y),dz:mm(u.z-v.z),d:mm(v.distanceTo(u))}]
  }))
}
console.table(anatomia(centro))
assert.equal(anatomia(centro).anca.dy,350.5)
assert.equal(anatomia(centro).tavola.dz,-207.5)

// Tre partenze originali in piedi. Come controllo distinto si inizializza
// la 45 da seduta e si fa convergere la posa per 1 s prima del cambio di gesto.
function regia(i,hz,seduta){
  const a=Object.create(AltriSciatori.prototype)
  a.gesti=()=>{}
  const n={i,liv:1,fai:'allaccia',tavola:true,stato:'fermo',
    pesi:new Float32Array(pesi().length+1),
    maglie:[0,1,2].map(()=>({morphTargetInfluences:pesi()}))}
  if(seduta){
    n.fai='seduto'
    n.pesi[F.seduto]=1
    for(let k=0;k<hz;k++) a.muoviFermo(n,1/hz)
    console.log('Seduta iniziale',i,hz,n.pose.nome,n.pesi[F.seduto])
    n.fai='allaccia'
  }
  const passi=[]
  for(let f=1;f<=3*hz;f++){
    if(f===2*hz+1) n.fai='guarda'
    a.muoviFermo(n,1/hz)
    if(f<=(seduta?hz/2:2*hz)) assert.equal(n.pose.nome,'scarponi')
    const w=n.maglie[0].morphTargetInfluences.slice()
    assert.deepEqual(w,n.pesi.slice(1))
    passi.push({...coppia(w,[i,hz,f].join('/')),f,hz})
    for(const m of n.maglie) assert.deepEqual(m.morphTargetInfluences,w)
  }
  return passi
}
const casi=[3,45,87].flatMap(i=>[30,60].map(hz=>regia(i,hz,0)))
const sedute=[30,60].map(hz=>regia(45,hz,true))
function maxAnca(lista){
  const distanza=c=>punto(c.a,riferimenti.anca).distanceTo(punto(c.b,riferimenti.anca))
  return lista.reduce((p,c)=>distanza(c)>distanza(p)?c:p)
}
const fasi={ingresso:casi.flat().filter(c=>c.f<=2*c.hz),
  uscita:casi.flat().filter(c=>c.f>2*c.hz),
  seduta45:sedute.flat().filter(c=>c.f<=c.hz/2)}
for(const [nome,lista] of Object.entries(fasi)){
  const c=maxAnca(lista)
  console.log(nome,lista.length,'picco anca',c.nome,anatomia(c).anca,'peso 8 aggiunto',c.b[P]-c.a[P])
}

// Misure sulle posizioni dei vertici, con i delta relativi inviati al renderer.
function gruppi(g){
  const z=sarto.PARTE
  const nomi=g.userData.zone.map((v,i)=>{
    const parte=v>>6
    if(parte===z.busto) return (v&63)<2?'orlo':'busto'
    if(parte===z.tavola) return (v&63)<2?'tavola':'attacchi'
    if(parte===z.gamba) return 'gambe'
    if(parte===z.scarpa) return 'scarponi'
    if(parte===z.guanto) return 'guanti'
    if(parte===z.braccio) return 'maniche'
  })
  const indici=Object.fromEntries(['busto','orlo','gambe','scarponi','tavola','attacchi','guanti','maniche'].map(k=>[k,[]]))
  for(const [i,k] of nomi.entries()) if(k) indici[k].push(i)
  if(!indici.attacchi.length) delete indici.attacchi // livello 2, attaccoMorbido restituisce []
  for(const [k,I] of Object.entries(indici)) assert(I.length,k)
  return {nomi,indici}
}
function scarti(g,indici,c){
  const delta=g.morphAttributes.position
  const attivi=c.diff.map(([i,w])=>[delta[i].array,w])
  const picchi={}
  for(const [nome,I] of Object.entries(indici)){
    let max=0
    for(const i of I){
      let x=0,y=0,z=0
      for(const [p,w] of attivi){
        x+=p[3*i]*w
        y+=p[3*i+1]*w
        z+=p[3*i+2]*w
      }
      max=Math.max(max,x*x+y*y+z*z)
    }
    picchi[nome]=mm(Math.sqrt(max)*1000)
  }
  return picchi
}

const raggio=new Ray(), p=V()
function taglia(a,b){
  for(let i=0;i<3;i++){
    const d=raggio.direction.subVectors(a[(i+1)%3],a[i]).length()
    if(d<1e-8) continue
    raggio.origin.copy(a[i])
    raggio.direction.divideScalar(d)
    if(raggio.intersectTriangle(...b,false,p) && p.distanceTo(a[i])<d) return true
  }
  return false
}
function incroci(a,b){
  let n=0
  for(const f of a) for(const h of b)
    if(f.box.intersectsBox(h.box) && (taglia(f,h)||taglia(h,f))) n++
  return n
}
function campione(g,nomi,w){
  const attivi=Array.from(w.entries()).filter(([,v])=>v).map(([i,v])=>[g.morphAttributes.position[i],v])
  const q=V()
  const pos=nomi.map((k,i)=>{
    if(!k) return
    const v=V().fromBufferAttribute(g.attributes.position,i)
    for(const [m,t] of attivi) v.addScaledVector(q.fromBufferAttribute(m,i),t)
    return v
  })
  const gruppi={orlo:[],gambe:[],arti:[]}
  const I=g.index.array
  for(let j=0;j<I.length;j+=3){
    const nome=nomi[I[j]]
    const gruppo=gruppi[nome==='guanti'||nome==='maniche'?'arti':nome]
    if(!gruppo) continue
    const f=[pos[I[j]],pos[I[j+1]],pos[I[j+2]]]
    f.box=new Box3().setFromPoints(f)
    gruppo.push(f)
  }
  const minimo=k=>mm(65+1000*Math.min(...nomi.flatMap((nome,i)=>nome===k?[pos[i].y]:[])))
  return {braccia:incroci(gruppi.arti,gruppi.gambe),bordo:incroci(gruppi.orlo,gruppi.gambe),
    orloY:minimo('orlo'),sedutaY:minimo('gambe'),tavolaY:minimo('tavola')}
}
// Separa l'effetto del peso 8 dalla sottrazione comune dei due pesi laterali.
fasi.uscitaSolo8=fasi.uscita.map(c=>{
  const b=c.b.slice()
  for(const i of [F.pesoS-1,F.pesoD-1]) b[i]=c.a[i]
  return {...c,b,diff:c.diff.filter(([i])=>[A,S,P].includes(i))}
})
const picchi={}, tagli=[]
for(const corpo of [8,9]) for(const lod of [0,1,2]){
  const g=modella('fermo',corpo,lod), {nomi,indici}=gruppi(g)
  const valuta=w=>campione(g,nomi,w)
  assert.equal(g.morphTargetsRelative,true)
  if(corpo===8 && lod===0){
    const c=fasi.uscitaSolo8.find(c=>c.nome==='87/30/90')
    console.log('87 ritorno con sola curva',valuta(c.b))
  }
  const sottoinsieme=[...curva.filter((_,k)=>k%4===0),maxAnca(fasi.seduta45),
    maxAnca(fasi.ingresso),maxAnca(fasi.uscita),casi[4].at(-1)]
  const tot={corpo,lod,bracciaA:0,bracciaB:0,bordoA:0,bordoB:0}
  for(const c of sottoinsieme){
    const a=valuta(c.a), b=valuta(c.b)
    if(!lod && corpo===8 && (c===centro || c===sottoinsieme[9] || c===sottoinsieme.at(-1)))
      console.log(c.nome,{a,b})
    for(const k of ['braccia','bordo']){
      tot[k+'A']+=a[k]
      tot[k+'B']+=b[k]
    }
    if(!c.diff.length) assert.deepEqual(a,b)
  }
  tagli.push(tot)
  for(const [fase,campioni] of Object.entries({centro:[centro],...fasi})){
    // Le tre identità della regia appartengono alla taglia 8.
    if(corpo===9 && fase!=='centro') continue
    const max=picchi[fase]??={}
    for(const c of campioni){
      const scarto=scarti(g,indici,c)
      for(const [k,x] of Object.entries(scarto)) max[k]=Math.max(max[k]??0,x)
    }
  }
  g.dispose()
}
console.table(picchi)
console.table(tagli)
assert(tagli.some(t=>t.bracciaA>0))
assert(tagli.every(t=>t.bracciaB===0))
for(const x of Object.values(picchi.centro)) assert(x>0)
assert(picchi.seduta45.orlo>300 && picchi.seduta45.tavola>150)
assert(picchi.ingresso.orlo<2 && picchi.uscita.orlo>30 && picchi.uscitaSolo8.orlo<2)
