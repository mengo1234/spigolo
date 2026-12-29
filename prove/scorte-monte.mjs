// node prove/scorte-monte.mjs — mappa e mesh del gioco, niente server né rete.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import dati from '../public/racines/mappa.json' with {type:'json'}
import { Piste } from '../src/aperto.js'
import { posaRifugi } from '../src/paese.js'
import { atletiPronti } from '../src/atleta.js'
import { Armi, ARMI } from '../src/armi.js'
import { scarica } from '../src/armi-modelli.js'
import { costruisciScorta, ganci } from '../src/scorte-forme.js'
import { LANCI } from '../src/granate.js'
import { LISTINO, MURI, ScorteMonte, inVendita, postiScorte, sorteggia } from '../src/scorte-monte.js'
atletiPronti.catch(()=>{}) // L'avatar non serve e non esiste BASE_URL in Node.
const nulla=()=>{}
const modelli={}
const rete=globalThis.fetch
try {
  globalThis.fetch=async via=>new Response(await readFile(new URL('../public'+via,import.meta.url)))
  for(const id of Object.keys(ARMI)) {
    const {parti,dati}=await scarica(id)
    const g=modelli[id]=new T.Group(), pezzi=g.userData.pezzi={}
    // come src/armi-modelli.js: i pezzi mobili stanno in gruppi col loro perno
    for(const [nome,c] of Object.entries(dati?.pezzi??{})) { const o=pezzi[nome]=new T.Group(); o.name=nome; o.position.set(...c); o.visible=nome!=='munizione'; g.add(o) }
    for(const [nome,geo,pezzo] of parti) {
      const o=new T.Mesh(geo)
      o.name=nome; if(dati?.scosta?.[pezzo]) o.position.set(...dati.scosta[pezzo])
      ;(pezzi[pezzo]??g).add(o)
    }
    g.userData.pronto=Promise.resolve(g)
  }
} finally { globalThis.fetch=rete }
posaRifugi(dati.rifugi)
const M={case:dati.rifugi,piste:new Piste(dati.piste),altezza:(x,z)=>2000+.1*x+.12*z,urto:()=>false,impianti:[],scena:new T.Group()}
const io={monete:0}, avvisi=[], pagamenti=[], armi=new Armi({mondo:M})
armi.modelli=modelli
for(const id of Object.keys(LANCI)) { // forma qualunque: qui conta la vendita
  const g=modelli[id]=new T.Group(); g.add(new T.Mesh(new T.BoxGeometry(.07,.11,.07))); g.userData.pronto=Promise.resolve(g)
}
const granate={ho:null,trova(id){this.ho={id,n:LANCI[id].quante}},mostra:nulla}
let salvati=0
const A={moneta:n=>{io.monete+=n;pagamenti.push(n)},avviso:t=>avvisi.push(t)}
const az={armi,granate,salva:()=>salvati++,io,A,puo:S=>!S.demo&&!S.passi&&!S.gara,crea:nulla,posaArmi:nulla,riquadro:{arma:nulla},suoni:{ricarica:nulla}}
const P={offri(f){this.vicino=f}}, X={azione:az}
const G={G:{},M,X,P,puo:S=>!S.fermati&&!S.giro.salita,comandi:{tipo:'tasti'},suona:nulla}
const d={v:0,x:0,z:0}, S={giro:{},fase:'scia',d,leva:true}
const sc=new ScorteMonte(G)
const tuttiMuri=sc.posti.filter(q=>q.id), muri=tuttiMuri.filter(q=>!q.lancio), mensole=tuttiMuri.filter(q=>q.lancio), casse=sc.posti.filter(q=>!q.id)
const attesi=Object.values(MURI).flat().filter(m=>inVendita(m.id)).length
assert.equal(tuttiMuri.length,attesi)
for(const id of [...Object.keys(ARMI),...Object.keys(LANCI)]) assert.ok((ARMI[id]??LANCI[id]).provvisoria || LANCI[id]?.peso===0 || tuttiMuri.some(q=>q.id===id),id+' non si vende da nessuna parte')
for(const id of Object.keys(LANCI)) if(!LANCI[id].peso) assert.ok(!inVendita(id),id+' non è ancora uscita: non si vende'); assert.ok(!inVendita('vernice')||!ARMI.vernice.provvisoria)
assert.ok(!inVendita('inventata') && tuttiMuri.every(q=>ARMI[q.id]||LANCI[q.id]))
assert.equal(casse.length,8)
assert.equal(casse.filter(q=>q.margine<-4).length,6)
assert.ok(casse.every(q=>q.margine<0))
assert.deepEqual(postiScorte(M,X).map(q=>[q.x,q.z]),sc.posti.map(q=>[q.x,q.z]))
assert.equal(postiScorte({...M,urto:()=>true},X).length,attesi)
for(const id of Object.keys(ARMI)) {
  const possibili=new Set(Array.from({length:120},(_,i)=>sorteggia(id,i/120))), buone=Object.keys(ARMI).filter(k=>k!==id && !ARMI[k].provvisoria)
  assert.equal(possibili.size,buone.length); assert.ok(!possibili.has(id))
}
async function vai(q,l=1.4) {
  Object.assign(d,{x:q.x+l*Math.sin(q.giro),z:q.z+l*Math.cos(q.giro),y:q.y})
  sc.passo(S,3)
  await Promise.resolve(); await Promise.resolve()
  sc.passo(S,.01)
}
await vai(muri[0],-1)
assert.ok(!sc.usa())
await vai(muri[0])
assert.ok(sc.usa());assert.match(avvisi.at(-1),new RegExp('Servono '+LISTINO[muri[0].id].costo));assert.equal(pagamenti.length,0)
io.monete=5000
const dovuto=[]
for (const q of muri) {
  armi.via() // ogni muro da mani vuote: qui si paga l'arma intera
  const L=LISTINO[q.id]
  await vai(q)
  assert.ok(q.g.visible && q.arma?.visible)
  assert.equal(q.arma.children[0].children.find(o=>o.isMesh).geometry,modelli[q.id].children.find(o=>o.isMesh).geometry)
  assert.ok(!q.arma.getObjectByName('munizione'))
  const box=new T.Box3().setFromObject(q.arma)
  assert.ok(box.getSize(new T.Vector3()).length()<1.25)
  const parent=q.g
  parent.updateWorldMatrix(true,true)
  const locale=new T.Matrix4().copy(parent.matrixWorld).invert()
  const b=new T.Box3(), v=new T.Vector3()
  const contatto=[Infinity,Infinity]
  q.arma.traverse(o=>{
    if (!o.isMesh) return
    const m=locale.clone().multiply(o.matrixWorld),p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++) b.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(m))
    // Sezioni esatte del profilo dove appoggia sull'acciaio, non solo vertici.
    const I=o.geometry.index, u=new T.Vector3()
    for(let i=0;i<I.count;i++) {
      v.fromBufferAttribute(p,I.getX(i)).applyMatrix4(m)
      u.fromBufferAttribute(p,I.getX(i%3===2?i-2:i+1)).applyMatrix4(m)
      for (const [k,[x]] of ganci(q.id).entries()) {
        if ((u.x-x)*(v.x-x)>0 || u.x===v.x) continue
        const y=u.y+(v.y-u.y)*(x-u.x)/(v.x-u.x)
        contatto[k]=Math.min(contatto[k],y)
      }
    }
  })
  console.log(q.casa,q.id,'ingombro',b.min.toArray().map(n=>n.toFixed(3)),b.max.toArray().map(n=>n.toFixed(3)))
  assert.ok(b.min.x>-.68 && b.max.x<.68 && b.min.y>-.36 && b.max.y<.38 && b.min.z>.108)
  for (const [k,y] of contatto.entries()) assert.ok(Math.abs(y-ganci(q.id)[k][1])<(ganci(q.id)[k][1]===-.118 ? .001 : .006), q.id+' appoggio '+y)
  assert.equal(sc.offerta(),P.vicino());assert.equal(sc.offerta().nome,q.nome+' · '+L.costo+' monete')
  const saldo=io.monete
  assert.ok(sc.usa() && sc.usa())
  assert.equal(io.monete,saldo-L.costo);assert.equal(armi.arma.id,q.id)
  assert.equal(armi.arma.colpi,ARMI[q.id].colpi)
  sc.passo(S,3);sc.usa()
  assert.equal(io.monete,saldo-L.costo)
  armi.arma.colpi--
  sc.passo(S,1)
  assert.equal(sc.offerta().nome,'Munizioni · '+q.nome+' · '+L.colpi+' monete')
  sc.usa();dovuto.push(L.costo,L.colpi)
  assert.equal(armi.arma.colpi,ARMI[q.id].colpi);assert.equal(io.monete,saldo-L.costo-L.colpi)
  assert.ok(io.armerie.includes(q.casa))
}
assert.equal(new Set(io.armerie).size,io.armerie.length)
// Le granate: un pezzo per volta, mai due tipi insieme, mai oltre la tasca.
for (const q of mensole) {
  granate.ho=null; const {costo}=LISTINO[q.id], saldo=io.monete
  await vai(q)
  assert.ok(q.arma.children.length>1 && sc.offerta().nome.endsWith(costo+' monete'))
  sc.usa(); sc.usa()
  assert.deepEqual(granate.ho,{id:q.id,n:1}); assert.equal(io.monete,saldo-costo)
  sc.passo(S,3);sc.usa()
  assert.equal(granate.ho.n,2); assert.equal(io.monete,saldo-2*costo); dovuto.push(costo,costo)
  granate.ho={id:q.id,n:2*LANCI[q.id].quante+1}; sc.passo(S,3); sc.usa(); assert.equal(io.monete,saldo-2*costo)
  granate.ho={id:Object.keys(LANCI).find(k=>k!==q.id),n:1}; sc.passo(S,3); sc.usa()
  assert.match(avvisi.at(-1),/Hai già/); assert.equal(io.monete,saldo-2*costo)
}
granate.ho=null
// Un bambino o la scuola sci lì accanto chiudono il banco; andati via, riapre.
for (const chi of [{bimbo:true},{ruolo:'maestro'},{ruolo:'allievo'}]) {
  const q=muri[0], saldo=io.monete
  X.gente={lista:[{vivo:true,x:q.x+6,z:q.z,...chi}]}
  await vai(q); assert.ok(!sc.usa()); assert.match(avvisi.at(-1),/bambini/); assert.equal(io.monete,saldo)
  X.gente=null; sc.passo(S,1); assert.ok(sc.offerta())
}
// La mappa: solo i posti trovati.
{ const segni=[], c=new Proxy({},{get:(_,k)=>k==='arc'?(()=>segni.push(1)):nulla,set:()=>true}), tela={width:240,getContext:()=>c}, mappa={P:p=>p,schermo:p=>p}
  const tutte=io.armerie; io.armerie=[]; sc.cartina(tela,mappa); assert.equal(segni.length,0)
  io.armerie=[muri[0].casa]; sc.cartina(tela,mappa); assert.equal(segni.length,1); io.armerie=tutte }
