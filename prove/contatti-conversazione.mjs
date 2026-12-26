// node prove/contatti-conversazione.mjs — maglie vicine nello spazio del tavolo.
import { Quaternion } from 'three'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { carica, cuci, INDICE, datiOssa as D } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { Persone } from '../src/persone.js'
import { gestoSorso } from '../src/gesto-sorso.js'

const rete=globalThis.fetch
try{
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await carica()
}finally{globalThis.fetch=rete}

function maglia(spec){
  const capi=spec.capi.filter(q=>['giacca','maglione','piumino','mani','guanti'].includes(q.n))
  const g=cuci([{...spec,capi,riga:0}],0)
  const { position, ossa4, pesi4 }=g.attributes
  const p=position.array,o=ossa4.array,w=pesi4.array
  const busto=[],braccia=[],usati=new Set(g.index.array)
  for(let i=0;i<position.count;i++){
    if(!usati.has(i))continue
    const a=4*i
    let j=a
    for(let k=a+1;k<a+4;k++)if(w[k]>w[j])j=k
    const osso=o[j]
    if(osso===0||osso===1||osso===10||osso===11)busto.push(i)
    if(osso>=16&&osso<=32||osso>=35&&osso<=51){
      const lato=+(osso>=35),tipo=osso-19*lato
      braccia.push([i,lato,tipo===16?'manica':tipo===17?'mano':'dita'])
    }
  }
  assert(busto.length&&braccia.length)
  let x,y,z
  function porta(i){
    const u=p[i*3],v=p[i*3+1],b=p[i*3+2]
    x=y=z=0
    for(let a=i*4;a<i*4+4;a++)if(w[a]){
      const j=12*o[a],r=w[a]/255
      x+=r*(D[j]*u+D[j+1]*v+D[j+2]*b+D[j+3])
      y+=r*(D[j+4]*u+D[j+5]*v+D[j+6]*b+D[j+7])
      z+=r*(D[j+8]*u+D[j+9]*v+D[j+10]*b+D[j+11])
    }
  }
  const N=16,C=[],S=[],sezioni=new Float32Array(128*N)
  for(let j=0;j<N;j++){C[j]=Math.cos(j*2*Math.PI/N);S[j]=Math.sin(j*2*Math.PI/N)}
  return (q,presa,caso,tavolo,corpo)=>{
    // Inviluppo convesso a sezioni alte 16 mm con 16 direzioni radiali.
    if(corpo){
      sezioni.fill(-Infinity)
      for(const i of busto){
        porta(i)
        const h=Math.floor(y/.016)*N
        for(let j=0;j<N;j++)sezioni[h+j]=Math.max(sezioni[h+j],x*C[j]+z*S[j])
      }
    }
    for(let n=0;n<braccia.length;n++){
      const a=braccia[n],i=a[0],lato=a[1],tipo=a[2]
      if(lato===presa)continue
      porta(i)
      if(tavolo&&z>=tavolo.inizio&&z<=tavolo.fine&&Math.abs(x)<tavolo.metà){
        const dist=y-tavolo.alto
        if(dist<(q[tipo]??1)){q[tipo]=dist;q[tipo+'Caso']=caso+' '+lato+' '+z.toFixed(2)}
      }
      if(corpo){
        const h=Math.floor(y/.016)*N
        let d=1
        for(let j=0;j<N&&d>0;j++)d=Math.min(d,sezioni[h+j]-x*C[j]-z*S[j])
        if(d>0){
          const nome=tipo==='manica'?'braccio':'palmo'
          if(d>(q[nome]??0)){q[nome]=d;q[nome+'Caso']=caso+' '+lato+' '+[x,y,z].map(v=>v.toFixed(2)).join(' ')}
        }
      }
    }
  }
}

