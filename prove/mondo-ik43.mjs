// Node 24, dalla radice con i due commit disponibili. Nessun renderer o file generato.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'

const git = (...args) => execFileSync('git', args, {encoding:'utf8'}).trimEnd()
// Ripresa 52406851604, dopo-turchese-corpo.json, viste 4..139.
// Quota neve in micrometri rispetto a 300 m (mira meno .85 e sollevamento .03).
// Serve a pesoPista che risponde anche alle accelerazioni verticali.
const quote = [
  1663700,1657062,1650260,1643418,1636520,1629550,1624764,1620752,1616617,1612341,1607542,1600582,
  1593470,1583927,1573902,1563642,1553131,1542288,1531075,1519573,1507771,1495511,1482030,1471677,
  1461936,1450878,1439509,1427828,1415839,1403161,1390161,1376868,1363292,1349441,1335636,1324257,
  1312612,1300732,1288630,1276322,1263035,1245791,1228399,1210875,1193234,1176726,1161410,1142355,
  1123275,1106623,1089907,1073102,1056200,1037571,1018899,1004353,989928,975504,961081,945466,
  929496,913518,897525,881658,867975,854121,840101,825934,811628,797195,783010,769201,
  751337,733787,716156,698457,680699,662896,644078,623907,603719,583502,563305,543142,
  523024,507047,492045,477125,462204,446559,431035,416101,403489,391035,378753,366654,
  354749,338582,320833,301693,282551,263404,244245,225071,205682,185914,165948,145951,
  125921,105858,85762,66983,51081,35764,21341,6898,-7561,-22031,-38118,-54559,
  -70993,-87414,-102044,-115944,-132027,-151106,-170144,-189126,-208041,-226379,-242805,-259644,
  -275364,-290930,-306355,-321649
]
const radice = new URL('../', import.meta.url).href
const V = () => new Vector3()
const mm = x => Math.round(x*10000)/10
const xy = v => Math.hypot(v.x,v.y)
const gradi = v => Math.round(Math.atan2(Math.abs(v.y),Math.abs(v.x))*1800/Math.PI)/10
const espone = {
  'src/persone-corpo.js': 'B, VICINI',
  'src/corpi-pista.js': 'abito, cavallo',
}

