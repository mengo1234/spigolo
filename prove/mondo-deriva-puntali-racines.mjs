// Node 24, ripresa 52457594755 senza renderer. Argomento facoltativo: directory immagini del Mac.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { tu } from './giocatore-nodo.mjs'
const { Aperto, Piste }=await import('../src/aperto.js')
const { discese, percorso }=await import('../src/gare-aperte.js')
const leggi=n=>readFileSync(new URL('../public/racines/'+n,import.meta.url))
const M=JSON.parse(leggi('mappa.json')), b=leggi('rilievo.dat')
const r=b[0]===31 && b[1]===139 ? gunzipSync(b) : b
const d=new Uint16Array(r.buffer,r.byteOffset,M.w*M.h), q=new Float32Array(d.length)
for(let j=0;j<M.h;j++) {
  let s=0
  for(let i=0;i<M.w;i++){
    const k=j*M.w+i
    s=(s+d[k])&65535
    q[k]=s/10+500-M.h0
  }
}
const ap=Object.assign(Object.create(Aperto.prototype),{M,q,piste:new Piste(M.piste),_p:{},paesaggio:{scabro:()=>0},mossa:{quanto:()=>0}})
const {Gobbe}=await import('../src/gobbe.js')
ap.min=[M.x0,M.z0]
ap.max=[M.x0+(M.w-1)*M.passo,M.z0+(M.h-1)*M.passo]
ap.gobbe=new Gobbe(ap)
ap.mossa.rimisuraUno=()=>{}
ap.gobbe.aggiorna(12,0)
assert.equal(ap.gobbe.k,.42)
const {via:traccia}=await import('../src/affollamento.js')
const via=discese(M.piste,ap.grezza.bind(ap)).find(q=>q.lunga>500)
const pista=traccia({...percorso(via.punti,via.w),...via},ap.altezza.bind(ap))
const [x,z]=pista.p(200),[u,v]=pista.p(204),rotta=Math.atan2(u-x,z-v)
console.log(via.nome,x,z,rotta)
assert(Math.hypot(x+1605.0806017262103,z-1099.5047992652305,rotta+.5450252054012146)<1e-8)
const storico=ref=>execFileSync('git',['show',ref+':src/sciatore.js'],{cwd:import.meta.dirname,encoding:'utf8'})
const hook=registerHooks({load(url,c,next){
  if(url.endsWith('/mondo-spinta-gioco-film.mjs?pendio')){
    const s=String(next(url,c).source)
    const film=s.slice(s.indexOf('async function installa('),s.indexOf('function verifica('))
    return {format:'module',shortCircuit:true,source:'export '+film.replace('installa(secco)','installa(secco,tu)').replace('const { tu, posaIdeale }','const { posaIdeale }')}
  }
  const ref=url.match(/sciatore\.js\?(63f90c6c|1f250acb)$/)?.[1]
  if(ref) return {format:'module',shortCircuit:true,source:storico(ref)}
  return next(url,c)
}})
const {installa}=await import('./mondo-spinta-gioco-film.mjs?pendio')
const cartella=process.argv[2]
const mac=cartella && JSON.parse(readFileSync(cartella+'/dopo-spinta-misure.json'))
const derive=new Map()
const registrati=cartella && JSON.parse(readFileSync(cartella+'/appoggi.json'))
for(const ref of ['63f90c6c','1f250acb','gioco']){
  const t=ref==='gioco'?tu:new (await import('../src/sciatore.js?'+ref)).Sciatore('tu')
  await t.pronto
  await installa(true,t)
  const dati=[]
  for(let f=0;f<=71;f++){
    const passo=globalThis.passoSpinta(true,f)
    t.colloca(...pista.p(200+passo.metri),ap,rotta)
    const punte=globalThis.appoggiSpinta(ap,dati.at(-1))
    for(const [i,p] of punte.entries()){
      const asta=t.bastoni[i].children[0], pos=asta.geometry.attributes.position
      const w=t.punti.punte[i].clone(), fine=w.clone().fromArray(p.xyz)
      let n=0
      p.puntaMm=Infinity
      for(let j=0;j<pos.count;j++){
        w.fromBufferAttribute(pos,j).applyMatrix4(asta.matrixWorld)
        if(w.distanceToSquared(fine)>=.035**2)continue
        n++
        p.puntaMm=Math.min(p.puntaMm,1000*(w.y-ap.altezza(w.x,w.z)))
      }
      assert.equal(n,75)
      if(ref==='63f90c6c' && mac)for(const datiMac of Object.values(mac)){
        const originale=datiMac[f].punte[i]
        assert(Math.abs(originale.puntaMm-p.puntaMm)<1e-5,'Mac '+f+' lato '+i)
        assert(originale.xyz.every((v,k)=>Math.abs(v-p.xyz[k])<1e-8))
      }
    }
    dati.push(punte)
  }
  for(const f of [23,66])for(const i of [0,1]){
    const a=dati.slice(f,f+6).map(p=>p[i]),h=a.map(p=>p.puntaMm)
    const deriva=a.slice(1).reduce((s,p)=>s+p.passoXZmm,0)
    console.log(ref,f,i,...h.map(x=>x.toFixed(3)),deriva)
    if(ref==='63f90c6c'){
      if(f===23)assert(Math.abs(Math.max(...h)-[7.54736,5.52884][i])<.00001)
      if(registrati)for(const caso of registrati.filter(r=>r.f===f && r.lato===i)){
        assert(Math.abs(caso.dopo.max-Math.max(...h))<1e-5 && Math.abs(caso.dopo.deriva-deriva)<1e-5)
      }
    } else {
      const key=f+'-'+i
      if(ref==='1f250acb')derive.set(key,deriva)
      else assert(deriva<derive.get(key))
      assert(h.every(x=>x>=0 && x<=1))
      if(registrati)for(const caso of registrati.filter(r=>r.f===f && r.lato===i)){
        assert(deriva<caso.prima.deriva && a[0].passoXZmm<caso.prima.passo && h[0]<caso.prima.quota)
      }
    }
  }
}
hook.deregister()
