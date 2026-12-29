// Dove sta il bivio nel bosco: node strumenti/bivio-cerca.mjs [quanti]
// Parte da ogni bordo di pista, prova a scendere nel bosco con curve larghe e tiene le discese che tornano da sole su una pista.
// Fuori tutto quello che è vicino a impianti, strade, case, rifugi (e ai sentieri a piedi, che partono da lì), torrenti, percorsi segreti, tane e sorprese.
// Nessun numero a caso: stesso rilievo, stesso risultato.
import { montagna, tracciati } from '../prove/bivio-mondo.mjs'
import { LINEE } from '../src/percorsi-linee.js'
import { Percorsi } from '../src/percorsi-segreti.js'
import { cercaTane } from '../src/yeti.js'
import { cercaPosti } from '../src/stranezze.js'
import { discese } from '../src/gare-aperte.js'
const quanti = +(process.argv[2] ?? 8), ap = montagna(), M = ap.M, C = 5, [X0, Z0] = ap.min, W = Math.ceil((ap.max[0] - X0) / C), H = Math.ceil((ap.max[1] - Z0) / C)
const h0 = (x, z) => ap.grezza(x, z), quota = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) quota[j * W + i] = h0(X0 + i * C, Z0 + j * C)
// due carte delle distanze (trasformata a due passate): dalle piste, e da tutto ciò che va lasciato in pace
const carta = (semi) => { const D = new Float32Array(W * H).fill(1e6); for (const [x, z, r] of semi) { const i = Math.round((x - X0) / C), j = Math.round((z - Z0) / C); if (i >= 0 && j >= 0 && i < W && j < H) D[j * W + i] = Math.min(D[j * W + i], -r) }
  for (const [a, b, da] of [[1, 1, 0], [-1, -1, 1]]) for (let j = da ? H - 1 : 0; j >= 0 && j < H; j += b) for (let i = da ? W - 1 : 0; i >= 0 && i < W; i += a) { const k = j * W + i; let v = D[k]; if (i - a >= 0 && i - a < W) v = Math.min(v, D[k - a] + C); if (j - b >= 0 && j - b < H) { v = Math.min(v, D[k - b * W] + C); if (i - a >= 0 && i - a < W) v = Math.min(v, D[k - b * W - a] + C * 1.414); if (i + a >= 0 && i + a < W) v = Math.min(v, D[k - b * W + a] + C * 1.414) } D[k] = v } return D }
const lungo = (p, r, passo = 4) => p.slice(1).flatMap((b, k) => { const a = p[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / passo)); return Array.from({ length: n + 1 }, (_, q) => [a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n, typeof r === 'function' ? r(k) : r]) })
const P = new Percorsi(ap), vecchie = P.lista.filter((V) => LINEE[V.id] && V.id !== 'bivio'); P.lista = vecchie; P.indicizza()
const occ = (x, z, r) => P.occupa(x, z, r), tane = cercaTane(ap, occ), posti = cercaPosti(ap, occ, tane.flatMap((t) => [[t.x, t.z, 34], [t.ex, t.ez, 26]]), tane)
const piste = carta(M.piste.flatMap((p) => lungo(p.p, (k) => (p.l?.[k] ?? p.w) / 2)))
const guai = carta([...ap.impianti.flatMap((i) => [...lungo([i.valle, i.monte], 14), [...i.valle, 60], [...i.monte, 60]]), ...tracciati().flatMap((s) => lungo(s.p, 18)), ...M.rifugi.flatMap((r) => { const [x, z] = r.p, gx = h0(x + 60, z) - h0(x - 60, z), gz = h0(x, z + 60) - h0(x, z - 60), g = Math.hypot(gx, gz) || 1; return [[x, z, 110], [x - gx / g * 110, z - gz / g * 110, 120]] }), ...ap.torrenti.flatMap((t) => lungo(t.map((q) => [q[0], q[1]]), 6)),
  ...vecchie.flatMap((V) => lungo(LINEE[V.id], 17)), ...tane.flatMap((t) => lungo(t.via, 16)), ...Object.values(posti).filter((q) => q?.box).flatMap((q) => lungo([[q.x, q.z], [q.x + q.tx * q.lungo, q.z + q.tz * q.lungo]], q.largo + 8)), ...discese(M.piste, h0).filter((q) => q.lunga > 320).map((q) => [...q.punti[0], 60])])
const lago = ap.paesaggio.centro, leggi = (D, x, z) => { const i = Math.round((x - X0) / C), j = Math.round((z - Z0) / C); return i < 2 || j < 2 || i >= W - 2 || j >= H - 2 ? -1 : D[j * W + i] }
const q = (x, z) => { const u = (x - X0) / C, v = (z - Z0) / C, i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * W + i; return (quota[k] * (1 - a) + quota[k + 1] * a) * (1 - b) + (quota[k + W] * (1 - a) + quota[k + W + 1] * a) * b }

