// Una palla di neve addosso a chi scia e a te, in strisce di fotogrammi vicini: solo la persona, la neve e la palla, niente gioco intero.
//   PORTA=5410 USCITE=cartella node prove/spigolo-palle-neve.mjs prima|dopo      Facoltativi: CASI=fermo,veloce  CHROME=…  ANGOLO=metal
// «prima» gira sulla versione di main da cui parte il ramo: palle, posti e camera sono gli stessi.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const prima = process.argv[2] === 'prima', dove = process.env.USCITE ?? 'prove/uscite/palle-neve', casi = process.env.CASI ?? 'fermo,viso,piano,veloce,rialzo,curva,aria,vendetta,tufermo,tupiano,tuveloce,tucurva,tuaria'; mkdirSync(dove, { recursive: true })
let male = 0; const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--no-sandbox', '--enable-unsafe-swiftshader'] })
try {
  const p = await b.newPage(), errori = [];  p.on('pageerror', (e) => errori.push(e.stack.slice(0, 500))); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE|corpi in pista/i.test(m.text())) errori.push(m.text().slice(0, 400)) })
  await p.evaluateOnNewDocument(() => { let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; window.semina = (k) => { s = k } })
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/marche.html?atlante`); await p.waitForFunction('window.pronto', { timeout: 60000 })
  await p.evaluate(async (prima) => {
    const T = window.THREE, base = document.createElement('base'); base.href = location.origin + '/'; document.head.prepend(base); const imp = (f) => import('/src/' + f + '.js')
    ;(await imp('qualita')).metti('ultra'); const K = await imp('persone-corpo'); K.misure((await imp('persone')).QUALITA.ultra); await Promise.all([K.caricaTrame(), K.carica()])
    const { luceStudio, SOLE } = await import('/prove/luce-studio.js'), { AltriSciatori } = await imp('gente-pista'), { Panico } = await imp('panico'), { Cubi } = await imp('cubi'), { Spruzzi } = await imp('spruzzi'), { Zolle } = await imp('zolle'), { Sciatore, posaIdeale } = await imp('sciatore'), { posaCaduta, aTerra } = await imp('caduta'), F_ = await imp('figure-azione')
    const W = 400, H = 400, r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true
    const scena = new T.Scene(), { sole } = luceStudio({ scena, r }); scena.background = new T.Color(0x9db6d0); Object.assign(sole.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 40 }); sole.shadow.camera.updateProjectionMatrix(); sole.shadow.normalBias = 0.004
    const PEND = 0.2, altezza = (x, z) => PEND * z, tela = document.createElement('canvas'); tela.width = tela.height = 256; { const g = tela.getContext('2d'); g.fillStyle = '#e8f0fa'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${150 + 60 * Math.random() | 0},180,215,.22)`; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 1 + 9 * Math.random()) } }
    const tex = new T.CanvasTexture(tela); tex.colorSpace = T.SRGBColorSpace; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(90, 90); const suolo = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshStandardMaterial({ map: tex, roughness: 0.85 })); suolo.rotation.x = -Math.PI / 2 - Math.atan(PEND); suolo.receiveShadow = true; scena.add(suolo)
    const A = new AltriSciatori({ scena, altezza, percorsi: [{ p: (s) => [0, 150 - s], lunga: 300, w: 30, c: 0, nome: 'studio', punti: [[0, 150], [0, -150]], larghi: [30, 30] }], quanti: 7 }); for (let i = 0; i < 9000 && !A.pronti; i++) await new Promise((k) => setTimeout(k, 10)); A.corpi.qualita('ultra')
    const sp = new Spruzzi(scena, SOLE), fx = { sp, zolle: new Zolle(scena, altezza, 300, { sp }) }, mondo = { scena, altezza, normale: (x, z, v = new T.Vector3()) => v.set(0, 1, -PEND).normalize(), fx, piste: null }, niente = () => {}, suoni = new Proxy({}, { get: () => niente }), veri = new Proxy({}, { get: () => niente })
    const n = A.lista.find((q) => q.i === 6) ?? A.lista[0], { forme } = { forme: new Map() }, P = new Panico({ azione: { veri, carabinieri: { caccia: { stelle: 0 } } }, gente: A, mondo, sangue: { pulisci: niente, acceso: false }, suoni }); P.prepara = niente
    await F_.preparaFigure([[n.maglie[0].geometry.userData.corpo ?? n.taglia ?? A.F.corpoPista(n.i), F_.corpoDi(n.maglie[0].geometry.userData.corpo ?? n.taglia ?? A.F.corpoPista(n.i))]], 'spavento', P.forme); await A.F.fermati(); n.stoffa = A.F.corporatura(n.i, n.taglia); await A.corpi.cuci(n)
    const tu = new Sciatore('tu'); await tu.pronto; tu.dettaglio?.(0); scena.add(tu.gruppo); const cam = new T.PerspectiveCamera(32, 1, 0.05, 300)
    window.fai = async (caso) => {
      semina(4242); for (const o of A.lista) { if (o !== n) { o.vivo = false; o.g.visible = false } } const io = caso.startsWith('tu'), nome = caso.replace(/^tu/, ''), v = { fermo: 0, viso: 0, vendetta: 0, piano: 3.2, veloce: 13, rialzo: 13, curva: 12, aria: 12 }[nome], dt = 1 / 60, m = {}, G = { splat: niente, soffio: niente, scivola: niente, lancio: niente, cubo: niente }
      const d = { x: io ? 0 : nome === 'vendetta' ? 2 : 40, z: nome === 'vendetta' ? -9 : 0, y: 0, v: io ? v : 0, rotta: 0, spigolo: 0, eventi: [], cade: true, attrezzo: 'sci', mondo, immune: 0 }; d.y = altezza(d.x, d.z)
      const cubi = new Cubi({ scena, altezza, posti: [], polvere: { lancia: niente }, gente: () => (io ? [] : [n]), sorprese: null, urto: () => false, mondo }); if (cubi.corpo) { cubi.corpo.panicoProva = P; cubi.corpo.tuProva = tu }
      const S = { d, gente: A, m: { leva: true } }; tu.gruppo.visible = io; n.g.visible = !io; n.vivo = !io
      let t = 0; const vai = () => {
        t += dt; if (!io) { A.passo(dt, d); for (const o of A.lista) if (o !== n) { o.vivo = false; o.g.visible = false } if (!n.azione && !n.giu && v) { n.vc = v; if (nome === 'aria') { n.alto = 0.7; n.g.position.y = altezza(n.x, n.z) + 0.7 } } P.passo(S, dt, 1) }
        if (io) { if (d.caduta) aTerra(d, dt); d.x += Math.sin(d.rotta) * d.v * dt; d.z -= Math.cos(d.rotta) * d.v * dt; if (nome === 'curva' && !d.caduta) d.spigolo = 38; const su = altezza(d.x, d.z); if (nome === 'aria' && !d.caduta) { d.aria = 0.4; d.y = su + 0.8 } else { d.y = Math.max(su, (d.y ?? su) - (d.y > su + 0.01 ? 5 * dt : 0)); if (d.y <= su + 0.01) d.aria = 0 } d.torce = (d.torce ?? 0) * Math.exp(-dt * 5) }
        cubi.passo(dt, S, { corpo: null }, G); fx.sp.aggiorna(dt, cam.position); fx.zolle.aggiorna(dt, 0.3)
        if (io) { const q = { ...posaIdeale(d.spigolo), rotta: 0, spigolo: d.spigolo, tempo: t, vento: 0 }; d.posaCubi?.(q); tu.applica(posaCaduta(q, d.caduta)); tu.gruppo.rotation.order = 'XYZ'; tu.colloca(d.x, d.z, mondo, d.rotta, d.y); if (nome === 'aria' && !d.caduta) tu.gruppo.position.y = d.y }
        else if (!n.corpoVero) A.corpi.veste(n, n.stoffa, 3, dt)
      }
      if (!io) { n.azione = null; n.giu = 0; n.addosso = null; A.semina(n, d, 0, false, { q: 0, s: 150, lat: 0, vc: v, stretto: true }); n.vivo = true; n.g.visible = true; n.vc = n.v = v; if (!v) { A.postoQui(n); A.fermati(n, n.x, n.z, Math.PI, 'chiacchiera') } d.x = nome === 'vendetta' ? 1.5 : 6; d.z = n.z - (nome === 'vendetta' ? 9 : 0) }
      const segui = () => { if (!io && nome !== 'vendetta') { d.x = n.x + 5; d.z = n.z + 2; d.y = altezza(d.x, d.z) } }; for (let i = 0; i < 70; i++) { segui(); vai() }
      if (!io && !(n.corpoVero?.mix > 0.9)) throw Error('corpo non pronto ' + n.corpoVero?.mix)
      // la palla: alle spalle, di fianco in curva, in faccia
      const chi = () => (io ? d : n), dir = nome === 'viso' || nome === 'vendetta' || caso === 'tufermo' ? [0.12, 1] : nome === 'curva' ? [1, -0.1] : [0.1, -1], c = chi(), w = [0, -v], y0 = c.y + (nome === 'viso' ? 1.62 : nome === 'aria' ? 1.8 : 1.35), bx = -dir[0] * 7, bz = -dir[1] * 7, tt = 7 / 17
      const palla = { x: c.x + bx, y: y0 + PEND * bz, z: c.z + bz, vx: dir[0] * 17, vy: 3.6 * tt - PEND * bz / tt - PEND * v, vz: dir[1] * 17 + w[1], r: 0.09, t: 0, a: 0 }; if (io) palla.da = { vivo: false }; else { palla.b = { o: n }; palla.q = nome === 'viso' ? 0.1 : 0.6 } cubi.palle.push(palla)
      const TEMPI = nome === 'rialzo' ? [60, 100, 130, 150, 165, 180, 190, 200, 210, 220, 235, 250, 270, 300, 340] : nome === 'vendetta' ? [0, 45, 56, 66, 80, 95, 115, 140, 155, 165, 170, 174, 179, 190, 215] : [-2, 0, 2, 4, 7, 11, 16, 22, 30, 40, 52, 66, 84, 110, 150], foto = [], occhio = new T.Vector3(), guarda = new T.Vector3(), info = { salto: 0 }
      let f = -999, col = 5, ult = null, esito = ''; const tela = document.createElement('canvas'), g = tela.getContext('2d'); tela.width = col * W; tela.height = Math.ceil(TEMPI.length / col) * H; let prec = null
      for (let k = 0; k < 700 && f <= TEMPI.at(-1); k++) {
        prec = [chi().x, chi().y, chi().z]; if (f === -999 && !cubi.palle.length) f = 0
        if (f === -999 && io && prima && Math.hypot(palla.x - d.x, palla.z - d.z) < 0.62) { cubi.sbuffo(palla.x, palla.y, palla.z, 1.4); cubi.palle.length = 0; f = 0 }
        const q = chi(), l = nome === 'vendetta' ? 4.6 : 4.3, a = nome === 'vendetta' ? 0.9 : nome === 'viso' ? 0.6 : caso === 'tufermo' ? 0.7 : 1.15; guarda.set(q.x, q.y + 0.85, q.z); cam.position.set(q.x + Math.sin(Math.PI - a) * l, q.y + 1.5, q.z + Math.cos(Math.PI - a) * l); cam.lookAt(guarda); sole.position.set(q.x - 5.6, q.y + 8, q.z + 1); sole.target.position.copy(guarda); sole.target.updateMatrixWorld()
        const vicino = f === -999 && Math.hypot(palla.x - q.x, palla.z - q.z) < 1.3 && !ult; if (vicino || TEMPI.includes(f)) { if (vicino) ult = 1; const i = vicino ? 0 : TEMPI.indexOf(f) + (TEMPI[0] < 0 ? 0 : 0); r.render(scena, cam); const x = i % col * W, y = (i / col | 0) * H; g.drawImage(r.domElement, x, y); g.fillStyle = '#132c40c0'; g.fillRect(x, y, 96, 26); g.fillStyle = '#fff'; g.font = '600 17px sans-serif'; g.fillText(vicino ? 'in arrivo' : `+${Math.round(f * 1000 / 60)} ms`, x + 8, y + 19) }
        if (f === 0) esito = JSON.stringify(cubi.corpo ? (io ? { ...cubi.corpo.esito?.E, giu: cubi.corpo.esito?.giu } : { azione: n.azione?.fa, forza: n.addosso?.C.forza, esito: n.addosso?.C.esito }) : { azione: n.azione?.fa, giu: n.giu })
        if (nome === 'vendetta' && f === 30 && cubi.corpo) { cubi.corpo.dopo.length = 0; n.addosso.tiro = { t: 0, ferma: true } }
        if (f !== -999) f++; segui(); vai(); const s = Math.hypot(chi().x - prec[0], chi().z - prec[2]); info.salto = Math.max(info.salto, s)
      }
      for (const b of cubi.palle) b.t = 9; cubi.corpo?.via(); cubi.tiri.visible = false; g.fillStyle = '#132c40'; return { jpg: tela.toDataURL('image/jpeg', 0.9).split(',')[1], esito, salto: info.salto, f, reazione: n.addosso?.tiro ? 'tira' : n.azione?.fa }
    }
  }, prima)
  for (const c of casi.split(',')) { const e = await p.evaluate((c) => window.fai(c), c).catch((e) => ({ errore: e.message.slice(0, 600) })); if (e.jpg) writeFileSync(`${dove}/${prima ? 'prima' : 'dopo'}-${c}.jpg`, Buffer.from(e.jpg, 'base64')); delete e.jpg; if (e.errore && !prima) male++; console.log(c, JSON.stringify(e)) }
  if (errori.length) { console.log('ERRORI', [...new Set(errori)].slice(0, 5).join('\n')); if (!prima) male++ }
} finally { await b.close() }
// Sui Mac (GITHUB_ACTIONS) seguono la partita vera e, sul ramo, i giochi in pista
if (process.env.GITHUB_ACTIONS) for (const [f, ...a] of [['spigolo-palle-partita', process.argv[2]], ...(prima ? [] : [['giochi']])]) if (spawnSync(process.execPath, [`prove/${f}.mjs`, ...a], { stdio: 'inherit', timeout: 15 * 60e3 }).status && !prima) male++
process.exit(male ? 1 : 0)
