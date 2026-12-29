// PORTA=5410 USCITE=… node prove/spigolo-stazioni.mjs prima|dopo [vista …]
// Saxner a valle, dalla pista all'imbarco: le stesse inquadrature con la stessa luce sulla versione vecchia e su quella nuova.
// Distanze: 20 cm, 2 m, 20 m e quella di gioco; di fronte, di lato e da dietro. Si basa su stazioni-studio.mjs ma non importa niente
// che la versione vecchia non abbia.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'

const [quando, ...chieste] = process.argv.slice(2)
if (!['prima', 'dopo'].includes(quando)) { console.error('Uso: node prove/spigolo-stazioni.mjs prima|dopo [vista …]'); process.exit(2) }
const LINEA = 'Saxner', v = (da, a, fov = 50) => ['valle', da, a, fov, LINEA]
// Coordinate di stazione: la linea sale verso z negativa, la pista arriva da z positiva.
const scene = {
  // la distanza di gioco: chi scia, con la camera alle spalle
  'gioco-arrivo': v([-15.4, 2.6, 27], [-2.5, 2, 8], 60), 'gioco-coda': v([-3.6, 2.3, 21], [-2.5, 1.7, 9], 60), 'gioco-varchi': v([-3.6, 2.2, 13.5], [-1.5, 1.8, 2], 65),
  // venti metri: davanti, di lato, da dietro
  'venti-fronte': v([-2.5, 2, 36], [-2.5, 2.4, 10], 42), 'venti-lato': v([22, 5, 8], [2, 2.6, 4], 48), 'venti-dietro': v([-1, 3, -28], [-1, 3, 0], 48),
  // il portale
  'portale-2m-fronte': v([-2.5, 2.6, 19.6], [-2.5, 3.3, 16.4], 70), 'portale-2m-lato': v([-8.9, 3, 17.3], [-4.7, 3.4, 16.4], 60), 'portale-2m-dietro': v([-4.4, 2.4, 13.6], [-3.6, 3.4, 16.4], 65), 'portale-20cm': v([-5.42, 3.3, 16.72], [-5.2, 3.42, 16.48], 60), 'portale-piede': v([3.1, 1.2, 17.7], [1.66, 0.4, 16.4], 50),
  // gli obblighi sul palo
  'obblighi-2m-fronte': v([-6.66, 2, 18.5], [-6.66, 2, 16.5], 50), 'obblighi-2m-lato': v([-8.6, 2, 16.7], [-6.66, 2, 16.45], 50), 'obblighi-2m-dietro': v([-6.2, 2, 14.4], [-6.66, 2, 16.4], 50), 'obblighi-20cm': v([-6.5, 1.75, 16.7], [-6.62, 1.7, 16.51], 60), 'obblighi-20cm-dietro': v([-6.42, 1.95, 16.2], [-6.6, 1.86, 16.44], 60),
  // le corsie e il cartello della tessera
  'corsie-2m': v([-3.5, 1.7, 17.8], [-2.5, 1.2, 14.5], 60), 'corsie-lato': v([-7, 1.4, 14.6], [-4.5, 0.7, 13.6], 55), 'corsie-20cm': v([-4.33, 1.12, 15.62], [-4.56, 0.94, 15.36], 60), 'tessera-fronte': v([-5.1, 1.9, 17.1], [-5.42, 2.2, 14.7], 50), 'tessera-dietro': v([-4.8, 2, 12.6], [-5.42, 2.2, 14.7], 50),
  // la condotta bianca fra guscio e casetta
  'condotta-2m-fronte': v([5.2, 3.2, 4.8], [5.7, 4.2, 1.5], 65), 'condotta-2m-dietro': v([5.4, 2.4, -1.6], [6, 4.1, 1.5], 65), 'condotta-lato': v([12.6, 4.6, 5.4], [6.6, 4.1, 1.5], 45), 'condotta-20cm': v([5.02, 4.35, 2.42], [5.06, 4.3, 2.14], 60), 'condotta-tetto': v([8.9, 4.4, 3.5], [7.4, 3.6, 1.6], 50),
  // colonna, cartello d'imbarco, colonnina dello skipass
  'imbarco-2m-fronte': v([-0.6, 1.8, 10.6], [-0.02, 2.25, 8], 50), 'imbarco-2m-lato': v([2.2, 1.9, 8.6], [0, 2.2, 7.95], 50), 'imbarco-2m-dietro': v([0.5, 1.8, 5.7], [0, 2.2, 7.95], 50), 'colonna-2m': v([-0.5, 1.9, 3.9], [0, 2.1, 1.6], 55), 'imbarco-20cm': v([0.2, 2.3, 8.35], [0.05, 2.2, 8.02], 60), 'imbarco-dalla-fila': v([-3.5, 1.62, 13.6], [-1.2, 1.9, 8], 50), 'colonna-piede': v([1.2, 1.4, 2.8], [0, 0.35, 1.4], 45), 'skipass-2m': v([0.6, 1.5, 11.6], [0.38, 1.25, 9.9], 45), 'skipass-20cm': v([0.45, 1.45, 10.22], [0.38, 1.42, 9.94], 65),
  // nomi e scarichi
  'nome-sinistra': v([-10.2, 4.7, 5.4], [-4.3, 4, -0.8], 45), 'nome-destra': v([14, 5.4, -7], [4.3, 4, -2], 40), 'casetta-nome': v([4.4, 2.2, 4.3], [6.25, 2.65, 3.1], 55), 'casetta-dietro': v([10.6, 1.8, -5], [8.3, 1.6, -2.1], 55), 'casetta-pluviale': v([12.4, 1.7, 6.9], [10, 1.7, 4.9], 55), 'casotto-dietro': v([-9, 1.8, 5.6], [-7.9, 1.6, 1], 55), 'casotto-fronte': v([-3.4, 1.8, 4.8], [-5.6, 1.4, 0.6], 55), 'casetta-lato': v([14.6, 1.8, 4.2], [10, 1.5, 1], 50),
  // le travi all'uscita
  'uscita-lato': v([7.5, 3.4, -13.5], [1, 3.6, -10], 50), 'uscita-2m': v([4.2, 3.9, -10.6], [2.3, 4, -10.1], 55), 'uscita-piede': v([1.5, 1.5, -13], [0, 0.4, -10.9], 45),
}
// Il gioco vero, tutto: montagne, bosco, tempo, gente in fila, chi gioca. qui e verso: dove sta e dove guarda chi gioca (x, z di stazione);
// v: se scia davvero, e allora la camera è quella del gioco; occhio: se no, camera ferma [da, a, gradi].
const vero = {
  'vero-arrivo': { qui: [-27, 37], verso: [-3.6, 17], v: 7, sec: 2.6, ora: 11 }, 'vero-arrivo-vicino': { qui: [-18, 30], verso: [-3.6, 15], v: 5, sec: 2.6, ora: 11 },
  'vero-coda': { qui: [-1.46, 18.6], verso: [-1.46, 9], ora: 11, occhio: [[-3.4, 2.5, 23.6], [-2, 1.7, 9], 58] }, 'vero-varchi': { qui: [-1.46, 12.2], verso: [-1.46, 4], ora: 11, occhio: [[-1.9, 2.15, 15.2], [-2.3, 1.7, 4], 62] },
  'vero-imbarco': { qui: [5.5, 13], verso: [-2, 4], ora: 11, occhio: [[3.6, 2.1, 9.2], [-2.6, 1.5, 3.4], 62] }, 'vero-lato': { qui: [-9, 22], verso: [-3, 12], ora: 14.5, occhio: [[-13.5, 3.2, 25], [-1, 2.4, 6], 55] }, 'vero-casetta': { qui: [15, 9], verso: [9, 3], ora: 14.5, occhio: [[14.4, 2.3, 9.6], [7, 2, 0.5], 58] },
  'vero-sera': { qui: [-1.46, 18.6], verso: [-1.46, 9], ora: 18.4, occhio: [[-4.6, 2.5, 25], [-1.6, 2.4, 6], 58] }, 'vero-sera-imbarco': { qui: [5.5, 13], verso: [-2, 4], ora: 18.4, occhio: [[3.6, 2.1, 9.2], [-2.6, 1.7, 3], 62] },
  'vero-rinneralm': { linea: 'Rinneralm', qui: [-1.46, 18.6], verso: [-1.46, 9], ora: 11, occhio: [[-4.2, 2.5, 25], [-2, 2.1, 7], 58] }, 'vero-rinneralm-sera': { linea: 'Rinneralm', qui: [-1.46, 18.6], verso: [-1.46, 9], ora: 18.4, occhio: [[-4.2, 2.5, 25], [-2, 2.1, 7], 58] },
  'vero-nevicata': { qui: [-1.46, 18.6], verso: [-1.46, 9], ora: 13, meteo: 'nevicata', neve: 0.6, occhio: [[-4.6, 2.5, 25], [-1.6, 2.2, 6], 58] },
}
for (const [n, da, a, fov] of [['rin-coda', [-3.6, 2.3, 22.5], [-2.5, 2.4, 9], 60], ['rin-portale', [-4.6, 2.4, 18.8], [-6.2, 2.9, 16.4], 60], ['rin-portale-dietro', [-4.6, 2.3, 13.4], [-6, 3.2, 16.4], 62], ['rin-piede', [-5.4, 1.2, 17.7], [-6.66, 0.4, 16.4], 48], ['rin-imbarco', [-3.5, 1.62, 13.6], [-1.2, 1.9, 8], 50], ['rin-casotto', [10.2, 2, 6], [7, 1.6, 1], 60]]) scene[n] = ['valle', da, a, fov, 'Rinneralm']
const cartella = join(process.env.USCITE || 'prove/uscite/spigolo-stazioni', quando), nomi = (chieste.length ? chieste : Object.keys(scene)).filter((n) => !Object.hasOwn(vero, n)), nomiVeri = chieste.length ? chieste.filter((n) => Object.hasOwn(vero, n)) : Object.keys(vero)
for (const n of nomi) if (!Object.hasOwn(scene, n)) throw Error('Vista sconosciuta ' + n)
mkdirSync(cartella, { recursive: true })
const E = process.env
const browser = await puppeteer.launch({
  executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 300000,
  args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const viste = {}, veri = {}; let dati = null
  if (nomi.length) {
  const p = await browser.newPage(), errori = [], t0 = Date.now()
  p.on('pageerror', e => errori.push(e.stack || e.message))
  p.on('console', m => {
    if ((m.type() === 'error' && !m.text().includes('Failed to load resource')) || /\[(fabbrica|ombre|folla|imbarco)\]/.test(m.text())) errori.push(m.text())
  })
  await p.setViewport({ width: +(E.L || 900), height: +(E.A || 600) })
  await p.goto('http://127.0.0.1:' + (E.PORTA || 5410) + '/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto')
  dati = await p.evaluate(async (livello, linee) => {
    const base = document.createElement('base')
    base.href = location.origin + '/'
    document.head.prepend(base)
    document.body.replaceChildren()
    history.replaceState(null, '', '?edifici=' + encodeURIComponent(livello))
    const T = window.THREE
    const { Aperto, Piste, scaricaRacines } = await import('/src/aperto.js')
    const { Paesaggio } = await import('/src/paesaggio.js')
    const { posaRifugi } = await import('/src/paese.js')
    const { Impianti } = await import('/src/impianti.js')
    const { Quartiere } = await import('/src/quartiere.js')
    const { finito } = await import('/src/fabbrica.js')
    const { metti, LIVELLI } = await import('/src/qualita.js'); if (LIVELLI[livello]) metti(livello)
    const { folla } = await import('/src/folla.js')
    const { apriOfficina } = await import('/src/officina.js')
    const { materiaGente } = await import('/src/attrezzi-gente.js')
    apriOfficina()
    const [{ M, vicino, bosco, paesaggio }] = await Promise.all([scaricaRacines(), folla(), materiaGente().userData.pronta])
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    r.setSize(innerWidth, innerHeight)
    r.toneMapping = T.ACESFilmicToneMapping
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFShadowMap
    r.debug.onShaderError = (g, programma, v, f) => {
      throw Error([g.getProgramInfoLog(programma), g.getShaderInfoLog(v), g.getShaderInfoLog(f)].join('\n'))
    }
    const scena = new T.Scene(), camera = new T.PerspectiveCamera(54, innerWidth / innerHeight, .075, 145)
    scena.background = new T.Color(0x9ebcdf)
    const sole = new T.DirectionalLight(0xffefd9, 3.5)
    sole.castShadow = true
    sole.shadow.mapSize.set(2048, 2048)
    sole.shadow.normalBias = .018
    sole.shadow.bias = -.00012
    // Il cielo del gioco in piccolo: azzurro in alto, chiaro all'orizzonte, monti scuri, neve abbagliante sotto. Senza, metallo e vetro non hanno niente da riflettere.
    const volta = new T.Mesh(new T.SphereGeometry(50, 48, 32), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 d; void main(){ vec3 v=normalize(d); float a=atan(v.z,v.x), m=.10+.07*sin(a*3.+1.)+.045*sin(a*7.+2.)+.02*sin(a*17.); vec3 c=mix(vec3(.62,.80,1.05),vec3(.13,.29,.62),pow(max(v.y,0.),.55)); if(v.y<m) c=mix(vec3(.80,.86,.96),vec3(.20,.24,.27),step(.5,fract(a*2.3+v.y*3.))*.8); if(v.y<0.) c=vec3(.95,.98,1.05); c+=vec3(1.,.93,.8)*(pow(max(dot(v,normalize(vec3(.45,.62,.55))),0.),900.)*60.); gl_FragColor=vec4(c,1.); }' }))
    const cielo = new T.Scene(); cielo.add(volta); scena.environment = new T.PMREMGenerator(r).fromScene(cielo, .01).texture; scena.environmentIntensity = .62
    scena.add(sole, sole.target, new T.HemisphereLight(0xe4efff, 0xdbe6ff, .35))

    // Esegue le stesse correzioni di quota di Aperto.costruisci, senza istanziare il mondo.
    const impianti = M.impianti.map(d => {
      const x = d.monte[0] - d.valle[0], z = d.monte[1] - d.valle[1], L = Math.hypot(x, z)
      return { ...d, L, ux: x / L, uz: z / L }
    })
    const ap = Object.assign(Object.create(Aperto.prototype), {
      M, q: vicino, selva: bosco, min: [M.x0, M.z0], max: [M.x0 + (M.w - 1) * M.passo, M.z0 + (M.h - 1) * M.passo],
      piste: new Piste(M.piste), _p: {}, mossa: { quanto: () => 0 }, scena, impianti, funi: new Impianti(scena, () => 0),
      // Per lo studio le sole superfici di neve usano un materiale neutro, anche ai piedi delle stazioni.
      matAttorno: new T.MeshStandardMaterial({ color: 0xd9e4f0, vertexColors: true, transparent: true, roughness: .93 }),
    })
    ap.mossa ??= { quanto: () => 0 }
    ap.paesaggio = new Paesaggio(ap, paesaggio)
    ap.piazzaAnnessi(); posaRifugi(M.rifugi)
    for (const _ of ap.paesaggio.ricuci()) void _
    ap.spiana(); ap.paesaggio.scava()
    const montate = {}, pezzi = []
    const neve = new T.MeshStandardMaterial({ color: 0xd9e4f0, roughness: .93 })
    for (const nome of linee) {
      const imp = impianti.find(i => i.nome === nome)
      ap.impianti = [imp]
      ap.stazioni = []
      const gruppo = ap.scena = new T.Group()
      scena.add(gruppo)
      // Il primo passo monta una linea completa con i suoi annessi.
      const costruzione = ap.risalite()
      costruzione.next(); costruzione.return()
      imp.piedi?.removeFromParent()
      const locali = { valle: imp.stazioni[0].S, monte: imp.stazioni[1].S }
      for (const [k, { D }] of imp.annessi.entries()) {
        const tipo = { partenza: 'ingresso', vetrata: 'salone', deposito: 'deposito' }[D.tipo]
        locali[tipo] = ap.stazioni[k]
      }
      if (nome === 'Racines-Giovo' && (!locali.ingresso || !locali.salone)) throw Error('Annessi della cabinovia mancanti')
      if ((nome === 'Rinneralm' || nome === 'Enzian') && !locali.deposito) throw Error('Manca il deposito ' + nome)
      pezzi.push(...ap.stazioni.flatMap(g => g.children.filter(o => o.isMesh && o.geometry.attributes.mat && !o.material.transparent)))
      const quartiere = new Quartiere(ap, gruppo)
      if (locali.ingresso) {
        const { D } = imp.annessi.find(a => a.D.tipo === 'partenza')
        const origine = locali.ingresso.localToWorld(new T.Vector3((D.w - 22) / 2, 0, 0))
        quartiere.aggiungi({ ...origine, w: 19, d: 20, giro: locali.ingresso.rotation.y }, 'biglietteria')
        quartiere.aggiungi({ x: locali.valle.position.x, y: locali.valle.position.y, z: locali.valle.position.z, w: 50, d: 40, giro: locali.valle.rotation.y }, 'tettoia')
      }
      quartiere.chiudi()
      quartiere.aggiorna(locali.valle.position.x, locali.valle.position.z, true)
      montate[nome] = { locali, imp, quartiere, gruppo }
      // Estratti di terreno a passo 2,5 m, registrati sulla stessa griglia dei tasselli di gioco.
      // Vicino alla stazione la griglia è a 1,25 m, come il manto vicino del gioco: è la quota su cui si posa la neve attorno ai piedi.
      for (const { position: c } of locali.ingresso ? [locali.ingresso, locali.monte] : [locali.valle, locali.monte]) {
        const g = new T.PlaneGeometry(200, 200, 160, 160).rotateX(-Math.PI / 2)
        const X = ap.min[0] + 2.5 * Math.round((c.x - ap.min[0]) / 2.5)
        const Z = ap.min[1] + 2.5 * Math.round((c.z - ap.min[1]) / 2.5)
        const p = g.attributes.position
        for (let i = 0; i < p.count; i++) { const x = X + p.getX(i), z = Z + p.getZ(i), h = ap.altezza(x, z); p.setY(i, ap.vano ? ap.vano(x, z, h) : h) }
        g.computeVertexNormals()
        const m = new T.Mesh(g, neve)
        m.position.set(X, 0, Z); m.receiveShadow = true; gruppo.add(m)
      }
    }
    ap.pianoValle = montate['Racines-Giovo']?.locali.ingresso.userData.pianoValle?.()
    await folla(); await Promise.all(Object.values(montate).map(({ imp }) => imp.vivi?.pronti))
    await finito(); await document.fonts.ready
    const limite = performance.now() + 45000
    while (pezzi.some(o => !o.geometry.attributes.ao)) {
      if (performance.now() > limite) throw Error('Occlusione incompleta sulle stazioni')
      await new Promise(f => setTimeout(f, 80))
    }
    scena.updateMatrixWorld()
    const punto = (locali, nome, [x, y, z]) => nome === 'mondo'
      ? new T.Vector3(x, ap.quotaNeve(x, z, ap.piste.vicina(x, z).margine) + y, z)
      : locali[nome].localToWorld(new T.Vector3(x, y, z))
    window.vedi = async ([nome, da, a, fov, linea = 'Racines-Giovo', tempo = 7.5]) => {
      const { locali, imp, quartiere } = montate[linea]
      for (const [n, { gruppo }] of Object.entries(montate)) gruppo.visible = n === linea
      const P = punto(locali, nome, da), A = punto(locali, nome, a), monte = nome === 'monte' || nome === 'salone'
      if (![...P.toArray(), ...A.toArray()].every(Number.isFinite)) throw Error('Coordinate non valide')
      camera.fov = fov; camera.position.copy(P); camera.lookAt(A); camera.updateProjectionMatrix()
      sole.target.position.copy(A)
      const verso = new T.Vector3(24, 34, 30).applyQuaternion(locali[monte ? 'monte' : 'valle'].quaternion)
      sole.position.copy(A).add(verso)
      const R = Math.max(19, Math.min(60, P.distanceTo(A) * .9))
      Object.assign(sole.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: .1, far: 125 })
      sole.shadow.camera.updateProjectionMatrix()
      ap.funi.guarda(camera); ap.funi.muoviLinea(imp, P.x, P.y, P.z, tempo)
      quartiere.aggiorna(P.x, P.z, true); await finito(); quartiere.aggiorna(P.x, P.z, true)
      r.render(scena, camera)
      const gl = r.getContext()
      if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Errore WebGL')
      if (!r.info.render.triangles) throw Error('Scena vuota')
      return { foto: r.domElement.toDataURL('image/jpeg', .95).split(',')[1], triangoli: r.info.render.triangles, chiamate: r.info.render.calls, da: P.toArray(), a: A.toArray(), fov }
    }
    const origini = locali => Object.fromEntries(Object.entries(locali).map(([nome, o]) => [nome, o.position.toArray()]))
    return linee.length === 1 ? origini(montate[linee[0]].locali) : Object.fromEntries(linee.map(n => [n, origini(montate[n].locali)]))
  }, E.LIVELLO || 'ultra', [...new Set(nomi.map(n => scene[n][4] || 'Racines-Giovo'))])
  console.log('Stazioni montate in', ((Date.now() - t0) / 1000).toFixed(1), 's', dati)
  for (const nome of nomi) {
    const { foto, ...misure } = await p.evaluate(q => window.vedi(q), scene[nome])
    if (errori.length) throw Error(errori.join('\n'))
    writeFileSync(join(cartella, nome + '.jpg'), Buffer.from(foto, 'base64'))
    viste[nome] = misure
    console.log(nome, misure.triangoli, 'triangoli,', misure.chiamate, 'chiamate')
  }
  await p.close()
  }
  let rotti = 0
  if (nomiVeri.length) {
    const p = await browser.newPage(); await p.setViewport({ width: 1280, height: 800 })
    p.on('pageerror', (e) => { rotti++; console.log('ERR', e.message) }); p.on('console', (m) => /shader error|GL_INVALID|VALIDATE_STATUS/i.test(m.text()) && (rotti++, console.log('·', m.text().slice(0, 600))))
    await p.goto(`http://127.0.0.1:${E.PORTA || 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 200000 })
    await p.evaluate((n) => { const sc = window.__s.scena; sc.scegli(n); sc.bloccaQualita = true; document.getElementById('giretto').click() }, E.LIVELLO || 'ultra')
    await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 300000 })
    await p.waitForFunction("!document.body.classList.contains('sipario')", { timeout: 300000 })
    for (const nome of nomiVeri) try {
      const { foto, ...m } = await p.evaluate(async (q, livello) => {
        const { S, scena: sc } = window.__s, M = sc.ap, d = sc.d, c = sc.c, { qualita } = await import('/src/qualita.js'), { posaIdeale } = await import('/src/sciatore.js'), { finito } = await import('/src/fabbrica.js')
        S.fase = 'foto'; const passo = (sc.passoVero ??= sc.passo.bind(sc)); sc.passo = () => {}; sc.scegli(livello); sc.bloccaQualita = true
        const imp = M.impianti.find((i) => i.nome === (q.linea ?? 'Saxner')), st = imp.stazioni[0].S, L = (x, y, z) => st.localToWorld(c.position.clone().set(x, y, z)); st.updateWorldMatrix(true, false)
        const A = L(q.qui[0], 0, q.qui[1]), B = L(q.verso[0], 0, q.verso[1]), rotta = Math.atan2(B.x - A.x, A.z - B.z), dt = 1 / 30, dormi = (ms) => new Promise((r) => setTimeout(r, ms))
        M.cielo.auto = false; M.cielo.ora(q.ora, 0); M.cielo.meteo(q.meteo ?? 'sereno', 0)
        const posto = () => { d.metti(A.x, A.z, rotta); d.caduta = null; d.v = q.v ?? 0; d.immune = 0 }, nevica = () => q.neve && M.nevicata.imposta({ posata: q.neve, addosso: q.neve, pista: q.neve, fuori: q.neve })
        const guarda = () => { if (!q.occhio) return; const [a, b, f] = q.occhio; c.position.copy(L(...a)); c.position.y = Math.max(c.position.y, M.altezza(c.position.x, c.position.z) + 1.1); c.lookAt(L(...b)); c.fov = f; c.updateProjectionMatrix(); c.updateMatrixWorld() }
        const avanti = async (n, scia) => { for (let k = 0; k < n; k++) { if (scia) d.passo({ piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, visto: 1, lato: 0, largo: 1 }, dt); else if (!q.v) { d.x = A.x; d.z = A.z; d.rotta = rotta; d.v = 0 } nevica(); passo(dt, posaIdeale(0)); guarda(); if (k % 6 === 5) await dormi(5) } }
        posto(); M.prepara(A.x, A.z); await M.pronto; M.prepara(A.x, A.z); posto(); sc.salta = true; passo(dt, posaIdeale(0)); sc.salta = false; await imp.vivi?.pronti
        // si aspetta quello che aspetta chi gioca: forme della fabbrica, ombre d'angolo, gente vestita
        const inizio = performance.now(); let manca = 1, prima = -1, fermo = inizio; while (performance.now() - inizio < 40000 && (performance.now() - inizio < 6000 || manca && performance.now() - fermo < 9000)) { if (manca !== prima) { prima = manca; fermo = performance.now() } posto(); await avanti(4, false); await Promise.race([finito(), dormi(400)]); manca = 0; st.traverse((o) => { if (o.isMesh && o.geometry.attributes.mat && !o.material.transparent && !o.geometry.attributes.ao) manca++ }) }
        posto(); await avanti(q.v ? Math.round(q.sec / dt) : 75, !!q.v)
        guarda(); M.suolo.aggiorna(d.x, d.z, true); const y = M.altezza(d.x, d.z); M.ombre.aggiorna(c, d.x, y, d.z, true); const info = sc.r.info, auto = info.autoReset; sc.ritrae(); info.autoReset = false; info.reset(); sc.ritrae(); const conto = { triangoli: info.render.triangles, chiamate: info.render.calls }; info.autoReset = auto
        if (sc.r.getContext().isContextLost()) throw Error('la scheda grafica ha perso il contesto: la foto sarebbe nera'); if (![...c.position.toArray(), d.x, d.z, d.v].every(Number.isFinite)) throw Error('camera o sciatore non validi')
        const foto = sc.r.domElement.toDataURL('image/jpeg', 0.93).split(',')[1], P = st.worldToLocal(c.position.clone().set(d.x, d.y ?? y, d.z))
        return { foto, livello: qualita.livello, scelta: sc.scelta, schermo: [sc.r.domElement.width, sc.r.domElement.height], ...conto, manca, attesa: Math.round((performance.now() - inizio) / 1000), gioca: [+P.x.toFixed(2), +P.z.toFixed(2)], caduto: !!d.caduta, v: +(d.v * 3.6).toFixed(1), ora: q.ora, meteo: M.cielo.nome, camera: st.worldToLocal(c.position.clone()).toArray().map((n) => +n.toFixed(2)) }
      }, vero[nome], E.LIVELLO || 'ultra')
      writeFileSync(join(cartella, nome + '.jpg'), Buffer.from(foto, 'base64')); veri[nome] = m; console.log(nome, JSON.stringify(m))
      if (!m.triangoli) { rotti++; console.log('NO ', nome, 'non ha disegnato niente') }
      if (m.livello !== (E.LIVELLO || 'ultra') || m.scelta !== m.livello) { rotti++; console.log('NO  non è', E.LIVELLO || 'ultra', 'ma', m.livello) }
    } catch (e) { rotti++; console.log('NO ', nome, e.message) }
  }
  writeFileSync(join(cartella, 'misure.json'), JSON.stringify({ quando, livello: E.LIVELLO || 'ultra', origini: dati, viste, veri }, null, 2))
  if (rotti) { console.log(rotti, 'cose rotte nel gioco vero'); process.exitCode = 1 }
} finally { await browser.close() }
