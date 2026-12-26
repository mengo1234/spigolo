// Uso: node strumenti/corsa-in-curva.mjs /percorso/nara-motion/data
// Importa solo i cicli di corsa in curva. Fonti e licenze in public/gente/LICENZA.md.
import { readFileSync,writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Vector3,Quaternion } from 'three'
import assert from 'node:assert/strict'
const dir=process.argv[2],leggi=f=>readFileSync(join(dir,f))
const {ranges,count}=JSON.parse(leggi('poses.json'))
const righe=new Float32Array(Uint8Array.from(leggi('poses.bin')).buffer)
assert.equal(righe.length,84*count)
const campioni=24
function osso(f,n) {return new Quaternion().fromArray(righe,84*f+n*4).normalize()}
function punta(q,l=1) {return new Vector3(0,l,0).applyQuaternion(q)}
function posa(f){
  const numeri=[]
  for(let i=0;i<2;i++) {
    // All'origine, il busto è già orientato lungo la curva. Misuriamo polso e gomito rispetto a lui.
    const n=i*7,s=i?-1:1, braccio=osso(f,n+9), av=braccio.clone().multiply(osso(f,n+10))
    const mano=av.clone().multiply(osso(f,n+11))
    const u=punta(braccio,.305),a=punta(av,.264),m=u.clone().add(a)
    const gomito=u.addScaledVector(m,-u.dot(m)/m.lengthSq()).normalize()
    const coscia=osso(f,0).multiply(osso(f,n+5)),stinco=coscia.clone().multiply(osso(f,n+6))
    const caviglia=punta(coscia,.42).add(punta(stinco,.397))
    const polso=new Vector3(s*.183,1.429,-.012).add(m)
    const palmo=new Vector3(s,0,0).applyQuaternion(mano)
    numeri.push(...polso,...gomito,...punta(mano),...palmo,righe[84*f+77]+caviglia.y-.106)
  }
  return numeri
}
function converti(nome) {
  const [,start,end]=ranges.find(r=>r[0]===nome)
  const tocchi=[]
  for(let f=start+1;f<end;f++) if(righe[f*84+82]>.5&&righe[(f-1)*84+82]<=.5)tocchi.push(f)
  assert(tocchi.length>=5)
  const cicli=[]
  // I primi e ultimi passi accelerano o frenano. Il centro mantiene il raggio.
  for(let j=1;j<tocchi.length-2;j++){
    const sx=tocchi[j], fine=tocchi[j+1]
    let dx=sx+1
    while(dx<fine&&righe[dx*84+83]<.5)dx++
    assert(dx<fine)
    const ciclo=[]
    for(let k=0;k<campioni;k++){
      const t=k*2/campioni, f=t<1?sx+(dx-sx)*t:dx+(fine-dx)*(t-1)
      const n=Math.floor(f),p=posa(n),q=posa(n+1)
      ciclo.push(...p.map((x,i)=>x+(q[i]-x)*(f-n)))
    }
    cicli.push(ciclo)
  }
  return cicli[0].map((_,i)=>Math.round(1000*cicli.reduce((s,c)=>s+c[i],0)/cicli.length))
}
const dati=['2.9_r2.5_0_s1','3.8_r4_0_s1'].map(n=>converti('Kimodo mb_arc_'+n))
const righeJS=dati.map(a=>Array.from({length:campioni},(_,i)=>'  '+a.slice(i*26,i*26+26).join(',')).join(',\n'))
writeFileSync('src/curve-registrate.js','// Generato da strumenti/corsa-in-curva.mjs. Nara Motion, Kimodo e MotionBricks. Crediti in public/gente/LICENZA.md.\nexport const CURVE = [\n'+righeJS.map(s=>'new Int16Array([\n'+s+'\n])').join(',\n')+'\n]\n')