armi.via();armi.dai('neve')
for (const q of casse) {
  await vai(q)
  assert.ok(q.g.visible)
  const prima=armi.arma.id, saldo=io.monete
  await P.vicino().fai(); sc.passo(S,.45)
  assert.ok(q.coperchio.rotation.x< -1.7)
  assert.equal(io.monete,saldo-10);assert.notEqual(armi.arma.id,prima)
  sc.passo(S,3);assert.equal(Math.abs(q.coperchio.rotation.x),0)
}
for(const [o,k,v] of [[S,'fase','pausa'],[S,'demo',true],[S,'gara',true],[S,'passi',true],[S.giro,'salita',{}],[az,'occupato',true],[d,'caduta',{}],[d,'aria',1],[d,'v',5],[P,'dentro',true]]) {
  const prima=o[k];o[k]=v;sc.passo(S,.01);assert.ok(!sc.usa());o[k]=prima
}
assert.equal(pagamenti.length,dovuto.length+8)
assert.equal(io.monete,5000-dovuto.reduce((a,b)=>a+b,0)-8*10)
assert.ok(salvati>0 && salvati===io.armerie.length)
const carica=armi.modello.bind(armi)
const saldo=io.monete
armi.modello=()=>({children:[],userData:{pronto:Promise.reject(new Error('offline'))}})
await vai(casse[0]);await P.vicino().fai()
assert.equal(io.monete,saldo); assert.match(avvisi.at(-1),/Nessun addebito/)
let risolvi
const attesa={children:[],userData:{pronto:new Promise(r=>risolvi=r)}}
armi.modello=()=>attesa
sc.passo(S,3)
const pagamento=P.vicino().fai()
await vai(casse[1]);risolvi();await pagamento
assert.equal(io.monete,saldo)
armi.modello=carica
sc.azzera()
assert.ok(!sc.usa() && sc.posti.every(q=>!q.g.visible))
for(const muro of [false,true,'pistola','mitraglietta','mensola']) {
  const g=costruisciScorta(muro)
  const livelli=muro ? [g] : g.children[0].levels.map(l=>l.object)
  assert.equal(livelli.length,muro?1:2)
  for(const [i,l] of livelli.entries()){
    let triangoli=0,maglie=0
    l.traverse(o=>{if(o.isMesh){maglie++;triangoli+=o.geometry.attributes.position.count/3
      assert(o.geometry.attributes.position.array.every(Number.isFinite))}})
    if(!muro && i===0) assert.ok(maglie<=2 && triangoli<5500)
    else assert.ok(maglie===1 && triangoli<1500)
  }
}
console.log(muri.length+' armerie, '+mensole.length+' mensole e 8 casse, 6 in fresca. Saldo, doppia pressione, ricarica, ritiro, offline e cancellazione verificati.')
