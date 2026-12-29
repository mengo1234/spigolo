// Chi crea i dati nudi (vertici, suoni, immagini) che restano in memoria. Da __datiAvvia in poi si segna ogni blocco oltre i 48 KB con la fila di funzioni che l'ha chiesto; __datiConta, dopo la pulizia, somma quelli ancora vivi.
let L = null
const fila = () => (new Error().stack ?? '').split('\n').slice(3, 11).map((r) => r.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//g, '').replace(/\?[^:)]*/g, '').replace(/:\d+\)?$/, '')).filter((r) => !/dati45/.test(r)).slice(0, 6).join(' < ')
const segna = (b, come) => { if (L && b?.byteLength > 49152 && !L.visti.has(b)) { L.visti.add(b); L.tutti.push({ b: new WeakRef(b), n: b.byteLength, k: `${come} · ${fila()}` }) } }
const dentro = (x, come, giu = 0) => { if (!x || typeof x !== 'object' || giu > 5) return; if (x instanceof ArrayBuffer) segna(x, come); else if (ArrayBuffer.isView(x)) segna(x.buffer, come); else for (const k in x) dentro(x[k], come, giu + 1) }
globalThis.__datiAvvia = () => {
  if (L) return; L = { visti: new WeakSet(), tutti: [] }; Error.stackTraceLimit = 14
  for (const n of ['ArrayBuffer', 'Float32Array', 'Float64Array', 'Uint8Array', 'Uint8ClampedArray', 'Uint16Array', 'Uint32Array', 'Int8Array', 'Int16Array', 'Int32Array']) {
    const vero = globalThis[n], finto = new Proxy(vero, { construct(T, a, nuovo) { const x = Reflect.construct(T, a, nuovo === finto ? T : nuovo); if (x.byteLength > 49152) segna(x.buffer ?? x, n); return x } }); vero.prototype.constructor = finto; globalThis[n] = finto
  }
  const avvolgi = (P, k, come) => { const f = P[k]; P[k] = function (...a) { const r = f.apply(this, a); if (r?.then) return r.then((v) => { dentro(v, come); return v }); dentro(r, come); return r } }
  avvolgi(Response.prototype, 'arrayBuffer', 'scaricato'); avvolgi(AudioBuffer.prototype, 'getChannelData', 'suono'); for (const C of [CanvasRenderingContext2D, globalThis.OffscreenCanvasRenderingContext2D]) if (C) { const f = C.prototype.getImageData; C.prototype.getImageData = function (...a) { const r = f.apply(this, a); segna(r.data.buffer, 'immagine letta'); return r } }
  const d = Object.getOwnPropertyDescriptor(MessageEvent.prototype, 'data'), letti = new WeakSet(); Object.defineProperty(MessageEvent.prototype, 'data', { ...d, get() { const v = d.get.call(this); if (v && typeof v === 'object' && !letti.has(v)) { letti.add(v); dentro(v, 'da un operaio') } return v } })
}
globalThis.__datiConta = () => { const P = new Map(); let tot = 0; L.tutti = L.tutti.filter((o) => { const b = o.b.deref(); if (!b?.byteLength) return false; tot += o.n; const q = P.get(o.k) ?? [0, 0]; q[0] += o.n; q[1]++; P.set(o.k, q); return true }); return { MB: Math.round(tot / 1048576), quanti: L.tutti.length, righe: [...P].sort((a, b) => b[1][0] - a[1][0]).slice(0, 60).map(([k, [n, q]]) => [+(n / 1048576).toFixed(1), q, k]) } }
