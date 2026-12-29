// Il giro sui Mac: cappucci di main e di questo ramo con le stesse scene (strumenti/giro-mac.sh cappucci). La pagina non serve: lo studio si costruisce da solo.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
const quale = process.argv[2] ?? 'dopo', E = { ...process.env, PORTA: '5439', ATTESA: '900000' }, U = E.USCITE ?? 'prove/uscite/spigolo', nodo = (...a) => execFileSync(process.execPath, a, { stdio: 'inherit', env: E }); let male = 0
mkdirSync(U, { recursive: true })
if (quale === 'prima') for (const f of ['cappucci-studio.html', 'cappucci-studio.mjs']) copyFileSync('../prove/' + f, 'prove/' + f)
nodo('prove/cappucci-studio.mjs', 'prepara', 'dopo')
for (const s of quale === 'prima' ? ['giu', 'su', 'vicino'] : ['giu', 'su', 'vicino', 'lontano', 'mani', 'maniFronte', 'giuMani']) { // una scena che cade non porta via le altre
  try { nodo('prove/cappucci-studio.mjs', s, 'dopo') } catch { male++; console.log('NO', quale, s) }
  const f = `prove/uscite/cappucci/dopo-${s}.jpg`; if (existsSync(f)) copyFileSync(f, `${U}/cappucci-${quale}-${s}.jpg`)
}
if (quale === 'dopo') try { nodo('prove/krampus-mosse-studio.mjs', 'prepara'); nodo('prove/krampus-mosse-studio.mjs', 'krampus-mosse', 'berretto', 'cammina', 'inchino', 'incontro'); for (const f of readdirSync('prove/uscite/krampus-mosse')) copyFileSync('prove/uscite/krampus-mosse/' + f, `${U}/krampus-${f}`) } catch (e) { male++; console.log('NO krampus', e.message.slice(0, 200)) }
process.exit(male ? 1 : 0)
