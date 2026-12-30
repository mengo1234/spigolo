// Chi usa il processore durante una misura, solo sul PC: quanti nuclei prende il browser della prova (con tutti i suoi processi) e quanti gli altri programmi.
//   const a = guardaChi(); …; const q = confrontaChi(a, guardaChi(), b.process().pid)
import { execSync } from 'node:child_process'
import { cpus } from 'node:os'
const COMANDO = `Get-CimInstance Win32_Process | ForEach-Object { '{0};{1};{2};{3}' -f $_.ProcessId,$_.ParentProcessId,$_.Name,[int64](($_.KernelModeTime+$_.UserModeTime)/10000) }`
export const guardaChi = () => { if (process.platform !== 'win32') return null; try { return { t: Date.now(), P: new Map(execSync(`powershell -NoProfile -Command "${COMANDO}"`, { maxBuffer: 1 << 24 }).toString().trim().split(/\r?\n/).map((r) => r.split(';')).map(([id, padre, n, ms]) => [+id, { padre: +padre, n, ms: +ms }])) } } catch { return null } }
/** Nuclei in media fra due sguardi. I processi finiti nel mezzo non si vedono. */
export function confrontaChi(a, b, radice) {
  if (!a || !b) return null; const s = (b.t - a.t) / 1000, miei = new Set([radice]); for (let n = -1; n !== miei.size;) { n = miei.size; for (const [id, q] of b.P) if (miei.has(q.padre)) miei.add(id) }
  let gioco = 0, altri = 0; const N = {}; for (const [id, q] of b.P) { if (!id) continue; /* il processo fermo di Windows */ const c = (q.ms - (a.P.get(id)?.ms ?? 0)) / 1000 / s; if (miei.has(id)) gioco += c; else { altri += c; N[q.n] = (N[q.n] ?? 0) + c } }
  const g = (x) => +x.toFixed(1); return { secondi: Math.round(s), nuclei: cpus().length, gioco: g(gioco), altri: g(altri), chi: Object.entries(N).sort((x, y) => y[1] - x[1]).slice(0, 6).filter((q) => q[1] >= 0.05).map(([n, c]) => n + ' ' + g(c)).join(' · ') }
}
