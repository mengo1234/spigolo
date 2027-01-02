// I Krampus visti in partita sui Mac, un pezzo alla volta: dialogo al fuoco, dialogo dopo un passo col tempo zero, neve fresca con parata, schivata e lite in tanti, e il re di notte.
// Lo lancia il giro (strumenti/giro-mac.sh krampus-online dopo). A mano, un pezzo solo: node prove/spigolo-krampus-online.mjs dopo re
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
if (process.argv[2] === 'prima') process.exit(0) // le foto di prima sono nel diario
const USCITE = process.env.USCITE ?? 'prove/uscite/spigolo', PEZZI = { // nome: [comando, ambiente, minuti]
  re: [['prove/krampus-studio.mjs', 're-25m', 're-25m-prima', 're-25m-notte', 're-25m-giorno', 're-intero', 'villa-re-vicino', 'gigante-dietro', 'gigante-10m', 'gigante-2m'], { ATTESA: '600' }, 14],
  dialogo: [['prove/spigolo-krampus.mjs', 'dopo'], { FUOCO: '1', FATTI: '1', DIALOGHI: '2', PORTA: '5449' }, 25],
  contatto: [['prove/con-server.mjs', 'prove/krampus-lite-partita.mjs'], { CONTATTO: '1', FINE: '1000', PORTA: '5453' }, 22],
  lite: [['prove/con-server.mjs', 'prove/krampus-lite-partita.mjs'], { DIFESA: '1', NEVE: '1', FINE: '1200', PORTA: '5451' }, 25],
  avvicina: [['prove/con-server.mjs', 'prove/krampus-avvicina-partita.mjs'], { FINE: '1200', PORTA: '5455' }, 25],
  pubblico: [['prove/con-server.mjs', 'prove/krampus-pubblico-partita.mjs'], { FINE: '1200', PORTA: '5461' }, 25],
  siediti: [['prove/con-server.mjs', 'prove/krampus-siediti-partita.mjs'], { FINE: '1200', PORTA: '5465' }, 25],
  casa: [['prove/con-server.mjs', 'prove/krampus-casa-partita.mjs'], { FINE: '1200', PORTA: '5487' }, 25],
  gara: [['prove/con-server.mjs', 'prove/krampus-gara-partita.mjs'], { FINE: '1200', PORTA: '5491' }, 25],
  smarrito: [['prove/con-server.mjs', 'prove/krampus-smarrito-partita.mjs'], { FINE: '1200', PORTA: '5492' }, 25],
  caduto: [['prove/con-server.mjs', 'prove/krampus-caduto-partita.mjs'], { FINE: '1200', PORTA: '5493' }, 25],
  insalto: [['prove/con-server.mjs', 'prove/krampus-insalto-partita.mjs'], { FINE: '1200', PORTA: '5494' }, 25],
  schiva: [['prove/con-server.mjs', 'prove/krampus-schiva-partita.mjs'], { FINE: '1200', PORTA: '5489' }, 25],
  verso: [['prove/con-server.mjs', 'prove/krampus-verso-partita.mjs'], { FINE: '1200', PORTA: '5485' }, 25],
  sbarra: [['prove/con-server.mjs', 'prove/krampus-sbarra-partita.mjs'], { FINE: '1200', PORTA: '5483' }, 25],
  dietro: [['prove/con-server.mjs', 'prove/krampus-dietro-partita.mjs'], { FINE: '1200', PORTA: '5481' }, 25],
  imbianca: [['prove/con-server.mjs', 'prove/krampus-imbianca-partita.mjs'], { FINE: '1200', PORTA: '5479' }, 25],
  spruzzo: [['prove/con-server.mjs', 'prove/krampus-spruzzo-partita.mjs'], { FINE: '1200', PORTA: '5477' }, 25],
  curiosa: [['prove/con-server.mjs', 'prove/krampus-curiosa-partita.mjs'], { FINE: '1200', PORTA: '5471' }, 25],
  curiosaGesti: [['prove/krampus-mosse-studio.mjs', 'krampus-curiosa', 'curiosa_sbircia', 'curiosa_tocca'], { ATTESA: '400000', PORTA: '5473' }, 12],
  armato: [['prove/con-server.mjs', 'prove/krampus-armato-partita.mjs'], { FINE: '1200', PORTA: '5467' }, 25],
  armatoGesti: [['prove/krampus-mosse-studio.mjs', 'krampus-armato', 'armato_mani', 'armato_mani_poco', 'armato_giu', 'armato_mani_seduto'], { ATTESA: '400000', PORTA: '5469' }, 12],
  ridono: [['prove/krampus-mosse-studio.mjs', 'krampus-pubblico', 'pubblico_smorfia', 'pubblico_sganascia', 'pubblico_applaude', 'pubblico_porge', 'congedo_saluta', 'congedo_corno', 'buio_scruta', 'fuoco_posto', 'fuoco_scansati'], { ATTESA: '400000', PORTA: '5463' }, 10],
  gesti: [['prove/krampus-mosse-studio.mjs', 'krampus-vicino', 'vicino_mento','vicino_annusa','vicino_corna','vicino_braccia','vicino_sussulto','vicino_gomito','vicino_spolvera','vicino_prego','vicino_via','vicino_ripara'], { ATTESA: '400000', PORTA: '5457' }, 15],
  palle: [['prove/krampus-mosse-studio.mjs', 'krampus-palle', 'palle_testa', 'palle_dietro', 'palle_petto', 'palle_gamba', 'palle_tira', 'palle_tira_lato'], { ATTESA: '400000', PORTA: '5459' }, 12],
  zero: [['prove/spigolo-krampus.mjs', 'dopo'], { FUOCO: '1', FATTI: '1', DIALOGHI: '1', TEMPO_ZERO: '1', PORTA: '5453' }, 15], // qui gli errori si vogliono vedere: non conta per l'esito
}
const ADESSO = ['insalto'] /* quelli del giro di adesso; gli altri si chiedono per nome */, chiesti = process.argv.length > 3 ? process.argv.slice(3) : ADESSO, esiti = {}
for (const [n, [comando, ambiente, minuti]] of Object.entries(PEZZI)) {
  if (chiesti.length && !chiesti.includes(n)) continue; const t = Date.now(); console.log('══', n); const q = spawnSync(process.execPath, comando, { stdio: 'inherit', timeout: minuti * 60000, env: { ...process.env, ...ambiente, USCITE: join(USCITE, n) } }); esiti[n] = `${q.status === 0 ? 'passa' : q.status === null ? 'tempo finito' : 'NON passa'} in ${Math.round((Date.now() - t) / 1000)} s`
}
console.log('ESITI', JSON.stringify(esiti)); process.exit(Object.entries(esiti).some(([n, e]) => n !== 'zero' && !e.startsWith('passa')) ? 1 : 0)
