// Il cambio dell'arma, anche ripensandoci a metà: le armi che si vedono non saltano e non spariscono in mano, la mano nemmeno. node prove/cambio-arma.mjs
// Fino al 2 gennaio a fine cambio arma e mano saltavano di 64-96 cm in un fotogramma. La soglia: 18-20 cm a fotogramma, cioè 11-12 metri al secondo (24 di fretta).
import { Vector3 } from 'three'
process.env.SOLO ??= '1'; const { mondo, misura } = await import('./arma-corpo.mjs'), { tu } = await import('./giocatore-nodo.mjs')
const dt = 1 / 60; let male = 0; const ok = (si, n, q = '') => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', n, q ? '· ' + q : '') }
for (const [da, a_] of [['pistola', 'caccia'], ['caccia', 'pompa'], ['doppietta', 'pistola']]) for (const modo of ['piedi', 'sci', 'tavola']) {
  const M = await mondo(da, modo), a = M.a; a.dai(a_); await a.gruppo.userData.pronto; const [A, B] = a.zaino, nome = `${modo}, ${da} → ${a_}`; a.equipaggia(A); M.giro(300)
  const guarda = (n, fa) => { const era = new Map(), w = new Vector3(); let mano = null, qm = '', arma = 0, via = 0, salto = 0, quando = ''; M.giro(n, (k) => { fa?.(k); tu.gruppo.updateMatrixWorld(true)
    for (const id in a.modelli) { const g = a.modelli[id]; let si = g.parent === tu.gruppo && g.visible && g.scale.x > .3; const p = si ? g.position.clone() : null, q = era.get(id); if (q && p) { const d = q.distanceTo(p); if (d > arma) { arma = d; quando = id + ' ' + (k * dt).toFixed(2) } } if (!!q !== !!p) { const c = (p ?? q), b = tu.atleta.braccia[1].polso, l = c.distanceTo(w.set(...b)); const fuori = c.z < .12; if (l < .3 && fuori) via++ } p ? era.set(id, p) : era.delete(id) }
    const b = new Vector3(...tu.atleta.braccia[1].polso); if (mano && b.distanceTo(mano) > salto) { salto = b.distanceTo(mano); qm = `${(k * dt).toFixed(2)}, t ${a.cambio?.t.toFixed(2)}, kg ${a.kg.toFixed(2)}, k ${a.T[1].k.toFixed(2)}` } mano = b }); return { arma: arma * 100, quando, via, mano: salto * 100, qm } }
  const di = (r) => `arma ${r.arma.toFixed(0)} cm (${r.quando}), mano ${r.mano.toFixed(0)} cm (${r.qm}), sparita in mano ${r.via}`
  const r = guarda(130, (k) => { if (k === 2) a.equipaggia(B) }); ok(r.arma < 18 && r.mano < 18, nome, di(r)); M.giro(120)
  for (const t of [.12, .35, .6, .9]) { const r = guarda(200, (k) => { if (k === 2) a.equipaggia(A); if (k === 2 + Math.round(t / dt)) a.equipaggia(B) }); ok(r.arma < 18 && r.mano < 18, `${nome}, ci si ripensa dopo ${t} s`, di(r)); M.giro(100) }
}

