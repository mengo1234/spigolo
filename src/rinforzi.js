import {portaruota,segnalatori,sequenza} from './equipaggiamento-mezzi.js'
import { cassone } from './telone.js'
// I veicoli di servizio entrano sulla rete stradale normale. Condividono
// corsie, precedenze, frenata davanti ai pedoni e collisioni col traffico.
import * as THREE from 'three'

const livree = {
  pattuglia: { k:4, banda:true, tinta:0x142c58, nome:'CARABINIERI' },
  furgone: { k:5, banda:true, tinta:0x142c58, nome:'CARABINIERI' },
  camion: { k:6, tinta:0x49553b, nome:'ESERCITO' }
}
// A 7 m/s servono circa 10 m per frenare. Controlliamo anche la coda
// del mezzo e il margine davanti, seguendo la curva della corsia.
function ingressoLibero(T,c,p) {
  const vicini=[]
  for (const [x,z,r=1.7] of T.gente??[]) {
    if (Math.hypot(x-p.x,z-p.z)<24+r) vicini.push({x,z,r:r+.65})
  }
  for (const f of T.ferme??[]) {
    if (Math.hypot(f.x-p.x,f.z-p.z)<28) vicini.push({x:f.x,z:f.z,r:4.5})
  }
  for (const a of T.auto) {
    const dx=p.x-a.x, dz=p.z-a.z, d=Math.hypot(dx,dz)
    if (d<18 || (dx*a.fx+dz*a.fz>0 && d<9+a.v*3.2 && Math.abs(dx*a.fz-dz*a.fx)<3)) return false
    if (d<30) vicini.push({x:a.x,z:a.z,r:(a.mezza??2.5)+2})
  }
  if (!vicini.length) return true
  for (let s=0;s<=c.s+16;s+=1) {
    const q=T.su(c,s)
    if (vicini.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<o.r)) return false
  }
  return true
}

export function invia(T, macchine, tipo, meta, x, z) {
  const b = T.presso(meta.x,meta.z,true)
  if (!b || b.d>115) return
  const strada = T.tratti[b.t].P
  // La corsia è riferita all'asse anteriore. Anche la coda deve restare
  // fuori dalle strisce, soprattutto per il camion.
  const modello=macchine.modelli?.[livree[tipo].k]
  const dietro=modello ? modello.lungo/2+modello.assi[0][1] : 4.4
  const davanti=modello ? (modello.muso??modello.lungo/2)-modello.assi[0][1] : 1
  const metaLarghezza=modello ? modello.largo/2 : 1.1
  let scelta, minimo=Infinity
  for (const lato of tipo==='furgone' ? [-1,1] : [1,-1]) {
    // Il traffico ferma i rinforzi a 12 m dall'allarme. Lasciare
    // l'attraversamento libero e distribuire i mezzi sui due accessi.
    const arrivo=T.corsia(b.t,b.k-12*lato,lato)
    let coda=0, occupato=false
    for (const [u,v,r=1.7,strisce] of T.gente??[]) {
      const dx=u-arrivo.x, dz=v-arrivo.z
      if (strisce) {
        const lungo=dx*arrivo.tx+dz*arrivo.tz
        const traverso=Math.abs(dx*arrivo.tz-dz*arrivo.tx)
        // Distanza dal bordo del mezzo. Il margine r comprende chi aspetta.
        if (Math.hypot(Math.max(0,-dietro-lungo,lungo-davanti),Math.max(0,traverso-metaLarghezza))<r) {
          occupato=true
          break
        }
      }
      if (Math.hypot(dx,dz)<r+4) coda+=strisce ? 30 : 12
    }
    if (occupato) continue
    for (const a of T.auto) {
      if (a.servizio && a.i===b.t && a.verso===lato) coda+=24
      else if (Math.hypot(a.x-arrivo.x,a.z-arrivo.z)<8) coda+=6
    }
    for (const f of T.ferme??[]) if (Math.hypot(f.x-arrivo.x,f.z-arrivo.z)<7) coda+=20
    for (const metri of [135,180,102,220]) {
      const k = b.k-lato*metri
      if (k<10 || k>=strada.length-10) continue
      // Fra due spazi liberi preferire quello dietro alla pattuglia.
      const costo=coda+Math.abs(metri-135)*.15+(metri<135 ? 3 : 0)
      if (costo>=minimo) continue
      const c = { servizio:tipo, i:b.t,k:k-8*lato,verso:lato,F:[],s:8,v:7,giro:0,sterzo:0,brio:1.21,fermo:0 }
      T.punto(c,T.corsia(c.i,c.k,lato)); T.allunga(c)
      if (c.F.at(-1).s<c.s+16) continue
      const p=T.su(c,c.s)
      if (Math.hypot(p.x-x,p.z-z)<84 || !ingressoLibero(T,c,p)) continue
      scelta=c; minimo=costo
    }
  }
  if (!scelta) return
  scelta.seme=40+T.n++
  scelta.posa=macchine.nuova(17+T.n,livree[tipo])
  T.metti(scelta,0)
  T.auto.push(scelta)
  return scelta
}

