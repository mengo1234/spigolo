#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in prima|dopo) ;; *) exit 2 ;; esac
export PORTA="${PORTA:-5410}" ANGOLO="${ANGOLO:-metal}" LIVELLO=ultra SU=spento
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
export DIR="prove/uscite/mondo/$1-stubn"
if [[ "${2:-}" != --secco ]]; then
  for ora in 12 17.5; do
    ORA="$ora" LATO=1920x1080 MISURA=1 node prove/amalgama.mjs "$DIR/gioco-$ora" f-stubn
  done
fi
node --input-type=module - "${2:-}" <<'JS'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const e=process.env
// Coordinate del padiglione, rotazione -0.2 in rifugi-veri.
const punto=([x,y,z])=>[19.4+x*Math.cos(.2)-z*Math.sin(.2),y,-4.9+x*Math.sin(.2)+z*Math.cos(.2)]
const viste=[
  ['profilo',[6,2,16],[0,5.55,0],46],
  ['vetri',[1.6,2.1,6.3],[0,2.25,0],53],
  ['banco',[.12,1.77,3.8],[0,1.37,.7],63],
  ['corona',[-.7,1.82,3.55],[0,3.82,0],65],
  ['piede',[.3,.91,2.82],[0,.8,1.7],47]
].map(([nome,da,a,f])=>[nome,punto(da),punto(a),f])
if(process.argv[2]==='--secco'){
  console.log(e.DIR,e.PORTA,e.ANGOLO,'f-stubn',viste)
  process.exit(0)
}
const {default:puppeteer}=await import('puppeteer-core')
const browser=await puppeteer.launch({executablePath:e.CHROME,headless:true,protocolTimeout:600000,
  args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle='+e.ANGOLO]})
try {
  const page=await browser.newPage(),errori=[]
  page.on('pageerror',err=>errori.push(err.message))
  page.on('console',m=>{if(/GL_INVALID|shader error|VALIDATE_STATUS/i.test(m.text()))errori.push(m.text())})
  await page.setViewport({width:1920,height:1080,deviceScaleFactor:1})
  await page.goto('http://127.0.0.1:'+e.PORTA+'/prove/marche.html?atlante')
  await page.waitForFunction('window.pronto',{timeout:180000})
  await page.evaluate(async()=>{
    const base=document.createElement('base')
    base.href=location.origin+'/'
    document.head.prepend(base)
    document.body.replaceChildren()
    const {metti}=await import('/src/qualita.js')
    metti('ultra')
    const {creaRifugio}=await import('/src/rifugio.js'),{finito}=await import('/src/fabbrica.js')
    const T=window.THREE,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(innerWidth,innerHeight)
    r.toneMapping=T.ACESFilmicToneMapping
    r.shadowMap.enabled=true
    const s=new T.Scene(),c=new T.PerspectiveCamera(50,innerWidth/innerHeight,.025,150)
    const sole=new T.DirectionalLight(),cielo=new T.HemisphereLight(0xebf3ff,0xdbe6ff,1.5)
    sole.target.position.set(19.4,3,-4.9)
    sole.castShadow=true
    sole.shadow.mapSize.set(2048,2048)
    Object.assign(sole.shadow.camera,{left:-10,right:10,bottom:-10,top:10,near:.1,far:65})
    sole.shadow.camera.updateProjectionMatrix()
    sole.shadow.normalBias=.006
    const neve=new T.Mesh(new T.PlaneGeometry(125,125),new T.MeshStandardMaterial({color:0xd9e4f0}))
    neve.rotation.x=-Math.PI/2
    neve.position.y=.095
    neve.receiveShadow=true
    const q=creaRifugio("Ratschingser Stub'n")
    s.add(q,neve,sole,sole.target,cielo)
    await finito()
    q.userData.quota=()=>.095
    window.scatta=async([ora,[nome,da,a,f]])=>{
      const sera=ora>15
      s.background=new T.Color(sera?0x746e88:0x9ebcdf)
      sole.color.setHex(sera?0xffbc84:0xffefd9)
      sole.position.copy(sole.target.position).add(new T.Vector3(...(sera?[-18,4,9]:[13,17,18])))
      sole.intensity=sera?2.3:3.5
      cielo.intensity=sera ? .85 : 1.56
      c.position.set(...da); c.lookAt(...a); c.fov=f; c.updateProjectionMatrix()
      const aggiorna=()=>q.userData.distanza(Math.hypot(...da),da[0],da[2])
      aggiorna(); await finito(); aggiorna(); r.render(s,c); await finito(); await document.fonts.ready
      const gl=r.getContext(),px=new Uint8Array(4),ms=[]
      const disegna=()=>{r.render(s,c);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}
      disegna()
      for(let i=0;i<5;i++){const t=performance.now();disegna();ms.push(performance.now()-t)}
      if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL '+nome)
      return {ms,tri:r.info.render.triangles,chiamate:r.info.render.calls,jpg:r.domElement.toDataURL('image/jpeg',.965).split(',')[1]}
    }
  })
  const dati=[]
  mkdirSync(e.DIR,{recursive:true})
  for(const ora of [12,17.5])for(const vista of viste){
    const {jpg,...costi}=await page.evaluate(v=>window.scatta(v),[ora,vista])
    if(errori.length)throw Error(errori.join('\n'))
    const nome='studio-'+ora+'-'+vista[0]
    writeFileSync(join(e.DIR,nome+'.jpg'),Buffer.from(jpg,'base64'))
    dati.push({nome,vista,...costi})
    console.log(nome,costi)
  }
  writeFileSync(join(e.DIR,'studio.json'),JSON.stringify(dati,null,2))
} finally {await browser.close()}
JS
