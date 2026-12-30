// I programmi della pagina sono nati davvero? «Finito» non basta: uno rifiutato dalla scheda (troppe immagini, un errore) finisce subito, e chi lo usa sparisce senza dire niente.
// Va mandata nella pagina: await p.evaluate(programmiNati). Torna i rifiutati e quante immagini legge il più carico, contro il massimo della scheda.
export function programmiNati() {
  const TETTO = 15 // una scheda ne legge 16 per programma: un posto resta libero, se no la prossima immagine aggiunta fa sparire qualcuno
  const s = globalThis.__s?.scena, r = s?.r ?? globalThis.ST?.r, g = r.getContext(), tipi = new Set(Object.getOwnPropertyNames(WebGL2RenderingContext).filter((k) => /SAMPLER_(2D|3D|CUBE)/.test(k) && !/BINDING/.test(k)).map((k) => g[k])), rotti = [...(s?.guardia?.rotti ?? [])], conti = []
  for (const w of r.info.programs) {
    const p = w.program; if (!p || !g.isProgram?.(p) || !w.isReady()) continue; const L = g.getAttachedShaders(p) ?? [], testo = L.map((x) => g.getShaderSource(x) ?? '').join('\n'), nome = /tinteT/.test(testo) ? 'persone' : w.name || w.type
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { rotti.push({ chi: nome, detto: [g.getProgramInfoLog(p), ...L.map((x) => g.getShaderInfoLog(x))].filter(Boolean).join(' ').slice(0, 600) }); continue }
    const nei = new Set(L.filter((x) => g.getShaderParameter(x, g.SHADER_TYPE) === g.FRAGMENT_SHADER).flatMap((x) => [...(g.getShaderSource(x) ?? '').matchAll(/uniform\s+(?:\w+\s+)?[iu]?sampler\w+\s+([^;]+);/g)]).flatMap((m) => m[1].split(',').map((q) => q.trim().replace(/\s*\[.*/, '')))) // il tetto vale per i pixel: chi sta solo nei vertici ha 16 posti suoi
    let n = 0; const quali = []; for (let i = 0, t = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < t; i++) { const u = g.getActiveUniform(p, i); if (tipi.has(u.type) && nei.has(u.name.replace(/\[.*/, ''))) { n += u.size; quali.push(u.name + (u.size > 1 ? '×' + u.size : '')) } } conti.push({ nome, n, quali })
  }
  conti.sort((a, b) => b.n - a.n); return { rotti: g.isContextLost() ? [] : rotti, provati: conti.length, massimo: g.getParameter(g.MAX_TEXTURE_IMAGE_UNITS), piu: conti[0], troppo: conti.filter((c) => c.nome === 'persone' && c.n > TETTO), pieni: [...new Set(conti.filter((c) => c.nome !== 'persone' && c.n > TETTO).map((c) => c.nome + ' ' + c.n + ' ' + c.quali))], persone: conti.find((c) => c.nome === 'persone') }
}
