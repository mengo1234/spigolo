// node prove/sciatori.mjs → due minuti di pista affollata: quanti si toccano fra loro, chi esce dalla pista, scatti, gesti, frasi, ms (server acceso; PORTA, CHROME, SEME)
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, protocolTimeout: 100000, args: ['--enable-gpu', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log(m.text().slice(0, 300)))
  await p.goto(`http://127.0.0.1:${process.env.PORTA}/prove/gente.html`); await p.evaluate((q) => { globalThis.SEME = q }, process.env.SEME ?? 11); await p.waitForFunction('window.pronto', { timeout: 60000 })
  console.log(process.env.PORTA, JSON.stringify(await p.evaluate(async () => {
    const { A } = window.palestra, P = A.percorsi[0]; A.corpi.Q.quanti = 0; let s0 = +(globalThis.SEME ?? 11); Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
    const o = { chiC: A.lista.filter((n) => n.ruolo === 'scia').map((n) => (A.mente.sveglia(n), n.tipo)).join(' '), quanti: 0, contatti: 0, fuori: 0, rotti: 0, giroMax: 0, latMax: 0, cadute: 0, salti: 0, gesti: {}, frasi: 0, urti: 0, ms: 0 }, dentro = new Map(), prima = new Map(); let s = 30, T = 0, N = 0
    for (let k = 0; k < 60 * 130; k++) {
      s += 7 / 60; if (s > P.lunga - 60) s = 30; const [x, z] = P.p(s), [x1, z1] = P.p(s + 2), d = { x, z, y: A.altezza(x, z), v: 7, rotta: Math.atan2(x1 - x, -(z1 - z)), a: false }
      const t = performance.now(), c = A.passo(1 / 60, d); T += performance.now() - t; N++; if (c) { o.urti++; A.butta(c, 1, d.x, d.z) }
      const L = A.lista.filter((n) => n.vivo); o.quanti = Math.max(o.quanti, L.length)
      for (const n of L) {
        if (!Number.isFinite(n.x + n.z + n.yaw + n.g.position.y)) o.rotti++; const q = prima.get(n)
        if (q && q.st === 'scia' && n.stato === 'scia' && !n.giu && !q.giu && !n.gira && !q.gira && Math.hypot(q.x - n.x, q.z - n.z) < 1) { const g = Math.abs(Math.atan2(Math.sin(n.yaw - q.yaw), Math.cos(n.yaw - q.yaw))) * 60 * 57.3; if (g > o.giroMax) { o.giroMax = Math.round(g); o.chi = [n.tipo, n.s | 0, +n.vc.toFixed(1), n.liv, +n.vs?.toFixed(2)] }; const l = Math.hypot(n.x - q.x, n.z - q.z) * 60; if (l > n.vc * 1.9 + 3) { o.fuori++; (o.salta ??= []).push([n.tipo, n.s | 0, +n.vc.toFixed(1), +l.toFixed(1), +n.vs.toFixed(1), !!n.capo, +n.blend.toFixed(2)]) } }
        if (n.stato === 'scia' && !n.giu) o.latMax = Math.max(o.latMax, +(Math.abs(A.lat(n, n.s)) - n.q.w / 2).toFixed(1)); if (n.daSolo && !q?.solo) o.cadute++; if (n.salto && !q?.salto) o.salti++; if (n.gesto && n.gesto !== q?.gesto) o.gesti[n.gesto.nome] = (o.gesti[n.gesto.nome] ?? 0) + 1; if (n.parla > 0 && !(q?.parla > 0)) o.frasi++
        prima.set(n, { x: n.x, z: n.z, yaw: n.yaw, st: n.stato, giu: n.giu, gira: n.gira, solo: n.daSolo, salto: n.salto, gesto: n.gesto, parla: n.parla })
      }
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if ((a.stato === 'fermo' && b.stato === 'fermo') || (a.capo && a.capo === b.capo)) continue; const h = Math.hypot(a.x - b.x, a.z - b.z) < 0.75, key = a.i * 99 + b.i; if (h && !dentro.get(key)) o.contatti++; dentro.set(key, h) }
      if (k % 200 === 0) await new Promise((r) => setTimeout(r, 0))
    }
    o.ms = +(T / N).toFixed(3); return o
  }), null, 0))
} finally { await b.close() }
