// node prove/mondo-polsi.mjs [--misura] · massimi in gradi o mm a 60 Hz.
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { Vector3 } from 'three'
import assert from 'node:assert/strict'
const { Anima } = await import('../src/anima.js')
const { Racchette } = await import('../src/racchette.js')
const misura = process.argv.includes('--misura')
const limiti = {
  curva:  { guanto: 8.5, spalla: 4.8, avambraccio: 4.9, relativo: 9, polso: 80, centro: 70 },
  spinta: { guanto: 11, spalla: 9, avambraccio: 10, relativo: 9, polso: 100, centro: 40 },
  rapida: { guanto: 17, spalla: 16, avambraccio: 18, relativo: 15, polso: 175, centro: 68 }
}
const rad = 180 / Math.PI

for (const modo of ['curva','spinta','rapida']) {
  const a = new Anima(), r = new Racchette()
  a.gioco = true
  const contatti = [0,0], impulsi = []
  const prima = {}, max = {}, frame = {}
  function nota(n, v, f) {
    assert(Number.isFinite(v), modo+' '+n+' '+f)
    if (v > (max[n] ?? -Infinity)) { max[n] = v; frame[n] = f }
  }
  for(let f = 0; f <= 120; f++) {
    const curva = modo === 'curva'
    const spigolo = curva ? 47 * Math.sin(2*Math.PI*f/60) : 0
    if (!curva && (f === 12 || f === 72)) r.batti(modo === 'rapida' ? 1 : 0)
    if (r.passo(null,1/60)) impulsi.push(f)
    const p = a.passo(posaIdeale(spigolo), {spigolo,v:curva?21:4, gradi:curva?16:5,vy:0,mondo:true,racchette:r},1/60)
    tu.applica(p)
    for (let i=0; i<2; i++) {
      const A = tu.atleta, b = A.braccia[i], g = tu.guanti[i], l = i?'R':'L', mano = g.mano, asta = tu.bastoni[i]
      const v = b.polso.clone().sub(b.gomito), o = A.W[l+'_UpperArm']
      assert(Math.abs(v.length()-A.lun.av)<1e-6 && Math.abs(b.gomito.distanceTo(o.p)-A.lun.om)<1e-6)
      const presa = new Vector3().setFromMatrixPosition(tu.dita.dove(i,'bastone'))
      assert(asta.position.distanceTo(presa)<1e-6 && asta.quaternion.angleTo(mano.quaternion)<1e-6)
      nota('piega',new Vector3(0,0,-1).applyQuaternion(mano.quaternion).angleTo(v)*rad,f)
      if(Math.abs(tu.punti.punte[i].y-.03)<.001 && Math.max(p.spinge,p.punta[i])>.74)contatti[i]++
      nota('neve',1000*(.03-tu.punti.punte[i].y),f)
      for (const [k,q] of Object.entries({guanto:mano.quaternion, spalla:o.D, avambraccio:A.W[l+'_Forearm'].D, relativo:g.polso.quaternion.clone().invert().multiply(mano.quaternion), linea:tu.punti.assS, polso:b.polso, centro:o.p})) {
        if(prima[k+i]) nota(k, k==='polso'||k==='centro' ? q.distanceTo(prima[k+i])*1000 : q.angleTo(prima[k+i])*rad,f)
        prima[k+i] = q.clone()
      }
    }
  }
  console.log(modo,{contatti,impulsi},Object.fromEntries(Object.entries(max).map(([k,v])=>[k,v.toFixed(2)+'@'+frame[k]])))
  if (misura) continue
  assert.deepEqual(impulsi, modo === 'curva' ? [] : modo === 'rapida' ? [18,78] : [23,83])
  assert(Math.min(...contatti) >= 3, 'appoggio assente '+modo)
  for (const [k,v] of Object.entries({ ...limiti[modo], piega: 35, linea: 2.1, neve: .01 })) {
    assert(max[k] <= v, modo+' '+k+' '+max[k]+' al fotogramma '+frame[k])
  }
}

// Inverti il braccio letto in due fotogrammi consecutivi. Nessun recupero
// della posa automatica deve modificare il comando della fotocamera.
const a = new Anima()
a.gioco = true
for (const x of [.48,-.48]) {
  const braccia = { sopraS: [-.4,-.7,.6], sopraD: [.4,-.7,.6], sottoS: [-.2,.1,.97], sottoD: [x,.1,.87] }
  const p = a.passo({ ...posaIdeale(0), braccia }, {spigolo:0, v:4, gradi:16, vy:0}, 1/60)
  assert(!p.paliAutomatici)
  tu.applica(p)
  const b = tu.atleta.braccia[1]
  assert(b.polso.clone().sub(b.gomito).normalize().distanceTo(new Vector3(x,.1,-.87).normalize()) < 1e-6)
}
