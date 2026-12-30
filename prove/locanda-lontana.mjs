// Si entra al rifugio da lontano (chi si risveglia dopo essere svenuto): la quota del banco deve esserci già. node prove/locanda-lontana.mjs
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ data: new Uint8ClampedArray(4 << 20), addColorStop() {} }) }), style: {}, classList: { toggle() {}, add() {}, remove() {} } }), addEventListener() {}, body: { classList: { add() {}, remove() {} } }, fonts: { load: async () => [] } }
globalThis.window ??= globalThis
const { Locanda } = await import('../src/locanda.js')
const posto = { nome: 'Prova', tu: [3, 4], rotta: 0, visto: undefined }, d = { x: 0, z: 0 }, passi = []
const L = Object.assign(Object.create(Locanda.prototype), { S: { d, giro: { vai(x, z) { d.x = x; d.z = z } } }, scena: {}, posto, mondo: { altezza: () => 100, scena: { traverse() {} } }, banco: { verifica(p) { delete p.visto; passi.push('verifica') }, sposta(p) { p.visto = 99.8; passi.push('sposta') }, fai() {} }, dita: { inizia() {} }, scelta: { azzera() {} } })
L.metti(); const bene = Math.abs(d.affondo - 0.2) < 1e-9 && passi.join() === 'verifica,sposta'
console.log(bene ? 'TUTTO BENE' : 'DA SISTEMARE', 'affondo', d.affondo, passi.join(' poi ')); process.exit(bene ? 0 : 1)
