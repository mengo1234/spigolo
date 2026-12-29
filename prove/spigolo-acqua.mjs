// L'acqua del laghetto nel gioco vero, prima e dopo: stesso seme, stessa ora, stessi posti, stessi secondi, stessa camera. Server acceso.
//   PORTA=5410 USCITE=cartella node prove/spigolo-acqua.mjs prima|dopo      Facoltativi: SCENE=surf,tavola,nuoto,gatto,slitta,gelo  INSIEME=1  LIVELLO=ultra  CHROME=…  ANGOLO=metal
// In USCITE: <fase>-<scena>-<secondi>.jpg e <fase>-acqua.json. Non chiede niente al codice nuovo: quello che manca nella versione di prima si annota e si va avanti.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'
const FASE = process.argv[2] ?? 'dopo'; if (!['prima', 'dopo'].includes(FASE)) { console.log('serve «prima» o «dopo»'); process.exit(2) }
const USCITE = process.env.USCITE ?? 'prove/uscite/spigolo-acqua', quali = process.env.SCENE?.split(','); mkdirSync(USCITE, { recursive: true })
const note = { fase: FASE, manca: [], errori: [], scene: {} }; let ko = 0
const ok = (v, che) => { if (FASE === 'prima') { if (!v) note.manca.push(che); console.log(`${v ? '  c’è già' : '  manca'}  ${che}`) } else { if (!v) ko++; console.log(`${v ? '  ok' : '  NO'}  ${che}`) } }
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
/** Per ogni scena: come si parte, che cosa si preme, a che secondi si fotografa, da dove si guarda, e che cosa deve essere successo. */
const SCENE = {
  surf: { attrezzo: 'sci', v: 19, foto: [0.3, 0.8, 1.5, 2.4, 3.6], camera: [5.5, 2.2, 1.6], vuole: (r) => r.fatti.some((f) => f.che === 'plana') && r.metri > 25, dice: 'con gli sci si plana per più di 25 metri' },
  tavola: { attrezzo: 'tavola', v: 19, foto: [0.3, 1.2, 2.4], camera: [5.5, 2.2, 1.6], vuole: (r) => r.metri > 30, dice: 'con la tavola si plana più a lungo' },
  nuoto: { attrezzo: 'sci', v: 6, foto: [0.8, 1.6, 2.4, 4, 6, 9], camera: [3.4, 1.6, 1.4], su: true, fino: 60, vuole: (r) => ['tonfo', 'riemerge', 'bordo', 'fuori'].every((c) => r.fatti.some((f) => f.che === c)), dice: 'tonfo, riemersione, mani sul bordo e fuori, con la sola levetta in su' },
  gatto: { mezzo: 'gatto', v: 4, foto: [1, 3, 5, 6.5, 8, 11, 15], camera: [11, 5, 6], gas: 3, usa: 5, vuole: (r) => r.fatti.some((f) => f.che === 'cede') && r.fatti.some((f) => f.che === 'tonfo'), dice: 'il gatto si allaga, si esce e si nuota' },
  slitta: { mezzo: 'slitta', v: 7, foto: [0.6, 1.4, 2.4, 3.6, 5, 8], camera: [6, 2.6, 3], gas: 0.4, vuole: (r) => r.fatti.some((f) => f.che === 'cede') && r.fatti.some((f) => f.che === 'tonfo'), dice: 'la motoslitta affonda e chi non scende galleggia via' },
  gelo: { attrezzo: 'sci', v: 6, foto: [4], camera: [1.5, 0.7, 1.9], su: true, fino: 60, gelo: [2, 15, 35, 70], vuole: (r) => r.fatti.some((f) => f.t === 'gelo' && f.che === 'brina') && r.passi > 1, dice: 'vestiti gelati, e i comandi rispondono' },
}
const pagina = async (nome, C) => {
  const cx = await b.createBrowserContext(), p = await cx.newPage(), R = note.scene[nome] = { foto: [] }; p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000); await p.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 })
  p.on('pageerror', (e) => { note.errori.push(`${nome}: ${String(e.stack).slice(0, 600)}`); console.log('ERR', String(e.stack).split('\n').slice(0, 4).join(' | ')) })
  try {
    await p.evaluateOnNewDocument(OROLOGIO); await p.evaluateOnNewDocument((a) => { let s = 20261229; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }; localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: a })) }, C.attrezzo ?? 'sci')
    await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo')
    await p.keyboard.press('ArrowDown'); await p.click('#aperta'); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.giro && __s.S.R?.extra?.giochi && !document.body.classList.contains('sipario')"); await p.evaluate((n) => { __s.scena.scegli?.(n); __s.scena.bloccaQualita = true }, process.env.LIVELLO ?? 'ultra'); R.livello = await p.evaluate(() => __s.scena.livello ?? null)
    R.posto = await p.evaluate(async (C) => {
      const S = __s.S, sc = __s.scena, M = sc.ap, P = M.paesaggio, X = S.R.extra, d = S.d; S.passi = null; sc.bloccaQualita = true; for (const k of ['gare', 'vivi']) if (X[k]) X[k].tregua = 1e9; if (X.giochi?.percorsi) X.giochi.percorsi.tregua = 1e9; if (M.cielo) { M.cielo.auto = false; M.cielo.meteo?.('sereno', 0); M.cielo.ora?.(11.5, 0) }
      const [cx, cz] = P.centro, [bx, bz] = [...P.contorno].sort((a, b) => Math.hypot(b[0] - cx, b[1] - cz) - Math.hypot(a[0] - cx, a[1] - cz))[0], r = Math.atan2(cx - bx, -(cz - bz)), s = Math.sin(r), c = Math.cos(r); let l = 1.5; while (l < 12 && M.altezza(bx + s * l, bz - c * l) > P.livello - 0.1) l += 0.5
      const T = window.T = { fatti: [], su: false, metri: 0, ora: 0, L: P.livello, salti: 0 }, { vivo } = await import('/src/vivo.js'); for (const t of ['acqua', 'gelo']) vivo.su(t, (f) => T.fatti.push({ t, che: f.che, s: +T.ora.toFixed(2) }))
      const leggi = __s.comandi.leggi.bind(__s.comandi); __s.comandi.leggi = (q, dt) => { const K = __s.comandi.tasti; K.delete('KeyW'); if (T.su) K.add('KeyW'); return leggi(q, dt) }
      /** Sempre la stessa inquadratura: di lato e un po' davanti a chi si guarda, nel verso di partenza. */
      T.camera = () => { const [lato, su, av] = C.camera, x = d.x, z = d.z, y = Math.max(T.L - 0.2, (d.y ?? T.L)), k = sc.c, X1 = x + c * lato + s * av, Z1 = z + s * lato - c * av; k.position.set(X1, Math.max(y + su, M.altezza(X1, Z1) + 0.4), Z1); k.up.set(0, 1, 0); k.fov = 45; k.updateProjectionMatrix(); k.lookAt(x, y + (C.mezzo ? 1 : 0.7), z); k.updateMatrixWorld() }
      T.scatta = () => { unPasso(); T.camera(); (sc.ritrae ? sc.ritrae() : sc.r.render(M.scena, sc.c)); T.camera(); sc.ritrae?.(); return sc.r.domElement.toDataURL('image/jpeg', 0.9) }
      T.va = (sec) => { const n = Math.max(0, sec - T.ora); corri(n, (q) => { T.ora += 1 / 60; const l = Math.hypot(d.x - (T.x ?? d.x), d.z - (T.z ?? d.z)); if (l > 2.5) { T.salti++; (T.dove ??= []).push([T.ora, T.x, T.z, d.x, d.z, l].map((v) => +v.toFixed(2)).concat(T.mezzoEra ? 'scende dal mezzo' : '')); if (T.mezzoEra && !d.mezzo && l < 4.6) T.salti-- /* dal sedile a terra */ } T.mezzoEra = !!d.mezzo; if (l <= 2.5 && P.riva(d.x, d.z) < 0 && !d.piedi && !d.caduta) T.metri += l; T.x = d.x; T.z = d.z; T.ogni?.(q) }) }
      const metti = (x, z, r, v) => { d.caduta = null; S.giro.vai(x, z, r); d.v = v; sc.salta = true; sc.trAp?.azzera?.(); M.prepara(x, z) }
      metti(bx - s * 6, bz + c * 6, r, 0); await M.pronto; corri(0.5, () => { d.v = 0 })
      if (C.mezzo) {
        const Z = M.mezzi, q = Z?.lista.find((q) => q.T.di === C.mezzo && !q.perso && !q.chi); if (!q) return { senza: C.mezzo }; Z.sveglia(q); const x = bx - s * 5, z = bz + c * 5; q.f.metti(x, z, r, 0); metti(x + c * 2.4, z + s * 2.4, r, 0); corri(0.4, () => { d.v = 0 }); Z.sali(q); corri(6, () => Z.fase === 'guida'); q.f.metti(bx, bz, r, C.v); T.q = q; T.Z = Z
        T.ogni = () => { T.su = T.ora < C.gas; if (C.usa && !T.uscito && T.ora > C.usa) { T.uscito = 1; if (Z.q === q) Z.usa() } }
      } else { metti(bx + s * l, bz - c * l, r, C.v); d.y = P.livello + 0.02 }
      T.x = T.z = undefined; T.ora = 0; return { x: +d.x.toFixed(1), z: +d.z.toFixed(1), rotta: +r.toFixed(2) }
    }, { camera: C.camera, mezzo: C.mezzo, v: C.v, gas: C.gas, usa: C.usa }); if (R.posto.senza) { ok(false, `${nome}: nessun mezzo libero`); return }
    const foto = async (s) => { const u = await p.evaluate(() => T.scatta()); const f = `${FASE}-${nome}-${String(s).replace('.', '_')}.jpg`; writeFileSync(`${USCITE}/${f}`, Buffer.from(u.split(',')[1], 'base64')); R.foto.push(f) }
    if (C.su) await p.evaluate(() => { T.su = true }); for (const s of C.foto) { await p.evaluate((s) => T.va(s), s); await foto(s) }
    // le fasi dell'uscita, quando succedono; nella versione di prima non ci sono e dopo il tetto si va avanti
    if (C.fino) { await p.evaluate(() => { const Q = __s.scena.ap.pedone, d = __s.S.d; if (Q && d.piedi) { const P = __s.scena.ap.paesaggio, [x, z] = [...P.contorno].sort((a, b) => Math.hypot(a[0] - d.x, a[1] - d.z) - Math.hypot(b[0] - d.x, b[1] - d.z))[0]; Q.yaw = Math.atan2(x - d.x, -(z - d.z)) } }) /* ci si volta verso la riva più vicina */; for (const che of ['bordo', 'fuori']) { const c = await p.evaluate((che, max) => { while (T.ora < max && !T.fatti.some((f) => f.che === che)) T.va(T.ora + 0.25); return T.fatti.some((f) => f.che === che) }, che, FASE === 'prima' ? 14 : C.fino); if (c && che === 'bordo') for (const k of [0.6, 1.4, 2.1]) { await p.evaluate(() => { T.va(T.ora + 0.7) }); await foto(`bordo-${k}`) } else if (c) await foto(che) } }
    if (C.gelo) { await p.evaluate(() => { T.su = false; T.t0 = T.ora }); for (const g of C.gelo) { await p.evaluate((g) => T.va(T.t0 + g), g); await foto(`dopo-${g}`) } R.passi = await p.evaluate(() => { const d = __s.S.d, x = d.x, z = d.z; T.su = true; T.va(T.ora + 2); T.su = false; return +Math.hypot(d.x - x, d.z - z).toFixed(2) }) }
    Object.assign(R, await p.evaluate(() => ({ fatti: T.fatti, metri: +T.metri.toFixed(1), teletrasporti: T.salti, salti: T.dove, secondi: +T.ora.toFixed(1), gelo: (() => { const G = __s.scena.ap.lago?.gelo; return G ? { bagno: +G.bagno.toFixed(2), brina: +G.brina.toFixed(2), tremore: +G.tremore.toFixed(2) } : null })() })))
    console.log(`${nome}: ${R.metri} m sull’acqua, ${R.teletrasporti} salti di posto, ${R.fatti.map((f) => `${f.che} ${f.s}`).join(', ') || 'nessun fatto'}${R.salti ? ' · ' + JSON.stringify(R.salti) : ''}`); ok(C.vuole(R), `${nome}: ${C.dice}`); ok(!R.teletrasporti, `${nome}: nessun teletrasporto`)
  } catch (e) { note.errori.push(`${nome}: ${String(e.message).split('\n')[0]}`); console.log(`INTERROTTA ${nome}: ${e.message}`) } finally { await cx.close() }
}
const fila = Object.entries(SCENE).filter(([n]) => !quali || quali.includes(n)); await Promise.all(Array.from({ length: +(process.env.INSIEME ?? 2) }).map(async () => { while (fila.length) await pagina(...fila.shift()) })); await b.close()
ok(!note.errori.length, 'nessun errore nella pagina'); writeFileSync(`${USCITE}/${FASE}-acqua.json`, JSON.stringify({ ...note, difetti: ko }, null, 1)); console.log(`${FASE}: ${ko} cose non vanno`); process.exit(FASE === 'dopo' && ko ? 1 : 0)
