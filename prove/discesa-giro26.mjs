// Prova del pilota del mondo aperto in Chromium. Non salta fotogrammi o inizializzazione.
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
  await p.setViewport({width:480,height:300})
  await p.evaluateOnNewDocument(qualita=>localStorage.setItem('spigolo',JSON.stringify({qualita,voce:false})),qualita)
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/')
  await p.waitForFunction('document.body.dataset.vivo')
  console.log('Menu',qualita)
  await p.evaluate(()=>document.getElementById('giretto').click())
  await p.waitForFunction("window.__s?.S?.fase==='scia'")
  const posa=()=>p.evaluate(()=>{const {x,z,v}=window.__s.S.d;return {x,z,v}})
  const inizio=await posa()
  console.log('Partenza',inizio)
  await p.waitForFunction(({x,z})=>{const d=window.__s.S.d;return Math.hypot(d.x-x,d.z-z)>2},{},inizio)
  console.log('Discesa',await posa())
  mkdirSync('prove/uscite',{recursive:true})
  await p.screenshot({path:'prove/uscite/discesa-giro26.jpg',quality:94})
  assert.deepEqual(errori,[])
}finally{await b.close()}
