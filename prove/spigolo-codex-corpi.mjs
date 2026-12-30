// Corpi, abiti, volto e protagonista visti in partita, prima e dopo: PORTA=5410 USCITE=cartella node prove/spigolo-codex-corpi.mjs prima|dopo [soggetto …]
// Il mondo, la luce e le passate sono quelli del gioco (scena.ritrae). Le persone sono quelle della partita, messe sulla stessa neve con la stessa posa e la stessa camera.
// Distanze 10 m, 2 m e 50 cm. A 50 cm veri il busto sfuma per non coprire la vista (src/persone-corpo.js), quindi quella foto si prende da 1,15 m con la focale che inquadra gli stessi centimetri.
// «leggera» è la sagoma che il gioco usa da lontano, presa a 10 m con la focale lunga. Una foto nera o un contesto perso fanno ripartire il gioco, fino a tre volte.
// In USCITE/codex-corpi-<versione>: <soggetto>-<posa>_<vista>.jpg, un foglio per soggetto, misure.json coi ms (120 quadri per scena, mediana e p95, invio e quadro finito).
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const [versione, ...scelti] = process.argv.slice(2), E = process.env
if (!['prima', 'dopo'].includes(versione)) { console.error('Uso: node prove/spigolo-codex-corpi.mjs prima|dopo [soggetto …]'); process.exit(2) }
const DOVE = join(E.USCITE ?? 'prove/uscite/spigolo', 'codex-corpi-' + versione), L = +(E.L ?? 1200), A = +(E.A ?? 900)
mkdirSync(DOVE, { recursive: true })
const errori = [], scheda = [], mancano = {}, misure = {}, foto = {}; let b, fase = 'avvio'

async function apri() {
  await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
  const p = await b.newPage(); await p.setViewport({ width: L, height: A }); p.setDefaultTimeout(400000)
  p.on('pageerror', (e) => errori.push(fase + ': ' + (e.stack?.split('\n').slice(0, 4).join(' | ') ?? e)))
  p.on('console', (m) => { const t = m.text(); if (/GL_INVALID|sampler|Metal command buffer|context lost|Shader Error|not compiled/i.test(t)) scheda.push(fase + ': ' + t.slice(0, 300)); else if (m.type() === 'error' && !/404|Failed to load/.test(t)) errori.push(fase + ': ' + t.slice(0, 500)) })
  await p.evaluateOnNewDocument(() => {
    let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
    localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', voce: false, qualita: 'ultra', opz: { upscaling: 'spento' } }))
    const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => raf((t) => { if (f.name !== 'ciclo' || !window.ferma) f(t) })
  })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena?.mondo && document.body.dataset.vivo")
  await p.evaluate(() => { __s.scena.bloccaQualita = true; document.getElementById('giretto').click() })
  await p.waitForFunction("window.__s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')", { polling: 250 })
  return p
}

