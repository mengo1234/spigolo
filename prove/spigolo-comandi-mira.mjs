// Joystick, dita, tastiera e mouse dopo le modifiche alla mira, prima e dopo: bash strumenti/giro-mac.sh comandi-mira
import { spawnSync } from 'node:child_process'
const v = process.argv[2] ?? 'dopo', q = spawnSync(process.execPath, ['prove/comandi.mjs', 'pad', 'tocco', 'tasti'], { encoding: 'utf8', timeout: 1200000, maxBuffer: 1e8, env: { ...process.env, ANGOLO: process.env.ANGOLO ?? 'metal', ATTESA: '600000' } }), R = `${q.stdout}\n${q.stderr}`.split('\n')
console.log(R.join('\n')); console.log(`::notice title=comandi ${v}::${R.filter((r) => /^ok/.test(r)).length} ok ‖ ${R.filter((r) => /^NO|GUARDARE|BENE|rror/.test(r)).map((r) => r.slice(0, 260)).join(' | ')}`); process.exit(v === 'prima' ? 0 : q.status ?? 1)
