// Da una fotografia della memoria di Chrome (o di Node): per ogni blocco segnato con `b.__orfano = 'ORFANO|chi l'ha creato'` (il testo va prima usato come chiave di un oggetto, così è intero), la strada più corta che lo tiene in vita. chiTiene(file, quante)
import { createReadStream } from 'node:fs'
class Numeri { constructor() { this.a = new Uint32Array(1 << 22); this.n = 0 } metti(x) { if (this.n === this.a.length) { const b = new Uint32Array(this.a.length * 2); b.set(this.a); this.a = b } this.a[this.n++] = x } }
export async function chiTiene(file, quante = 40) {
  let testa = '', fase = 0, num = -1, coda = [], meta; const N = new Numeri(), E = new Numeri(), dopo = ['"nodes":[', '"edges":[', '"strings":[']
  for await (const b of createReadStream(file, { highWaterMark: 1 << 22 })) {
    let i = 0
    while (i < b.length) {
      if (fase % 2 === 0 && fase < 5) { // si cerca l'inizio del prossimo elenco
        testa += b.toString('latin1', i); const k = testa.indexOf(dopo[fase / 2]); if (k < 0) { if (fase) testa = testa.slice(-32); break }
        if (!fase) meta = JSON.parse(/"meta":(\{.*?\}),"node_count"/s.exec(testa)[1]); const resto = testa.length - k - dopo[fase / 2].length; testa = ''; i = b.length - resto; fase++
      } else if (fase < 5) { const T = fase === 1 ? N : E; for (; i < b.length; i++) { const c = b[i]; if (c >= 48 && c < 58) num = (num < 0 ? 0 : num) * 10 + c - 48; else { if (num >= 0) { T.metti(num); num = -1 } if (c === 93) { fase++; i++; break } } } }
      else { coda.push(b.subarray(i)); break }
    }
  }
  let s = Buffer.concat(coda).toString('utf8'); s = JSON.parse('[' + s.slice(0, s.lastIndexOf(']') + 1)); coda = null
  const nf = meta.node_fields, ef = meta.edge_fields, W = nf.length, V = ef.length, tn = meta.node_types[0], te = meta.edge_types[0], nn = N.n / W, nome = (i) => s[N.a[i * W + nf.indexOf('name')]], conta = nf.indexOf('edge_count'), da = new Uint32Array(nn + 1); for (let i = 0; i < nn; i++) da[i + 1] = da[i] + N.a[i * W + conta]
  const padre = new Int32Array(nn).fill(-1), lato = new Int32Array(nn), fila = new Uint32Array(nn); let a = 0, z = 1; padre[0] = 0; const debole = te.indexOf('weak'), T = te.indexOf('element'), H = te.indexOf('hidden'), segno = s.map((x) => x.startsWith('ORFANO|')), trovati = []
  while (a < z) { const i = fila[a++]; for (let e = da[i]; e < da[i + 1]; e++) { const t = E.a[e * V], k = E.a[e * V + 1], q = E.a[e * V + 2] / W; if (segno[N.a[q * W + 1]]) { const PA = nome(i) === 'system / PropertyArray'; if (PA || nome(i) === 'ArrayBuffer') trovati.push([PA ? padre[i] : i, q]); continue } if (t === debole || padre[q] >= 0) continue; const m = t !== T && t !== H ? s[k] : ''; if (/part of key .* -> value .* pair in WeakMap/.test(m) || /WeakMap|WeakRef|L\.tutti/.test(m)) continue; padre[q] = i; lato[q] = e; fila[z++] = q } }
  const passo = (i) => { const e = lato[i], t = E.a[e * V], k = E.a[e * V + 1]; return `${t === T || t === H ? '[]' : '.' + s[k]}` }, G = new Map()
  for (const [i, q] of trovati) { const L = []; for (let j = i; j !== 0 && L.length < 14; j = padre[j]) L.push(`${passo(j)}(${tn[N.a[padre[j] * W]] === 'closure' ? 'fn ' : ''}${String(nome(padre[j])).slice(0, 34)})`); const k = `${String(nome(q)).slice(0, 110)}\n     ${L.join(' < ')}`; G.set(k, (G.get(k) ?? 0) + 1) }
  return { nodi: nn, trovati: trovati.length, righe: [...G].sort((x, y) => y[1] - x[1]).slice(0, quante) }
}
