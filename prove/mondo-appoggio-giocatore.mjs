// Confronto a parità di sequenza. L'import esegue anche tutte le soglie di 2e5bea22.
import assert from 'node:assert/strict'
import { avvia, serie, misura, base, quota } from './mondo-puntali-pendio.mjs'

// Alterna le esclusioni con un colpo già in corso. La posa della webcam
// deve tornare identica dal primo quadro, anche nelle articolazioni.
const { Anima: Prima }=await import('../src/anima.js?base')
const { Anima }=await import('../src/anima.js')
const { Racchette }=await import('../src/racchette.js')
const { posaIdeale }=await import('./giocatore-nodo.mjs')
const r=new Racchette(), a=new Prima(), b=new Anima()
let escluse=0, attive=0
for(let f=0;f<144;f++){
  if(f%30===0) r.accoda(1)
  r.passo(null,1/60)
  const k=f%12, p={...posaIdeale(0),leva:k!==1 && k!==10}
  if(!p.leva) {
    p.braccia=structuredClone(p.braccia)
    p.braccia.sopraS[1]=-.45-.2*Math.sin(f)
    if(k===10) delete p.leva
  }
  a.gioco=b.gioco=k!==2
  const d={attrezzo:k===3?'tavola':k===4?'piedi':k===9?undefined:'sci',
    gradi:5,spigolo:0,mondo:true,racchette:r,aria:k===7 ? .13 : 0,caduta:k===8,
    v:k===5?9:3,raccolto:k===6?1:0,vy:0}
  const x=a.passo(p,d,1/60), y=b.passo(p,d,1/60)
  assert.deepEqual({...a},{...b})
  if(k!==0 && k!==11 || !r.rema) {
    assert.deepEqual(y,x,'esclusione '+k+' al quadro '+f)
    escluse++
  } else if(y.quotaAsta) attive++
}
assert(escluse>=120 && attive>0)
console.log({escluse,attive})

const impulsi=d=>d.filter(p=>p.impulso).map(p=>p.f)
for(const [v,hz] of [[3,60],[3,30],[3,120],[2,60],[4,60],[5,60],[6,60],[6.5,60],[7,60]]){
  async function prova(modo){
    await avvia(modo,hz,v)
    return serie(5,hz)
  }
  const storico=v===3 && hz===60
  const prima=storico ? base : await prova('base')
  const gioco=await prova('gioco')
  assert.deepEqual(impulsi(gioco),impulsi(prima))
  assert.equal(impulsi(gioco).length,2)
  for(const [f,{punte,quota,...p}] of gioco.entries()){
    const {punte:a,quota:b,...r}=prima[f]
    assert.deepEqual(p,r,'comandi e posa salvo braccia e quota al quadro '+f)
    if(v>=7) assert.deepEqual(gioco[f],prima[f])
  }
  for(const impulso of impulsi(gioco)) for(const i of [0,1]){
    const a=impulso-Math.round(.15*hz), b=impulso+Math.round(.25*hz)
    const intervallo=d=>d.slice(a,b).filter(p=>p.punte[i].mesh<=1)
    const contatto=intervallo(gioco)
    const x=misura(prima,i,a,b), y=misura(gioco,i,a,b)
    if(v<7) assert(y.max<x.max && y.totale<x.totale)
    if(v<=6) {
      assert.equal(contatto[0]?.f,impulso,'inizio contatto '+[v,hz,impulso,i])
      assert.equal(contatto.at(-1).f-impulso+1,contatto.length)
      assert(y.min<1)
    }
    if(storico){
      const o=misura(quota,i,a,b)
      const u=impulso===23?24:66, z=impulso===23?29:71
      const cammino=d=>d.slice(u+1,z+1).reduce((somma,p)=>somma+p.punte[i].passo,0)
      console.log('comune',i,impulso,cammino(quota).toFixed(2),cammino(gioco).toFixed(2))
      assert(y.totale<o.totale && y.max<42 && cammino(gioco)<cammino(quota))
      assert(contatto.length>=6)
      assert(intervallo(quota)[0].f<impulso)
      const passo=d=>d[impulso].punte[i].passo
      assert(passo(gioco)<passo(prima))
    }
    console.log('gioco',v,hz,impulso,i,contatto[0]?.f??"-",contatto.at(-1)?.f??"-",
      'mm',...[x.totale,y.totale,x.max,y.max,y.min,gioco[impulso].punte[i].passo].map(n=>n.toFixed(2)))
  }
}
