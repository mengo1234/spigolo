// Posizione del gruppo disegnato su Saxner II. La camera passa più volte
// fra le fasce. Le decisioni rallentano anche se il browser disegna a 60 Hz.
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { pista56 } from './pista56-copione.js'

// --prima riproduce 7d16bf23. --previsione isola il vecchio raccordo
// visivo mantenendo la correzione di Classe.segue.
const prima = ['--prima', '--previsione'].includes(process.argv[2])
if (prima) {
  const sorgenti = new Map()
  for (const nome of ['gente-pista.js', 'scuola-sci.js']) {
    if (nome === 'scuola-sci.js' && process.argv[2] === '--previsione') continue
    const url = new URL('../src/' + nome, import.meta.url)
    sorgenti.set(url.href, execFileSync('git', ['show', '7d16bf23:src/' + nome]))
  }
  registerHooks({ load(url, ctx, next) {
    const r = next(url, ctx)
    return sorgenti.has(url) ? { ...r, source: sorgenti.get(url) } : r
  } })
}
const { banco } = await import('./gente-scende.mjs')
const { Classe } = await banco.usa('scuola-sci.js')
const { metti, qualita } = await banco.usa('qualita.js')
const via = banco.percorsi.find(p => p.nome === 'Saxner II')
for (const livello of ['media','ultra']) for (const intervalli of [[1/60],[1/12],[.012,.09,.04,.034,.08,.019]]) {
  metti(livello)
  for (const f of qualita.avvisi()) f()
  const A = new banco.AltriSciatori({ scena: new Scene(), percorsi: [via], quanti: 1, altezza: banco.altezza })
  A.corpi.Q.quanti = 0
  await new Promise(r=>setImmediate(r))
  const { n, passo } = pista56(A, 150)
  n.ruolo = 'allievo'
  const m = { ...n, s: 80, v: 4.3, vc: 4.3, stato: 'scia', vivo: true }
  ;[m.x,m.z] = A.dove(m,m.s)
  const K = new Classe({G:A}, 'grandi', m, [n])
  K.avvia()
  n.fuori = 0
  const p = new Vector3()
  let retro = 0, picco = 0, cambio = 0, velocita = 0, passaggi = 0
  for (let t=0,i=0;t<30;i++) {
    const dt = intervalli[i % intervalli.length]
    t += dt
    m.s += m.vc * dt
    ;[m.x,m.z] = A.dove(m,m.s)
    K.punto(m.x,m.z,m.s)
    p.copy(n.g.position)
    // Ferma per un secondo la classe con un ostacolo apparso quando
    // le decisioni sono diradate. Poi riprendi la discesa.
    if (t >= 11.6 && t < 12.6) { n.turno = 0; n.ostacolo = true; n.passaDi = 1; n.steso = 0 }
    else if (t >= 12.6 && t < 12.9) n.ostacolo = false
    const lontano = !!n.va
    passo(dt, 5 + 72.5*(1+Math.cos(2*Math.PI*t/6)))
    if (t<1) continue
    const l = p.distanceTo(n.g.position)
    assert.ok(Number.isFinite(l))
    const discesa = (n.g.position.x-p.x)*Math.sin(n.yaw) + (n.g.position.z-p.z)*Math.cos(n.yaw)
    if (t >= 11.6 && t < 13.1) retro = Math.max(retro, -discesa/dt)
    picco = Math.max(picco,l)
    velocita = Math.max(velocita,l/dt)
    if (lontano !== !!n.va) { passaggi++; cambio = Math.max(cambio,l) }
  }
  console.log(livello,intervalli.length===1 ? 1/intervalli[0] : 'misti',{passaggi,picco,cambio,velocita,retro})
  assert.ok(passaggi >= 8)
  if (!prima) assert.ok(retro < .005, 'arretramento in m/s ' + retro)
  if (!prima) assert.ok(velocita < 8, "picco in m/s " + velocita)
}
