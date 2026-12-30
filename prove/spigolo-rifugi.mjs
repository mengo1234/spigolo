// PORTA=5410 USCITE=… node prove/spigolo-rifugi.mjs prima|dopo [oggetto …]
// Rifugi, banco, arredi, stoviglie, case, steccati e strada dentro al gioco vero, a 50 cm, 2 m, distanza di gioco (6 m) e 10 m.
// Le camere sono numeri fissi: stesso luogo, stessa luce, stesso livello sulla versione vecchia e su quella nuova. Quello che manca si annota e si va avanti.
// Una pagina sola, un oggetto dopo l'altro per rifugio: il tempo se ne va quasi tutto nell'aprire il gioco. SOLO='porta,scala' o i nomi in coda ne scelgono alcuni.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// [rifugio, [[occhio x, y, z, mira x, y, z, campo] × 4]] nelle coordinate del rifugio: 50 cm, 2 m, gioco, 10 m. Scelte senza muri né gente in mezzo.
export const VISTE = {
  'tavolo-pesante': ["Flecknerhütte", [[-14.19,1.51,5.38,-14.4,1.35,4.95,50],[-13.62,1.62,5.93,-15,1.17,4.6,50],[-19.12,2.67,8.62,-15,1.17,4.6,60],[-21.87,2.37,11.31,-15,1.17,4.6,40]]],
  'tavolo-birra': ["Kalcheralm", [[-6.27,1.49,6.21,-6.49,1.33,5.78,50],[-6.31,1.62,7.3,-7.2,1.17,5.6,50],[-11.21,2.67,9.73,-7.2,1.17,5.6,60],[1.67,2.37,9.26,-7.2,1.17,5.6,40]]],
  'tavolo-tondo': ["Bergrestaurant Rinneralm", [[-13.57,5.08,1.82,-13.79,4.92,1.39,50],[-12.58,5.2,2.39,-14,4.75,1.1,50],[-17.98,6.25,5.26,-14,4.75,1.1,60],[-6.01,6.91,0.81,-14,4.75,1.1,40]]],
  'sedia': ["Bergrestaurant Rinneralm", [[-13.8,5.01,1.53,-13.6,4.85,1.96,50],[-12.4,5.2,0.41,-13.64,4.75,1.87,50],[-18.49,6.25,3.1,-13.64,4.75,1.87,60],[-10.8,6.15,9.35,-13.64,4.75,1.87,40]]],
  'panca': ["Kalcheralm", [[-2.89,1.23,4.03,-3.1,1.07,3.6,50],[-2.76,1.57,5.33,-3.6,1.12,3.6,50],[-1.09,2.62,8.79,-3.6,1.12,3.6,60],[0.58,2.32,12.24,-3.6,1.12,3.6,40]]],
  'ombrellone-aperto': ["Kalcheralm", [[-5.08,2.62,7.81,-5.7,2.97,6.9,50],[-4.14,2.62,8.02,-5.7,2.17,6.9,50],[-2.46,3.67,11.66,-5.7,2.17,6.9,60],[-0.3,3.37,14.84,-5.7,2.17,6.9,40]]],
  'ombrellone-chiuso': ["Kalcheralm", [[-4.8,2.33,9.86,-5.2,2.17,9.6,50],[-3.59,2.42,10.65,-5.2,1.97,9.6,50],[-0.38,3.47,12.76,-5.2,1.97,9.6,60],[2.83,3.17,14.86,-5.2,1.97,9.6,40]]],
  'botte': ["Kalcheralm", [[-8.76,1.53,3.24,-8.7,1.37,3.72,50],[-9.03,1.47,2.09,-8.8,1.02,4,50],[-9.5,2.52,-1.72,-8.8,1.02,4,60],[-12.9,2.22,-4.01,-8.8,1.02,4,40]]],
  'fungo': ["Kalcheralm", [[2.77,2.63,6.77,2.99,2.47,7.2,50],[2.12,2.12,5.69,3,1.67,7.4,50],[0.17,3.17,12.41,3,1.67,7.4,60],[-5.87,2.87,3.72,3,1.67,7.4,40]]],
  'lavagna': ["Kalcheralm", [[2.66,1.43,12.05,2.33,1.27,11.7,50],[4.02,1.52,12.12,2.3,1.17,11.6,50],[6.23,2.67,15.81,2.3,1.17,11.6,60],[8.84,2.37,18.62,2.3,1.17,11.6,40]]],
  'alberello': ["Flecknerhütte", [[-6.5,1.53,11.75,-6.36,1.37,11.3,50],[-8.02,1.72,11.83,-6.22,1.27,11.15,50],[-11.61,2.77,13.19,-6.22,1.27,11.15,60],[-9.13,2.47,20.3,-6.22,1.27,11.15,40]]],
  'legnaia': ["Kalcheralm", [[15.11,1.01,-2.92,14.9,0.85,-3.35,50],[15.44,1.2,-1.62,14.6,0.75,-3.35,50],[17.11,2.25,1.84,14.6,0.75,-3.35,60],[18.78,1.95,5.29,14.6,0.75,-3.35,40]]],
  'porta-kalcher': ["Kalcheralm", [[0.89,1.79,3.48,0.69,1.63,3.05,50],[1.21,2.08,4.78,0.38,1.63,3.05,50],[2.88,3.13,8.24,0.38,1.63,3.05,60],[4.55,2.83,11.69,0.38,1.63,3.05,40]]],
  'porta-midls': ["Midls Kostn", [[4.24,2.02,8.78,4.04,1.86,8.35,50],[4.44,2.31,10.08,3.6,1.86,8.35,50],[6.11,3.36,13.54,3.6,1.86,8.35,60],[5.03,3.06,17.84,3.6,1.86,8.35,40]]],
  'porta-saxner': ["Saxnerhütte", [[-1.96,1.79,-0.32,-2.17,1.63,-0.75,50],[-1.76,2.08,0.98,-2.6,1.63,-0.75,50],[-0.09,3.13,4.44,-2.6,1.63,-0.75,60],[1.58,2.83,7.89,-2.6,1.63,-0.75,40]]],
  'lanterna': ["Kalcheralm", [[-10.95,2.26,-5.8,-10.74,2.1,-6.23,50],[-11.58,2.55,-4.5,-10.74,2.1,-6.23,50],[-14.87,3.6,-2.22,-10.74,2.1,-6.23,60],[-17.63,3.3,0.46,-10.74,2.1,-6.23,40]]],
  'finestra-kalcher': ["Kalcheralm", [[15.92,1.66,-8.19,15.49,1.5,-7.98,50],[17.22,2.15,-8.44,15.49,1.7,-7.6,50],[20.68,3.2,-10.11,15.49,1.7,-7.6,60],[24.13,2.9,-11.78,15.49,1.7,-7.6,40]]],
  'finestra-saxner': ["Saxnerhütte", [[3.43,1.73,-10.22,3.22,1.57,-9.79,50],[2.76,2.44,-11.52,3.6,1.99,-9.79,50],[1.09,3.5,-14.98,3.6,1.99,-9.79,60],[-0.58,3.19,-18.43,3.6,1.99,-9.79,40]]],
  'finestra-midls': ["Midls Kostn", [[6.77,1.61,-0.18,6.98,1.45,-0.61,50],[7.44,2.38,1.12,6.6,1.92,-0.61,50],[9.11,3.42,4.58,6.6,1.92,-0.61,60],[10.78,3.13,8.03,6.6,1.92,-0.61,40]]],
  'vetrata-stubn': ["Ratschingser Stub'n", [[-3.19,-5.25,-14.18,-2.93,-5.35,-13.64,50],[-2.56,-4.38,-15.62,-1.6,-4.58,-13.64,50],[-4.11,-3.08,-18.83,-1.6,-4.58,-13.64,60],[-5.78,-3.38,-22.28,-1.6,-4.58,-13.64,40]]],
  'muro-stubn': ["Ratschingser Stub'n", [[1.1,-4.95,-20.7,0.9,-5.3,-19.7,50],[1.7,-4.5,-22,0.9,-5.3,-19.7,50],[3.5,-3.4,-26,0.9,-5.3,-19.7,60],[4.5,-3,-29.5,0.9,-5.3,-19.7,40]]],
  'vetrata-rinner': ["Bergrestaurant Rinneralm", [[0.87,0.88,-5.71,1.08,0.72,-6.14,50],[-0.56,2.4,-4.41,-1.4,1.94,-6.14,50],[1.11,3.44,-0.95,-1.4,1.94,-6.14,60],[2.78,3.14,2.5,-1.4,1.94,-6.14,40]]],
  'scala': ["Kalcheralm", [[2.2,0.8,13.04,1.7,0.45,12.7,50],[-0.64,0.8,14.43,0.2,0.35,12.7,50],[-2.31,1.85,17.89,0.2,0.35,12.7,60],[4.56,1.95,21.7,0.2,0.35,12.7,40]]],
  'parapetto': ["Kalcheralm", [[-6.79,1.56,12.83,-7,1.4,12.4,50],[-6.16,1.45,14.13,-7,1,12.4,50],[-4.49,2.5,17.59,-7,1,12.4,60],[-2.82,2.2,21.04,-7,1,12.4,40]]],
  'facciata': ["Kalcheralm", [[1.06,2.7,3.74,0.8,2.6,3.2,50],[1.67,2.7,5,0.8,2.6,3.2,50],[-4.46,4.1,5.55,0.8,2.6,3.2,60],[2.23,3.8,12.69,0.8,2.6,3.2,40]]],
  'gronda': ["Saxnerhütte", [[-6.36,3.76,4.6,-6.8,3.6,4.4,50],[-4.95,4.05,3.87,-6.8,3.6,4.4,50],[-1.54,5.1,6.75,-6.8,3.6,4.4,60],[1.96,4.8,8.32,-6.8,3.6,4.4,40]]],
  'focolare': ["Bergrestaurant Rinneralm", [[-9.61,1.26,10.23,-9.4,1.1,9.8,50],[-8.56,1.55,11.53,-9.4,1.1,9.8,50],[-6.89,2.6,14.99,-9.4,1.1,9.8,60],[-5.22,2.3,18.44,-9.4,1.1,9.8,40]]],
}
/** Da dove si misura il costo di un fotogramma. */
export const COSTI = { 'costo-kalcher': ['Kalcheralm', [-9.5, 2.3, 9.6, 1, 1.4, 4.5, 60]], 'costo-rinner': ['Bergrestaurant Rinneralm', [-11.5, 2.5, 17, 4, 1.3, 7, 60]], 'costo-tenne': ['Tenne Lodges', [-13.2, 1.8, 7, -11, 1.1, 2, 60]] }
const NOMI = ['50cm', '2m', 'gioco', '10m']
export const ALTRI = ['banco', 'cibi', 'casa-1', 'casa-2', 'casa-3', 'steccato', 'palina', 'strada']

