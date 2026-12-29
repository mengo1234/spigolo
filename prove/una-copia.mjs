// I vertici una volta sola (src/una-copia.js), a tavolino con una scheda finta: node --expose-gc prove/una-copia.mjs
import { BufferAttribute, BufferGeometry, DynamicDrawUsage } from 'three'
import { COPIA, unaCopia } from '../src/una-copia.js'
let no = 0; const ok = (n, v) => { console.log(v ? 'ok' : 'NO', n); if (!v) no++ }
if (!globalThis.gc) { console.log('NO serve --expose-gc'); process.exit(1) }
const L = {}, gl = { ARRAY_BUFFER: 1, ELEMENT_ARRAY_BUFFER: 2, COPY_READ_BUFFER: 3, COPY_WRITE_BUFFER: 4, ARRAY_BUFFER_BINDING: 1, ELEMENT_ARRAY_BUFFER_BINDING: 2, COPY_READ_BUFFER_BINDING: 3, COPY_WRITE_BUFFER_BINDING: 4, STATIC_DRAW: 35044, vivi: 0,
  createBuffer() { this.vivi++; return { b: null } }, bindBuffer(d, b) { L[d] = b }, getParameter: (d) => L[d] ?? null, isBuffer: (b) => !!b && !b.via, isContextLost: () => false,
  bufferData(d, v) { L[d].b = typeof v === 'number' ? new Uint8Array(v) : new Uint8Array(v.buffer, v.byteOffset, v.byteLength).slice() }, getBufferSubData(d, o, v) { if (L[d].via) throw Error('letto un posto buttato'); new Uint8Array(v.buffer).set(L[d].b.subarray(o, o + v.byteLength)) },
  copyBufferSubData(a, b, x, y, n) { if (L[a].via) throw Error('copiato da un posto buttato'); L[b].b.set(L[a].b.subarray(x, x + n), y) }, deleteBuffer(b) { b.via = true; b.b = null; this.vivi-- } }
COPIA.aspetta = 0; let fai = () => {}; const R = { getContext: () => gl, domElement: {}, render: () => fai() }, U = unaCopia(R, 1e6), disegna = (f) => { fai = f; R.render() }
const manda = (a, dove = 1) => { const b = gl.createBuffer(); gl.bindBuffer(dove, b); gl.bufferData(dove, a.array, a.usage); a.onUploadCallback(); return b }
const nuovo = (n = 9000, T = Float32Array, passo = 3) => new BufferAttribute(T.from({ length: n }, (_, i) => T === Float32Array ? Math.sin(i) : i % 60000), passo), tolto = (a) => !!Object.getOwnPropertyDescriptor(a, 'array').get, pulisci = async () => { for (let i = 0; i < 4; i++) { await new Promise((f) => setTimeout(f, 5)); gc() } }

{ const a = nuovo(), copia = Array.from(a.array), r = new WeakRef(a.array); manda(a); U.passo(); ok('la copia è andata', tolto(a)); await pulisci(); ok('e la memoria si libera davvero', !r.deref())
  ok('quanti sono si sa senza farla tornare', a.count === 3000 && tolto(a)); const l = COPIA.lette; ok('chi la chiede la ritrova uguale', a.getX(7) === copia[21] && copia.every((v, i) => v === a.array[i])); ok('letta dalla scheda una volta sola', COPIA.lette === l + 1 && !tolto(a)) }
{ const a = nuovo(9000), io = a.array; manda(a); U.passo(); await pulisci(); io[5] = 42; const l = COPIA.lette; ok('chi se la tiene e ci scrive ritrova la sua', a.array === io && a.array[5] === 42 && COPIA.lette === l) }
{ const a = nuovo(60000, Uint32Array, 1); manda(a, 2); const g = new BufferGeometry().setAttribute('position', nuovo()), p = g.attributes.position; manda(p); U.passo(); ok('indici e posizioni restano: li leggono urti e ombre', !tolto(a) && !tolto(p)) }
// una forma buttata che torna mentre si disegna: da scheda a scheda, senza rileggere. E quante volte si vuole
{ const a = nuovo(), c = Array.from(a.array), v = gl.vivi; let b = manda(a); U.passo(); await pulisci(); const l = COPIA.lette
  for (let i = 0; i < 3; i++) { gl.deleteBuffer(b); disegna(() => { const q = a.array; ok('si presenta come i vertici veri', q instanceof Float32Array && !(q instanceof Uint16Array) && q.byteLength === 36000 && q.BYTES_PER_ELEMENT === 4); b = gl.createBuffer(); gl.bindBuffer(1, b); gl.bufferData(1, a.array, a.usage); a.onUploadCallback() }) }
  ok('risalita senza rileggere, coi vertici giusti', COPIA.lette === l && COPIA.risalite === 3 && tolto(a) && c.every((x, i) => x === new Float32Array(b.b.buffer)[i])); ok('nessun posto dimenticato', gl.vivi === v + 1); ok('e chi la chiede dopo la ritrova', c.every((x, i) => x === a.array[i]) && COPIA.lette === l + 1) }
{ const a = nuovo(), c = Array.from(a.array), b = manda(a); U.passo(); await pulisci(); gl.deleteBuffer(b); disegna(() => { const q = a.array; ok('chi ci guarda dentro mentre si disegna trova i numeri veri', q[7] === c[7] && q.slice(0, 5).every((x, i) => x === c[i]) && Array.from(q).length === 9000 && !tolto(a)) }) }
{ const g = new BufferGeometry().setAttribute('strato', nuovo(9000, Float32Array, 1)), a = g.attributes.strato; manda(a); U.passo(); ok('lo strato della neve resta: lo leggono gli appoggi', !tolto(a)) }
{ const a = nuovo(), c = Array.from(a.array), b = manda(a); U.passo(); await pulisci(); gl.deleteBuffer(b); ok('buttata la forma, i vertici restano', tolto(a)); ok('e tornano uguali', c.every((v, i) => v === a.array[i])) }
{ const a = nuovo(), c = Array.from(a.array); let b = manda(a); U.passo(); await pulisci(); gl.deleteBuffer(b); b = manda(a); U.passo(); await pulisci(); ok('risalita dopo essere stata buttata', c.every((v, i) => v === a.array[i])) }
{ const v = gl.vivi; await (async () => { let a = nuovo(); const b = manda(a); U.passo(); await pulisci(); gl.deleteBuffer(b); a = null })(); for (let i = 0; i < 20 && gl.vivi > v; i++) await pulisci(); ok('e se la forma non la vuole più nessuno il posto si libera', gl.vivi === v) }
{ const g = new BufferGeometry().setAttribute('position', nuovo()).setAttribute('normal', nuovo()), c = Array.from(g.attributes.normal.array); manda(g.attributes.normal); U.passo(); await pulisci(); const h = g.clone(); ok('una forma copiata è intera', c.every((v, i) => v === h.attributes.normal.array[i])) }
{ const a = nuovo(); a.setUsage(DynamicDrawUsage); manda(a); const p = nuovo(30); manda(p); const m = nuovo(); manda(m); m.needsUpdate = true; const altro = nuovo(); altro.onUploadCallback(); U.passo(); ok('mobili, piccole, cambiate dopo e di un altro disegnatore: non si toccano', ![a, p, m, altro].some(tolto)) }
{ const a = nuovo(); manda(a); U.passo(); a.array = new Float32Array(9000).fill(3); ok('chi ne mette una nuova la trova', a.array[8] === 3) }
U.ferma(); console.log(no ? `${no} NO` : 'TUTTO BENE'); process.exit(no ? 1 : 0)
