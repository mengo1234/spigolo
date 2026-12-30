// Sagome in pista. Le persone della stessa corporatura condividono anche
// le pose e le geometrie. Cambiano tre vettori e una quota per persona, mai le
// coordinate dei piedi, le piastre, i guanti o le punte dei bastoncini.
import { MeshDepthMaterial, Vector3 } from 'three'
import { sarto as F, officina as O, panniPista, formaSciSagoma } from './folla.js'
import { ANNI_PISTA } from './visi-bambini.js'
import { vesti } from './persone-guardaroba.js'
import { sceltaGente } from './attrezzi-gente.js'
import { formaSci } from './attrezzi-grafiche.js'
import { formaInScala } from './attrezzi-forme.js'

const personali = new WeakMap(), segnate = new WeakSet(), pose = new Map(), p = new Vector3()
const limita = v => Math.max(0, Math.min(1, v))

// Ogni asta gira attorno al proprio piede. Per riprodurre lo stesso
// movimento delle estremità servono le differenze fra gli assi delle
// pose, non gli angoli medi (si vede soprattutto in spazzaneve).
function guida(forma) {
  if (pose.has(forma)) return pose.get(forma)
  const mosse = F.mosse(false, forma === 'ferma')
  const base = F.giunti(mosse[0])
  const assi = J => J.sci.map(s => new Vector3(0, 0, 1).applyQuaternion(s.q))
  const zero = assi(base)
  const delta = mosse.slice(1).map(m => {
    const J = F.giunti(m)
    const [a, b] = assi(J)
    return { a: a.sub(zero[0]), b: b.sub(zero[1]), altezza: J.testa.y - base.testa.y, anca: J.anca.y - base.anca.y }
  })
  const g = { base, zero, delta }
  pose.set(forma, g)
  return g
}

// L'indice della tavolozza viene già arrotondato nello shader. Nella
// parte frazionaria, libera, segniamo l'influenza longitudinale delle
// spatole e la progressione della statura. Nessun attributo aggiunto.
// Queste geometrie si preparano una volta, anche se arrivano dal worker.
function segna(g, k, f, G) {
  const { position, tinta, uv } = g.attributes
  if (segnate.has(tinta)) return
  const zona = g.userData.zone, R = F.PARTE
  const da = zona.findIndex(z => z >> 6 === R.sci)
  if (da < 0) return
  let fine = da
  while (fine < zona.length && zona[fine] >> 6 === R.sci) fine++
  const mezzo = (da + fine) / 2
  for (let i = 0; i < zona.length; i++) {
    const parte = zona[i] >> 6
    let d
    if (i >= da && i < fine) {
      const lato = i < mezzo ? 0 : 1
      const z = p.fromBufferAttribute(position, i).divideScalar(k)
        .sub(G.base.sci[lato].p).dot(G.zero[lato]) - .03
      // Zona indeformabile sotto le ganasce, anche con lo sci corto.
      if (Math.abs(z) <= .29) continue
      const t = z > 0 ? (z - .29) / (f.avanti - .29) : (z + .29) / (f.dietro - .29)
      d = .125 + .25 * lato + .1 * t
    } else {
      if (parte === R.guanto || parte === R.bastone || parte === R.scarpa) continue
      // La manica segue la spalla, poi si raccorda alla presa al polso.
      // L'isola della manica in folla.js corre dalla riga 514 alla 766.
      // Da zero al bacino, poi dal bacino alla testa. L'orlo segue
      // l'anca, il ginocchio partecipa solo sopra il gambale rigido.
      const J = G.base
      let peso = 2
      if (parte === R.gamba) peso = limita((position.getY(i) / k - .35) / (J.anca.y - .35))
      if (parte === R.busto || parte === R.zaino) {
        const h = p.fromBufferAttribute(position, i).divideScalar(k).sub(J.anca).dot(J.su)
        peso = 1 + limita(h / .64)
      }
      if (parte === R.braccio) peso = 3 + limita((uv.getY(i) * 1536 - 802) / 180)
      d = -.1 * peso
    }
    tinta.array[i] += d
  }
  segnate.add(tinta)
  tinta.needsUpdate = true
}

function shader(m, u, ombra) {
  const prepara = m.onBeforeCompile, chiave = m.customProgramCacheKey()
  m.onBeforeCompile = (s, r) => {
    prepara.call(m, s, r)
    s.uniforms.uSagoma = u
    s.uniforms.uBacino = u.bacino
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + (ombra ? 'attribute float tinta; ' : '') + 'uniform vec3 uSagoma[3]; uniform float uBacino;')
      .replace('#include <morphtarget_vertex>', `#include <morphtarget_vertex>
        float segno = tinta - floor(tinta + .5);
        if (segno > .0) {
          float lato = step(.25, segno);
          float tratto = (segno - .125 - lato*.25) * 10.;
          vec3 asse = mix(uSagoma[0], uSagoma[1], lato);
          transformed += asse * (tratto * (tratto > .0 ? uSagoma[2].x : uSagoma[2].y));
        } else {
          float peso = -10. * segno;
          float capo = uSagoma[2].z;
          float corpo = uBacino * max(0., 1.-abs(peso-1.)) + capo * max(0., 1.-abs(peso-2.));
          transformed.y += corpo + mix(uBacino, capo, .72) * max(0., peso-3.);
        }`)
  }
  m.customProgramCacheKey = () => chiave + '-sagoma-pista-1'
}

