// Quanto costa usare più programmi di quanti Chrome ne tiene pronti: una pagina con N programmi piccoli, tutti diversi, uno per disegno. node prove/riserva.mjs (CHROME, ANGOLO)
import puppeteer from 'puppeteer-core'
const E = process.env, b = await puppeteer.launch({ executablePath: E.CHROME, headless: false, defaultViewport: null, args: ['--start-fullscreen', '--ignore-gpu-blocklist', ...(E.ANGOLO ? [`--use-angle=${E.ANGOLO}`] : [])] }), p = (await b.pages())[0]
console.log('■ Chrome', await b.version()); await p.goto('about:blank')
const R = await p.evaluate(async () => {
  const c = document.createElement('canvas'); c.width = 640; c.height = 360; document.body.append(c); const g = c.getContext('webgl2', { antialias: false }), S = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o }, P = [], K = []
  for (let i = 0; i < 170; i++) { const q = g.createProgram(); g.attachShader(q, S(g.VERTEX_SHADER, `#version 300 es\nuniform float k; void main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*.1; gl_Position=vec4(p+k*${i + 1}.,0.,1.); }`)); g.attachShader(q, S(g.FRAGMENT_SHADER, `#version 300 es\nprecision highp float; out vec4 o; void main(){ o=vec4(${(i / 170).toFixed(5)},.2,.3,1.); }`)); g.linkProgram(q); P.push(q); K.push(g.getUniformLocation(q, 'k')) }
  const gira = async (N, verso) => { const v = []; let n = 0; const fai = () => { n++; for (let j = 0; j < 170; j++) { const w = j % N, i = verso && n & 1 ? N - 1 - w : w; g.useProgram(P[i]); g.uniform1f(K[i], n * 1e-5); g.drawArrays(g.TRIANGLES, 0, 3) } }
    await new Promise((f) => { const t0 = performance.now(), h = (t) => { if (performance.now() - t0 > 1000) v.push(t); fai(); if (performance.now() - t0 < 4000) requestAnimationFrame(h); else f() }; requestAnimationFrame(h) }); const d = v.slice(1).map((t, i) => t - v[i]); return 1000 * d.length / d.reduce((a, b) => a + b, 0) }
  const out = []; for (const N of [40, 64, 80, 90, 95, 97, 100, 110, 130, 160]) out.push([N, await gira(N, false), await gira(N, true)]); return out
})
for (const [n, a, z] of R) console.log(`■ ${String(n).padStart(3)} programmi: ${a.toFixed(1)} fps · avanti e indietro ${z.toFixed(1)} fps`)
await b.close(); process.exit(0)
