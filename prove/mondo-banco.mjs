import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'

// Eseguita nel browser dopo il primo morso. Sistema di riferimento di VisoMio.labbra.
function riprendi() {
  const { scena:sc, S } = window.__s
  const { c, r, tu } = sc
  const z = window.merenda, v = z.viso
  if (S.fase !== 'scia' || sc.modo !== 'libero' || sc.nomeQualita !== 'ultra' || sc.ingrandita || sc.nitida.foto)
    throw Error('Serve una partita libera Ultra nativa')
  if (!window.fermaBanco || z.tu !== tu || v !== tu.viso || !v.pronto || !v.scopre ||
      v.A !== tu.atleta || v.A.bocca.value !== 1 || v.nome !== 'mastica' ||
      z.ora?.morsi !== 1 || !z.mano.visible || !z.pezzi.get('barretta')?.visible)
    throw Error('Primo morso del protagonista assente')
  const testa = v.teste[0], apertura = testa.morphTargetInfluences[0]
  if (!(apertura > .04 && Math.abs(apertura-v.v[0]) < .001)) throw Error('Mandibola inattiva')
  for (let o = testa; o; o = o.parent) if (!o.visible) throw Error('Testa nascosta')
  const sk = testa.skeleton, i = sk.bones.findIndex(b => b.name === 'Head')
  tu.gruppo.updateWorldMatrix(true,true)
  const M = sk.bones[i].matrixWorld.clone().multiply(sk.boneInverses[i]).multiply(testa.bindMatrix)
  const punto = (x,y,z) => c.position.clone().set(x,y,z).applyMatrix4(M)
  const labbra = v.labbra(c.position.clone()).applyMatrix4(tu.gruppo.matrixWorld)
  const mira = punto(0,1.654,.092)
  const prima = c.clone(false)
  c.up.set(0,1,0).transformDirection(M)
  c.fov = 34
  c.near = .025
  c.updateProjectionMatrix()
  const tela = r.domElement, ctx = document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  ctx.canvas.width = ctx.canvas.height = 96
  function scatto(nome,angolo) {
    c.position.copy(mira).add(c.position.clone().set(Math.sin(angolo),0,Math.cos(angolo)).transformDirection(M).multiplyScalar(.69))
    c.lookAt(mira)
    c.updateMatrixWorld()
    const q = labbra.clone().project(c)
    if (!(Math.abs(q.x)<.7 && Math.abs(q.y)<.7 && Math.abs(q.z)<1)) throw Error('Labbra fuori campo')
    const x = Math.round((1+q.x)*tela.width/2), y = Math.round((1-q.y)*tela.height/2)
    function zona() {
      ctx.drawImage(tela,x-48,y-48,96,96,0,0,96,96)
      return ctx.getImageData(0,0,96,96).data
    }
    // Il solo draw della testa non esclude un ostacolo davanti alla bocca.
    let disegnata = false
    const dopo = testa.onAfterRender
    testa.onAfterRender = function(...args) {
      if (args[2] === c) disegnata = true
      dopo.apply(this,args)
    }
    try { sc.ritrae(); sc.ritrae() } finally { testa.onAfterRender = dopo }
    if (!disegnata || r.getContext().isContextLost()) throw Error('Volto non renderizzato')
    const jpeg = tela.toDataURL('image/jpeg',.965).split(',')[1], con = zona()
    let senza
    try { testa.visible = false; sc.ritrae(); senza = zona() }
    finally { testa.visible = true }
    let pixel = 0
    for (let j=0;j<con.length;j+=4)
      if (Math.abs(con[j]-senza[j])+Math.abs(con[j+1]-senza[j+1])+Math.abs(con[j+2]-senza[j+2]) > 45) pixel++
    if (pixel < 900 || !jpeg) throw Error('Visibilità insufficiente vicino alle labbra in ' + nome + ' ' + pixel)
    return { nome, jpeg, pixel, labbra:[x,y], angolo }
  }
  try {
    return { fase:S.fase, gesto:v.nome, t:z.ora.t, morsi:z.ora.morsi, apertura,
      tela:[tela.width,tela.height], viste:[scatto('fronte',0),scatto('tre-quarti',-Math.PI/4)] }
  } finally {
    c.position.copy(prima.position)
    c.quaternion.copy(prima.quaternion)
    c.up.copy(prima.up)
    c.fov = prima.fov
    c.near = prima.near
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
  }
}

// Solo scalari verso Node. Nessun gruppo Three o riferimento ciclico nei log.
function statoBanco() {
  const { S, scena } = window.__s ?? {}, tu = scena?.tu, X = S?.R?.extra
  const vita = window.vitaBanco?.(), z = vita?.zaino, v = z?.viso
  return {
    schermo:document.body.dataset.schermo, fase:S?.fase, demo:!!S?.demo, passi:!!S?.passi,
    leva:!!S?.leva, gente:!!S?.gente?.pronti, sipario:document.body.classList.contains('sipario'),
    gara:!!(X?.gare?.attiva || X?.gare?.griglia), storia:!!X?.vivi?.mio,
    salita:!!S?.giro?.salita, caduta:!!S?.d?.caduta, vita:!!vita, accesa:!!vita?.accesa,
    addosso:!!tu && z?.tu === tu, atleta:!!tu?.atleta?.gruppo, dita:!!tu?.dita?.pronte,
    cibo:z?.ora?.id ?? null, t:z?.ora?.t, morsi:z?.ora?.morsi, mano:!!z?.mano.visible,
    viso:!!v && v === tu?.viso && !!v.pronto, gesto:v?.nome, tempoViso:v?.t,
    fermo:!!v?.fermo, posa:!!window.fermaBanco, perso:!!window.persoBanco, consumi:window.consumiBanco
  }
}

