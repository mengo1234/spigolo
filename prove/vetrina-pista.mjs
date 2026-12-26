// Lo stesso programma serve la copia prima e quella dopo. PORTA=5420 node prove/vetrina-pista.mjs cartella
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]??'prove/uscite/vetrina-pista'
mkdirSync(dir,{recursive:true})
const b=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
  args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],protocolTimeout:300000})
try {
  const p=await b.newPage(), errori=[]
  p.on('pageerror',e=>errori.push(e.message))
  p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errori.push(m.text())})
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5410)+'/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto',{timeout:120000})
  const dati=await p.evaluate(async()=>{
    const T=window.THREE
    const { formaStella,stellaVera,formaPacco,formaGhiaccio,materialeGhiaccio,formaTelaio }=await import('/src/premi.js')
    const { sostanza,trame }=await import('/src/sostanze.js')
    const { Mondo }=await import('/src/mondo.js')
    const { luceStudio }=await import('/prove/luce-studio.js')
    const { LARGA,LUNGA }=await import('/src/pedane.js')
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(804,536)
    r.toneMapping=T.ACESFilmicToneMapping
    const s=new T.Scene(), c=new T.PerspectiveCamera(38,1.5,.04,500)
    luceStudio({r,scena:s})
    s.background=new T.Color('#7b97b1')
    const guida=Object.assign(Object.create(Mondo.prototype),{scena:new T.Scene(),oggetti:[],presi:new Set(),altezza:()=>0})
    guida.gioco()
    // Entrano al massimo 48 anelli. Le porte e gli oggetti presi non partecipano.
    guida.oggetti=Array.from({length:60},(_,s)=>({s,l:0,alto:1.04,tipo:s===6?'porta':'gettone'}))
    guida.presi.add(2)
    guida.muoviGettoni(0,0)
    const fasce=[guida.gettoni,guida.anelli].filter(Boolean)
    const tot=fasce.reduce((n,f)=>n+f.count,0)
    const pos=[]
    for(const f of fasce)for(let i=0;i<f.count;i++){
      const m=new T.Matrix4()
      f.getMatrixAt(i,m)
      pos.push(-m.elements[14])
    }
    const coppia=(g,m=sostanza())=>{
      const o=new T.InstancedMesh(g,m,1)
      o.setMatrixAt(0,new T.Matrix4())
      return o
    }
    const cubo=new T.Group()
    cubo.add(coppia(formaPacco()),coppia(formaGhiaccio(),materialeGhiaccio(26)))
    const oggetti={
      anello:new T.Group(),
      stella:stellaVera(new T.Mesh(formaStella(),sostanza())),
      cubo, pedana:coppia(formaTelaio(LARGA,LUNGA))
    }
    oggetti.anello.add(...fasce)
    await trame().userData.pronto
    const matrice=new T.Matrix4()
    const viste={
      anello:[[.44,.15,1,1.98],[-.90,.32,-1,2.1],[.22,.13,1,8],[.22,.13,1,40]],
      stella:[[.11,1,.21,1.88],[.43,.88,.48,1.86]],
      cubo:[[.42,.4,1,3],[.85,.94,-1,3.55]],
      pedana:[[.67,.68,1,10],[.19,.28,1,6.6]]
    }
    window.riprendiPista=(nome,i)=>{
      const o=oggetti[nome], [x,y,z,d]=viste[nome][i]
      if(nome==='anello'){
        guida.oggetti=[{s:d,l:0,tipo:'gettone',alto:1.04}]
        guida.presi.clear()
        guida.muoviGettoni(0,0)
        const f=fasce.find(q=>q.count===1)
        f.getMatrixAt(0,matrice)
        o.position.setFromMatrixPosition(matrice).multiplyScalar(-1)
      }
      s.add(o)
      c.position.set(x,y,z).normalize().multiplyScalar(d)
      c.lookAt(0,0,0)
      r.render(s,c)
      s.remove(o)
      return r.domElement.toDataURL('image/jpeg',.97).split(',')[1]
    }
    return {tot,pos,viste}
  })
  assert.equal(dati.tot,48)
  assert.deepEqual(dati.pos.map(Math.abs).sort((a,b)=>a-b),Array.from({length:50},(_,i)=>i).filter(i=>i!==2&&i!==6))
  for(const [nome,viste] of Object.entries(dati.viste))for(const i of viste.keys()){
    const foto=await p.evaluate((nome,i)=>window.riprendiPista(nome,i),nome,i)
    writeFileSync(dir+'/'+nome+'-'+i+'.jpg',Buffer.from(foto,'base64'))
    console.log(nome,i)
  }
  assert.deepEqual(errori,[])
} finally { await b.close() }
