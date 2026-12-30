// Le foto scattate in partita: restano su questo apparecchio, nella memoria del browser (IndexedDB), e non vanno da nessuna parte. Se non si può scrivere, durano finché il gioco è aperto.
export const PIENO = 40
let porta = null; const qui = new Map()
const apri = () => (porta ??= new Promise((ok) => { try { const r = indexedDB.open('spigolo-foto', 1); r.onupgradeneeded = () => r.result.createObjectStore('foto', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null) } catch { ok(null) } }))
const fai = async (modo, f) => { const d = await apri(); if (!d) return null; return new Promise((ok) => { try { const t = d.transaction('foto', modo), r = f(t.objectStore('foto')); t.oncomplete = () => ok(r?.result ?? true); t.onerror = t.onabort = () => ok(null) } catch { ok(null) } }) }
/** Tutte, la più nuova prima: { id, h, dove, blob }. Aspetta le foto ancora in salvataggio: chi scatta e apre subito l'album ce la trova. */
let salvando = Promise.resolve()
export async function foto() { await salvando; return tutte() }
async function tutte() { const L = await fai('readonly', (s) => s.getAll()); return [...(Array.isArray(L) ? L : []), ...qui.values()].sort((a, b) => b.quando - a.quando) }
/** Torna la foto salvata, o null se l'album è pieno: non se ne butta mai una da soli. */
export function metti(tela, dati) { const q = salvando.then(() => salvala(tela, dati)); salvando = q.catch(() => {}); return q }
async function salvala(tela, dati) {
  if ((await tutte()).length >= PIENO) return null
  const blob = await new Promise((ok) => tela.toBlob(ok, 'image/jpeg', 0.88)); if (!blob) return null
  const q = { id: `f${Date.now().toString(36)}${(Math.random() * 1296 | 0).toString(36)}`, quando: Date.now(), ...dati, blob }; if (!await fai('readwrite', (s) => s.put(q))) qui.set(q.id, q); return q
}
export async function togli(id) { if (!qui.delete(id)) await fai('readwrite', (s) => s.delete(id)) }
