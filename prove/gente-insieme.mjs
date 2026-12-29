// La gente in pista insieme: chi aspetta, chi cade, chi si scontra e come va a finire. Senza grafica, sul rilievo vero (il banco di gente-scende.mjs), sempre uguale: circa un minuto.
// node prove/gente-insieme.mjs [minuti della discesa libera] · SEME · DATI=1 racconta quello che succede
//   attesa    uno resta indietro: gli altri guardano su, fanno segno, e nessuno parte prima che sia arrivato; poi vanno uno alla volta
//   caduta    uno cade: chi è a monte si ferma da lui, gli altri aspettano sul bordo più sotto, ripartono insieme
//   scontro   due si urtano: si vede perché, i corpi non si attraversano, si rialzano, si parlano (scuse, premura o lite) e vanno via tutti e due
//   libera    quante volte succede da solo; mai un bambino o una classe di mezzo; niente gesti uguali e insieme fra vicini
import * as THREE from 'three'
import { banco, gelo } from './gente-scende.mjs'
const { AltriSciatori, altezza, percorsi, M, vicina, libero, senzaForme } = banco, dt = 1 / 60, minuti = +(process.argv[2] ?? 20) /* in sei minuti cadono in 9 o in 10 per caso, e una sola in più passava il limite: in venti la media è 1,4 al minuto, qui e su main */, dico = process.env.DATI ? console.log : () => {}
let s0 = +(process.env.SEME ?? 11); const seme = (s) => { s0 = s }; Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
const nuova = async () => { const A = new AltriSciatori({ scena: new THREE.Scene(), altezza, percorsi, quanti: 14, affolla: true, gelo, impianti: M.impianti.map((i) => ({ ...i })), rifugi: M.rifugi, soste: { vicina, libero, evita: [] } }); A.corpi.Q.quanti = 0; A.corpi.cuci = async () => {}; for (let k = 0; k < 600 && !A.fermiPronti; k++) await new Promise((ok) => setTimeout(ok, 5)); await senzaForme(A); return A }
const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), male = [], esige = (che, si, quanto = '') => { if (!si) male.push(`${che}${quanto === '' ? '' : ' (' + quanto + ')'}`) }, lon = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/** Solo quelli che servono, su una pista vuota: la regia della folla è spenta. */
async function scena(nome = 'Saxner II') {
  const A = await nuova(), Q = percorsi.findIndex((q) => q.nome === nome); while (A.manca()); for (const k of ['quanta', 'scuole', 'soccorsi', 'pattuglia', 'diverbi']) A[k].passo = () => {}; A.soccorsi.grave = () => false; const nasce = A.compagnie.nasce; A.compagnie.nasce = () => false
  const d = { x: 0, z: 0, y: 0, rotta: 0, v: 0, a: false, caduta: false }, guarda = (s) => { const [x, z] = A.percorsi[Q].p(s), [X, Y] = A.percorsi[Q].p(s + 6), lat = A.percorsi[Q].mezza(s) + 9, tx = (X - x) / 6, tz = (Y - z) / 6; Object.assign(d, { x: x + tz * lat, z: z - tx * lat, rotta: Math.atan2(X - x, -(Y - z)) }); d.y = altezza(d.x, d.z) }
  guarda(200); A.passo(dt, d); for (const n of A.lista) { A.spegni(n); n.classe = null; n.ruolo_ = n.ruolo } A.compagnie.lista = []
  const metti = (n, s, l, v) => { A.parte(n, Q, s, n.liv ?? 1); Object.assign(n, { scarto: l, linea: l, decide: 1e9, blend: 0, regge: 1e9, inciampa: 1e9 }); if (v) n.di = n.v = v; const o = A.dove(n, s); n.x = o[0]; n.z = o[1]; n.yaw = Math.atan2(o[2], o[3]); n.vc = n.v }
  return { A, d, Q, V: A.percorsi[Q], guarda, metti, passo: () => A.passo(dt, d) }
}
async function gruppo(quale) {
  const X = await scena(), { A, metti, V } = X, { Compagnia } = await banco.usa('gruppi-pista.js'), L = A.lista.filter((n) => n.ruolo === 'gruppo' && !n.bimbo).slice(0, 4); L.forEach((n, k) => metti(n, 300 - k * 7, k % 2 ? 2 : -2, 6))
  const g = new Compagnia(A.compagnie, 'amici', L); g.lento = L.at(-1); A.compagnie.lista.push(g); for (const n of L) { g.linea(n); n.regge = 1e9 } g.t = 20; return { ...X, L, g }
}
/** Segue il gruppo finché riparte: chi parte quando, quanto si guarda in su, che gesti si fanno. */
function segui({ A, d, L, g, passo, guarda }, manca, max = 130) {
  const o = { sosta: 0, arriva: 0, partenze: [], occhi: [0, 0], gesti: [], pose: new Set() }, era = new Map(); let t = 0
  for (; t < max; t += dt) { if ((t / dt | 0) % 300 === 0) dico('  gruppo', t.toFixed(0), g.stato, 'T', g.t.toFixed(1), g.scade > 1e8 ? '-' : g.scade.toFixed(1), g.battute?.length, g.meta?.s, g.posto?.s, L.map((n) => n.stato + n.s.toFixed(0) + ' ' + n.vc.toFixed(1)).join(' '))
    guarda(Math.max(...L.map((n) => n.s)) - 10); passo(); const fermi = L.filter((n) => g.arrivato(n)); if (!o.sosta && fermi.length) o.sosta = t; if (o.sosta && !o.arriva && g.arrivato(manca)) o.arriva = t
    for (const n of L) { const q = era.get(n); if (q === 'fermo' && n.stato === 'parte' && o.sosta && !n.rimessa) o.partenze.push({ t, i: n.i }); era.set(n, n.stato); if (n.gesto && n.gesto !== n.visto_g) { n.visto_g = n.gesto; o.gesti.push([+t.toFixed(1), n.i, n.gesto.nome]) } if (n !== manca && fermi.includes(n) && !o.arriva) { o.occhi[1]++; const a = giro(Math.atan2(manca.x - n.x, manca.z - n.z) - n.yaw); if (Math.abs(a - n.sguardo) < 0.55 || (Math.abs(a) > 1.3 && a * n.sguardo > 1)) o.occhi[0]++ } }
    if (o.partenze.length >= L.length) break
  }
  o.t = t; o.occhi = +(o.occhi[0] / (o.occhi[1] || 1)).toFixed(2); return o
}

