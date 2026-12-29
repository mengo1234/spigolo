// node prove/posa-presa.mjs method '{"piega":80}' … — una presa a mezzo salto, in numeri: ginocchia, cosce dalla verticale (− = indietro), caviglie, busto, mano. Per cercare una posa senza grafica.
import { Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { Posa, PRESE } = await import('../src/tavola-posa.js'), { Anima } = await import('../src/anima.js'), { slancio } = await import('../src/salto.js'), { caratteri } = await import('../src/attrezzatura.js'); await caratteri
const [nome = 'method', ...L] = process.argv.slice(2), R = 180 / Math.PI, base = structuredClone(PRESE[nome]), n0 = (v) => +v.toFixed(0)
for (const j of L.length ? L : ['{}']) {
  PRESE[nome] = { ...structuredClone(base), ...JSON.parse(j) }; console.log(j)
  for (const guardia of ['regular', 'goofy']) {
    const F = guardia === 'goofy' ? -1 : 1, posa = new Posa(tu), anima = new Anima(); anima.gioco = true; const vy = slancio({ v: 11, attrezzo: 'tavola' }, 1, 0.53).su, dura = 2 * vy / 9.81, max = { caviglia: 0, ginocchio: 0, passo: 0 }; let foto, prima
    for (let k = -35; k <= 80; k++) {
      const t = k / 60, volo = t > 0 && t < dura, d = { guardia, attrezzo: 'tavola', spigolo: 0, piega: 0, aria: volo ? t : 0, carica: !volo && k <= 0 ? Math.min(1, (t + 0.58) * 2.1) : 0, vy: volo ? vy - 9.81 * t : 0, y: volo ? vy * t - 4.905 * t * t : 0, terreno: () => 0, v: 11, trav: 0, trick: { fatto: t >= 0.02, t: { presa: nome }, aria: Math.min(dura, Math.max(0, t)), giu: Math.max(0, t - dura) } }
      const a = { ...anima.passo(posaIdeale(0), d, 1 / 60), tempo: t }; a.braccia = posaIdeale(0).braccia; posa.applica(a, d, 1 / 60)
      const G = tu.atleta.gambe.map(({ anca, ginocchio, caviglia }, i) => ({ g: ginocchio.clone(), gin: ginocchio.clone().sub(caviglia).angleTo(anca.clone().sub(ginocchio)) * R, cos: Math.atan2((ginocchio.x - anca.x) * F, anca.y - ginocchio.y) * R, cav: ginocchio.clone().sub(caviglia).applyQuaternion(posa.C.fissi[i].clone().invert()).angleTo(new Vector3(0, 1, 0)) * R }))
      if (k > 0) for (const [i, q] of G.entries()) { max.caviglia = Math.max(max.caviglia, q.cav); max.ginocchio = Math.max(max.ginocchio, q.gin); if (prima) max.passo = Math.max(max.passo, prima[i].g.distanceTo(q.g) * 100) } prima = G
      if (k === Math.round(0.62 * dura * 60)) { const D = F > 0 ? 0 : 1, j = F > 0 ? PRESE[nome].mano : 1 - PRESE[nome].mano, su = posa.C.su; foto = `cosce ${n0(G[D].cos)}/${n0(G[1 - D].cos)} ginocchia ${n0(G[D].gin)}/${n0(G[1 - D].gin)} caviglie ${n0(G[D].cav)}/${n0(G[1 - D].cav)} busto avanti ${n0(Math.atan2(su[0] * F, su[1]) * R)} verso le punte ${n0(Math.atan2(-su[2], su[1]) * R)} mano ${(tu.punti.manine[j].distanceTo(new Vector3().fromArray(posa.C.m[j])) * 100).toFixed(1)} cm gomito ${n0(Math.PI * R - tu.atleta.braccia[j].gomito.clone().sub(tu.atleta.braccia[j].spalla ?? tu.atleta.braccia[j].gomito).angleTo(tu.atleta.braccia[j].polso.clone().sub(tu.atleta.braccia[j].gomito)) * R)}` }
    }
    console.log(' ', guardia.padEnd(8), foto, '| max', Object.entries(max).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(' '))
  }
}
process.exit(0)
