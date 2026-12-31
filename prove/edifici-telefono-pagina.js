// La parte di edifici-telefono.mjs che gira nella pagina: monta ogni rifugio come fa il gioco e ne guarda l'ombra dall'alto.
import * as THREE from 'three'
import { rifugioAPassi } from '../src/rifugio.js'
import { VERI } from '../src/rifugi-veri.js'
import { OmbreMagre } from '../src/ombre-magre.js'
import { TELEFONO } from '../src/magrezza.js'

export async function gira() {
  const LATO = 768, r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); r.setSize(LATO, LATO, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.BasicShadowMap
  const magre = new OmbreMagre(r), out = [], pausa = () => new Promise((f) => setTimeout(f, 8))
  // lo stesso controllo che fa l'operaio, fatto in un operaio
  const telefono = await new Promise((si) => { const w = new Worker(URL.createObjectURL(new Blob(['postMessage(navigator.userAgent)'])));  w.onmessage = ({ data }) => { w.terminate(); si(/android|iphone|ipad|mobile/i.test(data)) } }) && TELEFONO
  for (const nome of Object.keys(VERI)) {
    const passi = rifugioAPassi(nome); let q = passi.next(); while (!q.done) { await pausa(); q = passi.next() }
    const R = q.value, maglie = []; R.traverse((o) => { if (o.isMesh && o.userData.tipo && o.geometry.index) maglie.push(o) }); const sue = maglie.filter((o) => !o.userData.fino)
    const pezzi = sue.map((o) => [o.userData.tipo, o.userData.gruppo, o.castShadow, o.geometry.index.count / 3])
    // solo l'ombra, su un piano bianco: gli edifici non si vedono ma la fanno
    const S = new THREE.Scene(), box = new THREE.Box3(), copie = sue.filter((o) => o.castShadow).map((o) => { const m = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: o.material.side })); o.updateWorldMatrix(true, false); m.applyMatrix4(o.matrixWorld); m.castShadow = true; m.frustumCulled = false; S.add(m); o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); return m })
    if (!copie.length) { out.push({ nome, pezzi, fanno: 0, operaio: 0, senza: ['tutti'], piena: 0, diversi: 0, triPieni: 0, triCorti: 0, fotoCorta: ',', fotoPiena: ',' }); continue }
    const c = box.getCenter(new THREE.Vector3()), raggio = box.getSize(new THREE.Vector3()).length() / 2 + 2, piano = new THREE.Mesh(new THREE.PlaneGeometry(raggio * 6, raggio * 6).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 1 })); piano.position.set(c.x, box.min.y - .05, c.z); piano.receiveShadow = true; S.add(piano); S.background = new THREE.Color(1, 1, 1)
    const sole = new THREE.DirectionalLight(0xffffff, 1); sole.position.copy(c).add(new THREE.Vector3(.6, 1, .35).normalize().multiplyScalar(raggio * 3)); sole.target.position.copy(c); S.add(sole, sole.target); sole.castShadow = true; sole.shadow.mapSize.set(4096, 4096); Object.assign(sole.shadow.camera, { left: -raggio, right: raggio, top: raggio, bottom: -raggio, near: .1, far: raggio * 8 }); sole.shadow.camera.updateProjectionMatrix()
    const cam = new THREE.OrthographicCamera(-raggio * 1.6, raggio * 1.6, raggio * 1.6, -raggio * 1.6, .1, raggio * 10); cam.position.set(c.x, c.y + raggio * 5, c.z); cam.lookAt(c)
    const gl = r.getContext(), scatta = (punto) => { magre.punto = punto; r.info.autoReset = false; r.info.reset(); r.shadowMap.needsUpdate = true; r.render(S, cam); const D = new Uint8Array(LATO * LATO * 4); gl.readPixels(0, 0, LATO, LATO, gl.RGBA, gl.UNSIGNED_BYTE, D); return { D, tri: r.info.render.triangles - 2 - copie.reduce((t, m) => t + m.geometry.index.count / 3, 0) /* il piano e il giro a vuoto delle maglie: resta l'ombra */, foto: r.domElement.toDataURL('image/png') } }
    scatta(.04); magre.passo(60000); const corta = scatta(.04), piena = scatta(0); let scuri = 0, diversi = 0; for (let i = 0; i < corta.D.length; i += 4) { const a = corta.D[i] < 128, z = piena.D[i] < 128; scuri += z; diversi += a !== z }
    out.push({ nome, pezzi, fanno: copie.length, senza: sue.filter((o) => !o.geometry.attributes.ao).map((o) => `${o.userData.tipo} ${o.geometry.index.count / 3} ${o.name}`), operaio: sue.filter((o) => o.geometry.attributes.ao).length, piena: scuri, diversi, triPieni: piena.tri, triCorti: corta.tri, fotoCorta: corta.foto, fotoPiena: piena.foto })
    sole.shadow.dispose(); R.userData.butta?.()
  }
  return { telefono, case: out }
}
