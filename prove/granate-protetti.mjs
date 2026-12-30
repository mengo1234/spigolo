// node prove/granate-protetti.mjs — bambini, allievi e maestri accanto alle quattro granate, fatte partire davvero: nessuna li tocca, nemmeno il fuoco che cola o chi ci arriva dopo. E l'accecante lampeggia una volta sola.
const { Granate } = await import('../src/granate.js'), { Azione } = await import('../src/azione.js'), { protetto } = await import('../src/armi.js'), { Occhi } = await import('../src/abbaglio.js'), THREE = await import('three')
let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }
const PICCOLI = [{ bimbo: true }, { bambino: true }, { ruolo: 'allievo' }, { ruolo: 'maestro' }], niente = () => {}, muto = new Proxy({}, { get: () => niente }), alt = (x, z) => z * 0.35
/** Un mondo finto con la gente data: { chi, x, z }. Tutto quello che colpisce passa dal vero Azione.travolto. */
function mondo(gente) {
  const presi = [], tentati = [], G = Object.create(Granate.prototype), scena = { c: new THREE.PerspectiveCamera(), fxAp: { sp: { lancia: niente } } }, S = { d: { x: 300, y: 0, z: 300, v: 0, rotta: 0 } }
  Object.assign(G, { M: { altezza: alt, urto: () => null, persone: { vicine: () => [] } }, alt, volo: [], pozze: [], crateri: [], pronto: true, scena: new THREE.Scene(), suoni: muto, fumo: { lancia: niente }, lampo: new THREE.Object3D(), onda: new THREE.Object3D(), sbuffo: niente, stacca: niente, cratere: niente })
  const L = gente.map((g) => ({ tipo: 'gente', o: g.chi, y: alt(g.x, g.z), vietato: protetto(g.chi), x: g.x, z: g.z })), A = { carabinieri: { lista: [] }, M: {}, armi: { bersagli: () => L, scrollaRami: niente }, panico: { colpito: (c) => { presi.push(c); return true } }, sangue: { schizzo: niente }, mozzati: muto }
  A.travolto = (s, t, c, e) => { tentati.push(c); try { return Azione.prototype.travolto.call(A, s, t, c, e) } catch { return true } }; return { G, S, scena, A, L, presi, tentati }
}
const vicino = (extra = []) => [...PICCOLI.map((chi, i) => ({ chi, x: 1.2 - i * 0.8, z: 1 })), ...extra], adulto = { chi: { ruolo: 'scia' }, x: 0.5, z: -0.6 }
{ const W = mondo(vicino([adulto])); W.G.scoppia(W.S, W.scena, W.A, 0, 0, 0, 'appiccicosa'); ok(W.presi.length === 1 && W.presi[0] === adulto.chi, 'appiccicosa: scoppia fra i piccoli e colpisce solo lo sciatore adulto', `${W.presi.length} preso`) }
{ const W = mondo(vicino([adulto])); W.G.rompiFiasca(W.S, W.scena, W.A, { x: 0, y: 0, z: 0 }, 0, -8, 9, 0); ok(!W.G.pozze.length, 'incendiaria: coi piccoli vicini non prende fuoco') }
for (const chi of PICCOLI) { // il fuoco è già acceso e il piccolo scende dritto dentro, a 8 m/s, mentre la pozza cola
  const W = mondo([{ chi, x: 0, z: 14 }, { chi: { ruolo: 'scia' }, x: 0, z: -0.3 }]); W.L.at(-1).z = 40; W.G.rompiFiasca(W.S, W.scena, W.A, { x: 0, y: 0, z: 0 }, 0, -8, 9, 0); const acceso = W.G.pozze.length, P = W.G.pozze[0]; let caldo = 0
  for (let k = 0; k < 120; k++) { W.L[0].z -= 8 / 30; if (P?.brucia(W.L[0].x, alt(0, W.L[0].z), W.L[0].z)) caldo++; W.G.ardono(W.S, 1 / 30, W.A) } ok(acceso === 1 && !caldo && !W.tentati.includes(chi) && !W.presi.length, `incendiaria: ${JSON.stringify(chi)} arriva sul fuoco acceso, che si spegne prima`, `quadri dentro la fiamma ${caldo}`) }
{ const W = mondo([{ chi: { ruolo: 'scia' }, x: 0, z: -0.2 }]); W.G.rompiFiasca(W.S, W.scena, W.A, { x: 0, y: 0, z: 0 }, 0, -8, 9, 0); for (let k = 0; k < 60; k++) W.G.ardono(W.S, 1 / 30, W.A); ok(W.presi.length === 1, 'incendiaria: un adulto dentro il fuoco si scotta una volta') }
{ const W = mondo(vicino([adulto])); let lampi = 0; W.G.occhi = { colpo: () => lampi++ }; W.G.bianco = { parte() {} }; W.G.lampeggia(W.S, W.scena, W.A, { x: 0, y: 0, z: 0 }); ok(!W.tentati.length && lampi === 1, 'accecante: non tocca nessuno, un lampo solo') }
{ const { copronoGliOcchi } = await import('../src/abbaglio.js'), { quantaLuce } = await import('../src/lampo-accecante.js'), L = [...PICCOLI.map((o) => ({ tipo: 'gente', o: { ...o, yaw: 0 }, x: 0, y: 0, z: -3, vietato: true })), { tipo: 'gente', o: { yaw: 0 }, x: 0, y: 0, z: -3, vietato: false }]
  ok(copronoGliOcchi(L, { x: 0, y: 0.2, z: 0 }) === 1 && L.at(-1).o.gesto?.nome === 'occhiali' && L.slice(0, -1).every((q) => !q.o.gesto), 'accecante: si copre gli occhi l’adulto, i protetti restano come sono')
  let su = 0; for (let t = 0; t < 1; t += 1 / 240) if (quantaLuce(t + 1 / 240) > quantaLuce(t) + 1e-9) su++; ok(!su && quantaLuce(0) === 1 && quantaLuce(0.6) === 0, 'accecante: il lampo nel mondo è uno e cala soltanto') }
{ const o = new Occhi(); Object.assign(o, { k: 1, t: 0 }); let su = 0, p = o.resta; for (let k = 0; k < 300; k++) { o.t += 1 / 60; if (o.resta > p + 1e-6) su++; p = o.resta } ok(!su && p === 0, 'accecante: la luce cala sempre, non torna su') }
{ const { Cortina } = await import('../src/cortina.js'); ok(!/travolto|ferite|colpito/.test(Cortina.toString()), 'fumogena: il fumo non tocca nessuno') }
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
