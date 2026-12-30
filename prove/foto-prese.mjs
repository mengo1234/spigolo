// Le mani da vicino su quello che stringono: node prove/foto-prese.mjs <foglio.png> <presa,presa,…>  (due viste per presa; la cosa stretta è in rosso)
import { BoxGeometry, CylinderGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, LatheGeometry, Vector2, Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import '../src/granate.js'
import { maglie, png, quadro, rgb } from './disegna-nodo.mjs'
const [foglio, quali] = process.argv.slice(2), L = quali.split(','), w = 300, h = 300, viste = [[1, .15, .1], [-.2, .2, -1], [-1, .1, .1]], F = new Uint8Array(w * L.length * h * viste.length * 3), W = w * L.length
const cose = { cartuccia: () => new CylinderGeometry(.0104, .0104, .066, 20), caricatore: () => new BoxGeometry(.02, .11, .032), pallaNeve: () => new SphereGeometry(.05, 20, 14), bottiglia: () => new CylinderGeometry(.037, .037, .17, 20), pomello: () => new SphereGeometry(.0105, 14, 10), carrello: () => new BoxGeometry(.026, .15, .03), canna: () => new CylinderGeometry(.021, .021, .16, 20), fiasca: () => new LatheGeometry([[0, -.056], [.017, -.056], [.0262, -.046], [.0322, -.033], [.0352, -.017], [.034, 0], [.0292, .013], [.0222, .024], [.0122, .041], [.0146, .047], [.0146, .06], [0, .064]].map((q) => new Vector2(...q)), 28), disco: () => new CylinderGeometry(.031, .0415, .029, 28) }
L.forEach((nome, k) => {
  tu.applica({ ...posaIdeale(0), tempo: k, mani: [nome, nome], sparisce: [1, 1], tiene: () => [0, 1].map((i) => ({ k: 1, p: new Vector3(i ? .2 : -.2, 1.15, -.45), q: new Quaternion(), asse: new Vector3(0, 1, 0), polo: new Vector3(0, -1, 0), presa: nome })) }); tu.dita.passo()
  const o = new Mesh((cose[nome] ?? cose.canna)(), new MeshStandardMaterial()); o.userData.cosa = true; const M = tu.dita.dove(1, nome, new Matrix4()); M.decompose(o.position, o.quaternion, o.scale); tu.gruppo.add(o); tu.gruppo.updateMatrixWorld(true)
  const c = o.getWorldPosition(new Vector3()), B = maglie(tu.gruppo, (m) => m.userData.cosa ? rgb('#ff3010') : m.geometry.attributes.disegno ? null : m.geometry.attributes.mano ? null : [.42, .46, .52]); viste.forEach((v, r) => { const Q = quadro(B, { da: c.clone().add(new Vector3(...v).normalize().multiplyScalar(.42)), a: c, w, h }); for (let y = 0; y < h; y++) F.set(Q.subarray(y * w * 3, (y + 1) * w * 3), ((r * h + y) * W + k * w) * 3) }); o.removeFromParent()
})
png(foglio, F, W, h * viste.length); process.exit(0)
