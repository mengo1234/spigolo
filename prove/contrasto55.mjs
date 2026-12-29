// Con il Chrome di "node prove/giro-fluido.mjs apri" già pronto:
// POSTI=saxner,bosco MISURA=1920x1080 LIVELLO=ultra node prove/contrasto55.mjs
// Alternative facoltative: SU=spento oppure qualita, ATTESA in secondi, CAMPIONI in moto.
// I JPEG servono per guardare le coppie. Tutti i conti usano i punti RGBA prima della compressione.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

// TRATTO62=1 confronta il filtro direzionale con il giro 55.
async function confronto({ neve62, tratto62, ultra63, posto, moto, livello, su, attesa, campioni }) {
  const F = window.__giro, s = window.__s.scena, R = s.r, N = s.nitida
  const gl = R.getContext(), T = R.domElement, X = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const pausa = ms => new Promise(f => setTimeout(f,ms))
  const quadro = () => new Promise(f => requestAnimationFrame(f))
  const ripristina = (o,k) => {
    const d = Object.getOwnPropertyDescriptor(o,k)
    return () => { if (d) Object.defineProperty(o,k,d); else delete o[k] }
  }
  const neve = neve62 && (await import('/prove/neve62.js')).primaNeve62
  const filtro = tratto62 && (await import('/prove/tratto62.js')).tratto62
  const variante = ultra63 && (await import('/prove/variante63.js')).variante63
  if (ultra63 && typeof variante!=='function') throw Error('Manca variante63')
  const ripristinaPrima = ripristina(s,'contrastoPrima')
  const torna = ripristina(s,'ritrae'), ritrae = s.ritrae
  const richieste = [], terne = [], foto = []
  const gpu = X && !F.via && !gl.getQuery(X.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)
  // Una sola simulazione. La terna comincia dopo il movimento e subito
  // prima del disegno normale: i vettori di moto sono quelli del gioco.
  function terna(salva) {
    const W = T.width, H = T.height, adesso = performance.now(), tornaOra = ripristina(performance,'now')
    const pos = s.c.position.toArray(), rot = s.c.quaternion.toArray(), conta = s.conta
    const prima = s.contrastoPrima, bersaglio = R.getRenderTarget()
    if (bersaglio || gl.drawingBufferWidth !== W || gl.drawingBufferHeight !== H) throw Error('Dimensione della tela inattesa')
    const ripeti = []
    if (N.tempo && N.foto) {
      // Il passato letto non viene sovrascritto. Rimettiamo gli stessi
      // bersagli in lettura e in scrittura, con identico campione di Halton.
      const colori = N.passati.slice(), passi = N.passo.slice()
      const i = N.i, vale = N.vale, passoVale = N.passoVale, pv = N.PV.clone()
      const occhio = N.occhioPrima.clone(), tu = N.tuPrima.clone()
      const sposta = N.mPassi.uniforms.uSpostaPrima.value.clone(), filo = N.mFilo.uniforms.uForza.value
      ripeti.push(() => {
        N.passati.splice(0,2,...colori); N.passo.splice(0,3,...passi)
        Object.assign(N,{ i,vale,passoVale }); N.PV.copy(pv); N.occhioPrima.copy(occhio); N.tuPrima.copy(tu)
        N.mPassi.uniforms.uSpostaPrima.value.copy(sposta); N.mFilo.uniforms.uForza.value = filo
      })
    }
    const misure = []
    const disegna = (a,v) => {
      if (neve && !neve(s.ap,a)) throw Error('Nessun tassello da confrontare')
      if (filtro) filtro(s,a)
      if (variante) variante(s,a)
      s.contrastoPrima = !ultra63 && !tratto62 && !neve62 && a; s.conta = conta
      if (misure.length) for (const ripetiPasso of ripeti) ripetiPasso()
      const n = R.info.render.calls, tr = R.info.render.triangles, q = gpu && gl.createQuery(), dati = { gpu: null }
      if (q) { richieste.push([q,dati]); gl.beginQuery(X.TIME_ELAPSED_EXT,q) }
      try { ritrae.call(s) } finally { if (q) gl.endQuery(X.TIME_ELAPSED_EXT) }
      dati.chiamate = R.info.render.calls - n
      if (ultra63) dati.triangoli = R.info.render.triangles - tr
      misure.push(dati)
      R.setRenderTarget(null)
      gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,v)
      const errore = gl.getError()
      if (gl.isContextLost() || errore !== gl.NO_ERROR) throw Error('Lettura WebGL fallita ('+errore+')')
      if (salva && misure.length < 3) foto.push(T.toDataURL('image/jpeg',.97))
    }
    const a = new Uint8Array(W*H*4), b = new Uint8Array(a.length)
    const tornaPassi = []
    try {
      performance.now = () => adesso
      // Il primo disegno aggiorna le pose e riempie le matrici. Gli altri
      // due rileggono gli stessi array, senza far avanzare le ossa o la folla.
      if (ripeti.length) for (const p of [N.passi,N.altri]) {
        const passo = p.passo
        tornaPassi.push(ripristina(p,'passo'))
        p.passo = function (...args) {
          const n = passo.apply(this,args)
          this.passo = () => n
          return n
        }
      }
      disegna(true,a); disegna(false,b)
      const prima = misura(a,W), dopo = misura(b,W), variazione = differenza(a,b)
      const c = ultra63 ? new Uint8Array(a.length) : b
      disegna(true,c)
      const rumore = differenza(a,c)
      if (!prima.bordi || !dopo.bordi) throw Error('Fotogramma vuoto')
      const rgba = ultra63 ? controllo63(a,b,c,W) : undefined
      return { t:s.t, velocita:window.__s.S.d.v, pos, rot, prima, dopo, variazione, rumore, misure, rgba }
    } finally {
      for (const f of tornaPassi) f()
      if (neve) neve(s.ap,false)
      if (filtro) filtro(s,false)
      tornaOra(); s.contrastoPrima = prima; R.setRenderTarget(bersaglio)
      if (variante) variante(s,false)
    }
  }
  // Contrasto locale: media assoluta e quadratica delle differenze di
  // luminanza orizzontali e verticali. Separiamo le bruciature dai bordi.
  function misura(v,W) {
    let neri=0, bianchi=0, canali=0, somma=0, bordi=0, energia=0
    const riga = new Float32Array(W)
    let sx=0
    for (let i=0,x=0; i<v.length; i+=4,x=(x+1)%W) {
      const r=v[i], g=v[i+1], b=v[i+2], y=(r+2*g+b)*.25
      neri+=+(y===0); bianchi+=+(y===255); somma+=y
      canali+=+(r===0||r===255)+ +(g===0||g===255)+ +(b===0||b===255)
      if (x) { const d=y-sx; bordi+=Math.abs(d); energia+=d*d }
      if (i>=W*4) { const d=y-riga[x]; bordi+=Math.abs(d); energia+=d*d }
      sx=riga[x]=y
    }
    const n=v.length/4, lati=2*n-W-n/W
    return { luminanza:somma/n, bordi:bordi/lati, energia:Math.sqrt(energia/lati), neri, bianchi, canaliSaturiPc:100*canali/(3*n) }
  }
  function differenza(a,b) {
    let punti=0, massimo=0, somma=0, nuoviSaturi=0, recuperati=0
    for (let i=0; i<a.length; i+=4) {
      let m=0
      for (let j=i;j<i+3;j++) {
        const d=Math.abs(a[j]-b[j]); somma+=d; m=Math.max(m,d)
        const c=a[j]===0||a[j]===255, f=b[j]===0||b[j]===255
        nuoviSaturi+=+(f&&!c); recuperati+=+(c&&!f)
      }
      punti+=+(m>0); massimo=Math.max(massimo,m)
    }
    const canali=a.length*.75
    return { punti, massimo, media:somma/canali, nuoviSaturiPc:100*nuoviSaturi/canali, recuperatiPc:100*recuperati/canali }
  }
  // Le statistiche RGB storiche restano identiche. Nel giro 63 leggiamo anche
  // l'alfa e localizziamo i punti cambiati dove le due A coincidono esattamente.
  function controllo63(a,b,c,w) {
    let ab=0, aa=0, alfaAB=0, alfaAA=0, stabili=0, oltre3=0, massimo=0
    let x0=w, y0=a.length/(4*w), x1=-1, y1=-1
    for (let i=0;i<a.length;i+=4) {
      let d=0, rumore=0
      for (let j=i;j<i+4;j++) {
        d=Math.max(d,Math.abs(a[j]-b[j]))
        rumore=Math.max(rumore,Math.abs(a[j]-c[j]))
      }
      ab+=+(d>0); aa+=+(rumore>0)
      alfaAB+=+(a[i+3]!==b[i+3]); alfaAA+=+(a[i+3]!==c[i+3])
      if (rumore || !d) continue
      stabili++; massimo=Math.max(massimo,d)
      if (d<=3) continue
      oltre3++
      const x=(i/4)%w, y=a.length/(4*w)-1-Math.floor(i/(4*w))
      x0=Math.min(x0,x); y0=Math.min(y0,y); x1=Math.max(x1,x); y1=Math.max(y1,y)
    }
    return { ab, aa, alfaAB, alfaAA, stabili, massimo, oltre3, riquadro:oltre3?[x0,y0,x1,y1]:null }
  }
  try {
    s.contrastoPrima = false
    F.regola(livello,su)
    if (su!=='spento') await N.prepara()
    if (moto) await F.vai(posto)
    else await F.fermo(posto)
    await pausa(attesa)
    await quadro(); await quadro()
    if (!!N.foto !== (su!=='spento')) throw Error('Modalità '+su+' non attiva')
    const dati=F.dati()
    await new Promise((ok,ko) => {
      let attendi=3
      const timer=setTimeout(()=>ko(Error('Nessun quadro utile')),120000)
      s.ritrae = function () {
        // Una riflessione o il cambio della tela non rappresentano il fotogramma finale.
        // Lascia finire il disegno e riprova al prossimo quadro, entro lo stesso timeout.
        if (attendi-- > 0 || R.getRenderTarget() || T.width!==gl.drawingBufferWidth || T.height!==gl.drawingBufferHeight) return ritrae.call(s)
        try {
          terne.push(terna(!terne.length))
          if (terne.length < (moto ? campioni : 1)) { attendi=6; return }
          clearTimeout(timer); torna(); ok()
        } catch(e) { clearTimeout(timer); torna(); ko(e) }
      }
    })
    // La lettura della misura non fa parte dei tempi GPU. Sui dispositivi
    // senza estensione e in caso di discontinuità resta null, mai zero.
    if (richieste.length) {
      const fine=performance.now()+2500
      let valide=true
      do {
        await pausa(20)
        if (gl.getParameter(X.GPU_DISJOINT_EXT)) { valide=false; break }
        if (richieste.every(([q])=>gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))) break
      } while (performance.now()<fine)
      if (valide) for (const [q,d] of richieste) if (gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)) d.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
    }
    return { posto,moto,livello,su,dati,terne,foto }
  } finally {
    torna(); ripristinaPrima()
    for (const [q] of richieste) gl.deleteQuery(q)
  }
}

