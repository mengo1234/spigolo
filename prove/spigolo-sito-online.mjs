// Il sito vero, aperto su un Mac di GitHub dopo la pubblicazione: bash strumenti/giro-mac.sh sito-online. L'esito esce come nota del giro.
// Senza prove/uscite/attore.y4m la fotocamera non riconosce nessuno: quella parte si guarda sul PC, qui contano apertura, salvataggio e riapertura senza rete.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') process.exit(0)
const r = spawnSync(process.execPath, ['prove/online.mjs'], { encoding: 'utf8', timeout: 25 * 60000 }), t = (r.stdout + r.stderr).split('\n').filter((x) => /aperta|salvata|riaperta|RIUSCITO|ERR|Error|^\d{3} /.test(x)).map((x) => x.slice(0, 160))
const v = (await (await fetch('https://mengo1234.github.io/spigolo/sw.js')).text()).match(/spigolo-[0-9a-f]+/)?.[0], bene = /riaperta senza rete/.test(r.stdout) && !/^ERR|^[45]\d\d /m.test(r.stdout)
console.log(r.stdout, r.stderr); console.log(`::notice title=sito ${v} ${bene ? 'VERDE' : 'ROSSO'}::${t.join(' · ')}`); process.exit(bene ? 0 : 1)
