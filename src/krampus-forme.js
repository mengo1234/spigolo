// Rilegge le forme strette delle maschere dei Krampus (le scrivono strumenti/krampus/stringi.mjs e piccola.py): triangoli e vertici come differenze dal precedente, un byte per fila.
/** Che cosa c'è in ogni file, dopo i triangoli. u: due numeri per l'immagine o tre di colore. da: quale vertice della leggera. */
const FILE = { piena: [['p', Int16Array, 3], ['n', Int8Array, 3], ['u', Uint16Array, 2]], leggera: [['p', Int16Array, 3], ['n', Int8Array, 3], ['u', Uint8Array, 3]], piccola: [['da', Uint16Array, 1], ['u', Uint16Array, 2]] }
/** b: i byte già scompattati. dove: { sopra: [vertici, triangoli], sotto: […] }. Torna [{ sopra: { i, … }, … }, byte letti]. */
export function sciogli(b, dove, che) {
  const B = new Uint8Array(b), R = {}; let q = 0
  for (const k in dove) { const [nv, nt] = dove[k], ni = nt * 3, i = new Uint16Array(ni); let alto = 0
    for (let j = 0; j < ni; j++) { const y = alto - (B[q + j] | B[q + ni + j] << 8); if (y === alto) alto++; i[j] = y } q += ni * 2; R[k] = { i }
    for (const [nome, T, c] of FILE[che]) { const o = R[k][nome] = new T(nv * c), due = T.BYTES_PER_ELEMENT === 2; for (let j = 0; j < c; j++) { let p = 0; for (let v = 0; v < nv; v++) { const z = due ? B[q + v] | B[q + nv + v] << 8 : B[q + v]; p += (z >> 1) ^ -(z & 1); o[v * c + j] = p; p = o[v * c + j] } q += nv * (due ? 2 : 1) } } }
  return [R, q]
}
/** Scarica e scompatta. che: 'piena', 'leggera' o 'piccola'. */
export const apri = async (dove, forma, che) => { const r = await fetch(dove); if (!r.ok) throw new Error(`${dove}: ${r.status}`); return sciogli(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), forma, che)[0] }
