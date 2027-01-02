// Il cambio dell'arma, anche ripensandoci a metà: le armi che si vedono non saltano e non spariscono in mano, la mano nemmeno. node prove/cambio-arma.mjs
// Rossa finché armi.js non è corretto (chiesto alla regia il 2 gennaio): a fine cambio arma e mano saltano di 64-96 cm in un fotogramma.
import { Vector3 } from 'three'
process.env.SOLO ??= '1'; const { mondo } = await import('./arma-corpo.mjs'), { tu } = await import('./giocatore-nodo.mjs')
const dt = 1 / 60; let male = 0; const ok = (si, n, q = '') => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', n, q ? '· ' + q : '') }
for (const [da, a_] of [['pistola', 'caccia'], ['caccia', 'pompa'], ['doppietta', 'pistola']]) for (const modo of ['piedi', 'sci', 'tavola']) {
  const M = await mondo(da, modo), a = M.a; a.dai(a_); await a.gruppo.userData.pronto; const [A, B] = a.zaino, nome = `${modo}, ${da} → ${a_}`; a.equipaggia(A); M.giro(300)
  const guarda = (n, fa) => { const era = new Map(), w = new Vector3(); let mano = null, arma = 0, via = 0, salto = 0, quando = ''; M.giro(n, (k) => { fa?.(k); tu.gruppo.updateMatrixWorld(true)
    for (const id in a.modelli) { const g = a.modelli[id]; let si = g.parent === tu.gruppo && g.visible && g.scale.x > .3; const p = si ? g.position.clone() : null, q = era.get(id); if (q && p) { const d = q.distanceTo(p); if (d > arma) { arma = d; quando = id + ' ' + (k * dt).toFixed(2) } } if (!!q !== !!p) { const c = (p ?? q), b = tu.atleta.braccia[1].polso, l = c.distanceTo(w.set(...b)); const fuori = c.z < .12; if (l < .3 && fuori) via++ } p ? era.set(id, p) : era.delete(id) }
    const b = new Vector3(...tu.atleta.braccia[1].polso); if (mano) salto = Math.max(salto, b.distanceTo(mano)); mano = b }); return { arma: arma * 100, quando, via, mano: salto * 100 } }
  const di = (r) => `arma ${r.arma.toFixed(0)} cm (${r.quando}), mano ${r.mano.toFixed(0)} cm, sparita in mano ${r.via}`
  const r = guarda(130, (k) => { if (k === 2) a.equipaggia(B) }); ok(r.arma < 16 && r.mano < 16, nome, di(r)); M.giro(120)
  for (const t of [.12, .35, .6, .9]) { const r = guarda(200, (k) => { if (k === 2) a.equipaggia(A); if (k === 2 + Math.round(t / dt)) a.equipaggia(B) }); ok(r.arma < 16 && r.mano < 16, `${nome}, ci si ripensa dopo ${t} s`, di(r)); M.giro(100) }
}
console.log(male ? male + ' da sistemare' : 'tutto giusto'); process.exit(male ? 1 : 0)
