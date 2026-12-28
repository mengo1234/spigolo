// node prove/ronda59.mjs · la posa che si vede prima che inizi la caccia.
import assert from 'node:assert/strict'
import { Group, LOD, Mesh, Vector3 } from 'three'
import { Pattuglia } from '../src/pattuglia.js'
import { Caccia, LIVELLI } from '../src/inseguimento.js'
import { Carabinieri } from '../src/carabinieri.js'
import { AltriSciatori } from '../src/gente-pista.js'
import { CorpiPista, QUALITA_PISTA } from '../src/corpi-pista.js'
import { P, SERVIZIO, mosseServizio } from '../src/figure-azione.js'
import { puntiDi } from '../src/corpo-vero.js'
import { officina as O, sarto, FERMO } from '../src/folla.js'
import { sciatore } from './figurante-pista.mjs'

const sci = puntiDi(sarto.mosse(false, false)), ferma = puntiDi(sarto.mosse(false, true))
const servizio = puntiDi(mosseServizio())
const forma = O.conMosse({ ...O.CORPI[0], zaino: false }, mosseServizio(), 2)
const d = { x: 8, z: 32, v: 9, rotta: Math.PI }
const T = { altezza: (x, z) => .08*x - .12*z, urto: () => null, coperto: () => 0 }
// Valuta le solette e non le caviglie. In corpo-vero i loro riferimenti locali differiscono.
const puntiCorpo = [0, 9, 12, 15, 18, 21, 24, 45, 48]
function punti(mosse, w) {
  const x = mosse[0].slice()
  for (let i=0; i<w.length; i++) if (w[i]) {
    const p = mosse[i+1]
    for (let j=0; j<x.length; j++) x[j] += (p[j] - mosse[0][j]) * w[i]
  }
  return x
}
const scarto = (a,b) => Math.max(...puntiCorpo.map(i => new Vector3().fromArray(a,i).distanceTo(new Vector3().fromArray(b,i))))
const maglie = (corpo, N) => {
  const lod = new LOD()
  corpo.add(lod)
  return [0,1,2].map((k) => {
    const m = new Mesh()
    m.morphTargetInfluences = new Float32Array(N-1)
    lod.addLevel(m, k*14)
    return m
  })
}
function banco(mossa, vicino, taglia) {
  const fermo = mossa === 'bordo'
  const { n: a, o, vai } = sciatore(29,2)
  const corpi = Object.assign(Object.create(CorpiPista.prototype), { giro: 0, Q: QUALITA_PISTA.ultra, pronti: new Map(), usati: 0 })
  const g = new Group(), corpo = new Group()
  const G = Object.assign(Object.create(AltriSciatori.prototype), {
    lista:[a], corpi, altezza:T.altezza, fermiPronti: true, soste:{}
  })
  Object.assign(a, { g, corpo, maglie: maglie(corpo, (fermo ? ferma : sci).length),
    taglia, stoffa: O.CORPI[taglia], vivo:true, ruolo:'pattuglia', rango:0, vc: fermo ? 0 : 11,
    stato:fermo?'fermo':'scia', forma:fermo?'ferma':'scia', va:!vicino, gesto:mossa==='alt' ? {nome:'alt',t:.65,dura:1.6} : null
  })
  g.add(corpo)
  o.C = a.stoffa
  G.posa(a,0,0,.2)
  if (fermo) {
    const w=a.maglie[0].morphTargetInfluences
    w[FERMO.sinistra-1]=.78; w[FERMO.appoggiato-1]=.22
    G.pesi(a,w)
  } else {
    a.curva = mossa==='destra' ? 1 : mossa==='sinistra' ? -1 : .16
    G.muovi(a,mossa==='alt' ? .16 : 0,0,0,0,mossa==='alt' ? (vicino ? {} : {protesta:.7}) : {condD:Math.max(a.curva,0),condS:Math.max(-a.curva,0)})
  }
  if (vicino) {
    a.corpoVero=o; corpo.add(o.g)
    corpi.pronti.set(a,o); corpi.usati++
    for(let i=0; i<40; i++) vai(1/60)
    G.posa(a,0,0,.2)
  } else a.yaw += .27 // la decisione futura è già nota, la maglia sta finendo di girare
  // Primo posto libero dopo un altro inseguimento, con colori e forma differenti.
  const agente = { i:1, taglia:1, g:new Group(), corpo:new Group(), arma:new Group(), fiamma:new Group(), w:new Float32Array(SERVIZIO) }
  agente.arma.userData.pronto = Promise.resolve()
  agente.maglie=maglie(agente.corpo,SERVIZIO); agente.g.add(agente.corpo)
  const caccia = new Caccia(T,()=>.5)
  Object.assign(caccia,{stelle:1,stato:'insegue'})
  const F=Object.assign(Object.create(Carabinieri.prototype),{
    gente:G, caccia, az:{sangue:{pulisci() {}}}, M:{scena:new Group()}, T,
    pronti:true, figure:[agente], veri:{lascia() {}}, forme:new Map()
  })
  F.M.scena.add(g,agente.g)
  for(const k of [0,1,2]) for(const i of [0,1]) F.forme.set('c'+i+':'+k,forma)
  const ronda=Object.assign(Object.create(Pattuglia.prototype), { G, forza:F, t:0 })
  const vedi=() => {
    const w=a.maglie[0].morphTargetInfluences
    if(a.corpoVero?.mix>.25) return o.fatta.slice()
    if(a.vivo || a.corpo.parent === agente.g) return punti(fermo ? ferma : sci, w)
    return punti(servizio,agente.maglie[0].morphTargetInfluences)
  }
  const inizio=vedi()
  ronda.parte(d,[a],caccia)
  assert.equal(caccia.unita.length,1); assert.equal(caccia.eventi.length,1)
  assert(!a.vivo && !a.g.visible)
  return {F,G,a,agente,caccia,u:caccia.unita[0],vedi,inizio}
}

