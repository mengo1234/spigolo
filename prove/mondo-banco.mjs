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
  return { fase:S.fase, gesto:v.nome, t:z.ora.t, morsi:z.ora.morsi, apertura,
    tela:[tela.width,tela.height], viste:[scatto('fronte',0),scatto('tre-quarti',-Math.PI/4)] }
}

async function foto(versione) {
  assert(['prima','dopo'].includes(versione) && process.env.CHROME, 'Serve prima o dopo e CHROME')
  const { default:puppeteer } = await import('puppeteer-core')
  const browser = await puppeteer.launch({ executablePath:process.env.CHROME, headless:true, protocolTimeout:600000,
    args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--use-angle='+(process.env.ANGOLO ?? 'metal')] })
  try {
    const p = await browser.newPage(), errori = []
    p.on('pageerror', e => { errori.push(e.message); console.error(e.message) })
    p.setDefaultTimeout(300000)
    await p.setViewport({width:1600,height:900,deviceScaleFactor:1})
    await p.evaluateOnNewDocument(() => {
      localStorage.setItem('spigolo',JSON.stringify({pratico:true, scelto:true, modo:'joystick',
        attrezzo:'sci', voce:false, qualita:'ultra', opz:{upscaling:'spento'}}))
      const raf = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = f => raf(t => {
        if (f.name !== 'ciclo') return f(t)
        if (window.fermaBanco) return
        f(t)
        const z = window.merenda
        if (!z) return
        if (z.ora?.morsi === 1 && z.viso?.nome === 'mastica' && z.viso.t >= .2) window.fermaBanco = true
        else if (!z.ora || z.ora.morsi > 1) window.persoBanco = true
      })
    })
    await p.goto('http://127.0.0.1:'+(process.env.PORTA ?? 5410)+'/')
    await p.waitForFunction(() => window.__s?.scena?.mondo && document.body.dataset.vivo)
    await p.evaluate(() => {
      window.__s.scena.bloccaQualita = true
      document.getElementById('giretto').click()
    })
    await p.waitForFunction(() => window.__s?.S?.fase === 'scia' && window.__s.S.gente?.pronti && !document.body.classList.contains('sipario'))
    await p.evaluate(async () => { window.vitaBanco = (await import('/src/sopravvivi.js')).dentro })
    await p.waitForFunction(() => {
      const vita = window.vitaBanco(), tu = window.__s.scena.tu
      return vita?.accesa && vita.zaino.tu === tu && tu.atleta?.gruppo && tu.dita?.pronte
    })
    await p.evaluate(() => {
      const z = window.vitaBanco().zaino
      if (!z.dentro.barretta && !z.fiato.metti('barretta')) throw Error('Zaino pieno')
      if (z.apri('barretta') !== 'barretta') throw Error('Merenda non avviata')
      window.merenda = z
    })
    await p.waitForFunction(() => window.fermaBanco || window.persoBanco)
    const dati = await p.evaluate(riprendi)
    assert.deepEqual(errori,[])
    const dir = 'prove/uscite/mondo/', base = dir+versione+'-banco'
    mkdirSync(dir,{recursive:true})
    for (const vista of dati.viste) {
      writeFileSync(base+'-'+vista.nome+'.jpg',Buffer.from(vista.jpeg,'base64'))
      delete vista.jpeg
    }
    writeFileSync(base+'.json',JSON.stringify(dati,null,2)+'\n')
    console.log(dati)
  } finally { await browser.close() }
}

if (process.argv[2]) await foto(process.argv[2])
else console.log('Mac con CHROME e server attivo — node prove/mondo-banco.mjs prima|dopo')
