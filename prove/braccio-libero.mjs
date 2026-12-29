// node prove/braccio-libero.mjs melon '{"libera":[0,0.3,0.8]}' … — il gomito dell'altra mano durante una presa: gradi di piega (0 = teso), dove sta la mano dalla spalla, quanto il polso manca la meta.
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { Posa, PRESE } = await import('../src/tavola-posa.js'), { Anima } = await import('../src/anima.js'), { caratteri } = await import('../src/attrezzatura.js'); await caratteri
const [nome = 'melon', ...L] = process.argv.slice(2), base = structuredClone(PRESE[nome]), n = (v) => v.toFixed(2)
for (const j of L.length ? L : ['{}']) { PRESE[nome] = { ...structuredClone(base), ...JSON.parse(j) }; for (const guardia of ['regular', 'goofy']) {
  const posa = new Posa(tu), anima = new Anima(); anima.gioco = true
  for (let k = -35; k <= 45; k++) { const t = k / 60, volo = t > 0, d = { guardia, attrezzo: 'tavola', spigolo: 0, piega: 0, aria: volo ? t : 0, carica: volo ? 0 : Math.min(1, (t + 0.58) * 2.1), vy: volo ? 6 - 9.81 * t : 0, y: volo ? 6 * t - 4.905 * t * t : 0, terreno: () => 0, v: 11, trav: 0, trick: { fatto: t >= 0.02, t: { presa: nome }, aria: Math.max(0, t), giu: 0 } }, a = { ...anima.passo(posaIdeale(0), d, 1 / 60), tempo: t }; a.braccia = posaIdeale(0).braccia; posa.applica(a, d, 1 / 60) }
  const i = [0, 1].map((q) => { const b = tu.atleta.braccia[q], s = tu.atleta.W[q ? 'R_UpperArm' : 'L_UpperArm'].p, u = b.gomito.clone().sub(s), v = b.polso.clone().sub(b.gomito), w = b.polso.clone().sub(s); return `gomito ${(u.angleTo(v) * 180 / Math.PI).toFixed(0)}° mano ${n(w.x)} ${n(w.y)} ${n(w.z)}` }); console.log(j, guardia, '| S', i[0], '| D', i[1])
} } process.exit(0)
