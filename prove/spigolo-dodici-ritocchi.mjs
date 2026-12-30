// Gli occhi da vicino, il foglio dei dodici e la prova pezzo per pezzo, nello studio, sui Mac: node prove/spigolo-dodici-ritocchi.mjs dopo
import { spawnSync } from 'node:child_process'
const E = { ...process.env }; delete E.PORTA; const dove = E.USCITE ?? 'prove/uscite/spigolo'; let no = 0
for (const [chi, parti] of [['sepp,loris', 'varianti'], ['loris,rudi,volpe,toni', 'occhi'], ['toni,cardamone,greta,milo', 'foglio']]) { const r = spawnSync(process.execPath, ['prove/luci-visi.mjs', dove, chi, parti], { stdio: 'inherit', env: E, timeout: 600000 }); if (r.status) no++ }
process.exit(no ? 1 : 0)
