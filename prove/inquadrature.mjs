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
let righe=0,male=0,scelte=0
for(const [nome,scena,chi,posa] of scene){
  for(const [m,asp] of [['piedi',0.45],['steso',2.2]]) { H.dialogo=null; H.comparse.length=0; const ps=H.storia.cast(chi,posa); H.apri(scena.filter(b=>Array.isArray(b)||b.va===undefined),ps,{},()=>{}); const D=H.dialogo; if(!D)continue; for(let i=0;i<240;i++) {H.passo(S,1/60); if(D.riga)D.riga.t=0}
    const pos=Object.fromEntries(Object.entries(ps).map(([k,C])=>[k,new THREE.Vector3(C.x,T.mondo.altezza(C.x,C.z)+1.62,C.z)])), tu=new THREE.Vector3(S.d.x,T.mondo.altezza(S.d.x,S.d.z)+1.62,S.d.z)
    const R=Object.create(Regia.prototype); R.t=0; let n=0; const out=[]
    for(const b of scena){
      if(b.scelte){ // coi tasti la camera resta ferma anche undici secondi: si devono vedere tutti e due, chi ha chiesto e tu
        const chiede=out.ult??chi[0]; D.x={caso:.4,scelte:io.trama.scelte,...D.x,fa(){}} // da che parte sta la camera dipende da quante battute hai sentito prima, e i rami cambiano il conto: si provano tutti
        let peggio=9,nota=''; for(const sporge of [0,0.3]) for(let da=0;da<6;da++){ const testa=tu.clone().addScaledVector(pos[chiede].clone().sub(tu).setY(0).normalize(),sporge) /* chi scia tiene la testa avanti */; D.cambi=da; D.chi=chiede; D.scelta=null; D.copione=[b]; D.i=0; D.passi=0; D.avanti(); if(!D.scelta)break; const cam=new THREE.PerspectiveCamera(34,asp), dd={persone:ps,chi:chiede,cambi:D.cambi,piano:D.piano,scelta:D.scelta}; R.chiave=null; R.di=null; for(let i=0;i<2;i++) R.inquadra(cam,dd,{attori:new Map()},T.mondo,{occhio:v=>v.copy(testa)},0.016)
          for(const k in pos) if(k!==chiede) for(const F of [pos[chiede],testa]){const q=vedi(cam.position,F,pos[k]); if(q<peggio){peggio=q;nota=`scelta «${D.scelta.opzioni[0]?.parole}» da ${da} ${R.pianoScelta} ${q.toFixed(2)} ${k}`}} }
        if(peggio<0.6 /* spalle larghe, e più vicine all’obiettivo di chi coprono */) out.push(nota); n++; D.scelta=null; scelte++; continue }
      if(!Array.isArray(b))continue; const [c,,o={}]=b, io_=!ps[c]; const base=o.p??(io_?'tu':(n%4===2||/accusa|spinta|lancio/.test(o.g)?'spalla':'primo')); const cambi=++n; const DD=D; DD.cambi=cambi-1; DD.battuta(b); const vero=DD.piano
      const prova=(p)=>{const cam=new THREE.PerspectiveCamera(34,asp); const dd={persone:ps,chi:io_?(out.ult??chi[0]):c,cambi,piano:p}; R.chiave=null; R.di=null; R.inquadra(cam,dd,{attori:new Map()},T.mondo,{occhio:v=>v.copy(tu)},0.016); const F=io_?tu:pos[c]; let w=9,ch=''; for(const k in pos) if(k!==c){const q=vedi(cam.position,F,pos[k]); if(q<w){w=q;ch=k}} if(!io_){const q=vedi(cam.position,F,tu); if(q<w){w=q;ch='tu'}} return [w,ch]}
      const [w,ch]=prova(vero); if(!io_)out.ult=c; if(w<0.42) out.push(`${n}:${c} ${base}>${vero} ${w.toFixed(2)} ${ch} | `+['primo','spalla','due','totale'].map(p=>p+' '+prova(p)[0].toFixed(2)).join(', '))
    } righe+=n; male+=out.length; for(const o of out)console.log('✗ NO',nome,m,o) }
}
console.log(male||!righe?`${male} righe coperte su ${righe}`:`✓ tutte libere: ${righe} righe e ${scelte} scelte in ${scene.length} scene`); process.exit(male||!righe?1:0)
