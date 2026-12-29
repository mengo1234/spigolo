// Quanto pesa un bosco fitto attorno a chi guarda, sul banco: triangoli disegnati e millesimi di secondo per vista. Con due server accesi si confrontano due versioni.
// PORTE=5410,5433 [LIVELLO=alta] node prove/alberi-peso.mjs   · senza scheda grafica i millesimi valgono solo come confronto
import puppeteer from 'puppeteer-core'
for (const porta of (process.env.PORTE ?? '5410').split(',')) {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 100000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
  const p = await b.newPage(); await p.setViewport({ width: 320, height: 180 }); await p.goto(`http://127.0.0.1:${porta}/prove/alberi-banco.html?livello=${process.env.LIVELLO ?? 'alta'}`); await p.waitForFunction('window.pronto', { timeout: 60000 })
  console.log(porta, await p.evaluate(() => {
const L=[],P=[]; let q=1; const r=()=>(q=(q*16807)%2147483647)/2147483647
for(let i=-7;i<=7;i++) for(let j=-7;j<=7;j++){ const x=i*5.2+r()*3.4+40,z=j*5.2+r()*3.4-30; if(Math.hypot(x-40,z+30)<1.6) continue; const k=r(); if(k<.22) P.push([x,z,1.2+2*r()]); else L.push([x,z,8+9*r(),k<.75?(r()*3|0):k<.88?3:4]) }
pianta(L,P); const R=[]; let tri=0; const gl=document.getElementById('c').getContext('webgl2'), px=new Uint8Array(4)
for(let g=0;g<2;g++){ const a=g*1.57; const f=()=>guarda(40,1.8,-30,40+Math.sin(a)*10,1.8,-30+Math.cos(a)*10,60); f(); gl.readPixels(0,0,1,1,6408,5121,px); const t=performance.now(); for(let k=0;k<1;k++){ tri=f(); gl.readPixels(0,0,1,1,6408,5121,px) } R.push([(tri/1000)|0,Math.round((performance.now()-t))]) }
const T=(L)=>Math.round(L.reduce((s,o)=>s+o.count*(o.geometry.index?.count??0)/3,0)/1000)
return ('triangoli(k)/ms per vista '+JSON.stringify(R)+' addosso '+B.ricchi.map(o=>o.count).join()+'='+T(B.ricchi)+'k vicini '+T([...B.modelli,...B.sotto])+'k mezzi '+T(B.leggeri)+'k')
  })); await b.close()
}
