// Node 24, dalla radice con i tre commit disponibili. Nessun renderer o file generato.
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
      // In a4143035 ci sono anche moduli assenti nella copia defd62a7.
      if (id.startsWith('.') && ctx.parentURL) {
        const url = new URL(id,ctx.parentURL).href
        if (url.startsWith(radice+'src/') && diversi.has(url.slice(radice.length)))
          return {url:url+'?ik='+ref,format:'module',shortCircuit:true}
      }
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
  const {position,ossa4,pesi4,normal,chi} = g.attributes
  assert.equal(position.count,VICINI.calzoni.n)
  for (let i=0; i<r.value.n; i++) {
    // Solo calzoni di livello zero, disegno liscio e strato 3. Niente pannelli.
    assert.equal(chi.getW(i),0)
    assert.equal(chi.getZ(i)%16,3)
    assert.ok(chi.getZ(i)>15 && chi.getX(i)>=25 && chi.getX(i)<30)
  }
  const tela = Array.from({length:r.value.n},(_,i)=>V().fromBufferAttribute(position,i))
  const pose = [], P = o.P, scala = P.scala
  const gambe = ['L','R'].map(l=>['Thigh','Calf','Foot'].map(k=>INDICE[l+'_'+k]))
  for (let f=0; f<=135; f++) {
    n.y = 300 + quote[f]/1e6
    n.s = 200 + 9*f/60
    n.curva = -.7*Math.sin(f*Math.PI/90)
    AltriSciatori.prototype.muovi(n,n.curva,0,0,.55)
    for (let k=0;k<(f ? 1 : 30);k++) vai(1/60,4)
    if (![45,90,135].includes(f)) continue
    const D = datiOssa.slice(0,4*215)
    for (const j of gambe.flat()) {
      const articolazione = V().fromArray(P.P,j*3).multiplyScalar(scala)
      assert.ok(applica(D,j,V().fromArray(P.r,j*3)).distanceTo(articolazione)<.00001)
    }
    const arti = gambe.map(ids=>{
      const [a,b,c] = ids.map(j=>V().fromArray(P.P,3*j))
      const femore = b.clone().sub(a), tibia = c.clone().sub(b)
      assert.ok(Math.abs(femore.length()-P.L.coscia)<1e-5)
      assert.ok(Math.abs(tibia.length()-P.L.stinco)<1e-5)
      return {a,b,c,femore,tibia}
    })
    pose.push({f,D,arti})
  }
  g.dispose()
  return {ref,normal,tela,indici:r.value.i,ossa4,pesi4,pose,scala}
}
function applica(D,id,p) {
  const v = V()
  for (let k=0;k<3;k++) {
    const i = id*12 + k*4
    v.setComponent(k,D[i]*p.x+D[i+1]*p.y+D[i+2]*p.z+D[i+3])
  }
  return v
}


