// Paesaggio con ombre vicine, prima e dopo il filtro delle ombre (src/luce.js): bosco, facciata, gronda, ombrellone, tavolo. node prove/spigolo-ombre-foto.mjs prima|dopo   (serve il gioco acceso)
import { spawnSync } from 'node:child_process'
const r = spawnSync(process.execPath, ['prove/spigolo-rifugi.mjs', process.argv[2], 'bosco', 'facciata-gioco', 'facciata-10m', 'gronda-10m', 'ombrellone-aperto-gioco', 'tavolo-birra-gioco', 'parapetto-gioco'], { stdio: 'inherit' }); process.exit(r.status ?? 1)
