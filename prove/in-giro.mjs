// A piedi: si scende, gli attrezzi restano lì, si ritrovano, si torna SEMPRE a sciare. Prima i conti della fisica degli attrezzi, poi il gioco vero.
// Uso: node prove/in-giro.mjs [conti|sci|tavola|corpo …]   (senza nomi, tutte) · PORTA=5410 · CHROME e ANGOLO come le altre prove
import * as THREE from 'three'
import { Asta, Paio, Pezzo, calpesta } from '../src/sci-fisica.js'

const chieste = process.argv.slice(2), quali = chieste.length ? chieste : ['conti', 'sci', 'tavola', 'corpo']; let male = 0
const ok = (nome, cosa, si, dati = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${nome}: ${cosa} ${typeof dati === 'string' ? dati : JSON.stringify(dati)}`) }

if (quali.includes('conti')) {
  const mondo = (gradi, urto = () => null) => { const p = Math.tan(gradi * Math.PI / 180); return { altezza: (x, z) => -z * p, urto } } // scende verso +z, cioè verso sud
  const posa = (M, z, r, che = 'sci', x = 0) => { const o = new THREE.Object3D(); o.position.set(x, M.altezza(x, z) + 0.02, z); o.rotation.y = -r; o.updateMatrix(); return new Pezzo(o, che, x, z, r, M) }
  const gira = (p, s, neve) => { let t = 0; for (; t < s && (p.sveglio || !t); t += 1 / 60) p.passo(1 / 60, neve); return t }, vicino = (a, b, q) => Math.abs(a - b) < q, S = Math.PI
  let p = posa(mondo(18), 0, S); p.colpo(0, 0.4); let t = gira(p, 20); ok('conti', 'su una rossa lo skistopper lo ferma', !p.sveglio && p.z < 0.6, [t, p.z])
  p = posa(mondo(28), 0, S); p.colpo(0, 0.6); gira(p, 12); ok('conti', 'su una nera scappa a valle, ma non accelera per sempre', p.z > 15 && Math.hypot(p.vx, p.vz) < 14, [p.z, p.vz])
  p = posa(mondo(28), 0, S / 2); p.colpo(0, 0.3); gira(p, 12); ok('conti', 'di traverso tiene anche sulla nera', !p.sveglio && Math.abs(p.z) < 0.5, p.z)
  p = posa(mondo(4), 0, 0); const k = calpesta(p, { x: 0, z: 0.2, su: 0, giu: true, vx: 0, vz: 0, px: 0, pz: -1.6 }, 1, 1 / 60, 0); gira(p, 8); ok('conti', 'pestato camminando scappa indietro da sotto il piede', k > 0 && p.z > 0.12 && p.z < 1.2, p.z)
  p = posa(mondo(0), 0, 0); calpesta(p, { x: -0.06, z: -0.6, su: 0.02, giu: false, vx: 4.5, vz: 0, px: 4.5, pz: 0 }, 1, 1 / 60, 1); gira(p, 8); ok('conti', 'un calcio sulla punta lo manda di lato e lo fa girare', p.x > 0.4 && p.rotta > 0.4 && !p.sveglio, [p.x, p.rotta])
  p = posa(mondo(0), 0, 0); p.colpo(4, 0); const q = posa(mondo(0), 0, 0); q.colpo(4, 0); gira(p, 9, { fresca: 1, gelo: 0 }); gira(q, 9, { fresca: 0, gelo: 1 }); ok('conti', 'nella fresca pianta, sul ghiaccio corre', q.x > p.x * 2, [p.x, q.x])
  p = posa(mondo(0, (x) => (x > 1 ? [1.6, 0] : null)), 0, S / 2); p.colpo(6, 0); gira(p, 9); ok('conti', 'contro un tronco rimbalza e non lo attraversa', p.x < 1.05, p.x)
  const M = mondo(8), o = new THREE.Object3D(); o.position.set(0, 1.05, 0); const a = new Asta(o, M); a.colpo(1, 0); gira(a, 6); const su = new THREE.Vector3(0, 1, 0).transformDirection(a.o.matrix); ok('conti', 'il bastoncino urtato cade e resta per terra', !a.dritto && !a.sveglio && Math.abs(su.y) < 0.35 && vicino(a.o.position.y, M.altezza(a.o.position.x, a.o.position.z), 0.25), [su.y, a.o.position.y])
  const P = new Paio([posa(M, 0, 0, 'sci', -0.105), posa(M, 0, 0, 'sci', 0.105)]), prima = [P.divisi, P.storti]; P.pezzi[1].colpo(4, 1); gira(P.pezzi[1], 9); ok('conti', 'il paio sa quando è diviso', !prima[0] && !prima[1] && P.divisi && P.storti, prima)
}

if (quali.some((q) => q !== 'conti')) {
  const { default: puppeteer } = await import('puppeteer-core'), { OROLOGIO } = await import('./orologio.js'), PORTA = process.env.PORTA ?? 5410
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding'] })
  for (const nome of ['sci', 'tavola', 'corpo']) if (quali.includes(nome)) {
    const p = await browser.newPage(), errori = []; p.on('pageerror', (e) => errori.push(e.message)); await p.setViewport({ width: 700, height: 400 }); await p.evaluateOnNewDocument((io) => { localStorage.setItem('spigolo', JSON.stringify(io)) }, { modo: 'joystick', scelto: true, pratico: true, qualita: 'leggera', attrezzo: nome === 'tavola' ? 'tavola' : 'sci' }); await p.evaluateOnNewDocument(OROLOGIO); await p.goto(`http://127.0.0.1:${PORTA}/`)
    await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { timeout: 180000, polling: 200 }); await p.evaluate('__s.scena.scala = .3; __s.scena.dimensiona(); __s.scena.bloccaQualita = true'); await p.click('#aperta'); await p.waitForFunction('__s.S?.fase === "scia"', { timeout: 180000, polling: 200 })
    const ev = (f, ...a) => p.evaluate(f, ...a), dico = (cosa, si, dati) => ok(nome, cosa, si, dati)
    await ev(() => {
      const S = (window.S = __s.S), X = S.R.extra; window.I = X.inGiro; padFinto(); window.tocca = (n) => { __pad.premi(n); corri(0.05); __pad.premi(n, false); corri(0.05) }; window.ferma = (s) => corri(s, (d) => { if (!d.piedi && !S.giro.stacco) d.trattieni = true })
      window.porta = (s = 120) => { const g = X.gare.lista[0], P = X.gare.posto(g, s); X.gare.tregua = 1e4; S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz) + 1.4); S.d.v = 0; ferma(0.6) }
      window.vai = (x, z, r = 0.9, corre = false) => { __pad.premi(5, corre); const t = corri(40, (d) => { I.P.yaw = Math.atan2(x - d.x, d.z - z); __pad.axes[1] = -1; return Math.hypot(x - d.x, z - d.z) < r }); __pad.axes[1] = 0; __pad.premi(5, false); corri(0.6); return t }
      window.scende = () => { tocca(13); corri(5, () => I.P.attivo); corri(0.3); return I.P.attivo && !!I.lasciati.miei }; window.scia = () => { corri(16, () => !I.P.attivo && !S.giro.stacco && !I.P.porta && !I.fase); corri(2.5); return !S.d.piedi && !S.giro.stacco && S.d.v > 1 }; porta()
    })
    dico('si scende e gli attrezzi restano lì', await ev(() => scende()))
    if (nome === 'corpo') { // lo stesso con la fotocamera: la posa la scriviamo noi
      const m = await ev(() => { const S = window.S; tocca(13); scia(); porta(); const base = { piegaS: 20, piegaD: 20, manoS: { basso: 1.1, alta: 0.2, v: 1 }, manoD: { basso: 1.1, alta: 0.2, v: 1 }, braccia: null, busto: 0, gambe: 0 }, chino = { ...base, piegaS: 80, piegaD: 80, manoS: { basso: -0.1, alta: -0.9, v: 1 }, manoD: { basso: -0.1, alta: -0.9, v: 1 } }, uovo = { ...base, piegaS: 85, piegaD: 85, manoS: { basso: 0.5, alta: 0, v: 1 }, manoD: { basso: 0.5, alta: 0, v: 1 } }, R = {}, fai = (m, s, v = 0) => { S.leva = false; for (let i = 0; i < s * 60; i++) { S.m = m; S.d.v = v; I.passo(S, 1 / 60) } const e = !!S.giro.stacco; S.leva = true; return e }; I.fermaT = 1; R.dritto = fai(base, 3); R.uovo = fai(uovo, 3); R.inCorsa = fai(chino, 3, 6); R.attimo = fai(chino, 0.7); fai(base, 1); R.chino = fai(chino, 2); return R })
      dico('dritti, a uovo, in velocità o per un attimo non si scende mai', !m.dritto && !m.uovo && !m.inCorsa && !m.attimo, m); dico('chinati con le mani agli scarponi, da fermi, si scende', m.chino)
      const c = await ev(() => { corri(4); const P = I.P, x = [P.x, P.z], M = P.marcia; for (let i = 0; i < 240; i++) { const s = Math.sin(i / 60 * 2 * Math.PI * 0.9) * 26, m = { piegaS: 30 + s, piegaD: 30 - s, busto: 0, gambe: 0 }; P.passo(m, 1 / 60) } return [P.attivo, Math.hypot(P.x - x[0], P.z - x[1]), P.v] }); dico('marciando sul posto si cammina', c[0] && c[1] > 2.5, c); dico('nessun errore', !errori.length, errori.join(' | ')); await p.close(); continue
    }
    const giro = await ev(() => { const q = I.lasciati.miei, x = S.d.x, z = S.d.z; vai(x + 3, z - 14, 1); const c = q.paio.centro(), via = Math.hypot(S.d.x - c.x, S.d.z - c.z), segni = I.lasciati.posti().length, b = I.lasciati.bande[0].g.visible; vai(c.x, c.z, 0.9); const o = I.P.vicino()?.nome, corsa = S.d.v; tocca(13); return [via, segni, b, o, scia(), corsa] })
    dico('ci si allontana, il segno resta, si torna e si riparte', giro[0] > 8 && giro[1] === 1 && giro[2] && giro[3] === 'Rimettili' && giro[4], giro)
    if (nome === 'sci') {
      const sopra = await ev(() => { porta(); scende(); const q = I.lasciati.miei, r = q.rotta, s = Math.sin(r), c = -Math.cos(r); vai(q.x + s * 2.4, q.z + c * 2.4, 0.4); vai(q.x - s * 3, q.z - c * 3, 0.5); corri(6); return q.paio.pezzi.map((p) => +p.strada.toFixed(2)) }); dico('camminandoci sopra si spostano', Math.max(...sopra) > 0.05, sopra)
      const divisi = await ev(() => { const q = I.lasciati.miei, [a, b] = q.paio.pezzi, L = []; b.colpo(5, 4, b.x, b.z, 1); corri(8); L.push(q.paio.divisi, I.lasciati.posti().length); vai(a.x, a.z, 0.8); L.push(I.P.vicino()?.nome); tocca(13); corri(3); L.push(!!I.mano, I.lasciati.posti().length); vai(b.x, b.z, 0.8); L.push(I.P.vicino()?.nome); tocca(13); L.push(scia(), I.lasciati.miei === null); return L })
      dico('divisi: due segni, si raccoglie il primo, si va dal secondo, si riparte', JSON.stringify(divisi) === JSON.stringify([true, 2, 'Raccogli', true, 1, 'Rimettili', true, true]), divisi)
      const ruba = await ev(() => { porta(); scende(); const q = I.lasciati.altri.find((q) => q.dritto && q.tipo === 'tavola') ?? I.lasciati.altri.find((q) => q.dritto), L = [q.tipo]; let reati = 0; const era = I.reato.bind(I); I.reato = (...a) => { reati++; era(...a) }; S.d.x = q.x + 2.5; S.d.z = q.z + 2.5; S.d.y = null; I.P.passi.metti(I.P.stato()); corri(0.6); vai(q.x, q.z, 1.1); L.push(I.P.vicino()?.nome); tocca(13); L.push(scia(), I.addosso?.tipo === q.tipo && I.addosso.id === q.id, S.d.attrezzo === q.tipo, reati, !!I.lasciati.miei); return L })
      dico('si rubano quelli di un altro, si scia con quelli e i tuoi restano segnati', ruba[1] === 'Rubali' && ruba.slice(2, 5).every(Boolean) && ruba[5] === 1 && ruba[6], ruba)
      const torna = await ev(() => { I.X.azione.azzera(); porta(); const q = I.lasciati.miei, prima = I.addosso?.id; scende(); return [prima, I.lasciati.ultimo?.segnato, I.lasciati.posti().length, (__s.S.giro.vai(S.d.x + 40, S.d.z, 0), corri(1), S.d.piedi), I.addosso, S.d.attrezzo, scia()] }); dico('portati altrove dalla cartina si è di nuovo sui propri', torna[1] && torna[2] === 2 && !torna[3] && !torna[4] && torna[5] === 'sci' && torna[6], torna)
      const bimbi = await ev(() => { porta(); scende(); const G = S.gente, n = G.lista.find((n) => n.bimbo) ?? G.lista[0], era = [n.bimbo, n.ruolo]; n.bimbo = true; n.vivo = true; const d = S.d; G.fermati(n, d.x + Math.sin(I.P.yaw) * 1.1, d.z - Math.cos(I.P.yaw) * 1.1, 0, 'guarda'); corri(0.05); const L = [I.P.vicino()?.nome ?? null]; I.pugni.comando({ che: 'spara', giu: true }); corri(0.4); L.push(n.azione?.fa ?? null, !!I.fermo(n.x, n.z), I.pugni.mirato()?.o === n); [n.bimbo, n.ruolo] = era; return L }); dico('i bambini non si toccano e non si derubano', bimbi[0] !== 'Rubali' && bimbi[1] === null && !bimbi[2] && !bimbi[3], bimbi)
      const cade = await ev(async () => { const { cadi } = await import('/src/caduta.js'); porta(); scende(); S.d.immune = 0; const giu = cadi(S.d, 'urto', 1); corri(7); const su = !S.d.caduta && I.P.attivo, c = I.lasciati.miei.paio.centro(); vai(c.x, c.z, 0.9); tocca(13); return [!!giu, su, scia()] }); dico('anche dopo una caduta a piedi si torna a sciare', cade.every(Boolean), cade)
      const rifugio = await ev(() => { porta(); scende(); const L = []; S.giro.staccati(1, () => L.push('dentro')); L.push(I.P.dentro); const e = I.P.esce(); corri(0.5); L.push(e, I.P.attivo, !!I.lasciati.miei); const c = I.lasciati.miei.paio.centro(); vai(c.x, c.z, 0.9); tocca(13); L.push(scia()); return L }); dico('nel rifugio a piedi, fuori a piedi, e poi di nuovo sugli sci', rifugio[0] === 'dentro' && rifugio.slice(1).every(Boolean), rifugio)
    }
    dico('nessun errore', !errori.length, errori.join(' | ')); await p.close()
  }
  await browser.close()
}
console.log(male ? `${male} da sistemare` : 'tutto a posto'); process.exit(male ? 1 : 0)
