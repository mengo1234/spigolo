// I pezzi piccoli lasciati da Codex, visti in partita prima e dopo: PORTA=5410 USCITE=cartella node prove/spigolo-codex-piccoli.mjs prima|dopo [tutti | pezzo …]
// Stesso metodo di prove/spigolo-oggetti.mjs: il mondo vero del gioco, Ultra senza ingrandimento, seme, ora, posto e camera uguali nelle due versioni.
// Ogni pezzo da lontano, a 2 m e a 50 cm (più qualche vista sua). La camera non dipende mai da forme che cambiano fra prima e dopo.
// Il gioco si riavvia ogni OGNI pezzi (5) e dopo una foto nera, che si rifà una volta. Quello che manca si annota e non ferma il resto.
// In USCITE/codex-piccoli-<versione>: <pezzo>_<vista>.jpg, un foglio per pezzo e misure.json.
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
const DA_RIVEDERE = ['casette', 'dissolvenza'] // senza nomi si rifanno questi; «tutti» li fa tutti
const [versione, ...nomi_] = process.argv.slice(2), E = process.env, scelti = nomi_.includes('tutti') ? [] : nomi_.length ? nomi_ : DA_RIVEDERE
if (!['prima', 'dopo'].includes(versione)) { console.error('Uso: node prove/spigolo-codex-piccoli.mjs prima|dopo [pezzo …]'); process.exit(2) }
const DOVE = join(E.USCITE ?? 'prove/uscite/spigolo', 'codex-piccoli-' + versione), L = +(E.L ?? 1280), A = +(E.A ?? 800)
mkdirSync(DOVE, { recursive: true })
if (!nomi_.length) spawnSync(process.execPath, ['prove/spigolo-codex-casette.mjs', versione], { stdio: 'inherit', timeout: 200000, env: { ...E, USCITE: DOVE } }) // prima le casette da sole sul banco
if (E.BANCO && versione === 'dopo') spawnSync(process.execPath, ['prove/spigolo-codex-scheletri.mjs', versione], { stdio: 'inherit', timeout: 280000, env: { ...E, USCITE: DOVE } }) // prima gli scheletri da soli sul banco
if (E.BANCO && versione === 'dopo') spawnSync(process.execPath, ['prove/spigolo-codex-neve.mjs', versione], { stdio: 'inherit', timeout: 120000, env: { ...E, USCITE: DOVE } })

