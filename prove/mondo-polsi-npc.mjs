// node prove/mondo-polsi-npc.mjs [--cadute] [--picchi] [--43]
// --cadute legge in memoria soltanto i due moduli della piantata di Claude.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'
import { Matrix4, Quaternion, Vector3 } from 'three'

const solo43 = process.argv.includes('--43')
const { arcoPista } = await import('./arco-pista.mjs')
const dettagli = process.argv.includes('--picchi')
const cadute = process.argv.includes('--cadute')
if (cadute) {
  const ref = '98083a0e5a7f5020bd451c2bdfd0dbeabf00c90e'
  const moduli = new Map(['gesti-pista','pianta-pista'].map(nome => {
    const file = 'src/'+nome+'.js'
    return [pathToFileURL(file).href,execFileSync('git',['show',ref+':'+file])]
  }))
  registerHooks({
    resolve(s,c,next) {
      if (s.startsWith('.')) {
        const url = new URL(s,c.parentURL).href
        if (moduli.has(url)) return { url,shortCircuit:true }
      }
      return next(s,c)
    },
    load(url,o,next) {
      return moduli.has(url) ? { source:moduli.get(url),format:'module',shortCircuit:true } : next(url,o)
    }
  })
  console.log('Piantata',ref)
}

const { sciatore } = await import('./figurante-pista.mjs')
const { centroPresa } = await import('./centro-presa.mjs')
const { AltriSciatori } = await import('../src/gente-pista.js')
const { QUALITA_PISTA } = await import('../src/corpi-pista.js')
const { tecnica } = await import('../src/tecnica.js')
const { Posa } = await import('../src/persone-ossa.js')
const { vesti } = await import('../src/persone-guardaroba.js')
const { carica,cuci,INDICE,OSSA,POSTO,datiOssa:D } = await import('../src/persone-corpo.js')
const { imbottisciPresa } = await import('../src/presa-pista.js')
const { PRESE } = await import('../src/prese.js')
const { metti } = await import('../src/qualita.js')
metti('ultra')
const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public'+f))
  await carica()
} finally { globalThis.fetch = rete }

const V = () => new Vector3(), v = V(), inv = new Matrix4()
const dita = OSSA.map(n=>Number(n.match(/Finger(\d)/)?.[1] ?? 5))
const nomi = ['pollice','indice','medio','anulare','mignolo','palmo']
const gradi = 180/Math.PI

// Stessi quattro pesi e stessa riga zero di P.scrivi(). L'osso dominante
// classifica il vertice, gli altri contribuiscono alla posizione.
function guanto(spec,lod,P) {
  const g = cuci([{forma:spec.forma,riga:0,capi:[{n:'guanti',posto:POSTO.guanti,disegno:0}]}],lod)
  if (lod) imbottisciPresa(g,P)
  const { position,ossa4,pesi4 } = g.attributes
  const lati = [[],[]]
  for (let j=0;j<position.count;j++) {
    const {x,y,z} = v.fromBufferAttribute(position,j)
    let massimo=0, dito
    const pesi=[]
    for (let a=0;a<4;a++) {
      const w=pesi4.getComponent(j,a), b=ossa4.getComponent(j,a)
      if (!w) continue
      if (w>massimo) { massimo=w; dito=dita[b] }
      pesi.push(12*b,w)
    }
    lati[x<0?1:0].push({x,y,z,pesi,dito})
  }
  g.dispose()
  return lati
}

function contatto(vertici,M,k) {
  inv.copy(M).invert()
  const minimi=Array(6).fill(Infinity)
  for (const {x,y,z,pesi,dito} of vertici) {
    v.set(0,0,0)
    for (let j=0;j<pesi.length;j+=2) {
      const h=pesi[j], w=pesi[j+1]
      v.x+=w*(x*D[h]+y*D[h+1]+z*D[h+2]+D[h+3])
      v.y+=w*(x*D[h+4]+y*D[h+5]+z*D[h+6]+D[h+7])
      v.z+=w*(x*D[h+8]+y*D[h+9]+z*D[h+10]+D[h+11])
    }
    v.applyMatrix4(inv)
    minimi[dito]=Math.min(minimi[dito],1000*k*PRESE.bastone.forma(v.x,v.y,v.z))
  }
  assert(minimi.every(Number.isFinite))
  return minimi
}

