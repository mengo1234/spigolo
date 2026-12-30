// node prove/krampus-mani.mjs — pugni e palle di neve di chi gioca verso i Krampus: la porta 'krampus:colpisci' fa finta di essere il villaggio.
const { Pugni } = await import('../src/pugni.js'), { Granate } = await import('../src/granate.js'), { MOSSE } = await import('../src/colpi.js'), { vivo } = await import('../src/vivo.js'), { protetto } = await import('../src/armi.js')
let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }, niente = () => {}, PICCOLI = [{ bimbo: true }, { bambino: true }, { ruolo: 'allievo' }, { ruolo: 'maestro' }]
let presi = [], risposta = 'preso'; const orecchio = (e) => { presi.push(e); e.esito = risposta }; let via = vivo.su('krampus:colpisci', orecchio)
/** Chi gioca in 0,0 guarda verso -z; k: il Krampus; gente: { chi, x, z }. */
function banco({ k, gente = [], festa = [], porta = true }) {
  const suoni = [], M = { altezza: () => 0, urto: () => null, persone: { vicine: (x, z, r) => festa.filter((q) => Math.hypot(q.x - x, q.z - z) < r) } }; if (porta) M.krampusVicino = (x, z, r) => (k && Math.hypot(k.x - x, k.z - z) < r ? { ...k } : null)
  const L = gente.map((g) => ({ tipo: 'gente', o: g.chi, y: 0, alto: 1.7, r: 0.4, vietato: protetto(g.chi), x: g.x, z: g.z })), az = { armi: { bersagli: () => L }, carabinieri: { lista: [] }, travolto: niente }
  const P = Object.assign(Object.create(Pugni.prototype), { P: { d: { x: 0, z: 0, y: 0, rotta: 0, v: 0 }, M, yaw: 0, vx: 0, vz: 0, ora: { quota: 0 } }, lotta: { vivi: [], prendi: () => null, suoni: (c) => suoni.push(c), trema: () => suoni.push('trema'), scossa: () => suoni.push('scossa') }, serie: { prossimo: () => ({ ...P.che }) }, S: {}, az, L: [], t: 0, presi: new WeakMap() })
  P.tira = (che = 'diretto', mano = 1) => { presi = []; suoni.length = 0; P.che = { che, mano, dove: MOSSE[che].dove, M: MOSSE[che], piccolo: 1, alto: 0 }; P.colpo(); P.u = P.C.M.arriva; P.arriva(); return presi }; P.sentiti = suoni; return P
}
const K = { id: 'burga', x: 0, y: 0, z: -1.2, alto: 1.85 }, numeri = (o) => Object.values(o).every((v) => (typeof v === 'object' && v ? numeri(v) : typeof v !== 'number' || Number.isFinite(v)))
for (const che of ['jab', 'diretto', 'gancio', 'corpo', 'spinta', 'calcio']) { const B = banco({ k: K }), [e] = B.tira(che, che === 'spinta' ? 2 : 1), T = B.bersaglio(); ok(e?.id === 'burga' && e.danno === 13 && e.arma === 'mani' && e.botta.che === che && numeri(e) && T.every(Number.isFinite) && B.chi.tipo === 'krampus' && ['trema', 'scossa'].every((s) => B.sentiti.includes(s)) && B.sentiti.length > 2, `${che}: arriva al Krampus, con suono, camera e vibrazione`, e?.botta.dove) }
{ const [e] = banco({ k: K, porta: false }).tira(); ok(e && e.id == null && Math.hypot(e.x - K.x, e.z - K.z) < e.r, 'senza krampusVicino vale il punto delle nocche') }
risposta = 'para'; { const B = banco({ k: K }); B.tira(); ok(B.sentiti.includes('muro') && !B.sentiti.includes('stoffa'), 'parato con lo slittino: suona di legno') }
risposta = false; { const B = banco({ k: K }); B.tira(); ok(!B.sentiti.length && !B.ultimo, 'se la porta dice di no: né suono né camera') }
via(); { const B = banco({ k: null }); B.tira(); ok(!B.sentiti.length && !B.ultimo, 'nessun villaggio nel mondo: tutto come prima') } risposta = 'preso'; via = vivo.su('krampus:colpisci', orecchio)
{ const B = banco({ k: { ...K, z: -1.3 }, festa: [{ x: 0, z: -0.8, y: 0, alto: 1.7 }] }); B.tira(); ok(!presi.length, 'un’altra persona più vicina: il pugno è suo') }
for (const chi of PICCOLI) for (const [x, z] of [[0, -0.8], [0.6, -1.5], [-0.9, -1.2], [0, -2.2]]) for (const come of ['gente', 'festa']) { const B = banco({ k: K, gente: come === 'gente' ? [{ chi, x, z }] : [], festa: come === 'festa' ? [{ ...chi, x, z, y: 0, alto: 1.2 }] : [] }), n = B.tira().length; if (n || B.sentiti.length) ok(false, `protetto ${JSON.stringify(chi)} in ${x},${z} (${come}): il pugno parte lo stesso`) }
ok(true, 'bambini, allievi e maestri davanti, dietro o accanto al Krampus: provati 32 posti')
/** La palla vola davvero, dal vero Granate.nevica. */
function palla(gente = [], y = 1.5) {
  presi = []; const G = Object.create(Granate.prototype); Object.assign(G, { M: { krampusVicino: (x, z, r) => (Math.hypot(x, z + 6) < r ? { ...K, z: -6 } : null), urto: () => null, persone: {} }, alt: () => 0, pronto: true, corpoVero: true, palle: [], sbuffo: niente, suoni: { colpito: niente }, o: { position: { set: niente }, rotation: { set: niente }, scale: { setScalar: niente }, updateMatrix: niente }, nevi: { setMatrixAt: niente, instanceMatrix: {} } })
  G.palla({ x: 0, y, z: 0, vx: 0, vy: 2, vz: -17 }); const A = { armi: { bersagli: () => gente.map((g) => ({ tipo: 'gente', o: g.chi, y: 0, alto: 1.2, r: 0.4, vietato: protetto(g.chi), x: g.x, z: g.z })) }, carabinieri: { lista: [] } }; for (let k = 0; k < 90; k++) G.nevica({ d: { x: 0, z: 0 } }, 1 / 60, {}, A); return [presi, G.palle.length]
}
{ const [p, n] = palla(); ok(p.length === 1 && p[0].id === 'burga' && p[0].danno === 6 && p[0].arma === 'palla' && numeri(p[0]) && !n, 'la palla di neve lo prende una volta sola e si rompe', p[0]?.botta.dove) }
{ const [p] = palla([], 6); ok(!p.length, 'la palla che gli passa sopra non lo prende') }
for (const chi of PICCOLI) { const [p] = palla([{ chi, x: 0.7, z: -6 }]); ok(!p.length, `la palla con ${JSON.stringify(chi)} lì accanto: niente`) }
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