// Moduli distinti per revisione. I sorgenti differenti vengono letti dagli
// oggetti Git, quelli comuni e le risorse binarie dalla copia verificata.
async function misura(ref) {
  assert.equal(git('diff','--name-only',ref,'--','public/gente','prove/figurante-pista.mjs'), '')
  const diversi = new Set(git('diff','--name-only',ref,'--','src').split('\n'))
  const hook = registerHooks({
    resolve(id, ctx, next) {
      const m = next(id,ctx)
      if (m.url.endsWith('/src/luce.js')) return m
      if (m.url.startsWith(radice+'src/') || m.url.endsWith('/prove/figurante-pista.mjs'))
        m.url += '?ik='+ref
      return m
    },
    load(url, ctx, next) {
      if (!url.endsWith('?ik='+ref)) return next(url,ctx)
      const nome = url.slice(radice.length).split('?')[0]
      let source = diversi.has(nome) ? git('show',ref+':'+nome) : next(url,ctx).source.toString()
      if (espone[nome]) source += '\nexport { '+espone[nome]+' }'
      return {format:'module',source,shortCircuit:true}
    },
  })
  const { sciatore } = await import('./figurante-pista.mjs')
  const { AltriSciatori } = await import('../src/gente-pista.js')
  const { abito,cavallo } = await import('../src/corpi-pista.js')
  const { officina, panniPista, vestito } = await import('../src/folla.js')
  const { cuciCapo } = await import('../src/sartoria.js')
  const { caricaPezze,foderaGente } = await import('../src/tute-dettagli.js')
  const { B,VICINI,caricaCorpi,cuci,datiOssa,INDICE } = await import('../src/persone-corpo.js')
  hook.deregister()
  const {n,o,vai} = sciatore(43,2,false,'sciatrice')
  Object.assign(n,{taglia:2,vc:9,v:9,giu:0,spinta:0,stoffa:officina.CORPI[2]})
  n.maglie = Array.from({length:3},()=>({parent:{},morphTargetInfluences:Array(32).fill(0)}))
  o.C = n.stoffa
  const panni = panniPista(n.i,n.taglia)
  assert.deepEqual(panni,vestito(217))
  const spec = abito(n,panni,o.C)
  o.spec = spec
  o.P = new o.P.constructor(spec.forma,spec.scala)
  const d = await caricaCorpi()
  const cucitura = cuciCapo(B,d.pezzi.calzoni,'calzoni',d.scala)
  let r
  do { r = cucitura.next() } while (!r.done)
  const rete = globalThis.fetch
  try {
    globalThis.fetch = async f => new Response(await readFile('public'+f))
    const pezze = await caricaPezze('/gente/')
    assert.equal(r.value.n,pezze.calzoni.base)
    VICINI.calzoni = foderaGente(r.value,pezze.calzoni)
  } finally { globalThis.fetch = rete }
  // Il capo superiore concorre alla forma del bacino anche se non lo triangoliamo.
  const capi = spec.capi.map(c=>c.n==='calzoni' ? c : {...c,da:1})
  const g = cuci([{...spec,capi,riga:0}],0)
  cavallo(g)
  const {position,ossa4,pesi4} = g.attributes
  assert.equal(position.count,VICINI.calzoni.n)
  const ossa = new Set(ossa4.array.slice(0,r.value.n*4))
  const tela = Array.from({length:r.value.n},(_,i)=>V().fromBufferAttribute(position,i))
  const pose = [], P = o.P, scala = P.scala
  const gambe = ['L','R'].map(l=>['Thigh','Calf','Foot'].map(k=>INDICE[l+'_'+k]))
  // Intercetta gli argomenti effettivi della catena senza cambiarne il risultato.
  const richieste = [], due = P.due
  P.due = function(a,b,c,x,y,z,px,py,pz,...resto) {
    const i = gambe.findIndex(ids=>ids[0]===a)
    if (i>=0) richieste[i] = {fine:V().set(x,y,z), guida:V().set(px,py,pz)}
    return due.call(this,a,b,c,x,y,z,px,py,pz,...resto)
  }
  for (let f=0; f<=135; f++) {
    n.y = 300 + quote[f]/1e6
    n.s = 200 + 9*f/60
    n.curva = -.7*Math.sin(f*Math.PI/90)
    AltriSciatori.prototype.muovi(n,n.curva,0,0,.55)
    for (let k=0;k<(f ? 1 : 30);k++) vai(1/60,4)
    if (![45,90,135].includes(f)) continue
    const D = datiOssa.slice(0,12*64)
    for (const j of gambe.flat()) {
      const articolazione = V().fromArray(P.P,j*3).multiplyScalar(scala)
      assert.ok(applica(D,j,V().fromArray(P.r,j*3)).distanceTo(articolazione)<.00001)
    }
    const arti = gambe.map((ids,i)=>{
      const [a,b,c] = ids.map(j=>V().fromArray(P.P,3*j))
      const {fine,guida} = richieste[i]
      const obiettivo = fine.clone().sub(a)
      const femore = b.clone().sub(a), tibia = c.clone().sub(b)
      assert.ok(Math.abs(femore.length()-P.L.coscia)<1e-5)
      assert.ok(Math.abs(tibia.length()-P.L.stinco)<1e-5)
      return {a,b,c,obiettivo,guida,femore,tibia,errore:mm(fine.distanceTo(c)*scala)}
    })
    pose.push({f,D,arti})
  }
  g.dispose()
  return {ref,ossa,tela,indici:r.value.i,ossa4,pesi4,pose,scala}
}
const prima = await misura('158b1255')
const dopo = await misura('defd62a7')

