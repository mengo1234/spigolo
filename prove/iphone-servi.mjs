// Serve il gioco costruito e fa raccontare alla pagina cosa succede su un telefono vero o simulato: errori, scheda persa, a che punto è, quanti punti disegna. Preme da sola fino in pista.
//   node prove/iphone-servi.mjs cartella porta      le righe escono qui; le prende prove/iphone-nuvola.sh
import http from 'node:http'; import { createReadStream, readFileSync, statSync } from 'node:fs'; import { join, extname, normalize } from 'node:path'
const [, , D, P] = process.argv, t0 = Date.now(), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' }
const SPIA = () => {
  const di = (...q) => { try { navigator.sendBeacon('/__spia', q.join(' ').slice(0, 1500)) } catch {} }; di('APERTA', navigator.userAgent, innerWidth + 'x' + innerHeight, 'dpr', devicePixelRatio)
  addEventListener('error', (e) => di('ERRORE', e.message ?? '', e.filename ?? '', e.lineno ?? '', e.error?.stack ?? e.target?.src ?? ''), true); addEventListener('unhandledrejection', (e) => di('RIFIUTO', e.reason?.stack ?? '', String(e.reason)))
  addEventListener('webglcontextlost', () => di('SCHEDA PERSA'), true); addEventListener('pagehide', () => di('PAGINA VIA'))
  for (const k of ['error', 'warn']) { const v = console[k]; console[k] = (...q) => { di('CONSOLE', k, ...q.map((o) => o?.stack ?? String(o))); v.apply(console, q) } }
  let entra = 0, passi = 0, giretto = false, n = 0, prima = performance.now(), somma = 0, peggio = 0; const vede = (e) => !!e && e.getClientRects().length > 0
  const conta = () => { const o = performance.now(), d = o - prima; prima = o; n++; somma += d; peggio = Math.max(peggio, d); requestAnimationFrame(conta) }; requestAnimationFrame(conta)
  setInterval(() => {
    const b = document.body, s = b?.dataset.schermo, c = document.getElementById('pista'); di('STATO', s, 'vivo', b?.dataset.vivo, '·', b?.className.slice(0, 50), '· tela', c?.width + 'x' + c?.height, '· fps', (n / somma * 1000).toFixed(1), 'peggio', peggio.toFixed(0), '·', b?.innerText.replace(/\s+/g, ' ').slice(0, 110)); n = somma = peggio = 0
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
