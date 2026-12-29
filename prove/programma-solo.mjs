// node prove/programma-solo.mjs <cartella> <nome> [altri nomi]   Un programma alla volta in una pagina vuota, col gioco spento: quanto ci mette Chrome a legarlo e poi al primo disegno.
// Legge <cartella>/<nome>-vs.glsl e -fs.glsl (li scrive prove/prima-persona.mjs). Profilo nuovo, quindi niente traduzioni conservate.
import puppeteer from 'puppeteer-core'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const [, , dove, ...nomi] = process.argv, profilo = mkdtempSync(join(tmpdir(), 'spigolo-solo-'))
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, userDataDir: profilo, protocolTimeout: 1800000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  for (const n of nomi) {
    const p = await b.newPage(), [v, f] = ['vs', 'fs'].map((k) => readFileSync(join(dove, `${n}-${k}.glsl`), 'utf8'))
    const r = await p.evaluate(async (v, f, massimo) => {
      const g = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }).getContext('webgl2'), x = g.getExtension('KHR_parallel_shader_compile'), i = g.getExtension('WEBGL_debug_renderer_info'), t0 = performance.now(), s = (k, t) => { const q = g.createShader(k); g.shaderSource(q, t); g.compileShader(q); return q }
      const a = s(g.VERTEX_SHADER, v), c = s(g.FRAGMENT_SHADER, f), P = g.createProgram(); g.attachShader(P, a); g.attachShader(P, c); g.linkProgram(P)
      while (!g.getProgramParameter(P, x.COMPLETION_STATUS_KHR)) { if (performance.now() - t0 > massimo) return { nonFinito: massimo }; await new Promise((q) => setTimeout(q, 50)) }
      const lega = performance.now() - t0, bene = g.getProgramParameter(P, g.LINK_STATUS); if (!bene) return { lega, errore: (g.getProgramInfoLog(P) + g.getShaderInfoLog(c) + g.getShaderInfoLog(a)).slice(0, 600) }
      g.useProgram(P); const t1 = performance.now(); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); return { lega: Math.round(lega), primoDisegno: Math.round(performance.now() - t1), errore: g.getError(), scheda: g.getParameter(i.UNMASKED_RENDERER_WEBGL).slice(0, 70) }
    }, v, f, +(process.env.ATTESA ?? 900) * 1000)
    console.log(n, JSON.stringify(r)); await p.close()
  }
} finally { await b.close().catch(() => {}); try { rmSync(profilo, { recursive: true, force: true, maxRetries: 5 }) } catch {} }
