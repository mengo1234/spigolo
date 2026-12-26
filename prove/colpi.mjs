// I colpi filmati nel gioco vero: ogni cosa presa in pieno a 10, 30 e 60 all'ora, vista di fianco in quattro momenti.
// PORTA=5473 node prove/colpi.mjs cartella [albero,alberello,palina,avviso,cartellone,panchina,cestino,rete,legno,persona,motoslitta,animale]   (server acceso)
// Un foglio per cosa: le righe sono le velocità, le colonne il tempo dopo il colpo. LIVELLO=alta · LATO=640x400 · VELOCITA=10,30,60
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const TUTTI = 'albero,alberello,palina,avviso,cartellone,panchina,cestino,rete,legno,persona,motoslitta,animale'
const [, , cartella = 'prove/uscite/colpi', scelti = TUTTI] = process.argv, [W, H] = (process.env.LATO ?? '640x400').split('x').map(Number), KMH = (process.env.VELOCITA ?? '10,30,60').split(',').map(Number), TEMPI = (process.env.TEMPI ?? '0.06,0.35,0.9,2.2').split(',').map(Number)
mkdirSync(cartella, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--hide-scrollbars'] })
let male = 0; const p = await b.newPage(); await p.setViewport({ width: W, height: H }); p.on('pageerror', (e) => { male++; console.log('ERR', e.message, e.stack?.split('\n')[1] ?? '') }); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && (male++, console.log('·', m.text().slice(0, 900))))
await p.evaluateOnNewDocument(() => { window.WebSocket = class { constructor() { this.readyState = 0 } addEventListener() {} send() {} close() {} } }) // chi salva un file non ricarica la pagina a metà filmato
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5473}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 200000 })
await p.evaluate((n) => { const s = window.__s.scena; s.scegli(n); s.bloccaQualita = true; s.disegna = () => {}; document.getElementById('giretto').click() }, process.env.LIVELLO ?? 'alta')
await p.waitForFunction("document.body.dataset.schermo === 'sci' && window.__s.S?.R?.extra", { timeout: 300000 })
await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })
await p.evaluate(async () => {
  const S = __s.S, sc = __s.scena, M = sc.ap, { posaIdeale } = await import('/src/sciatore.js'); S.fase = 'foto'; S.demo = false; S.passi = null; if (sc.guardia) sc.guardia.spenta = true
  const passo = sc.passo.bind(sc), d = S.giro.d, X = S.R.extra; sc.passo = () => {}; M.sorprese_ = X.sorprese
  const zitto = new Proxy({}, { get: (_, k) => (k === 'c' ? null : () => null) }), muto = new Proxy(function () {}, { get: (_, k) => (k === 'suono' ? zitto : muto), apply: () => null }), h = (x, z) => M.altezza(x, z)
  const giu = (x, z) => { const e = 3; return Math.atan2(-(h(x + e, z) - h(x - e, z)), h(x, z + e) - h(x, z - e)) }
  const serie = (nome) => M.urti?.S.serie.get(nome) ?? null
  /** Dove sta la cosa: { x, z, rot (verso del colpo), prima() } */
  const cerca = {
    async albero(alto = [11, 17], picc = false) { M.prepara(-470, -430); await M.pronto; let m = null, q = 1e9; const lista = [], tutti = lista; for (const f of M.foreste.values()) for (let k = 0; k < f.length; k += 5) tutti.push([f[k], f[k + 2], f[k + 3]]); if (picc) for (const f of M.boschi.piante.values()) for (let k = 0; k < f.giovani.length; k += 8) tutti.push([f.giovani[k], f.giovani[k + 2], f.giovani[k + 3], 1]); const vicini = lista.filter(([x, z]) => Math.hypot(x + 470, z + 430) < 160); for (const [x, z, a, g] of vicini) if (a > alto[0] && a < alto[1] && !!g === picc) { const l = vicini.reduce((n, o) => (o[0] === x && o[1] === z ? n : Math.min(n, Math.hypot(o[0] - x, o[1] - z))), 99), v = Math.hypot(x + 470, z + 430) - Math.min(l, 6) * 40; if (l > 3.2 && v < q) { q = v; m = { x, z } } } return m },
    alberello() { return this.albero([1.9, 3.1], true) },
    palina() { const L = M.segni.pali; const q = L[Math.floor(L.length * 0.4)]; return { x: q.x, z: q.z } },
    di(nome, k = 0.5) { const L = serie(nome)?.lista ?? M.segni.scorta.serie.get(nome).lista, q = L[Math.floor(L.length * k)]; return { x: q.x, z: q.z, davanti: q.giro } },
    avviso() { return this.di('avviso') }, cartellone() { const q = this.di('cartellone', 0.2); return { ...q, x: q.x + Math.cos(q.davanti) * 1.78, z: q.z - Math.sin(q.davanti) * 1.78 } }, panchina() { return this.di('panchina') }, lancia() { return this.di('lancia') }, ventola() { return this.di('ventola') }, cestino() { return this.di('cestino', +(window.QUALE ?? 0.5)) }, motoslitta() { return this.di('motoslitta') },
    muro(tipo) { const L = M.barriere.lista.filter((s) => s.tipo === tipo && (tipo !== 'legno' || s.alto < 1.5) && Math.hypot(s.bx - s.ax, s.bz - s.az) > 2), s = L[Math.floor(L.length / 2)], x = (s.ax + s.bx) / 2, z = (s.az + s.bz) / 2, a = Math.atan2(-(s.bz - s.az), -(s.bx - s.ax)) * 1, n = [s.bz - s.az, -(s.bx - s.ax)], v = giu(x, z), rot = Math.atan2(n[0], -n[1]); return { x, z, rot: Math.cos(rot - v) > 0 ? rot : rot + Math.PI } },
    rete() { return this.muro('rete') }, legno() { return this.muro('legno') },
    persona() { const { protetto } = window.__armi, G = S.gente, n = G.lista.find((q) => q.vivo && !protetto(q) && q.stato === 'scia' && !q.azione && !q.giu && !q.tavola && q.liv > 0 && q.ruolo === 'scia'); return n ? { x: n.x, z: n.z, n } : null }, bambino() { const n = S.gente.lista.find((q) => q.vivo && (q.bimbo || q.ruolo === 'allievo') && !q.azione && !q.giu); return n ? { x: n.x, z: n.z, n } : null }, animale() { const L = M.segni.pali, q = L[Math.floor(L.length * 0.25)]; return { x: q.x + 9 * Math.cos(giu(q.x, q.z)), z: q.z + 9 * Math.sin(giu(q.x, q.z)) } },
  }
  const chi = {
    persona(D) { D.fermo = () => { const n = D.n; n.v = n.vc = n.di = 0.3; n.tregua = 0; D.x = n.x; D.z = n.z }; return D.n },
    bambino(D) { D.fermo = () => { const n = D.n; n.v = n.vc = n.di = 0.3; n.tregua = 0; D.x = n.x; D.z = n.z }; return D.n },
    animale(D, rot) { const A = M.animali; A.sorprese_ = 0; const b = D.b = A.attore(A.disegno.specie.has('cervo') ? 'cervo' : 'camoscio', D.x, D.z, -rot + 1.5); if (!b) return null; b.salvo = 0; D.fermo = () => { A.guida(b, D.x, D.z, -rot + 1.5, 0, 1 / 60); const l = Math.hypot(b.x - d.x, b.z - d.z); if (l < 1.3) { b.stato = 'x'; b.v = 0 } }; return b },
  }
  window.__armi = await import('/src/armi.js')
  window.QUALE = 0.8
  window.colpisci = async (nome, kmh, tempi) => {
    const D = await cerca[nome](); if (!D) return { errore: 'non trovato' }; M.urti?.azzera(); if (M.boschi.carico) { M.boschi.carico.stati.clear(); M.boschi.carico.extra.length = 0; M.boschi.centro.x = 1e9 }
    const v = kmh / 3.6, rot = D.rot ?? (D.davanti !== undefined ? -D.davanti : giu(D.x, D.z)), ux = Math.sin(rot), uz = -Math.cos(rot), fuori = 0.05, L = Math.max(4, v * 0.45), foto = [], c = sc.c
    M.prepara(D.x, D.z); await M.pronto; d.caduta = null; d.immune = 0; d.cade = true; d.aria = 0; d.metti(D.x - ux * L - uz * fuori, D.z - uz * L + ux * fuori, rot); sc.salta = true; d.aria = 0; d.immune = 0
    let t = sc.t ?? 0, preso = null, k = 0; const dt = 1 / 60, prima = JSON.stringify(M.urti?.conti ?? {}); if (chi[nome]) { for (let i = 0; i < 40; i++) { M.aggiorna(c, { x: D.x, y: h(D.x, D.z), z: D.z }, sc.t += dt); S.gente?.passo(dt, { x: D.x + 30, z: D.z, y: h(D.x, D.z), rotta: rot, v: 0, a: 0 }); M.animali?.passo(S, dt, muto) } if (!chi[nome](D, rot)) return { errore: 'nessuno in giro' } }
    const inquadra = () => { const libero = (l) => { let m = 99; for (let q = 1; q < 8; q++) { const x = D.x - uz * q * l, z = D.z + ux * q * l; for (const f of M.foreste.values()) for (let k = 0; k < f.length; k += 5) if (f[k] !== D.x) m = Math.min(m, Math.hypot(f[k] - x, f[k + 2] - z) - f[k + 3] * 0.2) } return m }, lato = (D.lato ??= libero(1) >= libero(-1) ? 1 : -1), X0 = D.x + ux * 1.6, Z0 = D.z + uz * 1.6, r = nome === 'albero' ? 9 : 6.2, x = X0 - uz * r * lato - ux * r * 0.35, z = Z0 + ux * r * lato - uz * r * 0.35, y = Math.max(h(x, z) + 1.5, h(X0, Z0) + 1.2); c.position.set(x, y, z); c.up.set(0, 1, 0); c.fov = 52; c.near = 0.15; c.updateProjectionMatrix(); c.lookAt(X0, h(X0, Z0) + (nome === 'albero' ? 3 : 0.8), Z0); c.updateMatrixWorld() }
    for (let i = 0; i < 480 && k < tempi.length; i++) {
      if (!preso) { d.v = v; d.rotta = rot; d.corsa = undefined; d.derapata = 0; d.eventi.length = 0; D.fermo?.(); const q = (D.x - d.x) * ux + (D.z - d.z) * uz; d.x += (D.x - uz * fuori - ux * q - d.x) * 0.5; d.z += (D.z + ux * fuori - uz * q - d.z) * 0.5 }
      S.fluida ??= posaIdeale(0); d.passo(null, dt); __incontri(S, dt, muto); passo(dt, posaIdeale(0)); d.scossa = Math.max(0, (d.scossa ?? 0) - dt * 2.2)
      if (!preso && ((D.x - d.x) * ux + (D.z - d.z) * uz < 0.45 || d.v < v * 0.97 || d.caduta || JSON.stringify(M.urti?.conti ?? {}) !== prima)) { preso = i * dt; D.lascia?.(); if (D.n) D.fermo = null }
      if (D.n || D.b) (D.diario ??= []).push([i, +Math.hypot((D.n ?? D.b).x - d.x, (D.n ?? D.b).z - d.z).toFixed(1), +((D.n ?? D.b).y - d.y).toFixed(1), (D.n ?? D.b).stato, d.aria, D.n?.tregua, D.n?.vivo, S.gente?.lista.includes(D.n), M.animali?.quieto, d === S.d])
      if (preso !== null && i * dt - preso >= tempi[k]) { inquadra(); M.boschi.aggiorna(c, sc.t); M.ombre?.aggiorna(c, D.x, h(D.x, D.z), D.z, true); sc.ritrae(); sc.ritrae(); foto.push(sc.r.domElement.toDataURL('image/jpeg', 0.9)); k++ }
    }
    D.lascia?.(); return { foto, diario: D.diario?.filter((_, i) => i % 9 === 0).slice(0, 8), v: +(d.v * 3.6).toFixed(1), caduta: d.caduta?.modo ?? d.caduta?.causa ?? null, conti: M.urti?.conti, svegli: M.urti?.corpi.size, spoglio: nome.startsWith('alber') ? [...M.boschi.carico.stati.values()].map((s) => +(1 - s.q.reduce((a, b) => a + b) / 12).toFixed(2)).slice(0, 5) : undefined, n: D.n && { azione: D.n.azione?.fa, come: D.n.azione?.come, giu: D.n.giu }, b: D.b && { stato: D.b.stato, vivo: D.b.vivo, specie: D.b.nome, ruzzola: D.b.ruzzola } }
  }
  window.__incontri = (await import('/src/avventura.js')).incontri
})
const foglio = await b.newPage(); await foglio.setContent('<canvas></canvas>')
for (const nome of scelti.split(',')) {
  const via = Date.now(), righe = []; for (const k of KMH) { let r; try { r = await p.evaluate((n, k, t) => window.colpisci(n, k, t), nome, k, TEMPI) } catch (e) { r = { errore: e.message.slice(0, 400) } } if (r.errore) male++; const { foto = [], ...dati } = r; righe.push(foto); console.log(nome, k, 'km/h', JSON.stringify(dati)) }
  const url = await foglio.evaluate(async (R, W, H) => { const c = document.querySelector('canvas'); c.width = W * Math.max(...R.map((r) => r.length), 1); c.height = H * R.length; const x = c.getContext('2d'); for (const [j, r] of R.entries()) for (const [i, u] of r.entries()) { const m = new Image(); m.src = u; await m.decode(); x.drawImage(m, i * W, j * H) } return c.toDataURL('image/jpeg', 0.9) }, righe, W, H); writeFileSync(`${cartella}/${nome}.jpg`, Buffer.from(url.split(',')[1], 'base64')); console.log(`  ${((Date.now() - via) / 1000).toFixed(0)} s`)
}
await b.close(); console.log(male ? `MALE ${male}` : 'senza errori'); process.exit(male ? 1 : 0)
