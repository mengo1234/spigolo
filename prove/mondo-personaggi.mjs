// Contro entrambi i server gira il medesimo studio. Prima acquisizione centrata sul protagonista.
import assert from 'node:assert/strict'
import { mkdirSync,writeFileSync,readFileSync } from 'node:fs'
import { affianca } from './mondo-video.mjs'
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
for(const frame of [90,103,105,109,112])
  viste.push({nome:'profilo-'+frame,luce:'radente',parte:'occhi',gesto:'mastica',frame,angolo:38})
for(const [gesto,angolo] of [['apre',0],['beve',35],['sorride',-25]])
  viste.push({nome:'labbra-'+gesto,luce:'interno',parte:'bocca',gesto,frame:35,angolo})
for(const luce of ['radente','controluce','notte']) for(const angolo of [-38,38])
  viste.push({nome:'interno-'+luce+'-'+angolo,luce,parte:'bocca',gesto:'apre',frame:35,angolo})
// Controllo speculare dei canini e delle guance, a pari apertura.
for(const gesto of ['sorride','apre']) for(const frame of [12,25,35]) for(const angolo of [-25,25])
  viste.push({nome:['lato',gesto,frame,angolo].join('-'),luce:'interno',parte:'bocca',gesto,frame,angolo})
// Misura la forma indipendentemente dal diverso orologio dei battiti.
for(const chiusura of [0,.5,1]) for(const angolo of [0,38])
  viste.push({nome:'bordo-'+angolo+'-'+chiusura,luce:'radente',parte:'occhi',gesto:'riposo',frame:0,angolo,chiusura})
const film = process.env.FILM_VISO === '1'
const riprese = []
if(film) for(let frame=60;frame<150;frame++)
  riprese.push({nome:'gesto-'+frame,luce:'interno',parte:'volto',gesto:'mastica',angolo:12,frame})
const labbra = []
if(film) for(const [gesto,angolo] of [['apre',0],['beve',35],['sorride',-25],['sorride',25]])
  for(let frame=0;frame<60;frame++)
    labbra.push({nome:'labbra-film-'+gesto+'-'+angolo+'-'+frame,luce:'interno',parte:'bocca',gesto,angolo,frame})
assert.equal(new Set([...viste,...riprese,...labbra].map(q=>q.nome)).size,viste.length+riprese.length+labbra.length)
if(process.argv.includes('--secco')) { console.log(viste.length,'viste',riprese.length+labbra.length,'fotogrammi'); process.exit(0) }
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
    const sequenze = 'prove/uscite/mondo/sequenze/'
    const coppie = [], bocca = []
    if(film) mkdirSync(sequenze,{recursive:true})
    for(const vista of [...viste,...riprese,...labbra]){
      const {dati,jpg}=await p.evaluate(v=>{
        const dati=studio.disegna(v)
        return {dati,jpg:studio.foto()}
      },vista)
      assert.equal(dati.id,id)
      if(vista.chiusura!==undefined) assert.equal(dati.morfologia[4],vista.chiusura)
      const nome=id+'-'+vista.nome
      const bytes=Buffer.from(jpg,'base64')
      assert(bytes.length>2000&&bytes.readUInt16BE()===0xffd8)
      const dettaglio=vista.nome.startsWith('labbra-film-')
      if(dettaglio || vista.nome.startsWith('gesto-')){
        const file = '-'+nome+'.jpg'
        writeFileSync(sequenze+versione+file,bytes)
        const pista=dettaglio ? bocca : coppie
        pista.push({prima:sequenze+'prima'+file,dopo:sequenze+'dopo'+file,titolo:id+' · '+(dettaglio?vista.gesto+' '+vista.angolo+'°':'masticazione')})
      } else writeFileSync(dir+'/'+nome+'.jpg',bytes)
      schede.push({nome,...dati})
      if(!dettaglio&&!vista.nome.startsWith('gesto-')) console.log(nome,dati.calls,dati.triangles)
    }
    if(film && versione==='dopo'){
      const traccia=schede.filter(v=>v.id===id && v.nome.startsWith(id+'-gesto-'))
      assert.equal(traccia.length,riprese.length)
      assert(traccia.some(v=>v.morfologia[4]>.99) && traccia.at(-1).morfologia[4]<.01)
      const lento=coppie.slice(34,61).flatMap(q=>Array(4).fill({...q,titolo:id+' · rallentatore 4×'}))
      assert.equal(bocca.length,240)
      await affianca(p,bocca,'prove/uscite/mondo/'+id+'-labbra.ivf',60)
      await affianca(p,[...coppie,...lento],'prove/uscite/mondo/'+id+'-viso.ivf',60)
    }
  }
  writeFileSync(dir+'/viste.json',JSON.stringify(schede,null,2))
  if(versione==='dopo'){
    const base=JSON.parse(readFileSync('prove/uscite/mondo/prima-studio/viste.json','utf8'))
    const chiavi=lista=>lista.map(({nome,parte,zoom,angolo,camera,mira,luce,gesto,frame})=>[nome,parte,zoom,angolo,camera,mira,luce,gesto,frame])
    assert.deepEqual(chiavi(schede),chiavi(base))
  }
  assert.deepEqual(errori,[])
} finally {await b.close()}
