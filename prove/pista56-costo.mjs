// BASE=/tmp/p56-old node prove/pista56-costo.mjs. Stessa sessione Node,
// un atleta alla volta, più passaggi in ordine alterno, niente disegno.
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { Scene } from 'three'
import { banco } from './gente-scende.mjs'
import { pista56 } from './pista56-copione.js'

if (!process.env.BASE) throw Error('BASE deve contenere il precedente gente-pista.js')
const vecchio = readFileSync(process.env.BASE + '/gente-pista.js', 'utf8')
registerHooks({ load(url, ctx, next) {
  const r = next(url, ctx)
  // Come in gente-scende, nessuna tela né cucitura in background.
  if (!url.endsWith('gente-pista.js?prima')) return r
  return { ...r, source: vecchio.replace(/\bfolla\(\)\.then/, 'globalThis.FOLLA().then') }
} })
const { AltriSciatori: Prima } = await import('../src/gente-pista.js?prima')
const cpu = process.threadCpuUsage ?? process.cpuUsage
async function misura(Classe, distanza) {
  const pista = banco.percorsi.find(p => p.nome === 'Saxner II')
  const A = new Classe({ scena: new Scene(), percorsi: [pista], quanti: 1, altezza: banco.altezza })
  A.corpi.Q.quanti = 0
  await new Promise(r => setImmediate(r))
  const { passo } = pista56(A, distanza)
  for (let i=0; i<120; i++) passo(1/60)
  const inizio = cpu()
  for (let i=0; i<900; i++) passo(1/60)
  const tempo = cpu(inizio)
  A.togli()
  return (tempo.user + tempo.system)/900
}
for (const metri of [20, 60, 150]) {
  const serie = [[], []]
  for (let i=0; i<5; i++) for (const k of [0,1,1,0]) {
    const us = await misura(k ? banco.AltriSciatori : Prima, metri)
    if (i) serie[k].push(us)
  }
  const mediana = s => { const t = s.slice().sort((a,b) => a-b); return (t[3]+t[4])/2 }
  console.log({ metri, microsecondiPrimaDopo: serie.map(mediana), serie })
}