/** Gira nella pagina: prepara gli attrezzi comuni e il catalogo dei pezzi. */
async function catalogo() {
  const { S, scena: sc } = window.__s, M = sc.ap, X = S.R.extra, c = sc.c, tu = sc.tu, T = {}
  S.fase = 'foto'; if (sc.guardia) sc.guardia.spenta = true
  sc.passo = () => {}; sc.disegna = () => {}; tu.gruppo.visible = false
  sc.ingrandimento?.('spento'); sc.scala = 1; sc.dimensiona()
  M.persone.fretta = true; M.cielo.auto = false; M.cielo.meteo('sereno', 0); M.cielo.ora(12, 0)
  ;(await import('/src/sostanze.js')).regolaArredo?.({ fetta: 1e6 })
  const V3 = (x, y, z) => c.position.clone().set(x, y, z), attendi = (ms) => new Promise((r) => setTimeout(r, ms)), rad = Math.PI / 180
  const C = window.CP = { T, t: 100, dopoScatto: null }
  const terra = (x, z, su = 1.7) => [x, M.altezza(x, z) + su, z]
  /** Porta il mondo su un posto, come quando ci arriva chi scia. */
  const vai = async (x, z) => { M.prepara(x, z); await M.pronto; M.prepara(x, z); M.paesaggio.filari?.aggiorna(x, z, true); M.paese?.aggiorna(x, z, true) }
  /** Mette la camera e fa vivere il mondo quanto basta. qui: dove sta chi gioca. */
  const posa = (occhio, mira, fov = 50, near = .1) => { c.position.set(...occhio); c.up.set(0, 1, 0); c.fov = fov; c.near = near; c.far = 32000; c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); c.lookAt(...mira); c.updateMatrixWorld() }
  C.inquadra = async (v) => {
    const [x, y, z] = v.qui ?? v.occhio; posa(v.occhio, v.mira, v.fov, v.near)
    if (!v.fermo) {
      for (let k = 0; k < 6 || ((M.boschi?.coda?.length || M.segni?.scorta?.coda) && k < 300); k++) { C.t += 1 / 60; M.aggiorna(c, { x, y, z }, C.t); posa(v.occhio, v.mira, v.fov, v.near) }
      const { passoLumi } = await import('/src/lumi.js'); for (let i = 0; i < 20; i++) passoLumi(.05, c)
      M.ombre?.aggiorna(c, x, y, z, true); M.suolo?.aggiorna(x, z, true); M.contatti.aggiorna(x, z, true)
    }
    await v.fai?.(); posa(v.occhio, v.mira, v.fov, v.near); M.scena.updateMatrixWorld(); sc.r.shadowMap.needsUpdate = true
  }
  const locale = (o) => (p) => o.localToWorld(V3(...p)).toArray()
  const giro = (x, y, z, g) => ([a, b, d]) => [x + a * Math.cos(g) + d * Math.sin(g), y + b, z - a * Math.sin(g) + d * Math.cos(g)]
  const caso = (che) => { for (const q of M.paese.quartiere.lista) { const k = q.case.find((o) => o.che === che); if (k) return { q, c: k.c } } throw Error('nel paese manca ' + che) }

  // ───────── Paese
  T.fermata = async () => {
    const { c: f } = caso('fermata'); await vai(f.x, f.z); const P = giro(f.x, f.y, f.z, f.giro), [ax, , az] = P([0, 0, 15]), [bx, , bz] = P([10, 0, 6])
    return [{ n: 'lontano', occhio: terra(ax, az), mira: P([0, 2, 0]), fov: 52 }, { n: 'fianco', occhio: terra(bx, bz), mira: P([0, 2, 0]), fov: 52 }, { n: '2m', occhio: P([1, 1.6, 5]), mira: P([2.4, 2.7, 2.6]), fov: 50 }, { n: '50cm', occhio: P([1.95, 2.35, 3.35]), mira: P([2.4, 2.66, 2.85]), fov: 60, near: .03 }]
  }
  T.campanile = async () => {
    const { c: f } = caso('chiesa'), { PIANTA } = await import('/src/chiesa.js'); await vai(f.x, f.z)
    const Q = giro(f.x, f.y, f.z, f.giro), P = ([u, y, v]) => Q([u + PIANTA.cu, y, v + PIANTA.cv]), m = PIANTA.lato / 2, h = PIANTA.ht - 3.2
    return [{ n: 'strada', occhio: terra(523.95, -1358.26), mira: P([0, 21, 0]), fov: 36 }, { n: 'lontano', occhio: P([-9, 20.2, 14]), mira: P([0, 22.1, 0]), fov: 39 }, { n: '2m', occhio: P([-1.2, h, m + 2]), mira: P([-.3, h, m]), fov: 60 }, { n: '50cm', occhio: P([-.95, h + .1, m + .5]), mira: P([-.62, h - .15, m - .2]), fov: 60, near: .03 }, { n: 'quadrante-2m', occhio: P([.5, PIANTA.ht + .7, m + 2.2]), mira: P([0, PIANTA.ht + .95, m]), fov: 50 }]
  }
  const abbaino = (x0, n) => async () => {
    let casa; for (const q of M.paese.quartiere.lista) for (const o of q.case) if (o.che === 'casa' && Math.abs(o.c.x0 - x0) < .01) casa = o.c
    if (!casa) throw Error('casa assente ' + x0)
    const p = casa.parti[0], P = giro(casa.x, casa.y + p.n * p.hp + .2 + p.d * p.pend / 2, casa.z, casa.giro + Math.PI / 2), b = p.w * n; await vai(casa.x, casa.z); const [sx, , sz] = P([21, 0, b + 6])
    return [{ n: 'lontano', occhio: terra(sx, sz), mira: P([.3 * p.d, -1, b]), fov: 52 }, { n: 'retro', occhio: P([-3.8, 2.3, b + 3.4]), mira: P([.65, .55, b]), fov: 46 }, { n: '2m', occhio: P([-.9, 1.5, b + 1.3]), mira: P([.9, .3, b]), fov: 52 }, { n: '50cm', occhio: P([.1, .75, b + .35]), mira: P([.75, .3, b]), fov: 62, near: .03 }, { n: 'fianco', occhio: P([2, 3.8, b - 6.2]), mira: P([.65, .55, b]), fov: 46 }]
  }
  T['abbaini-gande'] = abbaino(-225.3, .168); T['abbaini-rosa'] = abbaino(431.4, .21)
  T.ciglio = async () => {
    const x = 330, z = -1405; await vai(x, z); posa(terra(x, z), [x, 0, z + 1]); for (let k = 0; k < 4; k++) M.aggiorna(c, { x, y: M.altezza(x, z), z }, C.t += 1 / 60)
    let minimo = 1e9, bordo; for (const cella of M.paese.grumi.celle.values()) for (const [a, b] of cella) { const d = Math.hypot(a.x - x, a.z - z); if (a.da === 0 && a.P[1][0] > .23 && Math.hypot(b.x - a.x, b.z - a.z) > 1 && d < minimo) { minimo = d; bordo = [a, b] } }
    if (!bordo) throw Error('ciglio assente'); const [a, b] = bordo, P = (t, h, d) => [a.x + (b.x - a.x) * t + d * a.nx, a.y + (b.y - a.y) * t + h, a.z + (b.z - a.z) * t + d * a.nz]
    return [{ n: 'lontano', occhio: P(-3, 1.7, -2.2), mira: P(1.5, .1, .2), fov: 54 }, { n: '2m', occhio: P(.1, 1.35, -1.45), mira: P(.67, .12, .17), fov: 54 }, { n: '50cm', occhio: P(.45, .45, -.2), mira: P(.6, .1, .22), fov: 60, near: .03 }]
  }

  // ───────── Rifugi e festa. L'orologio delle feste è quello della pagina: qui avanza a passi esatti.
  const festa = async (nome) => {
    const q = X.festa.posti.find((f) => f.nome.startsWith(nome)); if (!q) throw Error('festa assente ' + nome)
    await vai(q.x, q.z); const P = giro(q.x, q.y, q.z, q.rot); posa(P([0, 2, 8]), P([0, 1, 0])); window.OROLOGIO.ferma()
    const passo = () => { window.OROLOGIO.avanti(1000 / 60); M.aggiorna(c, { x: q.x, y: q.y, z: q.z }, C.t += 1 / 60) }
    for (let k = 0; k < 900 && !q.scena?.gruppo?.pronto; k++) { passo(); if (k % 3 === 0) await attendi(20) }
    if (!q.scena?.gruppo?.pronto) throw Error('gruppo non pronto ' + nome)
    for (let k = 0; k < 150; k++) { passo(); if (k % 3 === 0) await attendi(15) }
    return { q, P, passo, qui: [q.x, q.y, q.z] }
  }
  T.pedana = async () => { const { P, qui } = await festa('Ratsch'); return [{ n: 'lontano', occhio: P([-4, 2.6, 9]), mira: P([0, .2, 0]), fov: 54, qui }, { n: '2m', occhio: P([-.2, 1.9, 1.6]), mira: P([.1, .03, -.25]), fov: 54, qui }, { n: '50cm', occhio: P([.3, .5, .3]), mira: P([.1, .03, 0]), fov: 60, near: .03, qui }] }
  T.dj = async () => {
    const { q, passo, qui } = await festa('Ratsch'), g = q.scena.gruppo, G = g.capo, dj = g.gente.find((p) => p.d.fa === 'dj'); if (!dj) throw Error('DJ assente')
    const { eCoro, eHey } = await import('/src/persone.js'), { BPM } = await import('/src/schlager.js'), vero = G.muovi.bind(G), W = (a) => locale(g.G)([dj.d.x + a[0], (dj.d.y ?? 0) + a[1], dj.d.z + a[2]])
    G.muovi = (p, ...r) => { if (p !== dj) vero(p, ...r) }; C.dopoPezzo = () => { G.muovi = vero }
    posa(W([1.35, 1.98, 2.1]), W([0, 1.36, .27]), 40); for (let k = 0; k < 90; k++) { passo(); posa(W([1.35, 1.98, 2.1]), W([0, 1.36, .27]), 40); vero(dj, 1 / 60, 0, false, false); await attendi(k % 3 ? 0 : 15) }
    const suona = (battito) => () => { // tre secondi di avvicinamento a sessantesimi, poi si ferma sul battito voluto
      const fine = Math.round(battito * 3600 / BPM); dj.corpo.nuovo = true; dj.corpo.fiacca = null; dj.m.richiama = 0; dj.resto = 0
      for (let f = fine - 240; f <= fine; f++) { const b = 96 - 8 * dj.corpo.s + f * BPM / 3600; dj.t = b * 60 / BPM - 1 / 60; dj.davanti = true; vero(dj, 1 / 60, b, eCoro(b), eHey(b)) }
    }
    return [{ n: 'lontano', occhio: W([3.4, 2.3, 6]), mira: W([0, 1.3, .27]), fov: 42, qui, fai: suona(3.96) }, { n: 'cuffia-2m', occhio: W([1.35, 1.98, 1.7]), mira: W([0, 1.36, .27]), fov: 44, qui, fai: suona(3.96) }, { n: 'cuffia-50cm', occhio: W([.66, 1.7, .5]), mira: W([.11, 1.5, .13]), fov: 52, near: .03, qui, fai: suona(3.96) }, { n: 'piatti-2m', occhio: W([.14, 2.5, 1.5]), mira: W([0, 1.06, .43]), fov: 50, qui, fai: suona(12.32) }, { n: 'piatti-50cm', occhio: W([.5, 1.5, .95]), mira: W([.4, 1.06, .48]), fov: 60, near: .03, qui, fai: suona(12.32) }]
  }
  T.stubn = async () => {
    const q = M.case.find((o) => o.n.startsWith('Ratsch')); await vai(q.p[0], q.p[1]); if (!q.o) throw Error('rifugio non pronto'); q.o.updateMatrixWorld(true)
    const P = ([x, y, z]) => locale(q.o.children[0])([19.4 + x * Math.cos(.2) - z * Math.sin(.2), y, -4.9 + x * Math.sin(.2) + z * Math.cos(.2)])
    return [{ n: 'lontano', occhio: P([8, 2.6, 19]), mira: P([0, 5, 0]), fov: 46 }, { n: '2m', occhio: P([1.6, 2.1, 6.3]), mira: P([0, 2.25, 0]), fov: 53 }, { n: 'banco-2m', occhio: P([.12, 1.9, 3.8]), mira: P([0, 1.2, 1]), fov: 60 }, { n: 'banco-50cm', occhio: P([.3, 1.35, 2.45]), mira: P([0, 1.1, 1.7]), fov: 60, near: .03 }, { n: 'corona', occhio: P([-.7, 1.82, 3.55]), mira: P([0, 3.82, 0]), fov: 65 }, { n: 'guglia', occhio: P([3, 6, 11]), mira: P([0, 8, 0]), fov: 40 }]
  }
  T.terrazza = async () => {
    const { q, passo, qui } = await festa('Saxner'), g = q.scena.gruppo, P = g.capo, W = locale(g.G)
    const [{ Corpo, AZIONI }, { Posa }, { vesti, tinteggia }, { calza }, { Caduta }, { accanto, steso }, K] = await Promise.all(['movimenti', 'persone-ossa', 'persone-guardaroba', 'scarpe-passo', 'cadere', 'soccorso-vicino', 'persone-corpo'].map((n) => import(`/src/${n}.js`)))
    const modello = (tipo, n) => { const spec = vesti(tipo, n), riga = P.righe.pop(); if (!(riga >= 0)) throw Error('righe finite'); tinteggia(spec, riga); const o = P.provino[0].clone(); o.geometry = K.cuci([{ ...spec, riga }], 0); o.material = P.mat.m; o.customDepthMaterial = P.mat.d; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; return { spec, riga, o } }
    const corpo = ({ spec }, n) => { const k = new Corpo(new Posa(spec.forma, spec.scala), n); k.suolo = () => 0; calza(k, spec, g); k.riposo(); k.quadro(1 / 60, -1); return k }
    const ferito = modello('sciatore', 7), aiuto = modello('sciatrice', 5), coppia = new g.G.constructor(); g.G.add(coppia); coppia.add(ferito.o, aiuto.o)
    const f = corpo(ferito, 7), k = corpo(aiuto, 5); f.cade = new Caduta(f, { vz: -2 }); for (let j = 0; j < 240; j++) f.cade.avanti(f, 1 / 60, f.suolo); f.quadro(1 / 60, -1)
    const F = steso(f), m = { ferito: f, lato: 1 }; Object.assign(k, accanto(f, k, m)); k.giroPrima = k.giro; k.pianta(); for (const o of [ferito.o, aiuto.o]) o.position.set(-F.x, 0, -F.z)
    coppia.position.set(-.84, 0, 1.21); coppia.rotation.y = -Math.PI / 2 - Math.atan2(F.ax, F.az); coppia.updateWorldMatrix(true, true)
    const t0 = (6 - k.s) * 9, R = ([x, y, z]) => locale(coppia)([-x * F.ax + z * F.az, y, -x * F.az - z * F.ax]); for (let i = -120; i < 0; i++) { AZIONI.soccorre(k, t0 + i / 60, m); k.quadro(1 / 60, -1) }
    let i = 0; const fino = (s) => () => { for (; i <= s * 60; i++) { AZIONI.soccorre(k, t0 + i / 60, m); k.quadro(1 / 60, -1) } k.posa.scrivi(aiuto.riga); f.posa.scrivi(ferito.riga) }
    C.dopoPezzo = () => g.G.remove(coppia)
    // la panca: il cliente che parla senza bicchiere, provato con un corpo suo e guardato dall'altra parte del tavolo
    const cl = g.gente.find((p) => p.d.fa === 'siede' && p.m.fa === 'parla' && p.m.bicchiere === -1 && p.m.panca), viste = []
    if (cl) {
      const vero = P.muovi.bind(P), kc = cl.corpo; P.muovi = (p, ...r) => { if (p !== cl) vero(p, ...r) }; C.dopoPezzo = () => { P.muovi = vero; g.G.remove(coppia) }
      const { turno } = await import('/src/gesti-vivi.js'); let parola = 60; const intero = Math.ceil(turno(60, kc.s, .09)); while (turno(parola, kc.s, .09) < intero) parola += 1 / 240 // da quando prende la parola
      const y = kc.y + .75, siede = (s) => () => { const tt = parola + s; for (let j = -120; j <= 0; j++) { AZIONI.siede(kc, tt + j / 60, cl.m); kc.quadro(1 / 60, -1) } kc.posa.scrivi(cl.riga) }
      const fx = Math.sin(kc.giro), fz = Math.cos(kc.giro), O = (a, su, d) => W([kc.x + fx * d + fz * a, y + su, kc.z + fz * d - fx * a])
      for (const [n, s] of [['panca-parla', 4], ['panca-ascolta', 8]]) viste.push({ n, occhio: O(1.5, .45, 1.5), mira: O(0, .1, 0), fov: 46, qui, fai: siede(s) })
    }
    viste.push({ n: 'lontano', occhio: R([.35, 2.4, -5]), mira: R([.34, .31, .06]), fov: 48, qui, fai: fino(.5) }, { n: '2m', occhio: R([.35, 1.42, -1.95]), mira: R([.34, .31, .06]), fov: 48, qui, fai: fino(1) }, { n: '50cm', occhio: R([-.1, .75, -.45]), mira: R([-.05, .22, .15]), fov: 62, near: .03, qui, fai: fino(1.2) }, { n: 'ascolta-2m', occhio: R([.36, 2.36, -1.32]), mira: R([.32, .28, .05]), fov: 48, qui, fai: fino(4) }, { n: 'chiama-2m', occhio: R([.35, 1.42, -1.95]), mira: R([.34, .5, .06]), fov: 52, qui, fai: fino(6.2) }, { n: 'chiama-faccia', occhio: R([1.5, 1.1, -1.1]), mira: R([.1, .7, .3]), fov: 52, qui, fai: fino(6.4) }); void passo
    return viste
  }

  // ───────── Persone: cappelli in aria sulla pista, caschetto addosso a una sciatrice in posa
  const spazio = async () => { const [x, z] = S.giro.uscita(M.impianti.find((i) => i.nome.startsWith('Saxner'))); await vai(x, z); return [x, M.altezza(x, z), z] }
  const cappelli = (nomi) => async () => {
    const [x, y, z] = await spazio(), { cappello } = await import('/src/berretti.js'), { LANE } = await import('/src/persone-guardaroba.js'), liv = [0, 1, 2].map((d) => { const G = new M.scena.constructor(); nomi.forEach((n, i) => { const [tipo, base, secondo, terzo, seme] = LANE[n], o = cappello(tipo, { base, secondo, terzo, seme }, d); o.position.set(x + (i - (nomi.length - 1) / 2) * .3, y + 1.5, z); o.rotation.y = Math.PI + .5; o.traverse((q) => { q.castShadow = true }); G.add(o) }); G.visible = false; M.scena.add(G); return G })
    C.dopoPezzo = () => liv.forEach((G) => { M.scena.remove(G) }); const mostra = (d) => () => liv.forEach((G, i) => { G.visible = i === d })
    return [[8, 2, 'lontano', 12], [2, 1, '2m', 28], [.55, 0, '50cm', 60], [.3, 0, '30cm', 60]].map(([d, l, n, fov]) => ({ n, occhio: [x + (n === '30cm' ? -.15 : 0), y + 1.62 + d * .12, z + d], mira: [x + (n === '30cm' ? -.15 : 0), y + 1.62, z], fov, near: .02, fai: mostra(l) }))
  }
  T.pompon = cappelli(['berretto0', 'berretto7']); T.colbacchi = cappelli(['colbacco1', 'colbacco2'])
  T.capelli = async () => {
    const [x, y, z] = await spazio(), K = await import('/src/persone-corpo.js'), { Posa } = await import('/src/persone-ossa.js'), { vesti, tinteggia } = await import('/src/persone-guardaroba.js'); await K.carica(); await K.caricaTrame()
    const P = M.persone, riga = P.righe.pop(), spec = vesti('sciatrice', 1, { cappello: true, chioma: 'caschetto' }), liv = [1, 2].map((l) => { const o = new P.provino[0].constructor(K.cuci([{ ...spec, riga }], l), P.mat.m); o.customDepthMaterial = P.mat.d; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.visible = false; M.scena.add(o); return o }); tinteggia(spec, riga)
    const p = new Posa(spec.forma, spec.scala), testa = V3(0, 0, 0); Object.assign(p, { x, y, z }); p.azzera(); p.gira('L_UpperArm', 0, -18, -27); p.gira('R_UpperArm', 0, 18, 27); p.gira('Head', 4, 0); p.avanti(); p.scrivi(riga); p.punto(testa, 'Head', 0, .075, 0)
    C.dopoPezzo = () => { liv.forEach((o) => M.scena.remove(o)); P.righe.push(riga) }
    return [[20, 0, 48, 'lontano', 8], [2, 0, 60, '2m', 32], [.55, 0, 72, '50cm', 52], [.6, 0, 170, 'nuca-60cm', 50], [2, 1, 150, 'leggera-2m', 32]].map(([d, l, az, n, fov]) => ({ n, occhio: [testa.x + Math.sin(az * rad) * d, testa.y + d * .1, testa.z + Math.cos(az * rad) * d], mira: testa.toArray(), fov, near: .025, fai: () => { p.scrivi(riga); liv.forEach((o, i) => { o.visible = i === l }) } }))
  }

  // ───────── Chi gioca: mani e scarponi, fermo alla partenza
  const io = async () => { const [x, , z] = tu.gruppo.position.toArray(); await vai(x, z); tu.gruppo.updateMatrixWorld(true); C.dopoPezzo = () => { tu.gruppo.visible = false; tu.dita?.nude?.(false) }; return locale(tu.gruppo) }
  T.mani = async () => {
    const W = await io(), h = tu.punti.manine[1].toArray(), lato = Math.sign(h[0]) || 1, O = (a, b, d) => W([h[0] + lato * a, h[1] + b, h[2] + d]), dito = (liv, nuda) => () => { tu.gruppo.visible = true; tu.dita.nude(!!nuda); tu.dita.dettaglio?.(liv) }
    return [{ n: 'lontano', occhio: O(4, .8, -5), mira: W([0, 1, 0]), fov: 30, fai: dito(1) }, { n: '2m', occhio: O(1.5, .4, -1.3), mira: O(0, 0, 0), fov: 26, fai: dito(1) }, { n: '50cm', occhio: O(.35, .22, -.28), mira: O(0, 0, 0), fov: 32, near: .02, fai: dito(0) }, { n: '20cm', occhio: O(.13, .09, -.12), mira: O(0, 0, 0), fov: 42, near: .02, fai: dito(0) }, { n: 'pelle-50cm', occhio: O(.35, .22, -.28), mira: O(0, 0, 0), fov: 32, near: .02, fai: dito(0, true) }, { n: 'pelle-20cm', occhio: O(.13, .09, -.12), mira: O(0, 0, 0), fov: 42, near: .02, fai: dito(0, true) }]
  }
  T.scarponi = async () => {
    const W = await io(), k = (tu.punti.cav?.[1] ?? V3(.15, .2, 0)).toArray(), lato = Math.sign(k[0]) || 1, O = (a, b, d) => W([k[0] + lato * a, k[1] + b, k[2] + d]), fai = () => { tu.gruppo.visible = true }
    return [{ n: 'lontano', occhio: O(4, 1, -4), mira: O(0, .3, 0), fov: 30, fai }, { n: '2m', occhio: O(1.6, .5, -1), mira: O(0, .05, 0), fov: 26, fai }, { n: '50cm', occhio: O(.42, .2, -.18), mira: O(0, .05, 0), fov: 46, near: .02, fai }, { n: '25cm', occhio: O(.22, .1, -.1), mira: O(0, .05, 0), fov: 46, near: .02, fai }]
  }
  // le suole si vedono solo da sotto: lo stampo di chi gioca, coi suoi colori di vertice, girato verso chi guarda
  T.suole = async () => {
    const [x, y, z] = await spazio(), { geometriaScarpone } = await import('/src/scarponi.js'); let modello, Maglia
    tu.gruppo.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh) Maglia ??= o.constructor; if (o.isMesh && [-1, 1].some((l) => [0, 1, 2].some((d) => ['s-cresta', 's-brace'].some((id) => geometriaScarpone(id, l, d) === o.geometry)))) modello ??= o }); if (!modello || !Maglia) throw Error('scarpone di chi gioca non trovato')
    const due = [['s-cresta', -.18], ['m-duna', .18]].map(([id, dx]) => { const o = new Maglia(geometriaScarpone(id, 1, 0), modello.material); o.position.set(x + dx, y + 1.4, z); o.rotation.x = -Math.PI / 2; o.updateMorphTargets(); M.scena.add(o); return o }); C.dopoPezzo = () => due.forEach((o) => M.scena.remove(o))
    return [{ n: '50cm', occhio: [x, y + 1.5, z + .6], mira: [x, y + 1.4, z], fov: 50, near: .02 }]
  }

  // ───────── Animali
  T.lupo = async () => {
    const { Disegno, scaricaAnimale } = await import('/src/animali-disegno.js'), { SPECIE } = await import('/src/animali-specie.js'), { Corpo } = await import('/src/animali-corpo.js'); await vai(-538, -500)
    const D = new Disegno(M.scena), Y = D.aggiungi(await scaricaAnimale('lupo'), SPECIE.lupo), h = (a, b) => M.altezza(a, b); let posto
    for (let i = 0; i < 225 && !posto; i++) { const x = -538 + 3 * (i % 15 - 7), z = -500 + 3 * (Math.floor(i / 15) - 7), gx = h(x + 1, z) - h(x - 1, z), gz = h(x, z + 1) - h(x, z - 1); if (Math.hypot(gx, gz) > .65 || M.urto(x, z)) continue; let ok = true; for (let j = 0; j < 16 && ok; j++) for (const r of [1, 2, 3]) { const a = x + r * Math.sin(j * Math.PI / 8), b = z + r * Math.cos(j * Math.PI / 8); if (M.urto(a, b) || Math.abs(h(a, b) - h(x, z)) > .45 * r) ok = false } if (ok) posto = [x, z, Math.atan2(gx, gz)] }
    if (!posto) throw Error('radura assente'); const [x, z, rot] = posto; C.dopoPezzo = () => { D.radice.visible = false }
    return [['lontano', 65, 12, 20], ['2m', 60, 2.4, 40], ['50cm', 90, .62, 50], ['gola-50cm', 42, .75, 45], ['nuca', 123, 1.1, 35], ['ululato', 82, 1, 45]].map(([n, ang, d, fov]) => {
      const K = new Corpo(Y.O); Object.assign(K, { t: 1.25, fase: .36, ulula: n === 'ululato' ? 1 : 0 }); K.posa(x, z, rot); for (let j = 0; j < 60; j++) K.muovi(1 / 60, x, z, rot, 0, 'passo', h, () => 0)
      const mira = d < 2 ? [12, 13, 14].map((i) => K.P[i] * .7 + K.P[i + 3] * .3) : [x, h(x, z) + .58, z], a = rot + ang * rad, cx = mira[0] + Math.sin(a) * d, cz = mira[2] + Math.cos(a) * d
      return { n, occhio: [cx, Math.max(mira[1] + .09 * d, h(cx, cz) + .2), cz], mira, fov, near: .03, qui: [x, h(x, z), z], fai: () => { D.comincia(x, h(x, z), z); if (!D.metti(Y, K, d)) throw Error('lupo assente'); D.finisci() } }
    })
  }
  T.aquila = async () => {
    const A = M.animali; await A.pronto; await vai(-538, -500); const g = { x: -538, z: -500 }, regia = Object.assign(Object.create(A), { me: { x: g.x + 900, z: g.z }, t: 0 })
    const base = Math.PI - Math.asin(.86) - .23 * .51, r = 62, x = g.x + r * (1 + .25 * Math.sin(base)), viste = []
    for (const [n, q, d, az, el] of [['lontano', 30, 20, 10, -40], ['2m-battito', 30, 2.4, 20, 25], ['2m-rilascio', 38, 2.4, 20, 25], ['2m-planata', 60, 2.4, 20, 25], ['50cm', 38, .6, 160, 60]]) {
      const b = A.nuovo('aquila', x, g.z, () => .5, g); Object.assign(b, { inAria: true, base, r, q: 94, senso: 1, fase: 0, t: 0, rotta: 0, x, y: A.suolo(g.x, g.z) + 94 + 14 * Math.sin(base), z: g.z, vx: 0, vy: 0, vz: 13 }); Object.assign(b.C, { w: .38, t: 1.25, batte: .8, diedro: .14, indietro: .05 }); regia.t = 0; for (let i = 0; i <= q; i++) { regia.t = i / 60; regia.vola(b, 1 / 60) }
      const a = b.rotta + az * rad, h = el * rad, [mx, my, mz] = d < 1 ? b.C.P.subarray(36, 39) : [b.x, b.y, b.z], occhio = [mx + d * Math.cos(h) * Math.sin(a), my + d * Math.sin(h), mz + d * Math.cos(h) * Math.cos(a)]
      viste.push({ n, occhio, mira: [mx, my, mz], fov: d > 10 ? 14 : 52, near: .03, qui: [b.x, b.y, b.z], fai: () => { posa(occhio, [mx, my, mz], d > 10 ? 14 : 52, .03); A.mosso = true; A.uccelli.push(b); try { M.aggiorna(c, { x: b.x, y: b.y, z: b.z }, C.t += 1 / 60) } finally { A.uccelli.pop() } } })
    }
    return viste
  }

  // ───────── Bosco
  const alberi = async (x0, z0, buono) => {
    await vai(x0, z0); const vivi = new Set(), k = (x, z) => Math.fround(x) + ',' + Math.fround(z); for (const f of M.boschi.foreste.values()) for (let i = 0; i < f.length; i += 5) vivi.add(k(f[i], f[i + 2]))
    const L = [...M.alberiRilevati(x0 - 120, z0 - 120, 240)].filter(([x, z]) => vivi.has(k(x, z))).sort((a, b) => Math.hypot(a[0] - x0, a[1] - z0) - Math.hypot(b[0] - x0, b[1] - z0))
    for (const lungo of [42, 22, 10]) for (const [x, z, h, s] of L) { if (!buono(h, s)) continue; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, dx = Math.sin(a), dz = Math.cos(a); if (L.some(([u, v]) => { const t = (u - x) * dx + (v - z) * dz; return t > 1 && t < lungo && Math.abs((u - x) * dz - (v - z) * dx) < 2.2 })) continue; if ([8, 20, 40].every((d) => d > lungo || Math.abs(M.altezza(x + dx * d, z + dz * d) - M.altezza(x, z)) < d * .5)) return { x, z, h, a } } }
    throw Error('nessun albero con la vista libera: ' + L.length + ' vivi, ' + L.filter((q) => buono(q[2], q[3])).length + ' giusti')
  }
  T.latifoglia = async () => { const { x, z, h, a } = await alberi(-687, -626, (h, s) => s === 3 && h > 5), y = M.altezza(x, z), P = (d) => [x + Math.sin(a) * d, z + Math.cos(a) * d]; return [[40, 'lontano'], [20, '20m'], [8, '8m']].map(([d, n]) => ({ n, occhio: terra(...P(d)), mira: [x, y + h * .46, z], fov: d > 30 ? 34 : 62 })).concat([[2, '2m'], [.75, '50cm']].map(([d, n]) => ({ n, occhio: terra(...P(d)), mira: [x, y + 1.9, z], fov: 60, near: .03 })), [{ n: 'da-sotto', occhio: terra(...P(2.6), 1.6), mira: [x, y + h * .62, z], fov: 74, near: .03 }]) }
  // gli ontani lungo il torrente e gli alberi soli in paese
  T.rive = async () => { await vai(290, -1352); return [['torrente', [268, -1372], [300, -1345], 3], ['passerella', [232, -1378], [250, -1354], 3], ['prato', [166, -1476], [158, -1500], 4], ['rio', [140, -1290], [100, -1288], 3]].map(([n, o, m, su]) => ({ n, occhio: terra(...o), mira: terra(...m, su), fov: 56 })) }
  T.radici = async () => { const { x, z, a } = await alberi(-445, -437, (h, s) => s !== 3 && h > 12), y = M.altezza(x, z), P = (d, g) => [x + Math.sin(a + g) * d, z + Math.cos(a + g) * d]; return [[12, 0, 'lontano', 1.7, 40], [2.4, 0, '2m', 1.4, 50], [.95, 0, '50cm', .6, 60], [2.4, 1.2, '2m-girando', 1.4, 50], [2.4, 2.4, '2m-dietro', 1.4, 50]].map(([d, g, n, su, fov]) => ({ n, occhio: terra(...P(d, g), su), mira: [x, y + (d > 5 ? 2 : .25), z], fov, near: .03 })) }
  T.casette = async () => {
    const V = X.giochi.percorsi.lista.find((v) => v.id === 'gnomi'), viste = [], { LUCE } = await import('/src/luce.js'); V.gruppo.visible = true; C.casa = V.gruppo.getObjectByName('Ceppo Stella')
    for (const [nome, s] of [['Stella', 106], ['Luna', 182], ['Abete', 310]]) {
      const o = V.gruppo.getObjectByName('Ceppo ' + nome), { x, z } = o.position, k = o.scale.x, g = o.rotation.y, base = M.altezza(x, z), P = (u, v) => [x + k * (Math.cos(g) * u + Math.sin(g) * v), z + k * (Math.cos(g) * v - Math.sin(g) * u)], q = V.posto(s - 6), [ax, az] = P(.4, 3.4), [bx, bz] = P(.25, 1.75), prima = async () => { M.cielo.ora(12, 0); await vai(x, z); V.gruppo.visible = true }
      viste.push({ n: nome + '-lontano', prima, occhio: terra(q.x, q.z), mira: [x, base + 1.4 * k, z], fov: 58 }, { n: nome + '-2m', occhio: terra(ax, az, 1.6), mira: [x, base + 1.2 * k, z], fov: 62 }, { n: nome + '-50cm', occhio: [bx, base + 1.35 * k, bz], mira: [...P(0, 1).slice(0, 1), base + 1 * k, P(0, 1)[1]], fov: 62, near: .03 })
      const [ux, uz] = P(1.5, 2.4), [tx, tz] = P(2.2, 4.4), [gx, gz] = P(1.35, 2.5), sera = (w) => async () => { for (let h = 15.5; h < 21; h += .04) { M.cielo.ora(h, 0); C.t += 1 / 60; M.aggiorna(c, { x, y: base, z }, C.t); if (LUCE.uGiorno.value.w >= w) break } }
      viste.push({ n: nome + '-sotto', occhio: [ux, base + .75 * k, uz], mira: [x, base + 1.65 * k, z], fov: 58 }, { n: nome + '-tetto', occhio: [tx, base + 3.6 * k, tz], mira: [x, base + 2.2 * k, z], fov: 46 }, { n: nome + '-gradini', occhio: [gx, base + 1.15 * k, gz], mira: [...P(.2, 1.3).slice(0, 1), base + .1 * k, P(.2, 1.3)[1]], fov: 52, near: .05 },
        { n: nome + '-imbrunire', prima: sera(.04), occhio: terra(ax, az, 1.6), mira: [x, base + 1.2 * k, z], fov: 62 }, { n: nome + '-notte', prima: sera(.8), occhio: terra(ax, az, 1.6), mira: [x, base + 1.2 * k, z], fov: 62 })
    }
    return viste
  }

  /** Chi scia passa accanto a una latifoglia e per un attimo il fusto sta fra la camera e la persona: otto fotogrammi, uno ogni 100 ms, coi passi veri da un sessantesimo. */
  T.dissolvenza = async () => {
    const { x, z } = await alberi(158, -1500, (h, s) => s === 3 && h > 8), dx = Math.SQRT1_2, dz = Math.SQRT1_2, { ARIA_BOSCO } = await import('/src/alberi.js'), P = (d, l, su) => { const a = x + dx * d - dz * l, b = z + dz * d + dx * l; return [a, M.altezza(a, b) + su, b] }; let d = -3
    const metti = (v) => { v.occhio = P(d - 5.2, -1.1, 2.4); v.mira = P(d, 1.1, 1); const q = P(d, 1.1, 0); tu.gruppo.visible = true; tu.gruppo.position.set(...q); v.qui = q; posa(v.occhio, v.mira, 62, .1) }
    const passo = (v) => { d += 9 / 60; metti(v); C.t += 1 / 60; ARIA_BOSCO.uChi.value.set(v.qui[0], v.qui[1] + .75, v.qui[2], 1.5); ARIA_BOSCO.uAlVolante.value = 0; M.aggiorna(c, { x: v.qui[0], y: v.qui[1], z: v.qui[2] }, C.t); posa(v.occhio, v.mira, 62, .1) }
    C.dopoPezzo = () => { tu.gruppo.visible = false }; const primo = {}; metti(primo)
    return Array.from({ length: 8 }, (_, k) => ({ n: `f${k}`, occhio: primo.occhio, mira: primo.mira, qui: primo.qui, fov: 62, near: .1, fermo: k > 0, fai() { if (k) for (let j = 0; j < 6; j++) passo(this) } }))
  }
  /** Quanto costa una casetta: la stessa vista con e senza, alternate cinque volte. */
  C.costo = async (i) => {
    const v = C.viste[i], r = sc.r, gl = r.getContext(), px = new Uint8Array(4), righe = []; await v.prima?.(); await C.inquadra(v); r.info.autoReset = false
    for (let g = 0; g < 10; g++) { const con = g % 4 === 0 || g % 4 === 3, m = C.casa.layers.mask; for (const o of C.casa.children) o.layers.mask = con ? m : 0; const T = []; let info; for (let j = 0; j < 17; j++) { const t = window.OROLOGIO.vero(); r.info.reset(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); T.push(window.OROLOGIO.vero() - t); info = [r.info.render.triangles, r.info.render.calls] } for (const o of C.casa.children) o.layers.mask = m; T.sort((a, b) => a - b); righe.push([con ? 'con' : 'senza', +T[8].toFixed(1), ...info]) }
    return righe
  }

  // ───────── Nevicata: il passaggio del millesimo secondo a camera ferma, poi in discesa a 18 m/s. Per ultima: cambia il tempo.
  T.nevicata = async () => {
    await vai(-538, -500); const f = sc.meteoAp.fiocchi, s = f.g.getAttribute('seme'); let q = 27012; for (let i = 0; i < s.array.length; i++) { q = (Math.imul(q, 1664525) + 1013904223) >>> 0; s.array[i] = q / 4294967296 } s.needsUpdate = true
    M.cielo.meteo('nevicata', 0); C.dopoPezzo = () => M.cielo.meteo('sereno', 0); const a = Math.PI / 3, dx = Math.sin(a), dz = -Math.cos(a), o = terra(-538, -500, 1.8), vel = sc.meteoAp.vel.clone()
    const v = (n, t, corsa) => ({ n, occhio: o, mira: [o[0] + dx, o[1], o[2] + dz], fov: 62, near: .15, fai: () => { f.u.uVia.value.set(0, 0, 0); f.aggiorna(1 / 60, c, t, M.cielo.T.neve, vel.set(dx * corsa, 0, dz * corsa), 0) } })
    return [v('ciclo-1', 1000 - 2 / 60, 0), v('ciclo-2', 1000 - 1 / 60, 0), v('ciclo-3', 1000, 0), v('ciclo-4', 1000 + 1 / 60, 0), v('discesa', 20, 18)]
  }
  /** Chi disegna quello che si vede in un punto della foto? Si spegne un pezzo di mondo per volta e si guarda se il punto cambia. zone: { nome: [x, y, raggio] } in punti della foto. */
  C.chiE = async (i, zone) => {
    const v = C.viste[i], r = sc.r, gl = r.getContext(); await C.inquadra(v); for (let k = 0; k < 6; k++) sc.ritrae()
    const H = gl.drawingBufferHeight, scala = gl.drawingBufferWidth / 1280, leggi = ([x, y, m]) => { const q = Math.round(m * scala), l = q * 2 + 1, b = new Uint8Array(l * l * 4); gl.readPixels(Math.round(x * scala) - q, H - Math.round(y * scala) - q, l, l, gl.RGBA, gl.UNSIGNED_BYTE, b); return b }
    const foto = () => { sc.ritrae(); sc.ritrae(); return Object.fromEntries(Object.entries(zone).map(([n, z]) => [n, leggi(z)])) }, diverso = (a, b) => { let s = 0; for (let k = 0; k < a.length; k++) s += Math.abs(a[k] - b[k]); return s / a.length }
    const base = foto(), rumore = foto(), esito = {}, soglia = {}; for (const n in zone) { soglia[n] = diverso(base[n], rumore[n]) * 2 + 1.2; esito[n] = [] }
    const nome = (o) => { const g = o.geometry, p = []; for (let q = o; q && q !== M.scena; q = q.parent) p.push(q.name || q.type); return { via: p.reverse().join(' > '), materiale: o.material?.name || o.material?.type || (Array.isArray(o.material) ? 'più' : ''), programma: String(o.material?.customProgramCacheKey?.() ?? '').slice(0, 60), punti: g?.attributes?.position?.count, attributi: g ? Object.keys(g.attributes).join() : '', istanze: o.count, dati: Object.keys(o.userData ?? {}).join() } }
    const scendi = (lista, quali) => { // a metà per volta
      if (!lista.length || !quali.length) return; const via = lista.map((o) => o.visible); lista.forEach((o) => { o.visible = false }); const f = foto(); lista.forEach((o, k) => { o.visible = via[k] })
      const ancora = quali.filter((n) => diverso(base[n], f[n]) > soglia[n]); if (!ancora.length) return
      if (lista.length > 1) { const m = lista.length >> 1; scendi(lista.slice(0, m), ancora); scendi(lista.slice(m), ancora); return }
      const o = lista[0], figli = o.children.filter((q) => q.visible); if (o.geometry) for (const n of ancora) esito[n].push({ ...nome(o), quanto: +diverso(base[n], f[n]).toFixed(1) }); if (figli.length) scendi(figli, ancora) }
    scendi(M.scena.children.filter((o) => o.visible && !o.isLight), Object.keys(zone)); return { soglia, esito }
  }
  /** Prima e dopo alternati nella stessa pagina: gli stessi alberi come larici (prima) e come latifoglie (dopo). */
  C.alterna = async (i, g, quale) => { // un caso di un giro per chiamata: tutti insieme superano il tempo massimo del browser
    const v = C.viste[i], r = sc.r, gl = r.getContext(), B = M.boschi, vero = Object.getPrototypeOf(B).ciSta, px = new Uint8Array(4), righe = []
    const rifai = async (larici) => { if (larici) B.ciSta = () => false; else delete B.ciSta; for (const o of B.lontani.values()) if (o) M.scena.remove(o); B.lontani.clear(); B.foreste.clear(); B.piante.clear(); B.messo = null; B.centro.x = 1e9; B.taglio.x = 1e9; B.prepara(v.occhio[0], v.occhio[2]); await C.inquadra(v); for (let k = 0; k < 12; k++) sc.ritrae() }
    // al torrente anche tre controprove, per sapere dove va il tempo: senza la loro ombra, senza la versione da vicinissimo, senza latifoglie del tutto
    const F = 5, gruppi = { senzaOmbra: [...[B.modelli[F], B.leggeri[F]].map((o) => [o, 'castShadow'])], senzaVicinissimi: [[B.ricchi[F], 'visible']], senzaTutte: [B.ricchi[F], B.modelli[F], B.leggeri[F]].map((o) => [o, 'visible']) }, casi = i === 0 ? ['larici', 'latifoglie', ...Object.keys(gruppi)] : ['larici', 'latifoglie']
    if (quale === undefined) return casi.length; { const caso = (g % 2 ? [...casi].reverse() : casi)[quale]; if (g < 0) { await rifai(false); return righe } await rifai(caso === 'larici'); const tolti = (gruppi[caso] ?? []).filter(([o]) => o).flatMap(([o, k]) => { const L = [o, ...(o.userData.pezzi ?? [])]; return L.map((q) => { const era = k === 'visible' ? q.layers.mask : q.castShadow; if (k === 'visible') q.layers.mask = 0; else q.castShadow = false; return () => { if (k === 'visible') q.layers.mask = era; else q.castShadow = era } }) }); const T = []; let info; for (let j = 0; j < 25; j++) { const t = window.OROLOGIO.vero(); r.info.autoReset = false; r.info.reset(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); T.push(window.OROLOGIO.vero() - t); info = [r.info.render.triangles, r.info.render.calls] } for (const f of tolti) f(); T.sort((a, b) => a - b); righe.push([caso, +T[12].toFixed(1), +T[3].toFixed(1), ...info]) }
    return righe
  }
  C.apri = async (n) => { C.dopoPezzo = null; M.cielo.ora(12, 0); C.viste = await T[n](); return C.viste.map((v) => v.n) }
  C.chiudi = () => { C.dopoPezzo?.(); C.dopoPezzo = null; window.OROLOGIO.libera() }
  C.scatta = async (i) => {
    const v = C.viste[i], r = sc.r, gl = r.getContext(); await v.prima?.(); await C.inquadra(v); r.info.autoReset = false
    let info; for (let k = 0; k < 8; k++) { r.info.reset(); sc.ritrae(); info = { triangoli: r.info.render.triangles, chiamate: r.info.render.calls } }
    const foto = r.domElement.toDataURL('image/jpeg', .93).split(',')[1], k = document.createElement('canvas'); k.width = 32; k.height = 20; const g = k.getContext('2d'); g.drawImage(r.domElement, 0, 0, 32, 20); const p = g.getImageData(0, 0, 32, 20).data; let luce = 0; for (let j = 0; j < p.length; j += 4) luce += p[j] + p[j + 1] + p[j + 2]
    const px = new Uint8Array(4), ms = []; for (let j = 0; j < 7; j++) { const t = performance.timeOrigin + window.OROLOGIO.vero(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(performance.timeOrigin + window.OROLOGIO.vero() - t) }
    return { nera: luce / 1920 < 4 || gl.isContextLost(), foto, info: { ...info, ms: +ms.sort((a, b) => a - b)[3].toFixed(2), occhio: v.occhio.map((q) => +q.toFixed(3)), mira: v.mira.map((q) => +q.toFixed(3)) } }
  }
  return Object.keys(T)
}

