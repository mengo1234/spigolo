// La stessa rete di nedo/src/cpu.ts (networkUpdate), ma a blocchi e in WebAssembly SIMD: sul processore va circa dieci volte più svelta. I conti sono a 32 bit.
const leb = (n) => { const o = []; do { let b = n & 127; n >>>= 7; if (n) b |= 128; o.push(b) } while (n); return o }, sleb = (n) => { const o = []; for (;;) { const b = n & 127; n >>= 7; if (n === 0 && !(b & 64) || n === -1 && b & 64) { o.push(b); return o } o.push(b | 128) } }
const sez = (id, b) => [id, ...leb(b.length), ...b], get = (l) => [0x20, l], set = (l) => [0x21, l], ci = (n) => [0x41, ...sleb(n)], piu = [0x6a], salta = (n) => [0x0d, n], v = (op, ...m) => [0xfd, ...leb(op), ...m]
const cresci = (l, n) => [...get(l), ...ci(n), ...piu, ...set(l)], A = [12, 13, 14, 15]
const codice = [ // moltiplica(x, w, b, y, righe, dentro, fuori·4) — w a blocchi di 16 uscite
  0x03, 0x40, ...get(1), ...set(11), ...ci(0), ...set(8),
  0x03, 0x40, ...A.flatMap((a, k) => [...get(2), ...get(8), ...piu, ...v(0, 2, k * 16), ...set(a)]), ...get(0), ...set(10), ...get(5), ...set(9),
  0x03, 0x40, ...get(10), ...v(9, 2, 0), ...set(16), ...A.flatMap((a, k) => [...get(a), ...get(16), ...get(11), ...v(0, 2, k * 16), ...v(0xe6), ...v(0xe4), ...set(a)]), ...cresci(10, 4), ...cresci(11, 64), ...cresci(9, -1), ...get(9), ...salta(0), 0x0b,
  ...A.flatMap((a, k) => [...get(3), ...get(8), ...piu, ...get(a), ...v(11, 2, k * 16)]), ...cresci(8, 64), ...get(8), ...get(6), 0x49, ...salta(0), 0x0b,
  ...get(0), ...get(5), ...ci(4), 0x6c, ...piu, ...set(0), ...get(3), ...get(6), ...piu, ...set(3), ...cresci(4, -1), ...get(4), ...salta(0), 0x0b, 0x0b]
