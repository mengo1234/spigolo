#!/usr/bin/env bash
# Mac, Vite già avviato. Impiegare questo stesso copione sulle due basi.
set -euo pipefail
case "${1:-}" in prima|dopo) ;; *) echo "usare prima o dopo" >&2; exit 2 ;; esac
: "${CHROME:?percorso di Chrome sul Mac}"
out="prove/uscite/mondo/$1-lupo"
mkdir -p prove/uscite/mondo
if [[ $1 == dopo ]]; then node prove/mondo-natura-alpina.mjs; fi
node --input-type=module - "$out" <<'NODE'
import puppeteer from 'puppeteer-core'
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.argv[2]
const browser = await puppeteer.launch({ executablePath:process.env.CHROME, headless:true,
  protocolTimeout:300000, args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal'] })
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
      if (f.name === 'ciclo' && window.fermaLupo) { window.fermoLupo = true; return }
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
  await p.waitForFunction("document.body.dataset.schermo === 'sci' && window.__s.S?.R?.extra && !document.body.classList.contains('sipario')")
  await p.evaluate(() => { window.fermaLupo = true })
  await p.waitForFunction('window.fermoLupo')
  const soglie = await p.evaluate(async () => {
    const { Disegno, scaricaAnimale, QUANTI } = await import('/src/animali-disegno.js')
    const { SPECIE } = await import('/src/animali-specie.js')
    const { Corpo } = await import('/src/animali-corpo.js')
    const s = window.__s.scena, M = s.ap
    if (s.modo !== 'libero') throw Error('Manca il mondo aperto')
    M.prepara(-538,-500); await M.pronto
    s.tu.gruppo.visible = false
    M.cielo.auto = false; M.cielo.meteo('sereno',0)
    const D = new Disegno(M.scena), X = D.aggiungi(await scaricaAnimale('lupo'), SPECIE.lupo)
    // Radura ripetibile, senza spostare oggetti della scena.
    for (let i=0; i<225; i++) {
      const x = -538 + 3*(i%15-7), z = -500 + 3*(Math.floor(i/15)-7)
      const quota = (a,b) => M.altezza(a,b)
      const gx = quota(x+1,z)-quota(x-1,z), gz = quota(x,z+1)-quota(x,z-1)
      if (Math.hypot(gx,gz) > .65 || M.urto(x,z)) continue
      const rot = Math.atan2(gx,gz)
      let ok = true
      for (let j=0; j<16 && ok; j++) for (const r of [1,2,3]) {
        const a = x + r*Math.sin(j*Math.PI/8), b = z + r*Math.cos(j*Math.PI/8)
        if (M.urto(a,b) || Math.abs(quota(a,b)-quota(x,z)) > .45*r) ok = false
      }
      if (ok) { window.bancoLupo = {D,X,Corpo,x,z,rot}; return [QUANTI.fitto, QUANTI.pelo] }
    }
    throw Error('Radura assente')
  })
  const viste = [['profilo',90,.85],['gola',42,.8],['nuca',123,1.1],['intero',60,2],
    ['ululato',82,1],['galoppo',90,2.7],['pelo',90,.32],['lontano',65,20]]
  for (const [i,d] of soglie.entries()) viste.push(['soglia-'+i+'-a',65,d-.1],['soglia-'+i+'-b',65,d+.1])
  for (const ora of [12,16]) for (const [nome,angolo,d] of viste) {
    const {foto, ...dati} = await p.evaluate(async (ora,nome,angolo,d) => {
      const s = window.__s.scena, M = s.ap, c = s.c, G = s.guardia
      const {D,X,Corpo,x,z,rot} = window.bancoLupo, C = new Corpo(X.O)
      M.cielo.ora(ora,0)
      const v = nome === 'galoppo' ? 8 : 0
      Object.assign(C,{t:1.25, fase:.36, ulula:nome === 'ululato' ? 1 : 0})
      const dx = Math.sin(rot)*v/60, dz = Math.cos(rot)*v/60
      C.posa(x-dx*60,z-dz*60,rot)
      for (let j=59; j>=0; j--) C.muovi(1/60,x-dx*j,z-dz*j,rot,v,v?'galoppo':'passo',(a,b)=>M.altezza(a,b),()=>0)
      const mira = d<2 ? [12,13,14].map(i => C.P[i]*.7+C.P[i+3]*.3) : [x,M.altezza(x,z)+.58,z]
      const a = rot + angolo*Math.PI/180
      const cx = mira[0]+Math.sin(a)*d, cz = mira[2]+Math.cos(a)*d
      c.position.set(cx,Math.max(mira[1]+.09*d,M.altezza(cx,cz)+.2),cz)
      c.fov = d<2 ? 35 : 47; c.near = .05; c.updateProjectionMatrix(); c.lookAt(...mira); c.updateMatrixWorld()
      for (let i=0; i<6; i++) M.aggiorna(c,{x,y:M.altezza(x,z),z},100+i/60)
      D.comincia(x,M.altezza(x,z),z)
      if (!D.metti(X,C,d)) throw Error('Lupo assente')
      D.finisci()
      if (!D.dati.every(Number.isFinite)) throw Error('Ossa non finite')
      const attivi = [...X.livelli,...X.gusci,X.ciuffi].filter(l=>l?.n)
      const tela = s.r.domElement
      let pronti = 0
      for (let i=0; i<240; i++) {
        await new Promise(resolve=>requestAnimationFrame(resolve))
        s.disegna(0)
        if (G.persa) throw Error('Contesto perso')
        const ok = G.accesa && G.libera && !G.saltati && attivi.every(({o})=>G.solito(o,o.material,G.dove))
        pronti = ok ? pronti+1 : 0
        if (pronti < 2) continue
        const foto = tela.toDataURL('image/jpeg',.98)
        const campione = document.createElement('canvas')
        campione.width = campione.height = 192
        const ctx = campione.getContext('2d',{willReadFrequently:true})
        const centro = () => {
          ctx.drawImage(tela,tela.width/2-96,tela.height/2-96,192,192,0,0,192,192)
          return ctx.getImageData(0,0,192,192).data
        }
        const con = centro()
        let senza
        try { D.radice.visible = false; s.disegna(0); senza = centro() }
        finally { D.radice.visible = true; s.disegna(0) }
        let pixel = 0
        for (let k=0; k<con.length; k+=4)
          if (Math.abs(con[k]-senza[k])+Math.abs(con[k+1]-senza[k+1])+Math.abs(con[k+2]-senza[k+2]) > 45) pixel++
        return {ora:M.cielo.ora(),livello:s.nomeQualita,up:s.ingrandita,dimensioni:[tela.width,tela.height],
          posa:[x,z,rot,...mira,...c.position.toArray(),...c.quaternion.toArray()],istanze:attivi.map(l=>l.n),
          foto,pixel}
      }
      throw Error('Guardia o lupo non pronti '+nome+' '+G.fila.length+'/'+G.corso.length)
    },ora,nome,angolo,d)
    const file = out+'-'+nome+'-'+ora, prima = file.replace('/dopo-lupo-', '/prima-lupo-')+'.json'
    console.log(file, dati)
    writeFileSync(file+'.json',JSON.stringify(dati),{flag:'wx'})
    writeFileSync(file+'.jpg',Buffer.from(foto.split(',')[1],'base64'),{flag:'wx'})
    assert.equal(dati.livello,'ultra'); assert(!dati.up); assert.deepEqual(dati.dimensioni,[1920,1080])
    assert.equal(dati.ora,ora); assert(dati.posa.every(Number.isFinite))
    assert(dati.pixel > 300, 'Lupo poco visibile in '+file)
    if (out.endsWith('dopo-lupo') && existsSync(prima)) {
      const riferimento = JSON.parse(readFileSync(prima,'utf8'))
      assert.deepEqual(dati.posa,riferimento.posa)
      assert.deepEqual(dati.istanze,riferimento.istanze)
    }
  }
  assert.deepEqual(errori,[])
} finally { await browser.close() }
NODE
