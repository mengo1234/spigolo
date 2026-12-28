// Le scene da fotografare: ognuna prepara il gioco, lo manda avanti e scatta.
import { attendi, banco } from '/prove/azione-banco.js'
export async function FOTO(nomi) {
  const B = await banco(), { S, d, z, metti, giri, comando, tratto, togliGente, persona, foto, corpo, scena } = B; S.gente.semina = () => false; togliGente(); const T = tratto(9) ?? tratto(0), via = (v = 7, dietro = 0) => metti(T.x - T.tx * dietro, T.z - T.tz * dietro, T.rotta, v)
  const dai = async (id) => { via(); B.passo(); z.raccogli(id, S, B.A); const g = z.armi.modelli?.[id] ?? z.armi.gruppo; await g?.userData?.pronto; await attendi(300) }, tu = (da, a = [0, 1, 0], fov = 42) => foto({ x: d.x, z: d.z, r: d.rotta, da, a, fov })
  const attesa = async (f) => { for (let i = 0; i < 160 && !f(); i++) { B.passo(); await attendi(120) } return f() }, pronto = async () => { z.panico.prepara(); await attesa(() => z.panico.pronto) }, ricercato = (n) => { for (let i = 0; i < n + 1; i++) B.vivo.manda('reato', { tipo: 'ferito', x: d.x, z: d.z, gravita: 3 }); z.carabinieri.caccia.voci.push({ t: 0, x: d.x, z: d.z, peso: n }) }
  const colpisci = (n, forza, parte, alto = parte === 'gamba' ? 0.55 : 1.2, lato = 0) => { const x = n.x - d.x, y = n.z - d.z, l = Math.hypot(x, y), dir = { x: x / l, y: 0, z: y / l }; z.S = S; z.A = B.A; z.preso('gente', n, { x: n.x - dir.x * 0.2 - dir.z * lato, y: n.y + alto, z: n.z - dir.z * 0.2 + dir.x * lato, dir, forza, parte, quota: alto / 1.75, dist: l }) }
  /** Aspetta che chi è vicino prenda il corpo con le ossa. */
  const vero = async (n) => { const c = scena.c.position; for (let i = 0; i < 120 && !((n.ossuto?.mix ?? 0) >= 1); i++) { d.v = 0; B.passo(); c.set(d.x, scena.ap.altezza(d.x, d.z) + 2, d.z); await attendi(n.ossuto ? 0 : 100) } if (!n.ossuto) console.log('niente corpo vero') }
  const F = {
    async schiena() { for (const id of ['caccia', 'doppietta', 'biathlon', 'neve']) { await dai(id); giri(0.8, null, true); await salva(`schiena-${id}`, tu([0.9, 1.5, 1.9], [0, 0.95, 0], 40)) } },
    async mira() { for (const id of ['caccia', 'doppietta', 'biathlon', 'neve']) { await dai(id); comando('mira', true, { dx: 0, dy: 0 }); giri(1.2, null, true); await salva(`mira-${id}`, tu([1.8, 1.5, -1.2], [0, 1.2, -0.4], 40)); await salva(`mira-${id}-s`, tu([-1.7, 1.5, -1.5], [0, 1.15, -0.4], 44)); if (id === 'caccia') { scena.salta = false; giri(0.5, null, true); await salva('mira-gioco', foto()) } comando('mira', false) } },
    async tavola() { d.attrezzo = 'tavola'; d.guardia ??= 1; for (const id of ['caccia', 'neve']) { await dai(id); giri(1, null, true); await salva(`tavola-schiena-${id}`, tu([-1.6, 1.5, 2.2])); comando('mira', true, { dx: 0, dy: 0 }); giri(1.2, null, true); await salva(`tavola-mira-${id}`, tu([-1.6, 1.4, -2.0])); await salva(`tavola-lato-${id}`, tu([2.2, 1.4, 0.2])); comando('mira', false); giri(0.6, null, true) } d.attrezzo = 'sci' },
    async sparo() { for (const id of ['caccia', 'doppietta', 'neve']) { await dai(id); comando('mira', true, { dx: 0, dy: 0 }); giri(1.2, null, true); comando('spara', true); giri(0.04, null, true); await salva(`sparo-${id}`, tu([1.9, 1.5, -1.6], [0, 1.2, -0.7], 50)); giri(0.16, null, true); await salva(`sparo-${id}-dopo`, tu([1.9, 1.5, -1.6], [0, 1.2, -0.5], 46)); comando('spara', false); comando('mira', false) } },
    /** Lo sparo fotogramma per fotogramma: la bocca da vicino, la vista di chi gioca, il colpo che arriva addosso, nella neve e nel legno. */
    async colpo() {
      await pronto(); const fermo = () => { d.v = 0 }
      for (const id of ['caccia', 'doppietta', 'biathlon']) {
        togliGente(); await dai(id); d.v = 0; const n = persona(T, id === 'doppietta' ? 9 : 14, 0, 0); if (n) { n.yaw = Math.atan2(-T.tx, -T.tz); S.gente.posa(n, n.x, n.z, n.yaw); await vero(n) } scena.salta = true; comando('mira', true, { dx: 0, dy: 0 }); giri(1.4, fermo, true)
        const bocca = () => tu([1.5, 1.45, -1.9], [0.1, 1.35, -1.25], 48), addosso = () => foto({ x: n.x, z: n.z, r: T.rotta, da: [2.3, 1.5, 0.5], a: [0, 1.15, -0.45], fov: 52 }); comando('spara', true); let k = 0; for (let i = 0; i < 12 && z.armi.colpoN === (this.nn ?? 0); i++) giri(1 / 60, fermo, true); this.nn = z.armi.colpoN; comando('spara', false)
        for (const [i, t] of [0, 1, 2, 4, 8, 16, 34].entries()) { for (; k < t; k++) giri(1 / 60, fermo, true); await salva(`colpo-${id}-bocca-${i}`, bocca()); await salva(`colpo-${id}-gioco-${i}`, foto()); if (n) await salva(`colpo-${id}-addosso-${i}`, addosso()) }
        comando('mira', false); giri(3.5, fermo, true); if (n) await salva(`colpo-${id}-neve`, foto({ x: n.x, z: n.z, r: T.rotta, da: [1.6, 2.6, 1.6], a: [0, 0, -1], fov: 58 }))
      }
    },
    /** Un colpo in pista: la persona ferma, poi quella che scia veloce; caduta, scivolata, sangue. */
    async caduta() {
      await dai('caccia'); await pronto(); const n = persona(T, 16, 1.5, 0), q = (k) => foto({ x: n.x, z: n.z, r: T.rotta, da: [2.4, 1.7, -2.6], a: [0, 0.75, 0], fov: 46 }).length && salva(k, foto({ x: n.x, z: n.z, r: T.rotta, da: [2.4, 1.7, -2.6], a: [0, 0.75, 0], fov: 46 })); giri(0.3, null, true)
      await q('caduta-0'); colpisci(n, 1.25, 'petto'); for (const [i, t] of [0.12, 0.2, 0.35, 0.8, 3.2].entries()) { giri(t, null, true); await q(`caduta-${i + 1}`) }
      togliGente(); via(); const m = persona(T, 14, -1.5, 11); giri(0.4, null, true); const x0 = m.x, z0 = m.z; colpisci(m, 1.25, 'petto'); giri(0.45, null, true); await salva('scivola-1', foto({ x: m.x, z: m.z, r: T.rotta, da: [3, 1.8, -3], a: [0, 0.6, 0], fov: 46 })); giri(3.4, null, true); await salva('scivola-2', foto({ x: m.x, z: m.z, r: T.rotta, da: [2.2, 2.6, -3.4], a: [0, 0.2, 0.6], fov: 50 })); await salva('scivola-3', foto({ x: (m.x + x0) / 2, z: (m.z + z0) / 2, r: T.rotta, da: [6, 6, 6], a: [0, 0, -3], fov: 55 }))
      togliGente(); via(); const g = persona(T, 14, 0, 6); giri(0.2, null, true); colpisci(g, 0.6, 'gamba'); g.azione.male = 1; giri(4.5, null, true); await salva('gamba', foto({ x: g.x, z: g.z, r: T.rotta, da: [2.2, 1.6, -2.4], a: [0, 0.6, 0], fov: 46 })); for (let i = 0; i < 40 && g.azione?.fa !== 'zoppica'; i++) giri(0.5); giri(1.2, null, true); await salva('zoppica', foto({ x: g.x, z: g.z, r: T.rotta, da: [2.2, 1.6, -2.4], a: [0, 0.8, 0], fov: 46 }))
    },
    /** Il sangue da vicino: ogni parte del corpo, poi la neve sotto, la pozza che cresce, la striscia, la tua tuta. */
    async sangue() {
      await dai('caccia'); await pronto(); await attendi(600)
      for (const [nome, alto, lato] of [['petto', 1.22, 0], ['gamba', 0.55, 0.1], ['braccio', 1.15, 0.24], ['testa', 1.66, 0]]) {
        togliGente(); via(0.1, 0); const n = persona(T, 7, 0, 0); n.yaw = Math.atan2(-T.tx, -T.tz); S.gente.posa(n, n.x, n.z, n.yaw); giri(0.1); colpisci(n, 1.25, nome === 'gamba' ? 'gamba' : 'busto', alto, lato); await vero(n); giri(0.2, null, true); const o = { x: n.x, z: n.z, r: T.rotta }
        await salva(`s-${nome}-1`, foto({ ...o, da: [0.9, 1.45, 1.7], a: [0, 1.0, -0.1], fov: 44 })); giri(3.6, () => { d.v = 0 }, true); const q = n.azione?.fer ? z.sangue.dove(n.azione.fer, n.g.position.clone()) : n, c = { x: q.x, z: q.z, r: Math.PI - n.yaw }; await salva(`s-${nome}-2`, foto({ ...c, da: [0.9, 1.25, 0.3], a: [0, 0.1, 0], fov: 48 })); if (nome === 'petto' || nome === 'gamba') { giri(9, () => { d.v = 0 }, true); await salva(`s-${nome}-3`, foto({ ...c, da: [0.5, 2.1, 0.3], a: [0, 0, 0], fov: 52 })) }
      }
      togliGente(); via(); const m = persona(T, 14, -1.5, 11); giri(0.3, null, true); const x0 = m.x, z0 = m.z; colpisci(m, 1.25, 'busto'); giri(3.6, null, true); const r = Math.atan2(m.x - x0, z0 - m.z), l = Math.hypot(m.x - x0, m.z - z0), e = m.azione; console.log('striscia: ' + l.toFixed(1) + ' m, ' + z.sangue.k + ' macchie, parte ' + e?.parte); await salva('s-striscia-1', foto({ x: m.x, z: m.z, r, da: [1.2, 2.4, -2.6], a: [0, 0, 5], fov: 58 })); await salva('s-striscia-2', foto({ x: m.x, z: m.z, r, da: [1.6, 1.6, 3.4], a: [0, 0, 1.2], fov: 52 }))
      togliGente(); via(); z.ferito(S, 0.3, d.x + T.tx * 20 + 4, d.z + T.tz * 20); z.ferito(S, 0.2, d.x - T.tx * 20, d.z - T.tz * 20 - 5); giri(2.5, null, true); await salva('s-tu-1', tu([1.2, 1.5, -2], [0, 1, 0], 40)); await salva('s-tu-2', tu([-1.0, 1.5, 2], [0, 1, 0], 40))
    },
    /** Ogni reazione da vicino, poi la folla intera. */
    async paura() {
      await dai('caccia'); await pronto(); const L = ['urla', 'accuccia', 'filma', 'telefona', 'maniSu', 'fugge'].map((fa, i) => [fa, persona(T, 14, -5 + i * 2, 0)]); giri(0.1); z.panico.livello = 1; z.panico.da = [T.x, T.z]; z.panico.ultimo = z.panico.t; for (const [fa, n] of L) if (n) z.panico.comincia(n, fa, { dura: 20, stile: 1 }); d.v = 0; giri(1.6, null, true); const c = L[2][1] ?? L.find((q) => q[1])[1]; await salva('paura-vicino', foto({ x: c.x, z: c.z, r: T.rotta, da: [0.5, 1.9, 6.5], a: [0.8, 0.9, 0], fov: 60 })); await salva('paura-davanti', foto({ x: c.x, z: c.z, r: T.rotta, da: [0.5, 1.7, -5.5], a: [0.8, 0.9, 0], fov: 62 }))
    },
    async folla() {
      await dai('caccia'); await pronto(); for (let i = 0; i < 11; i++) persona(T, 16 + (i * 7) % 26, -6 + (i * 3.7) % 12, i % 3 ? 0 : 6); giri(0.2); comando('mira', true, { dx: 0.8, dy: 0.6 }); giri(0.8); comando('spara', true); giri(0.1); comando('spara', false); comando('mira', false); giri(2.2, null, true); await salva('folla-1', foto({ x: T.x + T.tx * 26, z: T.z + T.tz * 26, r: T.rotta, da: [2, 2.4, 6], a: [0, 0.8, -4], fov: 62 })); giri(2.4, null, true); await salva('folla-2', foto({ x: T.x + T.tx * 50, z: T.z + T.tz * 50, r: T.rotta, da: [3, 3.2, -9], a: [0, 0.8, 8], fov: 62 }))
    },
    async granata() {
      for (const id of ['granata', 'granataNeve', 'botti']) {
        togliGente(); await dai(id); await pronto(); giri(0.3); comando('mira', true, { dx: 0, dy: 0.1 }); giri(0.8, null, true); if (id === 'granata') { await salva('granata-mira', foto()); await salva('granata-mano', tu([1.9, 1.7, -1.6], [0, 1.45, 0], 52)) }
        comando('spara', true); giri(0.05, null, true); comando('spara', false); comando('mira', false); let dove = null; const basta = B.vivo.su('botto', (e) => (dove ??= { ...e })); d.v = 0
        // la gente si mette dov'è caduta, un attimo prima che scoppi
        let messi = false; giri(5, () => { d.v = Math.min(d.v, 0.5); const q = z.granate.volo?.[0]; if (q && !messi && q.t > 1.2) { messi = true; for (let i = 0; i < 5; i++) { const a = i * 1.26, m = persona(T, 12, 0, 0); if (m) { m.x = q.x + Math.cos(a) * (2.2 + i * 0.5); m.z = q.z + Math.sin(a) * (2.2 + i * 0.5); S.gente.posa(m, m.x, m.z, a) } } } return !!dove }); basta()
        const p = dove ?? { x: T.x + T.tx * 15, z: T.z + T.tz * 15 }, c = (k, t, da = [2.5, 2.6, 9], a = [0, 1.6, 0]) => { giri(t, null, true); return salva(`${id}-${k}`, foto({ x: p.x, z: p.z, r: T.rotta, da, a, fov: 58 })) }; await c(1, 0.05); await c(2, 0.12); await c(3, 0.3); if (id === 'botti') { await c(4, 1.4, [3, 1.6, 16], [0, 9, 0]); await c(5, 0.5, [3, 1.6, 16], [0, 9, 0]) } else { await c(4, 0.9); await c(5, 4, [2, 3.4, 6], [0, 0, 0]) }
      }
    },
    /** I carabinieri: da soli, in caccia, che sparano, in motoslitta, in elicottero. */
    async caccia() {
      await dai('biathlon'); z.carabinieri.prepara(); await attesa(() => z.carabinieri.pronti); const C = z.carabinieri, K = C.caccia; ricercato(2); giri(3); for (let i = 0; i < 70 && !(K.vicina(d) && Math.hypot(K.vicina(d).x - d.x, K.vicina(d).z - d.z) < 14 && K.visto); i++) giri(0.5, () => corpo(Math.sin(performance.now()) * 4)); giri(0.3, null, true); const u = K.vicina(d); if (u) { await salva('caccia-uno', foto({ x: u.x, z: u.z, r: Math.PI - u.yaw, da: [1.8, 1.5, -2.8], a: [0, 0.9, 0], fov: 46 })); await salva('caccia-uno-dietro', foto({ x: u.x, z: u.z, r: Math.PI - u.yaw, da: [-1.6, 1.6, 2.8], a: [0, 0.9, 0], fov: 46 })) } await salva('caccia-due', tu([2.6, 2.2, -5.5], [0, 0.9, 6], 58)); await salva('caccia-gioco', foto())
    },
    async moto() {
      await dai('biathlon'); z.carabinieri.prepara(); await attesa(() => z.carabinieri.pronti); const K = z.carabinieri.caccia; ricercato(5); for (let i = 0; i < 80 && !K.unita.some((u) => u.tipo === 'moto' && Math.hypot(u.x - d.x, u.z - d.z) < 26 && u.v > 6); i++) giri(0.5); await attendi(2500); giri(0.2, null, true); const u = K.unita.find((q) => q.tipo === 'moto'), e = K.unita.find((q) => q.tipo === 'eli'); if (u) { metti(u.x - Math.sin(u.yaw) * 5, u.z - Math.cos(u.yaw) * 5, Math.PI - u.yaw, u.v); giri(0.1, null, true); await salva('moto-1', foto({ x: u.x, z: u.z, r: Math.PI - u.yaw, da: [2.6, 1.6, -3.4], a: [0, 0.8, 0], fov: 46 })); await salva('moto-2', foto({ x: u.x, z: u.z, r: Math.PI - u.yaw, da: [-2.8, 1.7, 3.2], a: [0, 0.8, 0], fov: 46 })) } if (e) { const h = e.y - B.M.altezza(e.x, e.z); await salva('eli-1', foto({ x: e.x, z: e.z, r: Math.PI - e.yaw, da: [9, h - 5, -12], a: [0, h + 1, 0], fov: 50 })); await salva('eli-2', tu([6, 2, 14], [0, 9, -8], 72)) } await salva('caccia-cinque', foto())
    },
    async arresto() {
      await dai('caccia'); z.carabinieri.prepara(); await attesa(() => z.carabinieri.pronti); const K = z.carabinieri.caccia; ricercato(2); z.io.monete = 100; for (let i = 0; i < 70 && !(K.vicina(d) && Math.hypot(K.vicina(d).x - d.x, K.vicina(d).z - d.z) < 12); i++) giri(0.5); comando('resa', true); for (let i = 0; i < 12 && !z.carabinieri.arresto; i++) giri(0.25, null, true); if (!z.carabinieri.arresto) K.arresta('resa'); for (const [i, t] of [0.9, 0.9, 1.1, 0.7].entries()) { giri(t, null, true); await salva(`arresto-${i + 1}`, foto()) } giri(4, null, true); await salva('arresto-5', foto())
    },
    /** I carabinieri da vicino, una mossa per foto. */
    async divisa() {
      z.crea(); z.carabinieri.prepara(); await attesa(() => z.carabinieri.pronti); const C = z.carabinieri, { P } = await import('/src/figure-azione.js'), U = [], MOSSE = ['sci', 'destra', 'uovo', 'alt', 'mira', 'miraSci', 'radio', 'manette', 'prono', 'supino', 'spingeA', 'seduto']; C.d = d; C.S = S
      const giu = tratto(20); for (let i = 0; i < 4; i++) U.push({ x: T.x + T.tx * 4 - T.tz * (i - 1.5) * 1.5, z: T.z + T.tz * 4 + T.tx * (i - 1.5) * 1.5, yaw: Math.atan2(-T.tx, -T.tz) + 0.5, v: 0, curva: 0, tipo: 'sci', mira: 0 }); metti(T.x, T.z, T.rotta, 0)
      const veste = () => { for (const u of U) { C.veste(u, 1 / 30, d) } }
      const scatto = () => foto({ x: T.x, z: T.z, r: T.rotta, da: [0, 1.6, -1], a: [0, 0.6, -5], fov: 62 }); scatto(); for (let k = 0; k < 400 && !(U.length && U.every((u) => u.f?.ossuto)); k++) { veste(); await new Promise((r) => setTimeout(r, 100)) }
      for (let g = 0; g < 3; g++) { for (let k = 0; k < 30; k++) { veste(); for (const [i, u] of U.entries()) { u.f.w.fill(0); u.f.w[P[MOSSE[g * 4 + i]]] = 1 } } U.forEach((u, i) => { u.f.w.fill(0); const w = u.f.w; w[P[MOSSE[g * 4 + i]]] = 1; if (u.f.ossuto) C.veri.posa(u.f.ossuto, w, {}) }); if (U.some((u) => !u.f.ossuto)) throw new Error('corpi non pronti'); await salva('divisa' + g, scatto()) }
    },
    /** Un animale colpito: lo stesso sangue di tutti. */
    async animale() {
      await dai('caccia'); const A = z.M.animali; let b = null
      for (const g of A.gruppi) { if (!['capriolo', 'cervo', 'camoscio', 'volpe'].includes(g.s)) continue; metti(g.x + 14, g.z, -Math.PI / 2, 0); for (let i = 0; i < 90 && !b; i++) { d.v = 0; B.passo(undefined, true); await attendi(20); b = A.vivi.find((q) => q.g === g && q.vivo) } if (b) break }
      if (!b) throw new Error('nessun animale'); console.log('animale', b.nome, 'fondo', b.fondo, 'v', b.v, 'k', b.k, 'corna', b.C.corna, 'y', b.C.y, b.y, 'muso', b.C.muso?.join(), 'base', b.base, 'suolo', A.suolo(b.x, b.z)); { const C0 = A.crolla.bind(A); A.crolla = (q, ...r) => { C0(q, ...r); console.log('crolla', JSON.stringify(r), 'v', q.crollo.v.slice(0, 9).join(), 'x', q.crollo.x.join()) } } const h = b.C.O.anca * b.k, r = Math.atan2(b.x - d.x, d.z - b.z), l = Math.hypot(b.x - d.x, b.z - d.z), D = { x: (b.x - d.x) / l, y: 0, z: (b.z - d.z) / l }; giri(0.2, () => { d.v = 0 }, true)
      const q = A.mira(d.x, b.y + h * 0.95, d.z, D.x, (0) / l, D.z, 200); console.log('mira', q?.parte, q?.dist?.toFixed(1)); z.preso('animale', b, { x: q?.x ?? b.x, y: q?.y ?? b.y + h, z: q?.z ?? b.z, dir: D, forza: 1.25, parte: 'busto', quota: 0.5, dist: l }); const c = () => ({ x: b.x, z: b.z, r })
      giri(0.25, () => { d.v = 0 }, true); await salva('animale-1', foto({ ...c(), da: [1.8, 1.5, 3], a: [0, 0.5, 0], fov: 46 })); let rotto = false; for (let i = 0; i < 660; i++) { d.v = 0; B.passo(undefined, true); if (!rotto && !(b.x === b.x)) { rotto = true; console.log('ROTTO', i, b.stato, b.crollo?.t, b.v, b.rotta, b.muore, JSON.stringify([...(b.crollo?.v ?? [])].slice(0, 6)), JSON.stringify([...(b.crollo?.x ?? [])].slice(0, 30))) } } console.log('dopo', b.x, b.y, b.z, b.vivo, b.stato, b.ferita?.join(), z.sangue.k); await salva('animale-2', foto({ ...c(), da: [1.4, 1.7, 2], a: [0, 0.2, 0], fov: 50 }))
      if (b.vivo) z.travolto(S, 'animale', b, { x: b.x, y: b.y + h, z: b.z, vx: D.x * 3, vy: 0.6, vz: D.z * 3, come: 'sparo', forza: 1.25, dir: D }); if (b.vivo) B.vivo.manda('colpito', { chi: 'animale', rif: b, x: b.x, y: b.y + h, z: b.z, vx: 1, vz: 1, come: 'sparo', parte: 'cuore' }); giri(5, () => { d.v = 0 }, true); console.log('ucciso', b.x, b.stato); await salva('animale-3', foto({ ...c(), da: [1.4, 1.7, 2], a: [0, 0.2, 0], fov: 50 })); giri(12, () => { d.v = 0 }, true); await salva('animale-4', foto({ ...c(), da: [1.4, 2.4, 1], a: [0, 0, 0], fov: 50 }))
    },
    /** Una granata vera in mezzo alla gente. */
    async scoppio() {
      await dai('caccia'); await pronto(); const L = [[18, 0], [19.5, 1.6], [17.5, -2], [21, -0.6]].map(([a, l]) => persona(T, a, l, 0)); giri(0.1); const n = L[0], x = n.x - T.tx * 1.4, w = n.z - T.tz * 1.4; z.granate.scoppia(S, scena, z, x, z.M.altezza(x, w) + 0.1, w, 'granata')
      for (const [i, t] of [0.12, 0.35, 0.8, 3].entries()) { giri(t, () => { d.v = 0 }, true); await salva('scoppio-' + i, foto({ x, z: w, r: T.rotta, da: [3.5, 2.4, 7], a: [0, 0.9, -1], fov: 55 })) }
    },
    /** La gente di un rifugio: un colpo, il panico, la pozza sulla pedana. */
    async rifugio() {
      await dai('caccia'); const q = z.festa.posti.find((f) => f.grande) ?? z.festa.posti[0], r = -q.rot; metti(q.x + Math.sin(q.rot) * 16, q.z + Math.cos(q.rot) * 16, r, 0); scena.c.position.set(d.x, scena.ap.altezza(d.x, d.z) + 2, d.z)
      const vivi = async (sec) => { const t = performance.now(); while (performance.now() - t < sec * 1000) { d.v = 0; B.passo(undefined, true); await attendi(12) } }; for (let i = 0; i < 400 && !q.scena?.gruppo.pronto; i++) await vivi(0.1); const G = q.scena.gruppo; await vivi(1); const chi = (f) => G.gente.filter((p) => !p.rif.bambino && f(p)).sort((a, b) => Math.hypot(a.rif.x - d.x, a.rif.z - d.z) - Math.hypot(b.rif.x - d.x, b.rif.z - d.z)), p = chi((p) => p.d.fa !== 'siede' && !p.d.sul)[0], v = p.rif, o = () => ({ x: v.x, z: v.z, r })
      const colpo = (p, h, come) => { const v = p.rif, l = Math.hypot(v.x - d.x, v.z - d.z), D = { x: (v.x - d.x) / l, y: 0, z: (v.z - d.z) / l }; z.preso('festa', v, { x: v.x, y: v.y + h, z: v.z, dir: D, forza: 1.25, parte: 'busto', quota: 0.7, dist: l }) }
      const vede = async (n, da, a, f) => { const m = q.y - z.M.altezza(v.x, v.z); await salva('rifugio-' + n, foto({ ...o(), da: [da[0], da[1] + m, da[2]], a: [a[0], a[1] + m, a[2]], fov: f })) }
      colpo(p, 1.25); await vivi(0.35); await vede(1, [1, 1.5, 2.2], [0, 1, 0], 48); await vivi(3); await vede(2, [1.2, 1.8, 2], [0, 0.1, 0], 50); await vivi(7); await vede(3, [0.4, 2.4, 1.6], [0, 0, 0], 52); await vede(4, [2, 3, 9], [0, 0.6, -2], 62); console.log('stato', v.stato, 'riga', p.riga, 'macchie', z.sangue.k, 'pozza', JSON.stringify(z.festaColpita.lista.map((x) => [x.t, x.pozza, x.parte])))
    },
    /** La schermata intera, com'è sul telefono: carta dell'arma, lampeggianti, mappina, ferite. (LATO largo e ALTO alto) */
    async schermo() {
      const scatta = async (n) => { S.R.mappa.piccola(document.getElementById('minimappa'), d.x, d.z, d.rotta); z.mappa(document.getElementById('minimappa'), S.R.mappa, d.x, d.z); foto(); await schermata(n) }
      await dai('caccia'); await pronto(); for (let i = 0; i < 4; i++) persona(T, 22 + i * 4, -3 + i * 2, 0); scena.salta = false; comando('mira', true, { dx: 0, dy: 0 }); giri(1.6, null, true); await scatta('schermo-mira'); comando('spara', true); giri(0.05, null, true); await scatta('schermo-sparo'); comando('spara', false); comando('mira', false)
      z.carabinieri.prepara(); await attesa(() => z.carabinieri.pronti); ricercato(4); const K = z.carabinieri.caccia; for (let i = 0; i < 90 && !(K.vicina(d) && Math.hypot(K.vicina(d).x - d.x, K.vicina(d).z - d.z) < 12 && K.visto); i++) giri(0.5, () => { K.presa = 0; return corpo(Math.sin(i) * 6) }); giri(0.4, null, true); await scatta('schermo-caccia'); z.ferito(S, 0.55, d.x + 6, d.z - 9); giri(0.12, null, true); await attesa(() => document.querySelector('#feriteBox canvas')); await scatta('schermo-ferito')
    },
  }
  for (const n of nomi) { try { await F[n]() } catch (e) { console.error(n + ' ' + e.stack) } } void corpo; void persona
}
