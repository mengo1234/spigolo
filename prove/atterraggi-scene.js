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
const trovati = new Map()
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
    if (ok && (q += bosco ? alb * bosco : -alb) > voto) { voto = q; meglio = [x0, z0, rot0] }
  }
  trovati.set(chiave, meglio); return meglio
}
let coda = null
const passi = (n, f) => { for (let i = 0; i < n; i++) { f?.(); avanza() } }
const scatto = (dice) => { window.__scatta = true; avanza(); const u = __s.scena.r.domElement.toDataURL('image/jpeg', 0.92); window.__scatta = false; return { foto: u, dice } }
function via([x, z, r], v, attrezzo = 'sci') {
  const S = __s.S, d = D(), s = __s.scena; comando = {}; d.caduta = null; d.trick = null; d.attrezzo = attrezzo; d.guardia = 'regular'; d.tonfo = null; S.giro.vai(x, z, r); d.v = v; d.cade = true; d.immune = 0; d.via = null
  M().aggiornaNeve(x, z, true); M().prepara(x, z); M().contatti.aggiorna(x, z, true); s.salta = true; s.fxAp.tr.svuota(); s.fxAp.solchi?.svuota(); avanza()
}
/** Il salto: si parte, si stacca con questa spinta, e dal tocco si fotografa ai tempi dati (secondi; negativi = prima). */
function* salto(tipo, { pend: g = [0.2, 0.42], v = 12, spinta = 5, tempi = [-0.12, 0.05, 0.13, 0.25, 0.45, 0.8, 1.4, 2.4], attrezzo, m = {}, bosco = 0, dietro = true }) {
  const P = posto(tipo, g, 70, bosco); if (!P) throw new Error('nessun posto per ' + tipo); via(P, v, attrezzo); comando = m; passi(50); const d = D(); d.spinta = spinta; passi(3)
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
const LISTA = {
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
  pista: () => salto('pista', {}), fresca: () => salto('fuori', {}), tavola: () => salto('fuori', { attrezzo: 'tavola' }), 'tavola-pista': () => salto('pista', { attrezzo: 'tavola' }),
  grande: () => salto('fuori', { spinta: 8, v: 14 }), male: () => salto('fuori', { spinta: 8, v: 14, m: { piegaS: 4, piegaD: 4 }, tempi: [-0.1, 0.1, 0.3, 0.6, 1, 1.6, 2.4, 3.2] }),
  *curva() { via(posto('fuori', [0.25, 0.5], 60), 13); const c = (k) => { comando = { gambe: 15 * k, angolazione: 14 * k, caricoD: k > 0 ? 0.2 : 0.8 } }; passi(40); for (const k of [1, -1, 1]) { c(k); passi(26); yield scatto(`affondo ${(100 * D().affondo).toFixed(0)} cm`); passi(26) } yield daQui([-9, 3.4, 2.4], [-3, 0, 0], 'tracce') },
  *'curva-pista'() { via(posto('pista', [0.25, 0.5], 60), 16); const c = (k) => { comando = { gambe: 15 * k, angolazione: 14 * k, caricoD: k > 0 ? 0.2 : 0.8 } }; passi(40); for (const k of [1, -1, 1]) { c(k); passi(26); yield scatto(); passi(26) } yield daQui([-9, 3.4, 2.4], [-3, 0, 0], 'tracce') },
  *frenata() { via(posto('pista', [0.2, 0.42], 60), 15); passi(20); comando = { lato: 70 }; for (const n of [16, 16, 24]) { passi(n); yield scatto() } passi(60); yield daQui([-1.5, 3.4, 1.9], [-3, 0, 0], 'mucchio') },
  *'frenata-fresca'() { via(posto('fuori', [0.2, 0.42], 60), 13); passi(20); comando = { lato: 70 }; for (const n of [16, 16, 24]) { passi(n); yield scatto() } passi(60); yield daQui([-1.5, 3.4, 1.9], [-3, 0, 0], 'mucchio') },
  *caduta() { via(posto('fuori', [0.2, 0.42], 60), 13); passi(30); (await_()).cadi(D(), 'busto'); for (const n of [12, 18, 24, 40, 60]) { passi(n); yield scatto() } yield daQui([-4, 3.4, 2.2], [-3, 0, 0], 'solco') },
}
let caduta_ = null; import('/src/caduta.js').then((m) => { caduta_ = m }); const await_ = () => caduta_
window.SCENE = { metti(n) { __ultimo = null; coda = (LISTA[n] ?? SCENE.altre[n])() }, prossimo() { const r = coda.next(); return r.done ? null : r.value }, altre: {}, posto, via, passi, scatto, daQui, comando: (c) => { comando = c }, D, M, LISTA }
const vecchio = window.avanza; window.avanza = () => { vecchio(); spia() }
