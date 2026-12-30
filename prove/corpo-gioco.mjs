// Lanci e curve veri in partita (server acceso). node prove/corpo-gioco.mjs [sci-lancio tavola-lancio sci-curve tavola-curve]
// Se il computer perde la scheda grafica la pagina si riapre da sola e la prova si ferma: si rifanno, una volta, solo le scene che mancano.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
const voglio = process.argv.slice(2).filter((a) => /^(sci|tavola)-/.test(a)), dir = process.env.USCITE ? `${process.env.USCITE}/gioco` : 'prove/uscite/corpo-gioco'
const ATTESE = { lancio: 13, curve: 9 }, inizio = Date.now()
let L = voglio.length ? voglio : ['sci-lancio', 'tavola-lancio', 'tavola-curve', 'sci-curve'], esito = 1
for (let giro = 0; giro < 2 && L.length; giro++) {
  if (giro) console.log('si rifanno:', L.join(' '))
  esito = spawnSync(process.execPath, ['prove/atterraggi-film.mjs', 'corpo-gioco', ...L], { stdio: 'inherit', env: { ...process.env, SCENE_IN_PIU: '/prove/corpo-gioco-scene.js', CARTELLA: dir } }).status ?? 1
  const F = existsSync(dir) ? readdirSync(dir) : []; if (esito) L = L.filter((n) => F.filter((f) => f.startsWith(n + '-')).length < ATTESE[n.split('-')[1]]); else L = []
}
console.log(L.length ? 'MANCANO: ' + L.join(' ') : 'tutte le scene fatte', ((Date.now() - inizio) / 1000).toFixed(0), 's'); process.exit(L.length ? 1 : 0)
