// Edifici e stazioni lontani, interi e magri, nello stesso istante: quanti punti cambiano, a occhio nudo e col cannocchiale puntato proprio su di loro.
//   PORTA=5410 USCITE=cartella node prove/spigolo-magri.mjs dopo      POSTI=veloce,terrazza,saxner,seggiovia
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { spiaScheda } from './scheda-spia.mjs'
if (process.argv[2] === 'prima') { console.log('qui non c’è un prima: intero e magro stanno nella stessa partita'); process.exit(0) }
const E = process.env, U = E.USCITE ?? 'prove/uscite/spigolo'; mkdirSync(U, { recursive: true })
const env = { ...E, PORTA: E.PORTA ?? '5410', SPIA: E.SPIA ?? '9381', APRE: 'ultra', LIVELLO: 'ultra', SU: 'spento', MISURA: E.MISURA ?? '1280x720', APERTURA: E.APERTURA ?? '1200' }
const G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { stdio: ['ignore', 'pipe', 'inherit'], env }); let b = null, male = 0
try {
  await new Promise((si, no) => { G.stdout.on('data', (d) => { const t = String(d); if (!/^·/.test(t)) process.stdout.write(t.slice(0, 600)); if (/pronta in/.test(t)) si() }); G.on('exit', () => no(Error('il gioco non è partito'))) })
  b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${env.SPIA}`, defaultViewport: null, protocolTimeout: 1200000 }); const p = (await b.pages()).find((q) => q.url().includes(':' + env.PORTA)); p.on('pageerror', (e) => { male = 1; console.log('ERR', e.message) }); await spiaScheda(p, b, `${U}/magri-scheda.jsonl`, () => null)
  await p.evaluate(async () => {
    __giro.regola('ultra', 'spento'); __s.scena.dimensiona(); const L = await import('/prove/leve45.js'), A = await import('/src/magri.js'), S = __s.scena, V = S.c.position.constructor, W = globalThis.__magri = {}; globalThis.__leveNuove = () => ({ intero: () => { A.MAGRI.accesi = false; return () => { A.MAGRI.accesi = true } } })
    const alto = () => S.r.domElement.height, centro = (o) => o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)
    W.congela = async (n) => { const o = await L.congela(n, 120000); W.base = { p: S.c.position.clone(), q: S.c.quaternion.clone(), f: S.c.fov }; return o }
    W.scongela = () => { S.c.fov = W.base.f; S.c.updateProjectionMatrix(); L.scongela() }
    /** Chi, da qui, si disegna magro: quanto è lontano, con che errore, quanti triangoli si risparmiano. */
    W.chi = () => { const R = []; S.scenaAp.traverseVisible((o) => { const l = o.isMesh && A.magriDi(o.geometry); if (!l) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const c = centro(o), s = o.matrixWorld.getMaxScaleOnAxis(), k = A.quale(l, A.MAGRI.punto * A.largoPunto(S.c, c, o.geometry.boundingSphere.radius * s, alto()) / s), i = o.geometry.index.count / 3; R.push({ d: Math.round(c.distanceTo(S.c.position)), k, errore: k < 0 ? 0 : l[k].errore, interi: i, magri: k < 0 ? i : l[k].i.length / 3, r: o.geometry.boundingSphere.radius * s, errori: l.map((q) => q.errore), ombra: o.castShadow, c: c.toArray() }) }); return R }
    W.mira = async (c, fov) => { if (c) S.c.lookAt(new V(...c)); else S.c.quaternion.copy(W.base.q); S.c.fov = fov ?? W.base.f; S.c.updateProjectionMatrix(); S.c.updateMatrixWorld(); for (let k = 0, q = 0; k < 60 && q < 3; k++) { await L.quadro(); await new Promise((f) => setTimeout(f, 250)); q = S.guardia.libera ? q + 1 : 0 } }
    /** Quanto pesano gli elenchi in più: tutti quelli preparati, e quelli già saliti sulla scheda. */
    W.memoria = () => { const g = new Set(); S.scenaAp.traverse((o) => { if (o.isMesh && A.magriDi(o.geometry)) g.add(o.geometry) }); let tutti = 0, scheda = 0, interi = 0; for (const x of g) { interi += x.index.count * (x.attributes.position.count > 65535 ? 4 : 2); for (const l of A.magriDi(x)) { tutti += l.i.byteLength; if (l.b) scheda += l.i.byteLength } } return { maglie: g.size, elenchi_KB: Math.round(tutti / 1024), sulla_scheda_KB: Math.round(scheda / 1024), indici_interi_KB: Math.round(interi / 1024) } }
    /** Le ombre: quante maglie con elenchi corti ci entrano, e quante volte con un elenco che non è il loro intero (deve essere zero). */
    W.ombre = async () => { const d = S.r.renderBufferDirect, o = { disegni: 0, corti: 0 }; const vero = d; S.r.renderBufferDirect = function (c, sc, g, ...a) { if (sc === null && A.magriDi(g)) { o.disegni++; const n = A.MAGRI.usati, v = vero.call(this, c, sc, g, ...a); if (A.MAGRI.usati !== n) o.corti++; return v } return vero.call(this, c, sc, g, ...a) }; try { S.r.shadowMap.needsUpdate = true; for (let k = 0; k < 6; k++) await L.quadro() } finally { S.r.renderBufferDirect = d } return o }
    /** Ci si avvicina passo per passo attraverso la distanza in cui cambia l'elenco. A ogni passo: quello che si vede davvero contro l'intero, e quanto cambia l'immagine da un passo all'altro in più di quanto cambierebbe comunque. */
    W.avvicina = async (c, raggio, errore, passi = 16) => {
      const m = new V(...c), via = W.base.p.clone().sub(m).setY(0).normalize(), p = 2 / (S.c.projectionMatrix.elements[5] * alto()), soglia = errore / (A.MAGRI.punto * p) + raggio, G = S.r.getContext(), w = S.r.domElement.width, h = S.r.domElement.height, ora = performance.now(), conta = S.conta; performance.now = () => ora
      const scatta = async (accesi) => { A.MAGRI.accesi = accesi; S.conta = conta; await L.quadro(); S.conta = conta; L.ritrai(S); G.bindFramebuffer(G.FRAMEBUFFER, null); const v = new Uint8Array(w * h * 4); G.readPixels(0, 0, w, h, G.RGBA, G.UNSIGNED_BYTE, v); return v }
      const diff = (a, b) => { let n = 0, max = 0, somma = 0; for (let i = 0; i < a.length; i++) { if ((i & 3) === 3) continue; const d = Math.abs(a[i] - b[i]); somma += d; if (d > 8) n++; if (d > max) max = d } return [n, max, somma / a.length] }, R = [], foto = []
      try { let pa = null, pi = null
        for (let k = 0; k < passi; k++) { const d = soglia * (1.06 - 0.12 * k / (passi - 1)); S.c.position.copy(m).addScaledVector(via, d); S.c.position.y = m.y + d * 0.12; S.c.lookAt(m); S.c.updateMatrixWorld(); if (!k) for (let j = 0, q = 0; j < 60 && q < 3; j++) { await L.quadro(); await new Promise((f) => setTimeout(f, 200)); q = S.guardia.libera ? q + 1 : 0 }
          A.MAGRI.usati = 0; const a = await scatta(true), usati = A.MAGRI.usati; if (k === 7 || k === 8) foto.push(S.r.domElement.toDataURL('image/png')); const i = await scatta(false), [n, max] = diff(a, i); R.push({ d: Math.round(d), usati, diversi: n, max, inPiu: pa ? +(diff(a, pa)[2] - diff(i, pi)[2]).toFixed(4) : 0, comunque: pa ? +diff(i, pi)[2].toFixed(3) : 0 }); pa = a; pi = i }
      } finally { delete performance.now; A.MAGRI.accesi = true; S.c.position.copy(W.base.p) } return { soglia: Math.round(soglia), punti: w * h * 3, R, foto }
    }
    W.foto = async () => { A.MAGRI.usati = 0; await L.quadro(); const usati = A.MAGRI.usati, o = await L.foto('intero'); return { usati, ...o } }
  })
  let peggio = 0
  for (const n of (E.POSTI ?? 'veloce,terrazza,saxner,seggiovia').split(',')) {
    console.log('▪', n, JSON.stringify(await p.evaluate((n) => __magri.congela(n), n))); const chi = await p.evaluate(() => __magri.chi()), M = chi.filter((q) => q.k >= 0), somma = (k) => Math.round(M.reduce((a, q) => a + q[k], 0) / 1000)
    console.log(`▪ ${n}: ${chi.length} maglie con elenchi corti, ${M.length} magre; triangoli da ${somma('interi')} a ${somma('magri')} mila; fanno ombra ${M.filter((q) => q.ombra).length}`)
    const visti = [], lontani = [...M].sort((a, b) => b.interi - b.magri - a.interi + a.magri).filter((q) => { if (visti.some((v) => Math.hypot(v[0] - q.c[0], v[2] - q.c[2]) < 40)) return false; visti.push(q.c); return true }).slice(0, 4)
    for (const [nome, c, fov] of [['davanti', null, null], ...lontani.flatMap((q) => [null, 14, 5].map((f) => [`${q.d}m-${f ? 'zoom' + f : 'occhio'}`, q.c, f]))]) {
      await p.evaluate((c, f) => __magri.mira(c, f), c, fov); const { foto, ...o } = await p.evaluate(() => __magri.foto()); if (o.con.oltre3 > peggio) peggio = o.con.oltre3
      foto.forEach((u, i) => writeFileSync(`${U}/magri-${n}-${nome}-${i ? 'intero' : 'magro'}.png`, Buffer.from(u.split(',')[1], 'base64'))); console.log(`▪ ${n} ${nome}: ${JSON.stringify(o)}`)
    }
    console.log(`▪ ${n} memoria ${JSON.stringify(await p.evaluate(() => __magri.memoria()))}`); const om = await p.evaluate(() => __magri.ombre()); console.log(`▪ ${n} ombre ${JSON.stringify(om)}`); if (om.corti) { male = 1; console.log('▪ NELLE OMBRE È ENTRATO UN ELENCO CORTO') }
    for (const q of lontani.slice(0, 2)) for (const e of q.errori) { // il passaggio, in movimento
      await p.evaluate(() => __magri.mira(null, null)); const { foto, R, ...o } = await p.evaluate((c, r, e) => __magri.avvicina(c, r, e), q.c, q.r, e); foto.forEach((u, i) => writeFileSync(`${U}/magri-${n}-${q.d}m-passaggio-${e}-${i}.png`, Buffer.from(u.split(',')[1], 'base64')))
      console.log(`▪ ${n} verso ${q.d}m, elenco da ${e} m: ${JSON.stringify(o)} punti diversi dall'intero al massimo ${Math.max(...R.map((x) => x.diversi))}, tremolio in più al massimo ${Math.max(...R.map((x) => x.inPiu))} (cambia comunque ${Math.max(...R.map((x) => x.comunque))})`); for (const x of R) console.log(`▪     ${JSON.stringify(x)}`)
    }
    await p.evaluate(() => __magri.scongela())
  }
  console.log('▪ peggiore: punti cambiati di oltre 3 su 255 =', peggio)
} catch (e) { male = 1; console.log('ERR', e.stack) } finally { try { await b?.close() } catch {} G.kill(); setTimeout(() => process.exit(male), 1000) }
