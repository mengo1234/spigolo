import { defineConfig } from 'vite'
import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'

// Alla fine della build scrive sw.js con l'elenco dei file: dopo la prima apertura l'app funziona senza rete.
// Le stoffe a 2048 (gente/alta) restano fuori: le chiede solo un computer, quando gli servono, e senza rete usa quelle normali.
const offline = () => ({ name: 'offline', apply: 'build', closeBundle() {
  const giro = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? giro(p) : [p] })
  const file = giro('dist').map((f) => relative('dist', f).replaceAll('\\', '/')).filter((f) => f !== 'sw.js' && !f.includes('/2k/')) // i fogli da PC non si scaricano mai in anticipo: sui telefoni non servono
  const h = createHash('sha1'), H = {}; for (const f of file) { const b = readFileSync(join('dist', f)); h.update(f).update(b); H[f] = createHash('sha1').update(b).digest('hex').slice(0, 16) } H['./'] = H['index.html']
  writeFileSync('dist/sw.js', `const N='spigolo-${h.digest('hex').slice(0, 12)}',F=${JSON.stringify(['./', ...file.filter((f) => !f.startsWith('gente/alta/') && !f.startsWith('voci/gente-') /* le voci di chi passa si prendono quando qualcuno è vicino, poi restano */ && !f.startsWith('interni/stubn-') /* le stanze vere della Stubn le chiede solo un computer, da vicino: senza rete resta l'immagine */ && !f.startsWith('krampus/') /* il villaggio nascosto si scarica quando ci si avvicina, poi resta */)])}
// L'impronta di ogni file: quelli uguali si copiano dalla versione di prima, gli altri si scaricano e si controllano.
const H=${JSON.stringify(H)}
// La cache comprende tutte le zone ma un solo formato vocale per dispositivo.
const formato = new URL(self.location.href).searchParams.get('audio') === 'm4a' ? '.m4a' : '.ogg'
const tutti = F.filter(f => !f.startsWith('voci/') || f.endsWith(formato))
// corto (telefoni): subito solo quello che serve per entrare e sciare. Il resto si salva la prima volta che il gioco lo usa, o tutto insieme se chi gioca lo chiede dalle impostazioni.
const corto = new URL(self.location.href).searchParams.get('corto') === '1', dopo = ['voci/', 'auto/', 'wasm/', 'modelli/', 'interni/', 'mezzi/', 'armi/', 'animali/', 'uccelli/']
const necessari = corto ? tutti.filter(f => !dopo.some(d => f.startsWith(d))) : tutti
const sha = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-1', b))].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 16)
async function prendi(c, f) {
  const r = await fetch(new Request(f, { cache: 'reload' })); if (!r.ok) throw new Error(f + ' ' + r.status)
  const b = await r.arrayBuffer(); if (await sha(b) !== H[f]) throw new Error(f + ' di un’altra versione') // il sito sta cambiando proprio adesso: si riprova alla prossima apertura
  const t = new Headers(); for (const k of ['content-type', 'last-modified']) if (r.headers.get(k)) t.set(k, r.headers.get(k))
  await c.put(f, new Response(b, { headers: t }))
}
// Se una finitura da vicino manca, conserviamo il modello completo di base.
const finiture = ['atleti/paramenti.bin', 'gente/paramenti.bin', 'gente/rifiniture.bin']
self.addEventListener('install', e => e.waitUntil(caches.open(N).then(async c => {
  await c.put('./impronte', new Response(JSON.stringify(H)))
  const prima = []
  for (const n of await caches.keys()) if (n.startsWith('spigolo-') && n !== N) { const q = await caches.open(n), i = await q.match('./impronte'); if (i) prima.push([q, await i.json()]) }
  for (const f of tutti) {
    if (await c.match(f)) continue // uno scaricamento interrotto riprende da dove era
    let r = null; for (const [q, i] of prima) if (i[f] === H[f] && (r = await q.match(f))) break
    if (r) { await c.put(f, r); continue }
    if (corto && !necessari.includes(f)) continue
    try { await prendi(c, f) } catch (errore) { if (!finiture.includes(f)) throw errore }
  }
})))
// Mai sotto i piedi di chi sta sciando: la versione nuova aspetta la copertina, o la prossima apertura.
self.addEventListener('message', (e) => {
  if (e.data === 'ora') self.skipWaiting()
  if (e.data === 'tutto' || e.data === 'quanto') e.waitUntil((async () => { // tutto il gioco sul telefono, un file alla volta: chi guarda sa a che punto è, da 0 a 1
    const c = await caches.open(N), dillo = (x) => e.ports[0].postMessage(x), manca = []; for (const f of tutti) if (!(await c.match(f))) manca.push(f)
    const da = tutti.length - manca.length; if (e.data === 'tutto') try { for (let i = 0; i < manca.length; i++) { dillo((da + i) / tutti.length); await prendi(c, manca[i]) } manca.length = 0 } catch { dillo(-1) }
    dillo((tutti.length - manca.length) / tutti.length)
  })())
})
self.addEventListener('activate',(e)=>e.waitUntil(caches.keys().then((k)=>Promise.all(k.filter((n)=>n.startsWith('spigolo-')&&n!==N).map((n)=>caches.delete(n)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',(e)=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true,ignoreVary:true}).then((r)=>r||fetch(e.request).then((r)=>{if(r.ok&&(e.request.url.includes('/2k/')||e.request.url.includes('/voci/')||e.request.url.includes('/krampus/')||finiture.some(f=>e.request.url===new URL(f,self.location.href).href))){const k=r.clone();e.waitUntil(caches.open(N).then((c)=>c.put(e.request,k)))}else if(r.status===200&&corto){const f=decodeURIComponent(new URL(e.request.url).pathname.slice(new URL('./',self.location.href).pathname.length));if(tutti.includes(f)){const k=r.clone();e.waitUntil((async()=>{const b=await k.clone().arrayBuffer();if(await sha(b)===H[f])await (await caches.open(N)).put(f,k)})().catch(()=>{}))}}return r})))})
`)
} })
// I moduli pronti di vite stanno in node_modules, che le copie di lavoro hanno in comune: due server accesi insieme se li rifacevano a vicenda («Failed to fetch dynamically imported module»). Ognuno ha i suoi, per cartella e porta.
const pronti = join(tmpdir(), 'spigolo-vite', createHash('sha1').update(process.cwd() + ' ' + process.argv.slice(2).join(' ')).digest('hex').slice(0, 12))
export default defineConfig({ base: './', cacheDir: pronti, optimizeDeps: { entries: ['index.html'] /* solo il gioco: a leggere tutte le pagine delle prove l'avvio passava il minuto */ }, plugins: [offline()], worker: { format: 'es' }, build: { target: 'es2022', chunkSizeWarningLimit: 2000 }, server: { port: 5410, strictPort: true, host: '127.0.0.1' } })
