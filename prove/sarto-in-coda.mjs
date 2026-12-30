// Le teste passano davanti ai corpi nella coda dell'operaio, e il corpo interrotto viene uguale. node prove/sarto-in-coda.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
globalThis.fetch = async (f) => { const p = String(f).replace(/^\/+/, ''); return new Response(await readFile(p.startsWith('public') ? p : 'public/' + p)) }
const arrivi = []; let sveglia; globalThis.onmessage = null; globalThis.postMessage = (m) => { arrivi.push([m, performance.now()]); sveglia?.() }
// In un browser i messaggi di chi chiede si alternano a quelli che l'operaio manda a sé stesso. In Node una catena di messaggi può tenere fermi i timer: la testa veniva chiesta solo a corpi finiti.
let pause = 0, trattieni = null
globalThis.MessageChannel = class { constructor() { this.port1 = {}; this.port2 = { postMessage: async (d) => { pause++; await trattieni?.(); setImmediate(() => this.port1.onmessage?.({ data: d })) } } } }
process.on('uncaughtException', (e) => { console.error(e); if (process.env.GITHUB_ACTIONS) console.log(`::error::${e.message} · ordine ${arrivi.map((q) => q[0].id).join(' ')} · atteso ${e.expected} · ottenuto ${e.actual}`.replace(/\n/g, ' ')); process.exit(1) }) // si legge anche quando il registro non si scarica
const K = await import('../src/persone-corpo.js'), { vesti } = await import('../src/persone-guardaroba.js'); await import('../src/sarto.worker.js'); await K.caricaCorpi()
const manda = (d) => globalThis.onmessage({ data: d }), fino = async (n) => { while (arrivi.length < n) await new Promise((r) => { sveglia = r }) }
const O = vesti('nonno', 5), GENTE = [['montanaro', 7], ['tirolese', 37], ['sciatore', 74]].map(([t, s]) => vesti(t, s)); for (const S of [O, ...GENTE]) await K.carica(S)
const corpo = (id, S) => ({ id, lavoro: { persone: [{ capi: S.capi.map((c) => { const { foggia, ...r } = c; return foggia ? { ...r, foggiato: true } : c }), forma: S.forma, riga: 0 }], livello: 0, folto: 1 } }), c = O.capi.find((q) => q.disegno === K.DISEGNO.testa), testa = (id) => ({ id, viso: { ricetta: O.forma.tratti.ricetta, testa: 'tu', forma: O.forma, capo: { n: c.n, lana: c.lana, taglia: c.taglia } } })
// chi si cuce mentre arriva la pelle scoperta (che ricuce teste e mani) non resta mezzo di prima e mezzo di dopo
assert(!K.pronto(), 'la pelle scoperta è già arrivata: la prova non prova niente'); { const S = GENTE[0], { FOLTO } = await import('../src/chiome.js')
  const subito = () => { FOLTO.k = 1; const g = K.cuciPiano([{ ...S, riga: 0 }], 0); let r; do r = g.next(); while (!r.done); return r.value.attributes.position.array }, pari = (a, b) => a.length === b.length && a.every((x, i) => x === b[i])
  const prima = subito(); pause = 0; trattieni = async () => { await K.carica() } // il caso peggiore: alla prima pausa la pelle arriva tutta
  manda(corpo(8, S)); await fino(1); trattieni = null; const m = arrivi.splice(0)[0][0].esito.m.pos; await K.carica(); const dopo = subito(); console.log('pause', pause, 'come prima', pari(m, prima), 'come dopo', pari(m, dopo), 'la pelle cambia', !pari(prima, dopo))
  assert(!pari(prima, dopo), 'la pelle non cambia niente: la prova non prova niente'); assert(pari(m, prima) || pari(m, dopo), 'il corpo cucito durante il caricamento è un miscuglio') } await K.carica()
manda(testa(1)); await fino(1); const sola = arrivi.splice(0)[0][0]; assert(!sola.errore, sola.errore)
const T0 = performance.now(); GENTE.forEach((S, i) => manda(corpo(2 + i, S))); await new Promise((r) => setTimeout(r, 30)); const t = performance.now(); assert(arrivi.length < 3, 'la testa è stata chiesta troppo tardi: la prova non prova niente'); manda(testa(5)); await fino(4)
const ordine = arrivi.map((q) => q[0].id), quando = (id) => arrivi.find((q) => q[0].id === id), aspetta = quando(5)[1] - t; console.log('ordine', ordine.join(' '), '· testa dopo', aspetta.toFixed(0), 'ms · tutto dopo', (arrivi.at(-1)[1] - T0).toFixed(0), 'ms'); for (const [q] of arrivi) assert(!q.errore, q.errore)
const uguali = (a, b, chi) => { for (const k in a) if (ArrayBuffer.isView(a[k])) assert(Buffer.from(a[k].buffer, a[k].byteOffset, a[k].byteLength).equals(Buffer.from(b[k].buffer, b[k].byteOffset, b[k].byteLength)), chi + ' diverso: ' + k) }
const primo = quando(2)[0].esito.m, tua = quando(5)[0].esito; arrivi.length = 0; manda(corpo(6, GENTE[0])); await fino(1); uguali(arrivi[0][0].esito.m, primo, 'corpo'); uguali(sola.esito, tua, 'testa'); console.log('corpo interrotto e testa: uguali a quelli fatti da soli')
// anche il corpo medio sa togliersi il viso, e toglie lo stesso pezzo di testa
const medio = corpo(7, GENTE[0]); medio.lavoro.livello = 1; arrivi.length = 0; manda(medio); await fino(1); const f = arrivi[0][0].esito.m.fasce; assert(f?.[0][3] > 0 && f[0][3] < f[0][1], 'il corpo medio tiene il viso'); console.log('corpo medio: triangoli', f[0][1] / 3, 'senza viso', f[0][3] / 3)
assert(ordine[0] === 5, 'la testa ha aspettato i corpi'); process.exit(0)
