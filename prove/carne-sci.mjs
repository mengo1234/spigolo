// Ci si ferma accanto all'animale e si tolgono gli sci: la raccolta deve comparire lo stesso. node prove/carne-sci.mjs
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ data: new Uint8ClampedArray(4 << 20), addColorStop() {} }) }), style: {}, classList: { toggle() {}, add() {}, remove() {} } }), addEventListener() {}, fonts: { load: async () => [] } }
globalThis.window ??= globalThis
const { Raccolta } = await import('../src/carne-raccolta.js'), { Pedone } = await import('../src/a-piedi.js')
let male = 0; const ok = (si, che, dati = '') => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', che, dati) }
const d = { x: 0, z: 0, y: 0, v: 0, rotta: 0 }, S = { d }, B = { nome: 'cervo', vivo: false, x: 0, y: 0, z: -1.88, crollo: { fermo: true }, S: { raggio: 0.5, peso: 120 } }, v = { zaino: {}, carne: [] }
const P = { d, offerte: [], y: 0, porta: null, offri: Pedone.prototype.offri, vicino: Pedone.prototype.vicino }, I = { P, S, M: { animali: { vivi: [B], uccelli: [] }, altezza: () => 0 }, puo: () => true, fase: null, mano: null, t: 0, X: {} }
const sci = { x: 0.9, r: 3.4, prima: 2 }; P.offri((x, z) => ({ ...sci, z: 0, nome: 'Riprendi gli sci', zaino() {} })); Object.defineProperty(Raccolta.prototype, 'v', { get: () => v }); new Raccolta(I)
const vince = () => P.vicino()?.nome
ok(/carne/.test(vince()), 'guardo il cervo, gli sci sono a un passo: carne', vince())
sci.x = 0.05; B.z = -2.5; ok(/carne/.test(vince()), 'appena sceso, in piedi sugli sci, cervo a due metri e mezzo: carne', vince()); sci.x = 0.9; B.z = -1.88
sci.x = 0; B.z = -2.59; vince(); B.z = -2.75; ok(/carne/.test(vince()), 'in piedi sugli sci, il cervo al limite si assesta di un palmo: resta la carne', vince()); B.z = -3.1; ok(/sci/.test(vince()), 'cervo ormai lontano: sci', vince()); sci.x = 0.9; B.z = -1.88
d.rotta = Math.PI / 2; sci.x = 1.4; B.z = -0.9; ok(/carne/.test(vince()), 'non guardo nessuno dei due, il cervo è più vicino: carne', vince()); sci.x = 0.9; B.z = -1.88; ok(/sci/.test(vince()), 'guardo gli sci: sci', vince())
d.rotta = 0; v.carne = Array.from({ length: 4 }, () => ({ s: 'cervo', kg: 6, q: 1, e: 0 })); ok(/sci/.test(vince()), 'zaino pieno: sci', vince())
P.offerte.splice(0, 1); ok(/carne/.test(vince()), 'zaino pieno e niente altro vicino: lo dice comunque', vince())
v.carne = []; B.vivo = true; ok(!vince(), 'animale vivo: niente'); B.vivo = false; B.nome = 'lupo'; ok(!vince(), 'lupo: mai')
console.log(male ? male + ' DA SISTEMARE' : 'TUTTO BENE'); process.exit(male ? 1 : 0)