const esito = {}
{ // ───────── uno resta indietro
  const X = await gruppo(), { L, g, A } = X, u = L.at(-1); g.meta = A.posti.filter((p) => p.q === X.Q && p.s > 360 && p.s < 700)[0]; g.meta.preso = g; u.s -= 45; u.v = u.di = 2; const passo = g.passo.bind(g); g.passo = (n, c) => (n === u ? Math.min(c, 2.2) : passo(n, c)) // si è fermato ad allacciarsi
  const o = segui(X, u); dico('attesa', JSON.stringify(o)); const k = o.partenze.map((q) => q.t), salti = k.slice(1).map((q, i) => +(q - k[i]).toFixed(2)); esito.attesa = { aspettano: +(o.arriva - o.sosta).toFixed(1), occhi: o.occhi, gesti: o.gesti.filter(([t]) => t < o.arriva).length, dopo: +(k[0] - o.arriva).toFixed(1), salti }
  esige('attesa: nessuno si ferma', o.sosta); esige('attesa: il ritardatario non arriva', o.arriva); esige('attesa: qualcuno parte senza di lui', k.every((q) => q > o.arriva), k.map((q) => q.toFixed(1))); esige('attesa: non ripartono tutti', k.length === L.length, k.length); esige('attesa: si aspetta troppo poco', esito.attesa.aspettano > 5, esito.attesa.aspettano)
  esige('attesa: nessuno guarda in su', o.occhi > 0.3, o.occhi); esige('attesa: nessun cenno', esito.attesa.gesti >= 2, esito.attesa.gesti); esige('attesa: partono insieme', salti.every((q) => q > 0.4) && new Set(salti).size > 1, salti)
}
{ // ───────── uno cade
  const X = await gruppo(), { L, g, A, V } = X, u = L[1]; for (let t = 0; t < 2; t += dt) { X.guarda(L[0].s); X.passo() } const o0 = V.qui(u.s, []); A.mente.cade(u, o0[2], o0[3], 10, 'lamina'); let terra = 0, piedi = 0, lui = 99; const passo = X.passo; let t = 0; X.passo = () => { passo(); t += dt; if (u.giu) terra = t; if (u.giu || t < terra + 3) for (const n of L) if (n !== u && n.vc < 0.6 && !g.arrivato(n) && n.s < u.s + 1) lui = Math.min(lui, lon(n, u)) }
  const o = segui(X, u); dico('caduta', JSON.stringify(o)); const k = o.partenze.map((q) => q.t); esito.caduta = { aTerra: +terra.toFixed(1), aiuto: +lui.toFixed(1), aspettano: +(o.arriva - o.sosta).toFixed(1), partono: k.length }
  esige('caduta: chi è a monte non si ferma da lui', lui > 1 && lui < 5, lui); esige('caduta: gli altri non lo aspettano', o.sosta && o.arriva > o.sosta, [o.sosta, o.arriva]); esige('caduta: partono prima di lui', k.every((q) => q > o.arriva)); esige('caduta: non ripartono tutti', k.length === L.length, k.length); esige('caduta: a terra troppo poco o troppo', terra > 2.4 && terra < 14, terra)
}
esito.scontri = {}
for (const [vuole, causa, da, sm] of [['lite', 'distratto', 1.6, 5], ['scuse', 'taglia', 3, 17], ['premura', 'tardi', -1.2, 29], ['lite', 'taglia', -3, 43]]) { // ───────── due si scontrano
  seme(sm * 977 + 1); const X = await scena(), { A, d, guarda, metti, passo } = X, U = A.lista.filter((n) => n.ruolo === 'scia' && !n.bimbo && !n.tavola), a = U[0], b = U[1], c = U[2]; a.liv = 2; b.liv = c.liv = 1; metti(b, 330, 0, 5); metti(a, 317, 0, 8.5); a.scarto += A.lat(b, 347) + da - A.lat(a, 344); a.linea = a.scarto; metti(c, 350, 3, 5); const p = A.percorsi[X.Q]; A.fermati(c, ...(() => { const o = p.qui(352, []), l = p.mezza(352) - 1.5; return [o[0] + o[3] * l, o[1] - o[2] * l] })(), 0, 'guarda'); c.quanto = 1e9
  for (const n of [a, b]) if (n.stato !== 'scia') { A.libera(n); n.stato = 'scia' } // nel gioco chi sta per fermarsi non ci finisce in mezzo (Diverbi.adatto)
  a.ruolo = b.ruolo = 'scia'; const D = A.diverbi, S = D.comincia(a, b, causa); S.vuole = vuole; let t = 0, meno = 9, urto = 0, dopo = null, voltato = 0, facce = 9, vicini = 9; const terra = new Set(), pronti = delete D.passo
  for (; t < 90 && !S.finita && D.S === S; t += dt) {
    guarda(b.s - 8); passo(); const r = lon(a, b); if (S.fase === 'arriva' && (t / dt | 0) % 12 === 0) dico(vuole, causa, t.toFixed(1), 'ds', (b.s - a.s).toFixed(1), 'v', a.vc.toFixed(1), b.vc.toFixed(1), 'lat', A.lat(a, a.s).toFixed(2), A.lat(b, b.s).toFixed(2), 'vs', S.vs.toFixed(2), a.giu, b.giu, a.stato, b.stato); meno = Math.min(meno, r); if (S.fase !== 'arriva' && !urto) urto = t; for (const n of [a, b]) if (n.giu > 0.5) terra.add(n.i); if (S.fase === 'parla') { dopo ??= r; vicini = Math.min(vicini, r); facce = Math.min(facce, Math.cos(giro(Math.atan2(b.x - a.x, b.z - a.z) - a.yaw - a.sguardo))); if (c.mira_?.n === a || c.mira_?.n === b) voltato += dt }
  }
  const nomi = S.registro.map((q) => q[1]), e = { esito: S.esito, causa, urto: +urto.toFixed(1), aTerra: terra.size, meno: +meno.toFixed(2), fra: +(dopo ?? 0).toFixed(2), faccia: +facce.toFixed(2), gesti: S.registro.map((q) => q.join(':')).join(' '), dura: +(t - urto).toFixed(1), voltato: +voltato.toFixed(1) }; esito.scontri[`${vuole} ${causa}`] = e
  const N = `scontro ${vuole} ${causa}: `; esige(N + 'non si toccano', urto > 0 && urto < 8, urto); if (!urto) continue; esige(N + 'uno dentro l’altro', meno > 0.62, meno); esige(N + 'nessuno cade', terra.size >= 1); esige(N + 'non si parlano da vicino', dopo > 1 && dopo < 2.4, dopo); esige(N + 'non si guardano', facce > 0.3, facce); esige(N + 'gesti ripetuti', new Set(nomi).size === nomi.length, nomi); esige(N + 'uno solo parla', new Set(S.registro.map((q) => q[0])).size === 2); esige(N + 'non finisce', S.finita && a.stato !== 'fermo' && b.stato !== 'fermo', S.fase); esige(N + 'dura troppo', t - urto < 60, t - urto); if (vuole === 'lite') esige(N + 'chi è fermo lì non si volta', voltato > 1, voltato)
}
{ // ───────── la discesa libera: quanto spesso succede da solo
  seme(+(process.env.SEME ?? 11)); const A = await nuova(), vie = ['Saxner II', 'Kalcher Alm III', 'Rinneralm II', 'Enzian I'].map((n) => A.percorsi[percorsi.findIndex((q) => q.nome === n)]).filter(Boolean), o = { minuti: 0, cadute: 0, bimbiDiMezzo: 0, copie: 0, gesti: 0, attese: 0, partitiSenza: 0, fermiPerSempre: 0 }, giu = new Map(), sta = new Map(); let N = 0
  for (let v = 0; N < minuti * 3600; v++) { const via = vie[v % vie.length], d = { a: false, caduta: false }; let s = 30 + (170 * (v / vie.length | 0)) % Math.max(1, via.lunga - 420)
    for (let t = 0; t < 110 && N < minuti * 3600; t += dt, N++) {
      d.v = t % 50 < 34 ? 6 : 0; s += d.v * dt; if (s > via.lunga - 60) break; const [x, z] = via.p(s), [X, Y] = via.p(s + 6), l = Math.sin(s / 13) * 4; Object.assign(d, { x: x + (Y - z) / 6 * l, z: z - (X - x) / 6 * l, rotta: Math.atan2(X - x, -(Y - z)) }); d.y = altezza(d.x, d.z); const c = A.passo(dt, d); if (c) A.butta(c, 1, d.x, d.z)
      const S = A.diverbi.S; if (S && (S.a.bimbo || S.b.bimbo || S.a.classe || S.b.classe)) o.bimbiDiMezzo++
      for (const n of A.lista) { if (!n.vivo) { giu.set(n, 0); sta.set(n, 0); continue } if (n.giu && !giu.get(n) && lon(n, d) < 90) o.cadute++; giu.set(n, n.giu); const f = n.stato === 'fermo' && n.rimessa ? (sta.get(n) ?? 0) + dt : 0; if (f > 60 && f - dt <= 60) o.fermiPerSempre++; sta.set(n, f)
        if (n.gesto && n.gesto !== n.visto_g) { n.visto_g = n.gesto; o.gesti++; if (n.gesto.t < 0.1 && A.lista.some((m) => m !== n && m.vivo && m.gesto?.nome === n.gesto.nome && m.gesto.t < 0.8 && lon(m, n) < 10 && !/^(alt|croce|filma|telefona|indica)/.test(n.gesto.nome))) { o.copie++; dico('copia', n.gesto.nome, n.fai, n.stato) } } }
      for (const g of A.gruppi) { if (g.stato === 'sosta' && !g.contata_) { g.contata_ = true; o.attese++ } if (g.stato === 'partenza' && g.contata_) { g.contata_ = false; if (g.membri.some((n) => n.stato === 'scia' && n.s < g.capo.s - 25 && !n.giu)) o.partitiSenza++ } }
    } await new Promise((ok) => setTimeout(ok, 0)) }
  o.minuti = +(N / 3600).toFixed(1); Object.assign(o, A.diverbi.contati); esito.libera = o; esige('libera: un bambino in mezzo a uno scontro', !o.bimbiDiMezzo, o.bimbiDiMezzo); esige('libera: gesti copiati fra vicini', o.copie <= o.gesti * 0.02, `${o.copie} su ${o.gesti}`); esige('libera: qualcuno resta fermo per sempre', !o.fermiPerSempre, o.fermiPerSempre); if (o.minuti >= 20) esige('libera: scontri e sfiorati, almeno due per sorta in venti minuti', o.scontri > 1 && o.sfiorati > 1, [o.scontri, o.sfiorati]); esige('libera: un circo', (o.scontri + o.cadute) / o.minuti < 2, (o.scontri + o.cadute) / o.minuti)
}
console.log(JSON.stringify(esito, null, 1).replace(/\n {3,}/g, ' ')); console.log(male.length ? '✗ ' + male.join('\n✗ ') : '✓ si aspettano, cadono, si scontrano e si spiegano'); process.exit(male.length ? 1 : 0)