const errori = [], scheda = [], mancano = {}, misure = {}, fatte = []; let b
const apri = async () => {
  await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 180000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
  const p = await b.newPage(); await p.setViewport({ width: L, height: A }); p.setDefaultTimeout(170000)
  p.on('pageerror', (e) => errori.push(e.stack?.split('\n').slice(0, 4).join(' | ') ?? String(e)))
  p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && (/Metal command buffer|context lost/i.test(m.text()) ? scheda : errori).push(m.text().slice(0, 700)))
  await p.evaluateOnNewDocument(() => {
    let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
    const vero = performance.now.bind(performance); let fisso = null, piu = 0; performance.now = () => fisso ?? vero() + piu
    window.OROLOGIO = { vero, ferma() { fisso ??= performance.now() }, avanti(ms) { fisso += ms }, libera() { if (fisso !== null) { piu = Math.max(piu, fisso - vero()); fisso = null } } }
  })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa' && document.body.dataset.vivo")
  await p.evaluate((n) => { const s = __s.scena; s.scegli(n); s.bloccaQualita = true; document.getElementById('giretto').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("window.__s.S?.R?.extra?.giochi && document.body.dataset.schermo === 'sci'")
  await p.waitForFunction("!document.body.classList.contains('sipario')", { polling: 250 }); await new Promise((r) => setTimeout(r, 2500))
  return [p, await p.evaluate(catalogo)]
}
try {
  let [p, nomi] = await apri(), daAvvio = 0; const OGNI = +(E.OGNI ?? 5)
  for (const n of nomi) {
    if (scelti.length && !scelti.includes(n)) continue
    if (daAvvio++ >= OGNI) { [p] = await apri(); daAvvio = 1 }
    const t0 = Date.now()
    for (let volta = 1; volta < 3; volta++) try {
      misure[n] = {}; delete mancano[n]; const viste = await p.evaluate((n) => CP.apri(n), n)
      for (const [i, v] of viste.entries()) { const r = await p.evaluate((i) => CP.scatta(i), i); if (r.nera) throw Error('foto nera ' + v); writeFileSync(join(DOVE, `${n}_${v}.jpg`), Buffer.from(r.foto, 'base64')); misure[n][v] = r.info }
      if (n === 'casette') { const t = await p.evaluate(async () => { const i = CP.viste.findIndex((v) => v.n === 'Stella-2m'); await CP.viste[0].prima(); return CP.costo(i) }); console.log('costo casa Stella', JSON.stringify(t)); writeFileSync(join(DOVE, 'costo-stella.json'), JSON.stringify(t)) }
      await p.evaluate(() => CP.chiudi()); fatte.push([n, viste]); console.log(n, viste.length, 'viste', ((Date.now() - t0) / 1000).toFixed(1) + ' s'); break
    } catch (e) {
      mancano[n] = e.message.split('\n').slice(0, 2).join(' ').slice(0, 400); console.log('manca', n, 'tentativo', volta, mancano[n]); if (!/timed out/.test(mancano[n])) await p.evaluate(() => CP.chiudi()).catch(() => {})
      if (!/foto nera|closed|detached|crash|timed out/i.test(mancano[n])) break
      ;[p] = await apri(); daAvvio = 1
    }
  }
  if (versione === 'dopo' && E.TEMPI) { // chi sono le schegge, le palle e lo sbuffo davanti al noleggio; e quanto costa il prato
    const p = (await b.pages()).at(-1); await p.evaluate(() => CP.apri('rive')); const chi = await p.evaluate(() => CP.chiE(0, { scheggia: [634, 710, 4], palla: [667, 694, 5], 'palla-grande': [835, 780, 8], 'palla-cassetta': [600, 602, 5], sbuffo: [855, 297, 5] })); console.log(JSON.stringify(chi, null, 1)); writeFileSync(join(DOVE, 'chi-e.json'), JSON.stringify(chi, null, 1))
    for (const k of [0, 2]) { const t = [], quanti = await p.evaluate((k) => CP.alterna(k, 0), k); for (let g = 0; g < 5; g++) for (let q = 0; q < quanti; q++) t.push(...await p.evaluate((k, g, q) => CP.alterna(k, g, q), k, g, q)); console.log(['torrente', '', 'prato'][k], JSON.stringify(t)); writeFileSync(join(DOVE, `tempi-${k}.json`), JSON.stringify(t)) }
  }
  const f = await b.newPage(); for (const [n, viste] of fatte) {
    await f.setViewport({ width: 1800, height: 600 }); await f.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:#10151d}p{margin:4px 8px;font:600 18px sans-serif;color:#fff}img{width:100%;display:block}</style>` + viste.map((v) => `<div><p>${versione} · ${n} · ${v}</p><img src="data:image/jpeg;base64,${readFileSync(join(DOVE, `${n}_${v}.jpg`)).toString('base64')}"></div>`).join(''))
    await f.screenshot({ path: join(DOVE, `foglio-${n}.jpg`), type: 'jpeg', quality: 86, fullPage: true })
  }
} finally {
  writeFileSync(join(DOVE, 'misure.json'), JSON.stringify({ versione, livello: E.LIVELLO ?? 'ultra', mancano, errori, scheda, misure }, null, 1)); await b?.close()
}
console.log(fatte.length, 'pezzi,', Object.keys(mancano).length, 'mancano', mancano, errori.length, 'errori', errori.slice(0, 5))
if (!fatte.length || (versione === 'dopo' && errori.length)) process.exit(1)
