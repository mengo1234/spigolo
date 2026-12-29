// PORTA=5420 CHROME=… node prove/apres-studio.mjs cartella scena [vista …]     scene: stubn saxner kalcher fiera
// Terrazze intere (arredi, cose posate, niente gente) e la «fiera»: un pezzo per tipo di quelli che edile.js mette ai rifugi. Viste libere: "x,y,z|x,y,z|fov=nome"
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [dir = 'prove/uscite/apres', scena = 'stubn', ...nomi] = process.argv.slice(2), e = process.env
const VISTE = {
  stubn: { insieme: [[9, 4.6, 11], [0, .8, 0], 46], palco: [[-.4, 1.9, -1.2], [-.6, .9, -5], 58], gradino: [[4.4, 1.2, -2.4], [2.6, .4, -3.9], 46], ombrellone: [[-4.6, 1.7, .6], [-7, 1.9, -2.2], 58], ombSotto: [[-6.2, 1.5, -1.3], [-7, 2.5, -2.2], 60], banco: [[-4.2, 1.7, -2.4], [-6, .9, -4.4], 48], bancoDietro: [[-5.2, 1.7, -5.9], [-6.2, .9, -4.4], 52], griglia: [[-5.9, 1.45, -.2], [-7.3, .8, -1.15], 48], grigliaV: [[-6.75, 1.35, -.75], [-7.3, .92, -1.15], 44], botte: [[-6.2, 1.3, -2.3], [-7.3, .5, -3.1], 44], pesante: [[-3.6, 1.45, .7], [-5.35, .6, -.9], 48], crolla: [[3.6, 1.45, .7], [5.35, .6, -.9], 48], birra: [[-3.6, 1.45, 5.9], [-5.3, .6, 4.3], 48], tinozza: [[4.2, 1.7, -2.6], [5.95, .8, -4.45], 48], braciere: [[-5, 1.4, 3], [-6.2, .5, 1.75], 44], casse: [[-1.9, 1.7, -3.2], [-3.2, 1.5, -5.25], 48], coperta: [[3.2, 1.6, -3], [4.35, 1, -4.4], 46] },
  saxner: { insieme: [[7, 4, 9], [0, .7, 0], 46], ombrellone: [[.6, 1.5, -1.2], [-1.4, 1.7, -3.45], 56], lavagna: [[3.6, 1.2, 4.8], [4.6, .6, 3.5], 42], alberello: [[-3.5, 1.4, 4.9], [-4.7, .8, 3.6], 44], tavolo: [[1.9, 1.4, .7], [.5, .65, -.9], 46], sdraio: [[-.9, 1.3, 4.6], [-2.6, .5, 2.8], 46] },
  kalcher: { insieme: [[7, 4, 8], [0, .7, 0], 46], tavolo: [[1.6, 1.35, -.6], [.4, .8, -1.9], 42], vaso: [[.75, 1.05, -1.35], [.4, .86, -1.9], 34], legnaia: [[1.6, 1.1, -5.6], [0, .5, -4.3], 48], lavagna: [[2.4, 1.2, -2.5], [3, .6, -3.7], 42], lanterna: [[-3.6, 1.5, -.2], [-5, 1.3, -1], 46] },
}
// un pezzo ogni due metri e mezzo
const FIERA = ['fungo', 'ombrellone', 'chiuso', 'botte', 'legnaia', 'alberello', 'lavagna', 'pesante', 'tondo', 'panca', 'birra', 'menu', 'lanterna', 'festone', 'lucine', 'griglia', 'slitta', 'crolla']
VISTE.fiera = Object.fromEntries(FIERA.map((n, i) => [n, [[i * 4 + 1.5, 1.5, 2.6], [i * 4, .8, 0], 46]])); VISTE.fiera.fungoV = [[.7, 2, 1], [0, 1.95, 0], 50]; VISTE.fiera.ombV = [[4.9, 1.5, 1], [4, 2.45, 0], 56]; VISTE.fiera.tondoV = [[32.7, 1.2, .9], [32, .78, 0], 46]; VISTE.fiera.pesanteV = [[28.7, 1.15, .95], [28, .7, 0], 46]; VISTE.fiera.lanternaV = [[48.25, 1.75, .9], [48, 1.6, .22], 36]; VISTE.fiera.grigliaV = [[60.6, 1.35, .75], [60, .92, 0], 46]; VISTE.fiera.ombChiusoV = [[8.7, 1.7, 1], [8, 1.7, 0], 50]; VISTE.fiera.legnaiaV = [[16.4, .9, 1], [16.1, .6, 0], 44]
const V = VISTE[scena], richieste = nomi.length ? nomi : Object.keys(V)
const viste = richieste.map((n) => { if (V[n]) return [n, V[n]]; const [v, nome] = n.split('='), [a, b, f] = v.split('|'); return [nome ?? 'libera', [a.split(',').map(Number), b.split(',').map(Number), +f || 42]] })
mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: e.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--use-angle=' + (e.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const page = await b.newPage(); page.on('pageerror', (m) => console.log('ERRORE', m.message)); page.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS|TypeError|\[fabbrica\]/i.test(m.text())) console.log('ERRORE', m.text().slice(0, 400)) })
  await page.setViewport({ width: +(e.L || 960), height: +(e.A || 720) })
  await page.goto('http://127.0.0.1:' + (e.PORTA || 5420) + '/prove/marche.html?atlante'); await page.waitForFunction('window.pronto', { timeout: 180000 })
  await page.evaluate(async (livello, scena, FIERA) => {
    const base = document.createElement('base'); base.href = location.origin + '/'; document.head.prepend(base); document.body.replaceChildren()
    const { metti } = await import('/src/qualita.js'); metti(livello)
    const T = window.THREE, { terrazza } = await import('/src/terrazza.js'), { finito, posa } = await import('/src/fabbrica.js'), { Cose } = await import('/src/persone-cose.js'), E = await import('/src/edile.js')
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap
    const s = new T.Scene(), sole = new T.DirectionalLight(0xffefd9, 3.4), cielo = new T.HemisphereLight(0xe4f0ff, 0xdbe6ff, 1.2); sole.castShadow = true; sole.shadow.mapSize.set(2048, 2048); sole.shadow.normalBias = .0018; s.add(sole, cielo, sole.target); s.background = new T.Color(0x9ebcdf)
    { // un cielo finto da riflettere: azzurro sopra, neve sotto, sole
      const q = new T.Scene(), m = new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 n=normalize(p);float m=smoothstep(-.02,.10+.05*sin(atan(n.x,n.z)*7.),n.y);vec3 c=mix(vec3(.78,.84,.94),mix(vec3(.60,.74,.94),vec3(.16,.34,.72),n.y),m);c+=vec3(9.,8.,6.5)*smoothstep(.985,.995,dot(n,normalize(vec3(-.5,.7,.5))));gl_FragColor=vec4(c,1.);}' })); q.add(m); const P = new T.PMREMGenerator(r); s.environment = P.fromScene(q).texture; s.environmentIntensity = .55 }
    const suolo = (x, z) => scena === 'fiera' ? 0 : -.36 + .012 * x - .015 * z, fondo = new T.PlaneGeometry(160, 90, 80, 45).rotateX(-Math.PI / 2), pos = fondo.attributes.position; for (let i = 0; i < pos.count; i++) pos.setY(i, suolo(pos.getX(i), pos.getZ(i)) - .001); fondo.computeVertexNormals(); const neve = new T.Mesh(fondo, new T.MeshStandardMaterial({ color: 0xe6edf7, roughness: .9 })); neve.receiveShadow = true; s.add(neve)
    const camera = new T.PerspectiveCamera(42, innerWidth / innerHeight, .01, 120); let distanza, cose, extra = []
    if (scena === 'fiera') {
      const C = new E.Cantiere(), M = E.materiali(), F = await import('/src/follie.js'), X = (n) => FIERA.indexOf(n) * 4, SC = { ostacoli: [], piani: [], gente: [], mobili: [], fermi: [], fumi: [], quandoNasce: [], uno() { return 0 }, tavolo() { return { P: () => [0, 0], posto: () => ({}), su: () => ({}) } } }
      E.fungo(C, M, X('fungo'), 0, 0); E.ombrellone(C, M, X('ombrellone'), 0, { y: 0, aperto: true }); E.ombrellone(C, M, X('chiuso'), 0, { y: 0 }); E.botte(C, M, X('botte'), 0, 0); E.legnaia(C, M, X('legnaia'), 0, 2, 1.1, 0, 0); E.alberello(C, M, X('alberello'), 0, 0); E.lavagna(C, M, X('lavagna'), 0, 0, 0)
      for (const t of ['pesante', 'tondo', 'birra']) E.tavolo(C, M, { x: X(t), z: 0, y: 0, tipo: t, gente: .8, seme: 7 }); E.panca(C, M, X('panca'), 0, 2, 0); E.menuMuro(C, M, X('menu'), .6, 0); E.lanterna(C, M, X('lanterna'), 1.5, 0); E.festone(C, M, [X('festone') - 1.5, 1.6, 0], [X('festone') + 1.5, 1.6, 0]); E.lucine(C, M, [X('lucine') - 1.5, 1.6, 0], [X('lucine') + 1.5, 1.6, 0]); E.slitta(C, M, X('slitta'), 0, 0)
      try { F.griglia(C, { ...M, nero: M.T('tinta', 0x15171b, { neve: 0 }), cenere: M.buio, salsiccia: M.mattone }, SC, X('griglia'), 0, 0, 'cameriere') } catch (x) { console.log('TypeError griglia', x.message) }
      const R = posa(C, { lato: .6, voxel: .2, suolo: 0 }); s.add(R); distanza = R.userData.distanza; for (const m of SC.mobili) s.add(m.o)
    } else {
      const [n, w, d] = { stubn: ["Ratschingser Stub'n", 15.5, 12.5], saxner: ['Saxnerhütte', 10.5, 8.5], kalcher: ['Kalcheralm', 10.5, 8.5] }[scena], { G, S } = terrazza(n, w, d, suolo); s.add(G); distanza = S.distanza; G.updateMatrixWorld(true)
      cose = new Cose(G, 96); for (const q of S.fermi) cose.apparecchia(cose.prendi(q.tipo), new T.Matrix4().makeRotationFromEuler(new T.Euler(q.su ?? 0, q.giro ?? 0, q.rollio ?? 0, 'YXZ')).setPosition(q.x, q.y, q.z), q.pieno ?? 1)
      for (const m of S.mobili) try { m.passo?.({ visto: 1 }, 0, { mondo: {} }, .3) } catch {}
    }
    window.scatta = async ([da, a, f]) => {
      const o = new T.Vector3(...da), L = Math.max(2, o.distanceTo(new T.Vector3(...a)) * 1.1); if (cose) { cose.guarda(o, 5); await Promise.all([...cose.vasche.values()].map((q) => q.pronta)); cose.guarda(o, 5) } distanza(1, a[0], a[2]); await finito(); distanza(1, a[0], a[2])
      Object.assign(sole.shadow.camera, { left: -L, right: L, top: L, bottom: -L, near: .1, far: 40 }); sole.shadow.camera.updateProjectionMatrix(); sole.target.position.set(...a); sole.position.set(a[0] - 7, a[1] + 10, a[2] + 7); camera.fov = f; camera.position.copy(o); camera.lookAt(...a); camera.updateProjectionMatrix(); r.render(s, camera); await finito(); r.render(s, camera); return [r.info.render.triangles, r.info.render.calls, r.domElement.toDataURL('image/jpeg', .95).split(',')[1]]
    }
  }, e.LIVELLO || 'ultra', scena, FIERA)
  await page.evaluate((v) => window.scatta(v), viste[0][1]); await new Promise((f) => setTimeout(f, 6000)) // le trame grandi arrivano dopo
  for (const [n, v] of viste) { const [t, c, j] = await page.evaluate((v) => window.scatta(v), v); writeFileSync(join(dir, scena + '-' + n + '.jpg'), Buffer.from(j, 'base64')); console.log(n, t, c) }
} finally { await b.close() }
