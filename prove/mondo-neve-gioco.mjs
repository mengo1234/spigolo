// Ripresa nel mondo aperto. Stesso script per i due server, stesso Mac.
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.argv[2]
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true,
  protocolTimeout: 600000, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=metal'] })
try {
  const p = await b.newPage(), errori = []
  p.setDefaultTimeout(300000)
  p.on('pageerror', e => { errori.push(e.message); console.error(e.stack) })
  await p.setViewport({ width: 1920, height: 1080 })
  await p.evaluateOnNewDocument(() => localStorage.setItem('spigolo', JSON.stringify({
    pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', voce: false,
    qualita: 'ultra', opz: { upscaling: 'spento' }
  })))
  await p.goto('http://127.0.0.1:5410/')
  await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'")
  await p.evaluate(() => {
    const s = __s.scena
    s.scegli('ultra')
    s.bloccaQualita = true
    s.disegna = () => {}
    document.getElementById('giretto').click()
  })
  await p.waitForFunction("document.body.dataset.schermo === 'sci' && window.__s.S?.R?.extra")
  p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errori.push(m.text()) })
  await p.evaluate(async () => {
    const s = __s.scena, M = s.ap, f = s.meteoAp.fiocchi
    __s.S.fase = 'foto'; s.passo = () => {}; s.tu.gruppo.visible = false
    M.prepara(-538,-500); await M.pronto
    M.cielo.auto = false
    // Identici semi dei fiocchi, senza cambiare il generatore del resto del mondo.
    const a = f.g.getAttribute('seme')
    let seme = 27012
    for (let i=0; i<a.array.length; i++) {
      seme = (Math.imul(seme,1664525)+1013904223) >>> 0
      a.array[i] = seme / 4294967296
    }
    a.needsUpdate = true
  })
  for (const vista of ['confine','corsa']) {
    const log = []
    for (let i=-6; i<20; i++) {
      const { jpeg, ...dati } = await p.evaluate(async (vista,i) => {
        const { qualita } = await import('/src/qualita.js')
        const { ARIA_BOSCO } = await import('/src/alberi.js')
        const s = __s.scena, M = s.ap, c = s.c, f = s.meteoAp.fiocchi, gl = s.r.getContext()
        const corsa = vista === 'corsa', ora = corsa ? 16 : 12, v = corsa ? 18 : 0
        const a = Math.PI/3, dx = Math.sin(a), dz = -Math.cos(a), dt = 1/60
        const t = corsa ? (i+6)*dt : 1000+(i-10)*dt
        const x = -538+dx*v*t, z = -500+dz*v*t, y = M.altezza(x,z)+1.8
        if (i===-6) {
          M.cielo.meteo('nevicata',0); M.cielo.ora(ora,0)
          M.nevicata.imposta({posata:.45,pista:.45,fuori:.45,addosso:.45})
          f.u.uVia.value.set(0,0,0)
        }
        c.position.set(x,y,z); c.fov = 62; c.near = .15; c.updateProjectionMatrix()
        c.lookAt(x+dx,y,z+dz); c.updateMatrixWorld()
        M.aggiorna(c,{x,y,z},100+(i+6)*dt)
        ARIA_BOSCO.uChi.value.set(0,-1e4,0,0)
        const vy = v ? (y-M.altezza(x-dx*v*dt,z-dz*v*dt)-1.8)/dt : 0
        const start = performance.now()
        // Vento nullo per isolare il moto relativo della camera e il cambio di ciclo.
        f.aggiorna(dt,c,t,M.cielo.T.neve,s.meteoAp.vel.set(dx*v,vy,dz*v),0)
        s.ritrae(); gl.finish()
        const ms = performance.now()-start, tela = s.r.domElement
        return { t,x,y,z,ora:M.cielo.ora(),meteo:M.cielo.meteo(), livello:qualita.nome,
          su:!!s.ingrandita, dimensioni:[tela.width,tela.height], n:f.g.instanceCount,
          ms, calls:s.r.info.render.calls, triangles:s.r.info.render.triangles,
          jpeg:i<0 ? null : tela.toDataURL('image/jpeg',.98) }
      },vista,i)
      if (i<0) continue
      assert.equal(dati.livello,'ultra'); assert.equal(dati.su,false)
      assert.equal(dati.meteo,'nevicata'); assert.ok(dati.n>0)
      assert.equal(dati.ora,vista==='corsa'?16:12)
      log.push(dati)
      writeFileSync(out+'/'+vista+'-'+String(i).padStart(2,'0')+'.jpg',Buffer.from(jpeg.split(',')[1],'base64'))
    }
    writeFileSync(out+'/'+vista+'.json',JSON.stringify(log,null,2))
    console.log(vista,log[10], 'mediana superiore ms',log.map(x=>x.ms).sort((a,b)=>a-b)[10])
  }
  assert.deepEqual(errori,[])
} finally { await b.close() }
