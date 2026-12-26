// Le scene di prove/atterraggi-film.mjs: dove si mette lo sciatore, che comandi riceve, e quando si fotografa.
const M = () => __s.scena.ap, D = () => __s.S.d, fin = 1 / 60
const base = { piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, spalle: 0, bustoAvanti: 30, caricoD: 0.5, giroSpalle: 0, base: 0.85, asseGinocchia: 1, manoS: { alta: 0.4, v: 1 }, manoD: { alta: 0.4, v: 1 }, spostato: 0, visto: 1, polsiSu: false, largo: 1, lato: 0 }
let comando = {}, disegna = null
window.prepara = () => {
  const S = __s.S, c = S.pilota(D(), 0, 0.016).braccia; base.braccia = c; S.pilota = () => ({ ...base, ...comando }); __s.scena.bloccaQualita = true
  window.__gente = S.gente; S.gente = null; for (const n of __gente?.lista ?? []) n.g.visible = false; const s = __s.scena; disegna = s.disegna.bind(s); s.disegna = () => { if (window.__scatta) disegna(1 / 60) }
  M().mira = () => null // qui si va dritti
}
const pend = (x, z) => { const m = M(), gx = (m.altezza(x + 2, z) - m.altezza(x - 2, z)) / 4, gz = (m.altezza(x, z + 2) - m.altezza(x, z - 2)) / 4; return [Math.hypot(gx, gz), Math.atan2(-gx, gz)] }
/** Un posto adatto: in pista o fuori, con questa pendenza e la via libera; sempre lo stesso. bosco: quanto si vuole vicino agli alberi. */
const trovati = new Map(), scartati = [] // scartati: posti dove poi non si atterra sulla neve giusta
function posto(tipo, [g0, g1], lungo = 70, bosco = 0) {
  const chiave = [tipo, g0, g1, lungo, bosco].join(); if (trovati.has(chiave)) return trovati.get(chiave)
  const m = M(), p = {}; let meglio = null, voto = -1e9
  for (const via of m.M.piste) for (let i = 0; i < via.p.length - 1; i += 2) for (const l of tipo === 'pista' ? [0] : [-46, -34, 34, 46]) {
    const [ax, az] = via.p[i], [bx, bz] = via.p[i + 1], L = Math.hypot(bx - ax, bz - az) || 1; let x = ax - (bz - az) / L * l, z = az + (bx - ax) / L * l; const x0 = x, z0 = z; let ok = true, q = 0, rot0 = null, alb = 0
    for (let s = 0; s < lungo && ok; s += 5) {
      const [g, r] = pend(x, z), mar = m.piste.vicina(x, z, p).margine; rot0 ??= r
      if (g < g0 || g > g1 || Math.abs(Math.atan2(Math.sin(r - rot0), Math.cos(r - rot0))) > 0.5 || m.urto(x, z) || (tipo === 'pista' ? mar < 4 : mar > -9)) ok = false
      const h = m.altezza(x, z), qui = m.bosco(x, z, h, mar), e = 6; if (tipo !== 'pista') { if (qui > 0.2 || m.paesaggio.riva(x, z) < 30) ok = false; alb = Math.max(alb, m.bosco(x + Math.cos(r) * e, z + Math.sin(r) * e, h, mar), m.bosco(x - Math.cos(r) * e, z - Math.sin(r) * e, h, mar)) }
      q -= Math.abs(g - (g0 + g1) / 2); x += Math.sin(rot0) * 5; z -= Math.cos(rot0) * 5
    }
    if (ok && scartati.some((a) => Math.hypot(a[0] - x0, a[1] - z0) < 60)) ok = false
    if (ok && (q += bosco ? alb * bosco : -alb) > voto) { voto = q; meglio = [x0, z0, rot0] }
  }
  trovati.set(chiave, meglio); return meglio
}
let coda = null
const passi = (n, f) => { for (let i = 0; i < n; i++) { f?.(); avanza() } }
const scatto = (dice) => { window.__scatta = true; avanza(); const u = __s.scena.r.domElement.toDataURL('image/jpeg', 0.92); window.__scatta = false; return { foto: u, dice } }
function via([x, z, r], v, attrezzo = 'sci') {
  const S = __s.S, d = D(), s = __s.scena; comando = {}; d.caduta = null; d.trick = null; d.attrezzo = attrezzo; d.guardia = 'regular'; d.tonfo = null; S.giro.vai(x, z, r); d.v = v; d.cade = true; d.immune = 0; d.via = null
  M().aggiornaNeve(x, z, true); M().prepara(x, z); M().contatti.aggiorna(x, z, true); s.salta = true; s.fxAp.tr.svuota(); s.fxAp.solchi?.svuota(); s.fxAp.impronta?.svuota(); s.fxAp.esce = null; s.fxAp.giu = s.fxAp.eraTerra = false; avanza()
}
/** Il salto: si parte, si stacca con questa spinta, e dal tocco si fotografa ai tempi dati (secondi; negativi = prima). */
function* salto(tipo, { pend: g = [0.2, 0.42], v = 12, spinta = 5, tempi = [-0.12, 0.05, 0.13, 0.25, 0.45, 0.8, 1.4, 2.4], attrezzo, m = {}, bosco = 0, dietro = true }) {
  let P; const d = D(); const lancia = () => { P = posto(tipo, g, 70, bosco); if (!P) throw new Error('nessun posto per ' + tipo); via(P, v, attrezzo); comando = m; passi(50); d.spinta = spinta; passi(3) }
  lancia(); if (tipo === 'fuori') for (let k = 0; k < 4; k++) { let i = 0; while (d.aria && i++ < 300) passi(1); if (d.tonfo?.soffice > 0.6) { lancia(); break } scartati.push(P); trovati.clear(); lancia() }
  let volo = 0; const manca = () => { const h = d.y - d.terreno(d.x, d.s); return d.aria ? (d.vy + Math.sqrt(Math.max(0, d.vy * d.vy + 19.6 * h))) / 9.81 : 0 }
  for (const t of tempi) if (t < 0) { let i = 0; while (d.aria && (d.aria < 0.3 || tocca(d) > -t) && i++ < 200) passi(1); yield scatto(`aria ${(+d.aria).toFixed(2)} s`) }
  while (d.aria && volo++ < 300) passi(1)
  const T = d.tonfo ?? {}; let t = 0; for (const q of tempi) if (q >= 0) { while (t < q - fin / 2) { passi(1); t += fin } yield scatto(q === tempi.find((a) => a >= 0) ? `${T.neve} fondo ${(100 * T.fondo).toFixed(0)} cm · ${T.colpo?.toFixed(1)} g · v ${(d.v * 3.6).toFixed(0)} · vn ${T.vn?.toFixed(1)} · rischio ${T.rischio?.toFixed(2)}` : null) ; t += fin }
  if (dietro) yield* indietro(P)
}
const tocca = (d) => { const k = Math.tan(d.ripido / 57.3), h = Math.max(0, d.y - d.terreno(d.x, d.s)), u = -d.vy - k * d.v * 0.9; return (-u + Math.sqrt(u * u + 19.6 * h)) / 9.81 }
/** Una foto ferma da un punto scelto: `da` e `a` sono [avanti, di lato, su] rispetto a chi scia. */
function daQui(da, a, dice, fov = 48) {
  const s = __s.scena, d = D(), r = d.rotta, w = ([q, l, su]) => { const x = d.x + Math.sin(r) * q + Math.cos(r) * l, z = d.z - Math.cos(r) * q + Math.sin(r) * l; return [x, M().altezza(x, z) + su, z] }
  s.c.position.set(...w(da)); s.c.up.set(0, 1, 0); s.c.lookAt(...w(a)); const f = s.c.fov; s.c.fov = fov; s.c.updateProjectionMatrix(); s.c.updateMatrixWorld(); disegna(1 / 60); const u = s.r.domElement.toDataURL('image/jpeg', 0.92); s.c.fov = f; s.c.updateProjectionMatrix(); return { foto: u, dice }
}
function fuori([x, z, su], [X, Z, SU], dice) { const s = __s.scena; s.c.position.set(x, M().altezza(x, z) + su, z); s.c.up.set(0, 1, 0); s.c.lookAt(X, M().altezza(X, Z) + SU, Z); s.c.updateMatrixWorld(); disegna(1 / 60); return { foto: s.r.domElement.toDataURL('image/jpeg', 0.92), dice } }
function* indietro() { const d = D(), T = __ultimo ?? { x: d.x, z: d.z }, r = d.rotta, q = (T.x - d.x) * Math.sin(r) - (T.z - d.z) * Math.cos(r), l = (T.x - d.x) * Math.cos(r) + (T.z - d.z) * Math.sin(r); yield daQui([q - 1.5, l + 3.2, 2.1], [q + 1.6, l, 0], 'cratere'); yield daQui([q + 9, l + 1.6, 1.8], [q, l, 0], 'cratere da valle') }
let __ultimo = null
const spia = () => { const d = D(); if (d.tonfo) __ultimo = { x: d.tonfo.x, z: d.tonfo.z } }
const cadeCosi = (modi, causa = 'busto') => function* () { const P = posto('pista', [0.2, 0.42], 60); for (const m of modi) { via(P, 13); passi(20); D().modo = m; D().immune = 0; (await_()).cadi(D(), causa, 1); D().modo = undefined; let t = 0; for (const q of [0.2, 0.5, 0.95, 1.5, 2.1, 2.6]) { while (D().caduta && D().caduta.t < q) passi(1); yield scatto(q === 0.2 ? `${m} · ${D().caduta?.rialzo} · sci ${D().caduta?.sci} · aste ${D().caduta?.asta}` : null) } } }
const valanga = () => { const P = __s.S.R.extra.giochi.percorsi; return [P, P.lista.find((v) => v.id === 'slavina')] }
/** Dentro la via della slavina: si parte dalla porta e si tiene il centro; `forza`: la velocità imposta. */
function giuPerLaVia(V, P, n, forza, ferma) { for (let i = 0; i < n; i++) { const d = D(), s = P.attiva?.s ?? 4; if (!d.caduta && !d.aria) { const p = V.posto(s + 7, 0); d.rotta = Math.atan2(p.x - d.x, d.z - p.z); d.v = forza } passi(1); if (ferma?.()) return true } return false }
function* slavina(quale) {
  const [P, V] = valanga(), d = D(); P.lascia(); P.tregua = 0; V.vivo.inizio?.(); V.vivo.v = 7; const a = V.posto(3); via([a.x, a.z, Math.atan2(a.tx, -a.tz)], 12); __s.S.R.extra.gare && (__s.S.R.extra.gare.tregua = 99); d.immune = 99; P.attiva = null; P.tregua = 0
  giuPerLaVia(V, P, 900, 13, () => V.vivo.f !== null)
  const S = V.vivo, da = (s, l, su, m, lm, suM, dice) => { const c = V.posto(s, l), q = V.posto(m, lm); return fuori([c.x, c.z, su], [q.x, q.z, suM], dice) }
  if (quale === 'stacco') { for (const n of [16, 22, 26, 26, 40]) { giuPerLaVia(V, P, n, 12); yield scatto(`f ${S.f?.toFixed(0)} s ${P.attiva?.s.toFixed(0)}`) } giuPerLaVia(V, P, 90, 14); yield da(S.f + 34, 10, 7, S.f, 0, 4, 'di fronte'); yield da(S.f + 12, -44, 16, S.f - 4, 0, 3, 'di lato'); yield scatto() }
  if (quale === 'preso') { giuPerLaVia(V, P, 200, 14); yield scatto(`gap ${P.attiva?.gap?.toFixed(0)}`); giuPerLaVia(V, P, 600, 5, () => (P.attiva?.gap ?? 99) < 9); yield scatto('addosso'); giuPerLaVia(V, P, 600, 4, () => d.caduta); for (const q of [0.15, 0.7, 1.3, 1.8, 2.3, 2.9]) { while (d.caduta && d.caduta.t < q) passi(1); yield scatto(`t ${q}`) } giuPerLaVia(V, P, 60, 5); yield scatto('fuori'); const s = P.attiva?.s ?? 100; giuPerLaVia(V, P, 230, 8); yield da(s + 9, 7, 5, s - 4, 0, 0, 'deposito'); yield da(s - 3, 5, 2.2, s - 12, -1, 0) }
}
// la racchettata col tasto, da fermi in piano: braccia, sbuffi, e quanta neve si alza piano e forte
const LISTA = {
  'valanga-stacco': () => slavina('stacco'), 'valanga-preso': () => slavina('preso'),
  *rema() { via(posto('pista', [0.0, 0.12], 25) ?? posto('pista', [0, 0.2], 20), 0.4); passi(20); D().v = 0.3; D().racchette.batti(); let k = 0; for (const n of [6, 7, 7, 8, 8, 12]) { passi(n); yield scatto(`v ${D().v.toFixed(1)} rema ${D().racchette.rema.toFixed(2)}`) } D().racchette.batti(); passi(18); yield fuori([D().x + 2.4, D().z + 1.2, 1.4], [D().x, D().z, 0.7]) },
  *piano() { for (const v of [2.5, 6, 11, 20]) { via(posto('pista', [0.2, 0.42], 60), v); comando = { gambe: 14, angolazione: 12, caricoD: 0.25 }; for (let i = 0; i < 26; i++) { D().v = v; passi(1) } yield scatto(`${v} m/s`) } },
  stampo: () => stampo('pista', ['trottola', 'fianco']), 'stampo-fresca': () => stampo('fuori', ['trottola', 'faccia', 'fianco']), 'stampo-tavola': () => stampo('fuori', ['seduta'], 'tavola'),
  cadute1: cadeCosi(['fianco', 'scivola', 'trottola', 'rotola', 'tuffo', 'faccia']), cadute2: cadeCosi(['capriola', 'seduta', 'volo', 'schiaffo', 'botta', 'inciampo'], 'scontro'),
  // quanto si sta staccati dalla neve sciando dritti: [secondi, volte, altezze]
  *voli() { for (const v of [12, 19]) { via(posto('pista', [0.25, 0.5], 60), v); const d = D(); let su = 0, t = 0, alti = [], a = 0; passi(420, () => { t++; if (d.aria > 0.16) { su++; a = Math.max(a, d.alto) } else if (a) { alti.push(+a.toFixed(2)); a = 0 } }); yield { ...scatto(), dice: `v ${v}: staccato ${(100 * su / t).toFixed(0)}% del tempo, altezze ${alti.join(' ')} ${a.toFixed(2)}` } } },
  // la scia a 8 fotogrammi al secondo e 70 km/h: niente buchi, attaccata agli sci
  *scia() { via(posto('pista', [0.2, 0.42], 60), 15); passi(30); __passo(8); passi(5); yield scatto('8 al secondo'); passi(1); yield scatto(); __passo(60); comando = { gambe: 15, angolazione: 14, caricoD: 0.2 }; passi(14); yield scatto('in curva'); passi(6); yield scatto(); passi(20); yield daQui([-9, 3.4, 2.4], [-3, 0, 0], 'dietro'); yield daQui([-26, 5, 5], [-8, 0, 0], 'lunga') },
  // gli altri: uno in curva, uno a spazzaneve, uno in tavola, seguiti da dietro
  *altri() {
    via(posto('pista', [0.25, 0.5], 60), 3); const G = __gente; __s.S.gente = G; comando = { lato: 70 }; const d = D(); for (let i = 0; i < 400 && !(G.lista.filter((n) => n.vivo && n.g.visible && n.stato === 'scia' && Math.hypot(n.x - d.x, n.z - d.z) < 60).length > 1); i++) passi(1)
    for (let k = 0; k < 3; k++) { const vicini = G.lista.filter((n) => n.vivo && n.stato === 'scia').sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z)), n = vicini[k]; if (!n) break
      for (let i = 0; i < 90; i++) { d.x = n.x + 14; d.z = n.z; passi(1) } yield fuori([n.x - Math.sin(n.yaw) * 7 + 2, n.z - Math.cos(n.yaw) * 7, 2.6], [n.x, n.z, 0.4], `${n.tavola ? 'tavola' : 'sci'} liv ${n.liv} v ${n.vc.toFixed(1)}`) }
    __s.S.gente = null
  },
  // gli altri che cadono: urtati da dietro, da davanti e di lato
  *cadono() {
    via(posto('pista', [0.25, 0.5], 60), 3); const G = __gente; __s.S.gente = G; comando = { lato: 70 }; const d = D(); for (let i = 0; i < 400 && !(G.lista.filter((n) => n.vivo && n.g.visible && n.stato === 'scia' && Math.hypot(n.x - d.x, n.z - d.z) < 60).length > 1); i++) passi(1)
    for (const a of [0, Math.PI, 1.6, 0]) { const n = G.lista.filter((n) => n.vivo && n.stato === 'scia' && !n.giu).sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z))[0]; if (!n) break
      for (let i = 0; i < 40; i++) { d.x = n.x + 12; d.z = n.z; passi(1) } const w = n.yaw + a; G.butta(n, a === 1.6 ? -1 : 1, n.x - Math.sin(w) * 2.4, n.z - Math.cos(w) * 2.4); let k = 0
      for (const q of [0.3, 0.55, 0.9, 1.4, 2.0, 2.9]) { while (n.giu && n.giu < q) { d.x = n.x + 12; d.z = n.z; passi(1) } yield fuori([n.x - Math.sin(n.yawGiu) * 4.5 + 1.5, n.z - Math.cos(n.yawGiu) * 4.5, 1.9], [n.x, n.z, 0.5], k++ ? null : `${n.tavola ? 'tavola' : 'sci'} giri ${n.cade.giri} via ${n.cade.via} rot ${n.cade.rotoli ?? 0} yaw ${a}`) } }
    __s.S.gente = null
  },
  pista: () => salto('pista', {}), fresca: () => salto('fuori', {}), tavola: () => salto('fuori', { attrezzo: 'tavola' }), 'tavola-pista': () => salto('pista', { attrezzo: 'tavola' }),
  grande: () => salto('fuori', { spinta: 8, v: 14 }), male: () => salto('fuori', { spinta: 8, v: 14, m: { piegaS: 4, piegaD: 4 }, tempi: [-0.1, 0.1, 0.3, 0.6, 1, 1.6, 2.4, 3.2] }),
  *vento() { const W = __s.scena.meteoAp.vento; via(posto('pista', [0.2, 0.42], 60), 9); W.f = null; W.attesa = 99; const vai = (n) => { for (let i = 0; i < n; i++) { D().v = 9; passi(1) } }; vai(60); yield scatto('brezza'); W.folata(1.1); W.f.mulinello = { d: 30, l: 3, t: 0 }; W.attesa = 99; for (const n of [215, 30, 30, 30, 30, 50]) { vai(n); yield scatto(`folata ${W.in(D().x, D().z).toFixed(2)}`) }
    via(posto('fuori', [0.2, 0.42], 60), 9); W.f = null; W.attesa = 99; vai(40); yield scatto('brezza fuori pista'); W.folata(1.1); W.attesa = 99; for (const n of [170, 60, 60]) { vai(n); yield scatto() } },
  *'salto-tasto'() { for (const [v, c] of [[6, 0], [6, 1], [17, 1]]) { via(posto('pista', [0.2, 0.42], 60), v); passi(20); D().v = v; D().salta(c, c / 2.1); let alto = 0, t = 0; passi(1); while (D().aria && t < 200) { const q = D(), h = q.y - q.terreno(q.x, q.s); if (h < alto && !t) { t = 1; yield scatto(`${Math.round(v * 3.6)} km/h carica ${c} · ${alto.toFixed(2)} m`) } alto = Math.max(alto, h); passi(1); if (t) t++ } passi(8); yield scatto('a terra') } },
  *curva() { via(posto('fuori', [0.25, 0.5], 60), 13); const c = (k) => { comando = { gambe: 15 * k, angolazione: 14 * k, caricoD: k > 0 ? 0.2 : 0.8 } }; passi(40); for (const k of [1, -1, 1]) { c(k); passi(26); yield scatto(`affondo ${(100 * D().affondo).toFixed(0)} cm`); passi(26) } yield daQui([-9, 3.4, 2.4], [-3, 0, 0], 'tracce') },
  *'curva-pista'() { via(posto('pista', [0.25, 0.5], 60), 16); const c = (k) => { comando = { gambe: 15 * k, angolazione: 14 * k, caricoD: k > 0 ? 0.2 : 0.8 } }; passi(40); for (const k of [1, -1, 1]) { c(k); passi(26); yield scatto(); passi(26) } yield daQui([-9, 3.4, 2.4], [-3, 0, 0], 'tracce') },
  // la neve davanti agli sci: dal gioco, di tre quarti da davanti, di lato, a due velocità e in curva
  *davanti(attrezzo = 'sci') { for (let k = 0; k < 12; k++) { const P = posto('fuori', [0.2, 0.42], 70); via(P, 8, attrezzo); let poca = 9; passi(150, () => { poca = Math.min(poca, D().fresca) }); if (poca > 0.8) { via(P, 8, attrezzo); break } scartati.push(P); trovati.clear() } passi(70); for (const n of [0, 45]) { passi(n); yield scatto(`${Math.round(D().v * 3.6)} km/h affondo ${(100 * D().affondo).toFixed(0)} cm`); yield daQui([3.2, 1.3, 1.25], [0.3, 0, 0.35], 'da davanti', 40); yield daQui([0.5, 3, 0.9], [0.3, 0, 0.25], 'di lato', 40); yield daQui([-1.6, 0.5, 2.1], [0.9, 0, 0], 'dagli occhi', 50) } passi(25, () => { D().v = 17 }); yield scatto('60 km/h'); yield daQui([3.2, 1.3, 1.25], [0.3, 0, 0.35], '60 da davanti', 40); comando = { gambe: 15, angolazione: 14, caricoD: 0.2 }; passi(28); yield scatto('curva'); yield daQui([3.2, 1.3, 1.25], [0.3, 0, 0.35], 'curva da davanti', 40); comando = {} },
  'davanti-tavola': () => LISTA.davanti('tavola'),
  *frenata() { via(posto('pista', [0.2, 0.42], 60), 15); passi(20); comando = { lato: 70 }; for (const n of [16, 16, 24]) { passi(n); yield scatto() } passi(60); yield daQui([-1.5, 3.4, 1.9], [-3, 0, 0], 'mucchio') },
  *'frenata-fresca'() { via(posto('fuori', [0.2, 0.42], 60), 13); passi(20); comando = { lato: 70 }; for (const n of [16, 16, 24]) { passi(n); yield scatto() } passi(60); yield daQui([-1.5, 3.4, 1.9], [-3, 0, 0], 'mucchio') },
  // i pezzetti di neve da vicino: in volo, appena caduti, fermi
  *pezzi() { for (const [tipo, v, fa] of [['fuori', 13, () => (await_()).cadi(D(), 'busto')], ['pista', 15, () => { comando = { lato: 70 } }]]) { via(posto(tipo, [0.2, 0.42], 60), v); passi(30); fa(); for (const n of [9, 9, 12]) { passi(n); yield daQui([-3.4, 1.5, 0.9], [-0.2, 0, 0.35], `${tipo} in volo`, 34) } passi(80); yield daQui([-4.6, 1.1, 0.75], [-2.6, 0, 0], `${tipo} fermi`, 34); comando = {} } },
  // la neve addosso: pulito in pista, sciando in fresca, dopo una caduta (di lato e sulla schiena), scrollata via dalla corsa; poi le cadute in pista, piano e forte
  *addosso() {
    const vicino = function* (n, f = 34) { yield daQui([2.5, 1.7, 1.25], [0, 0, 0.8], `${n}: davanti`, f); yield daQui([-2.5, -1.7, 1.35], [0, 0, 0.85], `${n}: dietro`, f) }
    const tomba = function* (n, modo) { D().modo = modo; D().immune = 0; (await_()).cadi(D(), 'busto', 1); D().modo = undefined; while (D().caduta && D().caduta.t < 1.7) passi(1); yield* vicino(`${n}, a terra`, 44); while (D().caduta) passi(1); passi(6); yield* vicino(`${n}, in piedi`) }
    via(posto('pista', [0.2, 0.42], 60), 9); passi(30); yield* vicino('pista'); yield* tomba('pista piano', 'fianco'); via(posto('pista', [0.2, 0.42], 60), 20); passi(120); yield* tomba('pista forte', 'fianco')
    let P; for (let k = 0; k < 12; k++) { P = posto('fuori', [0.2, 0.42], 70); via(P, 8); let poca = 9; passi(150, () => { poca = Math.min(poca, D().fresca) }); if (poca > 0.8) { via(P, 8); break } scartati.push(P); trovati.clear() }
    passi(100); yield* vicino('fresca'); yield* tomba('fresca', 'fianco'); passi(240); yield* vicino('fresca, 4 s dopo'); via(P, 15); passi(40); yield* tomba('fresca, faccia', 'faccia')
  },
  *coda() { // dove il solco finisce nella buca di chi è caduto
    let P; for (let k = 0; k < 12; k++) { P = posto('fuori', [0.2, 0.42], 70); via(P, 8); let poca = 9; passi(150, () => { poca = Math.min(poca, D().fresca) }); if (poca > 0.8) { via(P, 8); break } scartati.push(P); trovati.clear() }
    passi(100);     D().modo = 'faccia'; D().immune = 0; (await_()).cadi(D(), 'busto', 1); D().modo = undefined; while (D().caduta) passi(1); passi(4); __s.scena.evid.f = 0; passi(1);  const V = [[[-2.4, 0.1, 1.1], [-4, 0, -0.2]], [[-5.8, 0.1, 1.2], [-3.8, 0, -0.2]], [[-3.6, 1.6, 1.5], [-3.7, 0, -0.1]]]; for (const [a, b] of V) yield daQui(a, b, 'coda', 45); },
  *addossino() { // solo la fresca, da vicino
    let P; for (let k = 0; k < 12; k++) { P = posto('fuori', [0.2, 0.42], 70); via(P, 8); let poca = 9; passi(150, () => { poca = Math.min(poca, D().fresca) }); if (poca > 0.8) { via(P, 8); break } scartati.push(P); trovati.clear() }
    passi(100); yield daQui([1.7, 1.1, 1], [0, 0, 0.6], 'gambe', 36); yield daQui([-1.1, -0.9, 0.9], [0, 0, 0.25], 'scarponi', 36); D().modo = 'faccia'; D().immune = 0; (await_()).cadi(D(), 'busto', 1); D().modo = undefined; while (D().caduta) passi(1); passi(4); __s.scena.evid.f = 0; passi(1); yield daQui([1.9, 1.3, 1.35], [0, 0, 0.95], 'dopo la caduta', 40); yield daQui([-1.7, -1.3, 1.35], [0, 0, 0.95], 'da dietro', 40); yield scatto('nel gioco'); { const P2 = posto('pista', [0.1, 0.3], 60); via(P2, 13); passi(5); yield daQui([-1.1, -0.9, 0.9], [0, 0, 0.25], 'in pista', 36); passi(500); yield daQui([-1.7, 1.3, 1.2], [0, 0, 0.7], 'in pista, 8 s dopo', 40) }
  },
  *cadute() { // le stesse sei cadute di salti e velocità diverse, guardate di fianco: caduta contro la neve (m/s), metri d'altezza, velocità, sci storti, ginocchia
    for (const [nome, tipo, pend, vn, alto, v, storto, piega] of CADUTE) { const P = posto(tipo, pend, 70) ?? posto(tipo, [pend[0] - 0.1, pend[1] + 0.1], 60); if (!P) { console.warn('SENZA POSTO', nome); continue } via(P, v); passi(12); const d = D(); d.v = v; d.male = null; d.cadute = []; d.immune = 0; d.modo = undefined; d.corsa = undefined; d.impatto = vn; __s.scena.evid.f = 0
      d.tonfo = null; if (storto) d.corsa = d.rotta - storto; (await_()).tocca(d, vn, alto, piega); if (!d.caduta) (await_()).cadi(d, 'atterraggio', 1); if (!d.caduta) { console.warn('NON CADE', nome); continue }
      const v0 = d.v; let dove = null, t = 0, su = 0, max = 0; const T = [0.3, 0.7, 1.2, 1.9, 2.8, 4.2]
      for (const q of T) { while (D().caduta && t < q) { passi(1); t += 1 / 60; su = Math.max(su, D().caduta?.su ?? 0) } if (!D().caduta) break; __s.scena.evid.f = 0; passi(1); t += 1 / 60; yield daQui([3.6, 0.6, 1.5], [0, 0, 0.6], `${nome}, ${q} s`, 44) }
      while (D().caduta && t < 20) { passi(1); t += 1 / 60 } console.warn('CADUTA', nome, `in piedi dopo ${t.toFixed(1)} s`, JSON.stringify(d.male && Object.fromEntries(Object.entries(d.male).filter(([, x]) => typeof x === 'number' && x > 0.02).map(([k, x]) => [k, +x.toFixed(2)])))) }
  },
  *tavolate(voglio = TAVOLATE) { // le cadute con la tavola, una per modo: [modo, neve, velocità, contro la neve, dalle punte]
    { const P = posto('pista', [0.1, 0.2], 70); via(P, 4, 'tavola'); yield* carica(); passi(10) }
    for (const [modo, tipo, v, vn, punte] of voglio) { const P = posto(tipo, v > 14 ? [0.3, 0.5] : [0.15, 0.35], 70) ?? posto(tipo, [0.1, 0.6], 60); via(P, v, 'tavola'); passi(12); const d = D(); d.v = v; aTerraOra(d); d.male = null; d.immune = 0; d.modo = modo; d.tonfo = { t: 0, vn, storto: v > 14 ? 0.8 : 0, soffice: tipo === 'fuori' ? 0.8 : 0, gambe: 0.2 }; (await_()).cadi(d, 'atterraggio', 1); d.modo = undefined; d.tonfo = null; if (!d.caduta) { console.warn('NON CADE', modo); continue } d.caduta.punte = punte; let t = 0
      for (const q of [0.22, 0.42, 0.7, 1.1, 1.9, 2.9]) { while (D().caduta && t < q) { passi(1); t += 1 / 60; window.__quote?.(modo, t) } if (!D().caduta) break; __s.scena.evid.f = 0; yield daQui([3.4, 0.6, 1.4], [0, 0, 0.5], `${modo}, ${q} s`, 44) } while (D().caduta && t < 20) { passi(1); t += 1 / 60 } console.warn('CADUTA', modo, `${t.toFixed(1)} s`) }
  },
  *tavolate1() { yield* LISTA.tavolate(TAVOLATE.slice(0, 5)) }, *tavolate2() { yield* LISTA.tavolate(TAVOLATE.slice(5)) },
  *sangue() { // da vicino: il viso, la stoffa, la neve; poi la striscia di chi scivola; poi con l'interruttore spento
    for (const [dove, modo, v] of [['viso', 'scorpione', 13], ['spalla', 'spalla', 16]]) { const P = posto('pista', [0.15, 0.35], 70); via(P, v); passi(12); const d = D(); d.male = null; d.immune = 0; d.modo = modo; (await_()).cadi(d, 'atterraggio', 1); d.modo = undefined; d.caduta.giace = 1.5; while (d.caduta.t < d.caduta.batte + 0.03) passi(1); (await_()).ferisci(d, { dove, quanto: 1, lato: 1, sangue: true })
      while (D().caduta && D().caduta.t < 1.35) passi(1); passi(40); __s.scena.evid.f = 0; passi(1); yield daQui([1.6, 1.2, 1.5], [-0.5, 0, 0.1], `${dove}, a terra`, 44); while (D().caduta) passi(1); passi(6); __s.scena.evid.f = 0; passi(1); yield daQui([2.4, 0.9, 1.6], [0, -0.16, 1.42], `${dove}, in piedi`, 19); yield daQui([-1.5, 1.5, 2.6], [-1.5, 0, 0], `${dove}, la neve`, 60); yield scatto('nel gioco') }
  },
  *male() { // gli acciacchi in piedi, uno per volta, e il sangue sul viso e sulla tuta (src/male.js)
    const P = posto('pista', [0.1, 0.3], 80); __s.scena.evid.f = 0
    for (const [dove, lato, txt, v] of [['braccio', 1, 'braccio destro', 4], ['fianco', -1, 'fianco sinistro', 4], ['gamba', 1, 'gamba destra', 3], ['viso', 1, 'viso', 4]]) { via(P, v); D().male = null; passi(20); D().eventi.length = 0; (await_()).ferisci(D(), { dove, lato, quanto: 0.9, sangue: true }); passi(75); __s.scena.evid.f = 0; passi(1); yield daQui([dove === 'viso' ? 2.2 : 2.6, dove === 'viso' ? 0.7 : 0.9, dove === 'viso' ? 1.6 : 1.4], [0, dove === 'viso' ? -0.2 : 0, dove === 'viso' ? 1.5 : 0.9], txt, dove === 'viso' ? 17 : 40) }
    yield scatto('nel gioco')
  },
  *zoppo(attrezzo = 'sci') { // chi si è fatto male, piano e poi più forte: la gamba in due momenti del passo, il braccio, il fianco
    const P = posto('pista', [0.1, 0.25], 80); via(P, 3, attrezzo); const mie = base.braccia; base.braccia = undefined; if (attrezzo === 'tavola') yield* carica()
    for (const [dove, lato, v, n] of [['niente', 1, 3, 1], ['gamba', 1, 2.5, 2], ['gamba', -1, 9, 1], ['braccio', 1, 3, 1], ['fianco', -1, 3, 1]]) { via(P, v, attrezzo); const d = D(); d.male = null; passi(8); d.eventi.length = 0; if (dove !== 'niente') (await_()).ferisci(d, { dove, lato, quanto: 0.9, sangue: false }); passi(70, () => { d.v = v })
      for (let i = 0; i < n; i++) { passi(17, () => { d.v = v }); __s.scena.evid.f = 0; yield daQui(attrezzo === 'tavola' ? [3.2, 0.8, 1.3] : [1.1 * lato, 3.2, 1.1], [0, 0, 0.85], `${dove} ${lato > 0 ? 'destra' : 'sinistra'} a ${v} m/s`, 40) } }
    base.braccia = mie
  }, *zoppotavola() { yield* LISTA.zoppo('tavola') },
  *caduta() { via(posto('fuori', [0.2, 0.42], 60), 13); passi(30); (await_()).cadi(D(), 'busto'); for (const n of [12, 18, 24, 40, 60]) { passi(n); yield scatto() } yield daQui([-4, 3.4, 2.2], [-3, 0, 0], 'solco') },
}
// la forma del corpo nella neve: a terra, da sopra, e quello che resta quando ci si è rialzati
function* stampo(tipo, modi, attrezzo) {
  for (const m of modi) { const P = posto(tipo, [0.2, 0.42], 60); via(P, 11, attrezzo); passi(25); D().modo = m; D().immune = 0; (await_()).cadi(D(), 'busto', 1); D().modo = undefined
    for (const q of [0.55, 1.15, 1.9]) { while (D().caduta && D().caduta.t < q) passi(1); yield scatto() }
    const d = D(), x = d.x, z = d.z, r = d.corsa ?? d.rotta, fx = Math.sin(r), fz = -Math.cos(r); while (D().caduta) passi(1); passi(70)
    yield fuori([x - fx * 2.2 + fz * 1.6, z - fz * 2.2 - fx * 1.6, 2.6], [x - fx * 0.6, z - fz * 0.6, 0], `${tipo} ${m} da vicino`); yield fuori([x - fx * 5 + fz * 4, z - fz * 5 - fx * 4, 4.2], [x - fx * 2, z - fz * 2, 0]) } }
