// node strumenti/turno-pc.mjs uccelli --minuti 5 -- node prove/uccelli-foto.mjs <cartella> [forme|foglio|vicino] [specie,…]
// Apre da sé Vite e Chrome: ogni uccello fermo, in volo, all'appoggio, e a 2, 10 e 40 metri accanto a una persona.
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const [, , cartella = 'prove/uscite/uccelli', cosa = 'forme', quali = 'corvoImperiale,perniceBianca,cinciaCiuffo,gipeto,galloForcello,picchioNero,nocciolaia,civettaCapogrosso'] = process.argv; mkdirSync(cartella, { recursive: true })
const v = await createServer({ server: { port: 0, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' }); await v.listen(); const porta = v.httpServer.address().port
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
let errori = 0
try {
  const p = await b.newPage(); await p.setViewport({ width: cosa === 'foglio' ? 1140 : 780, height: 600 }); p.on('pageerror', (e) => { errori++; console.log('ERR', e.message) }); p.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/404|GPU stall|non-indexed/.test(m.text()) && (/Shader Error/.test(m.text()) && errori++, console.log(m.text().slice(0, 900))))
  await p.goto(`http://127.0.0.1:${porta}/prove/alberi-banco.html?livello=ultra`); await p.waitForFunction('window.pronto', { timeout: 200000 })
  await p.evaluate(async () => { // il banco del bosco vero: qui si aggiungono solo gli uccelli, la neve sotto e un ramo
    const THREE = await import('/prove/uccelli-tre.js'), { Disegno, scaricaAnimale } = await import('/src/animali-disegno.js'), { SPECIE_UCCELLI } = await import('/src/uccelli-specie.js'), { Pennuto, ombraSotto } = await import('/src/uccelli-volo.js'), { Ombre, Tracce, IMPRONTA } = await import('/src/animali-tracce.js')
    const s = B.scena, suolo = () => 0, D = window.D = new Disegno(s), ombre = new Ombre(s, suolo), tracce = new Tracce(s, new THREE.Vector3(-0.56, 0.47, 0.68).normalize(), suolo), ramo = new THREE.Group(), R = Math.PI / 180; pianta([])
    s.traverse((o) => { if (o.isDirectionalLight && o.shadow) { Object.assign(o.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); o.shadow.camera.updateProjectionMatrix() } })
    { const b = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.15, 1, 12), new THREE.MeshStandardMaterial({ color: 0x4b3a2c, roughness: 0.95 })); b.rotation.z = Math.PI / 2; b.castShadow = b.receiveShadow = true; ramo.add(b); s.add(ramo) }
    window.carica = async (n) => { if (!D.specie.has(n)) D.aggiungi(await scaricaAnimale(n, '/uccelli/'), SPECIE_UCCELLI[n]); return D.specie.get(n) }
    /** f: { specie, az, d, y, alzo, fov, prop: {…}, alto, rot, ramo: raggio del ramo, persona, orme } */
    window.scatta = async (f) => {
      const { az = 60, d = 2, y = 0.2, alzo = 0.12 } = f, z = Math.max(1, 1.2 / d), fov = 2 * Math.atan(Math.tan((f.fov ?? 38) * R / 2) / z) / R, a = az * R, q = f; D.comincia(0, 0, 0); ombre.comincia(); ramo.visible = false; tracce.n = tracce.i = 0; omino(f.persona ?? -1e4, 0, 0)
      const X = await carica(q.specie), C = new Pennuto(X.O); C.t = 3; C.w = 0; Object.assign(C, q.prop ?? {}); const base = q.alto ?? 0; C.posa(q.x ?? 0, 0, (q.rot ?? 0) * R, base + (q.volo ? 0 : X.O.alto)); D.metti(X, C, d); if (!q.volo && !q.ramo) ombraSotto(ombre, C, Math.min(d, 30))
      if (q.ritto) { ramo.visible = true; ramo.rotation.z = Math.PI / 2; ramo.position.set(0, base, q.ramo); ramo.children[0].scale.set(q.ramo, 2.4, q.ramo) } else if (q.ramo) { ramo.rotation.z = 0; ramo.visible = true; ramo.position.set(0, base - q.ramo, 0); ramo.children[0].scale.set(q.ramo, 1.2, q.ramo) }
      if (q.orme) for (let i = 1; i < 9; i++) tracce.metti(IMPRONTA.uccello, (i % 2 ? 1 : -1) * X.O.r[25 * 3], -i * X.O.alto * 0.42, X.S.orma, 0, 0.25); tracce.g.instanceCount = tracce.n; tracce.aggiorna()
      D.finisci(); ombre.finisci(); const D_ = d * z, m = [f.bx ?? 0, y, f.bz ?? 0]; guarda(m[0] + Math.sin(a) * D_, m[1] + alzo * D_, m[2] + Math.cos(a) * D_, ...m, fov); return document.getElementById('c')
    }
    window.foglio = async (celle, col, w, h) => {
      const f = document.createElement('canvas'); f.width = col * w; f.height = Math.ceil(celle.length / col) * h; const g = f.getContext('2d')
      for (let i = 0; i < celle.length; i++) { const x = (i % col) * w, y = Math.floor(i / col) * h; g.drawImage(await scatta(celle[i]), x, y, w, h); g.font = '600 15px sans-serif'; g.fillStyle = '#000a'; g.fillRect(x, y, g.measureText(celle[i].et ?? '').width + 12, 22); g.fillStyle = '#fff'; g.fillText(celle[i].et ?? '', x + 6, y + 16) }
      return f.toDataURL('image/jpeg', 0.9)
    }
  })
  const M = { corvoImperiale: 0.62, gipeto: 1.12, perniceBianca: 0.34, cinciaCiuffo: 0.115, galloForcello: 0.53, picchioNero: 0.46, nocciolaia: 0.33, civettaCapogrosso: 0.25 }, A = { corvoImperiale: 1.32, gipeto: 2.62, perniceBianca: 0.57, cinciaCiuffo: 0.18, galloForcello: 0.73, picchioNero: 0.71, nocciolaia: 0.52, civettaCapogrosso: 0.54 }, RAMO = { corvoImperiale: 0.022, gipeto: 0.05, perniceBianca: 0.02, cinciaCiuffo: 0.0045, galloForcello: 0.025, picchioNero: 0.14, nocciolaia: 0.012, civettaCapogrosso: 0.014 }, fermo = { zampe: 1, aperte: 0 }, vola = { zampe: 0, aperte: 1 }
  for (const n of quali.split(',')) {
    const l = M[n], k = A[n], ph = (q, et) => ({ specie: n, volo: true, alto: 0.6 + k * 1.4, y: 0.6 + k * 1.4, d: k * 1.35, et: `${n} · ${et}`, ...q })
    const F = [{ specie: n, prop: fermo, az: 75, d: l * 2.3, y: l * 0.24, alzo: 0.10, et: `${n} · fermo di lato` }, { specie: n, prop: { ...fermo, gYaw: 0.5 }, az: 25, d: l * 2.2, y: l * 0.24, alzo: 0.10, et: 'fermo, tre quarti' }, { specie: n, prop: fermo, az: 80, d: l * 0.85, y: l * 0.42, bz: l * 0.30, alzo: 0.06, et: 'testa' }, { specie: n, prop: fermo, az: 160, d: l * 2.2, y: l * 0.24, alzo: 0.35, et: 'da dietro' },
      ph({ prop: vola, az: 180, alzo: 0.75 }, 'plana, da sopra'), ph({ prop: vola, az: 20, alzo: -0.75 }, 'plana, da sotto'), ph({ prop: { ...vola, batte: 1, w: 1.4 }, az: 50, alzo: 0.12 }, 'ali in alto'), ph({ prop: { ...vola, batte: 1, w: 4.6 }, az: 50, alzo: 0.12 }, 'ali in basso'),
      { specie: n, prop: { ...fermo, presa: 1 }, ramo: RAMO[n], alto: 1.4, az: 60, d: l * 2.0, y: 1.4 + l * 0.2, alzo: 0.06, et: 'sul ramo' }, { specie: n, prop: { ...fermo, presa: 1 }, ramo: RAMO[n], alto: 1.4, az: 40, d: l * 0.75, y: 1.4 + l * 0.03, alzo: 0.1, et: 'le dita' }, { specie: n, prop: { ...fermo, falcata: l * 0.18, passi: 0.8 }, orme: true, az: 70, d: l * 2.6, y: l * 0.16, bz: -l * 0.3, alzo: 0.35, et: 'cammina' }, ph({ prop: { zampe: 1, aperte: 1, batte: 0.6, w: 0.6, coda: 1, becca: 0.5 }, az: 60, alzo: 0.05 }, 'sta per posarsi')]
    if (n === 'picchioNero') { const t = (g, q) => ({ specie: n, ritto: true, ramo: RAMO[n], alto: 1.2, prop: { ...fermo, presa: 0.55, parete: 1, gSu: -1.0, ...g }, d: l * 2.2, y: 1.2 + l * 0.12, alzo: 0.02, ...q }); F.splice(0, 1, t({}, { az: 262, et: `${n} · sul tronco` })); F.splice(8, 3, t({ gSu: -1.62 }, { az: 235, et: 'batte' }), t({}, { az: 250, d: l * 0.9, y: 1.2, et: 'le dita e la coda' }), t({ gYaw: 0.8 }, { az: 200, et: 'da dietro, guarda di lato' })) }
    const G = [2, 10, 40].flatMap((d) => [{ specie: n, prop: fermo, persona: 0.75, bx: 0.3, az: 8, d, y: 0.8, alzo: 0.02, fov: d === 2 ? 55 : d === 10 ? 20 : 6, et: `${n} · a ${d} m, fermo${d > 2 ? ' (ingrandito)' : ''}` }, { specie: n, prop: fermo, persona: 0.75, bx: 0.3, az: 8, d, y: 0.8, alzo: 0.02, fov: 55, et: `a ${d} m, come si vede` }])
    const V = [{ specie: n, prop: fermo, az: 72, d: l * 0.62, y: l * 0.44, bz: l * 0.30, alzo: 0.05, et: `${n} · testa` }, { specie: n, prop: fermo, az: 28, d: l * 1.0, y: l * 0.26, bz: l * 0.12, alzo: 0.05, et: 'petto e collo' }, { specie: n, prop: fermo, az: 95, d: l * 1.0, y: l * 0.28, bz: -l * 0.08, alzo: 0.15, et: 'spalla e ala chiusa' }, { specie: n, prop: fermo, az: 268, d: l * 1.3, y: l * 0.26, alzo: 0.1, et: 'dal lato in ombra' },
      ph({ prop: vola, az: 178, alzo: 1.6, d: k * 1.05 }, 'ali e coda aperte'), ...[0.4, 1.6, 2.8, 4.0, 5.2].map((w) => ph({ prop: { ...vola, batte: 0.9, w }, az: 62, alzo: 0.18, d: k * 1.15 }, `battuta ${w}`)), ph({ prop: vola, az: 30, alzo: -0.9, d: k * 0.8 }, 'zampe raccolte'), { specie: n, prop: { ...fermo, gonfia: 1 }, az: 50, d: l * 0.8, y: l * 0.08, alzo: 0.1, et: 'zampe e calzoni' }]
    const url = await p.evaluate((c, col, w, h) => foglio(c, col, w, h), cosa === 'forme' ? F : cosa === 'vicino' ? V : G, cosa === 'foglio' ? 2 : 4, cosa === 'foglio' ? 760 : 520, 400); writeFileSync(`${cartella}/${n}-${cosa}.jpg`, Buffer.from(url.split(',')[1], 'base64')); console.log(n, 'fatto')
  }
  console.log(JSON.stringify(await p.evaluate(() => [...D.specie].map(([n, X]) => [n, X.F.lod]))), errori, 'errori')
} finally { await b.close(); await v.close() }
process.exit(errori ? 1 : 0)
