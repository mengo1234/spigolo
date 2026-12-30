// node prove/cambio-presa.mjs — il passaggio nei due sensi in mezzo a un gesto.
import assert from 'node:assert/strict'
import { Group, Vector3, Quaternion } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { CorpiPista, QUALITA_PISTA } from '../src/corpi-pista.js'
import { sarto } from '../src/folla.js'
import { INDICE } from '../src/persone-corpo.js'
import { gestoLontano } from '../src/cambio-presa.js'

const V = () => new Vector3(), gradi = 180/Math.PI
const mosse = sarto.mosse(false,false).map(f=>sarto.giunti(f))

// I polsi e i gomiti del modello di folla sono la combinazione lineare
// dei punti delle pose, con gli stessi pesi inviati alle tre maglie.
function lontano(pesi, i, nome) {
  const base = mosse[0][nome][i], p = base.clone()
  for (let j=0;j<pesi.length;j++) if (pesi[j]) {
    p.addScaledVector(mosse[j+1][nome][i].clone().sub(base),pesi[j])
  }
  return p
}

function misura(i, nome, fps, livello, ritorna) {
  const {n,o} = sciatore(i,2,false,i%2 ? 'sciatrice' : 'sciatore')
  const Q=QUALITA_PISTA[livello], C=Object.assign(Object.create(CorpiPista.prototype),{ persone:()=>null,
    Q,giro:0,usati:0,pronti:new Map([[n,o]])
  })
  const {P}=o, dx=1/fps, pesi=n.maglie[0].morphTargetInfluences
  n.corpo=new Group()
  n.maglie[0].parent.visible=true
  n.vc = nome==='spinta'?3.2:9
  if (nome==='saluta') n.gesto={nome,t:.4,dura:3}
  const a=o.aste
  a.visible=false
  o.ferri=[a]
  let doppi=0,stacco=0,scarto=0,gomito=0,rotazione=0,braccio=0,indice=0,asse=0
  let cambio=0,passo=0,coincidenza=0,scartoGomito=0
  const prima=[null,null]
  for(let f=-2; f<1.6*fps; f++) {
    const t=f*dx, esce=t>.61 && (!ritorna || t>.98 || t<.8)
    const dist=f<0 || esce ? Q.entra+6 : Q.entra-1
    n.g.position.z+=n.vc*dx
    if(n.gesto)n.gesto.t+=dx
    pesi.fill(0)
    const altri={}
    gestoLontano(n,dist,Q.entra,t+i,altri)
    pesi[9]=altri.protesta??0
    pesi[10]=altri.protestaB??0
    if(nome==='spinta') {
      n.spinta=1
      const g=Math.sin((t+i)*7)
      pesi[14]=Math.max(0,.5*g)
      pesi[15]=Math.max(0,-.5*g)
    }
    if(nome==='curva') pesi[0]=.63
    C.giro++
    C.veste(n,o.C,dist,dx)
    const sagoma=n.maglie[0].parent.visible, vero=!!n.corpoVero
    if(sagoma&&vero&&a.visible) doppi++
    for(let i=0;i<2;i++) {
      const l=i?'R_':'L_', punto=b=>P.punto(V(),INDICE[l+b])
      const mano=punto('Hand'), e=punto('Forearm')
      const q=bone=>new Quaternion().fromArray(P.R,INDICE[l+bone]*4).normalize()
      const m=lontano(pesi,i,'mani'), g=lontano(pesi,i,'gomiti')
      const visibile=sagoma?m:mano, gom=sagoma?g:e
      const r=q('Hand'), s=q('UpperArm'), dito=q('Finger1')
      const asta=V().setFromMatrixPosition(a.m[i])
      const p=prima[i]
      if(p) {
        const d=visibile.distanceTo(p.visibile)
        stacco=Math.max(stacco,d*fps)
        gomito=Math.max(gomito,gom.distanceTo(p.gom)*fps)
        if(sagoma!==p.sagoma) {
          cambio++
          scarto=Math.max(scarto,d)
          coincidenza=Math.max(coincidenza,m.distanceTo(mano))
          scartoGomito=Math.max(scartoGomito,g.distanceTo(e))
        }
        if(!sagoma && !p.sagoma) {
          rotazione=Math.max(rotazione,p.r.angleTo(r)*fps/60*gradi)
          braccio=Math.max(braccio,p.s.angleTo(s)*fps/60*gradi)
          indice=Math.max(indice,p.dito.angleTo(dito)*fps/60*gradi)
          asse=Math.max(asse,p.asta.distanceTo(asta)*fps)
        }
      }
      prima[i]={visibile,gom,r,s,dito,sagoma,asta}
    }
    if(vero&&o.mix===1)passo++
  }
  assert(!n.corpoVero&&C.usati===0&&passo>0)
  return [doppi,cambio,scarto*1000,stacco,gomito,rotazione,braccio,indice,asse,coincidenza*1000,scartoGomito*1000]
}
// Colonne. Doppioni, numero di passaggi (una misura per braccio),
// spostamento visibile in mm al cambio, velocità del polso e del gomito,
// rotazione del palmo, dell'omero e dell'indice in gradi a 60 Hz, velocità
// dell'asta, differenza istantanea tra polsi e tra gomiti in mm.
for(const [i,nome,fps,q,r] of [
  [4,'saluta',60,'ultra',false],[21,'saluta',30,'alta',true],[13,'saluta',90,'media',false],
  [5,'spinta',60,'leggera',true],[14,'spinta',90,'alta',false],[23,'spinta',30,'media',false],
  [4,'curva',60,'ultra',false],[21,'curva',30,'leggera',true]
]) {
  const misure=misura(i,nome,fps,q,r)
  console.log(i,nome,fps,misure.map(x=>x.toFixed(2)).join(' '))
  const [doppi,cambi,salto,vMano,vGomito,mano,spalla,dito,vAsta,scarto,offset] = misure
  assert.equal(doppi,0,'aste sovrapposte')
  assert.equal(cambi,4,'un passaggio visibile in entrata e uno in uscita per ogni braccio')
  assert(salto < (nome==='spinta'?60:8) && scarto < .1, 'scatto del polso al cambio')
  assert(vMano<4 && vGomito<8 && vAsta<4.2, 'velocità eccessiva nel raccordo')
  assert(mano<15 && spalla<19 && dito<15, 'rotazione improvvisa')
  assert(offset<(nome==='saluta'?101:47), 'gomito tra le due sagome')
}

