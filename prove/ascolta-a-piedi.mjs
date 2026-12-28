// node prove/ascolta-a-piedi.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import { tu } from './giocatore-nodo.mjs'
const { Pedone }=await import('../src/a-piedi.js')
const { InGiro }=await import('../src/in-giro.js')
const { Dialogo }=await import('../src/dialogo.js')
const { Comparsa }=await import('../src/comparse.js')
const { Copione }=await import('../src/copione.js')
const { ascoltaAPiedi }=await import('../src/ascolta-a-piedi.js')
const { fotogramma }=await import('../src/posa-piedi.js')
const vuoto=()=>{}, V=()=>new T.Vector3(), R=180/Math.PI
const scena={tu,t:0,fxAp:{zolle:{aggiorna:vuoto},sp:{lancia:vuoto}},
  allarga:vuoto, inquadra:vuoto,molleggia:vuoto,scuoti:vuoto}
const M={altezza:(x,z)=>1880+.04*x-.02*z,urto:()=>null,piste:{vicina:()=>({margine:12})}, gelo:()=>0}
const occhio=()=>tu.testa.localToWorld(new T.Vector3(0,-.035,-.09))
const orientato=()=>new T.Vector3(0,0,-1).transformDirection(tu.testa.matrixWorld)
const righe=[
  ['prima','Mi hai visto passare prima?'],
  ['altra','Puoi portargli il mio zaino?'],
  {scelte:[['rimanda','Dopo','domani'],['accetta','Certo','ora']]},
  '#ora',['prima','Grazie, ti aspetto su.'],'>fine','#domani',['altra','A domani!']
]
function prova(attrezzo,hz,interrompi,prima=false) {
  const d={attrezzo,x:14,z:38,rotta:attrezzo==='tavola'?-2.8:1.04}
  const P=new Pedone(M,{d}),dt=1/hz
  const persone={prima:new Comparsa({id:'prima'}),altra:new Comparsa({id:'altra'},{fa:'seduto'})}
  const H={d,comparse:[],dialogo:null}
  const attori=new Map(),palco={compagnia:{attori},H}
  const G=Object.assign(Object.create(InGiro.prototype),{X:{vivi:palco},P,M,scena})
  P.scendi()
  let err=0,base=0,max=0,cambio=0,polso=0,alzata=0,conta=0,ritorno=0
  let precedente,postura
  P.sopra=(F,p,dt)=>{
    const appoggi=[...F.p.flat(),...F.sc.flat()]
    const dati=[P.yaw,P.alza,d.rotta,d.x,d.z,P.vx,P.vz]
    const b=F.m[1][1]
    if(!prima)G.sopra(F,p,dt)
    alzata=Math.max(alzata,F.m[1][1]-b)
    assert.deepEqual(appoggi,[...F.p.flat(),...F.sc.flat()])
    assert.deepEqual(dati,[P.yaw,P.alza,d.rotta,d.x,d.z,P.vx,P.vz])
  }
  for(let i=-6;i<hz*4.25;i++) {
    const t=i/hz
    if(i===0) {
      Copione.prototype.metti.call(H,persone)
      H.dialogo=new Dialogo(righe,{persone,tu:d})
      for(const C of Object.values(persone))attori.set(C.chi.id,{pronto:true,s:{gruppo:{visible:true}},
        occhio:v=>v.set(C.x,M.altezza(C.x,C.z)+(C.fa==='seduto'?1.09:1.68),C.z)})
    }
    const D=H.dialogo
    if(D) {
      D.passo(dt)
      if(D.riga?.t>.73)assert(D.comando('parla'))
      if(D.scelta?.t>.32)assert(D.comando('si'))
      if(interrompi && t>1.92 || D.finito)H.dialogo=null
    }
    d.trattieni=!!H.dialogo
    P.passo({passo:{x:0,y:0}},dt)
    scena.t+=dt
    P.disegna(scena,dt)
    const verso=orientato(), mano=tu.gruppo.localToWorld(tu.punti.manine[1].clone())
    if(i>=0 && precedente) {
      const scarto=verso.angleTo(precedente)*R
      max=Math.max(max,scarto*hz)
      if(t<.12 || t>.72 && t<.9 || D && !H.dialogo)cambio=Math.max(cambio,scarto)
      polso=Math.max(polso,mano.distanceTo(postura)*hz)
    }
    precedente=verso; postura=mano
    if(D?.riga && H.dialogo && D.riga.t>.56 && t<1.6) {
      const bersaglio=attori.get(D.chi).occhio(V()).sub(occhio())
      const deg=verso.angleTo(bersaglio)*R
      err=Math.max(err,deg);base+=deg;conta++
    }
    if(!H.dialogo && t>2 && G.ascolto)ritorno=t
  }
  assert(!G.ascolto)
  return {massimo:err,media:base/conta,velocita:max,stacco:cambio,polso,alzata,ritorno}
}
for(const [attrezzo,hz,interrompi] of [['sci',60,false],['tavola',30,true]]) {
  const a=prova(attrezzo,hz,interrompi,true)
  const b=prova(attrezzo,hz,interrompi)
  console.log(attrezzo,hz,'Hz, errore prima',a.media.toFixed(2),'° dopo',b.media.toFixed(2),'°',
    Object.fromEntries(Object.entries(b).map(([k,v])=>[k,+v.toFixed(3)])))
  assert(b.massimo<2 && b.media<a.media/5)
  assert(b.velocita<190 && b.polso<2.1 && b.alzata>.23)
}

