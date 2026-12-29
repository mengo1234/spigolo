// node prove/distesi.mjs  •  scarti in mm rispetto a neve e tela, positivi se sospeso
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { carica, cuci, OSSA, INDICE, datiOssa as D } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { calza } from '../src/scarpe-passo.js'
import { terrazza } from '../src/terrazza.js'
import { controlloNuca, controlloTalloni } from './nuca.mjs'
import { atletiPronti } from '../src/atleta.js'
await atletiPronti.catch(e=>{ if (!e.message.includes('BASE_URL')) throw e })
globalThis.Worker = class { postMessage() {} }
const dati = (w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const ctx = new Proxy({
  measureText:()=>({width:200}), createImageData:dati, getImageData:(x,y,w,h)=>dati(w,h),
},{get:(o,k)=>o[k]??(()=>ctx)})
globalThis.document = {createElementNS:()=>({addEventListener(){},removeEventListener(){}}),createElement:()=>({getContext:()=>ctx})}
const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await carica()
} finally { globalThis.fetch = rete }


// L'angelo viene aggiunto sul piazzale libero dello Stub'n dopo i clienti fissi.
const stub = "Ratschingser Stub'n"
const { S } = terrazza(stub, 15.5, 12.5, () => -.18)
const persone = [{ tipo: 'bagnante', fa: 'angelo', giro: -.5, m: {}, seme: stub.length*7*131 + S.gente.length*17 + 3 }]
for (const nome of ['Saxnerhütte', 'Kalcheralm']) {
  const { S } = terrazza(nome, 10.5, 8.5, () => -.18)
  for (const [i, d] of S.gente.entries()) if (d.fa === 'sdraio') persone.push({ ...d, seme: nome.length*7*131 + i*17 + 3 })
}
assert.equal(persone.length, 5)

// Inviluppo del telo caricato da sdraio.js. Il bordo scavalca il traverso
// e le due cimose risalgono ai lati della seduta. Trascuriamo le grinze da 3 mm.
const P = [[.34,.57,0],[.351,.55,0],[.296,.432,.018],[.254,.306,.029],[.231,.169,.037],[.22,.024,.044],[.235,-.086,.041],[.288,-.184,.037],[.373,-.276,.03],[.483,-.374,.026],[.617,-.476,.023],[.768,-.584,.016],[.903,-.691,.004],[.948,-.705,0],[.952,-.723,0]]
function piano(x, z) {
  if (Math.abs(x) > .265 || z > .57 || z < -.723) return 0
  for (let i=1; i<P.length; i++) {
    const [a,b,e] = P[i-1], [u,v,w] = P[i]
    if (z<v) continue
    const k = (z-b)/(v-b)
    return a+(u-a)*k+(e+(w-e)*k)*(x/.265)**2
  }
}

// Solo vertici visibili. Applichiamo le matrici che il gioco invia alla scheda.
function campioni(g) {
  const { position, ossa4, pesi4 } = g.attributes
  const visibili = new Set()
  const idx = g.index.array
  for (let i=0; i<idx.length; i+=3) if (idx[i] !== idx[i+1] && idx[i] !== idx[i+2]) {
    visibili.add(idx[i]); visibili.add(idx[i+1]); visibili.add(idx[i+2])
  }
  const v = new Float32Array(position.count*3)
  const nomi = OSSA.concat('Spalla','Spalla').map(s => /_(Foot|Calf)$/.test(s) ? s : s.replace(/^[LR]_/,'').replace(/Finger.*/,'Dita'))
  return (telo, scartoX, scartoZ, suolo) => {
    const ris = {}
    for (const i of visibili) {
      const px = position.getX(i), py = position.getY(i), pz = position.getZ(i)
      let x=0, y=0, z=0, peso=0, nome
      for (let j=0; j<4; j++) {
        const w = pesi4.getComponent(i,j)
        if (!w) continue
        const q = ossa4.getComponent(i,j), o = 12*q
        if (w>peso) { peso=w; nome=nomi[q] }
        x+=w*(D[o]*px+D[o+1]*py+D[o+2]*pz+D[o+3])
        y+=w*(D[o+4]*px+D[o+5]*py+D[o+6]*pz+D[o+7])
        z+=w*(D[o+8]*px+D[o+9]*py+D[o+10]*pz+D[o+11])
      }
      const h = telo ? piano(x+scartoX,z+scartoZ) : suolo(x,z)
      if (telo) { v[i*3]=x+scartoX; v[i*3+1]=y; v[i*3+2]=z+scartoZ }
      ris[nome] = Math.min(y-h, ris[nome] ?? Infinity)
    }
    // Il traverso è stretto. Alle distanze maggiori un solo triangolo
    // può coprirlo per intero senza che nessun vertice lo sfiori.
    if (telo) for (let t=0; t<idx.length; t+=3) {
      for (let l=0; l<3; l++) {
        const a = idx[t+l]*3, b = idx[t+(l+1)%3]*3
        if (v[a+2] > .55 || v[b+2] <= .55) continue
        const k = (.55-v[a+2])/(v[b+2]-v[a+2])
        const x = v[a]+k*(v[b]-v[a]), y = v[a+1]+k*(v[b+1]-v[a+1])
        const n = x>0 ? 'L_Calf' : 'R_Calf'
        if (Math.abs(x)<.265) ris[n] = Math.min(ris[n],y-.351)
      }
    }
    return Object.fromEntries(Object.entries(ris).map(([nome,v])=>[nome,Math.round(v*1000)]))
  }
}

