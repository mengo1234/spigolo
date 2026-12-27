// node prove/chioma-lunga.mjs. MISURA=1 confronta il codice precedente.
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {PASSANTI} from '../src/personaggi.js'
import { sagoma } from '../src/volti.js'
import * as K from '../src/persone-corpo.js'
import {taglio} from '../src/capelli.js'
const rete=globalThis.fetch
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.caricaCorpi()
} finally { globalThis.fetch=rete }

const marta=PASSANTI.find(x=>x.id==='p1')
const n=x=>+x.toFixed(2), mm=x=>n(x*1000)
const verifica=(ok,msg)=>{if(!process.env.MISURA)assert(ok,msg)}
function misura(testa,seme,lana,forma) {
  const z=taglio('lunghi',0,testa,seme)
  const p=new Vector3()
  const capi=[{n:'lunghi',seme,testa,lana,posto:K.POSTO.capelli,disegno:K.DISEGNO.ciocche,
    foggia:v=>{sagoma(p.fromArray(v),forma);p.toArray(v)}}]
  const g=K.cuci([{capi,riga:0}],0), P=g.attributes.position
  const centro=i=>new Vector3().fromBufferAttribute(P,i).lerp(new Vector3().fromBufferAttribute(P,i+1),.5)
  const curve=[]
  for(let i=0;i<z.m;i+=6) {
    const a=z.i[i],b=z.i[i+5]
    if(z.i[i-6]!==a-2) {
      // I fili di chiome.js partono da .17, quelli dell'attaccatura da 0.
      // Esclude le sottili fibre secondarie che nascono a mezza strada.
      const t=(z.i16[a*11+6]&65535)*16/65535
      curve.push({punti:[centro(a)],principale:t%1>.12})
    }
    curve.at(-1).punti.push(centro(b))
  }
  const principali=curve.filter(c=>c.principale && c.punti.length>=16)
  const angoli=[], tratti=[], salti=[], larghezze=[]
  const sezioni=[1.54,1.56,1.58,1.60,1.62,1.64].map(y=>({y,x:[[],[]],z:[[],[]]}))
  for(const {punti:l} of principali) for(let j=1;j<l.length;j++) {
    const a=l[j-1],b=l[j],c=l[j+1],d=b.clone().sub(a)
    if(b.y<1.702 && b.y>1.47) {
      if(c) angoli.push(d.angleTo(c.clone().sub(b))*180/Math.PI)
      if(a.y<1.702) tratti.push(d.length())
      if(b.y>1.54) {
        larghezze.push(Math.abs(b.x))
        if(Math.abs(d.x)>.016)salti.push(j)
      }
    }
    for(const s of sezioni) if(a.y>=s.y && b.y<s.y) {
      const q=a.clone().lerp(b,(a.y-s.y)/(a.y-b.y))
      s.x[+(q.x>0)].push(Math.abs(q.x))
      s.z[+(q.z>0)].push(Math.abs(q.z))
    }
  }
  g.dispose()
  const bordo=k=>Math.max(...sezioni.flatMap(s=>s[k].map(a=>{a.sort((x,y)=>y-x);return a[0]-a[1]})))
  angoli.sort((a,b)=>a-b)
  return {fasci:principali.length,tri:z.m/3,passo:mm(Math.max(...tratti)),angolo99:n(angoli[Math.floor(angoli.length*.99)]),angoloMax:n(angoli.at(-1)),salti:salti.length,
    esterno:mm(Math.max(...larghezze)),fronte:mm(bordo('x')),profilo:mm(bordo('z'))}
}

for(const testa of ['maestro','tu']) for(const seme of [3,0,1,2,4,5]) for(const lana of [null,'berretto']) {
  const m=misura(testa,seme,lana,testa===marta.base && seme===marta.pelo.seme ? marta.forma : {})
  console.log(testa,seme,lana??'libera',JSON.stringify(m))
  verifica(m.fasci>700 && m.tri<32000 && taglio('lunghi',1,testa,seme).m/3<=1250,'densità')
  verifica(m.passo<50 && (lana || m.salti<30),'segmento rettilineo o salto laterale')
  verifica(m.angolo99<(lana ? 40 : 32) && m.angoloMax<58,'piega brusca alla tempia')
  verifica(m.esterno<127 && m.fronte<6 && m.profilo<10,'fascio isolato')
  if(testa===marta.base && seme===marta.pelo.seme)verifica(m.fronte<3 && m.profilo<6,'profilo di Marta')
}
