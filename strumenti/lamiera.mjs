// La lamiera tonda, solo sulla maglia di primo piano: passaruota, cerchi, cofani, paraurti e bordi dei vetri del modello sono spezzate, qui diventano
// curve. Ogni spigolo che dovrebbe curvare si divide a metà e il punto nuovo va sulla curva, non sulla corda. I conti si fanno sulle posizioni, non
// sui vertici: due pezzi che si toccano si dividono nello stesso punto e non si aprono fessure. Le righe dritte e gli angoli veri restano come sono.
// node strumenti/lamiera.mjs   rifà public/auto/macchine.bin (una volta sola: chi è già fatto ha `tonda` in macchine.json)
import { readFileSync, writeFileSync } from 'node:fs'

const TARGA = 4, NEVE = 5, MM = 10, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], lung = (a) => Math.hypot(...a), nor = (a) => { const l = lung(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

/** Un passo: { p, n, uv, m, s } per vertice e i triangoli. Restituisce i triangoli nuovi. */
function dimezza(V, F, { minimo, massimo, piega }) {
  // le posizioni uguali a meno di tre decimi
  const griglia = new Map(), P = [], di = V.map((v) => { const q = v.p.map((x) => Math.floor(x / 3)); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const k of griglia.get(`${q[0] + a},${q[1] + b},${q[2] + c}`) ?? []) if (lung(sub(P[k], v.p)) < 3) return k; const k = P.push(v.p) - 1, g = q.join(); griglia.has(g) ? griglia.get(g).push(k) : griglia.set(g, [k]); return k })
  const E = new Map(), chiave = (a, b) => (a < b ? a * 1e6 + b : b * 1e6 + a)
  F.forEach((f, t) => { if (V[f[0]].m === TARGA || V[f[0]].m === NEVE) return; for (let j = 0; j < 3; j++) { const u = f[j], w = f[(j + 1) % 3], a = di[u], b = di[w]; if (a === b) continue; const k = chiave(a, b); let e = E.get(k); if (!e) E.set(k, (e = { a: Math.min(a, b), b: Math.max(a, b), lati: [] })); e.lati.push(a < b ? [u, w, t] : [w, u, t]) } })
  const vicini = new Map()
  for (const e of E.values()) {
    const [x, y] = e.lati; e.liscio = e.lati.length === 2 && dot(V[x[0]].n, V[y[0]].n) > 0.985 && dot(V[x[1]].n, V[y[1]].n) > 0.985
    if (!e.liscio) for (const [a, b] of [[e.a, e.b], [e.b, e.a]]) (vicini.get(a) ?? vicini.set(a, []).get(a)).push(b)
  }
  // la tangente della linea in `a` andando verso `b`: quella del cerchio che passa per i tre punti; se un lato è molto più lungo è una riga dritta e comanda lui
  const tangente = (a, b) => {
    const d = sub(P[b], P[a]), l = lung(d), u = nor(d); let meglio = null, k = Math.cos(piega)
    for (const c of vicini.get(a) ?? []) if (c !== b) { const e = sub(P[a], P[c]), q = dot(nor(e), u); if (q > k) { k = q; meglio = e } }
    if (!meglio) return u; const m = lung(meglio), w = nor(meglio); if (l > m * 2.4) return u; if (m > l * 2.4) return w
    return nor([0, 1, 2].map((i) => u[i] * m + w[i] * l))
  }
  for (const e of E.values()) {
    const a = P[e.a], b = P[e.b], d = sub(b, a), L = lung(d); let s
    if (e.liscio) { const [x] = e.lati, na = V[x[0]].n, nb = V[x[1]].n, wa = dot(d, na), wb = -dot(d, nb); s = wa * wb < 0 && Math.min(Math.abs(wa), Math.abs(wb)) > 0.25 * Math.max(Math.abs(wa), Math.abs(wb)) ? [0, 0, 0] : [0, 1, 2].map((i) => -(wa * na[i] + wb * nb[i]) / 8) }
    else { const ta = tangente(e.a, e.b), tb = tangente(e.b, e.a); s = [0, 1, 2].map((i) => (ta[i] + tb[i]) * L / 8) }
    const q = lung(s), tetto = Math.min(massimo, L * 0.13); e.s = q > tetto ? s.map((x) => x * tetto / q) : s; e.si = q > minimo && L > 9 * MM
  }
  // chi rovescerebbe un triangolo sottile resta dritto
  const spigoli = (f) => [0, 1, 2].map((j) => { const a = di[f[j]], b = di[f[(j + 1) % 3]]; return a === b ? null : E.get(chiave(a, b)) }), mezzo = (f, j, e) => { const a = V[f[j]].p, b = V[f[(j + 1) % 3]].p; return [0, 1, 2].map((i) => (a[i] + b[i]) / 2 + e.s[i]) }
  const taglia = (S, [a, b, c], [ab, bc, ca]) => (S[0] && S[1] && S[2] ? [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]] : S[0] && S[1] ? [[ab, b, bc], [a, ab, c], [ab, bc, c]] : S[1] && S[2] ? [[bc, c, ca], [b, bc, a], [bc, ca, a]] : S[2] && S[0] ? [[ca, a, ab], [c, ca, b], [ca, ab, b]] : S[0] ? [[a, ab, c], [ab, b, c]] : S[1] ? [[b, bc, a], [bc, c, a]] : S[2] ? [[c, ca, b], [ca, a, b]] : [[a, b, c]])
  for (let giro = 0, guasti = 1; guasti && giro < 12; giro++) { guasti = 0
    for (const f of F) { if (V[f[0]].m === TARGA || V[f[0]].m === NEVE) continue; const e = spigoli(f), S = e.map((x) => !!x?.si); if (!S.some(Boolean)) continue; const p = f.map((k) => V[k].p), n = nor(croce(sub(p[1], p[0]), sub(p[2], p[0])))
      const male = taglia(S, p, S.map((si, j) => si && mezzo(f, j, e[j]))).some(([a, b, c]) => { const q = croce(sub(b, a), sub(c, a)); return lung(q) > 1 && dot(nor(q), n) < 0.72 }); if (male) { e.forEach((x) => x && (x.si = false)); guasti++ } } }
  const nuovi = new Map(), G = []
  const nuovo = (u, w, e) => { const k = chiave(u, w), noto = nuovi.get(k); if (noto !== undefined) return noto; const a = V[u], b = V[w], d = sub(b.p, a.p); let n = [0, 1, 2].map((i) => a.n[i] + b.n[i])
    if (e.liscio) { const v = 2 * dot(d, n) / (dot(d, d) || 1), q = nor(n.map((x, i) => x - v * d[i])); n = n.map((x, i) => x + 2 * q[i]) } const i = V.push({ p: [0, 1, 2].map((j) => (a.p[j] + b.p[j]) / 2 + e.s[j]), n: nor(n), uv: [(a.uv[0] + b.uv[0]) / 2, (a.uv[1] + b.uv[1]) / 2], m: a.m, s: a.s }) - 1; nuovi.set(k, i); return i }
  for (const f of F) { if (V[f[0]].m === TARGA || V[f[0]].m === NEVE) { G.push(f); continue } const e = spigoli(f), S = e.map((x) => !!x?.si), M = S.map((si, j) => si && nuovo(f[j], f[(j + 1) % 3], e[j])); for (const q of taglia(S, f, M)) { q.vetro = f.vetro; G.push(q) } }
  return G
}

