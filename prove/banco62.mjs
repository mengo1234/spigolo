// Radeon 890M reale, solo su localhost. Esecuzione descritta in banco62.md.
// Riuso integrale del giro in moto. Il cronometro GPU è quello della pagina.
import { cadenza } from './cadenza62.mjs'
import puppeteer from 'puppeteer-core'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { readFileSync, writeFileSync } from 'node:fs'

const tipo = process.argv[2] ?? 'insieme'
const tappe = { ritmo: ['saxner','bosco','stazione','festa'], insieme: ['saxner','bosco'], neve: ['veloce','bosco'], dettaglio: ['saxner','stazione'] }
if (!Object.hasOwn(tappe,tipo)) throw Error('Scegli ritmo, insieme, neve o dettaglio')
const env = { ...process.env, MISURA:'1920x1080', LIVELLO:'ultra', SU:'spento', ATTESA:'3', SPRECHI:'' }
const url = porta => 'http://127.0.0.1:' + Number(porta)
const b = await puppeteer.connect({ browserURL:url(env.SPIA ?? 9333), defaultViewport:null })
const prefisso = 'banco62-' + tipo + '-' + Date.now(), percorso = 'prove/uscite/fluido/'
const scadenza = Date.now()+480000
try {
  const p = (await b.pages()).find(x=>new URL(x.url()).origin === url(env.PORTA ?? 5410))
  if (!p) throw Error('Avvia prima giro-fluido.mjs apri')
  await p.bringToFront()
  const modalita = async prima => p.evaluate(async (tipo,prima) => {
    const F = window.__giro, s = window.__s.scena, d = F.dati()
    if (tipo!=='ritmo' && (!/\b890M\b/i.test(d.gpu) || !/Direct3D11|D3D11/i.test(d.gpu))) throw Error('Richiesta Radeon 890M con D3D11, rilevata '+d.gpu)
    if (!d.cronometro || F.via || document.hidden || s.r.getContext().isContextLost()) throw Error('Controlla cronometro GPU e finestra attiva')
    if (s.scelta!=='ultra' || s.ingrandisce!=='spento' || s.contrastoPrima ||
        d.tela.join()!=='1920,1080' || d.disegna.join()!=='1920,1080' || d.dpr!==1) throw Error('Serve Ultra 1920×1080 nativo')
    if (tipo==='ritmo') return
    const neve = tipo!=='dettaglio' && (await import('/prove/neve62.js')).primaNeve62
    if (tipo!=='neve') {
      if (!('prima62' in s.nitida && 'prima62' in s.finitura)) throw Error('Versione senza confronto del dettaglio')
      const { tratto62 } = await import('/prove/tratto62.js')
      tratto62(s,prima)
    }
    if (tipo!=='dettaglio') neve(s.ap,prima)
  },tipo,prima)
  const serie = []
  async function giro(posto,i,etichetta) {
    await modalita(etichetta[0]==='A')
    const nome = [prefisso,posto,i,etichetta].join('-')
    const timeout = scadenza-Date.now()
    if (timeout<16500) throw Error('Tempo terminato. Escludere la serie incompleta.')
    const { stdout } = await promisify(execFile)(process.execPath,['prove/giro-fluido.mjs','giro',nome,i?'10':'5'],
      {env:{...env,POSTI:posto},timeout:Math.min(40000,timeout)})
    console.log(etichetta,stdout.trim().split('\n').at(-1))
    const { posti,dati } = JSON.parse(readFileSync(percorso+nome+'-1920x1080.json','utf8'))
    const c = posti[posto]
    const campioni = await p.evaluate(() => window.__giro.q.slice(2).filter(o=>o.t>0).map(o=>[o.t,o.g]))
    if (campioni.length!==c.quadri) throw Error('Intervalli mancanti in '+nome)
    const gpu = campioni.filter(([,g])=>g>0).length
    const ritmo = cadenza(campioni.map(([t])=>t))
    if (!c.cpu || !c.gpu || gpu<c.quadri*.8 || dati.tela.join()!=='1920,1080' || dati.disegna.join()!=='1920,1080')
      throw Error('Misura incompleta o risoluzione diversa in '+nome)
    return { etichetta, ...c, ritmo, lettureGPU:gpu, scheda:dati.gpu }
  }
  await modalita(false)
  try {
    for (const posto of tappe[tipo]) {
      await giro(posto,0,'avvio')
      for (let i=1;i<=3;i++) {
        if (tipo==='ritmo') {
          const tratto=await giro(posto,i,'gioco')
          serie.push({posto,i,tratto})
          writeFileSync(percorso+prefisso+'.json',JSON.stringify(serie,null,2))
          console.log(posto,i,tratto.ritmo)
          continue
        }
        const tratti = []
        for (const k of ['A1','B1','B2','A2']) tratti.push(await giro(posto,i,k))
        const scarto = k => (tratti[1][k]+tratti[2][k]-tratti[0][k]-tratti[3][k])/2
        const delta = Object.fromEntries(['gpu','cpu','fps','peggio1','triangoli','chiamate'].map(k=>[k,+scarto(k).toFixed(3)]))
        serie.push({posto,i,tratti,delta})
        writeFileSync(percorso+prefisso+'.json',JSON.stringify(serie,null,2))
        console.log(posto,i,'B meno A',delta)
      }
    }
  } finally {
    await p.evaluate(async tipo=>{
      const s=window.__s?.scena
      if (!s || tipo==='ritmo') return
      if (tipo!=='neve' && 'prima62' in s.nitida) (await import('/prove/tratto62.js')).tratto62(s,false)
      if (tipo!=='dettaglio' && window.__giro) (await import('/prove/neve62.js')).primaNeve62(s.ap,false)
    },tipo)
  }
} finally { b.disconnect() }
