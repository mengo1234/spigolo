// I riflessi: li prova dove servono (lastra di ghiaccio in pista, macchina parcheggiata, lago) con e senza raggi, conta i punti che cambiano e quelli non validi.
//   node prove/riflessi.mjs [cartella]     PORTA, CHROME, ANGOLO, LIVELLO, LATO come prove/amalgama.mjs; DOVE=ghiaccio,macchina,lago
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const cartella = process.argv[2] ?? 'prove/uscite/riflessi', [W, H] = (process.env.LATO ?? '960x540').split('x').map(Number), dove = (process.env.DOVE ?? 'ghiaccio,macchina,lago').split(','); mkdirSync(cartella, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: W, height: H }); let male = 0
const conta = (ok, che, quanto = '') => { if (!ok) male++; console.log(ok ? 'ok  ' : 'NO  ', che, quanto) }
p.on('pageerror', (e) => { male++; console.log('ERR', e.message) }); p.on('console', (m) => { if (/error|warn/i.test(m.type()) && !/404|toNonIndexed|GPU stall|KHR_parallel/.test(m.text())) { if (/shader|program|GL_/i.test(m.text())) male++; console.log('·', m.text().slice(0, 900)) } })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 200000 })
await p.evaluate((n) => { const s = window.__s.scena; s.scegli(n); s.bloccaQualita = true; s.disegna = () => {}; document.getElementById('giretto').click() }, process.env.LIVELLO ?? 'ultra')
await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 300000 })
for (const che of dove) {
  const r = await p.evaluate(async (che) => {
    const sc = window.__s.scena, M = sc.ap, c = sc.c, { ghiaccio } = await import('/src/neve.js'); window.__s.S.fase = 'foto'; sc.passo = () => {}
    let x, z, y, tx, ty, tz, tu = false, trovato = 0; const m = {}
    if (che === 'lago') { const [lx, lz] = M.paesaggio.centro, R = M.paesaggio.contorno, q = R.reduce((a, b2) => (Math.hypot(b2[0] - 545, b2[1] - 540) < Math.hypot(a[0] - 545, a[1] - 540) ? b2 : a)), d = Math.hypot(lx - q[0], lz - q[1]); x = q[0] - (lx - q[0]) / d * 3; z = q[1] - (lz - q[1]) / d * 3; M.prepara(x, z); await M.pronto; tx = lx; tz = lz; ty = M.paesaggio.livello + 1.5; y = Math.max(M.altezza(x, z), M.paesaggio.livello) + 2; trovato = d }
    if (che === 'macchina') { const v = M.paese.macchine.posti.filter((q) => !(q.neve > 0.5)), q = v.sort((a, b2) => (a.neve ?? 0) - (b2.neve ?? 0))[0], e = q.m.elements, l = Math.hypot(e[8], e[10]); tx = q.x; tz = q.z; x = q.x + e[8] / l * 4.6 + e[0] / l * 2.4; z = q.z + e[10] / l * 4.6 + e[2] / l * 2.4; M.prepara(x, z); await M.pronto; ty = M.altezza(tx, tz) + 0.75; y = M.altezza(x, z) + 1.35; trovato = v.length }
    if (che === 'ghiaccio') { // il punto più ghiacciato fra le piste, con chi scia sopra
      let q = null; for (const P of M.M.piste) for (const [a, b2] of P.p) for (let k = 0; k < 6; k++) { const u = a + (k % 3 - 1) * 7, w = b2 + (k > 2 ? 5 : -5); M.piste.vicina(u, w, m); const g = m.margine > 3 ? ghiaccio(M, u, w, m.margine) : 0; if (g > trovato) { trovato = g; q = [u, w] } }
      ;[tx, tz] = q ?? [-420, -330]; M.prepara(tx, tz); await M.pronto; const gx = M.altezza(tx + 3, tz) - M.altezza(tx - 3, tz), gz = M.altezza(tx, tz + 3) - M.altezza(tx, tz - 3), l = Math.hypot(gx, gz) || 1; x = tx + gx / l * 5.5; z = tz + gz / l * 5.5; y = M.altezza(x, z) + 1.25; ty = M.altezza(tx, tz) + 0.35; tu = true
    }
    sc.tu.gruppo.visible = tu; if (tu) { sc.tu.gruppo.position.set(tx, M.altezza(tx, tz), tz); sc.tu.gruppo.updateMatrixWorld(true) }
    M.prepara(x, z); await M.pronto; c.position.set(x, y, z); c.up.set(0, 1, 0); c.fov = 52; c.near = 0.3; c.far = 70000; c.updateProjectionMatrix(); c.lookAt(tx, ty, tz); c.updateMatrixWorld()
    const qui = { x: tx, y: ty, z: tz }; for (let k = 0; k < 6; k++) M.aggiorna(c, qui, 40 + k * 0.016); M.ombre?.aggiorna(c, qui.x, qui.y, qui.z, true); M.suolo?.aggiorna(qui.x, qui.z, true); M.paese?.macchine?.aggiorna(x, z); for (let k = 0; k < 40 && che === 'macchina' && !M.paese.macchine.maglie; k++) await new Promise((f) => setTimeout(f, 500)); M.paese?.macchine?.aggiorna(x + 9, z); M.paese?.macchine?.aggiorna(x, z)
    const Q = sc.qualita.ora, tela = document.createElement('canvas'), ctx = tela.getContext('2d', { willReadFrequently: true }), el = sc.r.domElement; tela.width = el.width; tela.height = el.height
    const foto = () => { sc.ritrae(); ctx.drawImage(el, 0, 0); return { d: ctx.getImageData(0, 0, tela.width, tela.height).data, u: tela.toDataURL('image/jpeg', 0.92) } }
    const n = Q.specchi; foto(); Q.specchi = 0; const A = foto(); Q.specchi = n; const B = foto(); let cambia = 0, neri = 0
    for (let i = 0; i < A.d.length; i += 4) { const a = A.d[i] + A.d[i + 1] + A.d[i + 2], b2 = B.d[i] + B.d[i + 1] + B.d[i + 2]; if (Math.abs(a - b2) > 9) cambia++; if (b2 < 6 && a > 60) neri++ }
    return { x: Math.round(x), z: Math.round(z), trovato: +trovato.toFixed(2), n, cambia: cambia / (A.d.length / 4), neri, a: A.u, b: B.u }
  }, che)
  for (const [n, u] of [['senza', r.a], ['con', r.b]]) writeFileSync(`${cartella}/${che}-${n}.jpg`, Buffer.from(u.split(',')[1], 'base64'))
  console.log(che, r.x, r.z, 'trovato', r.trovato, 'passi', r.n)
  conta(r.n ? r.cambia > 0.0005 : r.cambia === 0, `${che}: ${r.n ? 'i riflessi si vedono' : 'a questo livello sono spenti'}`, `${(r.cambia * 100).toFixed(2)}% dei punti`); conta(r.neri < 4, `${che}: nessun punto nero`, r.neri)
}
await b.close(); console.log(male ? `${male} cose non vanno` : 'tutto bene'); process.exit(male ? 1 : 0)
