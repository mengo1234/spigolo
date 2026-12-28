// PORTA=5420 CHROME=… node prove/imbarco-studio.mjs prove/uscite/impianti [blosegg enzian cabina]
// Per il confronto si lancia lo stesso file puntando Vite ai due rami, uno alla volta.
// RITORNO=1 segue la cabina fisica 2 sulla linea di discesa, quattro
// tempi per marciapiede riferiti alle stesse due soglie su entrambi i rami.
// CODA=1 guarda chi aspetta (non chi sale), a tempi diversi.
// FOTOGRAMMI=12 per una sequenza continua. STAZIONI=1 aggiunge gli edifici alla linea di prova.
// SCAMBIO=1 segue di lato le ante della cabina mentre gli sci passano di mano.
// PALMO=1..4 isola la presa dei quattro passeggeri in ordine di passaggio.
// Per lo studio le vetture sono sempre piene. SQUADRA=0,2,4 cerca una vera
// corsa vuota, in coppia o piena (sulle seggiole anche i codici 1 e 3).
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const squadra = process.env.SQUADRA === undefined ? null : Number(process.env.SQUADRA)
if (squadra !== null && (!Number.isInteger(squadra) || squadra < 0 || squadra > 4)) throw Error('SQUADRA da 0 a 4')
const palmo = Number(process.env.PALMO ?? 0)
if (!Number.isInteger(palmo) || palmo < 0 || palmo > 4) throw Error('PALMO da 1 a 4')
if (palmo && squadra !== null && squadra !== 4) throw Error('Per PALMO con occupazione reale usare SQUADRA=4')
const ritorno = process.env.RITORNO === '1'
if (ritorno && (palmo || squadra !== null || process.env.CODA)) throw Error('RITORNO fotografa la corsa naturale, senza PALMO, SQUADRA o CODA')
const scambio = process.env.SCAMBIO === '1' || palmo > 0
const [cartella = 'prove/uscite/impianti', ...nomi] = process.argv.slice(2)
mkdirSync(cartella, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 300000,
  args: ['--use-angle=' + (process.env.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const p = await browser.newPage()
  const errori = []
  p.on('pageerror', e => errori.push(e.message))
  p.on('console', m => {
    if (m.type() === 'error' && !m.text().includes('Failed to load resource') || /\[(imbarco|folla)\]/.test(m.text())) errori.push(m.text())
  })
  await p.setViewport({ width: +(process.env.L || (ritorno ? 800 : 600)), height: +(process.env.A || (ritorno ? 540 : 400)) })
  // Questa pagina espone Three su entrambi i rami senza avviare il mondo né creare un renderer.
  if (ritorno) p.setDefaultTimeout(180000)
  await p.goto('http://127.0.0.1:' + (process.env.PORTA || 5410) + '/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto')
  await p.evaluate(async (conStazioni, scambio, palmo, livello, dita, squadra, ritorno) => {
    const { metti } = await import('/src/qualita.js')
    metti(livello)
    document.body.replaceChildren()
    const T = window.THREE
    const chi = squadra === null ? null : await import('/src/chi-sale.js')
    const { Impianti, inStazione } = await import('/src/impianti.js')
    const { folla } = await import('/src/folla.js')
    const { apriOfficina } = await import('/src/officina.js')
    const { materiaGente } = await import('/src/attrezzi-gente.js')
    apriOfficina()
    await Promise.all([folla(), materiaGente().userData.pronta])
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    r.setSize(innerWidth, innerHeight)
    r.toneMapping = T.ACESFilmicToneMapping
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFShadowMap
    const gl = r.getContext()
    r.debug.onShaderError = (g, programma, v, f) => {
      throw Error([g.getProgramInfoLog(programma), g.getShaderInfoLog(v), g.getShaderInfoLog(f)].join('\n'))
    }
    const scena = new T.Scene(), camera = new T.PerspectiveCamera(33, innerWidth / innerHeight, .06, 42)
    scena.background = new T.Color(0x9db8d3)
    const sole = new T.DirectionalLight(0xffefd7, 3.2)
    sole.castShadow = true
    sole.shadow.mapSize.set(768, 768)
    Object.assign(sole.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, far: 32 })
    sole.shadow.camera.updateProjectionMatrix()
    sole.shadow.normalBias = .018
    sole.shadow.bias = -.00024
    const neve = new T.Mesh(new T.PlaneGeometry(64, 64), new T.MeshStandardMaterial({ color: 0xe7eef6, roughness: .92 }))
    neve.rotation.x = -Math.PI / 2
    neve.receiveShadow = true
    scena.add(sole, sole.target, neve, new T.HemisphereLight(0xc3d8f8, 0xdbe3ed, 1.65))
    const impianti = new Impianti(scena, () => 0)
    const L = 150, linee = { blosegg: ['Blosegg', 2], enzian: ['Enzian', 8], cabina: ['Racines-Giovo', 8] }
    let gruppo
    window.prepara = async id => {
      if (gruppo) scena.remove(gruppo)
      gruppo = new T.Group()
      scena.add(gruppo)
      const [nome, posti] = linee[id], cabina = id === 'cabina'
      const imp = {
        nome, posti, L, sempre: window.piena, tipo: cabina ? 'cabinovia' : 'seggiovia', pali: [],
        punto: s => [0, s], giro: () => 0, suolo: () => 0, quota: () => inStazione(imp),
        proietta: (x, z) => [Math.max(0, Math.min(L, z)), x],
      }
      imp.sempre = squadra === null && !ritorno
      impianti.monta(imp, gruppo)
      if (conStazioni) for (const capo of ['valle', 'monte']) gruppo.add(impianti.posaStazione(imp, capo))
      else if (id === 'enzian') imp.nastro = { y: 0, zN: 7.4 }
      await folla()
      if (!imp.vivi || !imp.gente.length) throw Error('Figuranti assenti su ' + nome)
      await imp.vivi.pronti
      if (cabina && imp.vivi.piedi.length !== 8) throw Error('Camminate incomplete')
      const fila = imp.vivi.gente[0], K = imp.corsa, m = new T.Matrix4()
      let corsa = cabina ? K.n : K.n - 1
      if (chi) {
        while (corsa < K.n+500 && chi.equipaggio(imp,corsa) !== squadra) corsa++
        if (chi.equipaggio(imp,corsa) !== squadra) throw Error('Squadra '+squadra+' assente su '+nome)
      }
      let ombra = 0, colore = 0
      if (fila) {
        fila.onBeforeShadow = () => ombra++
        fila.onBeforeRender = () => colore++
      }
      // K.dove riceve t + i*K.ogni. Seguendo i=2 sulla seconda
      // rettilinea si torna da K.a verso K.da, dopo la curva a monte.
      const veicolo = 2
      const ritorna = s => K.quando(K.lungo + K.semi + K.a - s) - veicolo*K.ogni
      const soglia = valle => valle ? 1.2 : L+.2
      function tempiRitorno(valle) {
        const vecchia = ritorna(valle ? -.2 : L-1.2) - ritorna(soglia(valle))
        return [-.3, .3, vecchia+.3, valle ? 3 : -3].sort((a,b) => a-b)
      }
      let prima
      window.scatta = async (valle, dt, misura) => {
        const s = ritorno ? soglia(valle) : cabina ? (valle ? -.2 : L - 1.2) : (valle ? Math.max(.5, K.da) : Math.min(L - .5, K.a))
        const t = (ritorno ? ritorna(s) : corsa*K.ogni + K.quando(s-K.da)) + dt
        const zRitorno = ritorno ? K.a + K.lungo + K.semi - K.dove(t + veicolo*K.ogni)[0] : 0
        const x = cabina ? 3.45 : posti === 2 ? 2.5 : 3.4, mira = s + (cabina ? 1.05 : .06) * (valle ? -1 : 1)
        const bersaglio = new T.Vector3(x, cabina ? 1.1 : .97, mira)
        camera.position.copy(bersaglio).add(new T.Vector3(...(cabina ? [7.8, .68, 1.48] : posti === 2 ? [2.78, .35, 3.06] : [3.05, .56, 4.12])))
        if (ritorno) {
          // L'anta della cabina che scende si trova sul lato -x. Nei
          // fotogrammi della presa l'inquadratura include il portasci.
          const presa = Math.abs(dt) > 2.5
          bersaglio.set(presa ? -3.84 : -3.18, presa ? 1.2 : 1.04, zRitorno)
          // La rete delimita il lato di valle. Fotografiamo dal corridoio
          // e guardiamo verso il centro del varco, fra due pilastri.
          camera.fov = valle ? 51 : 33
          camera.updateProjectionMatrix()
          if (valle) camera.position.set(-5.48,2.27,zRitorno+(zRitorno>0?-2.65:2.65))
          else camera.position.copy(bersaglio).add(new T.Vector3(-4.75,.52,presa ? -2.05 : .97))
        } else if (cabina && scambio) {
          bersaglio.set(3.92, 1.31, s + dt * K.passo(s))
          camera.position.copy(bersaglio).add(new T.Vector3(4.65, .68, valle ? 1.28 : -1.28))
        }
        camera.lookAt(bersaglio)
        sole.position.copy(bersaglio).add(new T.Vector3(ritorno ? -7 : 7, 8, 5))
        sole.target.position.copy(bersaglio)
        neve.position.z = s
        impianti.guarda(camera)
        // Un solo tratto di fune sulla scena. Il calcolo di tutte le istanze rimane quello del gioco.
        impianti.davanti = (x, y, z) => ritorno
          ? x < 0 && Math.abs(z - zRitorno) < 4
          : x > 0 && Math.abs(z - s) < (palmo ? 6 : 5)
        impianti.muoviLinea(imp, ...camera.position.toArray(), t)
        if (!conStazioni) imp.vivi.addetto.visible = false
        if (!cabina && imp.vivi.filaVicina?.pronta) {
          await imp.vivi.filaVicina.pronta
          impianti.muoviLinea(imp, ...camera.position.toArray(), t)
          if (!conStazioni) imp.vivi.addetto.visible = false
        }
        const paia = imp.vivi.portasci?.coppie.map(c => c.o) ?? []
        const su = [...imp.veicoli, ...imp.gente, ...imp.vivi.gente, ...paia]
        for (const o of su) for (let k = 0; k < o.count; k++) {
          o.getMatrixAt(k, m)
          if (!m.elements.every(Number.isFinite)) throw Error('Istanza non valida su ' + nome)
        }
        if (chi && misura) {
          const attesa = (valle ? dt>0 : dt<0) ? squadra : 0
          // Controlla soltanto il veicolo che attraversa la soglia d'imbarco.
          // In curva la vettura precedente può essere ancora nell'inquadratura.
          const alVarco = o => {
            let n = 0
            for (let k=0;k<o.count;k++) {
              o.getMatrixAt(k,m)
              if (Math.abs(m.elements[14]-s)<.055 && m.elements[12]>0) n++
            }
            return n
          }
          if (alVarco(imp.veicoli[0]) !== 1) throw Error('Vettura non individuata al passaggio')
          const presenti = imp.gente.filter(o => alVarco(o))
          if (presenti.length !== Number(attesa>0) || (presenti[0]?.userData.squadra ?? 0) !== attesa) {
            throw Error('Squadra diversa dal programma alla corsa '+corsa+' a '+dt)
          }
        }
        if (!imp.veicoli[0].count) throw Error('Manca il veicolo a ' + dt)
        if (cabina && palmo) {
          const indice = [3, 1, 2, 0][palmo - 1]
          const persona = imp.vivi.piedi[indice]
          const zone = persona.userData.con.userData.zone
          const fine = zone.findLastIndex(t => t >> 6 === 8)
          persona.updateMatrix()
          persona.getVertexPosition(fine, bersaglio)
          bersaglio.lerp(persona.getVertexPosition(fine - 27, new T.Vector3()), .5).applyMatrix4(persona.matrix)
          camera.position.copy(bersaglio).add((dita ? new T.Vector3(.285, -.08, .51) : new T.Vector3(-.88, .16, .45)).applyQuaternion(persona.quaternion))
          camera.lookAt(bersaglio)
          sole.position.copy(bersaglio).add(new T.Vector3(-6, 8, 4).applyQuaternion(persona.quaternion))
          sole.target.position.copy(bersaglio)
        }
        const coppie = imp.vivi.portasci?.coppie
        if (coppie?.[0].vicini) {
          // Il primo passaggio ha trovato il guanto. Ora la distanza è quella
          // della camera di dettaglio. Teniamo fermo l'orologio fino all'arrivo dello stampo.
          impianti.guarda(camera)
          impianti.muoviLinea(imp, ...camera.position.toArray(), t)
          await Promise.all(coppie.flatMap(c => Object.values(c.vicini).map(v => v.pronto)))
          await Promise.all(coppie.flatMap(c => [c.abito?.pronto, c.ritorno?.abito?.pronto]))
          impianti.muoviLinea(imp, ...camera.position.toArray(), t)
          if (!conStazioni) imp.vivi.addetto.visible = false
        }
        // Contare i dettagli prima di nascondere le altre persone per la foto.
        const dettagli = coppie?.filter(c => c.primo?.visible) ?? []
        if (cabina && palmo) {
          const indice = [3, 1, 2, 0][palmo - 1]
          const persona = imp.vivi.piedi[indice], c = coppie[indice]
          if (c.vicini && livello === 'leggera') {
            // Anche quando il guanto inquadrato non è il più vicino, un solo
            // stampo deve occupare la posizione più vicina fra le quattro.
            const posti = coppie.map(q => ({
              paio: q, distanza: new T.Vector3().setFromMatrixPosition(q.posa).distanceTo(camera.position),
            }))
            if (posti.length !== 4 || posti.some(p => !Number.isFinite(p.distanza) || !Number.isFinite(p.paio.d2))) {
              throw Error('Posizioni dei quattro sci incomplete a ' + dt)
            }
            posti.sort((a, b) => a.distanza - b.distanza || a.paio.giacca - b.paio.giacca)
            const { paio, distanza } = posti[0]
            if (distanza > 1.8 || dettagli.length !== 1 || dettagli[0] !== paio ||
              paio.primo !== paio.vicini.compatto?.o || !paio.primo.matrix.equals(paio.posa)) {
              throw Error('Atteso solo il paio della giacca ' + paio.giacca + ' a ' + distanza + ' m, tempo ' + dt)
            }
          } else if (c.vicini && !c.primo?.visible) throw Error('Paio di dettaglio assente sul guanto ' + palmo + ' a ' + dt)
          gruppo.traverse(o => {
            if (o.isMesh && o !== persona && o !== (c.primo?.visible ? c.primo : c.o)) o.visible = false
          })
        }
        r.render(scena, camera)
        if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Errore WebGL su ' + nome)
        for (const q of r.info.programs) if (!gl.getProgramParameter(q.program, gl.LINK_STATUS)) throw Error('Programma non collegato su ' + nome)
        if (fila?.visible && (!ombra || !colore)) throw Error('Disegno incompleto della fila')
        const dati = { dt, file: fila?.count, aPiedi: imp.vivi.piedi.filter(o => o.visible).length, aBordo: imp.gente.some(o=>o.userData.squadra) ? imp.gente.reduce((n,o)=>n+o.count,0) : imp.gente.at(-1).count, triangoli: r.info.render.triangles }
        if (ritorno) {
          const vettura = imp.veicoli[0]
          if (vettura.count !== 1 || imp.chi[0] !== veicolo) throw Error('Cabina 2 assente sulla linea di discesa a ' + dt)
          vettura.getMatrixAt(0,m)
          if (Math.abs(m.elements[12]+2.5)>.001 || Math.abs(m.elements[14]-zRitorno)>.001) throw Error('Posizione della cabina 2 incoerente a ' + dt)
          const passeggeri = (imp.vivi.ritorno ?? []).filter(o => o?.visible)
          Object.assign(dati, { veicolo, t, s:zRitorno, camera:camera.position.toArray(), bersaglio:bersaglio.toArray(),
            aPiedi:passeggeri.length, seduti:imp.carichi[0], inSpalla:passeggeri.filter(o => o.geometry === o.userData.con || o.geometry === o.userData.spalla).length })
        }
        if (chi) Object.assign(dati, {corsa, squadra})
        if (fila) {
          dati.filaVicina = !!imp.vivi.filaVicina?.o?.visible
          if (dati.filaVicina) dati.file++
        }
        if (cabina) dati.imbottiti = (ritorno ? imp.vivi.ritorno ?? [] : imp.vivi.piedi).filter(o => o?.visible && o.userData.senza.userData.manica).length
        if (paia.length) {
          dati.dettagli = dettagli.length
          dati.giacche = dettagli.map(c => c.giacca)
          dati.paia = paia.reduce((n, o) => n + o.count, 0) + dati.dettagli
          // Gli sci leggeri in spalla sono inclusi nella maglia del corpo.
          if (ritorno) dati.paia += (imp.vivi.ritorno ?? []).filter(o => o?.visible && o.geometry === o.userData.con).length
          if (!ritorno) dati.inSpalla = imp.vivi.piedi.filter(o => o.visible && (o.geometry === o.userData.con || coppie.some(c => c.spalla === o.geometry))).length
        }
        if (misura) {
          const pixel = new Uint8Array(innerWidth * innerHeight * 4)
          gl.readPixels(0, 0, innerWidth, innerHeight, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
          if (dt < 0) prima = pixel
          else {
            let differenza = 0
            for (let i = 0; i < pixel.length; i++) differenza += Math.abs(pixel[i] - prima[i])
            dati.saltoRGB = +(differenza / (innerWidth * innerHeight * 3)).toFixed(3)
          }
        }
        return [r.domElement.toDataURL('image/jpeg', .94).split(',')[1], dati]
      }
      window.coda = (t) => {
        const s = Math.max(.5, K.da), b = new T.Vector3(cabina ? 3.45 : posti === 2 ? 2.5 : 3.4, 1.05, s - 5)
        camera.position.set(b.x + 5.2, 1.7, b.z + 6.5); camera.lookAt(b); sole.position.set(b.x + 7, 9, b.z - 5); sole.target.position.copy(b); neve.position.z = s
        impianti.guarda(camera); impianti.davanti = (x, y, z) => x > 0 && Math.abs(z - s) < 14; impianti.muoviLinea(imp, ...camera.position.toArray(), K.T + t); r.render(scena, camera)
        return r.domElement.toDataURL('image/jpeg', .94).split(',')[1]
      }
      return { nome, ...(ritorno && { valle:tempiRitorno(true), monte:tempiRitorno(false) }), attributi: fila && Object.keys(fila.geometry.attributes).length + 4, limite: gl.getParameter(gl.MAX_VERTEX_ATTRIBS) }
    }
  }, process.env.STAZIONI === '1', scambio, palmo, process.env.LIVELLO || 'alta', process.env.DITA === '1', squadra, ritorno)
  if (process.env.CODA) await p.evaluate(() => { window.piena = true })
  const fps = Number(process.env.FOTOGRAMMI || 0)
  for (const id of ritorno ? ['cabina'] : nomi.length ? nomi : ['blosegg', 'enzian', 'cabina']) {
    const studio = await p.evaluate(id => window.prepara(id), id)
    console.log(studio)
    if (process.env.CODA) { for (const t of [20, 21.2, 22.4, 23.6, 24.8, 26]) { writeFileSync(cartella + '/' + id + '-coda-' + t + '.jpg', Buffer.from(await p.evaluate((q) => window.coda(q), t), 'base64')); if (errori.length) throw Error(errori.join('\n')) } continue }
    for (const valle of [false]) {
      const nome = id + (ritorno ? '-ritorno' : '') + (squadra === null ? '' : '-squadra'+squadra) + (palmo ? '-palmo' + palmo : '') + (valle ? '-valle' : '-monte')
      const confine = .001
      const pose = id === 'cabina' ? (scambio ? [5.06, 4.52, 3.64, 2.73, 2.11, 1.81, 1.49, .85] : [3.3, 1.64, .48]) : (valle ? [.83, .29] : [1.32, .51])
      const tempi = [-confine, confine, ...pose.map(t => valle ? -t : t)]
      if (ritorno) tempi.splice(0,tempi.length,...studio[valle ? 'valle' : 'monte'])
      else if (id === 'cabina' && palmo) {
        const [da, a] = (valle
          ? [[1.55, 2.60], [2.61, 3.44], [3.37, 4.85], [4.67, 5.89]]
          : [[1.80, 2.81], [2.60, 3.37], [3.17, 4.23], [4.43, 5.76]])[palmo - 1]
        tempi.length = 0
        const n = fps ? Math.ceil(fps * (a - da)) : 5
        for (let i = 0; i <= n; i++) tempi.push((valle ? -1 : 1) * (da + (a - da) * i / n))
      } else if (fps) for (let i = 1; i < pose[0] * fps; i++) tempi.push((valle ? -i : i) / fps)
      tempi.splice(0,tempi.length,...Array.from({length:60},(_,i)=>(i-29.5)/60))
      const dati = []
      for (const [i, dt] of tempi.entries()) {
        const [foto, misure] = await p.evaluate((v, d, m) => window.scatta(v, d, m), valle, dt, Math.abs(dt) === confine)
        if (errori.length) throw Error(errori.join('\n'))
        writeFileSync(cartella + '/' + nome + '-' + String(i).padStart(3, '0') + '.jpg', Buffer.from(foto, 'base64'))
        dati.push(misure)
      }
      console.log(nome, dati)
      writeFileSync(cartella + '/' + nome + '.json', JSON.stringify(dati, null, 2))
    }
  }
} finally { await browser.close() }
