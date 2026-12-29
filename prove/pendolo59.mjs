// node prove/pendolo59.mjs
// Per i dati iniziali, dalla stessa copia con la prova:
// git show 09c0057d:src/impianti.js | PRIMA=1 node prove/pendolo59.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { Matrix4, Quaternion, Vector3 } from 'three'

const prima = process.env.PRIMA === '1'
const hook = registerHooks({ load(url, ctx, next) {
  const f = next(url, ctx)
  if (url.endsWith('/impianti.js')) return { ...f, source: (prima ? readFileSync(0,'utf8') : f.source.toString()) + '\nexport { corsa }' }
  return f
} })
const { Impianti, corsa, cupolaMondo } = await import('../src/impianti.js')
hook.deregister()
const { atletiPronti } = await import('../src/atleta.js')
await atletiPronti.catch(e => { if (!e.message.includes('BASE_URL')) throw e })
const { seggiola, ALZATA, PERNO } = await import('../src/veicoli.js')
const { MISURE } = await import('../src/misure.js')
// Stesse distanze applicate da Scena in Ultra.
MISURE.cabineVicine *= 1.4
MISURE.seggioleVicine *= 1.4
const istanza = () => ({
  userData:{}, instanceMatrix:{}, geometry:{attributes:{cella:{setX(){}},apre:{setX(){}}}},
  m:new Matrix4(), setMatrixAt(i,m) { assert.equal(i,0); this.m.copy(m) }
})
const gradi = x => x * 180/Math.PI
const fmt = x => +x.toFixed(5)
const rot = m => new Quaternion().setFromRotationMatrix(m)
const L = 240
function costruisci(nome,posti,piloni=[40,70]) {
  const cab = nome === 'Racines-Giovo', vetro = posti > 2 && !cab
  const imp = {
    nome, posti, L, tipo:cab?'cabinovia':'seggiovia', sempre:true,
    proietta:(x,z)=>[z,x], punto:s=>[0,s], quota:()=>3.85, giro:()=>0,
    stazioni:[], piloni:piloni.map(s=>({s,x:0,z:s,y:4})), teste:[], vicini:[], piedi:istanza(), lontani:istanza(),
    numeri:istanza(), morse:istanza(), ante:cab ? Array.from({length:4},istanza) : null,
    veicoli:[istanza()], cupole:vetro?[istanza()]:[], gente:[],
    leggeri:[istanza(),cab?null:istanza(),vetro&&!prima?istanza():null]
  }
  const K = imp.corsa = corsa(imp)
  const linea = {
    muoviFune(){},
    davanti(x,y,z){ return Math.abs(x-this.lato)<1e-6 && Math.abs(z-this.s)<1e-6 }
  }
  const tempo = (s,sale=true) => K.quando(sale ? s-K.da : K.lungo+K.semi+K.a-s)
  function quadro(t,distanza,sale=true,i=1) {
    // Solo la vettura seguita passa il ritaglio della telecamera.
    const d = K.dove(t)[0], s = linea.s = sale ? K.da+d : K.a+K.lungo+K.semi-d
    linea.lato = sale ? 2.5 : -2.5
    Impianti.prototype.muoviLinea.call(linea,imp,linea.lato+distanza,1,s,t-i*K.ogni)
    const [piena,vuota,guscio] = imp.leggeri, vicino = !!imp.numeri.count
    assert.equal(+vicino+piena.count+(vuota?.count??0),1)
    assert.equal(vicino,distanza<(cab ? MISURE.cabineVicine : MISURE.seggioleVicine))
    const M = (vicino ? imp.numeri : piena.count ? piena : vuota).m
    const q = rot(M), p = new Vector3(0,cab?-3.68:-3.47,0).applyQuaternion(q)
    if (!vetro) return { p,q,s }
    if (guscio) assert.equal(guscio.count,+!vicino)
    // Nel modello iniziale l'angolo del guscio lontano era fisso, alzato
    // con persone e abbassato a vuoto. Il perno è letto dal gioco.
    const V = vicino ? imp.cupole[0].m : prima ? cupolaMondo(new Matrix4(),M,new Matrix4(),piena.count) : guscio.m
    assert(PERNO.clone().applyMatrix4(M).distanceTo(PERNO.clone().applyMatrix4(V)) < 1e-9)
    return { p,q,s, vetro:rot(V) }
  }
  return {K,tempo,quadro,cab,vetro}
}
let campioni=0
for (const [nome,posti] of [['Racines-Giovo',8],['Saxner',6],['Blosegg',2]]) {
  const { K, tempo, quadro, cab, vetro } = costruisci(nome,posti)
  let angolo=0, salto=0, lod=0, saltoCupola=0, v=0
  for (const sale of [true,false]) {
    const s = K.fissa ? [10,70+40] : [1.2,K.rampa,L-K.rampa,L-1.2,70+40]
    for (const punto of s) {
      const t=tempo(punto,sale), e=.000001
      const a=quadro(t-e,5,sale), b=quadro(t+e,5,sale)
      angolo=Math.max(angolo,a.q.angleTo(b.q))
      salto=Math.max(salto,a.p.distanceTo(b.p))
      // Derivata di un punto del fondo rispetto alla morsa, prima e dopo il raccordo.
      const m=quadro(t,5,sale)
      v=Math.max(v,m.p.clone().multiplyScalar(2).sub(a.p).sub(b.p).length()/e)
    }
    const soglia = cab ? MISURE.cabineVicine : MISURE.seggioleVicine
    for (const punto of [0,4,10,12,16,24,52,L-16,L-3].filter(s=>s>K.da && s<K.a)) for (const i of [1,2]) {
      const t=tempo(punto,sale)
      const a=quadro(t,soglia-.001,sale,i), b=quadro(t,soglia+.001,sale,i)
      lod=Math.max(lod,a.p.distanceTo(b.p))
      if (vetro) {
        const va=a.q.clone().invert().multiply(a.vetro), vb=b.q.clone().invert().multiply(b.vetro)
        saltoCupola=Math.max(saltoCupola,va.angleTo(vb))
        if (punto===52) assert(Math.abs(a.vetro.angleTo(a.q)-(sale&&i===2?Math.abs(ALZATA):0))<1e-6)
      }
    }
  }
  console.log(nome,{saltoCm:fmt(100*salto),gradi:fmt(gradi(angolo)),cambioVelocita:fmt(v),lodCm:fmt(100*lod),cupolaGradi:fmt(gradi(saltoCupola))})
  if (!prima) assert(salto<.000003 && angolo<.000001 && v<.00002 && lod<1e-9 && saltoCupola<1e-6)
  for(const [hz,passi] of [['12',[1/12]],['60',[1/60]],['misti',[1/60,1/24,1/12,.01,.095]]]) {
    const inizio=tempo(Math.max(K.da+.1,.8))
    for (const metri of [5,20,60,150]) {
      let a=quadro(inizio,metri), t=0, i=0, ds=0, velocita=0, max=0, cupola=0
      while (t<30-1e-9) {
        const dt=Math.min(30-t,passi[i++%passi.length])
        t+=dt
        const b=quadro(inizio+t,metri)
        ds=Math.max(ds,Math.abs(b.s-a.s)/dt)
        velocita=Math.max(velocita,a.q.angleTo(b.q)/dt)
        max=Math.max(max,a.p.distanceTo(b.p))
        if (vetro) cupola=Math.max(cupola,a.vetro.angleTo(b.vetro)/dt)
        a=b; campioni++
      }
      console.log(nome,hz,metri+'m', 'm/s',fmt(ds),'gradi/s',fmt(gradi(velocita)),'spostamento relativo mm',fmt(max*1000))
      assert(Math.abs(ds-K.v)<1e-7)
      if (!prima) assert(velocita<.24 && cupola<1.2 && velocita>.005)
    }
  }
}
// Il colpo dell'ultimo pilone raggiunge la guida della stazione. Misura
// l'ingresso nelle due guide a sei metri, ai due lati della soglia spaziale.
for (const [nome,posti] of [['Saxner',6],['Enzian',8],['Racines-Giovo',8]]) {
  const {tempo,quadro}=costruisci(nome,posti,[22.39,L-22.39])
  for (const sale of [true,false]) {
    const s=sale ? L-6 : 6, lato=sale ? 1 : -1
    const a=quadro(tempo(s-lato*1e-6,sale),5,sale)
    const b=quadro(tempo(s+lato*1e-6,sale),5,sale)
    const mm=a.p.distanceTo(b.p)*1000, gr=gradi(a.q.angleTo(b.q))
    console.log(nome,sale?'monte':'valle','guida a 6 m',fmt(mm),'mm',fmt(gr),'gradi')
    if (!prima) assert(mm<.001 && gr<.00002)
  }
}
if (!prima) {
  const g=seggiola(6,'Saxner').lontanoVetro
  assert.equal(g.attributes.position.count,96*3)
  assert(g.attributes.position.array.every(Number.isFinite))
  assert(g.attributes.normal.array.every(Number.isFinite))
  assert.equal(seggiola(2,'Blosegg').lontanoVetro,undefined)
}
console.log(campioni,'intervalli misurati')
