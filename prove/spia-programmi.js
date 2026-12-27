// Da mettere nella pagina prima del gioco (prove/avvio-pc.mjs con SPIA=1): quanto ci mette ogni programma della scheda, e quale chiamata tiene ferma la pagina.
(() => {
  const G = WebGL2RenderingContext.prototype, FATTO = 0x91B1, vivi = new Map(), L = (window.__spia = { lenti: [], ferme: [], testi: {} }), nomi = new WeakMap(); let n = 0
  const shaderSource = G.shaderSource, attachShader = G.attachShader, linkProgram = G.linkProgram, chiedi = G.getProgramParameter, testo = new WeakMap()
  G.shaderSource = function (s, t) { testo.set(s, t); return shaderSource.call(this, s, t) }
  G.attachShader = function (p, s) { const q = nomi.get(p) ?? { id: ++n, t: [] }; q.t.push(testo.get(s) ?? ''); nomi.set(p, q); return attachShader.call(this, p, s) }
  G.linkProgram = function (p) { const q = nomi.get(p); if (q) { q.gl = this; q.da = performance.now(); q.nome = (q.t.join('\n').match(/#define SHADER_NAME (\S+)/) ?? [])[1]; vivi.set(p, q) } return linkProgram.call(this, p) }
  const guarda = () => { const t = performance.now(); for (const [p, q] of vivi) if (chiedi.call(q.gl, p, FATTO)) { vivi.delete(p); const ms = t - q.da; const lungo = q.t.join('').length; if (ms > 1500 || lungo > 2e5) { L.testi[q.id] = q.t; console.log(`SPIA pronto ${q.id} ${q.nome} dopo ${ms.toFixed(0)} ms (${(lungo / 1e3) | 0} mila lettere, chiesto a ${(q.da / 1e3).toFixed(1)} s, in attesa ${vivi.size})`) } } setTimeout(guarda, 30) }; guarda()
  for (const k of Object.getOwnPropertyNames(G)) { const d = Object.getOwnPropertyDescriptor(G, k); if (typeof d.value !== 'function' || k === 'constructor') continue; const vera = d.value
    G[k] = function (...a) { const t = performance.now(), r = vera.apply(this, a), ms = performance.now() - t; if (ms > 250) { const q = nomi.get(a[0]) ?? nomi.get(window.__usato); if (q) L.testi[q.id] = q.t; console.log(`SPIA ferma ${ms.toFixed(0)} ms in ${k} programma ${q?.id ?? '?'} ${q?.nome ?? ''} (a ${(t / 1e3).toFixed(1)} s, ancora in attesa ${[...vivi.values()].map((v) => v.id + ':' + v.nome).slice(0, 12).join(' ')})`) } if (k === 'useProgram') window.__usato = a[0]; return r } }
})()
