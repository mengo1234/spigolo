// PORTA=5420 CHROME=… node prove/giacche-pista-studio.mjs cartella
// Lo stesso copione sulle due revisioni. L'ultima colonna mostra la
// sagoma che si vede a pari distanza quando sono finiti i posti vicini.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const dir = process.argv[2] || 'prove/uscite/giacche-pista'
mkdirSync(dir, {recursive:true})
const b = await puppeteer.launch({
  executablePath:process.env.CHROME, headless:true, protocolTimeout:600000,
  args:['--use-angle='+(process.env.ANGOLO ?? 'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
})
try {
  const page = await b.newPage(), errori=[]
  page.on('pageerror', e=>errori.push(e.message))
  page.on('console', m=>{ if(m.type()==='error' && !m.text().includes('404')) errori.push(m.text()) })
  await page.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/prove/gente.html')
  await page.waitForFunction('window.pronto',{timeout:240000})
  await page.evaluate(async () => {
    const {A,F,S,x0,y0,z0}=window.palestra, C=A.corpi
    const K=await import('/src/persone-corpo.js')
    C.qualita('alta')
    K.misure({tessuto:2048,maschere:1024,pelli:1024,filo:16})
    await Promise.all([K.caricaTrame(),K.carica()])
    for(const n of A.lista) A.spegni(n)
    window.giacche=async (i, az) => {
      const n=A.lista.find(n=>n.i===i), w=660, h=744
      const f=document.createElement('canvas'), g=f.getContext('2d')
      f.width=3*w; f.height=h
      A.vestiForma(n,'scia')
      n.vivo=n.g.visible=true
      Object.assign(n,{giu:0,fai:'riposa',vc:8,v:8,x:x0,z:z0,alto:0,curva:0,spinta:0,plow:0,frenata:0})
      n.g.position.set(x0,y0,z0)
      n.g.rotation.set(0,0,0)
      n.corpo.rotation.set(0,0,0)
      n.corpo.scale.x=1
      const W=n.maglie[0].morphTargetInfluences
      W.fill(0); A.pesi(n,W)
      n.stoffa=F.corporatura(n.i,n.taglia)
      if(!C.pronti.has(n)) await C.cuci(n)
      const prova = []
      for(let j=0;j<3;j++){
        const d=j===0?1.54:6
        if(j<2){
          for(let k=0;k<15;k++) C.veste(n,n.stoffa,d,1/60)
          const o=n.corpoVero
          if(o.L!==j||!o.maglie[j]?.visible) throw Error('livello errato per '+i)
          prova.push([j,o.maglie[j].geometry.index.count/3])
        } else {
          C.svesti(n)
          if(!n.maglie[0].parent.visible) throw Error('sagoma assente')
        }
        const a=az*Math.PI/180
        S.r.setPixelRatio(1); S.r.setSize(w,h,false)
        S.c.fov=j===0?36:14; S.c.near=.04; S.c.aspect=w/h; S.c.updateProjectionMatrix()
        const y=y0+(j===0?1.14:1.04)
        S.c.position.set(x0+Math.sin(a)*d,y+d*.12,z0+Math.cos(a)*d+.09)
        S.c.lookAt(x0,y,z0+.09)
        S.mondo.aggiorna(S.c,S.casa,S.t)
        S.r.render(S.s,S.c)
        g.drawImage(S.r.domElement,j*w,0)
      }
      A.spegni(n)
      return {prova,piuma:!!n.stoffa.piuma,jpg:f.toDataURL('image/jpeg',.965).split(',')[1]}
    }
  })
  for(const [i,az] of [[6,-23],[12,32],[8,153]]){
    const {prova,piuma,jpg}=await page.evaluate((i,az)=>window.giacche(i,az),i,az)
    assert.deepEqual(errori,[])
    console.log(i,piuma?'piumino':'guscio',prova)
    writeFileSync(join(dir,'pista-'+i+'.jpg'),Buffer.from(jpg,'base64'))
  }
} finally { await b.close() }
