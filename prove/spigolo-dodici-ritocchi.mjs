// Prova pezzo per pezzo e occhi da vicino nello studio, poi i dodici ai loro posti in partita: node prove/spigolo-dodici-ritocchi.mjs dopo   (serve il gioco acceso)
import { spawnSync } from 'node:child_process'
const E = { ...process.env }; delete E.PORTA; const dove = E.USCITE ?? 'prove/uscite/spigolo'; let no = 0
for (const [chi, parti] of [['sepp,volpe', 'varianti'], ['loris,rudi,volpe,sepp', 'occhi']]) { const r = spawnSync(process.execPath, ['prove/luci-visi.mjs', dove, chi, parti], { stdio: 'inherit', env: E, timeout: 600000 }); if (r.status) no++ }
{ const r = spawnSync(process.execPath, ['prove/spigolo-volti-vivi.mjs', process.argv[2] ?? 'dopo'], { stdio: 'inherit', env: { ...process.env, PARTI: 'posti,memoria', FILM: '0' }, timeout: 1500000 }); if (r.status) no++ }
process.exit(no ? 1 : 0)
