// Chiama dopo "giro-fluido.mjs apri". Resta nella stessa scheda per tutti i passaggi.
import puppeteer from 'puppeteer-core'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { writeFileSync } from 'node:fs'
const E = process.env, [comando,nome] = process.argv.slice(2), n = E.POSTI
const [W,H] = E.MISURA.split('x').map(Number), dove = 'prove/uscite/fluido/'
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
    const { stdout } = await promisify(execFile)(process.execPath, ['prove/giro-fluido.mjs','giro',nome,nome==='avvio' ? '5' : '10'])
    console.log(stdout)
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
