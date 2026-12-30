// Le voci della gente nella partita vera. PORTA=5410 USCITE=cartella node prove/spigolo-voci-tutti.mjs dopo   (serve il gioco acceso; «prima» non misura niente: queste voci non c'erano)
// Controlla: parte la voce di chi ha il fumetto, dalla sua parte, con la bocca che si muove; due che si parlano non si coprono; la stessa frase non torna subito; si caricano solo i pacchetti di chi è vicino; se un pacchetto non arriva resta la scritta.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
if (process.argv[2] === 'prima') { console.log('prima: niente da misurare'); process.exit(0) }
const SEC = +(process.env.SECONDI ?? 240), uscite = process.env.USCITE ?? 'prove/uscite/spigolo', base = `http://127.0.0.1:${process.env.PORTA ?? 5410}/`, dorme = (t) => new Promise((f) => setTimeout(f, t)); mkdirSync(uscite, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--window-size=960,540'] })
let male = 0; const dico = (si, che) => { if (!si) male++; console.log(si ? 'ok' : 'NO', che) }
try {
  const p = await b.newPage(), errori = [], presi = new Map(); let blocca = false, negati = 0
  await p.setViewport({ width: 960, height: 540 }); p.on('pageerror', (e) => errori.push(String(e.message).slice(0, 200))); await p.setRequestInterception(true)
  p.on('request', (r) => { if (blocca && /\/voci\/gente-/.test(r.url())) { negati++; r.abort() } else r.continue() })
  p.on('response', async (r) => { const m = r.url().match(/\/voci\/(gente-[^.]+)\./); if (m && r.ok()) presi.set(m[1], (await r.buffer().catch(() => [])).length) })
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('spigolo', JSON.stringify({ qualita: 'media', voce: true, scelto: true, pratico: true, modo: 'joystick', attrezzo: 'sci' })) } catch {} })
  await p.goto(base, { timeout: 180000 }); await p.waitForFunction('document.body.dataset.vivo', { timeout: 180000 }); await p.evaluate(() => document.getElementById('aperta').click())
  await p.waitForFunction("window.__s?.S?.fase === 'scia' && __s.S.gente?.pronti && __s.S.R.mondo.mezzi?.A?.voce?.attorno && !document.body.classList.contains('sipario')", { timeout: 300000 }).catch(async () => { await p.screenshot({ path: `${uscite}/voci-ferma.jpg`, type: 'jpeg' }).catch(() => {}); throw Error('la partita non parte: ' + await p.evaluate(() => { const S = window.__s?.S, A = S?.R?.mondo?.mezzi?.A; return JSON.stringify({ fase: S?.fase, gente: !!S?.gente?.pronti, mezzi: !!S?.R?.mondo?.mezzi, A: !!A, voce: !!A?.voce, attorno: !!A?.voce?.attorno, corpo: document.body.className }) })) })
  await p.evaluate(async () => {
    const { voceDi } = await import('/src/voci-gente.js'), { labbra } = await import('/src/labbra-voce.js'), S = __s.S, X = S.R.extra, W = S.R.mondo.mezzi.A.voce, A = W.attorno, t = () => performance.now(), L = window.__voci = { fumetti: 0, sentite: [], perse: [], coperte: [], ripetute: [], doppie: 0, insieme: 0, quadri: 0 }
    if (X.gare) X.gare.tregua = 1e9; if (X.vivi) X.vivi.tregua = 1e9; if (X.giochi?.yeti) X.giochi.yeti.riposo = 1e9
    const f = A.fumetto.bind(A), s = A.suona.bind(A), detto = new Map()
    A.fumetto = (n, testo, m) => { const q = f(n, testo, m), r = Math.hypot((n.x ?? 1e9) - S.d.x, (n.z ?? 1e9) - S.d.z); if (r < 30 || q) { L.fumetti++; if (q) q.nato = t(); else L.perse.push([testo, n.ruolo ?? '', m, voceDi(n, [])]) } return q }
    A.suona = (q, ...a) => {
      const ok = s(q, ...a); if (!ok) return ok; const v = A.vive.at(-1), io = q.voce === 'bomba', e = { voce: q.voce, testo: q.testo, attesa: Math.round(t() - (q.nato ?? t())), pacco: q.taglio[0], bocca: 0, mossa: 0, pan: +v.stereo.pan.value.toFixed(2), t: t(), dura: v.taglio[2], io, r: +v.r.toFixed(1) }; v.nota = e; L.sentite.push(e)
      if (!io) { const M = a[1].matrixWorld.elements, dx = q.p.x - a[1].position.x, dz = q.p.z - a[1].position.z; e.destra = +((dx * M[0] + dz * M[2]) / (Math.hypot(dx, dz) || 1)).toFixed(2); const prima = detto.get(q.testo); if (prima && t() - prima < 20000) L.ripetute.push([q.testo, Math.round((t() - prima) / 1000)]); detto.set(q.testo, t()) }
      for (const w of A.vive) if (w !== v && !io && w.p && w.n !== q.n) { const vicini = Math.hypot(w.p.x - q.p.x, w.p.z - q.p.z); if ((w.n.gruppo && w.n.gruppo === q.n.gruppo) || vicini < 4) L.coperte.push([w.testo, q.testo, +vicini.toFixed(1), +(w.fine - A.suono.c.currentTime).toFixed(2)]) }
      return ok
    }
    const giro = () => { L.quadri++; L.insieme = Math.max(L.insieme, A.vive.length); const chi = new Set(); for (const v of A.vive) { if (v.n) { if (chi.has(v.n)) L.doppie++; chi.add(v.n) } const B = v.p && labbra(v.p.parlante ?? v.p.persona?.rif ?? v.n); if (B && v.nota) { v.nota.bocca++; const k = B.apertura; if (k !== v.ieri) v.nota.mossa++; v.ieri = k } } requestAnimationFrame(giro) }; giro()
  })
  const inizio = presi.size, vai = (k) => p.evaluate(async (k) => { const { voceDi } = await import('/src/voci-gente.js'), S = __s.S, L = S.gente.lista.filter((n) => n.vivo && n.x !== undefined && !(n.giu > 0)), P = L.filter((n) => /^[ntb][mf]$/.test(voceDi(n, []))), G = k % 3 < 1 && P.length ? P : L, n = G[k * 7 % G.length]; if (!n) return; S.giro.vai(n.x + 2.5, n.z + 1.5, Math.atan2(-2.5, -1.5)); S.d.v = 0; S.d.caduta = null }, k)
  const fine = Date.now() + SEC * 1000; let k = 0, foto = 0
  while (Date.now() < fine) { await vai(k++); for (let i = 0; i < 9; i++) { await dorme(1000); if (foto < 4 && await p.evaluate(() => __s.S.R.mondo.mezzi.A.voce.attorno.vive.some((v) => v.p && v.r < 8))) { await p.screenshot({ path: `${uscite}/voci-${foto++}.jpg`, quality: 80, type: 'jpeg' }); break } } }
  const r = await p.evaluate(() => { const V = __s.S.R.mondo.mezzi.A.voce; return { ...__voci, accesa: V.accesa, contesto: V.suono.c.state } })
  // un pacchetto che non arriva: la frase resta scritta e il gioco va avanti
  blocca = true; const guasto = await p.evaluate(async () => { const S = __s.S, A = S.R.mondo.mezzi.A.voce.attorno, { voceDi } = await import('/src/voci-gente.js'); A.zittisci(); const c = new Set(A.banca.pronte.keys()); for (const n of S.gente.lista) { if (!n.vivo) continue; const M = A.indice[voceDi(n, A.sentiti)]; const e = M && [...M].find(([, L]) => !c.has(L[0][0])); if (!e) continue; const prima = __voci.sentite.length, detta = S.gente.di ?? null; const q = A.fumetto(n, e[0], 'prova'); await new Promise((f) => setTimeout(f, 3000)); return { testo: e[0], chiesta: !!q, suonata: __voci.sentite.slice(prima).some((x) => x.testo === e[0]), attesa: A.attesa.length, detta: !!detta, fase: S.fase } } return null })
  writeFileSync(`${uscite}/voci-dopo.json`, JSON.stringify({ ...r, guasto, negati, presi: [...presi], errori }, null, 1))
  const G = r.sentite.filter((q) => !q.io), att = G.map((q) => q.attesa).sort((a, c) => a - c), mute = G.filter((q) => q.dura > .5 && !q.mossa), storte = G.filter((q) => Math.abs(q.destra) > .3 && Math.abs(q.pan) > .05 && Math.sign(q.pan) !== Math.sign(q.destra)), voci = {}; for (const q of r.sentite) voci[q.voce] = (voci[q.voce] ?? 0) + 1
  const mb = [...presi.values()].reduce((a, c) => a + c, 0) / 1e6
  console.log(`${k} posti, ${r.fumetti} fumetti vicini, ${r.sentite.length} voci sentite, ${r.perse.length} solo scritte; attesa a metà ${att[att.length >> 1]} ms, peggiore ${att.at(-1)} ms`, voci); console.log('solo scritte', JSON.stringify(r.perse.slice(0, 15)))
  dico(r.accesa && r.contesto === 'running' && G.length >= 8, `si sentono: ${G.length} persone`)
  dico(!storte.length, `la voce arriva dal lato di chi parla (${storte.length} dal lato sbagliato)`); dico(mute.length <= G.length * .1, `la bocca si muove con la voce (${mute.length} ferme su ${G.length})`)
  dico(r.insieme <= 3 && !r.doppie, `mai più di tre insieme (${r.insieme}), mai due voci dalla stessa persona`); dico(!r.coperte.length, `chi si parla non si copre ${JSON.stringify(r.coperte.slice(0, 5))}`); dico(!r.ripetute.length, `nessuna frase torna entro 20 secondi ${JSON.stringify(r.ripetute.slice(0, 5))}`)
  dico(inizio <= 12, `all’inizio ${inizio} pacchetti della gente`); dico(mb < 12, `in tutto ${presi.size} pacchetti caricati, ${mb.toFixed(1)} MB`); dico(guasto && guasto.chiesta && !guasto.suonata && !guasto.attesa && guasto.fase === 'scia', `se il pacchetto non arriva resta la scritta ${JSON.stringify(guasto)} (${negati} rifiutati)`); dico(!errori.length, 'nessun errore ' + errori.slice(0, 3))
} catch (e) { dico(false, String(e.stack).slice(0, 700)) }
await b.close(); process.exit(male ? 1 : 0)
