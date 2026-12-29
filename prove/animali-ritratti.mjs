// node prove/animali-ritratti.mjs [cartella prima] [cartella di uscita]
// Rasterizzazione CPU della pelle, da procedura di gioco, senza i gusci di pelo né la luce WebGL.
// ImageMagick converte soltanto WebP e JPEG. La proiezione è ortografica e le luci restano identiche.
import { officina } from './animali-officina.mjs'
import { execFile } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { Vector3 as V } from 'three'
const [prima, cartella = 'prove/uscite/animali-ritratti'] = process.argv.slice(2)
mkdirSync(cartella, { recursive: true })
const W = 1152, H = 800, dim = 1024, esegui = (args, input) => new Promise((ok, no) => {
  const p = execFile('convert', args, { encoding: 'buffer', maxBuffer: 8e6 }, (err, out) => err ? no(err) : ok(out))
  p.stdin.end(input)
})
const posato = { aperte: 0, zampe: 1, terra: true }, inVolo = { aperte: 1, volo: true }
const viste = [
  ['lupo','orecchie',24,.52,{nuca:true}],
  ['volpe','rossa',20,.29,{nuca:true}],
  ['cervo','palco',18,.61,{nuca:true}],
  ['lepre','ascolta',20,.19,{nuca:true}],
  ['lupo','profilolupo',75,.56,{nuca:true}],
  ['aquila', 'aquila', 48, .24, { gYaw: .25, gSu: -.08 }],
  ['gracchio', 'gracchio', 52, .12, { ...posato, becca: .12 }],
  ['gracchio', 'beccata', 82, .56, { ...posato, becca: -.91 }],
  ['gracchio', 'posato', 77, .56, { ...posato, becca: .12 }],
  ['gracchio', 'spicca', 47, .77, { ...inVolo, aperte: .2, zampe: .85, becca: .2 }],
  ['aquila', 'profilo', 93, .26, {gSu: -.08}],
  ['gracchio', 'decollo', 24, .81, { ...inVolo, aperte: .59, zampe: .49, becca: .21, batte: .32 }],
  ['aquila', 'volo', 11, 2.45, { ...inVolo, alzo: .76 }],
  ['aquila', 'sale', 16, 2.45, { ...inVolo, batte: .8, w: .25 }],
  ['aquila', 'vira', 12, 2.45, { ...inVolo, rollio: .64, gSu: -.35 }],
  ['aquila', 'picchiata', 171, 2.5, { ...inVolo, alzo: 1.44, indietro: .54 }],
  ...[.04, .20, .36, .51, .67, .86].map((fase, i) => ['lupo', 'passo' + i, 88, 2.2, { v: 13, fase, andatura: 'galoppo', intero: true }]),
  ['lupo', 'piede', 33, .29, { piede: true }],
  ['cervo', 'unghioni', 15, .29, { piede: true, punta: true }],
  ['lupo', 'dita', 25, .19, { piede: true, punta: true }],
  ['cervo', 'zoccolo', 40, .39, { piede: true }],
  ['lupo', 'ringhio', 44, .39, { ringhio: 1, bocca: .67 }],
  ['lupo', 'ululato', 77, .49, { ulula: .94 }],
  ['lupo', 'lupo', 20, .29, {}],
  ['lupo', 'sonno', 30, .29, { forza: 1 }],
  ['volpe', 'volpe', 45, .2, {}],
  ['stambecco', 'stambecco', 36, .44, {}],
  ['cervo', 'cervo', 48, .55, {}],
  ['lepre', 'lepre', 45, .125, {}],
  ['cane', 'cane', 45, .36, {}],
  ['marmotta', 'marmotta', 45, .16, {}],
  ['capriolo', 'capriolo', 45, .29, {}],
  ['camoscio', 'camoscio', 45, .33, {}],
]
async function ritratto({ F, posa, mappa }, angolo, largo, stato) {
  const { C, ossa } = posa(stato), A = F.attributi, K = W / largo, a = angolo * Math.PI / 180
  const luce = new V(.44, .8, .38).normalize(), avanti = new V(Math.sin(a), stato.alzo ?? .04, Math.cos(a)).normalize()
  const lato = new V().crossVectors(new V(0, 1, 0), avanti).normalize(), su = new V().crossVectors(avanti, lato)
  const centro = new V().fromArray(C.P, 15).lerp(new V().fromArray(C.muso), .55)
  if (stato.terra && largo > .15) centro.set(0, .13, -.03)
  if (stato.volo) centro.set(0, 0, -.05)
  if (stato.nuca) {
    centro.fromArray(C.P, 15).lerp(new V().fromArray(C.muso), .30)
    centro.y += largo * (F.nome === 'lepre' ? .27 : F.nome === 'volpe' ? .12 : .067)
  }
  if (stato.intero) centro.set(0, .455, .075)
  if (stato.piede) centro.fromArray(C.P, 16 * 3).multiply(new V(1, .72, 1))
  if (stato.punta) { centro.z += (F.giunti.puntaAS[2] - F.giunti.piedeAS[2]) * .6; centro.y *= .77 }
  const m = await esegui([mappa, '-resize', dim + 'x' + dim + '!', '-depth', '8', 'rgb:-'])
  const img = Buffer.alloc(W * H * 3, 206), z = new Float32Array(W * H).fill(-1e9)
  if (stato.intero || stato.piede || (stato.terra && largo > .15)) {
    const riga = Math.round(H / 2 + centro.y * K)
    img.fill(235, 3 * W * riga)
  }
  const v = Array.from({ length: F.n }, (_, i) => {
    const p = new V().fromBufferAttribute(A.position, i).multiplyScalar(F.scala).add(new V(...F.da))
    const n = new V().fromBufferAttribute(A.normal, i), g = new V().fromBufferAttribute(A.verso, i)
    const b = i * 4, mat = A.pelo.array[b + 1] / 20
    if (mat !== 5) p.addScaledVector(g, (mat === 4 ? -1 : 1) * A.pelo.array[b + 2] / 255 * .025 * (stato.forza ?? C.strizza ?? 0))
    const P = new V(), N = new V()
    for (let j = 0; j < 4; j++) {
      const o = 12 * A.osso.array[b + j], w = A.peso.array[b + j] / 255
      if (!w) continue
      const r = (p, k) => ossa[o + k] * p.x + ossa[o + k + 1] * p.y + ossa[o + k + 2] * p.z
      P.addScaledVector(new V(r(p, 0) + ossa[o + 3], r(p, 4) + ossa[o + 7], r(p, 8) + ossa[o + 11]), w)
      N.addScaledVector(new V(r(n, 0), r(n, 4), r(n, 8)), w)
    }
    P.sub(centro)
    const f = (.53 + .56 * Math.max(0, N.dot(luce)) + .07 * N.y) * (mat === 5 ? Math.sqrt(1 - A.pelo.array[b + 2] / 255 * .8) : 1)
    return { tinta: A.pelo.array[b + 3] / 255, x: W / 2 + P.dot(lato) * K, y: H / 2 - P.dot(su) * K, z: P.dot(avanti), u: A.uv.getX(i) * dim, v: A.uv.getY(i) * dim, f, mat, eye: n.dot(g), spec: Math.max(0, N.dot(luce.clone().add(avanti).normalize())) }
  })
  const I = F.indici[0].array
  for (let j = 0; j < I.length; j += 3) {
    const p = v[I[j]], q = v[I[j + 1]], r = v[I[j + 2]], x1 = q.x - p.x, y1 = q.y - p.y, x2 = r.x - p.x, y2 = r.y - p.y
    const det = x1 * y2 - y1 * x2
    if (det >= 0) continue
    const x0 = Math.max(0, Math.ceil(Math.min(p.x, q.x, r.x))), y0 = Math.max(0, Math.ceil(Math.min(p.y, q.y, r.y)))
    const xmax = Math.min(W - 1, Math.max(p.x, q.x, r.x)), ymax = Math.min(H - 1, Math.max(p.y, q.y, r.y))
    for (let y = y0; y <= ymax; y++) for (let x = x0; x <= xmax; x++) {
      const b = ((x - p.x) * y2 - (y - p.y) * x2) / det, c = ((y - p.y) * x1 - (x - p.x) * y1) / det, a = 1 - b - c
      if (a < 0 || b < 0 || c < 0) continue
      const k = y * W + x, d = p.z * a + q.z * b + r.z * c
      if (d < z[k]) continue
      z[k] = d
      const u = (p.u * a + q.u * b + r.u * c) | 0, t = (p.v * a + q.v * b + r.v * c) | 0, ix = (dim * t + u) * 3
      const l = p.f * a + q.f * b + r.f * c, sp = p.spec * a + q.spec * b + r.spec * c, eye = p.eye * a + q.eye * b + r.eye * c
      for (let s = 0; s < 3; s++) {
        const tinta = p.tinta * a + q.tinta * b + r.tinta * c
        const col = tinta && p.mat === 11 ? m[ix + s] * Math.sqrt(.49 + .71 * tinta) : tinta ? Math.sqrt(tinta) * (p.mat === 8 ? [126,54,51][s] : p.mat === 7 ? [86,74,62][s] : p.mat === 5 ? [195,154,123][s] * Math.pow(tinta,.4) : p.mat === 3 ? [255,198,54][s] * Math.pow(tinta, .4) : p.mat === 2 ? [158,115,74][s] * Math.pow(tinta,.4) : 42) : p.mat === 4 ? (eye > .94 || eye < .7 ? 14 : 285 * Math.sqrt(F.iride[s])) : m[ix + s]
        img[3 * k + s] = Math.min(255, l * col + (p.mat === 4 ? 235 : p.mat === 1 ? 64 : 0) * sp ** 85)
      }
    }
  }
  return img
}
const oggi = await officina(), ieri = prima ? await officina(prima) : null
for (const [nome, id, az, largo, stato] of viste) {
  if (process.env.SOLO && !process.env.SOLO.split(',').includes(id)) continue
  const foto = []
  for (const shop of ieri ? [ieri, oggi] : [oggi]) {
    const rgb = await ritratto(await shop.carica(nome), az, largo, stato)
    foto.push(await esegui(['-size', W + 'x' + H, '-depth', '8', 'rgb:-', '-resize', '648x', 'ppm:-'], rgb))
  }
  await esegui(['ppm:-', '+append', '-quality', '94', cartella + '/' + id + '.jpg'], Buffer.concat(foto))
}

