// PORTA=5420 CHROME=… node prove/tinozza-studio.mjs cartella [vasca stufa ...]
// Tutte le mire sono relative al centro della tinozza. Vasca calda nei due estremi del moto reale.
import puppeteer from 'puppeteer-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const [dir='prove/uscite/tinozza',...scelte]=process.argv.slice(2)
const viste = {
  vasca:[[.21,.68,.08],34,3.54,.48,45],
  doghe:[[-.61,.62,.825],-34,1.02,.08,43],
  cerchi:[[-.52,.535,.952],-30,.73,.11,41],
  stufa:[[1.24,.75,-.16],56,2.52,.23,47],
  gradini:[[0,.29,1.31],-29,1.22,.47,45],
  basso:[[.68,.928,-.706],-45,.91,.52,39,0,Math.PI/2*3/1.7],
  alto:[[.68,.928,-.706],-45,.91,.52,39,0,Math.PI/2/1.7],
  ospiti:[[.13,.91,.04],-34,3.65,.3,42,1],
}
const nomi = scelte.length ? scelte : Object.keys(viste)
for (const n of nomi) if (!viste[n]) throw Error('Vista sconosciuta '+n)
if (dir==='--elenca') { console.log(nomi.join(' ')); process.exit(0) }
mkdirSync(dir,{recursive:true})
const e = process.env
const b = await puppeteer.launch({executablePath:e.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
  protocolTimeout:600000,args:['--no-sandbox','--use-angle='+(e.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try {
  const page = await b.newPage(), errori=[]
  page.on('pageerror',m=>errori.push(m.message))
  page.on('console',m=>{ if (/GL_INVALID|shader error|VALIDATE_STATUS|TypeError|\[persone\]|\[fabbrica\]/i.test(m.text())) errori.push(m.text()) })
  await page.setViewport({width:+(e.L||960),height:+(e.A||640)})
  await page.goto('http://127.0.0.1:'+(e.PORTA||5420)+'/prove/persone-studio.html?edifici='+(e.LIVELLO||'ultra'))
  await page.waitForFunction('window.pronto',{timeout:180000})
  await page.evaluate(async livello=>{
    const {THREE:T,K,s,r} = ST
    const {terrazza} = await import('/src/terrazza.js'), {finito} = await import('/src/fabbrica.js')
    const {metti} = await import('/src/qualita.js')
    metti(livello)
    s.children.find(o=>o.geometry?.type==='PlaneGeometry').visible=false
    const L=s.children.find(o=>o.isDirectionalLight)
    L.shadow.normalBias=.002; L.shadow.bias=-.00006
    s.add(L.target)
    const nome="Ratschingser Stub'n"
    const q=terrazza(nome,15.5,12.5,()=>-.18), {G,S}=q
    s.add(G)
    const acqua=S.mobili.find(m=>m.o?.geometry?.type==='CircleGeometry')
    if (!acqua) throw Error('Acqua calda mancante')
    G.updateMatrixWorld(true)
    S.distanza(1,S.vapore.x,S.vapore.z)
    await finito()
    let prima=0
    window.scattaTinozza = async ([centro,az,d,dy,f,gente,tempo=2])=>{
      const mira=[centro[0]+S.vapore.x,centro[1],centro[2]+S.vapore.z]
      acqua.passo(null,tempo-prima)
      prima=tempo
      if (Math.abs(acqua.o.position.y-(.90+.006*Math.sin(tempo*1.7)))>1e-6) throw Error('Fase acqua')
      if (gente && !q.attori) {
        const {Persone}=await import('/src/persone.js')
        const P=new Persone({scena:s},'alta')
        const ospiti=S.gente.filter(d=>d.fa==='bagno').map((d,i)=>({...d,seme:134+i*17}))
        const gruppo=P.gruppo({G,nome,gente:ospiti,musica:true})
        await gruppo.attiva()
        if (!gruppo.pronto||gruppo.gente.length!==3) throw Error('Mancano le pose della tinozza')
        gruppo.eroe={x:16,y:0,z:20}; gruppo.angolo=gruppo.accolti=0
        q.attori=gruppo.gente.map(p=>{
          p.liv=p.prima=p.resto=0; p.mix=p.dist=1; p.davanti=true
          const o=p.maglie[0]=new T.Mesh(K.cuci([{...p.spec,riga:p.riga}],0),P.mat.m)
          o.customDepthMaterial=P.mat.d
          o.castShadow=o.receiveShadow=true; o.frustumCulled=false; G.add(o)
          return o
        })
        for (let i=0;i<120;i++) {
          P.t=i/60
          for (const p of gruppo.gente) P.muovi(p,1/60,i/30+6,false,false)
        }
      }
      for (const o of q.attori??[]) o.visible=!!gente
      L.target.position.set(...mira); L.position.copy(L.target.position).add(new T.Vector3(-3,6,4))
      const lato=Math.max(2,d)
      Object.assign(L.shadow.camera,{left:-lato,right:lato,top:lato,bottom:-lato,near:.1,far:25})
      L.shadow.camera.updateProjectionMatrix()
      S.distanza(d,mira[0],mira[2]); await finito(); S.distanza(d,mira[0],mira[2])
      ST.scatta(mira,az,d,dy,f)
      const gl=r.getContext()
      if (gl.isContextLost()||gl.getError()!==gl.NO_ERROR) throw Error('Errore WebGL')
      return [r.info.render.triangles,r.info.render.calls,r.domElement.toDataURL('image/jpeg',.965).split(',')[1]]
    }
  },e.LIVELLO||'ultra')
  for (const n of nomi) {
    const [tri,chiamate,jpeg]=await page.evaluate(v=>window.scattaTinozza(v),viste[n])
    writeFileSync(join(dir,n+'.jpg'),Buffer.from(jpeg,'base64'))
    console.log(n,tri,chiamate)
    if (errori.length) throw Error(errori.join('\n'))
  }
} finally { await b.close() }
