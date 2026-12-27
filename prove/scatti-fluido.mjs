// Gli scatti: che cosa c'è nei fotogrammi peggiori. Si aggancia al Chrome lasciato aperto da prove/giro-fluido.mjs.
//   node prove/scatti-fluido.mjs peggiori [secondi]     posto per posto: i tempi del processore, quello che sale sulla scheda, e i fotogrammi peggiori funzione per funzione (POSTI, LIVELLO, MISURA)
//   node prove/scatti-fluido.mjs memoria [secondi]      chi crea memoria a ogni fotogramma (il netturbino poi si ferma a raccoglierla)
import puppeteer from 'puppeteer-core'
const E = process.env, [, , che = 'peggiori', ...resto] = process.argv, SPIA = E.SPIA ?? 9333, PORTA = E.PORTA ?? 5410, [W, H] = (E.MISURA ?? '1280x720').split('x').map(Number), LIVELLO = E.LIVELLO ?? 'alta'
const scelti = (E.POSTI ?? 'festa,paese,terrazza,seggiovia,veloce').split(','), dormi = (ms) => new Promise((f) => setTimeout(f, ms))

const SPIE = () => {
  if (window.__scatti) return; const s = __s.scena, gl = s.r.getContext(), Z = window.__scatti = { via: false, q: [], grossi: new Map() }; let ora = null
  const peso = (a) => { for (const v of a) { if (v?.byteLength !== undefined) return v.byteLength; if (v?.width) return v.width * v.height * 4 } return typeof a[1] === 'number' ? a[1] : 0 }
  for (const n of ['bufferData', 'bufferSubData', 'texImage2D', 'texSubImage2D', 'texImage3D', 'texSubImage3D', 'texStorage2D', 'texStorage3D', 'generateMipmap', 'compileShader', 'linkProgram', 'getProgramParameter', 'getProgramInfoLog', 'getUniformLocation', 'getActiveUniform', 'readPixels', 'clientWaitSync', 'getError', 'getParameter', 'renderbufferStorageMultisample']) {
    const vero = gl[n]; if (!vero) continue
    gl[n] = function (...a) { if (!ora) return vero.apply(gl, a); const t = performance.now(), r = vero.apply(gl, a), ms = performance.now() - t, b = n.startsWith('buffer') || n.startsWith('tex') ? peso(a) : 0, v = ora.gl[n] ??= [0, 0, 0]; v[0]++; v[1] += ms; v[2] += b
      if (b > 40000 || ms > 1.5) { const d = a.find((q) => q?.byteLength !== undefined) ?? a.find((q) => q?.width), k = d ?? n; let g = Z.grossi.get(k); if (!g) Z.grossi.set(k, (g = { n, b, volte: 0, ms: 0, max: 0, chi: new Error().stack.split('\n').slice(2, 14).map((q) => q.trim().replace(/^at /, '').replace(/\(?https?:\/\/[^/]+\/([^)?]*)[^:]*:(\d+):\d+\)?/, '$1:$2').replace('node_modules/.vite/deps/', '')).filter((q) => !/^(WebGL|gl\.)/.test(q)).slice(0, 7).join(' < ') })); g.volte++; g.ms += ms; g.max = Math.max(g.max, ms) }
      return r }
  }
  const raf = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = (f) => raf(f.name !== 'ciclo' ? f : { ciclo(t) { const a = performance.now(); if (Z.via) { const p = Z.q.at(-1); if (p) p.fine = a; ora = { a, gl: {}, pr: s.r.info.programs.length, ge: s.r.info.memory.geometries, te: s.r.info.memory.textures }; Z.q.push(ora) } else ora = null; f(t); if (ora) { ora.b = performance.now(); ora.pr = s.r.info.programs.length - ora.pr; ora.ge = s.r.info.memory.geometries - ora.ge; ora.te = s.r.info.memory.textures - ora.te } } }.ciclo)
  Z.conta = async (sec) => { Z.q = []; Z.grossi.clear(); const segno = window.__segno(); Z.via = true; await new Promise((f) => setTimeout(f, sec * 1000)); Z.via = false; const q = Z.q.filter((o) => o.fine && o.b)
    const chi = new Map(); (s.ap?.scena ?? s.s).traverse((o) => { const g = o.geometry, nome = `${o.name || o.parent?.name || o.material?.name || o.type}${o.isInstancedMesh ? '×' + o.count : ''}`; if (g) for (const k in g.attributes) { const a = g.attributes[k].array ?? g.attributes[k].data?.array; if (a) chi.set(a, `${nome}.${k}`) } if (g?.index) chi.set(g.index.array, `${nome}.index`); if (o.instanceMatrix) chi.set(o.instanceMatrix.array, `${nome}.instanceMatrix`); if (o.instanceColor) chi.set(o.instanceColor.array, `${nome}.instanceColor`) })
    return { segno, q, grossi: [...Z.grossi].map(([k, g]) => ({ ...g, di: chi.get(k) ?? (k?.width ? `immagine ${k.width}×${k.height}` : k?.constructor?.name ?? k) })).sort((a, b) => b.ms - a.ms || b.b * b.volte - a.b * a.volte).slice(0, 26) } }
  window.__segno = function __segno() { const a = performance.now(); while (performance.now() - a < 25); return a }
  Z.censo = () => { const S = s.ap?.scena ?? s.s, C = { oggetti: 0, muoveDaSe: 0, rifaMondo: 0 }, F = new Map(); S.traverse((o) => { C.oggetti++; if (o.matrixAutoUpdate) C.muoveDaSe++; if (o.matrixWorldAutoUpdate) C.rifaMondo++; let p = o; while (p.parent && p.parent !== S) p = p.parent; const k = `${p.name || p.type}${p === o ? '' : ''}`; F.set(k, (F.get(k) ?? 0) + 1) }); return { ...C, famiglie: [...F].sort((a, b) => b[1] - a[1]).slice(0, 14).map((q) => q.join(' ')).join(' · ') } }
}
const pct = (v, q) => { const a = [...v].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * q))] ?? 0 }, n1 = (v) => v.toFixed(1), media = (v) => v.reduce((a, b) => a + b, 0) / (v.length || 1)
const b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${SPIA}`, defaultViewport: null, protocolTimeout: 1200000 }), p = (await b.pages()).find((q) => q.url().includes(`:${PORTA}`)), cd = await p.createCDPSession()
await p.bringToFront(); await cd.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); await dormi(400); await p.evaluate((l) => __giro.regola(l, 'spento'), LIVELLO); await p.evaluate(SPIE)
const nome = (o) => `${o.callFrame.functionName || '(senza nome)'} ${o.callFrame.url.split('/').pop().split('?')[0]}:${o.callFrame.lineNumber + 1}`

if (che === 'peggiori') for (const n of scelti) {
  await p.evaluate((q) => __giro.vai(q), n); await dormi(+(E.ATTESA ?? 5) * 1000); await cd.send('Profiler.enable'); await cd.send('Profiler.setSamplingInterval', { interval: 400 }); await cd.send('Profiler.start')
  const R = await p.evaluate((t) => __scatti.conta(t), +(resto[0] ?? 15)), { profile: P } = await cd.send('Profiler.stop'), q = R.q
  const N = new Map(P.nodes.map((o) => [o.id, o])), su = new Map(); for (const o of P.nodes) for (const f of o.children ?? []) su.set(f, o.id)
  let t = 0, base = null; const T = P.timeDeltas.map((d) => (t += d / 1000)); for (let i = 0; i < T.length && base === null; i++) for (let k = P.samples[i]; k; k = su.get(k)) if (N.get(k).callFrame.functionName === '__segno') { base = R.segno - T[i]; break }
  for (const o of q) { o.sole = new Map(); o.tutte = new Map(); o.fuori = 0 } let j = 0
  for (let i = 0; i < T.length; i++) { const a = T[i] + base; while (j < q.length && a > q[j].fine) j++; const o = q[j]; if (!o || a < o.a) continue; const ms = P.timeDeltas[i + 1] / 1000 || 0, id = P.samples[i], f = nome(N.get(id)); if (/^\((idle|root)/.test(f)) continue; if (a > o.b) o.fuori += ms; o.sole.set(f, (o.sole.get(f) ?? 0) + ms); const visti = new Set(); for (let k = id; k; k = su.get(k)) { const g = nome(N.get(k)); if (!visti.has(g)) { visti.add(g); o.tutte.set(g, (o.tutte.get(g) ?? 0) + ms) } } }
  const c = q.map((o) => o.b - o.a), giro = q.map((o) => o.fine - o.a), solito = (campo) => { const k = new Set(q.flatMap((o) => [...o[campo].keys()])), m = new Map(); for (const f of k) m.set(f, pct(q.map((o) => o[campo].get(f) ?? 0), 0.5)); return m }, S1 = solito('sole'), S2 = solito('tutte')
  console.log(`\n■ ${n}: ${q.length} fotogrammi · nostro codice ${n1(pct(c, 0.5))} ms, 95% ${n1(pct(c, 0.95))}, massimo ${n1(Math.max(...c))} · da un fotogramma all'altro ${n1(pct(giro, 0.5))}, 95% ${n1(pct(giro, 0.95))}, massimo ${n1(Math.max(...giro))} · fuori dal ciclo ${n1(media(q.map((o) => o.fuori)))}`)
  console.log('■ ' + JSON.stringify(await p.evaluate(() => __scatti.censo())))
  const G = {}; for (const o of q) for (const k in o.gl) { const v = G[k] ??= [0, 0, 0]; o.gl[k].forEach((w, i) => (v[i] += w / q.length)) }
  console.log('■  alla scheda, ogni fotogramma: ' + Object.entries(G).sort((a, b) => b[1][1] - a[1][1]).map(([k, v]) => `${k} ${n1(v[0])}× ${v[1].toFixed(2)} ms ${Math.round(v[2] / 1024)} KB`).join(' · '))
  for (const g of R.grossi.slice(0, 22)) console.log(`■   ${g.n} ${Math.round(g.b / 1024)} KB ×${g.volte} · ${n1(g.ms)} ms (max ${n1(g.max)}) · ${g.di} · ${g.chi}`)
  const cima = (campo, k) => { const M = new Map(); for (const o of q) for (const [f, v] of o[campo]) M.set(f, (M.get(f) ?? 0) + v / q.length); return [...M].sort((a, b) => b[1] - a[1]).slice(0, k).map(([f, v]) => `■   ${v.toFixed(2).padStart(6)}  ${f}`).join('\n') }
  console.log(`■  di solito, da sole:\n${cima('sole', 24)}\n■  con quello che chiamano:\n${cima('tutte', 60)}`)
  for (const o of [...q].sort((x, y) => (y.b - y.a + y.fuori) - (x.b - x.a + x.fuori)).slice(0, 6)) {
    const oltre = (campo, S, k) => [...o[campo]].map(([f, v]) => [f, v - (S.get(f) ?? 0)]).sort((x, y) => y[1] - x[1]).slice(0, k).filter((v) => v[1] > 0.6).map(([f, v]) => `${f} +${n1(v)}`).join(' · ')
    console.log(`■  PEGGIORE a ${((o.a - q[0].a) / 1000).toFixed(1)} s: ${n1(o.b - o.a)} ms, più ${n1(o.fuori)} fuori · programmi +${o.pr} geometrie +${o.ge} immagini +${o.te} · ${Object.entries(o.gl).filter(([, v]) => v[1] > 0.7).map(([k, v]) => `${k} ${v[0]}× ${n1(v[1])} ms ${Math.round(v[2] / 1024)} KB`).join(' · ')}\n■     da sole: ${oltre('sole', S1, 9)}\n■     chiamate: ${oltre('tutte', S2, 26)}`)
  }
}
if (che === 'memoria') for (const n of scelti) {
  await p.evaluate((q) => __giro.vai(q), n); await dormi(5000); await cd.send('HeapProfiler.enable'); await cd.send('HeapProfiler.startSampling', { samplingInterval: 16384, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true })
  const R = await p.evaluate((t) => __scatti.conta(t), +(resto[0] ?? 12)), { profile: P } = await cd.send('HeapProfiler.stopSampling'), F = new Map(), T = new Map(), q = R.q.length
  const giu = (o, via) => { const f = nome(o); F.set(f, (F.get(f) ?? 0) + o.selfSize); const v = via.includes(f) ? via : [...via, f]; for (const k of v) T.set(k, (T.get(k) ?? 0) + o.selfSize); for (const c of o.children) giu(c, v) }; giu(P.head, [])
  const cima = (M, k) => [...M].sort((a, b) => b[1] - a[1]).slice(0, k).map(([f, v]) => `■   ${(v / q / 1024).toFixed(1).padStart(7)} KB  ${f}`).join('\n'); console.log(`\n■ ${n}: memoria nuova a ogni fotogramma (${q})\n■  da sole:\n${cima(F, 30)}\n■  con quello che chiamano:\n${cima(T, 40)}`)
}
b.disconnect(); process.exit(0)
