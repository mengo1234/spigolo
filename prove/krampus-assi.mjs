// node prove/krampus-assi.mjs [salti…]      Guardando dall'alto ogni rampa della Scala, si deve vedere solo la neve: nessun buco e nessuna asse che spunta, né nel modello pieno né nelle copie leggere (livelli 0-5).
import { costruisci, rifinisci } from '../src/officina-case.js'
import { suLaGriglia, campiona, pezzi } from '../src/krampus-officina.js'
import { snelle, pronta } from '../src/krampus-snelle.js'
import { SCALA } from '../src/krampus-posti.js'
await pronta; const { montagna } = await import('./montagna.mjs'), { mondo: W } = montagna(), N = campiona((x, z) => W.altezza(x, z)); let q = N.next(); while (!q.done) q = N.next(); pezzi(suLaGriglia(q.value)); let male = 0
const vuoi = process.argv.slice(2)
for (const r of SCALA.pezzi.filter((k) => k.largo && k.lungo && (!vuoi.length || vuoi.includes(k.id)))) {
  const D = rifinisci(costruisci({ tipo: 'krampus', id: r.id, h: q.value })).maglie; snelle(D, r.id); let bianca = -1 // la maglia della neve
  for (const [g, h, alterni] of [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [4, 0], [5, 0], [4, 2, 1], [5, 3, 1]]) { // livello della neve e del resto: ogni riquadro sceglie il suo. `alterni`: riquadri vicini a livelli diversi, com'è a metà strada
  const L = 0.1, nx = Math.floor((r.largo - 1.2) / L), nz = Math.floor((r.lungo - 0.6) / L), alto = new Float32Array(nx * nz).fill(-99), chi = new Int32Array(nx * nz).fill(-1), x0 = -(r.largo - 1.2) / 2, z0 = -r.lungo + 0.4
  D.forEach((m, n) => { if (!m.i || m.tipo === 'vetro') return; const p = m.p; for (const [j, q] of (m.parti ?? [{ T: m.i, V: [[0, m.i.length]] }]).entries()) { const [da, quanti] = q.V[Math.min(alterni ? (j % 2 ? g : h) : n === bianca ? g : h, q.V.length - 1)]; for (let i = da; i < da + quanti; i += 3) { const [A, B, C] = [q.T[i] * 3, q.T[i + 1] * 3, q.T[i + 2] * 3], ax = p[A], az = p[A + 2], ux = p[B] - ax, uz = p[B + 2] - az, vx = p[C] - ax, vz = p[C + 2] - az, D2 = ux * vz - uz * vx; if (Math.abs(D2) < 1e-9) continue
    const a0 = Math.max(0, Math.ceil((Math.min(ax, p[B], p[C]) - x0) / L)), a1 = Math.min(nx - 1, Math.floor((Math.max(ax, p[B], p[C]) - x0) / L)), b0 = Math.max(0, Math.ceil((Math.min(az, p[B + 2], p[C + 2]) - z0) / L)), b1 = Math.min(nz - 1, Math.floor((Math.max(az, p[B + 2], p[C + 2]) - z0) / L))
    for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { const dx = x0 + a * L - ax, dz = z0 + b * L - az, u = (dx * vz - dz * vx) / D2, v = (ux * dz - uz * dx) / D2; if (u < 0 || v < 0 || u + v > 1) continue; const y = p[A + 1] + u * (p[B + 1] - p[A + 1]) + v * (p[C + 1] - p[A + 1]), k = a + b * nx; if (y > alto[k]) { alto[k] = y; chi[k] = n * 1000 + (m.s ? m.s[q.T[i] * 4] : 0) } } } } })
  const conta = new Map(); for (const c of chi) conta.set(c, (conta.get(c) ?? 0) + 1); const [neve, quanti] = [...conta].sort((a, b) => b[1] - a[1])[0], buchi = []; bianca = Math.floor(neve / 1000); chi.forEach((c, k) => { if (c !== neve) buchi.push([(x0 + (k % nx) * L).toFixed(1), (z0 + Math.floor(k / nx) * L).toFixed(1)]) })
  const va = buchi.length < chi.length * 0.0005; if (!va) male++; console.log(va ? 'ok ' : 'NO ', r.id, alterni ? 'riquadri alterni' : 'neve e assi', g, h, '·', `${buchi.length} punti su ${chi.length} dove non si vede la neve`, buchi.slice(0, 4).join(' · '))
  }
}
console.log(male ? male + ' da rifare' : 'tutto bene'); process.exit(male ? 1 : 0)