/** Nella pagina: ferma il gioco e prepara persone, camera e scatto. */
async function prepara() {
  const { scena: sc, S } = __s, { c, r, ap, tu } = sc, G = S.gente, B = G.corpi, gl = r.getContext(); window.ferma = true
  if (sc.nomeQualita !== 'ultra' || sc.ingrandita || sc.nitida.foto) throw Error('Serve Ultra senza ingrandimento')
  if (sc.guardia) sc.guardia.spenta = true
  const V = () => c.position.clone(), giro = (n = 1) => new Promise((ok) => setTimeout(ok, n))
  const pista = G.percorsi.findIndex((q) => q.lunga > 500), q = G.percorsi[pista]
  const X = (window.X = { sc, S, G, B, V, giro, q, pista, luogo: null })
  X.vai = async (x, z) => { if (X.luogo === `${x}:${z}`) return; ap.prepara(x, z); await ap.pronto; ap.cielo.auto = false; ap.cielo.meteo('sereno', 0); ap.cielo.ora(12, 0); X.luogo = `${x}:${z}` }
  X.scatta = (mira, occhio, fov, piede = mira) => {
    c.up.set(0, 1, 0); c.fov = fov; c.near = 0.03; c.aspect = innerWidth / innerHeight; const terra = ap.altezza(occhio.x, occhio.z) + 0.25; if (occhio.y < terra) occhio.y = terra
    c.position.copy(occhio); c.lookAt(mira); c.updateProjectionMatrix(); c.updateMatrixWorld(true); sc.t = 100
    for (let k = 0; k < 4 || (ap.boschi?.coda?.length && k < 200); k++) ap.aggiorna(c, piede, 100)
    r.info.autoReset = false; sc.nitida.vale = false; for (let k = 0; k < 6; k++) { r.info.reset(); sc.ritrae() }
    const e = gl.getError(), k = document.createElement('canvas'); k.width = 32; k.height = 24; const g = k.getContext('2d'); g.drawImage(r.domElement, 0, 0, 32, 24); const d = g.getImageData(0, 0, 32, 24).data; let luce = 0; for (let j = 0; j < d.length; j += 4) luce += d[j] + d[j + 1] + d[j + 2]
    if (luce / 2304 < 4 || gl.isContextLost()) throw Error('foto nera'); return { gl: e, triangoli: r.info.render.triangles, chiamate: r.info.render.calls, camera: c.position.toArray().map((v) => +v.toFixed(4)), foto: r.domElement.toDataURL('image/jpeg', 0.94).split(',')[1] }
  }
  // 120 quadri uguali: quanto ci mette la CPU a mandarli e quanto a finirli, scheda compresa
  X.tempi = () => { const a = [], f = [], px = new Uint8Array(4); for (let k = 0; k < 130; k++) { const t = performance.now(); r.info.reset(); sc.ritrae(); const u = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (k > 9) { a.push(u - t); f.push(performance.now() - t) } } const m = (l, k) => +l.sort((x, y) => x - y)[Math.floor(k * l.length)].toFixed(2); return { invio: [m(a, 0.5), m(a, 0.95)], quadro: [m(f, 0.5), m(f, 0.95)], triangoli: r.info.render.triangles, chiamate: r.info.render.calls } }
  X.attorno = (mira, yaw, az, d, su) => { const a = yaw + az / 57.2958; return mira.clone().add(V().set(Math.sin(a) * d, su, Math.cos(a) * d)) }
  X.spegni = () => { for (const n of G.lista) { G.spegni(n); n.ossuto && X.veri?.lascia(n) } tu.gruppo.visible = false }
  await X.vai(...q.qui(200, []))
}
// az: 0 davanti, 180 dietro. su: quota della mira nel corpo. [distanza, campo, quanto più in alto sta la camera]
const VISTE = { '10m': [10, 24, 0.6], '2m': [2.4, 50, 0.25], '50cm-dietro': [1.15, 28.2, 0.12], '50cm-davanti': [1.15, 28.2, 0.12] }

