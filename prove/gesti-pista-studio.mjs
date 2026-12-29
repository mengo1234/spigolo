// PORTA=5420 CHROME=… node prove/gesti-pista-studio.mjs uscita.jpg
// Usare lo stesso file sui due server, uno alla volta. CELLE contiene
// [gesto, fotogramma a 60 Hz, azimut in gradi, distanza, quota, persona].
import { arcoPista } from './arco-pista.mjs'
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'

// Con PRESA=1 la settima colonna sceglie la mano e l'ottava
// l'altezza dell'inquadratura rispetto al polso. Senza lato resta il campo largo.
const presa = process.env.PRESA === '1'
const celle = process.env.CELLE ? JSON.parse(process.env.CELLE) : presa ? [
  ['curva', 28, -40, .51, 1, 0, 'R', .2], ['curva', 28, 99, .61, 1, 1, 'L', -.1],
  ['saluta', 38, -40, 3.8, 1.03, 1], ['indicaS', 47, 42, .61, 1, 0, 'L'],
  ['spinta', 11, 76, 3.5, 1.04], ['spinta', 31, 76, 3.5, 1.04],
] : [
  ['afferra', 28, -50], ['afferra', 42, -50], ['afferra', 60, -50],
  ['saluta', 33, -30], ['indicaS', 46, 26], ['esulta', 43, -30],
]
// I fotogrammi partono dallo stesso script anche quando il server è quello precedente.
const archi = celle.map(([nome, fine]) => {
  const liv = ['scuola', 'paralleli', 'arco'].indexOf(nome)
  return liv < 0 ? null : Array.from({ length: fine + 60 }, (_,j) => arcoPista(liv,(j-60)/60,liv === 0 ? .45 : 1))
})
const b = await puppeteer.launch({
  executablePath: process.env.CHROME, headless: true, protocolTimeout: 200000,
  args: ['--use-angle=' + (process.env.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const p = await b.newPage(), errori = []
  p.on('pageerror', e => errori.push(e.message))
  await p.goto(`http://127.0.0.1:${process.env.PORTA || 5420}/prove/gente.html`)
  await p.waitForFunction('window.pronto', { timeout: 120000 })
  const { jpg, pose } = await p.evaluate(async (celle, col, w, h, tavola, archi) => {
    const { A, S, F, x0, y0, z0 } = window.palestra, C = A.corpi
    const foglio = document.createElement('canvas'), pose = []
    foglio.width = col * w; foglio.height = Math.ceil(celle.length / col) * h
    const g = foglio.getContext('2d')
    const adulti = A.lista.filter(n => !n.bimbo && !!n.tavola === tavola && n.ruolo !== 'maestro')
    if (!adulti.length) throw Error('Nessun figurante con questa attrezzatura')
    for (const n of A.lista) A.spegni(n)
    C.Q.quanti = 1; C.Q.fine = 10
    for (const [i, [nome, frame, az = -40, d = 4.1, y = 1, persona = 0, lato, alzo = .14]] of celle.entries()) {
      const n = adulti[persona % adulti.length], arco = archi[i]
      const spinta = nome === 'spinta', curva = nome === 'curva', lamina = tavola && nome === 'lamina'
      const salto = ['esulta', 'afferra', 'volo'].includes(nome)
      n.indole = salto ? 'giocoliere' : nome === 'saluta' ? 'curioso' : nome === 'sbraccia' ? 'imbranato' : 'esperto'
      A.parte(n, 0, 10, A.livello(n))
      Object.assign(n, { x: x0, z: z0, vc: 9, curva: 0, frenata: 0, plow: 0, spinta: 0, molla: 0, alto: 0, v: 9 })
      if (spinta) Object.assign(n, { vc: 3.2, v: 3.2, liv: 2, spinta: 1 })
      if (curva) n.curva = .56
      if (arco) Object.assign(n, arco[0].n)
      if (lamina) Object.assign(n, { vc: 12, v: 12, liv: 2, tipo: 'esperto' })
      n.g.visible = true
      A.posa(n, x0, z0, 0)
      A.muovi(n, 0, 0, 0, 0)
      for (let tentativo = 0; tentativo < 100 && !n.corpoVero; tentativo++) {
        C.veste(n, n.stoffa ?? F.corporatura(n.i, n.taglia), d, 1 / 60)
        C.fine()
        await (C.lavoro ?? new Promise(r => setTimeout(r, 10)))
      }
      const o = n.corpoVero
      if (!o) throw Error('Corpo assente')
      o.stile = o.peso = o.passo = null
      C.giro = 0
      for (let f = -60; f < frame; f++) {
        const dt = 1 / 60
        if (!f) {
          if (salto) n.salto = { t: 0, su: 1, giro: 0, posa: nome === 'volo' ? 'sbraccia' : nome }
          else if (!spinta && !curva && !lamina && !arco) A.mente.fa(n, nome, 1.65)
        }
        if (n.gesto && (n.gesto.t += dt) > n.gesto.dura) n.gesto = null
        if (n.salto) A.mente.salta(n, dt)
        if (nome === 'sbraccia') n.sbilancia = f < 0 ? 0 : Math.max(0, 1.1 - f * dt)
        A.posa(n, x0, z0, n.gira || 0)
        n.g.position.y += n.alto
        if (spinta) n.g.translateZ(f * dt * n.vc)
        if (arco) {
          const campione = arco[f+60]
          Object.assign(n, campione.n)
          A.muovi(n, ...campione.mosse)
        } else if (lamina) {
          const c = n.curva = 1.07 * Math.sin(Math.PI * f / 60)
          A.muovi(n, 0, 0, 0, 0, { condD: Math.max(0,c), condS: Math.max(0,-c), alto: .6 * (1-Math.abs(c))**2 })
        } else A.muovi(n, n.curva, 0, 0, n.molla)
        C.veste(n, n.stoffa, d, dt)
        C.fine()
      }
      const a = az * Math.PI / 180
      S.r.setPixelRatio(1); S.r.setSize(w, h, false); S.c.fov = 34; S.c.near = .045; S.c.aspect = w / h
      S.c.updateProjectionMatrix()
      S.c.position.set(x0 + Math.sin(a) * d, y0 + y + d * .14, z0 + Math.cos(a) * d)
      S.c.lookAt(x0, y0 + y, z0)
      if (spinta) {
        const centro = n.g.localToWorld(S.c.position.clone().set(0,y,0))
        S.c.position.set(Math.sin(a)*d, alzo*d, Math.cos(a)*d).add(centro)
        S.c.lookAt(centro)
      }
      if (lato) {
        const { INDICE } = await import('/src/persone-corpo.js')
        const polso = o.P.punto(S.c.position.clone(), INDICE[lato + '_Hand'])
        const dito = o.P.punto(S.c.position.clone(), INDICE[lato + '_Finger2'])
        const centro = o.g.localToWorld(lamina
          ? o.P.punto(S.c.position.clone(), INDICE[lato + '_Forearm'])
          : polso.lerp(dito, .87))
        S.c.position.set(Math.sin(a)*d, alzo*d, Math.cos(a)*d).add(centro)
        S.c.lookAt(centro)
      }
      S.mondo.aggiorna(S.c, S.casa, S.t); S.r.render(S.s, S.c)
      const xx = i % col * w, yy = (i / col | 0) * h
      g.drawImage(S.r.domElement, xx, yy)
      const et = nome + ' · ' + (frame / 60).toFixed(2) + ' s'
      g.font = '600 16px sans-serif'; g.fillStyle = '#091d2ec0'; g.fillRect(xx + 8, yy + 8, g.measureText(et).width + 16, 25)
      g.fillStyle = '#fff'; g.fillText(et, xx + 16, yy + 26)
      pose.push({ nome, frame, i: n.i, livello: o.L, quota: n.alto, posa: n.gesto?.nome })
      A.spegni(n)
    }
    return { jpg: foglio.toDataURL('image/jpeg', .95), pose }
  }, celle, +(process.env.COLONNE ?? 3), +(process.env.L ?? 500), +(process.env.A ?? 560), process.env.TAVOLA === '1', archi)
  if (errori.length) throw Error(errori.join('\n'))
  console.table(pose)
  writeFileSync(process.argv[2], Buffer.from(jpg.split(',')[1], 'base64'))
} finally { await b.close() }
