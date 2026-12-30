// I vertici una volta sola. three.js, mandata una forma alla scheda grafica, ne tiene anche la copia di partenza: a Racines sono circa 1000 MB su 1700, e sui PC
// con la scheda integrata scheda e gioco si dividono la stessa memoria. Qui la copia si lascia andare qualche secondo dopo la salita, e chi la chiede la ritrova:
// · se un modulo se n'è tenuta una per sé (e magari ci scrive), è ancora viva e torna proprio quella;
// · se non la teneva più nessuno si rilegge dalla scheda, identica, e da allora resta.
// Le posizioni e gli indici restano: li leggono ombre, urti, contatti e piedi, e rileggerli ferma il gioco una sessantina di millisecondi l'uno (149 volte in due minuti: provato).
// Restano anche lo strato della neve posata e la gobba dei colletti (src/colletti.js): il primo lo leggono gli appoggi (src/appoggi.js) quando si arriva a una festa o a un rifugio, e rileggerlo costava oltre 20 ms a fotogramma.
// Due forme possono dividersi gli stessi vertici: buttata una, three.js li cancella dalla scheda e al fotogramma dopo li rimanda su per l'altra. Se la copia non c'è più si passano da scheda a scheda:
// rileggerli aspettava tutto quello che la scheda aveva in coda, fino a qualche secondo.
// Si lasciano normali, colori, trame, pesi delle ossa. Le forme mobili, le serie e quelle piccole non si toccano. Sul telefono non si usa: lì la scheda può perdere tutto quando si cambia app, e la copia serve a riprendersi.
// `resta = true` su un attributo: la sua copia non si lascia andare (i modelli tenuti da parte per rifarne altri, src/copricapi.js).
// Chi ha bisogno di tanti vertici e può aspettare li chiede con COPIA.piano: un pezzo di chi scia riletto di colpo all'apertura teneva fermo il gioco 7-13 secondi sul Mac virtuale.
//   await COPIA.piano?.(attributi) prima di guardarci dentro · unaCopia(r) appena fatto il disegnatore, prima che salga qualcosa · COPIA dice quanto si è liberato e chi ha chiesto indietro
import { BufferAttribute, BufferGeometry, InterleavedBuffer, StaticDrawUsage } from 'three'

export const COPIA = { spento: false, aspetta: 15000, minimo: 16384, tolte: 0, mb: 0, tornate: 0, lette: 0, mbLette: 0, risalite: 0, ms: 0, chi: null, piano: null, piane: 0 }
const SALITA = {}
const metti = (a, value) => Object.defineProperty(a, 'array', { value, writable: true, enumerable: true, configurable: true })

