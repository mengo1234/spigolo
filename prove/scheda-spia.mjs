// La scheda cade o la pagina si ricarica durante una prova: chi, quando, con quanta memoria e quali programmi in preparazione. Lo usa prove/fluido45.mjs.
import { appendFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
/** p: la pagina; b: il browser; file: una riga JSON per evento; libera(): MB liberi del PC. Torna chi smette. */
export async function spiaScheda(p, b, file, libera) {
  let scheda = null; const t0 = Date.now(), segna = (o) => { const r = JSON.stringify({ quando: new Date().toISOString(), dopo: Math.round((Date.now() - t0) / 1000), libera: libera(), scheda, ...o }); appendFileSync(file, r + '\n'); console.log('■ SCHEDA', r.slice(0, 1500)) }
  const metti = () => p.evaluate(() => {
    const s = globalThis.__s?.scena; if (!s || globalThis.__spiaScheda) return !!s; globalThis.__spiaScheda = true
    const chi = (q) => { const L = []; for (let o = q.o; o && L.length < 4; o = o.parent) L.unshift(o.name || o.type); return `${L.join('/')} · ${q.m.name || q.m.type}${q.m.defines ? ' ' + Object.keys(q.m.defines).join('+') : ''}${q.lato !== null ? ' (ombra)' : ''}` }
    const stato = () => { const G = s.guardia, I = s.r.info; return { quadro: I.render.frame, fila: G.fila.length, corso: G.corso.map(chi).slice(0, 40), inFila: G.fila.map(chi).slice(0, 40), programmi: I.programs?.length, geometrie: I.memory.geometries, immagini: I.memory.textures, js: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1048576) } }
    globalThis.__statoScheda = stato; const di = (che, x = {}) => console.log('SPIA ' + JSON.stringify({ che, ...x, ...stato() }))
    s.r.domElement.addEventListener('webglcontextlost', (e) => di('contesto perso', { messaggio: e.statusMessage }), true); s.r.domElement.addEventListener('webglcontextrestored', () => di('contesto tornato'), true)
    globalThis.addEventListener('pagehide', () => di('la pagina se ne va')); return true
  }).catch(() => false)
  let ultimo = null; const suConsole = (m) => { const t = m.text(); if (t.startsWith('SPIA ')) segna(JSON.parse(t.slice(5))); else if (/context|gpu|webgl/i.test(t) && /lost|perso|crash|hang|memory/i.test(t)) segna({ che: 'console', testo: t.slice(0, 400) }) }
  p.on('console', suConsole); p.on('framenavigated', (f) => { if (f === p.mainFrame()) segna({ che: 'pagina ricaricata', primaEra: ultimo }) }); p.on('error', (e) => segna({ che: 'pagina caduta', testo: e.message, primaEra: ultimo }))
  await metti(); const cd = await b.target().createCDPSession(); let gpu = null, fermo = false
  const giro = async () => { while (!fermo) { await new Promise((f) => setTimeout(f, 3000)); if (fermo) return; const P = (await cd.send('SystemInfo.getProcessInfo').catch(() => null))?.processInfo?.find((q) => q.type === 'GPU')?.id; if (gpu && P !== gpu) segna({ che: 'processo grafico cambiato', era: gpu, ora: P ?? null, primaEra: ultimo }); gpu = P ?? gpu; ultimo = { t: Math.round((Date.now() - t0) / 1000), libera: libera(), ...(await Promise.race([p.evaluate(() => globalThis.__statoScheda?.() ?? null).catch(() => null), new Promise((f) => setTimeout(f, 8000, { muta: true }))]) ?? {}) } } }
  // la memoria della scheda ogni dieci secondi: di tutto il PC e del solo processo grafico di questa prova (la 890M ne ha 8 GB riservati)
  gpu = (await cd.send('SystemInfo.getProcessInfo').catch(() => null))?.processInfo?.find((q) => q.type === 'GPU')?.id ?? null
  const W = spawn('powershell.exe', ['-NoProfile', '-Command', `while($true){ $a=Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUAdapterMemory | Sort-Object DedicatedUsage -Descending | Select-Object -First 1; $m=Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUProcessMemory | Where-Object { $_.Name -like 'pid_${gpu}_*' } | Sort-Object TotalCommitted -Descending | Select-Object -First 1; Write-Output ('{0} {1} {2} {3}' -f [math]::Round($a.DedicatedUsage/1MB),[math]::Round($a.SharedUsage/1MB),[math]::Round($m.DedicatedUsage/1MB),[math]::Round($m.SharedUsage/1MB)); Start-Sleep 10 }`], { stdio: ['ignore', 'pipe', 'ignore'] })
  W.stdout.on('data', (d) => { const v = String(d).trim().split(/\r?\n/).at(-1).split(' ').map(Number); if (v.length === 4) { scheda = { tuttaRiservata: v[0], tuttaCondivisa: v[1], miaRiservata: v[2], miaCondivisa: v[3] }; appendFileSync(file, JSON.stringify({ quando: new Date().toISOString(), che: 'memoria', libera: libera(), ...scheda }) + '\n') } })
  process.on('exit', () => W.kill())
  giro(); return () => { fermo = true; W.kill() }
}
