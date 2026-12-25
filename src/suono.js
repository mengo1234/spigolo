// Vento, lamine e segnali, generati al volo.
export class Suono {
  avvia() {
    if (this.c) return this.c.resume()
    const c = this.c = new AudioContext(), n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let p = 0
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; p = (p + 0.03 * w) / 1.03; d[i] = w * 0.35 + p * 5 }
    this.g = c.createGain(); this.g.gain.value = 1; this.g.connect(c.destination)
    const r = (tipo, f, q) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = 0.8 + Math.random() * 0.4; const k = c.createBiquadFilter(); k.type = tipo; k.frequency.value = f; k.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(k).connect(g).connect(this.g); s.start(); return { k, g } }
    this.vento = r('lowpass', 400, 0.6); this.neve = r('bandpass', 2600, 0.7)
  }
  scia(v, spigolo, sbando) {
    if (!this.c) return; const t = this.c.currentTime, q = Math.min(1, v / 18)
    this.vento.g.gain.setTargetAtTime(0.015 + q * q * 0.16, t, 0.2); this.vento.k.frequency.setTargetAtTime(260 + q * 900, t, 0.2)
    this.neve.g.gain.setTargetAtTime(q * (0.012 + Math.abs(spigolo) / 60 * 0.05 + sbando * 0.2), t, 0.06); this.neve.k.frequency.setTargetAtTime(3400 - sbando * 1900, t, 0.08)
  }
  ferma() { if (!this.c) return; for (const r of [this.vento, this.neve]) r.g.gain.setTargetAtTime(0, this.c.currentTime, 0.3) }
  nota(f = 660, dur = 0.16, vol = 0.14, quando = 0) { if (!this.c) return; const t = this.c.currentTime + quando, o = this.c.createOscillator(), g = this.c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(this.g); o.start(t); o.stop(t + dur + 0.05) }
  /** Il tonfo di una caduta o di uno scontro. */
  botta() { this.nota(120, 0.28, 0.3); this.nota(74, 0.4, 0.25, 0.04) }
  bene() { this.nota(784); this.nota(1175, 0.24, 0.12, 0.09) }
  correggi() { this.nota(392, 0.2, 0.16) }
}
