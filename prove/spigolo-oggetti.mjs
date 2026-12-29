// Gli oggetti di pista e l'attrezzatura visti in partita, prima e dopo: PORTA=5410 USCITE=cartella node prove/spigolo-oggetti.mjs prima|dopo [soggetto …]
// Il mondo è quello del gioco, con la luce e le passate del gioco (scena.ritrae). Ogni oggetto a 50 cm, 2 m, 10 m e alla distanza di gioco (camera a 1,9 m
// dalla neve, 20 m, 62 gradi). Seme, orologio, posto e camera sono uguali nelle due versioni. Quello che manca si annota in misure.json e non ferma niente.
// Il gioco si riavvia ogni OGNI oggetti (12) e dopo una foto nera, che si rifa' fino a tre volte: sui Mac virtuali la scheda grafica a volte cede.
// In USCITE/oggetti-<versione>: <soggetto>_<distanza>.jpg, un foglio ogni sei soggetti e misure.json. LIVELLO=ultra, L e A per la misura.
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const [versione, ...scelti] = process.argv.slice(2), E = process.env
if (!['prima', 'dopo'].includes(versione)) { console.error('Uso: node prove/spigolo-oggetti.mjs prima|dopo [soggetto …]'); process.exit(2) }
const DOVE = join(E.USCITE ?? 'prove/uscite/spigolo', 'oggetti-' + versione), L = +(E.L ?? 960), A = +(E.A ?? 640), DIST = { '50cm': 0.5, '2m': 2, '10m': 10, gioco: 20 }
mkdirSync(DOVE, { recursive: true })
const errori = [], scheda = [], mancano = {}, misure = {}, fatte = []; let b
const apri = async () => {
  await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
  const p = await b.newPage(); await p.setViewport({ width: L, height: A }); p.setDefaultTimeout(400000)
  p.on('pageerror', (e) => errori.push(e.stack?.split('\n').slice(0, 4).join(' | ') ?? String(e)))
  p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && (/Metal command buffer|context lost/i.test(m.text()) ? scheda : errori).push(m.text().slice(0, 700)))
  await p.evaluateOnNewDocument(() => { let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647 })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa' && document.body.dataset.vivo")
  await p.evaluate((n) => { const s = __s.scena; s.scegli(n); s.bloccaQualita = true; document.getElementById('giretto').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("window.__s.S?.R?.extra?.giochi && document.body.dataset.schermo === 'sci'")
  await p.waitForFunction("!document.body.classList.contains('sipario')", { polling: 250 }) // la schermata «Preparo Racines» si apre quando i pezzi sono pronti
  await new Promise((r) => setTimeout(r, 2500))
  const { nomi, manca } = await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, M = sc.ap, X = S.R.extra, G = X.gare, h = (x, z) => M.altezza(x, z), T = {}, manca = {}
    S.fase = 'foto'; if (sc.guardia) sc.guardia.spenta = true; sc.passo = () => {}; sc.disegna = () => {}; sc.tu.gruppo.visible = false
    const armi = await import('/src/armi-modelli.js')
    ;(await import('/src/sostanze.js')).regolaArredo?.({ fetta: 1e6 })
    const prova = (n, f) => { try { const q = f(); if (!q) throw Error('non c’è'); T[n] = q } catch (e) { manca[n] = e.message.slice(0, 200) } }
    const norma = ([x, z]) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l] }
    // x, z: il posto. da: da che parte si guarda. su: altezza del centro sulla neve. bordo: quanto sporge la superficie dal centro verso chi guarda.
    // vicino: { su, lato } il punto che si guarda a 50 cm, con lato in metri di fianco. y: quota del centro quando non sta sulla neve.
    const g = G.lista[0], a0 = G.posto(g, 0), a1 = G.posto(g, g.lunga), mezzo = Math.min(6.2, Math.max(4.4, g.w * 0.3)), P = X.pista?.posti ?? {}, Q = M.segni.quadri?.posti ?? {}
    const via = () => { G.lascia(); G.tregua = 1e9 }, arrivo = () => { G.lascia(); G.parti(g, { v: 0 }); G.segnaTempo?.('48,7') }
    prova('partenza', () => ({ x: a0.x, z: a0.z, su: 2.6, vicino: { su: 1.6, lato: mezzo, bordo: 0.55 }, da: [-a0.tx, -a0.tz], largo: 7, prima: via }))
    prova('partenza-piede', () => ({ x: a0.x + a0.tz * mezzo, z: a0.z - a0.tx * mezzo, su: 0.9, bordo: 0.5, vicino: { su: 0.5 }, da: [-a0.tx - a0.tz * 0.5, -a0.tz + a0.tx * 0.5], prima: via }))
    prova('arrivo', () => ({ x: a1.x, z: a1.z, su: 2.6, vicino: { su: 1.6, lato: mezzo, bordo: 0.55 }, da: [-a1.tx, -a1.tz], largo: 7, prima: arrivo }))
    prova('materassi', () => ({ x: a1.x + a1.tz * (mezzo + 2.1) + a1.tx * 2.85, z: a1.z - a1.tx * (mezzo + 2.1) + a1.tz * 2.85, su: 0.6, bordo: 0.3, vicino: { su: 0.6 }, da: [-a1.tx * 0.4 - a1.tz, -a1.tz * 0.4 + a1.tx], prima: arrivo }))
    // le discese hanno il portale di traliccio al posto dell'arco: la partenza si costruisce da sola quando la gara è vicina
    const gd = G.lista.find((q) => q.tipo === 'Discesa'), d0 = gd && G.posto(gd, 0), md = gd && Math.min(6.2, Math.max(4.4, gd.w * 0.3))
    prova('traliccio', () => gd && ({ x: d0.x, z: d0.z, su: 2.8, vicino: { su: 2.2, lato: md, bordo: 0.3 }, da: [-d0.tx, -d0.tz], largo: 7, prima: via }))
    prova('traliccio-piede', () => gd && ({ x: d0.x + d0.tz * md, z: d0.z - d0.tx * md, su: 0.9, bordo: 0.6, vicino: { su: 0.6 }, da: [-d0.tx - d0.tz * 0.5, -d0.tz + d0.tx * 0.5], prima: via }))
    prova('tabellone', () => ({ x: a1.x - a1.tz * (mezzo + 3.6) + a1.tx * 3.2, z: a1.z + a1.tx * (mezzo + 3.6) + a1.tz * 3.2, su: 2, bordo: 0.3, vicino: { su: 1.5 }, da: [-a1.tx + a1.tz * 0.4, -a1.tz - a1.tx * 0.4], prima: arrivo }))
    prova('podio', () => ({ x: a1.x + a1.tz * (mezzo + 4.4) + a1.tx * 9.5, z: a1.z - a1.tx * (mezzo + 4.4) + a1.tz * 9.5, su: 0.7, bordo: 1.1, vicino: { su: 0.5 }, da: [-a1.tx - a1.tz * 0.9, -a1.tz + a1.tx * 0.9], prima: arrivo }))
    prova('porta', () => () => { G.lascia(); G.parti(g, { v: 0 }); const o = G.attiva.porte.lista[1].o; o.visible = true; const q = G.posto(g, G.attiva.porte.lista[1].s); return { x: o.position.x, z: o.position.z, su: 0.9, bordo: 0.1, vicino: { su: 0.75, lato: 0.3 }, da: [-q.tx, -q.tz] } })
    const verso = (q) => { const v = M.piste.vicina(q.x, q.z), s = -Math.sign(v.lat); return { x: q.x, z: q.z, da: [v.tz * s - v.tx * 0.5, -v.tx * s - v.tz * 0.5] } }, mucchio = (d) => { const l = M.segni.mucchi.filter((m) => m.d === d); return verso(l[2] ?? l[0]) }
    prova('rete', () => ({ ...mucchio('reti'), su: 0.8, vicino: { su: 0.9 } })); prova('corda', () => ({ ...mucchio('corde'), su: 0.6, vicino: { su: 0.8 } }))
    const R = X.sorprese, salto = R.parco[1] ?? R.rampe[0], [box, tubo] = R.box, ins = R.parco[0]
    prova('trampolino', () => ({ x: salto.x, z: salto.z, su: 0.6, bordo: 2, da: [-salto.tx + salto.tz * 0.6, -salto.tz - salto.tx * 0.6], alto: 1.8 }))
    prova('trampolino-fianco', () => ({ x: salto.x, z: salto.z, su: 0.6, bordo: 2, vicino: { su: 0.6 }, da: [salto.tx * 0.5 + salto.tz, salto.tz * 0.5 - salto.tx] }))
    prova('box', () => ({ x: box.x, z: box.z, su: 0.3, bordo: 0.6, vicino: { su: 0.25 }, da: [-box.tx * 0.5 + box.tz, -box.tz * 0.5 - box.tx], alto: 1.4 }))
    prova('tubo', () => ({ x: tubo.x, z: tubo.z, su: 0.3, bordo: 0.4, vicino: { su: 0.3 }, da: [-tubo.tx * 0.5 + tubo.tz, -tubo.tz * 0.5 - tubo.tx], alto: 1.4 }))
    prova('snowpark', () => ({ x: ins.x - ins.tx * 16, z: ins.z - ins.tz * 16, su: 2.4, da: [-ins.tx, -ins.tz], largo: 7 }))
    prova('cubo', () => { const q = X.giochi.cubi.lista.find((q) => q.o?.visible !== false) ?? X.giochi.cubi.lista[1]; return { x: q.x, z: q.z, su: 1.06, bordo: 0.55, da: [-q.tx, -q.tz], cubi: true } })
    prova('pedana', () => { const q = X.giochi.pedane.lista[0]; return { x: q.x, z: q.z, su: 0.3, bordo: 3, vicino: { su: 0.12 }, da: [-q.tx, -q.tz], alto: 1.7 } })
    prova('pedana-ventola', () => { const q = X.giochi.pedane.lista[0]; return { x: q.x + q.tz * 2.4, z: q.z - q.tx * 2.4, su: 0.7, bordo: 0.4, vicino: { su: 0.7 }, da: [-q.tx, -q.tz] } })
    for (const [n, tipo, su, bordo] of [['panchina', 'panchina', 0.6, 0.35], ['cestino', 'cestino', 0.6, 0.3], ['rastrelliera', 'rastrelliera', 0.9, 0.3]]) prova(n, () => { const q = P[tipo][0]; return { x: q.x, z: q.z, da: q.da, su, bordo, vicino: { su: su * 0.9 } } })
    // sotto i piloni e davanti a una seggiola, dove passa davvero chi scia
    const seg = M.impianti.find((i) => i.nome === 'Enzian') ?? M.impianti.find((i) => i.tipo !== 'cabinovia'), pil = seg.piloni.slice(1, -1).find((q) => M.piste.vicina(q.x, q.z).margine > -25) ?? seg.piloni[2]
    prova('pilone-piede', () => ({ x: pil.x, z: pil.z, su: 1.5, bordo: 0.55, vicino: { su: 1.2 }, da: [-seg.ux - seg.uz * 0.7, -seg.uz + seg.ux * 0.7] }))
    prova('pilone-testa', () => ({ x: pil.x, z: pil.z, y: pil.y - 0.4, su: 0, bordo: 2, volo: true, da: [-seg.ux - seg.uz * 1.2, -seg.uz + seg.ux * 1.2] }))
    prova('seggiola', () => () => { const o = seg.veicoli.find((o) => o.count > 0), m = o.matrix.clone(); let meglio = 1e9, c = null; for (const v of seg.veicoli) for (let i = 0; i < v.count; i++) { v.getMatrixAt(i, m); const [, , , , , , , , , , , , x, y, z] = m.elements, d = Math.hypot(x - pil.x, z - pil.z); if (d < meglio) { meglio = d; c = [x, y, z] } } if (!o || !c) throw Error('nessuna seggiola'); return { x: c[0], z: c[2], y: c[1] - 2.3, su: 0, bordo: 0.9, volo: true, da: [seg.ux + seg.uz * 0.8, seg.uz - seg.ux * 0.8] } })
    T.seggiola && (T.seggiola.presso = [pil.x, pil.z])
    // le pietre più grosse vicino alla pista: un masso di massi.js e un affioramento di rocce.js
    const L0 = M.paesaggio, pietre = []; for (const w of M.piste.piste ?? M.M.piste) for (let k = 0; k < w.p.length; k += 8) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = Math.floor(w.p[k][0] / 80) + i, c = Math.floor(w.p[k][1] / 80) + j; if (!L0.massiPer.has(c * 4096 + a)) pietre.push([a, c]) }
    for (const [a, c] of pietre.slice(0, 160)) { L0.semina(a, c); L0.affiora?.(a, c) }
    const scegliPietra = (mappa, passo, min, max) => { let m = null, voto = 1e9; for (const f of mappa?.values() ?? []) for (let k = 0; k + 3 < f.length; k += passo) { const s = f[k + 3]; if (s < min || s > max) continue; const v = M.piste.vicina(f[k], f[k + 2]), q = Math.abs(v.margine + 12) + (M.coperto(f[k], f[k + 2]) > 0.1 ? 40 : 0); if (q < voto) { voto = q; m = { x: f[k], z: f[k + 2], s } } } return m }
    prova('masso', () => { const q = scegliPietra(L0.massiPer, 7, 0.7, 1.8); return { ...verso(q), su: q.s * 0.4, bordo: q.s * 0.9, vicino: { su: q.s * 0.3 } } })
    prova('roccia', () => { const q = scegliPietra(L0.affioraPer, 13, 0.8, 8); return { ...verso(q), su: Math.min(2, q.s * 0.4), bordo: q.s, vicino: { su: 0.6 } } })
    prova('sassi', () => { const z = M.piste.piste ?? M.M.piste; let m = null; for (const w of z) for (let k = 0; k < w.p.length; k += 6) for (const l of [22, -22]) { const [x, y] = w.p[k], [a, c] = w.p[Math.min(w.p.length - 1, k + 1)], q = Math.hypot(a - x, c - y) || 1, X = x - (c - y) / q * l, Z = y + (a - x) / q * l, f = M.urti.sassi.semina(Math.floor(X / 8), Math.floor(Z / 8)); if (f.length && (!m || f.length > m.n) && M.coperto(X, Z) < 0.05 && !L0.sagome?.dentro(f[0], f[2], 5) && Math.hypot(h(X + 1, Z) - h(X - 1, Z), h(X, Z + 1) - h(X, Z - 1)) < 0.9) m = { x: f[0], z: f[2], n: f.length } } return { ...verso(m), su: 0.1, bordo: 0.1, alto: 1.2 } })
    // l'attrezzatura: lo zaino addosso a chi gioca, le armi appoggiate nell'aria della pista, di fianco
    const d = S.d, io = sc.tu.gruppo.position, av = [Math.sin(d.rotta), -Math.cos(d.rotta)]
    prova('zaino', () => ({ x: io.x, z: io.z, y: io.y + 1.15, su: 0, bordo: 0.32, da: [-av[0] + av[1] * 0.35, -av[1] - av[0] * 0.35], tu: true }))
    prova('zaino-fianco', () => ({ x: io.x, z: io.z, y: io.y + 1.15, su: 0, bordo: 0.25, da: [-av[0] * 0.5 - av[1], -av[1] * 0.5 + av[0]], tu: true }))
    const banco = lungoPista(4), gruppi = {}
    function lungoPista(i) { const w = (M.piste.piste ?? M.M.piste)[0].p, [x, z] = w[i], [a, c] = w[i + 1], [tx, tz] = norma([a - x, c - z]); return { x, z, tx, tz } }
    for (const id of ['caccia', 'doppietta', 'biathlon', 'neve', 'pistola', 'granata', 'granataNeve', 'botti']) {
      const o = armi.modello(id); await o.userData.pronto.catch((e) => { manca['arma-' + id] = String(e).slice(0, 120) }); if (manca['arma-' + id]) continue
      const G0 = []; o.updateMatrixWorld(true); o.traverse((q) => { if (q.isMesh) { q.geometry.computeBoundingBox(); G0.push(q.geometry.boundingBox.clone().applyMatrix4(q.matrixWorld)) } }); const c = G0.slice(1).reduce((a, q) => a.union(q), G0[0]).getCenter(o.position.clone()), t = new o.constructor(); o.position.copy(c).negate(); t.add(o); t.position.set(banco.x, h(banco.x, banco.z) + 1.15, banco.z); t.rotation.y = Math.atan2(banco.tz, -banco.tx) + Math.PI; t.visible = false; M.scena.add(t); gruppi[id] = t
      prova('arma-' + id, () => ({ x: banco.x, z: banco.z, su: 1.15, bordo: 0.05, da: [-banco.tx, -banco.tz], arma: id }))
    }
    window.OGG = { T, gruppi }; return { nomi: Object.keys(T), manca }
  })
  Object.assign(mancano, manca); return [p, nomi]
}
try {
  let [p, nomi] = await apri(), daAvvio = 0; const OGNI = +(E.OGNI ?? 12)
  for (const n of nomi) {
    if (scelti.length && !scelti.some((q) => (q.endsWith('*') ? n.startsWith(q.slice(0, -1)) : n === q))) continue
    if (daAvvio++ >= OGNI) { [p] = await apri(); daAvvio = 1 }
    const t0 = Date.now()
    for (let volta = 1; volta < 4; volta++) try {
      misure[n] = {}; delete mancano[n]
      for (const [nd, dist] of Object.entries(DIST)) {
        const r = await p.evaluate(async (n, nd, dist) => {
          const { T, gruppi } = window.OGG, sc = __s.scena, M = sc.ap, X = __s.S.R.extra, c = sc.c; let q = T[n]
          const giro = (x, z, da, y) => { c.position.set(x + da[0] * 6, y, z + da[1] * 6); for (let k = 0; k < 4 || ((M.boschi?.coda?.length || M.segni.scorta?.coda) && k < 200); k++) M.aggiorna(c, { x, y: M.altezza(x, z), z }, 3 + Math.min(k, 3) * 0.016) }
          if (typeof q === 'function') { const w = q.presso ?? null; if (w) { M.prepara(...w); await M.pronto; giro(w[0], w[1], [1, 0], M.altezza(...w) + 5) } q = q(); T[n] = q; if (n === 'seggiola') T[n].presso = null }
          q.prima?.(); const l = Math.hypot(...q.da), ax = q.da[0] / l, az = q.da[1] / l, y0 = M.altezza(q.x, q.z), gioco = nd === 'gioco', vic = nd === '50cm' ? q.vicino ?? {} : {}, su = vic.su ?? q.su, lato = vic.lato ?? 0
          const X0 = q.x - az * lato, Z0 = q.z + ax * lato, yc = q.y ?? M.altezza(X0, Z0) + su, D = (nd === '2m' && q.largo ? q.largo : dist) + (vic.bordo ?? q.bordo ?? 0)
          // da dove non c'è niente in mezzo; da vicino non si gira
          const male = (a) => { const x = X0 + Math.sin(a) * D, z = Z0 + Math.cos(a) * D; let m = M.coperto(x, z) > 0.2 ? 6 : 0; const ya = q.volo ? yc : M.altezza(x, z) + 1.9; for (let t = 0.1; t < 0.9; t += 0.08) { const e = x + (X0 - x) * t, f = z + (Z0 - z) * t; if (ya + (yc - ya) * t - M.altezza(e, f) < 0.2) m += 2; if (M.coperto(e, f) > 0.2) m++; if ((1 - t) * D > 3 && M.urto(e, f)) m++ } return m }
          const A0 = Math.atan2(ax, az); let A1 = A0, m = D > 8 ? male(A0) : 0; if (m) for (const k of [0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15, 1.6, -1.6, 2.4, -2.4, 3.1]) { const w = male(A0 + k) + Math.abs(k) * 0.4; if (w < m) { m = w; A1 = A0 + k } }
          const x = X0 + Math.sin(A1) * D, z = Z0 + Math.cos(A1) * D, terra = M.altezza(x, z), y = gioco ? terra + 1.9 : q.volo || q.y !== undefined ? Math.max(terra + 0.4, yc + D * 0.1) : Math.max(terra + (nd === '50cm' ? 0.3 : q.alto ?? 1.55), yc + (nd === '50cm' ? 0.16 : 0.1))
          if (window.ULTIMO !== n) { M.prepara(q.x, q.z); await M.pronto; M.prepara(q.x, q.z); window.ULTIMO = n; await new Promise((r) => setTimeout(r, 60)) }
          for (const [k, g] of Object.entries(gruppi)) g.visible = k === q.arma
          sc.tu.gruppo.visible = !!q.tu
          for (const s of [...X.segnali.partenze, ...X.segnali.stelle, X.segnali.parco, X.segnali.porta, X.segnali.arrivo, ...X.giochi.segni]) if (s) s.visible = false
          X.segnali.passo(0.4, { x, z, y: 1e5, v: 0, rotta: 0 })
          if (q.cubi) { const Q = X.giochi.cubi, o = Q.o; let k = 0; for (const f of Q.finezze) f.k = 0; for (const u of Q.lista) { if (Math.hypot(q.x - u.x, q.z - u.z) > 200) continue; o.position.set(u.x, u.y + 1.06, u.z); o.rotation.set(0.16, u.fase, 0.12); o.scale.setScalar(1); o.updateMatrix(); const f = Q.finezze[Math.hypot(x - u.x, z - u.z) < 24 ? 0 : 1]; f.neve.setMatrixAt(f.k, o.matrix); f.ghiaccio.setMatrixAt(f.k++, o.matrix); Q.alone.setMatrixAt(k++, u.piatto) } for (const f of Q.finezze) for (const m of [f.neve, f.ghiaccio]) { m.count = f.k; m.visible = f.k > 0; m.instanceMatrix.needsUpdate = true } Q.alone.count = k; Q.alone.instanceMatrix.needsUpdate = true }
          X.giochi.pedane?.vedi?.({ x, z }); X.pista?.vedi?.(x, z)
          for (const s of [...X.segnali.partenze, ...X.segnali.stelle, X.segnali.parco, X.segnali.porta, X.segnali.arrivo, ...X.giochi.segni]) if (s) s.visible = false
          c.up.set(0, 1, 0); c.fov = gioco ? 62 : nd === '50cm' ? 60 : 46; c.near = nd === '50cm' ? 0.03 : 0.1; c.far = 32000; c.aspect = innerWidth / innerHeight; c.position.set(x, y, z); c.lookAt(X0, yc, Z0); c.updateProjectionMatrix(); c.updateMatrixWorld(); M.scena.updateMatrixWorld()
          for (let k = 0; k < 4 || ((M.boschi?.coda?.length || M.segni.scorta?.coda) && k < 200); k++) M.aggiorna(c, { x: q.x, y: y0, z: q.z }, 3 + Math.min(k, 3) * 0.016)
          M.contatti.aggiorna(q.x, q.z, true); sc.r.shadowMap.needsUpdate = true; sc.r.info.autoReset = false
          let i = null; for (let k = 0; k < 8; k++) { sc.r.info.reset(); sc.ritrae(); i = { triangoli: sc.r.info.render.triangles, chiamate: sc.r.info.render.calls, geometrie: sc.r.info.memory.geometries, tessere: sc.r.info.memory.textures } }
          const k = document.createElement('canvas'); k.width = 32; k.height = 20; const g2 = k.getContext('2d'); g2.drawImage(sc.r.domElement, 0, 0, 32, 20); const pt = g2.getImageData(0, 0, 32, 20).data; let luce = 0; for (let j = 0; j < pt.length; j += 4) luce += pt[j] + pt[j + 1] + pt[j + 2]
          return { nera: luce / 1920 < 4 || sc.r.getContext().isContextLost(), i, camera: [x, y, z].map((v) => +v.toFixed(2)), guarda: [X0, yc, Z0].map((v) => +v.toFixed(2)), foto: sc.r.domElement.toDataURL('image/jpeg', 0.92).split(',')[1] }
        }, n, nd, dist)
        if (r.nera) throw Error('foto nera a ' + nd)
        writeFileSync(join(DOVE, `${n}_${nd}.jpg`), Buffer.from(r.foto, 'base64')); misure[n][nd] = { ...r.i, camera: r.camera, guarda: r.guarda }
      }
      fatte.push(n); console.log(n, ((Date.now() - t0) / 1000).toFixed(1) + ' s', Math.round(misure[n].gioco.triangoli / 1000) + 'k triangoli', misure[n].gioco.chiamate, 'chiamate'); break
    } catch (e) {
      mancano[n] = e.message.split('\n')[0].slice(0, 300); console.log('manca', n, 'tentativo', volta, mancano[n]); if (!/foto nera|closed|detached|crash/i.test(mancano[n])) break
      ;[p] = await apri(); daAvvio = 1
    }
  }
  // i fogli: sei oggetti per foglio, le quattro distanze in riga
  const f = await b.newPage(); for (let i = 0; i < fatte.length; i += 6) {
    const righe = fatte.slice(i, i + 6).map((n) => `<p>${n}</p>` + Object.keys(DIST).map((d) => `<img src="data:image/jpeg;base64,${readFileSync(join(DOVE, `${n}_${d}.jpg`)).toString('base64')}">`).join('')).join('')
    await f.setViewport({ width: 2000, height: 600 }); await f.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#10151d}p{grid-column:1/5;margin:4px 8px 0;font:600 20px sans-serif;color:#fff}img{width:100%;display:block}</style>${righe}`)
    await f.screenshot({ path: join(DOVE, `foglio-${1 + i / 6}.jpg`), type: 'jpeg', quality: 84, fullPage: true })
  }
} finally {
  writeFileSync(join(DOVE, 'misure.json'), JSON.stringify({ versione, livello: E.LIVELLO ?? 'ultra', mancano, errori, scheda, misure }, null, 1)); await b?.close()
}
console.log(fatte.length, 'oggetti,', Object.keys(mancano).length, 'mancano', mancano, errori.length, 'errori', errori.slice(0, 5))
if (!fatte.length || (versione === 'dopo' && errori.length)) process.exit(1)
