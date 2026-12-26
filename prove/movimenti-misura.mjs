// I gesti della gente, misurati: node prove/movimenti-misura.mjs. Fa ogni azione, poi passa a un'altra, e cerca quello che si vede come «robotico»:
// piedi che scivolano mentre reggono il peso, scatti di velocità, ginocchia che schioccano dritte, pose immobili. Numeri al secondo, in metri.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); await p.setViewport({ width: 200, height: 160 }); p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/persone-studio.html`); await p.waitForFunction('window.pronto', { timeout: 60000 })
const R = await p.evaluate(async () => {
  const { Corpo, AZIONI } = await import('/src/movimenti.js'), I = ST.K.INDICE, U = {}, dt = 1 / 60, PUNTI = ['Pelvis', 'Head', 'L_Hand', 'R_Hand', 'L_Calf', 'R_Calf', 'L_Foot', 'R_Foot', 'L_Forearm', 'R_Forearm'], out = []
  const M = { sta: {}, parla: {}, beve: { bicchiere: 1 }, balla: { b: 0 }, cammina: { v: 1.1 }, corre: { v: 3.2 }, fuma: {}, scalda: {}, selfie: {}, accoglie: { fa: 'saluta' }, paura: { come: 'copre' }, siede: { tavolo: .76, quota: .46 }, soccorre: {}, trema: {}, vassoio: { v: 1 } }
  const prova = (nome, seq, seme) => {
    ST.pulisci(); const q = ST.aggiungi('sciatore', 5, 0, 0, 3), c = new Corpo(q.posa, seme), o = { nome, scivola: 0, scatto: 0, ginocchio: 0, fermo: 0, dove: '' }; c.x = c.y = c.z = c.giro = 0; let t = 5 + seme, pr, pv, pp, pq, pg, tot = 0, n = 0, vz = 0
    for (const [az, durata, giro = 0] of seq) for (let i = 0; i < durata / dt; i++) {
      t += dt; const m = { ...M[az], b: t * 2.1 }, v = m.v ?? 0; vz += Math.max(-dt * 5, Math.min(dt * 5, v - vz)); if (Math.abs(vz) < .01) vz = 0; c.giro += giro * dt; c.vx = Math.sin(c.giro) * vz; c.vz = Math.cos(c.giro) * vz; c.x += c.vx * dt; c.z += c.vz * dt
      c.fermi = false; AZIONI[az](c, t, m); c.quadro(dt, q.riga); const P = {}; for (const k of PUNTI) { q.posa.punto(U, k); P[k] = [U.x, U.y, U.z] }
      const g = ['L', 'R'].map((l) => { const a = P[l + '_Foot'], W = q.posa.P, h = I[l + '_Thigh'] * 3, d = I[l + '_Foot'] * 3; return Math.hypot(W[h] - W[d], W[h + 1] - W[d + 1], W[h + 2] - W[d + 2]) / (q.posa.L.coscia + q.posa.L.stinco) })
      if (pr && i + (az === seq[0][0] ? 0 : 99) > 30) { const V = {}; for (const k of PUNTI) { V[k] = P[k].map((x, j) => (x - pr[k][j]) / dt); if (pv) { const s = Math.hypot(...V[k].map((x, j) => x - pv[k][j])); if (s > o.scatto) { o.scatto = s; o.dove = k + ' in ' + az + ' a ' + (i * dt).toFixed(2) } } }
        c.piedi.forEach((f, j) => { if (f.t >= 1 && pp[j] >= 1 && !c.siede && !c.aria) { const k = (j ? 'R' : 'L') + '_Foot', s = Math.hypot(V[k][0], V[k][2]); if (Math.abs(f.punta - pq[j]) < .25 && s > o.scivola) o.scivola = s } const s = Math.abs(g[j] - pg[j]) / dt; if (g[j] > .985 && s > o.ginocchio) o.ginocchio = s }); tot += Math.hypot(...V.Head) + Math.hypot(...V.L_Hand); n++; pv = V } pr = P; pp = c.piedi.map((f) => f.t); pq = c.piedi.map((f) => f.punta); pg = g
    } o.fermo = tot / n; return o
  }
  for (const a of Object.keys(M)) out.push(prova(a, [[a, 9]], 3)); const nomi = ['sta', 'parla', 'beve', 'balla', 'cammina', 'corre', 'accoglie', 'paura', 'selfie']
  for (const a of nomi) for (const z of nomi) if (a !== z) out.push(prova(a + '→' + z, [[a, 2.4], [z, 1.6]], 4)); out.push(prova('gira sul posto', [['sta', 1], ['sta', 1.5, 2], ['sta', 1]], 4), prova('curva camminando', [['cammina', 2], ['cammina', 3, 1.2]], 4), prova('curva di corsa', [['corre', 2], ['corre', 2, 1.6]], 4)); return out
})
await b.close(); const LIM = { scivola: .12, scatto: 7, ginocchio: 1.1 }; let male = 0
for (const o of R) { const e = Object.entries(LIM).filter(([k, m]) => o[k] > m).map(([k]) => `${k} ${o[k].toFixed(2)}${k === 'scatto' ? ' (' + o.dove + ')' : ''}`); if (o.fermo < .008) e.push('immobile'); if (e.length) { male++; console.log('NO', o.nome.padEnd(20), e.join(' · ')) } }
const med = (k) => { const a = R.map((o) => o[k]).sort((x, y) => x - y); return `${k} ${a[a.length >> 1].toFixed(3)}/${a.at(-1).toFixed(2)}` }; console.log(R.length, 'prove · mezzo/peggiore:', ['scivola', 'scatto', 'ginocchio', 'fermo'].map(med).join(' · ')); console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
