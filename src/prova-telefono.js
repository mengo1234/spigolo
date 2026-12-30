// La prova del telefono vero: si apre il gioco con ?provatelefono, si tocca «Inizia» e per un minuto guarda da sola quattro posti; alla fine restano i numeri grandi, da fotografare.
//   ?provatelefono              quattro posti, un minuto, col livello che il gioco sceglie da solo
//   ?provatelefono&livello=alta lo stesso con un livello fisso      ?provatelefono&minuti=15  a caldo: gli stessi posti in giro, una riga al minuto
// Niente esce dal telefono e niente resta: i progressi di chi gioca non si toccano (main.js non salva mentre `io.prova`).
const dormi = (ms) => new Promise((f) => setTimeout(f, ms)), quale = (v, k) => (v.length ? [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(v.length * k))] : 0), v1 = (n, k = 1) => n.toFixed(k).replace('.', ',')
export const chiesta = (dove = location.search) => new URLSearchParams(dove).has('provatelefono')

/** Da una fila di fotogrammi {t, c, g} ai numeri che contano. `uno`: il punto più basso, cioè l'1% peggiore. scatti: quanti fotogrammi hanno superato 50 ms. */
export function riassumi(q) {
  const t = q.map((o) => o.t).filter((v) => v > 0), n = t.length, somma = t.reduce((a, b) => a + b, 0), g = q.map((o) => o.g).filter((v) => v > 0), peggio = [...t].sort((a, b) => b - a).slice(0, Math.max(1, Math.round(n / 100)))
  if (!n) return { fps: 0, uno: 0, ms: 0, p95: 0, scatti: 0, lungo: 0, cpu: 0, gpu: 0, irregolari: 0 }
  const m = quale(t, 0.5) // il ritmo: quanti fotogrammi durano almeno mezzo giro più degli altri
  return { fps: 1000 * n / somma, uno: 1000 * peggio.length / peggio.reduce((a, b) => a + b, 0), ms: m, p95: quale(t, 0.95), scatti: t.filter((v) => v > 50).length, lungo: Math.max(...t), cpu: quale(q.map((o) => o.c), 0.5), gpu: quale(g, 0.5), irregolari: 100 * t.filter((v) => v > m * 1.5).length / n }
}

/** I quattro posti. Ognuno mette in piedi la scena e torna, se serve, che cosa fare a ogni passo. */
export const POSTI = {
  Pista: (S, M) => { const i = M.impianti.find((q) => q.nome.startsWith('Saxner')) ?? M.impianti[0]; S.giro.parti(i); S.d.v = 8; return () => { S.d.immune = 1 } },
  Paese: (S, M) => { // davanti al gruppo di case più fitto, nel punto più libero attorno
<<<<<<< HEAD
    const C = M.case.filter((q) => q.p).map(({ p }) => (Array.isArray(p) ? p : [p.x, p.z])), lontano = (a, x, z) => Math.hypot(a[0] - x, a[1] - z), vicine = C.map((a) => C.filter((b) => lontano(b, ...a) < 60)), g = vicine.sort((a, b) => b.length - a.length)[0]
    const cx = g.reduce((t, q) => t + q[0], 0) / g.length, cz = g.reduce((t, q) => t + q[1], 0) / g.length; let meglio = null
    for (let k = 0; k < 24; k++) for (const r of [26, 36, 48]) { const x = cx + Math.cos(k * 0.2618) * r, z = cz + Math.sin(k * 0.2618) * r, d = Math.min(...C.map((a) => lontano(a, x, z))); if (!meglio || Math.min(d, 14) * 10 - r > meglio.v) meglio = { x, z, v: Math.min(d, 14) * 10 - r } }
=======
    const C = M.paese.edifici.map((e) => [e.x, e.z]), lontano = (a, x, z) => Math.hypot(a[0] - x, a[1] - z), vicine = C.map((a) => C.filter((b) => lontano(b, ...a) < 60)), g = vicine.sort((a, b) => b.length - a.length)[0]
    const cx = g.reduce((t, q) => t + q[0], 0) / g.length, cz = g.reduce((t, q) => t + q[1], 0) / g.length; let meglio = null
    for (let k = 0; k < 24; k++) for (const r of [26, 36, 48]) { const x = cx + Math.cos(k * 0.2618) * r, z = cz + Math.sin(k * 0.2618) * r, d = Math.min(...C.map((a) => lontano(a, x, z))); if (!meglio || Math.min(d, 18) * 10 - r > meglio.v) meglio = { x, z, v: Math.min(d, 18) * 10 - r } }
>>>>>>> 9973f7a3e62e5435bfdff89473a4eadd9fa657e5
    S.giro.vai(meglio.x, meglio.z, Math.atan2(cx - meglio.x, meglio.z - cz) - 0.3); return gira(S, 0.06) },
  Festa: (S) => { const L = S.R.extra.festa.posti, q = L.find((o) => o.nome.startsWith('Ratsch')) ?? L[0], x = q.x + Math.sin(2.4) * 10, z = q.z - Math.cos(2.4) * 10; S.giro.vai(x, z, Math.atan2(q.x - x, z - q.z)); return gira(S, 0.08) },
  Bosco: (S) => { S.giro.vai(-538, -500, Math.PI / 3); return gira(S, 0.1) },
}
const gira = (S, v) => (dt) => { S.d.rotta += v * dt; S.d.v = 0 }

