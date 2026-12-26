// node prove/corpi.mjs → la gente in pista coi corpi veri (src/corpi-pista.js): quanti insieme, niente numeri rotti, posti restituiti, tempo per quadro (server acceso; PORTA, CHROME, ANGOLO)
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
let male = 0; const ok = (nome, v, nota = '') => { if (!v) male++; console.log(v ? '  ok ' : 'MALE ', nome, nota) }
try {
  const p = await b.newPage(); p.on('pageerror', (e) => ok('nessun errore', false, e.message)); p.on('console', (m) => m.text().includes('[corpi') && ok('nessun corpo rotto', false, m.text()))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5433}/prove/gente.html`); await p.waitForFunction('window.pronto', { timeout: 120000 })
  const r = await p.evaluate(async () => {
    const { A, F, x0, y0, z0 } = window.palestra, C = A.corpi, K = await import('/src/persone-corpo.js'), aspetta = () => new Promise((s) => setTimeout(s, 4)), out = { quanti: C.Q.quanti, tieni: C.Q.tieni, massimo: 0, tenuti: 0, rotti: 0, viste: new Set(), doppi: 0 }
    const d = { x: x0, z: z0, y: y0, rotta: 0, a: true, v: 0 }, posti = C.fonte.righe.length + C.pronti.size; await F.fermati(); await K.carica() // i vestiti da vicino si cuciono solo quando servono: qui si aspettano
    const con = [], senza = []; let q = 0
    for (; q < 900; q++) { // chi guarda insegue gli sciatori e ogni tanto ne butta giù uno
      const vivi = A.lista.filter((n) => n.vivo).sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z)), m = vivi[0]; if (m) { d.x += Math.max(-0.6, Math.min(0.6, m.x + 2.5 - d.x)); d.z += Math.max(-0.6, Math.min(0.6, m.z + 1 - d.z)) } if (q % 90 === 45) { const c = vivi[(q / 90 | 0) % vivi.length]; if (c) { d.x = c.x + 2.5; d.z = c.z + 1; for (const n of vivi.filter((n) => n !== c && n.stato === 'scia').slice(0, 7)) if (n.q === c.q) n.s = c.s + 3 + (n.i % 7) * 1.7 } } // un gruppetto passa vicino
      if (q % 220 === 200 && m && !m.giu) A.butta(m, q % 440 === 200 ? 1 : -1, d.x, d.z)
      const t = performance.now(); A.passo(1 / 60, d); const ms = performance.now() - t; (C.usati ? con : senza).push(ms); if (q % 6 === 0) await aspetta()
      out.massimo = Math.max(out.massimo, C.usati); out.tenuti = Math.max(out.tenuti, C.pronti.size)
      for (const n of A.lista) if (n.corpoVero) { out.viste.add(n.i); const o = n.corpoVero, i = o.riga * K.RIGA; for (let k = 0; k < 12 * 40; k++) if (!Number.isFinite(K.datiOssa[i + k])) { out.rotti++; break } if (o.mix >= 1 && n.maglie[0].parent.visible) out.doppi++; const P = o.P.P, h = K.INDICE.Head * 3; if (!(Math.abs(P[h]) < 2.5 && P[h + 1] > -0.6 && P[h + 1] < 2.4)) out.rotti++ }
    }
    const med = (l) => l.sort((a, b) => a - b)[l.length >> 1] ?? 0; out.ms = [med(senza), med(con), con[(con.length * 0.98) | 0] ?? 0].map((v) => +v.toFixed(2)); out.viste = out.viste.size
    while (C.lavoro) await aspetta(); const fonte = C.fonte; C.togli(); out.posti = [posti, fonte.righe.length]; out.righeUniche = new Set(fonte.righe).size === fonte.righe.length; return out
  })
  console.log(JSON.stringify(r)); ok('tanti si vedono da vicino', r.viste > 4, `${r.viste} persone diverse`); ok('mai più di quelli permessi', r.massimo <= r.quanti && r.tenuti <= r.tieni, `${r.massimo}/${r.quanti}, tenuti ${r.tenuti}/${r.tieni}`); ok('ossa sane', !r.rotti, r.rotti); ok('mai due corpi insieme', !r.doppi, r.doppi); ok('i posti tornano', r.posti[0] === r.posti[1] && r.righeUniche, r.posti.join('→')); ok('muoverli costa poco', r.ms[1] - r.ms[0] < 3, `${r.ms} ms`)
} finally { await b.close() }
console.log(male ? `${male} cose da sistemare` : 'tutto a posto'); process.exit(male ? 1 : 0)