// Ramo gamba di persone-corpo.js, comprese le altezze di pieghe.js.
// Calcolo in double. Per gli smoothstep a estremi invertiti usiamo il
// polinomio con denominatore negativo (in GLSL il risultato non è garantito).
const S = (a,b,x)=>{
  const t = Math.min(1,Math.max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const mix = (a,b,t)=>a+(b-a)*t
const vettore = (D,id,v)=>V().set(
  v.x*D[id*12]+v.y*D[id*12+1]+v.z*D[id*12+2],
  v.x*D[id*12+4]+v.y*D[id*12+5]+v.z*D[id*12+6],
  v.x*D[id*12+8]+v.y*D[id*12+9]+v.z*D[id*12+10])

function pAnca(p,a,piega) {
  const x = Math.abs(p.x)-Math.abs(a.x)
  const d = p.y-a.y+.092-.48*x
  const h = .009*(1-S(0,.054,Math.abs(d))) - .003*(1-S(0,.033,Math.abs(d+.054)))
  return S(.25,1.5,piega)*h*S(-.03,.05,p.z)*(1-S(.04,.12,Math.abs(x)))*S(.86,.80,p.y)
}
function pSnodo(p,t,interno,b) {
  if (b<.06 || Math.abs(t)>.08*3.2) return 0
  const st = .5*Math.sin(p.x*31+p.y*19+1)+.5*Math.sin(p.y*43-p.z*37+p.x*11)
  const u = t/.08+(1-interno)*.27+.065*st
  const h = .13*(1-S(0,.48,Math.abs(u+.52)))+.10*(1-S(0,.42,Math.abs(u-.39)))
    -.05*(1-S(0,.32,Math.abs(u)))
  return S(.10,1.5,b)*.08*S(-.18,.85,interno)*h
}
function catena(D,s) {
  const A = 2+4*s, B = A+1
  const cella = i=>V().fromArray(D,4*(i+s))
  const g = cella(194), de = cella(210), anca = cella(212)
  const asse = g.clone().sub(anca).add(V().set(0,1e-6,0)).normalize()
  const righe = i=>[0,1,2].map(j=>V().fromArray(D,i*12+j*4))
  const a = righe(A), b = righe(B), k2 = a[0].lengthSq()
  const h = V().set(b[2].dot(a[1])-b[1].dot(a[2]), b[0].dot(a[2])-b[2].dot(a[0]),
    b[1].dot(a[0])-b[0].dot(a[1])).divideScalar(k2)
  const sn = h.length(), co = .5*((b[0].dot(a[0])+b[1].dot(a[1])+b[2].dot(a[2]))/k2-1)
  h.divideScalar(Math.max(sn,.0001))
  assert.ok(Math.abs(de.length()-1)<.001 && k2>0)
  return {A,B,g,de,anca,asse,h,sn,co,angolo:D[4*(194+s)+3],flessione:D[4*(212+s)+3]}
}
function snoda(p,n,D,id,w,cat) {
  const {A,B,g,de,anca,asse,h,sn,co,angolo,flessione} = cat
  const t = V(), nn = V(), riga = V()
  let wa = 0, wb = 0
  for (let j=0;j<4;j++) {
    const osso = id[j], peso = w[j]
    if (peso<=.003) continue
    if (osso===A) wa += peso
    if (osso===B) wb += peso
    t.addScaledVector(applica(D,osso,p),peso)
    nn.addScaledVector(vettore(D,osso,n),peso)
    riga.addScaledVector(V().fromArray(D,osso*12),peso)
  }
  const lineare = t.clone(), scala = riga.length()
  const q = p.clone().sub(g), l = q.dot(asse)
  const interno = q.clone().addScaledVector(asse,-l).addScalar(.00001).normalize().dot(de)
  if (wa+wb>.5 && wa>.004 && wb>.004 && angolo>.02) {
    const u = wb/(wa+wb), v = mix(u,S(.16,.84,u),.8)
    const ruota = x=>vettore(D,A,x).lerp(vettore(D,B,x),v)
    const lungo = 1/Math.max(.22,Math.sqrt(Math.max(0,(1-v)**2+v*v+2*v*(1-v)*co)))
    const st = mix(Math.min(lungo,1.05),lungo,S(.55,-.35,interno))
    const pieno = x=>sn<.01 ? x : x.clone().multiplyScalar(st).addScaledVector(h,(1-st)*h.dot(x))
    const d = pieno(ruota(q))
    d.addScaledVector(ruota(de),-st*S(.3,1.7,angolo)*Math.exp(-l*l/(.08*.08*.8))*Math.max(0,-interno)**2*.08*.20)
    const entra = S(.55,.95,wa+wb)*S(.01,.06,sn)
    t.lerp(applica(D,A,g).lerp(applica(D,B,g),v).add(d),entra)
    nn.lerp(pieno(ruota(n)),entra)
  }
  const perno = t.clone()
  const ginocchio = wa+wb>.5 ? pSnodo(p,l,interno,angolo) : 0
  t.addScaledVector(nn.normalize(),scala*(ginocchio+pAnca(p,anca,flessione)))
  assert.ok(Number.isFinite(t.lengthSq()))
  return {lineare,perno,finale:t}
}

const prima = await misura('158b1255')
const dopo = await misura('defd62a7')
const nuova = await misura('a4143035')
for (const modello of [dopo,nuova]) {
  assert.equal(prima.scala,modello.scala)
  assert.deepEqual(prima.indici,modello.indici)
  for (const id of new Set(modello.ossa4.array)) {
    assert.ok(id < 64)
    for (const [j,p] of modello.pose.entries())
      assert.deepEqual(prima.pose[j].D.slice(id*12,id*12+12),p.D.slice(id*12,id*12+12))
  }
  for (const [j,p] of modello.pose.entries()) {
    assert.deepEqual(prima.pose[j].arti,p.arti)
    assert.deepEqual(prima.pose[j].D.slice(0,144),p.D.slice(0,144))
    assert.deepEqual(prima.pose[j].D.slice(194*4,196*4),p.D.slice(194*4,196*4))
    assert.deepEqual(prima.pose[j].D.slice(210*4,214*4),p.D.slice(210*4,214*4))
  }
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
// Controllo dell'abbinamento: il cambio di taglio deve mantenere la
// corrispondenza dei punti e dei pesi del commit intermedio.
assert.ok(dopo.ossa4.array.every((id,i)=>id===nuova.ossa4.array[i]))
assert.ok(dopo.pesi4.array.every((w,i)=>w===nuova.pesi4.array[i]))
assert.notDeepEqual(prima.pesi4.array,nuova.pesi4.array)


// Stesse coordinate baricentriche in ogni variante, determinate sul capo
// nuovo a riposo. Una sezione non cambia vertici al cambiare dei pesi.
const quoteSezione = [420,460,497,540,580,640,700]
const sezioni = quoteSezione.map(quota=>{
  const archi = [[],[]], I = nuova.indici
  for (let k=0;k<I.length;k++) {
    const i=I[k], j=I[k%3===2?k-2:k+1], a=nuova.tela[i], b=nuova.tela[j]
    if (i>=j || (a.y<=quota/1000)===(b.y<=quota/1000)) continue
    const t = (quota/1000-a.y)/(b.y-a.y)
    archi[+(mix(a.x,b.x,t)<0)].push({i,j,t})
  }
  assert.ok(archi.every(l=>l.length>15))
  return archi
})
function ampiezza(punti,archi,asse) {
  let min=Infinity, max=-Infinity
  for (const {i,j,t} of archi) {
    const x = mix(punti[i].dot(asse),punti[j].dot(asse),t)
    min=Math.min(min,x)
    max=Math.max(max,x)
  }
  assert.ok(max>min)
  return max-min
}

function valuta(forma,pesi,posa) {
  const catene = [0,1].map(s=>catena(posa.D,s))
  const lineare=[], perno=[], finale=[]
  for (const [i,p] of forma.tela.entries()) {
    const id = [], w = []
    for (let k=0;k<4;k++) {
      id.push(pesi.ossa4.getComponent(i,k))
      w.push(pesi.pesi4.getComponent(i,k))
    }
    const n = V().fromBufferAttribute(forma.normal,i)
    const v = snoda(p,n,posa.D,id,w,catene[+(p.x<0)])
    assert.ok(Number.isFinite(v.finale.lengthSq()))
    lineare.push(v.lineare)
    perno.push(v.perno)
    finale.push(v.finale)
  }
  return {lineare,perno,finale}
}
const campioni = []
for (const [j,posa] of nuova.pose.entries()) {
  const base = valuta(prima,prima,prima.pose[j])
  const vecchia = valuta(dopo,dopo,dopo.pose[j])
  const incrocio = valuta(nuova,prima,posa)
  const ora = valuta(nuova,nuova,posa)
  console.log('Foto',posa.f,'bordo XY [lineare, perno, finale] in gradi')
  for (const [nome,m] of Object.entries({base,vecchia,incrocio,ora})) {
    const angoli = Object.values(m).map(p=>profilo(p,posa.arti)[2])
    console.log(nome,angoli)
  }
  for (const [s,{femore,tibia}] of posa.arti.entries()) {
    for (const [k,y] of quoteSezione.entries()) {
      // Calibro trasversale nel piano XY e profondità ortogonale.
      // L'asse della gamba passa gradualmente da tibia a femore.
      const asse = tibia.clone().normalize().lerp(femore.clone().normalize(),S(420,580,y)).normalize()
      const lato = V().set(-asse.y,asse.x,0).normalize()
      const fondo = V().crossVectors(asse,lato).normalize()
      for (const dir of [lato,fondo]) {
        const arco = sezioni[k][s]
        const misura = p=>mm(ampiezza(p,arco,dir))
        const riposo = mm(ampiezza(nuova.tela,arco,dir===lato?V().set(1,0,0):V().set(0,0,1))*nuova.scala)
        campioni.push({f:posa.f,arto:s?'R':'L',y,asse:dir===lato?'X':'Z',riposo,
          base:misura(base.lineare), vecchia:misura(vecchia.lineare),
          originali:misura(incrocio.lineare), lineare:misura(ora.lineare),
          perno:misura(ora.perno), finale:misura(ora.finale),
          finaleOriginali:misura(incrocio.finale), finaleBase:misura(base.finale), finaleVecchia:misura(vecchia.finale)})
      }
    }
  }
}
assert.equal(campioni.length,84)
// Controlli di regressione sulla ricostruzione delle sezioni, non sulla GPU.
for (const r of campioni) {
  if (r.y===497 && r.asse==='Z') assert.ok(r.perno > r.lineare+15 && r.finale>r.perno)
  if (r.y===497 && r.asse==='X') assert.ok(Math.abs(r.finale-r.lineare)<7)
}
if (process.argv.includes('--tutti')) console.table(campioni)
console.log('Medie in mm',Object.keys(campioni[0]).slice(2).join(' '))
for (const y of quoteSezione) for (const asse of ['X','Z']) {
  const righe = campioni.filter(r=>r.y===y && r.asse===asse)
  const media = nome=>+(righe.reduce((s,r)=>s+r[nome],0)/righe.length).toFixed(1)
  console.log(y,asse,...Object.keys(righe[0]).slice(4).map(media))
}
