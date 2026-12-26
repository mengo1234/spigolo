// Uso: node strumenti/corsa-in-curva.mjs /percorso/nara-motion/data
// Importa solo i cicli di corsa in curva. Fonti e licenze in public/gente/LICENZA.md.
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { apriPose } from './corsa-nara.mjs'
const {righe,ranges,posa}=apriPose(process.argv[2])
const campioni=24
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
