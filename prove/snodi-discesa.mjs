// node prove/snodi-discesa.mjs. Confronto facoltativo fra due versioni
// con PRIMA=/tmp/letture.json, poi DOPO=/tmp/letture.json.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { leggiNastro } from './nastri.mjs'
import { replica } from './conti.mjs'
import * as M from './tubo.mjs'
const { Anima }=await import('../src/anima.js')
const { Racchette }=await import('../src/racchette.js')
const prova=(ok,t)=>{if(!process.env.PRIMA) assert(ok,t)}
const cifra=n=>+n.toFixed(2)
const casi={
  curve:t=>({v:22,gradi:19,spigolo:50*Math.sin(5.4*t)}),
  slalom:t=>({v:15,gradi:14,spigolo:30*Math.sin(7.5*t)}),
  battuta:()=>({v:4,gradi:7,spigolo:0,batti:true}),
  ripartenza:()=>({v:2,gradi:0,spigolo:0,batti:true}),
  passo:()=>({v:2.5,gradi:0,spigolo:0}),
  passoCurva:t=>({v:3.7,gradi:0,spigolo:24*Math.sin(4*t)}),
}
const arti=i=>{
  const b=tu.atleta.braccia[i],g=tu.atleta.gambe[i]
  return {gomito:b.gomito,polso:b.polso,ginocchio:g.ginocchio,punta:tu.punti.punte[i],guanto:tu.guanti[i].mano.quaternion}
}
// I comandi reali sotto il tasto generano anche l'impulso fisico,
// via Racchette.passo, al 24% della remata.
for(const hz of [60,120])for(const [nome,f] of Object.entries(casi)){
  const a=new Anima(),r=new Racchette(),max={},prima=[{},{}]
  a.gioco=true
  let colpi=0
  for(let k=0;k<hz*2.7;k++){
    const t=k/hz,d={vy:0,racchette:r,...f(t)}
    if(d.batti&&(k===.6*hz||k===1.8*hz)) r.batti()
    if(r.passo(null,1/hz))colpi++
    const p=a.passo({...posaIdeale(d.spigolo),leva:true},d,1/hz)
    tu.applica(p)
    for(const i of [0,1]){
      const punti=arti(i)
      prova(punti.punta.y>.026,nome+' punta nella neve '+k)
      for(const [chi,v] of Object.entries(punti)){
        if(prima[i][chi]) {
          const precedente=prima[i][chi]
          const delta=chi==='guanto'?v.angleTo(precedente)*180/Math.PI:v.distanceTo(precedente)*1000
          max[chi]=Math.max(max[chi]??0,delta)
        }
        prima[i][chi]=v.clone()
      }
    }
  }
  console.log(nome,hz,...Object.entries(max).map(([k,v])=>k+' '+cifra(v)))
  assert.equal(colpi,['ripartenza','battuta'].includes(nome)?2:0)
  const raddoppio=hz/60
  prova(max.punta<650/raddoppio && max.guanto<28/raddoppio,nome+' scatto del bastone')
  prova(max.gomito<150/raddoppio && max.polso<200/raddoppio,nome+' scatto del braccio')
  prova(max.ginocchio<48/raddoppio,nome+' scatto del ginocchio')
}

// Il percorso di chi usa la fotocamera resta identico, fotogramma per fotogramma.
// I nastri di prova sono già nel progetto. Confrontiamo le pose calcolate senza
// salvare immagini o punti della fotocamera.
const risultati=[]
for(const nome of ['braccia','curve_ferme','misto']) {
  const {out}=replica(leggiNastro('prove/registrazioni/'+nome+'.gz'),M)
  assert(out.length>80,nome)
  let pose=0
  for(const gioco of [false,true]) {
    const a=new Anima(),r=new Racchette()
    a.gioco=gioco
    for(const [t,m] of out) {
      if(t<4000||!m.braccia)continue
      const posa={spigolo:0,piega:m.piegaPosa??(m.piegaS+m.piegaD)/2,
        angolazione:m.angolazione,bustoAvanti:m.bustoAvanti*1.4,giroSpalle:m.giroSpalle,
        avanti:0,base:Math.max(.6,Math.min(1.4,m.base/.85)),braccia:m.braccia,
        testaG:m.testaGiro,testaS:m.testaSu,testaL:m.testaLato,alzaS:m.alzaS,alzaD:m.alzaD}
      r.passo(m.braccia,1/60)
      const p=a.passo(posa,{spigolo:0,v:3,gradi:0,vy:0,racchette:r},1/60)
      assert(!p.paliAutomatici)
      tu.applica(p)
      for(const i of [0,1]) for(const v of Object.values(arti(i))) {
        const c=v.toArray()
        assert(c.every(Number.isFinite),nome)
        if(process.env.PRIMA||process.env.DOPO) risultati.push(...c)
      }
      pose++
    }
  }
  console.log(nome,pose,'pose da nastro')
  assert(pose>120,nome)
}
if(process.env.PRIMA) writeFileSync(process.env.PRIMA,JSON.stringify(risultati))
if(process.env.DOPO){
  const prima=JSON.parse(readFileSync(process.env.DOPO,'utf8'))
  assert.equal(prima.length,risultati.length)
  for(const [i,n] of risultati.entries())assert.equal(n,prima[i],'scostamento sul nastro al campione '+i)
  console.log(risultati.length,'coordinate e rotazioni invariate')
}
