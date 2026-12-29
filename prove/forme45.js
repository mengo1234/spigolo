// Le forme 3D sulla scheda: chi le usa, quali restano e quali non può più buttare nessuno. Tornando negli stessi posti il conto deve tornare: quello che resta in più è perso.
// Si guarda dal disegno: la prima volta che una forma passa si segna di chi è; quando il gioco la butta si toglie.
let R = null, S = null; const vive = new Map(); let n = 0, buttate = 0
const strada = (o, scena) => { const L = []; for (let q = o; q && q !== scena && L.length < 5; q = q.parent) { const u = Object.keys(q.userData).slice(0, 3).join('+'); L.unshift((q.name || q.type) + (u ? `{${u}}` : '')) } return L.join('/') }
globalThis.__formeAvvia = () => {
  S = globalThis.__s.scena; R = S.r; const visti = new WeakSet(), disegna = R.renderBufferDirect
  R.renderBufferDirect = function (c, sc, g, m, o, gr) { if (!visti.has(g)) { visti.add(g); const id = ++n; vive.set(id, { g: new WeakRef(g), o: new WeakRef(o), k: `${strada(o, S.scenaAp)} · ${m.name || m.type}`, t: Math.round(performance.now() / 1000) }); g.addEventListener('dispose', () => { if (vive.delete(id)) buttate++; visti.delete(g) }) } return disgiunto(disegna, this, c, sc, g, m, o, gr) }
}
const disgiunto = (f, a, ...b) => f.apply(a, b)
/** da: conta anche a parte quelle nate da quel secondo in poi. */
globalThis.__formeConta = () => {
  const P = new Map(); let perse = 0, fuori = 0
  for (const { g, o, k } of vive.values()) { const G = g.deref(), O = o.deref(); let su = O; while (su?.parent) su = su.parent; const come = !G ? 'persa' : su !== S.scenaAp || O.geometry !== G ? 'fuori scena' : 'in scena'; if (come === 'persa') perse++; else if (come === 'fuori scena') fuori++; const q = P.get(k) ?? { in: 0, fuori: 0, perse: 0 }; q[come === 'persa' ? 'perse' : come === 'fuori scena' ? 'fuori' : 'in']++; P.set(k, q) }
  const I = R.info.memory; return { geometrie: I.geometries, immagini: I.textures, programmi: R.info.programs.length, js: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1048576), seguite: vive.size, buttate, perse, fuori, per: Object.fromEntries(P) }
}
