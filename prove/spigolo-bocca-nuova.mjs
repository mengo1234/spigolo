import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { mkdirSync } from 'node:fs'
if (process.argv[2]==='prima') process.exit(0)
const E=process.env, S=E.SOLO ?? ((E.USCITE ?? 'prove/uscite/spigolo')+'/bocca-nuova-dopo'); mkdirSync(S,{recursive:true})
const V={ vero:(s)=>s }
const server=await createServer({root:process.cwd(),logLevel:'error',server:{port:5437,strictPort:true,host:'127.0.0.1',watch:null,hmr:false}}); await server.listen()
let b; try { b=await puppeteer.launch({executablePath:E.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:120000,args:['--enable-gpu',`--use-angle=${E.ANGOLO??'d3d11'}`,'--ignore-gpu-blocklist']})
for (const n in V) { const p=await b.newPage(); await p.setRequestInterception(true); p.on('request',async r=>{ if(/persone-corpo\.js/.test(r.url())){ const t=await fetch(r.url()).then(x=>x.text()); const u=V[n](t); if(n!=='vero'&&u===t)console.log('non sostituito',n); r.respond({status:200,contentType:'text/javascript',body:u}) } else r.continue() }); p.on('console',m=>{if(/ERROR/.test(m.text()))console.log(m.text().slice(0,400))})
 await p.goto('http://127.0.0.1:5437/prove/persone-studio.html'); await p.waitForFunction('window.pronto',{timeout:100000})
 const u=await p.evaluate(async()=>{const {faccia}=await import('/src/facce-gente.js');const F=document.createElement('canvas'),g=F.getContext('2d');F.width=2400;F.height=400;ST.r.setPixelRatio(1);ST.r.setSize(400,400);let i=0;for(const [t,s,n] of [['sciatrice',4,'allegria'],['sciatore',3,'allegria'],['cameriera',9,'paura'],['nonno',2,'allegria'],['bambina',7,'allegria'],['nonna',6,'stima']]){ST.pulisci();const q=ST.aggiungi(t,s),V={bocca:0,sorriso:.1,occhi:0,stupore:0,broncio:0};faccia(V,n,1);q.posa.azzera();q.posa.viso(V);q.posa.avanti();q.posa.scrivi(q.riga);ST.K.comune.ossaT.value.needsUpdate=true;ST.scatta([0,1.62*(q.spec.scala??1),.05],18,1,.02,9);ST.scatta([0,1.62*(q.spec.scala??1),.05],18,1,.02,9);g.drawImage(ST.r.domElement,400*i++,0)}return F.toDataURL('image/jpeg',.93)}); writeFileSync(`${S}/b-${n}.jpg`,Buffer.from(u.split(',')[1],'base64')); await p.close() }
} finally { await b?.close(); await server.close() } const { spawnSync } = await import('node:child_process'); process.exit(spawnSync(process.execPath, ['prove/dialogo-studio.mjs', S, 'gente'], { stdio: 'inherit', env: { ...E, PORTA: '5438' } }).status ?? 1)
