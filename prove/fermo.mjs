// node prove/fermo.mjs [parte …] · il fermo senza schermo: decisioni, parole, memoria, scena e contatti.
import assert from 'node:assert/strict'
import { Group, Mesh, BufferGeometry, Vector3 } from 'three'
import { AGENTI, Caso, coppia, daFatto, ESITI, memoriaNuova, passaTempo, REATI, RISPOSTE } from '../src/fermo.js'
import { Colloquio, TESTI } from '../src/fermo-dialoghi.js'
import { Dialogo } from '../src/dialogo.js'
const semina = (s) => () => (s = s * 16807 % 2147483647) / 2147483647
const PARTI = {
  tabella() {
    const N = 120, R = semina(77), T = {}
    for (const tipo of Object.keys(REATI)) for (const che of RISPOSTE.filter((q) => q !== 'scappa')) { const n = {}; for (let i = 0; i < N; i++) { const k = new Caso({ reati: [{ tipo, visto: 2 }], agente: AGENTI[i % 5], caso: R }); k.rispondi(che); const e = k.esito().tipo; n[e] = (n[e] ?? 0) + 1 } T[`${tipo}/${che}`] = n
      if (REATI[tipo].grave || che === 'reagisce') assert.equal(n.arresto, N, `${tipo}/${che}: grave deve restare grave`); else assert.ok((n.arresto ?? 0) <= N * 0.05, `${tipo}/${che}: troppi arresti`) }
    for (const r of ['pericoloso', 'erbaPoca', 'attrezzi', 'rissa', 'erbaTanta', 'auto', 'sparo']) console.log(r.padEnd(11), ['collabora', 'battuta', 'mente', 'tace'].map((c) => `${c}: ${Object.entries(T[`${r}/${c}`]).map(([a, b]) => `${a} ${Math.round(b / N * 100)}%`).join(' ')}`).join(' | '))
    // rispondere bene conviene sempre; i precedenti pesano
    const media = (tipo, che, M) => { let s = 0; for (let i = 0; i < 300; i++) { const k = new Caso({ reati: [{ tipo, visto: 2 }], agente: AGENTI[i % 5], caso: R, memoria: memoriaNuova(M) }); k.rispondi(che); s += k.esito().livello } return s / 300 }
    for (const t of ['pericoloso', 'urto', 'attrezzi', 'rissa', 'erbaPoca', 'erbaTanta']) { assert.ok(media(t, 'collabora') < media(t, 'mente'), t); assert.ok(media(t, 'collabora') < media(t, 'collabora', { precedenti: 5 }), t) }
    assert.equal(new Caso({ reati: [{ tipo: 'auto', visto: 0 }], caso: R }).esito().tipo, 'valle', 'un sospetto grave non è un arresto')
    const visti = new Set(Object.values(T).flatMap((n) => Object.keys(n))); assert.deepEqual([...visti].sort(), [...ESITI].sort(), 'tutti gli esiti capitano')
    assert.equal(daFatto({ tipo: 'furto' }), 'attrezzi'); assert.equal(daFatto({ tipo: 'furto' }, { mezzo: true }), 'auto'); assert.equal(daFatto({ tipo: 'investito', gravita: 1 }), 'urto'); assert.equal(daFatto({ tipo: 'investito', gravita: 3 }), 'ferito')
  },
  bugia() {
    const fa = (visto, erba) => { const k = new Caso({ reati: [{ tipo: 'erbaPoca', visto }], addosso: { erba }, caso: semina(5) }); return [k, k.rispondi('mente').come] }
    let [k, c] = fa(0, 0); assert.equal(c, 'regge'); k.cerca(); assert.equal(k.bugia, 'regge'); assert.ok(k.esito().livello <= 1);
    [k, c] = fa(2, 0); assert.equal(c, 'smascherata'); [k, c] = fa(1, 0); assert.equal(c, 'smascherata');
    [k, c] = fa(0, 2); assert.equal(c, 'odore'); assert.deepEqual(k.cerca(), ['erba']); assert.equal(k.bugia, 'smascherata'); assert.ok(k.esito().sequestra.includes('erba')); assert.ok(k.esito().livello >= 1)
    k = new Caso({ reati: [{ tipo: 'attrezzi', visto: 0 }], addosso: { roba: 1 } }); assert.equal(k.rispondi('rifiuta').come, 'rispettano'); k = new Caso({ reati: [{ tipo: 'erbaPoca', visto: 2 }], addosso: { erba: 2 } }); assert.equal(k.rispondi('rifiuta').come, 'cercano')
  },
  /** I fatti come li passa il tema sballo: { reati: [{ tipo, visto }], visto, visti: { comprare, fumare }, buttata, addosso: null } e i grammi da «fonti». */
  async sballo() {
    const R = semina(4242), fa = (visto, visti, buttata, erba, che, s) => { const k = new Caso({ reati: [{ tipo: 'erbaPoca', visto }], visti, buttata, addosso: { erba }, agente: AGENTI[s % 5], caso: R }); return [k, k.rispondi(che).come] }, F = { comprare: false, fumare: true }, N = { comprare: false, fumare: false }
    const media = (...q) => { let t = 0; for (let s = 1; s <= 200; s++) { const [k] = fa(...q, s); if (k.motivo) k.cerca(); t += k.esito().livello } return t / 200 }
    for (let s = 1; s <= 40; s++) { let [k, c] = fa(0, N, true, 0, 'mente', s); assert.equal(c, 'regge'); assert.ok(k.sparita); k.cerca(); assert.equal(k.bugia, 'regge'); assert.ok(k.esito().livello <= 1 && !k.esito().sequestra.length); [k, c] = fa(2, F, true, 0, 'mente', s); assert.equal(c, 'smascherata'); assert.ok(k.esito().livello >= 2); [k, c] = fa(0, N, true, 1, 'mente', s); assert.equal(c, 'odore'); k.cerca(); assert.equal(k.bugia, 'smascherata', 'ne avevi ancora'); assert.ok(k.esito().tipo !== 'arresto') }
    const L = { nonVista: media(0, N, true, 0, 'tace'), sottoGliOcchi: media(2, F, true, 0, 'tace'), vistaETenuta: media(2, F, false, 0, 'tace'), compraEFuma: media(2, { comprare: true, fumare: true }, false, 0, 'tace') }; console.log(JSON.stringify(L)); assert.ok(L.nonVista < L.vistaETenuta && L.vistaETenuta < L.sottoGliOcchi && L.compraEFuma > L.vistaETenuta)
    let g = 2; const k = new Caso({ reati: [{ tipo: 'erbaPoca', visto: 0 }], addosso: { erba: 2 }, rilegge: () => ({ erba: g }), caso: semina(3) }); g = 0; k.rispondi('mente'); assert.ok(k.buttata && k.erba.visto === 2 && k.bugia === 'smascherata', 'buttata mentre si parla: l’hanno vista')
    const B = await banco(), base = { hz: 30, scegli: 1, grammi: 2, addosso: null, reati: [{ tipo: 'erbaPoca', visto: 2 }], visto: 2 }; for (const s of [1, 2, 3]) { let r = B.gira({ ...base, seme: s, visti: F, buttata: false }); assert.equal(r.sequestri.join(), 'erba', 'il segnale parte una volta sola'); assert.equal(r.grammi, 0); r = B.gira({ ...base, seme: s, visti: N, buttata: true, visto: 0, reati: [{ tipo: 'erbaPoca', visto: 0 }], grammi: 0 }); assert.equal(r.sequestri.length, 0) }
    const r = B.gira({ ...base, seme: 5, reati: [{ tipo: 'erbaPoca', visto: 2 }, { tipo: 'auto', visto: 2 }], scegli: 0 }); assert.equal(r.fine, 'arresto'); assert.equal(r.sequestri.join(), 'erba', 'anche in arresto')
  },
  memoria() {
    const M = memoriaNuova(null), R = semina(9); let k = new Caso({ reati: [{ tipo: 'erbaPoca', visto: 2 }], agente: AGENTI[1], memoria: M, caso: R }); k.rispondi('mente'); k.esito(); k.ricorda(); k.ricorda(); assert.equal(M.fermi, 1); assert.equal(M.agenti['fermo-pichler'].bugie, 1)
    const S = memoriaNuova(JSON.parse(JSON.stringify(M))); assert.deepEqual(S, M, 'si salva e si rilegge uguale'); k = new Caso({ reati: [{ tipo: 'urto', visto: 0 }], agente: AGENTI[1], memoria: S, caso: R }); assert.ok(k.ricordaBugia && k.conosce); assert.equal(k.rispondi('mente').come, 'dubbio')
    for (const b of [null, 7, 'x', [], { precedenti: 'a', occhio: NaN, agenti: { 'fermo-sanna': 3, altro: {} }, dette: [1, 'ciao'] }, { skipass: Infinity, precedenti: 1e9 }]) { const m = memoriaNuova(b); for (const q of ['precedenti', 'occhio', 'skipass']) assert.ok(Number.isFinite(m[q]) && m[q] <= 600) }
    S.precedenti = 2; S.skipass = 30; for (let i = 0; i < 1000; i++) passaTempo(S, 1); assert.equal(S.precedenti, 1); assert.equal(S.skipass, 0)
    for (let i = 0; i < 200; i++) { const [a, b] = coppia(S, R); assert.notEqual(a.carattere, b.carattere) }
  },
  /** Ogni conversazione possibile finisce, e non dice mai cose vuote o sgrammaticate per chi gioca. */
  parole() {
    const R = semina(31), storie = new Set(), durate = []; let scelte = 0
    for (let i = 0; i < 4000; i++) {
      const tipi = Object.keys(REATI), M = memoriaNuova({ precedenti: i % 5 }), [a, b] = coppia(M, R), k = new Caso({ reati: [{ tipo: tipi[i % tipi.length], visto: i % 3 }], addosso: { erba: i % 7 === 0 ? 3 : 0, roba: i % 11 === 0 ? 1 : 0, arma: i % 13 === 0 }, agente: a, memoria: M, caso: R, resa: i % 9 === 0 })
      let fine = null, zaini = 0; const C = new Colloquio(k, { seconda: i % 4 ? b : null, resa: k.delta < 0, fa: (n) => { if (n === 'zaino') zaini++; if (n === 'fuga' || n === 'esito') { fine = n; D.chiudi(n) } } }), dette = [], io = { chi: a, dice: (t) => dette.push(t), fai() {}, senti() {} }, D = new Dialogo(C.copione, { persone: { a: io, b: { ...io, chi: b } }, x: C.x, tu: {} })
      let t = 0; while (!D.finito && t < 200) { if (D.scelta && D.scelta.t > 1 && R() < 0.8) { scelte++; assert.ok(D.scelta.dura >= 6 && D.scelta.dura <= 9 && D.scelta.opzioni.length <= 3); const o = D.scelta.opzioni; D.comando(o[R() * o.length | 0].che) } D.passo(0.1); t += 0.1 }
      assert.ok(fine, 'finisce sempre'); assert.ok(!D.perso, D.perso); assert.ok(zaini <= 1); assert.ok(t < 110, `troppo lunga: ${t}`); durate.push(t); for (const f of dette) assert.ok(f && !/undefined|null/.test(f)); storie.add(dette.join('|'))
    }
    for (const q of Object.values(TESTI)) for (const f of Object.values(q).flat()) assert.ok(f.length < 74, f); durate.sort((a, b) => a - b); console.log(`4000 conversazioni, ${storie.size} diverse, ${scelte} scelte; durata mediana ${durate[2000].toFixed(0)} s, massima ${durate.at(-1).toFixed(0)} s`); assert.ok(storie.size > 3000)
  },
  /** Mai due volte la stessa frase, mai parole rassicuranti prima di un arresto, e in fretta. */
  async copione() {
    const { recita } = await import('./fermo-copione.mjs'), D = {}
    for (const tipo of Object.keys(REATI)) for (let s = 1; s <= 60; s++) { const scelte = [['si', 'no', 'parla'][s % 3], ['si', 'no'][s % 2]], r = recita({ tipo, seme: s, scelte, addosso: /erba/.test(tipo) ? { erba: 2 } : {} }), f = r.righe.map((q) => q[1]).filter((q) => q[0] !== '[' && !q.startsWith('TU')).map((q) => q.replace(/^[^:]+: /, ''))
      assert.equal(new Set(f).size, f.length, `${tipo} si ripete: ${f.join(' | ')}`); assert.ok(r.righe.filter((q) => q[1].startsWith('TU')).length <= 2, 'al massimo due domande'); if (r.esito === 'arresto') { assert.ok(!f.some((q) => /tutto a posto|pulito|buona sciata|difficile/i.test(q)), f.join(' | ')); assert.ok(r.t < (REATI[tipo].grave ? 30 : 40), `${tipo}: arresto lungo ${r.t}`) } (D[r.esito] ??= []).push(r.t) }
    console.log(Object.entries(D).map(([k, L]) => `${k} ${L.sort((a, b) => a - b)[L.length >> 1].toFixed(0)} s (max ${L.at(-1).toFixed(0)})`).join(' · '))
  },
  async scena() {
    const B = await banco()
    for (const hz of [30, 60, 120]) for (let s = 1; s <= 12; s++) { const r = B.gira({ hz, seme: s * 91, reati: [{ tipo: 'urto', visto: 2 }], scegli: 1 }); assert.equal(r.fine, 'libero', JSON.stringify(r)); assert.ok(r.contatti.length >= 1, 'il documento passa'); if (process.env.VEDI) { console.log(hz, s, JSON.stringify(r)); continue } for (const c of r.contatti) assert.ok(c.metri < 0.03, `${hz} Hz ${JSON.stringify(c)}`); assert.ok(r.piedi < 0.005, `piedi ${r.piedi}`); assert.ok(r.salto < 0.12, `mano a scatti ${r.salto}`); assert.ok(r.vicino > 0.55, `troppo vicini ${r.vicino}`); if (s < 3) console.log(hz, 'Hz', JSON.stringify(r)) }
    // il corpo vero può tardare: si aspetta quello prima di parlare, così non cambia a scena iniziata; se non arriva proprio, il fermo va avanti e finisce lo stesso
    for (let s = 1; s <= 8; s++) { const r = B.gira({ hz: 30, seme: s * 77, reati: [{ tipo: 'urto', visto: 2 }], scegli: 1, tardi: 5 }); assert.equal(r.contatti.length, 2, 'corpo in ritardo ' + JSON.stringify(r.contatti)); for (const c of r.contatti) assert.ok(c.metri < 0.03, 'corpo in ritardo ' + JSON.stringify(c)) }
    { const r = B.gira({ hz: 30, seme: 77, reati: [{ tipo: 'urto', visto: 2 }], scegli: 1, tardi: 500 }); assert.equal(r.fine, 'libero'); assert.equal(r.contatti.length, 0) }
    { const r = B.gira({ hz: 60, seme: 91, reati: [{ tipo: 'erbaPoca', visto: 2 }], addosso: { erba: 2 }, scegli: 1 }); assert.equal(r.fine, 'libero'); assert.deepEqual(r.sequestri, ['erba']); assert.ok(r.piedi < 0.005 && r.salto < 0.12) }
  },
  async fuga() {
    const B = await banco(); let n = 0
    for (let s = 1; s <= 30; s++) { const r = B.gira({ hz: 60, seme: s * 53, reati: [{ tipo: 'auto', visto: 2 }], scegli: 2 }); if (r.fine === 'fuga') { n++; assert.ok(r.stelle >= 1 && r.stato === 'insegue' && r.arresto === null && r.v > 5, JSON.stringify(r)); assert.ok(r.preso > 1.5, `ripreso subito: ${r.preso}`) } } assert.ok(n > 20, `fughe ${n}`)
  },
  async blocchi() {
    const B = await banco(), fini = {}; const tipi = Object.keys(REATI)
    for (let s = 1; s <= 90; s++) { const r = B.gira({ hz: 30, seme: s * 37, reati: [{ tipo: tipi[s % tipi.length], visto: s % 3 }], addosso: { erba: s % 4 ? 0 : 8, arma: s % 9 === 0 }, scegli: s % 5 === 4 ? -1 : s % 3, soli: s % 6 === 0 }); fini[r.fine] = (fini[r.fine] ?? 0) + 1; assert.ok(['libero', 'fuga', 'arresto', 'valle'].includes(r.fine), JSON.stringify(r)); assert.equal(r.padrone, r.fine === 'arresto' ? 'arresto' : null) }
    console.log('come finiscono', JSON.stringify(fini)); const r = B.gira({ hz: 30, seme: 4, reati: [{ tipo: 'urto', visto: 2 }], scegli: 1, azzera: 5 }); assert.equal(r.fine, 'azzerato'); assert.equal(r.padrone, null)
  },
}
/** Carabinieri finti, con la vera testa dell'inseguimento e le vere mosse. */
async function banco() {
  const { Fermo, QUANTE_MOSSE } = await import('../src/fermo-scena.js'), { Caccia } = await import('../src/inseguimento.js'), { Vivo } = await import('../src/vivo.js'), { SERVIZIO } = await import('../src/figure-azione.js'), INDICE = (await import('../src/persone-corpo.js')).INDICE; if (!('L_Hand' in INDICE)) ['L_Hand', 'R_Hand', 'L_Finger2', 'R_Finger2'].forEach((k, i) => (INDICE[k] = 900 + i)); let mosse = null
  const gira = ({ hz, seme, reati, addosso = {}, scegli, soli = false, azzera = 0, grammi = 0, tardi = 0, ...altri }) => {
    const caso = semina(seme); Math.random = caso; const dt = 1 / hz, filo = new Vivo(), T = { altezza: (x, z) => 0.12 * x - 0.05 * z, urto: () => null, coperto: () => 0 }, caccia = new Caccia(T, caso), d = { x: 5, z: -3, v: 4, rotta: caso() * 6.28, spigolo: 0 }, io = { monete: 40 }, scenaG = new Group(), S = { d, giro: {}, R: { extra: {} } }
    const corpo = { gruppo: new Group(), punti: null, zaino: { apri() {}, chiudi() {}, mano: new Group() } }; corpo.gruppo.add(corpo.zaino.mano); corpo.zaino.mano.position.set(0, 1.25, 0.24)
    const figura = (u) => { const n = { i: u.n, g: new Group(), corpo: new Group(), maglie: [new Mesh(new BufferGeometry())], w: new Float32Array(SERVIZIO), arma: new Group(), x: u.x, z: u.z }; n.maglie[0].morphTargetInfluences = Array(SERVIZIO).fill(0); n.g.add(n.corpo); const o = (n.ossuto = { g: new Group(), mix: 1, mosse: null, X: new Float32Array(76), P: {} }); n.corpo.add(o.g); o.P.punto = (v, k) => { const i = k === INDICE.R_Hand || k === INDICE.R_Finger2 ? 1 : 0, X = o.X, a = new Vector3().fromArray(X, 9 + i * 3), b = new Vector3().fromArray(X, 15 + i * 3); v.copy(a); if (k === INDICE.L_Finger2 || k === INDICE.R_Finger2) v.add(a.clone().sub(b).setLength(0.09)) }; if (tardi) { n.dopo = o; n.ossuto = null } return (u.f = n) }
    const C = { az: { io, vale: true, salva() {}, posaArmi() {}, scena: { c: { position: new Vector3() } }, riquadro: { stelle() {} } }, M: { scena: scenaG, impianti: [] }, T, caccia, pronti: true, abbandonate: [], arresto: null, stelle: 0, buio: 0, figura, comincia() {}, scena() { this.vecchia = true }, vesti() {}, regia() {}, veste() {}, passo() {}, salita() {}, fermo() { this.inGara = true }, azzera() { this.arresto = null; filo.lascia('arresto') }, vesteTutti(dt, d) { for (const u of caccia.unita) if (!u.f) figura(u); for (const u of caccia.unita) this.veste(u, dt, d) }, come: (d) => d, valle: () => [50, 50, 0], congeda() { caccia.azzera() }, suona() {},
      gente: { posa(n, x, z, yaw) { n.g.position.set(x, T.altezza(x, z), z); n.g.rotation.y = yaw; n.g.updateMatrixWorld(true) }, pesi() {} }, veri: { ...(tardi && { chiedi() {} }), veste(n, chi, w) { const o = n.ossuto; if (!o) return; const M = o.mosse ?? chi.mosse; o.mosse ??= M; let s = 1; for (let i = 1; i < w.length; i++) s -= w[i]; for (let j = 0; j < 76; j++) { let v = M[0][j] * s; for (let i = 1; i < w.length; i++) if (w[i]) v += M[i][j] * w[i]; o.X[j] = v } } } }
    const F = new Fermo(C, { filo }); C.fermo(); assert.ok(C.inGara && C.fermo.fonti === F.fonti && typeof C.fermo.ferma === 'function' && C.fermo.q === null, 'fermo() delle gare e l’ingresso convivono'); if (mosse) F.tutte = mosse; else mosse = F.mosse(); assert.equal(mosse.length, QUANTE_MOSSE); F.agenti()
    const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta); for (let i = 0; i < (soli ? 1 : 2); i++) caccia.unita.push({ tipo: 'sci', x: d.x - fx * (9 + 4 * i) + i, z: d.z - fz * (9 + 4 * i) - i, v: 6, yaw: Math.atan2(fx, fz), t: 0, n: i + 1, attesa: 1, fiato: 30, curva: 0, fase: 0, indole: 1 })
    let sposta = false, avvisi = 0; const A = { avviso() { avvisi++ }, moneta: (m) => (io.monete += m), corpo: () => corpo, sposta: () => (sposta = true) }; C.S = S; C.A = A; const sequestri = []; F.fonti.push(() => ({ erba: grammi })); filo.su('sequestro', (e) => { sequestri.push(e.cosa); if (e.cosa === 'erba') grammi = 0 }); assert.equal(F.ferma({ reati, addosso, ...altri }), 'subito')
    const r = { fine: '', t: 0, piedi: 0, salto: 0, vicino: 9 }, prima = new Map(), Q = F.q; let detto = 0
    for (let i = 0; i < 160 * hz; i++) {
      r.t = i * dt; if (tardi && r.t > tardi) for (const u of caccia.unita) if (u.f) u.f.ossuto ??= u.f.dopo; const p = { braccia: null }; C.scena(S, dt, A); if (F.q) C.vesti(p); if (p.braccia) { const q = (k) => p.braccia[k], G = [], H = []; for (const [k, l] of [['S', -1], ['D', 1]]) { const a = new Vector3(...q('sopra' + k)).normalize(), b = new Vector3(...q('sotto' + k)).normalize(), g = new Vector3(l * 0.2, 1.38, 0).add(new Vector3(a.x, a.y, -a.z).multiplyScalar(0.285)); G.push(g); H.push(g.clone().add(new Vector3(b.x, b.y, -b.z).multiplyScalar(0.25))) } corpo.punti = { gomiti: G, manine: H } } corpo.gruppo.position.set(d.x, T.altezza(d.x, d.z), d.z); corpo.gruppo.rotation.y = -d.rotta; corpo.gruppo.updateMatrixWorld(true)
      for (const u of [Q.a, Q.b]) if (u?.f?.ossuto && F.q) { const o = u.f.ossuto, h = new Vector3().fromArray(o.X, 12), e = prima.get(u); if (Q.fase === 'parla' && e) { r.salto = Math.max(r.salto, h.distanceTo(e.h) * Math.min(1, hz / 30)); if (u.v === 0 && e.v === 0) r.piedi = Math.max(r.piedi, Math.hypot(u.x - e.x, u.z - e.z)); r.vicino = Math.min(r.vicino, Math.hypot(u.x - d.x, u.z - d.z)) } prima.set(u, { h, x: u.x, z: u.z, v: u.v }) }
      const D = Q.D; if (D?.scelta && scegli >= 0 && D.scelta.t > 0.6 && F.q) { const o = D.scelta.opzioni; D.comando(o[Math.min(o.length - 1, scegli)].che); detto++ }
      if (azzera && r.t > azzera) { C.azzera(); r.fine = 'azzerato'; break }
      if (!F.q) { r.fine = C.arresto ? 'arresto' : Q.deciso === 'fuga' ? 'fuga' : sposta ? 'valle' : 'libero'; break }
    }
    Object.assign(r, { esito: F.ultimo?.tipo, contatti: F.contatti ?? [], stelle: caccia.stelle, stato: caccia.stato, arresto: C.arresto ? 'si' : null, padrone: filo.padrone, v: d.v, scelte: detto, avvisi, sequestri, grammi })
    if (r.fine === 'fuga') { r.preso = 0; const v = 8; for (let t = 0; t < 6 && caccia.presa < 1 && caccia.stato !== 'arresto'; t += dt) { d.v = Math.min(v + t, d.v + 3 * dt); d.x += Math.sin(d.rotta) * d.v * dt; d.z -= Math.cos(d.rotta) * d.v * dt; caccia.passo(dt, d); r.preso = t } }
    if (r.fine === 'libero') { for (let t = 0; t < 14; t += dt) { caccia.passo(dt, d); for (const u of caccia.unita) C.veste(u, dt, d) } r.via = +Math.min(99, ...caccia.unita.map((u) => Math.hypot(u.x - d.x, u.z - d.z))).toFixed(1); assert.ok(r.via > 6, `restano lì: ${r.via}`); assert.ok(!caccia.unita.some((u) => u.gesti), 'le mosse in più si sciolgono') }
    for (const k of ['t', 'piedi', 'salto', 'vicino', 'v']) r[k] = +r[k].toFixed(3); return r
  }
  return { gira }
}
const chieste = process.argv.slice(2); for (const [n, f] of Object.entries(PARTI)) if (!chieste.length || chieste.includes(n)) { const t = Date.now(); await f(); console.log(`ok ${n} (${((Date.now() - t) / 1000).toFixed(1)} s)`) }
