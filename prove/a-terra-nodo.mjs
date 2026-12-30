// Guarda e misura le pose basse senza browser: node prove/a-terra-nodo.mjs [cartella]
import { Group, Vector3 } from 'three'
import { tu } from './giocatore-nodo.mjs'
import * as D from './disegna-nodo.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
const { Armi } = await import('../src/armi.js'), { Pedone } = await import('../src/a-piedi.js'), dt = 1 / 60, no = () => {}
export function mondo(id, pend = 0, lato = 0) {
  const suolo = { altezza: (x, z) => pend * z + lato * x, foreste: new Map(), min: [0, 0], urto: () => null, normale: () => new Vector3(-lato, 1, -pend).normalize() }, d = { attrezzo: 'sci', x: 0, z: 0, y: 0, s: 0, v: 0, vy: 0, rotta: 0, spigolo: 0, gradi: 0, raccolto: 0 }, S = { d, gente: { lista: [] } }, premute = []
  const scena = { tu, t: 0, fxAp: { impronta: { premi: (...q) => premute.push(q), aggiorna: no, nuda: () => undefined, quota: () => 0, passo: no }, zolle: { aggiorna: no, lancia: no }, sp: { lancia: no } }, allarga: no, inquadra: no, molleggia: no, scuoti: no }
  const M = { ...suolo, min: undefined, foreste: undefined, piste: { vicina: () => ({ margine: 12 }) }, gelo: () => 0 }, ped = new Pedone(M, { d }); ped.scendi(); suolo.pedone = ped
  const a = id ? new Armi({ mondo: suolo, suoni: { sparo: no, momento: no, cade: no, legno: no } }) : null; if (a) { a.crea(new Group()); a.mirino.metti = a.mirino.passo = no; a.dai(id); d.vesti = (p) => a.vesti(p) } else d.vesti = null
  const giro = (s, L = { x: 0, y: 0 }, f) => { for (let k = 0; k < s * 60; k++) { scena.t += dt; a?.passo(S, dt, scena, null); ped.passo({ passo: { ...L } }, dt); ped.disegna(scena, dt); f?.(k) } }
  return { a, d, S, ped, suolo, scena, giro, premute, B: ped.postura }
}
/** Il punto più basso di ogni maglia rispetto alla neve, in centimetri. */
export function sotto(suolo) { const o = {}; tu.gruppo.updateMatrixWorld(true); tu.gruppo.traverse((m) => { if (!m.isMesh) return; for (let q = m; q; q = q.parent) if (!q.visible) return; if (m.material.type === 'MeshBasicMaterial' || m.material.type === 'ShaderMaterial') return; m.skeleton?.update(); const X = D.vertici(m); let b = 9; for (let i = 0; i < X.length; i += 3) b = Math.min(b, X[i + 1] - suolo.altezza(X[i], X[i + 2])); let n = m.name || m.parent?.name || m.material.name || m.type; for (let q = m; q; q = q.parent) if (q.userData.pezzi) n = 'arma ' + n; o[n] = Math.min(o[n] ?? 9, b * 100) }); return o }
if (process.argv[1].endsWith('a-terra-nodo.mjs')) {
  const dir = process.argv[2] ?? 'prove/uscite/postura'; mkdirSync(dir, { recursive: true })
  for (const [nome, id, q, pend] of [['ginocchio', 'cecchino', 1, 0], ['steso', 'cecchino', 2, 0], ['steso-pendio', 'cecchino', 2, .35], ['libero', null, 2, 0], ['chino', null, 1, 0]]) {
    const { a, d, giro, B, suolo } = mondo(id, pend); if (a) await a.gruppo.userData.pronto; giro(.5); B.vai(q); giro(2); a?.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); giro(1.5)
    const L = sotto(suolo); console.log(nome, 'q', B.q, Object.entries(L).filter(([, v]) => v < 3).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(' · '))
    if (a) { const g = a.gruppo, w = (x) => g.localToWorld(new Vector3(...x)), oc = tu.gruppo.localToWorld(tu.atleta.W.Head.p.clone().add(new Vector3(.075, .085, -.032).applyQuaternion(tu.atleta.W.Head.q))), lo = g.worldToLocal(oc.clone()), F = (v) => v.toArray().map((x) => x.toFixed(3)).join(' '); console.log('  pugno', F(w([0, 0, 0])), 'bocca', F(w([0, .056, -.85])), 'bipiede giù', F(w([0, -.117, -.408])), 'gamba bipiede', a.gambaBip?.toFixed(3), 'occhio nell’arma', F(lo), '(vuole 0 .108 ~.24)', 'gomiti', tu.atleta.braccia.map((b) => F(tu.gruppo.localToWorld(b.gomito.clone()))).join(' | ')) }
    const T = (o) => { for (let q = o; q; q = q.parent) if (q.userData?.pezzi) return [.25, .27, .3]; return o.isSkinnedMesh ? [.86, .48, .25] : [.5, .55, .62] }
    a && (a.vampa.visible = false); const M = D.maglie(tu.gruppo, T); a?.gruppo.removeFromParent(); for (const [v, da, at] of [['fianco', [2.6, .9, -.4], [0, .35, .05]], ['davanti', [-1.5, .8, -2.1], [0, .35, 0]]]) { D.png(`${dir}/${nome}-${v}.png`, D.quadro(M, { da: new Vector3(...da), a: new Vector3(...at), w: 640, h: 440, fov: 40, pend }), 640, 440) } }
  process.exit(0)
}
