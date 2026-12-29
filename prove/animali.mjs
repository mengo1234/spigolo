// node prove/animali.mjs [cartella] [parti: luoghi,incroci,fughe,mira,colpi,lupi,tempi] (server acceso): habitat, fughe, colpi, mira e branco si controllano con i numeri; poi le foto nel mondo vero.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [, , dove = 'prove/uscite', parti = 'luoghi,incroci,fughe,mira,colpi,lupi,tempi'] = process.argv, PORTA = process.env.PORTA ?? 5410; mkdirSync(dove, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 320, height: 200 }); let male = 0
p.on('pageerror', (e) => { male++; console.log('ERR', e.stack?.split('\n').slice(0, 4).join(' | ')) }); p.on('console', (m) => /error|warn/.test(m.type()) && !/404|GPU stall|GL Driver/.test(m.text()) && console.log('·', m.text().slice(0, 300)))
p.setDefaultTimeout(180000); await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.vivo", { timeout: 120000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci' && __s.S?.R?.mondo.animali", { timeout: 200000 }); await p.evaluate(() => __s.S.R.mondo.animali.pronto)
const prova = (nome, ok, dati = '') => { if (!ok) male++; console.log(ok ? 'bene ' : 'MALE ', nome, typeof dati === 'string' ? dati : JSON.stringify(dati)) }
// il gioco si ferma e gli animali si fanno andare a mano: i risultati non dipendono dalla velocità di questo computer
await p.evaluate(() => {
  window.requestAnimationFrame = () => 0; const S = __s.S, M = S.R.mondo, A = window.A = M.animali; window.M = M; __s.S.fase = 'prova'; __s.scena.r.render = () => {}; // qui servono i numeri, non le immagini
  A.quieto = false; const muovi = A.muovi.bind(A); A.disegna0 = A.disegna.bind(A); A.disegna = (c, t) => { A.mosso = true; A.disegna0(c, t) }
  window.vai = (x, z, v = 0, r = 0) => { const m = A.me; m.x = x; m.z = z; m.y = M.altezza(x, z); m.v = v; m.rotta = r }
  window.corri = (s, f) => { for (let k = 0; k < s * 30; k++) { f?.(k / 30); muovi(1 / 30); A.toccato = null } }
  window.via = () => { for (const g of A.gruppi) if (g.acceso) A.spegni(g); A.vivi.length = 0; A.uccelli.length = 0; for (const q of [...A.branchi]) q.togli(); A.seguace = null; A.tregua = 1e9 }
  window.apri = (g) => { via(); vai(g.x + 150, g.z, 0); A.accendi(g); return g.lista }
  window.verso = (b, x, y, z) => { const d = Math.hypot(b[0] - x, b[1] - y, b[2] - z); return [(b[0] - x) / d, (b[1] - y) / d, (b[2] - z) / d, d] }
})
const fa = (n) => parti.includes(n)
if (fa('incroci')) {
  const conti = await p.evaluate(async () => {
    const {passaggio} = await import('/src/passaggio-fauna.js')
    // Copie dei gruppi con le posizioni iniziali reali. Mantiene reti, edifici, bosco e pendio.
    const C = Object.assign(Object.create(A), {vivi:[], me:{}, prossimoPassaggio:0})
    for (const g of A.gruppi) if (!g.casa && ['lepre','cervo','capriolo','stambecco','camoscio','volpe'].includes(g.s))
      C.accendi({...g, lista:[]})
    const tipi = new Set()
    let piste=0, usciti=0
    for (const p of M.M.piste) {
      for (let i=1;i<p.p.length;i++) {
        const [x,z]=p.p[i-1],[u,w]=p.p[i], rotta=Math.atan2(u-x,z-w)
        C.t+=1
        Object.assign(C.me,{x,z,v:10,rotta})
        if (!passaggio(C,{d:{}},()=>0)) continue
        piste++
        for (const b of C.vivi.filter(b=>b.passaggio)) {
          tipi.add(b.nome)
          let dentro=false
          for(let k=0;k<600 && b.passaggio;k++) {
            C.me.x=x+Math.sin(rotta)*k/3
            C.me.z=z-Math.cos(rotta)*k/3
            C.uno(b,1/30)
            if(C.margine(b.x,b.z)>=0)dentro=true
          }
          if(dentro && C.margine(b.x,b.z)<-3)usciti++
        }
        C.prossimoPassaggio=0
        break
      }
    }
    return {piste,tipi:[...tipi],usciti}
  })
  prova('passaggi con reti e terreno reali', conti.usciti>=2 && conti.piste>=2, conti)
}
if (fa('luoghi')) {
  const conti = await p.evaluate(() => { const o = {}; for (const g of A.gruppi) o[g.s] = (o[g.s] ?? 0) + 1; return o }); prova('dieci specie e i cani, tutte con un posto', Object.keys(conti).length === 10 || Object.keys(conti).length >= 10, conti)
  const luoghi = await p.evaluate(() => {
    const o = {}, q = (x, z) => M.grezza(x, z) + 1800; for (const g of A.gruppi) { const L = apri(g), e = (o[g.s] ??= { n: 0, pista: 0, muri: 0, quota: [9999, 0], bosco: 0, pendenza: 0, sotto: 0 }); for (const b of L) { e.n++; const casa = g.casa || g.s === 'aquila'; if (g.s !== 'aquila' && M.piste.vicina(b.x, b.z).margine > -1) e.pista++; if (g.s !== 'aquila' && (M.urto(b.x, b.z) || !casa && M.paese?.occupato(b.x, b.z))) e.muri++; e.quota = [Math.min(e.quota[0], Math.round(q(b.x, b.z))), Math.max(e.quota[1], Math.round(q(b.x, b.z)))]; e.bosco += M.coperto(b.x, b.z); e.pendenza += A.pende(b.x, b.z); if (!b.X.F.uccello && Math.abs(b.y - M.altezza(b.x, b.z)) > 0.6) e.sotto++ } }
    for (const e of Object.values(o)) { e.bosco = +(e.bosco / e.n).toFixed(2); e.pendenza = +(e.pendenza / e.n).toFixed(2) } via(); return o
  })
  for (const [s, e] of Object.entries(luoghi)) prova(`luogo ${s}`, !e.pista && !e.muri && !e.sotto, e)
  prova('camosci e stambecchi in alto e sul ripido, caprioli più in basso', luoghi.stambecco.quota[0] > 1950 && luoghi.camoscio.pendenza > 0.4 && luoghi.capriolo.pendenza < luoghi.camoscio.pendenza)
}
if (fa('fughe')) {
  const fughe = await p.evaluate(() => {
    const o = []; for (const s of ['cervo', 'capriolo', 'camoscio', 'stambecco', 'lepre', 'volpe']) for (const g of A.gruppi.filter((g) => g.s === s).slice(0, 4)) {
      const L = apri(g), n = L.length; corri(3); const fermi = L.filter((b) => b.stato === 'fugge').length, c = [g.x, g.z]; vai(c[0], c[1], 9); let pista = 0, muri = 0, passi = 0, v = 0, zampe = 0
      const prima = L.map((b) => [b.x, b.z]); vai(prima[0][0] + 4, prima[0][1] + 4, 9); const t0 = performance.now(); corri(12, () => { for (const b of L) { passi++; v = Math.max(v, b.v); if (M.piste.vicina(b.x, b.z).margine > 0) pista++; const u = M.urto(b.x, b.z); if (u && Math.hypot(b.x - u[0], b.z - u[1]) < 0.7) muri++; for (const f of b.C.piedi) if (!f.su && Math.abs(f.y - M.altezza(f.x, f.z)) > 0.45) zampe++ } })
      o.push({ s, n, fermi, lontani: L.filter((b, i) => Math.hypot(b.x - A.me.x, b.z - A.me.z) > 45).length, v: +v.toFixed(1), pista: +(pista / passi).toFixed(3), muri: +(muri / passi).toFixed(3), zampe: +(zampe / passi).toFixed(3) })
    } via(); return o
  }); for (const f of fughe) prova(`fuga ${f.s}`, !f.fermi && f.lontani === f.n && f.pista < 0.12 && f.muri < 0.03 && f.zampe < 0.02, f)
  const rumori = await p.evaluate(async () => { const { vivo } = await import('/src/vivo.js'), g = A.gruppi.find((g) => g.s === 'cervo'), L = apri(g); vai(g.x + 250, g.z); vivo.manda('sparo', { x: g.x + 200, y: 0, z: g.z, dx: 1, dy: 0, dz: 0, da: 'tu' }); corri(2.5); const a = L.filter((b) => b.stato === 'fugge').length, n = L.length, L2 = apri(g); vai(g.x + 250, g.z); vivo.manda('paura', { x: g.x + 20, z: g.z, r: 60, perche: 'prova' }); corri(2.5); const c = L2.filter((b) => b.stato === 'fugge').length; via(); return [n, a, c] }); prova('sparo e paura fanno scappare', rumori[1] === rumori[0] && rumori[2] === rumori[0], rumori)
}
if (fa('mira')) {
  const mira = await p.evaluate(() => {
    const o = {}; for (const s of ['cervo', 'capriolo', 'camoscio', 'stambecco', 'lepre', 'volpe', 'marmotta', 'gracchio', 'aquila']) {
      const g = A.gruppi.find((g) => g.s === s), L = apri(g), b = L[0], e = (o[s] = {}); corri(1); if (b.X.F.uccello) { const y = b.y + 2, d = verso([b.x, b.y, b.z], b.x + 30, y, b.z), r = A.mira(b.x + 30, y, b.z, ...d); e.preso = r?.rif === b; e.parte = r?.parte; continue }
      const P = (i) => [b.C.P[i * 3], b.C.P[i * 3 + 1], b.C.P[i * 3 + 2]], a = b.rotta + 1.2, x = b.x + Math.sin(a) * 40, z = b.z + Math.cos(a) * 40, y = Math.max(M.altezza(x, z) + 1.5, b.y + 1), tiro = (q) => { const d = verso(q, x, y, z), r = A.mira(x, y, z, ...d); return r?.rif === b ? r : r ? { parte: 'altro', dist: r.dist } : null }
      const t = tiro([(P(5)[0] + b.C.muso[0]) / 2, (P(5)[1] + b.C.muso[1]) / 2, (P(5)[2] + b.C.muso[2]) / 2]), c = tiro([P(2)[0], P(2)[1] - 0.12 * b.C.O.anca, P(2)[2]]), w = A.mira(x, y, z, 0, 1, 0); Object.assign(e, { testa: t?.parte, busto: c?.parte, dist: +(c?.dist ?? 0).toFixed(1), vuoto: w === null })
    } via(); return o
  }); for (const [s, e] of Object.entries(mira)) prova(`mira ${s}`, 'preso' in e ? e.preso : ['testa', 'collo', 'altro'].includes(e.testa) && ['cuore', 'corpo', 'collo', 'zampa', 'altro'].includes(e.busto) && e.vuoto && e.dist > 30, e)
}
if (fa('colpi')) {
  const colpi = await p.evaluate(async () => {
    const { vivo } = await import('/src/vivo.js'), o = {}, g = A.gruppi.find((g) => g.s === 'cervo'), P = (b, i) => [b.C.P[i * 3], b.C.P[i * 3 + 1], b.C.P[i * 3 + 2]], fatti = []; vivo.su('animale', (e) => fatti.push(e.stato))
    const manda = (b, q, piu = {}) => vivo.manda('colpito', { chi: 'animale', rif: b, x: q[0], y: q[1], z: q[2], vx: 700, vz: 0, come: 'sparo', ...piu }), gocce = () => { let n = 0; for (let i = 0; i < A.tracce.n; i++) if (A.tracce.B.getY(i) > 4.5 && A.tracce.B.getZ(i) > 0) n++; return n }
    A.sangue = true; let L = apri(g), b = L[0]; corri(1); manda(b, P(b, 5)); corri(9); o.morto = [b.vivo, b.crollo?.fermo ?? false, +Math.abs(b.y - M.altezza(b.x, b.z)).toFixed(2), +(Math.max(...[0, 2, 5].map((i) => P(b, i)[1])) - b.y).toFixed(2), gocce() > 0, b.C.P.every(Number.isFinite), b.C.R.every(Number.isFinite)]
    L = apri(g); b = L[1]; corri(1); const f = b.C.piedi[2]; manda(b, [f.x, b.y + 0.25, f.z]); const g0 = gocce(); let vmax = 0; corri(8, () => { vmax = Math.max(vmax, b.v) }); o.zoppo = [b.vivo, b.C.zoppa, +vmax.toFixed(1), gocce() - g0]
    L = apri(g); b = L[1]; corri(1); manda(b, [b.C.P[0], b.C.P[1], b.C.P[2]], { parte: 'corpo' }); const x0 = b.x, z0 = b.z; corri(30); o.ferito = [b.vivo, Math.round(Math.hypot(b.x - x0, b.z - z0))]
    L = apri(g); b = L[1]; corri(1); manda(b, P(b, 2), { come: 'palla' }); corri(2); o.palla = [b.vivo, b.stato, b.sangue]
    A.sangue = false; A.tracce.pulisci(); L = apri(g); b = L[0]; corri(1); manda(b, P(b, 5)); corri(8); o.senza = [b.vivo, gocce(), b.ferite?.n ?? 0]; A.sangue = true
    const u = A.gruppi.find((g) => g.s === 'aquila'), a = apri(u)[0]; corri(1); manda(a, [a.x, a.y, a.z]); corri(12); o.aquila = [a.vivo, a.giuInTerra, +(a.y - M.altezza(a.x, a.z)).toFixed(2)]; o.fatti = fatti.join(' '); via(); return o
  })
  prova('colpo alla testa: cade, si ferma, resta sulla neve, sangue', !colpi.morto[0] && colpi.morto[1] && colpi.morto[2] < 0.5 && colpi.morto[3] < 0.95 && colpi.morto[4] && colpi.morto[5] && colpi.morto[6], colpi.morto); prova('zampa: zoppica, più lento, lascia la scia', colpi.zoppo[0] && colpi.zoppo[1] === 2 && colpi.zoppo[2] < 7 && colpi.zoppo[3] > 5, colpi.zoppo); prova('corpo: scappa e cade più in là', !colpi.ferito[0] && colpi.ferito[1] > 25, colpi.ferito); prova('palla di neve: solo paura', colpi.palla[0] && colpi.palla[1] === 'fugge' && !colpi.palla[2], colpi.palla); prova('sangue spento: niente macchie né ferita', !colpi.senza[0] && !colpi.senza[1] && !colpi.senza[2], colpi.senza); prova('uccello colpito: cade a terra', !colpi.aquila[0] && colpi.aquila[1] && colpi.aquila[2] < 0.4, [colpi.aquila, colpi.fatti])
  const fermo = await p.evaluate(() => { const g = A.gruppi.find((g) => g.s === 'capriolo'), b = apri(g)[0], t = b.C.P; corri(1); A.colpito({ rif: b, x: t[6], y: t[7], z: t[8], vx: 2.2, vz: 0, come: 'sparo', parte: 'cuore' }); corri(0.4); for (let k = 0; k < 3; k++) A.uno(b, 0); corri(3); const r = [b.vivo, Number.isFinite(b.x + b.z + b.C.P[0]), +Math.hypot(b.x - g.x, b.z - g.z).toFixed(0)]; via(); return r }); prova('gioco in pausa mentre cade: non sparisce', !fermo[0] && fermo[1], fermo)
  const urti = await p.evaluate(() => { const g = A.gruppi.find((g) => g.s === 'capriolo'), b = apri(g)[0], d = { x: b.x, z: b.z, y: b.y, v: 11, rotta: 0, cade: true, immune: 0, spigolo: 0, eventi: [] }; A.scontro(b, d, {}); corri(3); const r = [d.caduta?.causa, b.stato, Math.round(Math.hypot(b.x - d.x, b.z - d.z))]; via(); return r }); prova('scontro: cadi tu, lui scappa', urti[0] === 'scontro' && urti[1] === 'fugge' && urti[2] > 8, urti)
}
if (fa('lupi')) {
  const lupi = await p.evaluate(async () => {
    const g = A.gruppi.find((g) => g.s === 'capriolo'); via(); vai(g.x, g.z); const B = A.branco({ x: g.x, z: g.z, quanti: 5 }), o = { api: ['passo', 'corre', 'attacca', 'togli'].every((n) => typeof B[n] === 'function') && Array.isArray(B.lupi), n: B.lupi.length }, dist = () => B.lupi.map((b) => +Math.hypot(b.x - B.x, b.z - B.z).toFixed(1)); o.inizio = dist(); o.alberi = +(B.lupi.reduce((s, b) => s + Math.max(0, M.coperto(b.x, b.z)), 0) / 5).toFixed(2)
    let t = 0; while (B.modo === 'accosta' && t < 60) { B.passo(1 / 30); t += 1 / 30 } o.arrivo = +t.toFixed(1); for (let k = 0; k < 240; k++) B.passo(1 / 30); o.cerchio = dist(); const a = B.lupi.map((b) => Math.atan2(b.x - B.x, b.z - B.z)).sort((p, q) => p - q); o.varco = +Math.max(...a.map((v, i) => (i ? v - a[i - 1] : v + 6.283 - a.at(-1)))).toFixed(2)
    B.corre(g.x + 6, g.z); B.attacca(); t = 0; while (B.addosso < 3 && t < 20) { B.passo(1 / 30); t += 1 / 30 } o.attacco = [+t.toFixed(1), B.addosso, dist()]; const L = B.lupi; B.togli(); o.tolti = [B.lupi.length, A.vivi.filter((b) => b.branco).length, A.branchi.length]; return o
  }); prova('branco: arriva dagli alberi, accerchia, attacca, sparisce', lupi.api && lupi.n === 5 && Math.min(...lupi.inizio) > 38 && lupi.arrivo < 40 && Math.max(...lupi.cerchio) < 18 && lupi.varco < 2.6 && lupi.attacco[1] >= 3 && lupi.tolti.every((q) => q === 0), lupi)
  // in tanti posti diversi: boschi, creste, rifugi e piste (il finale può succedere ovunque)
  const ovunque = await p.evaluate(() => { const posti = [], male = []; for (const s of ['cervo', 'capriolo', 'camoscio', 'lepre', 'gracchio', 'cane']) for (const g of A.gruppi.filter((g) => g.s === s).slice(0, 4)) posti.push([s, g.x, g.z]); for (const r of (__s.S.R.extra.gare?.lista ?? []).slice(0, 4)) { const P = __s.S.R.extra.gare.posto(r, 200); posti.push(['pista', P.x, P.z]) }
    for (const [n, x, z] of posti) { via(); vai(x, z); const B = A.branco({ x, z, quanti: 5 }); let t = 0, u = 0; while (B.modo === 'accosta' && t < 40) { B.passo(1 / 20); t += 0.05 } B.attacca(); while (B.addosso < 3 && u < 15) { B.passo(1 / 20); u += 0.05 } if (t >= 40 || u >= 15) male.push([n, Math.round(x), Math.round(z), +t.toFixed(1), +u.toFixed(1), B.addosso]); B.togli() } return { posti: posti.length, male } }); prova('il branco arriva e attacca in ogni posto', ovunque.posti > 20 && !ovunque.male.length, ovunque)
  const vicini = await p.evaluate(() => { const o = {}; via(); A.tregua = 0; A.lontanoDaPista = 20; const g = A.gruppi.find((g) => g.s === 'camoscio'); let t = 0; A.quieto = false; vai(g.x, g.z); A.margine0 = A.margine; A.margine = (x, z) => (Math.hypot(x - A.me.x, z - A.me.z) < 0.01 ? -60 : A.margine0(x, z)); for (; t < 20 && !(A.seguace?.lupi.length); t += 1 / 30) corri(1 / 30); let min = 1e9; corri(25, () => { for (const b of A.seguace?.lupi ?? []) min = Math.min(min, Math.hypot(b.x - A.me.x, b.z - A.me.z)) }); o.seguono = [!!A.seguace, Math.round(min)]; A.margine = A.margine0; via(); return o }); prova('fuori pista a lungo: ti seguono da lontano', vicini.seguono[0] && vicini.seguono[1] > 22, vicini)
  const tana = await p.evaluate(() => { const g = A.gruppi.find((g) => g.s === 'marmotta'), L = apri(g); corri(1); vai(g.x + 18, g.z, 6); corri(9); const giu = L.filter((b) => b.nascosto).length; vai(g.x + 150, g.z); corri(26); const su = L.filter((b) => !b.nascosto).length, n = L.length, v = A.gruppi.find((g) => g.s === 'volpe' && g.casa); let preso = null; if (v) { const q = apri(v)[0]; vai(v.tavola[0] + 40, v.tavola[1]); v.stufa = 0.5; for (let t = 0; t < 45 && !preso; t += 0.5) { corri(0.5); if (q.preso) preso = +t.toFixed(1) } } via(); return [n, giu, su, preso] }); prova('marmotte nella tana e la volpe ruba', tana[1] === tana[0] && tana[2] === tana[0] && tana[3], tana)
}
if (fa('tempi')) {
  const tempi = await p.evaluate(() => { const o = []; for (const s of ['cervo', 'camoscio']) { const g = A.gruppi.filter((g) => g.s === s).sort((a, b) => b.n - a.n)[0]; via(); vai(g.x + 25, g.z + 25, 8); A.accendi(g); for (const q of A.gruppi) if (q !== g && A.vivi.length < 30 && q.s === s) { const x = q.x, z = q.z; q.x = g.x + 10; q.z = g.z + 10; A.accendi(q); q.x = x; q.z = z } const t = performance.now(); corri(4); o.push([A.vivi.length, +((performance.now() - t) / 120).toFixed(2)]) } via(); return o }); prova('trenta animali vicini: millisecondi a passo', tempi.every((t) => t[1] < 6), tempi)
}
console.log(male ? `${male} cose da guardare` : 'tutto bene'); await b.close(); process.exit(male ? 1 : 0)
