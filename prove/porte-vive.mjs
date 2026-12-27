// node prove/porte-vive.mjs — la porta vera di ogni rifugio: c'è, si stacca intera, gira verso l'interno, lascia passare uno alla volta e torna a posto.
import * as THREE from 'three'
import { costruisci, rifinisci } from '../src/officina-case.js'
import { EDIFICI } from '../src/breccia.js'
import { PorteVive } from '../src/porta-viva.js'
const NOMI = ['Edelweisshütte', 'Enzianhütte', 'Saxnerhütte', 'Kalcheralm', 'Wasserfallerhütte', 'Rinneralm', 'Flecknerhütte', 'Calice Stadl', 'Calicehütte', 'Pizzeria zum Sepp', 'Sterzinger Haus', 'Panorama']
let male = 0, porte = 0; const dice = (ok, t) => { if (!ok) { male++; console.log('NO', t) } }
for (const nome of NOMI) {
  let d; try { d = costruisci({ tipo: 'rifugio', nome }) } catch (e) { console.log(nome, 'non si costruisce:', e.message.slice(0, 60)); continue } const { terra } = d, { maglie, vol } = rifinisci(d); void vol
  const R = new THREE.Group(); R.userData.terra = terra
  for (const m of maglie) { const g = new THREE.BufferGeometry(), n = m.p.length / 3; g.setAttribute('position', new THREE.BufferAttribute(m.p, 3)); g.setIndex(new THREE.BufferAttribute(m.i ?? Uint32Array.from({ length: n }, (_, k) => k), 1)); const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial()); o.userData.gruppo = m.g ?? 0; R.add(o) }
  new THREE.Scene().add(R); R.position.set(120, 7, -40); R.rotation.y = 0.7; R.updateMatrixWorld(true); EDIFICI.clear(); EDIFICI.add({ R }); const V = new PorteVive(), v = new THREE.Vector3(), ante = terra.soglie.filter(([x, z]) => terra.cardini.some((c) => c[7] > 1.7 && c[6] < 1.6 && Math.hypot(c[0] - x, c[2] - z) < 1.1))
  if (terra.cardini.length) dice(ante.length, nome + ': nessun ingresso con la porta')
  for (const [x, z] of ante) {
    v.set(x, 0, z).applyMatrix4(R.matrixWorld); const D = V.vicina(v.x, v.z), qui = `${nome} ${x.toFixed(1)},${z.toFixed(1)}`; dice(D, qui + ': anta non trovata'); if (!D) continue
    for (let k = 0; k < 90; k++) V.passo(1 / 60); dice(V.vicina(v.x, v.z) === D, qui + ': la porta cambia mentre la gente arriva'); const prima = maglie.map((_, k) => Uint32Array.from(R.children[k].geometry.index.array)), uno = { rif: { stato: 'entra' }, anta: D }, due = { rif: { stato: 'entra' }, anta: D }
    dice(V.turno(D, uno) === 0 && V.turno(D, due) === 1, qui + ': la fila non tiene il turno'); let t = 0; while (!D.aperta && t < 3) { V.turno(D, uno); V.passo(1 / 60); t += 1 / 60 }
    const facce = D.ante.reduce((s, a) => s + a.posti.length, 0); dice(D.aperta && t < 1.2, qui + ': non si apre'); dice(facce > 30, `${qui}: anta di sole ${facce} facce`)
    for (let k = 0; k < 60; k++) { V.turno(D, uno); V.passo(1 / 60) } let fuori = 0, tutti = 0; for (const { m, mio } of D.ante) for (const k of mio) { v.fromBufferAttribute(m.geometry.attributes.position, k).applyMatrix4(m.matrix).sub(D.c); tutti++; if (v.dot(D.n) > 0.16) fuori++ } dice(!fuori, `${qui}: ${fuori}/${tutti} punti dell'anta girano verso l'esterno`)
    V.passato(D, uno); uno.anta = undefined; dice(V.turno(D, due) === 0, qui + ': il secondo non passa'); due.anta = undefined; for (let k = 0; k < 240; k++) V.passo(1 / 60)
    dice(!D.ante && !R.children.some((o) => o.userData.anta), qui + ': la porta non si richiude'); dice(prima.every((I, k) => I.every((q, j) => q === R.children[k].geometry.index.array[j])), qui + ': la casa non torna come prima'); porte++
  }
}
console.log(porte, 'porte provate'); dice(porte > 12, 'poche porte')
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
