// Dentro il gioco: registra una discesa vera a tempo finto (25 ms per fotogramma). Di ogni istante tiene le immagini di partenza (poco fini, con la camera spostata), la profondità,
// come si muovono camera, corpo e altri, e l'immagine vera: quella piena e quella disegnata con 16 campioni per punto. Le usa prove/ricostruzione.mjs.
import * as THREE from 'three'
import { Finitura } from '/src/finitura.js'
import { PassiCorpo } from '/src/passi-corpo.js'
import { PassiAltri } from '/src/passi-altri.js'

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r }, dormi = (ms) => new Promise((f) => setTimeout(f, ms))
const banco = {}, orologio = performance.now.bind(performance)

/** modi: [{ n: nome, k: quante volte più piccola, piu: quanto più fini le trame, campioni }] */
export async function cattura({ posto, quanti = 40, dt = 25, attesa = 4000, modi, porta = 5417 }) {
  const s = __s.scena, S = __s.S, r = s.r, gl = r.getContext(), raf = window.requestAnimationFrame; s.bloccaQualita = true; if (s.scelta !== 'ultra') s.scegli('ultra'); s.risoluzione = 1; s.ingrandimento('spento'); s.applica(true)
  const [base, chi] = posto.split('+'); await __giro.vai(base); await dormi(attesa)
  if (chi === 'altri') { // dietro a qualcuno che scia, vicino
    let L = S.gente.lista.filter((n) => n.vivo && n.stato === 'scia'), P = L.map((n) => [n.x, n.z]); await dormi(400); const Q = L.map((n, i) => ({ n, x: n.x, z: n.z, dx: n.x - P[i][0], dz: n.z - P[i][1] })).filter((q) => Math.hypot(q.dx, q.dz) > 0.8 && Math.hypot(q.dx, q.dz) < 12)
    const vicini = (q) => Q.filter((o) => Math.hypot(o.x - q.x, o.z - q.z) < 25).length; Q.sort((a, b) => vicini(b) - vicini(a)); const q = Q[0]; if (!q) return { errore: 'nessuno scia' }
    const l = Math.hypot(q.dx, q.dz); S.giro.vai(q.x - q.dx / l * 5 + q.dz / l * 1.6, q.z - q.dz / l * 5 - q.dx / l * 1.6, Math.atan2(q.dx, -q.dz)); S.d.v = l / 0.4; s.salta = true; await dormi(1200)
  }
  const W = r.domElement.width, H = r.domElement.height, ws = new WebSocket(`ws://127.0.0.1:${porta}`); ws.binaryType = 'arraybuffer'; await new Promise((a, b) => { ws.onopen = a; ws.onerror = () => b(new Error('server')) })
  const bersaglio = (w, h) => { const t = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'RGBA8'; t.isXRRenderTarget = true; return t }
  const fin = (n, campioni) => { const f = banco[n] ??= new Finitura(r); f.pronta = true; f.campioni = campioni; return f }, vera = s.finitura, nitida = s.nitida
  const tutti = modi.map((m) => { const w = Math.round(W / m.k), h = Math.round(H / m.k); return { ...m, w, h, quadro: bersaglio(w, h), fin: fin(m.n, m.campioni ?? 4), S: new THREE.Vector2(), giro: Math.max(8, Math.round(8 * m.k ** 2)) } })
  const intero = bersaglio(W, H), finV = fin('vera', 4), finS = finV, fitti = [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]
  const prof = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform highp sampler2D t; void main(){ gl_FragColor=vec4(texelFetch(t,ivec2(gl_FragCoord.xy),0).r,0.,0.,1.); }', depthTest: false, depthWrite: false, toneMapped: false }); prof.userData.insieme = [0, 0]
  const tela = new THREE.Mesh(s.finitura.tela.geometry, prof), scenaP = new THREE.Scene(), occhio = new THREE.Camera(); tela.frustumCulled = false; scenaP.add(tela)
  const leggi = (t, w, h) => { r.setRenderTarget(t); const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a }
  const profondo = (fondo, w, h) => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, format: THREE.RGBAFormat, depthBuffer: false }); prof.uniforms.t.value = fondo; const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(t); r.render(scenaP, occhio); r.shadowMap.autoUpdate = au; const a = new Float32Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, a); t.dispose(); const b = new Float32Array(w * h); for (let i = 0; i < b.length; i++) b[i] = a[i * 4]; return b }
  const passi = new PassiCorpo(), altri = new PassiAltri(), PV = new THREE.Matrix4(), righe = [], tempi = []; let k = 0, vale = false, fatto = false, manda = Promise.resolve(), pesi = null
  const proto = Object.getPrototypeOf(s).ritrae, finto = (o, poi) => ({ foto: {}, tempo: true, vale: true, H, quadro: o.quadro, w: o.w, h: o.h, W: o.w / 2 ** o.bias, sposta(c) { const e = c.projectionMatrix.elements; this.e = [e[8], e[9]]; e[8] -= 2 * o.S.x / o.w; e[9] -= 2 * o.S.y / o.h }, mostra(c, colori, fondo, ...x) { const e = c.projectionMatrix.elements; e[8] = this.e[0]; e[9] = this.e[1]; poi(c, fondo, ...x) } })
  for (let i = 0; i < 40; i++) { for (let j = 0; j < 20; j++) altri.cerca(s.ap.scena, s.tu.gruppo); await dormi(20) } // chi si muove si riconosce prima di cominciare
  const una = () => {
    const t1 = orologio(), pezzi = []; let riga = null
    tutti.forEach((m, j) => {
      const i = k % m.giro; m.S.set(halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5); s.finitura = m.fin; m.bias = Math.log2(1 / m.k) - (m.piu ?? 0)
      s.nitida = finto(m, (c, fondo, tu, su, corpo, scena) => {
        if (!riga) { const parti = tu ? passi.passo(corpo, c, PV, vale) : 0, loro = altri.passo(scena, c, PV, vale, corpo.gruppo), a = (v) => v.toArray(); riga = { mondo: a(c.matrixWorld), inversa: a(c.matrixWorldInverse), proiezione: a(c.projectionMatrix), near: c.near, far: c.far, tu: tu && a(tu), su: su && a(su), parti, A: passi.a.slice(0, parti).map(a), B: passi.b.slice(0, parti).map(a), M: passi.m.slice(0, parti).map(a), loro, dati: [...altri.dati.subarray(0, loro * 37)], S: {} }; PV.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); vale = true }
        riga.S[m.n] = m.S.toArray(); pezzi.push(leggi(m.quadro, m.w, m.h)); if (m.fondo !== false) pezzi.push(new Uint8Array(profondo(fondo, m.w, m.h).buffer))
      }); proto.call(s) })
    { s.finitura = finV; const o = { quadro: intero, w: W, h: H, S: new THREE.Vector2(), bias: 0 }; s.nitida = finto(o, () => pezzi.push(leggi(intero, W, H))); proto.call(s) }
    { const somma = new Uint16Array(W * H * 4), o = { quadro: intero, w: W, h: H, S: new THREE.Vector2(), bias: -1 }; s.finitura = finS; for (const [x, y] of fitti) { o.S.set(x, y); s.nitida = finto(o, () => { const a = leggi(intero, W, H); for (let i = 0; i < a.length; i++) somma[i] += a[i] }); proto.call(s) } const b = new Uint8Array(W * H * 4); for (let i = 0; i < b.length; i++) b[i] = (somma[i] + 2) >> 2; pezzi.push(b) }
    righe.push(riga); pesi = pezzi.map((p) => p.length); const tot = pesi.reduce((a, b) => a + b, 0), tutto = new Uint8Array(tot); let o = 0; for (const p of pezzi) { tutto.set(p, o); o += p.length } ws.send(tutto); k++; tempi.push(Math.round(orologio() - t1)); fatto = true
  }
  let ciclo = null; const t0 = orologio(); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { ciclo = f; return 0 } return raf(f) }; while (!ciclo) await dormi(5)
  let ora = orologio(); let da = orologio(); performance.now = () => ora + Math.min(dt * 0.9, orologio() - da) // dentro il fotogramma il tempo passa: chi lavora «al massimo tre millisecondi» deve accorgersene
  try {
    s.ritrae = function () { if (this.modo === 'libero') una(); else proto.call(this) }
    for (let giri = 0; k < quanti && giri < quanti * 3; giri++) { ora += dt; da = orologio(); ciclo(ora); while (ws.bufferedAmount > 2e8) await dormi(5); await dormi(0) }
  } finally { delete performance.now; delete s.ritrae; s.finitura = vera; s.nitida = nitida; window.requestAnimationFrame = raf; r.setRenderTarget(null); raf(ciclo) }
  while (ws.bufferedAmount) await dormi(10); ws.send(JSON.stringify({ posto, W, H, dt, modi: tutti.map(({ n, k, piu, campioni, w, h, fondo }) => ({ n, k, piu, campioni, w, h, fondo })), pesi, righe })); await dormi(200); ws.close(); for (const m of tutti) m.quadro.dispose(); intero.dispose()
  return { fatti: k, tempi: tempi.join(' '), secondi: Math.round((orologio() - t0) / 1000), mobili: [...altri.mobili].map(([o, r]) => { let su = o; const nomi = []; while (su && su.parent) { nomi.push(su.name || su.type); su = su.parent } return `${o.isInstancedMesh ? 'serie ' + o.count : 'maglia'} ${nomi.slice(0, 4).join('<')} ${[o.material].flat()[0].name || [o.material].flat()[0].type} calma ${r.calma}` }), loro: righe.map((q) => q.loro) }
}
