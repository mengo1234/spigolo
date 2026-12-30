// Le armi in mano ai Krampus: si prendono, si usano e si posano, e l'oggetto sta davvero nella mano. node prove/krampus-inmano.mjs
import * as THREE from 'three'
import { banco } from './gesti-nodo.mjs'
const B = await banco('.'), { Corpo } = await B.usa('movimenti'), { Posa } = await B.usa('persone-ossa'), { Mosse } = await B.usa('krampus-mosse'), { InMano } = await B.usa('krampus-inmano'), { CARTA, prepara } = await B.usa('krampus-armi'), DT = 1 / 60; let male = 0
delete globalThis.Worker; for (const _ of prepara()); // il lavoratore del banco è finto e non risponde: qui le modella la prova
const dice = (n, ok, x = '') => { if (!ok) male++; console.log(ok ? '✓' : '✗ NO', n, x) }
for (const id of Object.keys(CARTA).filter((q) => q !== 'palla')) {
  const G = new THREE.Group(), c = new Corpo(new Posa({}, 1.05), 3, .7), ev = []; c.suolo = () => 0; const M = new Mosse(c, { seme: 3, evento: (n) => ev.push(n) }), I = new InMano(G, 2), tu = { x: 0, y: 0, z: 1.6, k: 1, testa: { x: 0, y: 1.6, z: 1.6 }, petto: { x: 0, y: 1.2, z: 1.6 } }; let lungi = 0, rotto = false, visti = 0, salto = 0, era = null
  const passa = (s) => { for (let i = 0; i < s * 60; i++) { M.passo(DT, { tu, vicini: [] }); I.passo(M, DT, 3, 0); if (I.o?.visible) { visti++; const m = I.o.matrix.elements; if (!m.every(Number.isFinite)) rotto = true; const h = c.posa.punto({}, 'R_Hand', 0, 0, 0), k = c.posa.punto({}, 'L_Hand', 0, 0, 0), b = new THREE.Box3().setFromObject(I.o), d = Math.min(b.distanceToPoint(new THREE.Vector3(h.x, h.y, h.z)), b.distanceToPoint(new THREE.Vector3(k.x, k.y, k.z))); lungi = Math.max(lungi, d); if (era) salto = Math.max(salto, Math.hypot(m[12] - era[0], m[13] - era[1], m[14] - era[2])); era = [m[12], m[13], m[14]] } } }
  passa(1); M.chiedi('impugna', { tu, arma: id }); passa(2); const presa = M.arma === id && G.children.length === 1
  if (id === 'corno') M.chiedi('suonaCorno', { tu, tempo: 2 }); else M.chiedi('colpo', { tu, arma: id, tempo: 1 }); passa(4); const colpito = id === 'corno' || ev.includes('colpoArma'); M.chiedi('ripone', { tu }); passa(2); const posata = !M.arma && G.children.length === 0
  dice(id, presa && colpito && posata && !rotto && visti > 60 && lungi < .16 && salto < .45, `presa ${presa}, usata ${colpito}, posata ${posata}, mai a più di ${lungi.toFixed(2)} m dalla mano, passo più lungo ${salto.toFixed(2)} m`)
}
console.log(male ? 'NON PASSA' : 'Tutte passate'); process.exit(male ? 1 : 0)
