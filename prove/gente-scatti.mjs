// Gli scatti che si vedono: la strada di bacino, testa e piedi sullo schermo e il giro del bacino, fotogramma per fotogramma, come li disegna il gioco.
// node prove/gente-scatti.mjs [stubn saxner paese sentieri pista] · SRC=cartella src di un'altra versione · SEC=40 · METRI=5,15,40,100 · TEMPI=45,30,vario · DIMMI=1 dice chi scatta
//   Un corpo vero fra due fotogrammi vicini non può stare lontano dalla curva che passa per quelli prima e dopo. Quanto ne sta fuori è lo scatto:
//   px     di quanti punti dello schermo (1080 righe, angolo 75°) sta fuori dalla curva, 99º centesimo
//   scatti quante volte al minuto, per persona, il bacino o la testa escono di più di 2 cm e di più di 1 punto
//   giro   di quanti gradi il giro del bacino sta fuori dalla curva, 99º · fermi: fotogrammi in cui chi cammina resta fermo, ogni cento
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { festa, orologio, TERRAZZE, avanza } from './banco-festa.mjs'
import * as THREE from 'three'
const SEC = +(process.env.SEC ?? 40), METRI = (process.env.METRI ?? '5,15,40,100').split(',').map(Number), TEMPI = (process.env.TEMPI ?? '45,30,vario').split(','), quali = process.argv.slice(2), VUOLE = quali.length ? quali : ['stubn', 'saxner', 'paese', 'sentieri', 'pista']
const cent = (a, q) => { if (!a.length) return 0; const b = Float64Array.from(a).sort(); return b[Math.min(b.length - 1, Math.floor(q * b.length))] }, gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), PX = 540 / Math.tan(75 * Math.PI / 360), U = { x: 0, y: 0, z: 0 }
/** I tempi dei fotogrammi: 45 o 30 al secondo precisi, oppure a caso fra 15 e 40 millesimi, sempre la stessa fila. */
const tempi = (come) => { let s = 77; return come === 'vario' ? () => .015 + .025 * ((s = s * 16807 % 2147483647) / 2147483647) : () => 1 / +come }
/** Dove starebbe il terzo di cinque punti sulla curva che passa per gli altri quattro, coi tempi veri. */
const pesi = (T) => { const w = [0, 0, 0, 0, 0]; for (const i of [0, 1, 3, 4]) { let k = 1; for (const j of [0, 1, 3, 4]) if (j !== i) k *= (T[2] - T[j]) / (T[i] - T[j]); w[i] = k } return w }
const PUNTI = ['Pelvis', 'Head', 'L_Foot', 'R_Foot']
async function monta(quale, metri) {
  if (TERRAZZE[quale]) { const F = festa(quale, { vicino: [0, 1.65, metri] }); return { passo: (dt) => F.passo(dt), chi: () => F.g.gente.filter((p) => !p.copione), F } }
  if (quale !== 'pista') { const F = await (await import('./banco-paese.mjs')).gente(quale); return { passo: (dt) => F.passo(dt), chi: () => F.g.gente, F } }
  return (await import('./gente-scatti-pista.mjs')).pista(metri)
}
// La pista si prova da sola, in un altro processo: gente-scende.mjs mette al posto della folla una finta mentre carica gente-pista.js, e i banchi del paese e dei sentieri l'hanno già caricato vero.
if (VUOLE.length > 1 && VUOLE.includes('pista')) { VUOLE.splice(VUOLE.indexOf('pista'), 1); process.once('beforeExit', () => { process.exitCode = spawnSync(process.execPath, [fileURLToPath(import.meta.url), 'pista'], { stdio: 'inherit' }).status ?? 1 }) }
for (const quale of VUOLE) {
  console.log(`\n${quale} · ${SEC} s\n` + 'metri tempi  bacino px  testa px  piedi px  scatti/min  peggiore cm  giro°  fermi%')
  for (const metri of METRI) for (const come of TEMPI) {
    orologio(true); const F = await monta(quale, metri), d = tempi(come), S = new Map(), R = PUNTI.map(() => []), giri = []; let scatti = 0, minuti = 0, peggio = 0, fermi = 0, moti = 0; const T = [], nomi = new Map()
    for (let t = 0; t < 12;) { const h = d(); F.passo(h); t += h }
    if (F.F && !TERRAZZE[quale]) { const passo = F.F.P.passo; F.F.P.passo = function (dt, cam, eroe) { // chi guarda sta a tot metri da ognuno: conta solo la distanza che il gioco usa per scegliere quanto lavorare
      const g = F.F.g, cp = cam.position; void cp; for (const p of g.gente) { let v = metri; Object.defineProperty(p, 'dist', { configurable: true, get: () => v, set() {} }) } F.F.P.passo = passo; return passo.call(this, dt, cam, eroe) } }
    for (let t = 0, n = 0; t < SEC; n++) {
      const h = d(); F.passo(h); t += h; T.push(t); if (T.length > 5) T.shift(); const w = T.length === 5 ? pesi(T) : null
      for (const p of F.chi()) {
        const c = p.corpo, via = p.rif ? p.rif.stato !== 'festa' || c.nuovo || c.cade || c.leva : p.via; let s = S.get(p); if (via) { S.delete(p); continue } if (!s) S.set(p, s = { q: [] })
        const v = p.leggi ? p.leggi() : (() => { const o = new Float64Array(13); PUNTI.forEach((k, i) => { c.posa.punto(U, k); o[i * 3] = U.x; o[i * 3 + 1] = U.y; o[i * 3 + 2] = U.z }); o[12] = c.posa.giro; return o })()
        const u = s.q.at(-1); if (u && Math.hypot(v[0] - u[0], v[2] - u[2]) > 1.2 * Math.max(1, h * 30)) s.q.length = 0; s.q.push(v); if (s.q.length > 5) s.q.shift(); if (s.q.length < 5 || !w) continue
        const q = s.q, k = PX / Math.max(2, p.leggi ? p.dist : metri); let male = 0; minuti += h / 60
        for (let i = 0; i < 4; i++) { let e = 0; for (let a = 0; a < 3; a++) { let x = -q[2][i * 3 + a]; for (const j of [0, 1, 3, 4]) x += w[j] * q[j][i * 3 + a]; e += x * x } e = Math.sqrt(e); R[i].push(e * k); if (i < 2) male = Math.max(male, e) }
        let g = -0; const g0 = q[2][12]; for (const j of [0, 1, 3, 4]) g += w[j] * gira(q[j][12] - g0); giri.push(Math.abs(g) * 180 / Math.PI)
        if (male > .02 && male * k > 1) { scatti++; if (process.env.DIMMI) { const r = p.d?.ruolo ?? p.d?.fa ?? p.nome; nomi.set(r, (nomi.get(r) ?? 0) + 1) } } peggio = Math.max(peggio, male)
        const a = Math.hypot(q[3][0] - q[1][0], q[3][2] - q[1][2]) / (T[3] - T[1]), b = Math.hypot(q[2][0] - q[1][0], q[2][2] - q[1][2]) / (T[2] - T[1]); if (a > .5) { moti++; if (b < a * .3) fermi++ }
      }
    }
    const f = (x, k = 2, l = 9) => x.toFixed(k).padStart(l); console.log(String(metri).padStart(5), come.padEnd(6), f(cent(R[0], .99)), f(cent(R[1], .99)), f(cent([...R[2], ...R[3]], .99)), f(scatti / minuti, 1, 11), f(peggio * 100, 1, 12), f(cent(giri, .99), 1, 7), f(100 * fermi / Math.max(1, moti), 1, 7), process.env.DIMMI ? [...nomi].sort((a, b) => b[1] - a[1]).slice(0, 5).map((x) => x.join(' ')).join(', ') : '')
  }
}
orologio(false); void THREE; void avanza
