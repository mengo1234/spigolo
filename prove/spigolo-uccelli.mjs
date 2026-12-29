// Gli uccelli nuovi in partita, nel mondo vero del gioco: PORTA=5410 USCITE=cartella node prove/spigolo-uccelli.mjs prima|dopo [tutti | pezzo …]
// Il resto del giro: prima le foto nello studio (prove/uccelli-foto.mjs), poi il gioco intero.
// Stesso metodo di prove/spigolo-codex-piccoli.mjs. In USCITE/uccelli-<versione>: <pezzo>_<vista>.jpg, un foglio per pezzo, misure.json e costo.json.
import puppeteer from 'puppeteer-core'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const [versione, ...nomi_] = process.argv.slice(2), E = process.env, scelti = nomi_.includes('tutti') ? [] : nomi_
if (!['prima', 'dopo'].includes(versione)) { console.error('Uso: node prove/spigolo-uccelli.mjs prima|dopo [pezzo …]'); process.exit(2) }
const DOVE = join(E.USCITE ?? 'prove/uscite/spigolo', 'uccelli-' + versione), L = +(E.L ?? 1280), A = +(E.A ?? 800)
mkdirSync(DOVE, { recursive: true })
if (!nomi_.length && versione === 'dopo') for (const cosa of ['forme', 'foglio']) spawnSync(process.execPath, ['prove/uccelli-foto.mjs', DOVE, cosa], { stdio: 'inherit', timeout: 280000, env: E }) // prima nello studio, da soli
/** Gira nella pagina: prepara gli attrezzi comuni e il catalogo dei pezzi. */
async function catalogo() {
  const { S, scena: sc } = window.__s, M = sc.ap, X = S.R.extra, c = sc.c, tu = sc.tu, T = {}
  S.fase = 'foto'; if (sc.guardia) sc.guardia.spenta = true
  sc.passo = () => {}; sc.disegna = () => {}; tu.gruppo.visible = false
  sc.ingrandimento?.('spento'); sc.scala = 1; sc.dimensiona()
  M.persone.fretta = true; M.cielo.auto = false; M.cielo.meteo('sereno', 0); M.cielo.ora(12, 0)
  ;(await import('/src/sostanze.js')).regolaArredo?.({ fetta: 1e6 })
  const V3 = (x, y, z) => c.position.clone().set(x, y, z), attendi = (ms) => new Promise((r) => setTimeout(r, ms)), rad = Math.PI / 180
  const C = window.CP = { T, t: 100, dopoScatto: null }
  const terra = (x, z, su = 1.7) => [x, M.altezza(x, z) + su, z]
  /** Porta il mondo su un posto, come quando ci arriva chi scia. */
  const vai = async (x, z) => { M.prepara(x, z); await M.pronto; M.prepara(x, z); M.paesaggio.filari?.aggiorna(x, z, true); M.paese?.aggiorna(x, z, true) }
  /** Mette la camera e fa vivere il mondo quanto basta. qui: dove sta chi gioca. */
  const posa = (occhio, mira, fov = 50, near = .1) => { c.position.set(...occhio); c.up.set(0, 1, 0); c.fov = fov; c.near = near; c.far = 32000; c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); c.lookAt(...mira); c.updateMatrixWorld() }
  C.inquadra = async (v) => {
    const [x, y, z] = v.qui ?? v.occhio; posa(v.occhio, v.mira, v.fov, v.near)
    if (!v.fermo) {
      for (let k = 0; k < 6 || ((M.boschi?.coda?.length || M.segni?.scorta?.coda) && k < 300); k++) { C.t += 1 / 60; M.aggiorna(c, { x, y, z }, C.t); posa(v.occhio, v.mira, v.fov, v.near) }
      const { passoLumi } = await import('/src/lumi.js'); for (let i = 0; i < 20; i++) passoLumi(.05, c)
      M.ombre?.aggiorna(c, x, y, z, true); M.suolo?.aggiorna(x, z, true); M.contatti.aggiorna(x, z, true)
    }
    await v.fai?.(); posa(v.occhio, v.mira, v.fov, v.near); M.scena.updateMatrixWorld(); sc.r.shadowMap.needsUpdate = true
  }
  const locale = (o) => (p) => o.localToWorld(V3(...p)).toArray()
  const giro = (x, y, z, g) => ([a, b, d]) => [x + a * Math.cos(g) + d * Math.sin(g), y + b, z - a * Math.sin(g) + d * Math.cos(g)]
  const U = M.uccelli; if (!U) return []; await U.pronto; const muovi = U.muovi.bind(U); U.muovi = () => {}; const r = (() => { let s = 5; return () => (s = s * 16807 % 2147483647) / 2147483647 })()
  const via = () => { for (const g of U.gruppi) if (g.acceso) U.spegni(g) }, me = (x, z, v = 0) => Object.assign(U.me, { x, z, y: M.altezza(x, z), v, rotta: 0 }), corri = (s, basta) => { for (let k = 0; k < s * 30; k++) { muovi(1 / 30); if (basta?.()) return true } return !basta }
  const zona = async (g) => { via(); await vai(g.x, g.z); for (let j = Math.floor((g.z - 100 - M.min[1]) / 160); j <= Math.floor((g.z + 100 - M.min[1]) / 160); j++) for (let i = Math.floor((g.x - 100 - M.min[0]) / 160); i <= Math.floor((g.x + 100 - M.min[0]) / 160); i++) if (i >= 0 && j >= 0 && i < M.nx && j < M.nz) M.boschi.foresta(i, j); g.riprova = 0; me(g.x + 60, g.z); U.accendi(g); return g.lista }
  const gruppi = (s) => U.gruppi.filter((g) => g.s === s && g.n)
  /** Un posto a `d` metri da cui si vede davvero, senza chiome né terra in mezzo. */
  const occhio = (b, d, su = 0.25, da = 0.9) => { for (const alza of [0, 0.12, 0.25, -0.15, 0.4, 0.6]) for (let k = 0; k < 40; k++) { const a = b.rotta + da + (k >> 1) * (k & 1 ? 0.16 : -0.16), x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d, y = Math.max(b.y + (su + alza) * d, M.altezza(x, z) + 0.25); if (!M.urto(x, z) && !M.paese?.occupato(x, z) && U.aperto(x, y, z, b.x, b.y + 0.05, b.z, 0.05)) return [x, y, z] } throw Error('nessun punto da cui si vede ' + b.nome) }
  const vista = (n, b, d, fov, altro = {}) => { const o = occhio(b, d, altro.su, altro.da); return { n, occhio: o, mira: [b.x, b.y + (altro.piu ?? 0), b.z], qui: [b.x, M.altezza(b.x, b.z), b.z], fov, near: Math.min(0.1, d * 0.1), fai: () => { U.mosso = true; U.disegna(c, C.t, null) } } }
  T.cincia = async () => { for (const g of gruppi('cinciaCiuffo')) { const L = await zona(g); if (!L.length) continue; corri(20); const b = L.find((q) => q.modo === 'posato' && q.posto); if (!b) continue; C.cincia = b; return [vista('sul-ramo-40cm', b, 0.4, 30), vista('sul-ramo-90cm', b, 0.9, 30), vista('come-si-vede-3m', b, 3, 55)] } throw Error('nessuna cincia') }
  T['cincia-vola'] = async () => { for (const g of gruppi('cinciaCiuffo').slice(1)) { const L = await zona(g); let b; if (!L.length || !corri(40, () => (b = L.find((q) => q.modo === 'arriva' && q.via.t > q.via.T * 0.45 && q.via.t < q.via.T * 0.6)))) continue; return [vista('fra-i-rami', b, 0.7, 34), vista('fra-i-rami-3m', b, 3, 40)] } throw Error('nessun volo') }
  T.pernice = async () => { const g = gruppi('perniceBianca')[0], L = await zona(g); me(g.x + 60, g.z); corri(45); const b = L.find((q) => q.modo === 'posato'); return [vista('neve-1m', b, 1, 34, { su: 0.3 }), vista('orme-3m', b, 3, 40, { su: 0.6, da: 2.4 }), vista('come-si-vede-10m', b, 10, 55, { su: 0.16 })] }
  T['pernice-vola'] = async () => { const g = gruppi('perniceBianca')[1], L = await zona(g); corri(5); const b = L[0]; me(b.x + 6, b.z, 8); corri(6, () => b.modo === 'vola' && b.t > 0.5); return [vista('frullo-2m', b, 2, 44, { su: 0.1 }), vista('frullo-9m', b, 9, 50, { su: 0.15 })] }
  T['pernice-bufera'] = async () => { const g = gruppi('perniceBianca')[2], L = await zona(g); corri(3); U.riparo = true; for (let k = 0; k < 900; k++) { U.contaCielo = 9; muovi(1 / 30) } const b = L[0]; return [vista('nella-buca', b, 1.2, 36, { su: 0.4 })] }
  T.corvo = async () => { for (const g of gruppi('corvoImperiale')) { const L = await zona(g); let b; if (!corri(400, () => (b = L.find((q) => q.modo === 'posato' && q.posto && q.t > 1)))) continue; return [vista('in-cima-grande', b, 10, 6, { su: 0.05 }), vista('in-cima-10m', b, 10, 30, { su: -0.1 }), vista('in-cima-40m', b, 40, 40, { su: 0.25 })] } throw Error('mai in cima') }
  T['corvo-terra'] = async () => { for (const g of gruppi('corvoImperiale')) { const L = await zona(g); let b; if (!corri(400, () => (b = L.find((q) => q.modo === 'posato' && !q.posto && q.t > 4)))) continue; return [vista('sulla-neve-2m', b, 2, 32, { su: 0.25 }), vista('sulla-neve-10m', b, 10, 45, { su: 0.15 })] } throw Error('mai a terra') }
  T['corvo-vola'] = async () => { const g = gruppi('corvoImperiale')[0], L = await zona(g), b = L[1]; corri(12); const v = vista('coppia', b, 9, 50, { su: -0.25 }); corri(200, () => b.capriola > 0.45 && b.capriola < 0.6); return [vista('rovesciato', b, 2.6, 40, { su: -0.15 }), vista('coppia', b, 12, 50, { su: -0.3 })] }
  T.gipeto = async () => { const g = gruppi('gipeto')[0], L = await zona(g), b = L[0]; g.osso = true; corri(8); return [vista('plana-5m', b, 5, 44, { su: -0.35 }), vista('plana-da-terra', b, Math.max(30, b.y - M.altezza(b.x, b.z)), 14, { su: -0.92 }), vista('come-si-vede', b, Math.max(30, b.y - M.altezza(b.x, b.z)), 55, { su: -0.92 })] }
  T['gipeto-terra'] = async () => { const g = gruppi('gipeto')[0], L = await zona(g), b = L[0]; me(b.x + 200, b.z); let k = 0; while (b.modo !== 'arriva' && k++ < 400) { corri(0.5); me(b.x + 200, b.z); U.scendi(b, b.x + b.vx * 4, b.z + b.vz * 4) } corri(30, () => b.modo === 'posato'); corri(3); return [vista('a-terra-3m', b, 3, 34, { su: 0.1 }), vista('a-terra-10m', b, 10, 30, { su: 0.25 })] }
  // il secondo gruppo
  const alla = (h) => { M.cielo.ora(h, 0); U.contaCielo = -1; }, primo = async (s, h, trova, viste, secondi = 200) => { for (const g of gruppi(s)) { alla(h); const L = await zona(g); alla(h); muovi(1 / 30); let b; if (!L.length || !corri(secondi, () => (b = L.find(trova)))) continue; return viste(b, g, L) } throw Error('mai visto: ' + s) }
  T.forcello = () => primo('galloForcello', 8.5, (q) => q.modo === 'posato' && q.sotto < 0.01 && q.t > 6 && q.v > 0.05, (b) => [vista('neve-2m', b, 2, 36, { su: 0.2 }), vista('come-si-vede-10m', b, 10, 50, { su: 0.15 })])
  T['forcello-buca'] = () => primo('galloForcello', 12, (q) => q.sotto > 1.9 && q.t > 3, (b) => { me(b.x + 3, b.z, 8); corri(6, () => b.modo === 'vola' && b.t > 0.35); return [vista('esplode-2m', b, 2.2, 44, { su: 0.1 }), vista('esplode-7m', b, 7, 50, { su: 0.12 })] })
  T.picchio = () => primo('picchioNero', 11, (q) => q.modo === 'posato' && q.scava > 0.6, (b) => { const q = { ...b, rotta: b.rotta + Math.PI * 0.62 }; return [vista('scava-1m', q, 1.1, 34, { su: 0.05, da: 0 }), vista('sul-tronco-4m', q, 4, 34, { su: -0.1, da: 0 })] })
  T['picchio-vola'] = () => primo('picchioNero', 11, (q) => q.modo === 'arriva' && q.via.t > q.via.T * 0.4 && q.via.t < q.via.T * 0.6, (b) => [vista('fra-i-tronchi', b, 2, 36)])
  T.nocciolaia = () => primo('nocciolaia', 11, (q) => q.modo === 'posato' && q.posto && q.t > 1, (b) => [vista('in-cima', b, 1.6, 30, { su: 0.05 }), vista('in-cima-10m', b, 10, 24, { su: -0.05 })])
  T['nocciolaia-terra'] = () => primo('nocciolaia', 11, (q) => q.modo === 'posato' && !q.posto && q.beccaFino > 0.4, (b) => [vista('scava-1m', b, 1.2, 34, { su: 0.25 })], 400)
  T['nocciolaia-vola'] = () => primo('nocciolaia', 11, (q) => q.modo === 'vola' && q.t > 4, (b) => [vista('onda-2m', b, 1.8, 40, { su: -0.1 })])
  T.civetta = () => primo('civettaCapogrosso', 17, (q) => q.modo === 'posato' && q.t > 1, (b) => { const q = { ...b, rotta: b.rotta + b.C.gYaw }; return [vista('sul-ramo-70cm', q, 0.7, 34, { su: 0.05, da: 0.3 }), vista('sul-ramo-2m', q, 2, 34, { su: 0, da: 0.3 })] })
  /** Quanto costano: i conti di un fotogramma e il disegno, con e senza, alternati nella stessa pagina. */
  C.costo = async () => { const g = gruppi('perniceBianca')[0], L = await zona(g); for (const s of ['cinciaCiuffo', 'corvoImperiale', 'gipeto']) U.metti(s, g.x, g.z, 4); corri(3); const b = L[0], v = vista('x', b, 4, 60, { su: 0.3 }); await C.inquadra(v); const px = new Uint8Array(4), gl = sc.r.getContext(), t = { con: [], senza: [], conti: [] }, me_ = (q) => +q.sort((a, b) => a - b)[q.length >> 1].toFixed(3), o = window.OROLOGIO.vero
    for (let k = 0; k < 240; k++) { const a = o(); muovi(1 / 60); U.mosso = true; U.disegna(c, C.t += 1 / 60, null); t.conti.push(o() - a) }
    for (let g = 0; g < 24; g++) for (const chi of g % 2 ? ['con', 'senza'] : ['senza', 'con']) { U.attivo = chi === 'con'; U.mosso = true; U.disegna(c, C.t, null); if (U.attivo) C.visti = U.visti; sc.ritrae(); const a = o(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t[chi].push(o() - a) } U.attivo = true; return { conti: me_(t.conti), con: me_(t.con), senza: me_(t.senza), uccelli: U.lista.length, visti: C.visti } }
  C.apri = async (n) => { C.dopoPezzo = null; M.cielo.ora(12, 0); C.viste = await T[n](); return C.viste.map((v) => v.n) }
  C.chiudi = () => { C.dopoPezzo?.(); C.dopoPezzo = null; window.OROLOGIO.libera() }
  C.scatta = async (i) => {
    const v = C.viste[i], r = sc.r, gl = r.getContext(); await v.prima?.(); await C.inquadra(v); r.info.autoReset = false
    let info; for (let k = 0; k < 8; k++) { r.info.reset(); sc.ritrae(); info = { triangoli: r.info.render.triangles, chiamate: r.info.render.calls } }
    const foto = r.domElement.toDataURL('image/jpeg', .93).split(',')[1], k = document.createElement('canvas'); k.width = 32; k.height = 20; const g = k.getContext('2d'); g.drawImage(r.domElement, 0, 0, 32, 20); const p = g.getImageData(0, 0, 32, 20).data; let luce = 0; for (let j = 0; j < p.length; j += 4) luce += p[j] + p[j + 1] + p[j + 2]
    const px = new Uint8Array(4), ms = []; for (let j = 0; j < 7; j++) { const t = performance.timeOrigin + window.OROLOGIO.vero(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(performance.timeOrigin + window.OROLOGIO.vero() - t) }
    return { nera: luce / 1920 < 4 || gl.isContextLost(), foto, info: { ...info, ms: +ms.sort((a, b) => a - b)[3].toFixed(2), occhio: v.occhio.map((q) => +q.toFixed(3)), mira: v.mira.map((q) => +q.toFixed(3)) } }
  }
  return Object.keys(T)
}

const errori = [], scheda = [], mancano = {}, misure = {}, fatte = []; let b
const apri = async () => {
  await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 180000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
  const p = await b.newPage(); await p.setViewport({ width: L, height: A }); p.setDefaultTimeout(170000)
  p.on('pageerror', (e) => errori.push(e.stack?.split('\n').slice(0, 4).join(' | ') ?? String(e)))
  p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && (/Metal command buffer|context lost/i.test(m.text()) ? scheda : errori).push(m.text().slice(0, 700)))
  await p.evaluateOnNewDocument(() => {
    let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
    const vero = performance.now.bind(performance); let fisso = null, piu = 0; performance.now = () => fisso ?? vero() + piu
    window.OROLOGIO = { vero, ferma() { fisso ??= performance.now() }, avanti(ms) { fisso += ms }, libera() { if (fisso !== null) { piu = Math.max(piu, fisso - vero()); fisso = null } } }
  })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa' && document.body.dataset.vivo")
  await p.evaluate((n) => { const s = __s.scena; s.scegli(n); s.bloccaQualita = true; document.getElementById('giretto').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("window.__s.S?.R?.extra?.giochi && document.body.dataset.schermo === 'sci'")
  await p.waitForFunction("!document.body.classList.contains('sipario')", { polling: 250 }); await new Promise((r) => setTimeout(r, 2500))
  return [p, await p.evaluate(catalogo)]
}
try {
  let [p, nomi] = await apri(), daAvvio = 0; const OGNI = +(E.OGNI ?? 5)
  for (const n of nomi) {
    if (scelti.length && !scelti.includes(n)) continue
    if (daAvvio++ >= OGNI) { [p] = await apri(); daAvvio = 1 }
    const t0 = Date.now()
    for (let volta = 1; volta < 3; volta++) try {
      misure[n] = {}; delete mancano[n]; const viste = await p.evaluate((n) => CP.apri(n), n)
      for (const [i, v] of viste.entries()) { const r = await p.evaluate((i) => CP.scatta(i), i); if (r.nera) throw Error('foto nera ' + v); writeFileSync(join(DOVE, `${n}_${v}.jpg`), Buffer.from(r.foto, 'base64')); misure[n][v] = r.info }
      await p.evaluate(() => CP.chiudi()); fatte.push([n, viste]); console.log(n, viste.length, 'viste', ((Date.now() - t0) / 1000).toFixed(1) + ' s'); break
    } catch (e) {
      mancano[n] = e.message.split('\n').slice(0, 2).join(' ').slice(0, 400); console.log('manca', n, 'tentativo', volta, mancano[n]); if (!/timed out/.test(mancano[n])) await p.evaluate(() => CP.chiudi()).catch(() => {})
      if (!/foto nera|closed|detached|crash|timed out/i.test(mancano[n])) break
      ;[p] = await apri(); daAvvio = 1
    }
  }
  if (versione === 'dopo') { const t = []; for (let k = 0; k < 2; k++) t.push(await p.evaluate(() => CP.costo())); console.log('costo', JSON.stringify(t)); writeFileSync(join(DOVE, 'costo.json'), JSON.stringify(t)) }
  const f = await b.newPage(); for (const [n, viste] of fatte) {
    await f.setViewport({ width: 1800, height: 600 }); await f.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:#10151d}p{margin:4px 8px;font:600 18px sans-serif;color:#fff}img{width:100%;display:block}</style>` + viste.map((v) => `<div><p>${versione} · ${n} · ${v}</p><img src="data:image/jpeg;base64,${readFileSync(join(DOVE, `${n}_${v}.jpg`)).toString('base64')}"></div>`).join(''))
    await f.screenshot({ path: join(DOVE, `foglio-${n}.jpg`), type: 'jpeg', quality: 86, fullPage: true })
  }
} finally {
  writeFileSync(join(DOVE, 'misure.json'), JSON.stringify({ versione, livello: E.LIVELLO ?? 'ultra', mancano, errori, scheda, misure }, null, 1)); await b?.close()
}
console.log(fatte.length, 'pezzi,', Object.keys(mancano).length, 'mancano', mancano, errori.length, 'errori', errori.slice(0, 5))
if (!fatte.length || (versione === 'dopo' && errori.length)) process.exit(1)
