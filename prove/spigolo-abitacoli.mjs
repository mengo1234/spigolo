// Dentro l'abitacolo, nel gioco vero: PORTA=5410 USCITE=… node prove/spigolo-abitacoli.mjs prima|dopo [mezzo …]
// Per ogni mezzo si sale davvero e si fotografa quello che vede chi guida: di giorno in marcia, in curva, sotto la neve con la spazzola a metà, di sera coi fari. Da fuori le stesse camere sulle due versioni.
// SOLO='fermo|mani|sera$': soltanto quelle foto.
// Alla fine i millisecondi: da fuori, da dentro, da dentro senza specchi. Un processo per mezzo; una foto nera ferma il gruppo e lo si rifà.
import puppeteer from 'puppeteer-core'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const [versione, ...chiesti] = process.argv.slice(2), E = process.env; if (versione !== 'prima' && versione !== 'dopo') { console.error('Uso: node prove/spigolo-abitacoli.mjs prima|dopo [mezzo …]'); process.exit(2) }
/** k: modello d'auto (macchine.json); m: mezzo della neve. */
const SCENE = { familiare: { k: 3 }, suv: { k: 4 }, gatto: { m: 'gatto0' }, soccorso: { m: 'motoslitta' }, sportiva: { m: 'sportiva' }, compatta: { k: 0 }, berlina: { k: 2 }, pickup: { k: 6 }, 'due-volumi': { k: 1 }, furgoncino: { k: 5 }, fuoristrada: { k: 7 } }
// prove/abitacoli-giro.txt: finché c'è, il giro sui Mac guarda solo i mezzi scritti lì
const scelti = versione === 'dopo' && existsSync('prove/abitacoli-giro.txt') ? readFileSync('prove/abitacoli-giro.txt', 'utf8').trim().split(/\s+/) : null, nomi = chiesti.length ? chiesti : scelti ?? (versione === 'prima' ? ['gatto'] : ['gatto', 'soccorso', 'familiare', 'suv', 'compatta', 'berlina']); for (const n of nomi) if (!SCENE[n]) { console.error('Mezzo sconosciuto', n); process.exit(2) }
const cartella = `${E.USCITE ?? 'prove/uscite/spigolo'}/abitacoli-${versione}`, t0 = Date.now(), errori = [], manca = [], misure = {}; mkdirSync(cartella, { recursive: true })
// prove/abitacoli-studio.txt: finché c'è, il giro fotografa nello studio dei soli mezzi (prove/mezzi-studio.mjs) le viste scritte lì, senza caricare il gioco
if (!E.GRUPPO && !chiesti.length && existsSync('prove/abitacoli-studio.txt')) { if (versione === 'prima') process.exit(0); const r = spawnSync(process.execPath, ['prove/mezzi-studio.mjs', 'studio', ...readFileSync('prove/abitacoli-studio.txt', 'utf8').trim().split(/\s+/)], { stdio: 'inherit', timeout: 40 * 60e3, env: { ...E, PORTA: '', FOTO: cartella, ANGOLO: E.ANGOLO ?? 'swiftshader' } }); process.exit(r.status ?? 1) }
if (!E.GRUPPO) {
  const T = { versione, misure: {}, manca: [], errori: [] }; let restano = nomi
  for (const livello of [E.LIVELLO ?? 'ultra', 'alta']) { const da = restano; restano = []; for (const n of da) {
    if (Date.now() - t0 > (+E.MINUTI || (versione === 'prima' ? 6 : 36)) * 60e3) { restano.push(n); continue } const f = `${cartella}/${n}.json`; spawnSync(process.execPath, [process.argv[1], versione, n], { stdio: 'inherit', timeout: (+E.SECONDI || 480) * 1000, env: { ...E, GRUPPO: f, LIVELLO: livello } })
    const q = existsSync(f) ? JSON.parse(readFileSync(f)) : { misure: {}, manca: [], errori: ['nessun esito'], rifai: true }; rmSync(f, { force: true }); Object.assign(T.misure, q.misure); T.manca.push(...q.manca); T.errori.push(...q.errori.map((e) => `[${n} ${livello}] ${e}`)); if (q.rifai) restano.push(n) }
    if (!restano.length) break }
  T.manca.push(...restano.map((n) => n + ': non riuscita')); T.secondi = Math.round((Date.now() - t0) / 1000); writeFileSync(`${cartella}/misure.json`, JSON.stringify(T, null, 1)); console.log(JSON.stringify(T.misure)); console.log(`${T.secondi} s · mancano: ${T.manca.join(', ') || 'niente'}`)
  const gravi = T.errori.filter((e) => !/Metal command buffer|foto nera/.test(e)); if (T.errori.length) console.error([...new Set(T.errori)].slice(0, 14).join('\n')); process.exit(restano.length || gravi.length || (versione === 'dopo' && T.manca.length) ? 1 : 0)
}
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let rifai = false
try {
  const p = await b.newPage(); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: +(E.L ?? 1280), height: +(E.A ?? 720) })
  p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 500))); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS|\[(macchine|auto|persone)\]|^CICLO/i.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.evaluateOnNewDocument(() => { let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) } })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo')
  await p.evaluate((livello) => { try { __s.io.attrezzo = 'sci' } catch { /* versione vecchia */ } __s.scena.scegli(livello); __s.scena.bloccaQualita = true; document.querySelector('#aperta').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); await p.evaluate(() => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300) })
  await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')"); console.log(`avvio ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, M = sc.ap, d = S.d, X = S.R.extra; S.passi = null; window.__fermo = true; await new Promise((r) => setTimeout(r, 150)); try { X.gare.tregua = X.giochi.percorsi.tregua = 1e9; if (X.vivi) X.vivi.tregua = 1e9 } catch { /* non c'è */ }
    M.cielo.ora(11, 0); M.cielo.meteo('sereno', 0); document.body.classList.add('fotografia'); const Z = M.mezzi, V3 = sc.c.position.constructor, T = window.T = { S, sc, M, d, Z, X, c: { gas: 0, sterzo: 0, freno: false }, fissa: null, avvisi: [] }; let ora = performance.now() + 100
    const pilota = Z.passo.bind(Z); Z.passo = (dt, m) => { Object.assign(Z.c, T.c); Z.letto = true; return pilota(dt, m) }
    const guarda = sc.c.lookAt.bind(sc.c); sc.c.lookAt = (...a) => { if (!T.fissa) return guarda(...a); sc.c.position.set(...T.fissa.da); sc.c.up.set(0, 1, 0); if (sc.c.fov !== T.fissa.fov) { sc.c.fov = T.fissa.fov; sc.c.updateProjectionMatrix() } guarda(...T.fissa.a) }
    T.passo = () => { ora += 1000 / 30; try { __ciclo(ora) } catch (e) { if (!T.rotto) { T.rotto = 1; console.error('CICLO ' + e.stack) } } }
    T.muto = async (n, basta, attesa = 0, ogni = 0) => { const q = sc.disegna, vero = q.bind(sc); let i = 0; sc.disegna = (...a) => { if (ogni && i % ogni === 0) vero(...a) } /* ogni tanto si disegna davvero: i materiali nuovi si preparano solo così */; try { for (; i < n; i++) { T.passo(); if (attesa || i % 3 === 0) await new Promise((r) => setTimeout(r, attesa)); if (basta?.(i)) return i } } finally { sc.disegna = q } return n }
    T.metti = (x, z, r) => { d.caduta = null; S.giro.vai(x, z, r); d.v = 0; sc.salta = true; sc.trAp?.azzera(); M.prepara(x, z) }
    T.usa = () => Z.tasti({ x: 0, y: 0 }, new Set(['usa']), new Set(), new Set()); T.lascia = () => Z.tasti({ x: 0, y: 0 }, new Set(), new Set(), new Set())
    T.nera = () => { const k = document.createElement('canvas'); k.width = 32; k.height = 18; const x = k.getContext('2d'); x.drawImage(sc.r.domElement, 0, 0, 32, 18); const v = x.getImageData(0, 0, 32, 18).data; let luce = 0; for (let i = 0; i < v.length; i += 4) luce = Math.max(luce, v[i], v[i + 1], v[i + 2]); return luce < 24 || sc.r.getContext().isContextLost() }
    T.jpg = () => sc.r.domElement.toDataURL('image/jpeg', 0.92)
    T.calma = () => !sc.guardia || sc.guardia.libera ? (T.zitta = (T.zitta ?? 0) + 1) > 4 : (T.zitta = 0, false)
    /** Fermi finché la scheda sa disegnare tutto. */
    T.pronto = async () => { for (let i = 0; i < 200 && !T.calma(); i++) { T.passo(); await new Promise((r) => setTimeout(r, 20)) } }
    /** La camera di chi gioca, o una fissa nelle coordinate del mezzo; il tempo non passa. */
    T.foto = (da, a, fov) => { const c = sc.c, P = c.position.clone(), Q = c.quaternion.clone(), f = c.fov, n = c.near; if (da) { const g = T.q.visto.telaio; g.updateWorldMatrix(true, false); T.fissa = { da: g.localToWorld(new V3(...da)).toArray(), a: g.localToWorld(new V3(...a)).toArray(), fov }; sc.c.lookAt(...T.fissa.a); sc.c.updateMatrixWorld() } sc.disegna(0); const I = sc.r.info, r = { jpg: T.jpg(), nera: T.nera(), chiamate: I.render.calls, triangoli: I.render.triangles }; if (da) { T.fissa = null; c.position.copy(P); c.quaternion.copy(Q); c.fov = f; c.near = n; c.updateProjectionMatrix(); c.updateMatrixWorld() } return r }
    T.torna = () => { const { x, z, r } = T.casa, q = T.q; const tr = M.paese?.traffico; if (tr) tr.auto = tr.auto.filter((c) => { const via = Math.hypot(c.x - x, c.z - z) < 24; if (via && c.posto) c.posto.preso = null; return !via }); /* chi si era messo in coda dietro: tornando di colpo ci si finiva dentro */ q.f.metti(x, z, r, 0); if (q.quote) q.quote.k = 0; M.prepara(x, z); sc.salta = true; Object.assign(T.c, { gas: 0, sterzo: 0, freno: true }) }
    T.vista = (si) => { if (!Z.vista) return false; if (Z.vista.vuole !== si) Z.vista.cambia(); return true }
  })
  const salva = (n, r) => { if (!r) return; if (r.nera) { rifai = true; throw new Error('foto nera: ' + n) } const { jpg, nera: _, ...m } = r; void _; writeFileSync(`${cartella}/${n}.jpg`, Buffer.from(jpg.split(',')[1], 'base64')); misure[n] = { qualita: E.LIVELLO ?? 'ultra', ...m }; console.log('foto', n, misure[n].qualita) }
  for (const n of nomi) {
    const K = SCENE[n], fase = await p.evaluate(async (K) => {
      const { M, Z, d, sc, S } = T
      if (K.m) {
        const q = Z.lista.find((q) => q.nome.startsWith(K.m) && !q.perso); if (!q) return 'non c’è'; const o = S.gente.percorsi.filter((o) => o.lunga > 500)[0], [x, z] = o.p(200), [u, w] = o.p(206), r = Math.atan2(u - x, z - w); T.casa = { x, z, r }
        Z.sveglia(q); q.f.metti(x, z, r, 0); q.guidato = false; T.metti(x + Math.cos(r) * 2, z + Math.sin(r) * 2, r); await T.muto(12); Z.sali(q); await T.muto(150, () => Z.fase === 'guida'); T.q = Z.q; return Z.fase
      }
      const tr = M.paese.traffico, mac = M.paese.macchine; T.metti(256, -1340, 0); await T.muto(200, () => mac.modelli && tr.tratti.length, 20); await T.muto(20); if (!mac.modelli) return 'le macchine non sono arrivate'
      const libero = (x, z) => !M.paese.muro(x, z) && !mac.urto(x, z) && !M.urto(x, z); tr.auto.length = 0; tr.nasci = () => {}; tr.nasciBus = () => {}; let meglio = null; tr.tratti.forEach((t, i) => { if (!t.viva || t.stretta) return; for (let k = 24; k < t.P.length - 48; k += 2) { const q = tr.corsia(i, k, 1), a = tr.corsia(i, k + 8, 1), z40 = tr.corsia(i, k + 34, 1), l = Math.hypot(q.x - 256, q.z + 1346); if (l > 300 || q.tx * a.tx + q.tz * a.tz < 0.992 || Math.abs(q.y - a.y) > 0.6) continue; let brutti = q.tx * z40.tx + q.tz * z40.tz < 0.985 ? 2 : 0; for (let u = -4; u <= 4; u++) for (const v of [-4.6, -3, -2, 2, 3, 4.6]) { const x = q.x + q.tx * u - q.tz * v, z = q.z + q.tz * u + q.tx * v; if (!libero(x, z) || Math.abs(M.altezza(x, z) - q.y) > 0.6) brutti += Math.abs(v) < 4 ? 6 : 1 } const voto = l + brutti * 25; if (!meglio || voto < meglio.voto) meglio = { i, k, l, voto, brutti } } }); if (!meglio) return 'nessun pezzo di strada libero'
      const mod = mac.modelli[K.k], tinta = [0x35506e, 0x8a2b24, 0x5f6a55, 0xc9ccd0, 0x6b3a2a, 0xd8dadb, 0x23313f, 0x7a2f22][K.k], seme = 5005, posa = Object.assign(mac.nuova(seme, { k: K.k, tinta }), { s: 0.62, chi: [1, -1], neve: 0 }), c = { i: meglio.i, k: meglio.k - 8, verso: 1, F: [], s: 8, v: 0, giro: 0, sterzo: 0, seme, posa, brio: 0, fermo: 0 }; tr.punto(c, tr.corsia(c.i, c.k, 1)); tr.allunga(c); tr.metti(c, 0); const m = posa.m.clone(); void mod
      { const { chi: _, modello: __, ...q } = posa; void _; void __; q.moto = [0, 0, 0, 0]; q.x = m.elements[12]; q.z = m.elements[14]; mac.posti.push(q); const h = Math.floor(q.x / 16) * 8192 + Math.floor(q.z / 16); if (!mac.celle.get(h)) mac.celle.set(h, []); mac.celle.get(h).push(q); mac.da = [1e9, 1e9] }
      const V = V3_(sc), w = new V(3.4, 0, -3.2).applyMatrix4(m), a = new V(1, 0, -0.3).applyMatrix4(m), r = Math.atan2(a.x - w.x, w.z - a.z); T.metti(w.x, w.z, r); await T.muto(10); M.pedone?.scendi?.(r); sc.salta = true; await T.muto(400, (i) => i > 40 && !!Z.autisti.auto?.cand?.montata, 12, 3)
      const D = new V(1.75, 0, -0.75).applyMatrix4(m); d.x = D.x; d.z = D.z; d.rotta = r; M.pedone?.passi?.metti(M.pedone.stato()); await T.muto(60, (i) => i > 8 && Z.puo?.auto, 5); if (!Z.puo?.auto) return 'il comando non c’è'; Z.puo.serra = 'aperta'; T.usa(); T.lascia(); await T.muto(420, () => Z.fase === 'guida', 4, 6); T.q = Z.q; if (Z.q) T.casa = { x: Z.q.f.x, z: Z.q.f.z, r: Z.q.f.rotta }; return Z.fase
      function V3_(sc) { return sc.c.position.constructor }
    }, K); console.log(n, fase, `${((Date.now() - t0) / 1000).toFixed(0)} s`); if (fase !== 'guida') { manca.push(`${n}: ${fase}`); continue }
    const scatta = async (nome, f, ...a) => E.SOLO && !new RegExp(E.SOLO).test(nome) ? null : salva(`${n}-${nome}`, await p.evaluate(f, ...a)), auto = !!K.k || K.k === 0, gas = auto ? 45 : 60
    // da fuori: le stesse camere sulle due versioni
    await p.evaluate(async () => { T.vista(false); T.torna(); T.M.cielo.ora(11, 0); await T.muto(20); await T.pronto() })
    const FUORI = auto ? { 'fuori-muso': [[2.2, 1.35, 3.7], [0, 0.7, 0.6], 46], 'fuori-retro': [[-1.9, 1.3, -3.9], [0, 0.75, -0.8], 46], 'fuori-fianco': [[4.4, 1.5, 0.6], [0, 0.75, 0], 46] } : K.m === 'gatto0' ? { 'fuori-muso': [[2.8, 2.3, 5.8], [0, 1.4, 1], 52] } : { 'fuori-muso': [[1.5, 1.25, 2.6], [0, 0.6, 0.1], 48] }
    for (const [v, q] of Object.entries(FUORI)) await scatta(v, (da, a, fov) => T.foto(da, a, fov), ...q)
    /** ms per fotogramma disegnato e finito: mediana e 90° percentile. */
    const tempi = (nome) => p.evaluate(async () => { const g = T.sc.r.getContext(), b = new Uint8Array(4), L = []; for (let i = 0; i < 75; i++) { const t = performance.now(); T.passo(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); L.push(performance.now() - t); if (i % 5 === 0) await new Promise((r) => setTimeout(r, 0)) } const S = L.slice(15).sort((a, b) => a - b); return { ms: +S[30].toFixed(1), ms90: +S[54].toFixed(1) } }).then((r) => { misure[`${n}-tempi-${nome}`] = r; console.log(n, nome, JSON.stringify(r)) })
    await tempi('fuori')
    const dentro = await p.evaluate(async () => { if (!T.vista(true)) return false; T.torna(); await T.muto(10); await T.pronto(); return !!T.Z.vista.dentro })
    if (dentro) {
      await tempi('dentro'); await p.evaluate(async () => { const { RIPRESA } = await import('/src/specchietti.js'); T.ogni = RIPRESA.ogni; RIPRESA.ogni = 1e9 }); await tempi('senza-specchi'); await p.evaluate(async () => { (await import('/src/specchietti.js')).RIPRESA.ogni = T.ogni })
      await scatta('fermo', async () => { T.torna(); await T.muto(6); await T.pronto(); T.passo(); return T.foto() })
      await scatta('giorno', async (n) => { T.torna(); Object.assign(T.c, { gas: 1, freno: false }); await T.muto(n); T.passo(); T.passo(); return T.foto() }, gas)
      await scatta('curva', async () => { Object.assign(T.c, { gas: 0.4, sterzo: 0.8 }); await T.muto(16); T.passo(); return T.foto() })
      await scatta('strumenti', async () => { T.torna(); Object.assign(T.c, { gas: 1, freno: false }); await T.muto(36); T.passo(); const g = T.q.visto.telaio; g.updateWorldMatrix(true, false); const e = g.worldToLocal(T.sc.c.position.clone()).toArray(), k = T.q.auto ? [e[0], e[1] - 0.17, e[2] + 0.7] : T.q.T.di === 'gatto' ? [0, 1.78, 1.4] : [0, 1.07, 0.2], r = T.foto(e, k, T.q.auto ? 34 : 30); r.occhio = e.map((v) => +v.toFixed(2)); return r })
      // le mani da vicino, di tre quarti: ferme, e col volante girato
      for (const [v, sterzo, passi] of [['mani', 0, 60], ['mani-curva', 0.8, 34]]) await scatta(v, async (sterzo, passi) => { T.torna(); Object.assign(T.c, { gas: 0.5, freno: false, sterzo }); await T.muto(passi); T.passo(); const q = T.q, w = q.auto ? q.M.volante : q.T.di === 'gatto' ? { o: 0, y: 1.94, z: 1.14 } : null; return w ? T.foto([w.o + 0.12, w.y + 0.34, w.z - 0.42], [w.o + 0.03, w.y - 0.02, w.z], 56) : T.foto([-0.68, 1.5, -0.42], [-0.2, 1.08, 0], 50) }, sterzo, passi)
      for (const [v, g] of [['sinistra', 0.85], ['destra', -0.75]]) await scatta(v, async (g) => { T.torna(); await T.muto(5); const L = T.sc.libera; for (let i = 0; i < 4; i++) { L.giro = g; T.passo() } const r = T.foto(); L.giro = 0; L.azzera?.(); return r }, g)
      await scatta('neve', async () => { const C = T.M.cielo; C.meteo('nevicata', 0); T.torna(); await T.muto(700); Object.assign(T.c, { gas: 0.5, freno: false }); await T.muto(20); const t = T.Z.vista.corredo?.tergi; for (let i = 0; t && i < 200 && !(t.passate[0][1] > 0 && t.a > 0.8 && t.a < 1.4); i++) T.passo(); for (let i = 0; i < 3; i++) T.passo(); return T.foto() })
      misure[`${n}-stato-neve`] = await p.evaluate(() => { const v = T.Z.vista.corredo, u = v?.vetro?.u.uStato.value; return { stato: u && [u.x, u.y, u.z, u.w].map((q) => +q.toFixed(2)), spazzola: v?.tergi && +v.tergi.a.toFixed(2) } }); await tempi('neve')
      await scatta('neve-fuori', async (auto) => { T.torna(); await T.muto(30); return auto ? T.foto([1.9, 1.7, 3.4], [0, 1.0, 0.7], 44) : T.foto([2.4, 2.6, 4.8], [0, 1.5, 1], 50) }, auto)
      await scatta('sera', async () => { const C = T.M.cielo; C.meteo('sereno', 0); C.ora(18.2, 0); T.torna(); await T.muto(120); await T.pronto(); Object.assign(T.c, { gas: 0.8, freno: false }); await T.muto(30); T.passo(); return T.foto() })
      await scatta('sera-neve', async () => { const C = T.M.cielo; C.meteo('nevicata', 0); T.torna(); await T.muto(240); Object.assign(T.c, { gas: 0.6, freno: false }); await T.muto(20); T.passo(); return T.foto() })
      await p.evaluate(async () => { T.M.cielo.meteo('sereno', 0); T.vista(false); T.torna(); await T.muto(60); await T.pronto() })
    } else { if (versione === 'dopo') manca.push(n + ': la vista da dentro non si accende'); await p.evaluate(async () => { T.M.cielo.ora(18.2, 0); T.torna(); await T.muto(120); await T.pronto() }) }
    await scatta('sera-fuori', async () => { T.torna(); await T.muto(8); T.passo(); return T.foto() }) // la camera di gioco
  }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close() }
writeFileSync(E.GRUPPO, JSON.stringify({ manca, errori, misure, rifai }))
