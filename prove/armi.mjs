// Armi, paura e carabinieri: prima i conti (senza grafica), poi il gioco vero a passo fisso.
// node prove/armi.mjs [conti] [gioco] [corpo] [gioco:nome,nome]   (senza niente: tutto; per gioco e corpo serve il server acceso; PORTA, CHROME, ANGOLO)
const chiesti = process.argv.slice(2), fa = (n) => !chiesti.length || chiesti.some((c) => c.split(':')[0] === n), righe = []
const nota = (ok, t, d = '') => { righe.push(!!ok); console.log(ok ? 'ok ' : 'NO ', t, d) }

// ───────── I conti
if (fa('conti')) {
  const { registerHooks } = await import('node:module'); registerHooks?.({ load: (url, c, poi) => { const r = poi(url, c); return url.includes('/src/') && r.source ? { ...r, source: r.source.toString().replaceAll('import.meta.env', '({ BASE_URL: "/" })').replaceAll('import.meta.glob', '(() => ({}))') } : r } }) // fuori da Vite import.meta.env e glob non ci sono
  const { Fucile } = await import('../src/gesti.js'), { Caccia, LIVELLI } = await import('../src/inseguimento.js'), { corsa } = await import('./caccia.mjs'), { ARMI, cilindro, protetto } = await import('../src/armi.js'), { LANCI } = await import('../src/granate.js'), { slitta } = await import('../src/panico.js')
  // ── Il fucile immaginario: un corpo finto a 30 letture al secondo, con il tremolio della fotocamera
  let s = 7; const c = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, norma = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l) }, spec = (v) => [-v[0], v[1], v[2]]
  const POSE = {
    scia: [[0.3, -0.75, 0.55], [0, -0.05, 1]], uovo: [[0.05, -0.55, 0.8], [-0.1, 0.55, 0.8]], largo: [[0.8, -0.45, 0.35], [0.5, 0, 0.85]], avanti: [[0.25, -0.35, 0.9], [0, 0.05, 1]], pianta: [[0.25, -0.5, 0.83], [0, 0.25, 0.97]], spinta: [[0.3, -0.2, 0.93], [0, 0.5, 0.86]], dietro: [[0.2, -0.85, -0.45], [0.05, -0.9, -0.3]], riposo: [[0.12, -0.98, 0.1], [0, -0.95, 0.25]], cielo: [[0.25, 0.97, 0.05], [0.05, 1, 0]], saluta: [[0.8, 0.3, 0.3], [0.1, 0.98, 0.1]], bocca: [[0.5, -0.22, 0.84], [-0.62, 0.74, -0.25]], carica: [[0.75, 0.4, -0.35], [0.1, 0.97, -0.2]],
    mira: [[-0.18, -0.12, 0.97], [-0.3, 0.05, 0.95]], tirata: [[0.45, -0.6, -0.15], [-0.35, 0.1, 0.93]],
  }
  const corpo = (F, t, S, D, altro = {}, trema = 0.03) => { const j = (v) => norma(v.map((x) => x + (c() - 0.5) * 2 * trema)), m = (v) => ({ alta: v[0][1] * 0.29 + v[1][1] * 0.26, v: 0.9, larga: 0.2 }); return F.leggi({ t, piegaS: 45, piegaD: 45, bustoAvanti: 30, polsiSu: S[1][1] > 0.9 && D[1][1] > 0.9 && S[0][1] > 0.9, manoS: m(S), manoD: m(D), braccia: { sopraS: spec(j(S[0])), sottoS: spec(j(S[1])), sopraD: j(D[0]), sottoD: j(D[1]) }, ...altro }) }
  const tra = (a, b, u) => a.map((v, i) => norma(v.map((x, k) => x + (b[i][k] - x) * u)))
  /** Va da posa a posa; ogni tappa: [sinistra, destra, secondi per arrivarci, secondi fermo, altro]. */
  const recita = (tappe, trema) => { const F = new Fucile(); let t = 1000, S = POSE.scia, D = POSE.scia, spari = 0, mire = 0, tempoMira = 0, era = false; for (const [s1, d1, arriva, fermo, altro] of tappe) { const S0 = S, D0 = D, n = Math.round((arriva + fermo) * 30); for (let i = 1; i <= n; i++) { const u = Math.min(1, i / 30 / Math.max(0.03, arriva)); S = tra(S0, POSE[s1], u); D = tra(D0, POSE[d1], u); t += 33; for (const e of corpo(F, t, S, D, altro, trema)) { if (e.che === 'spara' && e.giu) spari++; if (e.che === 'mira') { if (e.giu && !era) mire++; era = e.giu } } if (era) tempoMira += 1 / 30 } } return { spari, mire, tempoMira } }
  let bene = 0, doppi = 0; const N = 60
  for (let i = 0; i < N; i++) { const l = i % 2, r = recita([['scia', 'scia', 0.2, 0.6], ['mira', 'mira', 0.35, 1.1], [l ? 'tirata' : 'mira', l ? 'mira' : 'tirata', 0.13 + c() * 0.1, 0.3], ['mira', 'mira', 0.25, 0.7]], 0.035); if (r.spari === 1) bene++; else if (r.spari > 1) doppi++ }
  nota(bene >= N * 0.95 && !doppi, 'braccia avanti e una mano indietro: un colpo solo', `${bene} su ${N}, doppi ${doppi}`)
  const due = Array.from({ length: 20 }, () => recita([['mira', 'mira', 0.3, 1], ['mira', 'tirata', 0.16, 0.2], ['mira', 'mira', 0.25, 0.6], ['mira', 'tirata', 0.16, 0.2], ['mira', 'mira', 0.25, 0.4]], 0.03)).filter((r) => r.spari === 2).length; nota(due >= 18, 'due tirate, due colpi', `${due} su 20`)
  { let spari = 0, mire = 0, sec = 0; const nomi = ['scia', 'scia', 'scia', 'uovo', 'largo', 'avanti', 'pianta', 'spinta', 'dietro', 'riposo', 'cielo', 'saluta', 'bocca', 'carica']; for (let k = 0; k < 60; k++) { const T = Array.from({ length: 24 }, () => { const a = nomi[c() * nomi.length | 0], b = c() < 0.6 ? a : nomi[c() * nomi.length | 0], u = 0.12 + c() * 0.6, f = c() * 0.9; sec += u + f; return [a, b, u, f, a === 'uovo' ? { piegaS: 85, piegaD: 85, bustoAvanti: 60 } : { bustoAvanti: 15 + c() * 30 }] }); const r = recita(T, 0.05); spari += r.spari; mire += r.tempoMira } nota(!spari && mire < sec * 0.02, `${(sec / 60).toFixed(0)} minuti di sci, spinte, uovo, saluti: nessuno sparo`, `spari ${spari}, mira per sbaglio ${(100 * mire / sec).toFixed(1)}% del tempo`) }
  { let sp = 0; for (let k = 0; k < 30; k++) sp += recita([['mira', 'mira', 0.3, 2], ['scia', 'scia', 0.25 + c() * 0.5, 1], ['mira', 'mira', 0.3, 1], ['riposo', 'riposo', 0.2 + c() * 0.4, 1]], 0.04).spari; nota(sp <= 1, 'smettere di mirare non fa partire colpi', `${sp} su 60 volte`) }

  // ── Dai cubi
  { const tot = [...Object.values(ARMI), ...Object.values(LANCI)].reduce((a, o) => a + o.peso, 0); nota(tot > 0.15 && tot < 0.35 && Object.values(ARMI).every((o) => o.peso < 0.06 && (o.raffica || o.getto ? o.colpi <= 2 * o.dentro : o.colpi <= 14)), 'le armi sono più rare degli altri premi e con pochi colpi', `${(tot * 100).toFixed(0)}% dei cubi · ${Object.values(ARMI).map((o) => `${o.nome} ${o.colpi}`).join(', ')}`) }
  nota([{ bimbo: true }, { bambino: true }, { ruolo: 'allievo' }, { ruolo: 'maestro' }].every(protetto) && !protetto({ ruolo: 'scia' }), 'bambini, allievi e maestri sono protetti')
  nota(Math.abs(cilindro(0, 1.4, 0, 0, 0, 1, 0.1, 0, 20, 0.34, 1.78) - 19.67) < 0.05 && cilindro(0, 1.4, 0, 0, 0, 1, 0.5, 0, 20, 0.34, 1.78) < 0 && cilindro(0, 2, 0, 0, 0, 1, 0, 0, 20, 0.34, 1.78) < 0, 'la retta del colpo prende chi c’è, non chi sta di fianco o sotto')
  // ── La scivolata: dipende da quanto vai e da quanto è ripido
  { const va = (v, p) => { const q = { x: 0, z: 0, vx: 0, vz: v, vy: 0, h: 0, t: 0 }; for (let i = 0; i < 900; i++) { q.t += 1 / 60; if (slitta(q, 1 / 60, (x, z) => -z * p) < 0.02 && q.t > 0.5) break } return Math.hypot(q.x, q.z) }, a = va(2, 0.1), b = va(10, 0.1), e = va(10, 0.45), f = va(16, 0.45); nota(a < 1.5 && b > a * 4 && e > b * 1.4 && f > e * 1.3 && f < 120, 'chi cade scivola secondo velocità e pendenza, e si ferma', `${[a, b, e, f].map((q) => q.toFixed(1)).join(' · ')} m`) }

  // ── Il livello di ricerca
  const T = { altezza: () => 0, coperto: () => 0, urto: () => null, nascita: (p, m) => [p.x + m + 10, p.z] }, d = { x: 0, z: 0, v: 9, rotta: 0, tuta: 'a', nascosto: null }, muovi = (C, sec, D = d) => { for (let i = 0; i < sec * 30; i++) { C.passo(1 / 30, D); if (C.stato === 'arresto') break } }
  { const C = new Caccia(T, c); C.reato({ x: 0, z: 0, gravita: 1, testimoni: 0 }); muovi(C, 6); const solo = C.stelle; const B = new Caccia(T, c); B.reato({ x: 0, z: 0, gravita: 2, testimoni: 5 }); muovi(B, 6); const visto = B.stelle; for (let i = 0; i < 9; i++) B.reato({ x: 0, z: 0, gravita: 3, testimoni: 5 }); muovi(B, 6); nota(solo === 0 && visto >= 1 && B.stelle === 5, 'il livello sale con quello che fai e con chi ti ha visto', `da solo ${solo}, davanti a tutti ${visto}, strage ${B.stelle}`) }
  { const scappa = (D0, chi) => { const C = new Caccia({ ...T, nascita: () => null }, c); C.voci.push({ t: 0, x: 0, z: 0, peso: 2 }); const D = { ...d }; muovi(C, 1, D); C.tuta = 'a'; Object.assign(D, D0); let t = 0; while (C.stelle && t < 400) { muovi(C, 0.5, D); t += 0.5 } return t }, via = scappa({ x: 900 }), tuta = scappa({ x: 900, tuta: 'b' }), su = scappa({ x: 900, nascosto: 'su' }); nota(via < 60 && tuta < via * 0.5 && su < via, 'si scappa sparendo per un po’, prima in seggiovia, prestissimo cambiando tuta', `${[via, su, tuta].join(' · ')} s`); const F = new Caccia(T, c); F.voci.push({ t: 0, x: 0, z: 0, peso: 2 }); muovi(F, 60, { ...d, v: 0 }); nota(F.stato === 'arresto', 'chi resta fermo in mezzo alla pista viene preso', `${F.t.toFixed(0)} s`) }
  nota(LIVELLI[5].eli === 1 && LIVELLI[4].eli === 1 && LIVELLI[4].moto > 0 && !LIVELLI[3].spara && LIVELLI[4].spara && !LIVELLI[2].moto, 'motoslitta ed elicottero dal quarto livello, sparano solo in alto')
  // ── L'inseguimento, molte volte
  { const M = 16, esito = [2, 3, 4, 5].map((livello) => { const R = Array.from({ length: M }, (_, i) => corsa({ livello, v: 10 + (i % 3) * 2, furbo: i % 2 === 0, seme: i * 7919 + livello })); return { livello, via: R.filter((r) => r.fine === 'scappato').length / M, preso: R.filter((r) => r.fine === 'preso').length / M, vicino: R.reduce((a, r) => a + r.vicino / r.t, 0) / M } }); nota(esito[0].via >= 0.8 && esito[2].via >= 0.3 && esito[3].via >= 0.12 && esito[3].via <= 0.7 && esito[3].via < esito[0].via && esito[1].vicino > 0.05, 'inseguimento teso ma si scappa sempre', esito.map((e) => `${e.livello}: via ${(e.via * 100).toFixed(0)}% presi ${(e.preso * 100).toFixed(0)}%`).join(' · ')) }
}

