// PORTA=5420 CHROME=… node prove/gesti-npc.mjs prove/uscite/npc [selfie mangia boccone rebbi sorso balla]
// Stessa terrazza, stesse persone e stessi istanti su entrambi i rami. FOTOGRAMMI=12 per il film.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [cartella = 'prove/uscite/npc', ...scene] = process.argv.slice(2)
mkdirSync(cartella, {recursive: true})
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 600000, args: ['--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const page = await b.newPage()
  await page.setViewport({ width: +(process.env.L || 720), height: +(process.env.A || 480) })
  page.on('pageerror', e => console.error(e))
  page.on('console', m => { if (m.type() === 'error' || m.text().startsWith('[persone]')) console.error(m.text().slice(0, 400)) })
  await page.goto('http://127.0.0.1:' + (process.env.PORTA || 5410) + '/prove/persone-studio.html')
  await page.waitForFunction('window.pronto', { timeout: 180000 })
  const tempi = await page.evaluate(async () => {
    const { THREE, K, s } = ST
    const { Persone } = await import('/src/persone.js')
    const { terrazza } = await import('/src/terrazza.js')
    const nome = "Ratschingser Stub'n"
    const P = new Persone({ scena: s }, 'alta')
    const { G, S } = terrazza(nome, 15.5, 12.5, () => -.5)
    s.add(G)
    const tutti = S.gente
    const scelti = tutti.filter(d => d.fa === 'selfie' || d.fa === 'siede' && d.x < 0 || d.fa === 'balla' && !d.sul && !d.via).filter((d, i, a) =>
      d.fa !== 'balla' || a.filter(q => q.fa === 'balla').indexOf(d) < 3)
    const gente = scelti.map((d) => ({...d, seme: 134 + tutti.indexOf(d)*17, vicino: d.vicino === undefined ? undefined : scelti.indexOf(tutti[d.vicino])}))
    const g = P.gruppo({ G, nome, gente, musica: true })
    await g.attiva()
    if (!g.pronto) throw Error('Terrazza incompleta')
    g.eroe = { x: 16, y: 0, z: 20 }
    g.angolo = g.accolti = 0
    G.updateMatrixWorld(true)
    for (const f of S.fermi) if (f.x < -3 && f.z > 3 && f.y > .7) {
      const m = new THREE.Matrix4().makeRotationY(f.giro).setPosition(f.x, f.y, f.z)
      P.cose.metti(P.cose.prendi(f.tipo), m, f.pieno)
    }
    for (const p of g.gente) {
      p.liv = p.prima = 0
      p.mix = 1
      p.resto = 0
      p.dist = 1
      p.davanti = true
      const o = p.maglie[0] = new THREE.Mesh(K.cuci([{ ...p.spec, riga: p.riga }], 0), P.mat.m)
      o.customDepthMaterial = P.mat.d
      o.castShadow = o.receiveShadow = true
      o.frustumCulled = false
      G.add(o)
    }
    const trova = f => g.gente.find(p=>f(p.d))
    const chi = trova(d=>d.fa==='selfie' && d.m.tiene)
    const tavola = trova(d=>d.fa2==='mangia')
    const sorso = trova(d=>d.fa2==='parla')
    const balla = trova(d=>d.fa==='balla')
    const tempo = 46 - chi.corpo.s*3
    const fuoco = {
      selfie: [[3.76,1.43,5.51], -24, 1.64, .07, 36],
      mangia: [[tavola.d.x,1.05,tavola.d.z+.21], -43, 1.47, .23, 36],
      boccone: [[tavola.d.x-.035,1.103,tavola.d.z+.254], -56, .775, .153, 34],
      rebbi: [[tavola.d.x-.038,.866,tavola.d.z+.336], -37, .538, .51, 30],
      sorso: [[sorso.d.x,1.08,sorso.d.z-.16], 139, 1.55, .19, 36],
      balla: balla && [[balla.d.x,.98,balla.d.z], 15, 3.4, .04, 37]
    }
    let i = -61
    window.fotogramma = (t, nomi) => {
      while (i < Math.round(60*t)) {
        P.t = tempo + ++i / 60
        for (const p of g.gente) P.muovi(p, 1/60, i / 30 + 6, false, false)
      }
      return nomi.map(n => {
        if (!fuoco[n]) throw Error('Scena mancante ' + n)
        ST.scatta(...fuoco[n])
        return ST.r.domElement.toDataURL('image/jpeg',.94).split(',')[1]
      })
    }
    const k=tavola.corpo.s, durata = 6.2 + .14*k
    const taglio = (.19 - (tavola.t/durata + k)%1 + 1)%1 * durata
    // Fase reale, compresa la breve esitazione prevista da gestoTavola.
    // Parte dopo il secondo di assestamento delle molle delle mani.
    const inizio = tavola.t + 61/60
    const giro = Math.ceil(inizio/durata + k + .022*Math.sin(.81*inizio+k) - .08)
    const posa = u => {
      let t = (giro + u - k)*durata
      for (let j = 0; j < 6; j++) t = (giro + u - k - .022*Math.sin(.81*t+k))*durata
      return t - inizio
    }
    const boccone = [.36,.408,.446,.483,.509,.554,.611].map(posa)
    const rebbi = [.127,.23,.302,.329,.353,.579,.648].map(posa)
    return { boccone, rebbi, selfie:[.6,1.95,3.8,5.5,7.5,9.5], mangia:[taglio,taglio+.98,taglio+.31*durata,taglio+.54*durata], sorso:[.1,1,2,3,4,5,6,7,8,9], balla:[.05,.32,.6,.81,1.1,1.4] }
  })
  const riprese = new Map(), fps = +process.env.FOTOGRAMMI
  for (const n of scene.length ? scene : Object.keys(tempi)) {
    const istanti = fps ? Array.from({length: fps * 12}, (_, i) => i/fps) : tempi[n]
    istanti.forEach((t,i) => {
      if (!riprese.has(t)) riprese.set(t, [])
      riprese.get(t).push([n, n+'-'+String(i).padStart(3, '0')])
    })
  }
  for(const [t,list] of [...riprese].sort(([a],[b])=>a-b)) {
    const foto = await page.evaluate((t,l)=>window.fotogramma(t,l),t,list.map(([n])=>n))
    list.forEach(([,f],i) => writeFileSync(cartella+'/'+f+'.jpg',Buffer.from(foto[i],'base64')))
    console.log(t.toFixed(2), list.map(([,f])=>f).join(' '))
  }
} finally { await b.close() }
