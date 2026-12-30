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
    W.chi = () => { const R = []; S.scenaAp.traverseVisible((o) => { const l = o.isMesh && A.magriDi(o.geometry); if (!l) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const c = centro(o), s = o.matrixWorld.getMaxScaleOnAxis(), k = A.quale(l, A.MAGRI.punto * A.largoPunto(S.c, c, o.geometry.boundingSphere.radius * s, alto()) / s), i = o.geometry.index.count / 3; R.push({ d: Math.round(c.distanceTo(S.c.position)), k, errore: k < 0 ? 0 : l[k].errore, interi: i, magri: k < 0 ? i : l[k].i.length / 3, ombra: o.castShadow, c: c.toArray() }) }); return R }
    W.mira = async (c, fov) => { if (c) S.c.lookAt(new V(...c)); else S.c.quaternion.copy(W.base.q); S.c.fov = fov ?? W.base.f; S.c.updateProjectionMatrix(); S.c.updateMatrixWorld(); for (let k = 0, q = 0; k < 60 && q < 3; k++) { await L.quadro(); await new Promise((f) => setTimeout(f, 250)); q = S.guardia.libera ? q + 1 : 0 } }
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
    await p.evaluate(() => __magri.scongela())
  }
  console.log('▪ peggiore: punti cambiati di oltre 3 su 255 =', peggio)
} catch (e) { male = 1; console.log('ERR', e.stack) } finally { try { await b?.close() } catch {} G.kill(); setTimeout(() => process.exit(male), 1000) }
