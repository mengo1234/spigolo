// La scheda che cade entrando nel gatto delle nevi o sulla motoslitta: gli stessi passi di prove/spigolo-abitacoli.mjs, un fotogramma alla volta, togliendo un pezzo per volta.
//   PORTA=5410 USCITE=cartella node prove/spigolo-cabina.mjs dopo [caso …]      MINUTI=40
// A ogni fotogramma: ms, errore della scheda, programmi nati, immagini, memoria chiesta (stima: somma di ciò che la pagina ha chiesto a WebGL, la tela no).
import puppeteer from 'puppeteer-core'
import { spawn, spawnSync, execSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const [versione, ...chiesti] = process.argv.slice(2), E = process.env
// nel giro di confronto la versione vecchia non ha la spia: si prende quella di chi la prova
const { spiaScheda } = await import(existsSync(fileURLToPath(new URL('./scheda-spia.mjs', import.meta.url))) ? './scheda-spia.mjs' : '../../prove/scheda-spia.mjs')
/** m: il mezzo; via: che cosa si toglie; diviso: la scheda finisce gli specchi prima di cominciare il fotogramma; corto: niente 75 fotogrammi da fuori. */
const CASI = {
  intero: { m: 'gatto0' }, 'senza specchi': { m: 'gatto0', via: 'specchi' }, 'specchi divisi': { m: 'gatto0', diviso: true }, 'senza ombre dentro': { m: 'gatto0', via: 'ombre' }, moto: { m: 'motoslitta' }, 'moto senza specchi': { m: 'motoslitta', via: 'specchi' },
  'senza vetro': { m: 'gatto0', via: 'vetro' }, 'senza strumenti': { m: 'gatto0', via: 'strumenti' }, 'intero bis': { m: 'gatto0' }, 'senza attesa fuori': { m: 'gatto0', corto: true }, 'solo camera': { m: 'gatto0', via: 'corredo' },
}
const U = E.USCITE ?? 'prove/uscite/spigolo', t0 = Date.now(), nomi = chiesti.length ? chiesti : versione === 'prima' ? ['intero', 'moto'] : Object.keys(CASI); mkdirSync(U, { recursive: true })
if (!E.CASO) {
  // SERVER=1 (sul PC): apre da sé il server di questa cartella e lo richiude
  const V = E.SERVER ? spawn(process.execPath, ['../../../node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', E.PORTA, '--strictPort', '--config', 'prove/vite45.config.js'], { stdio: 'ignore' }) : null
  if (V) { process.on('exit', () => V.kill()); let su = false; for (let i = 0; i < 80 && !su; i++) { await new Promise((f) => setTimeout(f, 500)); su = await fetch(`http://127.0.0.1:${E.PORTA}/`).then((q) => q.ok, () => false) } if (!su || V.exitCode !== null) { console.log('ERR server non partito'); process.exit(1) } }
  for (const n of nomi) { if (Date.now() - t0 > +(E.MINUTI ?? (versione === 'prima' ? 9 : 30)) * 60e3) { console.log('▪ tempo finito prima di', n); continue } console.log(`\n▪▪ ${n}`); const r = spawnSync(process.execPath, [process.argv[1], versione, n], { stdio: 'inherit', timeout: 480000, env: { ...E, CASO: n } }); if (r.status === null) console.log('▪ fermato dopo otto minuti:', n) }
  process.exit(0)
}
const K = CASI[E.CASO], nome = `${versione}-${E.CASO.replaceAll(' ', '-')}`, log = []
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
/** La memoria del processo grafico e quella libera del Mac, in MB. */
const pc = async () => { try { const id = (await (await b.target().createCDPSession()).send('SystemInfo.getProcessInfo')).processInfo.find((q) => q.type === 'GPU')?.id, kb = +execSync(`ps -o rss= -p ${id}`).toString(); const v = execSync('vm_stat').toString(), pag = +v.match(/page size of (\d+)/)[1], n = (k) => +(v.match(new RegExp(k + ':\\s+(\\d+)'))?.[1] ?? 0); return { processoGrafico: Math.round(kb / 1024), libera: Math.round((n('Pages free') + n('Pages inactive')) * pag / 1048576), compressa: Math.round(n('Pages occupied by compressor') * pag / 1048576), scambi: n('Swapouts') } } catch { return null } }
try {
  const p = await b.newPage(); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: 1280, height: 720 })
  p.on('pageerror', (e) => console.log('ERR', String(e.stack ?? e.message).slice(0, 400))); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS|^CICLO|CONTEXT_LOST/i.test(m.text())) console.log('▪ dalla scheda:', m.text().slice(0, 300)) })
  await p.evaluateOnNewDocument(() => {
    let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) }
    // quanta memoria chiede la pagina: immagini, tele e punti, con la loro grandezza
    const G = WebGL2RenderingContext.prototype, B = window.__byte = { immagini: 0, tele: 0, punti: 0, nate: [] }, peso = new WeakMap(), legati = new Map(), F = { [0x8058]: 4, [0x8C43]: 4, [0x881A]: 8, [0x8814]: 16, [0x8229]: 1, [0x822B]: 2, [0x822D]: 2, [0x822E]: 4, [0x822F]: 4, [0x8230]: 8, [0x8051]: 3, [0x8C41]: 3, [0x8C3A]: 4, [0x81A5]: 2, [0x81A6]: 4, [0x8CAC]: 4, [0x88F0]: 4, [0x8CAD]: 8, [0x1908]: 4, [0x1907]: 3, [0x1903]: 1, [0x83F3]: 1, [0x83F0]: 0.5, [0x8E8C]: 1, [0x93B0]: 1, [0x9278]: 1 }
    const metti = (o, dove, n, chi) => { if (!o) return; const era = peso.get(o); if (era) B[era[0]] -= era[1]; peso.set(o, [dove, n]); B[dove] += n; if (n > 4e6) B.nate.push([window.__leva45 ?? 'avvio', chi, +(n / 1048576).toFixed(1)]) }
    const lega = (k, t) => { const f = G[k]; G[k] = function (a, o) { legati.set(t(a), o); return f.call(this, a, o) } }; let unita = 0; const at = G.activeTexture; G.activeTexture = function (u) { unita = u; return at.call(this, u) }
    lega('bindTexture', (a) => 't' + unita + ':' + a); lega('bindBuffer', (a) => 'b' + a); lega('bindRenderbuffer', () => 'r'); const faccia = (t) => t >= 0x8515 && t <= 0x851A ? 0x8513 : t, ora = (t) => legati.get('t' + unita + ':' + faccia(t))
    const f2 = G.texStorage2D; G.texStorage2D = function (t, l, f, w, h) { metti(ora(t), 'immagini', w * h * (F[f] ?? 4) * (l > 1 ? 4 / 3 : 1) * (t === 0x8513 ? 6 : 1), `${w}x${h} ${f.toString(16)}`); return f2.apply(this, arguments) }
    const f3 = G.texStorage3D; G.texStorage3D = function (t, l, f, w, h, d) { metti(ora(t), 'immagini', w * h * d * (F[f] ?? 4) * (l > 1 ? 8 / 7 : 1), `${w}x${h}x${d} ${f.toString(16)}`); return f3.apply(this, arguments) }
    const ti = G.texImage2D; G.texImage2D = function (t, l, f, w, h) { if (l === 0 && arguments.length > 6) metti(ora(t), 'immagini', w * h * (F[f] ?? 4), `${w}x${h} ${f.toString(16)}`); return ti.apply(this, arguments) }
    const rs = G.renderbufferStorage; G.renderbufferStorage = function (t, f, w, h) { metti(legati.get('r'), 'tele', w * h * (F[f] ?? 4), `${w}x${h} ${f.toString(16)}`); return rs.apply(this, arguments) }
    const rm = G.renderbufferStorageMultisample; G.renderbufferStorageMultisample = function (t, c, f, w, h) { metti(legati.get('r'), 'tele', w * h * (F[f] ?? 4) * Math.max(1, c), `${w}x${h}x${c} campioni ${f.toString(16)}`); return rm.apply(this, arguments) }
    const bd = G.bufferData; G.bufferData = function (t, d) { metti(legati.get('b' + t), 'punti', typeof d === 'number' ? d : d?.byteLength ?? 0, 'punti'); return bd.apply(this, arguments) }
    for (const k of ['deleteTexture', 'deleteRenderbuffer', 'deleteBuffer']) { const f = G[k]; G[k] = function (o) { const e = o && peso.get(o); if (e) { B[e[0]] -= e[1]; peso.delete(o) } return f.call(this, o) } }
  })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo')
  await p.evaluate((livello) => { try { __s.io.attrezzo = 'sci' } catch { /* versione vecchia */ } __s.scena.scegli(livello); __s.scena.bloccaQualita = true; document.querySelector('#aperta').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); await p.evaluate(() => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300) })
  await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')"); console.log(`▪ avvio ${((Date.now() - t0) / 1000).toFixed(0)} s`)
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
  const spia = await spiaScheda(p, b, `${U}/cabina-${nome}-scheda.jsonl`, () => null)
  await p.evaluate(async (K) => {
    const g = T.sc.r.getContext(), v = new Uint8Array(4), I = T.sc.r.info, { Specchietti } = await import('/src/specchietti.js'); T.R = []; T.specchio = null
    T.errore = () => { const L = []; for (let e, k = 0; k < 8 && (e = g.getError()); k++) L.push('0x' + e.toString(16)); return L }
    T.sosta = () => g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, v)
    const passo = Specchietti.prototype.passo; Specchietti.prototype.passo = function (...a) {
      if (K.via === 'specchi') return; const n0 = __programmi45.length, t = performance.now(), auto = I.autoReset, c0 = I.render.calls, r0 = I.render.triangles, si = this.n; if (K.diviso) { T.sosta(); const e = T.errore(); if (e.length) T.R.push({ fase: T.fase, prima: 'degli specchi', e }) }
      passo.apply(this, a); void auto; if (this.n === si + 1 && (si % 4 === 0)) { const q = { ms: 0, nati: __programmi45.length - n0, ch: I.render.calls - c0, tr: I.render.triangles - r0 }; if (K.diviso) { T.sosta(); q.e = T.errore(); q.persa = g.isContextLost() } q.ms = Math.round(performance.now() - t); T.specchio = q } }
    /** Un fotogramma guardato da vicino. */
    T.guarda = (fase) => { T.fase = fase; globalThis.__leva45 = fase; T.specchio = null; const n0 = __programmi45.length, t = performance.now(); T.passo(); const cpu = performance.now() - t; T.sosta(); const q = { fase, i: T.R.length, ms: Math.round(performance.now() - t), cpu: Math.round(cpu), e: T.errore(), persa: g.isContextLost(), nati: __programmi45.length - n0, ch: I.render.calls, tr: I.render.triangles, immagini: I.memory.textures, MB: [__byte.immagini, __byte.tele, __byte.punti].map((b) => Math.round(b / 1048576)), specchio: T.specchio }; T.R.push(q); return q }
    /** Tanti fotogrammi; si ferma al primo guasto. */
    T.giro = async (fase, n) => { let male = null; for (let i = 0; i < n && !male; i++) { const q = T.guarda(fase); if (q.e.length || q.persa) male = q; await new Promise((r) => setTimeout(r, i % 5 ? 0 : 5)) } return male }
    /** Da togliere appena il corredo della cabina esiste. */
    T.togli = () => { const C = T.Z.vista.corredo; if (!C || !K.via) return null; const n = []; if (K.via === 'ombre') C.casa.traverse((o) => { if (o.castShadow) { o.castShadow = false; n.push(o.name || o.type) } }); if (K.via === 'corredo') { C.g.traverse((o) => { if (o.material) { o.layers.disableAll(); n.push(o.name || o.type) } }) } const X = K.via === 'vetro' ? C.vetro : K.via === 'strumenti' ? C.strumenti : null; if (X) { const mie = (q, k = 0) => { for (const o of Object.values(q ?? {})) if (o?.isObject3D && o.material) { o.layers.disableAll(); n.push(o.name || o.type) } else if (Array.isArray(o) && k < 2) mie(o, k + 1) }; mie(X) } return n }
  }, K)
  const fase = await p.evaluate(async (K) => { const { M, Z, d, sc, S } = T
    if (K.m) {
            const q = Z.lista.find((q) => q.nome.startsWith(K.m) && !q.perso); if (!q) return 'non c’è'; const o = S.gente.percorsi.filter((o) => o.lunga > 500)[0], [x, z] = o.p(200), [u, w] = o.p(206), r = Math.atan2(u - x, z - w); T.casa = { x, z, r }
            Z.sveglia(q); q.f.metti(x, z, r, 0); q.guidato = false; T.metti(x + Math.cos(r) * 2, z + Math.sin(r) * 2, r); await T.muto(12); Z.sali(q); await T.muto(150, () => Z.fase === 'guida'); T.q = Z.q; return Z.fase
          }
  }, K); console.log('▪', E.CASO, fase); if (fase !== 'guida') throw Error('non guida: ' + fase)
  /** Quanto si è visto in una fase, e dove si è rotta. */
  const di = async (f) => { const R = await p.evaluate((f) => T.R.filter((q) => q.fase === f), f), m = (k) => { const v = R.map((q) => q[k]).filter((x) => x !== undefined).sort((a, b) => a - b); return v.length ? [v[v.length >> 1], v.at(-1)] : null }, sp = R.map((q) => q.specchio).filter(Boolean), guasto = R.find((q) => q.e?.length || q.persa), o = { fase: f, quadri: R.length, ms: m('ms'), nati: R.reduce((a, q) => a + (q.nati ?? 0), 0), ch: m('ch'), tr: m('tr'), immagini: m('immagini'), MB: R.at(-1)?.MB, specchi: sp.length ? { quanti: sp.length, ms: Math.max(...sp.map((q) => q.ms)), nati: sp.reduce((a, q) => a + q.nati, 0), ch: sp.at(-1).ch, tr: sp.at(-1).tr } : null, pc: await pc(), guasto }; log.push(o); console.log('▪', JSON.stringify(o)); if (guasto) { const j = R.indexOf(guasto); console.log('▪ i quattro fotogrammi prima:', JSON.stringify(R.slice(Math.max(0, j - 4), j))) } return !guasto }
  await p.evaluate(async () => { T.vista(false); T.torna(); T.M.cielo.ora(11, 0); await T.muto(20); await T.pronto() }); await p.evaluate(() => { T.fase = 'foto fuori'; T.foto([2.8, 2.3, 5.8], [0, 1.4, 1], 52); T.guarda('foto fuori') }); let vivo = await di('foto fuori')
  if (vivo) { await p.evaluate((n) => T.giro('fuori', n), K.corto ? 4 : 75); vivo = await di('fuori') }
  // si entra: i dieci passi che nella prova di mezzi erano muti qui si guardano uno per uno (muti: niente disegno della scena, ma gli specchi disegnano lo stesso)
  if (vivo) { await p.evaluate(async () => { T.vista(true); T.torna(); const sc = T.sc, q = sc.disegna; sc.disegna = () => {}; try { for (let i = 0; i < 10; i++) { const r = T.guarda('entra, muto'); if (!i) T.tolti = T.togli(); if (r.e.length || r.persa) break; await new Promise((f) => setTimeout(f, 0)) } } finally { sc.disegna = q } }); vivo = await di('entra, muto'); console.log('▪ tolti', JSON.stringify(await p.evaluate(() => T.tolti))) }
  if (vivo) { await p.evaluate(async () => { for (let i = 0; i < 200 && !T.calma(); i++) { const r = T.guarda('entra, prepara'); if (r.e.length || r.persa) break; await new Promise((f) => setTimeout(f, 20)) } }); vivo = await di('entra, prepara') }
  if (vivo) { await p.evaluate(() => T.giro('dentro', 75)); vivo = await di('dentro') }
  if (vivo) { await p.evaluate(async () => { const { RIPRESA } = await import('/src/specchietti.js'), o = RIPRESA.ogni; RIPRESA.ogni = 1e9; try { await T.giro('specchi fermi', 75) } finally { RIPRESA.ogni = o } }); vivo = await di('specchi fermi') }
  if (vivo) { await p.evaluate(async () => { T.torna(); await T.giro('fermo', 24) }); vivo = await di('fermo') }
  const nera = await p.evaluate(() => T.nera()).catch(() => 'pagina persa'); console.log(`▪ ESITO ${E.CASO}: ${vivo && nera === false ? 'regge' : 'CADE'} (foto nera: ${nera})`)
  if (vivo && nera === false) { const f = await p.evaluate(() => { T.guarda('foto dentro'); return { livello: T.sc.scelta ?? T.sc.qualita?.livello, dentro: !!T.Z.vista.dentro, ...T.foto() } }); writeFileSync(`${U}/cabina-${nome}.jpg`, Buffer.from(f.jpg.split(',')[1], 'base64')); console.log(`▪ foto da dentro: cabina-${nome}.jpg, livello ${f.livello}, vista da dentro ${f.dentro}, nera ${f.nera}`) }
  const P = await p.evaluate(() => ({ nati: __programmi45.filter((q) => q.leva).map((q) => ({ fase: q.leva, tipo: q.tipo ?? q.nome, righe: q.righe, come: q.come, cotto: q.cotto, usa: q.usa, testa: q.testa })), grandi: __byte.nate.filter((q) => q[0] !== 'avvio') })).catch(() => null)
  if (P) { console.log('▪ programmi nati durante la prova:', P.nati.length); for (const q of P.nati.slice(0, 40)) console.log('▪   ', JSON.stringify(q).slice(0, 420)); console.log('▪ memoria sopra 4 MB chiesta durante la prova [quando, che, MB]:', JSON.stringify(P.grandi.slice(0, 40))) }
  writeFileSync(`${U}/cabina-${nome}.json`, JSON.stringify({ caso: E.CASO, log, P }, null, 1)); spia()
} catch (e) { console.log('ERR', E.CASO, String(e.stack ?? e).slice(0, 600)); console.log(`▪ ESITO ${E.CASO}: CADE O NON FINISCE`) } finally { await b.close().catch(() => {}); setTimeout(() => process.exit(0), 500) }
