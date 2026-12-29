// PORTA=5420 CHROME=… node prove/giacche-pista-studio.mjs cartella [gambe|sci]
// Lo stesso copione sulle due revisioni. L'ultima colonna mostra la
// sagoma che si vede a 16 metri quando sono finiti i posti vicini.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const dir = process.argv[2] || 'prove/uscite/giacche-pista'
const sci = process.argv[3] === "sci"
const gambe = process.argv[3] === "gambe"
mkdirSync(dir, {recursive:true})
const b = await puppeteer.launch({
  executablePath:process.env.CHROME, headless:true, protocolTimeout:600000,
  args:['--use-angle='+(process.env.ANGOLO ?? 'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
})
try {
  const page = await b.newPage(), errori=[]
  await page.evaluateOnNewDocument(()=>{
    window.__gente="ultra"
    let seed=127
    Math.random=()=> (seed=seed*16807%2147483647)/2147483647
  })
  page.on('pageerror', e=>{console.error(e.message);errori.push(e.message)})
  page.on('console', m=>{
    if(!['warning','error'].includes(m.type()) || m.text().includes('404'))return
    console.log(m.type(),m.text())
    if(m.type()==='error')errori.push(m.text())
  })
  await page.exposeFunction('salvaDifetto',(i,j,dati,foto)=>{
    console.error(dati)
    const nome=join(dir,'errore-'+i+'-'+j)
    writeFileSync(nome+'.jpg',Buffer.from(foto,'base64'))
    writeFileSync(nome+'.json',dati)
  })
  await page.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/prove/gente.html')
  await page.waitForFunction('window.pronto',{timeout:240000})
  await page.evaluate(async () => {
    const {A,F,S,x0,y0,z0}=window.palestra, C=A.corpi
    const K=await import('/src/persone-corpo.js')
    const {QUALITA}=await import('/src/persone.js')
    S.scegli('ultra')
    C.qualita('ultra')
    K.misure(QUALITA.ultra)
    await Promise.all([K.caricaTrame(),K.carica()])
    if(S.nomeQualita!=='ultra'||C.Q.fine!==14||K.PESO.tessuto!==2048)throw Error('Ultra non applicata')
    for(const n of A.lista) A.spegni(n)
    window.giacche=async (i, az, gambe, sci) => {
      const n=A.lista.find(n=>n.i===i), w=660, h=744
      const f=document.createElement('canvas'), g=f.getContext('2d')
      f.width=3*w; f.height=h
      A.parte(n,0,10,A.livello(n))
      n.vivo=n.g.visible=true
      Object.assign(n,{giu:0,fai:'riposa',vc:8,v:8,x:x0,z:z0,alto:0,curva:0,spinta:0,plow:0,frenata:0})
      A.posa(n,x0,z0,0)
      if(!sci) n.g.rotation.set(0,0,0)
      n.corpo.rotation.set(0,0,0)
      n.corpo.scale.x=1
      const W=n.maglie[0].morphTargetInfluences
      W.fill(0); A.muovi(n,gambe && i===12 ? .8 : 0,0,0,gambe && i===6 ? .9 : 0); C.giro=0
      n.stoffa=F.corporatura(n.i,n.taglia)
      if(!C.pronti.has(n)) await C.cuci(n)
      await C.pronti.get(n).rifinisci()
      const prova = []
      for(let j=0;j<3;j++){
        const d=j===0?(sci?3:1.54):16
        if(j<2){
          for(let k=0;k<26;k++){C.veste(n,n.stoffa,d,1/60);C.fine()}
          const o=n.corpoVero
          if(!o.P.P.every(Number.isFinite)) throw Error("posizione non finita "+i)
          if(o.L!==j||!o.maglie[j]?.visible) throw Error('livello '+o.L+' invece di '+j+' per '+i)
          prova.push([j,o.maglie[j].geometry.index.count/3])
        } else {
          C.svesti(n)
          if(!n.maglie[0].parent.visible) throw Error('sagoma assente')
        }
        const a=az*Math.PI/180
        S.r.setPixelRatio(1); S.r.setSize(w,h,false)
        S.c.fov=sci ? (j===0?43:8.6) : gambe ? (j===0?37:3.98) : (j===0?36:5.25); S.c.near=.04; S.c.aspect=w/h; S.c.updateProjectionMatrix()
        const y=y0+(sci ? .79 : gambe ? .46 : (j===0?1.14:1.04))
        S.c.position.set(x0+Math.sin(a)*d,y+d*.12,z0+Math.cos(a)*d+.09)
        S.c.lookAt(x0,y,z0+.09)
        S.mondo.aggiorna(S.c,S.casa,S.t)
        const corpo=j<2?n.corpoVero.maglie[j]:n.maglie[0].parent.getObjectForDistance(S.c.position.distanceTo(n.g.position))
        const gl=S.r.getContext(), query=gl.createQuery()
        const inizio=corpo.onBeforeRender, fine=corpo.onAfterRender
        corpo.onBeforeRender=()=>gl.beginQuery(gl.ANY_SAMPLES_PASSED,query)
        corpo.onAfterRender=()=>gl.endQuery(gl.ANY_SAMPLES_PASSED)
        n.g.updateWorldMatrix(true,true)
        S.r.render(S.s,S.c)
        corpo.onBeforeRender=inizio; corpo.onAfterRender=fine
        g.drawImage(S.r.domElement,j*w,0)
        const foto=S.r.domElement.toDataURL('image/jpeg',.965).split(',')[1]
        const escluso=!gl.isQuery(query)
        for(let k=0;!escluso&&k<5000&&!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE);k++)await new Promise(r=>setTimeout(r,10))
        const scaduta=!escluso&&!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)
        if(escluso||scaduta||!gl.getQueryParameter(query,gl.QUERY_RESULT)){
          const o=n.corpoVero, r=o?.riga
          const dati={i,j,escluso,scaduta,qualita:S.nomeQualita,livello:C.Q,materiali:K.PESO,
            gl:gl.getError(),persa:gl.isContextLost(),render:S.r.info.render,
            mondo:[x0,y0,z0],camera:S.c.matrixWorld.elements,proiezione:S.c.projectionMatrix.elements,
            oggetti:[n.g,n.corpo,o?.g,corpo,...(o?.teste??[])].filter(Boolean).map(m=>({
              nome:m.name,tipo:m.type,visibile:m.visible,scala:m.scale.toArray(),matrice:m.matrixWorld.elements
            })),
            indici:corpo.geometry.index?.count,range:corpo.geometry.drawRange,mezzo:n.tavola,
            stato:n.stato,mix:o?.mix,riga:r,mosse:n.maglie[0].morphTargetInfluences,
            coscia:o?.cav[0]?.toArray(),testa:o&&Array.from(o.P.P.slice(39,42)),
            ossa:o&&Array.from(K.datiOssa.slice(r*K.RIGA,(r+1)*K.RIGA)),chi:corpo.geometry.attributes.chi?.getY(0),
            programmi:S.r.info.programs.map(p=>p.diagnostics?.programLog).filter(Boolean)
          }
          await window.salvaDifetto(i,j,JSON.stringify(dati,null,2),foto)
          throw Error((scaduta?'query scaduta ':escluso?'sciatore escluso dalla scena ':'sciatore fuori campo ')+i+' '+j)
        }
        gl.deleteQuery(query)
      }
      A.spegni(n)
      return {prova,piuma:!!n.stoffa.piuma,jpg:f.toDataURL('image/jpeg',.965).split(',')[1]}
    }
  })
  for(const [i,az] of (sci ? [[5,-83],[8,-83],[6,-83]] : gambe ? [[6,-39],[12,36],[8,143]] : [[6,-23],[12,32],[8,153]])){
    const {prova,piuma,jpg}=await page.evaluate((i,az,g,s)=>window.giacche(i,az,g,s),i,az,gambe,sci)
    assert.deepEqual(errori,[])
    console.log(i,piuma?'piumino':'guscio',prova)
    writeFileSync(join(dir,(sci?'sci-':gambe?'gambe-':'pista-')+i+'.jpg'),Buffer.from(jpg,'base64'))
  }
} finally { await b.close() }
