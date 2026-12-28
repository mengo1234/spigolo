// Contro entrambi i server gira il medesimo studio. Prima acquisizione centrata sul protagonista.
import assert from 'node:assert/strict'
import { mkdirSync,writeFileSync,readFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const versione=process.argv[2]
assert(['prima','dopo'].includes(versione))
const dir='prove/uscite/mondo/'+versione+'-studio'
const viste=[]
for(const [nome,angolo] of Object.entries({fronte:0,retro:180,sinistra:-90,destra:90,'tre-quarti-s':-45,'tre-quarti-d':45}))
  viste.push({nome,parte:'intero',angolo})
for(const parte of ['volto','occhi','bocca','capelli','mani','giacca','pantaloni','scarponi'])
  viste.push({nome:parte,parte,angolo:parte==='capelli'?135:parte==='occhi'?0:22})
for(const luce of ['neutra','radente','interno','notte','controluce'])
  viste.push({nome:'sorriso-'+luce,luce,parte:'volto',gesto:'sorride',frame:25})
for(const frame of [0,20,90,100,103,105,107,109,112,115,130])
  viste.push({nome:'sguardo-'+frame,luce:'interno',parte:'occhi',gesto:'mastica',frame})
for(const frame of [0,20,40,60,80,100])
  viste.push({nome:'curva-'+frame,luce:'radente',parte:'intero',gesto:'curva',frame,angolo:32})
assert.equal(new Set(viste.map(q=>q.nome)).size,viste.length)
if(process.argv.includes('--secco')) { console.log(viste.length,'viste'); process.exit(0) }
const b=await puppeteer.launch({executablePath:process.env.CHROME,headless:true,protocolTimeout:300000,
  args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle='+(process.env.ANGOLO||'metal')]})
try{
  const p=await b.newPage(),errori=[],schede=[]
  p.on('pageerror',e=>{errori.push(e.message);console.error(e.stack)})
  p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text())) {errori.push(m.text());console.error(m.text().slice(0,1000))}})
  await p.setViewport({width:1500,height:1200})
  mkdirSync(dir,{recursive:true})
  const t=Date.now()
  await p.goto('http://127.0.0.1:'+(process.env.PORTA||5410)+'/prove/mondo-personaggi.html',{timeout:150000})
  await p.waitForFunction('window.studio',{timeout:150000})
  const ids=await p.evaluate(()=>studio.nomi)
  const richiesti=process.env.PERSONAGGI?.split(',')??['tu']
  console.log('Caricamento studio ms',Date.now()-t,ids)
  for(const id of richiesti){
    assert(ids.includes(id))
    if(id!=='tu') await p.evaluate(id=>studio.carica(id),id)
    for(const vista of viste){
      const {dati,jpg}=await p.evaluate(v=>{
        const dati=studio.disegna(v)
        return {dati,jpg:studio.foto()}
      },vista)
      assert.equal(dati.id,id)
      const nome=id+'-'+vista.nome
      const bytes=Buffer.from(jpg,'base64')
      assert(bytes.length>2000&&bytes.readUInt16BE()===0xffd8)
      writeFileSync(dir+'/'+nome+'.jpg',bytes)
      schede.push({nome,...dati})
      console.log(nome,dati.calls,dati.triangles)
    }
  }
  writeFileSync(dir+'/viste.json',JSON.stringify(schede,null,2))
  if(versione==='dopo'){
    const base=JSON.parse(readFileSync('prove/uscite/mondo/prima-studio/viste.json','utf8'))
    const chiavi=lista=>lista.map(({nome,camera,mira,luce,gesto,frame})=>[nome,camera,mira,luce,gesto,frame])
    assert.deepEqual(chiavi(schede),chiavi(base))
  }
  assert.deepEqual(errori,[])
} finally {await b.close()}
