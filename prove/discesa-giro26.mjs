// Pilota del mondo aperto. PASSO_FISSO=1 per disegnare solo alla fine
// della discesa su macchine senza scheda grafica, usando il cronometro della suite.
import { OROLOGIO } from './orologio.js'
const fisso=process.env.PASSO_FISSO==='1'
import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const qualita=process.env.QUALITA??'ultra'
const b=await puppeteer.launch({executablePath:process.env.CHROME,protocolTimeout:480000,
  args:['--enable-unsafe-swiftshader','--use-angle='+(process.env.ANGOLO??'swiftshader'),'--ignore-gpu-blocklist']})
try{
  const p=await b.newPage(),errori=[]
  p.setDefaultTimeout(450000)
  p.on('pageerror',e=>{errori.push(e.message); console.error(e.message)})
  p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL/i.test(m.text()))errori.push(m.text().slice(0,600))})
  if(fisso)await p.evaluateOnNewDocument(OROLOGIO)
  await p.setViewport(fisso ? {width:360,height:240} : {width:480,height:300})
  await p.evaluateOnNewDocument(qualita=>localStorage.setItem('spigolo',JSON.stringify({qualita,voce:false})),qualita)
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/')
  await p.waitForFunction('document.body.dataset.vivo')
  console.log('Menu',qualita)
  await p.evaluate(ferma=>{
    if(ferma)window.__fermo=true
    document.getElementById('giretto').click()
  },fisso)
  if(fisso){
    await p.waitForFunction("window.__s?.S?.giro && document.body.dataset.schermo==='sci'",{polling:250})
    console.log('Racines caricata')
    await p.evaluate(()=>window.corri(12))
  }
  await p.waitForFunction("window.__s?.S?.fase==='scia'")
  const posa=()=>p.evaluate(()=>{const {x,z,v}=window.__s.S.d;return {x,z,v}})
  const inizio=await posa()
  console.log('Partenza',inizio)
  if(fisso)await p.evaluate(()=>{
    window.corri(6)
    window.unPasso()
  })
  await p.waitForFunction(({x,z})=>{const d=window.__s.S.d;return Math.hypot(d.x-x,d.z-z)>2},{},inizio)
  console.log('Discesa',await posa())
  mkdirSync('prove/uscite',{recursive:true})
  await p.screenshot({path:'prove/uscite/discesa-giro26.jpg',quality:94})
  assert.deepEqual(errori,[])
}finally{await b.close()}