/** Nella pagina: uno della pista, col corpo che il gioco sceglie a quella distanza, oppure la sagoma leggera. */
async function sciatore({ id, posa, vista, dati, leggera, fuori }) {
  const { sc, G, B, V, giro, q, pista } = X, n = G.lista.find((o) => o.i === id); if (!n) throw Error('manca lo sciatore ' + id)
  X.spegni(); await X.vai(...q.qui(200, [])); const C = G.F.corporatura(id, n.taglia), fermo = posa === 'fermo', verso = posa === 'destra' ? 0.7 : posa === 'sinistra' ? -0.7 : 0
  G.vestiForma(n, fermo ? 'ferma' : 'scia')
  Object.assign(n, { vivo: true, stato: fermo ? 'fermo' : 'scia', stoffa: C, ombra: true, q, qi: pista, s: 200, v: fermo ? 0 : 9, vc: fermo ? 0 : 9, liv: 2, tipo: 'esperto', gesto: null, salto: null, molla: 0, alto: 0, sbilancia: 0, sguardo: null, sbilico: null, spinta: 0, daTerra: false, blend: 0, basso: 0, frenata: 0, plow: 0, giu: 0, stanco: 0, ritmo: 1, fase: 0, fai: null, azione: null, tec: null, modi_: null, aiuta: false, guardaTe: false, curva: verso })
  n.g.visible = true; n.g.scale.setScalar(1); n.corpo.scale.setScalar(1); n.corpo.position.set(0, 0, 0)
  const [x, z, tx, tz] = q.qui(200, []), yaw = Math.atan2(tx, tz); B.giro = 6000; G.t = B.tempo = 100; G.posa(n, x, z, yaw, 0.03)
  if (fermo) G.pesi(n, n.maglie[0].morphTargetInfluences.fill(0)); else G.muovi(n, verso, 0, 0, 0.35)
  const [d, fov, alto] = leggera ? [10, 13, 0.6] : dati, tipo = leggera ? 'leggera' : null, dietro = vista !== '50cm-davanti'; let livello = tipo
  if (!leggera) {
    await B.lavoro; await B.scalda([[id, C]]); if (!B.pronti.has(n)) await B.cuci(n); const o = B.pronti.get(n); if (!o) throw Error('corpo assente'); await o.rifinisci()
    o.tecnica = o.passo = o.stile = o.peso = o.pianta = null; o.scioglie = o.leva = 0
    for (let k = 0; k < 400 && !n.corpoVero; k++) { sc.guardia?.finisci?.(6); B.veste(n, C, d, 0); if (!n.corpoVero) { sc.guardia?.passo?.(6); await giro(8) } }
    if (!n.corpoVero) throw Error('il corpo vero non si veste'); for (let k = 0; k < 40; k++) B.veste(n, C, d, 1 / 60); livello = 'corpo ' + n.corpoVero.L
  } else { n.g.updateMatrixWorld(true) }
  n.g.updateMatrixWorld(true); const su = vista.startsWith('50cm') ? (dietro ? 0.92 : 1.12) : 0.86, k = C.bimbo ? 0.73 : 1, mira = n.g.position.clone(); mira.y += su * k * (fuori?.basso ? 0.6 : 1)
  const occhio = X.attorno(mira, yaw, dietro ? 180 - 38 * (verso < 0 ? -1 : 1) : 28, d, alto); if (leggera) { const lod = n.maglie[0].parent; sc.c.position.copy(occhio); sc.c.updateMatrixWorld(true); lod.update?.(sc.c); lod.visible = true }
  return { livello, ...X.scatta(mira, occhio, fov, n.g.position) }
}
async function divisa({ posa, vista, dati }) {
  const { sc, G, V, giro, q } = X, { divisa, puntiDi, COLORI_DIVISA } = await import('/src/corpo-vero.js'), az = await import('/src/figure-azione.js'), veri = (X.veri = G.pattuglia.forza.az.veri); X.spegni(); await X.vai(...q.qui(200, []))
  const n = G.lista.find((o) => !G.F.corporatura(o.i, o.taglia).tavola && !G.F.corporatura(o.i, o.taglia).bimbo), chi = (X.agente ??= { nome: 'agente0', spec: divisa(5), colori: COLORI_DIVISA, mosse: puntiDi(az.mosseServizio()) }), w = new Float32Array(chi.mosse.length), curva = posa === 'destra'
  w[posa === 'radio' ? az.P.radio : curva ? az.P.destra : az.P.fermo] = 1; const [x, z, tx, tz] = q.qui(200, []), yaw = Math.atan2(tx, tz), [d, fov, alto] = dati, dietro = vista !== '50cm-davanti'
  G.vestiForma(n, 'scia'); Object.assign(n, { azione: null, vc: curva ? 9 : 0, v: 0, curva: 0, giu: 0, salto: null, molla: 0, alto: 0, sbilancia: 0 }); n.g.visible = true; n.g.scale.setScalar(1); n.corpo.position.set(0, 0, 0); G.t = 100; G.posa(n, x, z, yaw, 0.03)
  for (let k = 0; k < 900 && !n.ossuto; k++) { sc.guardia?.finisci?.(6); veri.veste(n, chi, w, d, 1 / 60); sc.guardia?.passo?.(6); await giro(12) }
  if (!n.ossuto) throw Error('la divisa non si veste'); for (let k = 0; k < 60; k++) veri.veste(n, chi, w, d, 1 / 60); n.g.updateMatrixWorld(true)
  const mira = n.g.position.clone(); mira.y += vista.startsWith('50cm') ? (dietro ? 0.98 : 1.2) : 0.88
  return { livello: 'divisa ' + n.ossuto.L, ...X.scatta(mira, X.attorno(mira, yaw, dietro ? 142 : 24, d, alto), fov, n.g.position) }
}
/** Il protagonista: anima, posa e fisica del gioco. La spinta è quella coi tasti: due colpi a 3 m/s. */
async function io({ posa, vista, dati }) {
  const { sc, S, V, q } = X, { tu, ap } = sc, { Anima } = await import('/src/anima.js'), { Discesa } = await import('/src/fisica.js'), { misura } = await import('/src/comandi.js'), { Battuta } = await import('/src/racchette.js'), { posaIdeale } = await import('/src/sciatore.js')
  X.spegni(); await X.vai(...q.qui(200, [])); await tu.pronto; tu.dettaglio(0); tu.gruppo.visible = true; const a = new Anima(), d = new Discesa({ pendenza: 5 }), spinta = posa.startsWith('spinta'), dt = 1 / 60, colpo = new Battuta(); a.gioco = true; d.mondo = true; d.attrezzo = 'sci'; d.v = spinta ? 3 : posa === 'curva' ? 12 : 0
  const e = posa === 'curva' ? 34 : 0, fine = spinta ? +posa.split('-')[1] : 90, [x, z] = q.qui(200, []), [u, w] = q.qui(204, []), rotta = Math.atan2(u - x, z - w); tu.applica(posaIdeale(0)); let metri = 0
  for (let f = 0; f <= fine; f++) {
    if (spinta) { const su = f === 12 || f === 40; if (colpo.passo(dt, su, su)) d.racchette.accoda(colpo.k); d.spingi(null, dt, 0); metri += f ? 3 * dt : 0 } else d.spigolo = e * Math.min(1, f / 40)
    const m = misura({ x: 0, y: 0 }, d, { t: f * dt, uovo: 0, carica: 0 }), base = { ...posaIdeale(d.spigolo ?? 0), leva: m.leva }; if (spinta) Object.assign(base, { piega: (m.piegaS + m.piegaD) / 2, bustoAvanti: m.bustoAvanti, angolazione: m.angolazione, braccia: m.braccia })
    tu.applica(a.passo(base, d, dt)); const [px, pz] = q.qui(200 + metri, []); tu.colloca(px, pz, ap, rotta)
  }
  tu.gruppo.updateMatrixWorld(true); const [D, fov, alto] = dati, dietro = vista !== '50cm-davanti', mira = tu.gruppo.localToWorld(V().set(0, vista === '50cm-dietro' ? 0.9 : dietro ? 0.86 : 1.15, -0.1)), yaw = Math.atan2(Math.sin(rotta), -Math.cos(rotta))
  const punte = tu.punti.punte?.map((p, i) => { const k = tu.bastoni[i].parent.localToWorld(p.clone()); return +((k.y - ap.altezza(k.x, k.z)) * 1000).toFixed(1) })
  return { punteMm: punte, ...X.scatta(mira, X.attorno(mira, yaw, spinta ? (dietro ? -100 : -60) : dietro ? 142 : 28, D, alto), fov, tu.gruppo.position) }
}
async function volto({ posa, az, luce }) {
  const { sc, V, q } = X, { tu, ap } = sc, { VisoMio } = await import('/src/viso-mio.js'), { posaIdeale } = await import('/src/sciatore.js'); X.spegni(); await X.vai(...q.qui(200, [])); await tu.pronto; tu.dettaglio(0); tu.gruppo.visible = true
  const [x, z] = q.qui(200, []), [u, w] = q.qui(204, []), rotta = Math.atan2(u - x, z - w); tu.applica(posaIdeale(0)); tu.colloca(x, z, ap, rotta); const v = (tu.viso ??= new VisoMio(tu)); if (posa !== 'riposo-coperto') { v.comincia(); v.fai(posa === 'riposo' ? null : posa); for (let k = 0; k < 75; k++) v.passo(1 / 60) } else { v.finisce(); for (let k = 0; k < 120; k++) v.passo(1 / 60) }
  tu.gruppo.updateMatrixWorld(true); ap.cielo.ora(luce, 0); X.luogo = null; const m = tu.gruppo.localToWorld(v.labbra(V())), yaw = Math.atan2(Math.sin(rotta), -Math.cos(rotta)); return { pesi: Array.from(v.v).map((k) => +k.toFixed(3)), ...X.scatta(m, X.attorno(m, yaw, az, 0.5, 0.02), 24, tu.gruppo.position) }
}
/** In pista con tutti: otto sciatori vicini col corpo vero e gli altri leggeri, per i tempi. */
async function folla() {
  const { sc, G, B, giro, q, pista } = X; X.spegni(); await X.vai(...q.qui(200, [])); const [x, z, tx, tz] = q.qui(200, []), yaw = Math.atan2(tx, tz), L = G.lista.slice(0, 24); let vicini = 0
  for (const [k, n] of L.entries()) {
    const C = G.F.corporatura(n.i, n.taglia), s = 204 + k * 2.2, lat = ((k * 37) % 11 - 5) * 0.9, [a, b, ux, uz] = q.qui(s, []); G.vestiForma(n, 'scia'); Object.assign(n, { vivo: true, stato: 'scia', stoffa: C, ombra: true, q, qi: pista, s, v: 9, vc: 9, gesto: null, salto: null, molla: 0, alto: 0, sbilancia: 0, giu: 0, azione: null, tec: null, modi_: null, curva: 0, blend: 0 })
    n.g.visible = true; n.g.scale.setScalar(1); G.t = B.tempo = 100; G.posa(n, a + uz * lat, b - ux * lat, yaw, 0.03); G.muovi(n, k % 2 ? 0.6 : -0.6, 0, 0, 0.3); n.dist_ = 6 + k * 2.2
    if (k < 8) { await B.lavoro; if (!B.pronti.has(n)) await B.cuci(n); const o = B.pronti.get(n); if (!o) continue; await o.rifinisci(); for (let j = 0; j < 300 && !n.corpoVero; j++) { sc.guardia?.finisci?.(6); B.veste(n, C, n.dist_, 0); sc.guardia?.passo?.(6); await giro(6) } for (let j = 0; j < 40 && n.corpoVero; j++) B.veste(n, C, n.dist_, 1 / 60); vicini += !!n.corpoVero }
  }
  const mira = sc.c.position.clone().set(x + tx * 16, 0, z + tz * 16); mira.y = sc.ap.altezza(mira.x, mira.z) + 0.8; const occhio = mira.clone().set(x - tx * 2, 0, z - tz * 2); occhio.y = sc.ap.altezza(occhio.x, occhio.z) + 1.9
  return { persone: L.length, vicini, ...X.scatta(mira, occhio, 62, mira), tempi: X.tempi() }
}
/** Al rifugio, col gioco vero che gira finché la terrazza è pronta; poi si ferma e si guarda chi serve e chi siede in lana. */
async function rifugio() {
  const { scena: sc, S } = __s, posto = S.R.extra.festa.posti.find((p) => p.nome === 'Saxnerhütte'), pilota = S.pilota; window.POSTO = posto; S.durata = 1e9; sc.ap.cielo.auto = false; sc.ap.cielo.meteo('sereno', 0); sc.ap.cielo.ora(12, 0)
  S.giro.vai(posto.x + 9, posto.z - 9, Math.PI * 1.25); S.pilota = (d, t) => { d.v = 0; return { ...pilota(d, t), gambe: 0, busto: 0, angolazione: 0 } }; S.giro.riposo = 1e9; sc.salta = true; sc.ap.prepara(S.d.x, S.d.z)
}
async function ospite({ tipi, indice, vista, dati }) {
  const { sc, S, V, giro } = X, g = POSTO.scena.gruppo, P = g.capo, tutti = g.gente.filter((p) => tipi.includes(p.spec?.tipo ?? p.d.tipo) && !p.rif.bambino).sort((a, b) => a.seme - b.seme), p = tutti[indice]; X.spegni(); if (!p) throw Error('non c’è: ' + tipi + ' fra ' + [...new Set(g.gente.map((o) => o.spec?.tipo ?? o.d.tipo))])
  const eroe = { x: sc.tu.gruppo.position.x, y: sc.tu.gruppo.position.y, z: sc.tu.gruppo.position.z }, [d, fov, alto] = dati, dietro = vista !== '50cm-davanti', nel = (y) => P.nelMondo(g, { x: p.corpo.x, y: p.corpo.y + y, z: p.corpo.z }).clone()
  const inquadra = () => { const m = nel(vista.startsWith('50cm') ? (p.corpo.siede ? 0.85 : 1.15) : p.corpo.siede ? 0.8 : 0.95), yaw = p.corpo.giro + g.angolo; return [m, X.attorno(m, yaw, dietro ? 140 : 32, d, alto + 0.1)] }
  if (p.d.via) p.s = 1.2; for (let k = 0; k < 900 && !(p.liv === (d > 6 ? p.liv : 0) && p.mix >= 1 && k > 60); k++) { const [m, o] = inquadra(); sc.c.position.copy(o); sc.c.lookAt(m); sc.c.updateMatrixWorld(true); if (p.d.via) p.s = 1.2; P.passo(1 / 60, sc.c, eroe); await giro(2) }
  P.t = 100; p.corpo.posa && (p.m.f = 0); for (let k = 0; k < 90; k++) { if (p.d.via) p.s = 1.2 + k / 90 * 0.6; P.passo(1 / 60, sc.c, eroe) } const [m, o] = inquadra()
  return { livello: 'persona ' + p.liv, tipo: p.spec?.tipo ?? p.d.tipo, seme: p.seme, ...X.scatta(m, o, fov, V().copy(m)) }
}

