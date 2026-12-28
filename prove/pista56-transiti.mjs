// node prove/pista56-transiti.mjs. Le stesse fasce viste in entrambe le direzioni
// sul tracciato e rilievo di Saxner II. Poi sosta, ripartenza e caduta a distanza.
import assert from 'node:assert/strict'
import { Scene, Vector3, Quaternion } from 'three'
import { banco } from './gente-scende.mjs'
import { pista56 } from './pista56-copione.js'

const { AFFOLLA } = await banco.usa('affollamento.js')
const { metti, qualita } = await banco.usa('qualita.js')
const via = banco.percorsi.find(p => p.nome === 'Saxner II')
async function attore(i) {
  const A = new banco.AltriSciatori({ scena: new Scene(), percorsi: [via], quanti: 1+i, altezza: banco.altezza })
  A.corpi.Q.quanti = 0
  await new Promise(r => setImmediate(r))
  return { A, ...pista56(A, 150, i) }
}
function verifica(n) {
  assert(n.g.position.toArray().every(Number.isFinite) && n.g.quaternion.toArray().every(Number.isFinite))
  const w = n.maglie[0].morphTargetInfluences
  assert(w.every(Number.isFinite))
  for (let k=1; k<=2; k++) assert.deepEqual(n.maglie[k].morphTargetInfluences,w)
}
for (const livello of ['media','ultra','leggera','alta']) {
  metti(livello)
  for (const f of qualita.avvisi()) f()
  for (const i of [0,3]) {
    const { A, n, passo } = await attore(i)
    assert.equal(n.tavola, i===3)
    const vicino = AFFOLLA.vicino, medio = AFFOLLA.medio
    const p = new Vector3(), q = new Quaternion()
    let h = 0, v = 0, giro = 0, blocchi = 0, cambi = 0
    for (let f=-60; f<1200; f++) {
      const dt = 1/60, distanza = vicino - 14 + (medio + 28 - vicino) * (.5-.5*Math.cos(f*2*Math.PI/600))
      const lento = !!n.va
      p.copy(n.g.position); q.copy(n.g.quaternion)
      passo(dt, distanza)
      if (f<0) continue
      verifica(n)
      if (lento !== !!n.va) cambi++
      const velocita = p.distanceTo(n.g.position)/dt
      if (velocita < .01) blocchi++
      v = Math.max(v, velocita)
      giro = Math.max(giro, q.angleTo(n.g.quaternion)/dt * 180/Math.PI)
      h = Math.max(h, Math.abs(n.g.position.y - .03 - A.altezza(n.x,n.z)))
    }
    console.log(livello, i ? 'tavola' : 'sci', { blocchi, cambi, v, giro, h })
    assert(cambi===4 && !blocchi)
    assert(v<20 && giro<450 && h<.08)
    A.togli()
  }
}
metti('media')
for (const f of qualita.avvisi()) f()
for (const i of [0,3]) {
  const { A, n, passo } = await attore(i)
  for (let j=0; j<120; j++) passo(1/60)
  A.inPiedi(n, 2.4, 'riposa')
  const qui = n.g.position.clone()
  let mosse = 0
  for (let j=0; j<120; j++) {
    const w = n.maglie[2].morphTargetInfluences.slice()
    passo(1/60); verifica(n)
    assert(n.g.position.distanceTo(qui)<.01, 'Piedi fermi alla sosta')
    if (w.some((u,k) => Math.abs(u-n.maglie[2].morphTargetInfluences[k])>1e-6)) mosse++
  }
  assert(mosse>10)
  for (let j=0; j<270; j++) { passo(1/60); verifica(n) }
  assert(n.stato==='scia' && n.g.position.distanceTo(qui)>.3)
  A.butta(n, 1, n.x-2.4, n.z)
  n.cade = A.caduta('faccia')
  n.daSolo = true
  for (let j=0; j<240; j++) {
    passo(1/60); verifica(n)
    if (n.giu) assert(!n.va, 'Nessuna interpolazione lenta nella caduta')
  }
  assert(!n.giu && n.va)
  console.log(i ? 'tavola' : 'sci', 'sosta in movimento per', mosse, 'quadri, ripartenza, caduta, rialzata')
  A.togli()
}
