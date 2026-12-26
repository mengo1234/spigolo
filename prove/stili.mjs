// CELLE='[["velocista"],["curioso","saluta"]]' node prove/stili.mjs uscita.jpg → foto da vicino di caratteri e gesti (server acceso; PORTA, CHROME)
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
import { CARATTERI } from '../src/cervello.js'

const celle = process.env.CELLE ? JSON.parse(process.env.CELLE) : [
  ['velocista'], ['curioso', 'saluta'], ['prudente', 'sguardo'], ['giocoliere', 'salto'],
]
if (!Array.isArray(celle) || !celle.length) throw Error('CELLE deve contenere almeno un soggetto')
for (const [i, cella] of celle.entries()) {
  if (!Array.isArray(cella) || !Object.hasOwn(CARATTERI, cella[0])) {
    throw Error(`CELLE, soggetto ${i + 1}, carattere sconosciuto «${cella?.[0]}». Valori ammessi ${Object.keys(CARATTERI).join(', ')}`)
  }
}
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, protocolTimeout: 100000, args: ['--enable-gpu', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/404|GPU stall|fabbrica/.test(m.text()) && console.log(m.text().slice(0, 500)))
  await p.goto(`http://127.0.0.1:${process.env.PORTA}/prove/gente.html`); await p.waitForFunction('window.pronto', { timeout: 60000 })
  const u = await p.evaluate(async (celle, col, w, h) => {
    const { A, S } = window.palestra, V = document.createElement('canvas'); V.width = col * w; V.height = Math.ceil(celle.length / col) * h; const g = V.getContext('2d'); A.corpi.Q.quanti = 1; A.corpi.Q.tieni = 14; A.corpi.Q.entra = 18; A.corpi.Q.fine = 0; A.fermiPronti = false; A.soste = null; A.cervelloFermo = true
    for (const o of A.lista) { A.spegni(o); o.ruolo0 = o.ruolo; o.ruolo = 'x' }
    const pausa = () => new Promise((r) => setTimeout(r, 3)), P = A.percorsi[0]
    for (const [i, [tipo, gesto, fase]] of celle.entries()) {
      const adulti = A.lista.filter((o) => !o.bimbo && o.ruolo0 !== 'allievo' && o.ruolo0 !== 'maestro'), n = adulti[i % adulti.length]; n.indole = tipo; for (const o of A.lista) A.spegni(o)
      A.parte(n, 0, 60, A.livello(n)); n.vc = n.v; n.scarto = n.blend = 0; [n.x, n.z] = A.dove(n, n.s); const d = { x: 0, z: 0, v: 0, rotta: 0, a: true }
      const passi = async (k) => { for (let j = 0; j < k; j++) { d.x = n.x + 5; d.z = n.z; n.trucco = 99; n.inciampa = 99; if (gesto === 'sguardo') n.sguardo = 1.1; if (gesto === 'salto' && !n.salto && j === k - 40) { n.salto = { t: 0, su: 1, giro: 1, posa: 'esulta' } } if (gesto && !['sguardo', 'salto'].includes(gesto)) { n.gesto = { nome: gesto, t: 0.5 + (j % 30) / 60, dura: 3 }; if (gesto === 'sbraccia') n.sbilancia = 1 } A.passo(1 / 60, d); if (!n.corpoVero) await pausa(); else if (j % 8 === 0) await pausa() } }
      n.x = A.dove(n, n.s)[0]; n.z = A.dove(n, n.s)[1]; await passi(20); for (let q = 0; q < 300 && !n.corpoVero; q++) { n.s = 60; A.passo(1 / 60, { ...d, x: n.x + 5, z: n.z }); await new Promise((r) => setTimeout(r, 8)) } n.s = 50; await passi(60 + (fase ?? 0))
      const a = n.yaw + 0.75, D = 4.6; S.r.setPixelRatio(1); S.r.setSize(w, h, false); S.c.fov = 30; S.c.aspect = w / h; S.c.near = 0.05; S.c.updateProjectionMatrix(); S.c.position.set(n.x + Math.sin(a) * D, n.g.position.y + 1.5, n.z + Math.cos(a) * D); S.c.lookAt(n.x, n.g.position.y + 0.9, n.z); S.mondo.aggiorna(S.c, S.casa, S.t); S.r.render(S.s, S.c)
      g.drawImage(S.r.domElement, i % col * w, (i / col | 0) * h); g.font = '600 16px sans-serif'; g.lineWidth = 4; g.strokeStyle = '#fff'; g.strokeText(`${tipo} ${gesto ?? ''}`, i % col * w + 6, (i / col | 0) * h + 18); g.fillStyle = '#000'; g.fillText(`${tipo} ${gesto ?? ''} ${n.corpoVero ? '' : '(leggero)'}`, i % col * w + 6, (i / col | 0) * h + 18)
    }
    return V.toDataURL('image/jpeg', 0.9)
  }, celle, +(process.env.COLONNE ?? 4), +(process.env.L ?? 480), +(process.env.A ?? 560))
  writeFileSync(process.argv[2], Buffer.from(u.split(',')[1], 'base64'))
} finally { await b.close() }
