// Chi parla non deve avere un altro davanti: ogni riga di ogni scena con più persone, con l'operatore vero (src/regia.js), telefono in piedi e steso.
// node prove/inquadrature.mjs (niente server, qualche secondo)
import { registerHooks } from 'node:module'
import * as THREE from 'three'
import { montagna, partita } from './montagna.mjs'
import { Copione } from '../src/copione.js'
import { Vivo } from '../src/vivo.js'
import { MISSIONI, FINALI } from '../src/trama.js'
import { EPILOGHI } from '../src/trama-firma.js'
import { Progressi } from '../src/progressi.js'
const vuoto = (u) => u.endsWith('.css') || u.endsWith('/figure.js')
registerHooks({ load: (u, c, poi) => vuoto(u) ? { format: 'module', source: 'export const figuraScelta = () => ""', shortCircuit: true } : poi(u, c) })
const { Regia } = await import('../src/regia.js')
const T = montagna(), io={monete:0,record:{}}; new Progressi(io); io.trama={fatte:Object.fromEntries(MISSIONI.slice(0,-1).map(m=>[m.id,3])),scelte:{milo:1,nastro:1,registro:1,loris:1},fini:{oro:1},fine:'oro'}
const S=partita(T); const H=new Copione({io,vie:T.vie,quota:T.quota,mondo:T.mondo,rifugi:T.rifugi,filo:new Vivo(),caso:()=>0.4}); H.incontri.passo=()=>{}
const vedi=(P,F,q)=>{const d=F.clone().sub(P),l=d.length(),v=q.clone().sub(P),k=v.dot(d)/l;if(k<0.3||k>l-0.3)return 9;return Math.hypot(v.x-d.x*k/l,v.z-d.z*k/l)}
const scene=[]; for(const M of MISSIONI) M.tappe.forEach((t,i)=>{ if(t.scena&&(t.chi?.length??1)>1) scene.push([M.id+'#'+i,t.scena,t.chi,t.posa]) }); for(const [n,L] of [['fine',FINALI],['firma',EPILOGHI]]) for(const k in L) if((L[k].chi?.length??0)>1) scene.push([n+'-'+k,L[k].scena,L[k].chi])
const g=H.storia.datori[0]??{x:-760,z:372,tx:0,tz:-1}; S.giro.vai(-760.4,372.2,0.6); S.d.v=0; H.passo(S,1/60)
let righe=0,male=0,tagli=0,scelte=0
for(const [nome,scena,chi,posa] of scene){
  for(const [m,asp] of [['piedi',0.45],['steso',2.2]]) { H.dialogo=null; H.comparse.length=0; const ps=H.storia.cast(chi,posa); H.apri(scena.filter(b=>Array.isArray(b)||b.va===undefined),ps,{},()=>{}); const D=H.dialogo; if(!D)continue; for(let i=0;i<240;i++) {H.passo(S,1/60); if(D.riga)D.riga.t=0}
    const pos=Object.fromEntries(Object.entries(ps).map(([k,C])=>[k,new THREE.Vector3(C.x,T.mondo.altezza(C.x,C.z)+1.62,C.z)])), tu=new THREE.Vector3(S.d.x,T.mondo.altezza(S.d.x,S.d.z)+1.62,S.d.z)
    // La camera nuova (src/inquadrature.js) fa più tagli in una battuta e guarda chi ha davanti: le si danno gli attori veri e si misura ogni taglio, non solo il primo.
    const verso=(q,v)=>v.copy(tu).sub(q).setY(0).normalize(), attori=new Map(Object.entries(ps).map(([k,C])=>[C.chi.id,{chi:C.chi,pronto:true,s:{gruppo:{visible:true}},occhio:v=>v.copy(pos[k]),fronte:v=>verso(pos[k],v)}])), occhi={occhio:v=>v.copy(tu),fronte:v=>v.copy(pos[chi[0]]??tu).sub(tu).setY(0).normalize()}
    const R=Object.create(Regia.prototype), cam=new THREE.PerspectiveCamera(34,asp); R.t=0; let n=0,ult=null; const out=[]
    for(const b of scena){
      if(b.scelte){ // coi tasti la camera resta ferma anche undici secondi: si devono vedere tutti e due, chi ha chiesto e tu, comunque ci si arrivi e con la testa sporta di chi scia
        const chiede=ult??chi[0]; D.x={caso:.4,scelte:io.trama.scelte,...D.x,fa(){}}; let peggio=9,nota=''
        for(const sporge of [0,0.3]) for(const pari of [0,1]){ const testa=tu.clone().addScaledVector(pos[chiede].clone().sub(tu).setY(0).normalize(),sporge); D.chi=chiede; D.scelta=null; D.copione=[b]; D.i=0; D.passi=0; D.avanti(); if(!D.scelta)break; R.inquadra(cam,D,{attori},T.mondo,{...occhi,occhio:v=>v.copy(testa)},1/30); R.montaggio.battute=pari; D.cambi++; for(let i=0;i<2;i++) R.inquadra(cam,D,{attori},T.mondo,{...occhi,occhio:v=>v.copy(testa)},1/30)
          for(const k in pos) if(k!==chiede) for(const F of [pos[chiede],testa]){const q=vedi(cam.position,F,pos[k]); if(q<peggio){peggio=q;nota=`scelta «${D.scelta.opzioni[0]?.parole}» ${R.montaggio.ora.piano} ${q.toFixed(2)} ${k} davanti a ${F===testa?'te':chiede}`}} }
        if(peggio<0.5) out.push(nota); D.scelta=null; scelte++; continue }
      if(!Array.isArray(b))continue; if(ps[b[0]])ult=b[0]; n++; D.battuta(b); D.copione=[b]; D.i=1; const f=D.riga; if(!f)continue; let visto=-1
      for(let t=0;t<f.dura;t+=1/30){ f.t=t; R.t+=1/30; R.inquadra(cam,D,{attori},T.mondo,occhi,1/30); const m=R.montaggio.ora; if(m.n===visto)continue; visto=m.n
        const F=m.chi==='tu'?tu:pos[m.chi]; let w=9,ch=''; for(const k in pos) if(k!==m.chi){const q=vedi(cam.position,F,pos[k]); if(q<w){w=q;ch=k}} if(m.chi!=='tu'){const q=vedi(cam.position,F,tu); if(q<w){w=q;ch='tu'}} tagli++
        if(w<0.42) out.push(`${n}:${m.chi} ${m.piano} ${w.toFixed(2)} ${ch}`) }
    } righe+=n; male+=out.length; for(const o of out)console.log('✗ NO',nome,m,o) }
}
console.log(male||!righe?`${male} tagli coperti su ${tagli}, ${righe} righe`:`✓ tutte libere: ${righe} righe, ${tagli} tagli e ${scelte} scelte in ${scene.length} scene`); process.exit(male||!righe?1:0)