// Riapplica la soluzione geometrica a due segmenti per isolare gli ingressi.
// Usa vettori relativi all'anca, senza spostare la posa nel gioco.
function ricostruisci(arto, obiettivo, guida) {
  const d = obiettivo.length(), asse = obiettivo.clone().normalize()
  const a = arto.femore.length(), b = arto.tibia.length()
  const u = (a*a+d*d-b*b)/(2*d)
  const normale = guida.clone().addScaledVector(asse,-guida.dot(asse)).normalize()
  return asse.multiplyScalar(u).addScaledVector(normale,Math.sqrt(a*a-u*u))
}
function applica(D,id,p) {
  const v = V()
  for (let k=0;k<3;k++) {
    const i = id*12 + k*4
    v.setComponent(k,D[i]*p.x+D[i+1]*p.y+D[i+2]*p.z+D[i+3])
  }
  return v
}
function vesti(forma,pesi,D) {
  return forma.tela.map((p,i)=>{
    const v = V()
    let somma = 0
    for (let j=0;j<4;j++) {
      const w = pesi.pesi4.getComponent(i,j)
      if (!w) continue
      somma += w
      v.addScaledVector(applica(D,pesi.ossa4.getComponent(i,j),p),w)
    }
    assert.ok(Math.abs(somma-1)<.001 && Number.isFinite(v.lengthSq()))
    return v
  })
}
// Proiezione ortografica posteriore locale XY. Fra le ginocchia misura
// il bordo inferiore della tela con sezioni verticali sui triangoli reali.
function bordo(punti,x) {
  const I = prima.indici
  let y = Infinity
  for (let i=0;i<I.length;i++) {
    const a = punti[I[i]], b = punti[I[i%3===2 ? i-2 : i+1]]
    if ((a.x<=x)===(b.x<=x)) continue
    y = Math.min(y,a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x))
  }
  assert.ok(Number.isFinite(y))
  return y
}
function profilo(punti,arti) {
  const centro = (arti[0].b.x+arti[1].b.x)*.5*prima.scala
  // Tratto verso il ginocchio del femore più lungo in proiezione.
  const estremi = arti.map(({b})=>b.x*prima.scala-centro)
  const dx = estremi[xy(arti[0].femore)>xy(arti[1].femore) ? 0 : 1]
  const y = t=>bordo(punti,centro+t*dx)
  return [mm(y(0)),mm(y(.50)),gradi({x:.50*dx,y:y(.50)-y(0)})]
}
assert.equal(prima.scala,dopo.scala)
assert.equal(prima.tela.length,dopo.tela.length)
assert.deepEqual(prima.indici,dopo.indici)
const indice = prima.tela.flatMap((p,i)=>p.y>.54 && p.y<.85 ? [i] : [])
function rms(a,b) {
  return mm(Math.sqrt(indice.reduce((s,i)=>s+a[i].distanceToSquared(b[i]),0)/indice.length))
}
for (const [k,p] of prima.pose.entries()) {
  const q = dopo.pose[k]
  for (const id of new Set([...prima.ossa,...dopo.ossa])) {
    assert.ok(id < 64)
    assert.deepEqual(p.D.slice(id*12,id*12+12),q.D.slice(id*12,id*12+12))
  }
  const gambe = p.arti.map((arto,i)=>{
    const {femore:v,tibia,obiettivo,guida,errore} = arto
    const neutra = prima.pose[1].arti[i]
    assert.deepEqual(arto,q.arti[i])
    assert.ok(ricostruisci(arto,obiettivo,guida).distanceTo(v)<.00001 && errore<.1)
    const progetto = (fine,polo)=>mm(xy(ricostruisci(arto,fine,polo))*prima.scala)
    const lunghezza = u=>mm(u*prima.scala)
    return {lato:i?'R':'L', femore:lunghezza(v.length()), tibia:lunghezza(tibia.length()),
      x:lunghezza(v.x), dislivello:lunghezza(-v.y), profondita:lunghezza(v.z),
      angolo:gradi(v), proiezione:lunghezza(xy(v)), gambaXY:lunghezza(xy(v)+xy(tibia)),
      obiettivoMm:obiettivo.toArray().map(lunghezza),
      caviglia090:progetto(neutra.obiettivo,guida), guida090:progetto(obiettivo,neutra.guida),
      errore}
  })
  // Lo scambio di un solo ingresso non deve essere letto come nuova posa fisica.
  if (p.f!==90) {
    const breve = gambe[p.f===45 ? 0 : 1]
    assert.ok(breve.caviglia090-breve.proiezione>20)
    assert.ok(Math.abs(breve.guida090-breve.proiezione)<10)
  }
  const a = vesti(prima,prima,p.D), b = vesti(dopo,prima,p.D), c = vesti(dopo,dopo,q.D)
  const d = vesti(prima,dopo,p.D)
  assert.ok(rms(a,d)>rms(a,b))
  console.log(p.f,gambe,{prima:profilo(a,p.arti),geometria:profilo(b,p.arti),
    pesi:profilo(d,p.arti),dopo:profilo(c,p.arti),vertici:indice.length,
    rmsGeometria:rms(a,b),rmsPesi:rms(a,d),rmsTotale:rms(a,c)})
}
