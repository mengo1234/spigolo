// PORTA=5420 CHROME=/usr/bin/chromium node prove/ascolto.mjs
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
import { readFileSync } from 'node:fs'

const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1200000 })
try {
  const p = await b.newPage(), errori = []
  p.on('pageerror', e => errori.push(e.message))
  p.on('response', r=>{if(r.status()>=400 && r.url().includes('/voci/')) errori.push(r.status()+' '+r.url())})
  p.setDefaultTimeout(90000)
  const base = 'http://127.0.0.1:' + (process.env.PORTA ?? 5410)
  async function verifica(url) {
    if(url) await p.goto(url)
    else {
      await p.goto('about:blank')
      await p.setOfflineMode(true)
      await p.setContent(readFileSync(process.argv[2],'utf8'))
    }
    await p.waitForFunction('document.querySelectorAll("#scelte option").length === 14')
    await p.click('#ora')
    await p.waitForFunction('document.querySelector("output").textContent.includes("guanto")')
    await p.waitForFunction('document.querySelector("output").textContent.includes("termosifone")')
    await p.click('[data-z="pista"]')
    await p.click('#ora')
    await p.waitForFunction('document.querySelector("output").textContent.includes("rossa")')
    await p.click('[data-z="maestro"]')
    const varianti = new Set()
    for (let i=1;i<=4;i++) {
      await p.click('#ora')
      await p.waitForFunction(n => document.querySelector('output').textContent.startsWith('Variante '+n+' '),{},i)
      varianti.add(await p.$eval('#frase',n=>n.textContent))
    }
    assert.equal(varianti.size,4)
    await p.select('#scene','distanza')
    await p.select('#scelte','Ultime forze: il rifugio è a 300 metri')
    await p.click('#ora')
    await p.waitForFunction('document.querySelector("#frase").textContent.includes("trecento metri")')
    await p.select('#scene','toni')
    await p.click('#ora')
    await p.waitForFunction('document.querySelector("output").textContent.startsWith("Variante 1 ")')
    await p.click('[data-z="banco"]')
    await p.select('#scelte','banco-4/benvenuto')
    await p.click('#ora')
    await p.waitForFunction('document.querySelector("output").textContent.startsWith("Variante 1 di 4")')
    for (const z of ['storia','premi','scuola','pattuglia','passanti','rivali','dintorni','podio','lode','giudizio','pericolo','evoluzioni','sentieri','oggetti','incarichi','imprevisti','piste','incontri']) {
      await p.select('#scene',z)
      assert.ok(await p.$$eval('#scelte option',n=>n.length))
      await p.click('#ora')
      await p.waitForFunction('document.querySelector("output").textContent.startsWith("Variante 1 ")')
      await p.click('#stop')
    }
    const frase=await p.$eval('#scelte',s=>s.value.slice(3))
    const interpreti=await p.$$eval('#interprete option',n=>n.map(o=>o.value))
    assert.ok(interpreti.length)
    for(const id of interpreti){
      await p.select('#interprete',id)
      assert.equal(await p.$eval('#scelte',s=>s.value),id+'/'+frase)
      await p.click('#ora')
      await p.waitForFunction('document.querySelector("output").textContent.startsWith("Variante 1 ")')
    }
    await p.click('#stop')
    await p.select('#scene','misure')
    await p.select('#interprete','p0')
    await p.select('#scelte','p0/38 gradi di lamina! Dove hai imparato?')
    await p.click('#ora')
    await p.waitForFunction('document.querySelector("#frase").textContent.includes("Trentotto gradi di lamina")')
    await p.click('#stop')
    assert.deepEqual(errori,[])
    console.log('ok Ascolto alternato, dialoghi e quattro varianti',url?'http':'senza rete')
  }
  await p.setViewport({width:412,height:915})
  await verifica(base+'/prove/ascolto.html')
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth))
  const risultati = await p.evaluate(async()=>{
    const { default: indice } = await import('/src/battute-incise.json')
    const tagli = [...Object.values(indice.scene).flat(2),...Object.values(indice.frasi).flat()]
    const decoder = new OfflineAudioContext(1,1,24000)
    const risultati = []
    for (const est of ['ogg','m4a']) {
      const probe = document.createElement('audio')
      if (!probe.canPlayType(est==='ogg'?'audio/ogg; codecs="opus"':'audio/mp4; codecs="mp4a.40.2"')) continue
      let n=0, memoria=0
      for (const nome of new Set(tagli.map(t=>t[0]))) {
        const r = await fetch('/voci/'+nome+'.'+est)
        const audio = await decoder.decodeAudioData(await r.arrayBuffer())
        const y = audio.getChannelData(0)
        if (/^(maestro|ritmo|aiuto)-/.test(nome) || ['partenza','conto','pericolo'].includes(nome)) memoria+=y.byteLength
        for (const [id,da,durata] of tagli) if(id===nome) {
          const fine=Math.round((da+durata)*audio.sampleRate)
          let picco=0
          for (let i=Math.floor(da*audio.sampleRate);i<fine;i++) picco=Math.max(picco,Math.abs(y[i]))
          if (!(picco>.08 && fine<=y.length)) throw Error('Taglio muto o incompleto '+id+' a '+da)
          n++
        }
      }
      risultati.push({est,n,memoria})
    }
    return risultati
  })
  assert.ok(risultati.length)
  for(const r of risultati) console.log('ok',r.est,r.n,'battute, maestro in RAM',(r.memoria/1048576).toFixed(1),'MiB')
  const esito=await p.evaluate(async()=>{
    const {Voce}=await import('/src/voce.js'),{Suono}=await import('/src/suono.js')
    const s=new Suono()
    s.avvia()
    await s.c.resume()
    const v=new Voce(s)
    v.banca.base='../voci/' // La pagina di prova è un livello sotto la radice del gioco.
    await v.prepara()
    const p=v.di('Piega di più le gambe')
    const pronto=!!v.ora?.ferma && !v.ultima
    await p
    const [{Regia},{Dialogo},{Comparsa},{PASSANTI},{TIPI},{labbra}]=await Promise.all([
      import('/src/regia.js'),import('/src/dialogo.js'),import('/src/comparse.js'),
      import('/src/personaggi.js'),import('/src/incontri.js'),import('/src/labbra-voce.js'),
    ])
    const spazio=document.body.appendChild(document.createElement('div'))
    const regia=new Regia(spazio), C=new Comparsa(PASSANTI.find(p=>p.nome==='Marta'))
    const frase=TIPI.tedesco.copione.find(q=>Array.isArray(q) && q[2]?.de?.startsWith('Super!'))
    const D=new Dialogo([['p','Io ero FERMO. Fermo!'],frase],{persone:{p:C}})
    for (const [scritto,letto] of [['Io ero ferma! Ferma!','Io ero ferma! Ferma!'],[frase[1],frase[2].de]]) {
      regia.mostra(D,null,v)
      if (regia.r.firstChild.textContent!=='Marta' || regia.r.lastChild.textContent!==scritto) throw Error('Sottotitolo errato')
      const inizio=performance.now()
      while(!labbra(C.detto) && performance.now()-inizio<5000) await new Promise(f=>setTimeout(f,20))
      if (v.ultima || labbra(C.detto)?.pronunciato!==letto || !regia.vociando) throw Error('Traccia errata o voce assente '+JSON.stringify([letto,labbra(C.detto)?.pronunciato,regia.vociando,v.ultima?.text,v.ora?.testo,v.ora?.incontro,s.c.state,v.banca.pronte.size,performance.now()-inizio]))
      D.avanti()
    }
    v.zitto()
    regia.mostra(null,null,v)
    const chiamata='Tutto intero. Quasi tutto.'
    const chiave=C.chi.id+'/'+chiamata
    const { default: indice }=await import('/src/battute-incise.json')
    if(indice.frasi[chiave]){
      regia.viaRadio(C.chi,chiamata,v)
      if(regia.r.lastChild.textContent!==indice.sottotitoli[chiave] || v.ora?.incontro!==chiave || v.ora.o.ambiente!=='radio') throw Error('Interprete radio errato')
      v.zitto()
    }
    spazio.remove()
    await Promise.resolve()
    if (regia.vociando) throw Error('Voce rimasta attiva')
    await s.c.close()
    return pronto
  })
  assert.ok(esito)
  console.log('ok Correzione a caldo, incontro in italiano, risposta tedesca con sottotitoli e interruzione')
  if (process.argv[2]) {
    await p.setViewport({width:1280,height:800})
    await verifica()
  }
} finally { await b.close() }
