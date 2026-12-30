import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3, Matrix4, Color, Ray } from 'three'
import { persona } from '../strumenti/tute-officina.mjs'
// Rende leggibile la cache dei capi vicini nel solo processo di prova.
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/persone-corpo.js')) m.source+='\nexport { VICINI }'
  return m
}})
await import('./figurante-pista.mjs')
const {Persona}=await import('../src/persone.js')
const {AZIONI}=await import('../src/movimenti.js')
const {VICINI,cuci,datiOssa:D}=await import('../src/persone-corpo.js')
hook.deregister()
function smoothstep(a,b,x){
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const V=()=>new Vector3()
for(const n of ['giacca','piumino'])VICINI[n]=persona(n)
const { FAMIGLIA }=await import('../src/abiti-npc-famiglia.js')
const { ORLI }=await import('../src/orli.js')
assert(ORLI.includes(FAMIGLIA))
// Le espressioni scalari sono quelle del modulo incluso in ORLI.
const profilo=Function('scala','quota','retro','y','comuneAnche','smoothstep',
  FAMIGLIA.slice(FAMIGLIA.indexOf('float piccolo'),FAMIGLIA.indexOf('t.y -=')).replaceAll('float ','const ')+'return calo')
assert.equal(profilo(1,.895,-.15,.8,.2,smoothstep),0)
assert.equal(profilo(.67,.845,-.15,.75,.1,smoothstep),0)
// Solo skinning lineare e delta del capo. Non esegue snoda, vento o rendering.
// Superficie superiore della pelle reale in coordinate locali del tavolo.
// Esclude i singoli fiocchi decorativi e il rovescio.
const {pelle:coperta}=await import('../src/pelli-panca.js')
function sedile(x,z,seme){
  const facce=[],e=new Matrix4().makeTranslation(x,.47,z)
  let superficie
  const C={M4:e,mobili:[{tipo:'panca',e:new Matrix4().makeTranslation(x,.47,z+.06*Math.sign(z)).elements}],
    entro(x,y,z,g,fn){fn()},in(){},
    quad(m,...punti){
      superficie??=m
      if(m!==superficie)return
      const [a,b,c,d]=punti.map(q=>V().fromArray(q).applyMatrix4(e))
      facce.push([a,b,c],[a,c,d])
    }}
  coperta(C,{c:new Color(1,1,1)},x,.47,z,0,.8,.34,seme)
  assert.equal(facce.length,330)
  return facce
}
const pelli=[sedile(.5,.78,.5),sedile(.1,.78,.1),sedile(-.4,-.78,5)]
function luce(facce,prima,dopo){
  const r=new Ray(V(),new Vector3(0,-1,0)),hit=V()
  let a=Infinity,b=Infinity
  for(let i=0;i<prima.length;i++){
    const p=dopo[i]
    if(p.y>.56||p.y===prima[i].y)continue
    r.origin.set(p.x,1,p.z)
    for(const faccia of facce)if(r.intersectTriangle(...faccia,false,hit)){
      a=Math.min(a,prima[i].y-hit.y)
      b=Math.min(b,p.y-hit.y)
    }
  }
  return [a,b]
}
const gruppo={suolo:()=>0, nome:'Saxnerhütte'}
for(const [tipo,seme,u,v,fa2] of [['bambina',10124,-.45,1,'mangia'],['sciatrice',10141,.5,1,'parla'],['sciatore',10158,-.45,-1,'mangia'],['piumino',10175,.5,-1,'ride'],['sciatrice',10192,0,1,'mangia']]){
  const m={quota:.472,tavolo:.783,panca:{u,v,d:.78},centro:{x:0,y:1.25,z:0}}
  const cose=fa2==='mangia'?[['R','forchetta'],['L','coltello']]:[]
  const fa='siede'
  const p=new Persona(gruppo,{tipo,fa,fa2,x:u,z:v*.76,giro:v>0?Math.PI:0,m,cose},seme)
  const {spec,corpo:c}=p
  const mesh=nome=>cuci([{...spec,riga:0,capi:spec.capi.map(q=>q.n===nome?q:{...q,da:1})}],0)
  const capo=spec.capi.find(q=>['giacca','piumino'].includes(q.n)).n
  const g=mesh(capo)
  const {position:P,ossa4:O,pesi4:W,chi}=g.attributes
  const rest=i=>V().fromBufferAttribute(P,i)
  function pelle(i){
    const v=V(),{x,y,z}=V().fromBufferAttribute(P,i)
    for(let j=0;j<4;j++){
      const k=12*O.getComponent(i,j), f=a=>x*D[k+a]+y*D[k+a+1]+z*D[k+a+2]+D[k+a+3]
      v.addScaledVector(new Vector3(f(0),f(4),f(8)),W.getComponent(i,j))
    }
    return v
  }
  for(let f=0;f<=120;f++){
    AZIONI[fa](c,p.t+f/60,p.m)
    c.quadro(1/60,0)
    if(f%60)continue
    c.posa.scrivi(0)
    const I=Array.from({length:P.count},(_,i)=>i),mm=x=>Math.round(x*1000)
    const mix=(a,b,t)=>a+(b-a)*t
    function orlo(i){
      const p=rest(i),t=pelle(i),{x,y,z}=p
      if(y>1.06||Math.abs(x)>.34)return t
      const angolo=mix(D[855],D[851],smoothstep(-.072,.072,x))
      const piega=smoothstep(.16,1.56,angolo),fronte=smoothstep(-.038,.106,z)
      const bordo=1-smoothstep(.795,1.045,y),alza=piega*fronte,coda=1-smoothstep(-.116,.035,z)
      p.x*=1+bordo*(.021+.033*piega)
      p.y+=bordo*(.077*alza-.014*coda-.007)
      p.z+=bordo*(.039*alza+.008*fronte+.002*coda)
      const fila=j=>p.x*D[j]+p.y*D[j+1]+p.z*D[j+2]+D[j+3]
      return t.lerp(new Vector3(fila(0),fila(4),fila(8)),bordo*(.29+.31*piega+.32*fronte))
    }
    assert.equal(capo,[10124,10175].includes(seme)?'piumino':'giacca')
    const prima=I.map(orlo)
    const scala=Math.hypot(D[4],D[5],D[6])
    const dopo=I.map(i=>{
      const {x,y,z}=rest(i)
      assert(chi.getX(i)===15 && [0,15,16].includes(chi.getW(i)) && [0,13].includes(chi.getZ(i)%16))
      const q=prima[i].clone()
      if(z<0 && y<1.01 && Math.abs(x)<=.34)
        q.y-=profilo(scala,D[849],z,y,Math.min(D[851],D[855]),smoothstep)
      assert(q.y<=prima[i].y && prima[i].y-q.y<.020)
      if(z>=0||y>=1.01)assert(q.equals(prima[i]))
      return q
    })
    const normale=(v,a,b,c)=>v[b].clone().sub(v[a]).cross(v[c].clone().sub(v[a]))
    let invertite=0
    for(let j=0;j<g.index.count;j+=3){
      const abc=[0,1,2].map(k=>g.index.getX(j+k))
      const n=normale(prima,...abc)
      const lungo=Math.max(...[0,1,2].map(k=>prima[abc[k]].distanceTo(prima[abc[(k+1)%3]])))
      // Le schegge alte meno di 0,2 mm non contano: a girarle basta un niente e non si vedono.
      if(n.length()>2e-4*lungo && n.dot(normale(dopo,...abc))<=0)invertite++
    }
    const minimo=v=>Math.min(...v.map(q=>q.y))-.472
    const facce=seme===10141?pelli[0]:seme===10192?pelli[1]:seme===10158?pelli[2]:null
    assert.equal(invertite,0)
    assert(minimo(dopo)>.020)
    // La coda del taglio porta già 14 mm: il calo da seduti è la parte che resta.
    assert(minimo(prima)-minimo(dopo)>(tipo==='bambina'?.001:.005))
    if(facce){
      const [a,b]=luce(facce,prima,dopo)
      assert(b>.003 && b<.013 && a-b>.005)
      console.log('pelle',mm(a),mm(b))
    }
    console.log(seme,capo,f,'mm dal piano',mm(minimo(prima)),mm(minimo(dopo)),'invertite',invertite)
  }
}
