// Quanto ci mette la scheda grafica di Windows a preparare un programma. node prove/compila.mjs file.glsl [...]   (vertici, poi «=====FRAG», poi il resto)
import puppeteer from 'puppeteer-core'
import { readFileSync } from 'node:fs'
const LIMITE = +(process.env.LIMITE ?? 60000)
for (const f of process.argv.slice(2)) {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--disable-gpu-shader-disk-cache'] })
  const p = await b.newPage(), t = readFileSync(f, 'utf8').replace(/^PROG \d+\n/, ''), [v, fr] = t.split('\n=====FRAG\n')
  const r = await Promise.race([p.evaluate((v, fr) => { const g = document.createElement('canvas').getContext('webgl2'), q = g.createProgram(), t = performance.now(); for (const [k, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, fr]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); g.attachShader(q, o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) return 'ERRORE ' + g.getShaderInfoLog(o).slice(0, 500) } g.linkProgram(q); const ok = g.getProgramParameter(q, g.LINK_STATUS); return ((performance.now() - t) / 1000).toFixed(1) + ' s ' + (ok ? 'ok' : 'NON VA ' + g.getProgramInfoLog(q).slice(0, 400)) }, v, fr), new Promise((si) => setTimeout(si, LIMITE, 'oltre ' + LIMITE / 1000 + ' s'))])
  console.log(f.split('/').pop(), r); b.process().kill()
}
process.exit(0)
