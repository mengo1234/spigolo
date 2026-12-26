// Impronte e scie sul legno innevato (src/orme-legno.js).
//   node prove/orme-legno.mjs                 i conti: l'orma nasce, resta anche col sereno, si riempie nevicando, la neve sotto la suola finisce
//   node prove/orme-legno.mjs foto cartella   si cammina davvero sulla terrazza del Rinneralm, poi foto (PORTA, CHROME, ANGOLO, LIVELLO come prove/amalgama.mjs)
const [, , che, cartella = 'prove/uscite/orme'] = process.argv
if (che !== 'foto') {
  const { Nevicata } = await import('../src/nevicata.js'), { LUCE } = await import('../src/luce.js'); let male = 0; const attesa = (ok, cosa, dato = '') => { console.log(ok ? 'ok ' : 'NO ', cosa, dato); if (!ok) male++ }
  const Y = 1812.4, fai = (posata) => { const N = new Nevicata({ altezza: () => Y, festa: { pedana: (x) => (x > -5 && x < 5 ? Y : null) } }); N.imposta({ posata }); return [N, N.legno] }
  const quanto = (L, c, x, z, r = 0.12) => { let m = 0; const n = L.n, k = L.cella; for (let a = x - r; a < x + r; a += k) for (let b = z - r; b < z + r; b += k) m = Math.max(m, L.D[((((Math.floor(b / k) % n) + n) % n) * n + ((Math.floor(a / k) % n) + n) % n) * 4 + c]); return m / 255 }
  const cammina = (L, x0, x1, z = 0) => { let i = 0; for (let x = x0; x < x1; x += 0.6) { i ^= 1; L.piede({ x, z, y: Y }, i, { x, z: z + (i ? 0.1 : -0.1), r: Math.PI / 2 }, 1.4) } }
  { const [N, L] = fai(0.8); cammina(L, 0, 4); attesa(quanto(L, 0, 0.6, 0, 0.25) > 0.7, 'con la neve sul legno il passo la schiaccia', quanto(L, 0, 0.6, 0, 0.25).toFixed(2)); attesa(LUCE.uOrmeDove.value.w === 1, 'la carta è accesa')
    for (let t = 0; t < 60; t++) N.passo(1, { neve: 0 }); attesa(quanto(L, 0, 0.6, 0, 0.25) > 0.7, 'quando non nevica le orme restano'); for (let t = 0; t < 110; t++) N.passo(1, { neve: 1 }); attesa(quanto(L, 0, 0.6, 0, 0.25) < 0.05 && !L.usati.size && LUCE.uOrmeDove.value.w === 0, 'nevicando si riempiono, e la carta si spegne') }
  { const [N, L] = fai(0); cammina(L, 0, 3); attesa(!L.usati.size, 'legno pulito e suole pulite: niente'); cammina(L, -9, 4); const a = quanto(L, 2, -4.2, 0, 0.5), b = quanto(L, 2, 3.4, 0, 0.5); attesa(a > 0.4 && b < a * 0.5, 'dalla neve al legno pulito: la neve resta sotto i primi passi', `${a.toFixed(2)} → ${b.toFixed(2)}`)
    for (let t = 0; t < 700; t++) N.passo(1, { neve: 0 }); attesa(!L.usati.size, 'poi si scioglie') }
  { const [, L] = fai(0.7); for (let k = 0; k <= 30; k++) L.scivola({ x: -4 + k * 0.25, z: 0 }, [{ x: -4 + k * 0.25, z: -0.15 }, { x: -4 + k * 0.25, z: 0.15 }], 0.05); let buchi = 0; for (let x = -3; x < 3; x += 0.1) if (quanto(L, 0, x, 0.15, 0.03) < 0.3) buchi++; attesa(!buchi && quanto(L, 0, 0, 0, 0.03) < 0.1, 'gli sci lasciano due strisce continue, e in mezzo la neve resta', `${buchi} buchi`) }
  { const [, L] = fai(0.7); let t = 0; for (let k = 0; k < 400; k++) { const x = -4 + (k * 0.6) % 8, z = k * 0.05; const a = performance.now(); L.piede({ x, z, y: Y }, k & 1, { x, z, r: k }, 1.4); t += performance.now() - a } attesa(t / 400 < 1, 'un passo costa poco', `${(t / 400).toFixed(2)} ms`); attesa(L.usati.size <= (L.n / 16) ** 2, 'la carta non cresce') ; L.centro(500, 500); attesa(!L.usati.size && L.D.every((v) => v === 0), 'chi si allontana la lascia pulita') }
  console.log(male ? `${male} controlli falliti` : 'tutto ok'); process.exit(male ? 1 : 0)
}
const { default: puppeteer } = await import('puppeteer-core'), { mkdirSync, writeFileSync } = await import('node:fs'); mkdirSync(cartella, { recursive: true })
const PORTA = process.env.PORTA ?? 5410, b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 }); let errori = 0
p.on('pageerror', (e) => { errori++; console.log('ERR', e.message) }); p.on('console', (m) => /shader error|not valid|too many/i.test(m.text()) && (errori++, console.log('·', m.text().slice(0, 900))))
await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 200000 })
await p.evaluate((n) => { const sc = window.__s.scena; if (n) sc.scegli(n); sc.bloccaQualita = true; sc.disegna = () => {}; document.getElementById('giretto').click() }, process.env.LIVELLO)
await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 300000 })
// nome: [rifugio, neve posata, quello che si fa]
const VISTE = { scala: ['*', 0.75, 'sale'], sereno: ['*', 0, 'sale'], pedana: ['Saxnerhütte', 0.75, 'sale'], sci: ['Saxnerhütte', 0.75, 'scia'] }
for (const [nome, V] of Object.entries(VISTE)) {
  if (process.argv[4] && !process.argv[4].split(',').includes(nome)) continue
  const [url, dato, ok] = await p.evaluate(async ([dove, posata, che]) => {
    const { S, scena: sc } = window.__s, M = sc.ap, d = sc.d, c = sc.c, N = M.nevicata, L = N.legno, P = M.lotta.P; S.fase = 'foto'; sc.passo = () => {}; M.cielo.auto = false; M.cielo.ora(11, 0); M.cielo.meteo(posata ? 'nevicata' : 'sereno', 0)
    const nevica = () => N.imposta({ posata, addosso: posata, pista: posata, fuori: posata }), vai = async (x, z) => { M.prepara(x, z); await M.pronto; M.prepara(x, z) }
    let A, B, Y0 // da dove a dove
    if (dove === '*') { let c = null; for (const q of M.case) { if (/Saxner|Kalcher|Stub/.test(q.n)) continue; await vai(q.p[0], q.p[1] + 12); if (q.terra?.terrazze?.[0]?.varchi.length && q.terra.terrazze[0].y < 0.7) { c = q; break } } const T = c.terra.terrazze[0], [a, b] = T.varchi[0], u = (a + b) / 2, k = Math.cos(c.rot), s = Math.sin(c.rot), W = (u, v) => [c.p[0] + u * k + v * s, c.p[1] - u * s + v * k]; A = W(u, T.z1 + 3); B = W(u, Math.max(T.z0 + 1.5, T.z1 - 4.5)); Y0 = c.o.children[0].position.y + T.y; dove = c.n }
    else { const q = M.festa.posti.find((f) => f.nome === dove); await vai(q.x, q.z + 5); for (let n = 0; n < 60 && !q.scena; n++) { M.festa.aggiorna?.(0.03, c, d); await new Promise((r) => setTimeout(r, 50)) } const k = Math.cos(q.rot), s = Math.sin(q.rot), W = (u, v) => [q.x + u * k + v * s, q.z - u * s + v * k]; const su = 1.1; A = W(su, q.d / 2 + 3); B = W(su, -q.d / 2 + 2); Y0 = q.y }
    nevica(); d.metti(A[0], A[1], Math.atan2(B[0] - A[0], A[1] - B[1])); d.caduta = null; const rotta = d.rotta, storia = []; P.scena = sc; const dt = 1 / 30
    if (che === 'sale') { P.scendi(rotta); let n = 0; for (; n < 300 && Math.hypot(B[0] - d.x, B[1] - d.z) > 0.5; n++) { P.yaw = Math.atan2(B[0] - d.x, d.z - B[1]); P.passo({ passo: { x: 0, y: 0.7 } }, dt); nevica(); if (n % 15 === 0) storia.push((d.y - Y0).toFixed(2)) } for (let k = 0; k < 20; k++) { P.passo({ passo: { x: 0, y: 0 } }, dt); P.disegna(sc, dt) } }
    else { d.y = null; d.piedi = null; for (let k = 0; k <= 60; k++) { const t = k / 60, x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t, sx = Math.cos(rotta) * 0.14, sz = Math.sin(rotta) * 0.14; L.scivola({ x, z, y: M.festa.pedana(x, z) ?? null }, [{ x: x - sx, z: z - sz }, { x: x + sx, z: z + sz }], 0.05) } d.x = B[0]; d.z = B[1]; sc.tu.gruppo.visible = false }
    const X = (A[0] * 0.25 + B[0] * 0.75), Z = (A[1] * 0.25 + B[1] * 0.75), g = rotta + 0.5, D = 3.1; c.position.set(X - Math.sin(g) * D * -1, Y0 + 2.1, Z + Math.cos(g) * D * -1); c.fov = 58; c.updateProjectionMatrix(); c.lookAt(X, Y0, Z); c.updateMatrixWorld()
    const o = sc.tu.gruppo.position; for (let n = 0; n < 40; n++) M.aggiorna(c, o, sc.t + n * 0.001); nevica(); M.suolo.aggiorna(X, Z, true); M.ombre?.aggiorna(c, X, Y0, Z, true); L.manda(); sc.ritrae(); sc.ritrae()
    const gl = sc.r.getContext(); let trame = 0; for (const q of sc.r.info.programs) { let n = 0; for (let i = 0; i < gl.getProgramParameter(q.program, gl.ACTIVE_UNIFORMS); i++) { const u = gl.getActiveUniform(q.program, i); if (u.type === gl.SAMPLER_2D || u.type === gl.SAMPLER_CUBE || u.type === gl.SAMPLER_2D_SHADOW) n += u.size } trame = Math.max(trame, n) }
    const arrivo = Math.hypot(B[0] - d.x, B[1] - d.z), ok = arrivo < 0.8 && L.usati.size > 0; return [sc.r.domElement.toDataURL('image/jpeg', 0.92), `${dove}: arrivo a ${arrivo.toFixed(1)} m, quota sulle assi ${storia.join(' ')}, quadretti ${L.usati.size}, trame al massimo ${trame}`, ok]
  }, V)
  writeFileSync(`${cartella}/${nome}.jpg`, Buffer.from(url.split(',')[1], 'base64')); if (!ok) errori++; console.log(ok ? 'ok ' : 'NO ', nome, dato)
}
await b.close(); console.log(errori ? `${errori} errori` : 'tutto ok'); process.exit(errori ? 1 : 0)