const pose = (soggetto, f, dati, poseV, viste = Object.keys(VISTE)) => poseV.flatMap((posa) => viste.map((vista) => ({ soggetto, nome: `${soggetto}-${posa}_${vista}`, f, a: { ...dati, posa, vista, dati: VISTE[vista] } })))
const leggere = (soggetto, id, l) => l.map((posa) => ({ soggetto, nome: `${soggetto}-${posa}_leggera`, f: sciatore, a: { id, posa, vista: 'leggera', leggera: true } }))
const pistaV = [
  ...pose('sciatore', sciatore, { id: 0 }, ['fermo', 'destra']), ...leggere('sciatore', 0, ['fermo', 'destra']),
  ...pose('sciatrice', sciatore, { id: 43 }, ['fermo', 'destra', 'sinistra']), ...leggere('sciatrice', 43, ['fermo', 'destra', 'sinistra']),
  ...pose('snowboarder', sciatore, { id: 3 }, ['fermo', 'destra']), ...leggere('snowboarder', 3, ['fermo', 'destra']),
  ...pose('divisa', divisa, {}, ['fermo', 'destra', 'radio']),
  ...pose('protagonista', io, {}, ['fermo', 'curva', 'spinta-23', 'spinta-45', 'spinta-66', 'spinta-87']),
  ...['riposo-coperto', 'riposo', 'sorride', 'apre', 'beve'].flatMap((posa) => [[0, 12], [50, 12], [80, 16]].map(([az, luce]) => ({ soggetto: 'volto', nome: `volto-${posa}_${az}gradi-ore${luce}`, f: volto, a: { posa, az, luce } }))),
  { soggetto: 'folla', nome: 'folla-in-pista', f: folla, a: {} }
]
const rifugioV = [['cameriera', ['cameriera', 'cameriere'], 0], ['cameriere', ['cameriera', 'cameriere'], 1], ['ospite-lana', ['nonna', 'nonno', 'montanaro', 'tirolese'], 0]].flatMap(([s, tipi, indice]) => Object.keys(VISTE).map((vista) => ({ soggetto: s, nome: `${s}_${vista}`, f: ospite, a: { tipi, indice, vista, dati: VISTE[vista] } })))