for (const d of persone) {
  const spec = vesti(d.tipo,d.seme,d), telo = d.fa==='sdraio'
  const talloni = !telo && controlloTalloni(spec)
  const campi = [0,1,2,3].map(l=>campioni(cuci([{ ...spec,riga:0 }],l)))
  for (const [liv,campo] of campi.entries()) for (const pendenza of (!telo && liv===0 ? [0,-.045,.045] : [0])) {
    const c = new Corpo(new Posa(spec.forma,spec.scala),d.seme)
    calza(c,spec,{ gente:[{ corpo:c, spec, liv }] })
    c.suolo = (x,z) => z*pendenza
    if (!telo) { c.y = .02; c.giro=d.giro }
    const min={}, max={}, passi=[]
    const nuca = d.m?.fa === 'nuca' && controlloNuca(spec,liv)
    for (let j=0; j<=(nuca ? 810 : 144); j++) {
      c.punte = 0
      AZIONI[d.fa](c,j/30,d.m)
      c.quadro(1/30,0)
      if (nuca) nuca(c,j)
      if (talloni) talloni(c,j)
      const a = INDICE.L_Foot*3, b = INDICE.R_Foot*3
      passi.push((c.posa.P[a]-c.posa.P[b])*c.k)
      if (j % (nuca ? 135 : telo ? 36 : 18) !== 0) continue
      const r = campo(telo,-.02*Math.sin(d.giro),.02*Math.cos(d.giro),c.suolo)
      for (const [k,v] of Object.entries(r)) {
        min[k] = Math.min(min[k] ?? Infinity,v)
        max[k] = Math.max(max[k] ?? -Infinity,v)
      }
    }
    const apertura = Math.max(...passi)-Math.min(...passi)
    const nome = `${d.tipo} ${d.seme} L${liv} pendenza ${pendenza}`
    const entro = (k,a,b) => assert(min[k]>=a && max[k]<=b, `${nome} ${k} (${min[k]}…${max[k]} mm) fuori da [${a},${b}]`)
    entro('Pelvis',-11,11)
    const piedi = telo ? ['L_Calf','R_Calf'] : ['L_Foot','R_Foot']
    if (telo) {
      // Sulla sdraio si appoggiano polpacci e bacino. Con le mani
      // dietro la nuca è il cappuccio o il gomito a fare da cuscino.
      assert(apertura<.001)
      for (const k of piedi) entro(k,-10,liv ? 15 : 10)
      assert(Math.min(...Object.values(min)) >= -15, nome+' attraversa la tela')
      assert(Math.min(max.Head,max.Spine2,max.Forearm) < 38, nome+' schiena sospesa')
    } else {
      assert(apertura>.48 && apertura<.6, nome+' ampiezza della spazzata')
      for (let j=1; j<passi.length; j++) assert(Math.abs(passi[j]-passi[j-1]) < .03, nome+' scatto dei talloni')
      for (const k of piedi) entro(k,pendenza ? -15 : -4,pendenza ? 15 : 4)
      entro('Dita',-12,12)
      entro('Forearm',-14,22)
      entro('Head',-6,22)
    }
    console.log(nome, ['Pelvis',...piedi,'Head'].map(k => k+' '+min[k]+'…'+max[k]).join(' / '), 'apertura',Math.round(apertura*1000))
  }
}
