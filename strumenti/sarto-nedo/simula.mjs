// node strumenti/sarto-nedo/simula.mjs <posa|sciata> [lato in mm] → prove/uscite/sarto-nedo/<posa>-<lato>.json e .png
// La giacca parte cucita addosso a braccia aperte, il corpo va nella posa, la stoffa lo segue e si posa. Risolve la rete NeDO (nedo/), sul processore.
import { writeFileSync } from 'node:fs'
import { giacca } from './cuci.mjs'
import { corpo, posa, verso, versoOssa, anima, dritte } from './scena.mjs'
import { registra } from './sciata.mjs'
import { gzipSync } from 'node:zlib'
import { N, pesi } from './nedo.mjs'
import { Foglio } from './matita.mjs'
const E = process.env, NOME = process.argv[2] ?? 'curva', LATO = +(process.argv[3] ?? 20) / 1000, u = (k, d) => +(E[k] ?? d)
const G = giacca(LATO, { manica: +(E.MANICA ?? 1.045), busto: +(E.BUSTO ?? 1.07) }), C = corpo(), FC = Uint32Array.from(C.F.flat()), FT = Uint32Array.from(G.F.flat())
const stoffa = { density: u('PESO', .3), stretchStiffness: u('TIRO', 40), areaStiffness: u('AREA', 60), bendStiffness: u('PIEGA', 4e-3), friction: u('ATTRITO', .25) }
const par = { ...N.DEFAULT_PARAMS, iterations: u('GIRI', 10), damping: u('SMORZA', 2), velocitySmoothing: .1, windDrag: .3, contactRadius: .003, contactStiffness: u('URTO', 1500), selfContact: E.SE !== '0', selfContactRadius: .003, triangleContact: true }
const SCI = NOME.startsWith('sci-') || NOME.startsWith('tavola-'), REC = SCI ? registra(NOME, u('SECONDI', 3)) : null, Q = SCI ? null : posa(NOME)
const DUR = u('VA', .8), FERMA = u('POSA', SCI ? .3 : .7), PASSI = 5, prima = Math.round((DUR + FERMA) * 60), quadri = u('QUADRI', prima + (SCI ? REC.length : 0)), G0 = 9.81, ARIA = u('ARIA', 4)
/** Le ossa al quadro f: prima si va in posa, poi (se è una sciata) si scia. */
const quadro = (f) => SCI ? f <= prima ? versoOssa(REC[0].ossa, Math.min(1, f / 60 / DUR), REC[0].g, REC[0].giri) : REC[f - prima - 1].R : verso(Q, Math.min(1, f / 60 / DUR))
const model = N.buildModel(G.rip, FT, G.fermi), R0 = quadro(0), solve = new N.CpuSolver(model, pesi, anima(G.pos, G.pesi, R0)), urti = (R) => anima(C.pos, C.pesi, dritte(R.slice(), R.giri))
let R = R0, da = urti(R); const B = N.buildBody(da, FC); B.margins.fill(u('MARGINE', .004)); N.fitMargins(B)
const t0 = Date.now(), film = []; let ms = 0
console.log(NOME, 'tela', G.n, 'punti', G.F.length, 'facce; fermi', G.fermi.reduce((a, b) => a + b, 0), 'corpo', C.F.length, 'facce', JSON.stringify(stoffa), 'quadri', quadri)
for (let f = 1; f <= quadri; f++) {
  R = quadro(f); const a = urti(R), k0 = SCI && f > prima ? Math.min(1, (f - prima) / 20) : 0, S = SCI ? REC[Math.max(0, f - prima - 1)] : null; let corsa = 0; for (let i = 0; i < a.length; i += 3) corsa = Math.max(corsa, Math.hypot(a[i] - da[i], a[i + 1] - da[i + 1], a[i + 2] - da[i + 2])); N.refitBody(B, da, a)
  if (S) { par.gravity = [-S.acc.x * k0, -G0 - S.acc.y * k0, -S.acc.z * k0]; const v = S.vel.length(), w = Math.min(ARIA, v) / (v || 1) * k0; par.wind = [-S.vel.x * w, -S.vel.y * w, -S.vel.z * w] }
  const p0 = Float32Array.from(solve.pinTargets), p1 = anima(G.pos, G.pesi, R), pin = new Float32Array(p1.length)
  for (let s = 0; s < PASSI; s++) { const k = (s + 1) / PASSI; for (let i = 0; i < pin.length; i++) pin[i] = p0[i] + (p1[i] - p0[i]) * k; solve.setPinTargets(pin); const t = performance.now(); solve.step(par, stoffa, [], { body: B, from: da, to: a, start: s / PASSI, end: k, travel: corsa / PASSI }); ms += performance.now() - t }
  // si tengono i quadri della sciata, e la strada verso la posa ferma: servono tutti a imparare
  da = a; if (f > (SCI ? prima : DUR * 60 * .35) && f % 2 === 0) film.push({ f, giri: R.giri, R: R.flatMap((m) => m.elements), P: Float32Array.from(solve.positions) })
  if (f % u('OGNI', 15) === 0) { let v = 0, m = 0; for (let i = 0; i < G.n; i++) { const w = Math.hypot(solve.velocity[i * 3], solve.velocity[i * 3 + 1], solve.velocity[i * 3 + 2]); v += w / G.n; m = Math.max(m, w) } console.log('quadro', f, 'velocità media', v.toFixed(3), 'massima', m.toFixed(2), 'ms a passo', (ms / f / PASSI).toFixed(0), 'coppie', solve.contacts.count) }
}
const P = Float32Array.from(solve.positions), LB = anima(G.pos, G.pesi, R), ST = []; for (let i = 0; i < model.edges.length; i += 2) { const [a, b] = [model.edges[i] * 3, model.edges[i + 1] * 3], l = (q) => Math.hypot(q[a] - q[b], q[a + 1] - q[b + 1], q[a + 2] - q[b + 2]); ST.push(l(P) / l(G.rip)) } ST.sort((a, b) => a - b)
console.log('tela tirata: p1', ST[ST.length * .01 | 0].toFixed(2), 'metà', ST[ST.length >> 1].toFixed(3), 'p99', ST[ST.length * .99 | 0].toFixed(3), 'max', ST.at(-1).toFixed(2), '· incroci', N.countIntersections(model, P), '·', ((Date.now() - t0) / 1000).toFixed(0), 's')
const base = `prove/uscite/sarto-nedo/${NOME}${E.SUFFISSO ?? ''}-${Math.round(LATO * 1000)}`
writeFileSync(base + '.json', JSON.stringify({ nome: NOME, lato: LATO, stoffa, P: Array.from(P, (x) => +x.toFixed(5)), giri: R.giri, R: R.map((m) => m.elements.slice()) }))
{ const testa = Buffer.from(JSON.stringify({ nome: NOME, lato: LATO, stoffa, n: G.n, quadri: film.map(({ f, giri, R }) => ({ f, giri, R })) })), l = Buffer.alloc(4); l.writeUInt32LE(testa.length); writeFileSync(base + '.film.gz', gzipSync(Buffer.concat([l, testa, ...film.map((q) => Buffer.from(q.P.buffer))]))) }
const m = [0, 0, 0]; for (let k = 0; k < P.length; k++) m[k % 3] += P[k] / G.n; const W = 480, F = new Foglio(W * 4, W * 2), blu = [95, 135, 205], pelle = [225, 170, 140]
;[215, 180, 270, 35].forEach((g, i) => { F.disegna(i * W, 0, W, W, [{ pos: LB, F: G.F, colore: blu }, { pos: da, F: C.F, colore: pelle }], g, m, 1.15); F.disegna(i * W, W, W, W, [{ pos: P, F: G.F, colore: blu }, { pos: da, F: C.F, colore: pelle }], g, m, 1.15) }); F.salva(base + '.png'); process.exitCode = 0
