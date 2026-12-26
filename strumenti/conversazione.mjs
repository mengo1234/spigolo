// node strumenti/conversazione.mjs cartella-con-Female1_D2_Wait-e-Female1_D3_ConversationGestures
// Fonti e licenza CC BY 3.0 in public/gente/LICENZA.md.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { AnimationMixer, Vector3 } from 'three'
import { BVHLoader } from 'three/addons/loaders/BVHLoader.js'
const dir=process.argv[2]
function ripresa(file){
  const {skeleton:s,clip}=new BVHLoader().parse(readFileSync(join(dir,file),'utf8'))
  const root=s.bones[0],mix=new AnimationMixer(root),alto=new Vector3(0,1,0)
  mix.clipAction(clip).play()
  const p=name=>s.getBoneByName(name).getWorldPosition(new Vector3())
  const dati=[]
  for(let i=0;i<clip.duration*30;i++){
    mix.setTime(i/30);root.updateMatrixWorld(true)
    const x=p('LeftArm').sub(p('RightArm')),z=x.clone().cross(alto).normalize()
    x.crossVectors(alto,z)
    const a=[]
    for(const lato of ['Left','Right']){
      const sp=p(lato+'Arm'),go=p(lato+'ForeArm'),ma=p(lato+'Hand')
      const k=537/(sp.distanceTo(go)+go.distanceTo(ma))
      for(const punto of [ma,go]){
        const b=punto.sub(sp)
        a.push(...[b.dot(x),b.y,b.dot(z)].map(v=>Math.round(v*k)))
      }
    }
    dati.push(a)
  }
  return dati
}
const mani=ripresa('Female1_D3_ConversationGestures.bvh')
const attesa=ripresa('Female1_D2_Wait.bvh')
// Nel BVH le braccia misurano 19 + 23 cm. Il rig adulto di Spigolo ha
// 537 mm da spalla a polso. Proiettiamo sul piano orizzontale delle
// spalle, poi riduciamo a passi di 5 mm e 15 Hz con filtro triangolare.
function estrai(ripresa,da,a,lati,canali=6){
  const righe=[]
  for(let f=da;f<=a;f+=2){
    const r=[]
    for(const i of lati)for(let k=6*i;k<6*i+canali;k++){
      const n=Math.round((ripresa[f-1][k]+2*ripresa[f][k]+ripresa[f+1][k])/20)
      if(Math.abs(n)>127)throw new Error('Canale fuori scala')
      r.push(n)
    }
    righe.push(r.join(','))
  }
  return 'new Int8Array([\n  '+righe.join(',\n  ')+'\n])'
}
const riprese=[
  estrai(mani,628,724,[1]),
  estrai(mani,990,1094,[0,1]),
  estrai(mani,1110,1170,[0]),
  estrai(attesa,42,166,[0,1],3)
]
writeFileSync('src/conversazione-registrata.js',
  '// Generato da strumenti/conversazione.mjs. Crediti ACCAD in public/gente/LICENZA.md.\nexport const GESTI = [\n'+riprese.join(',\n')+'\n]\n')
