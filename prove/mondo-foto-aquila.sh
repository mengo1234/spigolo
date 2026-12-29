#!/usr/bin/env bash
# Da eseguire sul Mac con lo stesso copione sulle due basi, Vite già attivo.
set -euo pipefail
case "${1:-}" in prima|dopo) ;; *) echo 'usare prima o dopo' >&2; exit 2 ;; esac
: "${CHROME:?percorso Chrome richiesto}"
mkdir -p prove/uscite/mondo
node --input-type=module - "prove/uscite/mondo/$1-aquila" <<'NODE'
import { prepara } from './prove/mondo-aquila.mjs'
import puppeteer from 'puppeteer-core'
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.argv[2]
const browser = await puppeteer.launch({ executablePath:process.env.CHROME, headless:true,
  protocolTimeout:240000, args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal'] })
try {
  const p = await browser.newPage(), errori = []
  p.setDefaultTimeout(180000)
  p.on('pageerror', e => { errori.push(e.message); console.error(e.stack) })
  await p.setViewport({ width:1920, height:1080 })
  await p.evaluateOnNewDocument(() => {
    localStorage.setItem('spigolo', JSON.stringify({ pratico:true, scelto:true, modo:'joystick',
      attrezzo:'sci', voce:false, qualita:'ultra', opz:{upscaling:'spento'} }))
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = f => raf(t => {
      if (f.name === 'ciclo' && window.fermaAquila) { window.fermoAquila = true; return }
      f(t)
    })
  })
  await p.goto('http://127.0.0.1:' + (process.env.PORTA || 5410) + '/')
  await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'")
  await p.evaluate(() => {
    const s = window.__s.scena
    s.scegli('ultra'); s.bloccaQualita = true
    document.getElementById('giretto').click()
  })
  await p.waitForFunction("document.body.dataset.schermo === 'sci' && window.__s.S?.R?.mondo?.animali && !document.body.classList.contains('sipario')")
  await p.evaluate(() => { window.fermaAquila = true })
  await p.waitForFunction('window.fermoAquila')
  await p.evaluate(async () => {
    const s = window.__s.scena, M = s.ap, A = M.animali
    if (s.modo !== 'libero') throw Error('Manca il mondo aperto')
    await A.pronto
    if (!A.disegno.specie.has('aquila')) throw Error('Aquila non caricata')
    M.prepara(-538,-500); await M.pronto
    M.cielo.auto = false; M.cielo.meteo('sereno',0)
  })
  await p.evaluate(prepara)
  const log = []
  for (const [nome,ora,d,az,el,frame] of [
    ['moto',12,3,20,12,Array.from({length:121},(_,i)=>i)],
    ['dorso',16,2,160,40,[12,30,38,48,72,120]],
    ['sotto',16,20,10,-55,[12,30,48,72,120]],
    ['spalla',16,.2,160,78,[30,48,120]],
    ['lontano',12,80,10,-38,[30,120]]
  ]) {
    await p.evaluate(ora => {
      const v = window.volo
      v.b = v.riparti(); v.i = 0
      window.__s.scena.ap.cielo.ora(ora,0)
    },ora)
    for (const i of frame) {
      const {jpeg,pixel,...dati} = await p.evaluate(async (i,d,az,el) => {
        const s = window.__s.scena, M = s.ap, A = M.animali, G = s.guardia, c = s.c
        const v = window.volo, {b,regia} = v
        for (; v.i <= i; v.i++) { regia.t = v.i/60; regia.vola(b,1/60) }
        const a = b.rotta + az*Math.PI/180, h = el*Math.PI/180
        // Centro della spalla sinistra (osso 12), solidale al busto.
        const [x,y,z] = d<1 ? b.C.P.subarray(36,39) : [b.x,b.y,b.z]
        c.position.set(x+d*Math.cos(h)*Math.sin(a),y+d*Math.sin(h),z+d*Math.cos(h)*Math.cos(a))
        c.near=.05; c.fov=49; c.updateProjectionMatrix(); c.lookAt(x,y,z); c.updateMatrixWorld()
        const t = 100 + [3,2,20,.2,80].indexOf(d)*3 + i/60
        const mosso = A.mosso
        A.mosso = true
        A.uccelli.push(b)
        try { M.aggiorna(c,{x:b.x,y:b.y,z:b.z},t) }
        finally { A.uccelli.pop(); A.mosso = mosso }
        // L'esemplare di prova è l'ultimo inserito nella tabella delle ossa.
        const livello = b.X.livelli.findIndex(l=>l.n && Math.floor(l.chi.getX(l.n-1)) === A.disegno.righe-1)
        if (livello < 0 || b.fuoriVista || !b.C.P.every(Number.isFinite)) throw Error('Aquila assente '+i)
        const o = b.X.livelli[livello].o, tela = s.r.domElement
        for (let k=0;k<240;k++) {
          await new Promise(resolve=>requestAnimationFrame(resolve))
          s.disegna(0)
          if (G.persa) throw Error('Contesto perso')
          if (!G.accesa || !G.libera || G.saltati || !G.solito(o,o.material,G.dove)) continue
          if (s.nomeQualita !== 'ultra' || s.ingrandita || s.nitida.foto || tela.width !== 1920 || tela.height !== 1080)
            throw Error('Manca Ultra nativo')
          const jpeg = tela.toDataURL('image/jpeg',.96)
          let pixel = null
          if (i===30 || i===120) {
            // Controllo sul solo esemplare aggiunto. Ripristina l'ultima
            // istanza anche se la lettura della finestra centrale fallisce.
            const q = document.createElement('canvas')
            q.width = q.height = 192
            const ctx = q.getContext('2d',{willReadFrequently:true})
            const leggi = () => {
              ctx.drawImage(tela,864,444,192,192,0,0,192,192)
              return ctx.getImageData(0,0,192,192).data
            }
            const con = leggi(), g = o.geometry, n = g.instanceCount
            let senza
            try { g.instanceCount = n-1; s.disegna(0); senza = leggi() }
            finally { g.instanceCount = n; s.disegna(0) }
            pixel = 0
            for (let j=0; j<con.length; j+=4)
              if (Math.abs(con[j]-senza[j])+Math.abs(con[j+1]-senza[j+1])+Math.abs(con[j+2]-senza[j+2]) > 45) pixel++
          }
          return {i,ora:M.cielo.ora(),livello,batte:b.C.batte,w:b.C.w,centro:[b.x,b.y,b.z],
            camera:[...c.position.toArray(),...c.quaternion.toArray()],jpeg,pixel}
        }
        throw Error('Guardia non pronta '+i)
      },i,d,az,el)
      assert.equal(dati.ora,ora)
      assert([...dati.centro,...dati.camera,dati.batte,dati.w].every(Number.isFinite))
      if (i===30) assert(dati.batte > .79)
      if (i===120) assert(dati.batte < .02)
      log.push({nome,...dati})
      const file = out+'-'+nome+'-'+String(i).padStart(3,'0')+'.jpg'
      writeFileSync(file,Buffer.from(jpeg.split(',')[1],'base64'),{flag:'wx'})
      if (i%30===0) console.log(file,dati.batte,dati.livello,pixel)
      if (pixel!==null) assert(pixel>150,'Aquila poco visibile '+file)
    }
  }
  writeFileSync(out+'.json',JSON.stringify(log),{flag:'wx'})
  const prima = 'prove/uscite/mondo/prima-aquila.json'
  if (out.endsWith('dopo-aquila')) {
    assert.deepEqual(log,JSON.parse(readFileSync(prima,'utf8')))
    if (existsSync('prove/mondo-video.mjs')) {
      const { affianca } = await import('./prove/mondo-video.mjs')
      const sequenza = log.filter(v=>v.nome==='moto').map(({i}) => {
        const dopo = out+'-moto-'+String(i).padStart(3,'0')+'.jpg'
        return {prima:dopo.replace('/dopo-','/prima-'),dopo,titolo:'Aquila '+i}
      })
      const file = 'prove/uscite/mondo/aquila.ivf'
      assert(!existsSync(file))
      await affianca(p,sequenza,file,60)
    } else console.log('Sequenza JPG a 60 Hz. Per IVF affiancato includere prove/mondo-video.mjs')
  }
  assert.deepEqual(errori,[])
} finally { await browser.close() }
NODE
