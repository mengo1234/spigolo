// Registratore per le prove (spigolo-dispetti.mjs): gira nel filo dell'audio, quindi un quadro lento non gli fa perdere niente. Manda pezzi da 4096 campioni col loro posto nel tempo.
registerProcessor('nastro', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(4096) }
  process([I]) {
    const o = currentFrame % 4096
    if (I[0]) this.b.set(I[0], o); else this.b.fill(0, o, o + 128)
    if (o === 3968) { this.port.postMessage([(currentFrame - o) / 4096, this.b]); this.b = new Float32Array(4096) }
    return true
  }
})
