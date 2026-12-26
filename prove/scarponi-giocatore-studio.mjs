// CPU=1 node prove/scarponi-giocatore-studio.mjs cartella [ganci occhietti ...]
// PORTA=5420 CHROME=… node prove/scarponi-giocatore-studio.mjs cartella
// DISTANZE=1 aggiunge per ogni modello tre viste sulla stessa linea di mira.
// Gli angoli di campo e le distanze sono riportati nel nome della serie.
// LIVELLO=0 o 1, SCARPONI=/altra/copia/src/scarponi.js per il prima in CPU.
import {mkdirSync,writeFileSync,unlinkSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import * as T from 'three'
import {proiezione} from './proiezione-studio.mjs'
import puppeteer from 'puppeteer-core'

const viste={
  ganci:['s-cresta',[.27,.271,-.256],[.02,.133,-.092],26,true],
  fibbia:['s-brace',[.295,.184,-.098],[.043,.146,-.053],26,true],
  scarpetta:['s-cresta',[.334,.433,-.246],[0,.292,.015],29,false],
  aperto:['s-fuorivia',[.46,.356,-.397],[0,.21,.005],36,false,.98],
  battistrada:['s-laguna',[.24,-.27,-.23],[0,.083,-.05],36,true],
  occhietti:['m-duna',[.248,.242,-.237],[.013,.11,-.068],28,true],
  rotella:['m-gomma',[.315,.17,-.122],[.047,.149,-.04],28,true],
  collo:['m-notte',[.36,.41,-.24],[0,.24,.046],30,false],
}
for(const id of ['s-cresta','s-laguna','s-brace','s-folletto','s-fuorivia','m-duna','m-gomma','m-notte','m-ghiaccio','m-larice']) {
  viste[id]=[id,[.55,.383,-.414],[0,id.startsWith('s')?.205:.157,.004],32,false]
  if(process.env.DISTANZE==='1'){
    // Tre tagli geometrici verificabili nella stessa prospettiva.
    const centro=viste[id][2], punto=new T.Vector3(...centro)
    const verso=new T.Vector3(...viste[id][1]).sub(punto).normalize()
    for(const [d,f,l] of [[.72,32,0],[3,46,1],[9,46,2]]){
      const camera=punto.clone().addScaledVector(verso,d)
      viste[id+'-'+d+'m-'+f]=[id,camera.toArray(),centro,f,false,0,l]
    }
  }
}
const [dir='prove/uscite/scarponi-giocatore',...elenco]=process.argv.slice(2)
const nomi=elenco.length?elenco:Object.keys(viste).filter(n=>process.env.DISTANZE!=='1'||n.includes('m-46')||n.includes('m-32'))
if(dir==='--elenca'){console.log(nomi.join(' '));process.exit(0)}
for(const n of nomi) if(!viste[n]) throw Error('Vista sconosciuta '+n)
const e=process.env, w=+(e.L||960), h=+(e.A||720), livello=+(e.LIVELLO||0)
mkdirSync(dir,{recursive:true})
if(e.CPU) {
  const {geometriaScarpone}=await import(e.SCARPONI?pathToFileURL(resolve(e.SCARPONI)):'../src/scarponi.js')
  for(const n of nomi) {
    const [id,da,a,f,indossato,apri,l=livello]=viste[n]
    const g=geometriaScarpone(id,1,l,indossato).clone()
    if(apri&&g.morphAttributes.position) {
      const p=g.attributes.position.array,m=g.morphAttributes.position[0].array
      for(let j=0;j<p.length;j++) p[j]+=apri*m[j]
      g.computeVertexNormals()
    }
    const c=new T.PerspectiveCamera(f,w/h,.004,12)
    c.position.set(...da);c.lookAt(...a);c.updateMatrixWorld()
    const rgb=proiezione([g],c,w,h),ppm=join(dir,n+'-'+process.pid+'.ppm')
    writeFileSync(ppm,Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),rgb]))
    try {execFileSync('magick',[ppm,join(dir,n+'.png')],{stdio:'inherit'})} finally {unlinkSync(ppm)}
    console.log(n,g.index.count/3)
  }
} else {
  const b=await puppeteer.launch({executablePath:e.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
    protocolTimeout:600000,args:['--no-sandbox','--use-angle='+(e.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
  try {
    const p=await b.newPage(),errori=[]
    p.on('pageerror',m=>errori.push(m.message))
    p.on('console',m=>{if(/GL_INVALID|shader error|VALIDATE_STATUS|TypeError/i.test(m.text())) errori.push(m.text())})
    await p.setViewport({width:w,height:h})
    await p.goto('http://127.0.0.1:'+(e.PORTA||5420)+'/prove/marche.html?atlante')
    await p.waitForFunction('window.pronto',{timeout:180000})
    await p.evaluate(async livello=>{
      const T=window.THREE
      const {geometriaScarpone,foglioScarpone}=await import('/src/scarponi.js')
      const {materiaAttrezzi}=await import('/src/attrezzi-materia.js')
      const {luceStudio}=await import('/prove/luce-studio.js')
      const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
      r.setSize(innerWidth,innerHeight)
      r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true
      const scena=new T.Scene(), {sole}=luceStudio({scena,r})
      scena.background=new T.Color(0xb9cbdb)
      sole.position.set(1.65,2.4,-1.3)
      Object.assign(sole.shadow.camera,{left:-.43,right:.43,top:.43,bottom:-.43,near:.1,far:6})
      sole.shadow.camera.updateProjectionMatrix()
      sole.shadow.normalBias=.00028
      sole.shadow.bias=-.000045
      const c=new T.PerspectiveCamera(33,innerWidth/innerHeight,.004,12)
      window.ripresa=([id,da,a,f,indossato,apri,l=livello])=>{
        const g=geometriaScarpone(id,1,l,indossato)
        const m=materiaAttrezzi(foglioScarpone(id),{neve:.13,consumo:.62})
        const o=new T.Mesh(g,m)
        o.castShadow=o.receiveShadow=true
        if(apri&&o.morphTargetInfluences)o.morphTargetInfluences[0]=apri
        scena.add(o)
        c.fov=f;c.position.set(...da);c.lookAt(...a);c.updateProjectionMatrix()
        r.render(scena,c)
        const gl=r.getContext()
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Errore WebGL')
        const jpeg=r.domElement.toDataURL('image/jpeg',.965).split(',')[1]
        scena.remove(o);m.dispose()
        return [g.index.count/3,jpeg]
      }
    },livello)
    for(const n of nomi) {
      const [tri,jpeg]=await p.evaluate(v=>window.ripresa(v),viste[n])
      if(errori.length) throw Error(errori.join('\n'))
      writeFileSync(join(dir,n+'.jpg'),Buffer.from(jpeg,'base64'))
      console.log(n,tri)
    }
  } finally {await b.close()}
}
