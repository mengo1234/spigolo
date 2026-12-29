// node prove/sci-spalla.mjs. PRIMA=1 misura la revisione precedente senza imporre le soglie.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import { carica, cuci } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { costruisciRastrelliera } from '../src/rastrelliera-vicina.js'
import { Persone } from '../src/persone.js'
import { dalTetto } from '../src/follie.js'

const primaVersione = !!process.env.PRIMA
const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await carica()
} finally { globalThis.fetch = rete }
const sci = costruisciRastrelliera('scio'), assi = sci.attributes.position
sci.computeBoundingBox()
const motore = Object.assign(Object.create(Persone.prototype), {
  Q: { cose: 18, casco: 8 },
  cose: { metti(h, M) { h.m.copy(M) } }
})
const v = () => new T.Vector3(), M = new T.Matrix4(), I = M.clone()
const polso = v(), gomito = v(), spalla = v(), dita = v(), punto = v(), pugno = v()
// Superficie reale fra puntale e talloniera del modello vicino.
const triangoli = [], zona = new T.Box3()
for (let k=0;k<sci.index.count;k+=3) {
  const tre = [0,1,2].map(j=>v().fromBufferAttribute(assi,sci.index.getX(k+j)))
  const box = new T.Box3().setFromPoints(tre)
  if (box.min.z > .10 || box.max.z < -.075) continue
  zona.union(box)
  triangoli.push({ box, t:new T.Triangle(...tre) })
}
function manoVestita(spec,c) {
  const capi=spec.capi.filter(q=>['guanti','mani'].includes(q.n))
  assert.equal(capi.length,1)
  const { position, ossa4, pesi4 } = cuci([{ ...spec, capi, riga:0 }], 0).attributes
  const p = c.posa, mani=[[],[]], ossa=new Map()
  for(let i=0;i<position.count;i++) {
    const origine=v().fromBufferAttribute(position,i), pelle=[]
    for(let j=0;j<4;j++) {
      const w=pesi4.getComponent(i,j), k=ossa4.getComponent(i,j)
      if(!w) continue
      if(!ossa.has(k)) ossa.set(k,new T.Matrix4())
      pelle.push({ w, M:ossa.get(k), r:origine.clone().sub(v().fromArray(p.r,k*3)) })
    }
    mani[+(origine.x<0)].push(pelle)
  }
  const corpo=new T.Matrix4(), Q=new T.Quaternion(), uno=v().setScalar(1)
  const x=v(),tmp=v()
  return (i, inversa) => {
    Q.setFromAxisAngle(tmp.set(0,1,0),p.giro)
    corpo.compose(tmp.set(p.x,p.y,p.z),Q,uno.setScalar(p.scala)).premultiply(inversa)
    uno.setScalar(1)
    for(const [k,M] of ossa) M.compose(tmp.fromArray(p.P,k*3),Q.fromArray(p.R,k*4),uno).premultiply(corpo)
    let d=Infinity, interni=0
    for(const pelle of mani[i]) {
      x.set(0,0,0)
      for(const { w,M,r } of pelle) x.addScaledVector(tmp.copy(r).applyMatrix4(M),w)
      if(Math.abs(x.x)<.034 && Math.abs(x.y+.010)<.005 && Math.abs(x.z)<.074) interni++
      if(d<.0001 || zona.distanceToPoint(x)>d) continue
      for(const { box,t } of triangoli) {
        if(box.distanceToPoint(x)>d) continue
        d=Math.min(d,t.closestPointToPoint(x,tmp).distanceTo(x))
      }
    }
    return {d, interni:interni/mani[i].length}
  }
}
function prepara(seme, metti, pendenza) {
  let d
  const C = { asta() {}, scatola() {}, tondo() {} }
  dalTetto(C, {}, { uno: (...args) => { d = args.at(-1) } }, {
    cima: x => x < 6 ? 0 : 3.2 - Math.abs(x-10.5) * pendenza
  }, 8)
  const spec = vesti('sciatore', seme), c = new Corpo(new Posa(spec.forma, spec.scala), seme)
  const p = {
    spec, corpo: c, dist: 1, m: { st:metti ? 0 : 6, f:1 }, d, seme, t: 4, rif: { stato:'festa' },
    gruppo: { G: { matrixWorld:new T.Matrix4() } },
    cose: [0,1].map(() => ({ lato:'X',tipo:'scio',h:{ v:{}, m:new T.Matrix4() } }))
  }
  Object.assign(c, { x: metti ? 10.15 : 0, z:-2.85, giro:-Math.PI/2, suolo:d.suolo })
  c.y = c.suolo(c.x,c.z)
  c.pianta()
  p.mano=manoVestita(spec,c)
  return p
}
const scarto = (x,y,z) => Math.hypot(Math.max(0, Math.abs(x)-.038),Math.max(0,Math.abs(y+.010)-.010),Math.max(0,Math.abs(z-.014)-.089))
function prova(metti, fps, seme, pendenza) {
  const p=prepara(seme,metti,pendenza), c=p.corpo, dt=1/fps
  const prima=[v(),v()], ultimo=[v(),v()], polsi=[v(),v()]
  let pelle=0, interni=0, tocchi=0
  let contatto=0,stacco=0,angolo=0,vMax=0,vMano=0,vGomito=0,casco=10,fondo=10
  for(let n=-fps;n<=Math.round((metti?2.55:primaVersione?1.55:2.16)*fps);n++){
    if (!n) { p.m.st=metti?3:7; p.m.f=dt*.02 }
    p.t+=dt
    c.fermi=false
    if(!metti&&n<0){p.m.v=0;p.m.f=5.8}
    p.d.recita(p,dt,motore)
    c.quadro(dt,-1)
    motore.posaCose(p,dt)
    if(n < -fps*.35) continue
    for(const i of [0,1]){
      const lato=i?'R':'L', A=p.cose[i].h.m
      for(let j=0;j<assi.count;j++) {
        punto.fromBufferAttribute(assi,j).applyMatrix4(A)
        fondo=Math.min(fondo,punto.y-c.suolo(punto.x,punto.z))
      }
      const centro=punto.setFromMatrixPosition(A)
      assert(A.elements.every(Number.isFinite))
      if(ultimo[i].lengthSq()) vMax=Math.max(vMax,centro.distanceTo(ultimo[i])*fps)
      ultimo[i].copy(centro)
      c.posa.punto(polso,lato+'_Hand')
      c.posa.punto(gomito,lato+'_Forearm')
      c.posa.punto(spalla,lato+'_UpperArm')
      if(prima[i].lengthSq()){
        vGomito=Math.max(vGomito,prima[i].distanceTo(gomito)*fps)
        vMano=Math.max(vMano,polsi[i].distanceTo(polso)*fps)
      }
      prima[i].copy(gomito)
      polsi[i].copy(polso)
      motore.presa(p,lato,M,.029,.052)
      dita.setFromMatrixColumn(M,0)
      const polsoGradi=dita.angleTo(polso.sub(gomito))*180/Math.PI
      I.copy(A).invert()
      pugno.setFromMatrixPosition(M).applyMatrix4(I)
      c.posa.punto(punto,'Head',0,.055,0).applyMatrix4(I)
      casco=Math.min(casco,Math.hypot(punto.x,punto.y))
      // Frazione del tempo di trasferimento, indipendente dalla curva di posa.
      const q=metti ? (p.m.f-.1)/1.90 : 1-(p.m.f-(primaVersione?.04:.40))/(primaVersione?1.51:1.69)
      const piena = n>=0 && q<=.795 && (i || q>=.365)
      const errore=scarto(pugno.x,pugno.y,pugno.z)
      if(piena) {
        const misure=p.mano(i,I)
        pelle=Math.max(pelle,misure.d)
        if(misure.d<.002) tocchi++
        interni=Math.max(interni,misure.interni)
        angolo=Math.max(angolo,polsoGradi)
        stacco=Math.max(stacco,errore)
        contatto++
      }
      if (process.env.DETTAGLIO && n%Math.max(1,Math.round(fps/10))===0 && n>=0) console.log(n*dt,i,'bersaglio',pugno.toArray().map(q=>Math.round(q*1000)),Math.round(polsoGradi),'°', Math.round(errore*1000),'mm','sci',Object.values(c.locale({},...ultimo[i].toArray())).map(v=>Math.round(v*1000)).join(' '),'spalla',Object.values(c.locale({},...spalla.toArray())).map(v=>Math.round(v*1000)).join(' '))
    }
  }
  return {contatto,tocchi,pelle,interni,stacco,angolo,vMax,vMano,vGomito,casco,fondo}
}
for(const seme of [91,7,51])for(const metti of [true,false])for(const fps of process.env.DETTAGLIO?[60]:[20,30,60]){
  const o = prova(metti,fps,seme,.18)
  console.log(seme,metti?'calza':'toglie',fps,o)
  if(primaVersione) continue
  assert(o.contatto>1.9*fps)
  assert.equal(o.tocchi,o.contatto,'Presa aperta per più di 2 mm')
  assert(o.interni<.020,'Troppe falangi dentro la sezione centrale')
  assert(o.stacco<.026 && o.angolo<65,'Controllare orientamento del polso')
  assert(o.vMax<2.5 && o.vMano<4.2 && o.vGomito<4.5,'Scatto nel trasferimento')
  assert(o.casco>.140,'Asse dello sci troppo vicino al capo')
  assert(o.fondo>-.003,'Uno sci attraversa il suolo')
}
