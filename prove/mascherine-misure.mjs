// Le mascherine sulla testa vera di ognuno: buco più grande e quanto entra. node prove/mascherine-misure.mjs
//  occhi: ogni testa × modello × casco, la spugna contro la pelle (limite 2 mm); e nessun altro punto della maschera dentro la pelle
//  lana: ogni berretto, spugna e fascia contro la maglia vera schiacciata (limite 3 mm)
import assert from 'node:assert/strict'
import { viso, visoInPosa, vesti, TIPI_, LANE, K, misuraCapo, pelle, THREE } from './teste-vere.mjs'
const { occhiali, impronta, OCCHIALI, CASCHI, forma, MISURE } = await import('../src/caschi.js'), { pelleDi, testaDi, calza, lana, premi } = await import('../src/mascherine.js'), { cappello } = await import('../src/berretti.js')
const MM = 1000, QUANTE = +(process.env.TESTE || 10), modelli = ['cilindro', 'sfera', 'aperta', 'calamita', 'gara', 'sopra'], caschi = ['monte', 'gara', 'jet', 'parco', 'bosco', 'soccorso']
let peggio = [0, 0], tempo = 0, conti = 0
const POSE = [['ferma', null], ['girata e bocca aperta', { gira: [18, 55, 8], bocca: 1 }], ['ride', { gira: [-20, -40, 0], bocca: 0.5, sorriso: 1 }]]
for (const [posa, X] of POSE.filter((q, i) => !process.env.POSA || +process.env.POSA === i)) for (const t of TIPI_) {
  let buco = 0, entra = 0, dentro = 0, dove = '', lì = '', somma = 0, n = 0
  for (let s = 1; s <= (X ? 4 : QUANTE); s++) {
    const S = vesti(t, s * 7, { cappello: 1, chioma: 'corti', casco: 1 }) /* vestito come chi ha il casco: sotto la lana la pelle si schiaccia (orecchieSotto) */, v = X ? await visoInPosa(S, X) : viso(S), R = pelle(v.p, v.i, { na: 360, nv: 150, v0: -0.105, v1: 0.045 }), M = misuraCapo(S.forma), bimbo = S.bambino, tipo = bimbo ? 'cilindro' : modelli[s % 6], su = bimbo ? 'bimbo' : caschi[(s * 5 + 1) % 6]
    const misura = bimbo ? 'bimbo' : ['piccola', 'media', 'larga'][s % 3], G = occhiali(tipo, {}, 0, { casco: su, misura }), t0 = performance.now(); calza(G, pelleDi(S.forma, testaDi(S), M)); tempo += performance.now() - t0; conti++
    const g = G.children[0].geometry, p = g.attributes.position, q = g.attributes.spugna, I = G.userData.impronta
    // il giro della spugna: a ogni passo, il vertice più vicino alla pelle deve toccarla
    const vuoto = new Float32Array(48).fill(1)
    for (const m of G.children) { const P = m.geometry.attributes.position, sp = m.geometry.attributes.spugna; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = -P.getZ(i); if (z < 0.02 || y < -0.1 || y > 0.04) continue; const d = Math.hypot(x, z) - R(Math.atan2(x, z), y); if (-d > dentro && Math.abs(Math.atan2(x, z)) < 1.35) { dentro = -d; dove = [t, s, tipo, su, (Math.atan2(x, z)).toFixed(2), y.toFixed(3), sp ? sp.getZ(i).toFixed(2) : 'lente'].join(' ') } if (sp?.getZ(i) > 0.9) { const k = Math.floor(sp.getX(i) / 2) % 48; vuoto[k] = Math.min(vuoto[k], Math.max(0, d)); entra = Math.max(entra, -d) } } }
    vuoto.forEach((d, k) => { if (d > buco) { buco = d; const [a, y] = I.punto(k * 2 / 96, 0.5); lì = [t, s, tipo, su, misura, a.toFixed(2), y.toFixed(3)].join(' ') } somma += d; n++ })
    G.traverse((o) => o.geometry?.dispose())
  }
  console.log('occhi', posa, t.padEnd(10), 'buco', (buco * MM).toFixed(2), lì, 'medio', (somma / n * MM).toFixed(2), 'spugna entra', (entra * MM).toFixed(2), 'maschera entra', (dentro * MM).toFixed(2), dove); peggio = [Math.max(peggio[0], buco), Math.max(peggio[1], entra, dentro)]
}
console.log('peggio sugli occhi: buco', (peggio[0] * MM).toFixed(2), 'entra', (peggio[1] * MM).toFixed(2), '| una persona', (tempo / conti).toFixed(2), 'ms')
let P2 = [0, 0]
for (const [nome, [tipo, base, secondo, terzo, seme = 1]] of Object.entries(LANE)) {
  if (!nome.startsWith('berretto')) continue
  const L = lana(tipo, seme), O = occhiali('sfera', {}, 0, { lana: L, dove: 'casco' }), B = cappello(tipo, { base, secondo, terzo, seme }, 0); premi(B, O)
  const g = B.children[0].geometry, T = pelle(g.attributes.position.array, g.index?.array ?? Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i), { modo: 'palla', na: 360, nv: 240, v0: 0.3, v1: 2.1 }), p = O.children[0].geometry.attributes.position, I = O.userData.impronta
  let entra = 0, dove = '', buco = 0, chi = ''; const celle = new Map()
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, y, z), a = Math.atan2(x, -z), s = Math.acos(y / r), Q = T(a, s); if (!(Q > 0.05)) continue; const d = r - Q, l = Math.min(I.telaio(a, s), I.fascia(a, s)); if (-d > entra) { entra = -d; dove = a.toFixed(2) + ' ' + s.toFixed(2) } if (l < 0.0005) { const k = Math.round(a * 14) + (I.telaio(a, s) < I.fascia(a, s) ? (s > O.children[0].s0 ? 'g' : 's') : 'f'); celle.set(k, Math.min(celle.get(k) ?? 1, Math.max(0, d))) } }
  for (const [k, d] of celle) if (d > buco) { buco = d; chi = k }
  console.log('lana ', nome.padEnd(10), tipo.padEnd(10), 'buco', (buco * MM).toFixed(2), chi, 'entra', (entra * MM).toFixed(2), dove, tipo === 'cappellino' ? '(non conta: nel gioco nessuno ci mette la mascherina)' : ''); if (tipo !== 'cappellino') P2 = [Math.max(P2[0], buco), Math.max(P2[1], entra)]
}
console.log('peggio sulla lana: buco', (P2[0] * MM).toFixed(2), 'entra', (P2[1] * MM).toFixed(2))
if (!process.env.GUARDA) { assert(peggio[0] <= 0.002 && peggio[1] <= 0.002, 'sugli occhi oltre 2 mm'); assert(P2[0] <= 0.003 && P2[1] <= 0.003, 'sulla lana oltre 3 mm') }
console.log('tutto ok'); process.exit(0)
