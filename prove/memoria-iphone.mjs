// Inserita da Puppeteer prima di caricare three.js. Non trattenere blocchi inutilizzati.
// Three riconosce le coordinate normalizzate dal costruttore dell'array, anche dopo slice/subarray.
export function seguiBlocchi() {
  const nati = window.__nati = [], visti = new WeakSet()
  Error.stackTraceLimit = 14
  function segna(B) {
    if (B?.byteLength >= 65536 && !visti.has(B)) {
      visti.add(B)
      nati.push([new WeakRef(B), B.byteLength, new Error().stack])
    }
  }
  for (const n of ['ArrayBuffer', 'Float32Array', 'Float64Array', 'Uint8Array', 'Uint8ClampedArray', 'Uint16Array', 'Uint32Array', 'Int8Array', 'Int16Array', 'Int32Array']) {
    const V = window[n]
    window[n] = new Proxy(V, {
      construct(T, q, N) {
        const o = Reflect.construct(T, q, N === window[n] ? T : N)
        segna(n === 'ArrayBuffer' ? o : o.buffer)
        return o
      }
    })
    V.prototype.constructor = window[n]
  }
  const ab = Response.prototype.arrayBuffer
  Response.prototype.arrayBuffer = async function () { const o = await ab.call(this); segna(o); return o }
  const gi = CanvasRenderingContext2D.prototype.getImageData
  CanvasRenderingContext2D.prototype.getImageData = function (...q) { const o = gi.apply(this, q); segna(o.data.buffer); return o }
}
