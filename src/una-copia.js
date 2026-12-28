// I vertici una volta sola. three.js, mandata una forma alla scheda grafica, ne tiene anche la copia di partenza: a Racines sono circa 1000 MB su 1700, e sui PC
// con la scheda integrata scheda e gioco si dividono la stessa memoria. Qui la copia si lascia andare qualche secondo dopo la salita, e chi la chiede la ritrova:
// · se un modulo se n'è tenuta una per sé (e magari ci scrive), è ancora viva e torna proprio quella;
// · se non la teneva più nessuno si rilegge dalla scheda, identica, e da allora resta.
// Le posizioni e gli indici restano: li leggono ombre, urti, contatti e piedi, e rileggerli ferma il gioco una sessantina di millisecondi l'uno (149 volte in due minuti: provato).
// Resta anche lo strato della neve posata: lo leggono gli appoggi (src/appoggi.js) quando si arriva a una festa o a un rifugio, e rileggerlo costava oltre 20 ms a fotogramma.
// Si lasciano normali, colori, trame, pesi delle ossa. Le forme mobili, le serie e quelle piccole non si toccano. Sul telefono non si usa: lì la scheda può perdere tutto quando si cambia app, e la copia serve a riprendersi.
//   unaCopia(r) appena fatto il disegnatore, prima che salga qualcosa · COPIA dice quanto si è liberato e chi ha chiesto indietro
import { BufferAttribute, BufferGeometry, InterleavedBuffer, StaticDrawUsage } from 'three'

export const COPIA = { spento: false, aspetta: 15000, minimo: 16384, tolte: 0, mb: 0, tornate: 0, lette: 0, mbLette: 0, ms: 0, chi: null }
const metti = (a, value) => Object.defineProperty(a, 'array', { value, writable: true, enumerable: true, configurable: true })

export function unaCopia(r, ogni = 1000) {
  const gl = r.getContext(), fila = [], tolte = new WeakMap(), posizioni = new WeakSet(), morti = new WeakSet(), carica = gl.bufferData.bind(gl), butta = gl.deleteBuffer.bind(gl); let ultima = null
  const finite = new FinalizationRegistry((b) => butta(b))
  const rileggi = (s) => {
    const t = performance.now(), v = new s.Tipo(s.n), era = gl.getParameter(gl.COPY_READ_BUFFER_BINDING); gl.bindBuffer(gl.COPY_READ_BUFFER, s.buffer); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, v); gl.bindBuffer(gl.COPY_READ_BUFFER, era)
    COPIA.lette++; COPIA.mbLette += v.byteLength / 1048576; COPIA.ms += performance.now() - t; COPIA.chi?.(v.byteLength, s.di.deref(), performance.now() - t); return v
  }
  const togli = (a, buffer) => {
    const v = a.array, s = { buffer, Tipo: v.constructor, n: v.length, viva: new WeakRef(v), di: new WeakRef(a) }; tolte.set(buffer, { a: new WeakRef(a), s }); COPIA.tolte++; COPIA.mb += v.byteLength / 1048576
    Object.defineProperty(a, 'array', { enumerable: true, configurable: true, get() { const q = s.viva.deref() ?? rileggi(s); metti(a, q); tolte.delete(s.buffer); COPIA.tornate++; return q }, set(q) { metti(a, q); tolte.delete(s.buffer) } })
    a.pesoTolto = v.byteLength; a.tipoTolto = v.constructor // chi vuole solo il peso o il tipo non deve farla tornare
  }
  gl.bufferData = (dove, dati, uso, ...altro) => { carica(dove, dati, uso, ...altro); ultima = dove === gl.ARRAY_BUFFER && ArrayBuffer.isView(dati) ? { dati, buffer: gl.getParameter(gl.ARRAY_BUFFER_BINDING) } : null }
  gl.deleteBuffer = (b) => { // una forma buttata può servire ancora: due forme si dividono gli stessi vertici, o torna in scena dopo. I vertici passano in un posto loro, senza aspettare la scheda
    const q = b && tolte.get(b), a = q?.a.deref(); if (a && !gl.isContextLost()) {
      const { s } = q, c = gl.createBuffer(), n = s.n * s.Tipo.BYTES_PER_ELEMENT, era = [gl.getParameter(gl.COPY_READ_BUFFER_BINDING), gl.getParameter(gl.COPY_WRITE_BUFFER_BINDING)]
      gl.bindBuffer(gl.COPY_READ_BUFFER, b); gl.bindBuffer(gl.COPY_WRITE_BUFFER, c); carica(gl.COPY_WRITE_BUFFER, n, gl.STATIC_DRAW); gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, 0, 0, n)
      gl.bindBuffer(gl.COPY_READ_BUFFER, era[0]); gl.bindBuffer(gl.COPY_WRITE_BUFFER, era[1]); tolte.delete(b); s.buffer = c; finite.register(a, c)
    }
    if (b) morti.add(b); butta(b)
  }
  const da = BufferGeometry.prototype.setAttribute; BufferGeometry.prototype.setAttribute = function (nome, a) { if (a && (nome === 'position' || nome === 'strato')) posizioni.add(a.data ?? a); return da.call(this, nome, a) }
  const salita = function () { // la chiama three.js appena mandati i vertici; se non sono passati di qui è un altro disegnatore
    const v = this.array, u = ultima; ultima = null; if (COPIA.spento || u?.dati !== v || posizioni.has(this) || this.usage !== StaticDrawUsage || this.isInstancedBufferAttribute || v.byteLength < COPIA.minimo || v.byteLength !== v.buffer.byteLength) return
    fila.push({ a: new WeakRef(this), buffer: u.buffer, versione: this.version, t: performance.now() })
  }
  BufferAttribute.prototype.onUploadCallback = InterleavedBuffer.prototype.onUploadCallback = salita
  // chi è stato buttato lo si segna da soli: chiederlo alla scheda (isBuffer) ferma il gioco finché lei non risponde, e alla festa costava 6 ms per fotogramma
  const passo = () => { const ora = performance.now(); for (let n = 0; n < 200 && fila.length && ora - fila[0].t >= COPIA.aspetta; n++) { const f = fila.shift(), a = f.a.deref(); if (a && !COPIA.spento && a.version === f.versione && !morti.has(f.buffer) && !tolte.has(f.buffer) && !posizioni.has(a)) togli(a, f.buffer) } }
  r.domElement.addEventListener?.('webglcontextrestored', () => { if (COPIA.tolte) location.reload() }) // persa la scheda, i vertici non ci sono più: si riapre
  const giro = setInterval(passo, ogni); return { passo, ferma: () => clearInterval(giro) }
}
