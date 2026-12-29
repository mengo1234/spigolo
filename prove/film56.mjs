// Preparazione in una copia di prova pulita, prima di aprire Vite.
// git show fc400c49:src/corpi-pista.js > src/pista56-corpi-prima.js
// git show fc400c49:src/gente-pista.js | sed 's@\./corpi-pista.js@./pista56-corpi-prima.js@' > src/pista56-prima.js
// sed 's@/src/gente-pista.js@/src/pista56-prima.js@' prove/gente.html > prove/pista56-prima.html
// METRI=60 LIVELLO=media CHROME=/percorso/a/chrome PORTA=5410 node prove/film56.mjs
// Dal server di prova, con la versione precedente in src/pista56-prima.js
// e il copione di pista56. La distanza guida la simulazione e il LOD,
// mentre la camera di studio inquadra da vicino lo stesso modello.
import puppeteer from 'puppeteer-core'
import {mkdirSync,writeFileSync} from 'node:fs'
const E=process.env, metri=Number(E.METRI??150),livello=E.LIVELLO??'media',dir='prove/uscite/fluido/film'+metri
mkdirSync(dir,{recursive:true})
const b=await puppeteer.launch({executablePath:E.CHROME,headless:true,protocolTimeout:540000,args:['--enable-gpu','--use-angle='+(E.ANGOLO??'metal'),'--ignore-gpu-blocklist']})
try {
 for(const variante of ['prima','dopo']){
  const p=await b.newPage()
  try {
   p.setDefaultTimeout(480000)
   await p.setViewport({width:640,height:540})
   p.on('pageerror',e=>console.log(e.message.slice(0,200)))
   await p.evaluateOnNewDocument(()=>{let seme=419;Math.random=()=> (seme=seme*16807%2147483647)/2147483647})
   await p.goto('http://127.0.0.1:'+(E.PORTA??5410)+'/prove/'+(variante==='prima'?'pista56-prima':'gente')+'.html')
   await p.waitForFunction('window.pronto')
   const dati=await p.evaluate(async (d,l)=>{
    const {A,S}=window.palestra
    const {pista56}=await import('/prove/pista56-copione.js')
    S.scegli(l); S.r.setPixelRatio(1); S.r.setSize(640,540,false)
    const {n,passo}=pista56(A,d)
    const c=S.c;c.fov=27;c.aspect=640/540;c.near=.05;c.updateProjectionMatrix()
    for(let i=0;i<42;i++) passo(1/60)
    const lod=n.maglie[0].parent
    if(!lod.isLOD)throw Error('Modello senza livelli')
    lod.autoUpdate=false
    const stati=[]
    window.fotogramma56=()=>{
      passo(1/60);passo(1/60)
      const {x,y,z}=n.g.position
      const k=lod.levels.filter(q=>q.distance<=d).length-1
      lod.levels.forEach((q,i)=>q.object.visible=i===k)
      c.position.set(x+4,y+1.55,z+4);c.lookAt(x,y+.84,z);c.updateMatrixWorld()
      S.mondo.aggiorna(c,S.casa,S.t); S.r.render(S.s,c)
      if(!n.g.visible || S.r.getContext().isContextLost())throw Error('Sciatore o contesto perso')
      stati.push([x,y,z,k,...n.g.quaternion.toArray()])
      return S.r.domElement.toDataURL('image/jpeg',.94).split(',')[1]
    }
    window.stati56=stati
    return [n.i,n.vivo,S.nomeQualita,n.maglie.length]
   },metri,livello)
   console.log(variante,metri,dati)
   for(let i=0;i<120;i++){
    const foto=await p.evaluate(()=>window.fotogramma56())
    writeFileSync(dir+'/'+variante+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(foto,'base64'))
   }
   writeFileSync(dir+'/'+variante+'.json',JSON.stringify(await p.evaluate(()=>window.stati56)))
  } finally {await p.close()}
 }
}finally{await b.close()}
