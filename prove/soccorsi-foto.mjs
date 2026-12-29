// Chi è a terra, chi lo aiuta, il toboga e la ronda, nel gioco vero: una foto per ogni momento (server acceso; PORTA, CHROME, ANGOLO).
// node prove/soccorsi-foto.mjs [cartella] → prove/uscite/<cartella>/NN-nome.jpg · W, H, LIVELLO
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, [cartella = 'soccorsi'] = process.argv.slice(2), dir = `prove/uscite/${cartella}`; mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: +(E.W ?? 960), height: +(E.H ?? 540) }); p.setDefaultTimeout(400000); p.setDefaultNavigationTimeout(400000)
  let n = 0; p.on('pageerror', (e) => { if (n++ < 6) console.log('ERR', e.stack?.split('\n').slice(0, 5).join(' | ')) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && document.body.dataset.schermo==='casa'")
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && __s.S.gente?.fermiPronti")
  await p.evaluate(async ([livello, pista, da]) => {
    let s0 = 11; Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
    const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => (f.name === 'ciclo' ? 0 : raf(f)); await new Promise((r) => setTimeout(r, 1500))
    const S = __s.S, sc = __s.scena, G = S.gente, d = S.d, posa = (await import('/src/sciatore.js')).posaIdeale(0), disegna = sc.disegna.bind(sc); S.fase = 'prova'; S.demo = false; sc.bloccaQualita = true; if (livello) sc.scegli(livello); sc.disegna = () => {}
    document.querySelectorAll('body > *:not(canvas)').forEach((e) => { if (!e.querySelector('canvas')) e.style.visibility = 'hidden' }) // solo il mondo
    const Q = G.percorsi, quale = (re) => Q.filter((q) => q.lunga > 700 && (!re || re.test(q.nome ?? ''))).sort((a, b) => b.w - a.w)[0] ?? Q.reduce((a, q) => (q.lunga > a.lunga ? q : a)), dt = 1 / 60
    let via, s, v = 0, tela = 0
    const metti = () => { const [x, z] = via.p(s), [X, Z] = via.p(s + 4), r = Math.atan2(X - x, z - Z); Object.assign(d, { x, z, rotta: r, v, y: sc.ap.altezza(x, z), caduta: null, aria: 0 }) }
    const passo = () => { s = Math.min(via.lunga - 12, s + v * dt); metti(); G.passo(dt, d); if (++tela % 6 === 0) { sc.passo(0.1, { ...posa, piega: 45, base: 1 }); sc.tu.gruppo.visible = false } }
    const occhio = (da, a, fov) => { const c = sc.c, h = (q) => sc.ap.altezza(q[0], q[1]) + q[2]; c.position.set(da[0], h(da), da[1]); c.up.set(0, 1, 0); c.lookAt(a[0], h(a), a[1]); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld() }
    let C = null // la camera segue morbida
    const segue = (n, dietro, lato, su, fov) => { const Y = [Math.sin(d.rotta), -Math.cos(d.rotta)], w = [n.x - Y[0] * dietro + Y[1] * lato, n.z - Y[1] * dietro - Y[0] * lato, su, n.x, n.z]; C = C ? C.map((q, i) => q + (w[i] - q) * 0.25) : w; occhio(C.slice(0, 3), [C[3], C[4], 0.9], fov) }
    void segue; void C; const vivi = () => G.lista.filter((n) => n.vivo), T = G.soccorsi, avanti = (sec) => { for (let k = 0; k < sec * 60; k++) passo() }, finche = (f, max = 60) => { for (let k = 0; k < max * 60; k++) { if (f()) return true; passo() } return false }
    via = quale(/^Saxner II$/); s = 400; v = 0; metti(); const respiro = () => new Promise((r) => setTimeout(r, 30))
    /** Scatta dopo che i vestiti e gli sci sono pronti (guardia.js ne prepara uno per quadro). */
    const scatta = async (da, a, fov = 40) => { for (let k = 0; k < 90; k++) { sc.passo(0.001, { ...posa, piega: 45, base: 1 }); sc.tu.gruppo.visible = false; occhio(da, a, fov); disegna(1 / 60); if (k > 8 && sc.guardia.libera !== false) break; await respiro() } return sc.r.domElement.toDataURL('image/jpeg', 0.92) }
    const { Scena } = await import('/src/soccorsi-pista.js'); let Z = null, tolto = 0
    const nuova = (male, cheS = 424, tavola = false) => { for (const q of T.lista.splice(0)) q.chiude(); T.squadra.libera(); T.squadra.stato = 'libera'; T.attesa = 1e9; for (const n of vivi()) if (Math.hypot(n.x - d.x, n.z - d.z) < 60 && !n.serve) G.spegni(n); const q = G.percorsi.indexOf(via), lat = via.w / 2 - 3, L = G.lista.filter((n) => n.ruolo === 'soccorsi' && !n.vivo && T.ha(n)); if (tavola) L[1] = G.lista.find((n) => n.tavola && !n.vivo && !n.bimbo && T.ha(n)); if (!L[1]) return 'nessuno in tavola'; for (const [n, sn, l] of [[L[0], cheS, lat], [L[1], cheS - 5, lat - 0.5]]) if (!G.semina(n, d, d.rotta, false, { q, s: sn, lat: l, stretto: true })) return 'non semina'; Z = new Scena(T, L[0], { q, s: cheS, lat, male }); T.lista.push(Z); Z.visto = 0; Z.vede = true; G.fermati(L[1], L[1].x, L[1].z, L[1].yaw, 'in'); return Z.arriva(L[1]) }
    const P = (giu, lato, su) => [...Z.a(giu, lato), su], vista = () => (Z.vede = true)
    window.__momenti = {
      pronti: () => { finche(() => T.pronti, 1); return !!T.pronti },
      slaccia: async () => { const r = nuova(false); avanti(1); return [r, await scatta(P(3.4, -5.5, 1.7), P(-2.4, 0, 0.7))] },
      cammina: async () => { finche(() => Z.attori.some((A) => A.fa === 'cammina'), 6); avanti(1.6); return ['', await scatta(P(3.4, -5.5, 1.7), P(-2.4, 0, 0.7))] },
      ginocchio: async () => { finche(() => Z.attori.some((A) => A.fa === 'ginocchio'), 12); avanti(1.5); return ['', await scatta(P(3.6, -3.4, 1.5), P(-0.6, 0, 0.55))] },
      daMonte: async () => ['', await scatta(P(-15, -2.5, 2), P(0, 0, 0.6), 32)],
      segnala: async () => { const A = Z.attori.find((A) => A.n === Z.aiuto); Z.fai(A, ['segnala', 5, { yaw: Math.atan2(-Z.tx, -Z.tz) }], ['ginocchio', 1e9, { yaw: Z.verso('aiuto') }]); avanti(1.6); return ['', await scatta(P(-9, -2.4, 1.7), P(0, 0, 0.8), 34)] },
      asse: async () => { const r = nuova(false, 424, true); avanti(1); return [r, await scatta(P(0.4, -5.2, 1.7), P(-3.4, 0, 0.7))] },
      asseCroce: async () => { finche(() => Z.attori.some((A) => A.fa === 'ginocchio'), 25); avanti(1.5); return [Z.attori.map((a) => a.fa).join(), await scatta(P(3.6, -3.4, 1.5), P(-1.2, 0, 0.6))] },
      asseVia: async () => { avanti(4.5); Z.rialza(); finche(() => Z.attori.some((A) => A.n.tavola && A.fa === 'china'), 40); avanti(0.7); return [Z.attori.map((a) => a.fa).join(), await scatta(P(-0.2, -4.6, 1.6), P(-3.6, 0, 0.7))] },
      giaQui: async () => { const r = nuova(true); T.squadra.giaQui(Z); avanti(2.5); return [r + ' ' + T.squadra.stato, await scatta(P(5.2, -5.4, 2.1), P(-0.6, -0.6, 0.6))] },
      gelo: async () => { const V = []; for (const q of G.percorsi) for (let a = 20; a < q.lunga - 20; a += 25) for (const l of [-0.6, 0, 0.6]) { const [x, z, , , nx, nz] = q.qui(a, []); V.push(G.gelo(x + nx * l * q.w / 2, z + nz * l * q.w / 2)) } V.sort((a, b) => a - b); return [[0.1, 0.5, 0.8, 0.9, 0.97, 1].map((k) => V[Math.min(V.length - 1, V.length * k | 0)].toFixed(2)).join(' ') + ` · sopra .4: ${(100 * V.filter((x) => x > 0.4).length / V.length).toFixed(1)}%`, ''] },
      rialza: async () => { avanti(4.5); Z.rialza(); avanti(0.9); return [Z.attori.map((a) => a.fa).join(), await scatta(P(1.6, -4.2, 1.5), P(-0.4, 0, 0.7))] },
      inPiedi: async () => { avanti(1.5); return [Z.attori.map((a) => a.fa).join(), await scatta(P(1.6, -4.2, 1.5), P(-0.4, 0, 0.8))] },
      toboga: async () => { nuova(true); avanti(9); Z.telefona(Z.aiuto); avanti(1.5); const f = await scatta(P(2.6, -3.2, 1.4), P(-0.4, 0, 0.6)); await new Promise((r) => setTimeout(r, 1500)); return [T.squadra.stato, f] },
      arriva: async () => { const q = finche(() => T.squadra.stato === 'scende' && Math.hypot(T.squadra.due[0].x - Z.x, T.squadra.due[0].z - Z.z) < 17, 60); return [`${q} ${T.squadra.stato}`, await scatta(P(4.5, -4.5, 1.8), [T.squadra.due[0].x, T.squadra.due[0].z, 0.8])] },
      qui: async () => { finche(() => T.squadra.stato === 'qui', 30); avanti(6.5); return [T.squadra.stato, await scatta(P(5.2, -5.4, 2.1), P(-0.6, -0.6, 0.6))] },
      carica: async () => { finche(() => T.squadra.stato === 'carica', 30); avanti(3); return [T.squadra.stato, await scatta(P(4.6, -5, 2), P(-0.2, -1, 0.5))] },
      giu: async () => { finche(() => T.squadra.stato === 'giu', 30); avanti(4); const n = T.squadra.due[0]; return [T.squadra.stato, await scatta([n.x + Z.tx * 5 - Z.tz * 3.6, n.z + Z.tz * 5 + Z.tx * 3.6, 1.8], [n.x - Z.tx * 1.4, n.z - Z.tz * 1.4, 0.7])] },
      ronda: async () => { for (const q of T.lista.splice(0)) q.chiude(); T.squadra.libera(); const D = G.pattuglia, [a, b] = D.due; for (const n of [a, b]) if (n.vivo) G.spegni(n); D.gruppo = null; const vede = G.quanta.vede; G.quanta.vede = () => false; let k = 0; while (!a.vivo && k++ < 400) { D.nasce(d); if (!a.vivo) avanti(0.1) } G.quanta.vede = vede; if (!a.vivo) return ['non nasce', '']; via = a.q; s = a.s - 12; const fermaD = () => { s = a.s - 12; metti() }; for (let k = 0; k < 300; k++) { passo(); fermaD() } const o = a.q.qui(a.s, []); return [`${a.stato} ${b.stato}`, await scatta([a.x + o[2] * 6.5 - o[3] * 2.4, a.z + o[3] * 6.5 + o[2] * 2.4, 1.6], [(a.x + b.x) / 2, (a.z + b.z) / 2, 0.9], 38)] },
      bordo: async () => { const [a, b] = G.pattuglia.due, g = G.pattuglia.gruppo; if (!g) return ['senza gruppo', '']; g.siedono?.(); for (let k = 0; k < 60 * 90; k++) { passo(); s = a.s - 12; metti(); if (a.stato === 'fermo' && b.stato === 'fermo') break } avanti(2); const o = a.q.qui(a.s, []), l = Math.sign(G.lat(a, a.s)) || 1; return [`${a.stato} ${b.stato}`, await scatta([(a.x + b.x) / 2 + o[2] * 2.6 - o[3] * l * 4.6, (a.z + b.z) / 2 + o[3] * 2.6 + o[2] * l * 4.6, 1.6], [(a.x + b.x) / 2, (a.z + b.z) / 2, 0.95], 38)] },
      insegue: async () => { const D = G.pattuglia, [a, b] = D.due, X = S.R.extra.azione, C = X.carabinieri; if (!a.vivo) return ['non c’è', '']; X.crea?.(); X.vale = true; const p0 = [a.x, a.z], { vivo } = await import('/src/vivo.js'); for (let k = 0; k < 2; k++) vivo.manda('reato', { tipo: 'sparo', x: d.x, z: d.z, gravita: 2 }); let q = null
        for (let k = 0; k < 900 && !(q && C.pronti && k > 200); k++) { passo(); s = Math.min(s, a.vivo ? a.s - 12 : s); d.v = 0; v = 0; C.passo(S, 1 / 60, S.R.extra); if (!q && C.caccia.unita.length) { q = C.caccia.unita[0]; q.salto_ = Math.hypot(q.x - p0[0], q.z - p0[1]) } if (k % 10 === 0) await respiro() }
        if (!q) return [`stelle ${C.caccia.stelle} pronti ${C.pronti} vivi ${a.vivo}`, '']; for (let k = 0; k < 40; k++) { passo(); C.passo(S, 1 / 60, S.R.extra) } return [`stelle ${C.caccia.stelle}, unità ${C.caccia.unita.map((u) => u.tipo)}, nate a ${q.salto_.toFixed(1)} m da dov'era, ronda in giro ${a.vivo || b.vivo}`, await scatta([d.x, d.z, 1.9], [q.x, q.z, 1], 45)] },
    }; void tolto; void vista
  }, [E.LIVELLO, null, 0])
  for (let k = 0; k < 60 && !(await p.evaluate('__momenti.pronti()')); k++) await new Promise((r) => setTimeout(r, 1000))
  const nomi = ['slaccia', 'cammina', 'ginocchio', 'daMonte', 'segnala', 'rialza', 'inPiedi', 'toboga', 'arriva', 'qui', 'carica', 'giu', 'ronda', 'bordo', 'insegue', 'asse', 'asseCroce', 'asseVia', 'giaQui', 'gelo'].filter((q) => !E.SOLO || E.SOLO.split(',').includes(q))
  for (const [i, che] of nomi.entries()) { const [detto, foto] = await p.evaluate((c) => window.__momenti[c](), che).catch((e) => ['ROTTO ' + e.message.slice(0, 300), '']); console.log(che, detto); if (foto) writeFileSync(`${dir}/${String(i).padStart(2, '0')}-${che}.jpg`, Buffer.from(foto.split(',')[1], 'base64')) }
} finally { await b.close() }