const aTerraOra = (d) => { const h = (k) => M().altezza(d.x + Math.sin(d.rotta) * d.v * k, d.z - Math.cos(d.rotta) * d.v * k); d.y = h(0); d.aria = 0; d.vy = (h(1 / 60) - h(0)) * 60 } // sulla neve, col pendio che scende sotto
const carica = function* () { for (let i = 0; i < 60 && !(__s.scena.tu.tavola3d?.pronta && __s.scena.tu.tavola3d.lama.visible); i++) { passi(2); yield { aspetta: 500 } } for (let i = 0; i < 14; i++) { passi(2); scatto(''); yield { aspetta: 400 } } } // la tavola si carica nel tempo vero
const TAVOLATE = [['anca', 'pista', 5, 2, false], ['anca', 'pista', 5, 2, true], ['fianco', 'pista', 10, 5, false], ['schienata', 'pista', 11, 10, false], ['scorpione', 'pista', 14, 9, true], ['faccia', 'fuori', 13, 8, true], ['spalla', 'pista', 14, 8, false], ['stella', 'pista', 19, 9, true], ['tronco', 'pista', 19, 9, true]]
const CADUTE = [['scivolone piano', 'pista', [0.1, 0.25], 2, 0.3, 5, 0, 40], ['saltino storto', 'pista', [0.15, 0.3], 5, 1.4, 11, 1.2, 40], ['salto alto rigido', 'pista', [0.1, 0.25], 10, 5, 12, 0, 10], ['lungo e veloce', 'pista', [0.3, 0.5], 9, 4, 21, 0.9, 20], ['fresca, punte sotto', 'fuori', [0.2, 0.42], 8, 3, 13, 0, 8], ['fresca, ripido e veloce', 'fuori', [0.3, 0.6], 12, 7, 19, 1, 25]]
let caduta_ = null; Promise.all([import('/src/caduta.js'), import('/src/male.js'), import('/src/atterraggio.js')]).then((L) => { caduta_ = Object.assign({}, ...L) }); const await_ = () => caduta_
window.SCENE = { metti(n) { __ultimo = null; coda = (LISTA[n] ?? SCENE.altre[n])() }, prossimo() { const r = coda.next(); return r.done ? null : r.value }, altre: {}, posto, via, passi, scatto, daQui, comando: (c) => { comando = c }, D, M, LISTA }
const vecchio = window.avanza; window.avanza = () => { vecchio(); spia() }
