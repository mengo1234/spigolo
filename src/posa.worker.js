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

// Il modello ha dentro un suo filtro che leviga i punti in base al tempo fra due immagini: sui movimenti piccoli aggiunge
// 70-90 ms. I tempi che riceve qui sono lontanissimi fra loro (un'ora), così il filtro non leviga niente: ci pensa
// src/segui.js, che da fermo è altrettanto calmo e non ritarda. Contano solo crescenti, quindi il riconoscimento non cambia.
const ORA = 3.6e6
let giro = 0
const leggi = (immagine) => modello.detectForVideo(immagine, ++giro * ORA)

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
    for (let i = 0; i < 10; i++) leggi(foto)
    foto.close()
  } catch { /* si scalderà con i primi fotogrammi veri */ }
}

/** Una lettura: `scatto` è l'ora assoluta (ms) in cui la fotocamera ha preso l'immagine. */
function riconosci(immagine, scatto, diretta = false) {
  const inizio = performance.timeOrigin + performance.now(); let r = null
  const largo = immagine.displayWidth ?? immagine.width, alto = immagine.displayHeight ?? immagine.height
  try { r = leggi(immagine) } catch (e) { self.postMessage({ tipo: 'avviso', testo: String(e?.message ?? e) }) }
  immagine.close()
  const fine = performance.timeOrigin + performance.now()
  self.postMessage({ tipo: 'posa', punti: r?.landmarks?.[0] ?? null, mondo: r?.worldLandmarks?.[0] ?? null, aspetto: largo / alto, scatto, inizio, fine, ms: fine - inizio, diretta })
}

// ── La via diretta: le immagini arrivano qui dalla fotocamera senza passare dalla pagina, che può essere occupata a disegnare.
let flusso = 0, scarto = null, minimo = Infinity
const respira = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r() }; c.port2.postMessage(0) })
async function segui(lettore) {
  const mio = ++flusso; let ultima = null, sveglia = null, finito = false; minimo = Infinity
  const raccogli = async () => { // si tiene solo l'immagine più nuova
    try { for (;;) { const { value, done } = await lettore.read(); if (done || mio !== flusso) { value?.close(); break } ultima?.close(); ultima = value; minimo = Math.min(minimo, performance.timeOrigin + performance.now() - value.timestamp / 1000); sveglia?.() } } catch { /* fotocamera spenta */ }
    finito = true; sveglia?.(); if (mio !== flusso) lettore.cancel().catch(() => {})
  }
  raccogli()
  while (mio === flusso) {
    if (!ultima) { if (finito) break; await new Promise((r) => { sveglia = r }); sveglia = null; continue }
    if (!modello || occupato) { await respira(); await new Promise((r) => setTimeout(r, 30)); continue }
    const f = ultima; ultima = null
    if (f.rotation || f.flip) { f.close(); self.postMessage({ tipo: 'storta' }); break } // immagine da raddrizzare: ci pensa la pagina
    const ora = performance.timeOrigin + performance.now(), t = f.timestamp / 1000
    // L'ora dello scatto: la dice la pagina (scarto); se non la sa, si conta dall'arrivo più svelto visto finora.
    let scatto = scarto === null ? NaN : t + scarto; if (!(scatto <= ora + 2 && scatto > ora - 300)) scatto = t + minimo
    riconosci(f, scatto, true)
    await respira() // lascia arrivare l'immagine scattata nel frattempo
  }
  ultima?.close()
}

self.onmessage = async ({ data }) => {
  if (data.tipo === 'carica') {
    occupato = true
    try { await carica({ ...data, tipo: data.modello }); self.postMessage({ tipo: 'pronto', modello: data.modello, delegato: data.delegato }) }
    catch (e) { self.postMessage({ tipo: 'errore', testo: `${data.delegato}: ${e?.message ?? e}` }) }
    occupato = false
  } else if (data.tipo === 'flusso') { scarto = data.scarto; segui(data.immagini.getReader()) }
  else if (data.tipo === 'scarto') scarto = data.scarto
  else if (data.tipo === 'basta') { flusso++; self.postMessage({ tipo: 'saltato' }) }
  else if (data.tipo === 'daCapo') { if (modello && !occupato) leggi(new ImageData(64, 64)) } // un'immagine vuota: perde chi seguiva e alla prossima ricomincia dalla ricerca
  else if (data.tipo === 'fotogramma') {
    if (!modello || occupato) { data.immagine.close(); self.postMessage({ tipo: 'saltato' }); return }
    riconosci(data.immagine, data.scatto)
  }
}
