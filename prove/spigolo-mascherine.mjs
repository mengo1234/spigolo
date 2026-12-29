// Le mascherine da vicino, prima e dopo: gente, chi gioca, dialoghi. Una striscia per persona: davanti, tre quarti, lato, dietro.
// CHROME=… PORTA=… USCITE=… node prove/spigolo-mascherine.mjs dopo   (gira anche sulla versione di prima: usa solo prove/persone-studio.html)
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
const V = process.argv[2] ?? 'dopo', U = `${process.env.USCITE ?? 'prove/uscite/spigolo-mascherine'}/${V}`, L = +(process.env.L ?? 440); mkdirSync(U, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO || 'd3d11'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage()
await p.setViewport({ width: L, height: L }); p.on('console', (m) => /error|warn/.test(m.type()) && console.log(m.text().slice(0, 300))); let male = 0; p.on('pageerror', (e) => { male++; console.log('ERRORE', e.message) })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/persone-studio.html`); await p.waitForFunction('window.pronto', { timeout: 180000 })
const nomi = await p.evaluate(async () => {
  const { THREE: T, K, s, c, r } = ST, { Persone } = await import('/src/persone.js'), P = new Persone({ scena: s }, 'ultra'), G = new T.Group(), T_ = (nome, tipo, seme, cosa, x = {}) => ({ nome, tipo, seme, casco: !!cosa, cappello: 1, cose: cosa ? [['T', cosa]] : [], ...x })
  // chi ha il berretto con la mascherina: si cercano i semi giusti
  const lane = [], visti = new Set(); for (let q = 4; q < 1600 && lane.length < 8; q += 4) for (const t of ['sciatrice', 'sciatore']) { const S = ST.vesti(t, q, { cappello: 1 }), v = S.lana; if (S.cappello === 'berretto' && v !== 'berretto8' && !visti.has(v)) { visti.add(v); lane.push(T_(`${v}-${S.chioma ?? 'calvo'}`, t, q)) } }
  const gente = [T_('uomo-monte', 'sciatore', 91, 'casco0'), T_('uomo-bosco', 'sciatore', 2, 'casco2'), T_('donna-monte', 'sciatrice', 14, 'casco10'), T_('donna-jet', 'sciatrice', 33, 'casco7'), T_('nonno', 'nonno', 9, 'casco0'), T_('nonna', 'nonna', 5, 'casco2'), T_('bimbo', 'bambino', 3, 'casco5'), T_('bimba', 'bambina', 4, 'casco6'), T_('alzata', 'sciatore', 21, 'casco1'), ...lane].map((q, j) => ({ ...q, x: j * 2, z: 0, giro: 0, fa: 'sta', recita() {} }))
  const g = P.gruppo({ G, nome: 'banco', gente }); s.add(G); await g.attiva(); g.eroe.set(30, 0, 12); g.angolo = g.accolti = 0
  const scatti = window.SCATTI = {}; window.guarda = (o, az, dist, y) => { const a = az * Math.PI / 180, cx = o.x, cz = o.z; c.fov = 15.5; c.updateProjectionMatrix(); c.position.set(cx + Math.sin(a) * dist, y + .03, cz + Math.cos(a) * dist); c.lookAt(cx, y, cz); r.render(s, c) }
  for (const [j, q] of g.gente.entries()) scatti[gente[j].nome] = async (az) => {
    const C = q.corpo; if (window.ORA !== q) { window.ORA?.leva?.(); window.ORA = q; G.position.set(-C.x, 0, 0); G.updateMatrixWorld(true); Object.assign(q, { liv: 0, prima: 0, mix: 1, resto: 0, dist: .5, davanti: true }); const m = q.maglie[0] = new T.Mesh(K.cuci([{ ...q.spec, riga: q.riga }], 0), P.mat.m); m.customDepthMaterial = P.mat.d; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; G.add(m); C.nuovo = true; q.t = 2; for (let n = 0; n < 4; n++) P.muovi(q, 1 / 30, 0, false, false); q.leva = () => { for (const w of q.cose) P.cose.nascondi(w.h); G.remove(m); q.maglie[0] = null } }
    const t = new T.Vector3(); C.posa.punto(t, K.INDICE.Head, 0, .10, .01); G.localToWorld(t); guarda(t, az, .33 * 3 * Math.max(.75, C.k), t.y) }
  // chi gioca e chi parla
  const { Sciatore } = await import('/src/sciatore.js'), Per = await import('/src/personaggi.js'), { daiVolto } = await import('/src/volti.js'), tutti = Object.values(Per).flatMap((v) => Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : []).filter((q) => q?.base), chi = [...new Set([...tutti.filter((q) => q.addosso?.some(([t]) => t === 'mascherina')), ...tutti.filter((q) => q.casco === true)])].slice(0, 4)
  for (const [nome, base, volto] of [['gioca', 'tu'], ['maestro', 'maestro'], ...chi.map((q) => ['parla-' + (q.id ?? q.nome), q.base, q])]) scatti[nome] = async (az) => {
    if (window.ORA?.nome !== nome) { window.ORA?.leva?.(); const S = new Sciatore(base); await S.pronto; s.add(S.gruppo); if (volto) daiVolto(S, volto); S.applica(S.posa); S.gruppo.updateMatrixWorld(true); window.ORA = { nome, S, leva: () => s.remove(S.gruppo) } }
    const o = window.ORA.S.testa, t = o.getWorldPosition(new T.Vector3()), d = o.getWorldDirection(new T.Vector3()), v = Math.atan2(-d.x, -d.z) * 180 / Math.PI; guarda(t, az + v, 1.05, t.y - .01) }
  return Object.keys(scatti)
})
console.log(V, nomi.join(' ')); const solo = process.env.SOLO?.split(',')
for (const n of nomi) { if (solo && !solo.some((q) => n.startsWith(q))) continue; for (const [k, az] of [['1davanti', 0], ['2trequarti', 42], ['3lato', 90], ['4dietro', 165]]) try { await p.evaluate(async (n, az) => { await SCATTI[n](az); await SCATTI[n](az) }, n, az); await p.screenshot({ path: `${U}/${n}-${k}.jpg`, type: 'jpeg', quality: 88 }) } catch (e) { male++; console.log(n, k, e.message.slice(0, 300)); break } }
// quanto costa: tutte le maschere accese insieme
console.log('programmi', await p.evaluate(() => ST.r.info.programs.length)); await b.close(); process.exit(male ? 1 : 0)
