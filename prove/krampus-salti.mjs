// node prove/krampus-salti.mjs [forme] — La Scala dei Diavoli sul terreno vero e con la fisica vera del gioco (libero.js, atterraggio.js, krampus-campo.js): cinque voli sempre più lunghi, atterraggi
// che reggono, nessun arresto, uscita in pista; margini da piste, cavi, percorsi segreti. Con `forme` costruisce anche i pezzi e misura quanto la neve che si vede sta lontana da quella che si sente (due minuti).
import { montagna } from './montagna.mjs'
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { Aperto } from '../src/aperto.js'
import { DiscesaLibera } from '../src/libero.js'
import { campoKrampus, urtoCampo, nelVillaggio, SGOMBRI } from '../src/krampus-campo.js'
import { POSTI, SCALA, sullaScala, nellaScala, quotaPark, versoLocale } from '../src/krampus-posti.js'
import { LINEE } from '../src/percorsi-linee.js'
let male = 0; const ok = (t, s) => { console.log(s ? 'ok  ' : 'NO  ', t); if (!s) male++ }, { sin, cos, hypot, max, min, abs, atan2 } = Math
const { mondo: M } = montagna(); M.selva = gunzipSync(readFileSync(new URL('../public/racines/bosco.dat', import.meta.url))); M.coperto = Aperto.prototype.coperto
const S = campoKrampus(M, { quota: () => 0, mira: () => null, davanti: () => null, corridoio: () => false }); M.mira = S.mira // il campo agganciato come fa avventura.js
const rotta = atan2(sin(SCALA.giro), -cos(SCALA.giro)), lungo = (d) => versoLocale(SCALA, d.x, d.z), G = SCALA.salti
const corpo = ({ piega }) => ({ piega, piegaS: piega, piegaD: piega, caricoD: 0.5, gambe: 0, busto: 0, angolazione: 0, bustoLato: 0, lato: 0, largo: 1 })
/** Uno sciatore del gioco che lascia andare gli sci: parte a `s0`, `l` metri di lato, a `v0`. `via`: dove passano gli sci, per le prove sotto. */
function giu({ v0 = 4, l = 0, s0 = -34, hz = 60, piega = 55, storto = 0, tavola = false, fino = 172 } = {}) {
  const d = new DiscesaLibera(M), p = sullaScala(s0, l), m = corpo({ piega }), voli = [], via = []; d.extra = S.quota; if (tavola) d.attrezzo = 'tavola'; d.metti(p.x, p.z, rotta + storto); d.v = v0; d.cade = true; M.tu = d
  let da = null, t = 0, minima = 99, urti = 0, prima = l
  for (; t < 60; t += 1 / hz) {
    const aria = d.aria; d.passo(m, 1 / hz); const [b, s] = lungo(d); via.push([s, b, d.y - M.altezza(d.x, d.z), !!d.aria]); minima = min(minima, d.v); if (d.aria && !aria) da = { s, x: d.x, z: d.z, v: d.v, alto: 0 }; if (d.aria) da.alto = max(da.alto, d.y - M.altezza(d.x, d.z))
    for (const e of d.eventi) { if (e.tipo === 'urto') urti++; if (e.tipo === 'atterra' && e.durata > 0.3) voli.push({ ...da, t: e.durata, a: s, m: hypot(d.x - da.x, d.z - da.z), colpo: d.tonfo?.colpo ?? 0, rischio: d.tonfo?.rischio ?? 0 }) } d.eventi.length = 0
    if (d.caduta || s > fino) break; prima = b
  }
  M.tu = null; return { voli, via, minima, urti, caduto: d.caduta ? lungo(d)[1] : null, v: d.v, t, x: d.x, z: d.z, fermo: t >= 60 }
}
const r5 = { inizio: G[4].s + G[4].dosso.da - 1, fine: G[4].s + G[4].dosso.da + G[4].dosso.piano + G[4].dosso.giu * 1.12 }
const riga = (f) => (f ? `${f.t.toFixed(2)} s ${f.m.toFixed(0)} m, ${f.colpo.toFixed(1)} g` : 'niente'), CASI = [['da fermo', { v0: 0 }], ['a 4 m/s', { v0: 4 }], ['a 8 m/s', { v0: 8 }], ['a 12 m/s', { v0: 12, ardito: true }], ['un metro a destra', { l: 1, v0: 8 }], ['un metro a sinistra', { l: -1, v0: 4 }], ['un metro di lato e storto', { l: -1, v0: 8, storto: 0.12 }], ['a uovo', { v0: 8, piega: 85, ardito: true }], ['a 30 fotogrammi', { v0: 4, hz: 30 }], ['a 120 fotogrammi', { v0: 8, hz: 120 }], ['con la tavola', { v0: 4, tavola: true }]]
for (const [n, o] of CASI) {
  const soglia = o.ardito ? 0.5 : 0.05, piede = o.ardito ? 1.5 : 0 // chi esagera (troppo forte, o a uovo fino a terra) può prendere una botta e toccare l'attacco della rampa dopo, ma non cade
  const c = giu(o), f = G.map((r) => c.voli.find((q) => abs(q.s - r.s) < 2.2)), cresce = f.every((q, i) => q && (!i || (q.t > f[i - 1].t && q.m > f[i - 1].m)))
  console.log(`     ${n}: ${f.map(riga).join(' · ')} · esce a ${c.v.toFixed(0)} m/s dopo ${c.t.toFixed(0)} s, minima ${c.minima.toFixed(1)}`)
  ok(`${n}: cinque voli, ognuno più lungo dell'altro`, cresce); ok(`${n}: atterra bene (rischio ${max(...f.map((q) => q?.rischio ?? 9)).toFixed(2)}), nessuno cade, si ferma o sbatte`, c.caduto === null && !c.fermo && !c.urti && f.every((q) => q?.rischio < soglia))
  ok(`${n}: l'ultimo ${f[4]?.t.toFixed(2)} s, ${f[4]?.m.toFixed(0)} m, ${f[4]?.alto.toFixed(0)} m sopra la neve`, f[4]?.t >= 3 && f[4]?.m >= 40)
  ok(`${n}: si tocca prima della rampa dopo, e sul dosso quello grande`, f.every((q, i) => q && (i < 4 ? q.a < G[i + 1].s - G[i + 1].lungo + piede : q.a > r5.inizio && q.a < r5.fine)))
}
{ const c = giu({ v0: 4, fino: 230 }), m = M.piste.vicina(c.x, c.z, {}).margine; let b = 0, u = 0; const P = c.via.filter((q) => q[0] > 130).map(([s, l]) => sullaScala(s, l)); for (const p of P) { if (M.coperto(p.x, p.z) > b) b = M.coperto(p.x, p.z); if (urtoCampo(p.x, p.z, 0)) u++ } const primo = P.find((p) => M.piste.vicina(p.x, p.z, {}).margine > 0); ok(`dopo l'ultimo si arriva in pista a (${primo?.x.toFixed(0)}, ${primo?.z.toFixed(0)}), in mezzo niente bosco (${b.toFixed(2)}) né muri`, primo && b < 0.3 && !u) }
{ // chi vola passa fra le corna, dentro la sonagliera e sopra la carcassa: quanto spazio resta
  if (process.env.PASSA) { const v = giu().via; for (const s0 of [82, 84, 86, 88, 90, 92, 95, 100, 104, 110, 116, 120, 124]) { const q = v.find((k) => k[0] >= s0); console.log('     s', s0, 'gli sci a', q[2].toFixed(1)) } const w = giu({ fino: 260 }); console.log(w.via.filter((_, i) => i % 40 === 0).slice(-14).map(([s, l]) => { const p = sullaScala(s, l); return `${s.toFixed(0)}/${l.toFixed(0)} (${p.x.toFixed(0)},${p.z.toFixed(0)}) ${M.piste.vicina(p.x, p.z, {}).margine.toFixed(0)}` }).join(' '), w.t) }
  let anello = [99, -99], relitto = 99, corna = 0; for (const [, o] of CASI) for (const [s, l, y, a] of giu(o).via) { if (abs(s - 95) < 0.4) { anello[0] = min(anello[0], y); anello[1] = max(anello[1], y) } if (abs(s - 104) < 2.5) relitto = min(relitto, y); if (s > 80 && s < 90) corna = max(corna, abs(l)) }
  console.log(`     alla sonagliera gli sci passano fra ${anello.map((v) => v.toFixed(1)).join(' e ')} m dalla neve; sopra la carcassa ad almeno ${relitto.toFixed(1)} m; fra le corna al massimo ${corna.toFixed(1)} m di lato`); ok('si passa sopra la carcassa con almeno tre metri', relitto > 6) }
{ // posto: piste, cavi, percorsi segreti, rifugi, linee del villaggio
  const L = []; for (let s = SCALA.da; s <= SCALA.a; s += 2) for (const l of [-9.5, 0, 9.5]) { const p = sullaScala(s, l); L.push([p.x, p.z, s]) } const seg = (p, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], t = max(0, min(1, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v))); return hypot(p[0] - a[0] - u * t, p[1] - a[1] - v * t) }, meno = (f) => min(...L.map(f)), via = (V) => meno((p) => min(...V.slice(1).map((b, i) => seg(p, V[i], b))))
  const piste = -max(...L.map(([x, z]) => M.piste.vicina(x, z, {}).margine)), cavi = min(...M.M.impianti.map((i) => via([i.valle, i.monte]))), segreti = min(...Object.values(LINEE).map(via)), rifugi = meno(([x, z]) => min(...M.M.rifugi.map((r) => hypot(r.p[0] - x, r.p[1] - z)))), linee = min(...POSTI.rampe.map((r) => via([[r.ingresso.x, r.ingresso.z], [r.uscita.x, r.uscita.z]])), ...['entrata', 'partenza', 'imbocco'].map((k) => via(POSTI[k].via))), case_ = meno(([x, z]) => min(...POSTI.capanne.map((c) => hypot(c.x - x, c.z - z))))
  ok(`la striscia sta a ${piste.toFixed(0)} m dalle piste, ${cavi.toFixed(0)} dai cavi, ${segreti.toFixed(0)} dall'asse del percorso segreto più vicino, ${rifugi.toFixed(0)} dai rifugi, ${linee.toFixed(0)} dalle linee del villaggio, ${case_.toFixed(0)} dalle case`, piste >= 6 && cavi > 15 && segreti > 18 && rifugi > 30 && linee > 6)
  ok(`niente bosco sulla striscia (${max(...L.map(([x, z]) => M.coperto(x, z))).toFixed(2)})`, L.every(([x, z]) => M.coperto(x, z) < 0.35)); ok('qui non nascono alberi né massi', L.every(([x, z, s]) => s <= SCALA.da || s >= SCALA.a || abs(versoLocale(SCALA, x, z)[0]) >= 9.49 || (nelVillaggio(x, z) && S.corridoio(x, z, 3) && SGOMBRI.some(([a, b, r]) => hypot(a - x, b - z) < r)))) }
{ const f = (l, y) => G.every((r) => { const p = sullaScala(r.s + 0.9, l); return !!urtoCampo(p.x, p.z, y) === (y < 0.5) }); ok('la faccia sotto i cigli ferma chi arriva dal basso e lascia passare chi vola', f(0, 0) && f(0, 1.4)); ok('dalla Scala si sente quanto manca al ciglio', G.every((r) => { const p = sullaScala(r.s - 5); return abs(S.davanti(p.x, p.z, rotta) - 5) < 0.01 })); const o = sullaScala(60, 30); ok('fuori dalla striscia non c\'è niente', !nellaScala(o.x, o.z) && quotaPark(o.x, o.z) === 0) }
if (process.argv[2] === 'forme') { // la neve che si vede contro quella che si sente: raggi dall'alto sulle maglie vere
  const { costruisci, rifinisci } = await import('../src/officina-case.js'), { pezzi, suLaGriglia, campiona } = await import('../src/krampus-officina.js'), N = campiona((x, z) => M.altezza(x, z)); let q = N.next(); while (!q.done) q = N.next()
  const h = q.value, alt = suLaGriglia(h), TUTTI = pezzi(alt); { let e = 0; for (let s = -44; s <= 142; s += 1.7) for (const l of [-6, -2.3, 0, 3.1, 6]) { const p = sullaScala(s, l); e = max(e, abs(alt(p.x, p.z) - M.altezza(p.x, p.z))) } ok(`la griglia della striscia segue il terreno a ${(e * 100).toFixed(1)} cm`, e < 0.05) }
  for (const r of [...G, SCALA.pezzi.at(-1)]) { const p = TUTTI.find((k) => k.id === r.id), D = rifinisci(costruisci({ tipo: 'krampus', id: r.id, h })).maglie, P = [], d = r.dosso, ventre = r.id === 'ventre', b0 = ventre ? r.dal + d.da - d.sale + 1.5 : 1 - r.lungo, b1 = ventre ? r.dal + d.da + d.piano + d.giu : -0.25, w = ventre ? d.largo / 2 - 0.5 : r.largo / 2 - 0.65
    for (let i = 0; i <= 14; i++) for (const k of [-1, -0.55, 0.03, 0.5, 1]) { const b = b0 + (b1 - b0) * i / 14, o = sullaScala(r.s + b, k * w); P.push({ a: k * w, b, y: M.altezza(o.x, o.z) + quotaPark(o.x, o.z) - p.y, su: -99 }) }
    for (const m of D) { if (!m.i || !m.p) continue; for (let i = 0; i < m.i.length; i += 3) { const [A, B, C] = [m.i[i] * 3, m.i[i + 1] * 3, m.i[i + 2] * 3], x0 = m.p[A], z0 = m.p[A + 2], ux = m.p[B] - x0, uz = m.p[B + 2] - z0, vx = m.p[C] - x0, vz = m.p[C + 2] - z0, D2 = ux * vz - uz * vx; if (D2 > -1e-9) continue // di sotto non si vede: conta solo chi guarda in su
      for (const g of P) { const dx = g.a - x0, dz = g.b - z0, u = (dx * vz - dz * vx) / D2, v = (ux * dz - uz * dx) / D2; if (u < 0 || v < 0 || u + v > 1) continue; const y = m.p[A + 1] + u * (m.p[B + 1] - m.p[A + 1]) + v * (m.p[C + 1] - m.p[A + 1]); if (y > g.su && y < g.y + 1.2) g.su = y } } }
    const e = P.map((g) => g.su - g.y), k = e.reduce((a, v, i) => (abs(v) > abs(e[a]) ? i : a), 0); ok(`${r.id}: la neve che si vede sta a ${(abs(e[k]) * 100).toFixed(1)} cm al massimo da quella che si sente (a ${P[k].a.toFixed(1)}, ${P[k].b.toFixed(1)})`, abs(e[k]) < 0.05) }
}
console.log(male ? male + ' da rifare' : 'tutto bene'); process.exit(male ? 1 : 0)
