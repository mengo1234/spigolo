// PORTA=5420 CHROME=… node prove/forma-scarponi.mjs foglio.jpg s-cresta,s-brace [profilo,fronte,forma,retro,alto,vicino] [livello]
// La forma prima di tutto: profilo e fronte senza prospettiva, tre quarti, retro, e una foto da 20 cm. Una riga per modello.
// 'posati' è il paio slacciato delle terrazze (public/attrezzi/scarponi-posati.bin).
// GESSO=1 toglie colori e stampe, così si giudica solo la sagoma. GAMBA=1 mostra anche la ghetta.
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const [uscita,ids='s-cresta,s-brace',quali='profilo,fronte,forma,retro',livello='0']=process.argv.slice(2), e=process.env
const b=await puppeteer.launch({executablePath:e.CHROME,headless:true,protocolTimeout:200000,
  args:['--no-sandbox','--use-angle='+(e.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try {
  const p=await b.newPage(); p.on('pageerror',x=>console.log('ERR',x.message))
  p.on('console',m=>{if(/GL_INVALID|shader error|VALIDATE_STATUS|TypeError/i.test(m.text()))console.log(m.text())})
  await p.goto('http://127.0.0.1:'+(e.PORTA||5420)+'/prove/marche.html?atlante'); await p.waitForFunction('window.pronto',{timeout:120000})
  const [jpg,tri]=await p.evaluate(async(ids,quali,l,gesso,gamba,w,h)=>{
    const T=window.THREE, {geometriaScarpone,foglioScarpone}=await import('/src/scarponi.js'), {materiaAttrezzi}=await import('/src/attrezzi-materia.js'), {luceStudio}=await import('/prove/luce-studio.js')
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(w,h); r.toneMapping=T.ACESFilmicToneMapping; r.shadowMap.enabled=true
    const s=new T.Scene(), {sole}=luceStudio({scena:s,r}); s.background=new T.Color(0xb9cbdb); sole.position.set(1.65,2.4,-1.3)
    Object.assign(sole.shadow.camera,{left:-.43,right:.43,top:.43,bottom:-.43,near:.1,far:6}); sole.shadow.camera.updateProjectionMatrix(); sole.shadow.normalBias=.00028; sole.shadow.bias=-.000045
    const V={profilo:[[1,.222,-.01],[0,.222,-.01],0],fronte:[[0,.222,-1],[0,.222,0],0],forma:[[.55,.383,-.414],[0,.218,-.004],33],retro:[[.42,.33,.52],[0,.215,.01],33],
      alto:[[.12,.75,-.32],[0,.15,-.03],27],vicino:[[.185,.235,-.215],[.022,.135,-.075],40],lato:[[.27,.24,.06],[.03,.19,.03],40],interno:[[-.5,.33,-.42],[0,.215,-.004],33]}
    const sciolti=g=>{ g=g.clone(); for(const n of ['position','normal']){ const a=g.attributes[n], v=new Float32Array(a.count*3); for(let i=0;i<v.length;i++) v[i]=a.getComponent(i/3|0,i%3); g.setAttribute(n,new T.BufferAttribute(v,3)) } return g.rotateY(Math.PI).translate(0,.056,0) }
    const f=document.createElement('canvas'), g=f.getContext('2d'); f.width=w*quali.length; f.height=h*ids.length; const tri=[]
    for(const [y,id] of ids.entries()){
      const esposti=id==='posati' ? (await (await import('/src/scarponi-posati.js')).scarponiPosati())[0] : null
      const G=esposti ? sciolti(esposti[0]) : geometriaScarpone(id,1,l,gamba), m=esposti ? esposti[1] : gesso?new T.MeshStandardMaterial({color:0x9a9a9a,roughness:.55}):materiaAttrezzi(foglioScarpone(id),{neve:+gesso===0?.05:.13,scritte:true,consumo:.45})
      let K=G; if(!gesso){ await m.userData.pronta } 
      const o=new T.Mesh(K,m); o.castShadow=o.receiveShadow=true; s.add(o); tri.push(id+' '+G.index.count/3)
      for(const [x,q] of quali.entries()){
        const [da,a,fov]=V[q], c=fov?new T.PerspectiveCamera(fov,w/h,.004,12):new T.OrthographicCamera(-.195*w/h,.195*w/h,.195,-.195,.004,5)
        c.position.set(...da); c.lookAt(...a); r.render(s,c); g.drawImage(r.domElement,x*w,y*h)
      }
      s.remove(o); m.dispose()
    }
    return [f.toDataURL('image/jpeg',.94).split(',')[1],tri]
  },ids.split(','),quali.split(','),+livello,!!e.GESSO,!!e.GAMBA,+(e.L||640),+(e.A||640))
  writeFileSync(uscita,Buffer.from(jpg,'base64')); console.log(tri.join(' | '))
} finally { await b.close() }
