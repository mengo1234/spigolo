// I capelli di tutta la gente: le stesse persone prima e dopo, a 1, 3, 8 e 15 metri, davanti, di lato e dietro, al sole e all'ombra, con e senza cappello e casco; più il passaggio fra i livelli e i ms.
// node prove/spigolo-chiome-folte.mjs prima|dopo    USCITE, PORTA, CHROME, ANGOLO, PARTI=uomini,donne,…  Sul Mac: strumenti/giro-mac.sh chiome-folte confronto
import puppeteer from 'puppeteer-core'
import { existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, v = process.argv[2] ?? 'dopo', dove = join(E.USCITE ?? 'prove/uscite/spigolo', 'chiome-' + v), porta = +(E.PORTA ?? 5443), parti = (E.PARTI ?? 'vicino,ombra,passanti,cappelli,caschi,livelli,lontano,mio,pista,costo').split(','); mkdirSync(dove, { recursive: true })
// presi in fila, non scelti: tipo e seme a passo fisso
const U = [['sciatore', 3], ['montanaro', 5], ['cameriere', 6], ['sciatore', 21], ['tirolese', 4], ['piumino', 9]], U2 = [['sciatore', 20], ['maestro', 7], ['sciatore', 54], ['nonno', 2], ['nonno', 5], ['nonno', 20]], D = [['sciatrice', 4], ['cameriera', 9], ['piumino', 12], ['sciatrice', 30], ['dirndl', 8], ['nonna', 6]], B = [['bambino', 8], ['bambino', 6], ['bambino', 23], ['bambina', 7], ['bambina', 4], ['nonna', 1]]
const PAGINA = `<!doctype html><meta charset=utf8><base href="../"><canvas id=c></canvas><script type=module>
import * as THREE from 'three'
import '../src/scena.js'
import { luceStudio, SOLE } from '/prove/luce-studio.js'
import * as K from '/src/persone-corpo.js'
import { Posa } from '/src/persone-ossa.js'
import { vesti, tinteggia } from '/src/persone-guardaroba.js'
import { Cose } from '/src/persone-cose.js'
import { misuraCapo } from '/src/persone.js'
import { faccia } from '/src/facce-gente.js'
${existsSync('src/chioma-mia.js') ? "import * as CM from '/src/chioma-mia.js'" : 'const CM = null'}
const r = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.CustomToneMapping; r.toneMappingExposure = 0.76; r.setPixelRatio(1)
const A = { r, scena: new THREE.Scene() }; luceStudio(A); const s = A.scena, c = new THREE.PerspectiveCamera(30, 1, 0.05, 200), forte = A.sole.intensity
Object.assign(A.sole.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2 }); A.sole.shadow.camera.updateProjectionMatrix(); A.sole.target.position.set(0, 1.4, 0); A.sole.target.updateMatrixWorld(); A.sole.position.copy(SOLE).multiplyScalar(80).add(A.sole.target.position)
const neve = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: 0.95 })); neve.rotation.x = -Math.PI / 2; neve.receiveShadow = true; s.add(neve)
await K.carica(); await K.caricaTrame(); const mat = K.materiale(), cose = new Cose(s, 8), M = new THREE.Matrix4(), O = new THREE.Vector3(), X = O.clone(), Y = O.clone(), Z = O.clone(); let g = null, h = null
const via = () => { if (g) { s.remove(g.o); g.o.geometry.dispose(); g = null } if (h) { cose.nascondi(h); cose.lascia(h); h = null } }
window.metti = async (tipo, seme, { come = 'nuda', liv = 0 } = {}) => { via()
  const spec = vesti(tipo, seme, come === 'nuda' ? { cappello: true } : come === 'casco' ? { cappello: true, casco: true } : {}), t0 = performance.now(), geo = K.cuci([{ ...spec, riga: 0 }], liv), ms = performance.now() - t0, o = new THREE.Mesh(geo, mat.m); o.customDepthMaterial = mat.d; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; s.add(o); tinteggia(spec, 0)
  const posa = new Posa(spec.forma, spec.scala), V = { bocca: 0, sorriso: .1, occhi: 0, stupore: 0, broncio: 0 }; faccia(V, '', 1); posa.azzera(); posa.viso(V); posa.avanti(); posa.scrivi(0); K.comune.ossaT.value.needsUpdate = true; g = { o, posa, spec }
  const testa = come === 'casco' && spec.casco ? 'casco0' : come !== 'nuda' && spec.lana ? spec.lana : null
  if (testa) { const p = cose.vascaPiano?.(testa); if (p) while (!p.next().done); h = cose.prendi(testa); const [su, k] = misuraCapo(spec.forma), i = K.INDICE.Head; posa.punto(O, i, 0, su, .01 * k); posa.punto(X, i, k, su, .01 * k); posa.punto(Y, i, 0, k + su, .01 * k); X.sub(O); Y.sub(O); Z.crossVectors(X, Y).setLength(X.length()); M.makeBasis(X, Y, Z).setPosition(O); if (h) cose.metti(h, M, 1, false) }
  const q = new THREE.Vector3(); posa.punto(q, K.INDICE.Head, 0, .075, .0); g.mira = q; return { ms: Math.round(ms), triangoli: geo.index.count / 3, chioma: spec.chioma, eta: Math.round(spec.eta) } }
const scatta = (az, dist, fov, giu) => { const a = az * Math.PI / 180, m = g.mira; c.fov = fov; c.updateProjectionMatrix(); c.position.set(m.x + Math.sin(a) * dist, m.y + .02 - giu, m.z + Math.cos(a) * dist); c.lookAt(m.x, m.y - giu, m.z); r.render(s, c) }
window.foglio = async (chi, { dist = 1, fov = 30, lato = [330, 400], angoli = [15, 90, 180], giu = .03, come = 'nuda', liv = 0, ombra = false } = {}) => {
  A.sole.intensity = ombra ? 0 : forte; const [L, H] = lato, F = document.createElement('canvas'), q = F.getContext('2d'); F.width = chi.length * L; F.height = angoli.length * H + 20; q.fillStyle = '#111'; q.fillRect(0, 0, 1e4, 1e4); q.font = '13px sans-serif'; r.setSize(L, H, false); c.aspect = L / H; const dati = []
  for (const [i, [tipo, seme, l]] of chi.entries()) { const d = await window.metti(tipo, seme, { come, liv: l ?? liv }); dati.push({ tipo, seme, ...d }); for (const [j, a] of angoli.entries()) { scatta(a, dist, fov, giu); q.drawImage(r.domElement, i * L, j * H + 20) } q.fillStyle = '#fff'; q.fillText(tipo + ' ' + seme + ' · ' + (d.chioma ?? 'niente') + ' · ' + d.eta + (l === undefined ? '' : ' · livello ' + l), i * L + 6, 14) }
  A.sole.intensity = forte; return { u: F.toDataURL('image/jpeg', .93), dati } }
window.costo = async (tipo, seme, dist, liv, n = 60) => { await window.metti(tipo, seme, { liv }); r.setSize(1280, 720, false); c.aspect = 16 / 9; const gl = r.getContext(), b = new Uint8Array(4), leggi = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b), misura = () => { leggi(); const t = performance.now(); for (let i = 0; i < n; i++) scatta(20, dist, 34, .05); leggi(); return (performance.now() - t) / n }; misura(); const med = () => [1, 2, 3, 4, 5].map(misura).sort((a, b) => a - b)[2], con = med(); g.o.visible = false; const senza = med(); g.o.visible = true; return con - senza }
const FO = await import('/src/folla.js').then((m) => m.folla()).catch(() => null), CP = await import('/src/corpi-pista.js'), CV = await import('/src/corpo-vero.js'); let G = null
const metti0 = window.metti; window.metti = async (tipo, seme, o = {}) => { if (G) { s.remove(G); G = null } if (tipo !== 'pista' && tipo !== 'carabiniere') return metti0(tipo, seme, o); via(); const F = tipo === 'pista' ? CP.figuraPista?.(seme, FO.corporatura(seme)) : { spec: CV.divisa(seme)() }; if (!F) return {}
  const spec = F.spec, geo = K.cuci([{ ...spec, riga: 0 }], o.liv ?? 0), m = new THREE.Mesh(geo, mat.m); m.customDepthMaterial = mat.d; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; s.add(m); tinteggia(spec, 0); const posa = new Posa(spec.forma, spec.scala), V = { bocca: 0, sorriso: .1, occhi: 0, stupore: 0, broncio: 0 }; faccia(V, '', 1); posa.azzera(); posa.viso(V); posa.avanti(); posa.scrivi(0); K.comune.ossaT.value.needsUpdate = true; g = { o: m, posa, spec }
  const capo = misuraCapo(spec.forma); if (F.testa) { const [su, k] = capo, i = K.INDICE.Head; posa.punto(O, i, 0, su, .01 * k); posa.punto(X, i, k, su, .01 * k); posa.punto(Y, i, 0, k + su, .01 * k); X.sub(O); Y.sub(O); Z.crossVectors(X, Y).setLength(X.length()); G = F.testa(capo); G.matrixAutoUpdate = false; G.matrix.makeBasis(X.negate(), Y, Z.negate()).setPosition(O); s.add(G) }
  const q = new THREE.Vector3(); posa.punto(q, K.INDICE.Head, 0, .075, .0); g.mira = q; const n = spec.capi.filter((c) => c.posto === K.POSTO.capelli && c.n !== 'sopracciglia').map((c) => c.n).join('+'); return { ms: 0, triangoli: geo.index.count / 3, chioma: n, eta: Math.round(spec.eta) } }
window.mio = async () => { const { Sciatore } = await import('/src/sciatore.js'); via(); const F = document.createElement('canvas'), q = F.getContext('2d'); F.width = 1980; F.height = 420; r.setSize(330, 420, false); c.aspect = 330 / 420
  for (const [i, tipo] of ['tu', 'maestro'].entries()) { const e = new Sciatore(tipo); s.add(e.gruppo); for (let n = 0; n < 400 && !e.atleta?.gruppo; n++) await new Promise((k) => setTimeout(k, 50)); if (e.capo) for (const o of e.capo) o.visible = false; for (let n = 0; n < 400; n++) { CM?.chiomaMia(e, true, tipo); if (e.chioma_?.m) break }
    e.gruppo.updateMatrixWorld(true); const m = new THREE.Vector3(); e.testa.getWorldPosition(m); const d = new THREE.Vector3(0, 0, -1).transformDirection(e.testa.matrixWorld), a0 = Math.atan2(d.x, d.z) * 180 / Math.PI; g = null; for (const [j, a] of [20, 90, 180].entries()) { const b = (a0 + a) * Math.PI / 180; c.fov = 30; c.updateProjectionMatrix(); c.position.set(m.x + Math.sin(b), m.y + .02, m.z + Math.cos(b)); c.lookAt(m.x, m.y, m.z); r.render(s, c); q.drawImage(r.domElement, (i * 3 + j) * 330, 0) } s.remove(e.gruppo) }
  return F.toDataURL('image/jpeg', .93) }
window.pronto = true
</script>`
const pagina = `prove/chiome-pagina-${process.pid}.html`; writeFileSync(pagina, PAGINA)
const acceso = !!E.CI && !E.DA_SOLO, server = acceso ? null : await createServer({ root: process.cwd(), logLevel: 'error', server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server?.listen()
const errori = new Set(), dati = {}; let b = null
try {
  const A = E.ANGOLO ?? 'd3d11'; b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1500000, args: ['--enable-gpu', `--use-angle=${A}`, '--ignore-gpu-blocklist', ...(A === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 480 })
  p.on('pageerror', (e) => errori.add(String(e.stack ?? e).slice(0, 400))); p.on('console', (m) => { const t = m.text(); if (/Shader Error|ERROR:/.test(t)) errori.add('programma grafico: ' + (t.match(/ERROR:.*/)?.[0] ?? t.slice(0, 300))) })
  await p.goto(`http://127.0.0.1:${porta}/${pagina}`); await p.waitForFunction('window.pronto', { timeout: 600000 })
  const f = async (n, chi, o) => { const t = Date.now(), q = await p.evaluate((c, o) => window.foglio(c, o), chi, o); writeFileSync(join(dove, n + '.jpg'), Buffer.from(q.u.split(',')[1], 'base64')); dati[n] = q.dati; console.log(n, Math.round((Date.now() - t) / 1000) + ' s') }, G = { uomini: U, uomini2: U2, donne: D, bambini: B }
  if (parti.includes('vicino')) for (const k in G) await f(k + '-1m', G[k], { angoli: [20, 90, 180] })
  if (parti.includes('ombra')) await f('ombra-1m', [...U.slice(0, 3), ...D.slice(0, 3)], { ombra: true, angoli: [20, 110] })
  if (parti.includes('passanti')) { const T = ['sciatore', 'sciatrice', 'piumino', 'montanaro', 'tirolese', 'cameriera', 'nonno', 'bambino', 'maestro', 'nonna', 'anni80', 'cameriere']; for (const [n, z] of [['a', 0], ['b', 12]]) await f('passanti-3m-' + n, Array.from({ length: 12 }, (_, i) => [T[i], (i + z) * 23 + 11]), { dist: 3, fov: 13, lato: [220, 300], angoli: [15, 150], giu: .06 }) }
  if (parti.includes('cappelli')) await f('cappelli-1m', [['sciatore', 6], ['sciatore', 14], ['sciatrice', 7], ['sciatrice', 24], ['montanaro', 3], ['bambina', 7]], { come: 'vestita', fov: 32, angoli: [20, 90, 180] })
  if (parti.includes('caschi')) await f('caschi-1m', [['sciatore', 3], ['sciatore', 21], ['sciatore', 54], ['maestro', 7], ['nonno', 20], ['bambino', 8]], { come: 'casco', fov: 32, angoli: [20, 90, 180] })
  if (parti.includes('livelli')) for (const [n, [t, s]] of [['uomo', U[0]], ['uomo2', U[2]], ['donna', D[0]], ['bambino', B[0]]]) await f('livelli-' + n, [0, 1, 2, 3].map((l) => [t, s, l]), { dist: 4, fov: 9, angoli: [20, 160] })
  if (parti.includes('lontano')) for (const [m, l] of [[8, 0], [8, 1], [15, 1], [30, 2]]) await f(`lontano-${m}m-livello${l}`, [...U, ...D], { dist: m, fov: 34 / 1080 * 260 * (m > 8 ? .6 : 1), lato: [150, 260], giu: m > 8 ? .55 : .45, angoli: [20, 180], liv: l })
  if (parti.includes('pista') && v !== 'prima') for (const [n, da] of [['a', 0], ['b', 6]]) await f('chi-scia-' + n, [...Array.from({ length: 5 }, (_, i) => ['pista', da + i]), ['carabiniere', da + 1]], { angoli: [20, 90, 180], fov: 32 })
  if (parti.includes('mio')) writeFileSync(join(dove, 'chi-gioca.jpg'), Buffer.from((await p.evaluate(() => window.mio())).split(',')[1], 'base64'))
  if (parti.includes('costo')) for (const [t, s] of [U[0], U[2], D[0], D[1]]) for (const [d, l] of [[1, 0], [3, 0], [8, 1]]) (dati.costo ??= []).push({ tipo: t, seme: s, dist: d, livello: l, ms: +(await p.evaluate((...q) => window.costo(...q), t, s, d, l)).toFixed(3) })
} catch (e) { errori.add(String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); rmSync(pagina, { force: true }); await server?.close() }
writeFileSync(join(dove, 'dati.json'), JSON.stringify(dati, null, 1)); for (const d of dati.costo ?? []) console.log(JSON.stringify(d)); for (const e of errori) console.log('ERR', e); console.log(errori.size ? 'NON riuscita' : 'riuscita'); process.exit(errori.size ? 1 : 0)
