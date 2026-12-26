// LIVELLO=0 node prove/ghette.mjs [cartella foto]
// L'esecuzione di riferimento con PRIMA è documentata nel diario.
import { sezioni } from './sezioni-ghette.mjs'
import * as T from 'three'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { proiezione } from './proiezione-studio.mjs'
import { camminata } from './pose-scarponi.mjs'
import { stoffaInPosa } from './ghette-posa.mjs'
import { mkdirSync,readFileSync,writeFileSync,unlinkSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

// PRIMA=prove/uscite/ghette-pre per ripetere il confronto dalla stessa copia. L'hook
// locale sostituisce solo i moduli interessati, senza cambiare checkout.
const prima=process.env.PRIMA
if(prima) {
  registerHooks({load(url,o,next) {
    const r=next(url,o), m=url.match(/\/(src\/(?:giunti|tavola-3d|scarponi)\.js)$/)
    if(!m)return r
    return {...r,source:readFileSync(join(prima,m[1]),'utf8')}
  }})
}
const {tu,posaIdeale}=await import('./giocatore-nodo.mjs')
const {atleta}=await import('../strumenti/tute-officina.mjs')
const {caratteri}=await import('../src/attrezzatura.js')
const {Anima}=await import('../src/anima.js')
const {PENDE_SCI,CAVIGLIA_TAVOLA}=await import('../src/scarponi.js')
const A=tu.atleta,M=A.maglia,G=M.geometry,D=G.attributes.disegno
const inPosa=stoffaInPosa(A,atleta().misure,true)
const scena=new T.Scene(),camera=new T.PerspectiveCamera(32,4/3,.025,32)
const operatore={T,tu,posaIdeale,scena,camera,materia:new T.MeshStandardMaterial(),
  ...await import('../src/impronta.js'),...await import('../src/tavola-posa.js'),
  ...await import('../src/passo-scarponi.js'),...await import('../src/posa-piedi.js')}
const livello=+(process.env.LIVELLO||0)
tu.dettaglio(livello)
const posa=new operatore.Posa(tu)
const tav=operatore.tav=posa.T
await caratteri
scena.add(tu.gruppo)
const V=(...a)=>new T.Vector3(...a), vett=V()
const dir=process.argv[2]
const res={}
const viste=['goofy18-0','sci55-0','regular54-1','tavola-fresca0-0','sci0-1','sci-fresca19-0']
const chiave=new T.Vector3()
let neutro=0,spostamento=0,passo=0
if(!prima) {
  for(const [m,b] of [[M.material,T.ShaderLib.standard],[M.customDepthMaterial,T.ShaderLib.depth]]) {
    const q={...b,uniforms:{...b.uniforms}}
    m.onBeforeCompile(q)
    assert.equal(q.uniforms.uOrlo,A.snodi.uOrlo)
    assert.equal(q.vertexShader.split('uniform vec3 uOrlo[6]').length,2)
    assert.equal(q.vertexShader.split('float presaOrlo').length,2)
    assert(q.vertexShader.indexOf('float presaOrlo')>q.vertexShader.indexOf('#include <skinning_vertex>'))
  }
  for(let j=0;j<D.count;j++) if(G.attributes.position.getY(j)<.406) {
    assert(D.getW(j)<.5)
    assert.equal(Math.sign(D.getX(j)),Math.sign(G.attributes.position.getX(j)))
  }
}
if(dir) mkdirSync(dir,{recursive:true})

function pantalone(i,W) {
  const p=[],col=[],indici=[],colore=new T.Color(0x456080), bordo=new T.Color(0x223754)
  const mappa=new Map()
  for(let k=0;k<G.index.count;k+=3) {
    const j=G.index.getX(k)
    if(D.getW(j)>.5||D.getY(j)>.48||Number(D.getX(j)<0)!==i)continue
    for(let n=k;n<k+3;n++) {
      const t=G.index.getX(n)
      if(!mappa.has(t)) {
        mappa.set(t,p.length/3)
        p.push(...inPosa(t,G,W).toArray())
        col.push(...(D.getY(t)<.195?bordo:colore).toArray())
      }
      indici.push(mappa.get(t))
    }
  }
  const g=new T.BufferGeometry()
  g.setIndex(indici)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.computeVertexNormals()
  return g
}
function scarpa(m,W) {
  const g=m.geometry.clone(),p=g.attributes.position
  for(let j=0;j<p.count;j++) {
    m.getVertexPosition(j,vett).applyMatrix4(W)
    p.setXYZ(j,vett.x,vett.y,vett.z)
  }
  g.computeVertexNormals()
  return g
}
function foto(maglie,nome,s) {
  const w=780,h=640
  const c=new T.PerspectiveCamera(28,w/h,.004,3)
  c.position.set(s*.507,.117,-.34)
  c.lookAt(0,.034,-.01);c.updateMatrixWorld()
  const rgb=proiezione(maglie,c,w,h)
  const ppm=join(dir,nome+'.ppm')
  writeFileSync(ppm,Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),rgb]))
  try {execFileSync('magick',[ppm,join(dir,nome+'.png')],{stdio:'inherit'})} finally {unlinkSync(ppm)}
}
function controlla(nome,tavola=false) {
  tu.gruppo.updateMatrixWorld(true)
  for(const i of [0,1]) {
    const calzatura=tavola ? tav.scarponi[i] : tu.piedi[i].userData.scarpa
    const W=calzatura.gamba.matrixWorld.clone()
    if(tavola) W.multiply(new T.Matrix4().makeTranslation(0,.186-CAVIGLIA_TAVOLA.y,.055-CAVIGLIA_TAVOLA.z))
    else W.multiply(new T.Matrix4().makeRotationX(-PENDE_SCI))
    W.invert()
    const tessuto=pantalone(i,W.clone().multiply(M.matrixWorld))
    const scafo=scarpa(calzatura.maglia,W.clone().multiply(calzatura.maglia.matrixWorld))
    const fine=scafo.index.count-[640,480,224][livello]*3
    const r=sezioni(tessuto,scafo,fine,calzatura.maglia.geometry.attributes.position.array)
    const tipo=nome.replace(/-?\d+$/, '')
    const picco=res[tipo]??={gambe:0,raggi:0,vuoti:0,ghetta:0,gambale:0}
    picco.gambe++
    picco.raggi+=r.raggi
    picco.vuoti+=r.vuoti
    picco.ghetta=Math.max(picco.ghetta,r.ghetta)
    picco.gambale=Math.max(picco.gambale,r.gambale)
    if(r.vuoti||r.ghetta||r.gambale) console.log(nome,i,r.vuoti,r.ghetta.toFixed(2),r.gambale.toFixed(2),r.estremo.join(','))
    if(!prima && !tavola)assert(A.snodi.uOrlo.value.every(v=>v.lengthSq()===0))
    if(!prima && tavola) {
      const uniforme=A.snodi.uOrlo.value
      assert(Math.abs(uniforme[4+i].length()-1)<1e-6)
      const delta=uniforme[i].length()*A.scala
      spostamento=Math.max(spostamento,delta)
      if(nome==='regular0'||nome==='goofy0')neutro=Math.max(neutro,delta)
    }
    const vista=nome+'-'+i
    if(dir&&viste.includes(vista))foto([tessuto,scafo],vista,i?1:-1)
  }
}

