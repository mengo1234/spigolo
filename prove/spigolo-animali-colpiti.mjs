// Animali colpiti, da soli sulla neve: cervo, lepre e gracchio, tre armi, sparo da 1, 4 e 15 metri. Niente gioco intero.
//   PORTA=5410 USCITE=cartella node prove/spigolo-animali-colpiti.mjs prima|dopo      Facoltativi: CASI=cervo,lepre  CHROME=…  ANGOLO=metal
// Il colpo passa dalla mira e da travolto() veri. -schizzo: 70 ms dopo; -ferita: da vicino, quando è a terra (o dopo tre secondi se scappa); -spento: sangue tolto dal menu.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const fase = process.argv[2] === 'prima' ? 'prima' : 'dopo', dove = process.env.USCITE ?? 'prove/uscite/animali-colpiti', casi = (process.env.CASI ?? 'cervo,lepre,gracchio').split(','); mkdirSync(dove, { recursive: true })
let male = 0; const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(), errori = []; p.on('pageerror', (e) => errori.push(e.stack.slice(0, 500))); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE|ERROR:|carne/i.test(m.text())) errori.push(m.text().slice(0, 900)) })
  await p.evaluateOnNewDocument(() => { let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; window.semina = (k) => { s = k } })
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/marche.html?atlante`); await p.waitForFunction('window.pronto', { timeout: 60000 })
  await p.evaluate(async () => {
    const T = window.THREE, base = document.createElement('base'); base.href = location.origin + '/'; document.head.prepend(base); const imp = (f) => import('/src/' + f + '.js'); (await imp('qualita')).metti('ultra')
    const { luceStudio, SOLE } = await import('/prove/luce-studio.js'), { Animali } = await imp('animali'), { Disegno, scaricaAnimale } = await imp('animali-disegno'), { SPECIE } = await imp('animali-specie'), { Tracce, Ombre } = await imp('animali-tracce'), { Spruzzi } = await imp('spruzzi'), { Sangue } = await imp('sangue'), { Azione } = await imp('azione'), { ARMI } = await imp('armi'), { vivo } = await imp('vivo'), carne = await imp('carne')
    const W = 430, H = 340, r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true
    const scena = new T.Scene(), { sole } = luceStudio({ scena, r }); scena.background = new T.Color(0x9db6d0); Object.assign(sole.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 40 }); sole.shadow.camera.updateProjectionMatrix(); sole.shadow.normalBias = 0.004
    const piano = new T.Mesh(new T.PlaneGeometry(300, 300), new T.MeshStandardMaterial({ color: 0xe6eef8, roughness: 0.85 })); piano.rotation.x = -Math.PI / 2; piano.receiveShadow = true; scena.add(piano)
    const altezza = () => 0, mondo = { scena, altezza, grezza: altezza, coperto: () => 0, M: { h0: 1800 }, sole, piste: { vicina: () => ({ margine: 0 }) }, urto: () => null }, A = Object.create(Animali.prototype); let F = null; try { F = (await import('/src/' + 'animali-ferite.js')).FeriteAnimali } catch {}
    Object.assign(A, { mondo, vivi: [], uccelli: [], branchi: [], feste: [], gruppi: [{ s: '-', x: 1e9, z: 1e9, n: 0, lista: [], acceso: false }], t: 0, sangue: true, notte: 0, attivo: true, quieto: true, fondoOra: 0, suolo: altezza, affonda: () => 0, me: { x: 0, y: 0, z: 9, v: 0, rotta: 0 }, lontanoDaPista: 0, tregua: 1e9, luceNeve: { value: 1 }, sole0: 4.5, disegno: new Disegno(scena), tracce: new Tracce(scena, SOLE, altezza), ombre: new Ombre(scena, altezza), sp: new Spruzzi(scena, SOLE, 320), voci: { muto: true, passo() {}, verso() {} }, boccone: new T.Object3D(), libero: () => true, occupa: () => false }); if (F) A.ferite = new F(scena)
    { const metti = A.tracce.metti; A.tracce.metti = function (q, ...a) { return q > 4 ? metti.call(this, q, ...a) : -1 } } // solo il sangue: le orme qui non servono
    mondo.animali = A; vivo.su('colpito', (e) => { if (e.chi === 'animale') A.colpito(e) }); for (const n of ['cervo', 'lepre', 'gracchio']) A.disegno.aggiungi(await scaricaAnimale(n, '/animali/'), SPECIE[n]); for (const n of ['torace', 'ventre']) { const g = carne.forma(n); await g.userData.pronta }
    const cam = new T.PerspectiveCamera(30, W / H, 0.03, 200), tempi = []
    window.fai = async (nome) => {
      const armi = ['biathlon', 'caccia', 'doppietta'], dist = [1, 4, 15], fogli = ['schizzo', 'ferita', 'spento'].map(() => { const c = document.createElement('canvas'); c.width = W * 3; c.height = H * 3; return c }), note = []
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        semina(1000 + i * 31 + j * 7); const sangue = new Sangue(scena, altezza); sangue.sole = sole; sangue.accendi(true); A.sangue = true; A.tracce.pulisci(); A.vivi.length = A.uccelli.length = 0
        const S = SPECIE[nome], uccello = nome === 'gracchio', g = { s: nome, x: 0, z: 0, n: 1, lista: [], seme: 5, vola: 0, casa: false, x0: 0, z0: 0 }, q = A.nuovo(nome, 0, 0, Math.random, g); q.rotta = 0; q.g = null; if (uccello) { q.g = g; q.y = 1.2; Object.assign(q.C, { aperte: 1, volo: true, zampe: 0 }); q.C.posa(0, 0, 0, 1.2) } else q.C.posa(0, 0, 0); (uccello ? A.uccelli : A.vivi).push(q); q.stato = uccello ? q.stato : 'allerta'; q.t = 0; q.dura = 99; const vola = A.vola; if (uccello) A.vola = function (b, dt) { if (b.vivo) { b.D = 3; b.C.posa(0, 0, 0, 1.2); return } b.D = 3; return vola.call(this, b, dt) }
        const passo = (dt) => { sangue.passo(dt); const t0 = performance.now(); A.muovi(dt); tempi.push(performance.now() - t0) }, h = uccello ? 0.35 : q.C.O.anca; for (let k = 0; k < 20; k++) passo(1 / 60)
        const P = q.C.P, meta = uccello ? [P[0], P[1], P[2]] : [0, (P[1] + P[7]) / 2 - 0.12 * h, P[2] + (P[8] - P[2]) * (j === 1 ? 0.25 : 0.62)], da = [meta[0] + dist[j], meta[1] + 0.12, meta[2] - 0.05 * dist[j]], v = meta.map((x, k) => x - da[k]), l = Math.hypot(...v), dir = { x: v[0] / l, y: v[1] / l, z: v[2] / l }, m = A.mira(da[0], da[1], da[2], dir.x, dir.y, dir.z)
        const a = ARMI[armi[i]], az = Object.create(Azione.prototype); Object.assign(az, { M: mondo, sangue, S: { d: { x: da[0], y: 0, z: da[2] } }, suoni: { colpito() {} } }); const forza = a.forza * (a.pallini > 1 ? [1, 1, 0.75][j] : 1); if (!m) { note.push(`${armi[i]} ${dist[j]}: mancato`); continue }
        az.travolto(az.S, 'animale', q, { x: m.x, y: m.y, z: m.z, vx: dir.x * 2.2 * forza, vy: 0.6 * forza, vz: dir.z * 2.2 * forza, come: 'sparo', rosa: a.pallini > 1, forza, parte: 'busto', quota: 0.6, dir, dist: dist[j] })
        const scatta = (f, vicino) => {
          let c = vicino ? null : new T.Vector3(q.x, uccello ? 1.2 : h * 0.75, q.z); if (vicino) { c = new T.Vector3(P[6], P[7], P[8]).lerp(new T.Vector3(P[0], P[1], P[2]), 0.4); if (q.ferite?.n) c.copy(A.ferite.p) } const d = vicino ? (uccello ? 0.9 : 0.35 + h * 1.1) : uccello ? 2.6 : 1.4 + h * 3.2
          const verso = vicino && q.ferite?.apre ? q.ferite.apre.d.clone().setY(Math.max(0.45, q.ferite.apre.d.y)).normalize() : new T.Vector3(vicino ? 0.8 : 0.35, vicino ? 0.75 : 0.28, vicino ? 0.45 : 1).normalize(); cam.position.copy(c).addScaledVector(verso, d); cam.position.y = Math.max(0.08, cam.position.y); cam.lookAt(c); cam.updateMatrixWorld(); sole.position.set(c.x + 5, c.y + 7, c.z + 5); sole.target.position.copy(c); sole.target.updateMatrixWorld()
          for (let k = 0; k < 2; k++) A.disegna(cam, A.t, null); A.mosso = true; r.render(scena, cam); const x = fogli[f].getContext('2d'); x.drawImage(r.domElement, j * W, i * H); x.fillStyle = '#132c40c0'; x.fillRect(j * W, i * H, 170, 24); x.fillStyle = '#fff'; x.font = '600 15px sans-serif'; x.fillText(`${armi[i]} da ${dist[j]} m`, j * W + 8, i * H + 17)
        }
        A.mosso = true; for (let k = 0; k < 4; k++) passo(1 / 60); scatta(0, false); for (let k = 0; k < (q.vivo ? 190 : 420); k++) { A.mosso = true; passo(1 / 60) } scatta(1, true); note.push(`${armi[i]} ${dist[j]}: ${q.vivo ? 'scappa' : 'giù'}${q.ferite ? `, ${q.ferite.n} segni${q.ferite.apre ? ', aperto (' + (q.ferite.apre.ventre ? 'ventre' : 'torace') + ')' : ''}` : ''}`)
        sangue.accendi(false); A.sangue = false; A.mosso = true; passo(1 / 60); scatta(2, true); for (const o of [sangue.m, sangue.spari?.m, sangue.pezzi]) o?.removeFromParent?.(); A.vola = vola; A.ferite?.via?.()
      }
      tempi.sort((a, b) => a - b); return { jpg: fogli.map((f) => f.toDataURL('image/jpeg', 0.9).split(',')[1]), note, ms: [tempi[tempi.length >> 1], tempi[tempi.length * 0.99 | 0]].map((x) => +x.toFixed(3)) }
    }
  })
  for (const c of casi) { const e = await p.evaluate((c) => window.fai(c), c).catch((e) => ({ errore: e.message.slice(0, 900) })); e.jpg?.forEach((q, i) => writeFileSync(`${dove}/${fase}-${c}-${['schizzo', 'ferita', 'spento'][i]}.jpg`, Buffer.from(q, 'base64'))); delete e.jpg; if (e.errore && fase === 'dopo') male++; console.log(c, JSON.stringify(e)) }
  if (errori.length) { console.log('ERRORI', [...new Set(errori)].slice(0, 5).join('\n')); if (fase === 'dopo') male++ }
} finally { await b.close() }
// Sui Mac, sul ramo, seguono gli animali e i colpi nel gioco vero
if (process.env.GITHUB_ACTIONS && fase === 'dopo') for (const a of [['animali', dove], ['colpi', dove, 'animale']]) { const r = spawnSync(process.execPath, [`prove/${a[0]}.mjs`, ...a.slice(1)], { stdio: 'inherit', timeout: 14 * 60e3 }); console.log(a[0], 'esito', r.status, r.signal ?? ''); if (r.status) male++ }
process.exit(male ? 1 : 0)