// Lo scambio fra guanti vicini e medi durante il gesto non sposta alcun
// osso. L'isteresi di Ultra deve effettivamente commutare entrambe le maglie.
for (const tipo of ['saluta','spinta']) {
  const campo=sciatore(14,2), fisso=sciatore(14,2)
  const livelli=new Set()
  for(let f=0;f<120;f++) {
    for(const attore of [campo,fisso]) {
      const {n}=attore
      if (tipo==='saluta') {
        n.vc=9
        n.gesto={nome:tipo,t:f/60,dura:2}
      } else {
        n.spinta=1
        n.vc=3.2
      }
      attore.vai(1/60,attore===campo && f%18<9?16:3)
    }
    livelli.add(campo.o.L)
    assert.deepEqual(campo.o.P.P,fisso.o.P.P)
    assert.deepEqual(campo.o.P.R,fisso.o.P.R)
    assert.deepEqual(campo.o.aste.m,fisso.o.aste.m)
  }
  assert.equal(livelli.size,2)
}
console.log('Vicino e medio, 240 pose e aste identiche')

// La sagoma lontana è più bassa delle sue pose (misure-sagome.js): quando entra la figura media il casco dev'essere alla stessa quota, coi piedi fermi, o nella dissolvenza si vedono due teste.
{
  const v = V(), base = mosse[0].testa.y; let peggio = 0, piedi = 0
  for (const i of [4,8,13,21]) for (const c of [0,.5,.9]) {
    const { n, o, vai } = sciatore(i,2,false,i % 2 ? 'sciatrice' : 'sciatore'), terra = []
    n.vc = 9; n.curva = c; n.maglie[0].morphTargetInfluences[0] = c
    const y = base+(mosse[1].testa.y-base)*c, testa = y+(1.5*o.P.scala-base)*(y-.38)/(base-.38)
    for (const misura of [null,{ testa }]) { n.misura = misura; o.mix = 0; vai(1e-6,30); for (const b of ['L_Foot','R_Foot']) { o.P.punto(v,INDICE[b],0,0,0); terra.push(v.y) } }
    o.P.punto(v,INDICE.Head,0,.09,0); peggio = Math.max(peggio,Math.abs(v.y-testa)); piedi = Math.max(piedi,Math.abs(terra[0]-terra[2]),Math.abs(terra[1]-terra[3]))
  }
  console.log(`Casco fra sagoma lontana e media: ${(peggio*1000).toFixed(0)} mm, piedi ${(piedi*1000).toFixed(0)} mm`)
  assert.ok(peggio < .03 && piedi < .01)
}
