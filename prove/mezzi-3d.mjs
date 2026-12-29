// PORTA=5420 CHROME=… node prove/mezzi-3d.mjs prove/uscite/mezzi [sterzo cingolo moto faro volo coda auto]
// Usare lo stesso file puntando ai due server a turno. FOTOGRAMMI=12 per una sequenza.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

export async function foto(browser, cartella, nomi = []) {
  mkdirSync(cartella, { recursive:true })
  const p=await browser.newPage(), errori=[]
  p.on('pageerror', e => errori.push(e.message))
  p.on('console', m => {
    if (m.type()==='error' && !/404/.test(m.text()) || /\[armi\]|VALIDATE_STATUS|shader error/i.test(m.text())) errori.push(m.text())
  })
  try {
    await p.setViewport({width:+(process.env.L||840),height:+(process.env.A||560)})
    await p.goto('http://127.0.0.1:' + (process.env.PORTA || 5410) + '/prove/marche.html?atlante')
    await p.waitForFunction('window.pronto')
    const viste=await p.evaluate(async nomi=>{
      document.body.replaceChildren()
      const T=window.THREE
      const { luceStudio,SOLE }=await import('/prove/luce-studio.js')
      const { Motoslitta,Elicottero }=await import('/src/mezzi.js')
      const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
      r.setSize(innerWidth,innerHeight)
      r.toneMapping=T.ACESFilmicToneMapping
      r.shadowMap.enabled=true
      r.shadowMap.type=T.PCFShadowMap
      const scena=new T.Scene(), luce=luceStudio({scena,r}), c=new T.PerspectiveCamera(31,innerWidth/innerHeight,.02,180)
      const piano=new T.Mesh(new T.PlaneGeometry(80,80).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xe9f3ff,roughness:.89}))
      piano.position.y=-.035
      piano.receiveShadow=true
      scena.add(piano)
      const camere={
        sterzo:[0,[.40,.17,.95],[.81,.42,2.13]],
        cingolo:[0,[-.12,.18,-1.035],[-1.11,.20,-1.33]],
        moto:[0,[0,.64,0],[-3.72,1.58,2.84]],
        faro:[1,[.14,.49,1.58],[1.08,-.49,2.37]],
        volo:[1,[0,1.6,-.65],[-9,-2.35,8.35]],
        coda:[1,[0,2.5,-5.24],[-3.74,2.74,-6.14]],
        lontana:[0,[0,.64,0],[-13.6,4.7,9.3]],
        lontano:[1,[0,1.6,-.65],[-37,-4,36]],
        auto:[2,[.57,.29,.97],[1.84,.49,1.54]]
      }
      const lista=nomi.length?nomi:Object.keys(camere)
      const mezzi=[Motoslitta,Elicottero].map((Tipo,i)=>lista.some(k=>camere[k][0]===i)?new Tipo(scena,()=>0):null)
      if (lista.includes('auto')) {
        const { Macchine }=await import('/src/auto.js')
        const g=new T.Group(), macchine=new Macchine(g)
        scena.add(g)
        macchine.aggiungi([{m:new T.Matrix4(),seme:8}])
        const posto=macchine.posti[0]
        posto.k=0
        posto.neve=0
        posto.c.set(0x235579)
        await macchine.aggiorna(0,0)
        const maglia=macchine.maglie[0][0]
        for (const o of g.children) o.visible=false
        mezzi.push({g,posa(t){
          posto.moto[1]=.6*Math.cos(8*t)
          macchine.riempi(maglia,[posto])
        }})
      }
      const pronti=[]
      scena.traverse(o=>{ if(o.userData.pronto) pronti.push(o.userData.pronto) })
      await Promise.all(pronti)
      const [m,e,auto]=mezzi
      window.scatta=(nome,t)=>{
        const [i,bersaglio,vista]=camere[nome]
        piano.position.y=i===2 ? 0 : -.035
        if(m) m.g.visible=i===0
        if(e) e.g.visible=e.fascio.visible=e.tondo.visible=i===1
        if(auto) auto.g.visible=i===2
        if(i===2) auto.posa(t)
        else if(i===1) {
          e.t=1
          e.y=24
          e.m=null
          e.rot.rotation.y=.27
          e.rotino.rotation.x=-.48
          e.passo(t,{x:0,z:0,yaw:0,vede:true},{x:13-65*t,z:21},null)
        } else {
          m.v0=3
          m.t=0
          m.piega=0
          if(m.trasmissione) m.trasmissione.corsa=m.trasmissione.grande=m.trasmissione.piccola=0
          m.corpo.levels[0].object.visible=true
          m.passo(t,{x:0,z:0,yaw:0,v:3,curva:1.55*Math.cos(t*10)},null)
        }
        const origine=mezzi[i].g.position
        const qui=new T.Vector3(...bersaglio).add(origine)
        c.position.set(...vista).add(origine)
        c.lookAt(qui)
        luce.volta.position.copy(c.position)
        luce.sole.target.position.copy(qui)
        luce.sole.position.copy(qui).addScaledVector(SOLE,60)
        const d=i===1?6:2
        Object.assign(luce.sole.shadow.camera,{left:-d,right:d,bottom:-d,top:d})
        luce.sole.shadow.camera.updateProjectionMatrix()
        luce.sole.shadow.normalBias=.003
        r.render(scena,c)
        const lod=i===2 ? 0 : mezzi[i].corpo.getCurrentLevel()
        return {lod,immagine:r.domElement.toDataURL('image/jpeg',.95).split(',')[1],chiamate:r.info.render.calls}
      }
      return lista
    },nomi)
    const n=+(process.env.FOTOGRAMMI || 1)
    for (const nome of viste) for(let k=0;k<n;k++) {
      const t=n===1 ? .052 : .015+k/60
      const {lod,immagine,chiamate}=await p.evaluate((a,b)=>window.scatta(a,b),nome,t)
      assert.equal(lod, nome.startsWith('lontan')?1:0,nome)
      const file=nome+(n>1?'-'+String(k).padStart(3,'0'):'')+'.jpg'
      writeFileSync(cartella+'/'+file, Buffer.from(immagine,'base64'))
      console.log(file, 'LOD',lod,chiamate,'chiamate')
      if(errori.length) throw Error(errori.join('\n'))
    }
  } finally { await p.close() }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const b=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless:true,protocolTimeout:600000,
    args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
  try { await foto(b,process.argv[2]??'prove/uscite/mezzi',process.argv.slice(3)) }
  finally { await b.close() }
}
