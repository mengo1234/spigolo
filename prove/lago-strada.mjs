// Una partita di birilli fra quattro persone, senza disegnarla: chi porta il birillo non deve mai passare addosso a chi aspetta.
const { Corpo } = await import('../src/movimenti.js'), { Posa } = await import('../src/persone-ossa.js'), { vesti } = await import('../src/persone-guardaroba.js'), { Birilli } = await import('../src/birilli-ghiaccio.js')
let seme = 7; Math.random = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647 }
let gente = null; const persone = { gruppo: (g) => { gente = g.gente; return { ...g, pronto: true } } }
const vita = { y: 0, M: { scena: { add() {} }, persone }, P: {}, avviso() {}, dopoGente() {} }, B = new Birilli(vita); B.voce = { passo() {} }; B.di = () => {}; B.suona = () => {}
const P = gente.map((g, i) => { const s = vesti(g.tipo, g.seme, { tipo: g.tipo }), c = new Corpo(new Posa(s.forma, s.scala), g.seme, 0.6); c.x = g.x; c.z = g.z; c.y = 0; c.giro = 0; c.suolo = () => 0; const p = { corpo: c, bir: B.chi[i], t: i, m: { mani: '' }, rif: { stato: 'festa' } }; B.chi[i].p = p; return p })
const dt = 1 / 30; let min = 9, dove = '', mani = 0, t = 0; const lontano = { x: 380, z: 440 }
for (; t < 420 && B.fase !== 'fine'; t += dt) { B.passo(dt, lontano); for (const p of P) { p.t += dt; B.recita(p, dt) } mani = Math.max(mani, B.mano)
  for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) { const d = Math.hypot(P[i].corpo.x - P[j].corpo.x, P[i].corpo.z - P[j].corpo.z); if (d < min) { min = d; dove = `${i} e ${j} a ${t.toFixed(1)} s, fase ${B.fase}, turno ${B.turno}, ${[P[i], P[j]].map((p) => (p.corpo.x + 408).toFixed(1) + ' ' + (p.corpo.z + 451).toFixed(1)).join(' | ')}` } } }
const no = min < 0.6 || B.fase !== 'fine'; console.log(`${no ? '  NO' : '  ok'}  ${mani} mani in ${t.toFixed(0)} s (${B.fase}), i più vicini ${min.toFixed(2)} m: ${dove}`); process.exit(no ? 1 : 0)
