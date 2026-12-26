// PORTA=5420 CHROME=… node prove/sdraio-studio.mjs cartella [tela incrocio ...]
// Le inquadrature si riferiscono alla pedana vera. "riposo" monta anche le tre persone.
import puppeteer from 'puppeteer-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const [dir='prove/uscite/sdraio',...scelte]=process.argv.slice(2)
const siti = ['Saxnerhütte','Kalcheralm',"Ratschingser Stub'n"]
const viste = {
  famiglia:[0,[-2.65,.43,2.77],17,3.54,.34,40],
  tela:[0,[-3.61,.46,2.65],-38,1.42,.51,44],
  incrocio:[0,[-3.85,.261,3.04],-57,.76,.22,46],
  perno:[0,[-3.98,.49,2.46],-102,.93,.32,46],
  lana:[0,[-2.8,.485,-.115],14,.79,.64,44],
  verde:[1,[4.20,.42,-.61],49,1.68,.37,40],
  grigia:[1,[-3.6,.488,-2.698],-161,1.04,.69,43],
  corta:[2,[-5.3,.46,3.75],-149,1.05,.60,41],
  riposo:[0,[-2.65,.50,2.77],32,3.98,.27,39,true],
  profilo:[0,[-3.61,.46,2.65],-70,1.93,.19,43,true],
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
  await page.evaluate(async (siti,livello)=>{
    const {THREE:T,K,s,r} = ST
    const {terrazza} = await import('/src/terrazza.js'), {finito} = await import('/src/fabbrica.js')
    const {metti} = await import('/src/qualita.js')
    metti(livello)
    s.children.find(o=>o.geometry?.type==='PlaneGeometry').visible=false
    const L=s.children.find(o=>o.isDirectionalLight)
    L.shadow.normalBias=.002; L.shadow.bias=-.00006
    s.add(L.target)
    const gruppi = []
    window.scattaSdraio = async ([sito,mira,az,d,dy,f,gente])=>{
      const nome=siti[sito]
      if (!gruppi[sito]) {
        const q=gruppi[sito]=terrazza(nome,sito===2?15.5:10.5,sito===2?12.5:8.5,()=>-.18)
        s.add(q.G)
        q.G.updateMatrixWorld(true)
        q.S.distanza(1,mira[0],mira[2])
        await finito()
      }
      gruppi.forEach((q,i)=>{q.G.visible=i===sito})
      const q=gruppi[sito], {G,S}=q
      if (gente && !q.attori) {
        const {Persone}=await import('/src/persone.js')
        const P=new Persone({scena:s},'alta')
        const ospiti=S.gente.filter(d=>d.fa==='sdraio').map((d,i)=>({...d,seme:134+i*17}))
        const gruppo=P.gruppo({G,nome,gente:ospiti,musica:true})
        await gruppo.attiva()
        if (!gruppo.pronto||gruppo.gente.length!==3) throw Error('Mancano le pose delle sdraio')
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
  },siti,e.LIVELLO||'ultra')
  for (const n of nomi) {
    const [tri,chiamate,jpeg]=await page.evaluate(v=>window.scattaSdraio(v),viste[n])
    writeFileSync(join(dir,n+'.jpg'),Buffer.from(jpeg,'base64'))
    console.log(n,tri,chiamate)
    if (errori.length) throw Error(errori.join('\n'))
  }
} finally { await b.close() }
