const pct = (v, q) => { const a = [...v].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * q))] ?? 0 }, media = (v) => v.reduce((a, b) => a + b, 0) / (v.length || 1)
export function conti(q) {
  q = q.slice(2).filter((o) => o.t > 0); const t = q.map((o) => o.t), g = q.map((o) => o.g).filter((v) => v > 0), peggiori = [...t].sort((a, b) => b - a).slice(0, Math.max(1, Math.round(t.length / 100)))
  return { quadri: q.length, fps: 1000 / media(t), peggio1: 1000 / media(peggiori), max: Math.max(...t), lunghi: t.filter((v) => v > 34).length, cpu: pct(q.map((o) => o.c), 0.5), cpu99: pct(q.map((o) => o.c), 0.99), gpu: pct(g, 0.5), gpu99: pct(g, 0.99), chiamate: pct(q.map((o) => o.ch), 0.5), triangoli: pct(q.map((o) => o.tr), 0.5), programmi: q.at(-1)?.pr }
}
export { pct, media }
