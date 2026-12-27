import { defineConfig } from 'vite'
import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'

// Alla fine della build scrive sw.js con l'elenco dei file: dopo la prima apertura l'app funziona senza rete.
// Le stoffe a 2048 (gente/alta) restano fuori: le chiede solo un computer, quando gli servono, e senza rete usa quelle normali.
const offline = () => ({ name: 'offline', apply: 'build', closeBundle() {
  const giro = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? giro(p) : [p] })
  const file = giro('dist').map((f) => relative('dist', f).replaceAll('\\', '/')).filter((f) => f !== 'sw.js' && !f.includes('/2k/') && !f.includes('sarto.worker')) // il sarto lavora solo sui computer, e senza rete si cuce come sui telefoni; i fogli da PC non si scaricano mai in anticipo: sui telefoni non servono
  const h = createHash('sha1'); for (const f of file) h.update(f).update(readFileSync(join('dist', f)))
  writeFileSync('dist/sw.js', `const N='spigolo-${h.digest('hex').slice(0, 12)}',F=${JSON.stringify(['./', ...file.filter((f) => !f.startsWith('gente/alta/'))])}
// La cache comprende tutte le zone ma un solo formato vocale per dispositivo.
const formato = new URL(self.location.href).searchParams.get('audio') === 'm4a' ? '.m4a' : '.ogg'
const necessari = F.filter(f => !f.startsWith('voci/') || f.endsWith(formato))
// Se una finitura da vicino manca, conserviamo il modello completo di base.
const finiture = ['atleti/paramenti.bin', 'gente/paramenti.bin']
self.addEventListener('install', e => e.waitUntil(caches.open(N).then(async c => {
  for (const f of necessari) {
    try { await c.add(new Request(f, { cache: 'reload' })) }
    catch (errore) { if (!finiture.includes(f)) throw errore }
  }
}).then(() => self.skipWaiting())))
self.addEventListener('activate',(e)=>e.waitUntil(caches.keys().then((k)=>Promise.all(k.filter((n)=>n.startsWith('spigolo-')&&n!==N).map((n)=>caches.delete(n)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',(e)=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true,ignoreVary:true}).then((r)=>r||fetch(e.request).then((r)=>{if(r.ok&&(e.request.url.includes('/2k/')||e.request.url.includes('/voci/')||finiture.some(f=>e.request.url===new URL(f,self.location.href).href))){const k=r.clone();e.waitUntil(caches.open(N).then((c)=>c.put(e.request,k)))}return r})))})
`)
} })
export default defineConfig({ base: './', plugins: [offline()], worker: { format: 'es' }, build: { target: 'es2022', chunkSizeWarningLimit: 2000 }, server: { port: 5410, strictPort: true, host: '127.0.0.1' } })
