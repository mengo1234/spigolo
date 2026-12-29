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
  p.on('console', m => { if (m.type()==='error' && !/404/.test(m.text())) errori.push(m.text()) })
  await p.evaluate(() => {
    const s = __s.scena
    __s.S.fase = 'foto'; s.passo = () => {}; s.tu.gruppo.visible = false
    s.ap.cielo.auto = false; s.ap.cielo.meteo('sereno',0)
    // Il gioco mostra il gruppo quando il giocatore si avvicina. Qui si muove la camera.
    __s.S.R.extra.giochi.percorsi.lista.find(v => v.id==='gnomi').gruppo.visible = true
  })
  for (const [nome,progressiva] of [['Stella',106],['Luna',182],['Abete',310]]) {
    for (const [vista,ora] of [['arrivo',12],['sentiero',12],['porta',12],['porta',16]]) {
      const { jpeg, ...dati } = await p.evaluate(async (nome,progressiva,vista,ora) => {
        const { qualita } = await import('/src/qualita.js')
        const { ARIA_BOSCO } = await import('/src/alberi.js')
        const s = __s.scena, M = s.ap, c = s.c, gl = s.r.getContext()
        const V = __s.S.R.extra.giochi.percorsi.lista.find(v => v.id==='gnomi')
        const casa = V.gruppo.getObjectByName('Ceppo '+nome)
        const {x:X,y:Y,z:Z} = casa.position, k = casa.scale.x
        const sn=Math.sin(casa.rotation.y), cs=Math.cos(casa.rotation.y)
        const locale = (u,v) => ({x:X+k*(cs*u+sn*v),z:Z+k*(cs*v-sn*u)})
        const porta = vista==='porta'
        const { x,z } = porta ? locale(0,3.8) : V.posto(progressiva-(vista==='arrivo'?26:5))
        M.prepara(x,z); await M.pronto
        if (M.cielo.ora() !== ora) M.cielo.ora(ora,0)
        // Il bersaglio è ancorato al terreno anche se si alza la soglia nella seconda versione.
        const base = M.altezza(X,Z), y = M.altezza(x,z)+1.62
        const mira = porta ? locale(0,1) : {x:X,z:Z}
        c.position.set(x,y,z); c.fov=porta?53:62; c.near=.12; c.updateProjectionMatrix()
        c.lookAt(mira.x,base+(porta ? .86 : 1.55)*k,mira.z); c.updateMatrixWorld()
        const gradini = []
        for (const u of [-.47,0,.47]) for (const [v,h] of [[1.14,.087],[1.44,.0435]]) {
          const a = locale(u,v)
          gradini.push(Y+h*k-M.altezza(a.x,a.z))
        }
        const campioni = []
        for (let i=0;i<16;i++) {
          const t = performance.now()
          M.aggiorna(c,{x,y,z},100+i/60)
          ARIA_BOSCO.uChi.value.set(0,-1e4,0,0)
          s.ritrae(); gl.finish()
          if (i>=8) campioni.push([performance.now()-t,s.r.info.render.calls,s.r.info.render.triangles])
        }
        const tela=s.r.domElement
        return { x,y,z, mira, base, quotaCeppo:Y, gradini, distanza:c.position.distanceTo(casa.position),
          livelloCasa:casa.getCurrentLevel(), ora:M.cielo.ora(),meteo:M.cielo.meteo(), livello:qualita.nome,
          su:!!s.ingrandita,dimensioni:[tela.width,tela.height],campioni,jpeg:tela.toDataURL('image/jpeg',.98) }
      },nome,progressiva,vista,ora)
      const file = out+'/'+nome+'-'+vista+'-'+ora
      console.log(file,JSON.stringify(dati))
      writeFileSync(file+'.json',JSON.stringify(dati,null,2))
      writeFileSync(file+'.jpg',Buffer.from(jpeg.split(',')[1],'base64'))
      assert.equal(dati.livello,'ultra'); assert.equal(dati.su,false)
      assert.equal(dati.ora,ora); assert.equal(dati.meteo,'sereno')
    }
  }
  assert.deepEqual(errori,[])
} finally { await b.close() }
