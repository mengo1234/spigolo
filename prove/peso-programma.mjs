// Quanto ci mette la scheda a preparare un programma, intero e senza un pezzo per volta. Il testo lo salva prove/avvio-pc.mjs con SPIA=1.
//   node prove/peso-programma.mjs prove/uscite/pc/programma-158.glsl      (SOLO=nome,nome · DIETRO=quanti insieme)
import puppeteer from 'puppeteer-core'
import { readFileSync } from 'node:fs'
const [V, F] = readFileSync(process.argv[2], 'utf8').split('\n//======\n'), via = (s, cerca, metti) => { if (!s.includes(cerca)) throw new Error('non trovo ' + cerca); return s.replace(cerca, metti) }
const spegni = (cond) => (s) => { const i = s.lastIndexOf('void main()'); return s.slice(0, i) + via(s.slice(i), cond, cond.replace(/\((.*)\)$/s, '(false)')) }
/** Il corpo di una funzione diventa `ritorno`. */
const vuota = (nome, ritorno) => (s) => { const m = s.match(new RegExp(`\\b(float|vec\\d|void|bool) ${nome}\\s*\\([^)]*\\)\\s*\\{`)); if (!m) throw new Error('non trovo ' + nome); let d = 1, k = m.index + m[0].length; const a = k; while (d) { const c = s[k++]; if (c === '{') d++; else if (c === '}') d-- } return s.slice(0, a) + ritorno + s.slice(k - 1) }
const P = {
  intero: (s) => s,
  'solo la forma': [(s) => s, () => '#version 300 es\nprecision highp float; out vec4 c; void main(){ c=vec4(1.); }'],
  ferite: spegni('if (vFer.x + vFer.y > .5)'), testa: spegni('else if (tipo == 8)'), 'strato 12': spegni('else if (strato == 12)'), 'tipo 10': spegni('else if (tipo == 10)'), 'tipo 20': spegni('else if (tipo == 20)'), 'tipo 19': spegni('if (tipo == 19)'),
  'senza quattro giri': (s) => via(s, 'for(int i=0;i<4;i++) if(uFer[i].w>0.){', 'for(int i=0;i<1;i++) if(uFer[i].w>0.){'),
  'una per volta': (s) => { // gli stessi conti, ma ogni ferita si legge dentro il giro invece di passare da un elenco
    s = via(s, /vec4 uFer\[4\], uFerT\[4\];/.exec(s)[0], ''); s = via(s, 'vec3 ferite(vec3 P){', 'vec3 ferite(vec3 P, int riga_){'); s = via(s, 'if(uFer[i].w>0.){', '{ vec4 dove_=texelFetch(ossaT,ivec2(198+i,riga_),0), come_=texelFetch(ossaT,ivec2(202+i,riga_),0); if(dove_.w<=0.) continue;')
    s = s.replaceAll('uFerT[i].', 'come_.').replaceAll('uFer[i].', 'dove_.'); s = s.replace(/for \(int i = 0; i < 4; i\+\+\) \{ uFer\[i\] = .*?, 0\); \} vec3 fer = ferite\(vRest\);/, 'vec3 fer = ferite(vRest, y);'); if (/uFer/.test(s)) throw new Error('resta un pezzo: ' + s.match(/.{40}uFer.{60}/)[0]); const u = s.match(/uniform [^;\n]*ossaT[^;\n]*;/)[0]; return s.replace(u, '').replace('float fH(vec3 p)', u + '\nfloat fH(vec3 p)') },
  taglio: vuota('copreVia', ''), tessuti: vuota('tessutoCucito', 'return vec3(.5);'), onde: vuota('onde', 'return .5;'), tinta: vuota('tinta', 'return vec4(.5);'), scritte: vuota('scritta', 'return vec2(0.);'),
}
const nomi = process.env.SOLO?.split(',') ?? Object.keys(P), b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-first-run', '--disable-gpu-shader-disk-cache'] })
try {
  const p = await b.newPage(); await p.goto('about:blank')
  console.log(await p.evaluate(() => { const g = (window.g = document.createElement('canvas').getContext('webgl2')); g.getExtension('KHR_parallel_shader_compile'); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL) }))
  const una = async (n) => { let v, f; try { const q = P[n]; [v, f] = Array.isArray(q) ? [q[0](V), q[1](F)] : [V, q(F)] } catch (e) { console.log(n.padEnd(16), e.message); return }
    const r = await p.evaluate(async (v, f) => { const t = performance.now(), sh = (k, s) => { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); return x }, a = sh(g.VERTEX_SHADER, v), c = sh(g.FRAGMENT_SHADER, f), q = g.createProgram(); g.attachShader(q, a); g.attachShader(q, c); g.linkProgram(q); while (!g.getProgramParameter(q, 0x91B1)) await new Promise((s) => setTimeout(s, 20)); const ms = performance.now() - t; return [ms, g.getProgramParameter(q, g.LINK_STATUS) ? '' : (g.getShaderInfoLog(c) || g.getProgramInfoLog(q) || '').slice(0, 300)] }, v, f)
    console.log(n.padEnd(16), (r[0] / 1000).toFixed(1).padStart(6), 's', r[1]) }
  const L = [...nomi]; await Promise.all(Array.from({ length: +process.env.DIETRO || 1 }, async () => { while (L.length) await una(L.shift()) }))
} finally { await b.close() }
