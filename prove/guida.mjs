// Guida, aiuto, partenze, fantasma: passo fisso dentro il mondo vero, senza muovere il corpo. PORTA=5452 node prove/guida.mjs (server acceso)
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); p.setDefaultNavigationTimeout(150000); p.setDefaultTimeout(150000); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 0.5 })
p.on('pageerror', (e) => console.log('ERR', e.stack.split('\n').slice(0, 4).join(' | ')))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo", { timeout: 120000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti", { timeout: 300000 })
const esito = await p.evaluate(async (solo) => {
  const { incontri } = await import('/src/avventura.js'), { mete } = await import('/src/guida.js'), { Aiuto } = await import('/src/aiuto.js'), { Fantasmi, Traccia, Rivale } = await import('/src/fantasma.js')
  const S = __s.S, X = S.R.extra, G = X.guida, gare = X.gare, d = S.d, dt = 1 / 60, righe = [], errori = [], M = S.R.mondo
  S.fase = 'prova'; S.demo = false; d.cade = true; G.spento = false
  const memoria = {}, dove = { getItem: (k) => memoria[k] ?? null, setItem: (k, v) => { memoria[k] = v } }; gare.fantasmi = new Fantasmi(dove)
  const detti = [], muto = { c: null, nota() {}, botta() {}, bene() {}, correggi() {} }, fatti = []
  const A = { moneta() {}, avviso: (t, k, ms, q) => detti.push([t, q]), voce: { di() {} }, suono: muto, riquadro: document.getElementById('garaBox'), record: {}, salva() {}, stelle() {}, mano: () => null, fatto: (t, q) => fatti.push([t, q]) }
  let ora = 1000
  const corpo = (gambe = 0, piega = 48) => { const s = Math.sign(gambe); return { t: (ora += 1000 / 60), piegaS: piega, piegaD: piega, gambe, busto: -s * 4, angolazione: gambe + s * 4, spalle: 0, bustoAvanti: 30, caricoD: 0.5 - s * 0.22, giroSpalle: 0, base: 0.85, largo: 1, lato: 0, asseGinocchia: 1, manoS: { alta: 0.4, v: 1, larga: 0.1 }, manoD: { alta: 0.4, v: 1, larga: 0.1 }, spostato: 0, visto: 1, polsiSu: false, braccia: { sopraS: [-0.2, -0.8, 0.5], sopraD: [0.2, -0.8, 0.5], sottoS: [0, -0.2, 0.95], sottoD: [0, -0.2, 0.95] } } }
  const ok = (nome, si, note = '') => { righe.push(`${si ? 'ok ' : 'NO '} ${nome}${note ? ' · ' + note : ''}`); if (!si) errori.push(nome) }
  for (const n of S.gente.lista) { n.vivo = false; n.g.visible = false } S.gente.semina = () => false
  const aiuto = new Aiuto({ livello: 'medio' })
  const passo = (m) => { S.m = m; const e = S.giro.passo(m, dt); if (!S.giro.salita) { aiuto.passo(dt, d); incontri(S, dt, A) } d.eventi.length = 0; return e }
  const pro = { gare: {}, vie: {}, piste: {}, trick: {} }

  if (!solo || solo === 'guida') { // ── da ogni cima, senza muoversi, si arriva alla meta
    const t0 = performance.now(); G.rete.campo([{ x: 0, z: 0 }]); righe.push(`   rete: ${G.rete.X.length} punti, ${G.piste.length} piste, un calcolo ${(performance.now() - t0).toFixed(1)} ms`)
    for (const tipo of ['gara', 'via', 'salto', 'impianto', 'pista']) {
      let arrivati = 0, senza = 0; const persi = []
      for (const imp of M.impianti) {
        S.giro.parti(imp); X.giochi.percorsi.lascia(); gare.lascia(); gare.tregua = 1e9; X.giochi.percorsi.tregua = 1e9; d.caduta = null; G.chiave = null; G.corsa = null
        G.cerca(`${tipo}${imp.nome}`, mete(tipo, { extra: X, mondo: M, piste: G.piste, pro })); let fatta = false, riporti = 0, nome = '', t = 0
        for (; t < 60 * 420; t++) {
          if (S.giro.salita) { S.giro.salita.s = S.giro.salita.imp.L; passo(corpo()); continue }
          if (t % 12 === 0) { G.guarda(d); if (!G.strada) { senza++; break } nome = G.strada.meta.nome }
          passo(corpo()); const q = G.strada?.meta; if (q && Math.hypot(q.x - d.x, q.z - d.z) < 14) { fatta = true; break }
          const via = G.perso(dt, d, { margine: d.dove?.margine ?? 0, frena: false, occupato: !!S.giro.salita }); if (via) { riporti++; S.giro.vai(...via) }
        }
        if (fatta) arrivati++; else persi.push(`${imp.nome}→${nome} ${G.strada ? Math.round(G.strada.lunga) + ' m' : ''}`)
      }
      ok(`guida: verso «${tipo}» si arriva da ogni cima`, arrivati === M.impianti.length - (tipo === 'via' ? 1 : 0) /* alla Malga Calice non ci sono: il gioco propone altro */, `${arrivati}/${M.impianti.length} ${senza ? 'senza strada ' + senza : ''} ${persi.join(', ')}`)
    }
    d.metti(...M.impianti[0].valle.map((v) => v + 170), 0); d.v = 0; let via = null, t = 0; for (; t < 60 * 30 && !via; t++) via = G.perso(dt, d, { margine: -30, frena: false, occupato: false }); ok('perso fuori pista: si torna in pista', !!via && M.piste.vicina(via[0], via[1]).margine > 0, `dopo ${(t / 60).toFixed(0)} s`)
  }

  if (!solo || solo === 'giganti') { // ── i Giganti di Pietra senza curvare: prima 4 cadute, adesso l'aiuto si accorge
    const V = X.giochi.percorsi.lista.find((v) => v.id === 'sassi')
    for (const [livello, massimo] of [['base', 1], ['medio', 2]]) {
      aiuto.io = { livello }; gare.lascia(); gare.tregua = 1e9; X.giochi.percorsi.lascia(); X.giochi.percorsi.tregua = 0; S.giro.vai(...X.giochi.percorsi.davanti(V, 20)); d.v = 8; let cadute = 0, giu = false, t = 0
      for (; t < 60 * 120; t++) { passo(corpo()); if (d.caduta && !giu) cadute++; giu = !!d.caduta; if (fatti.at(-1)?.[0] === 'via') break }
      ok(`Giganti di Pietra senza curvare (${livello})`, cadute <= massimo && t < 60 * 75, `${cadute} cadute, ${(t / 60).toFixed(0)} s, aiuto ${aiuto.k}`); fatti.length = 0
    }
  }

  if (!solo || solo.startsWith('gare')) { // ── le gare: dritto, e fra le porte come chi scia
    const timone = (g, bravo) => { const Q = gare.attiva, P = gare.proietta(g, d.x, d.z, Q.s), q = Q.porte.lista[Q.i]; const s = P.s + 9 + d.v * 0.55, l = q ? (q.s - P.s < 40 ? q.l + q.verso * 2 : 0) : 0, D = gare.posto(g, s), x = D.x + D.tz * l, z = D.z - D.tx * l, a = Math.atan2(x - d.x, d.z - z) - d.rotta, e = Math.atan2(Math.sin(a), Math.cos(a)); const K = bravo ? 26 : 14; return corpo(Math.max(-K, Math.min(K, e * (bravo ? 45 : 30))), bravo ? 62 : 46) }
    for (const livello of ['base', 'medio', 'esperto'].filter((l) => !solo.includes(':') || solo.endsWith(l))) { const out = []; for (const g of gare.lista) { gare.livello = livello; aiuto.io = { livello }; const r = []; for (const come of ['dritto', 'scia', 'bravo']) {
      X.giochi.percorsi.tregua = 1e9; const P = gare.posto(g, -3); S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); gare.allinea(g); detti.length = 0; let t = 0
      for (; t < 60 * 260; t++) { passo(gare.attiva && come !== 'dritto' ? timone(g, come === 'bravo') : corpo()); const m = detti.find((q) => q[1]?.medaglia); if (m) { r.push(`${m[1].medaglia.nome[0]}${m[1].medaglia.tempo.replace(' s', '')} ${m[1].medaglia.porte}`); break } if (!gare.attiva && !gare.griglia) { r.push('persa'); break } }
    } out.push([g.nome.slice(0, 16), Math.round(g.lunga), 'bravo', g.bravo.toFixed(1), 'soglie', ...gare.soglie(g), '|', ...r].join(' ')) } righe.push(`   ${livello}\n      ` + out.join('\n      ')) }
  }

  if (!solo || solo === 'fantasma') { // ── il fantasma ripete la discesa, il rivale rispetta il tempo
    const g = gare.lista[0], P = gare.posto(g, -3); gare.livello = 'medio'; memoria['spigolo-fantasmi'] = undefined; gare.fantasmi = new Fantasmi(dove); X.giochi.percorsi.tregua = 1e9
    const corri = () => { S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); gare.allinea(g); detti.length = 0; const via = []; let rif = null; for (let t = 0; t < 60 * 260; t++) { passo(corpo()); if (gare.attiva) { rif = gare.attiva.rif; if (t % 30 === 0) via.push([gare.attiva.t, d.x, d.z]) } if (detti.some((q) => q[1]?.medaglia)) break } return { via, rif, conti: detti.filter((q) => /^[123]$/.test(q[0])).length, parziali: detti.filter((q) => /^[+−]/.test(q[0])).length } }
    const uno = corri(); ok('gara: tre, due, uno e due parziali', uno.conti === 3 && uno.parziali === 2); ok('prima volta: c’è un rivale', !uno.rif.mio && uno.rif.medaglia === 1)
    const F = new Fantasmi(dove).leggi(g.nome); ok('fantasma: salvato e riletto', F instanceof Traccia, `${(memoria['spigolo-fantasmi'].length / 1024).toFixed(1)} kB`)
    const lontano = Math.max(...uno.via.map(([t, x, z]) => { const q = F.a(t); return Math.hypot(q.x - x, q.z - z) })); ok('fantasma: passa dove eri passato tu', lontano < 1.2, `${lontano.toFixed(2)} m`)
    const due = corri(); ok('seconda volta: corri contro te stesso', !!due.rif.mio)
    const R = uno.rif, L = gare.porte(g), dentro = L.lista.every((q) => { const l = R.l(q.s), u = (l - q.l) * q.verso; return u > -0.2 && u < 4.5 }); S.R.mondo.scena.remove(L.o)
    ok('rivale: arriva quando deve e passa tutte le porte', Math.abs(R.s(R.t) - g.lunga) < 0.5 && Math.abs(R.tempo(g.lunga / 2) - R.t / 2) < 3 && dentro)
    dove.setItem('spigolo-fantasmi', '{"' + g.nome + '":{"t":3,"k":[1,2]}}'); ok('fantasma rovinato: come se non ci fosse', new Fantasmi(dove).leggi(g.nome) === null); dove.setItem('spigolo-fantasmi', 'zzz'); ok('memoria rovinata: si riparte', new Fantasmi(dove).leggi('x') === null)
  }

  if (!solo || solo === 'aiuto') { // ── l'aiuto sale cadendo e scende sciando
    const io = { livello: 'medio' }, a = new Aiuto(io), q = { v: 10 }; a.passo(dt, q); const k0 = a.k; q.caduta = { causa: 'interno' }; for (let i = 0; i < 60; i++) a.passo(dt, q); const k1 = a.k; q.caduta = null
    ok('aiuto: una caduta lo alza una volta sola', Math.abs(k1 - k0 - 0.14) < 0.001, `${k0} → ${k1}`); for (let i = 0; i < 60 * 120; i++) a.passo(dt, q); ok('aiuto: sciando pulito scende', a.k < k1 - 0.15 && a.k >= 0, `${a.k}`)
    for (let k = 0; k < 20; k++) { q.caduta = { causa: 'interno' }; a.passo(dt, q); q.caduta = null; a.passo(dt, q) } ok('aiuto: ha un tetto', a.k === 0.85); io.livello = 'esperto'; ok('aiuto: cambiando livello riparte', a.k === 0)
  }
  return { righe, errori }
}, process.env.SOLO ?? '')
console.log(esito.righe.join('\n')); console.log(esito.errori.length ? `${esito.errori.length} NO` : 'TUTTO BENE')
await b.close(); process.exit(esito.errori.length ? 1 : 0)
