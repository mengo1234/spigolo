// PORTA=5420 CHROME=… node prove/contatto-sci-studio.mjs uscita.jpg
// Stessa posa e luce. A sinistra si nasconde soltanto il contatto diffuso.
// L'ombra diretta, il vestiario e il fondale sono quelli della stessa scena.
import puppeteer from 'puppeteer-core'
import { mkdirSync,writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
const file=process.argv[2]??'prove/uscite/contatto-sci.jpg'
const browser=await puppeteer.launch({executablePath:process.env.CHROME,protocolTimeout:600000,headless:true,
  args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try {
  const page=await browser.newPage(),errori=[]
  page.on('pageerror',e=>errori.push(e.message))
  page.on('console',m=>{if(/GL_INVALID|shader error|VALIDATE_STATUS/i.test(m.text()))errori.push(m.text())})
  await page.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/prove/gente.html')
  await page.waitForFunction('window.pronto',{timeout:240000})
  const {jpg,stati}=await page.evaluate(async ()=>{
    const {S,F,A,x0,y0,z0}=window.palestra,C=A.corpi
    const contatto=S.fx.sp.contatto
    if(!contatto)throw Error('Manca il nuovo gruppo di contatto')
    const sole=S.s.children.find(o=>o.isDirectionalLight), intensita=sole?.intensity
    const w=740,h=496,f=document.createElement('canvas'),g=f.getContext('2d')
    f.width=2*w; f.height=3*h
    const stati=[]
    C.qualita('alta')
    for(const n of A.lista)A.spegni(n)
    for(const [j,[i,az,d,q,leggera]] of [[6,48,2.52,.33,false],[3,139,3.04,.42,false],[6,-36,4.35,.72,true]].entries()){
      const n=A.lista.find(x=>x.i===i)
      n.g.visible=n.vivo=true
      Object.assign(n,{giu:0,fai:'riposa',vc:7,v:7,x:x0,z:z0,alto:0,curva:.24,spinta:0,plow:0,frenata:0})
      A.posa(n,x0,z0,0,n.tavola?.065:.035)
      A.muovi(n,.24,0,0,0)
      n.stoffa=F.corporatura(n.i,n.taglia)
      if(!leggera){
        if(!C.pronti.has(n))await C.cuci(n)
        for(let k=0;k<15;k++)C.veste(n,n.stoffa,d,1/60)
      }
      const a=az*Math.PI/180
      S.r.setPixelRatio(1); S.r.setSize(w,h,false)
      S.c.fov=31;S.c.near=.04;S.c.aspect=w/h;S.c.updateProjectionMatrix()
      S.c.position.set(x0+d*Math.sin(a),y0+q+d*.26,z0+d*Math.cos(a))
      S.c.lookAt(x0,y0+q,z0)
      S.mondo.aggiorna(S.c,S.casa,S.t)
      if(sole)sole.intensity=j===1?intensita*.10:intensita
      contatto.sciatore(n,d)
      contatto.aggiorna(S.c.position)
      const ombre=contatto.ombre
      stati.push([i,n.tavola,n.corpoVero?.L??'sagoma',ombre.n])
      for(let k=0;k<2;k++){
        ombre.m.visible=!!k && ombre.n>0
        S.r.render(S.s,S.c)
        g.drawImage(S.r.domElement,k*w,j*h)
      }
      A.spegni(n)
    }
    return {jpg:f.toDataURL('image/jpeg',.965).split(',')[1],stati}
  })
  if(errori.length)throw Error(errori.join('\n'))
  console.table(stati)
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,Buffer.from(jpg,'base64'))
  if(stati.some(x=>!x[3]))throw Error('Nessuna proiezione in uno scatto')
} finally { await browser.close() }
