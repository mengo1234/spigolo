// node prove/frontino.mjs. MISURA=1 sullo stato precedente.
import assert from 'node:assert/strict'
import { Ray,Vector3,Box3,Triangle } from 'three'
import { cappello, cappelloDialogo } from '../src/berretti.js'
import { Banco } from '../src/banco.js'
import { PERSONE, PASSANTI } from '../src/personaggi.js'
import { trame } from '../src/sostanze.js'
const tela=new Proxy({},{get:(_,k)=>k==='getImageData'||k==='createImageData'?(...a)=>({data:new Uint8ClampedArray(a.at(-2)*a.at(-1)*4)}):()=>{}})
globalThis.document={createElement:()=>({getContext:()=>tela})}
const avviso=console.warn
console.warn=(...a)=>{if(!String(a[1]).includes('BASE_URL'))avviso(...a)}
await trame().userData.pronto
console.warn=avviso
const prova=(ok,m)=>{if(!process.env.MISURA)assert(ok,m)}
const colori=PERSONE.sepp.addosso[0][1], jonas=PASSANTI.find(x=>x.id==='p5').addosso[0][1]
const V=()=>new Vector3()
const a=V(),b=V(),c=V(),p=V(),r=new Ray()
const gira=B => {
  const parti=[], puntiFilo=[]
  const tubo=Banco.prototype.tubo
  Banco.prototype.tubo=function(punti,r,...arg){
    if (punti.length===2 && r<=.00041 && parti.some(t=>t.opt.metri?.[0]===.46))
      puntiFilo.push(punti)
    return tubo.call(this,punti,r,...arg)
  }
  const griglia=Banco.prototype.griglia
  Banco.prototype.griglia=function(l,h,f,opt={}){
    const da=this.n, inizio=this.k
    const risultato=griglia.call(this,l,h,f,opt)
    parti.push({l,h,f,opt,da,inizio,fine:this.k})
    return risultato
  }
  try {
    const g=B(), geo=g.children[0].geometry
    const P=geo.attributes.position,I=geo.index.array
    const punta=(x,i)=>x.fromBufferAttribute(P,i)
    function distanza(q,u) {
      let d=0
      for(let i=q.inizio+6*Math.floor(u*q.l);i<q.fine;i+=6*q.l)for(let k=i;k<i+6;k+=3){
        if(r.intersectTriangle(punta(a,I[k]),punta(b,I[k+1]),punta(c,I[k+2]),false,p))
          d=Math.max(d,p.length())
      }
      return 1000*d
    }
    const [est,int]=parti
    const spessore=(az,v)=>{r.direction.fromArray(est.f(az,v)).normalize();const e=distanza(est,az),i=distanza(int,az);return e&&i?e-i:Infinity}
    let m=100, punti=0, incroci=0, alBordo=100
    for(let i=0;i<480;i++)for(let j=1;j<=96;j++){
      const u=(i+.17)/480,v=j/96*.998
      const d=spessore(u,v)
      if(!Number.isFinite(d))continue
      if(j===96){alBordo=Math.min(alBordo,d);continue}
      punti++
      if(d<0)incroci++
      m=Math.min(m,d)
    }
    const d=g.userData.dettaglio
    const patch=parti.find(q=>q.opt.zona)
    const [alto,sotto]=parti.filter(t=>t.opt.metri?.[0]===.46)
    let oltre=0,scarto=0
    if(d<2){
      prova(!!patch,'manca lo stemma')
      // Distanza in pixel dal perimetro del disegno con raggi da 26 px.
      for(let j=0;j<=patch.h;j++)for(let i=0;i<=patch.l;i++){
        const [u,v]=patch.opt.stampa(i/patch.l,j/patch.h)
        const x=Math.max(0,Math.abs(u-.5)*192-70), y=Math.max(0,Math.abs(v-.5)*128-38)
        oltre=Math.max(oltre,Math.hypot(x,y)-26)
      }
      const ago=V(), ago2=V(), ago3=V(), t=new Triangle(a,b,c)
      for(const [a0,b0] of puntiFilo) {
        ago.fromArray(a0); ago2.fromArray(b0)
        for(const f of [0,.5,1]){
          ago3.lerpVectors(ago,ago2,f)
          let dist=1
          for(let k=alto.inizio;k<alto.fine;k+=3){
            punta(a,I[k]); punta(b,I[k+1]); punta(c,I[k+2])
            dist=Math.min(dist,t.closestPointToPoint(ago3,p).distanceTo(ago3))
          }
          scarto=Math.max(scarto,dist*1000)
        }
      }
      prova(puntiFilo.length>=(d?40:100),'impuntura assente')
      prova(scarto<=.39,'punti sospesi')
      prova(oltre<.01,'angoli del distintivo visibili')
      prova(est.l===int.l,'bordo interno non saldato')
    }
    let sottile=100
    for(let i=0;i<(alto.l+1)*(alto.h+1);i++)sottile=Math.min(sottile,1000*(P.getY(alto.da+i)-P.getY(sotto.da+i)))
    console.log(d,I.length/3,'min',m.toFixed(3),'orlo',alBordo.toFixed(3),'su',punti,'incroci',incroci,
      'toppa fuori di',oltre.toFixed(2),'px, filo',puntiFilo.length,'max mm',scarto.toFixed(3),'visiera mm',sottile.toFixed(3))
    prova(g.children.length===1 && I.length/3<=[27028,5992,1268][d],'costo cappellino')
    prova(sottile>=2.44,'cartone interno troppo sottile')
    prova(punti>45000 && alBordo>1 && m>.5,'fodera visibile')
    const dim=new Box3().setFromObject(g,true).getSize(V())
    prova(dim.x>.19&&dim.z<.34,'ingombro')
    g.userData.libera()
  } finally {Banco.prototype.griglia=griglia;Banco.prototype.tubo=tubo}
}
for(let d=0;d<3;d++)gira(()=>cappello('cappellino',colori,d))
for(const chi of [colori,jonas]){
  const modello=cappelloDialogo(chi)
  assert.equal(modello.userData.dettaglio,1)
  assert.equal(modello.children.length,1)
  modello.userData.libera()
}
