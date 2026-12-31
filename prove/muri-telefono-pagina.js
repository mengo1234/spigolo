// La parte di muri-telefono.mjs che gira nella pagina: otto muri, da vicino e di sbieco, coi rilievi interi e con quelli stretti.
import * as THREE from 'three'
import { FOGLI } from '../src/disegni-misure.js'
import { foglioArrivato, muratura, rilievoMuri, risaliMuri } from '../src/disegni.js'
import { fissa } from '../src/edifici-livelli.js'
import { peso as peso_, rifacibile } from '../src/magazzino.js'
import { inverno } from '../src/ombre.js'
import { Guardia } from '../src/guardia.js'
import { StoffeTelefono } from '../src/stoffe-telefono.js'
const LATO = 768, giro = () => new Promise((f) => setTimeout(f, 60))
export async function gira(dove) {
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }), gl = r.getContext(), n = fissa(); r.setSize(LATO, LATO, false); r.toneMapping = THREE.ACESFilmicToneMapping
  const G = new Guardia(r), presto = rilievoMuri(), tele = new StoffeTelefono(G, [rilievoMuri]); r.domElement.addEventListener('webglcontextlost', risaliMuri)
  const S = new THREE.Scene(), sole = new THREE.DirectionalLight(0xfff0dc, 3); sole.position.set(-3, 5, 4); S.add(sole, new THREE.HemisphereLight(0xbfd6f2, 0xd9dde2, 1.2)); S.background = new THREE.Color(0x9db4cc)
  const m = inverno(muratura()) // vestito per l'inverno, come nel gioco: è lì che prende la trama
  const STRATO = [0, 1, 2, 3, 4, 10, 11, 12]; STRATO.forEach((st, i) => { const g = new THREE.PlaneGeometry(1.9, 1.9), q = g.attributes.position.count; g.setAttribute('strato', new THREE.BufferAttribute(new Float32Array(q).fill(st), 1)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(q * 3).fill(1), 3)); for (let k = 0; k < q; k++) g.attributes.uv.setXY(k, g.attributes.uv.getX(k) * 1.7 - .4, g.attributes.uv.getY(k) * 1.7 - .4) /* oltre il bordo: si deve ripetere */; const o = new THREE.Mesh(g, m); o.position.set(i % 4 * 2 - 3, i < 4 ? 1 : -1, 0); S.add(o) })
  for (let k = 0; k < FOGLI.length; k++) { const d = await Promise.all(['_c', '_r'].map(async (z) => { const b = await createImageBitmap(await fetch(dove + FOGLI[k] + z + '.webp').then((q) => { if (!q.ok) throw Error(q.url); return q.blob() }), { resizeWidth: n, resizeHeight: n, imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = new OffscreenCanvas(n, n), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return new Uint8Array(x.getImageData(0, 0, n, n).data.buffer) })); foglioArrivato(k, ...d) }
  const cam = [[0, 0, 7, 40], [-3, 1, 1.1, 60], [5.5, -1, 1.6, 50]].map(([x, y, z, a], i) => { const c = new THREE.PerspectiveCamera(a, 1, .05, 50); c.position.set(x, y, z); c.lookAt(i === 2 ? 1 : x, y, 0); return c })
  const foto = () => cam.map((c) => { r.render(S, c); const D = new Uint8Array(LATO * LATO * 4); gl.readPixels(0, 0, LATO, LATO, gl.RGBA, gl.UNSIGNED_BYTE, D); return D }), diverso = (A, B) => A.map((a, i) => { let e = 0, x = 0; for (let k = 0; k < a.length; k += 4) { const d = Math.max(Math.abs(a[k] - B[i][k]), Math.abs(a[k + 1] - B[i][k + 1]), Math.abs(a[k + 2] - B[i][k + 2])); e += d; x = Math.max(x, d) } return [+(e / (a.length / 4)).toFixed(3), x] })
  const peso = () => __libro.conto().generi.immagine, piatta = rilievoMuri().value, intere = foto(), scatto = r.domElement.toDataURL('image/png'), mb = [peso()]
  { const d = piatta.userData.strati, vere = d.slice(); d.forEach((q, k) => { d[k] = new Uint8Array(q.length).fill(128); piatta.addLayerUpdate(k) }); piatta.needsUpdate = true; var senza = diverso(intere, foto()); vere.forEach((q, k) => { d[k] = q; piatta.addLayerUpdate(k) }); piatta.needsUpdate = true; foto() } // se togliendo il rilievo non cambia niente, la prova non guarda niente
  tele.passo(); await tele.lavoro; const stretta = !!rilievoMuri().value.isExternalTexture, conta = Math.round(peso_(rilievoMuri().value) / 1048576), strette = foto(); mb.push(peso()); const guai = gl.getError() || rifacibile(rilievoMuri().value)
  const X = gl.getExtension('WEBGL_lose_context'); X.loseContext(); for (let i = 0; i < 50 && !gl.isContextLost(); i++) await giro(); await giro(); const torna = rilievoMuri().value === piatta; X.restoreContext(); for (let i = 0; i < 50 && gl.isContextLost(); i++) await giro(); await giro(); G.ripristina(); const subito = diverso(intere, foto()); tele.passo(); await tele.lavoro; const dopo = diverso(strette, foto())
  return { conta, presto: presto === null, senza, stretta, mb, guai, confronto: diverso(intere, strette), torna, subito, dopo, fatte: tele.fatte, foto: scatto }
}