// ───────── Nel gioco
if (fa('gioco') || fa('corpo')) {
  const { default: puppeteer } = await import('puppeteer-core'), quali = chiesti.find((x) => x.startsWith('gioco:'))?.slice(6).split(',') ?? null
  const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 2000000, args: [...(process.env.ANGOLO === 'swiftshader' ? ['--no-sandbox', '--enable-unsafe-swiftshader'] : ['--enable-gpu']), `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
  const p = await b.newPage(); let errori = 0; await p.setViewport({ width: 320, height: 320, deviceScaleFactor: 1 }); p.on('pageerror', (e) => { if (errori++ < 3) console.log('ERR', (e.stack ?? e.message).split('\n').slice(0, 4).join(' | ')) })
  await p.exposeFunction('nota', (ok, t, d) => nota(ok, t, d)); await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena?.mondo && document.body.dataset.schermo==='casa' && document.body.dataset.vivo", { timeout: 600000 })
  if (fa('corpo')) await p.evaluate(async () => { const { CORPO } = await import('/prove/armi-gioco.js'); await CORPO(nota) })
  if (fa('gioco')) {
    await p.evaluate(() => { __s.scena.bloccaQualita = true; document.getElementById('giretto').click() }); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti", { timeout: 900000 })
    await p.evaluate(async (quali) => { const { GIOCO } = await import('/prove/armi-gioco.js'); await GIOCO(nota, quali) }, quali)
  }
  nota(!errori, 'nessun errore nella pagina', errori || ''); await b.close()
}
const no = righe.filter((r) => !r).length; console.log(no ? `DA SISTEMARE: ${no} su ${righe.length}` : `TUTTO BENE (${righe.length})`); process.exit(no ? 1 : 0)
