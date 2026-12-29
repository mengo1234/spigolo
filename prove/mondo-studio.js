import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { metti } from '../src/qualita.js'
import { Sciatore, posaIdeale } from '../src/sciatore.js'
import { PERSONE, PASSANTI } from '../src/personaggi.js'
import { daiVolto, MOSSE } from '../src/volti.js'
import { VisoMio } from '../src/viso-mio.js'

metti('ultra')
const $ = id=>document.getElementById(id)
const catalogo = {...PERSONE,...Object.fromEntries(PASSANTI.map(q=>[q.id,q]))}
const aree = {intero:4.2, volto:.68, occhi:.32, bocca:.28, capelli:.8, mani:.55, giacca:1.4, pantaloni:1.7, scarponi:1.1}
for (const id of ['tu','maestro',...Object.keys(catalogo)]) $('chi').add(new Option(catalogo[id]?.nome||id,id))
for (const k in aree) $('parte').add(new Option(k,k))
const r = new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true})
r.setSize(1200,1200,false)
r.toneMapping=T.ACESFilmicToneMapping
r.shadowMap.enabled=true
const s=new T.Scene(), c=new T.PerspectiveCamera(30,1,.012,40)
const env=new RoomEnvironment(), pm=new T.PMREMGenerator(r)
s.environment=pm.fromScene(env,.04).texture
pm.dispose()
env.dispose()
const key=new T.DirectionalLight()
key.castShadow=true
key.shadow.mapSize.set(2048,2048)
Object.assign(key.shadow.camera,{left:-1.3,right:1.3,top:1.3,bottom:-1.3,near:.1,far:16})
key.shadow.camera.updateProjectionMatrix()
key.shadow.normalBias=.001
key.target.position.y=1
s.add(key,key.target)
const luci={
  neutra:[0x929ba5,0xffffff,3.2,.62,3,4,-4], radente:[0x595867,0xffd0a6,4,.34,-4,1,-1],
  interno:[0x695645,0xffce98,2.1,.42,1,3,-2], notte:[0x101c2c,0x98baff,1.15,.16,-2,4,1],
  controluce:[0xb6cfdf,0xffe6bd,5,.36,-1,3,4]
}
const piano={altezza:()=>0,normale:()=>new T.Vector3(0,1,0)}
let attivo, versione=0
async function carica(id){
  const n=++versione, persona=catalogo[id], tu=new Sciatore(persona?.base??id)
  await tu.pronto
  if(n!==versione) return
  if(!tu.atleta||!tu.dita.pronte) throw Error('Rig incompleto')
  if(attivo) s.remove(attivo.tu.gruppo)
  tu.dettaglio(0)
  let viso, teste
  if(persona){
    tu.atleta.colora(persona.abito??{})
    teste=daiVolto(tu,persona)
  }else{
    viso=new VisoMio(tu)
    viso.comincia()
  }
  s.add(tu.gruppo)
  attivo={tu,viso,teste,id,frame:-1}
  return disegna()
}
function disegna(op={}){
  const {tu,viso,teste,id}=attivo
  const parte=op.parte??$('parte').value, luce=op.luce??$('luce').value
  const angolo=op.angolo??+$('angolo').value, zoom=op.zoom??+$('zoom').value
  const frame=op.frame??+$('tempo').value, gesto=op.gesto??$('gesto').value
  const [sfondo,tinta,forza,riflessi,x,y,z]=luci[luce]
  s.background=new T.Color(sfondo)
  s.environmentIntensity=riflessi
  key.position.set(x,y,z)
  key.color.setHex(tinta)
  key.intensity=forza
  const faccia=['volto','occhi','bocca','capelli'].includes(parte)
  if(viso) {
    for(const o of tu.capo??[]) o.visible=!faccia
    // Una posa campionata deve valere anche al quadro zero già disegnato
    // da carica(), e a ogni cambio di angolo a parità di fotogramma.
    if(op.pesi!==undefined){
      if(op.chiusura!==undefined || op.pesi.length!==viso.v.length || !op.pesi.every(Number.isFinite))
        throw Error('Pesi del volto non validi')
      viso.v.set(op.pesi)
      viso.A.gola.value=0
      attivo.controllo=true
      for(const o of viso.teste) for(let i=0;i<viso.v.length;i++) o.morphTargetInfluences[i]=viso.v[i]
    }else{
      if(attivo.gesto!==gesto||frame<attivo.frame||attivo.controllo||op.chiusura!==undefined){
        viso.v.fill(0)
        viso.tempo=viso.t=0
        viso.battito=1.67
        viso.giu=1
        viso.A.gola.value=0
        viso.fai(['riposo','curva'].includes(gesto)?null:gesto)
        attivo.frame=-1
      }
      for(let i=attivo.frame+1;i<=frame;i++) viso.passo(1/60)
      attivo.controllo=op.chiusura!==undefined
      if(attivo.controllo){
        viso.v.fill(0)
        viso.v[MOSSE.palpebre]=op.chiusura
        for(const o of viso.teste) for(let i=0;i<viso.v.length;i++) o.morphTargetInfluences[i]=viso.v[i]
      }
    }
  } else for(const m of teste){
    const w=m.morphTargetInfluences
    w.fill(0)
    if(gesto==='sorride') w[MOSSE.sorriso]=.75
    if(gesto==='beve') w[MOSSE.stretta]=.55
    if(gesto==='mastica') w[MOSSE.apri]=.2*Math.sin(frame*.09)**2
  }
  attivo.frame=frame
  attivo.gesto=gesto
  tu.applica({...posaIdeale(gesto==='curva'?40*Math.sin(frame/30):0),bustoAvanti:2,piega:4,tempo:undefined})
  tu.colloca(0,0,piano,0)
  tu.gruppo.updateMatrixWorld(true)
  const q=tu.punti, mira=new T.Vector3(0,.9,0)
  if(faccia) {
    mira.copy(q.testa)
    if(viso && parte!=='capelli'){
      viso.labbra(mira)
      mira.y+=parte==='occhi'?.076:parte==='volto'?.043:0
      mira.z+=parte==='volto'?.08:.01
    }
  } else if(parte==='mani') mira.copy(q.manine[1])
  else if(parte==='giacca') mira.copy(q.petto)
  else if(parte==='pantaloni') mira.copy(q.ginocchia[1]).lerp(q.anche,.36)
  else if(parte==='scarponi') mira.copy(q.cav[1])
  const a=angolo*Math.PI/180, d=aree[parte]/zoom
  c.position.set(Math.sin(a)*d,0,-Math.cos(a)*d).add(mira)
  c.lookAt(mira)
  c.updateMatrixWorld()
  r.render(s,c)
  const gl=r.getContext()
  if(gl.isContextLost()||gl.getError()) throw Error('Errore WebGL')
  const {calls,triangles}=r.info.render
  if(!Number.isFinite(mira.length())||triangles<1) throw Error('Inquadratura non valida')
  $('info').textContent=angolo+'° · '+frame+' / 360 · '+d.toFixed(2)+' m\n'+calls+' chiamate · '+triangles+' triangoli'
  return {id,parte,luce,angolo,gesto,frame,zoom,mira:mira.toArray(),camera:c.position.toArray(),calls,triangles,morfologia:viso?Array.from(viso.v):null}
}
let corre=false
function passo(){
  if(!corre)return
  $('tempo').value=(+$('tempo').value+1)%361
  disegna()
  requestAnimationFrame(passo)
}
$('play').onclick=()=>{corre=!corre;$('play').textContent=corre?'Pausa':'Riproduci';if(corre)passo()}
$('chi').onchange=()=>carica($('chi').value)
for(const id of ['parte','luce','angolo','zoom','tempo','gesto']) $(id).oninput=()=>disegna()
$('foto').onclick=()=>{const a=document.createElement('a');a.href=r.domElement.toDataURL();a.download=[attivo.id,$('parte').value,$('angolo').value,$('tempo').value].join('-')+'.png';a.click()}
$('taglio').oninput=()=>{$('rif').style.clipPath='inset(0 '+(100-$('taglio').value)+'% 0 0)'}
$('prima').onchange=()=>{const f=$('prima').files[0];if(!f)return;const img=$('rif');if(img.src)URL.revokeObjectURL(img.src);img.src=URL.createObjectURL(f);img.hidden=false;$('taglio').oninput()}
await carica('tu')
window.studio={carica,disegna,nomi:[...$('chi').options].map(o=>o.value),foto:()=>r.domElement.toDataURL('image/jpeg',.965).split(',')[1]}