async function attendi(p, nome, limite, pronto) {
  const inizio = Date.now()
  let log = 0
  for (;;) {
    const s = await p.evaluate(statoBanco), ms = Date.now()-inizio
    const ok = pronto(s)
    if (ok || ms >= log || ms >= limite || s.perso || s.demo || s.passi) {
      console.log('[banco]',nome,ms,'ms',JSON.stringify(s))
      log = ms+5000
    }
    if (s.demo || s.passi || s.perso || ms >= limite) throw Error(nome+' interrotto '+JSON.stringify(s))
    if (ok) return s
    await new Promise(resolve => setTimeout(resolve,250))
  }
}

async function foto(versione) {
  assert(['prima','dopo'].includes(versione) && process.env.CHROME, 'Serve prima o dopo e CHROME')
  const { default:puppeteer } = await import('puppeteer-core')
  const browser = await puppeteer.launch({ executablePath:process.env.CHROME, headless:true, protocolTimeout:90000,
    args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--use-angle='+(process.env.ANGOLO ?? 'metal')] })
  try {
    const p = await browser.newPage(), errori = []
    p.on('pageerror', e => { errori.push(e.message); console.error(e.message) })
    p.setDefaultTimeout(90000)
    await p.setViewport({width:1600,height:900,deviceScaleFactor:1})
    await p.evaluateOnNewDocument(() => {
      localStorage.setItem('spigolo',JSON.stringify({pratico:true, scelto:true, modo:'joystick',
        attrezzo:'sci', voce:false, qualita:'ultra', opz:{upscaling:'spento'}}))
      const raf = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = f => raf(t => {
        if (f.name !== 'ciclo') return f(t)
        if (window.fermaBanco) return window.requestAnimationFrame(f)
        f(t)
        const z = window.merenda
        if (!z || window.rilascioBanco) return
        if (z.ora?.morsi === 1 && z.viso?.nome === 'mastica' && z.viso.t >= .2) window.fermaBanco = true
        else if (!z.ora || z.ora.morsi > 1) window.persoBanco = true
      })
    })
    console.log('[banco]',versione,'caricamento')
    await p.goto('http://127.0.0.1:'+(process.env.PORTA ?? 5410)+'/',{waitUntil:'domcontentloaded'})
    const avvio = await p.waitForFunction(() => !!(window.__s?.scena?.mondo && document.body.dataset.vivo),{ timeout:240000 })
    await avvio.dispose()
    console.log('[banco] partita libera con joystick')
    await p.evaluate(async () => {
      window.vitaBanco = (await import('/src/sopravvivi.js')).dentro
      window.__s.scena.bloccaQualita = true
      // Giretto è una demo. Qui vivi() deve girare nel normale ciclo di scia.
      document.getElementById('aperta').click()
    })
    await attendi(p,'partita',120000,s => s.fase === 'scia' && s.leva && s.gente && !s.sipario)
    await attendi(p,'zaino',20000,s => s.accesa && s.addosso && s.atleta && s.dita && !s.salita && !s.caduta)
    try {
      await p.evaluate(async () => {
        const { vivo } = await import('/src/vivo.js')
        const z = window.vitaBanco().zaino, tu = window.__s.scena.tu
        if (z.tu !== tu || z.ora) throw Error('Zaino non disponibile')
        window.consumiBanco = 0
        window.staccaBanco = vivo.su('consuma', q => { if (q.id === 'barretta') window.consumiBanco++ })
        if (!z.dentro.barretta && !z.fiato.metti('barretta')) throw Error('Zaino pieno')
        if (z.apri('barretta') !== 'barretta' || z.ora?.id !== 'barretta' ||
            !z.viso?.pronto || z.viso !== tu.viso || !z.viso.scopre) throw Error('VisoMio non attivo alla presa')
        window.merenda = z
      })
      await attendi(p,'primo morso',30000,s => s.posa)
      console.log('[banco] scatti fronte e tre quarti')
      const dati = await p.evaluate(riprendi)
      await p.evaluate(() => { window.rilascioBanco = true; window.fermaBanco = false })
      dati.rilascio = await attendi(p,'rilascio',40000,s =>
        s.consumi === 1 && !s.cibo && !s.mano && s.viso && s.fermo && !s.gesto)
      assert.deepEqual(errori,[])
      const dir = 'prove/uscite/mondo/', base = dir+versione+'-banco'
      mkdirSync(dir,{recursive:true})
      for (const vista of dati.viste) {
        writeFileSync(base+'-'+vista.nome+'.jpg',Buffer.from(vista.jpeg,'base64'))
        delete vista.jpeg
      }
      writeFileSync(base+'.json',JSON.stringify(dati,null,2)+'\n')
      console.log(dati)
    } catch (e) {
      console.error('[banco] errore',e.message,await p.evaluate(statoBanco).catch(() => null))
      throw e
    } finally {
      await p.evaluate(() => {
        window.staccaBanco?.()
        window.rilascioBanco = true
        window.fermaBanco = false
        if (window.merenda?.ora) window.merenda.lascia()
      })
    }
  } finally { await browser.close() }
}

if (process.argv[2]) await foto(process.argv[2])
else console.log('Mac con CHROME e server attivo — node prove/mondo-banco.mjs prima|dopo')
