// Solo sui Mac, identico script sui due commit. PORTA=5410 CHROME=... node prove/bosco-specie-gioco.mjs prima
import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
const prefisso = process.argv[2] ?? 'specie'
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, protocolTimeout: 900000,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=' + (process.env.ANGOLO ?? 'metal')] })
try {
  const p = await b.newPage()
  const errori = []
  p.on('pageerror', e => errori.push(e.message))
  p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errori.push(m.text()) })
  await p.setViewport({ width: 1920, height: 1080 })
  await p.goto('http://127.0.0.1:' + (process.env.PORTA ?? 5410))
  await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 240000 })
  await p.evaluate(() => {
    const s = __s.scena
    s.scegli('ultra'); s.ingrandimento('spento'); s.bloccaQualita = true
    s.disegna = () => {}
    document.getElementById('giretto').click()
  })
  await p.waitForFunction("document.body.dataset.schermo === 'sci' && window.__s.S?.R?.extra", { timeout: 240000 })
  const vista = await p.evaluate(async () => {
    const sc = __s.scena, M = sc.ap
    __s.S.fase = 'foto'; sc.passo = () => {}
    sc.tu.gruppo.visible = false
    const x0 = -687, z0 = -626
    M.prepara(x0, z0); await M.pronto
    // Le stesse coordinate grezze su entrambe le versioni, dopo le esclusioni del gioco.
    const vivi = new Set(), chiave = (x, z) => Math.fround(x) + ',' + Math.fround(z)
    for (const f of M.boschi.foreste.values()) for (let k = 0; k < f.length; k += 5) vivi.add(chiave(f[k], f[k+2]))
    const alberi = [...M.alberiRilevati(x0-120, z0-120, 240)].filter(([x,z]) => vivi.has(chiave(x,z)))
    for (const [x,z,h,s] of alberi.sort((a,b) => Math.hypot(a[0]-x0,a[1]-z0)-Math.hypot(b[0]-x0,b[1]-z0))) {
      if (s !== 3 || h < 9 || h > 16) continue
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8, dx = Math.sin(a), dz = Math.cos(a)
        if (alberi.some(([u,v]) => {
          const t = (u-x)*dx + (v-z)*dz
          return t > 1 && t < 42 && Math.abs((u-x)*dz-(v-z)*dx) < 3
        })) continue
        if ([8,20,40].every(d => Math.abs(M.altezza(x+dx*d,z+dz*d)-M.altezza(x,z)) < d*.28)) return { x,z,h,dx,dz }
      }
    }
    throw Error('Nessuna latifoglia con vista libera')
  })
  console.log('Verificare stessa vista nei due log', vista)
  // Una sola scena per i due orari. Non cambiare seme o pianta fra le distanze.
  for (const ora of [12,16]) {
    await p.evaluate(ora => {
      const M = __s.scena.ap
      M.cielo.auto = false
        M.cielo.meteo('sereno',0)
      M.cielo.ora(ora,0)
    }, ora)
    for (const d of [.2,2,8,20,40,65,112]) {
      const { foto, ...dati } = await p.evaluate(async ({ x,z,h,dx,dz }, d) => {
        const sc = __s.scena, M = sc.ap, c = sc.c, u = x+dx*d, v = z+dz*d
        M.prepara(u,v); await M.pronto
        const y = M.altezza(u,v)+1.7
        c.position.set(u,y,v); c.fov = 62
        c.near = d < 1 ? .015 : .15; c.updateProjectionMatrix(); c.lookAt(x,d < 3 ? y : M.altezza(x,z)+h*.46,z); c.updateMatrixWorld()
        const { ARIA_BOSCO } = await import('/src/alberi.js')
        const { qualita } = await import('/src/qualita.js')
        if (qualita.livello !== 'ultra' || sc.ingrandita) throw Error('Profilo inatteso')
        const gl = sc.r.getContext(), ms = []
        for (let i = 0; i < 20; i++) {
          const t = performance.now()
          M.aggiorna(c, { x:u,y,z:v }, 100+i*.1)
          ARIA_BOSCO.uChi.value.set(0,-1e4,0,0); sc.ritrae(); gl.finish()
          if (i>=6) ms.push(performance.now()-t)
        }
        const { triangles, calls } = sc.r.info.render
        return { ms, ora:M.cielo.ora(), meteo:M.cielo.meteo(), livello:qualita.livello, foto: sc.r.domElement.toDataURL('image/jpeg',.965), triangles, calls, upscaling:sc.ingrandisce, larghezza:sc.r.domElement.width }
      }, vista, d)
      const file = prefisso+'-'+ora+'-'+d
      assert.equal(dati.ora,ora)
      assert.equal(dati.meteo,'sereno')
      if(prefisso.includes('/dopo-')){
        const prima=JSON.parse(readFileSync(file.replace('/dopo-','/prima-')+'.json','utf8'))
        assert.deepEqual(vista,prima.vista)
        assert.equal(dati.larghezza,prima.larghezza)
      }
      console.log(file, dati.triangles, dati.calls)
      writeFileSync(file+'.json',JSON.stringify({vista,d,...dati}))
      writeFileSync(file+'.jpg', Buffer.from(foto.split(',')[1], 'base64'))
    }
  }
  if (errori.length) throw Error(errori.join('\n'))
} finally { await b.close() }