const E=process.env, SPIA=E.SPIA??9333, PORTA=E.PORTA??5410
const misura=E.MISURA??'1920x1080', livello=E.LIVELLO??'ultra', radice='prove/uscite/fluido'
const [width,height]=misura.split('x').map(Number)
const posti=(E.POSTI??'saxner').split(','), modi=(E.SU??'spento,qualita').split(',')
const attesa=Number(E.ATTESA??3)*1000, campioni=Number(E.CAMPIONI??3)
const ultra63=E.VARIANTE63==='1'
if (ultra63 && (E.NEVE62==='1'||E.TRATTO62==='1'||modi.join()!=='spento'||posti.length!==1)) throw Error('Giro 63: seleziona un solo posto in modalità nativa')
const prefisso=ultra63 ? 'ultra63-'+posti[0]+'-foto' : 'contrasto55-'+misura
if (!/^\d+x\d+$/.test(misura) || !width || !height || !Number.isInteger(campioni) || campioni<1 || !Number.isFinite(attesa) || attesa<0) throw Error('Controlla MISURA, ATTESA e CAMPIONI')
if (posti.some(p=>!/^\w+$/.test(p)) || modi.some(s=>!['spento','qualita'].includes(s))) throw Error('Controlla POSTI e SU')
const b=await puppeteer.connect({ browserURL:'http://127.0.0.1:'+SPIA, defaultViewport:null, protocolTimeout:1200000 })
try {
  const p=(await b.pages()).find(q=>q.url().includes(':'+PORTA+'/'))
  if (!p || !await p.evaluate(()=>!!window.__giro?.regola)) throw Error('Avvia prima node prove/giro-fluido.mjs apri sulla porta '+PORTA)
  const cd=await p.createCDPSession(), stati=[]
  const era=await p.evaluate(()=>{ const s=window.__s.scena; return [s.scelta,s.ingrandisce,s.bloccaQualita] })
  try {
    mkdirSync(radice,{recursive:true})
    await p.bringToFront()
    await cd.send('Emulation.setDeviceMetricsOverride',{ width,height,deviceScaleFactor:1,mobile:false })
    await new Promise(f=>setTimeout(f,400))
    for (const su of modi) for (const posto of posti) for (const moto of [false,true]) {
      const { foto, ...r }=await p.evaluate(confronto,{ neve62:E.NEVE62==='1', tratto62:E.TRATTO62==='1', ultra63, posto,moto,livello,su,attesa,campioni })
      const nome=(ultra63 ? prefisso : prefisso+'-'+posto+'-'+su)+'-'+(moto?'moto':'fermo')
      const media=f=>r.terne.reduce((a,t)=>a+f(t),0)/r.terne.length
      const gpu=i=>{
        const ms=r.terne.flatMap(t=>i.map(k=>t.misure[k].gpu)).filter(Number.isFinite)
        return ms.length ? ms.reduce((a,b)=>a+b)/ms.length : null
      }
      r.sintesi={
        bordiPc:100*(media(t=>t.dopo.bordi)/media(t=>t.prima.bordi)-1),
        energiaPc:100*(media(t=>t.dopo.energia)/media(t=>t.prima.energia)-1),
        nuoviSaturiPc:media(t=>t.variazione.nuoviSaturiPc),
        scartoAB:media(t=>t.variazione.media), scartoAA:media(t=>t.rumore.media),
        gpuPrima:gpu([0,2]), gpuDopo:gpu([1])
      }
      r.immagini=foto.map((data,i)=>{
        if (!data.startsWith('data:image/jpeg;base64,')) throw Error('Cattura persa '+nome)
        const f=nome+(i?'-dopo.jpg':'-prima.jpg')
        writeFileSync(radice+'/'+f,Buffer.from(data.split(',')[1],'base64'))
        return f
      })
      stati.push(r)
      writeFileSync(radice+'/'+prefisso+'.json',JSON.stringify(stati,null,1))
      const q=r.sintesi, ms=x=>x==null?'n.d.':x.toFixed(2)
      console.log(nome, r.dati.disegna.join('×')+' → '+r.dati.tela.join('×'), 'bordi %',q.bordiPc.toFixed(2),'energia %',q.energiaPc.toFixed(2),'nuovi saturi %',q.nuoviSaturiPc.toFixed(4),'scarto AB/AA',q.scartoAB.toFixed(3),q.scartoAA.toFixed(3),'GPU ms',ms(q.gpuPrima),'→',ms(q.gpuDopo))
      if (q.scartoAB<=q.scartoAA) console.warn('Differenza non distinguibile dalla ripetizione A/A',nome)
    }
  } finally {
    try { await p.evaluate(([l,su,b])=>{ window.__giro.regola(l,su); window.__s.scena.bloccaQualita=b },era) }
    finally { await cd.detach() }
  }
} finally { await b.disconnect() }
