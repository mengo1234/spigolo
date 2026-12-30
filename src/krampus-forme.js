// Rilegge le forme strette delle maschere dei Krampus (le scrive strumenti/krampus/stringi.mjs): triangoli e vertici come differenze dal precedente, un byte per fila.
/** b: i byte già scompattati. dove: { sopra: [vertici, triangoli], sotto: […] }. piena: due numeri per l'immagine; se no tre di colore. Torna [{ sopra: { i, p, n, u }, … }, byte letti]. */
export function sciogli(b, dove, piena) {
  const B = new Uint8Array(b), R = {}; let q = 0
  for (const k in dove) { const [nv, nt] = dove[k], ni = nt * 3, i = new Uint16Array(ni); let alto = 0
    for (let j = 0; j < ni; j++) { const y = alto - (B[q + j] | B[q + ni + j] << 8); if (y === alto) alto++; i[j] = y } q += ni * 2
    const leggi = (T, c) => { const o = new T(nv * c), due = T.BYTES_PER_ELEMENT === 2; for (let j = 0; j < c; j++) { let p = 0; for (let v = 0; v < nv; v++) { const z = due ? B[q + v] | B[q + nv + v] << 8 : B[q + v]; p += (z >> 1) ^ -(z & 1); o[v * c + j] = p; p = o[v * c + j] } q += nv * (due ? 2 : 1) } return o }
    R[k] = { i, p: leggi(Int16Array, 3), n: leggi(Int8Array, 3), u: piena ? leggi(Uint16Array, 2) : leggi(Uint8Array, 3) } }
  return [R, q]
}
/** Scarica e scompatta. */
export const apri = async (dove, forma, piena) => { const r = await fetch(dove); if (!r.ok) throw new Error(`${dove}: ${r.status}`); return sciogli(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), forma, piena)[0] }
