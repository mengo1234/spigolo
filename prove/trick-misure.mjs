// node prove/trick-misure.mjs [pezzo di nome] — ogni salto a 60 quadri: scatti degli arti, gomiti, ginocchia, mano sulla lamina, giro. MISURA=1 stampa e non giudica.
// Nel sistema di chi salta (il bacino e il verso del salto tolti), così un giro intero non conta come uno scatto delle mani.
import { tu } from './giocatore-nodo.mjs'
import { Vector3 } from 'three'
const { Volo, SCENE, PRIMA, VOLO, DOPO } = await import('./trick-volo.js'), { taglio } = await import('../src/attrezzi-forme.js')
const V = (...a) => new Vector3(...a), R = 57.2958, solo = process.argv[2], giudica = !process.env.MISURA; let male = 0
const TETTO = { v: 9, a: 290, gomito: [38, 176], ginocchio: [38, 179], mano: 10.5, braccio: 1.02 } // m/s, m/s², gradi, millimetri
const righe = []
/** Millimetri fra il centro del palmo e il bordo dell'attrezzo: la sezione vera di sci e tavola. */
function daLamina(i) {
  const m = tu.guanti[i].mano.getWorldPosition(V()); let meglio = 9
  const una = (o, F) => { const p = o.worldToLocal(m.clone()); for (let z = -F.avanti * 0.98; z <= F.dietro * 0.98; z += 0.01) { const T = taglio(F, z); for (const s of [1, -1]) meglio = Math.min(meglio, Math.hypot(p.x - s * T.w, p.y - T.y - T.sp / 2, p.z - z)) } }
  if (tu.tavola3d?.addosso) una(tu.tavola3d.lama, tu.tavola3d.F); else for (const P of tu.piedi) una(P.userData.sci, tu.attrezzi.F)
  return meglio * 1000
}
for (const nome of Object.keys(SCENE).filter((n) => !solo || n.includes(solo))) {
  const q = new Volo(tu, nome), S = { vMax: 0, aMax: 0, dove: '', g: [180, 0], k: [180, 0], mano: 0, scatti: 0, br: 0 }, P = []; let ultimi = null, vel = null, wMax = 0, presi = 0, minima = 999
  while (q.t < PRIMA + VOLO + DOPO) {
    q.passo(); if (q.t < 0.1 || q.d.caduta) continue
    const A = tu.atleta, inv = tu.gruppo, b = tu.punti.anche, W = (v) => v.clone().sub(b), X = {}
    for (const i of [0, 1]) { X['mano' + i] = W(A.braccia[i].polso); X['gomito' + i] = W(A.braccia[i].gomito); X['ginocchio' + i] = W(A.gambe[i].ginocchio); X['caviglia' + i] = W(A.gambe[i].caviglia)
      const sp = A.W[i ? 'R_UpperArm' : 'L_UpperArm'].p, a = sp.clone().sub(A.braccia[i].gomito).angleTo(A.braccia[i].polso.clone().sub(A.braccia[i].gomito)) * R, n = A.W[i ? 'R_Thigh' : 'L_Thigh']?.p, g = n ? n.clone().sub(A.gambe[i].ginocchio).angleTo(A.gambe[i].caviglia.clone().sub(A.gambe[i].ginocchio)) * R : 90
      S.g = [Math.min(S.g[0], a), Math.max(S.g[1], a)]; S.k = [Math.min(S.k[0], g), Math.max(S.k[1], g)] }
    X.testa = W(tu.testa.position)
    if (ultimi) { const v = {}; for (const n in X) { v[n] = X[n].clone().sub(ultimi[n]).multiplyScalar(60); const l = v[n].length(); if (l > S.vMax) { S.vMax = l; S.doveV = `${n} ${q.aria.toFixed(2)}` } if (vel) { const a = v[n].clone().sub(vel[n]).length() * 60; if (a > S.aMax) { S.aMax = a; S.dove = `${n} ${q.aria.toFixed(2)}` } if (a > TETTO.a) S.scatti++ } } vel = v }
    ultimi = X
    const T = q.d.trick, presa = q.O.prese?.find(([da, fino]) => q.aria > da + 0.45 && q.aria < fino - 0.03 && (q.d.tocca_ ?? q.p?.tocca ?? 0) > 0.42); if (presa && T && (presa[2].presa || presa[2].id === 'grab')) { const d = Math.min(daLamina(0), daLamina(1)); S.mano = Math.max(S.mano, d); minima = Math.min(minima, d); presi++ }
    if (q.d.aria) P.push(T?.w ?? 0)
  }
  const t = { nome, 'v m/s': S.vMax.toFixed(1), dove: S.doveV, 'acc m/s²': Math.round(S.aMax), quando: S.dove, scatti: S.scatti, gomito: S.g.map(Math.round).join('–'), ginocchio: S.k.map(Math.round).join('–'), 'mano mm': presi ? `${minima.toFixed(0)}–${S.mano.toFixed(0)}` : '-', esito: (q.esito ?? '-') + (q.d.caduta ? ' cade' : '') }
  righe.push(t); const err = []
  if (S.aMax > TETTO.a) err.push('scatto'); if (S.g[1] > TETTO.gomito[1] || S.g[0] < TETTO.gomito[0]) err.push('gomito'); if (presi && S.mano > TETTO.mano) err.push('mano'); if (err.length) { male++; t.no = err.join(',') }
}
console.table(righe); console.log(male ? `${male} salti fuori misura` : 'trick: tutto bene'); if (male && giudica) process.exit(1)