// Lo stesso attacco delle panche di terrazza.js e gli spessori di edile.js.
// C'è un dislivello fino a 2 mm tra le assi. La prova usa il bordo alto.
const largo={centro:.76,inizio:.35,fine:1.17,alto:.7845,metà:1}
const stretto={centro:.53,inizio:.27,fine:.79,alto:.7695,metà:1.1}
const esiti={}
const ossa=['L_Clavicle','R_Clavicle','L_UpperArm','R_UpperArm','L_Forearm','R_Forearm','L_Hand','R_Hand']
const rot=ossa.map(()=>new Quaternion()),attuale=new Quaternion()
const picchi={spalla:0,braccio:0,gomito:0,polso:0}
for(const [tipo,seme,bicchiere,mani,libere] of [['sciatore',15,-1,'conserte'],['sciatrice',7,-1,'tasche'],['piumino',1,1],['montanaro',2,0],['sciatore',6,-1,undefined,true]]){
  const spec=vesti(tipo,seme),misura=maglia(spec)
  for(const gesto of [0,1,2])for(const seduto of [true,false]){
    const piano=(gesto+seme)%2?largo:stretto
    const c=new Corpo(new Posa(spec.forma,spec.scala),seme)
    c.suolo=()=>0
    const hz=30,dt=1/hz
    const m={fa:'parla',quota:.472,tavolo:.783,centro:{x:.08,y:1.3,z:piano.centro},bicchiere,mani,libere,b:0}
    const p={cose:bicchiere<0?[]:[{lato:bicchiere?'R':'L',tipo:bicchiere?'boccale':'vino'}],pieno:.8,
      corpo:c,gruppo:{ostacoli:[],calma:1},rif:{stato:'fugge'},meta:{x:12*(gesto-1),z:-12},
      seme,t:0,tf:0,m,vf:3.7,reaz:'fugge',d:{giro:0}}
    const avvio=6+gesto-seme%3, ritmo=seduto?.09:.11, tempo=.5/ritmo
    for(let f=-hz;f<Math.round(tempo*hz)+(seduto?1.4:3)*hz;f++){
      const u=f/hz,t=(avvio-c.s*(seduto?.40:.31))/ritmo+u
      const alza=seduto&&u>=tempo+.75
      if(alza){p.t=t;c.siede=0;Persone.prototype.scappa(p,dt)}
      else if(seduto)gestoSorso(c,t,m,p)
      else {AZIONI.parla(c,t,m);if(bicchiere>=0)gestoSorso(c,t,m,p,'parla')}
      const campione=alza||seduto&&f%3===0||f%6===0
      c.quadro(dt,campione?0:-1)
      for(let j=0;j<ossa.length;j++){
        attuale.fromArray(c.posa.q,4*INDICE[ossa[j]]).normalize()
        if(alza){
          const nome=['spalla','braccio','gomito','polso'][j>>1]
          picchi[nome]=Math.max(picchi[nome],rot[j].angleTo(attuale)*180/Math.PI*hz/60)
        }
        rot[j].copy(attuale)
      }
      const nome=alza?'alzata':seduto?(f<0?'ascolto':'seduto'):(u<tempo&&u>0?'gesto':'attesa')
      if(campione)misura(esiti[nome]??={},alza?-1:bicchiere,[seme,gesto,u.toFixed(2)].join(' '),seduto&&piano,f%6===0&&(!alza||u<tempo+1.17))
    }
  }
  if(process.env.DETTAGLIO)console.log(tipo,seme,esiti)
}
console.log(esiti,picchi)
for(const fase of ['ascolto','seduto','alzata']){
  const q=esiti[fase]
  for(const punto of ['dita','mano','manica'])assert(q[punto]>=0, fase+' '+punto+' '+q[punto+'Caso'])
}
assert(esiti.ascolto.dita<.012,'la mano non torna in appoggio')
for(const fase of ['attesa','gesto','alzata']){
  const q=esiti[fase]
  assert((q.braccio??0)<.021,q.braccioCaso)
  assert((q.palmo??0)<.021,q.palmoCaso)
}
assert(picchi.spalla<1&&picchi.braccio<14&&picchi.gomito<18&&picchi.polso<16)