export function unaCopia(r, ogni = 1000) {
  const gl = r.getContext(), fila = [], tolte = new WeakMap(), posizioni = new WeakSet(), morti = new WeakSet(), finti = new WeakMap(), dov = new WeakMap(), carica = gl.bufferData.bind(gl), butta = gl.deleteBuffer.bind(gl); let ultima = null, disegna = 0
  const finite = new FinalizationRegistry((b) => butta(b))
  const rileggi = (s) => {
    const t = performance.now(), v = new s.Tipo(s.n), era = gl.getParameter(gl.COPY_READ_BUFFER_BINDING); gl.bindBuffer(gl.COPY_READ_BUFFER, s.buffer); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, v); gl.bindBuffer(gl.COPY_READ_BUFFER, era)
    COPIA.lette++; COPIA.mbLette += v.byteLength / 1048576; COPIA.ms += performance.now() - t; COPIA.chi?.(v.byteLength, s.di.deref(), performance.now() - t); return v
  }
  const manca = (a) => !!Object.getOwnPropertyDescriptor(a, 'array')?.get
  // Rileggere senza fermare niente: la scheda copia i vertici in un posto fatto per essere letto, si aspetta che abbia finito (il segno), e solo allora si leggono. Se intanto li ha chiesti un altro restano i suoi
  COPIA.piano = async (attributi) => {
    const L = []; for (const q of new Set(attributi)) { const a = q?.data ?? q, s = a && manca(a) && dov.get(a); if (!s || gl.isContextLost()) continue; if (s.viva.deref()) { a.array; continue }
      const n = s.n * s.Tipo.BYTES_PER_ELEMENT, c = gl.createBuffer(), era = [gl.getParameter(gl.COPY_READ_BUFFER_BINDING), gl.getParameter(gl.COPY_WRITE_BUFFER_BINDING)]
      gl.bindBuffer(gl.COPY_READ_BUFFER, s.buffer); gl.bindBuffer(gl.COPY_WRITE_BUFFER, c); carica(gl.COPY_WRITE_BUFFER, n, gl.STREAM_READ); gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, 0, 0, n); gl.bindBuffer(gl.COPY_READ_BUFFER, era[0]); gl.bindBuffer(gl.COPY_WRITE_BUFFER, era[1]); L.push({ a, s, c }) }
    if (!L.length) return
    const segno = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush()
    while (!gl.isContextLost() && gl.getSyncParameter(segno, gl.SYNC_STATUS) !== gl.SIGNALED) await new Promise((si) => setTimeout(si, 30))
    if (gl.isContextLost()) return
    gl.deleteSync(segno)
    for (const { a, s, c } of L) { if (!gl.isContextLost() && manca(a) && dov.get(a) === s) { const v = new s.Tipo(s.n), era = gl.getParameter(gl.COPY_READ_BUFFER_BINDING); gl.bindBuffer(gl.COPY_READ_BUFFER, c); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, v); gl.bindBuffer(gl.COPY_READ_BUFFER, era); metti(a, v); tolte.delete(s.buffer); COPIA.tornate++; COPIA.piane++ } butta(c); await 0 }
  }
  // quello che three.js riceve mentre disegna, al posto dei vertici che stanno solo sulla scheda: sa quanto pesano e di che tipo sono. Chi ci guarda dentro fa tornare quelli veri
  const finto = (s, veri) => { const n = s.n, passo = s.Tipo.BYTES_PER_ELEMENT, sa = { length: n, byteLength: n * passo, byteOffset: 0, BYTES_PER_ELEMENT: passo, constructor: s.Tipo }
    const f = new Proxy(new s.Tipo(0), { get: (_, k) => { if (k in sa) return sa[k]; const v = veri(), q = v[k]; return typeof q === 'function' ? q.bind(v) : q }, set: (_, k, x) => { veri()[k] = x; return true }, has: (_, k) => k in veri() }); finti.set(f, s); return f }
  const togli = (a, buffer) => {
    const v = a.array, s = { buffer, Tipo: v.constructor, n: v.length, viva: new WeakRef(v), di: new WeakRef(a) }; tolte.set(buffer, { a: new WeakRef(a), s }); dov.set(a, s); COPIA.tolte++; COPIA.mb += v.byteLength / 1048576
    Object.defineProperty(a, 'array', { enumerable: true, configurable: true, get() { const veri = () => { const q = s.viva.deref() ?? rileggi(s); metti(a, q); tolte.delete(s.buffer); COPIA.tornate++; return q }; if (!disegna || !s.orfano || s.viva.deref()) return veri(); let q = null; return finto(s, () => (q ??= veri())) }, set(q) { metti(a, q); tolte.delete(s.buffer) } })
    a.pesoTolto = v.byteLength; a.tipoTolto = v.constructor // chi vuole solo il peso o il tipo non deve farla tornare
  }
  gl.bufferData = (dove, dati, uso, ...altro) => {
    const s = dati && typeof dati === 'object' ? finti.get(dati) : null
    if (s && gl.isContextLost()) { ultima = SALITA; return } // scheda persa: non c'è né da dove copiare né dove
    if (s) { const b = gl.getParameter(gl.ARRAY_BUFFER_BINDING), era = gl.getParameter(gl.COPY_READ_BUFFER_BINDING), n = s.n * s.Tipo.BYTES_PER_ELEMENT, a = s.di.deref(); carica(dove, n, uso); gl.bindBuffer(gl.COPY_READ_BUFFER, s.buffer); gl.copyBufferSubData(gl.COPY_READ_BUFFER, dove, 0, 0, n); gl.bindBuffer(gl.COPY_READ_BUFFER, era === s.buffer ? null : era); finite.unregister(s); butta(s.buffer); s.buffer = b; s.orfano = false; tolte.set(b, { a: new WeakRef(a), s }); COPIA.risalite++; ultima = SALITA; return }
    carica(dove, dati, uso, ...altro); ultima = dove === gl.ARRAY_BUFFER && ArrayBuffer.isView(dati) ? { dati, buffer: gl.getParameter(gl.ARRAY_BUFFER_BINDING) } : null }
  gl.deleteBuffer = (b) => { // una forma buttata può servire ancora: due forme si dividono gli stessi vertici, o torna in scena dopo. I vertici passano in un posto loro, senza aspettare la scheda
    const q = b && tolte.get(b), a = q?.a.deref(); if (a && !gl.isContextLost()) {
      const { s } = q, c = gl.createBuffer(), n = s.n * s.Tipo.BYTES_PER_ELEMENT, era = [gl.getParameter(gl.COPY_READ_BUFFER_BINDING), gl.getParameter(gl.COPY_WRITE_BUFFER_BINDING)]
      gl.bindBuffer(gl.COPY_READ_BUFFER, b); gl.bindBuffer(gl.COPY_WRITE_BUFFER, c); carica(gl.COPY_WRITE_BUFFER, n, gl.STATIC_DRAW); gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, 0, 0, n)
      gl.bindBuffer(gl.COPY_READ_BUFFER, era[0]); gl.bindBuffer(gl.COPY_WRITE_BUFFER, era[1]); tolte.delete(b); s.buffer = c; s.orfano = true; finite.register(a, c, s)
    }
    if (b) morti.add(b); butta(b)
  }
  const da = BufferGeometry.prototype.setAttribute; BufferGeometry.prototype.setAttribute = function (nome, a) { if (a && (nome === 'position' || nome === 'strato' || nome === 'gobba')) posizioni.add(a.data ?? a); return da.call(this, nome, a) }
  const salita = function () { // la chiama three.js appena mandati i vertici; se non sono passati di qui è un altro disegnatore
    const u = ultima; ultima = null; if (u === SALITA || u && !u.buffer) return; /* a scheda persa three.js crede di mandare i vertici, ma il posto non c'è */ const v = this.array; if (COPIA.spento || this.resta || u?.dati !== v || posizioni.has(this) || this.usage !== StaticDrawUsage || this.isInstancedBufferAttribute || v.byteLength < COPIA.minimo || v.byteLength !== v.buffer.byteLength) return
    fila.push({ a: new WeakRef(this), buffer: u.buffer, versione: this.version, t: performance.now() })
  }
  BufferAttribute.prototype.onUploadCallback = InterleavedBuffer.prototype.onUploadCallback = salita
  // chi è stato buttato lo si segna da soli: chiederlo alla scheda (isBuffer) ferma il gioco finché lei non risponde, e alla festa costava 6 ms per fotogramma
  const passo = () => { if (gl.isContextLost()) { fila.length = 0; return } /* quello che c'era sulla scheda non c'è più: le copie rimaste si tengono */ const ora = performance.now(); for (let n = 0; n < 200 && fila.length && ora - fila[0].t >= COPIA.aspetta; n++) { const f = fila.shift(), a = f.a.deref(); if (a && !COPIA.spento && a.version === f.versione && !morti.has(f.buffer) && !tolte.has(f.buffer) && !posizioni.has(a)) togli(a, f.buffer) } }
  // persa la scheda, i vertici tolti non ci sono più: si riapre il gioco (src/scheda-persa.js)
  if (r.render) { const vero = r.render; r.render = function (...q) { disegna++; try { return vero.apply(this, q) } finally { disegna-- } } }
  const giro = setInterval(passo, ogni); return { passo, ferma: () => clearInterval(giro) }
}
