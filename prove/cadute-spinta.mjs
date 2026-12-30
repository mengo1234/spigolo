// Chi è a terra non riparte da solo: tante cadute diverse, sul piano e in pendio, e si guarda se il corpo intero prende velocità senza che nessuno lo spinga.
// node prove/cadute-spinta.mjs · SRC=cartella src di un'altra versione, per il confronto · NUMERI=1 stampa le cadute peggiori
import { K, scena } from './fuga-banco.mjs'
import { pathToFileURL } from 'node:url'
const SRC = process.env.SRC ? pathToFileURL(process.env.SRC + '/') : new URL('../src/', import.meta.url), { Caduta } = await import(new URL('cadere.js', SRC))
const MASSA = [11, 11, 14, 9, 9, 5.5, 2.2, 2.2, 1.2, 1.2, 7, 7, 3.5, 3.5], M = MASSA.reduce((a, b) => a + b), dt = 1 / 60, r = (x) => x.toFixed(2)
const TIPI = ['tirolese', 'sciatore', 'sciatrice', 'snowboarder', 'nonno', 'cameriera'], gente = []; for (let i = 0; i < 240; i++) gente.push({ tipo: TIPI[i % 6], fa: 'sta', x: 0, z: 0, giro: 0, seme: 11 + i * 37 })
const prova = (nome, pende, scala = 1) => {
  const S = scena({ gente: gente.map((q) => ({ ...q })), eroe: { x: 60, z: 60 } }), suolo = (x, z) => -pende * z, giu = 9.8 * pende / (1 + pende * pende), L = []; S.g.ostacoli = []
  S.g.gente.forEach((p, i) => {
    const c = p.corpo; c.x = 0; c.z = 0; c.y = 0; c.giro = i * 2.399; c.quadro(dt, -1); const a = i * 1.7, f = (.6 + (i % 9) * .55) * scala; c.vx = Math.sin(a) * f; c.vz = Math.cos(a) * f
    const k = new Caduta(c, { vx: Math.sin(a) * f, vz: Math.cos(a) * f, scivola: i % 5 === 0, alto: i % 3 ? null : .4 + (i % 7) * .18 }); let x0, z0, v0 = 0, minimo = 9, guadagna = 0, dove = [0, 0], via = 0, quando = 0
    for (let t = 0; t < 7; t += dt) {
      k.avanti(c, dt, suolo); let x = 0, z = 0; for (let j = 0; j < 14; j++) { x += k.p[j * 3] * MASSA[j] / M; z += k.p[j * 3 + 2] * MASSA[j] / M }
      if (x0 !== undefined) { const v = Math.hypot(x - x0, z - z0) / dt; v0 += (v - v0) * .25; if (k.a && t > k.a + .25) { minimo = Math.min(minimo + giu * dt, v0); if (v0 - minimo > guadagna) { guadagna = v0 - minimo; quando = t - k.a } via ||= 1; if (via === 1) { dove = [x, z]; via = 2 } } } x0 = x; z0 = z
    }
    L.push({ i, guadagna, quando, strada: Math.hypot(x0 - dove[0], z0 - dove[1]) })
  })
  const G = [...L].sort((a, b) => b.guadagna - a.guadagna), q = (n) => G[Math.floor(G.length * n)].guadagna; if (process.env.NUMERI) console.log(G.slice(0, 6).map((l) => `${l.i}: +${r(l.guadagna)} m/s dopo ${r(l.quando)} s, ${r(l.strada)} m`).join(' | '))
  return { nome, max: G[0].guadagna, male: G.filter((l) => l.guadagna > .8).length, p95: q(.05), meta: q(.5), strada: Math.max(...L.map((l) => l.strada)) }
}
let rosse = 0; for (const [nome, pende] of [['sul piano', 0], ['in pendio, 15 gradi', .268], ['in pendio, 27 gradi', .5]]) {
  const R = prova(nome, pende), ok = R.max < .8; if (!ok) rosse++; console.log(`${ok ? '  sì  ' : '  NO  '}${nome}: nessuno riparte da solo   [il peggiore prende ${r(R.max)} m/s, 95 su cento sotto ${r(R.p95)}, metà sotto ${r(R.meta)}; ${R.male} su ${gente.length} oltre 0,8; il più lontano striscia ${r(R.strada)} m]`)
}
process.exit(rosse ? 1 : 0)
