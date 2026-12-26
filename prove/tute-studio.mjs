// PORTA=5420 node prove/tute-studio.mjs cartella [petto gambe curva maestro ...]
// Usa lo sciatore del gioco, luce di studio e dettaglio massimo anche su GPU software.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const [dir='prove/uscite/tute-studio',...nomi]=process.argv.slice(2)
mkdirSync(dir,{recursive:true})
const b=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:600000,args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader']})
try {
  const p=await b.newPage(),errori=[]
  p.on('pageerror',e=>errori.push(e.message))
  p.on('console',m=>{ if(m.type()==='error'&&!m.text().includes('404')) errori.push(m.text()) })
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5410)+'/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto')
  const v=await p.evaluate(async lato=>{
    const T=window.THREE, base=document.createElement('base')
    base.href=location.origin+'/'; document.head.prepend(base)
    const {metti,qualita}=await import('/src/qualita.js')
    metti('ultra')
    const {Sciatore,posaIdeale}=await import('/src/sciatore.js')
    const {luceStudio}=await import('/prove/luce-studio.js')
    const {CAPI}=await import('/src/trama.js')
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(lato,Math.round(lato*1.16))
    r.toneMapping=T.ACESFilmicToneMapping
    r.shadowMap.enabled=true
    const scena=new T.Scene(), {sole,volta}=luceStudio({scena,r})
    volta.visible=false
    scena.background=new T.Color(0xb9cbdc)
    scena.fog=new T.Fog(0xb9cbdc,16,56)
    sole.position.set(3.2,4.1,-3.6)
    Object.assign(sole.shadow.camera,{left:-1.6,right:1.6,top:2.1,bottom:-1.1,near:1,far:10})
    sole.shadow.camera.updateProjectionMatrix()
    sole.shadow.bias=-.000045; sole.shadow.normalBias=.001
    const neve=new T.Mesh(new T.PlaneGeometry(24,24),new T.MeshStandardMaterial({color:0xe9f3ff,roughness:.8}))
    neve.rotation.x=-Math.PI/2; neve.receiveShadow=true; scena.add(neve)
    const c=new T.PerspectiveCamera(32,r.domElement.width/r.domElement.height,.03,32)
    const soggetti={}, piano={altezza:()=>0,normale:()=>new T.Vector3(0,1,0)}
    const viste={
      soccorso:[[.56,1.42,-2.14],[0,1.08,-.04],13],
      petto:[[.27,1.35,-1.84],[0,1.13,-.04]],
      innevata:[[.27,1.35,-1.84],[0,1.13,-.04]],
      giacca:[[1.25,1.24,-1.12],[0,1.12,0]],
      gambe:[[.96,.6,-1.45],[0,.54,0]],
      orlo:[[.38,.26,-1.29],[0,.30,-.04]],
      ghetta:[[-.63,.19,.3],[-.16,.22,-.03]],
      piega:[[.85,.21,-.57],[.34,.21,-.125],48],
      lato:[[1.7,.58,-.34],[0,.56,0]],
      curva:[[1.96,1.15,-3.3],[0,.75,0],48],
      maestro:[[-1.85,1.3,-2.62],[0,1.,-.01],10],
      schiena:[[-1.78,1.68,1.27],[0,1.07,0],-12],
    }
    window.ripresa=async nome=>{
      const chi=nome==='maestro'?'maestro':'tu'
      const sc=soggetti[chi]??=new Sciatore(chi)
      await sc.pronto
      if(!sc.gruppo.parent){sc.dettaglio(0);scena.add(sc.gruppo)}
      for(const o of Object.values(soggetti))o.gruppo.visible=o===sc
      sc.atleta.colora(nome==='soccorso'?CAPI.tuta.find(c=>c.id==='soccorso').c:{})
      sc.atleta.neve.value.set(0,0)
      const [da,a,angolo=0]=viste[nome]
      sc.applica({...posaIdeale(angolo),rotta:0}); sc.colloca(0,0,piano,0)
      // Campione di neve dopo una caduta sul fianco. La posa resta
      // identica a quella del petto asciutto per confrontare i due strati.
      if(nome==='innevata'){
        sc.atleta.neve.value.set(.82,.94)
        sc.atleta.neveB.value.set(.54,.18,.22,.84)
        sc.atleta.neveC.value.set(.32,.68,.21,.94)
        sc.atleta.neveG.value.set(.66,.8)
      }
      c.position.set(...da);c.lookAt(...a)
      const m=sc.atleta.maglia
      window.campione={sc,c,r,scena,m}
      r.render(scena,c)
      return {qualita:qualita.nome,livello:sc.fine,leggera:!!m.material.defines.LEGGERA,triangoli:m.geometry.index.count/3,png:r.domElement.toDataURL('image/png').split(',')[1]}
    }
    return Object.keys(viste)
  },Number(process.env.L??1040))
  for(const n of nomi.length?nomi:v){
    assert(v.includes(n))
    const {png,...info}=await p.evaluate(k=>ripresa(k),n)
    assert.deepEqual(errori,[])
    assert.equal(info.qualita,'ultra');assert.equal(info.livello,0);assert(!info.leggera)
    writeFileSync(dir+'/'+n+'.png',Buffer.from(png,'base64'))
    console.log(n,info)
  }
} finally { await b.close() }
