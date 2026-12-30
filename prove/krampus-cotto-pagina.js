// Nella pagina di studio: al posto del lavoratore dei Krampus, i pezzi già pronti di prove/krampus-cotto.mjs. Se la neve della pagina non è quella con cui sono stati fatti, lavora quello vero.
const TIPI = { Float32Array, Int8Array, Uint8Array, Uint8ClampedArray, Uint16Array, Int16Array, Uint32Array, Int32Array, Float64Array }
async function apri(url) { const B = await (await fetch(url)).arrayBuffer(); if (new TextDecoder().decode(new Uint8Array(B, 0, 4)) !== 'KRP1') throw new Error('manca ' + url); const n = new DataView(B).getUint32(4, true); return JSON.parse(new TextDecoder().decode(new Uint8Array(B, 8, n)), (k, v) => (v && v.$ ? new TIPI[v.$](B, 8 + n + v.da, v.n) : v)) }
/** `limite`: quanto può differire la neve, in metri. Nella partita di prova si allarga: lì si guarda che cosa succede, non le case al millimetro. */
export function pronti(chiave, limite = 0.002) {
  const Vero = globalThis.Worker, dir = `/prove/uscite/cotti/${chiave}-`; let neve = null; window.cotti = { usati: 0, veri: 0 }
  globalThis.Worker = function (url, o) {
    if (!String(url).includes('krampus.worker')) return new Vero(url, o); let w = null
    const F = { onmessage: null, onerror: null, terminate() { w?.terminate() }, async postMessage(d) {
      try { const { h } = await (neve ??= apri(dir + 'neve.bin')), q = d.lavoro.h; let s = q.length === h.length ? 0 : 9; for (let i = 0; i < h.length && s < limite; i++) s = Math.max(s, Math.abs(h[i] - q[i])); window.cotti.neve = s; if (s >= limite) throw new Error('la neve è diversa di ' + s.toFixed(3) + ' m'); const dati = await apri(dir + d.lavoro.id + '.bin'); window.cotti.usati++; F.onmessage({ data: { che: 'monta', id: d.id, dati } }) } catch (e) { console.warn('[cotti]', e.message); window.cotti.veri++; if (!w) { w = new Vero(url, o); w.onmessage = (m) => F.onmessage(m); w.onerror = (m) => F.onerror?.(m) } w.postMessage(d) } } }
    return F }
}
