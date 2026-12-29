// Come sta sugli sci ogni carattere, con la maglia vera e senza browser: node prove/postura-studio.mjs <cartella> [caratteri] [velocità]
// Una colonna per carattere: di fronte, di fianco, in curva. Stampa anche quanto è teso ogni braccio (1 = dritto) e quanto si somigliano fra loro.
import { mkdirSync } from 'node:fs'
import { Vector3 } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { cuci, INDICE as I, OSSA, datiOssa as D } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { png, quadro } from './disegna-nodo.mjs'
const [cartella = 'prove/uscite/postura', chi, vel = '6'] = process.argv.slice(2), LIV = { tranquillo: 1, prudente: 0, imbranato: 0, curioso: 1, testardo: 1, esperto: 2, garista: 2, velocista: 2, giocoliere: 2, bimbo: 1 }
const tipi = chi && chi !== 'tutti' ? chi.split(',') : Object.keys(LIV), w = 210, h = 290, W = w * tipi.length, VISTE = [[0, 15, 0], [0, 80, 0], [1, 25, .7]], F = new Uint8Array(W * h * VISTE.length * 3), forme = []
mkdirSync(cartella, { recursive: true })
for (const [k, tipo] of tipi.entries()) {
  const i = 11 + k * 3, { o, n, vai } = sciatore(i, LIV[tipo]), spec = vesti('sciatore', i, { cappello: true, casco: true }); n.tipo = tipo; n.vc = +vel
  const g = cuci([{ ...spec, riga: 0 }], 0), a = g.attributes, N = a.position.count, riga = []
  for (const [c, [curva, az, forza]] of VISTE.entries()) {
    n.curva = curva * forza; const m = n.maglie[0].morphTargetInfluences; m.fill(0); if (curva) m[0] = forza; for (let j = 0; j < 150; j++) vai(1 / 60)
    o.P.scrivi(0); const V = new Float32Array(N * 3), di = [], z0 = n.g.position.z * 0
    for (let q = 0; q < N; q++) { const x = a.position.getX(q), y = a.position.getY(q), z = a.position.getZ(q); let b = 0; for (let e = 0; e < 4; e++) { const p = a.pesi4.getComponent(q, e); if (p > a.pesi4.getComponent(q, b)) b = e; if (!p) continue; const s = 12 * a.ossa4.getComponent(q, e); for (let r = 0; r < 3; r++) V[q * 3 + r] += p * (D[s + r * 4] * x + D[s + r * 4 + 1] * y + D[s + r * 4 + 2] * z + D[s + r * 4 + 3]) } di[q] = OSSA[a.ossa4.getComponent(q, b)] ?? '' }
    const TINTE = [[/Head|Neck/, [.72, .45, .3]], [/Hand|Finger/, [.9, .75, .1]], [/Foot|Toe/, [.7, .05, .05]], [/Thigh|Calf/, [.05, .07, .12]], [/./, [.1, .3, .6]]], L = [{ V, I: g.index.array, da: 0, quanti: g.index.count, c: (q) => TINTE.find(([r]) => r.test(di[q]))?.[1] ?? [.3, .3, .32] }]
    // bastoni e sci: scatole sottili
    const asse = (A, B, r, col) => { const d = B.clone().sub(A), u = new Vector3(d.z, 0, -d.x); if (u.lengthSq() < 1e-6) u.set(1, 0, 0); u.setLength(r); const v = d.clone().cross(u).setLength(Math.min(r, .012)), P = [A, B].flatMap((p) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([s, t]) => p.clone().addScaledVector(u, s).addScaledVector(v, t))), T = []; for (let s = 0; s < 4; s++) { const e = (s + 1) % 4; T.push(s, e, s + 4, e, e + 4, s + 4) } L.push({ V: new Float32Array(P.flatMap((p) => p.toArray())), I: T, da: 0, quanti: T.length, c: col }) }
    for (const s of [0, 1]) { const M = o.aste.m[s]; asse(new Vector3(0, 0, 0).applyMatrix4(M), new Vector3(0, -1.1, 0).applyMatrix4(M), .011, [.6, .6, .62]); const S = o.sci.m[s]; asse(new Vector3(0, .01, -.75).applyMatrix4(S), new Vector3(0, .01, .85).applyMatrix4(S), .04, [.85, .3, .05]) }
    const P = o.P.P, dist = (x, y) => Math.hypot(P[x * 3] - P[y * 3], P[x * 3 + 1] - P[y * 3 + 1], P[x * 3 + 2] - P[y * 3 + 2]); riga.push(['L', 'R'].map((l) => (dist(I[l + '_UpperArm'], I[l + '_Hand']) / (o.P.L.braccio + o.P.L.avambraccio)).toFixed(2)).join('/')); if (!c) forme.push([tipo, ['L', 'R'].flatMap((l) => [0, 1, 2].map((r) => P[I[l + '_Hand'] * 3 + r] - P[I.Spine2 * 3 + r]))])
    const A = az * Math.PI / 180, t = new Vector3(0, .85, 0), Q = quadro(L, { da: t.clone().add(new Vector3(Math.sin(A) * 4.6, .35, Math.cos(A) * 4.6)), a: t, w, h, fov: 27 }); for (let y = 0; y < h; y++) F.set(Q.subarray(y * w * 3, (y + 1) * w * 3), ((c * h + y) * W + k * w) * 3)
  }
  console.log(tipo.padEnd(11), 'braccia', riga.join('  '))
}
let min = 9, chi2 = ''; for (const [i, [a, A]] of forme.entries()) for (const [b, B] of forme.slice(i + 1)) { const d = Math.hypot(...A.map((x, j) => x - B[j])); if (d < min) { min = d; chi2 = a + '-' + b } } console.log('i due più simili:', chi2, (min * 100).toFixed(1) + ' cm')
png(`${cartella}/postura.png`, F, W, h * VISTE.length); process.exit(0)