// Stimolo controllato. I pesi effettivi vengono da mossa → muovi → pesi.
// Un secondo di avvio, poi due archi in 2,4 s o pattinaggio in piano.
function misura(i,tipo,spec,guanti,modo,hz) {
  const curva=modo==='curva', dt=1/hz
  const {n,o,vai}=sciatore(i,2,false,tipo)
  o.k=spec.bambino ? .73 : 1
  const P=o.P=new Posa(spec.forma,spec.scala)
  const A=Object.assign(Object.create(AltriSciatori.prototype),{corpi:{Q:QUALITA_PISTA.ultra}})
  Object.assign(n,{corpoVero:o,basso:0,vc:curva?10:3.2,spinta:curva?0:1,blend:0})
  n.maglie.push(...[1,2].map(()=>({morphTargetInfluences:[]})))
  const w=n.maglie[0].morphTargetInfluences
  const T=tecnica(n), prec=[], picchi={}, massimi={}, contatti=[[],[]]
  const indice=[11,12,14,15,16,17,18], morph=indice.map(()=>0)
  let carico=0, scarto=0, saltoPeso=0, ultimo, piantate=0
  for (let f=solo43 ? -29 : -hz; f<=(solo43 ? 180 : Math.round(2.4*hz)); f++) {
    const t=f*dt, fase=curva?t*2*Math.PI/2.4:0, forza=curva ? .92:0
    const yaw=curva?-Math.atan(forza*Math.cos(fase)/2.4):0
    A.t=t+1
    n.curva=forza*Math.sin(fase+T.anticipo)
    const dist=solo43 ? 12 : t<1.2 ? 3 : 18
    if (solo43) {
      // Copione f6de8a47, 30 passi sulla prima posa. Terreno piano,
      // stessa deriva laterale e stesso orientamento relativi alla pista.
      const tempo=(Math.max(0,f)+18)/60, fase43=6.283*tempo/2.4
      const arco=arcoPista(2,tempo,.7)
      n.curva=arco.n.curva
      n.s=200+10*Math.max(0,t)
      n.v=n.vc=10
      n.g.position.set(-1.4*Math.sin(fase43),0,n.s-dt*n.vc)
      n.g.rotation.y=Math.atan(-1.4*6.283/24*Math.cos(fase43))
      A.muovi(n,...arco.mosse)
    } else {
      A.mossa(n,dist,{curva:n.curva,plow:0,meta:0,forza,fase,discesa:curva ? .18:0,yaw,tx:0,tz:1})
    }
    vai(dt,dist)
    if (f<0) continue
    assert(w.every(Number.isFinite))
    assert.equal(o.L,dist<QUALITA_PISTA.ultra.fine ? 0 : 1)
    indice.forEach((j,a)=>{
      morph[a]=Math.max(morph[a],w[j])
      if (ultimo) saltoPeso=Math.max(saltoPeso,Math.abs(w[j]-ultimo[j]))
    })
    ultimo=w.slice()
    if (o.passo?.presa>.99) carico++
    if (o.pianta?.fase==='carico') piantate++
    for (let h=0;h<2;h++) {
      assert(o.prese?.[h].attiva)
      const l=h?'R_':'L_', punto=s=>P.punto(V(),INDICE[l+s])
      const s=punto('UpperArm'), e=punto('Forearm'), p=punto('Hand')
      const a=e.clone().sub(s), b=p.clone().sub(e)
      const q=new Quaternion().fromArray(P.R,INDICE[l+'Hand']*4).normalize()
      const r=new Quaternion().fromArray(P.q,INDICE[l+'Hand']*4).normalize()
      const M=o.aste.m[h], centro=V().setFromMatrixPosition(M)
      const punta=V().set(0,-1.113,0).applyMatrix4(M)
      const prima=prec[h]
      // Sui due lati della transizione confronta la quota comandata con
      // quella raggiunta dopo l'IK, nella stessa base delle matrici asta.
      const faseAsta=o.pianta?.lato===h ? o.pianta.fase : ''
      if (dettagli && prima && faseAsta!==prima.faseAsta && (faseAsta==='carico' || prima.faseAsta==='carico')) {
        console.log('passaggio',i,hz,f,l[0],prima.faseAsta,faseAsta,
          ...[w[11+h],o.X[10+3*h]*1000-prima.metaY,(p.y-prima.p.y)*1000,
            (punta.y-prima.punta.y)*1000,p.distanceTo(prima.p)*1000,q.angleTo(prima.q)*gradi].map(arrotonda))
      }
      function registra(nome,valore) {
        assert(Number.isFinite(valore),nome)
        if (valore<=(massimi[nome]??-Infinity)) return
        massimi[nome]=valore
        picchi[nome]=[f,l[0],o.L,o.pianta?.fase||'-',o.passo?.presa??0,o.pianta?.lato??'-',...indice.map(j=>w[j])]
      }
      scarto=Math.max(scarto,Math.abs(a.length()-P.L.braccio*P.scala),Math.abs(b.length()-P.L.avambraccio*P.scala))
      registra('asse',centro.distanceTo(centroPresa(P,o.k,h,v))*1000)
      registra('gomito',a.angleTo(b)*gradi)
      registra('polso',b.angleTo(punto('Finger2').sub(p))*gradi)
      const gap=contatto(guanti[o.L][h],M,o.k)
      gap.forEach((d,j)=>{
        const estremi=contatti[o.L][j]??=[Infinity,-Infinity]
        estremi[0]=Math.min(estremi[0],d)
        estremi[1]=Math.max(estremi[1],d)
      })
      registra('dentro',-Math.min(...gap))
      registra('fuori',Math.max(...gap))
      const vel=prima && p.clone().sub(prima.p).multiplyScalar(hz)
      if (prima) {
        registra('vs',s.distanceTo(prima.s)*hz)
        registra('ve',e.distanceTo(prima.e)*hz)
        registra('vp',vel.length())
        registra('punta',punta.distanceTo(prima.punta)*hz)
        registra('mano',q.angleTo(prima.q)*gradi*hz/60)
        registra('locale',r.angleTo(prima.r)*gradi*hz/60)
        if (prima.vel) registra('acc',vel.distanceTo(prima.vel)*hz)
      }
      prec[h]={s,e,p,q,r,punta,vel,faseAsta,metaY:o.X[10+3*h]*1000}
    }
  }
  assert(scarto<1e-5 && massimi.asse<.1)
  // La condotta può richiedere meno di .2. È il controllo senza piantata.
  // Verifichiamo i pesi senza forzare l'intervento.
  assert(curva ? morph[0]>0 && morph[1]>0 : carico>0 && morph[0]===0 && morph[1]===0)
  if (cadute && curva) assert.equal(piantate>0,Math.max(morph[0],morph[1])>.2)
  const id=[i,tipo,solo43?'arco43':modo,hz]
  console.log(...id,...colonne.map(k=>arrotonda(massimi[k])),arrotonda(scarto*1000),carico,piantate,arrotonda(saltoPeso),morph.map(arrotonda).join('/'))
  if (dettagli) {
    for (const k of ['vp','acc','mano','locale','polso','dentro','fuori']) console.log(k,...picchi[k].map(arrotonda))
    for (const [lod,c] of contatti.entries()) console.log(lod,...c.map(pair=>pair.map(arrotonda).join('/')))
  }
  return {id,massimi,picchi,contatti}
}
function arrotonda(x) { return typeof x==='number'?+x.toFixed(4):x }

