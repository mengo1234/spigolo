// node prove/corpo-misure.mjs [pezzo di nome] — come si muove il corpo in pista: quanto e in che ordine lavorano testa, busto e bacino; scatti; gomiti. MISURA=1 stampa e non giudica, TRACCIA=1 stampa ogni istante.
import { tu } from './giocatore-nodo.mjs'
import { Vector3 } from 'three'
const { Moto, SCENE } = await import('./corpo-moto.js'), { TIRO } = await import('../src/lancio-pista.js'), R = 57.3, V = (...a) => new Vector3(...a), solo = process.argv[2], righe = []; let male = 0
const TETTO = { a: 290, lancio: 340, gomito: [38, 177] } // m/s²: un lancio è uno scatto vero, il resto no
const verso = (v) => Math.atan2(v.x, -v.z) * R, dif = (a, b) => ((a - b + 540) % 360) - 180
for (const nome of Object.keys(SCENE).filter((n) => !solo || n.includes(solo))) {
  const q = new Moto(tu, nome), S = { a: 0, dove: '', g: [180, 0], n: 0 }, D = { spalle: [], testa: [], chino: [], lato: [], alto: [], spig: [], quota: [] }; let ultimi, vel, via = null, palla = null, scossa = 0
  while (q.t < q.O.dura) {
    q.passo(); const A = tu.atleta, P = tu.punti, b = P.anche, X = {}, su = P.petto.clone().sub(b).normalize(), g = [0, 1].map((i) => A.W[i ? 'R_UpperArm' : 'L_UpperArm'].p), ass = g[1].clone().sub(g[0]).normalize(), te = V(0, 0, -1).applyEuler(tu.testa.rotation)
    for (const i of [0, 1]) { X['mano' + i] = A.braccia[i].polso.clone().sub(b); X['gomito' + i] = A.braccia[i].gomito.clone().sub(b); X['ginocchio' + i] = A.gambe[i].ginocchio.clone().sub(b); if (q.t > 0.5) { const a = g[i].clone().sub(A.braccia[i].gomito).angleTo(A.braccia[i].polso.clone().sub(A.braccia[i].gomito)) * R; S.g = [Math.min(S.g[0], a), Math.max(S.g[1], a)] } }
    X.testa = tu.testa.position.clone().sub(b); if (ultimi) { const v = {}; for (const n in X) { v[n] = X[n].clone().sub(ultimi[n]).multiplyScalar(60); if (vel && q.t > 0.5) { const a = v[n].distanceTo(vel[n]) * 60; if (a > S.a) { S.a = a; S.dove = `${n} ${q.t.toFixed(2)}` } if (a > (q.O.tiro ? TETTO.lancio : TETTO.a)) S.n++ } } if (q.u !== null) { const l = v.mano1.length(); scossa = Math.max(scossa, l); if (via === null && q.u >= TIRO.parte) { via = v.mano1.clone(); palla = X.mano1.clone().add(b).sub(X.testa.clone().add(b)) } } vel = v } ultimi = X
    const spalle = Math.atan2(-ass.z, ass.x) * R // + = verso sinistra
    if (q.t >= q.O.da) { D.spalle.push(spalle); D.testa.push(verso(te)); D.chino.push(Math.acos(su.y) * R); D.lato.push(b.x * 100); D.alto.push(b.y * 100); D.spig.push(q.d.spigolo); D.quota.push((tu.testa.getWorldPosition(V()).y - q.d.z * Math.tan(14 / 57.3)) * 100) }
    if (process.env.TRACCIA && q.t >= q.O.da && Math.round(q.t * 60) % 3 === 0) console.log(nome, q.t.toFixed(2), q.u?.toFixed(2) ?? '-', 'spalle', spalle.toFixed(0), 'testa', verso(te).toFixed(0), 'busto z', (Math.asin(-su.z) * R).toFixed(0), 'x', (Math.asin(su.x) * R).toFixed(0), 'bacino', [b.x, b.y, b.z].map((v) => v.toFixed(2)).join(' '), 'mano D', X.mano1.toArray().map((v) => v.toFixed(2)).join(' '))
  }
  const am = (v) => (Math.max(...v) - Math.min(...v)).toFixed(0)
  /** Ritardo rispetto allo spigolo, in millesimi: + arriva dopo. */
  const rit = (v) => { let m = -1, k0 = 0; const N = (w) => { const u = w.reduce((a, b) => a + b, 0) / w.length; return w.map((x) => x - u) }, a = N(D.spig), b = N(v); for (let k = -30; k <= 30; k++) { let s = 0; for (let i = 30; i < a.length - 30; i++) s += a[i] * b[i + k]; if (Math.abs(s) > m) { m = Math.abs(s); k0 = k } } return Math.round(k0 * 16.7) }, C = nome.endsWith('curve')
  righe.push({ nome, 'spalle°': am(D.spalle), 'testa°': am(D.testa), 'chino°': am(D.chino), 'bacino lato cm': am(D.lato), 'su cm': am(D.alto), ...(C ? { 'rit testa/spalle/bacino ms': [D.testa, D.spalle, D.lato].map(rit).join(' / ') } : {}), ...(q.O.gobbe ? { 'testa su e giù cm (la neve ne fa 30)': am(D.quota) } : {}), 'acc m/s²': `${S.a.toFixed(0)} ${S.dove}`, scatti: S.n, gomito: S.g.map(Math.round).join('–'), ...(via ? { 'mano al rilascio m/s': via.toArray().map((v) => v.toFixed(1)).join(' '), 'max': scossa.toFixed(1), 'dalla testa': palla.toArray().map((v) => v.toFixed(2)).join(' ') } : {}) })
  if (S.n || S.g[0] < TETTO.gomito[0] || S.g[1] > TETTO.gomito[1] || (via && -via.z < 5)) { male++; righe.at(-1).no = 'x' }
}
for (const r of righe) console.log(Object.entries(r).map(([k, v]) => (k === 'nome' ? v.padEnd(20) : `${k} ${v}`)).join(' · '))
console.log(male ? `${male} scene fuori misura` : 'corpo: tutto bene'); if (male && !process.env.MISURA) process.exit(1)
