// node strumenti/saluto-rifugio.mjs cartella-con-poses-e-Female1_D1_Urban
// Fonti, riprese e licenze in public/gente/LICENZA.md.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { AnimationMixer, Euler, Vector3 } from 'three'
import { BVHLoader } from 'three/addons/loaders/BVHLoader.js'
import { apriPose } from './corsa-nara.mjs'
const dir=process.argv[2]
const {righe,ranges,osso}=apriPose(dir)
const dati=[]
for (const id of ['Kimodo idle_look_0','Kimodo idle_look_3']){
  const [,a,b]=ranges.find(r=>r[0]===id)
  const canali=[]
  for(let i=a;i<b;i+=4){
    const ang=q=>new Euler().setFromQuaternion(q).toArray().slice(0,3).map(v=>v*180/Math.PI)
    canali.push([...righe.slice(i*84+76,i*84+79)].map(v=>v*1000).concat(ang(osso(i,0)),ang(osso(i,1).multiply(osso(i,2)))))
  }
  // Azzeramento rispetto alla posa neutra della stessa persona.
  const media=canali[0].map((_,k)=>canali.reduce((s,f)=>s+f[k],0)/canali.length)
  dati.push(canali.flatMap(f=>f.map((v,k)=>Math.round((v-media[k])*(k<3?1:10)))))
}
const bvh=readFileSync(join(dir,'Female1_D1_Urban.bvh'),'utf8')
const {skeleton:s,clip}=new BVHLoader().parse(bvh)
const root=s.bones[0],mix=new AnimationMixer(root)
mix.clipAction(clip).play()
const p=name=>s.getBoneByName(name).getWorldPosition(new Vector3())
const braccio=[]
for(let i=19;i<=59;i++){
  mix.setTime(i/30);root.updateMatrixWorld(true)
  const a=p('RightArm'),x=p('LeftArm').sub(a).normalize(),z=x.clone().cross(new Vector3(0,1,0)).normalize()
  x.crossVectors(new Vector3(0,1,0),z)
  const l=p('RightForeArm'),m=p('RightHand'),k=537/(a.distanceTo(l)+l.distanceTo(m))
  for(const punto of [m,l]){
    const b=punto.sub(a)
    braccio.push(...[b.dot(x),b.y,b.dot(z)].map(v=>Math.round(v*k)))
  }
}
function tabella(a,n){
  const righe=[]
  for(let i=0;i<a.length;i+=n)righe.push('  '+a.slice(i,i+n).join(','))
  return 'new Int16Array([\n'+righe.join(',\n')+'\n])'
}
writeFileSync('src/saluto-registrato.js','// Generato da strumenti/saluto-rifugio.mjs. Crediti ACCAD e NVIDIA in public/gente/LICENZA.md.\nexport const PESO = [\n'+dati.map(a=>tabella(a,27)).join(',\n')+'\n]\nexport const BRACCIO = '+tabella(braccio,18)+'\n')
