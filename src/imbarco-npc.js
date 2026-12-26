// I due estremi della stessa persona, in piedi sul tappeto e sul sedile del veicolo.
// La fila resta una sola maglia istanziata anche durante l'imbarco.
import { BufferAttribute, CatmullRomCurve3, Vector3 } from 'three'
import { gruppoDiGente, sarto, officina, modellata } from './folla.js'
import { genteSeduta } from './veicoli.js'

const byte = f => Math.round(Math.min(1, Math.max(-1, f)) * 127 + 127)
const zona = sarto.PARTE
export function filaSeduta(F, posti, ordine, luogo, nastro) {
  const fila = gruppoDiGente(F, ordine.map((i, k) => ({
    posa: 'coda', giacca: i * 7 + posti, x: luogo[k][0], y: 0, z: luogo[k][1],
  })))
  const seduta = genteSeduta(F, posti), { position, normal } = seduta.attributes
  const chi = new BufferAttribute(new Float32Array(fila.attributes.position.count * 4), 4)
  const arrivo = new BufferAttribute(new Float32Array(fila.attributes.position.count * 3), 3)
  let da = 0, a = 0
  ordine.forEach((i, k) => {
    const giacca = i * 7 + posti, cammina = F.persona('coda', giacca, 1).userData
    const seduto = F.persona('sospeso', giacca, 1).userData.zone
    // Le parti hanno lo stesso ordine, ma in alcune pose spariscono lo zaino o il primo
    // bastone. In quei casi i soli vertici in più si richiudono dietro la giacca o nel guanto.
    const parti = [], usati = []
    for (let j = 0; j < seduto.length; j++) (parti[seduto[j] >> 6] ??= []).push(a + j)
    let eccesso = -(parti[zona.bastone]?.length ?? 0)
    for (const z of cammina.zone) if (z >> 6 === zona.bastone) eccesso++
    const centro = luogo[k][0] - (cammina.tavola ? 9 : 0)
    for (let j = 0; j < cammina.zone.length; j++) {
      const tipo = cammina.zone[j] >> 6, manca = tipo === zona.bastone && eccesso-- > 0
      const indice = usati[tipo] ?? 0
      const d = manca ? parti[zona.guanto][0] : (parti[tipo]?.[indice] ?? parti[zona.busto][0])
      if (!manca) usati[tipo] = indice + 1
      arrivo.copyAt(da + j, position, d)
      // Una normale in 24 bit esatti. Nessun attributo aggiuntivo per i vertici su WebGL mobile.
      const N = byte(normal.getX(d)) + 256 * byte(normal.getY(d)) + 65536 * byte(normal.getZ(d))
      chi.setXYZW(da + j, centro, N, k, nastro ?? 0)
    }
    da += cammina.zone.length; a += seduto.length
  })
  seduta.dispose()
  return fila.setAttribute('chi', chi).setAttribute('seduta', arrivo)
}

// Alcune linee girano prima del capolinea. La posa in stazione deve partire esattamente
// dove impianti.js smette di mostrare chi è seduto sulla tratta rettilinea.
export const imbarco = K => Math.max(.5, K.da)
export const sbarco = imp => Math.min(imp.L - .5, imp.corsa.a)

export function dichiarazioniFila(ritardi) {
  return `
attribute vec4 chi, mossa, m0, m1, m2, m3;
attribute vec3 seduta;
varying float vVia;
const float ritardi[8]=float[8](${ritardi.map(v => v.toFixed(2)).join(',')});
float sulSedile() {
  float r=ritardi[int(chi.z+.5)];
  return mossa.y < -90. ? 1.-smoothstep(0.,.55,mossa.z-r) : smoothstep(0.,1.-r*.2,mossa.x);
}
float tappeto(float z) {
  float n=chi.w;
  return max(.133*(1.-smoothstep(n+.25,n+.95,z)), .064*(1.-smoothstep(n+1.9,n+2.6,z)))*smoothstep(-.5,.1,z);
}
`
}
export const normaleFila = `
  vec3 ns=mod(floor(chi.y/vec3(1.,256.,65536.)),256.)/127.-1.;
  objectNormal=mix(objectNormal,ns,sulSedile());
`
export const posizioneFila = `
  int cq=int(chi.z+.5); vec4 cm=cq<2?m0:cq<4?m1:cq<6?m2:m3;
  vec2 co=(cq&1)==0?cm.xy:cm.zw;
  float ck=sulSedile(), cy=transformed.y, cl=transformed.x>chi.x?1.:-1.;
  if (mossa.y > -90.) {
    float zq=mossa.y+co.y, passi=max(0.,zq-chi.w-.2);
    transformed.z+=cl*.15*sin(passi*5.6+chi.z*1.7)*(1.-smoothstep(0.,.9,cy))*smoothstep(0.,.5,passi);
    if (chi.w > 0.) transformed.y+=tappeto(zq)-tappeto(mossa.y);
  }
  transformed.x+=co.x; transformed.z-=co.y*(mossa.y<-90.?-1.:1.);
  // Il busto va prima in avanti, poi scende fra le ginocchia. In uscita il gesto si inverte.
  transformed=mix(transformed,seduta+vec3(0.,mossa.w,0.),ck);
  transformed.z+=.105*4.*ck*(1.-ck)*smoothstep(.76,1.52,cy);
  if (co.y > 500.) transformed=vec3(0.,-60.,0.); // questo posto oggi è vuoto (chi-sale.js)
`