async function prova() {
  const { default: puppeteer } = await import('puppeteer-core')
  const E = process.env, [quando, ...coda] = process.argv.slice(2)
  if (!['prima', 'dopo'].includes(quando)) { console.error('Uso: node prove/spigolo-rifugi.mjs prima|dopo [oggetto …]'); process.exit(2) }
  const pre = [...coda, ...(E.SOLO ?? '').split(',').filter(Boolean)], serve = (n) => !pre.length || pre.some((q) => n.startsWith(q) || q.startsWith(n + '-'))
  const cartella = join(E.USCITE || 'prove/uscite/spigolo-rifugi', quando); mkdirSync(cartella, { recursive: true })
  const livello = E.LIVELLO || 'ultra', esiti = { quando, livello, foto: {}, mancano: [], errori: [] }, t0 = Date.now(), ora = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s'
  let b, p
  /** Apre il gioco e ferma la scena. Si rifà da capo quando la scheda grafica cede: sui Mac virtuali da quel momento le foto escono nere. */
  const apri = async () => {
    await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO || 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] })
    p = await b.newPage(); await p.setViewport({ width: 1200, height: 800 })
    p.on('pageerror', (e) => esiti.errori.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) esiti.errori.push(m.text().slice(0, 600)) })
    await p.goto(`http://127.0.0.1:${E.PORTA || 5410}/?edifici=${livello}`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 300000 })
    await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 600000 })
    await p.waitForFunction("!document.body.classList.contains('sipario')", { timeout: 60000 }).catch(() => p.evaluate(() => document.body.classList.remove('sipario'))) // il velo di apertura deve essere andato prima di fermare la scena
    await p.evaluate(async (livello) => {
      const sc = window.__s.scena, M = sc.ap; window.__s.S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}; sc.scorri = () => {}; sc.tu.gruppo.visible = false
      sc.bloccaQualita = true; sc.scegli(livello); if (livello === 'alta' || livello === 'ultra') await sc.finitura.prepara()
      const finito = () => window.__fabbrica?.finito() ?? new Promise((r) => setTimeout(r, 2500))
      let vicino = null
      window.__posto = async (nome) => { // il rifugio è costruito, coi pezzi fini: si aspetta una volta sola
        const k = M.case.find((o) => o.n === nome); if (!k) return null
        if (vicino !== k) { M.prepara(...k.p); await M.pronto; M.prepara(...k.p); M.paesaggio.filari?.aggiorna(...k.p, true); await finito(); vicino = k }
        return k
      }
      /** Una foto da P a T (metri del mondo). */
      window.__scatta = async (P, T, fov, nuovo = false, misura = 0) => {
        const c = sc.c, giro = async () => { M.paese?.quartiere?.aggiorna(P[0], P[2], true); await M.paese?.macchine?.aggiorna(P[0], P[2]); M.paese?.steccati?.aggiorna(P[0], P[2]); M.paese?.grumi?.aggiorna(P[0], P[2]); for (const o of M.case) o.distanza?.(Math.hypot(o.p[0] - P[0], o.p[1] - P[2]), P[0], P[2]); await finito() }
        if (nuovo) { vicino = null; M.prepara(P[0], P[2]); await M.pronto; M.prepara(P[0], P[2]) }
        c.position.set(...P); c.up.set(0, 1, 0); c.fov = fov; c.near = 0.05; c.far = 60000; c.updateProjectionMatrix(); c.lookAt(...T); c.updateMatrixWorld(true)
        for (let i = 0; i < 3 || (M.boschi?.coda?.length && i < 400); i++) M.aggiorna(c, { x: P[0], y: P[1], z: P[2] }, 3)
        await giro(); await giro()
        sc.meteoAp?.vel.set(0, 0, 0); sc.meteoAp?.fiocchi?.u.uCorsa.value.set(0, 0, 0) // la camera qui è ferma: senza, i fiocchi restano stirati come in corsa
        for (const q of M.case) for (const s of q.o?.children[0]?.children ?? []) if (s.isSprite) s.visible = false // niente cartellini col nome
        for (let i = 0; i < 3; i++) { sc.r.shadowMap.needsUpdate = true; sc.ritrae(); await new Promise((r) => setTimeout(r, 30)) } // le prime passate sistemano ombre e riflessi
        const I = sc.r.info; I.autoReset = false; I.reset(); sc.r.shadowMap.needsUpdate = true; sc.ritrae()
        const o = { triangoli: I.render.triangles, chiamate: I.render.calls, geometrie: I.memory.geometries, trame: I.memory.textures, foto: sc.r.domElement.toDataURL('image/jpeg', 0.9) }; I.autoReset = true
        { const q = document.createElement('canvas'); q.width = 32; q.height = 20; const x = q.getContext('2d'); x.drawImage(sc.r.domElement, 0, 0, 32, 20); const D = x.getImageData(0, 0, 32, 20).data; let luce = 0; for (let i = 0; i < D.length; i += 4) luce = Math.max(luce, D[i], D[i + 1], D[i + 2]); o.nera = luce < 12 || sc.r.getContext().isContextLost() } // subito: dopo una pausa la tela è già vuota e sembrerebbe nera
        if (misura) { // quanto dura un fotogramma intero, ombre comprese: si legge un punto della tela, così la scheda grafica deve aver finito davvero
          const gl = sc.r.getContext(), uno = new Uint8Array(4), ms = []; for (let i = 0; i < misura + 8; i++) { sc.r.shadowMap.needsUpdate = true; const t = performance.now(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, uno); if (i > 7) ms.push(performance.now() - t); if (i % 8 === 7) await new Promise((r) => setTimeout(r)) }
          ms.sort((a, b) => a - b); o.ms = +ms[ms.length >> 1].toFixed(2); o.ms90 = +ms[Math.floor(ms.length * 0.9)].toFixed(2) }
        return o
      }
    }, livello)
    await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)), .schermo, .schermo * { visibility: hidden !important }' }); console.log('gioco pronto', ora())
  }
  const salva = () => writeFileSync(join(cartella, 'misure.json'), JSON.stringify(esiti, null, 1))
  try {
    await apri()

    const tieni = (nome, r) => { writeFileSync(join(cartella, nome + '.jpg'), Buffer.from(r.foto.split(',')[1], 'base64')); delete r.foto; esiti.foto[nome] = r; console.log(nome, Math.round(r.triangoli / 1e3) + 'k', r.chiamate, r.ms ? r.ms + ' ms' : '', ora()) }
    const provaci = async (nome, f, prepara) => { if (pre.length && !pre.some((q) => nome.startsWith(q))) return // si può chiedere anche una foto sola: palina-50cm
     
      for (let volta = 0; ; volta++) try {
        const r = await f(); if (!r) { esiti.mancano.push(nome); console.log('manca', nome); break }
        if (r.nera && volta < 2) { esiti.riaperture = (esiti.riaperture ?? 0) + 1; console.log('foto nera, riapro il gioco:', nome, ora()); await apri(); await prepara?.(); continue }
        if (r.nera) { esiti.mancano.push(nome + ': foto nera'); console.log('foto nera', nome); break }
        delete r.nera; tieni(nome, r); break
      } catch (e) { esiti.mancano.push(`${nome}: ${e.message.slice(0, 200)}`); console.log('manca', nome, e.message.slice(0, 300)); break }
      salva()
    }
    // gli oggetti dei rifugi, raggruppati per rifugio
    for (const [nome, [rif, V]] of Object.entries(VISTE).filter(([n]) => serve(n)).sort((a, b) => a[1][0].localeCompare(b[1][0]))) for (const [i, v] of V.entries()) await provaci(`${nome}-${NOMI[i]}`, () => p.evaluate(async (rif, v, i) => {
      const k = await window.__posto(rif); if (!k) return null
      const M = window.__s.scena.ap, y0 = k.o.children[0].position.y, s = Math.sin(k.rot), c = Math.cos(k.rot), w = (x, y, z) => [k.p[0] + x * c + z * s, y0 + y, k.p[1] - x * s + z * c], P = w(v[0], v[1], v[2]), T = w(v[3], v[4], v[5])
      P[1] = Math.max(P[1], M.altezza(P[0], P[2]) + (i < 2 ? 0.25 : 1.4)); return window.__scatta(P, T, v[6])
    }, rif, v, i))
    // il costo: fra i tavoli dei rifugi più affollati, 40 fotogrammi da fermi con la scena intera
    for (const [nome, [rif, v]] of Object.entries(COSTI)) if (serve(nome)) await provaci(nome, () => p.evaluate(async (rif, v) => {
      const k = await window.__posto(rif); if (!k) return null; const y0 = k.o.children[0].position.y, s = Math.sin(k.rot), c = Math.cos(k.rot), w = (x, y, z) => [k.p[0] + x * c + z * s, y0 + y, k.p[1] - x * s + z * c]
      return window.__scatta(w(v[0], v[1], v[2]), w(v[3], v[4], v[5]), v[6], false, 40)
    }, rif, v))
    // il banco dell'oste: nel giro di prova non c'è, lo si apre qui come fa sopravvivi.js
    if (serve('banco') || serve('cibi')) {
      const monta = () => p.evaluate(async () => {
        const { Bancone, cercaPosti } = await import('/src/bancone.js'), M = window.__s.scena.ap, k = await window.__posto('Kalcheralm'), B = new Bancone(M, cercaPosti(M, {})), q = B.posti.find((o) => o.c === k); if (!q) return false
        window.__banco = B; B.verifica(q); B.sposta(q); const t = performance.now(); while (B.pronta < 0 && performance.now() - t < 120000) await new Promise((r) => setTimeout(r, 50)); for (let i = 0; i < 40; i++) { B.passo(1 / 30, q.x + Math.sin(q.rot) * 2, q.z + Math.cos(q.rot) * 2, { segno: false }); await new Promise((r) => setTimeout(r, 10)) } return B.pronta >= 0
      }).catch((e) => { esiti.mancano.push('banco: ' + e.message); return false }), c = await monta(), daBanco = (P, T, fov, id) => p.evaluate(async (P, T, fov, id) => {
        const B = window.__banco, G = B.G, w = (v) => G.localToWorld(G.position.clone().set(...v)).toArray(); G.updateMatrixWorld(true); if (window.__cibo) { G.remove(window.__cibo); window.__cibo = null }
        if (id) { const { modello } = await import('/src/cibi.js'); window.__cibo = modello(id); window.__cibo.position.set(0.12, 1.053, 0.2); G.add(window.__cibo) } return window.__scatta(w(P), w(T), fov)
      }, P, T, fov, id)
      if (c && serve('banco')) for (const [n, P, T, f] of [['50cm', [0.75, 1.45, 0.72], [0.6, 1.12, 0.25], 50], ['mensole-50cm', [-0.35, 1.7, -0.8], [-0.5, 1.62, -1.4], 60], ['spina-50cm', [-0.55, 1.5, 0.75], [-0.85, 1.25, 0.05], 55], ['fronte-50cm', [0.2, 0.75, 0.85], [0, 0.55, 0.27], 55], ['tetto-50cm', [1.75, 2.15, 1.3], [1.45, 2.35, 0.8], 55], ['2m', [0.5, 1.65, 2.2], [0, 1.3, 0], 60], ['lato-2m', [2.9, 1.7, 1.6], [0.5, 1.3, -0.3], 60], ['dietro-2m', [-2.2, 1.7, -3.4], [0, 1.3, -1.4], 60], ['gioco', [-1.8, 2.4, 6], [0, 1.4, 0], 60], ['10m', [3.6, 2.3, 9.4], [0, 1.4, 0], 40]]) await provaci('banco-' + n, () => daBanco(P, T, f), monta)
      if (c && serve('cibi')) for (const id of ['te', 'bombardino', 'grappa', 'brule', 'cioccolata', 'strudel', 'canederli', 'tagliere', 'stecca', 'barretta', 'panino', 'thermos', 'birra']) await provaci('cibi-' + id, () => daBanco([0.27, 1.36, 0.62], [0.12, 1.1, 0.2], 32, id), monta)
    }
    // il bosco lungo una pista, per le ombre dei rami sulla neve: guardando avanti, indietro e a terra
    if (serve('bosco')) for (const [i, [metri, lato, giu, verso]] of [[300, 0, -1.2, 1], [300, 3, -2.2, -1], [620, -3, -1.4, 1], [620, 0, -3.5, 1]].entries()) await provaci(`bosco-${i + 1}`, () => p.evaluate(async (s, lato, giu, verso) => {
      const M = window.__s.scena.ap, q = window.__s.S.R.extra.vivi.H.storia.dove({ pista: 'Waldabfahrt', s, lato }), P = [q.x, M.altezza(q.x, q.z) + 1.7, q.z], T = [q.x + q.tx * 8 * verso, 0, q.z + q.tz * 8 * verso]; T[1] = P[1] + giu + (M.altezza(T[0], T[2]) + 1.7 - P[1]) * .8
      return window.__scatta(P, T, 60, true)
    }, metri, lato, giu, verso))
    // il paese: tre case, uno steccato, una palina, la strada
    for (const nome of ALTRI.slice(2)) if (serve(nome)) for (const [i, d] of [0.5, 2, 6, 10].entries()) await provaci(`${nome}-${NOMI[i]}`, () => p.evaluate(async (nome, d) => {
      const M = window.__s.scena.ap, Q = M.paese; if (!Q) return null
      if (nome.startsWith('casa')) {
        const L = Q.quartiere.lista.flatMap((q) => q.case).filter((o) => o.che === 'casa' && o.c.uscio?.porta && o.c.uscio.via && !o.c.sotto).map((o) => o.c).sort((a, b) => a.x0 - b.x0), c = L[Math.floor(L.length * [0.25, 0.5, 0.75][nome.at(-1) - 1])], o = c.uscio.porta, q = c.parti[0], [, cx, cz, g] = { F: [0, 0, q.d / 2, 0], D: [0, q.w / 2, 0, Math.PI / 2], R: [0, 0, -q.d / 2, Math.PI], S: [0, -q.w / 2, 0, -Math.PI / 2] }[o.l]
        const lato = o.x > 0 ? -1 : 1, x = o.x + lato * (d < 1 ? o.w / 2 : d < 3 ? 0.6 : 1.6), a = 0.42 * lato, ruota = (u, v, g) => [u * Math.cos(g) + v * Math.sin(g), -u * Math.sin(g) + v * Math.cos(g)]
        const dove = (u, v) => { const [e, f] = ruota(u, v, g), [h, k] = ruota(cx + e, cz + f, q.g), [m, n] = ruota(q.u + h, q.v + k, c.giro); return [c.x + m, c.z + n] }, y = c.y + o.k * q.hp, [PX, PZ] = dove(x + Math.sin(a) * d, Math.cos(a) * d), [TX, TZ] = dove(x, 0)
        return window.__scatta([PX, Math.max(M.altezza(PX, PZ) + 0.4, y + (d < 1 ? 1.15 : 1.65) + (d > 5 ? 0.6 : 0)), PZ], [TX, y + (d < 1 ? 1.05 : d < 3 ? 1.3 : 2.4), TZ], d > 9 ? 50 : 60, true)
      }
      if (nome === 'steccato' || nome === 'palina') {
        const L = Q.steccati.serie[nome === 'palina' ? 3 : 1].L, m = L[Math.floor(L.length * 0.4)].m.elements, X = [m[0], m[2]].map((v) => v / Math.hypot(m[0], m[2])), Z = [m[8], m[10]].map((v) => v / Math.hypot(m[8], m[10])), a = 0.55, h = nome === 'palina' ? (d < 1 ? 1.35 : 0.9) : d < 1 ? 0.78 : 0.6, dx = X[0] * Math.sin(a) + Z[0] * Math.cos(a), dz = X[1] * Math.sin(a) + Z[1] * Math.cos(a), P = [m[12] + dx * d, 0, m[14] + dz * d]
        P[1] = Math.max(m[13] + h + d * 0.18, M.altezza(P[0], P[2]) + 0.4); return window.__scatta(P, [m[12], m[13] + h, m[14]], d > 9 ? 40 : 50, true)
      }
      const v = Q.vieStese[0], k = Math.floor(v.p.length * 0.45), A = v.p[k], B = v.p[k + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]), t = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], bordo = v.largo / 2, X = A[0] - t[1] * (bordo - 0.3), Z = A[1] + t[0] * (bordo - 0.3)
      return window.__scatta([X - t[0] * d + t[1] * d * 0.35, v.y[k] + 0.35 + d * 0.22, Z - t[1] * d - t[0] * d * 0.35], [X, v.y[k] + 0.05, Z], d > 5 ? 55 : 50, true)
    }, nome, d))
    console.log('fatto', Object.keys(esiti.foto).length, 'foto,', esiti.mancano.length, 'mancano,', esiti.errori.length, 'errori,', ora())
  } finally { salva(); await b?.close() }
  if (!Object.keys(esiti.foto).length || esiti.mancano.length) process.exitCode = 1
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await prova()