const S = 10, GIRI = [-0.2, -0.1, 0, 0.1, 0.2], FASCIO = 90, MIN = 35, MAX = 58, buoni = []; let partenze = 0
for (const [n, p] of M.piste.entries()) for (let k = 1; k + 1 < p.p.length; k++) {
  const a = p.p[k - 1], b = p.p[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), giu = q(...a) > q(...b) ? 1 : -1, tx = (b[0] - a[0]) / L * giu, tz = (b[1] - a[1]) / L * giu
  for (const l of [-1, 1]) for (const piega of [0.6, 0.95]) {
    const f = (p.l?.[k] ?? p.w) / 2 + 7, x = p.p[k][0] - tz * l * f, z = p.p[k][1] + tx * l * f, rot = Math.atan2(tz, tx) + l * piega; if (leggi(guai, x, z) < 0) continue; partenze++
    let F = [{ x, z, a: rot, voto: 0, P: [[x, z]], bosco: 0 }]
    for (let s = 1; s <= MAX && F.length; s++) {
      const dopo = new Map()
      for (const e of F) for (const g of GIRI) {
        const a = e.a + g, c = Math.cos(a), t = Math.sin(a), X = e.x + c * S, Z = e.z + t * S, dg = leggi(guai, X, Z), dp = leggi(piste, X, Z); if (dg < (s < 4 || dp < 30 && s > MIN - 5 ? 0 : 13)) continue // ai capi, attaccati alla pista, basta non toccare
        if (s === 5 && dp < 14 || s > 6 && s < MIN - 8 && dp < 21) continue
        if (dp > (MAX - s) * S * 0.92 + 6) continue // da qui non si torna più in pista in tempo
        if (Math.hypot(X - lago[0], Z - lago[1]) < 190) continue
        const giu = (q(X - c * 6, Z - t * 6) - q(X + c * 6, Z + t * 6)) / 12, storto = Math.abs(q(X - t * 11, Z + c * 11) - q(X + t * 11, Z - c * 11)) / 22; if (giu < 0.08 || giu > 0.4 || storto > 0.36) continue
        const fitto = (Math.max(0, ap.coperto(X - t * 12, Z + c * 12)) + Math.max(0, ap.coperto(X, Z)) + Math.max(0, ap.coperto(X + t * 12, Z - c * 12))) / 3
        if (s > 14 && e.bosco < 0.25 * s) continue
        const voto = e.voto + 1.1 * Math.min(0.75, fitto) - 5 * Math.abs(giu - 0.21) - 2.2 * storto - 1.2 * Math.abs(g), o = { x: X, z: Z, a, voto, tira: s > 26 ? Math.max(0, dp - 25) * 0.05 * (s - 26) / 20 : 0, prima: e, bosco: e.bosco + fitto }
        if (s >= MIN && dp < 5) { const v = ap.piste.vicina(X, Z), p2 = M.piste[v.i]; if (v.i >= 0) { let ux = v.tx, uz = v.tz; if (q(X, Z) < q(X + ux * 12, Z + uz * 12)) { ux = -ux; uz = -uz } if (e.bosco > 0.3 * s && ux * c + uz * t > 0.3 && q(X, Z) - q(X + ux * 40, Z + uz * 40) > 2) buoni.push({ ...o, s, n, k, l, esce: p2?.n || p2?.c, media: voto / s }) } continue }
        if (dp < 2) continue
        const K = Math.round(X / 7) + ':' + Math.round(Z / 7) + ':' + Math.round(a * 4), v = dopo.get(K); if (!v || v.voto < voto) dopo.set(K, o)
      }
      F = [...dopo.values()].sort((a, b) => b.voto - b.tira - a.voto + a.tira).slice(0, FASCIO)
    }
  }
}
buoni.sort((a, b) => b.media - a.media); const scelti = []
const tutta = (o) => { const out = []; for (let e = o; e; e = e.prima) out.unshift([+e.x.toFixed(1), +e.z.toFixed(1)]); return out }
for (const o of buoni) { const L = tutta(o); if (scelti.some((c) => c.L.some(([x, z]) => L.some(([a, b], i) => i > 10 && i < 40 && Math.hypot(a - x, b - z) < 25)))) continue; scelti.push({ ...o, L }); if (scelti.length >= quanti) break }
console.log(`${partenze} partenze provate, ${buoni.length} discese che tornano in pista`)
for (const [i, o] of scelti.entries()) { const y = o.L.map(([x, z]) => h0(x, z)), pend = y.slice(1).map((v, k) => (y[k] - v) / S); console.log(`\n${i + 1}. da «${M.piste[o.n].n || M.piste[o.n].c}» a «${o.esce}» · ${o.s * S} m · voto ${o.media.toFixed(3)} · bosco ${(o.bosco / o.s).toFixed(2)} · dislivello ${(y[0] - y.at(-1)).toFixed(0)} m · pendenza ${Math.min(...pend).toFixed(2)}–${Math.max(...pend).toFixed(2)} · quota ${(y[0] + M.h0).toFixed(0)}\n   distanza minima da impianti, strade, case, percorsi: ${Math.min(...o.L.map(([x, z]) => leggi(guai, x, z))).toFixed(0)} m oltre il rispetto`); console.log('   ' + JSON.stringify(o.L)) }
