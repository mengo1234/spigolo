// Gli occhi da vicino e il foglio dei dodici con la gente comune accanto, nello studio, sui Mac: node prove/spigolo-dodici-unione.mjs dopo
import { spawnSync } from 'node:child_process'
const E = { ...process.env }; delete E.PORTA; const dove = E.USCITE ?? 'prove/uscite/spigolo'; let no = 0
for (const [chi, parti] of [['loris,rudi,volpe,toni', 'occhi'], ['thea,greta,ilse,milo', 'occhi'], ['sepp,kassian,cardamone,fumagalli', 'occhi'], ['volpe', 'macchia'], ['loris,rudi,greta,volpe,milo,kassian,toni,cardamone', 'foglio'], ['sciatore#30,montanaro#35,loris', 'occhi']]) { const r = spawnSync(process.execPath, ['prove/luci-visi.mjs', dove, chi, parti], { stdio: 'inherit', env: E, timeout: 600000 }); if (r.status) no++ }
process.exit(no ? 1 : 0)
