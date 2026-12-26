// Da questa copia, contro lo stesso server prima e dopo l'intervento.
// PORTA=5420 CHROME=... node prove/presa-bastoni-studio.mjs cartella [spinta guanto ...]
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const [dir='prove/uscite/presa-bastoni',...nomi]=process.argv.slice(2)
mkdirSync(dir,{recursive:true})
const b=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:600000,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader']})
try {
  const p=await b.newPage(),errori=[]
  p.on('pageerror',e=>errori.push(e.message))
  p.on('console',m=>{if(/WebGL|GL_INVALID|INVALID_OPERATION/i.test(m.text()))console.log(m.text().slice(0,350))})
  p.on('console',m=>{ if(m.type()==='error'&&!m.text().includes('404')) errori.push(m.text()) })
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5410)+'/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto')
  const v=await p.evaluate(async ({lato,sorgente})=>{
    const T=window.THREE, base=document.createElement('base')
    base.href=location.origin+'/'; document.head.prepend(base)
    // Come in gioco, registra le uniformi della luce prima di creare i materiali.
    await import('/src/luce.js')
    const {metti,qualita}=await import('/src/qualita.js')
    metti('ultra')
    const {Sciatore,posaIdeale}=await import('/src/sciatore.js')
    const {luceStudio}=await import('/prove/luce-studio.js')
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(lato,Math.round(lato*.75))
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
    const {Anima}=await import('/src/anima.js')
    const sc=new Sciatore('tu')
    await sc.pronto
    sc.dettaglio(0)
    scena.add(sc.gruppo)
    const piano={altezza:()=>0,normale:()=>new T.Vector3(0,1,0)}
    // Punto di mira sul polso, che dipende solo dalle direzioni misurate.
    const viste={
      raccolta:['uovo',29,[1.22,.35,-.52]],
      spinta:['spinta',38,[1.42,.36,.24]],
      guanto:['spinta',38,[.46,-.04,.55]],
      palmo:['spinta',5,[-.28,-.05,-.42]],
      pattino:['pattino',74,[2.32,.42,-.33]],
      curva:['curve',38,[1.43,.22,-.62]],
      punta:['curve',38,[3.25,.78,-1.34],[0,.91,-.12]],
      uovo:['uovo',60,[1.94,.39,-.76],[0,.91,-.22]],
      raccolta2:['uovo',43,[1.38,.54,-.54],[0,.84,-.35]],
      piana:['pattino',68,[1.36,.68,-2.14],[0,.69,-.20]],
      piegato:['stacco',.68,[1.56,.54,-1.45],[.18,.54,-.21]],
      solleva:['stacco',.83,[2.16,.41,-1.13],[.16,.90,-.21]],
      spalla:['piedi',.32,[1.34,.36,-1.14],[.21,1.39,-.21]],
      afferra:['piedi',1.22,[.55,-.12,-.61],[.29,1.49,-.41]],
      sedile:['sedile',1,[1.12,.28,-1.36],[.10,.91,-.24]],

    }
    const {azione:passi}=await import('data:text/javascript;base64,'+sorgente)
    window.ripresa=async nome=>{
      const [modo,k,da,a]=viste[nome]
      const postazione={tu:sc,d:null}
      sc.gruppo.position.set(0,0,0)
      sc.gruppo.quaternion.identity()
      if (modo==='stacco') {
        const {vestiStacco}=await import('/src/stacco.js')
        vestiStacco(postazione,k)
      } else if (modo==='piedi'||modo==='sedile') {
        const {dallaCabina,sedutoSu,POSTO}=await import('/src/salita.js')
        if (modo==='piedi') dallaCabina(postazione,posaIdeale,{q:k},1)
        else {
          const {seggiola,materialiVeicoli}=await import('/src/veicoli.js')
          const G=seggiola(4,'Enzian'), V=materialiVeicoli()
          const seggio=new T.Group()
          for (const [g,m] of [[G.sedili,V.sedile],[G.telaio,V.ferro],[G.barra,V.ferro]]) seggio.add(new T.Mesh(g,m))
          sc.gruppo.add(seggio)
          seggio.position.set(POSTO,3.42,0)
          seggio.rotation.y=Math.PI
          sedutoSu(postazione,posaIdeale(0),0,false,0,k)
          window.seggio=seggio
        }
      } else {
        const p=passi(Anima,posaIdeale,modo,modo==='pattino'?120:60)[k]
        sc.applica({...p,tempo:undefined})
        sc.colloca(0,0,piano,0)
      }
      sc.gruppo.updateMatrixWorld(true)
      const mira=a?new T.Vector3(...a):sc.atleta.braccia[1].polso.clone().applyMatrix4(sc.gruppo.matrixWorld)
      c.position.set(...da).add(mira)
      c.lookAt(mira)
      const m=sc.atleta.maglia
      window.campione={sc,c,r,scena,m}
      r.render(scena,c)
      const gl=r.getContext()
      const errore=gl.getError()
      if(errore) throw new Error('Errore WebGL '+errore)
      window.seggio?.removeFromParent()
      return {qualita:qualita.nome,livello:sc.fine,leggera:!!m.material.defines.LEGGERA,triangoli:m.geometry.index.count/3,png:r.domElement.toDataURL('image/png').split(',')[1]}
    }
    return Object.keys(viste)
  },{lato:Number(process.env.L??1040),sorgente:readFileSync(new URL('./pose-bastoni.mjs',import.meta.url),'base64')})
  for(const n of nomi.length?nomi:v){
    assert(v.includes(n))
    const {png,...info}=await p.evaluate(k=>ripresa(k),n)
    assert.deepEqual(errori,[])
    assert.equal(info.qualita,'ultra');assert.equal(info.livello,0);assert(!info.leggera)
    writeFileSync(dir+'/'+n+'.png',Buffer.from(png,'base64'))
    console.log(n,info)
  }
} finally { await b.close() }
