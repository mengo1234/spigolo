// node prove/arredo.mjs (server acceso; CHROME, ANGOLO e PORTA come nelle altre): le cose di gare e piste stanno dove devono?
// Distanza delle partenze dagli arrivi degli impianti, luce sotto gli archi, urti che combaciano con le forme, piedi nella neve, tela delle stampe, peso dei modelli.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(), avvisi = []; await p.setViewport({ width: 412, height: 892 }); p.on('pageerror', (e) => avvisi.push('ERR ' + e.message)); p.on('console', (m) => { if (/piena|Shader|error/i.test(m.text()) && !/Failed to load|KHR_parallel_shader_compile extension not supported/.test(m.text())) avvisi.push(m.text().slice(0, 200)) })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo", { timeout: 90000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 150000 })
const r = await p.evaluate(async () => {
  const S = window.__s.S, M = window.__s.scena.ap, X = S.R.extra, G = X.gare, { scorta } = await import('/src/scorta.js'), { tipografia } = await import('/src/sostanze.js'), h = (x, z) => M.altezza(x, z), out = []; S.fase = 'prova'
  const C = scorta(M.scena); const di = (ok, t) => out.push([!!ok, t]); di(C.unici.length > 40, `${C.unici.length} oggetti unici, ${C.serie.size} serie, ${[...C.serie.values()].reduce((s, q) => s + q.lista.length, 0)} esemplari`)
  // le partenze lontane dagli arrivi delle seggiovie
  const monti = M.impianti.map((i) => i.monte), da = G.lista.map((g) => { const a = G.posto(g, 0); return Math.min(...monti.map(([x, z]) => Math.hypot(a.x - x, a.z - z))) }); di(Math.min(...da) >= 62, `partenza più vicina a un arrivo di impianto: ${Math.min(...da).toFixed(1)} m (almeno 62)`)
  const accese = C.unici.map((u) => u.o.visible); for (const u of C.unici) u.o.visible = true // gli arrivi si montano solo in gara
  // sotto gli archi si passa: in mezzo libero, sulle gambe no
  let chiusi = 0, molli = 0; for (const g of G.lista) for (const s of [0, g.lunga]) { const a = G.posto(g, s), m = Math.min(6.2, Math.max(4.4, g.w * 0.3)); for (let l = -(m - 1.4); l <= m - 1.4; l += 0.35) for (const k of [-3, -1, 0, 1, 3]) if (C.urto(a.x + a.tz * l + a.tx * k, a.z - a.tx * l + a.tz * k)) chiusi++; for (const q of [-1, 1]) if (!C.urto(a.x + a.tz * m * q, a.z - a.tx * m * q)) molli++ }
  di(!chiusi, `passaggio libero sotto gli archi (${chiusi} punti chiusi)`); di(!molli, `le gambe degli archi fermano davvero (${molli} si attraversano)`)
  C.unici.forEach((u, i) => { u.o.visible = accese[i] })
  // i piedi: niente ostacoli in aria o lontani dal loro oggetto, e niente ostacoli in mezzo alle piste delle gare
  let soli = 0; const cose = [...C.unici, ...[...C.serie.values()].flatMap((s) => s.lista)]; for (const q of C.caselle.values()) for (const v of q) if (!cose.some((u) => Math.hypot(u.x - v.x, u.z - v.z) < (u.r ?? 3) + v.r + 6)) soli++; di(!soli, `${soli} ostacoli senza un oggetto vicino`)
  let alti = 0, peggio = 0; for (const s of C.serie.values()) if (!/^(freccia|insegna)/.test(s.nome)) for (const e of s.lista) {
    const w = { cartellone: 1.78, striscione: 1.6 }[s.nome] ?? 0, c = Math.cos(e.giro ?? 0) * w, n = Math.sin(e.giro ?? 0) * w // chi ha due gambe si misura sotto ogni gamba, dove il modello segue la pendenza
    const d = [1, -1].map((l) => e.y + l * (c * (e.gx ?? 0) - n * (e.gz ?? 0)) - h(e.x + l * c, e.z - l * n)).sort((a, b) => Math.abs(b) - Math.abs(a))[0]; if (d > 0.06 || d < -0.6) { alti++; peggio = Math.abs(d) > Math.abs(peggio) ? d : peggio } } di(!alti, `${alti} oggetti di serie staccati dalla neve (peggiore ${peggio.toFixed(2)} m)`)
  let sulla = 0; for (const g of G.lista) for (let s = 20; s < g.lunga - 12; s += 4) { const a = G.posto(g, s); if (C.urto(a.x, a.z)) sulla++ } di(!sulla, `${sulla} ostacoli sulla linea delle gare`)
  // il trampolino che si vede è quello su cui si scia
  const { profiloSalto, LUNGO } = await import('/src/parco-neve.js'); let scarto = 0; for (const q of X.sorprese.parco) for (let u = 0.2; u < LUNGO; u += 0.4) { const a = u - LUNGO / 2; scarto = Math.max(scarto, Math.abs(X.sorprese.quota(q.x + q.tx * a, q.z + q.tz * a) - profiloSalto(u, 0))) } di(scarto < 0.02, `trampolini: forma e fisica differiscono al massimo di ${(scarto * 100).toFixed(1)} cm`)
  const { Banco } = await import('/src/banco.js'); for (const u of C.unici) { const B = new Banco(2, u.suolo); for (const _ of u.fa(B)); } // tutte le stampe, anche quelle che nascono avvicinandosi
  di(tipografia().libero >= 0, `tela delle stampe: libero ${(tipografia().libero * 100).toFixed(0)}%, ${tipografia().zone.size} stampe`)
  const pesi = []; for (const [n, s] of C.serie) { const t = [2, 1, 0].map((g) => { if (s.forma) { const f = s.forma(g); return Math.round((f.index ?? f.attributes.position).count / 3) } const B = new Banco(g); /* i pezzi degli urti danno la forma già fatta */ for (const _ of s.fa(B) ?? []); return Math.round(B.k / 3) }); pesi.push([n, ...t, s.lista.length]) } out.push([true, 'triangoli per modello (vicino, medio, lontano, esemplari):\n' + pesi.sort((a, b) => b[1] - a[1]).map((q) => '      ' + q.join(' · ')).join('\n')]); return out
})
let male = 0; for (const [ok, t] of r) { if (!ok) male++; console.log(ok ? 'ok ' : 'NO ', t) } for (const a of new Set(avvisi)) { console.log('!! ', a); male++ }
console.log(male ? `${male} cose da sistemare` : 'TUTTO BENE'); await b.close(); process.exitCode = male ? 1 : 0
