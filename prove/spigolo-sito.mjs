// Il sito pubblicato, provato su un Mac libero: si apre, riconosce il viso, si salva tutto e si riapre senza rete. node prove/spigolo-sito.mjs dopo
import { spawnSync } from 'node:child_process'
const r = spawnSync(process.execPath, ['prove/online.mjs'], { stdio: 'inherit', timeout: 15 * 60000, env: { ...process.env, ANGOLO: process.env.ANGOLO ?? (process.platform === 'darwin' ? 'metal' : 'd3d11') } })
process.exit(r.status ?? 1)