for(const e of [0,55,-55]){
  tu.applica(posaIdeale(e))
  controlla('sci'+e)
}
for(const guardia of ['regular','goofy']){
  const a=new Anima()
  a.gioco=true
  for(let i=0;i<80;i++){
    const e=50*Math.sin(i*Math.PI/36)
    const d={guardia,attrezzo:'tavola',spigolo:e,piega:e*.8,aria:0,vy:0,y:0,terreno:()=>0,v:11,trav:0}
    const p={...a.passo(posaIdeale(e),d,1/60),tempo:i/60}
    posa.applica(p,d,1/60)
    if(!prima) {
      const d=A.snodi.uOrlo.value[0]
      if(i)passo=Math.max(passo,d.distanceTo(chiave)*A.scala)
      chiave.copy(d)
    }
    if([0,8,18,24,36,45,54,62,72].includes(i))controlla(guardia+i,true)
  }
}
for(const nome of ['sci-fresca','tavola-fresca','sci-battuta','tavola-battuta']) {
  for(const f of camminata(operatore,nome,true)) {
    if(f.f%8===0||f.f===19)controlla(nome+f.f,nome.startsWith('tavola'))
  }
}
console.table(res)
assert.equal(Object.values(res).reduce((s,p)=>s+p.gambe,0),114)
if(!prima) {
  console.log('Spostamento dell’orlo in mm', {neutro:1000*neutro,massimo:1000*spostamento,passo:1000*passo})
  assert(neutro>0&&neutro<.035&&spostamento<.055)
  assert(passo<.01)
  for(const [nome,p] of Object.entries(res)) {
    assert.equal(p.vuoti,0,nome+' passaggio a vuoto')
    assert.equal(p.ghetta,0,nome+' ghetta fuori dal pantalone')
    assert.equal(p.gambale,0,nome+' gambale fuori dal pantalone')
  }
}