export function arrotondaLamiera(modello, bin) {
  const q = modello.livelli[0], { v, i, vetri } = q, a = (T, o, n) => new T(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + n * 2)), p = a(Int16Array, 0, v * 4), n = a(Int16Array, 8 * v, v * 4), u = a(Uint16Array, 16 * v, v * 2), I = a(Uint16Array, 20 * v, i)
  const V = Array.from({ length: v }, (_, k) => ({ p: [...p.subarray(k * 4, k * 4 + 3)], n: nor([...n.subarray(k * 4, k * 4 + 3)]), uv: [u[k * 2], u[k * 2 + 1]], m: n[k * 4 + 3], s: p[k * 4 + 3] }))
  let F = []; for (let k = 0; k < i; k += 3) { const f = [I[k], I[k + 1], I[k + 2]]; f.vetro = k >= i - vetri; F.push(f) }
  F = dimezza(V, F, { minimo: 2.4 * MM, massimo: 16 * MM, piega: 0.92 }); F = dimezza(V, F, { minimo: 2 * MM, massimo: 6 * MM, piega: 0.62 })
  if (V.length > 65535) throw new RangeError(modello.nome + ' supera gli indici a 16 bit')
  const idx = [...F.filter((f) => !f.vetro), ...F.filter((f) => f.vetro)].flat(), P = new Int16Array(V.length * 4), N = new Int16Array(V.length * 4), U = new Uint16Array(V.length * 2)
  V.forEach((w, k) => { P.set([...w.p.map(Math.round), w.s], k * 4); N.set([...w.n.map((x) => Math.round(x * 32767)), w.m], k * 4); U.set(w.uv.map(Math.round), k * 2) })
  q.v = V.length; q.i = idx.length; q.vetri = F.filter((f) => f.vetro).length * 3; modello.tonda = true
  return Buffer.concat([P, N, U, new Uint16Array(idx), new Uint8Array(idx.length % 2 * 2)].map((x) => Buffer.from(x.buffer)).concat(bin.subarray(20 * v + 2 * (i + i % 2))))
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const f = (e) => new URL('../public/auto/macchine.' + e, import.meta.url), M = JSON.parse(readFileSync(f('json'))), bin = readFileSync(f('bin')), fuori = []; let o = 0
  for (const m of M) { const l = m.livelli.reduce((s, { v, i }) => s + 20 * v + 2 * (i + i % 2), 0), b = Buffer.from(bin.subarray(o, o + l)), prima = m.livelli[0].i / 3; o += l; fuori.push(m.tonda ? b : arrotondaLamiera(m, b)); console.log(m.nome, prima, '→', m.livelli[0].i / 3) }
  if (o !== bin.length) throw new Error('il binario non torna'); writeFileSync(f('bin'), Buffer.concat(fuori)); writeFileSync(f('json'), JSON.stringify(M))
}
