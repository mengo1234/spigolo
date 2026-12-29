// PORTA=5420 CHROME=… node prove/mani-pista-foto.mjs foglio.jpg [indici, es. 3,9,12,5]
// Mani, guanti e manici di chi scende, dentro la pista vera: una riga per persona. Colonne: da vicino, modello di media distanza, sagoma leggera.
// LATO=0 sinistra, 1 destra; AZ gira attorno. Le ultime due sono a 16 m con un obiettivo lungo, così le tre inquadrature coincidono e si vede che cosa cambia con la distanza.
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const [uscita='prove/uscite/mani.jpg', chi='3,9,12,5']=process.argv.slice(2), AZ=+(process.env.AZ ?? 60)
const b=await puppeteer.launch({executablePath:process.env.CHROME,headless:true,protocolTimeout:280000,
  args:['--no-sandbox','--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try {
  const p=await b.newPage()
  p.on('pageerror',e=>console.log('ERR',e.message))
  await p.evaluateOnNewDocument(()=>{ window.__gente='ultra'; let s=127; Math.random=()=>(s=s*16807%2147483647)/2147483647 })
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/prove/gente.html')
  await p.waitForFunction('window.pronto',{timeout:240000})
  const jpg=await p.evaluate(async(chi,AZ,LATO)=>{
    const {A,F,S,x0,y0,z0}=window.palestra, C=A.corpi
    const K=await import('/src/persone-corpo.js'), {QUALITA}=await import('/src/persone.js')
    S.scegli('ultra'); C.qualita('ultra'); K.misure(QUALITA.ultra); await Promise.all([K.caricaTrame(),K.carica()])
    for(const n of A.lista) A.spegni(n)
    const w=640,h=560,f=document.createElement('canvas'),g=f.getContext('2d'); f.width=3*w; f.height=h*chi.length
    const q=S.c.position.clone()
    for(const [r,i] of chi.entries()){
      const n=A.lista.find(n=>n.i===i); A.parte(n,0,10,A.livello(n)); n.vivo=n.g.visible=true
      Object.assign(n,{giu:0,fai:'riposa',vc:8,v:8,x:x0,z:z0,alto:0,curva:0,spinta:0,plow:0,frenata:0})
      A.posa(n,x0,z0,0); n.g.rotation.set(0,0,0); n.corpo.rotation.set(0,0,0); n.corpo.scale.x=1
      n.maglie[0].morphTargetInfluences.fill(0); A.muovi(n,0,0,0,0); C.giro=0; n.stoffa=F.corporatura(n.i,n.taglia)
      if(!C.pronti.has(n)) await C.cuci(n)
      for(let j=0;j<3;j++){
        const d=j?16:.42, a=AZ*Math.PI/180
        if(j<2){ for(let k=0;k<26;k++){C.veste(n,n.stoffa,d,1/60);C.fine()} } else C.svesti(n)
        S.r.setPixelRatio(1); S.r.setSize(w,h,false); S.c.fov=j?1.25:46; S.c.near=.04; S.c.aspect=w/h; S.c.updateProjectionMatrix()
        if(n.corpoVero){ const o=n.corpoVero, i=9+3*LATO; n.g.updateWorldMatrix(true,true); q.set(o.X[i],o.X[i+1]-.02,o.X[i+2]); o.g.localToWorld(q) }
        S.c.position.set(q.x+Math.sin(a)*d,q.y+d*.27,q.z+Math.cos(a)*d); S.c.lookAt(q.x,q.y,q.z)
        S.mondo.aggiorna(S.c,S.casa,S.t); n.g.updateWorldMatrix(true,true); S.r.render(S.s,S.c); g.drawImage(S.r.domElement,j*w,r*h)
      }
      A.spegni(n)
    }
    return f.toDataURL('image/jpeg',.93).split(',')[1]
  },chi.split(',').map(Number),AZ,+(process.env.LATO??0))
  writeFileSync(uscita,Buffer.from(jpg,'base64'))
} finally { await b.close() }
