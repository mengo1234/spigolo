// Node 24 dalla radice. I confronti storici richiedono i relativi commit. Nessun renderer o file generato.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'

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
const V = () => new Vector3()
const base = process.argv.includes('--base')
const confronto = process.argv.includes('--confronta')
const variante = process.argv.includes('--shader')
const esperimento = process.argv.includes('--bimbo')
const analisi = esperimento || process.argv.includes('--perno')
const piega = process.argv.includes('--piega')
const espone = {
  'src/persone-corpo.js': 'B, VICINI',
  'src/corpi-pista.js': 'abito, cavallo',
}

async function misura(prima=false,piccolo=false,indice=piccolo ? 5 : 43) {
  const hook = registerHooks({
    load(url,ctx,next) {
      const m = next(url,ctx)
      for (const [nome,ids] of Object.entries(espone))
        if (url.endsWith('/'+nome)) m.source += '\nexport { '+ids+' }'
      if (url.endsWith('/src/sartoria.js?cavo') || (url.endsWith('/src/sartoria.js') && (base || confronto)))
        m.source = execFileSync('git',['show',(prima?'e533d6d9':confronto?'845b6682':'a12ecf41')+':src/sartoria.js'],{encoding:'utf8'})
      return m
    }
  })
  const { sciatore } = await import('./figurante-pista.mjs')
  const { AltriSciatori } = await import('../src/gente-pista.js')
  const { abito,cavallo } = await import('../src/corpi-pista.js')
  const { officina, panniPista, vestito } = await import('../src/folla.js')
  const { cuciCapo } = await import(prima ? '../src/sartoria.js?cavo' : '../src/sartoria.js')
  const { caricaPezze,foderaGente } = await import('../src/tute-dettagli.js')
  const { B,VICINI,caricaCorpi,cuci,datiOssa,INDICE } = await import('../src/persone-corpo.js')
  hook.deregister()
  // I figuranti 5 e 11 usano di serie la taglia 6. Come in CorpiPista,
  // k adatta la posa, mentre la scala dello scheletro viene da abito.
  const taglia=piccolo ? 6 : indice===43 ? 2 : 0
  const {n,o,vai} = sciatore(indice,2,false,piccolo ? 'bambina' : taglia===2 ? 'sciatrice' : 'sciatore')
  Object.assign(n,{taglia,vc:9,v:9,giu:0,spinta:0,stoffa:officina.CORPI[taglia]})
  o.k=n.stoffa.bimbo ? .73 : 1
  n.maglie = Array.from({length:3},()=>({parent:{},morphTargetInfluences:Array(32).fill(0)}))
  o.C = n.stoffa
  const panni = panniPista(n.i,n.taglia)
  if (indice!==43) assert.deepEqual(panni,panniPista(n.i))
  else assert.deepEqual(panni,vestito(217))
  const spec = abito(n,panni,o.C)
  if (piccolo) assert.ok(spec.forma.bambino===1 && spec.scala<.85 && o.k===.73)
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
    if (!(esperimento ? [15,30,45,60,75,90,105,120,135] : [45,90,135]).includes(f)) continue
    const D = datiOssa.slice(0,4*215)
    for (const j of gambe.flat()) {
      const articolazione = V().fromArray(P.P,j*3).multiplyScalar(scala)
      assert.ok(applica(D,j,V().fromArray(P.r,j*3)).distanceTo(articolazione)<.00001)
    }
    pose.push({f,D})
  }
  g.dispose()
  return {indice,normal,tela,indici:r.value.i,ossa4,pesi4,pose,scala,piccolo}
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
function precedenteSnodo(p,t,interno,b) {
  if (b<.06 || Math.abs(t)>.08*3.2) return 0
  const st = .5*Math.sin(p.x*31+p.y*19+1)+.5*Math.sin(p.y*43-p.z*37+p.x*11)
  const u = t/.08+(1-interno)*.27+.065*st
  const h = .13*(1-S(0,.48,Math.abs(u+.52)))+.10*(1-S(0,.42,Math.abs(u-.39)))
    -.05*(1-S(0,.32,Math.abs(u)))
  return S(.10,1.5,b)*.08*S(-.18,.85,interno)*h
}
const snodoA16 = (p,t,interno,b,g)=>pSnodo(p,t,interno,b,g,true)
function pSnodo(p,t,interno,b,g,prima=false) {
  if (b<.06 || Math.abs(t)>.08*3.2) return 0
  const st = .5*Math.sin(p.x*31+p.y*19+1)+.5*Math.sin(p.y*43-p.z*37+p.x*11)
  const x = (p.x-g.x)/.08, u = t/.08
  const sopra = 1-S(0,.72,Math.abs(u+.67+.29*x+.13*st))
  const sotto = 1-S(0,.78,Math.abs(u-.50-.18*x+.12*st))
  const h = .046*sopra*(1-S(-.36,.74,x))+.066*sotto*S(-.67,.43,x)
    +.046*(1-S(0,.92,Math.abs(u+.19*x-.13*st)))
  const fianco = prima ? 0 : S(.32,.90,-x*Math.sign(g.x))*S(-.40,-.20,(p.z-g.z)/.08)
  return S(.10,1.5,b)*.08*S(.08-.40*fianco,.85,interno)*h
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
function snoda(p,n,D,id,w,cat,profilo,attivo) {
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
  const n0 = nn.clone().normalize(), lineare = t.clone(), scala = riga.length()
  const q = p.clone().sub(g), l = q.dot(asse)
  const interno = q.clone().addScaledVector(asse,-l).addScalar(.00001).normalize().dot(de)
  if (wa+wb>.5 && wa>.004 && wb>.004 && angolo>.02) {
    const m=wb/(wa+wb), c=attivo && Math.abs(g.y-.472317)<.001 ? S(.04,.065,-q.z)*S(.3,1.15,angolo) : 0
    const u=m+c*.23*4*m*(1-m)*(.5-m)
    const v = mix(u,S(.16,.84,u),variante ? .8-.5*S(0,.8,interno) : .8)
    const ruota = x=>vettore(D,A,x).lerp(vettore(D,B,x),v)
    const lungo = 1/Math.max(.22,Math.sqrt(Math.max(0,(1-v)**2+v*v+2*v*(1-v)*co)))
    const st = mix(Math.min(lungo,1.05),lungo,S(.55,-.35,interno))
    const pieno = x=>sn<.01 ? x : x.clone().multiplyScalar(st).addScaledVector(h,(1-st)*h.dot(x))
    const d = pieno(ruota(q))
    d.addScaledVector(ruota(de),-st*S(.3,1.7,angolo)*Math.exp(-l*l/(.08*.08*.8))*Math.max(0,-interno)**2*.08*.20)
    const entra = S(.55,.95,wa+wb)*S(.01,.06,sn)
    t.lerp(applica(D,A,g).lerp(applica(D,B,g),v).add(d),entra)
    if (c>0) {
      const r=de.clone().multiplyScalar(.0033).addScaledVector(asse,.075*l)
      t.addScaledVector(ruota(r),entra*c*4*v*(1-v))
    }
    nn.lerp(pieno(ruota(n)),entra)
  }
  const perno = t.clone()
  const ginocchio = wa+wb>.5 ? profilo(p,l,interno,angolo,g) : 0
  t.addScaledVector(nn.normalize(),scala*(ginocchio+pAnca(p,anca,flessione)))
  assert.ok(Number.isFinite(t.lengthSq()))
  return {lineare,perno,finale:t,n0,nn,ginocchio}
}

// Ogni riga riporta totale, segno invertito ai tre stadi e area
// proiettata finale sotto il 20% (inclusi i triangoli invertiti).
// --base usa sartoria.js di a12ecf41 e la piega storica. --shader simula la proposta isolata.
// --piega confronta i profili di pSnodo sulla stessa tela con le medesime pose.
// --confronta ripete il confronto storico fra 845b6682 ed e533d6d9, prima
// della modifica alla ghetta. Usa le stesse facce selezionate in e533d6d9 e le stesse matrici.
// Senza opzioni la prova funziona anche con un checkout senza storia.
assert.ok(!confronto || (!base && !variante))
assert.ok(!piega || (!base && !confronto && !variante))
// Stessa flessione nelle due gambe. Il colmo non deve attraversare
// orizzontalmente il cavo o ripetersi a specchio sull'altra gamba.
function colmo(profilo,lato,x) {
  const g=V().set(.10*lato,.497,0)
  let massimo=0, quota=0
  for (let mm=-110;mm<=110;mm++) {
    const p=V().set(g.x+x,g.y-mm/1000,-.064)
    const h=profilo(p,mm/1000,.8,1.3,g)
    if (h>massimo) { massimo=h; quota=mm }
    assert.ok(profilo(p,mm/1000,-.8,1.3,g)===0)
    assert.ok(profilo(p,mm/1000,.8,0,g)===0)
  }
  return quota
}
if (piega) {
  for (const profilo of [precedenteSnodo,pSnodo]) {
    const quote=[-1,1].map(l=>[-.048,.048].map(x=>colmo(profilo,l,x)))
    console.log('Colmi in mm',quote)
    if (profilo===pSnodo) {
      for (const [a,b] of quote) assert.ok(a<0 && b>0 && b-a>30)
      assert.notDeepEqual(quote[0],quote[1])
    }
  }
}
const limiti = {45:[12,28,12,27],90:[12,91,11,85],135:[22,85,19,75]}
const attuale = await misura()
const precedente = confronto ? await misura(true) : null
if (precedente) {
  assert.deepEqual(attuale.indici,precedente.indici)
  assert.equal(attuale.tela.length,precedente.tela.length)
  for (const [i,p] of precedente.tela.entries()) {
    if (p.y>.32 && p.y<.70) continue
    assert.deepEqual(attuale.tela[i],p)
    for (const nome of ['ossa4','pesi4']) for (let j=0;j<4;j++)
      assert.equal(attuale[nome].getComponent(i,j),precedente[nome].getComponent(i,j))
  }
}
const media = (a,b,c)=>a.clone().add(b).add(c).normalize()
const area = (a,b,c)=>b.clone().sub(a).cross(c.clone().sub(a))
function valuta({attivo,indice,normal,tela,indici,ossa4,pesi4,scala,piccolo},{f,D},selezione,profilo) {
  const catene = [0,1].map(s=>catena(D,s))
  const punti = tela.map((p,i)=>{
    if (p.y<.34 || p.y>.66) return
    const leggi = a=>[0,1,2,3].map(k=>a.getComponent(i,k))
    const n = V().fromBufferAttribute(normal,i)
    return {p,n,...snoda(p,n,D,leggi(ossa4),leggi(pesi4),catene[+(p.x<0)],profilo,attivo)}
  })
  // Pendenza del rilievo su lati della tela già deformata. La stessa
  // altezza alimenta gAlt e, quando negativa, oscura colore e occlusione.
  const lati = new Set()
  let ripidi=0, oscurati=0, massimo=0, rilievo=0
  const davanti = new Set(), rovesciDavanti = new Set(), bersagli = []
  const comuni = new Map()
  const salti = [0,0], areaStadi = [0,0,0], compressi = [0,0,0]
  const invertiti = new Set()
  let areaNegativa = 0
  const conteggi = {retro:[0,0,0,0,0],davanti:[0,0,0,0,0]}
  const fascia = [[0,0,0,0,0],[0,0,0,0,0]]
  for (let k=0;k<indici.length;k+=3) {
    const a=punti[indici[k]], b=punti[indici[k+1]], c=punti[indici[k+2]]
    if (!a || !b || !c) continue
    const u=selezione[indici[k]], v=selezione[indici[k+1]], w=selezione[indici[k+2]]
    const y = (u.y+v.y+w.y)/3
    if (y<.39 || y>.61) continue
    const zona = u.z+v.z+w.z < -.06 ? 'retro' : 'davanti'
    const cont = conteggi[zona]
    const riposo = area(a.p,b.p,c.p)
    const verso = Math.sign(riposo.dot(media(a.n,b.n,c.n)))
    if (!verso || riposo.lengthSq()<1e-12) continue
    // Area orientata rispetto alla normale interpolata, con il verso di riposo.
    // Una proiezione negativa segnala rischio di rovescio, non visibilità.
    const centro = zona==='retro' && y>=.455 && y<=.54
    const lato = fascia[+(a.p.x<0)]
    if (zona==='retro' && (piega || analisi)) {
      for (let j=k;j<k+3;j++) {
        const i=indici[j], l=indici[j===k+2?k:j+1]
        const id=Math.min(i,l)*tela.length+Math.max(i,l)
        if (lati.has(id)) continue
        lati.add(id)
        const m=punti[i], n=punti[l], lunghezza=m.finale.distanceTo(n.finale)
        if (lunghezza<.0005) continue
        const pendenza=Math.abs(m.ginocchio-n.ginocchio)/lunghezza
        massimo=Math.max(massimo,pendenza)
        if (pendenza>.5) ripidi++
        if ((m.ginocchio+n.ginocchio)/2<-.001) oscurati++
        rilievo=Math.max(rilievo,m.ginocchio,n.ginocchio)
      }
    }
    cont[0]++
    if (centro) lato[0]++
    let rovescio=false
    for (const [j,key] of ['lineare','perno','finale'].entries()) {
      const n = j===0 ? 'n0' : 'nn'
      const rapporto = verso * area(a[key],b[key],c[key]).dot(media(a[n],b[n],c[n]))
        / (riposo.length()*scala*scala)
      assert.ok(Number.isFinite(rapporto))
      if (analisi && zona==='retro') {
        if (j===0) comuni.set(k,[])
        comuni.get(k).push(rapporto<=0)
        if (rapporto<.2) compressi[j]++
        if (rapporto<=0) areaStadi[j]-=.5e6*rapporto*riposo.length()
        if (j===1 && rovescio!==(rapporto<=0)) salti[+rovescio]++
        rovescio=rapporto<=0
      }
      if (rapporto<=0) {
        if (j===2 && zona==='davanti') rovesciDavanti.add(k/3)
        if (j===2 && centro) {
          invertiti.add(k/3)
          areaNegativa -= .5e6*rapporto*riposo.length()
        }
        cont[j+1]++
        if (centro) lato[j+1]++
      }
      if (j===2 && f===45 && (k/3===8328 || k/3===8333)) bersagli.push(rapporto)
      if (j===2 && rapporto<.2) {
        if (zona==='davanti') davanti.add(k/3)
        cont[4]++
        if (centro) lato[4]++
      }
    }
  }
  if (analisi) {
    // Allo stesso snodo devono coincidere le trasformazioni dei due ossi.
    const scarto = Math.max(...catene.map(({A,B,g})=>
      applica(D,A,g).distanceTo(applica(D,B,g))*1000))
    const [totale,lineare,perno,finale]=conteggi.retro
    assert.ok(scarto<.01 && totale>2000)
    assert.equal(perno,lineare+salti[0]-salti[1])
    const mm = n=>Math.round(n*100)/100
    const dati = {
      indice,f,scala:mm(scala),quota:mm(catene[0].g.y*1000),scarto,
      gradi:catene.map(c=>mm(c.angolo*180/Math.PI)),
      retro:[totale,lineare,perno,finale],salti,compressi,
      area:areaStadi.map(mm),davanti:conteggi.davanti,ripidi,massimo:mm(massimo)
    }
    return {dati,comuni,punti:esperimento ? punti : undefined}
  }
  console.log(f,conteggi,fascia,'area negativa mm²',areaNegativa.toFixed(2))
  const originale = base || confronto
  assert.equal(conteggi.retro[0],piccolo ? 2331 : originale ? 2081 : 2083)
  assert.equal(conteggi.davanti[0],piccolo ? 3961 : originale ? 3582 : 3583)
  assert.deepEqual(fascia.map(l=>l[0]),piccolo ? [360,452] : originale ? [318,401] : [320,400])
  if (piega) console.log({lati:lati.size,ripidi,oscurati,massimo,rilievo})
  return {davanti,rovesciDavanti,bersagli,frontali:conteggi.davanti,retro:conteggi.retro,fascia,invertiti,areaNegativa,ripidi,oscurati,massimo,rilievo}
}
// --bimbo applica la variante di mondo-perno-bimbo.mjs sulla tela già selezionata.
function confrontaPerno(m) {
  for (const pose of m.pose) {
    const a=valuta(m,pose,m.tela,pSnodo)
    const b=valuta({...m,attivo:true},pose,m.tela,pSnodo)
    if (!m.piccolo) {
      assert.deepEqual(a.dati,b.dati)
      assert.deepEqual(a.punti,b.punti)
      continue
    }
    let max=0
    let campioni=0
    const err=[0,0]
    const perni=[0,1].map(s=>catena(pose.D,s))
    a.punti.forEach((v,i)=>{
      if (!v) return
      const w=b.punti[i]
      max=Math.max(max,1000*v.finale.distanceTo(w.finale))
      const {g,A}=perni[+(v.p.x<0)]
      if (v.p.z>=-.024 || Math.abs(v.p.y-g.y)>.055) return
      campioni++
      const centro=applica(pose.D,A,g)
      const r=v.p.distanceTo(g)*m.scala
      for (const [j,x] of [v,w].entries()) err[j]+=Math.abs(x.perno.distanceTo(centro)-r)
    })
    assert.ok(campioni>0 && err[1]<err[0] && max>0 && max<8)
    const dati=[a.dati,b.dati]
    for (const j of [2,3]) assert.ok(b.dati.retro[j]<a.dati.retro[j])
    assert.ok(b.dati.compressi[2]<a.dati.compressi[2] && b.dati.area[2]<a.dati.area[2])
    console.log(m.indice,pose.f,...dati.map(d=>[d.retro[2],d.retro[3],d.compressi[2],Math.round(d.area[2]),d.ripidi,d.massimo].join('/')),max.toFixed(2),err.map(x=>(1000*x/campioni).toFixed(3)))
    assert.deepEqual(a.dati.davanti,b.dati.davanti)
  }
}
// --perno misura il percorso corrente dal peso lineare alla rotazione,
// poi alle pieghe. Stesso moto e stesse quote per le taglie 2, 0 e 6.
if (analisi) {
  assert.ok(!piega && !base && !confronto && !variante)
  const modelli = [attuale,await misura(false,false,0),await misura(false,true),await misura(false,true,11)]
  if (esperimento) {
    for (const m of modelli) confrontaPerno(m)
  }
  if (!esperimento) verificaMassimi(modelli)
}
function verificaMassimi(modelli) {
  // Massimi misurati su 3b43f2a9 per i fotogrammi 45, 90 e 135.
  // Sono limiti di regressione per l'analisi, non obiettivi di resa.
  const massimi = {
    43:[[13,8],[10,11],[22,21]],
    0:[[15,13],[19,44],[26,26]],
    5:[[52,74],[188,240],[76,100]],
    11:[[19,39],[63,86],[63,64]]
  }
  for (const m of modelli) assert.deepEqual(m.indici,attuale.indici)
  for (const [j,posa] of attuale.pose.entries()) {
    const esiti=modelli.map(m=>{
      assert.equal(m.pose[j].f,posa.f)
      return valuta(m,m.pose[j],m.tela,pSnodo)
    })
    // La taglia cambia la quota del ginocchio e il ritaglio della fascia.
    // Ripeti anche sui soli triangoli presenti in tutti e quattro i ritagli.
    const indici=[...esiti[0].comuni.keys()].filter(k=>esiti.every(e=>e.comuni.has(k)))
    assert.equal(indici.length,1887)
    for (const {dati,comuni} of esiti) {
      const stessi=[0,1,2].map(stadio=>indici.filter(k=>comuni.get(k)[stadio]).length)
      console.log(JSON.stringify({...dati,comuni:[indici.length,...stessi]}))
      const [rotazione,fine]=massimi[dati.indice][j]
      assert.ok(dati.retro[2]<=rotazione && dati.retro[3]<=fine)
    }
  }
}
if (!analisi) for (const posa of attuale.pose) {
  const {f} = posa
  const selezione = precedente?.tela ?? attuale.tela
  const prima = precedente && valuta(precedente,posa,selezione,precedenteSnodo)
  const vecchia = piega && valuta(attuale,posa,selezione,precedenteSnodo)
  const esito = valuta(attuale,posa,selezione,base || confronto ? precedenteSnodo : pSnodo)
  const {retro,fascia,invertiti,areaNegativa} = esito
  if (piega) {
    assert.ok(esito.ripidi===0 && esito.massimo<.5 && vecchia.ripidi>100)
    assert.ok(esito.oscurati===0 && vecchia.oscurati>0)
    assert.ok(esito.rilievo>.001 && esito.rilievo<.009)
    assert.ok(areaNegativa<=vecchia.areaNegativa)
    for (const j of [3,4]) assert.ok(retro[j]<vecchia.retro[j])
  }
  if (prima) {
    const nuovi = [...invertiti].filter(i=>!prima.invertiti.has(i))
    const risolti = [...prima.invertiti].filter(i=>!invertiti.has(i))
    console.log({nuovi,risolti})
    assert.ok(areaNegativa<prima.areaNegativa)
    assert.ok(invertiti.size<=prima.invertiti.size)
    assert.ok(nuovi.length<=(f===90 ? 0 : 1))
    for (const j of [3,4]) assert.ok(retro[j]<prima.retro[j])
  }
  if (base || variante) continue
  const [rovesci,compressi,centrali,stretti] = limiti[f]
  assert.ok(retro[3]<=rovesci && retro[4]<=compressi)
  assert.ok(invertiti.size<=centrali && fascia[0][4]+fascia[1][4]<=stretti)
  if (f===90) assert.ok(fascia[0][4]<=35 && fascia[1][4]<=58)
}

// --piega include la verifica relativa ad a16def4d sulla taglia da bambino.
// I limiti assoluti della 43 restano attivi nel ciclo precedente.
if (piega) for (const modello of [attuale,await misura(false,true)]) {
  console.log('Scala',modello.scala)
  for (const posa of modello.pose) {
    const a=valuta(modello,posa,modello.tela,snodoA16)
    const b=valuta(modello,posa,modello.tela,pSnodo)
    assert.deepEqual(b.retro,a.retro)
    assert.deepEqual(b.fascia,a.fascia)
    assert.deepEqual(b.invertiti,a.invertiti)
    assert.equal(b.areaNegativa,a.areaNegativa)
    assert.ok(b.massimo<=a.massimo && b.ripidi<=a.ripidi)
    const nuovi=[...b.davanti].filter(i=>!a.davanti.has(i))
    console.log('Nuovi',nuovi,'risolti',[...a.davanti].filter(i=>!b.davanti.has(i)))
    assert.deepEqual(nuovi,[])
    assert.deepEqual([...b.rovesciDavanti].filter(i=>!a.rovesciDavanti.has(i)),[])
    if (modello.piccolo) {
      console.log('Taglia 6, lati oltre 0.5 e massimo',posa.f,b.ripidi,b.massimo)
    }
    if (modello===attuale && posa.f===45) {
      console.log('8328 e 8333',a.bersagli,b.bersagli)
      assert.equal(b.bersagli.length,2)
      assert.ok(a.bersagli.every(x=>x<.2) && b.bersagli.every(x=>x>=.2))
      assert.ok(b.frontali[4]<=20)
    }
  }
}
