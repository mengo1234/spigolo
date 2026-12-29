import { defineConfig } from 'vite'
import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'

// Alla fine della build scrive sw.js con l'elenco dei file: dopo la prima apertura l'app funziona senza rete.
// Le stoffe a 2048 (gente/alta) restano fuori: le chiede solo un computer, quando gli servono, e senza rete usa quelle normali.
const offline = () => ({ name: 'offline', apply: 'build', closeBundle() {
  const giro = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? giro(p) : [p] })
  const file = giro('dist').map((f) => relative('dist', f).replaceAll('\\', '/')).filter((f) => f !== 'sw.js' && !f.includes('/2k/') && !f.includes('sarto.worker')) // il sarto lavora solo sui computer, e senza rete si cuce come sui telefoni; i fogli da PC non si scaricano mai in anticipo: sui telefoni non servono
  const h = createHash('sha1'), H = {}; for (const f of file) { const b = readFileSync(join('dist', f)); h.update(f).update(b); H[f] = createHash('sha1').update(b).digest('hex').slice(0, 16) } H['./'] = H['index.html']
  writeFileSync('dist/sw.js', `const N='spigolo-${h.digest('hex').slice(0, 12)}',F=${JSON.stringify(['./', ...file.filter((f) => !f.startsWith('gente/alta/') && !f.startsWith('voci/gente-') /* le voci di chi passa si prendono quando qualcuno è vicino, poi restano */ && !f.startsWith('interni/stubn-') /* le stanze vere della Stubn le chiede solo un computer, da vicino: senza rete resta l'immagine */)])}
// L'impronta di ogni file: quelli uguali si copiano dalla versione di prima, gli altri si scaricano e si controllano.
const H=${JSON.stringify(H)}
// La cache comprende tutte le zone ma un solo formato vocale per dispositivo.
const formato = new URL(self.location.href).searchParams.get('audio') === 'm4a' ? '.m4a' : '.ogg'
const necessari = F.filter(f => !f.startsWith('voci/') || f.endsWith(formato))
// Se una finitura da vicino manca, conserviamo il modello completo di base.
const finiture = ['atleti/paramenti.bin', 'gente/paramenti.bin', 'gente/rifiniture.bin']
self.addEventListener('install', e => e.waitUntil(caches.open(N).then(async c => {
  await c.put('./impronte', new Response(JSON.stringify(H)))
  const prima = []
  for (const n of await caches.keys()) if (n.startsWith('spigolo-') && n !== N) { const q = await caches.open(n), i = await q.match('./impronte'); if (i) prima.push([q, await i.json()]) }
  for (const f of necessari) {
    if (await c.match(f)) continue // uno scaricamento interrotto riprende da dove era
    let r = null; for (const [q, i] of prima) if (i[f] === H[f] && (r = await q.match(f))) break
    if (r) { await c.put(f, r); continue }
    try {
      r = await fetch(new Request(f, { cache: 'reload' })); if (!r.ok) throw new Error(f + ' ' + r.status)
      const b = await r.arrayBuffer(), d = [...new Uint8Array(await crypto.subtle.digest('SHA-1', b))].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 16)
      if (d !== H[f]) throw new Error(f + ' di un’altra versione') // il sito sta cambiando proprio adesso: si riprova alla prossima apertura
      const t = new Headers(); for (const k of ['content-type', 'last-modified']) if (r.headers.get(k)) t.set(k, r.headers.get(k))
      await c.put(f, new Response(b, { headers: t }))
    } catch (errore) { if (!finiture.includes(f)) throw errore }
  }
})))
// Mai sotto i piedi di chi sta sciando: la versione nuova aspetta la copertina, o la prossima apertura.
self.addEventListener('message', (e) => { if (e.data === 'ora') self.skipWaiting() })
self.addEventListener('activate',(e)=>e.waitUntil(caches.keys().then((k)=>Promise.all(k.filter((n)=>n.startsWith('spigolo-')&&n!==N).map((n)=>caches.delete(n)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',(e)=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true,ignoreVary:true}).then((r)=>r||fetch(e.request).then((r)=>{if(r.ok&&(e.request.url.includes('/2k/')||e.request.url.includes('/voci/')||finiture.some(f=>e.request.url===new URL(f,self.location.href).href))){const k=r.clone();e.waitUntil(caches.open(N).then((c)=>c.put(e.request,k)))}return r})))})
`)
} })
export default defineConfig({ base: './', plugins: [offline()], worker: { format: 'es' }, build: { target: 'es2022', chunkSizeWarningLimit: 2000 }, server: { port: 5410, strictPort: true, host: '127.0.0.1' } })