// Scala e attrezzo da abito() e modello() di corpi-pista.js.
// Lo sciatore vicino risolve le gambe verso i piedi fissi. Le quote
// seguenti sono misurate al centro del casco nelle due pose di base,
// con gli stessi scarponi, in metri per unità di statura.
export function misuraSagoma(n, C) {
  if (C.tavola || !n.maglie[0].geometry.attributes.tinta) return
  let m = n.maglie[0].material
  const tipo = C.bimbo ? (n.i % 2 ? 'bambina' : 'bambino') : C.donna ? 'sciatrice' : 'sciatore'
  const scala = vesti(tipo, n.i * 7 + 3, { cappello: true, casco: true, anni: ANNI_PISTA }).scala * (C.bimbo ? 1 : .96)
  const f = formaSciSagoma(C), sci = formaInScala(formaSci(sceltaGente(n.i * 5 + 2, C.bimbo).sci))
  const k = C.bimbo ? .73 : 1
  const avanti = (sci.avanti + .03) * scala - (f.avanti + .03) * k
  const dietro = (sci.dietro - .03) * scala - (f.dietro - .03) * k
  // Materiale della persona, riutilizzato fra i tre dettagli e fra piste.
  // La banca della folla sopravvive alla scena. Durante un cambio di
  // pista possono esistere per poco due copie dello stesso indice. Serve
  // un materiale indipendente anche per il volto e le macchie, che un
  // clone() di Three perderebbe insieme alle estensioni dello shader.
  if (personali.get(m)?.occupato) {
    m = O.materialePersona(n.panni ?? panniPista(n.i, n.taglia))
    for (const o of n.maglie) o.material = m
  }
  let u = personali.get(m)
  if (!u) {
    u = { value: [new Vector3(), new Vector3(), new Vector3()], bacino: { value: 0 } }
    personali.set(m, u)
    const ombra = new MeshDepthMaterial()
    shader(m, u, false)
    shader(ombra, u, true)
    u.ombra = ombra
    m.addEventListener('dispose', () => { u.occupato = false; ombra.dispose() })
  }
  u.occupato = true
  for (const o of n.maglie) o.customDepthMaterial = u.ombra
  n.misura = { k, scala, f, avanti, dietro, v: u.value, bacino: u.bacino }
  formaSagoma(n)
}

export function formaSagoma(n) {
  const s = n.misura
  if (!s) return
  // Le maglie speciali del soccorso e delle reazioni hanno altre pose.
  if (n.forma !== 'scia' && n.forma !== 'ferma') {
    s.guida = null
    s.testa = 0
    s.bacino.value = 0
    s.v[2].set(0, 0, 0)
    return
  }
  const G = s.guida = guida(n.forma)
  for (const o of n.maglie) segna(o.geometry, s.k, s.f, G)
  const ferma = n.forma === 'ferma'
  const anca = s.k < 1 ? (ferma ? .84 : .775) : (ferma ? .89 : .81)
  const statura = (ferma ? 1.695 : 1.56) * s.scala
  s.anca = anca * s.scala - G.base.anca.y * s.k
  s.altezza = statura - G.base.testa.y * s.k
  s.v[2].set(s.avanti, s.dietro, s.altezza)
  posaSagoma(n, n.maglie[0].morphTargetInfluences)
}

export function posaSagoma(n, w) {
  const s = n.misura, G = s?.guida
  if (!G) return
  const a = s.v[0].copy(G.zero[0]), b = s.v[1].copy(G.zero[1])
  let y = G.base.testa.y, anca = G.base.anca.y
  for (let i = 0; i < G.delta.length; i++) if (w[i]) {
    const d = G.delta[i]
    a.addScaledVector(d.a, w[i])
    b.addScaledVector(d.b, w[i])
    y += d.altezza * w[i]
    anca += d.anca * w[i]
  }
  // Nessuno spostamento del capo contro la neve dopo una caduta.
  const corsa = n.forma === 'scia' ? limita(((n.vc ?? 0) - 3) / 5) : 0
  s.v[2].z = (s.altezza - .06 * s.scala * corsa) * limita((y - .38) / (G.base.testa.y - .38))
  s.bacino.value = s.anca * limita((anca - .44) / (G.base.anca.y - .44))
  s.testa = y + s.v[2].z // la quota del capo che si vede: da qui parte il corpo che la sostituisce (cambio-presa.js)
}
