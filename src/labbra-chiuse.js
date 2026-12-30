// Le labbra di una testa mescolata si toccano. Sommando le forme (gli anni, certe teste vere) il labbro di sopra si staccava da quello di sotto fino a 2 mm: una fessura coi denti in vista, che pareva una smorfia. Lo usa visi-cuce.js.
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const SOPRA = 12282, SOTTO = 12280 // i due punti che si toccano in mezzo alla bocca, nella rete comune
/** Una volta sola: di che labbro è ogni punto e a quali coppie della fessura è vicino. B: la testa di base; I: i triangoli della pelle; primo: i punti doppi. */
export function fessura(B, I, primo, Y = 1.6) {
  const vic = new Map(), dentro = (i) => Math.abs(B[i * 3]) < .032 && B[i * 3 + 1] + Y > 1.598 && B[i * 3 + 1] + Y < 1.636 && B[i * 3 + 2] > .07
  for (let t = 0; t < I.length; t += 3) for (let a = 0; a < 3; a++) { const p = primo[I[t + a]]; if (!dentro(p)) continue; const L = vic.get(p) ?? vic.set(p, new Set()).get(p); for (let b = 0; b < 3; b++) { const q = primo[I[t + b]]; if (q !== p && dentro(q)) L.add(q) } }
  // un passo alla volta dai due punti di mezzo: chi arriva prima dice di che labbro è (si incontrano agli angoli)
  const di = new Map([[primo[SOPRA], 1], [primo[SOTTO], -1]]); let orlo = [...di.keys()]; while (orlo.length) { const poi = []; for (const p of orlo) for (const q of vic.get(p) ?? []) if (!di.has(q)) { di.set(q, di.get(p)); poi.push(q) } orlo = poi }
  const d3 = (a, b) => Math.hypot(B[a * 3] - B[b * 3], B[a * 3 + 1] - B[b * 3 + 1], B[a * 3 + 2] - B[b * 3 + 2]), su = [], giu = []; for (const [i, l] of di) (l > 0 ? su : giu).push(i)
  const coppie = []; for (const a of su) { if (Math.abs(B[a * 3]) > .024) continue; let m = .0011, k = -1; for (const b of giu) { const d = d3(a, b); if (d < m) { m = d; k = b } } if (k >= 0) coppie.push([a, k]) }
  const punti = []; for (const [i, l] of di) { let m = 1; const v = coppie.map(([a], j) => { const d = d3(i, a); m = Math.min(m, d); return [d, j] }).sort((x, y) => x[0] - y[0]).slice(0, 4), w = S(.013, .001, m) * S(.031, .022, Math.abs(B[i * 3])); if (w > .002) punti.push({ i, l, w, v: v.map(([d, j]) => [j, 1 / (d + .0015)]) }) }
  return { coppie, punti }
}
/** P: i punti già sommati (metri). Dove le labbra sono staccate più che nella testa di base si vengono incontro, metà per uno; dove si toccano non cambia niente. */
export function chiudi(P, B, primo, F, NV) { for (let k = 0; k < 4; k++) avvicina(P, B, primo, F, NV) } // verso gli angoli il peso cala: qualche passo
function avvicina(P, B, primo, F, NV) {
  const g = F.coppie.map(([a, b]) => Math.max(0, P[a * 3 + 1] - P[b * 3 + 1] - Math.min(0, B[a * 3 + 1] - B[b * 3 + 1]))); if (!g.some((x) => x > 5e-5)) return
  const dy = new Map(); for (const q of F.punti) { let s = 0, n = 0; for (const [j, k] of q.v) { s += g[j] * k; n += k } dy.set(q.i, -q.l * q.w * .5 * s / n) }
  for (let i = 0; i < NV; i++) { const d = dy.get(primo[i]); if (d) P[i * 3 + 1] += d }
}
