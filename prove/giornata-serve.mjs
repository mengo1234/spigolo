// I camerieri servono davvero: la mano arriva al tavolo prima di lasciare il boccale, senza passare nei tavoli e senza salti. node prove/giornata-serve.mjs
import { terrazzaViva, THREE } from './giornata-banco.mjs'
import { cavo } from '../src/mestieri.js'
let rotto = 0; const dice = (che, val, ok) => { console.log((ok ? '✓ ' : '✗ ') + che + ': ' + val); if (!ok) rotto++ }, H = new THREE.Vector3()
for (const [n, W, D] of [['Kalcheralm', 10.5, 8.5], ['Saxnerhütte', 10.5, 8.5], ['Saxnerhütte in mezzo', 10.5, 8.5]]) {
  const b = await terrazzaViva(n.split(' in ')[0], { h: 12.6, W, D }); b.camera.position.set(3, 3, 9); b.camera.lookAt(0, 1, 0); b.camera.updateMatrixWorld(true); b.eroe.set(3, 0, 9)
  const w = b.g.gente.find((p) => p.d.fa === 'vassoio'), D0 = [], T = b.S.piani.filter((q) => q.y > 0.7); let fuori = 0, panca = 0, ult = null, meglio = 9, salti = 0, dentro = 0, px = null
  const mezzo = n.includes(' in '); let passati = 0, lontana = 0, vista = null; if (mezzo) for (const q of b.g.gente) if (q.m.panca && Math.abs(q.m.panca.u) >= 0.28) q.m.servito = 1e9 // si servono solo quelli in mezzo
  b.va(240, () => {
    if (mezzo) { const S = w.m.serve; if (S?.tr > 0.75 && S.tr < 1.7) { if (vista !== S.n) { vista = S.n; passati++ } const a = S.a2.passa.chi; let m = 9; for (const i of [0, 1]) { cavo(a, i, b.P, H); m = Math.min(m, Math.hypot(H.x - S.qui[0], H.z - S.qui[2])) } lontana = Math.max(lontana, m) } }
    const S = w.m.serve, c = w.corpo; if (px && Math.hypot(c.x - px[0], c.z - px[1]) > 0.06) salti++; px = [c.x, c.z]
    for (const o of b.g.ostacoli) { const G = o.giro ?? 0, u = (c.x - o.x) * Math.cos(G) - (c.z - o.z) * Math.sin(G), v = (c.x - o.x) * Math.sin(G) + (c.z - o.z) * Math.cos(G); if (Math.abs(u) < o.w / 2 - 0.03 && Math.abs(v) < o.d / 2 - 0.03) dentro++ }
    if (S?.chi && S.fase === 'posa') { if (S.f < 0.05 && ult !== S.chi) { ult = S.chi; meglio = 9 } { const { x, z } = S.a2; if (!T.some((o) => { const G = o.giro ?? 0, u = (x - o.x) * Math.cos(G) - (z - o.z) * Math.sin(G), v = (x - o.x) * Math.sin(G) + (z - o.z) * Math.cos(G); return Math.abs(u) < o.w / 2 - 0.05 && Math.abs(v) < o.d / 2 - 0.05 })) fuori++ } for (const q of b.g.gente) if (q.d.fa === 'siede') { const k = q.corpo, dx = c.x - k.x, dz = c.z - k.z, av = dx * Math.sin(k.giro) + dz * Math.cos(k.giro), la = dx * Math.cos(k.giro) - dz * Math.sin(k.giro); if (Math.abs(la) < 0.5 && av < 0 && av > -0.6) panca++ } if (S.giu > 0 && S.giu < 0.2) { cavo(w, 1, b.P, H); meglio = Math.min(meglio, Math.hypot(H.x - S.a2.x, H.z - S.a2.z)) } } else if (ult) { D0.push(meglio); ult = null }
  })
  console.log('—', n, D0.length, 'serviti in 4 minuti; mano a cm dal posto del boccale:', D0.map((d) => (d * 100).toFixed(0)).join(' ')); if (mezzo) { dice('boccali passati a chi sta in mezzo', passati, passati >= 1); dice('mano di chi lo passa, al peggio (cm)', (lontana * 100).toFixed(0), lontana < 0.16) } else dice('serviti', D0.length, D0.length >= 6); dice('la mano arriva (cm, il peggiore)', (Math.max(...D0) * 100).toFixed(0), Math.max(...D0) < 0.2); dice('quadri col boccale fuori dal tavolo', fuori, !fuori); dice('quadri nello schienale', panca, !panca); dice('salti', salti, !salti); dice('quadri dentro un tavolo', dentro, !dentro)
}
console.log(rotto ? `NON PASSA: ${rotto}` : 'passa'); process.exit(rotto ? 1 : 0)
