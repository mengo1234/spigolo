// La fumogena senza grafica: il fumo riempie, segue vento e pendio, copre la vista agli inseguitori e poi se ne va; i bambini non li tocca. node prove/fumogena.mjs
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ data: [], addColorStop() {} }), set: () => true }), style: {} }) }
const THREE = await import('three'), { Cortina, CORTINA } = await import('../src/cortina.js'), { VISTA } = await import('../src/vista-fumo.js'), { Caccia } = await import('../src/inseguimento.js')
let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }, m = (x) => x.toFixed(1)
const T = (altezza) => ({ altezza, coperto: () => 0, urto: () => null })
function prova({ pendenza = 0, vento = [0, 0], hz = 60 }) {
  const alt = (x, z) => z * pendenza, C = new Cortina(new THREE.Scene(), alt), K = new Caccia(T(alt)), u = { tipo: 'sci', x: 0, z: 30 }, d = { x: 0, z: -30 }, q = { x: 0, y: alt(0, 0), z: 0 }, dt = 1 / hz; C.vento = () => vento; let chiusa = null, riapre = null, sotto = 0, max = 0, cx = 0, cz = 0
  const prima = K.vista(u, d); for (let t = 0; t < 40; t += dt) { if (t < CORTINA.dura) C.soffia(q, dt, 1, 0); C.passo(dt); max = Math.max(max, C.quante); const v = K.vista(u, d); if (!v && chiusa === null) chiusa = t; if (v && chiusa !== null) riapre ??= t; if (!v) riapre = null
    if (Math.abs(t - 9) < dt / 2) { let n = 0; for (let i = 0; i < C.quante; i++) { const P = C.P.array; cx += P[i * 4]; cz += P[i * 4 + 2]; if (P[i * 4 + 1] < alt(P[i * 4], P[i * 4 + 2]) - 0.3) sotto++; n++ } cx /= n; cz /= n } }
  return { prima, chiusa, riapre, sotto, max, cx, cz, fine: C.quante }
}
// la lattina può partire in uno qualunque dei quattro quadri del giro: in uno su quattro l'elenco del terreno non c'era ancora e il gioco si fermava
for (let fase = 0; fase < 8; fase++) { const C = new Cortina(new THREE.Scene(), () => 0), q = { x: 0, y: 0, z: 0 }; let come = 'parte'; C.vento = () => [1, 0]; try { for (let k = 0; k < fase; k++) C.passo(1 / 60); C.lancia(0, 0, 0.5, 0, 0, 0, 0, 1, 3, 0.8, 0.8, 0.8); for (let k = 0; k < 60; k++) { C.soffia(q, 1 / 60, 1, 0); C.passo(1 / 60) } if (!(C.quante > 0)) come = 'niente fumo' } catch (e) { come = e.message } ok(come === 'parte', `la fumogena parte al quadro ${fase}`, come) }
for (const hz of [30, 60, 120]) { const r = prova({ hz }); ok(r.prima && r.chiusa !== null && r.chiusa < 4 && r.riapre > 9 && r.riapre < 32 && !r.fine, `${hz} quadri: copre la vista e poi si apre`, `chiusa a ${m(r.chiusa ?? -1)} s, riaperta a ${m(r.riapre ?? -1)} s, volute al massimo ${r.max}`); ok(!r.sotto, `${hz} quadri: niente fumo sotto la neve`) }
{ const r = prova({ vento: [4, 0] }); ok(r.cx > 4, 'segue il vento', `centro a ${m(r.cx)} m`) }
{ const r = prova({ pendenza: 0.4 }); ok(r.cz < -2, 'scende il pendio', `centro a ${m(r.cz)} m`) }
VISTA.copre = null; ok(new Caccia(T(() => 0)).vista({ tipo: 'sci', x: 0, z: 30 }, { x: 0, z: -30 }), 'senza fumo si vede come prima')
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
