// node prove/mondo-spinta.mjs [--misura]
// Due spinte come nel film mondo-film-polsi. Il tempo della fase viene da Racchette.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { Anima } = await import('../src/anima.js')
const { Racchette } = await import('../src/racchette.js')
const gradi=180/Math.PI, misura=process.argv.includes('--misura')

function serie(hz,ritmo) {
  const a=new Anima(), r=new Racchette(), dt=1/hz
  a.gioco=true
  const tiri=[0,0,0,0], estremi={}, prec=[], impulsi=[], appoggi=[0,0]
  function nota(k,x) {
    assert(Number.isFinite(x),k)
    estremi[k]=Math.max(estremi[k]??0,x)
  }
  for(let f=0;f<=2*hz;f++) {
    if(f===hz/5 || f===hz+hz/5) r.batti(ritmo)
    if(r.passo(null,dt)) impulsi.push(f)
    const p=a.passo(posaIdeale(0),{spigolo:0,v:4,gradi:5,vy:0,mondo:true,racchette:r},dt)
    tu.applica(p)
    for (const [i,b] of tu.atleta.braccia.entries()) {
      const o=b.gomito.clone().sub(b.spalla), av=b.polso.clone().sub(b.gomito)
      const g=tu.guanti[i].mano, asta=tu.bastoni[i]
      const presa=new Vector3().setFromMatrixPosition(tu.dita.dove(i,'bastone'))
      assert(Math.abs(o.length()-tu.atleta.lun.om)<1e-6 && Math.abs(av.length()-tu.atleta.lun.av)<1e-6)
      assert(presa.distanceTo(asta.position)<1e-6 && g.quaternion.angleTo(asta.quaternion)<1e-6)
      nota('polso',new Vector3(0,0,-1).applyQuaternion(g.quaternion).angleTo(av)*gradi)
      const y=tu.punti.punte[i].y
      assert(y>=.02999)
      if(y<.031 && p.spinge>.74) appoggi[i]++
      const u=r.rema
      const prima=prec[i]
      if (prima && u>0) {
        const scala=hz/60
        const busto=p.bustoAvanti
        const flessione=o.angleTo(av)*gradi
        const fase=u<.55?'tiro':'rientro'
        nota(fase+'Om',o.angleTo(prima.o)*gradi*scala)
        nota(fase+'Av',av.angleTo(prima.av)*gradi*scala)
        nota(fase+'E',b.gomito.distanceTo(prima.e)*1000*scala)
        if(u>.56) {
          nota('secondaFlessione',busto-prima.minimo)
          nota('piccoGomito',flessione)
          nota('rientroP',b.polso.distanceTo(prima.p)*1000*scala)
        }
        if (u>.25 && u<.56) {
          const j=(f>=hz ? 2 : 0)+i
          tiri[j]=Math.max(tiri[j],prima.inizio-flessione)
        }
      }
      prec[i]={o,av,e:b.gomito.clone(),p:b.polso.clone(),
        minimo:u>.56?Math.min(prima.minimo,p.bustoAvanti):p.bustoAvanti,
        inizio:u>.25?prima.inizio:o.angleTo(av)*gradi}
    }
  }
  estremi.estensioneMin=Math.min(...tiri)
  console.log(hz,ritmo,impulsi,appoggi,JSON.stringify(estremi,(_,v)=>typeof v==='number' ? +v.toFixed(2) : v))
  const primo=Math.floor(.24*(ritmo ? .42 : .78)*hz)+hz/5
  assert.deepEqual(impulsi,[primo,primo+hz])
  assert(Math.min(...appoggi)>0)
  assert(estremi.polso<=35)
  if (misura) return
  assert(estremi.estensioneMin>6, 'gomito rigido durante il tiro')
  assert(estremi.secondaFlessione<2, 'secondo carico durante il ritorno')
  assert(estremi.rientroAv<(ritmo ? 14 : 8))
  assert(estremi.rientroP<(ritmo ? 125 : 72))
}

for (const hz of [30,60,120]) for (const ritmo of [0,1]) serie(hz,ritmo)

// Una lettura della camera prende il posto della spinta senza attendere
// il rientro automatico, anche invertendo direzione nel frame successivo.
const a=new Anima(), r=new Racchette()
a.gioco=true
const libera=a.passo(posaIdeale(0),{spigolo:0,v:4,gradi:5,vy:0,racchette:{forza:0}},1/60)
assert(Number.isFinite(libera.bustoAvanti))
r.batti(0)
for (let f=0;f<31;f++) {
  r.passo(null,1/60)
  tu.applica(a.passo(posaIdeale(0),{spigolo:0,v:4,gradi:5,vy:0,mondo:true,racchette:r},1/60))
}
for (const x of [.48,-.48]) {
  const braccia={sopraS:[-.4,-.7,.6],sopraD:[.4,-.7,.6],sottoS:[-.2,.1,.97],sottoD:[x,.1,.87]}
  const p=a.passo({...posaIdeale(0),braccia},{spigolo:0,v:4,gradi:5,vy:0},1/60)
  assert(!p.paliAutomatici)
  tu.applica(p)
  const b=tu.atleta.braccia[1]
  assert(b.polso.clone().sub(b.gomito).normalize().distanceTo(new Vector3(x,.1,-.87).normalize())<1e-6)
}
