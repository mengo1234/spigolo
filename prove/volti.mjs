// Prova i caschi, le mascherine e gli occhiali di src/caschi.js sulle teste della gente e li fotografa: CHROME=… node prove/volti.mjs [foglio.jpg]
// Regole: la testa e i capelli stanno tutti dentro il casco, la lente non tocca il volto; chi ha una chioma che non ci sta porta la fascetta.
import puppeteer from 'puppeteer-core'; import { execFileSync } from 'node:child_process'
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', headless: true, protocolTimeout: 200000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
let male = 0; const dico = (ok, t) => { console.log((ok ? '  ok  ' : '  NO  ') + t); if (!ok) male++ }
try {
  const p = await b.newPage(); await p.setViewport({ width: 420, height: 420 }); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/persone-studio.html`); await p.waitForFunction('window.pronto', { timeout: 60000 })
  const r = await p.evaluate(async () => {
    const T = ST.THREE, F = await import('/src/caschi.js'), { misuraCapo } = await import('/src/persone.js'), { FORME, IN_TESTA } = await import('/src/persone-cose.js'), out = { teste: [] }, lato = new T.MeshBasicMaterial({ side: T.DoubleSide }), O = new T.Vector3(), D = new T.Vector3(), ray = new T.Raycaster()
    // i caschi sono quelli di src/caschi.js (le loro misure le controlla prove/caschi.mjs): qui si guarda che stiano bene sulle teste della gente
    const G = {}; for (const n in IN_TESTA) { const l = IN_TESTA[n](0); G[n] = { guscio: new T.Mesh(l[0][0], lato), vetro: new T.Mesh(l.find((q) => q[1].transparent)?.[0] ?? l[0][0], lato) }; for (const m of Object.values(G[n])) m.updateMatrixWorld(true) }
    const TIPO = { casco0: 'monte', casco1: 'parco', casco2: 'bosco', casco5: 'bimbo' }, orlo = (n, x, z) => F.forma(TIPO[n]).bordo(Math.atan2(x, z)) + .004
    for (const [tipo, seme] of [['sciatore', 1], ['sciatore', 7], ['montanaro', 3], ['maestro', 5], ['sciatrice', 2], ['sciatrice', 8], ['nonno', 4], ['nonna', 6], ['bambino', 1], ['bambina', 5]]) {
      const s = ST.vesti(tipo, seme, { casco: true, cappello: 1 }), testa = s.capi.filter((c) => c.n.startsWith('testa')), g = ST.K.cuci([{ capi: testa, forma: s.forma, riga: 0 }], 0), a = g.attributes.position, [su, k] = misuraCapo(s.forma), S = ST.K.scheletro(s.forma), i = ST.K.INDICE.Head * 3; let fuori = 0, tocca = 9, toccaS = 9, tot = 0, largo = 0
      const quali = s.bambino ? ['casco5'] : ['casco0', 'casco1', 'casco2']
      for (let j = 0; j < a.count; j++) {
        O.set((a.getX(j) - S[i]) / k, (a.getY(j) - S[i + 1] - su) / k, (a.getZ(j) - S[i + 2]) / k - .01); if (O.y > .02 && O.y < .06) largo = Math.max(largo, Math.abs(O.x))
        for (const n of quali) if (O.y > orlo(n, O.x, O.z) + .012 && Math.hypot(O.x, O.z) > .02) { tot++; D.copy(O).setY(0).normalize(); ray.set(new T.Vector3(0, O.y, 0), D); const h = ray.intersectObject(G[n].guscio)[0]; if (h && h.distance < Math.hypot(O.x, O.z) + .002) fuori++ }
        if (O.z > .02) for (const [n, q] of [[quali[0], 0], ['sole0', 1], ['sole1', 1]]) { ray.set(new T.Vector3(O.x, O.y, .4), new T.Vector3(0, 0, -1)); const h = ray.intersectObject(G[n].vetro, true)[0]; if (h) { const d = .4 - h.distance - O.z; if (q) toccaS = Math.min(toccaS, d); else tocca = Math.min(tocca, d) } }
      }
      const box = new T.Box3().setFromObject(G[quali[0]].guscio); out.teste.push({ chi: tipo + ' ' + seme, largo: +(largo * 200 * k * s.scala).toFixed(1), casco: +((box.max.x - box.min.x) * 100 * k * s.scala).toFixed(1), fuori, tot, vetro: +(tocca * 1000).toFixed(1), sole: +(toccaS * 1000).toFixed(1) })
    }
    // capelli: tutti dentro il casco (sotto l'orlo resta solo la nuca rasata); chi ha una chioma che non ci sta ha la fascetta
    const visti = new Map(); out.capelli = { caschi: 0, fascette: 0, fuori: 0, male: [] }
    for (const tipo of ['sciatore', 'sciatrice', 'maestro', 'montanaro', 'piumino', 'bambino', 'bambina']) for (let seme = 0; seme < 60; seme++) {
      const s = ST.vesti(tipo, seme, { casco: true, cappello: 1 }), ch = s.capi.find((c) => ['corti', 'ricci', 'lunghi', 'coda'].includes(c.n)); if (!s.casco) { out.capelli.fascette++; if (!s.capi.some((c) => c.n === 'fascia')) out.capelli.male.push(tipo + seme) ; continue } out.capelli.caschi++; if (!ch) continue; if (ch.n !== 'corti') { out.capelli.male.push(tipo + seme + ch.n); continue }
      const chiave = [s.forma.donna > .5, s.bambino, s.forma.robusto > .4].join(); if (visti.has(chiave)) continue; visti.set(chiave, 1)
      const g = ST.K.cuci([{ capi: [ch], forma: s.forma, riga: 0 }], 0), a = g.attributes.position, [su, k] = misuraCapo(s.forma), S = ST.K.scheletro(s.forma), i = ST.K.INDICE.Head * 3
      for (let j = 0; j < a.count; j++) { O.set((a.getX(j) - S[i]) / k, (a.getY(j) - S[i + 1] - su) / k, (a.getZ(j) - S[i + 2]) / k - .01); for (const n of s.bambino ? ['casco5'] : ['casco0', 'casco1', 'casco2']) { if (O.y > -.052 || O.y < orlo(n, O.x, O.z)) continue; // sopra -5 cm sotto il casco i capelli non si disegnano
        D.copy(O).setY(0).normalize(); ray.set(new T.Vector3(0, O.y, 0), D); const h = ray.intersectObject(G[n].guscio)[0]; if (h && h.distance < Math.hypot(O.x, O.z) + .001) out.capelli.fuori++ } }
    }
    // le foto: fronte, tre quarti, lato
    const env = new T.PMREMGenerator(ST.r), cielo = new T.Scene(); cielo.background = new T.Color(0x9db4cc); cielo.add(new T.Mesh(new T.SphereGeometry(50, 16, 8).scale(1, .1, 1).translate(0, -8, 0), new T.MeshBasicMaterial({ color: 0xf2f5fa }))); const luce = new T.Mesh(new T.SphereGeometry(4), new T.MeshBasicMaterial({ color: new T.Color(30, 28, 24) })); luce.position.set(-20, 30, 25); cielo.add(luce); ST.s.environment = env.fromScene(cielo).texture
    window.vesti1 = (tipo, seme, cosa, az) => { if (cosa.startsWith('casco')) while (!ST.vesti(tipo, seme, { casco: true, cappello: 1 }).casco) seme++; ST.pulisci(); if (window.cosaG) ST.s.remove(window.cosaG); const casco = cosa.startsWith('casco') || cosa === 'nulla', q = ST.aggiungi(tipo, seme, 0, 0, 0, 0, casco ? { casco: true, cappello: 1 } : {}); q.posa.avanti(); q.posa.avanti(); q.posa.scrivi(0); const [su, k] = misuraCapo(q.spec.forma), G = window.cosaG = new T.Group(), v = {}; q.posa.punto(v, 'Head', 0, su, .01 * k); for (const [g, m] of (IN_TESTA[cosa] ?? FORME[cosa])?.(0) ?? []) { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o) } G.position.set(v.x, v.y, v.z); G.scale.setScalar(k * q.spec.scala); ST.s.add(G); ST.scatta([0, v.y - .02, .02], az, .95, .03, 24) }
    return out
  })
  for (const t of r.teste) dico(!t.fuori && (/nonn|montanaro/.test(t.chi) || t.vetro > 1) && t.vetro < 40 && t.sole > 0, `${t.chi}: testa ${t.largo} cm, casco ${t.casco} cm, punti fuori ${t.fuori}/${t.tot}, lente a ${t.vetro} mm, occhiali a ${t.sole} mm dal volto`)
  dico(!r.capelli.fuori && !r.capelli.male.length && r.capelli.caschi > 50 && r.capelli.fascette > 50, `capelli: ${r.capelli.caschi} caschi con i capelli tutti dentro, ${r.capelli.fascette} chiome grandi con la fascetta, punti fuori ${r.capelli.fuori} ${r.capelli.male.slice(0, 4)}`)
  if (process.argv[2]) { const f = []; for (const [t, s, c] of [['sciatore', 7, 'casco0'], ['bambino', 1, 'casco5'], ['maestro', 5, 'casco1'], ['sciatrice', 2, 'nulla'], ['sciatrice', 8, 'mascherina'], ['montanaro', 7, 'sole0'], ['sciatrice', 5, 'sole1'], ['sciatore', 1, 'casco2']]) for (const a of [0, 42, 90]) { await p.evaluate((...q) => window.vesti1(...q), t, s, c, a); const n = `/tmp/_volto${f.length}.jpg`; await p.screenshot({ path: n, type: 'jpeg', quality: 90 }); f.push(`${n}=${c} ${a}°`) } execFileSync('python3', ['strumenti/foglio.py', process.argv[2], '6', '420', ...f]) }
  console.log(male ? `${male} cose da sistemare` : 'tutto a posto'); if (male) process.exitCode = 1
} finally { await b.close() }
