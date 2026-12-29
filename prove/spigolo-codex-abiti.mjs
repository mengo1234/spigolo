// Corpi e abiti da soli, con la luce del gioco, senza caricare il gioco: PORTA=5431 node prove/spigolo-codex-abiti.mjs prima|dopo [pista|sala …]
// pista: sciatore, sciatrice 43, snowboarder e un bambino, fermi e in curva, col corpo vero a 10 m, 2 m e 50 cm (inquadratura) e la sagoma leggera. sala: divisa, cameriera, cameriere e ospiti seduti.
// Stessa posa e stessa camera nelle due versioni. In USCITE/codex-corpi-studio/<versione>-<nome>.jpg; confronto con strumenti a parte.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const [versione, ...parti] = process.argv.slice(2), E = process.env, DOVE = join(E.USCITE ?? 'prove/uscite', 'codex-corpi-studio'); mkdirSync(DOVE, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), errori = []
const pagina = async (nome) => {
  const p = await b.newPage(); await p.setViewport({ width: 720, height: 800 }); p.setDefaultTimeout(240000)
  p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errori.push(m.text().slice(0, 400)))
  await p.evaluateOnNewDocument(() => { window.__gente = 'ultra'; let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647 })
  await p.exposeFunction('salva', (n, foto) => { writeFileSync(join(DOVE, `${versione}-${n}.jpg`), Buffer.from(foto, 'base64')); console.log(versione, n) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/prove/${nome}.html`); await p.waitForFunction('window.pronto'); return p
}
const vuole = (n) => !parti.length || parti.includes(n)
try {
  if (vuole('pista')) await (await pagina('gente')).evaluate(async () => {
    const { A, F, S, x0, y0, z0 } = window.palestra, C = A.corpi, K = await import('/src/persone-corpo.js'), { QUALITA } = await import('/src/persone.js'); S.scegli('ultra'); C.qualita('ultra'); K.misure(QUALITA.ultra); await Promise.all([K.caricaTrame(), K.carica()]); for (const n of A.lista) A.spegni(n)
    const T = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => [i, F.corporatura(i)]), trova = (f) => A.lista.find((n) => f(F.corporatura(n.i, n.taglia))), chi = { sciatore: trova((c) => !c.donna && !c.tavola && !c.bimbo), sciatrice: A.lista.find((n) => n.i === 43) ?? trova((c) => c.donna && !c.tavola && !c.bimbo), snowboarder: trova((c) => c.tavola && !c.bimbo), bambino: trova((c) => c.bimbo) }
    for (const [nome, n] of Object.entries(chi)) if (n) {
      const c = F.corporatura(n.i, n.taglia), k = c.bimbo ? 0.73 : 1
      for (const [posa, curva, uovo] of [['fermo', 0, 0], ['curva', 0.75, 0], ['raccolto', 0, 0.9]]) {
        A.parte(n, 0, 10, A.livello(n)); n.vivo = n.g.visible = true; Object.assign(n, { giu: 0, fai: 'riposa', vc: 8, v: 8, x: x0, z: z0, alto: 0, curva: 0, spinta: 0, plow: 0, frenata: 0 }); A.posa(n, x0, z0, 0); n.corpo.rotation.set(0, 0, 0); n.corpo.scale.x = 1; n.maglie[0].morphTargetInfluences.fill(0); A.muovi(n, curva, 0, 0, uovo); C.giro = 0; n.stoffa = c
        if (!C.pronti.has(n)) await C.cuci(n); await C.pronti.get(n).rifinisci()
        // [nome, distanza vera per il livello, distanza e campo della camera, quota, azimut]
        for (const [v, d, dc, campo, q, az] of [['10m', 10, 10, 13, 0.85, 145], ['2m', 2.4, 2.4, 46, 0.85, 145], ['50cm-dietro', 1.2, 1.2, 28, 0.93, 150], ['50cm-davanti', 1.2, 1.2, 28, 1.1, 25], ['50cm-gambe', 1.2, 1.2, 28, 0.42, 130], ['leggera', 16, 10, 11.5, 0.85, 145]]) {
          if (v !== 'leggera') { for (let j = 0; j < 30; j++) { C.veste(n, c, d, 1 / 60); C.fine() } if (!n.corpoVero) throw Error('senza corpo ' + nome) } else { C.svesti(n); n.maglie[0].parent.visible = true }
          const a = az / 57.2958, y = y0 + q * k; S.r.setPixelRatio(1); S.r.setSize(720, 800, false); S.c.fov = campo; S.c.near = 0.04; S.c.aspect = 0.9; S.c.updateProjectionMatrix(); S.c.up.set(0, 1, 0); S.c.position.set(x0 + Math.sin(a) * dc, y + dc * 0.1, z0 + Math.cos(a) * dc); S.c.lookAt(x0, y, z0); S.mondo.aggiorna(S.c, S.casa, S.t); n.g.updateWorldMatrix(true, true); S.r.render(S.s, S.c); S.r.render(S.s, S.c); await window.salva(`${nome}-${posa}-${v}`, S.r.domElement.toDataURL('image/jpeg', 0.93).split(',')[1])
        }
      } A.spegni(n)
    }
  })
  if (vuole('sala')) await (await pagina('persone-studio')).evaluate(async () => {
    const { K, THREE: T } = ST, { CorpiVeri, divisa, puntiDi, COLORI_DIVISA } = await import('/src/corpo-vero.js'), { mosseServizio, P } = await import('/src/figure-azione.js'), { Corpo, AZIONI } = await import('/src/movimenti.js'), veri = new CorpiVeri({}), mosse = puntiDi(mosseServizio()), G = () => new T.Group()
    const scatta = async (nome, y, l = 0) => { for (const [v, d, campo, su, az] of [['10m', 10, 13, 0, 28], ['2m', 2.4, 46, 0, 28], ['50cm-davanti', 1.2, 28, 0.2, 22], ['50cm-dietro', 1.2, 28, 0.08, 150]]) { ST.scatta([0, y + su, 0], az, d, 0.08, campo); await window.salva(`${nome}-${v}`, ST.r.domElement.toDataURL('image/jpeg', 0.93).split(',')[1]) } }
    for (const m of ['fermo', 'radio', 'destra']) {
      ST.pulisci(); const q = ST.aggiungi('sciatore', 5, 0, 0, 0), spec = divisa(5)(), riga = q.riga; q.o.geometry.dispose(); q.o.geometry = K.cuci([{ ...spec, riga }], 0); ST.tinteggia(spec, riga)
      const o = { spec, mosse, X: new Float32Array(mosse[0].length), P: new ST.Posa(spec.forma, spec.scala), riga, g: G(), mix: 1, L: 0, maglie: [{}, {}], sci: [G(), G()], aste: [G(), G()] }, w = new Float32Array(mosse.length); w[P[m]] = 1; veri.veste({ ossuto: o, maglie: [{ parent: {} }] }, { colori: COLORI_DIVISA }, w, 2, 1 / 60); await scatta('divisa-' + m, 0.95)
    }
    for (const [nome, tipo, seme, fa, fa2] of [['cameriera', 'cameriera', 3, 'vassoio'], ['cameriere', 'cameriere', 1, 'vassoio'], ['cameriere-parla', 'cameriere', 123, 'parla'], ['nonna-seduta', 'nonna', 10107, 'siede', 'parla'], ['nonno-seduto', 'nonno', 10090, 'siede', 'parla'], ['sciatrice-seduta', 'sciatrice', 10141, 'siede', 'parla'], ['piumino-seduto', 'piumino', 10175, 'siede', 'ride']]) {
      ST.pulisci(); const q = ST.aggiungi(tipo, seme), c = new Corpo(q.posa, seme), m = { fa: fa2, bicchiere: -1, b: 0, quota: 0.472, tavolo: 0.783, centro: { x: 0, y: 1.25, z: 0.76 } }; c.suolo = () => 0; let panca; if (fa === 'siede') { panca = new T.Mesh(new T.BoxGeometry(1.8, 0.06, 0.32), new T.MeshStandardMaterial({ color: 0x9a6a42, roughness: 0.8 })); panca.position.set(0, 0.442, -0.04); panca.castShadow = panca.receiveShadow = true; ST.s.add(panca) }
      for (let i = 0; i <= 120; i++) { K.aria(i / 60, 0, 0, 0); AZIONI[fa](c, 3 + i / 60, m); c.quadro(1 / 60, q.riga) } await scatta(nome, fa === 'siede' ? 0.8 : 0.95); if (panca) ST.s.remove(panca)
    }
  })
} finally { await b.close(); console.log(errori.length, 'errori', errori.slice(0, 6)) }
if (errori.length) process.exit(1)
