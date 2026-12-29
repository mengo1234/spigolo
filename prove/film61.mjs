// PORTA=5410 CHROME=… ANGOLO=metal node prove/film61.mjs [famiglia principiante taglio]
// La palestra è la stessa di stili.mjs. Una sola pagina, una sola preparazione.
// Ogni scena fa un passo di gioco a 60 Hz. Il tempo impiegato dal Mac per
// disegnare e scrivere i JPEG non altera il tempo della simulazione.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { scene61 } from './film61-copione.js'

const E = process.env, scene = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(scene61)
assert(scene.every(k => Object.hasOwn(scene61,k)) && new Set(scene).size === scene.length)
const dir = 'prove/uscite/fluido/film61', w = 1024, h = 576
mkdirSync(dir, { recursive:true })
const prima = performance.now()
const browser = await puppeteer.launch({
  executablePath:E.CHROME, headless:true, protocolTimeout:480000,
  args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle='+(E.ANGOLO || 'metal')]
})
try {
  const p = await browser.newPage(), errori = []
  p.on('pageerror', e => errori.push(e.message))
  p.on('console', m => { if (/GL_INVALID|shader error|VALIDATE_STATUS|WebGL context lost/i.test(m.text())) errori.push(m.text().slice(0,320)) })
  p.setDefaultTimeout(360000)
  await p.setViewport({width:w,height:h})
  await p.evaluateOnNewDocument(() => {
    window.__gente='ultra'
    let s=713
    Math.random=()=>(s=s*16807%2147483647)/2147483647
  })
  await p.goto('http://127.0.0.1:' + (E.PORTA || 5410) + '/prove/gente.html')
  await p.waitForFunction('window.pronto && window.palestra?.A?.pronti')
  await p.evaluate(async (w,h) => {
    const { A, S } = window.palestra
    const { via } = await import('/src/affollamento.js')
    const { centro } = await import('/src/mondo.js')
    const { film61, occhio61 } = await import('/prove/film61-copione.js')
    const K = await import('/src/persone-corpo.js')
    const { materiaGente } = await import('/src/attrezzi-gente.js')
    const C = A.corpi, { r,s,c } = S
    // La discesa della palestra segue la mezzeria dello stesso Mondo che
    // disegna la neve. La quota e la normale sono quelle dei piedi dei modelli.
    A.percorsi[0]=via({p:q=>[centro(160+q),-160-q],w:30,lunga:440},A.altezza)
    C.qualita('ultra')
    C.strada = n => c.position.distanceTo(n.g.position)
    r.setPixelRatio(1); r.setSize(w,h,false)
    c.aspect=w/h; c.up.set(0,1,0)
    await Promise.all([K.caricaCorpi(), K.caricaTrame(), materiaGente().userData.pronta])
    const pausa=()=>new Promise(ok=>setTimeout(ok,8))
    const v=c.position.clone(), M=c.matrix.clone(), estremi=new WeakMap()
    // Sullo sci del bambino non valgono i punti del modello adulto.
    function estremiSci(g) {
      if (!estremi.has(g)) {
        const a=g.attributes.position
        let punta=0, coda=0
        for(let i=1;i<a.count;i++) {
          if (a.getZ(i)>a.getZ(punta)) punta=i
          if (a.getZ(i)<a.getZ(coda)) coda=i
        }
        estremi.set(g,{punta,coda})
      }
      return estremi.get(g)
    }
    const jpg = () => {
      r.render(s,c)
      if (r.getContext().isContextLost()) throw Error('Contesto WebGL perso')
      return r.domElement.toDataURL('image/jpeg',.93).split(',')[1]
    }
    function stato(n) {
      const o=n.corpoVero
      if (!n.g.visible || !o?.g.visible || o.mix<.99 || !o.maglie[o.L]?.visible || !o.sci.visible) throw Error('Modello incompleto '+n.i)
      const mondo = v => {
        if (!Number.isFinite(v.x+v.y+v.z)) throw Error('Posa non finita '+n.i)
        return v.toArray()
      }
      const osso = nome => mondo(o.g.localToWorld(o.P.punto(v,K.INDICE[nome],0,0,0)))
      const punto = (i,j) => {
        o.sci.getMatrixAt(i,M)
        return mondo(o.sci.localToWorld(v.fromBufferAttribute(o.sci.geometry.attributes.position,j).applyMatrix4(M)))
      }
      const testa = osso('Head')
      const schermo = p => {
        v.fromArray(p).project(c)
        if (!(Math.abs(v.x)<1 && Math.abs(v.y)<1 && Math.abs(v.z)<1)) throw Error('Inquadratura tagliata '+n.i)
        return [(v.x+1)*w/2,(1-v.y)*h/2]
      }
      const {punta,coda}=estremiSci(o.sci.geometry)
      const sci = [0,1].map(i=>({punta:punto(i,punta),coda:punto(i,coda)}))
      const pixel = [testa, ...sci.flatMap(p=>[p.punta,p.coda])].map(schermo)
      return {i:n.i, tipo:n.tipo, taglia:n.taglia, bimbo:n.bimbo, livello:o.L, posizione:n.g.position.toArray(),
        yaw:n.yaw, s:n.s, laterale:n.x-centro(-n.z), v:n.vc, curva:n.curva,
        spazzaneve:n.maglie[0].morphTargetInfluences[13], gesto:n.gesto?.nome ?? null, caduta:n.giu,
        testa, mani:[osso('L_Hand'),osso('R_Hand')], sci, pixel}
    }
    window.prepara61 = async nome => {
      const {sciatori,passo,gruppo} = film61(A,nome)
      const occhio=occhio61(c,nome,gruppo,sciatori,centro)
      K.comune.ora.value=0
      let mira=occhio()
      // Attesa per modello, senza far avanzare gli sciatori mentre si
      // cuce. Anche se cambia la velocità della macchina la scena è identica.
      for (const n of sciatori) {
        if (!C.pronti.has(n)) await C.cuci(n)
        const o=C.pronti.get(n)
        await o?.rifinisci()
        if (!o?.maglie[0]?.geometry.attributes.position.count || !o.aste || !o.sci) throw Error('Cucitura incompleta '+n.i)
        for(let i=0; i<200 && !n.corpoVero; i++) {
          C.veste(n,n.stoffa,8,0)
          if (!n.corpoVero) await pausa()
        }
        if(!n.corpoVero) throw Error('Scheletro assente '+n.i)
        for(let i=0;i<8;i++) C.veste(n,n.stoffa,8,.05)
      }
      S.mondo.aggiorna(c,-mira.z,0)
      r.render(s,c)
      window.foto61 = (quanti, dettaglio) => {
        for(let i=0;i<quanti;i++) {
          K.comune.ora.value=A.t+1/60
          passo()
          mira=occhio()
        }
        S.mondo.aggiorna(c,-mira.z,A.t)
        const jpeg=jpg()
        const dati={t:A.t, fase:gruppo?.lezione?.fase ?? null, camera:c.position.toArray(), mira:mira.toArray(),
          fov:c.fov, sciatori:sciatori.map(stato)}
        if(!dettaglio) return {jpeg,dati}
        // Due viste in più di mamma e figlia, esattamente sullo stesso
        // passo del film. Si ripristina la camera prima del passo seguente.
        const camera=c.clone(), coppia=sciatori.slice(0,2)
        const alCentro=occhio61(c,nome,gruppo,coppia,centro)()
        dati.dettaglio={camera:c.position.toArray(),mira:alCentro.toArray(),fov:c.fov}
        const foto=jpg()
        c.copy(camera); c.updateMatrixWorld()
        return {jpeg,dati,foto}
      }
    }
  },w,h)
  console.log('Palestra pronta in %d ms',Math.round(performance.now()-prima))
  for (const nome of scene) {
    const { passo,fotogrammi,seme } = scene61[nome], fps=60/passo, avvio=performance.now()
    const fotogrammi61=[]
    await p.evaluate(nome=>window.prepara61(nome),nome)
    const inizio=performance.now()
    for(let i=0;i<fotogrammi;i++) {
      const dettaglio=nome==='famiglia' && [18,28].includes(i)
      const {jpeg,dati,foto} = await p.evaluate((q,d)=>window.foto61(q,d),passo,dettaglio)
      assert(Math.abs(dati.t-(i+1)/fps)<1e-8)
      assert(jpeg?.length>2000)
      const k=String(i).padStart(3,'0')
      writeFileSync(dir+'/'+nome+'-'+k+'.jpg',Buffer.from(jpeg,'base64'))
      if (foto) writeFileSync(dir+'/vicino-'+k+'.jpg',Buffer.from(foto,'base64'))
      fotogrammi61.push(dati)
    }
    const tempi={preparazioneMs:Math.round(inizio-avvio),ripresaMs:Math.round(performance.now()-inizio)}
    const dati={nome,seme,w,h,fps,passo,secondi:fotogrammi/fps,tempi,fotogrammi:fotogrammi61}
    writeFileSync(dir+'/'+nome+'.json',JSON.stringify(dati))
    console.log(nome,fotogrammi,'fotogrammi in',dati.secondi,'s simulati',tempi,[...new Set(fotogrammi61.map(q=>q.fase))])
    assert.deepEqual(errori,[])
  }
} finally { await browser.close() }
