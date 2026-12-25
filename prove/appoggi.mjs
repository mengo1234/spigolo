// Tutto quello che è posato nel mondo aperto tocca terra? Si spezzano le maglie in pezzi uniti, si legano fra loro quelli che si toccano,
// e ogni oggetto così ricomposto deve arrivare alla neve disegnata (terreno o cumulo) in almeno un punto.
//   sospeso: il punto più basso sta più di 10 cm sopra la neve · sepolto: tutto l'oggetto è sotto la neve · alberi e massi si guardano al piede
//   node prove/appoggi.mjs        PORTA=5410 · PARTE=0/3 fa solo un terzo dei posti · QUANTI=60 righe
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: [`--use-angle=${process.env.ANGOLO ?? 'd3d11'}`] })
const p = await b.newPage(); await p.setViewport({ width: 320, height: 240 }); p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 200000 })
await p.evaluate(() => { const s = window.__s.scena; s.bloccaQualita = true; s.disegna = () => {}; document.getElementById('giretto').click() })
await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 300000 })
const [quale, su3] = (process.env.PARTE ?? '0/1').split('/').map(Number)
const r = await p.evaluate(async ([quale, su3]) => {
  const sc = window.__s.scena, M = sc.ap; window.__s.S.fase = 'foto'; sc.passo = () => {}; sc.tu.gruppo.visible = false; const c = sc.c, posti = [...M.impianti.flatMap((i) => [i.valle, i.monte]), ...M.M.rifugi.map((r) => r.p), ...M.M.piste.map((q) => q.p[0]), ...M.M.piste.map((q) => q.p[Math.floor(q.p.length / 2)])], fatti = []
  for (const q of posti) if (!fatti.some((f) => Math.hypot(f[0] - q[0], f[1] - q[1]) < 90)) fatti.push(q)
  const B = M.boschi, piante = new Set([...B.modelli, ...B.leggeri, ...B.sotto, ...(M.paesaggio.gruppi ?? [])]), nostri = new Set([M.gruppoNeve, M.volta, B.cascata?.o, ...(M.paesaggio.pezzi ?? []), ...piante]), mal = new Map(), neve = new Map(), segnati = new Set(), forme = new Map(), gia = new Set(); let guardati = 0, piedi = 0; const T0 = performance.now(), tempi = { mondo: 0, pezzi: 0 }
  const C1 = 0.5, chiave = (x, z) => Math.round(x / C1) * 65536 + Math.round(z / C1)
  const segna = (o) => { const P = o.geometry.attributes.position, e = o.matrixWorld.elements, I = o.geometry.index, q = (k) => { const x = P.getX(k), y = P.getY(k), z = P.getZ(k); return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]] }
    for (let t = 0; t < I.count; t += 3) { const A = q(I.getX(t)), D = q(I.getX(t + 1)), E = q(I.getX(t + 2)); for (const [u, v] of [[0, 0], [1, 0], [0, 1], [0.5, 0], [0, 0.5], [0.5, 0.5], [0.33, 0.33]]) { const w = 1 - u - v, X = A[0] * w + D[0] * u + E[0] * v, Y = A[1] * w + D[1] * u + E[1] * v, k = chiave(X, A[2] * w + D[2] * u + E[2] * v); if (!(neve.get(k) > Y)) neve.set(k, Y) } } }
  const nome = (o) => { const l = []; for (let q = o; q && q !== M.scena; q = q.parent) l.unshift((q.name || q.userData.nome || q.type) + (q.isMesh ? '(' + (q.material.name || q.material.type.replace('Mesh', '').replace('Material', '')) + ' ' + q.geometry.attributes.position.count + (q.isInstancedMesh ? ' ×' + q.count : '') + ')' : '')); return l.join('/') }
  // i pezzi uniti di una maglia: di ognuno qualche vertice e la scatola
  const pezzi = (g) => {
    let f = forme.get(g); if (f) return f; const P = g.attributes.position, n = P.count, su = new Int32Array(n), I = g.index, fin = new Map(); for (let k = 0; k < n; k++) su[k] = k
    const capo = (k) => { while (su[k] !== k) k = su[k] = su[su[k]]; return k }
    for (let k = 0; k < n; k++) { const q = Math.round(P.getX(k) * 500) + ',' + Math.round(P.getY(k) * 500) + ',' + Math.round(P.getZ(k) * 500), a = fin.get(q); if (a === undefined) fin.set(q, k); else su[capo(k)] = capo(a) }
    const m = I ? I.count : n, i = (k) => (I ? I.getX(k) : k); for (let k = 0; k + 2 < m; k += 3) { const a = capo(i(k)); su[capo(i(k + 1))] = a; su[capo(i(k + 2))] = a }
    const per = new Map(); for (let k = 0; k < m; k++) { const v = i(k), a = capo(v); if (!per.has(a)) per.set(a, new Set()); per.get(a).add(v) }
    f = [...per.values()].map((s) => { const v = [...s], passo = Math.max(1, Math.floor(v.length / 60)), alti = v.map((k) => [P.getX(k), P.getY(k), P.getZ(k)]).sort((a, b) => a[1] - b[1]); return [...alti.slice(0, 24), ...alti.filter((_, k) => k % passo === 0), ...[0, 2].flatMap((a) => [alti.reduce((m, q) => (q[a] < m[a] ? q : m)), alti.reduce((m, q) => (q[a] > m[a] ? q : m))]), alti.at(-1)] }); forme.set(g, f); return f
  }
  for (const [n, [x, z]] of fatti.entries()) {
    if (n % su3 !== quale) continue
    const t0 = performance.now()
    c.position.set(x, M.altezza(x, z) + 3, z); c.updateMatrixWorld(); M.prepara(x, z); await M.pronto; for (let k = 0; k < 4; k++) M.aggiorna(c, { x, y: M.altezza(x, z), z }, 40 + k * 0.02)
    const l = []; M.scena.updateMatrixWorld(); M.scena.traverseVisible((o) => { if (o.isMesh) l.push(o) }); for (const o of l) if (o.material === M.matAttorno && !segnati.has(o)) { segnati.add(o); segna(o) }
    tempi.mondo += performance.now() - t0; const t1 = performance.now()
    const T = [], lunghi = new Set(), voce = (X, Y, Z) => Math.floor(X * 2) + ',' + Math.floor(Y * 2) + ',' + Math.floor(Z * 2)
    // strade, cigli, muri lunghi, funi: troppo grandi per una scatola. Fanno da terra e da appiglio, triangolo per triangolo
    const lungo = (o, e) => { const P = o.geometry.attributes.position, I = o.geometry.index, m = I ? I.count : P.count, q = (k) => { k = I ? I.getX(k) : k; const a = P.getX(k), b2 = P.getY(k), d = P.getZ(k); return [e[0] * a + e[4] * b2 + e[8] * d + e[12], e[1] * a + e[5] * b2 + e[9] * d + e[13], e[2] * a + e[6] * b2 + e[10] * d + e[14]] }
      for (let t = 0; t + 2 < m; t += 3) { const A = q(t), D = q(t + 1), E = q(t + 2); if (Math.hypot(A[0] - x, A[2] - z) > 130) continue; const n = Math.min(40, Math.ceil(Math.max(Math.hypot(A[0] - D[0], A[1] - D[1], A[2] - D[2]), Math.hypot(A[0] - E[0], A[1] - E[1], A[2] - E[2])) * 2.5)); for (let a = 0; a <= n; a++) for (let b2 = 0; b2 <= n - a; b2++) { const u = a / (n || 1), v = b2 / (n || 1), w = 1 - u - v; lunghi.add(voce(A[0] * w + D[0] * u + E[0] * v, A[1] * w + D[1] * u + E[1] * v, A[2] * w + D[2] * u + E[2] * v)) } } }
    for (const o of l) {
      if (o.material === M.matAttorno || o.isSkinnedMesh || o.isSprite || o.material?.isShaderMaterial || o.material?.isMeshBasicMaterial) continue
      let q = o, via = false; while (q) { if (nostri.has(q) || q.userData.senzaPiede || q.userData.inAria) via = true; q = q.parent } if (via) continue
      const P = o.geometry.attributes.position; if (!P || P.count > 90000) continue
      const stampi = o.isInstancedMesh ? o.count : 1, W = o.matrixWorld, I = W.clone()
      if (!o.isInstancedMesh) { o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); const q2 = o.geometry.boundingSphere.clone().applyMatrix4(W); if (Math.hypot(q2.center.x - x, q2.center.z - z) - q2.radius > 125) continue } // lontano: non c'è niente da spezzare
      for (let i = 0; i < stampi; i++) {
        if (o.isInstancedMesh) { o.getMatrixAt(i, I); I.premultiply(W); if (Math.hypot(I.elements[12] - x, I.elements[14] - z) > 110) continue }
        const e = I.elements; if (!o.isInstancedMesh) { o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); const b2 = o.geometry.boundingBox; if (Math.max(b2.max.x - b2.min.x, b2.max.z - b2.min.z) > 24) lungo(o, e) }
        for (const v of pezzi(o.geometry)) {
          const S = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; let giu = 1e9, su = -1e9, dove = null
          for (const [a, b2, d] of v) { const X = e[0] * a + e[4] * b2 + e[8] * d + e[12], Y = e[1] * a + e[5] * b2 + e[9] * d + e[13], Z = e[2] * a + e[6] * b2 + e[10] * d + e[14]; if (X < S[0]) S[0] = X; if (Y < S[1]) S[1] = Y; if (Z < S[2]) S[2] = Z; if (X > S[3]) S[3] = X; if (Y > S[4]) S[4] = Y; if (Z > S[5]) S[5] = Z
            const h = Y - Math.max(M.altezza(X, Z), neve.get(chiave(X, Z)) ?? -1e9); if (h < giu) { giu = h; dove = [X, Z] } if (h > su) su = h }
          if (Math.hypot(S[0] - x, S[2] - z) < 120) T.push({ S, giu, su, dove, o })
        }
      }
    }
    // chi si tocca (a meno di 12 cm) è un oggetto solo
    const R = T.map((_, k) => k), capo = (k) => { while (R[k] !== k) k = R[k] = R[R[k]]; return k }, G = new Map(), L = 3, e = 0.12
    T.forEach((t, k) => { const [x0, y0, z0, x1, y1, z1] = t.S; if (x1 - x0 > 60 || z1 - z0 > 60) { t.via = true; return } const p6 = [[x0, y0, z0], [x1, y0, z0], [x0, y0, z1], [x1, y0, z1], [(x0 + x1) / 2, y0, (z0 + z1) / 2], [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [(x0 + x1) / 2, y1, (z0 + z1) / 2]]; t.preso = p6.some(([a, b2, d]) => lunghi.has(voce(a, b2, d)) || lunghi.has(voce(a, b2 - 0.2, d)) || lunghi.has(voce(a, b2 + 0.2, d))); for (let a = Math.floor((x0 - e) / L); a <= Math.floor((x1 + e) / L); a++) for (let b2 = Math.floor((z0 - e) / L); b2 <= Math.floor((z1 + e) / L); b2++) { const q = a * 65536 + b2, m = G.get(q) ?? G.set(q, []).get(q); for (const j of m) { const s = T[j].S; if (s[0] - e < x1 && s[3] + e > x0 && s[1] - e < y1 && s[4] + e > y0 && s[2] - e < z1 && s[5] + e > z0) R[capo(k)] = capo(j) } m.push(k) } })
    // finestre, porte e insegne stanno dentro una parete più grande di loro: le regge quella
    const pareti = T.filter((t) => t.S[4] - t.S[1] > 2 && Math.max(t.S[3] - t.S[0], t.S[5] - t.S[2]) > 3)
    for (const t of T) if (!t.preso) { const s = t.S, cx = (s[0] + s[3]) / 2, cy = (s[1] + s[4]) / 2, cz = (s[2] + s[5]) / 2; t.preso = pareti.some((q) => q !== t && q.S[4] - q.S[1] > s[4] - s[1] && cx > q.S[0] - 0.4 && cx < q.S[3] + 0.4 && cy > q.S[1] - 0.2 && cy < q.S[4] + 0.2 && cz > q.S[2] - 0.4 && cz < q.S[5] + 0.4) }
    const U = new Map(); T.forEach((t, k) => { const a = capo(k), u = U.get(a) ?? U.set(a, { giu: 1e9, su: -1e9, n: 0, p: t }).get(a); u.n++; u.preso ||= t.preso || t.via; if (t.giu < u.giu) { u.giu = t.giu; u.p = t } u.su = Math.max(u.su, t.su) })
    for (const u of U.values()) { const [X, Z] = u.p.dove ?? [0, 0], k = Math.round(X * 2) + ',' + Math.round(Z * 2) + ',' + Math.round(u.su * 2); if (gia.has(k)) continue; gia.add(k); guardati++
      if (u.preso) continue; const male = u.giu > 0.10 && u.giu < 2.5 ? 'sospeso' : u.su < -0.02 ? 'sepolto' : null; if (!male) continue
      const N = male + ' ' + nome(u.p.o) + ' #' + u.p.o.geometry.id, g = mal.get(N) ?? { quanti: 0, peggio: 0 }; g.quanti++; const quanto = male === 'sospeso' ? u.giu : -u.su; if (quanto >= g.peggio) { g.peggio = quanto; g.dove = [Math.round(X), Math.round(Z)]; g.alto = +(u.su - u.giu).toFixed(2); g.pezzi = u.n } mal.set(N, g) }
    tempi.pezzi += performance.now() - t1
    // alberi, cespugli e massi: il piede
    for (const f of [...B.foreste.values()]) if (!gia.has(f)) { gia.add(f); for (let k = 0; k < f.length; k += 5) { piedi++; const h = f[k + 1] + 0.25 - M.altezza(f[k], f[k + 2]); if (Math.abs(h) > 0.2) { const N = (h > 0 ? 'sospeso' : 'sepolto') + ' albero', g = mal.get(N) ?? { quanti: 0, peggio: 0, pezzi: 1 }; g.quanti++; if (Math.abs(h) > g.peggio) { g.peggio = Math.abs(h); g.dove = [f[k], f[k + 2]].map(Math.round); g.alto = f[k + 3] } mal.set(N, g) } } }
  }
  return { tempi, posti: fatti.length, guardati, piedi, mal: [...mal].sort((a, b2) => b2[1].quanti - a[1].quanti) }
}, [quale, su3])
console.log(`${r.guardati} oggetti e ${r.piedi} alberi guardati, ${r.mal.reduce((s, [, g]) => s + g.quanti, 0)} fuori posto · mondo ${Math.round(r.tempi.mondo / 1000)} s, pezzi ${Math.round(r.tempi.pezzi / 1000)} s`)
for (const [n, g] of r.mal.slice(0, +(process.env.QUANTI ?? 60))) console.log(`  ${n}: ${g.quanti} volte, al massimo ${g.peggio.toFixed(2)} m (alto ${g.alto}, ${g.pezzi} pezzi) a ${g.dove}`)
await b.close(); process.exit(r.mal.length ? 1 : 0)
