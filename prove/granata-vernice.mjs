// node prove/granata-vernice.mjs — la granata di vernice lanciata davvero: si rompe una volta sola dove arriva, dà i dati giusti a chi dipinge, e vicino ai protetti non versa niente.
const { Granate, LANCI } = await import('../src/granate.js'), { protetto } = await import('../src/armi.js'), THREE = await import('three')
let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }
/** Un lancio dal metro e mezzo, in avanti (−z). */
function lancia({ chi = [], mezzi = [], muro = null, hz = 60, aggancio = true, vy = 5 } = {}) {
  const suoni = [], dette = [], Q = [], alt = (x, z) => 0.2 * z, G = Object.create(Granate.prototype); Object.assign(G, { M: { mezzi: { lista: mezzi }, urto: (x, z) => (muro && z < muro ? [x, z, 1] : null) }, alt, volo: [], suoni: { spiaccica: (...a) => suoni.push(a) }, fumo: { lancia() {} } }); if (aggancio) G.vernice = (q) => dette.push(q)
  const q = { id: 'granataVernice', g: new THREE.Group(), t: 0, r: 0.034, x: 0, y: 1.5, z: 0, vx: 1, vy, vz: -12 }; G.volo.push(q); const S = { d: { x: 0, z: 0 } }, scena = { fxAp: { sp: { lancia: () => Q.push(1) } } }, az = { armi: { bersagli: () => chi.map(([n, x, z]) => ({ vietato: protetto(n), x, z })) } }
  let n = 0; while (G.volo.length && n++ < hz * 14) { q.t += 1 / hz; G.tocca(S, scena, az, q, 1 / hz, 0) } return { q, suoni, dette, t: n / hz, alt }
}
for (const hz of [30, 120]) { const R = lancia({ hz }), e = R.dette[0]; ok(R.dette.length === 1 && R.suoni.length === 1 && R.suoni[0][0] === 'neve', `${hz} quadri: una rottura sola, sulla neve`); ok(e && Math.abs(e.y - R.alt(e.x, e.z)) < 0.15 && e.z < -8 && e.vz < -10 && e.raggio === 4 && e.colore === LANCI.granataVernice.tinta && Object.values(e).every(Number.isFinite), 'dove cade, col verso del lancio, colore e raggio', e && `z ${e.z.toFixed(1)}`) }
{ const p = lancia().dette[0]; for (const n of [{ bimbo: true }, { ruolo: 'allievo' }, { ruolo: 'maestro' }]) { const R = lancia({ chi: [[n, p.x + 5, p.z]] }); ok(!R.dette.length && R.suoni.length === 1, `${JSON.stringify(n)} a cinque metri: nessuna goccia`) } ok(lancia({ chi: [[{ ruolo: 'scia' }, p.x + 1, p.z]] }).dette.length === 1, 'accanto a uno sciatore qualunque si rompe') }
{ const R = lancia({ muro: -5, vy: 1 }); ok(R.dette.length === 1 && R.dette[0].z > -5.6 && R.suoni[0][0] === 'legno', 'contro un muro si rompe sul muro', `z ${R.dette[0]?.z.toFixed(1)}`) }
{ const R = lancia({ aggancio: false }); ok(!R.dette.length && R.suoni.length === 1, "senza la parte della vernice non succede niente di male") }
ok(!LANCI.granataVernice.peso, 'non esce ancora dai cubi'); console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
