// I camerieri servono davvero: la mano arriva al tavolo prima di lasciare il boccale, senza passare nei tavoli e senza salti. node prove/giornata-serve.mjs
import { terrazzaViva, THREE } from './giornata-banco.mjs'
import { cavo } from '../src/mestieri.js'
let rotto = 0; const dice = (che, val, ok) => { console.log((ok ? '✓ ' : '✗ ') + che + ': ' + val); if (!ok) rotto++ }, H = new THREE.Vector3()
for (const [n, W, D] of [['Kalcheralm', 10.5, 8.5], ['Saxnerhütte', 10.5, 8.5]]) {
  const b = await terrazzaViva(n, { h: 12.6, W, D }); b.camera.position.set(3, 3, 9); b.camera.lookAt(0, 1, 0); b.camera.updateMatrixWorld(true); b.eroe.set(3, 0, 9)
  const w = b.g.gente.find((p) => p.d.fa === 'vassoio'), D0 = []; let ult = null, meglio = 9, salti = 0, dentro = 0, px = null
  b.va(240, () => {
    const S = w.m.serve, c = w.corpo; if (px && Math.hypot(c.x - px[0], c.z - px[1]) > 0.06) salti++; px = [c.x, c.z]
    for (const o of b.g.ostacoli) { const G = o.giro ?? 0, u = (c.x - o.x) * Math.cos(G) - (c.z - o.z) * Math.sin(G), v = (c.x - o.x) * Math.sin(G) + (c.z - o.z) * Math.cos(G); if (Math.abs(u) < o.w / 2 - 0.03 && Math.abs(v) < o.d / 2 - 0.03) dentro++ }
    if (S?.chi && S.fase === 'posa') { if (S.f < 0.05 && ult !== S.chi) { ult = S.chi; meglio = 9 } if (S.f > 2.0 && S.f < 2.45) { cavo(w, 1, b.P, H); meglio = Math.min(meglio, Math.hypot(H.x - S.a2.x, H.z - S.a2.z)) } } else if (ult) { D0.push(meglio); ult = null }
  })
  console.log('—', n, D0.length, 'serviti in 4 minuti; mano a cm dal posto del boccale:', D0.map((d) => (d * 100).toFixed(0)).join(' ')); dice('serviti', D0.length, D0.length >= 6); dice('la mano arriva (cm, il peggiore)', (Math.max(...D0) * 100).toFixed(0), Math.max(...D0) < 0.2); dice('salti', salti, !salti); dice('quadri dentro un tavolo', dentro, !dentro)
}
console.log(rotto ? `NON PASSA: ${rotto}` : 'passa'); process.exit(rotto ? 1 : 0)
