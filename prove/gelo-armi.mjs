// Brina e neve sulle armi seguono ora, neve e caldo, uguali a 30 e 120 quadri. node prove/gelo-armi.mjs
globalThis.document ??= { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => new Proxy({}, { get: () => () => ({}), set: () => true }) }) }
const { GELO, gela, geloDi } = await import('../src/armi-modelli.js'); let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }
const va = (s, hz, ...a) => { for (let i = 0; i < s * hz; i++) gela(1 / hz, ...a); return GELO.value.clone() }
ok(geloDi(3)[0] > 0.6 && geloDi(12)[0] < 0.2 && geloDi(12)[1] === 0, 'di notte gela, a mezzogiorno quasi niente'); const E = []
for (const hz of [30, 120]) { GELO.value.set(0, 0); const n = va(120, hz, 3, 1); E.push(n); ok(n.x > 0.6 && n.y > 0.6, `${hz} quadri: due minuti di nevicata, arma bianca`, `${n.x.toFixed(2)} ${n.y.toFixed(2)}`); const v = va(20, hz, 3, 1, false, 1); ok(v.y < n.y * 0.6, `${hz} quadri: scuotendola la neve cade`, v.y.toFixed(2)); const c = va(45, hz, 3, 1, true); ok(c.x === 0 && c.y === 0, `${hz} quadri: al caldo torna pulita`) }
ok(E[0].distanceTo(E[1]) < 0.01, 'uguale a 30 e 120 quadri'); console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
