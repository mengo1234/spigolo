// La scheda cade o la pagina si ricarica durante una prova: chi, quando, con quanta memoria e quali programmi in preparazione. Lo usa prove/fluido45.mjs.
import { appendFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
/** p: la pagina; b: il browser; file: una riga JSON per evento; libera(): MB liberi del PC. Torna chi smette. */
export async function spiaScheda(p, b, file, libera) {
  let scheda = null, letture = 0; const t0 = Date.now(), segna = (o) => { const r = JSON.stringify({ quando: new Date().toISOString(), dopo: Math.round((Date.now() - t0) / 1000), libera: libera(), scheda, ...o }); appendFileSync(file, r + '\n'); console.log('■ SCHEDA', r.slice(0, 2500)) }
  const metti = () => p.evaluate(() => {
    const s = globalThis.__s?.scena; if (!s || globalThis.__spiaScheda) return !!s; globalThis.__spiaScheda = true
    const chi = (q) => { const L = []; for (let o = q.o; o && L.length < 4; o = o.parent) L.unshift(o.name || o.type); return `${L.join('/')} · ${q.m.name || q.m.type}${q.m.defines ? ' ' + Object.keys(q.m.defines).join('+') : ''}${q.lato !== null ? ' (ombra)' : ''}` }
    // chi chiede un programma nuovo, quando, e quanto la pagina resta ferma ad aspettarlo: una cottura troppo lunga fa cadere il processo grafico
    const gl = s.r.getContext(), par = gl.getExtension('KHR_parallel_shader_compile'), P = globalThis.__programmi45 = [], ora = () => Math.round(performance.now()), dov = new WeakMap(), passi = () => Error().stack.split('\n').slice(3, 13).map((q) => q.trim().replace(/^at /, '').replace(/\(?https?:\/\/[^/]+\/(node_modules\/\.vite\/deps\/)?/, '').replace(/\?v=\w+/, '').replace(/\)$/, '')).join(' < ')
    const testo = (pr) => { const F = (gl.getAttachedShaders(pr) ?? []).map((h) => gl.getShaderSource(h) ?? ''), f = F.at(-1) ?? ''; return { nome: f.match(/#define SHADER_NAME (.*)/)?.[1] ?? '?', righe: f.split('\n').length, usa: [...f.matchAll(/^#define ((?:USE_|LEVA_|TONE_|ATTREZZI|NUM_)\w*)/gm)].map((q) => q[1]).slice(0, 30).join(' '), testa: f.split('\n').filter((q) => /^\s*(uniform|varying|in )/.test(q)).slice(-6).join(' ').slice(0, 300) } }
    const lega = gl.linkProgram; gl.linkProgram = function (pr) { const o = { t: ora(), leva: globalThis.__leva45 ?? null, ...testo(pr), chi: passi() }; P.push(o); dov.set(pr, o); o.pr = new WeakRef(pr); return lega.call(this, pr) }
    for (const k of ['getProgramParameter', 'getActiveUniform', 'getActiveAttrib', 'getUniformLocation', 'getProgramInfoLog', 'getShaderInfoLog', 'finish', 'readPixels', 'getError', 'texImage2D', 'texSubImage2D', 'clientWaitSync', 'getQueryParameter', 'getSyncParameter', 'checkFramebufferStatus']) { const f = gl[k]; if (f) gl[k] = function (...a) { const t = performance.now(), v = f.apply(this, a), d = performance.now() - t; if (d > 400) { const q = dov.get(a[0]); console.log('SPIA ' + JSON.stringify({ che: 'pagina ferma', in: k, ms: Math.round(d), programma: q && { ...q, pr: undefined }, chi: passi() })) } return v } }
    const crudi = () => P.filter((o) => { const pr = o.pr.deref(); return pr && par && !gl.isContextLost() && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR) }).map((o) => ({ da: ora() - o.t, nome: o.nome, righe: o.righe }))
    const ultimi = () => P.slice(-4).map((o) => ({ ...o, pr: undefined, fa: ora() - o.t }))
    const stato = () => { const G = s.guardia, I = s.r.info; return { cuociono: crudi(), quadro: I.render.frame, fila: G.fila.length, corso: G.corso.map(chi).slice(0, 40), inFila: G.fila.map(chi).slice(0, 40), programmi: I.programs?.length, geometrie: I.memory.geometries, immagini: I.memory.textures, js: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1048576) } }
    globalThis.__statoScheda = stato; const di = (che, x = {}) => console.log('SPIA ' + JSON.stringify({ che, ...x, ...stato() }))
    s.r.domElement.addEventListener('webglcontextlost', (e) => di('contesto perso', { messaggio: e.statusMessage, ultimi: ultimi() }), true); s.r.domElement.addEventListener('webglcontextrestored', () => di('contesto tornato'), true)
    globalThis.addEventListener('pagehide', () => di('la pagina se ne va')); return true
  }).catch(() => false)
  let ultimo = null; const suConsole = (m) => { const t = m.text(); if (t.startsWith('SPIA ')) segna(JSON.parse(t.slice(5))); else if (/context|gpu|webgl/i.test(t) && /lost|perso|crash|hang|memory/i.test(t)) segna({ che: 'console', testo: t.slice(0, 400) }) }
  p.on('console', suConsole); p.on('framenavigated', (f) => { if (f === p.mainFrame()) segna({ che: 'pagina ricaricata', primaEra: ultimo }) }); p.on('error', (e) => segna({ che: 'pagina caduta', testo: e.message, primaEra: ultimo }))
  await metti(); const cd = await b.target().createCDPSession(); let gpu = null, fermo = false
  const giro = async () => { while (!fermo) { await new Promise((f) => setTimeout(f, 3000)); if (fermo) return; const P = (await cd.send('SystemInfo.getProcessInfo').catch(() => null))?.processInfo?.find((q) => q.type === 'GPU')?.id; if (gpu && P !== gpu) segna({ che: 'processo grafico cambiato', era: gpu, ora: P ?? null, primaEra: ultimo }); gpu = P ?? gpu; ultimo = { t: Math.round((Date.now() - t0) / 1000), libera: libera(), ...(await Promise.race([p.evaluate(() => globalThis.__statoScheda?.() ?? null).catch(() => null), new Promise((f) => setTimeout(f, 8000, { muta: true }))]) ?? {}) } } }
  // la memoria della scheda ogni due secondi, programma per programma (oltre 40 MB): riservata e condivisa, e sulla stessa riga i ms dei fotogrammi cronometrati da leve45.js. ReadCategory costa 2 ms a lettura
  gpu = (await cd.send('SystemInfo.getProcessInfo').catch(() => null))?.processInfo?.find((q) => q.type === 'GPU')?.id ?? null
  const W = spawn('powershell.exe', ['-NoProfile', '-Command', `$c=New-Object System.Diagnostics.PerformanceCounterCategory 'GPU Process Memory'; while($true){ $d=$c.ReadCategory(); $r=@(); foreach($k in $d['dedicated usage'].Values){ $s=$d['shared usage'][$k.InstanceName].RawValue; if(($k.RawValue+$s) -gt 40MB){ $i=[int]($k.InstanceName.Split('_')[1]); $r+=('{0}:{1}:{2}:{3}' -f $i,(Get-Process -Id $i -ErrorAction SilentlyContinue).ProcessName,[math]::Round($k.RawValue/1MB),[math]::Round($s/1MB)) } }; Write-Output ('MEM '+($r -join '|')); Start-Sleep 2 }`], { stdio: ['ignore', 'pipe', 'ignore'] })
  W.stdout.on('data', async (d) => {
    const r = String(d).trim().split(/\r?\n/).filter((q) => q.startsWith('MEM ')).at(-1); if (!r) return
    const P = r.slice(4).split('|').filter(Boolean).map((q) => { const [i, n, a, c] = q.split(':'); return { pid: +i, n, ris: +a, con: +c } }), mio = P.filter((q) => q.pid === gpu), somma = (L, k) => L.reduce((a, q) => a + q[k], 0), quando = new Date().toISOString()
    scheda = { mia: [somma(mio, 'ris'), somma(mio, 'con')], altri: P.filter((q) => q.pid !== gpu).sort((a, b) => b.ris - a.ris).slice(0, 6).map((q) => `${q.n} ${q.pid} ${q.ris}+${q.con}`) }; letture++
    const ms = await Promise.race([p.evaluate(() => { const L = globalThis.__ms45?.splice(0) ?? [], v = L.map((q) => q[0]).sort((a, b) => a - b); return { leva: globalThis.__leva45 ?? null, quadri: v.length, gpu: v.length ? Math.round(v[v.length >> 1] * 10) / 10 : null, max: v.length ? Math.round(v.at(-1) * 10) / 10 : null } }).catch(() => null), new Promise((f) => setTimeout(f, 1500, null))])
    appendFileSync(file, JSON.stringify({ quando, che: 'memoria', libera: libera(), ...scheda, ms }) + '\n')
  })
  process.on('exit', () => W.kill())
  giro(); const ferma = () => { fermo = true; W.kill() }
  /** Quanto tiene il gioco adesso: aspetta due letture nuove, così quello che una leva ha lasciato andare è già sparito. */
  ferma.memoria = async () => { const da = letture, t = Date.now(); while (letture < da + 2 && Date.now() - t < 9000) await new Promise((f) => setTimeout(f, 200)); const q = await p.evaluate(() => globalThis.__statoScheda?.() ?? null).catch(() => null); return { mia: scheda?.mia, programmi: q?.programmi, geometrie: q?.geometrie, immagini: q?.immagini, js: q?.js } }
  return ferma
}