const prove = { '12 Hz':[1/12], '60 Hz':[1/60], misti:[1/30,1/12,1/60,1/45,1/24] }
const limiti = { '12 Hz':[.105,.285,.145], '60 Hz':[.012,.075,.035], misti:[.026,.19,.04] }
for(const [nome, passi] of Object.entries(prove)) {
  const massimo = { prima:0, dopo:0, picco:0, uscita:0 }
  for(const mossa of ['destra','sinistra','bordo','alt']) for(const vicino of [false,true]) for(const taglia of [4,0]) {
    const {F,G,a,agente,caccia,u,vedi,inizio} = banco(mossa,vicino,taglia)
    assert(Math.abs(u.yaw-.2)<1e-6)
    if(mossa==='destra') assert(u.curva<-.8)
    if(mossa==='sinistra') assert(u.curva>.8)
    if(mossa==='bordo') assert.equal(u.curva,0)
    let prec=inizio,t=0
    for(let i=0;t<.75;i++) {
      const dt=passi[i%passi.length]
      const prestata=a.corpo.parent===agente.g
      caccia.muovi(u,dt,d,LIVELLI[1])
      F.veste(u,dt,d)
      t+=dt
      assert(agente.g.visible)
      assert.equal(agente.g.position.z,u.z)
      assert.notEqual(a.corpo.parent===agente.g,agente.maglie[0].parent.visible)
      assert(agente.maglie.every(q=>q.material===a.maglie[0].material))
      for(const q of [a,agente]) for(const m of q.maglie) assert.deepEqual(m.morphTargetInfluences,q.maglie[0].morphTargetInfluences)
      const p=vedi(), delta=scarto(prec,p)
      if(!i) {
        assert(u.ronda.prestata && !u.ronda.finita)
        if(vicino) assert(a.corpoVero?.mix>0)
        assert.equal(agente.taglia,0)
        assert.equal(agente.maglie[0].geometry,forma)
        // Controllo appaiato. Stesso passo fisico, stessa unità senza i
        // dati della ronda, curva e pesi inizializzati da una nascita normale.
        const prima=banco(mossa,vicino,taglia)
        delete prima.u.ronda
        prima.u.curva=0; prima.u.yaw=prima.a.yaw
        prima.caccia.muovi(prima.u,dt,d,LIVELLI[1])
        prima.F.veste(prima.u,dt,d)
        massimo.prima=Math.max(massimo.prima,scarto(inizio,prima.vedi()))
        prima.F.lascia(prima.u)
        massimo.dopo=Math.max(massimo.dopo,delta)
      }
      massimo.picco=Math.max(massimo.picco,delta)
      if(prestata && a.corpo.parent===a.g) massimo.uscita=Math.max(massimo.uscita,delta)
      prec=p
    }
    assert.equal(a.corpo.parent,a.g)
    assert.equal(G.corpi.usati,0)
    F.lascia(u)
    assert(!agente.g.visible && !agente.preso)
    const successivo={x:1,z:0,v:1,yaw:0}
    assert(F.figura(successivo)===agente && agente.taglia===1 && agente.maglie[0].material===agente.civile)
  }
  const [iniziale,passo,cambio] = limiti[nome]
  assert(massimo.dopo < iniziale && massimo.dopo < massimo.prima*.2, nome+' entrata')
  assert(massimo.picco < passo && massimo.uscita < cambio, nome+' sequenza')
  console.log(nome,Object.fromEntries(Object.entries(massimo).map(([k,v])=>[k,Math.round(v*1000)])))
}

// Uscite anticipate. L'ordine di arresto, la mira e l'azzeramento non
// aspettano il raccordo. Anche due aggiornamenti fermi restituiscono le ossa.
for(const modo of ['arresto','mira','azzera','colpo']) {
  const {F,G,a,agente,u}=banco('alt',true,4)
  F.veste(u,0,d); F.veste(u,0,d)
  assert.equal(G.corpi.usati,1)
  assert(a.corpo.parent === agente.g)
  if(modo==='mira') u.mira=1
  if(modo==='arresto') F.arresto={agente:u}
  if(modo==='colpo') {
    F.az.panico={ colpito:()=>true }
    assert(F.colpito(u,{},{}))
    assert(u.terra && !a.corpoVero && a.corpo.parent === a.g)
  } else if(modo!=='azzera') {
    F.veste(u,1/60,d)
    assert.equal(agente.arma.visible,modo==='mira')
    assert(agente.maglie[0].parent.visible)
    assert(a.corpo.parent === a.g)
  }
  F.lascia(u)
  assert.equal(G.corpi.usati,0)
  assert(!a.g.visible && !agente.g.visible && a.corpo.parent===a.g && !a.corpoVero)
  assert(agente.maglie.every(q=>q.material===agente.civile))
}
