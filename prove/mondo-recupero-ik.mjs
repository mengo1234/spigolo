// Node 24. Isola il cambio di traiettoria a parità di presa, terreno e simulazione.
import { Line3, Vector3 } from 'three'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { prova } from './mondo-puntali-accelerazione.mjs'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { Anima }=await import('../src/anima.js')
const source=execFileSync('git',['show','9dd547fa:src/sciatore.js'],{cwd:import.meta.dirname,encoding:'utf8'})
const hook=registerHooks({load(url,c,next){
  if(url.endsWith('/sciatore.js?deriva')) return {format:'module',source,shortCircuit:true}
  return next(url,c)
}})
const {Sciatore}=await import('../src/sciatore.js?deriva')
const Base=new Sciatore('tu')
await Base.pronto
hook.deregister()

const gradi=180/Math.PI
function serie(hz,sci,segno,t) {
  const campioni=[]
  const dati=prova(segno,sci,'s-'+sci,hz,t,(a,p,d)=>{
    const f=campioni.length
    const lati=a.atleta.braccia.map(({spalla,gomito,polso},i)=>{
      const ginocchio=a.atleta.W[i?'R_Calf':'L_Calf'].p.clone()
      const om=gomito.clone().sub(spalla), av=polso.clone().sub(gomito)
      const vicino=new Line3(gomito,polso).closestPointToPoint(ginocchio,true,new Vector3())
      const precedente=campioni.at(-1)?.[i]
      const osso=n=>a.atleta.W[(i?'R_':'L_')+n].D.clone().normalize()
      const omero=osso('UpperArm'), radio=osso('Forearm')
      const mano=a.guanti[i].mano.quaternion.clone()
      const velocita=(nome,v)=>precedente ? precedente[nome].angleTo(v)*gradi*hz : 0
      return {f,i,v:d.v,fase:d.racchette.rema,quota:p.quotaAsta,ginocchio,om,av,mano,omero,radio,
        U:velocita('omero',omero),R:velocita('radio',radio),
        polso:polso.clone(),gomito:gomito.clone(),spalla:spalla.clone(),
        P:1000*polso.distanceTo(ginocchio),G:1000*gomito.distanceTo(ginocchio),
        A:1000*vicino.distanceTo(ginocchio),O:velocita('om',om),F:velocita('av',av),M:velocita('mano',mano)}
    })
    campioni.push(lati)
  })
  return campioni.flat().map(b=>({...b,impulso:dati[b.f].impulso,h:dati[b.f].punte[b.i].h}))
}

function confronto(hz,sci,segno) {
  const prima=serie(hz,sci,segno,Base), dopo=serie(hz,sci,segno,tu)
  const impulsi=dopo.filter(b=>!b.i && b.impulso).map(b=>b.f)
  assert.equal(impulsi.length,4)
  return dopo.map((b,j)=>{
    const a=prima[j]
    for(const k of ['spalla','ginocchio','fase','v','impulso']) assert.deepEqual(b[k],a[k])
    const delta=b.polso.distanceTo(a.polso)+b.gomito.distanceTo(a.gomito)
    const escluso=!(b.quota<.03) || b.v>=7
    assert(['P','G','A','O','F','M','U','R','h'].every(k=>Number.isFinite(b[k]) && Number.isFinite(a[k])))
    if(b.fase>=.54) assert.equal(delta,0)
    if(escluso) {
      assert.equal(delta,0)
      assert.deepEqual(b.mano,a.mano)
      assert.equal(b.h,a.h)
    }
    const colpo=impulsi.filter(f=>f<=b.f).length
    return {a,b,delta,escluso,colpo,sci,segno}
  })
}
const posizione=({b,sci,segno})=>sci[0]+segno+'/'+b.f+(b.i?'D':'S')+'@'+b.v.toFixed(3)+'/'+b.fase.toFixed(3)
// Distanze in mm dal centro del ginocchio dello stesso lato. P polso, G gomito, A segmento.
// Gradi/s nel riferimento dello sciatore. O/F direzioni, M mano, U/R ossa con torsione.
// Per ogni misura, estremo base, coppia all'estremo IK e coppia al peggior delta.
function riepilogo(nome,righe) {
  console.log(nome)
  for(const k of 'PGAOFMUR') {
    const s='PGA'.includes(k)?-1:1
    const max=fn=>righe.reduce((x,y)=>s*fn(y)>s*fn(x)?y:x)
    const a=max(r=>r.a[k]), b=max(r=>r.b[k]), d=max(r=>r.b[k]-r.a[k])
    const coppia=r=>r.a[k].toFixed(2)+'>'+r.b[k].toFixed(2)+' '+posizione(r)
    console.log(k,a.a[k].toFixed(2),posizione(a),coppia(b),'delta',coppia(d))
  }
}


