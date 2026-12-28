// Il gioco resta aperto nella stessa scheda. Esempio dalla radice con Vite attivo.
// PORTA=5410 APRE=ultra node prove/giro-fluido.mjs apri
// PORTA=5410 node prove/bordi-mac.mjs serie bosco
// PORTA=5410 node prove/giro-fluido.mjs chiudi
import puppeteer from 'puppeteer-core'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { writeFileSync } from 'node:fs'
const E = process.env, [comando,nome] = process.argv.slice(2), n = comando === 'serie' ? nome : E.POSTI
const [W,H] = (E.MISURA ??= '2560x1365').split('x').map(Number), dove = 'prove/uscite/fluido/'
if (!['bosco','festa','saxner','stazione'].includes(n)) throw Error('Scegli fra bosco, festa, saxner, stazione')
Object.assign(E, { POSTI:n, LIVELLO:'ultra', SU:'spento' })
const esegui = async (...arg) => (await promisify(execFile)(process.execPath, arg)).stdout
if (comando === 'serie') {
  const passo = async (...arg) => console.log(await esegui('prove/bordi-mac.mjs', ...arg))
  await passo('A', 'bordi-'+n+'-avvio')
  for (let i=1; i<=3; i++) {
    for (const p of ['A1','B1','B2','A2']) await passo(p[0], 'bordi-'+n+'-'+i+'-'+p)
    await passo('coppie', 'bordi-'+n+'-'+i)
  }
  await passo('foto')
  process.exit(0)
}
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + (E.SPIA ?? 9333), defaultViewport: null, protocolTimeout: 1200000 })
try {
  const p = (await b.pages()).find(q => q.url().includes(':' + (E.PORTA ?? 5410)))
  await p.bringToFront()
  const cd = await p.createCDPSession()
  await cd.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false })
  await p.evaluate(async (cmd,w,h) => {
    const { modo } = await import('/prove/bordi-foto.js')
    modo(cmd==='B')
    __giro.regola('ultra','spento')
    for (let k=0; k<25; k++) {
      await new Promise(resolve => requestAnimationFrame(resolve))
      const q = __giro.dati()
      if (q.tela[0]===w && q.tela[1]===h && q.disegna[0]===w && q.disegna[1]===h && q.campioni===4) return
      if (k===5) __s.scena.dimensiona()
    }
    throw Error('Risoluzione non raggiunta')
  },comando,W,H)
  if (comando==='A' || comando==='B') {
    // Conserva la stessa misura della finestra anche durante il collegamento
    // del copione comune. Lascia a lui tutta la misura, come negli altri giri.
    console.log(await esegui('prove/giro-fluido.mjs','giro',nome,nome.endsWith('avvio') ? '5' : '10'))
  } else if (comando==='foto' || comando==='coppie') {
    for (const moto of comando==='foto' ? [false,true] : [false]) {
      const { jpg, ...dati } = await p.evaluate(async (...a) => (await import('/prove/bordi-foto.js')).misura(...a), n, comando==='foto', moto)
      const via = dove + (jpg ? 'confronto-'+n+'-'+(moto?'moto':'fermo') : 'coppie-'+nome)
      if (jpg) for (const [k,tipo] of ['prima','dopo'].entries()) writeFileSync(via+'-'+tipo+'.jpg',Buffer.from(jpg[k].split(',')[1],'base64'))
      writeFileSync(via+'.json',JSON.stringify(dati,null,2))
      console.log(via, JSON.stringify(dati.differenza ?? dati))
    }
  }
} finally { b.disconnect() }
