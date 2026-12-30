// Il paese dall'alto, due versioni affiancate: dove va ognuno, la scia degli ultimi venti secondi e, per chi ce l'ha, il motivo. Dieci secondi di vita per ogni secondo di film.
// node prove/percorsi-film.mjs uscita.mp4 cartella-src-prima [cartella-src-dopo] · MINUTI=5 · CHROME=… · serve ffmpeg
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const MIN = +(process.env.MINUTI ?? 5), io = new URL(import.meta.url).pathname
if (process.env.SCRIVI) { // una versione sola: posizioni due volte al secondo
  const { gente } = await import('./banco-paese.mjs'), F = await gente('paese'), G = F.G, L = F.g.gente, Q = []; for (let i = 0; i < 1800; i++) F.passo(1 / 30)
  for (let i = 0; i < MIN * 1800; i++) { F.passo(1 / 30); if (i % 15 === 0) Q.push(L.map((p) => (p.rif.stato === 'festa' ? [+(p.corpo.x + G.ox).toFixed(2), +(p.corpo.z + G.oz).toFixed(2), +p.corpo.giro.toFixed(2), p.m.perche ?? ''] : null))) }
  const T = []; for (let z = -1385; z < -1318; z++) for (let x = 190; x < 340; x++) T.push(G.P.tipo(x, z)); writeFileSync(process.env.SCRIVI, JSON.stringify({ Q, T })); process.exit(0)
}
const [uscita, prima, dopo] = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), 'percorsi-')), dati = [prima, dopo].map((src, i) => { const f = join(dir, i + '.json'); spawnSync('node', [io], { env: { ...process.env, SCRIVI: f, ...(src ? { SRC: src } : {}) }, stdio: 'inherit' }); return JSON.parse(readFileSync(f)) })
const { default: puppeteer } = await import('puppeteer-core'), b = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium', headless: true, args: ['--no-sandbox'] })
try {
  const p = await b.newPage(); await p.setContent('<canvas width=1200 height=1100></canvas>')
  await p.evaluate((D) => {
    const c = document.querySelector('canvas').getContext('2d'), K = 8, tinta = ['#30343a', '#e4e8ec', '#f3d35e', '#a9aeb7', '#ccd0d6', '#e9edf0']
    window.quadro = (n) => { D.forEach(({ Q, T }, v) => { c.save(); c.translate(0, v * 550); c.beginPath(); c.rect(0, 0, 1200, 545); c.clip(); T.forEach((t, i) => { c.fillStyle = tinta[t] ?? '#f7f9fb'; c.fillRect((i % 150) * K, Math.floor(i / 150) * K, K + 1, K + 1) })
      Q[n].forEach((q, k) => { const col = `hsl(${(k * 137) % 360} 70% 36%)`; c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); let su = false; for (let j = Math.max(0, n - 40); j <= n; j++) { const o = Q[j][k]; if (!o) { su = false; continue } const X = (o[0] - 190) * K, Y = (o[1] + 1385) * K; su ? c.lineTo(X, Y) : c.moveTo(X, Y); su = true } c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1; if (!q) return
        const X = (q[0] - 190) * K, Y = (q[1] + 1385) * K; c.fillStyle = col; c.beginPath(); c.arc(X, Y, 5, 0, 7); c.fill(); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.sin(q[2]) * 12, Y + Math.cos(q[2]) * 12); c.stroke(); if (q[3]) { c.font = '13px sans-serif'; c.fillText(q[3], X + 8, Y - 6) } })
      c.fillStyle = '#c0281e'; c.font = 'bold 24px sans-serif'; c.fillText(v ? 'DOPO' : 'PRIMA', 14, 530); c.restore() }) }
  }, dati)
  const N = dati[0].Q.length; for (let n = 0; n < N; n++) { await p.evaluate((n) => window.quadro(n), n); writeFileSync(join(dir, String(n).padStart(4, '0') + '.jpg'), await (await p.$('canvas')).screenshot({ type: 'jpeg', quality: 85 })) }
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '20', '-i', join(dir, '%04d.jpg'), '-pix_fmt', 'yuv420p', '-crf', '26', uscita], { stdio: 'inherit' }); console.log(uscita, N, 'quadri')
} finally { await b.close(); rmSync(dir, { recursive: true, force: true }) }
