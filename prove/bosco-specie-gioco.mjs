// Solo sui Mac, identico script sui due commit. PORTA=5410 CHROME=... node prove/bosco-specie-gioco.mjs prima
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const prefisso = process.argv[2] ?? 'specie'
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, protocolTimeout: 900000,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=' + (process.env.ANGOLO ?? 'metal')] })
try {
  const p = await b.newPage()
  const errori = []
  p.on('pageerror', e => errori.push(e.message))
  p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errori.push(m.text()) })
  await p.setViewport({ width: 1920, height: 1080 })
  await p.goto('http://127.0.0.1:' + (process.env.PORTA ?? 5410))
  await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 240000 })
  await p.evaluate(() => {
    const s = __s.scena
    s.scegli('ultra'); s.ingrandimento('spento'); s.bloccaQualita = true
    s.disegna = () => {}
    document.getElementById('giretto').click()
  })
  await p.waitForFunction("document.body.dataset.schermo === 'sci' && window.__s.S?.R?.extra", { timeout: 240000 })
  const vista = await p.evaluate(async () => {
    const sc = __s.scena, M = sc.ap
    __s.S.fase = 'foto'; sc.passo = () => {}
    if (sc.guardia) sc.guardia.spenta = true
    const x0 = -687, z0 = -626
    M.prepara(x0, z0); await M.pronto
    // Le stesse coordinate grezze su entrambe le versioni, dopo le esclusioni del gioco.
    const vivi = new Set(), chiave = (x, z) => Math.fround(x) + ',' + Math.fround(z)
    for (const f of M.boschi.foreste.values()) for (let k = 0; k < f.length; k += 5) vivi.add(chiave(f[k], f[k+2]))
    const alberi = [...M.alberiRilevati(x0-120, z0-120, 240)].filter(([x,z]) => vivi.has(chiave(x,z)))
    for (const [x,z,h,s] of alberi.sort((a,b) => Math.hypot(a[0]-x0,a[1]-z0)-Math.hypot(b[0]-x0,b[1]-z0))) {
      if (s !== 3 || h < 9 || h > 16) continue
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8, dx = Math.sin(a), dz = Math.cos(a)
        if (alberi.some(([u,v]) => {
          const t = (u-x)*dx + (v-z)*dz
          return t > 1 && t < 42 && Math.abs((u-x)*dz-(v-z)*dx) < 3
        })) continue
        if ([8,20,40].every(d => Math.abs(M.altezza(x+dx*d,z+dz*d)-M.altezza(x,z)) < d*.28)) return { x,z,h,dx,dz }
      }
    }
    throw Error('Nessuna latifoglia con vista libera')
  })
  console.log('Verificare stessa vista nei due log', vista)
  for (const d of [8,20,40,65]) {
    const { foto, ...dati } = await p.evaluate(async ({ x,z,h,dx,dz }, d) => {
      const sc = __s.scena, M = sc.ap, c = sc.c, u = x+dx*d, v = z+dz*d
      M.prepara(u,v); await M.pronto
      const y = M.altezza(u,v)+1.7
      c.position.set(u,y,v); c.fov = 62; c.near = .15; c.updateProjectionMatrix()
      c.lookAt(x,M.altezza(x,z)+h*.46,z); c.updateMatrixWorld()
      const { ARIA_BOSCO } = await import('/src/alberi.js')
      for (let i = 0; i < 6; i++) {
        M.aggiorna(c, { x:u,y,z:v }, 100+i*.1)
        ARIA_BOSCO.uChi.value.set(0,-1e4,0,0); sc.ritrae()
      }
      const { triangles, calls } = sc.r.info.render
      return { foto: sc.r.domElement.toDataURL(), triangles, calls, upscaling:sc.ingrandisce, larghezza:sc.r.domElement.width }
    }, vista, d)
    console.log(d, dati)
    writeFileSync(prefisso+'-'+d+'.png', Buffer.from(foto.split(',')[1], 'base64'))
  }
  if (errori.length) throw Error(errori.join('\n'))
} finally { await b.close() }