// Con FOGLI=prove/fogli si conservano anche i confronti. SOLO=fogli ricompone
// i JPEG già esportati. Le due colonne hanno la stessa scala, ora e posa.
if (ieri && process.env.FOGLI) {
  const radice = process.env.FOGLI
  mkdirSync(radice, { recursive: true })
  const tipo = process.env.CARATTERE ?? 'DejaVu-Sans-Bold'
  async function tavola(file, titolo, righe) {
    const testo = (t, h, pt, col, fondo, x = 20) => ['(', '-size', '1296x' + h, 'xc:' + fondo, '-font', tipo, '-pointsize', String(pt), '-fill', col, '-gravity', 'West', '-annotate', '+' + x + '+0', t, ')']
    const args = [...testo(titolo, 69, 29, 'white', '#172937'),
      '(', '-size', '1296x48', 'xc:#254459', '-font', tipo, '-pointsize', '21', '-fill', 'white', '-gravity', 'West', '-annotate', '+20+0', 'PRIMA', '-annotate', '+668+0', 'DOPO', ')']
    for (const [id, et] of righe) args.push(...testo(et, 42, 18, '#203445', '#efefef'), cartella + '/' + id + '.jpg')
    args.push(...testo('Studio della geometria su CPU   ·   Pelle senza gusci di pelo   ·   Illuminazione semplificata', 44, 16, 'white', '#254459'))
    await esegui([...args, '-append', '-quality', '94', radice + '/codex-animali-' + file + '.jpg'])
  }
  if (process.env.ALI !== '0') {
    await tavola('ali', 'Aquila e gracchio   /   Movimento', [['volo', 'Aquila in planata'], ['picchiata', 'Aquila in discesa'], ['beccata', 'Gracchio alla ricerca di cibo']])
    await tavola('piume', 'Aquila e gracchio   /   Primi piani', [['aquila', 'Aquila reale'], ['gracchio', 'Gracchio alpino']])
  }
  if (process.env.ALI !== '1') {
    await tavola('profili', 'Selvatici   /   Silhouette e appoggio', [['orecchie', 'Lupo   ·   padiglioni e gorgiera'], ['rossa', 'Volpe   ·   orecchie e guance'], ['unghioni', 'Cervo   ·   corona e parete degli unghioni']])
    await tavola('lupo', 'Lupo   /   Movimento della testa', [['ululato', 'Ululato'], ['ringhio', 'Ringhio'], ['lupo', 'A riposo']])
    await tavola('corsa', 'Lupo   /   Galoppo a 13 m/s', [['passo0', 'Appoggio posteriore'], ['passo2', 'Estensione'], ['passo3', 'Appoggio anteriore']])
    await tavola('musi', 'Selvatici   /   Primi piani', [['volpe', 'Volpe'], ['cervo', 'Cervo'], ['stambecco', 'Stambecco']])
  }
}