// Interrompi una presa già attiva. Le esclusioni devono valere dal primo quadro.
function interruzioni(hz) {
  const M={altezza:(x,z)=>.08*z,normale:()=>new Vector3(0,1,-.08).normalize()}
  function posa(t,p) {
    t.applica(structuredClone(p))
    t.colloca(0,0,M,0)
    return t.atleta.braccia.map(({polso,gomito},i)=>[polso.toArray(),gomito.toArray(),
      t.punti.punte[i].toArray(),t.guanti[i].mano.matrixWorld.toArray(),t.bastoni[i].matrixWorld.toArray()])
  }
  const casi=['fotocamera','lezione','tavola','piedi','veloce','uovo','aria','caduta','senza leva']
  for(const caso of casi) {
    const anima=new Anima()
    anima.gioco=true
    for(const f of [0,1]) {
      const tipo=f ? caso : ''
      const p={...posaIdeale(0),leva:tipo!=='fotocamera'}
      if(tipo==='senza leva') delete p.leva
      if(!p.leva) {
        p.braccia=structuredClone(p.braccia)
        p.braccia.sopraS[1]=-.45
      }
      anima.gioco=tipo!=='lezione'
      const d={attrezzo:['tavola','piedi'].includes(tipo)?tipo:'sci',gradi:5,spigolo:0,mondo:true,
        v:tipo==='veloce'?7:3,raccolto:tipo==='uovo'?1:0,aria:tipo==='aria' ? .13 : 0,
        caduta:tipo==='caduta',vy:0,racchette:{rema:.25+f/hz,forza:1,moto:1,passi:1,ritmo:0}}
      const q=anima.passo(p,d,1/hz)
      const x=posa(Base,q), y=posa(tu,q)
      if(!f) assert(tu.morsi?.[0] && tu.morsi[1],caso)
      else {
        assert.deepEqual(y,x,caso)
        assert.equal(tu.morsi,null,caso)
      }
    }
  }
  console.log('Interruzioni',hz,casi.length)
}

for(const hz of [30,60,120]) {
  interruzioni(hz)

  const righe=[]
  for(const sci of ['cresta','fuorivia']) for(const segno of [1,-1])
    righe.push(...confronto(hz,sci,segno))
  console.log(hz,'impulsi',righe.filter(r=>r.b.impulso && !r.b.i && r.sci==='cresta' && r.segno===1).map(r=>r.b.f),
    'esclusi',righe.filter(r=>r.escluso).length,'modificati',righe.filter(r=>r.delta>0).length)
  riepilogo('intero',righe)
  riepilogo('recupero',righe.filter(({b})=>b.fase>=.54))
  if (process.argv.includes('--dettaglio')) {
    for (const r of righe) if (r.colpo===4 && r.sci==='fuorivia' && !r.b.i && r.b.fase<.40)
      console.log(posizione(r),r.delta.toFixed(4),...[r.a.O,r.b.O,r.a.F,r.b.F,r.a.R,r.b.R,r.b.h].map(x=>x.toFixed(2)))
  }
  riepilogo('quarto',righe.filter(r=>r.colpo===4))

}
