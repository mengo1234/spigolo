import { cassone } from './telone.js'
// I veicoli di servizio entrano sulla rete stradale normale. Condividono
// corsie, precedenze, frenata davanti ai pedoni e collisioni col traffico.
import * as THREE from 'three'

const livree = {
  pattuglia: { k:4, tinta:0x102241, nome:'CARABINIERI' },
  furgone: { k:5, tinta:0x182940, nome:'CARABINIERI' },
  camion: { k:6, tinta:0x49553b, nome:'ESERCITO' }
}
export function invia(T, macchine, tipo, meta, x, z) {
  const b = T.presso(meta.x,meta.z,true)
  if (!b || b.d>115) return
  const strada = T.tratti[b.t].P
  for (const lato of tipo==='furgone' ? [-1,1] : [1,-1]) {
    for (const metri of [135,180,102,220]) {
      const k = b.k-lato*metri
      if (k<10 || k>=strada.length-10) continue
      const p = T.corsia(b.t,k,lato)
      if (Math.hypot(p.x-x,p.z-z)<80 || T.auto.some(a=>Math.hypot(p.x-a.x,p.z-a.z)<18)) continue
      const c = { servizio:tipo, i:b.t,k:k-8*lato,verso:lato,F:[],s:8,v:7,giro:0,sterzo:0,seme:40+T.n++,
        posa:macchine.nuova(17+T.n,livree[tipo]),brio:1.21,fermo:0 }
      T.punto(c,T.corsia(c.i,c.k,lato)); T.allunga(c); T.metti(c,0)
      T.auto.push(c)
      return c
    }
  }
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
  const ctx=c.getContext('2d'); ctx.fillStyle=verde?'#414d35':'#142139';ctx.fillRect(0,0,512,80)
  ctx.font='bold 62px sans-serif';ctx.textAlign='center';ctx.fillStyle='#eeeedd';ctx.fillText(livree[tipo].nome,256,61,488)
  const texture=new THREE.CanvasTexture(c); texture.colorSpace=THREE.SRGBColorSpace
  const decal = new THREE.MeshStandardMaterial({map:texture})
  if (verde) {
    const lod=new THREE.LOD()
    lod.addLevel(cassone(),0)
    lod.addLevel(box(0,1.56,-1.5,1.9,1.16,2,0x535f46),48)
    g.add(lod)
  }
  for (const l of [-1,1]) {
    const u = verde ? .971 : furgone ? .94 : 1.037
    const o=new THREE.Mesh(new THREE.PlaneGeometry(verde?1.52:1.34,.21),decal)
    o.rotation.y=l*Math.PI/2;o.position.set(u*l,verde?1.64:.91,verde?-1.45:-.17);g.add(o)
    if (!verde) box(u*l,.755,-.16,.015,.045,2.55,0xd02830)

  }
  const z = verde ? .47 : .16
  for(const l of [-1,1]) {
    box(.41*l,alto-.072,z,.114,.145,.16,0x161b1f)
    box(.39*l,alto+.071,z,.414,.084,.214,verde?0xbb7821:0x103e86)
    for(let i=0;i<4;i++) box(l*(.24+i*.094),alto+.079,z,.057,.044,.219,verde?0xe5b05a:0x518ec6)
  }
  box(0,alto,z,1.18,.075,.22,0x1b2025)
  box(0,alto+.072,z,.34,.071,.203,0x565e68)
  for(const l of [-1,1]) box(l*.39,alto+.082,z,.39,.096,.222,verde?0xffab29:0x168cff,true).name=l<0?'sx':'dx'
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
    if (tipo) invia(T,macchine,tipo,a,x,z)
    T.prossimo=t+3.4
  }
  const m=T.accessori??=new Map()
  for (const [c,g] of m) if (!T.auto.includes(c)) {g.removeFromParent();m.delete(c)}
  for(const c of T.auto) if(c.servizio) {
    let g=m.get(c)
    if(!g) {g=corredo(c.servizio);g.matrixAutoUpdate=false;macchine.gruppo.add(g);m.set(c,g)}
    g.matrix.copy(c.posa.m);g.matrixWorldNeedsUpdate=true
    const lampeggia=attiva && a.stelle>=({pattuglia:2,furgone:3,camion:4})[c.servizio] && (t*3+c.seme*.13)%1
    g.getObjectByName('sx').visible=!!lampeggia && lampeggia<.31
    g.getObjectByName('dx').visible=lampeggia>.5 && lampeggia<.81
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
      minimo=l;agente=u;punto={x,z};est=r.via.at(-1)[0]>x
    }
  }
  if(!agente) return
  C.guida=agente;agente.varco=punto;agente.fineGuida=C.t+5;agente.mira=agente.carica=0
  C.richiamo=C.t+9
  forza.suoni.fischietto()
  forza.parla(agente,est?'Via dalla strada! Andate a est!':'Liberate la strada! Verso ovest!',3)
}
