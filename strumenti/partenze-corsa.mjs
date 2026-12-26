// node strumenti/partenze-corsa.mjs /percorso/nara-motion/data
// Crediti e condizioni in public/gente/LICENZA.md. Nessun peso di rete.
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { apriPose } from './corsa-nara.mjs'

const {righe,ranges,osso,punta,posa}=apriPose(process.argv[2])
// La prima spinta libera il piede sinistro. In frenata l'appoggio forte
// è a destra. Allineiamo gli appoggi prima di fondere le due velocità.
function estrai(nome,inizio,specchio=false){
  const [,primo,ultimo]=ranges.find(r=>r[0]==='Kimodo mb_'+nome)
  assert(primo+inizio+48<ultimo)
  const r=[]
  for(let i=0;i<25;i++){
    const f=primo+inizio+2*i, p=posa(f), dati=[]
    for(let lato=0;lato<2;lato++){
      const n=(specchio?1-lato:lato)*13
      // I piedi sono già vincolati al suolo, il tredicesimo canale non serve.
      for(let j=0;j<12;j++) dati.push((specchio&&j%3===0?-1:1)*p[n+j])
    }
    const su=punta(osso(f,0).multiply(osso(f,1)).multiply(osso(f,2)))
    dati.push((specchio?-1:1)*righe[f*84+76],righe[f*84+77]-.94,righe[f*84+78]-.02,Math.atan2(su.z,su.y))
    assert(dati.every(n=>Number.isFinite(n)&&Math.abs(n)<2))
    r.push('  '+dati.map(x=>Math.round(x*1000)).join(','))
  }
  return 'new Int16Array([\n'+r.join(',\n')+'\n])'
}
const riprese=[
  estrai('start_2.9_3_s1',30),estrai('start_4.6_0_s1',30,true),
  estrai('stop_2.9_3_s2',56),estrai('stop_4.6_1_s1',64)
]
writeFileSync('src/partenze-registrate.js','// Generato da strumenti/partenze-corsa.mjs. Nara Motion, Kimodo e MotionBricks. Crediti in public/gente/LICENZA.md.\nexport const CORSE = [\n'+riprese.join(',\n')+'\n]\n')