const giraTutti = async (lista, avvia) => {
  lista = lista.filter((q) => !scelti.length || scelti.includes(q.soggetto)); if (!lista.length) return; let p = await avvia(), daAvvio = 0
  for (const q of lista) for (let volta = 1; volta < 4; volta++) try {
    if (daAvvio++ > 34) { p = await avvia(); daAvvio = 1 } fase = q.nome; const { foto: f, ...m } = await p.evaluate(q.f, q.a); writeFileSync(join(DOVE, q.nome + '.jpg'), Buffer.from(f, 'base64')); misure[q.nome] = m; delete mancano[q.nome]; (foto[q.soggetto] ??= []).push(q.nome); console.log(q.nome, m.livello ?? '', m.triangoli, m.chiamate, m.punteMm ?? '', m.gl ? 'GL ' + m.gl : '', m.tempi ? JSON.stringify(m.tempi) : ''); break
  } catch (e) { mancano[q.nome] = e.message.split('\n')[0].slice(0, 300); console.log('manca', q.nome, 'tentativo', volta, mancano[q.nome]); if (!/foto nera|closed|detached|crash|Target|contesto/i.test(mancano[q.nome])) break; p = await avvia(); daAvvio = 0 }
}
try {
  await giraTutti(pistaV, async () => { fase = 'avvio'; const p = await apri(); await p.evaluate(prepara); return p })
  await giraTutti(rifugioV, async () => { fase = 'avvio rifugio'; const p = await apri(); await p.evaluate(rifugio); await p.waitForFunction("window.POSTO.scena?.gruppo?.pronto && __s.scena.modo === 'libero'", { polling: 250 }); await new Promise((r) => setTimeout(r, 6000)); await p.evaluate(prepara); return p })
  // un foglio per soggetto
  const f = await b.newPage(); for (const [s, nomi] of Object.entries(foto)) {
    await f.setViewport({ width: 2000, height: 600 }); await f.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#10151d}p{margin:2px 6px;font:600 15px sans-serif;color:#fff}img{width:100%;display:block}</style>${nomi.map((n) => `<div><p>${n}</p><img src="data:image/jpeg;base64,${readFileSync(join(DOVE, n + '.jpg')).toString('base64')}"></div>`).join('')}`); await f.screenshot({ path: join(DOVE, `foglio-${s}.jpg`), type: 'jpeg', quality: 82, fullPage: true })
  }
} finally { writeFileSync(join(DOVE, 'misure.json'), JSON.stringify({ versione, mancano, errori, scheda: [scheda.length, ...new Set(scheda)].slice(0, 60), misure }, null, 1)); await b?.close() }
console.log(Object.keys(misure).length, 'foto,', Object.keys(mancano).length, 'mancano', mancano, errori.length, 'errori', errori.slice(0, 5), scheda.length, 'avvisi grafici', [...new Set(scheda)].slice(0, 5))
if (!Object.keys(misure).length || (versione === 'dopo' && errori.length)) process.exit(1)
