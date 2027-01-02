// Serve il gioco costruito e fa raccontare alla pagina cosa succede su un telefono vero o simulato: errori, scheda persa, a che punto è, quanti punti disegna. Preme da sola fino in pista.
//   node prove/iphone-servi.mjs cartella porta      le righe escono qui; le prende prove/iphone-nuvola.sh
import http from 'node:http'; import { createReadStream, readFileSync, statSync } from 'node:fs'; import { join, extname, normalize } from 'node:path'
const [, , D, P] = process.argv, t0 = Date.now(), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' }
const SPIA = () => {
  const di = (...q) => { try { navigator.sendBeacon('/__spia', q.join(' ').slice(0, 1500)) } catch {} }; di('APERTA', navigator.userAgent, innerWidth + 'x' + innerHeight, 'dpr', devicePixelRatio)
  addEventListener('error', (e) => di('ERRORE', e.message ?? '', e.filename ?? '', e.lineno ?? '', e.error?.stack ?? e.target?.src ?? ''), true); addEventListener('unhandledrejection', (e) => di('RIFIUTO', e.reason?.stack ?? '', String(e.reason)))
  // chi prepara programmi sulla scheda, quanto ha aspettato il suo turno e quanto ci ha messo (src/avvio-iphone.js)
  const A = { subito: [0, 0, 0, 0], dopo: [0, 0, 0, 0] }; let dette = 0; window.__attese = (u, n, a, d) => { const q = A[u ? 'subito' : 'dopo']; q[0]++; q[1] += n; q[2] = Math.max(q[2], a); q[3] += d; if (d > 1500) di('LENTO', u ? 'subito' : 'dopo', n, 'pezzi', Math.round(d), 'ms') }
  setInterval(() => { const n = A.subito[0] + A.dopo[0]; if (n === dette) return; dette = n; di('ATTESE', ...Object.entries(A).map(([k, [g, p, a, d]]) => `${k}: ${g} gruppi ${p} pezzi, attesa al massimo ${Math.round(a)} ms, lavoro ${Math.round(d)} ms ·`)) }, 4000)
  addEventListener('webglcontextlost', () => di('SCHEDA PERSA'), true); addEventListener('pagehide', () => di('PAGINA VIA'))
  for (const k of ['error', 'warn']) { const v = console[k]; console[k] = (...q) => { di('CONSOLE', k, ...q.map((o) => o?.stack ?? String(o))); v.apply(console, q) } }
  // quanto si chiede alla scheda, voce per voce: vertici, immagini, fogli su cui si disegna. Su un iPhone sta tutto nella stessa memoria della pagina
  const G = WebGL2RenderingContext.prototype, conti = { vertici: new Map(), immagini: new Map(), fogli: new Map() }, ora = new WeakMap(), B = { 32856: 4, 35907: 4, 34842: 8, 34836: 16, 33321: 1, 33323: 2, 33325: 2, 33327: 4, 33326: 4, 33328: 8, 35898: 4, 33190: 4, 36012: 4, 35056: 4, 33189: 2, 36013: 8, 6408: 4, 6407: 3, 6403: 1, 6409: 1, 32857: 4, 35901: 4, 34843: 6 }
  // Dopo il ripristino gli identificativi della vecchia scheda non esistono più.
  // Altrimenti una sola trama può risultare due volte nel conteggio.
  const lega = (nome, quale) => {
    const v = G[nome]
    G[nome] = function (d, o) {
      let q = ora.get(this)
      if (!q) {
        ora.set(this, (q = {}))
        this.canvas.addEventListener('webglcontextlost', () => {
          for (const m of Object.values(conti)) for (const [k, elemento] of m) if (elemento.da === q) m.delete(k)
          ora.delete(this)
        }, { once: true })
      }
      q[quale + (quale === 'r' ? '' : d)] = o
      return v.call(this, d, o)
    }
  }
  lega('bindBuffer', 'b'); lega('bindTexture', 't'); lega('bindRenderbuffer', 'r')
  addEventListener('webglcontextrestored', () => di('SCHEDA RIPRESA'), true)
  const fa = (nome, f) => { const v = G[nome]; if (v) G[nome] = function (...q) { try { f(ora.get(this) ?? {}, q) } catch {} return v.apply(this, q) } }, FACCE = (d) => (d >= 34069 && d <= 34074 ? 34067 : d)
  fa('bufferData', (o, [d, x]) => { const b = o['b' + d]; if (b) conti.vertici.set(b, { da: o, n: typeof x === 'number' ? x : x?.byteLength ?? 0, k: '' }) })
  fa('texStorage2D', (o, [d, l, f, w, h]) => { const t = o['t' + d]; if (t) conti.immagini.set(t, { da: o, n: w * h * (B[f] ?? 4) * (d === 34067 ? 6 : 1) * (l > 1 ? 4 / 3 : 1), k: `${w}x${h} f${f} l${l}` }) })
  fa('texStorage3D', (o, [d, l, f, w, h, z]) => { const t = o['t' + d]; if (t) conti.immagini.set(t, { da: o, n: w * h * z * (B[f] ?? 4) * (l > 1 ? 4 / 3 : 1), k: `${w}x${h}x${z} f${f} l${l}` }) })
  fa('texImage2D', (o, [d, l, f, w, h]) => { const t = o['t' + FACCE(d)]; if (t && l === 0 && typeof h === 'number') conti.immagini.set(t, { da: o, n: w * h * (B[f] ?? 4), k: `${w}x${h} f${f} img` }) })
  fa('renderbufferStorage', (o, [, f, w, h]) => { if (o.r) conti.fogli.set(o.r, { da: o, n: w * h * (B[f] ?? 4), k: `${w}x${h} f${f}` }) }); fa('renderbufferStorageMultisample', (o, [, c, f, w, h]) => { if (o.r) conti.fogli.set(o.r, { da: o, n: w * h * Math.max(1, c) * (B[f] ?? 4), k: `${w}x${h}x${c}c f${f}` }) })
  for (const [n, q] of [['deleteBuffer', 'vertici'], ['deleteTexture', 'immagini'], ['deleteRenderbuffer', 'fogli']]) fa(n, (o, [x]) => conti[q].delete(x))
  const pesi = (tutto) => { for (const [n, m] of Object.entries(conti)) { const v = [...m.values()], g = {}; for (const x of v) { const y = (g[x.k] ??= [0, 0]); y[0] += x.n; y[1]++ } di('PESO', n, (v.reduce((a, x) => a + x.n, 0) / 1048576).toFixed(0) + ' MB in', v.length, tutto && n !== 'vertici' ? '· ' + Object.entries(g).sort((a, b) => b[1][0] - a[1][0]).slice(0, 14).map(([k, y]) => `${(y[0] / 1048576).toFixed(0)}MB ${y[1]}×${k}`).join(', ') : '') } }; let giriPeso = 0
  let entra = 0, passi = 0, giretto = false, n = 0, prima = performance.now(), somma = 0, peggio = 0; const vede = (e) => !!e && e.getClientRects().length > 0
  const conta = () => { const o = performance.now(), d = o - prima; prima = o; n++; somma += d; peggio = Math.max(peggio, d); requestAnimationFrame(conta) }; requestAnimationFrame(conta)
  setInterval(() => {
    const b = document.body, s = b?.dataset.schermo, c = document.getElementById('pista'); di('STATO', s, 'vivo', b?.dataset.vivo, '·', b?.className.slice(0, 50), '· tela', c?.width + 'x' + c?.height, '· fps', (n / somma * 1000).toFixed(1), 'peggio', peggio.toFixed(0), '·', b?.innerText.replace(/\s+/g, ' ').slice(0, 110)); n = somma = peggio = 0; pesi(++giriPeso % 4 === 0)
    if (b?.dataset.vivo && !entra) { const e = [...document.querySelectorAll('button,a,[role=button]')].find((o) => vede(o) && /ENTRA/i.test(o.innerText + (o.getAttribute('aria-label') ?? ''))); e?.click(); entra = performance.now(); di('PREMUTO', e?.id ?? 'niente') }
    else if (entra && s === 'scelta' && passi < 3) { const q = ['Levette', 'Sci', 'Inizia|Via|Gioca|Avanti|Scia'][passi++], e = [...document.querySelectorAll('button,a,[role=button],[role=radio],label')].find((o) => vede(o) && new RegExp('^\\s*(' + q + ')', 'i').test(o.innerText || o.getAttribute('aria-label') || '')); e?.click(); di('PREMUTO', q, !!e) }
    if (entra && !giretto && ['casa', 'scelta'].includes(s) && performance.now() - entra > 25000) { giretto = true; document.getElementById('giretto')?.click(); di('PREMUTO giretto') }
  }, 4000)
}
http.createServer((q, r) => {
  if (q.url.startsWith('/__spia')) { let v = ''; q.on('data', (d) => (v += d)); q.on('end', () => { console.log(((Date.now() - t0) / 1000).toFixed(0).padStart(4), v.replace(/\n/g, ' | ')); r.writeHead(204).end() }); return }
  const f = join(D, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[\\/]+$/, 'index.html')); try { const s = statSync(f); if (!s.isFile()) throw 0
    if (f.endsWith('index.html')) { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(readFileSync(f, 'utf8').replace(/<head>/i, `<head><script>(${SPIA})()</script>`)) }
    r.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream', 'content-length': s.size }); createReadStream(f).pipe(r) } catch { console.log('  -- manca', q.url); r.writeHead(404).end() } }).listen(+P, '127.0.0.1')
