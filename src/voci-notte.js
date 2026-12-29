// Le voci della notte, fatte al momento come gli altri suoni del gioco: ululati con l'eco, ringhi, il cuore che rallenta.
/** Un ululato: la nota sale, resta, scivola giù; l'eco delle montagne lo ripete. lontano 0..1. */
export function ulula(suono, quando = 0, nota = 1, lontano = 0.5) {
  const c = suono.c; if (!c) return
  const t = c.currentTime + quando, dura = 2.9 + 0.7 * Math.random(), o = c.createOscillator(), s = c.createOscillator(), vib = c.createOscillator(), vg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain(), eco = c.createDelay(1), ritorno = c.createGain(), pan = c.createStereoPanner()
  o.type = 'sawtooth'; s.type = 'sine'; for (const q of [o, s]) { q.frequency.setValueAtTime(265 * nota, t); q.frequency.exponentialRampToValueAtTime(545 * nota, t + 0.55); q.frequency.setValueAtTime(545 * nota, t + dura * 0.5); q.frequency.exponentialRampToValueAtTime(455 * nota, t + dura * 0.8); q.frequency.exponentialRampToValueAtTime(290 * nota, t + dura) }
  vib.frequency.value = 5.2; vg.gain.value = 7; vib.connect(vg); vg.connect(o.frequency); vg.connect(s.frequency); f.type = 'bandpass'; f.frequency.value = 780 - 260 * lontano; f.Q.value = 1.1
  const vol = 0.2 * (1 - 0.6 * lontano); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.4); g.gain.setValueAtTime(vol, t + dura * 0.7); g.gain.exponentialRampToValueAtTime(0.0006, t + dura)
  eco.delayTime.value = 0.42; ritorno.gain.value = 0.34 + 0.2 * lontano; pan.pan.value = Math.random() * 1.4 - 0.7; o.connect(f); s.connect(f); f.connect(g); g.connect(pan); g.connect(eco); eco.connect(ritorno); ritorno.connect(eco); ritorno.connect(pan); pan.connect(suono.g)
  for (const q of [o, s, vib]) { q.start(t); q.stop(t + dura + 0.05) } setTimeout(() => { pan.disconnect(); ritorno.disconnect() }, (quando + dura + 4) * 1000)
}
/** Un ringhio basso che gorgoglia. */
export function ringhia(suono, quando = 0, dura = 0.9, vol = 0.2) {
  const c = suono.c; if (!c) return
  const t = c.currentTime + quando, o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(), f = c.createBiquadFilter(), base = 72 + 26 * Math.random()
  o.type = 'sawtooth'; o.frequency.setValueAtTime(base, t); o.frequency.linearRampToValueAtTime(base * 1.35, t + dura * 0.6); o.frequency.linearRampToValueAtTime(base * 0.8, t + dura); m.frequency.value = 27 + 8 * Math.random(); mg.gain.value = vol * 0.5; f.type = 'lowpass'; f.frequency.value = 900
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.08); g.gain.setValueAtTime(vol, t + dura * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + dura); m.connect(mg); mg.connect(g.gain); o.connect(f); f.connect(g); g.connect(suono.g); o.start(t); m.start(t); o.stop(t + dura); m.stop(t + dura)
}
/** Il cuore che rallenta. */
export function cuore(suono, vol = 0.3) { if (!suono.c) return; suono.nota(52, 0.16, vol); suono.nota(44, 0.2, vol * 0.8, 0.22) }