const forme = new Map()
function corredo(tipo) {
  if (forme.has(tipo)) return forme.get(tipo).clone()
  const g = new THREE.Group(), verde = tipo==='camion', furgone = tipo==='furgone'
  const box = (x,y,z,w,h,l,colore,luce=false) => {
    const m = luce ? new THREE.MeshBasicMaterial({color:colore}) : new THREE.MeshStandardMaterial({color:colore,roughness:.72})
    const o = new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m)
    o.position.set(x,y,z); g.add(o); return o
  }
  const alto = verde ? 1.7 : furgone ? 1.77 : 1.74
  const c = document.createElement('canvas'); c.width=512;c.height=80
  const ctx=c.getContext('2d'); ctx.fillStyle=verde?'#414d35':'#142139';if(verde)ctx.fillRect(0,0,512,80)
  ctx.font='bold 62px sans-serif';ctx.textAlign='center';ctx.fillStyle='#eeeedd';ctx.fillText(livree[tipo].nome,256,61,488)
  const texture=new THREE.CanvasTexture(c); texture.colorSpace=THREE.SRGBColorSpace
  const decal = new THREE.MeshStandardMaterial({map:texture,alphaTest:.32})
  if (verde) {
    const lod=new THREE.LOD()
    const vicino=new THREE.Group()
    vicino.add(cassone(),portaruota())
    lod.addLevel(vicino,0)
    lod.addLevel(box(0,1.56,-1.5,1.9,1.16,2,0x535f46),48)
    g.add(lod)
  }
  for (const l of [-1,1]) {
    const u = verde ? .971 : furgone ? .94 : 1.037
    const o=new THREE.Mesh(new THREE.PlaneGeometry(verde?1.52:1.34,.21),decal)
    o.rotation.y=l*Math.PI/2;o.position.set(u*l,verde?1.64:.91,verde?-1.45:-.17);g.add(o)


  }
  segnalatori(g,alto,verde?.47:.16,verde)
  forme.set(tipo,g)
  return g.clone()
}

export function colonna(T,macchine,x,z,t) {
  const a=T.allarme
  if (!a && !T.accessori?.size) return
  const presenti=T.auto.filter(c=>c.servizio)
  const attiva=a && a.stelle>=2 && Math.hypot(x-a.x,z-a.z)<260 && Math.hypot(x-266,z+1356)<380
  if (attiva && t>=(T.prossimo??0)) {
    const tipo=['pattuglia','furgone','camion'].find((s,i)=>a.stelle>=[2,3,4][i] && !presenti.some(c=>c.servizio===s))
    // Il distacco fra due mezzi parte soltanto quando il primo entra.
    const attesa=tipo && !invia(T,macchine,tipo,a,x,z)
    T.prossimo=t+(attesa ? .35 : 3.4)
  }
  const m=T.accessori??=new Map()
  for (const [c,g] of m) if (!T.auto.includes(c)) {g.removeFromParent();m.delete(c)}
  for(const c of T.auto) if(c.servizio) {
    let g=m.get(c)
    if(!g) {g=corredo(c.servizio);g.matrixAutoUpdate=false;macchine.gruppo.add(g);m.set(c,g)}
    g.matrix.copy(c.posa.m);g.matrixWorldNeedsUpdate=true
    const lampeggia=attiva && a.stelle>=({pattuglia:2,furgone:3,camion:4})[c.servizio] ? sequenza(t+c.seme*.13) : 0
    g.getObjectByName('sx').visible=lampeggia===-1
    g.getObjectByName('dx').visible=lampeggia===1
  }
}

// Scelta fra destinazioni della rete pedonale. Scarta i percorsi
// che per allontanarsi riporterebbero prima accanto al pericolo.
export function uscita(G,p,a,x,z) {
  let migliore=null, voto=-Infinity
  const ora=Math.hypot(x-a.x,z-a.z)
  for(const nome of ['ovest','est','parco','piazza']) {
    const via=G.P.via(nome,x,z,p.d.lato)
    if(!via || via.length<2) continue
    let min=ora
    for(const [u,v] of via) min=Math.min(min,Math.hypot(u-a.x,v-a.z))
    const [u,v]=via.at(-1), distanza=Math.hypot(u-a.x,v-a.z)
    if(distanza<ora+4 || min<Math.min(ora-1,6)) continue
    const valore=distanza-4*(ora-min)-.34*Math.hypot(u-x,v-z)+12*Math.sin(p.seme+nome.length)
    if(valore>voto) { migliore=via;voto=valore }
  }
  return migliore
}

// Una pattuglia tiene libera l'uscita senza togliere l'ultimo agente
// all'inseguimento. Il punto è il primo tratto del percorso di un pedone.
export function sgombero(forza,paese) {
  const C=forza.caccia,G=paese?.gente
  if (C.guida && (C.guida.terra || C.guida.via || C.t>C.guida.fineGuida || C.stelle<2 || !C.unita.includes(C.guida))) {
    C.guida.varco=null;C.guida=null
  }
  if(C.guida || C.stelle<2 || !G?.gruppo?.pronto || C.t<(C.richiamo??0)) return
  C.richiamo=C.t+1
  const pattuglia=C.unita.filter(u=>u.tipo==='sci' && !u.terra && !u.via && u.f)
  if(pattuglia.length<2) return
  let agente,punto, est, minimo=34
  for(const p of G.gruppo.gente) {
    const r=p.m?.riparo
    if(!r?.via || r.arrivato || p.rif.stato==='via') continue
    const x=p.corpo.x+G.ox, z=p.corpo.z+G.oz
    for(const u of pattuglia) {
      const l=Math.hypot(u.x-x,u.z-z)
      if(l>=minimo || Math.hypot(u.x-forza.d.x,u.z-forza.d.z)<6) continue
      minimo=l;agente=u;punto={x,z,uscita:r.via.at(-1)};est=r.via.at(-1)[0]>x
    }
  }
  if(!agente) return
  C.guida=agente;agente.varco=punto;agente.fineGuida=C.t+5;agente.mira=agente.carica=0
  C.richiamo=C.t+9
  forza.suoni.fischietto()
  forza.parla(agente,est?'Via dalla strada! Andate a est!':'Liberate la strada! Verso ovest!',3)
}
