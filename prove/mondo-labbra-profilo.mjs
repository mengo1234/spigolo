// Node 24 dalla radice. LABBRA_BASE=54ab488d oppure 2cfbf3fa per il confronto.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { mkdirSync,writeFileSync } from 'node:fs'
import { Box3,Group,Ray,Vector3 } from 'three'

const base=process.env.LABBRA_BASE
if (base) {
  assert(['54ab488d','2cfbf3fa'].includes(base))
  registerHooks({load(url,ctx,next) {
    const file=url.match(/\/(src\/(?:bordo-labbra|arcate)\.js)$/)?.[1]
    if (!file) return next(url,ctx)
    return {format:'module',shortCircuit:true,source:execFileSync('git',['show',base+':'+file],{encoding:'utf8'})}
  }})
}
const {modelli}=await import('./volti-modello.mjs')
const {VisoMio}=await import('../src/viso-mio.js')
const {arcate}=await import('../src/arcate.js')
const indici=[],sotto=[]
arcate([],[],indici,sotto,1.6141)
const angoli=[-90,-65,-35,0,35,65,90]
const raggio=new Ray(), colpo=new Vector3()
function taglia(a,b) {
  for(let i=0;i<3;i++) {
    raggio.origin.copy(a[i])
    const d=raggio.direction.subVectors(a[(i+1)%3],a[i]).length()
    raggio.direction.normalize()
    if(raggio.intersectTriangle(...b,false,colpo) && colpo.distanceTo(a[i])<d) return true
  }
  return false
}
function punto(mesh,i) {
  const g=mesh.geometry,p=new Vector3().fromBufferAttribute(g.attributes.position,i)
  const d=new Vector3()
  for(const [j,w] of mesh.morphTargetInfluences.entries())
    if(w)p.addScaledVector(d.fromBufferAttribute(g.morphAttributes.position[j],i),w)
  return p
}
function triangoli(mesh,denti) {
  const g=mesh.geometry, {position:p,uv}=g.attributes, I=g.index.array
  const punti=new Map(), facce=[]
  for(let k=0;k<(denti?indici.length:I.length);k+=3) {
    const ids=[I[k],I[k+1],I[k+2]]
    if(!denti && (ids.some(i=>uv.getX(i)<.21 && uv.getY(i)>.6) ||
      !ids.some(i=>p.getZ(i)>.045 && Math.abs(p.getX(i))<.10 && Math.abs(p.getY(i)-1.614)<.04))) continue
    const f=ids.map(i=>{
      if(!punti.has(i))punti.set(i,punto(mesh,i))
      return punti.get(i)
    })
    f.box=new Box3().setFromPoints(f)
    facce.push(f)
  }
  return facce
}
// Sequenza di bersagli di attori.js a rabbia zero senza audio. Campioniamo
// anche gli intermedi. VisoMio non espone un proprio gesto di parlato.
const parole={m:[0,.085,0],a:[.612,0,.05],i:[.204,0,.275],o:[.425,.6375,0],u:[.187,.85,0]}
function sequenza(tipo) {
  const gruppo=new Group()
  gruppo.add(modelli[tipo].clone())
  const viso=new VisoMio({atleta:{tipo,gruppo,bocca:{},sciarpaGiu:{},gola:{value:0}}})
  viso.comincia()
  const pose=[]
  const salva=nome=>pose.push({nome,pesi:[...viso.v]})
  salva('riposo')
  for(const gesto of ['sorride',null]) {
    viso.fai(gesto)
    for(let i=0;i<=35;i++) {
      viso.passo(1/60)
      if([0,2,5,12,25,35].includes(i))salva((gesto??'rilascio')+'-'+i)
    }
  }
  viso.v.fill(0)
  for(const [lettera,pesi] of Object.entries(parole)) {
    const prima=viso.v.slice()
    for(const t of [.5,1]) {
      viso.v.set(pesi.map((x,i)=>prima[i]+t*(x-prima[i])))
      salva(lettera+'-'+t)
    }
  }
  return {pose,teste:viso.teste}
}
function misura(tipo,{pose,teste}) {
  const [testa,bocca]=teste
  const n=sotto.length
  assert.equal(bocca.geometry.index.array[indici.length+1]-n,96)
  let incroci=0,picco=0,somma=0
  for(const {nome,pesi} of pose) {
    for(const m of teste)m.morphTargetInfluences.splice(0,pesi.length,...pesi)
    const pelle=triangoli(testa,false), denti=triangoli(bocca,true)
    assert(pelle.length>100 && denti.length===1664)
    for(const a of pelle) for(const b of denti)
      if(a.box.intersectsBox(b.box) && (taglia(a,b)||taglia(b,a)))incroci++
    // Angolo locale fra due lati consecutivi, esclusi i ritorni alle commissure.
    const anello=Array.from({length:96},(_,i)=>punto(bocca,n+i))
    const lati=anello.map((p,i)=>anello[(i+1)%96].clone().sub(p))
    for(let i=0;i<96;i++) {
      if(Math.abs(anello[i].x)>.017)continue
      const gradi=lati[(i+95)%96].angleTo(lati[i])*180/Math.PI
      picco=Math.max(picco,gradi)
      somma+=gradi*gradi
    }
    if(nome==='riposo'||nome==='m-1') {
      // Raggi dai vertici delle corone alla camera. Serve una copertura
      // della pelle anche di profilo. La cavità interna è esclusa.
      const visibili=angoli.map(gradi=>{
        const a=gradi*Math.PI/180
        const osso=nome=>testa.skeleton.getBoneByName('L_'+nome).getWorldPosition(new Vector3())
        const ginocchio=osso('Calf')
        const scala=.87/(ginocchio.distanceTo(osso('Thigh'))+ginocchio.distanceTo(osso('Foot')))
        const z=(.28*Math.cos(a)-.01)/scala
        const camera=new Vector3(-.28*Math.sin(a)/scala,1.6105+Math.sin(.08)*z,.1235+Math.cos(.08)*z)
        let liberi=0
        for(let i=0;i<n;i++) {
          const p=punto(bocca,i)
          raggio.origin.copy(p)
          raggio.direction.subVectors(camera,p).normalize()
          if(!pelle.some(f=>raggio.intersectsBox(f.box)&&raggio.intersectTriangle(...f,false,colpo)))liberi++
        }
        return liberi
      })
      console.log(tipo,nome,visibili.join('/'))
      if(!base) assert(visibili.every(x=>x===0))
    }
  }
  console.log(tipo,{pose:pose.length,incroci,picco,somma})
  if(!base) {
    assert.equal(incroci,0)
    assert(picco<(tipo==='tu'?14:7.3))
    assert(somma<(tipo==='tu'?11500:14700))
  }
}
// Mac soltanto, stessa sequenza su due server, senza cambiare lo studio su disco.
const versione=process.env.LABBRA_MAC
const tipi=['tu','maestro']
if (!versione) {
  for(const tipo of tipi)misura(tipo,sequenza(tipo))
} else {
  assert(['secco','prima','canini','dopo'].includes(versione))
  const viste=[]
  for(const tipo of tipi) for(const posa of sequenza(tipo).pose) {
    const completa=['riposo','sorride-35','rilascio-35','m-1','u-1'].includes(posa.nome)
    for(const angolo of completa ? angoli : [-65,65]) viste.push({tipo,...posa,angolo})
  }
  assert.equal(viste.length,142)
  // La sezione centrale può essere regolare mentre il profilo visibile
  // a tre quarti resta spigoloso. Ripeti i gesti a 20 cm sotto due luci.
  if(process.env.PROFILO_VICINO==='1'){
    const vicine=viste.filter(v=>['riposo','m-1','u-1','sorride-35'].includes(v.nome)
      && [-90,-65,0,65,90].includes(v.angolo))
    assert.equal(vicine.length,40)
    for(const luce of ['radente','controluce'])for(const v of vicine)
      viste.push({...v,luce,zoom:1.4})
    assert.equal(viste.length,222)
  }
  const nomeFile=v=>[v.tipo,v.nome,v.angolo,...(v.luce?[v.luce,'20cm']:[])].join('-')
  assert.equal(new Set(viste.map(nomeFile)).size,viste.length)
  console.log(versione,viste.length,'viste')
  if(versione!=='secco')await riprese(viste,nomeFile)
}
async function riprese(viste,nomeFile) {
  assert(process.platform==='darwin' && process.env.CHROME)
  const {default:puppeteer}=await import('puppeteer-core')
  const browser=await puppeteer.launch({executablePath:process.env.CHROME,headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle='+(process.env.ANGOLO||'metal')]})
  try {
    const pagina=await browser.newPage()
    await pagina.setViewport({width:1500,height:1200})
    await pagina.goto('http://127.0.0.1:'+(process.env.PORTA||5410)+'/prove/mondo-personaggi.html',{timeout:150000})
    await pagina.waitForFunction(()=>window.studio,{timeout:150000})
    const dir='prove/uscite/mondo/'+versione+'-labbra-profilo'
    mkdirSync(dir,{recursive:true})
    let ultimo
    for(const vista of viste) {
      if(ultimo!==vista.tipo) {
        await pagina.evaluate(id=>studio.carica(id),vista.tipo)
        ultimo=vista.tipo
      }
      const {dati,jpg,png}=await pagina.evaluate(({nome,pesi,angolo,luce='interno',zoom=1})=>{
        const dati=studio.disegna({parte:'bocca',luce,zoom,angolo,gesto:nome,frame:0,pesi})
        const canvas=document.querySelector('canvas')
        // Conserva il centro senza compressione con perdita per distinguere aliasing e artefatti JPEG.
        const ritaglio=document.createElement('canvas')
        ritaglio.width=600
        ritaglio.height=400
        ritaglio.getContext('2d').drawImage(canvas,300,400,600,400,0,0,600,400)
        return {dati,jpg:studio.foto(),png:ritaglio.toDataURL('image/png').split(',')[1]}
      },vista)
      assert.equal(dati.id,vista.tipo)
      assert.equal(dati.angolo,vista.angolo)
      assert.equal(dati.gesto,vista.nome)
      assert.equal(dati.parte,'bocca')
      assert.equal(dati.luce,vista.luce??'interno')
      assert.equal(dati.zoom,vista.zoom??1)
      const distanza=Math.hypot(...dati.camera.map((x,i)=>x-dati.mira[i]))
      assert(Math.abs(distanza-(vista.luce ? .20 : .28))<1e-6,'distanza camera')
      assert.equal(dati.frame,0)
      for(const punto of [dati.mira,dati.camera]) {
        assert.equal(punto.length,3)
        assert(punto.every(Number.isFinite))
      }
      vista.camera=dati.camera
      vista.mira=dati.mira
      writeFileSync(dir+'/'+nomeFile(vista)+'.png',Buffer.from(png,'base64'))
      assert.deepEqual(dati.morfologia,vista.pesi)
      writeFileSync(dir+'/'+nomeFile(vista)+'.jpg',Buffer.from(jpg,'base64'))
    }
    writeFileSync(dir+'/viste.json',JSON.stringify(viste,null,2))
  } finally {await browser.close()}
}
