// Filmini brevi della gente viva, stessa inquadratura per ogni versione: la pista con sei sciatori diversi e le loro tracce, la festa, il rifugio.
// PORTA=5420 CHROME=… node prove/gente-viva-film.mjs cartella [pista scia stubn saxner kalcher] · SEC=30 FPS=6 L=960 A=540 LIVELLO=ultra · serve il server di Vite acceso e ffmpeg
// → prove/uscite/<cartella>/<scena>.mp4 e <scena>-striscia.jpg (dodici istanti)
import puppeteer from 'puppeteer-core'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const e = process.env, [cartella = 'gente-viva', ...voglio] = process.argv.slice(2), dir = `prove/uscite/${cartella}`, SEC = +(e.SEC ?? 30), FPS = +(e.FPS ?? 6)
for (const scena of voglio.length ? voglio : ['pista', 'scia', 'stubn', 'saxner', 'kalcher']) {
  const b = await puppeteer.launch({ executablePath: e.CHROME ?? '/opt/pw-browsers/chromium', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--use-angle=' + (e.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  try {
    const t0 = Date.now(), p = await b.newPage(); await p.setViewport({ width: +(e.L ?? 960), height: +(e.A ?? 540) }); p.on('pageerror', (m) => console.log('ERRORE', m.stack?.slice(0, 500))); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS|TypeError|\[sciatori\]/i.test(m.text())) console.log('ERRORE', m.text().slice(0, 300)) })
    await p.evaluateOnNewDocument(() => { let s = 127; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647 })
    await p.goto(`http://127.0.0.1:${e.PORTA ?? 5420}/prove/marche.html?atlante`); await p.waitForFunction('window.pronto', { timeout: 180000 })
    await p.evaluate(async (scena, livello) => {
      const base = document.createElement('base'); base.href = location.origin + '/'; document.head.prepend(base); document.body.replaceChildren()
      const { metti } = await import('/src/qualita.js'); metti(livello); const T = window.THREE
      const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; document.body.append(r.domElement)
      const s = new T.Scene(), sole = new T.DirectionalLight(0xffefd9, 3.2), pista = scena === 'pista' || scena === 'scia'; sole.castShadow = true; sole.shadow.mapSize.set(2048, 2048); sole.shadow.normalBias = pista ? .02 : .0018; s.add(sole, sole.target, new T.HemisphereLight(0xe4f0ff, 0xdbe6ff, 1.1)); s.background = new T.Color(0x9ebcdf)
      const ombra = (x, y, z, L) => { Object.assign(sole.shadow.camera, { left: -L, right: L, top: L, bottom: -L, near: .1, far: 160 }); sole.shadow.camera.updateProjectionMatrix(); sole.target.position.set(x, y, z); sole.position.set(x - 28, y + 36, z + 18) }
      const cam = new T.PerspectiveCamera(42, innerWidth / innerHeight, .05, 700), dt = 1 / 60, neve = (g) => { const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xe6edf7, roughness: .9 })); m.receiveShadow = true; s.add(m); return m }
      if (pista) { r.toneMappingExposure = .72
        s.fog = new T.Fog(0x9ebcdf, 90, 420)
        // una pista larga trentaquattro metri che serpeggia: dolce, ripida, un pianetto, ancora media
        const pend = (z) => .16 + .10 * Math.sin(z / 47) + (z > 150 && z < 185 ? -.12 : 0), Q = [0]; for (let z = 0; z < 620; z++) Q.push(Q[z] - pend(z)); const quota = (z) => { const q = Math.min(618, Math.max(0, z)), i = Math.floor(q), f = q - i; return Q[i] * (1 - f) + Q[i + 1] * f }
        const altezza = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = x - i, c = z - j, h = (I, J) => quota(J) + .05 * Math.sin(I * .35) * Math.sin(J * .23) + Math.max(0, Math.abs(I) - 20) * .06, k = [h(i, j), h(i + 1, j), h(i, j + 1), h(i + 1, j + 1)]; return a + c < 1 ? k[0] * (1 - a - c) + k[1] * a + k[2] * c : k[3] * (a + c - 1) + k[2] * (1 - a) + k[1] * (1 - c) } // i triangoli veri della neve
        { const g = new T.PlaneGeometry(90, 600, 90, 600).rotateX(-Math.PI / 2).translate(0, 0, 300), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, altezza(Math.round(a.getX(i)), Math.round(a.getZ(i)))); g.computeVertexNormals(); neve(g) }
        const { AltriSciatori } = await import('/src/gente-pista.js'), K = await import('/src/persone-corpo.js'), { QUALITA } = await import('/src/persone.js'), { Scie } = await import('/src/scie.js'), { Spruzzi } = await import('/src/spruzzi.js'); K.misure(QUALITA.ultra); await Promise.all([K.caricaTrame(), K.carica()])
        const SOLE = new T.Vector3(-28, 36, 18).normalize(), mondo = { scena: s, altezza }; mondo.spruzzi = new Spruzzi(s, SOLE); mondo.scie = new Scie(s, mondo, SOLE)
        const A = new AltriSciatori({ scena: s, altezza, percorsi: [{ p: (q) => [5 * Math.sin(q / 60), q], lunga: 560, w: 34, nome: 'studio' }], quanti: 12, scie: () => mondo.scie }); for (let i = 0; i < 12000 && !A.pronti; i++) await new Promise((k) => setTimeout(k, 10)); A.corpi.qualita?.(livello); for (const k of ['quanta', 'scuole', 'soccorsi', 'pattuglia', 'diverbi']) if (A[k]?.passo) A[k].passo = () => {}; for (const n of A.lista) A.spegni(n)
        // sei diversi: principiante, medio, medio con la tavola, esperto, esperto veloce, principiante con la tavola
        const { CARATTERI } = await import('/src/cervello.js').catch(() => ({})), L = A.lista.filter((n) => !n.bimbo), sc = L.filter((n) => !n.tavola), ta = L.filter((n) => n.tavola), scelti = [[sc[0], 0, 34, -7, 3.2], [sc[1], 1, 22, 5, 6.2], [ta[0] ?? sc[4], 1, 14, -2, 5.8], [sc[2], 2, 0, 8, 10], [sc[3], 2, 8, -9, 11], [ta[1] ?? sc[5], 0, 44, 8, 3]].filter(([n]) => n); void CARATTERI
        window.SEI = scelti.map(([n, liv, z, l, v]) => { n.liv = liv; A.parte(n, 0, z + 2, liv); Object.assign(n, { v, di: v, scarto: l, linea: l, decide: 1e9, regge: 1e9, inciampa: 1e9, blend: 0 }); const o = A.dove(n, n.s); n.x = o[0]; n.z = o[1]; n.yaw = Math.atan2(o[2], o[3]); n.vc = v * .7; return n })
        const z0 = 62, d = { x: 13, z: z0 + 34, y: 0, rotta: 0, v: 0, a: false, caduta: false }; d.y = altezza(d.x, d.z); const vicina = scena === 'scia', m = SEI[1]
        window.quadro = (n) => { for (let i = 0; i < n; i++) { if (vicina) { d.x = m.x + 3; d.z = m.z + 7; d.y = altezza(d.x, d.z) } A.passo(dt, d); mondo.spruzzi.aggiorna(dt, cam.position) }
          if (vicina) { const x = m.x * .6, z = m.z + 8.5; cam.position.set(x + 4, altezza(x + 4, z) + 2.6, z); cam.fov = 44; cam.lookAt(m.x, altezza(m.x, m.z) + .7, m.z - 1.5); ombra(m.x, m.y ?? altezza(m.x, m.z), m.z - 4, 22) } else { cam.position.set(12, altezza(12, z0 + 34) + 8.5, z0 + 34); cam.fov = 46; cam.lookAt(0, altezza(0, z0 + 12) - .5, z0 + 12); ombra(0, altezza(0, z0), z0 + 8, 46) }
          cam.updateProjectionMatrix(); cam.updateMatrixWorld(); r.render(s, cam); return r.info.render.triangles }
        window.quadro(1)
      } else {
        const suolo = (x, z) => -.36 + .012 * x - .015 * z, fondo = new T.PlaneGeometry(160, 90, 80, 45).rotateX(-Math.PI / 2), a = fondo.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, suolo(a.getX(i), a.getZ(i)) - .001); fondo.computeVertexNormals(); neve(fondo)
        const { terrazza } = await import('/src/terrazza.js'), { finito } = await import('/src/fabbrica.js'), { Persone } = await import('/src/persone.js'), testo = await (await fetch('/src/festa.js')).text()
        const { riempi } = await import(URL.createObjectURL(new Blob(['export ' + /function riempi[^]*?\n}\n/.exec(testo)[0]], { type: 'text/javascript' }))), [nome, W, D] = { stubn: ["Ratschingser Stub'n", 15.5, 12.5], saxner: ['Saxnerhütte', 10.5, 8.5], kalcher: ['Kalcheralm', 10.5, 8.5] }[scena], { G, S } = terrazza(nome, W, D, suolo); s.add(G); G.updateMatrixWorld(true)
        const P = new Persone({ scena: s, altezza: suolo }, livello); P.spavento = () => {}; if (scena !== 'kalcher') riempi(S, W, D, { nome, grande: scena === 'stubn' }, scena === 'stubn' ? P.Q.folla : P.Q.folla >> 1)
        const gente = S.gente.filter((q) => !q.recita || true), brindisi = S.gente.map((q, i) => (q.fa === 'brinda' ? i : -1)).filter((i) => i >= 0), dentro = (x, z) => Math.abs(x) <= W / 2 + .02 && Math.abs(z) <= D / 2 + .02
        const g = P.gruppo({ G, nome, gente, ostacoli: S.ostacoli, musica: true, seme: nome.length * 7, suolo: (x, z, q) => (q?.d.suolo ? q.d.suolo(x, z, q) : q?.d.sul || q?.d.fa === 'dj' || q?.d.fa === 'fisa' ? (q.m.giu ? 0 : q.d.y ?? 0) : q?.d.fa === 'siede' ? q.d.y ?? 0 : dentro(x, z) ? 0 : suolo(x, z)), scene: { nasce(g) { for (const f of S.quandoNasce) f(g); g.posate = S.fermi.map((f) => { const h = f.via ? null : P.cose.prendi(f.tipo), m = new T.Matrix4().makeRotationFromEuler(new T.Euler(f.su ?? 0, f.giro ?? 0, f.rollio ?? 0, 'YXZ')).setPosition(f.x, f.y, f.z); if (h) P.cose.apparecchia(h, m, f.pieno ?? 1); return { h, f, tipo: f.tipo, via: f.via, m, pieno: f.pieno ?? 1, x: f.x, y: f.y, z: f.z } }); g.piani = S.piani; g.pedana = { w: W, d: D } }, muore() {}, passo(g) { for (const i of brindisi) { const q = g.gente[i]; q.m.fase = (P.t / 9.6 + .2 * (q.d.brindisi % 3)) % 1; q.m.pieno = q.pieno } if (S.sci) for (const i of S.sci.gente) g.gente[i].m.fase = (P.t / 13) % 1; for (const m of S.mobili) try { m.passo?.(g, dt, P) } catch {} } } })
        const V = { stubn: [[5.6, 2.9, 7.6], [-.4, .75, .2], 50], saxner: [[4.6, 2.4, 6.2], [-.4, .75, 0], 50], kalcher: [[4.2, 2.3, 4.9], [-1.0, .75, -.2], 50] }[scena]; cam.position.set(...V[0]); cam.fov = V[2]; cam.lookAt(...V[1]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); ombra(0, 0, 0, 12); const eroe = new T.Vector3(V[0][0], 0, V[0][2] + 1.5)
        const vero = performance.now.bind(performance); for (let i = 0; i < 1500 && !(g.pronto && !P.coda.length); i++) { P.passo(1 / 60, cam, eroe); await new Promise((k) => setTimeout(k, 20)) } S.distanza?.(1, 0, 0); P.cose.guarda(cam.position, 9); await Promise.all([...(P.cose.vasche?.values() ?? [])].map((q) => q.pronta)); await finito()
        for (let i = 0; i < 200; i++) { P.passo(1 / 60, cam, eroe); await new Promise((k) => setTimeout(k, 10)) }
        let ora = 1e6; performance.now = () => ora; void vero; window.G_ = g; window.quadro = (n) => { for (let i = 0; i < n; i++) { ora += 1000 * dt; P.passo(dt, cam, eroe) } S.distanza?.(1, 0, 0); r.render(s, cam); return r.info.render.triangles }
      }
      window.foto = (n) => { const t = window.quadro(n); return [t, r.domElement.toDataURL('image/jpeg', .9).split(',')[1]] }
      for (let i = 0; i < 3; i++) { r.render(s, cam); await new Promise((k) => setTimeout(k, 1200)) }
    }, scena, e.LIVELLO ?? 'ultra')
    const f = `${dir}/${scena}`; rmSync(f, { recursive: true, force: true }); mkdirSync(f, { recursive: true }); let N = SEC * FPS, tri = 0
    for (let k = 0; k < N; k++) { const [t, j] = await p.evaluate((n) => window.foto(n), Math.round(60 / FPS)); tri = t; writeFileSync(`${f}/${String(k).padStart(3, '0')}.jpg`, Buffer.from(j, 'base64')) }
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', FPS, '-i', `${f}/%03d.jpg`, '-pix_fmt', 'yuv420p', '-crf', '24', `${f}.mp4`]); const ogni = Math.max(1, Math.floor(N / 12)); spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${f}/%03d.jpg`, '-vf', `select='not(mod(n\\,${ogni}))',scale=640:-1,tile=3x4`, '-frames:v', 1, '-q:v', 3, `${f}-striscia.jpg`])
    console.log(scena, N, 'quadri,', tri, 'triangoli,', ((Date.now() - t0) / 1000).toFixed(0), 's')
  } finally { await b.close() }
}
