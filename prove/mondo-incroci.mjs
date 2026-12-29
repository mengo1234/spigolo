// node prove/mondo-incroci.mjs — solo busto e pantaloni, confronto con 390d9e29.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { Box3, Ray, Triangle, Vector3 } from 'three'

const sorgenti=new Map()
// Congela anche il campo importato dai due capi. Il confronto storico
// precedente a questi archi usava il fianco comune della versione 8c3e85d3.
sorgenti.set(new URL('../src/fianco-leggero.js?congelato',import.meta.url).href,
  execFileSync('git',['show','8c3e85d3:src/fianco-leggero.js'],{encoding:'utf8'}))
for(const [query,rev] of [['?base','390d9e29'],['?orli','a8a2b11b'],['?fianco','cbba789f'],['?seduta','050e1d46'],['?primaCurva','9851413d'],['?primaArchi','303c8c44'],['?primaFianchi','8c3e85d3']]) for(const nome of ['bacino-sagome','pantaloni-sagome']){
  const file='src/'+nome+'.js'
  const codice=execFileSync('git',['show',rev+':'+file],{encoding:'utf8'})
  sorgenti.set(new URL('../'+file+query,import.meta.url).href,
    codice.replace("'./fianco-leggero.js'","'./fianco-leggero.js?congelato'").replace("'./bacino-sagome.js'","'./bacino-sagome.js"+query+"'"))
}
// Isola il vecchio taglio a parità di fianco, bacino e giacca.
const taglio=new URL('../src/pantaloni-sagome.js?taglio',import.meta.url).href
sorgenti.set(taglio,execFileSync('git',['show','8c3e85d3:src/pantaloni-sagome.js'],{encoding:'utf8'}))
const hook=registerHooks({load(url,c,next) {
  if(sorgenti.has(url)) return {format:'module',source:sorgenti.get(url),shortCircuit:true}
  const m=next(url,c)
  const {pathname,search}=new URL(url)
  if(pathname.endsWith('/folla.js')){
    let source=m.source.toString()
    if(search==='?taglio') source=source.replace("'./pantaloni-sagome.js'","'./pantaloni-sagome.js?taglio'")
    else if(search) source=source.replace(/(\.\/(?:bacino|pantaloni)-sagome\.js)'/g,"$1"+search+"'")
    return {...m,source:source+'\nexport { griglia,nuovoBanco,busto,gamba,bacino }'}
  }
  return m
}})
const base={...await import('../src/folla.js?base'),...await import('../src/bacino-sagome.js?base')}
const orli={...await import('../src/folla.js?orli'),...await import('../src/bacino-sagome.js?orli')}
const fianco={...await import('../src/folla.js?fianco'),...await import('../src/bacino-sagome.js?fianco')}
const seduta={...await import('../src/folla.js?seduta'),...await import('../src/bacino-sagome.js?seduta')}
const primaCurva={...await import('../src/folla.js?primaCurva'),...await import('../src/bacino-sagome.js?primaCurva')}
const primaFianchi={...await import('../src/folla.js?primaFianchi'),...await import('../src/bacino-sagome.js?primaFianchi')}
const primaArchi={...await import('../src/folla.js?primaArchi'),...await import('../src/bacino-sagome.js?primaArchi')}
const nuova={...await import('../src/folla.js'),...await import('../src/bacino-sagome.js')}
const taglioPrima={...await import('../src/folla.js?taglio'),...await import('../src/bacino-sagome.js')}
hook.deregister()

function superfici(mod,J,C,lod){
  const B=mod.nuovoBanco(), G=mod.nuovoBanco(), T=mod.nuovoBanco()
  mod.busto(T,J,C,lod)
  mod.bacino(B,J,C,lod,mod.griglia,0)
  for(const i of [0,1]) mod.gamba(G,J,C,i,lod)
  const F=mod.fianchi(J,C)
  return {B,G,T,F}
}
const V=()=>new Vector3()
function facce(B,filtro=()=>true){
  const pos=B.Z.map((_,j)=>V().fromArray(B.P,j*3))
  const f=[]
  for(let k=0;k<B.I.length;k+=3){
    if(!filtro(B.Z[B.I[k]])) continue
    const q=B.I.slice(k,k+3).map(i=>pos[i])
    q.box=new Box3().setFromPoints(q)
    f.push(q)
  }
  return f
}
const r=new Ray(), p=V()
function inter(a,b){
  for(let i=0;i<3;i++){
    r.origin.copy(a[i])
    const len=r.direction.subVectors(a[(i+1)%3],r.origin).length()
    if(len<1e-7) continue
    r.direction.divideScalar(len)
    if(r.intersectTriangle(...b,false,p)&&p.distanceTo(r.origin)<len)return true
  }
  return false
}
// Distanza necessaria per separare i due triangoli lungo la più favorevole
// delle loro normali. Misura locale delle coppie tagliate, non spessore del capo.
function profondita(a,b){
  const n=new Triangle(...a).getNormal(V())
  const d=b.map(x=>x.clone().sub(a[0]).dot(n))
  return Math.max(0,Math.min(Math.max(...d),-Math.min(...d)))
}
function misura({B,G,T},parte){
  const orlo=facce(T,z=>(z>>6)===parte && (z&63)<4)
  const sotto=[...facce(B),...facce(G)]
  let coppie=0,mm=0
  for(const a of orlo)for(const b of sotto){
    if(!a.box.intersectsBox(b.box) || !(inter(a,b)||inter(b,a))) continue
    coppie++
    mm=Math.max(mm,1000*Math.min(profondita(a,b),profondita(b,a)))
  }
  return {coppie,mm}
}
function faccia(m,j){
  const ind=m.I.slice(j,j+3)
  const t=new Triangle(...ind.map(i=>V().fromArray(m.P,3*i)))
  const n=ind.reduce((v,i)=>v.add(V().fromArray(m.N,3*i)),V())
  return {area:t.getArea(),luce:t.getNormal(V()).dot(n)}
}
// Sonda radiale dal bordo verso l'asse del busto. Un rialzo che scopre
// la vita può azzerare gli incroci lasciando il vuoto fra i due capi.
function scoperti({F,T,B,G},lod){
  const sotto=[...facce(B),...facce(G)]
  let fuori=0
  for(let i=0;i<[18,10,6][lod];i++){
    r.origin.fromArray(T.P,T.I[6*i]*3)
    r.direction.subVectors(F.O,r.origin)
    r.direction.addScaledVector(F.su,-r.direction.dot(F.su)).normalize()
    if(!sotto.some(q=>r.intersectTriangle(...q,false,p))) fuori++
  }
  return fuori
}
function integrita(a,b){
  for(const k of ['B','T','G']){
    const x=a[k],y=b[k]
    for(const nome of ['I','Z','U','L']) assert.deepEqual(y[nome],x[nome])
    assert.equal(x.P.length,y.P.length)
    assert(y.N.every(Number.isFinite) && y.P.every(Number.isFinite))
    for(let j=0;j<x.I.length;j+=3){
      const da=faccia(x,j),a=faccia(y,j)
      // Al polo della griglia due vertici condividono lo stesso punto.
      // Il residuo trigonometrico (~3e-18 m) non definisce una normale.
      const polo=m=>V().fromArray(m.P,3*m.I[j]).distanceTo(V().fromArray(m.P,3*m.I[j+2]))<1e-14
      if(k==='B' && da.area<1e-16 && polo(x)){
        assert(a.area<1e-16 && polo(y),'polo del bacino aperto '+j/3)
        continue
      }
      if(da.area>1e-8) assert(a.area>1e-8)
      if(da.luce>1e-6) assert(a.luce>0,'nuova faccia rovesciata '+k+' '+j/3)
    }
  }
}

const esiti=[], cambi=[]
let variati=0, casi=0, rotola=0, bordo=0, cintura=0
for(const id of [8,0,2,5]) for(const fermo of [false,true]){
  const C=nuova.officina.CORPI[id]
  const pose=nuova.sarto.mosse(C.tavola,fermo)
  for(const [k,posa] of pose.entries()) for(const lod of [0,1,2]){
    const a=superfici(base,base.sarto.giunti(posa),C,lod)
    const c=superfici(orli,orli.sarto.giunti(posa),C,lod)
    const modifica=!fermo && (id===8 ? k===5 || k===7 || k===8 : k>=7 && k<=9)
    const reale=superfici(primaArchi,primaArchi.sarto.giunti(posa),C,lod)
    const intermedia=superfici(taglioPrima,taglioPrima.sarto.giunti(posa),C,lod)
    const candidata=superfici(nuova,nuova.sarto.giunti(posa),C,lod)
    // I confronti storici più sotto conservano tutte le identità originali.
    // Verifica anche il nuovo taglio contro la giacca corrente sulle 528 pose.
    assert.deepEqual(candidata.T,intermedia.T)
    assert.deepEqual(candidata.B,intermedia.B)
    assert.deepEqual(misura(candidata,nuova.sarto.PARTE.busto),{coppie:0,mm:0},[id,fermo,k,lod].join('/'))
    if(lod || C.tavola || (fermo ? k===7 : k>=4 && k<=9))assert.deepEqual(candidata.G,intermedia.G)
    else {
      integrita(intermedia,candidata)
      assert(scoperti(candidata,lod)<=scoperti(intermedia,lod))
    }
    const estremita=id===8 ? fermo && [6,7].includes(k) : !fermo && [8,9].includes(k)
    // L'orlo risponde anche al carico laterale. Isola il vecchio confronto
    // sugli stessi pantaloni e verifica poi la nuova superficie in curva.
    const curva=!C.tavola && (fermo ? [1,8,14] : [0,1,2,3,15,16]).includes(k)
    const ora=curva ? superfici(primaCurva,primaCurva.sarto.giunti(posa),C,lod) : estremita ? superfici(seduta,seduta.sarto.giunti(posa),C,lod) : reale
    // Ripeti tutte le verifiche di cbba789f sulle superfici originali in caduta.
    const b=superfici(fianco,fianco.sarto.giunti(posa),C,lod)
    const parte=nuova.sarto.PARTE.busto
    const prima=misura(a,parte), dopo=misura(b,parte)
    const nome=[id,fermo?'fermo':'scia',k,lod].join('/')
    assert.equal(dopo.coppie,0,nome)
    assert.equal(dopo.mm,0,nome)
    if(!prima.coppie || (id===8 && !fermo && k===25)) {
      for(const capo of ['B','G','T']) assert.deepEqual(c[capo],a[capo],nome+' '+capo)
    } else {
      integrita(a,b)
      assert(scoperti(b,lod)<=scoperti(a,lod),nome+' cintura scoperta')
      esiti.push({nome,...prima})
    }
    // La giacca e tutte le correzioni storiche rimangono identiche, normali incluse.
    assert.deepEqual(b.T,c.T,nome+' busto')
    const sagoma=lod===0 && id!==8 && (fermo ? k!==7 : k<=3 || (k>=9 && k<=23))
    if(prima.coppie || !sagoma){
      for(const capo of ['B','G']) assert.deepEqual(b[capo],c[capo],nome+' '+capo)
    } else {
      integrita(c,b)
      assert(scoperti(b,lod)<=scoperti(c,lod),nome+' cintura scoperta')
      let mm=0
      for(const capo of ['B','G']){
        const x=c[capo],y=b[capo]
        for(let i=0;i<x.P.length;i+=3){
          const d=V().fromArray(x.P,i).distanceTo(V().fromArray(y.P,i))*1000
          mm=Math.max(mm,d)
        }
      }
      assert(mm>0 && mm<14,nome+' spostamento in mm '+mm)
      cambi.push({nome,mm})
    }
    if(modifica){
      const attuale=misura(ora,parte)
      assert.deepEqual(attuale,{coppie:0,mm:0},nome)
      assert.deepEqual(ora.G,b.G,nome+' gambe')
      if(k===9 || (id===8 && k===7)) assert.deepEqual(ora.B,b.B,nome+' bacino')
      integrita(b,ora)
      if(prima.coppie) integrita(a,ora)
      assert(scoperti(ora,lod)<=scoperti(b,lod),nome+' cintura scoperta')
      const massimo=capo=>{
        const x=b[capo].P, y=ora[capo].P
        let mm=0
        for(let i=0;i<x.length;i+=3) mm=Math.max(mm,1000*Math.hypot(x[i]-y[i],x[i+1]-y[i+1],x[i+2]-y[i+2]))
        return mm
      }
      bordo=Math.max(bordo,massimo('T'))
      cintura=Math.max(cintura,massimo('B'))
      rotola++
    } else {
      for(const capo of ['T','B','G']) assert.deepEqual(ora[capo],b[capo],nome+' '+capo)
    }
    if(curva){
      const inizio=superfici(primaFianchi,primaFianchi.sarto.giunti(posa),C,lod)
      integrita(inizio,reale)
      assert(scoperti(reale,lod)<=scoperti(inizio,lod),nome+' copertura rispetto a 8c3e85d3')
    }
    if(estremita || curva){
      assert.deepEqual(misura(reale,parte),{coppie:0,mm:0},nome)
      for(const capo of ['B','G']) assert.deepEqual(reale[capo],ora[capo],nome+' '+capo)
      integrita(ora,reale)
      if(prima.coppie) integrita(a,reale)
      assert(scoperti(reale,lod)<=scoperti(ora,lod),nome+' cintura scoperta')
    }
    // Ripeti con il fianco in produzione, comprese le pose fuori curva.
    const inizio=superfici(primaFianchi,primaFianchi.sarto.giunti(posa),C,lod)
    assert(scoperti(candidata,lod)<=scoperti(inizio,lod),nome+' vita rispetto a 8c3e85d3')
    integrita(reale,intermedia)
    assert.deepEqual(misura(intermedia,parte),{coppie:0,mm:0},nome+' solo fianco')
    assert(scoperti(intermedia,lod)<=scoperti(reale,lod),nome+' vita dopo fianco')
    const cambia=['B','G','T'].some(k=>candidata[k].P.some((x,i)=>x!==reale[k].P[i]))
    if(cambia)variati++
    assert.deepEqual(misura(candidata,parte),{coppie:0,mm:0},nome+' variante attuale')
    integrita(reale,candidata)
    assert(scoperti(candidata,lod)<=scoperti(reale,lod),nome+' vita scoperta dopo raccordo')
    casi++
  }
}
assert.equal(cambi.length,99)
console.log({sagome:cambi.length,massimoMm:Math.max(...cambi.map(x=>x.mm))})
assert.equal(rotola,36)
assert(bordo<=65.001 && cintura<61)
console.log({rotola,bordo,cintura})
assert.equal(casi,528)
assert(variati>0 && variati<casi)
console.log({variati})
assert.equal(esiti.length,28)
assert.equal(esiti.reduce((tot,x)=>tot+x.coppie,0),824)
for(const k of ['coppie','mm'])console.log(k,esiti.sort((a,b)=>b[k]-a[k]).slice(0,3))
console.log({casi,corretti:esiti.length,coppie:0,mm:0})

export { seduta, nuova, superfici, misura, faccia }