// Gli sci in spalla sono gli ultimi vertici della maglia. Dentro la cabina l'indice
// li esclude e il settimo bersaglio coincide con la persona modellata per la panca.
const passeggeri = new Map()
export function passeggero({ giacca }) {
  if (!passeggeri.has(giacca)) passeggeri.set(giacca, modellata('imbarco', giacca, 1).then(corpo => {
    const g = officina.vesti(corpo, sarto.vestito(giacca))
    g.morphTargetsRelative = true
    g.morphAttributes = corpo.morphAttributes
    return g
  }))
  return passeggeri.get(giacca)
}

// Il tempo è contato dalla posa sul sedile, a ritroso per chi sale. Finché si
// è a bordo i piedi si muovono rispetto al pavimento della cabina, fuori rispetto
// al marciapiede. I due percorsi si incontrano sulla soglia in movimento.
const liscio = (a, b, x) => { const p = Math.min(1, Math.max(0, (x - a) / (b - a))); return p * p * (3 - 2 * p) }
const SOGLIA = 3.56, vie = new Map(), punto = new Vector3(), avanti = new Vector3()
const volta = (a, b, k) => a + k * Math.atan2(Math.sin(b - a), Math.cos(b - a))
// Per ciascun posto, tempo alla soglia, z fra le colonne, x di corsia,
// velocità sulla soglia e a regime. In cima si gira attorno al padiglione.
const VALLE = [
  [1.16, 1.03, 6.12, 1.55, .48], [2.13, 2.09, 5.84, 1.79, .49],
  [3.02, 4.00, 5.34, 1.49, .50], [3.93, 5.05, 5.74, 1.67, .61],
]
const MONTE = [
  [1.19, .12, 8.01, 1.56, 1.13], [2.12, .48, 8.33, 1.48, 1.15],
  [2.86, 1.55, 7.5, 1.55, .99], [3.93, 4.33, 8.14, 1.63, 1.35],
]
function marciapiede(valle, passo, x, z) {
  const nodi = [[SOGLIA, z], [4.55, passo], [5.15, passo + .18], [x, passo + (valle ? 1.25 : 2.75)], [x, 10], [x, 30]]
  const via = new CatmullRomCurve3(nodi.map(([x, z]) => new Vector3(x, 0, z)))
  return { via, metri: via.getLength() }
}

export function allaPorta(posto, j, valle, t, velocita) {
  const [istante, passo, corsia, v0, v] = (valle ? VALLE : MONTE)[j]
  const lato = valle ? -1 : 1, u = t - istante
  const z = (valle ? .2 : -1.2) + velocita * istante, chiave = (valle ? 4 : 0) + j
  if (!vie.has(chiave)) vie.set(chiave, marciapiede(valle, passo, corsia, z))
  const { via, metri } = vie.get(chiave)
  // Metri effettivi dall'uscio, compreso il tratto di rallentamento verso la fila.
  const tempo = Math.max(0, u), r = Math.min(2, tempo)
  const d = v * tempo + (v0 - v) * (r - .25 * r * r)
  via.getPointAt(d / metri, punto)
  via.getTangentAt(d / metri, avanti)
  const fuori = Math.atan2(avanti.x, lato * avanti.z)
  const durata = posto.x > 0 ? 1.04 : 1.63, p = Math.max(0, Math.min(1, 1 + u / durata))
  const siede = 1 - liscio(0, .54, p), cammina = p * p * (2 - p)
  const dx = SOGLIA - 2.5 - posto.x, dz = -posto.z
  const mira = volta(posto.giro + (valle ? Math.PI : 0), Math.atan2(dx, dz), liscio(.1, .84, p))
  const giro = volta(mira, fuori, liscio(.6, 1, p))
  const x = u >= 0 ? punto.x : SOGLIA - dx * (1 - cammina)
  const lungo = u >= 0 ? punto.z : z + velocita * u - lato * dz * (1 - cammina)
  const strada = lato * (d - Math.hypot(dx, dz) * (1 - cammina))
  // La soletta in cemento è larga 90 cm e termina a z=5,7.
  const su = .02 + .18 * liscio(3.85, 4.15, x) * liscio(5.25, 4.98, x) * liscio(5.85, 5.55, lungo)
  return { x: lato * x, z: lungo, strada, su, giro, siede, aBordo: liscio(3.99, SOGLIA, x), sci: d > .59 }
}
