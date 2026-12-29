// node prove/ritmo-impianti.mjs — orologio della risalita breve con
// terreno pronto, caricamento in ritardo o nessuna risposta del mondo.
import assert from 'node:assert/strict'
import './giocatore-nodo.mjs'
const { imbarca, avanza } = await import('../src/salita.js')
function corsa(tipo,L,fps,attendi,copia) {
  const imp={tipo,L,piloni:[{s:300},{s:800}],corsa:{v:tipo==='cabinovia'?6:5},
    nome:tipo==='cabinovia'?'Racines-Giovo':'Saxner',punto:s=>[0,s],monte:[0,L],ux:0,uz:1}
  const s=imbarca(imp), dt=1/fps
  const d={metti(){}}, m={scalda(){},pronta:()=>s.t>=attendi}
  let t=0, arrivo, prima=-1, piuBreve=Infinity, inizio=0
  while(t<24){
    s.copiata=copia&&(s.attesa>0||!!s.taglia)
    const esito=avanza(s,dt,d,m)
    t+=dt
    if(s.k!==prima){
      if(prima>=0)piuBreve=Math.min(piuBreve,t-inizio)
      prima=s.k
      inizio=t
    }
    if(!arrivo&&s.k===s.scene.length-1)arrivo=t
    if(esito==='cima')break
  }
  assert(s.sciando && arrivo && s.k===s.scene.length-1)
  return [t,arrivo,piuBreve]
}
let prove=0, fuori=0
const stampa=n=>+n.toFixed(3)
for(const tipo of ['cabinovia','seggiovia'])for(const copia of [true,false]){
  const corse=[]
  for(const fps of [20,30,60,120])for(const attendi of [0,10,11,13,Infinity]){
    for(const L of tipo==='cabinovia'?[1600]:[900,1200])for(let i=0;i<6;i++){
      const q=corsa(tipo,L,fps,attendi,copia)
      corse.push(q)
      if(q[0]>15+1e-8||q[0]<9-1e-8||q[2]<1.45)fuori++
      prove++
    }
  }
  const uscita=corse.map(([t,a])=>t-a)
  console.log(tipo,copia?'dissolvenza':'senza copia',...[
    Math.min(...corse.map(q=>q[0])),Math.max(...corse.map(q=>q[0])),
    Math.min(...corse.map(q=>q[2])),Math.max(...uscita)
  ].map(stampa))
}
console.log({prove,fuori})
assert.equal(fuori,0)