// ── gli altri casi: mentre si mira, tre armi di fila, di fretta, senza zaino, caduti a metà, munizioni della stessa arma. Qui contano anche la sinistra e la testa
const altri = async (nome, modo, tre, fai, n = 260, prima = 300, soglia = 20) => {
  const M = await mondo(tre[0], modo), a = M.a; for (const id of tre.slice(1)) { a.dai(id); await a.gruppo.userData.pronto } const Z = [...a.zaino]; a.equipaggia(Z[0]); const X = fai(M, a, Z); X.prima?.(); M.giro(prima)
  const P = [null, null], e = new Map(), T = [0, 0], q = ['', '']; let arma = 0, qa = '', testa = 0, h = null, fine = 0
  M.giro(n, (k) => { X.fa(k); for (const i of [0, 1]) { const b = new Vector3().copy(tu.atleta.braccia[i].polso); if (P[i] && b.distanceTo(P[i]) > T[i]) { T[i] = b.distanceTo(P[i]); q[i] = (k * dt).toFixed(2) } P[i] = b } const H = tu.atleta.W.Head.q.clone(); if (h) testa = Math.max(testa, h.angleTo(H)); h = H
    for (const id in a.modelli) { const g = a.modelli[id], si = g.parent === tu.gruppo && g.visible && g.scale.x > .3, p = si ? g.position.clone() : null, v = e.get(id); if (p && v && p.distanceTo(v) > arma) { arma = p.distanceTo(v); qa = id + ' ' + (k * dt).toFixed(2) } p ? e.set(id, p) : e.delete(id) } if (a.cambio) fine = k * dt })
  X.dopo?.(); ok(arma * 100 < soglia && T[1] * 100 < soglia && T[0] * 100 < soglia && testa < .2, `${modo}, ${nome}`, `arma ${(arma * 100).toFixed(0)} cm (${qa}), destra ${(T[1] * 100).toFixed(0)} (${q[1]}), sinistra ${(T[0] * 100).toFixed(0)} (${q[0]}), testa ${(testa * 57.3).toFixed(0)}°, dura ${fine.toFixed(2)} s`); return fine
}
for (const modo of ['piedi', 'sci', 'tavola']) {
  await altri('tre armi di fila', modo, ['pistola', 'caccia', 'pompa'], (M, a, Z) => ({ fa: (k) => { if (k === 2) a.equipaggia(Z[1]); if (k === 14) a.equipaggia(Z[2]); if (k === 50) a.equipaggia(Z[0]) } }))
  await altri('si cambia mentre si mira', modo, ['caccia', 'pompa'], (M, a, Z) => ({ prima: () => a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }), fa: (k) => { if (k === 1 && !(a.kk > .95)) ok(false, modo + ', non stava mirando: la prova non vale'); if (k === 2) a.equipaggia(Z[1]) }, dopo: () => { a.comando({ che: 'mira', giu: false }) } }))
  { const calma = [], fretta = []; for (let i = 0; i < 3; i++) { calma.push(await altri('con calma', modo, ['caccia', 'pistola'], (M, a, Z) => ({ fa: (k) => { if (k === 2) a.equipaggia(Z[1]) } }))); fretta.push(await altri('di fretta', modo, ['caccia', 'pistola'], (M, a, Z) => ({ prima: () => { M.S.R = { extra: { inGiro: { svelto: () => true } } } }, fa: (k) => { if (k === 2) a.equipaggia(Z[1]) } }), 260, 300, 24)) } ok(Math.max(...fretta) < Math.min(...calma) * .85 && new Set(calma).size > 1, modo + ', di fretta si fa prima e mai due volte uguale', `${calma.map((x) => x.toFixed(2)).join(' ')} → ${fretta.map((x) => x.toFixed(2)).join(' ')} s`) }
  await altri('senza zaino', modo, ['pistola', 'pompa'], (M, a, Z) => { const v = tu.zaino.visible; tu.zaino.visible = false; return { fa: (k) => { if (k === 2) a.equipaggia(Z[1]) }, dopo: () => { tu.zaino.visible = v } } })
  await altri('mani bloccate a metà', modo, ['caccia', 'pompa'], (M, a, Z) => ({ fa: (k) => { if (k === 2) a.equipaggia(Z[1]); if (k === 34) a.bloccate = true }, dopo: () => { a.bloccate = false } }))
  await altri('munizioni della stessa arma', modo, ['caccia'], (M, a, Z) => ({ fa: (k) => { if (k === 2) a.dai('caccia') } }))
}
// ── il corpo: mentre torna sulla schiena l'arma non passa nel petto, nel casco o nello zaino (fino al 2 gennaio 41-67 mm nel petto, e in tavola la canna davanti al viso)
for (const modo of ['piedi', 'sci', 'tavola']) for (const [x, y] of [['caccia', 'pompa'], ['doppietta', 'pistola'], ['pistola', 'cecchino']]) {
  const M = await mondo(x, modo), a = M.a; a.dai(y); await a.gruppo.userData.pronto; const [A, B] = a.zaino, W = { petto: 0, casco: 0, zaino: 0 }; let n = 0; a.equipaggia(A); M.giro(300)
  M.giro(160, (k) => { if (k === 2) a.equipaggia(B); if (k > 2 && k % 2 === 0 && a.cambio?.fuori) { const R = misura(a); n++; for (const q in W) W[q] = Math.max(W[q], R[q]?.mm ?? 0) } }); ok(n > 15 && W.petto < 20 && W.casco < 16 && W.zaino < 22, `${modo}, ${x} → ${y}: torna sulla schiena senza passare nel corpo`, Object.entries(W).map(([q, v]) => `${q} ${v.toFixed(0)} mm`).join(', '))
}
console.log(male ? male + ' da sistemare' : 'tutto giusto'); process.exit(male ? 1 : 0)
