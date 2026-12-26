// Le scene filmate di cadute, fughe, reazioni e ferite: ognuna prepara il gioco, lo manda avanti a passo fisso e scatta a intervalli.
import { attendi, banco } from '/prove/azione-banco.js'
export async function SCENE(nomi) {
  const B = await banco(), { S, d, z, metti, giri, tratto, togliGente, persona, foto, scena } = B; S.gente.semina = () => false; togliGente(); z.crea()
  const T = tratto(9) ?? tratto(0), via = (v = 0.1, dietro = 0) => metti(T.x - T.tx * dietro, T.z - T.tz * dietro, T.rotta, v), K = S.gente.corpi
  const attesa = async (f, n = 200) => { for (let i = 0; i < n && !f(); i++) { via(); B.passo(); await attendi(40) } return f() }
  via(); z.panico.prepara(); await attesa(() => z.panico.pronto)
  const colpisci = (n, { forza = 1.25, parte = 'busto', alto = 1.2, lato = 0, da = 0, rosa = false } = {}) => { const a = T.rotta + da, dir = { x: Math.sin(a), y: 0, z: -Math.cos(a) }; z.S = S; z.A = B.A; z.preso('gente', n, { x: n.x - dir.x * 0.2 - dir.z * lato, y: n.y + alto, z: n.z - dir.z * 0.2 + dir.x * lato, dir, forza, parte, quota: alto / 1.75, dist: 5, rosa }) }
  /** Aspetta che abbia il corpo vero, tenendolo fermo dov'è. */
  const vero = async (...L) => { const c = scena.c.position; for (let i = 0; i < 300 && !L.every((n) => (n.corpoVero ?? n.ossuto)?.mix >= 1); i++) { for (const n of L) K.veste(n, n.stoffa ?? S.gente.F.corporatura(n.i, n.taglia), 4, 0.2); K.fine(); if (i % 3 === 0) B.dis(0.016); await attendi(25); c.set(d.x, scena.ap.altezza(d.x, d.z) + 2, d.z) } }
  /** Una striscia di fotogrammi: camera che segue f() da un lato. */
  const gira = async (nome, chi, { da = [2.9, 1.5, -1.6], a = [0, 0.55, 0], fov = 44, tempi, fai, rot = T.rotta }) => { let t = 0; for (const [i, q] of tempi.entries()) { while (t < q - 1e-6) { B.passo(B.corpo(), true); d.v = Math.min(d.v, 0.1); fai?.(t); t += 1 / 60 } const o = chi(); await salva(`${nome}-${String(i).padStart(2, '0')}`, foto({ x: o.x, z: o.z, r: rot, da, a, fov })) } }
  /** Da vicino: il moncone e l'arto per terra. */
  const dettagli = async (nome, n) => {
    for (let i = 0; i < 12; i++) B.dis(0.016)
    const h = scena.ap, r = T.rotta, loc = (x, z) => [x * Math.cos(r) + z * Math.sin(r), -x * Math.sin(r) + z * Math.cos(r)], m = z.mozzati.monchi[0], q = z.mozzati.sparsi[0]
    if (m) { const [a, b] = loc(m.d.x, m.d.z), l = Math.hypot(a, b) || 1; for (const [i, k] of [[1, 0.75], [2, 0.35]]) await salva(`${nome}-x${i}`, foto({ x: m.p.x, z: m.p.z, r, da: [a / l * k + b / l * 0.3, m.p.y - h.altezza(m.p.x, m.p.z) + k * 0.75, b / l * k - a / l * 0.3], a: [0, m.p.y - h.altezza(m.p.x, m.p.z), 0], fov: 40 })) }
    if (q) { const [a, b] = loc(-q.dir.x, -q.dir.z); await salva(nome + '-x3', foto({ x: q.A.x, z: q.A.z, r, da: [a * 0.35 + b * 0.5, 0.45, b * 0.35 - a * 0.5], a: [-a * 0.12, 0.05, -b * 0.12], fov: 40 })) }
    await salva(nome + '-x4', foto({ x: n.x, z: n.z, r, da: [1.4, 2.1, 1.2], a: [0, 0, 0], fov: 50 }))
  }
  const T8 = [0.05, 0.15, 0.28, 0.42, 0.6, 0.85, 1.2, 1.8, 2.8, 4.5], fila = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1))
  const ok = (si, che, dati = '') => console.log(si ? 'ok ' : 'NO ', che, dati)
  const F = {
    /** I controlli: a chi può succedere, a chi mai, e che tutto torni a posto. */
    async controlli() {
      const Z = z.mozzati, righe = () => B.M.persone.righe.length, R = { parte: 'braccio', alto: 1.0, lato: 0.3, forza: 1.6, rosa: true }, nuovo = async (l = 5) => { togliGente(); via(); z.panico.calma(); const n = persona(T, l); await vero(n); n.yaw = Math.atan2(-T.tx, -T.tz); S.gente.posa(n, n.x, n.z, n.yaw); B.passo(); return n }, k = { forza: 1.6, parte: 'braccio', quota: 0.57, rosa: true }
      const spara = (n, dist, o = {}) => { const dir = { x: T.tx, y: 0, z: T.tz }; z.S = S; z.A = B.A; z.preso('gente', n, { ...k, x: n.x - dir.x * 0.2 - dir.z * 0.3, y: n.y + 1, z: n.z - dir.z * 0.2 + dir.x * 0.3, dir, dist, ...o }) }
      let n = await nuovo(); Z.azzera(); const r0 = righe(); spara(n, 25); ok(!n.azione?.monco && !Z.monchi.length, 'da lontano la doppietta ferisce e basta')
      n = await nuovo(); spara(n, 5, { rosa: false }); ok(!n.azione?.monco, 'un colpo di fucile non stacca niente')
      const petto = { parte: 'busto', quota: 0.72 }, mira = (n, dist, o) => spara(n, dist, { ...petto, x: n.x - T.tx * 0.2, y: n.y + 1.25, z: n.z - T.tz * 0.2, ...o })
      n = await nuovo(); mira(n, 20); ok(!n.azione?.aperto && !Z.monchi.length, 'da lontano il busto non si apre'); n = await nuovo(); z.sanguina(false); mira(n, 4); ok(!n.azione?.aperto && !Z.monchi.length, 'col sangue spento il busto non si apre'); z.sanguina(true)
      n = await nuovo(); mira(n, 4); ok(n.azione?.aperto && n.azione.male === 2 && Z.monchi[0]?.k === 4 && Z.monchi[0].T.o.geometry.userData.piena, 'a bruciapelo il busto si apre, con la carne già caricata'); for (let i = 0; i < 5; i++) { n = await nuovo(); mira(n, 4) } ok(Z.monchi.filter((m) => m.k === 4).length <= 4, 'squarci a numero chiuso', Z.monchi.length); Z.azzera()
      n = await nuovo(); z.sanguina(false); spara(n, 5); ok(!n.azione?.monco && !Z.monchi.length && !Z.sparsi.length, 'col sangue spento mai'); z.sanguina(true)
      for (const [che, v] of [['bimbo', true], ['ruolo', 'allievo'], ['ruolo', 'maestro']]) { n = await nuovo(); const era = n[che]; n[che] = v; spara(n, 5); mira(n, 3); z.travolto(S, 'gente', n, { x: n.x, y: n.y + 0.9, z: n.z, vx: 6, vy: 4, vz: 0, come: 'botto', k: 1, forza: 1.3 }); ok(!n.azione?.terra && !Z.monchi.length && !Z.sparsi.length && !(n.corpoVero ?? n.ossuto)?.carne.scritta, `${che} ${v}: mai toccato`); n[che] = era }
      n = await nuovo(); spara(n, 5); ok(n.azione?.monco?.osso === 'braccio' && Z.monchi.length === 1 && Z.sparsi.length === 1 && righe() === r0 - 1, 'da vicino il braccio si stacca', JSON.stringify([Z.monchi.length, Z.sparsi.length, r0 - righe()]))
      for (let i = 0; i < 60 * 25; i++) { z.panico.livello = 1; if (i % 30 === 0) z.carabinieri.azzera(); via(); B.passo() } const a = n.azione, q = Z.sparsi[0]; ok(a?.terra && a.male === 2 && a.cede && !a.cede.fine, 'non si rialza'); ok(Math.hypot(a.vx, a.vz) < 0.4, 'sta fermo', Math.hypot(a.vx, a.vz).toFixed(2)); ok(q.fermo && Math.abs(q.A.y - z.quota(q.A.x, q.A.z)) < 0.2, "l'arto si ferma sulla neve", (q.A.y - z.quota(q.A.x, q.A.z)).toFixed(2))
      S.gente.spegni(n); (n.corpoVero ?? n.ossuto)?.carne.lava(); B.passo(); ok(!Z.monchi.length, 'chi viene ripulito è intero')
      for (let i = 0; i < 8; i++) { const m = await nuovo(); spara(m, 5) } ok(Z.sparsi.length <= 5 && z.sangue.volo.length <= 220, 'a numero chiuso', `${Z.sparsi.length} arti, ${z.sangue.volo.length} gocce`); Z.azzera(); ok(righe() === r0, 'le righe delle ossa tornano tutte', `${righe()} / ${r0}`)
      // chi si butta a terra per paura, e chi reagisce: nessun numero storto, e poi se ne va
      n = await nuovo(); z.panico.da = [d.x, d.z]; z.panico.siButta(n); let su = 0, storto = 0; for (let i = 0; i < 60 * 22; i++) { z.panico.livello = 1; if (i % 30 === 0) z.carabinieri.azzera(); z.panico.ultimo = z.panico.t; B.passo(); const X = (n.corpoVero ?? n.ossuto)?.X; if (X?.some((v) => !Number.isFinite(v))) storto++; if (!su && n.azione && !n.azione.terra) su = i / 60 } ok(su > 2.5 && su < 20 && !storto, 'chi si butta giù poi si rialza e scappa', su.toFixed(1) + ' s')
      for (const fa of ['urla', 'accuccia', 'maniSu', 'telefona', 'filma', 'fugge']) { n = await nuovo(7); z.panico.comincia(n, fa, { dura: 5 }); let peggio = 0, prima = null; storto = 0; for (let i = 0; i < 240; i++) { z.panico.livello = 1; z.panico.da = [d.x, d.z]; if (i === 120 && n.azione) n.azione.sobbalzo = n.azione.t; B.passo(); const X = (n.corpoVero ?? n.ossuto)?.X; if (!X) continue; if (X.some((v) => !Number.isFinite(v))) storto++; if (prima && i > 5) for (const j of [0, 1, 2, 9, 10, 11, 12, 13, 14]) peggio = Math.max(peggio, Math.abs(X[j] - prima[j]) * 60); prima = X.slice() } ok(!storto && peggio < 9, `${fa}: si muove senza scatti`, peggio.toFixed(1) + ' m/s al massimo') }
    },
    /** Fermo, colpito al petto davanti. */
    async petto() { togliGente(); via(); const n = persona(T, 6); await vero(n); n.yaw = Math.atan2(-T.tx, -T.tz); S.gente.posa(n, n.x, n.z, n.yaw); B.passo(); colpisci(n); await gira('petto', () => n, { tempi: T8 }); await dettagli('petto', n) },
    /** In discesa, colpito di spalle. */
    async corsa() { togliGente(); via(); const n = persona(T, 6, 0, 11); await vero(n); B.passo(); colpisci(n); await gira('corsa', () => n, { tempi: T8 }); await dettagli('corsa', n) },
    async gamba() { togliGente(); via(); const n = persona(T, 6, 0, 5); await vero(n); B.passo(); colpisci(n, { parte: 'gamba', alto: 0.5, lato: 0.1, forza: 0.7 }); await gira('gamba', () => n, { tempi: [0.1, 0.25, 0.4, 0.6, 1, 2, 3.5, 6, 9, 12] }) },
    /** Il busto aperto a bruciapelo: in alto le costole, in basso il ventre. */
    async squarcio(nome = 'squarcio', alto = 1.28) { togliGente(); via(); const n = persona(T, 5); await vero(n); n.yaw = Math.atan2(-T.tx, -T.tz); S.gente.posa(n, n.x, n.z, n.yaw); B.passo(); colpisci(n, { parte: 'busto', alto, lato: 0.02, forza: 1.6, rosa: true }); console.log(nome, z.mozzati.monchi.map((m) => [m.k, m.ventre, m.osso]).join(' | ')); await gira(nome, () => n, { tempi: T8 }); await dettagli(nome, n) },
    async pancia() { await F.squarcio('pancia', 1.04) },
    async doppietta() { togliGente(); via(); const n = persona(T, 5); await vero(n); n.yaw = Math.atan2(-T.tx, -T.tz); S.gente.posa(n, n.x, n.z, n.yaw); B.passo(); colpisci(n, { parte: 'braccio', alto: 1.15, lato: 0.24, forza: 1.6, rosa: true }); await gira('doppietta', () => n, { tempi: T8 }) },
    /** La doppietta a cinque metri: l'avambraccio, poi la gamba. */
    async braccio() { togliGente(); via(); const n = persona(T, 5); await vero(n); n.yaw = Math.atan2(-T.tx, -T.tz); S.gente.posa(n, n.x, n.z, n.yaw); B.passo(); colpisci(n, { parte: 'braccio', alto: 1.0, lato: 0.3, forza: 1.6, rosa: true }); console.log('monco', JSON.stringify(n.azione?.monco && [n.azione.monco.osso, n.azione.monco.i]), z.mozzati.sparsi.length); await gira('braccio', () => n, { tempi: T8, da: [2.2, 1.3, -1.3] }); await dettagli('braccio', n) },
    async stinco() { togliGente(); via(); const n = persona(T, 6, 0, 6); await vero(n); B.passo(); colpisci(n, { parte: 'gamba', alto: 0.42, lato: 0.12, forza: 1.6, rosa: true }); console.log('monco', JSON.stringify(n.azione?.monco && [n.azione.monco.osso, n.azione.monco.i]), z.mozzati.sparsi.length); await gira('stinco', () => n, { tempi: T8, da: [2.2, 1.3, -1.3] }); await dettagli('stinco', n) },
    /** Una granata a due passi da tre persone. */
    async botto() { togliGente(); via(); const L = [persona(T, 9, -1.4), persona(T, 10, 1.2), persona(T, 12, 0.2)]; await vero(...L.slice(0, 2)); B.passo(); for (const n of L) { const dx = n.x - L[0].x + 0.4, dz = n.z - L[0].z - 0.9, l = Math.hypot(dx, dz) || 1; z.S = S; z.travolto(S, 'gente', n, { x: n.x, y: n.y + 0.9, z: n.z, vx: dx / l * 7, vy: 4.5, vz: dz / l * 7, come: 'botto', k: n === L[2] ? 0.5 : 0.95, forza: 1.3 }) } console.log('monchi', z.mozzati.monchi.map((m) => m.k).join()); await gira('botto', () => L[0], { tempi: T8, da: [4.4, 2.2, -2.6] }); await dettagli('botto', L[0]) },
    /** Chi scappa: tre persone, tre modi. */
    async fuga() { for (const [k, stile] of [[0, 0], [1, 1], [2, 2]]) { togliGente(); via(); const n = persona(T, 8); await vero(n); z.panico.livello = 1; z.panico.da = [T.x, T.z]; z.panico.ultimo = z.panico.t; z.panico.comincia(n, 'fugge', { stile }); await gira(`fuga${k}`, () => n, { tempi: fila(0.1, 5, 10), da: [2.6, 1.4, 2.4], fai: () => { z.panico.livello = 1; metti(n.x - T.tx * 8, n.z - T.tz * 8, T.rotta, 0.1) } }) } },
    /** A terra per paura, con le mani sulla testa. */
    async giu() { togliGente(); via(); const n = persona(T, 7); await vero(n); z.panico.livello = 1; z.panico.da = [d.x, d.z]; z.panico.siButta(n); await gira('giu', () => n, { tempi: fila(0.1, 4, 10), da: [-1.6, 1.4, 2.4], a: [0, 0.4, 0], fai: () => { z.panico.livello = 1; z.panico.ultimo = z.panico.t } }) },
    async reagisce() { for (const fa of ['urla', 'accuccia', 'maniSu', 'telefona', 'filma']) { togliGente(); via(); const n = persona(T, 7); await vero(n); z.panico.livello = 1; z.panico.da = [d.x, d.z]; z.panico.ultimo = z.panico.t; z.panico.comincia(n, fa, { dura: 20 }); await gira(`r-${fa}`, () => n, { tempi: fila(0.08, 3.4, 10), da: [-1.6, 1.4, 2.4], a: [0, 0.8, 0], fai: () => { z.panico.livello = 1; z.panico.ultimo = z.panico.t } }) } },
  }
  for (const n of nomi) { const t0 = performance.now(); try { await F[n]() } catch (e) { console.log('KO', n, e.stack?.split('\n').slice(0, 3).join(' | ')) } console.log(n, Math.round(performance.now() - t0) + ' ms') }
}
