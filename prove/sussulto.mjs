// node prove/sussulto.mjs [rifugi] — una granata contro i rifugi veri: il muro si apre a passi, nessun fotogramma si ferma, il buco compare tutto insieme e i pezzi partono con lui.
import * as THREE from 'three'
import { costruisci, rifinisci } from '../src/officina-case.js'
import { Brecce, EDIFICI, MISURE } from '../src/breccia.js'
import { VERI } from '../src/rifugi-veri.js'
const NOMI = Object.keys(VERI).slice(0, +(process.argv[2] ?? 6)), MAT = new THREE.MeshBasicMaterial(), TETTO = 25; let male = 0 // TETTO: millisecondi; sono fette da MISURE.ms, il resto è margine per un computer occupato
const vero = (ok, ...t) => { if (!ok) male++; console.log(ok ? 'ok' : 'NO', ...t) }
const monta = (nome) => {
  const { maglie, vol } = (({ maglie, voxel, suolo }) => rifinisci({ maglie, voxel, suolo }))(costruisci({ tipo: 'rifugio', nome })), R = new THREE.Group(), b = vol.box
  for (const m of maglie) { const g = new THREE.BufferGeometry(), n = m.p.length / 3, S = new Float32Array(n), q = m.s.length / n; for (let i = 0; i < n; i++) S[i] = m.s[i * q]; g.setAttribute('position', new THREE.BufferAttribute(m.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.n, m.n.length / n, true)); g.setAttribute('uv', new THREE.BufferAttribute(m.u, 2)); g.setAttribute('color', new THREE.BufferAttribute(m.c, 4, true)); g.setAttribute('strato', new THREE.BufferAttribute(S, 1)); g.setIndex(new THREE.BufferAttribute(m.i.slice(), 1)); const o = new THREE.Mesh(g, MAT.clone()); o.userData = { gruppo: m.g, tipo: m.tipo }; R.add(o) }
  R.userData.terra = { muri: vol.muri ?? [{ x: (b[0] + b[3]) / 2, z: (b[2] + b[5]) / 2, w: (b[3] - b[0]) / 2 - 1.2, d: (b[5] - b[2]) / 2 - 1.2, y: b[1] }] }
  const scena = new THREE.Group(); scena.add(R); R.updateMatrixWorld(true); EDIFICI.clear(); EDIFICI.add({ R, box: b, inv: new THREE.Matrix4() }); return { R, b, scena }
}
const colpo = ({ R, b }) => new THREE.Raycaster(new THREE.Vector3((b[0] + b[3]) / 2, b[1] + 1.2, b[5] + 6), new THREE.Vector3(0, 0, -1)).intersectObjects(R.children, false)[0]?.point
for (const nome of NOMI) {
  const C = monta(nome), p = colpo(C); if (!p) { vero(false, nome, 'nessun muro davanti'); continue }
  const svegli = new Set(), sfuse = { t: 0, svegli, lancia: (t, m, v, w, o) => { const q = { v, ...o, o: o.o, c: { dorme: false } }; svegli.add(q); return q }, togli: (q) => { q.via = true; svegli.delete(q) } }, B = new Brecce({ scena: C.scena, persone: { sfuse } })
  const prima = C.R.children.map((o) => o.geometry.index.version), base = C.R.children.slice(), quadri = []; let primo = 0, storto = 0, versioni = prima.slice()
  const t0 = performance.now(); B.scoppio(p.x, p.y, p.z + 0.4); const botto = performance.now() - t0
  while (B.corrente || B.lavori.length) {
    const buchi = B.conti.brecce, t = performance.now(); B.lavora(MISURE.ms); quadri.push(performance.now() - t); const ora = base.map((o) => o.geometry.index.version), cambiato = ora.some((v, i) => v !== versioni[i]); versioni = ora
    const finito = B.conti.brecce > buchi; if (finito) primo ||= quadri.length; if (cambiato && !finito) storto++ // il muro cambia solo quando il buco è pronto (e può non cambiare: lì un altro buco aveva già tolto tutto)
    const F = [...B.rotti.values()][0]?.brecce ?? []; for (const f of F) for (const q of f.volati) if (!q.via && (f.attesa ? q.o.visible || svegli.has(q) : !q.o.visible || !svegli.has(q))) storto++
  }
  quadri.sort((a, b) => b - a); const tanti = quadri.length
  vero(B.conti.brecce > 0 && B.conti.pezzi > 3, nome, B.conti.brecce, 'buchi', B.conti.pezzi, 'pezzi in', tanti, 'fotogrammi, il primo al', primo); vero(botto < 3 && quadri[1] < TETTO, '  niente sussulto: botto', botto.toFixed(1), 'ms, peggiori', quadri.slice(0, 3).map((q) => q.toFixed(0)).join(' '), 'ms'); vero(!storto, '  buco e pezzi insieme')
  // interrotto a metà: una casa riparata mentre si sta aprendo torna intera
  B.azzera(); const intera = base.map((o) => o.geometry.index.array.slice()); B.scoppio(p.x, p.y, p.z + 0.4); for (let i = 0; i < 40 && !(B.corrente && [...B.rotti.values()].some((Z) => Z.fori.size)); i++) B.lavora(0); const mezzo = !!B.corrente; B.azzera(); vero(mezzo && base.every((o, i) => o.geometry.index.array.every((v, k) => v === intera[i][k]) && !o.children.length) && !svegli.size, '  riparato a metà: torna intero')
}
console.log(male ? male + ' da sistemare' : 'tutto giusto'); process.exit(male ? 1 : 0)
