// La gente in pista da vicino, senza aprire tutto il gioco: un pendio liscio, luce di mattina, i corpi veri. Dieci volte più svelto di gente-diversa.mjs (server acceso; PORTA, CHROME, ANGOLO).
// node prove/gente-studio.mjs uscita.jpg fermi foto,cartina,telefono,spuntino…   quello che fanno i fermi, uno accanto all'altro · T=2,5 secondi a cui si scatta
// RIPIEGO=1: lo stesso istante col materiale vero, con quello svelto dell'inizio e di nuovo col vero
// FERITI=1, con RIPIEGO=1: gli stessi colpi su tutti; programma intero, svelto, e quello vero senza ferite
// VICINO=1.6: ognuno dei primi quattro da quei metri, uno per colonna
// node prove/gente-studio.mjs uscita.jpg scia                                    otto che scendono insieme · OGNI=0.4 QUANTE=6 PENDIO=0.24
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const E = process.env, [fuori = 'studio.jpg', che = 'fermi', cose = 'foto,cartina,telefono,spuntino,scalda,studia,stira,guarda'] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); let n = 0; p.on('pageerror', (e) => { if (n++ < 6) console.log('ERR', e.stack?.split('\n').slice(0, 4).join(' | ')) }); p.on('console', (m) => /^>/.test(m.text()) && console.log(m.text()))
  await p.setRequestInterception(true); p.on('request', (r) => (new URL(r.url()).pathname === '/vuota' ? r.respond({ contentType: 'text/html', body: '<!doctype html><body>' }) : r.continue())); await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/vuota`)
  const u = await p.evaluate(async ({ ripiego, feriti, vicino, che, cose, T, ogni, quante, pendio, W, H, da, fov }) => {
    let s0 = 11; Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
    const X = await import('/@id/three'), { AltriSciatori } = await import('/src/gente-pista.js'), { percorso } = await import('/src/gare-aperte.js'), { momento } = await import('/src/tecnica.js'), R = new X.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    const s = new X.Scene(); s.background = new X.Color(0x9fc4ea); s.environment = new X.PMREMGenerator(R).fromScene(Object.assign(new X.Scene(), { background: new X.Color(0xb9cfe8) })).texture; s.environmentIntensity = 0.55; R.shadowMap.enabled = true; R.toneMapping = X.ACESFilmicToneMapping
    const l = new X.DirectionalLight(0xfff0dc, 3); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 60 }); l.shadow.normalBias = 0.02; s.add(l, l.target)
    const altezza = (x, z) => -pendio * z, G = new X.PlaneGeometry(400, 1400, 1, 1).rotateX(-Math.PI / 2 + Math.atan(pendio)); const neve = new X.Mesh(G, new X.MeshStandardMaterial({ color: 0xe9eff8, roughness: 0.95 })); neve.position.set(0, altezza(0, 500), 500); neve.receiveShadow = true; s.add(neve)
    const Q = Object.assign(percorso([[0, 0], [0, 450], [0, 1000]], 48), { c: 'rossa', nome: 'studio', punti: [[0, 0], [0, 450], [0, 1000]], larghi: [48, 48, 48] }), A = new AltriSciatori({ scena: s, altezza, percorsi: [Q], quanti: 40, soste: { vicina: () => ({ margine: 1.4 }), libero: () => true, evita: [] } })
    while (!A.fermiPronti) await new Promise((r) => setTimeout(r, 50)); A.corpi.qualita({ quanti: 9, tieni: 12, entra: 90, fine: 9, caschi: [0, 1], ms: 60 }); for (const o of ['quanta', 'scuole', 'compagnie']) if (A[o]) A[o].passo = () => {}; A.semina = () => false; A.manca = () => false; for (const n of A.lista) { A.spegni(n); n.classe = null }
    const L = A.lista.filter((n) => n.ruolo === 'scia' && !n.bimbo), sci = L.filter((n) => !n.tavola), tav = L.filter((n) => n.tavola), otto = che === 'scia' ? [sci[0], sci[1], tav[0], sci[2], sci[3], tav[1] ?? sci[6], sci[4], sci[5]] : [...sci.slice(0, 7), tav[0]], F = cose.split(','), LIV = [0, 1, 1, 2, 1, 1, 2, 2]
    otto.forEach((n, k) => { A.parte(n, 0, 120, LIV[k]); const l = (k - 3.5) * (che === 'scia' ? 4.6 : 1.75); Object.assign(n, { blend: 0, vs: 0, as: 0, linea: l, scarto: l, decide: 1e9, x: l, z: 120, vc: n.v }); if (che !== 'scia') { A.fermati(n, -l, 120, 0, F[k % F.length]); n.quanto = 1e9; n.verso = null } })
    const d = { x: 0, z: 130, y: altezza(0, 130), rotta: Math.PI, v: 0, a: true, aria: 0 }, dt = 1 / 60, cam = new X.PerspectiveCamera(fov, W / H, 0.1, 900), scatti = [], tempi = che === 'scia' ? [...Array(quante)].map((_, k) => da + k * ogni) : T
    const zeta = () => otto.reduce((a, n) => a + n.z, 0) / 8; R.setSize(W, H * tempi.length); R.setScissorTest(true); const passo = () => { if (che === 'scia') { const m = zeta(); for (const n of otto) { n.di = n.v = Math.max(3.6, n.v0_ ??= n.v) * 1; n.v = Math.max(3.4, Math.min(12, n.v0_ + (m - n.z) * 0.3)); n.di = n.v; n.turno = 0; n.davanti = null } d.z = m + 12 } d.y = altezza(0, d.z); A.passo(dt, d) }
    for (let k = 0; k < 400 && (k < 30 || otto.some((n) => !n.corpoVero || n.corpoVero.mix < 1)); k++) { passo(); await new Promise((r) => setTimeout(r, 12)) }
    if (feriti) for (const [k, n] of otto.entries()) { const C = n.corpoVero.carne, da = new X.Vector3(), verso = new X.Vector3(0, 0, -1), F = C.ferite; let i = 0
      for (const [dx, y, r, cola, tipo] of [[0.05, 1.25, .1, .3, 0], [-0.08, 0.72, .085, .34, 0], [0, 1.62, .05, .1, 0], [0.1, 1.05, .07, .1, 2]]) { const T = C.tocca(da.set(n.x + dx, altezza(0, n.z) + y, n.z + 3), verso); if (!T) continue; F.posti[i].set(T.entra.p.x, T.entra.p.y, T.entra.p.z, r); F.tempi[i++].set(1, k * 5 + i, cola, tipo) }
      C.scrivi(); console.log('> ferite ' + k + ': ' + i) }
    let t = 0; for (const [k, q] of tempi.entries()) {
      if (ripiego && k) (await import('/src/persone-corpo.js')).passaA(k > 1 ? (feriti ? {} : { CON_FERITE: '' }) : { RIPIEGO: '' }) // stesso istante: vero, ripiego, vero
      if (feriti && k) { for (const n of otto) n.corpoVero.carne.scrivi(); (await import('/src/feriti-svelti.js')).passaFeriti() } // nel vero i feriti restano sullo svelto, come nel gioco
      while (t < q) { passo(); t += dt } const z = zeta(), y = altezza(0, z); l.target.position.set(0, y, z); l.position.set(-14, y + 17, z + 16); l.target.updateMatrixWorld()
      if (che === 'scia') { cam.position.set(0, altezza(0, z + 20) + 3.4, z + 20); cam.lookAt(0, y + 0.7, z) } else { cam.position.set(0, altezza(0, z + 9.2) + 2.6, z + 9.2); cam.lookAt(0, y + 0.95, z) }
      const Y = H * (tempi.length - 1 - k); R.setViewport(0, Y, W, H); R.setScissor(0, Y, W, H); if (vicino) for (let j = 0; j < 4; j++) { const n = otto[j + 2], w = W / 4, a = altezza(0, n.z); cam.fov = 40; cam.aspect = w / H; cam.updateProjectionMatrix(); cam.position.set(n.x + .25, a + 1.5, n.z + vicino); cam.lookAt(n.x, a + 1.38, n.z); R.setViewport(j * w, Y, w, H); R.setScissor(j * w, Y, w, H); R.render(s, cam) } else R.render(s, cam); console.log('> ' + q.toFixed(1) + ' s  ' + otto.map((n) => (che === 'scia' ? `${n.tipo}/${n.estro?.nome} ${n.vc.toFixed(0)}` : `${n.fai}:${n.pose?.nome}`)).join(' · '))
    }
    return R.domElement.toDataURL('image/jpeg', 0.92)
  }, { ripiego: !!E.RIPIEGO, feriti: !!E.FERITI, vicino: +(E.VICINO ?? 0), che, cose, T: E.RIPIEGO ? [2, 2, 2] : (E.T ?? '2,6').split(',').map(Number), ogni: +(E.OGNI ?? 0.4), quante: +(E.QUANTE ?? 6), pendio: +(E.PENDIO ?? (che === 'scia' ? 0.26 : 0.1)), W: +(E.W ?? 1800), H: +(E.H ?? 520), da: +(E.DA ?? 4), fov: +(E.FOV ?? (che === 'scia' ? 26 : 18)) })
  writeFileSync(fuori, Buffer.from(u.split(',')[1], 'base64'))
} finally { await b.close() }