/** Mette in fila i tempi di ogni fotogramma: t fra uno e l'altro, c il lavoro del processore, g quello della scheda (0 dove il browser non lo dice). */
export function cronaca(scena) {
  const raf = window.requestAnimationFrame.bind(window), F = { q: [], via: false }; let prima = 0
  window.requestAnimationFrame = (f) => raf(f.name !== 'ciclo' ? f : (t) => {
    const n = scena.r.info.render.frame, a = performance.now(); f(t); const c = performance.now() - a
    if (scena.r.info.render.frame === n) { F.salta = (F.salta ?? 0) + c; return } // questo giro dello schermo non ha disegnato: è il passo regolare, non un fotogramma
    if (F.via && prima) F.q.push({ t: t - prima, c, g: scena.crono?.ms ?? 0 }); prima = t
  })
  return F
}

export async function provaTelefono({ scena, S, avvia }) {
  const Q = new URLSearchParams(location.search), minuti = Math.min(60, Math.max(0, +Q.get('minuti') || 0)), fisso = Q.get('livello')
  const E = document.createElement('section'); E.id = 'provaTelefono'; const stile = document.createElement('style')
  stile.textContent = `#provaTelefono{position:fixed;inset:0;z-index:9999;color:#fff;font:600 17px/1.35 Barlow,system-ui,sans-serif;pointer-events:none;padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));display:flex;flex-direction:column;box-sizing:border-box;overflow:auto}
#provaTelefono.piena{background:#14202f;pointer-events:auto}#provaTelefono h2{margin:0 0 6px;font-size:25px}#provaTelefono p{margin:0 0 10px}#provaTelefono .ora{align-self:center;margin-top:auto;background:#14202fd9;padding:8px 16px;border-radius:12px;font-variant-numeric:tabular-nums}
#provaTelefono table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;font-size:16px}#provaTelefono th{font-size:13px;text-align:right;color:#a9bdd3;font-weight:600}#provaTelefono td{text-align:right;padding:5px 0 5px 6px;border-top:1px solid #ffffff2b}#provaTelefono tr>:first-child{text-align:left;padding-left:0}#provaTelefono td b{font-size:21px}
#provaTelefono button{font:700 20px Barlow,system-ui;min-height:54px;border:0;border-radius:14px;background:#ffc62b;color:#14202f;padding:0 22px;margin-top:12px}#provaTelefono small{display:block;font-size:13.5px;color:#c9d6e4;margin-top:10px;line-height:1.45;overflow-wrap:anywhere}`
  document.head.append(stile); document.body.append(E)
  const piena = (html) => { E.className = 'piena'; E.innerHTML = html }, dice = (t) => { E.className = ''; E.innerHTML = '<div class="ora"></div>'; E.firstChild.textContent = t }
  piena(`<h2>Prova del telefono</h2><p>${minuti ? `Dura ${minuti} minuti` : 'Dura un minuto'} e fa tutto da sola. Lascia lo schermo acceso e non toccare niente. Alla fine fotografa i numeri.</p><button>Inizia</button>`)
  await new Promise((si) => { E.querySelector('button').onclick = si })
  if (fisso) scena.scegli(fisso); const T0 = performance.now(), F = cronaca(scena); avvia(); dice('Preparo la montagna')
  while (!(S()?.fase === 'scia' && !document.body.classList.contains('sipario'))) await dormi(200)
  const entrata = (performance.now() - T0) / 1000, s = S(), M = scena.ap; let ogni = null
  s.durata = 1e9; M.cielo.auto = false; M.cielo.ora(11, 0); M.cielo.meteo('sereno', 0)
  { const passo = s.giro.passo.bind(s.giro); s.giro.passo = (m, dt) => { const r = passo(m, dt); ogni?.(dt); return r } }
  const calmo = s.pilota, righe = [], misura = async (nome, secondi, dopo = 2) => {
    s.giro.salita = null; s.giro.riposo = 1e9; s.d.caduta = null; document.body.classList.remove('seggiovia'); ogni = POSTI[nome](s, M); s.pilota = nome === 'Pista' ? calmo : (d, t) => ({ ...calmo(d, t), gambe: 0, busto: 0, angolazione: 0 }); scena.salta = true; M.prepara(s.d.x, s.d.z)
    await dormi(dopo * 1000); F.q = []; F.via = true; await dormi(secondi * 1000); F.via = false
    const T = scena.r.domElement, N = scena.nitida, I = scena.r.info.render
    return { nome, ...riassumi(F.q), livello: scena.nomeQualita, tacca: scena.regola.tacca, punti: N.foto ? [N.w, N.h] : [T.width, T.height], chiamate: I.calls, triangoli: I.triangles }
  }
  const nomi = Object.keys(POSTI)
  if (!minuti) for (const n of nomi) { dice(`${n} · ${righe.length + 1} di 4`); righe.push(await misura(n, 13)) }
  else for (let k = 1; k <= minuti; k++) { dice(`Minuto ${k} di ${minuti}`); const n = nomi[(k - 1) % 4]; righe.push({ ...await misura(n, 58), nome: `${k}. ${n}` }) }
  const P = [Math.round(innerWidth * devicePixelRatio), Math.round(innerHeight * devicePixelRatio)], js = performance.memory?.usedJSHeapSize, mb = performance.getEntriesByType('resource').reduce((a, r) => a + (r.encodedBodySize || 0), 0) / 1048576
  ogni = null; s.fase = 'pausa'; window.__provaTelefono = { righe, entrata, schermo: P }
  piena(`<h2>Fatto. Fotografa questa pagina</h2><table><tr><th>Posto</th><th>fps</th><th>minimo</th><th>scatti</th><th>più lungo</th><th>processore</th><th>scheda</th></tr>${righe.map((r) => `<tr><td>${r.nome}</td><td><b>${v1(r.fps, 0)}</b></td><td>${v1(r.uno, 0)}</td><td>${r.scatti}</td><td>${v1(r.lungo, 0)} ms</td><td>${v1(r.cpu, 0)} ms</td><td>${r.gpu ? v1(r.gpu, 0) + ' ms' : '–'}</td></tr>`).join('')}</table>
<small>${righe.map((r) => `${r.nome}: ${r.livello} ${r.tacca}, ${r.punti.join('×')}, irregolari ${v1(r.irregolari)}%, ${r.chiamate} disegni, ${v1(r.triangoli / 1e6, 2)} M`).slice(0, minuti ? 4 : 9).join('<br>')}<br>Schermo ${P.join('×')} (${v1(devicePixelRatio, 2)}) · entrata in ${v1(entrata, 0)} s · letti ${v1(mb, 0)} MB${js ? ` · memoria ${Math.round(js / 1048576)} MB` : ''}<br>${scena.macchina.gpu.replace(/[<>&]/g, '')} · ${scena.macchina.nuclei} nuclei · ${navigator.deviceMemory ?? '?'} GB<br>${navigator.userAgent.replace(/[<>&]/g, '')}</small><button>Vai al gioco</button>`)
  E.querySelector('button').onclick = () => location.assign(location.pathname)
}
