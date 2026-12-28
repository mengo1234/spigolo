// I programmi cuciti (src/fusione.js) che questo Mac ha già fatto, da una volta all'altra: si preparano dietro al caricamento, e quando il programma vero arriva lo aspettano già.
// Si ricorda il testo, non il programma: se il gioco cambia, le chiavi non tornano e il ricordo resta lì senza far danni finché scade.
//   chiave(testo) · ricorda(R) · ricordati() → i più recenti, o niente se il browser non lascia scrivere
const VERSO = 1, QUANTI = 24, GIORNI = 30
/** Un numero di 53 bit per un testo lungo: basta a non confondere qualche centinaio di programmi. */
export function chiave(...testi) {
  let a = 0xdeadbeef, b = 0x41c6ce57; for (const t of testi) { for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ 7, 2654435761) }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return 4294967296 * (2097151 & b) + (a >>> 0)
}
/** Quali tenere e quali buttare: i più recenti, e mai due volte lo stesso programma (vince il gruppo più nuovo). */
export function scelti(tutti, ora = Date.now()) {
  const presi = new Set(), tieni = [], via = []; for (const R of [...tutti].sort((a, b) => b.ultima - a.ultima)) { if (R.verso !== VERSO || ora - R.ultima > GIORNI * 864e5 || tieni.length >= QUANTI || R.chiavi.some((k) => presi.has(k))) { via.push(R.nome); continue } for (const k of R.chiavi) presi.add(k); tieni.push(R) } return { tieni, via }
}
let porta = null
const apri = () => (porta ??= new Promise((si, no) => { const q = indexedDB.open('spigolo-cuciti', 1); q.onupgradeneeded = () => q.result.createObjectStore('gruppi', { keyPath: 'nome' }); q.onsuccess = () => si(q.result); q.onerror = () => no(q.error); q.onblocked = () => no(new Error('occupato')) }))
const chiedi = (q) => new Promise((si, no) => { q.onsuccess = () => si(q.result); q.onerror = () => no(q.error) })
export async function ricordati() {
  try { const d = await apri(), { tieni, via } = scelti(await chiedi(d.transaction('gruppi').objectStore('gruppi').getAll())); if (via.length) { const s = d.transaction('gruppi', 'readwrite').objectStore('gruppi'); for (const n of via) s.delete(n) } return tieni } catch { return [] }
}
/** Da chiamare quando un cucito serve davvero: scrive, o dice solo che è ancora buono. */
export async function ricorda(R) { try { const d = await apri(); await chiedi(d.transaction('gruppi', 'readwrite').objectStore('gruppi').put({ ...R, nome: R.chiavi.join('-'), verso: VERSO, ultima: Date.now() })) } catch { /* senza memoria si cuce come la prima volta */ } }
