// Le sfide al volo: ognuna si accetta, si vince, si perde e si ignora, con sci e tavola, corpo e joystick. Passo fisso. node prove/sfide.mjs (server acceso). SOLO=punto,neve oppure SOLO=altro; COME=sci-corpo | sci-joystick | tavola-corpo | tavola-joystick
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); p.setDefaultNavigationTimeout(150000); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 0.5 })
let rotti = 0; p.on('pageerror', (e) => { if (rotti++ < 4) console.log('ERR', e.stack.split('\n').slice(0, 4).join(' | ')) }); p.on('console', (m) => m.type() === 'info' ? console.log(m.text()) : m.type() === 'error' && !/404/.test(m.text()) && rotti++ < 4 && console.log('·', m.text().slice(0, 300)))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo", { timeout: 120000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti", { timeout: 300000 })
const esito = await p.evaluate(async ([SOLO, COME]) => {
  const { incontri } = await import('/src/avventura.js'), { vivo } = await import('/src/vivo.js'), { misura } = await import('/src/comandi.js'), { TIPI } = await import('/src/sfide.js'), { posto } = await import('/src/comparse.js')
  const S = __s.S, X = S.R.extra, H = X.vivi.H, d = S.d, dt = 1 / 60, errori = []; S.fase = 'prova'; S.demo = false; S.passi = null; d.cade = true
  let ora = performance.now() + 1e4, seme = 1; const caso = () => { const v = Math.sin(++seme * 91.7) * 43758.5; return v - Math.floor(v) }, detti = []
  const muto = { c: null, nota() {}, botta() {}, bene() {}, correggi() {} }, A = { moneta: (n) => { H.io.monete += n }, avviso: (t) => detti.push(t), voce: { di() {} }, suono: muto, riquadro: document.getElementById('garaBox'), record: {}, salva() {}, stelle() {}, mano: () => null }
  const BR = { sopraS: [-0.2, -0.8, 0.5], sopraD: [0.2, -0.8, 0.5], sottoS: [0, -0.2, 0.95], sottoD: [0, -0.2, 0.95] }, giu = { alta: 0.4, v: 1, larga: 0.3, vista: 0.1 }
  const ok = (nome, si, note = '') => { console.info(`${si ? 'ok ' : 'NO '} ${nome}${note ? ' · ' + note : ''}`); if (!si) errori.push(nome) }
  if (X.giochi.yeti) X.giochi.yeti.riposo = 1e9; X.gente.semina = () => false; for (const n of X.gente.lista) { n.vivo = false; n.g.visible = false }; H.incontri.passo = () => {}; H.storia.datori.length = 0; H.salva = () => {}
  let leva = false, tavola = false
  // la misura: dal corpo o dalle levette, con la stessa richiesta (giro −1..1, piega in gradi)
  const cmd = (x = 0, uovo = false, q = {}) => { ora += 1000 / 60; let m
    if (leva) m = { ...misura({ x, y: uovo ? 1 : q.freno ? -0.5 : 0 }, d, { t: ora, usa: !!q.tira }) }
    else { const s = Math.sign(x), g = Math.abs(x) * 16; m = { t: ora, piegaS: uovo ? 100 : q.dritto ? 12 : 48, piegaD: uovo ? 100 : q.dritto ? 12 : 48, gambe: s * g, busto: -s * 4, angolazione: s * (g + 4), spalle: 0, bustoAvanti: 30, caricoD: 0.5 - s * 0.22, giroSpalle: 0, base: 0.85, asseGinocchia: 1, manoS: { ...giu }, manoD: { ...giu }, spostato: 0, visto: 1, polsiSu: false, braccia: BR, fianco: tavola || undefined }
      if (q.saluta) { const o = 0.3 * Math.sin(ora / 1000 * 6.28 * 1.8); m.manoD = { alta: 1.4, v: 1, larga: 0.45 + o, vista: 0.4 + o } }
      if (q.tira) Object.assign(m, lancio()) }
    return m }
  let t0 = null; const lancio = () => { t0 ??= ora; const K = [[0, [0.2, -0.8, 0.5], [0, -0.2, 0.95], 0.4], [260, [0.8, 0.35, -0.3], [0.1, 0.98, -0.2], 1.75], [430, [0.8, 0.35, -0.3], [0.1, 0.98, -0.2], 1.75], [560, [0.4, 0.1, 0.9], [0, 0.05, 1], 1.02], [700, [0.1, -0.6, 0.8], [0, -0.6, 0.8], 0.45], [900, [0.2, -0.8, 0.5], [0, -0.2, 0.95], 0.4]], t = ora - t0; if (t > 1500) { t0 = null; return {} } let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const u = Math.min(1, Math.max(0, (t - K[i][0]) / (K[i + 1][0] - K[i][0]))), mix = (a, b) => a.map((v, k) => v + (b[k] - v) * u); return { braccia: { ...BR, sopraD: mix(K[i][1], K[i + 1][1]), sottoD: mix(K[i][2], K[i + 1][2]) }, manoD: { v: 1, larga: 0.1, alta: K[i][3] + (K[i + 1][3] - K[i][3]) * u } } }
  const passo = (m) => { S.m = S.fluida = m; S.giro.passo(m, dt); incontri(S, dt, A); d.eventi.length = 0 }
  passo(cmd()); const F = X.giochi.sfide; F.caso = caso; const V = Object.values(H.vie).filter((v) => v.lunga > 900 && v.w > 14).sort((a, b) => b.lunga - a.lunga)
  const guida = (l, av = 9) => { const v = F.G?.via ?? F.viaOra ?? vai.via, P = posto(v, Math.min(v.lunga - 1, F.s + av + d.v * 0.5), l), r = Math.atan2(P.x - d.x, d.z - P.z) - d.rotta, e = Math.atan2(Math.sin(r), Math.cos(r)); return Math.max(-1, Math.min(1, e * 2.6)) }
  const vai = (k, s = 60) => { const v = vai.via = V[k % V.length], P = posto(v, s, 0); F.via(); F.attesa = 1e9; F.S = S; X.gare.lascia(); X.gare.tregua = 99; X.giochi.percorsi.lascia(); X.giochi.percorsi.tregua = 99; X.giochi.cubi.posa(); S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); S.giro.riposo = 99; d.v = 9; d.immune = 0; d.caduta = null; X.giochi.pedane.tempo = 0; F.s = s; for (let i = 0; i < 20; i++) passo(cmd()) }
  const invita = (tipo, chi) => { const r = F.prepara({ tipo, chi, subito: true }); for (let i = 0; i < 60 * 16 && F.fase === 'arriva'; i++) passo(cmd(guida(0))); return r && F.fase === 'invita' }
  const accetta = () => { if (leva) { vivo.manda('comando', { che: 'parla', giu: true }); passo(cmd()) } else for (let i = 0; i < 150 && F.fase === 'invita'; i++) passo(cmd(0, false, { saluta: true })); return F.fase === 'corre' }
  // chi sa giocare e chi no
  const bravo = { punto: () => cmd(guida(0), true), salto: () => { if (!d.aria && F.G && F.s > F.G.s0 + 30 && d.v > 9 && !d.caduta) d.salta(leva ? 1 : 0); return cmd(guida(0), true) }, linea: () => { const G = F.G, q = G.orme[Math.floor(F.s + 5 + d.v * 0.35) - (G.orme[0]?.s ?? 0)]; return cmd(q ? guida(q.l, 5) : 0) },
    ultimo: () => cmd(guida(0), F.G.fa !== 'accanto'), neve: () => { const G = F.G, C = F.C; const schiva = F.palle.length ? Math.sign(F.l || 1) * -1 : 0; return cmd(guida(schiva ? F.l + schiva * 5 : C.l * 0.6), false, { tira: leva ? X.giochi.cubi.ho?.t > 0.5 : X.giochi.cubi.ho?.t > 0.4 || t0 }) } }
  const scarso = { punto: () => cmd(guida(6 * Math.sin(F.s / 9)), false, { dritto: true, freno: true }), salto: () => cmd(guida(0)), linea: () => cmd(guida(F.G.via.w * 0.5 - 1)), ultimo: () => cmd(guida(0), false, { dritto: true }), neve: () => cmd(guida(0)) }
  for (tavola of [false, true]) for (leva of [false, true]) for (const [k, tipo] of Object.keys(TIPI).entries()) {
    if ((SOLO && !SOLO.split(',').includes(tipo)) || (COME && COME !== `${tavola ? 'tavola' : 'sci'}-${leva ? 'joystick' : 'corpo'}`)) continue
    d.attrezzo = tavola ? 'tavola' : 'sci'; const nome = `${TIPI[tipo].nome}, ${tavola ? 'tavola' : 'sci'}, ${leva ? 'joystick' : 'corpo'}`, come = {}, chi = 'r-ilse'
    for (const [q, P] of [['vinta', bravo], ['persa', scarso]]) { let r = null, note = ''
      for (let g = 0; g < 3 && r !== q; g++) { H.io.monete = 100; F.M.gente = {}; t0 = null; vai(k + g); if (!invita(tipo, chi)) { note = `invito ${F.fase}`; continue } if (!accetta()) { note = `accetta ${F.fase}`; continue } if (F.G.tipo !== tipo) { note = 'altra sfida'; continue }
        let i = 0, c = ''; F.esito = null; for (; i < 60 * 150 && F.fase === 'corre'; i++) { c = TIPI[tipo].conto(F.G, F).dati.join(' / '); passo(P[tipo]()) } r = F.esito?.esito; note = `${(i / 60).toFixed(0)} s, ${c}, monete ${F.esito?.monete}${g ? `, al tentativo ${g + 1}` : ''}` }
      come[q] = [r === q && (q === 'vinta' ? F.esito.monete > 0 : F.esito.monete < 0) && !X.giochi.cubi.ho, `${q}: ${r} (${note})`] }
    vai(k); const inv = invita(tipo, chi), m0 = F.M.vinte + F.M.perse; for (let i = 0; i < 60 * 12 && F.fase === 'invita'; i++) passo(cmd(guida(0))); const ign = inv && F.fase === 'dopo' && F.M.vinte + F.M.perse === m0; for (let i = 0; i < 60 * 45 && F.fase; i++) { passo(cmd(guida(0))) }
    ok(nome, come.vinta[0] && come.persa[0] && ign && !F.fase, `${come.vinta[1]} · ${come.persa[1]} · ignorata ${ign ? 'sì' : 'NO'}, se ne va ${!F.fase ? 'sì' : 'NO'}`)
  }
  if ((!SOLO && !COME) || SOLO === 'altro') { // il resto, una volta sola
    leva = true; tavola = false; d.attrezzo = 'sci'; F.M.gente = {}; H.io.monete = 100
    vai(0); invita('punto', 'r-ilse'); vivo.manda('comando', { che: 'no', giu: true }); ok('si può dire di no', F.fase === 'dopo')
    vai(0); invita('punto', 'r-ilse'); accetta(); for (let i = 0; i < 9000 && F.fase === 'corre'; i++) passo(bravo.punto()); const g = F.memoria('r-ilse'), liv = g.liv, posta = F.quanto('r-ilse'); ok('chi perde si ricorda, migliora e alza la posta', g.v === 1 && liv === 1 && posta === 15 && F.rivali().find((r) => r.id === 'r-ilse').visto)
    for (let i = 0; i < 60 * 14 && (i < 60 || !F.vicinoC(20)); i++) passo(cmd(guida(0))); vivo.manda('comando', { che: 'parla', giu: true }); ok('la rivincita si chiede subito, con un cenno', F.fase === 'corre', `${F.fase} ${F.C ? Math.round(F.C.s - F.s) : '-'} m`)
    X.gare.attiva = { g: X.gare.lista[0], porte: { lista: [], passo() {} }, t: 0, s: 0, saltate: 0, prese: 0, scarto: null }; const gp = X.gare.passo; X.gare.passo = () => []; const m0 = H.io.monete; passo(cmd()); X.gare.attiva = null; X.gare.passo = gp; ok('in gara la sfida si ferma e non costa niente', !F.fase && H.io.monete === m0)
    vai(0); F.attesa = -1; H.stelle = 1; for (let i = 0; i < 120; i++) passo(cmd(guida(0))); ok('con i carabinieri dietro non arriva nessuno', !F.fase); H.stelle = 0
    vai(0); F.C = null; F.attesa = -1; H.incontri.urto = H.incontri.q = null; let arriva = false; /* qui gli incontri sono spenti: uno scontro di prima resterebbe aperto, nel gioco si chiude da sé in 16 s */ for (let i = 0; i < 60 * 40 && !arriva; i++) { passo(cmd(guida(0))); arriva = !!F.fase; if (F.aspetta) { await Promise.race([H.scena?.compagnia?.di(F.aspetta).fatto, new Promise((r) => setTimeout(r, 40000))]) } } ok('gli inviti arrivano da soli', arriva, F.C?.chi.nome)
    // tu sfidi chi ti scia accanto
    vai(1); const n = X.gente.lista.find((q) => q.ruolo === 'scia'), P = posto(vai.via, F.s + 8, 2); Object.assign(n, { vivo: true, stato: 'scia', x: P.x, z: P.z, v: 8, giu: 0, bimbo: false, azione: null, q: X.gente.percorsi.find((q) => q.lunga > 500), s: 100 }); const gp2 = X.gente.passo; X.gente.passo = () => null; for (let i = 0; i < 30; i++) { passo(cmd(guida(0))); n.x += Math.sin(d.rotta) * d.v * dt; n.z -= Math.cos(d.rotta) * d.v * dt } const vedi = F.ascolta; vivo.manda('comando', { che: 'parla', giu: true }); const ch = F.fase; for (let i = 0; i < 60 * 25 && F.fase === 'chiama'; i++) { if (F.chi) await Promise.race([H.scena?.compagnia?.di(F.chi).fatto, new Promise((r) => setTimeout(r, 40000))]); n.x += Math.sin(d.rotta) * d.v * dt; n.z -= Math.cos(d.rotta) * d.v * dt; passo(cmd(guida(0))); if (i % 30 === 0) await new Promise((r) => setTimeout(r, 100)) } ok('puoi sfidare tu chi ti scia vicino', vedi && ch === 'chiama' && F.fase === 'corre', `${ch} → ${F.fase} ${F.C?.chi.nome ?? ''}`)
    F.via(); Object.assign(n, { bimbo: true, x: d.x + 3, z: d.z, vivo: true }); ok('i bambini mai', !F.cerca(16)); X.gente.passo = gp2
    F.M.gente = Object.fromEntries(['r-ilse', 'r-tobia', 'r-herta', 'r-bruno', 'r-mirta'].map((k) => [k, { v: 1, p: 0, liv: 1 }])); F.ultimi = []; let b = false; for (let i = 0; i < 40; i++) b ||= F.scegli()[0].id === 'r-zeno'; ok('battuti tutti, arriva il sesto', b)
  }
  if ((!SOLO && !COME) || SOLO === 'yeti') { // lo yeti: chi tira dritto viene preso, chi schiva lo semina, chi passa lontano lo lascia dormire
    const M = X.giochi.M, Y = X.giochi.yeti; F.via(); F.attesa = 1e9; X.gare.lascia(); X.gare.tregua = 9999; S.d.cade = true; if (!Y.C) Y.crea()
    const versoLa = (a) => { const r = a - d.rotta; return Math.max(-1, Math.min(1, Math.atan2(Math.sin(r), Math.cos(r)) * 2.6)) }
    const viaDi = (q) => { let m = 1e9, k = 1; for (let i = 1; i < q.via.length; i++) { const l = Math.hypot(d.x - q.via[i][0], d.z - q.via[i][1]); if (l < m) { m = l; k = i } } const p = q.via[k + 2]; if (p) return Math.atan2(p[0] - d.x, d.z - p[1]); return Math.atan2(M.altezza(d.x - 3, d.z) - M.altezza(d.x + 3, d.z), M.altezza(d.x, d.z + 3) - M.altezza(d.x, d.z - 3)) }
    ok('le tane dello yeti ci sono', Y.tane.length >= 3, `${Y.tane.length}`)
    for (const [tav, lev, schiva, n] of [[false, false, true, 1], [true, true, true, 2], [false, true, true, 4], [true, false, true, 0], [false, false, false, 1], [true, true, false, 3]]) { const q = Y.tane[n % Y.tane.length], vuole = schiva ? 'ruzzola' : 'vince'; let i = 0, g = 0
      tavola = tav; leva = lev; d.attrezzo = tav ? 'tavola' : 'sci'
      for (; g < 3; g++) { Y.tana = q; Y.riposo = 0; Y.liv = 0; delete X.giochi.record.yeti; Y.acasa(); S.giro.vai(q.ex + q.tx * 6, q.ez + q.tz * 6, Math.atan2(q.tx, -q.tz)); d.v = 8; d.caduta = null; d.immune = 0; let r0 = d.rotta
        for (i = 0; i < 60 * 80 && !['vince', 'ruzzola', 'via'].includes(Y.stato); i++) { let a = null; if (Y.stato === 'dorme') a = Math.atan2(q.x - d.x, d.z - q.z); else if (schiva) { if (Y.stato === 'corre') r0 = viaDi(q); a = r0; if (Y.stato === 'manata') a -= Y.lato * 0.85; else if (Y.a && (Y.stato === 'balzo' || (Y.stato === 'lancia' && Y.via))) a += (Y.a[0] - d.x) * Math.cos(d.rotta) + (Y.a[1] - d.z) * Math.sin(d.rotta) > 0 ? -0.85 : 0.85 }
          passo(cmd(a === null ? 0 : versoLa(a))) } if (Y.stato === vuole) break }
      ok(`yeti, ${tav ? 'tavola' : 'sci'}, ${lev ? 'joystick' : 'corpo'}, ${schiva ? 'schivando si semina' : 'tirando dritto ti prende'}`, Y.stato === vuole, `${(i / 60).toFixed(0)} s, schivate ${Y.schivate}, colpi ${Y.colpi}, tentativo ${Math.min(3, g + 1)}`); for (let k = 0; k < 60 * 30 && Y.stato !== 'dorme'; k++) passo(cmd(0)) }
    const q = Y.tane[0]; Y.tana = q; Y.riposo = 0; Y.acasa(); S.giro.vai(q.x + 32, q.z, 0); d.v = 6; for (let k = 0; k < 30; k++) passo(cmd(0)); ok('chi passa lontano lo lascia dormire', Y.stato === 'dorme')
  }
  if ((!SOLO && !COME) || SOLO === 'sorprese') { // un pilota va a prendere ogni sorpresa di stranezze.js, alla sua ora e col suo tempo
    const W = X.giochi.stranezze, M = X.giochi.M, C = M.cielo, Y = X.giochi.yeti; F.via(); F.attesa=1e9; X.gare.lascia(); X.gare.tregua=9999; Y.riposo=1e9; S.d.cade=true; C.auto=false; X.giochi.percorsi.tregua=9999
    const ver=(x,z)=>{ const r=Math.atan2(x-d.x,d.z-z)-d.rotta; return Math.max(-1,Math.min(1,Math.atan2(Math.sin(r),Math.cos(r))*2.6)) }
    const ORA={lanterne:17.6,disco:21,cometa:21}, TEMPO={mammut:'nevicata'}
    ok('le sorprese hanno tutte un posto', W.lista.length === 11 && W.P.length === 4 && !!W.T, `${W.lista.length}, ${W.P.length} pietre`)
    for (const [id, tav, lev] of [['telefono',0,0],['marmotta',1,1],['capovolto',0,1],['xilofono',1,0],['lanterne',0,0],['porta',1,1],['disco',0,1],['mammut',1,0],['tazza',0,0],['gigante',1,1],['cometa',0,1],['pupazzo',1,0]]){ tavola=!!tav; leva=!!lev; d.attrezzo=tav?'tavola':'sci'; C.meteo(TEMPO[id]??'sereno'); C.ora(ORA[id]??13); delete A.record['uovo:'+(id==='tazza'?'cioccolata':id)]; if(id==='tazza') delete A.record.tazza; if(id==='gigante') delete A.record.pietre
     const e0=(id==='gigante'?W.P.map(p=>p.q).concat(W.posti.gigante):id==='tazza'?[W.T,Y.tane[1]]:[W.posti[id]??null]); let fatto=false, T=0, nota=''
     for(const q0 of e0){ const q=q0&&{nx:-q0.tz,nz:q0.tx,lungo:4,...q0}; const o=W.lista.find(o=>o.id===id); const pie=id==='gigante'&&q0!==W.posti.gigante, yet=id==='tazza'&&q0!==W.T
      if(q){ if(yet){ Y.tana=q0; Y.riposo=0; Y.acasa(); S.giro.vai(q.ex,q.ez,Math.atan2(q.tx,-q.tz)) } else { const p=W.lungo(q,-16,0); S.giro.vai(p.x,p.z,Math.atan2(q.tx,-q.tz)) } } else { vai(0,40) } d.v=6; d.caduta=null; let k=0, ks=0; if(o){ if(id==='pupazzo'){ o.n=0; o.st=0; o.attesa=0.3 } if(id==='xilofono') o.i=0 }
      const fine=()=>pie?(A.record.pietre>>W.P.findIndex(p=>p.q===q0)&1):id==='tazza'?(yet?A.record['uovo:cioccolata']:A.record.tazza):A.record['uovo:'+id]
      for(let i=0;i<60*(id==='pupazzo'?170:id==='cometa'?60:32)&&!fine();i++){ T+=1/60; let g=0, P=null; if(o?.attesa>0&&!q) o.attesa=Math.min(o.attesa,0.3)
        if(pie||id==='tazza'&&!yet) P={x:q.x,z:q.z}; else if(yet) P={x:Y.x,z:Y.z}; else if(id==='telefono') P=W.lungo(q,0,1.6); else if(id==='marmotta') P=o.T?.[Math.min(4,o.i)]; else if(id==='capovolto') P=o.p; else if(id==='xilofono') P=o.T?.[Math.min(7,o.i)]; else if(id==='lanterne') P=o.T?.find(t=>t.v<0)?.p; else if(id==='porta') P=W.lungo(q,(d.x-q.x)*q.tx+(d.z-q.z)*q.tz>3?14:5,0); else if(id==='disco') P=o.m&&o.f.position; else if(id==='mammut') P=o.L?.reduce((a,b)=>Math.hypot(a.x-d.x,a.z-d.z)<Math.hypot(b.x-d.x,b.z-d.z)?a:b); else if(id==='gigante') P=W.lungo(q,2,-5); else if(id==='cometa') P=o.t>=0?o:null; else if(id==='pupazzo') P=o.st===1&&(o.n===4||Math.hypot(d.x-o.x,d.z-o.z)>30)?o:null
        if(!q){ k=(k+1); const v=vai.via; ks=ks||40; for(let n=0;n<40;n++){ const a=posto(v,ks,0),b=posto(v,ks+2,0); if(Math.hypot(b.x-d.x,b.z-d.z)<Math.hypot(a.x-d.x,a.z-d.z)) ks+=2; else break } if(ks>v.lunga-160||W.margine(d.x,d.z)<-30){ vai(0,40); d.v=8; ks=40 } } g=P?ver(P.x??P.position.x,P.z??P.position.z):q?0:(()=>{ const p=posto(vai.via,Math.min(vai.via.lunga-1,ks+12+d.v*.5),0); return ver(p.x,p.z) })(); d.caduta&&(d.caduta.t>1.5)&&0; if(P&&q&&Math.hypot(P.x-d.x,P.z-d.z)>60){ const a=W.lungo(q,-16,0); S.giro.vai(a.x,a.z,Math.atan2(q.tx,-q.tz)); d.v=6; nota+='riporta ' } if(d.v<1.5&&!d.caduta) d.v+=0.06
        passo(cmd(g)) } fatto=!!fine(); if(!fatto) { nota+=(pie?'pietra':'')+JSON.stringify({i:o?.i,n:o?.n,D:W.k.D|0,v:d.v.toFixed(1),cad:!!d.caduta,g:o?.g?.visible}); } }
     for(let i=0;i<30;i++) passo(cmd(0)); ok(`sorpresa: ${id}, ${tav ? 'tavola' : 'sci'}, ${lev ? 'joystick' : 'corpo'}`, fatto, `${T.toFixed(0)} s ${nota}`) }
    C.auto = true
  }
  if ((!SOLO && !COME) || SOLO === 'segreti') { // il registro: vuoto, a metà, pieno, col premio dato una volta sola
    const { segreti, guardati, completati } = await import('/src/segreti.js'), vuoto = segreti({}), tutte = vuoto.gruppi.flatMap((g) => g.voci)
    ok('registro vuoto: niente nomi, ma un indizio e una figura per tutti', vuoto.trovati === 0 && tutte.every((v) => !v.nome && !v.meglio && v.indizio && v.figura && v.colore), `${vuoto.tutti} segreti`)
    ok('ogni segreto ha un nome suo', new Set(tutte.map((v) => v.id)).size === vuoto.tutti)
    const io = { record: { 'segreto:lume': 41.2, 'uovo:porta': 1, yeti: 2 }, sfide: { gente: { 'r-ilse': { v: 2, p: 1 }, 'r-tobia': { v: 0, p: 1 } } } }, q = segreti(io), v = (id) => segreti(io).gruppi.flatMap((g) => g.voci).find((x) => x.id === id)
    ok('registro a metà', q.trovati === 4 && q.nuovi === 4 && v('lume').meglio === '41,2 s' && v('r-ilse').nome === 'Ilse' && !v('r-tobia').trovato)
    guardati(io); io.record['uovo:disco'] = 1; ok('il segno «nuovo» va via dopo aver guardato', segreti(io).nuovi === 1 && v('disco').nuovo && !v('porta').nuovo)
    for (const x of tutte) io.record[`segreto:${x.id}`] = io.record[`uovo:${x.id}`] = 1; const a = completati(io).map((g) => g.id), b = completati(JSON.parse(JSON.stringify(io))).length
    ok('i gruppi pieni premiano una volta sola', a.join() === 'vie,percorsi,sorprese' && b === 0, a.join())
    ok('il gioco lo espone', X.giochi.segreti().tutti === vuoto.tutti)
  }
  return { errori }
}, [process.env.SOLO ?? '', process.env.COME ?? ''])
console.log(esito.errori.length || rotti ? `DA SISTEMARE: ${esito.errori.join('; ')}` : 'TUTTO BENE'); await b.close(); process.exit(esito.errori.length || rotti ? 1 : 0)