const colonne='asse gomito polso dentro fuori vs ve vp punta mano locale acc'.split(' ')
console.log('i tipo modo Hz',...colonne,'osso carico pianta deltaPeso puntaS/D condD/S alto busD/S')
const risultati=[]
for (const [i,tipo] of solo43 ? [[43,'sciatrice']] : [[0,'sciatore'],[1,'sciatrice'],[12,'sciatrice'],[19,'bambina']]) {
  const spec=vesti(tipo,i*7+3,{cappello:true,casco:true})
  if (!spec.bambino) spec.scala*=.96
  const P=new Posa(spec.forma,spec.scala)
  const guanti=[0,1].map(l=>guanto(spec,l,P))
  console.log('corpo',i,arrotonda(spec.scala),guanti.map(g=>g[0].length))
  if (solo43) { risultati.push(misura(i,tipo,spec,guanti,'curva',60)); continue }
  for (const modo of ['curva','spinta']) for (const hz of [30,60,120]) risultati.push(misura(i,tipo,spec,guanti,modo,hz))
}
for (const k of ['vp','acc','mano','locale','polso','dentro','fuori']) {
  const r=risultati.reduce((a,b)=>a.massimi[k]>b.massimi[k]?a:b)
  console.log('max',k,arrotonda(r.massimi[k]),...r.id,...r.picchi[k].map(arrotonda))
}
for (const l of (solo43 ? [0] : [0,1])) console.log('LOD',l,...nomi.map((n,j)=>{
  const d=risultati.map(r=>r.contatti[l][j])
  return n+' '+arrotonda(Math.min(...d.map(x=>x[0])))+'/'+arrotonda(Math.max(...d.map(x=>x[1])))
}))
