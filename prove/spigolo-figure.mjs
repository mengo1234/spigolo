// Corpi e abiti da soli, con la luce del gioco, senza caricare il gioco: PORTA=5431 node prove/spigolo-figure.mjs prima|dopo [pista|sala …]
// pista: sciatore, sciatrice 43, snowboarder e un bambino, fermi e in curva, col corpo vero a 10 m, 2 m e 50 cm (inquadratura) e la sagoma leggera. teste: visi, cappelli, spalle e gomiti. sala: divisa, cameriera, cameriere e ospiti seduti.
// Stessa posa e stessa camera nelle due versioni. In USCITE/figure/<versione>-<nome>.jpg; confronto con strumenti a parte.
import puppeteer from 'puppeteer-core'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { join } from 'node:path'
const [versione, ...parti] = process.argv.slice(2), E = process.env, DOVE = join(E.USCITE ?? 'prove/uscite', 'figure'); mkdirSync(DOVE, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), errori = []
const pagina = async (nome, porta = E.PORTA ?? 5410) => {
  const p = await b.newPage(); await p.setViewport({ width: 720, height: 800 }); p.setDefaultTimeout(240000)
  p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errori.push(m.text().slice(0, 400)))
  await p.evaluateOnNewDocument(() => { window.__gente = 'ultra'; let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647 })
  await p.exposeFunction('salva', (n, foto) => { writeFileSync(join(DOVE, `${versione}-${n}.jpg`), Buffer.from(foto, 'base64')); console.log(versione, n) })
  await p.goto(`http://127.0.0.1:${porta}/prove/${nome}.html`); for (let k = 0; ; k++) try { await p.waitForFunction('window.pronto', { timeout: 60000 }); break } catch (e) { if (k > 2) throw e; errori.length = 0; await p.reload() } return p
}
const ORA = ['teste', 'gamba'] // senza argomenti (i giri sui Mac) solo quello che si sta rifacendo; vuoto = tutto
const vuole = (n) => parti.length ? parti.includes(n) : !ORA.length || ORA.includes(n)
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
  // la gamba interna in curva, normale e in conduzione, a destra e a sinistra, da davanti, di lato e da dietro. La tavola non usa questa posa: è il controllo
  if (vuole('gamba')) await (await pagina('gente')).evaluate(async () => {
    const { A, F, S, x0, y0, z0 } = window.palestra, C = A.corpi, K = await import('/src/persone-corpo.js'), { QUALITA } = await import('/src/persone.js'); S.scegli('ultra'); C.qualita('ultra'); K.misure(QUALITA.ultra); await Promise.all([K.caricaTrame(), K.carica()]); for (const n of A.lista) A.spegni(n)
    const di = (n) => F.corporatura(n.i, n.taglia), uno = (numeri, f) => A.lista.find((n) => numeri.includes(n.i) && f(di(n))) ?? A.lista.find((n) => f(di(n))), adulto = (c) => !c.tavola && !c.bimbo
    const chi = { corpo2: uno([4, 7, 16, 27], (c) => adulto(c) && c.donna && !c.piuma), corpo5: uno([10, 19, 24, 1], (c) => adulto(c) && c.donna && c.piuma && c.casco), largo: uno([5, 46, 117, 113], (c) => adulto(c) && !c.donna), bambino: uno([], (c) => c.bimbo && !c.tavola), tavola: uno([], (c) => c.tavola && !c.bimbo) }
    for (const [nome, n] of Object.entries(chi)) if (n) {
      const c = di(n), k = c.bimbo ? .73 : 1; console.log('gamba', nome, n.i)
      for (const [posa, m, w] of [['destra', 0, .63], ['sinistra', 1, .63], ['conduce-destra', 14, 1], ['conduce-sinistra', 15, 1]]) {
        const pesi = n.maglie[0].morphTargetInfluences; if (c.tavola && m > 1) continue
        A.parte(n, 0, 10, A.livello(n)); n.vivo = n.g.visible = true; Object.assign(n, { giu: 0, fai: 'riposa', vc: 8, v: 8, x: x0, z: z0, alto: 0, curva: 0, spinta: 0, plow: 0, frenata: 0 }); A.posa(n, x0, z0, 0); n.corpo.rotation.set(0, 0, 0); n.corpo.scale.x = 1; A.muovi(n, 0, 0, 0, 0); C.giro = 0; n.stoffa = c
        if (m >= pesi.length) throw Error('mossa ' + m); if (!C.pronti.has(n)) await C.cuci(n); await C.pronti.get(n).rifinisci()
        for (let j = 0; j < 60; j++) { for (const g of n.maglie) { g.morphTargetInfluences.fill(0); g.morphTargetInfluences[m] = w } C.veste(n, c, 2, 1 / 60); C.fine() } if (!n.corpoVero) throw Error('senza corpo ' + nome)
        for (const [v, az] of [['davanti', 8], ['lato', m % 2 ? 78 : -78], ['dietro', 172]]) {
          const a = az / 57.2958, y = y0 + .62 * k, dc = 2.8 * k; S.r.setPixelRatio(1); S.r.setSize(720, 800, false); S.c.fov = 36; S.c.near = .04; S.c.aspect = .9; S.c.updateProjectionMatrix(); S.c.up.set(0, 1, 0); S.c.position.set(x0 + Math.sin(a) * dc, y + dc * .1, z0 + Math.cos(a) * dc); S.c.lookAt(x0, y, z0); S.mondo.aggiorna(S.c, S.casa, S.t); n.g.updateWorldMatrix(true, true); S.r.render(S.s, S.c); S.r.render(S.s, S.c); await window.salva(`gamba-${nome}-${posa}-${v}`, S.r.domElement.toDataURL('image/jpeg', .93).split(',')[1])
        }
      } A.spegni(n)
    }
  })
  // il berretto addosso a chi ce l'ha, come fa Persone nel gioco: nello studio la gente nasce senza
  const LANA = String.raw`(async () => {
    const { K, THREE: T } = ST, { cappello } = await import('/src/berretti.js'), { LANE } = await import('/src/persone-guardaroba.js'), { misuraCapo } = await import('/src/persone.js'), { calzaLana: calza } = await import('/src/figure-forme.js').catch(() => ({}))
    const lana = (q) => { const L = q.spec.lana; if (!L) return; const [tipo, base, secondo, terzo, seme] = LANE[L], G = cappello(tipo, { base, secondo, terzo, seme: seme ?? 1 }, 0), D = new T.Group(), M = new T.Matrix4(), V = () => new T.Vector3(), P = q.posa, i = K.INDICE.Head, [su, k] = misuraCapo(q.spec.forma), o = V(), a = V(), b = V(), c = V(); D.add(G); G.rotation.y = Math.PI; G.position.set(0, .004, -.004)
      P.punto(o, i, 0, su, .01 * k); P.punto(a, i, k, su, .01 * k); P.punto(b, i, 0, k + su, .01 * k); a.sub(o); b.sub(o); c.crossVectors(a, b).multiplyScalar(1 / (k * q.spec.scala)); const t = calza ? calza(q.spec.forma, K, su) : { x: k, y: k, z: k, dz: 0 }; o.addScaledVector(c, t.dz / k); D.matrixAutoUpdate = false; D.matrix.makeBasis(a.multiplyScalar(t.x / k), b.multiplyScalar(t.y / k), c.multiplyScalar(t.z / k)).setPosition(o); D.traverse((m) => { m.castShadow = m.receiveShadow = true }); ST.s.add(D); D.updateMatrixWorld(true); return D }
    return lana
  })()`
  if (vuole('sala')) await (await pagina('persone-studio')).evaluate(async (prendi) => {
    const { K, THREE: T } = ST, lana = await (0, eval)(prendi), { CorpiVeri, divisa, puntiDi, COLORI_DIVISA } = await import('/src/corpo-vero.js'), { mosseServizio, P } = await import('/src/figure-azione.js'), { Corpo, AZIONI } = await import('/src/movimenti.js'), veri = new CorpiVeri({}), mosse = puntiDi(mosseServizio()), G = () => new T.Group()
    const scatta = async (nome, y, l = 0) => { for (const [v, d, campo, su, az] of [['10m', 10, 13, 0, 28], ['2m', 2.4, 46, 0, 28], ['50cm-davanti', 1.2, 28, 0.2, 22], ['50cm-dietro', 1.2, 28, 0.08, 150]]) { ST.scatta([0, y + su, 0], az, d, 0.08, campo); await window.salva(`${nome}-${v}`, ST.r.domElement.toDataURL('image/jpeg', 0.93).split(',')[1]) } }
    for (const m of ['fermo', 'radio', 'destra']) {
      ST.pulisci(); const q = ST.aggiungi('sciatore', 5, 0, 0, 0), spec = divisa(5)(), riga = q.riga; q.o.geometry.dispose(); q.o.geometry = K.cuci([{ ...spec, riga }], 0); ST.tinteggia(spec, riga)
      const o = { spec, mosse, X: new Float32Array(mosse[0].length), P: new ST.Posa(spec.forma, spec.scala), riga, g: G(), mix: 1, L: 0, maglie: [{}, {}], sci: [G(), G()], aste: [G(), G()] }, w = new Float32Array(mosse.length); w[P[m]] = 1; veri.veste({ ossuto: o, maglie: [{ parent: {} }] }, { colori: COLORI_DIVISA }, w, 2, 1 / 60); await scatta('divisa-' + m, 0.95)
    }
    for (const [nome, tipo, seme, fa, fa2] of [['cameriera', 'cameriera', 3, 'vassoio'], ['cameriere', 'cameriere', 1, 'vassoio'], ['cameriere-parla', 'cameriere', 123, 'parla'], ['nonno-largo', 'nonno', 52636, 'parla'], ['sciatrice-formosa', 'sciatrice', 1, 'parla'], ['sciatrice-media', 'sciatrice', 2, 'parla'], ['sciatore-medio', 'sciatore', 3, 'parla'], ['nonna-in-piedi', 'nonna', 10107, 'parla'], ['nonna-seduta', 'nonna', 10107, 'siede', 'parla'], ['nonno-seduto', 'nonno', 10090, 'siede', 'parla'], ['sciatrice-seduta', 'sciatrice', 10141, 'siede', 'parla'], ['piumino-seduto', 'piumino', 10175, 'siede', 'ride']]) {
      ST.pulisci(); const q = ST.aggiungi(tipo, seme), c = new Corpo(q.posa, seme), m = { fa: fa2, bicchiere: -1, b: 0, quota: 0.472, tavolo: 0.783, centro: { x: 0, y: 1.25, z: 0.76 } }; c.suolo = () => 0; let panca; if (fa === 'siede') { panca = new T.Mesh(new T.BoxGeometry(1.8, 0.06, 0.32), new T.MeshStandardMaterial({ color: 0x9a6a42, roughness: 0.8 })); panca.position.set(0, 0.442, -0.04); panca.castShadow = panca.receiveShadow = true; ST.s.add(panca) }
      for (let i = 0; i <= 120; i++) { K.aria(i / 60, 0, 0, 0); AZIONI[fa](c, 3 + i / 60, m); c.quadro(1 / 60, q.riga) } const D = lana(q); await scatta(nome, fa === 'siede' ? 0.8 : 0.95); if (panca) ST.s.remove(panca); if (D) ST.s.remove(D)
    }
  }, LANA)
  // teste e cappelli da vicino, poi spalle e gomiti in posa (le stesse pose di prove/figure-giunture.mjs) e il braccio che sale a strisce
  if (vuole('teste')) await (await pagina('persone-studio')).evaluate(async (prendi) => {
    const { K, THREE: T } = ST, lana = await (0, eval)(prendi), { Corpo, AZIONI } = await import('/src/movimenti.js')
    const foto = async (n, y, az, d, campo) => { ST.scatta([0, y, 0], az, d, 0.06, campo); await window.salva(n, ST.r.domElement.toDataURL('image/jpeg', 0.93).split(',')[1]) }
    for (const [nome, tipo, seme] of [['cameriera', 'cameriera', 3], ['cameriere', 'cameriere', 1], ['nonna', 'nonna', 10107], ['sciatrice', 'sciatrice', 10141], ['bambina', 'bambina', 5], ['berretto-marinaio', 'sciatore', 6], ['berretto-trecce', 'sciatrice', 14], ['berretto-morbido', 'sciatrice', 3], ['berretto-norvegese', 'sciatore', 9], ['berretto-pompon', 'sciatore', 30], ['fascia-uomo', 'sciatore', 10], ['fascia-donna', 'sciatrice', 30], ['cappellino', 'sciatore', 4], ['colbacco', 'montanaro', 3], ['tirolese', 'tirolese', 1]]) {
      ST.pulisci(); const q = ST.aggiungi(tipo, seme), c = new Corpo(q.posa, seme); c.suolo = () => 0; for (let i = 0; i <= 90; i++) { K.aria(i / 60, 0, 0, 0); c.riposo(); c.quadro(1 / 60, q.riga) } const D = lana(q), y = 1.68 * q.spec.scala * (q.spec.bambino ? .99 : 1); for (const [v, az] of [['fronte', 12], ['lato', 88], ['dietro', 168]]) await foto(`testa-${nome}-${v}`, y, az, 1, 24); if (D) ST.s.remove(D)
    }
    const B = { giu: [[.10, -.93, .10], [.3, -.3, -1]], avanti: [[-.05, -.05, .90], [.5, -1, -.2]], alto: [[.10, .90, .10], [1, .1, .4]], incrociate: [[-.42, -.36, .34], [.6, -1, .3]], bastoncini: [[.06, -.45, .60], [.4, -1, -.5]], bicchiere: [[-.26, .10, .30], [.6, -1, .2]] }, tra = (a, b, t) => a.map((r, i) => r.map((x, j) => x + (b[i][j] - x) * t))
    for (const [nome, tipo, seme] of [['uomo-nudo', 'bagnante', 1], ['donna-nuda', 'bagnina', 3], ['dirndl', 'dirndl', 3], ['giacca', 'sciatore', 6], ['giacca-donna', 'sciatrice', 14], ['maglione', 'nonno', 3]]) {
      ST.pulisci(); const q = ST.aggiungi(tipo, seme, 0, 0, 0, 0, { cappello: true }), P = q.posa, l = P.L.braccio + P.L.avambraccio, metti = (b) => { P.azzera(); P.avanti(); for (const [L, s] of [['L', 1], ['R', -1]]) { const a = P.M[L].braccio * 3; P.mano(L, P.P[a] + s * b[0][0] * l, P.P[a + 1] + b[0][1] * l, P.P[a + 2] + b[0][2] * l, s * b[1][0], b[1][1], b[1][2]) } P.avanti(); P.scrivi(q.riga) }
      for (const [posa, b] of Object.entries(B)) { metti(b); for (const [v, az, d] of [['fronte', 10, 2.4], ['lato', 80, 2.4], ['dietro', 170, 2.4], ['vicino', 55, 1.2]]) await foto(`giunture-${nome}-${posa}-${v}`, 1.27 * q.spec.scala, az, d, d > 2 ? 30 : 32) }
      if (nome !== 'maglione') for (let i = 0; i <= 7; i++) { metti(tra(B.giu, B.alto, i / 7)); await foto(`moto-${nome}-${i}`, 1.35 * q.spec.scala, 25, 2.4, 34) }
    }
  }, LANA)
  // otto donne adulte e quattro uomini, a 2 e a 5 metri: si devono distinguere anche con la giacca
  if (vuole('donne')) await (await pagina('persone-studio')).evaluate(async (prendi) => {
    const { K } = ST, lana = await (0, eval)(prendi), { Corpo, AZIONI } = await import('/src/movimenti.js'); let quanti = 0; const foto = async (n, y, az, d, campo) => { ST.scatta([0, y, 0], az, d, .06, campo); await window.salva(n, ST.r.domElement.toDataURL('image/jpeg', .93).split(',')[1]) }
    for (const [nome, tipo, seme] of [['sciatrice-1', 'sciatrice', 1], ['sciatrice-14', 'sciatrice', 14], ['sciatrice-10', 'sciatrice', 10], ['sciatrice-4', 'sciatrice', 4], ['sciatrice-6', 'sciatrice', 6], ['cameriera-3', 'cameriera', 3], ['cameriera-13', 'cameriera', 13], ['piumino-6', 'piumino', 6], ['cameriere-1', 'cameriere', 1], ['cameriere-3', 'cameriere', 3], ['sciatore-3', 'sciatore', 3], ['nonno-3', 'nonno', 3]]) {
      ST.pulisci(); const q = ST.aggiungi(tipo, seme), c = new Corpo(q.posa, seme); c.suolo = () => 0; const m = { mani: [undefined, 'tasche', undefined, 'conserte'][quanti++ % 4], libere: true, bicchiere: -1, b: 0 }; for (let i = 0; i <= 180; i++) { K.aria(i / 60, 0, 0, 0); AZIONI.sta(c, 11 + 7 * quanti + i / 60, m); c.quadro(1 / 60, q.riga) } const D = lana(q)
      for (const [v, az] of [['fronte', 5], ['trequarti', 45], ['lato', 90], ['dietro', 175]]) { await foto(`figura-${nome}-2m-${v}`, 1.12 * q.spec.scala, az, 2, 40); if (v !== 'dietro') await foto(`figura-${nome}-5m-${v}`, .92 * q.spec.scala, az, 5, 23) } if (D) ST.s.remove(D)
    }
  }, LANA)
  // chi ha lo snowboard: dalle mani puntate dietro alle cinghie (src/braccia-seduta.js), davanti e di lato
  if (vuole('cinghia')) await (await pagina('tute-attrezzi')).evaluate(async () => {
    const { FERMO } = await import('/src/folla.js'); await S.npc(0); let fatti = 0
    for (let i = 1; i < 60 && fatti < 2; i++) {
      const C = S.F.corporatura(i); if (!C.tavola || C.bimbo) continue; S.via(); const n = await S.npc(i); Object.assign(n, { forma: 'ferma', stato: 'fermo', fai: 'allaccia', v: 0, vc: 0 }); fatti++
      for (const t of [0, .25, .5, .75, 1]) { await S.npc(i, { pesi: { [FERMO.seduto - 1]: 1 - t, [FERMO.allaccia - 1]: t } }); for (const [v, az] of [['fronte', 12], ['lato', 80]]) { const mira = [0, .42, .05]; await window.salva(`cinghia-${fatti}-${t * 100}-${v}`, S.foto(S.giro(mira, az, 14, 2.3), mira, 40, 720, 720).jpeg) } }
    }
  })
  // le tre cose bocciate da Fabio: braccia che salgono (60-180 gradi), braccia conserte, orlo di berretti e fascia
  if (vuole('tre')) await (await pagina('persone-studio')).evaluate(async (prendi) => {
    const { K } = ST, lana = await (0, eval)(prendi), { Corpo, conserte } = await import('/src/movimenti.js'), foto = async (n, y, az, d, campo) => { ST.scatta([0, y, 0], az, d, .06, campo); await window.salva(n, ST.r.domElement.toDataURL('image/jpeg', .93).split(',')[1]) }
    for (const [nome, tipo, seme] of [['nudo', 'bagnante', 1], ['giacca', 'sciatore', 6], ['maglione', 'nonno', 3], ['giacca-donna', 'sciatrice', 14]]) {
      ST.pulisci(); const q = ST.aggiungi(tipo, seme, 0, 0, 0, 0, { cappello: true }), P = q.posa, l = (P.L.braccio + P.L.avambraccio) * .985
      for (const g of [60, 90, 120, 150, 180]) { P.azzera(); P.avanti(); for (const [L, s] of [['L', 1], ['R', -1]]) { const a = P.M[L].braccio * 3, r = g / 57.2958; P.mano(L, P.P[a] + s * Math.sin(r) * l, P.P[a + 1] - Math.cos(r) * l, P.P[a + 2] + .1 * l, s * .2, -.5, -1) } P.avanti(); P.scrivi(q.riga); for (const [v, az] of [['fronte', 8], ['lato', 82], ['dietro', 172]]) await foto(`alza-${nome}-${g}-${v}`, 1.36 * q.spec.scala, az, 2.1, 34) }
    }
    const vecchie = (c) => { for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * (i ? -.11 : -.10), i ? 1.17 : 1.21, i ? .245 : .22); c.gomito(i, s, -.7, .3); c.palmo(i, -s, i ? .15 : .05, i ? -.15 : 0, 0, 0, -1); c.dita(i, .35, .2) } }
    for (const [nome, tipo, seme] of [['uomo-giacca', 'sciatore', 6], ['uomo-maglione', 'montanaro', 4], ['donna-giacca', 'sciatrice', 14], ['donna-dirndl', 'cameriera', 3], ['nudo', 'bagnante', 1]]) {
      ST.pulisci(); const q = ST.aggiungi(tipo, seme), c = new Corpo(q.posa, seme); c.suolo = () => 0; for (let i = 0; i <= 90; i++) { K.aria(i / 60, 0, 0, 0); c.riposo(); if (conserte) conserte(c, 1); else vecchie(c); c.quadro(1 / 60, q.riga) } const D = lana(q); for (const [v, az] of [['fronte', 0], ['trequarti', 40], ['trequarti-altro', -40]]) await foto(`conserte-${nome}-${v}`, 1.27 * q.spec.scala, az, 1.7, 30); if (D) ST.s.remove(D)
    }
    for (const [nome, tipo, seme] of [['marinaio', 'sciatore', 6], ['trecce', 'sciatrice', 14], ['morbido', 'sciatrice', 3], ['norvegese', 'sciatore', 9], ['pompon', 'sciatore', 30], ['fascia-uomo', 'sciatore', 10], ['fascia-donna', 'sciatrice', 30]]) {
      ST.pulisci(); const q = ST.aggiungi(tipo, seme), c = new Corpo(q.posa, seme); c.suolo = () => 0; for (let i = 0; i <= 90; i++) { K.aria(i / 60, 0, 0, 0); c.riposo(); c.quadro(1 / 60, q.riga) } const D = lana(q), y = 1.70 * q.spec.scala; for (const [v, az] of [['fronte', 5], ['trequarti', 45], ['lato', 90], ['dietro', 175]]) await foto(`orlo-${nome}-${v}`, y, az, 1, 24); if (D) ST.s.remove(D)
    }
  }, LANA)
  // il protagonista e il maestro, con la loro tuta: spalle e gomiti nelle stesse pose, e il braccio che sale e si piega
  // quanto costano: venti persone vicine, tempo di un quadro con la scheda svuotata. Sui Mac main sta in prima/: qui si alternano le due versioni, A/B tre volte nello stesso giro.
  // Poi una cosa alla volta, ognuna fra due misure di «tutto»; le forme si cuciono e si buttano subito, se no la memoria del Mac finisce e il giro dura un'ora.
  const VENTI = async (casi) => {
    const { K } = ST, { Corpo } = await import('/src/movimenti.js'), T = ['sciatrice', 'sciatore', 'cameriera', 'cameriere', 'piumino', 'nonno'], gl = ST.r.getContext(), px = new Uint8Array(4), G = []; ST.pulisci()
    for (let i = 0; i < 20; i++) { const x = (i % 5 - 2) * .8, z = -(i / 5 | 0) * .9, q = ST.aggiungi(T[i % 6], 40 + i, x, z, 0), c = new Corpo(q.posa, i); c.x = x; c.z = z; c.suolo = () => 0; G.push([c, q]) }
    for (let k = 0; k < 60; k++) { K.aria(k / 60, 0, 0, 0); for (const [c, q] of G) { c.riposo(); c.quadro(1 / 60, q.riga) } }
    const mezzo = (L) => +L.sort((a, b) => a - b)[L.length >> 1].toFixed(2), giro = (n = 70) => { const L = []; for (let k = 0; k < n; k++) { const t = performance.now(); ST.scatta([0, 1, -1], 10, 5, .1, 45); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (k > 9) L.push(performance.now() - t) } return mezzo(L) }
    if (!casi) return [giro(), giro(), giro()]
    const m = ST.gente[0].o.material, d = ST.gente[0].o.customDepthMaterial, veri = ST.gente.map((q) => q.o.geometry), uscite = {}; let via = 0
    for (const x of [m, d]) { const b = x.onBeforeCompile, k = x.customProgramCacheKey(); x.onBeforeCompile = (s, r) => { b.call(x, s, r); if (via) s.vertexShader = s.vertexShader.replace(/\n[^\n]*giraSpalla\(a, b, c, n, t, nn\);/, '').replace(/\n[^\n]*saleCapo\(a, b, c, strato, t\);/, '') }; x.customProgramCacheKey = () => k + via }
    const con = (o, chi = () => true) => [(q) => chi(q) ? { ...q, forma: { ...q.forma, ...o } } : q], senza = (...n) => [(q) => ({ ...q, capi: q.capi.filter((c) => !n.some((p) => c.posto === K.POSTO[p])) })], donna = (q) => q.forma.donna > 0, uomo = (q) => !q.forma.donna, F = { petto: .5, vita: .5, fianchi: .3, sedere: .45, pancia: 0 }
    const capo = (c) => c.posto === K.POSTO.capelli || c.posto === K.POSTO.barba, due = (a, b) => [(q) => donna(q) ? [{ ...q, capi: q.capi.filter((c) => !capo(c)), forma: { ...q.forma, ...b } }, { ...q, capi: q.capi.filter(capo), forma: { ...q.forma, ...a } }] : [q]], M = { petto: .5 }, prove = { divisi: due({}, {}), soloCapelli: due(M, {}), soloVestiti: due({}, M), senzaTrecce: [(q) => ({ ...q, capi: q.capi.filter((c) => c.n !== 'trecce') })], calvi: senza('capelli', 'barba'), calviMedi: [(q) => ({ ...senza('capelli', 'barba')[0](q), forma: { ...q.forma, ...(donna(q) ? M : {}) } })], senzaSpalla: null, senzaCapelli: senza('capelli', 'barba'), figuraMedia: con(F), soloDonneMedie: con(F, donna), soloUominiMedi: con(F, uomo), petto: con({ petto: .5 }, donna), vita: con({ vita: .5 }, donna), fianchi: con({ fianchi: .3 }, donna), sedere: con({ sedere: .45 }, donna), pancia: con({ pancia: 0 }), magri: con({ robusto: 0 }), spalle: con({ spalle: 0 }) }
    const mette = (L) => ST.gente.forEach((q, i) => { q.o.geometry = L[i] }), spalla = (v) => { via = v; m.needsUpdate = d.needsUpdate = true }
    for (const n of casi) { const f = prove[n], L = f && ST.gente.map((q) => K.cuci([f[0]({ ...q.spec, riga: q.riga })].flat(), 0)), R = uscite[n] = { tutto: [], cosi: [] }; for (let g = 0; g < 3; g++) { mette(veri); spalla(0); R.tutto.push(giro(40)); if (L) mette(L); else spalla(1); R.cosi.push(giro(40)) } mette(veri); spalla(0); if (L) for (const g of L) g.dispose() }
    return uscite
  }
  if (vuole('ms') && versione === 'dopo') {
    const scrivi = (n, o) => { writeFileSync(join(DOVE, n + '.json'), JSON.stringify(o)); console.log(n, JSON.stringify(o)) }, qui = +(E.PORTA ?? 5410); let altro
    if (existsSync('prima/prove/persone-studio.html')) {
      altro = spawn('node', ['--input-type=module', '-e', `const { createServer } = await import('vite'); await (await createServer({ cacheDir: '.vite-main', server: { port: ${qui + 1}, strictPort: true } })).listen()`], { cwd: 'prima', stdio: 'ignore' }) /* la sua cartella di moduli pronti: in comune con l'altro, uno dei due restava con quelli vecchi (504) */; for (let i = 0; i < 60; i++) { if (await fetch(`http://127.0.0.1:${qui + 1}/`).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 1000)) }
      const T = { main: [], ramo: [] }; for (let g = 0; g < 4; g++) for (const [n, porta] of [['main', qui + 1], ['ramo', qui]]) { const p = await pagina('persone-studio', porta); T[n].push(await p.evaluate(VENTI)); await p.close() } scrivi('ms-aba', T); altro.kill()
    }
    const U = {}; for (const tre of [['divisi', 'soloCapelli', 'soloVestiti'], ['petto', 'senzaTrecce'], ['calvi', 'calviMedi'], ['senzaSpalla', 'figuraMedia']]) { const p = await pagina('persone-studio'); Object.assign(U, await p.evaluate(VENTI, tre)); await p.close() } scrivi('ms-pezzi', U)
  }
  // il fianco dei vestiti a braccia giù, larghe e in alto: uomo e donna, tutti i capi di sopra
  if (vuole('fianco')) await (await pagina('persone-studio')).evaluate(async (prendi) => {
    const lana = await (0, eval)(prendi)
    for (const [nome, tipo, seme] of [['quadri-uomo', 'tirolese', 2], ['gilet-uomo', 'cameriere', 1], ['camicetta-donna', 'cameriera', 13], ['giacca-uomo', 'sciatore', 6], ['giacca-donna', 'sciatrice', 14], ['piumino-uomo', 'piumino', 8], ['piumino-donna', 'piumino', 2]]) {
      ST.pulisci(); const q = ST.aggiungi(tipo, seme), P = q.posa, l = (P.L.braccio + P.L.avambraccio) * .985
      for (const g of [0, 90, 180]) { P.azzera(); P.avanti(); for (const [L, s] of [['L', 1], ['R', -1]]) { const a = P.M[L].braccio * 3, r = Math.max(g, 14) / 57.2958; P.mano(L, P.P[a] + s * Math.sin(r) * l, P.P[a + 1] - Math.cos(r) * l, P.P[a + 2] + .1 * l, s * .2, -.5, -1) } P.avanti(); P.scrivi(q.riga); const D = lana(q); for (const [v, az] of [['fronte', 0], ['trequarti', 40]]) { ST.scatta([0, 1.18 * q.spec.scala, 0], az, 2.1, .02, 34); await window.salva(`fianco-${nome}-${g}-${v}`, ST.r.domElement.toDataURL('image/jpeg', .93).split(',')[1]) } if (D) ST.s.remove(D) }
    }
  }, LANA)
  // braccia alzate di fronte e da dietro, con la giacca e con la camicia; l'ultima è l'esultanza vera del gioco. Poi la gonna della cameriera 13 e le conserte del piumino
  if (vuole('alzate')) await (await pagina('persone-studio')).evaluate(async (prendi) => {
    const { K } = ST, lana = await (0, eval)(prendi), { Corpo, AZIONI } = await import('/src/movimenti.js'), foto = async (n, y, az, d, campo) => { ST.scatta([0, y, 0], az, d, .06, campo); await window.salva(n, ST.r.domElement.toDataURL('image/jpeg', .93).split(',')[1]) }, viste = [['fronte', 8], ['dietro', 172], ['trequarti', 45], ['lato', 90]]
    for (const [nome, tipo, seme] of [['giacca', 'sciatore', 6], ['giacca-donna', 'sciatrice', 14], ['camicia', 'tirolese', 2], ['camicia-gilet', 'cameriere', 1], ['camicia-pancia', 'cameriere', 3], ['camicia-donna', 'cameriera', 13], ['piumino', 'piumino', 6], ['maglione', 'nonno', 3]]) {
      ST.pulisci(); const q = ST.aggiungi(tipo, seme), P = q.posa, l = (P.L.braccio + P.L.avambraccio) * .985
      for (const g of [90, 135, 180]) { P.azzera(); P.avanti(); for (const [L, s] of [['L', 1], ['R', -1]]) { const a = P.M[L].braccio * 3, r = g / 57.2958; P.mano(L, P.P[a] + s * Math.sin(r) * l, P.P[a + 1] - Math.cos(r) * l, P.P[a + 2] + .1 * l, s * .2, -.5, -1) } P.avanti(); P.scrivi(q.riga); const D = lana(q); for (const [v, az] of viste) await foto(`alzate-${nome}-${g}-${v}`, 1.42 * q.spec.scala, az, 2.1, 38); if (D) ST.s.remove(D) }
      const c = new Corpo(P, seme); c.suolo = () => 0; for (let i = 0; i <= 150; i++) { K.aria(i / 60, 0, 0, 0); AZIONI.accoglie(c, i / 60, { fa: 'acclama' }); c.quadro(1 / 60, q.riga) } const D = lana(q); for (const [v, az] of viste) await foto(`alzate-${nome}-esulta-${v}`, 1.42 * q.spec.scala, az, 2.1, 38); if (D) ST.s.remove(D)
    }
    for (const [nome, tipo, seme, mani] of [['cameriera-13', 'cameriera', 13, undefined], ['cameriera-3', 'cameriera', 3, 'tasche'], ['piumino-6', 'piumino', 6, 'conserte']]) {
      ST.pulisci(); const q = ST.aggiungi(tipo, seme), c = new Corpo(q.posa, seme); c.suolo = () => 0; for (let i = 0; i <= 180; i++) { K.aria(i / 60, 0, 0, 0); AZIONI.sta(c, 60 + i / 60, { mani, libere: true, bicchiere: -1, b: 0 }); c.quadro(1 / 60, q.riga) } const D = lana(q)
      for (const [v, az] of [['fronte', 5], ['lato', 90], ['dietro', 175]]) await foto(`gonna-${nome}-${v}`, 1.02 * q.spec.scala, az, 2.2, 46); if (D) ST.s.remove(D)
    }
  }, LANA)
  if (vuole('tu')) await (await pagina('persone-studio')).evaluate(async () => {
    const { THREE: T } = ST; (await import('/src/qualita.js')).metti('ultra'); const { Sciatore, posaIdeale } = await import('/src/sciatore.js'); ST.pulisci()
    const due = (a, b, c = a, d = b) => ({ sopraS: a.map((v, i) => i ? v : -v), sottoS: b.map((v, i) => i ? v : -v), sopraD: c, sottoD: d }), misto = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, a[n].map((v, i) => v + (b[n][i] - v) * k)]))
    const B = { giu: due([.20, -.97, .05], [.08, -.95, .28]), avanti: due([.15, -.10, .98], [-.05, .05, 1]), alto: due([.55, .82, .12], [.05, .98, .10]), incrociate: due([.25, -.78, .55], [-.92, .05, .38]), bastoncini: due([.42, -.78, .46], [-.02, .12, .99]), bicchiere: due([.40, -.35, .85], [-.45, .85, -.10], [.40, -.35, .85], [-.45, .85, -.10]), gomito90: due([.25, -.96, .05], [.05, .05, 1]), gomito140: due([.25, -.96, .05], [-.05, .80, .60]) }
    for (const chi of ['tu', 'maestro']) {
      const q = new Sciatore(chi); await q.pronto; ST.s.add(q.gruppo); q.gruppo.traverse((m) => { m.frustumCulled = false })
      const metti = (b, n = 24) => { for (let k = 0; k < n; k++) q.applica({ ...posaIdeale(0), piega: 14, bustoAvanti: 6, tempo: k / 60, vento: 0, braccia: b }); q.gruppo.updateMatrixWorld(true) }
      const foto = async (n, az, d, campo, y = 1.32) => { ST.scatta([0, y, 0], az, d, .06, campo); await window.salva(n, ST.r.domElement.toDataURL('image/jpeg', .93).split(',')[1]) }
      for (const [posa, b] of Object.entries(B)) { metti(b); for (const [v, az, d] of [['fronte', 190, 2.4], ['lato', 80, 2.4], ['dietro', 10, 2.4], ['vicino', 215, 1.2]]) await foto(`${chi}-${posa}-${v}`, az, d, d > 2 ? 32 : 34) }
      for (let i = 0; i <= 7; i++) { metti(misto(B.giu, B.alto, i / 7), 4); await foto(`moto-${chi}-${i}`, 25, 2.4, 34, 1.4) } ST.s.remove(q.gruppo)
    }
  })
} finally { await b.close(); console.log(errori.length, 'errori', errori.slice(0, 6)) }
if (errori.length) process.exit(1)
