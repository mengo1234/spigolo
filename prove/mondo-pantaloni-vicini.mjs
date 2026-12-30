import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Vector3 } from 'three'
import assert from 'node:assert/strict'

// Stesso banco di mondo-ginocchia, incluse le verifiche di serie sulla 43.
const hook=registerHooks({
  // Evita la base storica usata da --confronta nel banco originale.
  resolve(id,ctx,next){
    return next(id.replace('sartoria.js?cavo','sartoria.js?basePantaloni'),ctx)
  },
  load(url,ctx,next){
    if(url.endsWith('/sartoria.js?basePantaloni'))
      return {format:'module',shortCircuit:true,source:execFileSync('git',['show','7ffa2162:src/sartoria.js'],{encoding:'utf8'})}
    const m=next(url,ctx)
    if(url.endsWith('/mondo-ginocchia.mjs'))m.source+='\nexport {attuale,misura,catena,snoda,pSnodo}'
    return m
  }
})
const {attuale,misura,catena,snoda,pSnodo}=await import('./mondo-ginocchia.mjs')
const prima=await misura(true)
const bambino=await misura(false,true), piccolo=await misura(true,true)
hook.deregister()

function posa({normal,tela,ossa4,pesi4},{D}) {
  const catene=[0,1].map(s=>catena(D,s))
  return tela.map((p,i)=>{
    if(p.y<.35 || p.y>.95)return
    const leggi=a=>[0,1,2,3].map(k=>a.getComponent(i,k))
    const n=new Vector3().fromBufferAttribute(normal,i)
    return snoda(p,n,D,leggi(ossa4),leggi(pesi4),catene[+(p.x<0)],pSnodo).finale
  })
}

// Gruppi definiti sulla tela indossata di riferimento, prima della posa.
// Per le due gambe si usano gli stessi intervalli, senza cambiare selezione.
const gruppi={
  centro:(x,y,z)=>x<.030 && y>.74 && y<.81 && z<-.05,
  seduta:(x,y,z)=>x>.065 && x<.10 && y>.725 && y<.77 && z<-.11,
  coscia:(x,y,z)=>x>.065 && x<.104 && y>.630 && y<.69 && z<-.094,
  ginocchio:(x,y,z)=>x>.104 && y>.390 && y<.59 && z<-.045
}
function misuraPosa(a,b) {
  assert.deepEqual(a.indici,b.indici)
  assert.deepEqual(a.pose,b.pose)
  assert.deepEqual(a.pose.map(p=>p.f),[45,90,135])
  for(const k of ['ossa4','pesi4'])assert.deepEqual(a[k].array,b[k].array)
  for(const [i,p] of a.tela.entries()) {
    const q=b.tela[i]
    if(p.y<.35 || p.y>.875 || p.z>.01)assert.deepEqual(q,p)
    assert(p.distanceTo(q)<.020)
  }
  for(const f of a.pose) {
    const A=posa(a,f), B=posa(b,f)
    const risultati={}
    for(const [nome,zona] of Object.entries(gruppi)) {
      const ids=a.tela.flatMap(({x,y,z},i)=>zona(Math.abs(x),y,z)?[i]:[])
      assert(ids.length>=15)
      const distanze=ids.map(i=>1000*A[i].distanceTo(B[i]))
      const media=distanze.reduce((s,v)=>s+v,0)/ids.length
      const dz=ids.reduce((s,i)=>s+B[i].z-A[i].z,0)*1000/ids.length
      // +Z verso il davanti. I due appoggi devono sporgere rispetto
      // alla cucitura, il tessuto rientra sotto la seduta.
      if(nome==='centro')assert(dz>2)
      if(nome==='seduta')assert(dz < -1)
      if(nome==='coscia')assert(dz>1.5)
      if(nome==='ginocchio')assert(Math.max(...distanze)>2 && Math.max(...distanze)<3)
      risultati[nome]=[ids.length,media.toFixed(2),dz.toFixed(2),Math.max(...distanze).toFixed(2)]
    }
    // Area orientata proiettata sulla normale della stessa faccia in posa
    // nella base. Escluse le facce sotto 5 mm² e quelle fuori fascia.
    const I=a.indici
    let inversi=0,stirati=0,totale=0, minimo=1,massimo=1
    const area=(p,q,r)=>q.clone().sub(p).cross(r.clone().sub(p))
    for(let k=0;k<I.length;k+=3) {
      const i=I[k],j=I[k+1],l=I[k+2]
      if(!A[i]||!A[j]||!A[l])continue
      const u=area(A[i],A[j],A[l]),v=area(B[i],B[j],B[l])
      if(u.length()<.00001)continue
      totale++
      const r=u.dot(v)/u.lengthSq()
      minimo=Math.min(minimo,r)
      massimo=Math.max(massimo,r)
      if(r<=0)inversi++
      if(r>1.5||r<.5)stirati++
    }
    assert(totale>12500 && !inversi && !stirati)
    console.log(a.piccolo?'taglia 6':'43',f.f,risultati,{totale,inversi,stirati,minimo,massimo})
  }
}
misuraPosa(prima,attuale)
misuraPosa(piccolo,bambino)
