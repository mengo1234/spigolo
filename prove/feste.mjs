// node prove/feste.mjs   (server acceso; PORTA, CHROME, ANGOLO come le altre prove; FESTA=Ratsch, Saxner o Kalcher ne prova una sola)
// Controlla le feste senza guardarle: nessuno dentro i tavoli o fuori dalla terrazza, mani e piedi al loro posto, i bambini lontani dai
// guai, chi cade si rialza, la musica pronta, i fumetti coperti dai muri, le pedane fuori dai rifugi e dalle piste.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
let male = 0; const dico = (bene, che) => { if (!bene) male++; console.log(bene ? '  ok ' : '  NO ', che) }
try {
  const p = await b.newPage(); if (process.env.LIVELLO) await p.evaluateOnNewDocument((l) => { window.__gente = l }, process.env.LIVELLO); await p.setViewport({ width: 320, height: 240 }); p.on('pageerror', (e) => { male++; console.log('ERR', e.stack?.split('\n').slice(0, 4).join(' | ')) })
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 90000 })
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 120000 })
  const r = await p.evaluate(async (solo) => {
    const S = __s.S, sc = __s.scena, M = sc.ap, festa = S.R.extra.festa, P = M.persone, dormi = (ms) => new Promise((r) => setTimeout(r, ms)), out = { feste: [] }; S.fase = 'foto'; sc.passo = () => {}; P.fretta = true
    const { incidi } = await import('/src/schlager.js'), t0 = performance.now(); await incidi(); out.disco = performance.now() - t0; out.daAvvio = performance.now()
    for (const q of festa.posti) {
      if (solo && !q.nome.startsWith(solo)) continue
      M.prepara(q.x, q.z); await M.pronto; sc.c.position.set(q.x + 3, q.y + 3, q.z + 9); sc.c.lookAt(q.x, q.y + 1, q.z); sc.c.updateMatrixWorld(); const eroe = { x: q.x, y: q.y, z: q.z + 40 }
      for (let k = 0; k < 200 && !q.scena?.gruppo.pronto; k++) { M.aggiorna(sc.c, eroe, sc.t += 1 / 30); await dormi(40) }
      const g = q.scena.gruppo, o = { nome: q.nome, n: g.gente.length, tavoli: new Set(), fuori: new Set(), addosso: new Set(), sospesi: new Set(), mani: new Set(), storti: new Set() }; const W = q.w / 2, D = q.d / 2
      const chi = (p) => `${p.d.tipo}/${p.d.fa}${p.d.fa2 ? '/' + p.d.fa2 : ''}`, dentro = (o, x, z, r) => { const s = Math.sin(o.giro ?? 0), k = Math.cos(o.giro ?? 0), u = (x - o.x) * k - (z - o.z) * s, v = (x - o.x) * s + (z - o.z) * k; return Math.min(o.w / 2 + r - Math.abs(u), o.d / 2 + r - Math.abs(v)) }, v = { x: 0, y: 0, z: 0 }
      let T = performance.now(); const passi = 900
      for (let k = 0; k < passi; k++) {
        P.passo(1 / 15, sc.c, eroe); if (k % 60 === 0) await dormi(0); if (k < 30 || k % 6) continue
        for (const p of g.gente) {
          const c = p.corpo, sul = p.d.sul || ['siede', 'sdraio', 'bagno', 'dj', 'fisa', 'angelo'].includes(p.d.fa); if (!Number.isFinite(c.x + c.y + c.z)) o.storti.add(chi(p) + ' NaN')
          if (!sul) for (const t of g.ostacoli) if (dentro(t, c.x, c.z, .12) > .04) o.tavoli.add(`${chi(p)} (${c.x.toFixed(1)}, ${c.z.toFixed(1)})`)
          const lib = p.spec.bambino || ['male', 'angelo', 'cammina'].includes(p.d.fa) || !!p.d.recita; if (!lib && (Math.abs(c.x) > W || Math.abs(c.z) > D)) o.fuori.add(chi(p))
          // i piedi: non sotto il pavimento, non per aria se non si balla
          if (!sul && p.rif.stato === 'festa') for (const os of ['L_Foot', 'R_Foot']) { c.posa.punto(v, os, 0, 0, 0); const h = v.y - g.suolo(v.x, v.z, p); if (h < .02 || h > .62) o.sospesi.add(`${chi(p)} ${h.toFixed(2)}`) }
          if (p.d.fa === 'siede' && p.rif.stato === 'festa') { c.posa.punto(v, 'Head', 0, 0, 0); if (v.y < .8 + (p.d.y ?? 0)) o.storti.add(chi(p) + ' testa ' + v.y.toFixed(2)) }
        }
        for (let i = 0; i < g.gente.length; i++) for (let j = i + 1; j < g.gente.length; j++) { const a = g.gente[i], b = g.gente[j], d = Math.hypot(a.corpo.x - b.corpo.x, a.corpo.z - b.corpo.z); if (d < .33 && Math.abs(a.corpo.y - b.corpo.y) < .4) o.addosso.add(`${chi(a)} + ${chi(b)}`) }
      }
      o.ms = (performance.now() - T) / passi
      // i brindisi: i bicchieri si toccano davvero
      const br = g.gente.filter((p) => p.d.fa === 'brinda'); if (br.length) { let meglio = 9; const a = {}, c = {}; for (let k = 0; k < 160; k++) { P.passo(1 / 15, sc.c, eroe); let mx = 0; for (const p of br) { p.corpo.posa.punto(a, 'R_Hand', 0, 0, 0); mx = Math.max(mx, Math.hypot(a.x - p.m.punto.x, a.z - p.m.punto.z)) } meglio = Math.min(meglio, mx) } o.brindisi = meglio; void c }
      // la pedana non tocca il rifugio né la pista
      let bordo = 0; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const u = (i / 8 - .5) * q.w, w = (j / 8 - .5) * q.d, x = q.x + u * Math.cos(q.rot) + w * Math.sin(q.rot), z = q.z - u * Math.sin(q.rot) + w * Math.cos(q.rot); if (M.piste.vicina(x, z).margine > -.8 || M.paese?.occupato(x, z)) bordo++ } o.bordo = bordo
      o.bolle = [...q.scena.bolle.values()].flat().every((f) => f.material.depthTest)
      // lo sparo: i bambini via per primi e mai colpiti, chi è colpito cade e si rialza, poi si torna
      const { vivo } = await import('/src/vivo.js'), e = { x: q.x + 30, y: q.y + 1, z: q.z, chi: 'prova', arma: 'prova' }; (vivo.manda ?? vivo.di ?? vivo.dici ?? vivo.emetti).call(vivo, 'sparo', e)
      const grande = g.gente.find((p) => p.d.fa === 'balla' || p.d.fa === 'siede'), rif = grande.rif, bimbi = g.gente.filter((p) => p.rif.bambino); const m0 = P.mira(rif.x + 3, rif.y + 1, rif.z, -1, 0, 0, 20); o.mira = !!m0
      o.buttato = P.butta(rif, { vx: 3, vy: 0, vz: 0, come: 'sparo' }); o.bimbo = bimbi.length ? bimbi.some((p) => P.butta(p.rif, { vx: 3 })) : false; let basso = 9, giu = 0, viaB = null, statiVisti = new Set(); const tv = {}
      for (let k = 0; k < 15 * 105; k++) { P.passo(1 / 15, sc.c, eroe); if (k % 90 === 0) await dormi(0); for (const p of g.gente) { statiVisti.add(p.rif.stato); if (!Number.isFinite(p.corpo.x + p.corpo.y)) o.storti.add('NaN in fuga ' + chi(p)) } if (rif.stato === 'giu') { if (giu % 20 === 0) (o.diario ??= []).push([grande.corpo.y, grande.fis.ang, grande.corpo.siede, grande.corpo.crollo, grande.corpo.alza, tv.y ?? 0].map((v) => +(+v).toFixed(2)).join('/')); giu++; grande.corpo.posa.punto(tv, 'Head', 0, 0, 0); basso = Math.min(basso, tv.y - grande.corpo.y) } if (viaB === null && bimbi.length && bimbi.every((p) => p.rif.stato === 'via')) viaB = k / 15 }
      o.giu = giu / 15; o.testaATerra = basso; o.stati = [...statiVisti]; o.viaBimbi = viaB; o.bambini = bimbi.length; o.tornati = g.gente.filter((p) => p.rif.stato === 'festa').length
      for (const k of ['tavoli', 'fuori', 'addosso', 'sospesi', 'mani', 'storti']) o[k] = [...o[k]]; out.feste.push(o)
    }
    out.gruppi = P.gruppi.map((g) => [g.nome, g.dati.length]); return out
  }, process.env.FESTA ?? '')
  console.log(`musica: disco pronto ${(r.daAvvio / 1000).toFixed(1)} s dopo l'apertura della pagina, attesa in più ${(r.disco / 1000).toFixed(1)} s`)
  for (const o of r.feste) {
    console.log(`${o.nome}: ${o.n} persone, ${o.ms.toFixed(2)} ms a passo`)
    dico(!o.tavoli.length, `nessuno dentro i tavoli ${o.tavoli.slice(0, 6)}`); dico(!o.fuori.length, `nessuno fuori dalla terrazza ${o.fuori}`); dico(!o.addosso.length, `nessuno addosso a un altro ${o.addosso.slice(0, 6)}`); dico(!o.sospesi.length, `piedi a terra ${o.sospesi.slice(0, 6)}`); dico(!o.storti.length, `corpi sani ${o.storti.slice(0, 5)}`)
    if (o.brindisi !== undefined) dico(o.brindisi < .30, `bicchieri che si toccano: mano a ${(o.brindisi * 100).toFixed(0)} cm dal punto d'incontro`)
    dico(!o.bordo, 'pedana fuori da pista e case'); dico(o.bolle, 'fumetti coperti dai muri'); dico(o.mira && o.buttato, 'si può mirare e colpire un adulto'); dico(!o.bimbo && (!o.bambini || o.viaBimbi !== null && o.viaBimbi < 6), `bambini mai colpiti, via dopo ${o.viaBimbi?.toFixed(1) ?? '—'} s`); if (process.env.DIARIO) console.log(o.diario); dico(o.giu > 2 && o.testaATerra < .45, `chi cade sta a terra ${o.giu.toFixed(1)} s, testa a ${o.testaATerra.toFixed(2)} m`); dico(o.tornati >= o.n - 1, `tornati a far festa ${o.tornati} su ${o.n} (${o.stati})`)
  }
  console.log('terrazze:', r.gruppi.map(([n, k]) => `${n} ${k}`).join(', '))
} finally { await b.close() }
console.log(male ? `${male} cose da sistemare` : 'tutto a posto'); process.exit(male ? 1 : 0)
