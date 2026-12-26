// Si innevano tutti? Con la neve al massimo guarda ogni maglia del mondo aperto, edificio per edificio, e dice quali materiali non la prendono.
// node prove/neve-ovunque.mjs [cartella] (server acceso; CHROME, ANGOLO, PORTA, LIVELLO). Con la cartella fa anche le foto di una cosa urtata: prima, subito, dopo; SOLO=foto salta il censimento.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const cartella = process.argv[2]; if (cartella) mkdirSync(cartella, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); await p.setViewport({ width: 1100, height: 700 }); let rotti = 0; p.on('pageerror', (e) => { rotti++; console.log('ERR', e.message) }); p.on('console', (m) => /shader error|not valid/i.test(m.text()) && ++rotti && console.log('·', m.text().slice(0, 900)))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 250000 })
if (process.env.LIVELLO) await p.evaluate((n) => window.__s.scena.scegli(n), process.env.LIVELLO)
await p.evaluate(() => { const sc = window.__s.scena; sc.bloccaQualita = true; sc.disegna = () => {}; document.getElementById('giretto').click() })
await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 300000 })
const E = await p.evaluate(async (SOLOFOTO) => {
  const { S, scena: sc } = window.__s, M = sc.ap, d = sc.d, { materia } = await import('/src/luce.js'), visti = new Map(); S.fase = 'foto'; sc.passo = () => {}; let maglie = 0
  const posti = SOLOFOTO ? [] : [...M.case.map((c) => [c.n, c.p[0], c.p[1]]), ...M.impianti.flatMap((i) => [[i.nome + ' valle', ...i.valle], [i.nome + ' monte', ...i.monte]])]
  for (const [dove, x, z] of posti) {
    d.metti(x, z, 0); M.prepara(x, z); await M.pronto; M.prepara(x, z); for (let k = 0; k < 8; k++) M.aggiorna(sc.c, d, sc.t + k * 0.01)
    M.scena.traverseVisible((o) => {
      if (!(o.isMesh || o.isPoints || o.isSprite)) return; maglie++
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!m || visti.has(m.uuid) || m.colorWrite === false) continue; const v = m.userData?.insieme, u = materia(m).value
        const perche = v && !v[0] && !v[1] ? 'sua' : m.isShaderMaterial ? 'disegno suo' : m.isMeshBasicMaterial || m.isSpriteMaterial ? 'piatto' : u.z === 0 ? (m.transparent ? 'trasparente' : 'spento') : null
        let chi = o, nomi = []; while (chi && nomi.length < 4) { if (chi.name) nomi.push(chi.name); chi = chi.parent } const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere?.()
        visti.set(m.uuid, { perche, tipo: m.type, nome: m.name, nomi: nomi.join('<'), dove, r: +(g.boundingSphere?.radius ?? 0).toFixed(1), tri: Math.round((g.index?.count ?? g.attributes.position?.count ?? 0) / 3), foto: !!m.map, col: m.color?.getHexString(), dati: Object.keys(o.userData).slice(0, 4).join() })
      } }) }
  const L = [...visti.values()]; return { maglie, tutti: L.length, si: L.filter((q) => !q.perche).length, no: L.filter((q) => q.perche) }
}, process.env.SOLO === 'foto')
const spenti = E.no.filter((q) => q.perche === 'spento').length
console.log(`maglie viste ${E.maglie}, materiali ${E.tutti}, si innevano ${E.si}`)
for (const w of ['spento', 'trasparente', 'piatto', 'disegno suo', 'sua']) { const L = E.no.filter((q) => q.perche === w); console.log(`— ${w}: ${L.length}`); if (w !== 'sua') for (const q of L) console.log('   ', JSON.stringify(q)) }
if (cartella) for (const [nome, chi] of [['tavola', 'tavola'], ['cartello', 'cartello'], ['cibo', 'cibo']]) {
  const F = await p.evaluate(async (chi) => {
    const { scena: sc } = window.__s, M = sc.ap, d = sc.d, c = sc.c, T3 = await import('/node_modules/.vite/deps/three.js').catch(() => null); const fuori = []
    const r = M.case.find((o) => o.n === 'Saxnerhütte'); if (chi !== 'cartello') d.metti(r.p[0] + Math.sin(Math.PI - r.rot) * 17, r.p[1] - Math.cos(Math.PI - r.rot) * 17, 0)
    let x = d.x, z = d.z; M.prepara(x, z); await M.pronto; M.prepara(x, z); M.cielo.auto = false; M.cielo.ora(11, 0); M.cielo.meteo('nevicata', 0)
    const piena = () => M.nevicata.imposta({ posata: 1, addosso: 1, pista: 1, fuori: 1 }), gira = (n) => { for (let k = 0; k < n; k++) { piena(); M.aggiorna(c, d, sc.t += 1 / 60) } }; gira(30)
    M.nevicata.scrollata.scosse.length = 0; M.nevicata.scrollata.manda(); piena()
    // la cosa giusta più vicina: per nome del modello quando c'è, se no la maglia piccola più vicina a una tavola
    let q = null; if (chi === 'cartello') { let l = 1e9; for (const L of M.urti.S.caselle?.values?.() ?? []) for (const o of L) if (o.e?.s && /cart|frecc|segn|tabell|legen/i.test(o.e.s.nome)) { const w = Math.hypot(o.x - x, o.z - z); if (w < l) { l = w; q = { x: o.x, y: o.e.y, z: o.z, nome: o.e.s.nome, alto: M.urti.misure(o.e.s).alto } } } }
    if (chi !== 'cartello') { let l = 1e9; for (const o of M.mobili?.vicini(x, z, 40) ?? []) if (o.T.sopra && o.alto > 0.5 && o.alto < 1.2) { const w = Math.hypot(o.x - x, o.z - z); if (w < l) { l = w; q = { x: o.x, y: o.y, z: o.z, nome: 'tavolo', alto: o.alto, largo: Math.max(o.a, o.b) } } } }
    const P = c.position.clone(), S = P.clone(); if (!q) { let l = 1e9; M.scena.traverseVisible((o) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const R = g.boundingSphere.radius; if (!(chi === 'cibo' ? R > 0.06 && R < 0.22 : R > 0.7 && R < 1.6)) return; o.updateWorldMatrix(true, false); S.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld); const h = S.y - M.altezza(S.x, S.z); if (h < 0.4 || h > 1.6) return; const w = Math.hypot(S.x - x, S.z - z); if (w < l) { l = w; q = { x: S.x, y: S.y - (chi === 'cibo' ? 0.1 : 0.7), z: S.z, nome: o.name || g.type, alto: chi === 'cibo' ? 0.3 : 0.95 } } }) }
    if (!q) return [['niente', '', '']]; if (chi === 'cartello') { M.prepara(q.x, q.z); await M.pronto; d.metti(q.x + 6, q.z, 0); gira(20) }
    const D = chi === 'cibo' ? 1.5 : chi === 'cartello' ? 4.2 : 3; c.position.set(q.x + D * 0.75, q.y + q.alto * 0.6 + D * 0.32, q.z + D * 0.66); c.fov = 45; c.updateProjectionMatrix(); c.lookAt(q.x, q.y + q.alto * 0.55, q.z); c.updateMatrixWorld()
    M.suolo.aggiorna(q.x, q.z, true); const foto = (n) => { M.ombre?.aggiorna(c, q.x, q.y, q.z, true); sc.ritrae(); sc.ritrae(); fuori.push([n, sc.r.domElement.toDataURL('image/jpeg', 0.92), q.nome]) }
    foto('prima'); if (chi === 'cibo') return fuori
    const fx = M.fx, passa = (n) => { for (let k = 0; k < n; k++) { M.nevicata.passo(1 / 60, { neve: 0.7 }); fx.zolle.aggiorna(1 / 60, 1); fx.sp.aggiorna(1 / 60, c.position) } }
    M.urti.d = { x: q.x, z: q.z, v: 5, rotta: 0.6 }; const caduta = M.nevicata.scuoti(q.x, q.z, { base: q.y, alto: q.alto, largo: q.largo ?? 0.5, forza: 0.9, vx: 2.5, vz: -3 }); passa(12); foto('subito'); passa(30); foto('mentre'); passa(150); foto('dopo'); fuori[0][2] += ' caduta ' + caduta.toFixed(2); return fuori
  }, chi).catch((e) => (console.log('NO', nome, e.message.slice(0, 400)), []))
  for (const [k, url, dato] of F) { console.log(nome, k, dato); if (url) writeFileSync(`${cartella}/${nome}-${k}.jpg`, Buffer.from(url.split(',')[1], 'base64')) }
}
await b.close(); console.log(spenti || rotti ? `DA SISTEMARE: ${spenti} materiali senza neve, ${rotti} errori` : 'tutto ok'); process.exit(spenti || rotti ? 1 : 0)
