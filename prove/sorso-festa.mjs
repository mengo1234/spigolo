// Bordo e fondo sulle geometrie vere, trasformate dalla presa usata in partita.
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { Matrix4, Vector3, Triangle, Box3 } from 'three'
import { carica, cuci, datiOssa as D } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { Persone } from '../src/persone.js'
import { FORME } from '../src/persone-cose.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await carica()
} finally { globalThis.fetch = rete }

const M = new Matrix4(), palmo = new Matrix4(), bocca = new Vector3(), mano = new Vector3(), gomito = new Vector3(), asse = new Vector3()
const scena = Object.assign(Object.create(Persone.prototype), {
  riparo: { pensa: () => false, gesto() {} },
  Q: { cose: 14, casco: 8, ogni:[0] },
  cose: { metti(_, m) { M.copy(m) } },
  schizzi: { butta() {} }
})
const tipi = ['boccale', 'vino', 'bombardino', 'grappino']
const corpi = ['sciatrice','montanaro','nonno','piumino']
function cliente(j, i, tipo) {
  const seme = 71*j + 3 + i, giro = 1.71 * j + .33 * i
  const spec = vesti(corpi[j], seme)
  const c = new Corpo(new Posa(spec.forma, spec.scala), seme)
  Object.assign(c, { x: 5.3, z: -5.8, giro })
  c.pianta()
  const d = .60
  const centro = { x: c.x + d * Math.sin(giro), y: 1.25, z: c.z + d * Math.cos(giro) }
  const m = { bicchiere:i, b:0, centro }
  const lato = i ? 'R' : 'L'
  const p = {
    spec, corpo: c, d: { fa: i ? 'beve' : 'parla' }, dist: 1, m, gruppo: { G: { matrixWorld: new Matrix4() } }, rif: { stato: 'festa' },
    cose: [{ lato, tipo, h: { v: {} } }], pieno: .41 + .49 * i
  }
  Object.assign(p,{ seme,riga:0,resto:0,davanti:true,liv:0,prima:0,mix:1,maglie:[],saluta:0,riposoSaluto:0 })
  p.gruppo.eroe=new Vector3(30,0,12)
  return { c, p, m, lato }
}
function avanza(p,t,dt,nuovo) {
  scena.t=t
  p.t=t-dt
  p.d.giro=p.corpo.giro
  if (nuovo) return scena.muovi(p,dt,t*2,false,false)
  p.t=t
  p.m.b=t*2
  scena.vive(p,dt)
  p.corpo.quadro(dt,0)
  scena.posaCose(p,dt)
}
// Distanza del guanto dalla maniglia o dal vetro. I vertici sono cuciti
// sullo scheletro vero e portati nel sistema locale del bicchiere.
function stretta(p,oggetto,mano) {
  const capi=p.spec.capi.filter(q=>q.n==='mani' || q.n==='guanti')
  assert.equal(capi.length,1)
  const { position, ossa4, pesi4 } = cuci([{...p.spec,capi,riga:0}],0).attributes
  const triangoli=[], indice=oggetto.index, punti=oggetto.attributes.position
  for(let n=0;n<indice.count;n+=3){
    const t=[0,1,2].map(j=>new Vector3().fromBufferAttribute(punti,indice.getX(n+j)))
    triangoli.push({ t:new Triangle(...t), b:new Box3().setFromPoints(t) })
  }
  const base=new Vector3(), tmp=base.clone(), x=base.clone(), I=M.clone().invert()
  const riga=j=>base.x*D[j]+base.y*D[j+1]+base.z*D[j+2]+D[j+3]
  let d=Infinity, vicini=0, tot=0
  for(let n=0;n<position.count;n++) {
    base.fromBufferAttribute(position,n)
    if(+(base.x<0)!==mano)continue
    x.setScalar(0)
    for(let b=0;b<4;b++){
      const w=pesi4.getComponent(n,b)
      if(!w)continue
      const k=12*ossa4.getComponent(n,b)
      x.addScaledVector(tmp.set(riga(k),riga(k+4),riga(k+8)),w)
    }
    x.applyMatrix4(I)
    let e=Infinity
    for(const {t,b} of triangoli) {
      if(b.distanceToPoint(x)>Math.max(.004,Math.min(e,d)))continue
      e=Math.min(e,t.closestPointToPoint(x,tmp).distanceTo(x))
    }
    d=Math.min(e,d)
    if(e<.004)vicini++
    tot++
  }
  return {d, vicini:vicini/tot}
}
const centro = new Vector3(), ultimo = new Vector3(), punto = new Vector3()
for (const nuovo of [false,true]) for (const fps of [20,30,60]) {
  const dt = 1 / fps
  let presa=0, intorno=1, vmax = 0, errore = 0, mentreBeve = 0, polso = 0, consumato = Infinity
  for (const [j, tipo] of tipi.entries()) for (const i of [1,0]) {
    const { c, p, lato } = cliente(j, i, tipo)

    const forme = FORME[tipo](), g = forme[0][0]
    const cannuccia = tipo === 'bombardino' ? forme[4][0].attributes.position.array : null
    g.computeBoundingBox()
    const bordo = g.boundingBox.max.y, a = g.attributes.position.array
    let contatto = Infinity
    for (let frame = -fps; frame < fps * 19; frame++) {
      const t = 20 + frame * dt, prima = p.pieno
      avanza(p,t,dt,nuovo)
      if (!frame) {
        const {d,vicini}=stretta(p,forme[+(tipo==='boccale'||tipo==='bombardino')][0],i)
        presa=Math.max(presa,d)
        intorno=Math.min(intorno,vicini)
        if(process.env.DETTAGLIO)console.log('mano',tipo,i,d,vicini)
      }
      if (frame < 0) continue
      assert(c.posa.P.every(Number.isFinite) && c.posa.R.every(Number.isFinite))
      c.posa.punto(bocca,'Labbro')
      let dist = Infinity
      for (let n = 0; n < a.length; n += 3) {
        punto.fromArray(a,n).applyMatrix4(M)
        if (Math.abs(a[n+1] - bordo) < .0001) dist = Math.min(dist, punto.distanceTo(bocca))
      }
      if (cannuccia) {
        dist = Infinity
        for (let n = 0; n < cannuccia.length; n += 3) if (cannuccia[n+1] > .11)
          dist = Math.min(dist, punto.fromArray(cannuccia,n).applyMatrix4(M).distanceTo(bocca))
      }
      contatto = Math.min(contatto,dist)
      if (p.pieno < prima) mentreBeve = Math.max(mentreBeve,dist)
      c.posa.punto(mano,lato+'_Hand')
      c.posa.punto(gomito,lato+'_Forearm')
      polso = Math.max(polso, mano.sub(gomito).angleTo(asse.setFromMatrixColumn(scena.presa(p,lato,palmo,0),0))*180/Math.PI)
      centro.setFromMatrixPosition(M)
      if (frame) vmax = Math.max(vmax, centro.distanceTo(ultimo)*fps)
      ultimo.copy(centro)
    }
    if (process.env.DETTAGLIO) console.log(nuovo,tipo,i,{contatto,mentreBeve,vmax,polso})
    errore = Math.max(errore,contatto)
    consumato = Math.min(consumato,.41+.49*i-p.pieno)
  }
  if (nuovo) {
    assert(presa<.0017 && intorno>.005,'Mano lontana dal manico o dal vetro')
    assert(errore<.002 && mentreBeve<.010,'Le labbra non raggiungono il bordo o la cannuccia')
    assert(consumato>.05,'Il liquido non scende durante il sorso')
    assert(polso<70 && vmax<.8,'Rotazione o scatto del polso')
  }
  console.log(nuovo ? 'Presa con ansa' : 'Presa iniziale',fps,'Hz', {errore, mentreBeve, polso, vmax, consumato,presa,intorno})
}
const tipiBrindisi=['sciatore','sciatrice','montanaro','piumino']
for(const nuovo of [false,true]) for(const fps of [20,30,60]) {
  const amici=tipiBrindisi.map((tipo,j)=>{
    const a=j*Math.PI/2+.5, seme=71*j+4
    const spec=vesti(tipo,seme)
    const {p}=cliente(j,1,'boccale')
    const c=p.corpo=new Corpo(new Posa(spec.forma,spec.scala),seme)
    Object.assign(c, {x:Math.sin(a)*.6,z:Math.cos(a)*.6,giro:a+Math.PI})
    c.pianta()
    Object.assign(p.m,{punto:{x:0,y:1.42,z:0},centro:{x:0,y:1.5,z:0}})
    p.d.fa='brinda'
    return {p,c,bordo:new Vector3()}
  })
  const bordoReale=FORME.boccale()[0][0].attributes.position
  let min=10,max=-10,mani=0,dist=0
  const dt=1/fps
  for(let n=-fps;n<9.6*fps;n++){
    const t=n*dt, f=(1+t/9.6)%1
    for(const {p,c,bordo} of amici) {
      const m=p.m, prima=p.pieno
      m.b=t*2; m.fase=f
      avanza(p,t,dt,nuovo)
      c.posa.punto(bocca,'Labbro')
      if(prima>p.pieno) {
        let errore=1
        for(let i=0;i<bordoReale.count;i++){
          if(bordoReale.getY(i)<.0779)continue
          punto.fromBufferAttribute(bordoReale,i).applyMatrix4(M)
          errore=Math.min(errore,punto.distanceTo(bocca))
        }
        dist=Math.max(dist,errore)
      }
      bordo.set(0,.078,0).applyMatrix4(M)
      c.posa.punto(mano,'R_Hand')
      c.posa.punto(gomito,'R_Forearm')
      mani=Math.max(mani,mano.sub(gomito).angleTo(asse.setFromMatrixColumn(scena.presa(p,'R',palmo,0),0))*180/Math.PI)
    }
    for (let j=0;j<4;j++) {
      const a=amici[j],b=amici[(j+1)%4]
      const e=a.bordo.distanceTo(b.bordo)-.041*(a.c.k+b.c.k)
      min=Math.min(min,e)
      if (f>=.135 && f<.15) max=Math.max(max,e)
    }
  }
  if (nuovo) {
    assert(min>-.002 && max<.002,'I quattro boccali devono sfiorarsi a .135')
    assert(dist>0 && dist<.010,'Il gruppo non beve o il boccale è lontano dal viso')
    assert(mani<55,'Polso troppo piegato nel brindisi')
  }
  console.log('brindisi',nuovo,fps,{min,max,mani,dist})
}
