// Ripresa nel mondo aperto. Stesso script per i due server, stesso Mac.
import puppeteer from 'puppeteer-core'
import { readFileSync, writeFileSync } from 'node:fs'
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
  const viste = [['albero',-445,-437,1.7,200],['bosco',-538,-500,1.8,60]]
  // Tre punti attorno allo stesso tronco rilevato, a quota di neve.
  const X = -445.92875, Z = -434.47125
  for (const azimut of [0,120,240]) {
    const a=azimut*Math.PI/180
    viste.push(['piede-'+azimut,X-1.6*Math.sin(a),Z+1.6*Math.cos(a),.9,azimut])
  }
  for (const [nome,x,z,h,angolo] of viste) {
    for (const ora of [12,16]) {
      const { jpeg, ...dati } = await p.evaluate(async (x,z,h,angolo,ora,piede) => {
        const s = __s.scena, M = s.ap, c = s.c, gl = s.r.getContext()
        const { qualita } = await import('/src/qualita.js')
        const { ARIA_BOSCO } = await import('/src/alberi.js')
        __s.S.fase = 'foto'
        s.passo = () => {}
        s.tu.gruppo.visible = false
        M.prepara(x,z)
        await M.pronto
        M.cielo.auto = false
        M.cielo.meteo('sereno',0)
        M.cielo.ora(ora,0)
        const y = M.altezza(x,z)+h, a = angolo*Math.PI/180
        c.position.set(x,y,z)
        c.fov = 62
        c.near = .15
        c.updateProjectionMatrix()
        if (piede) {
          const [u,v] = piede
          const tronco = [...M.alberiRilevati(u-.05,v-.05,.1)].find(([tx,tz,h])=>Math.hypot(tx-u,tz-v)<.03 && Math.abs(h-7.02)<.01)
          if (!tronco) throw Error('Albero di riferimento assente')
          c.lookAt(u,M.altezza(u,v)+.48,v)
        } else c.lookAt(x+Math.sin(a),y,z-Math.cos(a))
        c.updateMatrixWorld()
        const campioni = []
        for (let i=0;i<24;i++) {
          const t = performance.now()
          M.aggiorna(c,{x,y,z},100+i/60)
          ARIA_BOSCO.uChi.value.set(0,-1e4,0,0)
          s.ritrae()
          gl.finish()
          if (i>=8) campioni.push([performance.now()-t,s.r.info.render.calls,s.r.info.render.triangles])
        }
        const tela = s.r.domElement
        return { x,y,z,rotazione:c.quaternion.toArray(),ora:M.cielo.ora(),meteo:M.cielo.meteo(),gpu:s.macchina.gpu,
          livello:qualita.livello, su:!!s.ingrandita, dimensioni:[tela.width,tela.height],
          campioni, jpeg:tela.toDataURL('image/jpeg',.97) }
      },x,z,h,angolo,ora,nome.startsWith('piede-')?[X,Z]:null)
      const file = out+'-'+nome+'-'+ora
      console.log(file,JSON.stringify(dati))
      writeFileSync(file+'.json',JSON.stringify(dati))
      writeFileSync(file+'.jpg',Buffer.from(jpeg.split(',')[1],'base64'))
      assert.equal(dati.livello,'ultra')
      assert.equal(dati.su,false)
      assert.equal(dati.ora,ora)
      assert.equal(dati.meteo,'sereno')
      if(out.endsWith('/dopo')) {
        const prima=JSON.parse(readFileSync(file.replace('/dopo-','/prima-')+'.json','utf8'))
        for(const k of ['x','y','z','rotazione','dimensioni','ora','meteo','livello','su']) assert.deepEqual(dati[k],prima[k],k)
      }
    }
  }
  assert.deepEqual(errori,[])
} finally { await b.close() }
