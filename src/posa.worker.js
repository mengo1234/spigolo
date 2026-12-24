// Il riconoscimento del corpo gira qui, separato dal 3D, così la pista resta fluida.
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'

// La libreria invia statistiche d'uso a Google: qui può parlare solo con i file dell'app.
const chiedi = self.fetch.bind(self)
self.fetch = (u, o) => new URL(u?.url ?? u, self.location.href).origin === self.location.origin ? chiedi(u, o) : Promise.resolve(new Response('{}', { status: 200 }))
const apri = XMLHttpRequest.prototype.open
XMLHttpRequest.prototype.open = function (m, u, ...r) {
  if (new URL(u, self.location.href).origin !== self.location.origin) throw new Error('rete bloccata')
  return apri.call(this, m, u, ...r)
}
if (self.navigator.sendBeacon) self.navigator.sendBeacon = () => true

let modello = null, fileset = null, occupato = false

async function carica({ base, tipo, delegato }) {
  fileset ??= await FilesetResolver.forVisionTasks(base + 'wasm', true)
  const nuovo = await PoseLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: `${base}modelli/pose_${tipo}.task`, delegate: delegato },
    runningMode: 'VIDEO', numPoses: 1,
    minPoseDetectionConfidence: 0.6, minPosePresenceConfidence: 0.6, minTrackingConfidence: 0.6,
  })
  modello?.close()
  modello = nuovo
  try {
    const foto = await createImageBitmap(await (await chiedi(base + 'provino.jpg')).blob())
    for (let i = 0; i < 10; i++) modello.detectForVideo(foto, i + 1)
    foto.close()
  } catch { /* si scalderà con i primi fotogrammi veri */ }
}

self.onmessage = async ({ data }) => {
  if (data.tipo === 'carica') {
    occupato = true
    try { await carica({ ...data, tipo: data.modello }); self.postMessage({ tipo: 'pronto', modello: data.modello, delegato: data.delegato }) }
    catch (e) { self.postMessage({ tipo: 'errore', testo: `${data.delegato}: ${e?.message ?? e}` }) }
    occupato = false
  } else if (data.tipo === 'fotogramma') {
    if (!modello || occupato) { data.immagine.close(); self.postMessage({ tipo: 'saltato' }); return }
    const t0 = performance.now()
    let r = null
    try { r = modello.detectForVideo(data.immagine, data.t) } catch (e) { self.postMessage({ tipo: 'avviso', testo: String(e?.message ?? e) }) }
    const aspetto = data.immagine.width / data.immagine.height
    data.immagine.close()
    self.postMessage({ tipo: 'posa', punti: r?.landmarks?.[0] ?? null, mondo: r?.worldLandmarks?.[0] ?? null, aspetto, t: data.t, ms: performance.now() - t0 })
  }
}
