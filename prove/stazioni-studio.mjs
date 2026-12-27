// PORTA=5420 CHROME=… node prove/stazioni-studio.mjs prove/uscite/stazioni [ponte piazzale monte lato passaggio …]
// Si montano solo le linee richieste. Per il confronto si usa lo stesso script, puntando Vite prima a una copia e poi all'altra.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'

// «mondo» usa le coordinate del DEM e l'altezza sulla neve, identica fra le revisioni.
// Le altre viste sono locali alla stazione (monte, valle) o al suo annesso (salone, ingresso).
const scene = {
  ponte: ['mondo', [244.50, 2, -1361.50], [241.56, 2, -1340.20], 65],
  strada: ['mondo', [242.11, 1.8, -1344.04], [243.45, 1, -1353.88], 65],
  'prima-posizione': ['mondo', [306.51, 3.8, -1352.93], [303.55, 3.4, -1331.44], 65],
  piazzale: ['mondo', [243.02, 1.8, -1350.83], [247.01, 2, -1341.62], 65],
  casse: ['ingresso', [32.9, 1.92, 15.4], [32, 2.45, 6.2], 54],
  scala: ['ingresso', [25.8, 1.84, 13.6], [25.7, 2.25, 6.7], 63],
  valle: ['ingresso', [5, 13, 61], [0, 3.1, 0], 51],
  vetrine: ['ingresso', [-22, 2.2, 18.2], [-11, 2.6, 8], 60],
  torrente: ['ingresso', [-2, 2.3, 15.5], [-16, 1.2, 21], 62],
  imbarco: ['valle', [-9, 1.8, 12], [-2.5, 1.6, 3], 61],
  monte: ['monte', [0, 1.58, 26], [1.2, 2, 17.8], 54],
  lato: ['monte', [18, 1.7, 19], [9.72, 2, 7], 57],
  passaggio: ['monte', [8.35, 1.62, 13], [6.9, 1.97, 19], 65],
  salone: ['salone', [6, 2.1, 31], [0, 3, 15], 57],
  insieme: ['monte', [13, 10, 48], [-9, 3.3, 1], 48],
}
// Le nuove viste si chiedono esplicitamente, così il giro della cabinovia resta leggero.
scene['nastro'] = ['ingresso', [-22, 2.2, 18.2], [-13, 3.8, 8], 48]; scene['fronte'] = ['ingresso', [2, 2, 26], [-6, 4, 8], 60]
for (const [n, i] of [['blo', 'Blosegg'], ['was', 'Wasserfalleralm'], ['sax', 'Saxner'], ['enz', 'Enzian']]) { scene[n + '-valle'] = ['valle', [15, 3.2, 16], [0, 2.8, 0], 52, i]; scene[n + '-monte'] = ['monte', [15, 3.2, 16], [0, 2.8, 0], 52, i] }
scene.vele = ['monte', [19, 2.2, 6], [12.6, 1.8, 1], 46, 'Racines-Giovo']; scene.scuola = ['valle', [-14, 3, 2], [-14, 5, 20], 60, 'Racines-Giovo']
scene.insegnona = ['ingresso', [14, 2.6, 30], [6, 4.2, 8], 46]
scene.stecc = ['monte', [8.4, 1.6, -3], [6.0, .75, -7], 46, 'Racines-Giovo']; scene.transenne = ['valle', [-8.6, 1.6, 12], [-5.6, .6, 8], 46, 'Wasserfalleralm']; scene.casottoB = ['valle', [-9, 2, 4], [-6.1, 1.4, -2], 50, 'Blosegg']
const base = Object.keys(scene)
Object.assign(scene, {
  'salone-monte': ['monte', [-34,4,20], [-23,-1,-12], 54],
  'salone-arrivo': ['monte', [-31,13,35], [-13,0,-6], 53],
  'salone-vetri': ['salone', [12.20,1.65,5.50], [4.44,1.75,5.30], 47],
  'salone-panche': ['salone', [2.95,1.66,8], [4.42,1.67,-1], 52],
  'salone-portale': ['salone', [4.8,1.68,16], [3.5,2.65,8.75], 58],
  'tetto-alto': ['valle', [14, 34, -62], [10, 0, 6], 45],
  'tetto-pista': ['valle', [17, 1.9, -24], [16, 2.2, 0], 62],
  'tetto-angolo': ['valle', [8, 1.8, -19], [16.5, 2, 0], 68],
  'tetto-scala': ['valle', [18.6, 1.8, -9.6], [18.4, 1.3, 2], 72],
  'tetto-dentro': ['valle', [11, 1.8, 15.5], [16, 1.9, 0], 82],
  'tetto-fossa': ['valle', [15.6, 1.9, -4.2], [17.5, -2, 3], 78],
  'tetto-varchi': ['valle', [4, 1.8, 15.8], [-7, 1.5, 12], 80],
  'tetto-strada': ['ingresso', [18, 6, 46], [8, 4, 0], 62],
  'tetto-3m': ['valle', [16.3, 1.7, -6], [18.6, 0.4, 1], 62],
  'pass-ovovia': ['valle', [-6.91,1.71,15.08], [-6.83,1.67,10.48], 45],
  'pass-tornello': ['valle', [-7.93,1.17,11.99], [-7.29,1.06,10.69], 53],
  'pass-schermo': ['valle', [-7.69,1.52,11.19], [-7.29,1.34,10.48], 32],
  'pass-enzian': ['valle', [-5.64,1.67,14.43], [-2.5,.92,9.78], 35, 'Enzian'],
  'pass-lettore': ['valle', [-5.65,1.62,10.51], [-4.83,1.26,9.58], 37, 'Enzian'],
  'pass-piastra': ['valle', [-5.95,.49,10.94], [-4.83,.39,10.22], 49, 'Enzian'],
  'pass-varco': ['valle', [-5.49,.91,10.95], [-4.57,.74,9.47], 48, 'Enzian'],
  'pass-ricarica': ['valle', [1.50,1.55,11.23], [.9,1.14,9.93], 61, 'Enzian'],
  puleggia: ['valle', [1.01, 1.65, -1.12], [0, 3.55, -3.48], 62, 'Blosegg'],
  pinze: ['valle', [1.81, 2.48, -3.44], [1.18, 3.23, -4.59], 48, 'Rinneralm'],
  rinvio: ['monte', [-1.6, 1.49, -3.88], [.09, 3.52, -3.43], 64, 'Rinneralm'],
  gomme: ['valle', [3.31, 3.68, -.42], [2.59, 4.12, -1.40], 41, 'Rinneralm'],
  rulli: ['valle', [3.62, 3.26, -8.06], [2.5, 3.96, -9.32], 38, 'Rinneralm'],
  cinghie: ['valle', [1.73, 4.01, 1.15], [2.54, 4.16, .08], 34, 'Rinneralm'],
  disco: ['valle', [.48, 3.151, -5.411], [1.223, 3.185, -4.64], 32, 'Rinneralm'],
  motore: ['valle', [1.05, 1.13, -1.49], [1.24, .89, -3.29], 43, 'Blosegg'],
  'rinneralm-monte': ['monte', [19.9, 2.32, -6.1], [4.1, 2.9, 1.16], 41, 'Rinneralm'],
  'rinneralm-fianco': ['monte', [15.14, 1.78, -.57], [8.14, 2.64, 3.5], 49, 'Rinneralm'],
  'rinneralm-sbarco': ['monte', [4.25, 1.69, -3.49], [7.21, 2.71, 2.62], 51, 'Rinneralm'],
  'rinneralm-sala': ['monte', [4.91, 1.66, 2.14], [6.82, 1.73, 3.1], 57, 'Rinneralm'],
  calice: ['valle', [12.5, 2.4, -11.9], [5.5, 2.6, -4.6], 51, 'Malga Calice'],
  'calice-vetro': ['valle', [8, 2.05, -6.2], [5.5, 2.23, -4.7], 49, 'Malga Calice'],
  'calice-fronte': ['valle', [12, 4.1, 16], [1, 3.2, 0], 51, 'Malga Calice'],
  enzian: ['valle', [-1, 1.7, 24], [8, 2.4, 8], 52, 'Enzian'],
  'enzian-carrello': ['deposito', [-3.35, 2.92, 15.88], [-2.30, 2.47, 13.04], 42, 'Enzian'],
  'rinneralm-carrello': ['deposito', [3.38, 3.2, 14.74], [2.45, 2.78, 12.04], 43, 'Rinneralm'],
  'enzian-vetro': ['deposito', [6.8, 3.1, 19.5], [2, 3.55, 15], 51, 'Enzian'],
  'enzian-portoni': ['deposito', [16.6, 2.1, 13.7], [10, 2.23, 8.6], 51, 'Enzian'],
  rinneralm: ['deposito', [9, 3.2, 21], [0, 2.52, 13], 52, 'Rinneralm'],
  'rinneralm-vetro': ['deposito', [2.4, 2.77, 17.6], [-.3, 3.16, 14], 47, 'Rinneralm'],
  'rinneralm-portoni': ['deposito', [12, 2.1, 9.7], [5, 2.23, 4.6], 51, 'Rinneralm'],
})
// La biglietteria è a x=31 nel locale dell'ingresso. Il sesto argomento
// ferma la linea a un istante preciso per confrontare due fasi del gradino.
Object.assign(scene, {
  'scale-gemelle': ['ingresso', [26.50,1.58,11.86], [25.40,1.64,6.42], 55],
  'scale-vetro': ['ingresso', [24.10,1.03,9.82], [24.64,.75,8.05], 49],
  'scale-pettine': ['ingresso', [26.54,.59,9.03], [26.73,.27,7.77], 51],
  'scale-passo-a': ['ingresso', [26.61,1.24,7.60], [26.78,.97,5.87], 51, 'Racines-Giovo', 7.61],
  'scale-passo-b': ['ingresso', [26.61,1.24,7.60], [26.78,.97,5.87], 51, 'Racines-Giovo', 8.00],
  'scale-sbarco': ['ingresso', [25.35,7.78,-6.58], [25.52,5.92,-2.62], 57],
  'scale-vano': ['ingresso', [26.74,4.46,2.52], [26.74,6.18,-3.05], 58],
})
const [cartella = 'prove/uscite/stazioni', ...chieste] = process.argv.slice(2)
// Una vista libera: nome=Impianto/valle/x,y,z/x,y,z/fov (valle, monte, deposito, ingresso o salone).
const scelte = chieste.map(s => {
  const [nome, resto] = s.split('=')
  if (resto) { const [linea, dove, da, a, fov] = resto.split('/'); scene[nome] = [dove, da.split(',').map(Number), a.split(',').map(Number), +fov || 55, linea] }
  return nome
})
const nomi = scelte.length ? scelte : base
if (cartella === '--elenca') { console.log(Object.keys(scene).join(' ')); process.exit(0) }
for (const n of nomi) if (!Object.hasOwn(scene, n)) throw Error('Vista sconosciuta ' + n)
mkdirSync(cartella, { recursive: true })
const E = process.env
const browser = await puppeteer.launch({
  executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 300000,
  args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const p = await browser.newPage(), errori = [], t0 = Date.now()
  p.on('pageerror', e => errori.push(e.stack || e.message))
  p.on('console', m => {
    if ((m.type() === 'error' && !m.text().includes('Failed to load resource')) || /\[(fabbrica|ombre|folla|imbarco)\]/.test(m.text())) errori.push(m.text())
  })
  await p.setViewport({ width: +(E.L || 900), height: +(E.A || 600) })
  await p.goto('http://127.0.0.1:' + (E.PORTA || 5420) + '/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto')
  const dati = await p.evaluate(async (livello, linee) => {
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
      for (const { position: c } of locali.ingresso ? [locali.ingresso, locali.monte] : [locali.valle, locali.monte]) {
        const g = new T.PlaneGeometry(200, 200, 80, 80).rotateX(-Math.PI / 2)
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
  }, E.LIVELLO || 'alta', [...new Set(nomi.map(n => scene[n][4] || 'Racines-Giovo'))])
  console.log('Stazioni montate in', ((Date.now() - t0) / 1000).toFixed(1), 's', dati)
  const viste = {}
  for (const nome of nomi) {
    const { foto, ...misure } = await p.evaluate(q => window.vedi(q), scene[nome])
    if (errori.length) throw Error(errori.join('\n'))
    writeFileSync(join(cartella, nome + '.jpg'), Buffer.from(foto, 'base64'))
    viste[nome] = misure
    console.log(nome, misure.triangoli, 'triangoli,', misure.chiamate, 'chiamate')
  }
  writeFileSync(join(cartella, 'stazioni.json'), JSON.stringify({ origini: dati, viste }, null, 2))
} finally { await browser.close() }