// La lettura «saluta» della fotocamera e la mano 3D devono appartenere al
// medesimo campione. Il riconoscimento del comando richiede più oscillazioni.
const { Cenni }=await import('../src/gesti.js')
for(const fianco of [false,true])for(const i of [0,1]) {
  const H={attivo:true,storia:{},incontri:{sentito:true}},campo={vivi:{H}}
  const P=new Pedone(M,{d:{attrezzo:fianco?'tavola':'sci',rotta:0,x:0,z:0}})
  P.scendi()
  const G=Object.assign(Object.create(InGiro.prototype),{X:campo,P,M,scena,S:{}})
  P.sopra=(F,p,dt)=>G.sopra(F,p,dt)
  const l=i ? 'D' : 'S',segno=i?1:-1,leggi=new Cenni()
  let saluti=0,max=0
  for(let j=0;j<54;j++) {
    const x=Math.sin(j*.43)*.45
    const a=V().set(.8*segno,.07,.45).normalize()
    const b=V().set(x,1,.20).normalize()
    const m=G.S.m={fianco,t:1000*j/30,visto:.92,braccia:{['sopra'+l]:a.toArray(),['sotto'+l]:b.toArray()},
      manoS:{alta:.3,v:.98},manoD:{alta:.3,v:.98}}
    Object.assign(m['mano'+l],{alta:1.55,vista:x, larga:x})
    saluti+=leggi.leggi(m,{vicino:true}).filter(e=>e.giu && e.che==='parla').length
    P.passo({passo:{x:0,y:0}},1/30)
    scena.t+=1/30
    P.disegna(scena,1/30)
    const F=P.F,alto=V().fromArray(F.su).normalize(),destra=V().fromArray(F.fr).cross(alto).normalize()
    const riferimento=V().fromArray(F.a).addScaledVector(alto,.458).addScaledVector(destra,segno*.172)
    a.z*=-1;b.z*=-1
    riferimento.addScaledVector(a,.285).addScaledVector(b,.25)
    assert(riferimento.distanceTo(V().fromArray(F.m[i]))<1e-6)
    max=Math.max(max,riferimento.distanceTo(tu.atleta.braccia[i].polso))
  }
  console.log('saluto',fianco?'profilo':'fronte',l,saluti,'comandi, scarto polso mm',Math.round(max*1000))
  assert(saluti===1 && max<.001)
  // Controlli alternativi e mani occupate continuano a usare la loro posa.
  const p={mani:['sciolta','sciolta']}
  const f=fotogramma()
  for(const motivo of ['leva','presa','spalla','lontano','cubo','mira','volo']) {
    G.S.leva=motivo==='leva'; G.mano=motivo==='spalla'; P.mira=motivo==='mira'?0:null; P.volo=motivo==='volo'
    campo.giochi={cubi:{ho:motivo==='cubo'}}
    p.mani[i]=motivo==='presa'?'pugno':'sciolta'
    H.incontri.sentito=motivo!=='lontano';H.vicino=()=>null
    ascoltaAPiedi(G,f,p,1/60)
    assert.deepEqual(f,fotogramma(),motivo)
  }
}

// Se l'attore non è ancora pronto per la ripresa, guarda alla sua quota.
// Gli sci sulla spalla conservano mano, gomito e posizione della spalla.
{
  const P=new Pedone(M,{d:{attrezzo:'sci',rotta:0,x:0,z:0}})
  P.scendi()
  const H={dialogo:{persone:{q:{chi:{id:'q'},x:1.1,z:-2.1,fa:'seduto'}},chi:'q'}}
  const G={P,M,scena,X:{vivi:{H,compagnia:{attori:new Map()}}},mano:{}}
  const p={mani:['sciolta','sciolta']}
  const base=fotogramma()
  for(let i=0;i<80;i++) {
    const F=fotogramma()
    ascoltaAPiedi(G,F,p,1/60)
    if(i===79)assert(F.te[0]<-8 && F.te[1]>20)
    F.te=[0,0]
    assert.deepEqual(F,base)
  }
}
