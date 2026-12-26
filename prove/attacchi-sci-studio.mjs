// PORTA=5420 CHROME=… node prove/attacchi-sci-studio.mjs cartella [gara pista libero bimbo salita ...]
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const [dir='prove/uscite/attacchi-sci', ...nomi] = process.argv.slice(2)
mkdirSync(dir,{recursive:true})
const b=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:600000,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle='+(process.env.ANGOLO??'swiftshader'),'--ignore-gpu-blocklist']})
try {
  const p=await b.newPage(),errori=[]
  p.on('pageerror',e=>errori.push(e.message))
  p.on('console',m=>{ if (m.type()==='error' && !m.text().includes('404')) errori.push(m.text()) })
  await p.setViewport({width:1040,height:740})
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5410)+'/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto')
  const tutti = await p.evaluate(async()=>{
    const { geometriaScarpone, foglioScarpone } = await import('/src/scarponi.js')
    const { geometriaAttrezzo } = await import('/src/attacchi.js')
    const { foglioAttrezzo } = await import('/src/attrezzi-grafiche.js')
    const { materiaAttrezzi } = await import('/src/attrezzi-materia.js')
    const { luceStudio } = await import('/prove/luce-studio.js')
    const T=window.THREE
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(innerWidth,innerHeight)
    r.toneMapping=T.ACESFilmicToneMapping
    r.shadowMap.enabled=true
    const scena=new T.Scene(), {sole}=luceStudio({scena,r})
    scena.background=new T.Color(0xb9cbdb)
    sole.position.set(1.65,2.4,-1.3)
    Object.assign(sole.shadow.camera,{left:-.43,right:.43,top:.43,bottom:-.43,near:.1,far:6})
    sole.shadow.camera.updateProjectionMatrix()
    sole.shadow.normalBias=.00028
    sole.shadow.bias=-.000045
    const neve=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshStandardMaterial({color:0xe9f3ff,roughness:.8}))
    neve.rotation.x=-Math.PI/2
    neve.receiveShadow=true
    scena.add(neve)
    const c=new T.PerspectiveCamera(33,innerWidth/innerHeight,.005,15)
    // L'ultima coppia di parametri è l'eventuale scarpone e la posizione dello sgancio.
    const viste={
      gara:['cresta',[.12,.18,-.34],[0,.068,-.226]],
      pista:['laguna',[.16,.145,-.31],[0,.061,-.205]],
      libero:['viola',[.135,.121,.33],[0,.076,.228]],
      bimbo:['folletto',[.115,.15,-.34],[0,.064,-.227]],
      salita:['fuorivia',[.131,.134,-.301],[0,.048,-.184]],
      tallone:['cresta',[.162,.184,.333],[0,.074,.229]],
      freno:['viola',[.235,.097,.225],[0,.027,.175],null,1],
      scatto:['cresta',[.217,.158,.266],[0,.084,.219],null,1],
      punte:['fuorivia',[.149,.093,-.263],[0,.052,-.177],null,1],
      pin:['fuorivia',[.153,.103,.293],[0,.063,.20],null,1],
      piede:['laguna',[.164,.103,-.271],[.02,.067,-.19],'s-laguna'],
      suola:['cresta',[.18,.11,.266],[.014,.074,.196],'s-cresta'],
      bussole:['fuorivia',[.126,.082,-.224],[.027,.058,-.17],'s-fuorivia'],
    }
    const elemento=(g,map)=>{
      const m=materiaAttrezzi(map,{neve:.07,consumo:.62})
      const o=new T.Mesh(g,m)
      o.castShadow=o.receiveShadow=true
      scena.add(o)
      return o
    }
    window.scattare=(nome)=>{
      const [id,da,mira,scarpa,aperto=0]=viste[nome]
      const sci=elemento(geometriaAttrezzo(id,0),foglioAttrezzo(id))
      sci.morphTargetInfluences[2]=aperto
      const pezzi=[sci]
      if(scarpa) pezzi.push(elemento(geometriaScarpone(scarpa,1,0),foglioScarpone(scarpa)))
      neve.position.y=-.00015-aperto*.106
      c.position.set(...da); c.lookAt(...mira)
      r.render(scena,c)
      const jpeg=r.domElement.toDataURL('image/jpeg',.965).split(',')[1]
      const n=sci.geometry.index.count/3
      for(const o of pezzi){scena.remove(o);o.material.dispose();o.geometry.dispose()}
      return {jpeg,n}
    }
    return Object.keys(viste)
  })
  for(const n of nomi.length?nomi:tutti) {
    assert(tutti.includes(n))
    const {jpeg,n:tri}=await p.evaluate(k=>scattare(k),n)
    assert.deepEqual(errori,[])
    writeFileSync(dir+'/'+n+'.jpg',Buffer.from(jpeg,'base64'))
    console.log(n,tri)
  }
} finally { await b.close() }
