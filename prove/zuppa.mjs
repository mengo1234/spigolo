// node prove/zuppa.mjs [vecchia.mjs] — i triangoli dei rifugi veri contro cui sbatte quello che cade: quanto costa averli all'improvviso, e che a pezzetti siano gli stessi che tutti insieme.
// Prima della versione a quadretti erano da 600 a 3000 ms: il limite di 400 lascia spazio a un computer occupato, e il primo rifugio paga anche l'avvio di Node.
// Con il percorso di un altro appoggi.js (la versione di prima, con celle e spigoli in una Map) confronta anche casella per casella.
import * as THREE from 'three'
import { costruisci, rifinisci } from '../src/officina-case.js'
import { Zuppa } from '../src/appoggi.js'
const { VERI } = await import('../src/rifugi-veri.js'), MAT = new THREE.MeshBasicMaterial(), LATO = 0.5, Vecchia = process.argv[2] && (await import(process.argv[2])).Zuppa; let male = 0, colpo = 0, fetta = 0, passo = 0
const vero = (ok, ...t) => { if (!ok) male++; console.log(ok ? 'ok' : 'NO', ...t) }, ora = () => performance.now(), giro = (f) => { const t = ora(); f(); return ora() - t }
const bordo = (b) => { const a = b.slice(0, 3).map((v) => Math.round(v * 100)).join(), c = b.slice(3, 6).map((v) => Math.round(v * 100)).join(); return a < c ? a + '|' + c : c + '|' + a }
for (const nome of Object.keys(VERI).slice(0, 5)) {
  const c = costruisci({ tipo: 'rifugio', nome }), f = rifinisci({ maglie: c.maglie, voxel: c.voxel, suolo: c.suolo }), R = new THREE.Group()
  for (const m of f.maglie) { const g = new THREE.BufferGeometry(), n = m.p.length / 3, S = new Float32Array(n), q = m.s.length / n; g.setAttribute('position', new THREE.BufferAttribute(m.p, 3)); for (let i = 0; i < n; i++) S[i] = m.s[i * q]; g.setAttribute('strato', new THREE.BufferAttribute(S, 1)); g.setIndex(new THREE.BufferAttribute(m.i, 1)); R.add(new THREE.Mesh(g, MAT)) }
  R.position.set(1500, 1850, -900); R.rotation.y = 0.7; R.updateMatrixWorld(true)
  const P = c.terra.mobili.map((o) => new THREE.Vector3(o.e[12], o.e[13], o.e[14]).applyMatrix4(R.matrixWorld)), y = P.map((p) => p.y), G = new THREE.Matrix4().makeRotationY(0.7).setPosition(P[0]), piani = [{ inv: G.clone().invert().elements, w: 5, d: 4, y: P[0].y }], dati = [R, P.map((p) => [p.x, p.z, 6]), { basso: Math.min(...y) - 2.5, alto: Math.max(...y) + 3.4, piani }]
  const Z = new Zuppa(...dati), t1 = giro(() => Z.avanti()), t2 = giro(() => { for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) { Z.facce(Math.floor(P[0].x / LATO) + i, Math.floor(P[0].z / LATO) + j); Z.bordi(Math.floor(P[0].x / LATO) + i, Math.floor(P[0].z / LATO) + j) } })
  const C = new Zuppa(...dati); let peggio = 0, giri = 0, tutto = 0, fine = false; while (!fine) { const t = giro(() => { fine = C.anticipa(0.5) }); peggio = Math.max(peggio, t); tutto += t; giri++ }
  colpo = Math.max(colpo, t1 + t2); fetta = Math.max(fetta, peggio); passo = Math.max(passo, tutto)
  let diversi = 0; for (let i = Z.i0; i < Z.i0 + Z.ni; i++) for (let j = Z.j0; j < Z.j0 + Z.nj; j++) { const a = Z.facce(i, j) ?? [], b = C.facce(i, j) ?? [], u = (Z.bordi(i, j) ?? []).map((k) => bordo(Z.B[k])).sort().join(), w = (C.bordi(i, j) ?? []).map((k) => bordo(C.B[k])).sort().join(); if (a.join() !== b.join() || u !== w) diversi++ }
  vero(!diversi && Z.n > 1000 && Z.B.length > 1000, nome, `· ${Z.n} triangoli, ${Z.B.length} bordi · all'improvviso ${t1.toFixed(0)} + ${t2.toFixed(0)} ms · con calma ${tutto.toFixed(0)} ms in ${giri} fotogrammi, il peggiore ${peggio.toFixed(1)}`)
  if (Vecchia) {
    const V = new Vecchia(...dati), t = giro(() => V.avanti()), k0 = (v, k) => { let s = ''; for (let a = 0; a < 9; a++) s += Math.round(v.T[k * 13 + a] * 1000) + ','; return s }; let persi = 0, piu = 0, bp = 0, bpiu = 0, tot = 0, btot = 0
    for (let i = Z.i0 - 2; i < Z.i0 + Z.ni + 2; i++) for (let j = Z.j0 - 2; j < Z.j0 + Z.nj + 2; j++) { const h = i * 100003 + j, a = new Set((V.celle.get(h) ?? []).map((k) => k0(V, k))), b = new Set((Z.facce(i, j) ?? []).map((k) => k0(Z, k))), u = new Set((V.spigoli.get(h) ?? []).map((k) => bordo(V.B[k]))), w = new Set((Z.bordi(i, j) ?? []).map((k) => bordo(Z.B[k]))); tot += a.size; btot += u.size; for (const q of a) if (!b.has(q)) persi++; for (const q of b) if (!a.has(q)) piu++; for (const q of u) if (!w.has(q)) bp++; for (const q of w) if (!u.has(q)) bpiu++ }
    console.log('     prima', t.toFixed(0), 'ms · nelle caselle', tot, 'triangoli: persi', persi, 'in più', piu, '· bordi', btot, 'persi', bp, 'in più', bpiu)
  }
}
vero(colpo < 400, `all'improvviso al massimo ${colpo.toFixed(0)} ms`); vero(fetta < 25, `con calma, il fotogramma peggiore ${fetta.toFixed(1)} ms`); console.log(male ? male + ' da sistemare' : 'tutto giusto'); process.exit(male ? 1 : 0)