const corpo = [3, 5, 0x7f, 5, 0x7b, 0, 0]; corpo.length = 0; corpo.push(2, 5, 0x7f, 5, 0x7b, ...codice)
const wasm = Uint8Array.from([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0, ...sez(1, [1, 0x60, 7, ...Array(7).fill(0x7f), 0]), ...sez(2, [1, 1, 0x65, 1, 0x6d, 2, 0, 1]), ...sez(3, [1, 0]), ...sez(7, [1, 1, 0x66, 0, 0]), ...sez(10, [1, ...leb(corpo.length), ...corpo])])
const erf = (x) => { const s = x < 0 ? -1 : 1, a = Math.abs(x); if (a > 4) return s; const t = 1 / (1 + .3275911 * a); return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-a * a)) }
const GE = new Float32Array(16385); for (let i = 0; i < GE.length; i++) { const x = (i - 8192) / 1024; GE[i] = .5 * x * (1 + erf(x * Math.SQRT1_2)) }
const gelu = (x) => { if (x >= 7.99) return x; if (x <= -7.99) return 0; const q = (x + 8) * 1024, i = q | 0; return GE[i] + (GE[i + 1] - GE[i]) * (q - i) }, silu = (x) => x / (1 + Math.exp(-x)), morbido = (x) => 10 * Math.tanh(x / 10), TINY = 1.1754943508222875e-38
export function reteSvelta(pesi, model, MIN_LOG_SCALE) {
  const n = model.vertexCount, W = pesi.width, T = pesi.tensors, mem = new WebAssembly.Memory({ initial: Math.ceil((n * W * 4 * 9 + 2e6) / 65536) }); let o = 64; const F = (k) => { const a = new Float32Array(mem.buffer, o, k); o += Math.ceil(k * 4 / 64) * 64; return a }
  const mm = new WebAssembly.Instance(new WebAssembly.Module(wasm), { e: { m: mem } }).exports.f
  const strato = (nome) => { const w = T[nome + '.weight'], b = T[nome + '.bias'].data, [fuori, dentro] = w.shape, G = Math.ceil(fuori / 16) * 16, q = F(G * dentro), c = F(G); c.set(b); for (let j = 0; j < fuori; j++) for (let i = 0; i < dentro; i++) q[(j >> 4) * dentro * 16 + i * 16 + (j & 15)] = w.data[j * dentro + i]; return { q, c, dentro, G } }
  const L = Object.fromEntries(['input_encoder.0', 'input_encoder.2', 'blocks.0.projection', 'blocks.0.mlp.0', 'blocks.0.mlp.2', 'direction_head.0', 'direction_head.2', 'scale_head.0', 'scale_head.2'].map((k) => [k, strato(k)])), fai = (k, x, y, r) => { const s = L[k]; mm(x.byteOffset, s.q.byteOffset, s.c.byteOffset, y.byteOffset, r, s.dentro, s.G * 4) }
  const norma = (nome, x, y, r = n) => { const g = T[nome + '.weight'].data, b = T[nome + '.bias'].data; for (let i = 0; i < r; i++) { let m = 0, s = 0; const a = i * W; for (let k = 0; k < W; k++) m += x[a + k]; m /= W; for (let k = 0; k < W; k++) s += (x[a + k] - m) ** 2; s = 1 / Math.sqrt(s / W + 1e-5); for (let k = 0; k < W; k++) y[a + k] = (x[a + k] - m) * s * g[k] + b[k] } }
  const f9 = F(n * 9), h0 = F(n * W), hid = F(n * W), nor = F(n * W), med = F(n * W), res = F(n * W), lar = F(n * 4 * W), out = F(n * W), dir = F(n * 16), po = F(W), p1 = F(W), p2 = F(16)
  return function (gradient, history, tetto = Infinity) {
    const raw = new Float64Array(gradient); let picco = 0; for (let i = 0; i < n * 3; i++) { if (model.pinned[i / 3 | 0]) raw[i] = 0; picco = Math.max(picco, Math.abs(raw[i])) } const sp = picco > 0 ? picco : 1; let q = 0; for (let i = 0; i < raw.length; i++) q += (raw[i] / sp) ** 2; q /= Math.max(model.freeCount * 3, 1); const rms = Math.max(picco * Math.sqrt(Math.max(q, TINY)), TINY), us = [0, 1, 2].map((c) => Math.max(Math.exp(history.logScale[c]), TINY))
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const k = i * 3 + c, fe = model.pinned[i]; f9[i * 9 + c] = morbido(raw[k] / rms); f9[i * 9 + 3 + c] = morbido((fe ? 0 : history.lastGradient[k]) / rms); f9[i * 9 + 6 + c] = morbido((fe ? 0 : history.lastUpdate[k]) / us[c]) }
    fai('input_encoder.0', f9, h0, n); for (let i = 0; i < h0.length; i++) h0[i] = silu(h0[i]); fai('input_encoder.2', h0, hid, n); norma('blocks.0.norm1', hid, nor)
    med.fill(0); for (let i = 0; i < n; i++) { const a = model.neighborOffsets[i], b = model.neighborOffsets[i + 1], m = 1 / Math.max(b - a, 1); for (let e = a; e < b; e++) { const s = model.neighbors[e] * W; for (let k = 0; k < W; k++) med[i * W + k] += nor[s + k] * m } }
    fai('blocks.0.projection', med, res, n); for (let i = 0; i < res.length; i++) res[i] += hid[i]; norma('blocks.0.norm2', res, h0); fai('blocks.0.mlp.0', h0, lar, n); for (let i = 0; i < lar.length; i++) lar[i] = gelu(lar[i]); fai('blocks.0.mlp.2', lar, out, n); for (let i = 0; i < out.length; i++) out[i] += res[i]; norma('output_norm', out, h0)
    po.fill(0); for (let i = 0; i < n; i++) for (let k = 0; k < W; k++) po[k] += h0[i * W + k] / n
    fai('direction_head.0', h0, out, n); for (let i = 0; i < out.length; i++) out[i] = silu(out[i]); fai('direction_head.2', out, dir, n)
    fai('scale_head.0', po, p1, 1); for (let k = 0; k < W; k++) p1[k] = silu(p1[k]); fai('scale_head.2', p1, p2, 1)
    const up = new Float64Array(n * 3); for (let c = 0; c < 3; c++) { history.logScale[c] = Math.max(history.logScale[c] + 2 * Math.tanh(p2[c] / 2) - 1, MIN_LOG_SCALE); const s = Math.exp(history.logScale[c]); for (let i = 0; i < n; i++) up[i * 3 + c] = s * Math.tanh(dir[i * 16 + c]); history.logScale[c] = Math.min(history.logScale[c], tetto) }
    history.lastGradient = raw; history.lastUpdate = up; return up
  }
}
