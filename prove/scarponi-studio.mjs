// PORTA=5420 CHROME=… node prove/scarponi-studio.mjs cartella [s-cresta m-duna leva puntale …]
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const [dir='prove/uscite/scarponi', ...nomi] = process.argv.slice(2)
mkdirSync(dir,{recursive:true})
const b=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:600000,args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),'--ignore-gpu-blocklist']})
try {
  const p=await b.newPage(),errori=[]
  p.on('pageerror',e=>errori.push(e.message))
  p.on('console',m=>{ if (m.type()==='error' && !m.text().includes('404')) errori.push(m.text()) })
  await p.setViewport({width:840,height:700})
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5410)+'/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto')
  const tutti = await p.evaluate(async()=>{
    const { geometriaScarpone, foglioScarpone, DA_SCI, DA_TAVOLA } = await import('/src/scarponi.js')
    const { geometriaAttrezzo, attaccoTavola } = await import('/src/attacchi.js')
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
    const viste={
      puntalini:['fuorivia',[.182,.135,-.314],[0,.049,-.184]],
      alzatacco:['fuorivia',[.163,.165,.35],[0,.061,.215]],
      leva:['cresta',[.25,.236,.38],[0,.077,.218]],
      puntale:['cresta',[.16,.19,-.37],[0,.064,-.221]],
      cricchetto:['t-cresta',[.39,.23,-.33],[0,.145,0]],
      snodo:['s-cresta',[.41,.24,.14],[.05,.17,.025]],
      suola:['m-duna',[.38,.118,-.27],[.05,.077,-.076]],
    }
    window.scattare=(nome)=>{
      const [id,da,mira]=viste[nome]??[nome,[.636,.383,-.453],[0,.186,.004]]
      const sci=!!DA_SCI[id],morbido=!!DA_TAVOLA[id],scarpa=sci||morbido
      const g=scarpa?geometriaScarpone(id,1,0):id==='t-cresta'?attaccoTavola(1,0,0x15181c,0xf08a12):geometriaAttrezzo(id,0)
      const map=scarpa?foglioScarpone(id):foglioAttrezzo(id)
      const m=materiaAttrezzi(map,{neve:.13,consumo:.62})
      const o=new T.Mesh(g,m)
      o.castShadow=o.receiveShadow=true
      scena.add(o)
      g.computeBoundingBox()
      neve.position.y=g.boundingBox.min.y-.00015
      c.position.set(...da); c.lookAt(...mira)
      r.render(scena,c)
      const jpeg=r.domElement.toDataURL('image/jpeg',.965).split(',')[1]
      scena.remove(o);m.dispose();g.dispose()
      return {jpeg,n:g.index.count/3}
    }
    return Object.keys({...DA_SCI,...DA_TAVOLA,...viste})
  })
  for(const n of nomi.length?nomi:tutti) {
    assert(tutti.includes(n))
    const {jpeg,n:tri}=await p.evaluate(k=>scattare(k),n)
    assert.deepEqual(errori,[])
    writeFileSync(dir+'/'+n+'.jpg',Buffer.from(jpeg,'base64'))
    console.log(n,tri)
  }
} finally { await b.close() }
