// I gesti visti in partita, prima e dopo: due dialoghi veri, un gruppo che aspetta e chi gioca mentre parla, a passo fisso, con le stesse battute e le stesse camere.
// PORTA=5410 USCITE=cartella [CHROME, ANGOLO, SCENE=toni,attesa] node prove/spigolo-gesti.mjs prima|dopo      (serve il gioco acceso)
// Ogni foglio gesti-<versione>-<scena>-<angolo>-N.jpg è una sequenza da leggere come un testo: fotogrammi vicini nel tempo, l'istante scritto sopra. Poi una foto grande per scena.
// Chi gioca non ha ancora l'aggancio in palco.js (inPiedi): nel «dopo» lo mette questa pagina, e lo scrive.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const versione = process.argv[2]; if (!['prima', 'dopo'].includes(versione)) { console.error('Scrivi prima o dopo'); process.exit(2) }
const E = process.env, DOVE = E.USCITE ?? 'prove/uscite/gesti', solo = E.SCENE?.split(','); mkdirSync(DOVE, { recursive: true })
// d: chi propone la missione; gruppo: quante persone che aspettano; ogni: secondi fra due fotogrammi; quanti: fogli da 18
const SCENE = { toni: { d: 'lama', ogni: 0.2, fogli: 2 }, greta: { d: 'brodo', ogni: 0.2, fogli: 2 }, attesa: { gruppo: 4, ogni: 0.5, fogli: 2 }, tu: { d: 'lama', io: 1, ogni: 0.2, fogli: 2 } }
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const errori = [], esiti = []; let no = 0
async function apri() {
  const p = await b.newPage(); p.setDefaultNavigationTimeout(150000); await p.setViewport({ width: 480, height: 640, deviceScaleFactor: 1 }); p.on('console', (m) => { if (/^\[(corpo|atleta|sarto|zaino)\]/.test(m.text())) errori.push(m.text().slice(0, 300)) }); p.on('pageerror', (e) => errori.push(e.stack?.split('\n').slice(0, 4).join(' | ') ?? String(e)))
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && document.body.dataset.schermo==='casa'", { timeout: 200000 })
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti", { timeout: 400000 }); await p.waitForFunction("!document.body.classList.contains('sipario')", { timeout: 60000 }).catch(() => {})
  return p.evaluate(async (versione) => {
    document.body.classList.remove('sipario'); const { incontri } = await import('/src/avventura.js'), { posaIdeale } = await import('/src/sciatore.js'), { qualita } = await import('/src/qualita.js'), { Comparsa } = await import('/src/comparse.js'), { PASSANTI } = await import('/src/personaggi.js')
    const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => (f.name === 'ciclo' ? 0 : raf(f)); await new Promise((r) => setTimeout(r, 1200))
    const S = __s.S, sc = __s.scena, vivi = S.R.extra.vivi, H = vivi.H, d = S.d, dt = 1 / 60, disegna = sc.disegna.bind(sc), A = vivi.compagnia, note = []; S.fase = 'prova'; S.demo = false; sc.scegli('ultra'); sc.bloccaQualita = true; __s.posa.ferma?.(); vivi.voce.accesa = false; document.body.classList.remove('demo'); sc.disegna = () => {}; H.salva = () => {}
    let s = 7; H.caso = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }; const passoA = A.passo.bind(A); A.passo = (dt, L, c, tu) => passoA(dt, L, c, tu, 9); let gruppo = []; const tutte = vivi.tutte.bind(vivi); vivi.tutte = (H) => { const L = tutte(H); for (const c of gruppo) L.push(c); return L }
    let tuo = null, Tuo = null, BR = null; if (versione === 'dopo') try { ({ Tuo } = await import('/src/gesti-vivi.js')); ({ BRACCIA: BR } = await import('/src/sciatore.js')) } catch (e) { note.push('manca gesti-vivi.js: ' + e.message) }
    const sorgente = await fetch('/src/palco.js').then((r) => r.text()), dentro = /Tuo\(/.test(sorgente); note.push(dentro ? 'chi gioca: aggancio già in palco.js' : Tuo ? 'chi gioca: aggancio messo dalla prova' : 'chi gioca: nessun aggancio'); const era = vivi.inPiedi.bind(vivi); let mia = null
    if (Tuo && !dentro) vivi.inPiedi = (p, dt) => { const k = Math.min(1, Math.max(0, (vivi.su2 = (vivi.su2 ?? 0) + (H.dialogo ? dt : -dt) / 0.6))); vivi.su2 = k; if (!k) return p; tuo ??= new Tuo('bomba'); const D = H.dialogo, R = D?.riga, C = R && D.persone[R.chi]; return tuo.posa(p, k * k * k * (k * (6 * k - 15) + 10), dt, { detto: mia, umore: C?.umore && { ...C.umore, rabbia: C.umore.rabbia * 0.4 }, riga: C?.detto && !mia ? { detto: C.detto, voce: null, x: C.x, z: C.z } : null, tocca: !!D?.scelta, neutre: BR }) }
    const fermo = { gambe: 0, busto: 0, angolazione: 0, bustoLato: 0, piegaS: 40, piegaD: 40, piega: 40, caricoD: 0.5, lato: 70, largo: 1 }, posa = () => ({ ...posaIdeale(0), piega: 40 }); let k = 0
    const passo = () => { S.m = S.fluida = { ...fermo, t: H.t * 1000 }; S.giro.passo(S.m, dt); d.v = 0; incontri(S, dt, __s.incontri); d.eventi.length = 0; for (const c of gruppo) c.passo(dt); if (mia && (mia.t += dt) > mia.dura) mia = null; sc.passo(dt, vivi.inPiedi(posa(), dt)) }
    const vai = (g, r = 5) => { S.giro.vai(g.x - g.tx * r, g.z - g.tz * r, Math.atan2(g.tx, -g.tz)); d.v = 0; sc.salta = true; sc.trAp?.azzera(); sc.ap.prepara(d.x, d.z) }, attendi = async (f, ms = 150000) => { const da = performance.now(); while (!f() && performance.now() - da < ms) { disegna(1 / 60); await new Promise((r) => setTimeout(r, 60)) } return f() } // mentre si aspetta si disegna: i programmi degli attori si preparano solo così
    const V = sc.c.position.clone(), M = sc.ap, mira = (X, Z, rotta, angolo, dist, alto, guarda, fov) => { const a = rotta + angolo, C = sc.c, y = M.altezza(X, Z); let q = dist; const x = X + Math.sin(a) * q, z = Z - Math.cos(a) * q; C.up.set(0, 1, 0); C.position.set(x, Math.max(M.altezza(x, z) + 0.7, y + alto), z); V.set(X, y + guarda, Z); C.lookAt(V); C.fov = fov; C.near = 0.08; C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); C.updateMatrixWorld() }
    const scatta = async (t) => { for (let k = 0; k < 6; k++) { disegna(1 / 600); const o = document.createElement('canvas'); o.width = 300; o.height = 400; const c = o.getContext('2d'); c.drawImage(sc.r.domElement, 0, 0, 300, 400); const D = c.getImageData(0, 0, 300, 400).data; let l = 0; for (let i = 0; i < D.length; i += 404) l += D[i] + D[i + 1] + D[i + 2]; if (l / (D.length / 404) > 18) { c.fillStyle = '#000a'; c.fillRect(0, 0, 62, 20); c.fillStyle = '#fff'; c.font = '14px sans-serif'; c.fillText(t.toFixed(1) + ' s', 5, 15); return o } if (sc.r.getContext().isContextLost()) return null; await new Promise((r) => setTimeout(r, 120)) } return null }
    window.__gira = async (nome, Q) => {
      H.interrompi(); H.incontri.smetti?.(); H.storia.no.clear(); gruppo = []; mia = null; tuo = null; d.caduta = null; H.storia.T.fatte = {}; H.storia.T.ora = null; if (Q.d === 'brodo') H.storia.T.fatte.lama = 3; H.storia.aggiorna(); document.querySelectorAll('.cartello,.stampa').forEach((e) => e.remove())
      const g = H.storia.datori.find((q) => q.M.id === (Q.d ?? 'lama')); if (!g) return { errore: 'manca il personaggio' }; const chi = Q.d === 'brodo' ? 'greta' : 'toni'; let soggetto = null
      if (Q.gruppo) { vai(g, 16); const r = Math.atan2(g.tx, -g.tz), f = [Math.sin(r), -Math.cos(r)], l = [Math.cos(r), Math.sin(r)]; gruppo = [[-1.5, 6.1, 0.5], [-0.55, 6.7, 0.15], [0.5, 6.6, -0.2], [1.45, 6, -0.5]].map(([a, b, giro], i) => new Comparsa(PASSANTI[[0, 1, 3, 4][i]], { x: d.x + f[0] * b + l[0] * a, z: d.z + f[1] * b + l[1] * a, rotta: r + Math.PI + giro, guarda: null, sci: false })); soggetto = { x: d.x + f[0] * 6.4, z: d.z + f[1] * 6.4, rotta: r + Math.PI } }
      else { vai(g); passo(); H.proponi(g) }
      for (let i = 0; i < 3; i++) passo(); const servono = () => (Q.gruppo ? gruppo.map((c) => c.chi.id) : [chi]).filter((id) => !A.attori.get(id)?.pronto), pronti = await attendi(() => !servono().length); if (!pronti) return { errore: 'attori non pronti: ' + servono().join(', ') }; for (let i = 0; i < 40; i++) { passo(); if (i % 8 === 0) { disegna(1 / 60); await new Promise((r) => setTimeout(r, 20)) } }
      if (Q.d) { H.interrompi(); H.storia.no.clear(); passo(); H.proponi(g) } if (Q.io) mia = { testo: 'Tranquillo, ci penso io. Tutta questa pista la conosco a memoria, no? Aspetta… forse non proprio tutta.', t: 0, dura: 7 }
      sc.r.domElement.parentElement && window.dispatchEvent(new Event('resize')); const righe = [], fogli = { davanti: [], lato: [] }; let nere = 0, i = 0; const passi = Math.round(Q.ogni * 60), tot = 18 * Q.fogli
      for (let n = 0; n < tot; n++) {
        for (let k = 0; k < (n ? passi : 6); k++) { passo(); i++; if (Q.gruppo && i === 360) gruppo[1].dice('Ma quanto ci mettono? Io ho già freddo, e la pista chiude fra poco.') }
        const D = H.dialogo, t = i / 60; if (D?.riga && righe.at(-1)?.[1] !== D.riga.testo) righe.push([+t.toFixed(1), D.riga.testo]); if (D?.scelta && !righe.at(-1)?.[1].startsWith('(')) righe.push([+t.toFixed(1), '(aspetta la risposta)'])
        const o = Q.gruppo ? soggetto : Q.io ? { x: d.x, z: d.z, rotta: d.rotta } : H.tutte().find((c) => c.chi.id === chi); if (!o) break
        for (const [nomeA, a] of [['davanti', Q.gruppo ? 0.12 : 0.5], ['lato', Q.gruppo ? -0.85 : -1.25]]) { Q.gruppo ? mira(o.x, o.z, o.rotta, a, 5.6, 1.6, 0.95, 42) : mira(o.x, o.z, o.rotta, a, 2.9, 1.5, 1.0, 40); const f = await scatta(t); if (f) fogli[nomeA].push(f); else nere++ }
      }
      if (sc.r.getContext().isContextLost()) return { persa: true }
      const out = { nome, pronti, righe, nere, livello: qualita.livello, scelta: sc.scelta, triangoli: sc.r.info.render.triangles, note, fogli: [] }
      for (const [a, L] of Object.entries(fogli)) for (let f = 0; f * 18 < L.length; f++) { const o = document.createElement('canvas'); o.width = 1800; o.height = 1200; const c = o.getContext('2d'); L.slice(f * 18, f * 18 + 18).forEach((q, i) => c.drawImage(q, i % 6 * 300, (i / 6 | 0) * 400)); out.fogli.push([a + '-' + (f + 1), o.toDataURL('image/jpeg', 0.86)]) }
      disegna(1 / 600); out.fogli.push(['grande', sc.r.domElement.toDataURL('image/jpeg', 0.9)]); return out
    }
  }, versione).then(() => p)
}
try {
  let p = await apri(); for (const [nome, Q] of Object.entries(SCENE)) { if (solo && !solo.includes(nome)) continue
    let r = null; for (let v = 0; v < 2; v++) { r = await p.evaluate((n, q) => window.__gira(n, q), nome, Q).catch((e) => ({ errore: e.message })); if (!r.persa && !r.errore && !r.nere) break; if (v === 0) { console.log('! riprovo', nome, r.errore ?? (r.persa ? 'grafica persa' : `${r.nere} foto nere`)); await p.close(); p = await apri() } }
    for (const [n, u] of r.fogli ?? []) writeFileSync(join(DOVE, `gesti-${versione}-${nome}-${n}.jpg`), Buffer.from(u.split(',')[1], 'base64')); delete r.fogli
    const ok = !r.errore && !r.persa && !r.nere && r.pronti && r.livello === 'ultra' && r.triangoli > 0; if (!ok) no++; esiti.push({ nome, ok, ...r }); console.log(ok ? '✓' : '✗ NO', nome, JSON.stringify(r)) }
} catch (e) { no++; console.log('✗ NO avvio', e.message.slice(0, 400)) } finally { await b.close() }
for (const e of [...new Set(errori)].slice(0, 8)) console.log('ERR', e)
writeFileSync(join(DOVE, `gesti-${versione}.json`), JSON.stringify({ versione, esiti, errori: [...new Set(errori)] }, null, 1)); console.log(no || errori.length ? `${no} scene NON riuscite, ${errori.length} errori` : 'Tutte le scene riuscite'); process.exit(versione === 'dopo' && (no || errori.length) ? 1 : 0)
