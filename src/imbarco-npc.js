// I due estremi della stessa persona, in piedi sul tappeto e sul sedile del veicolo.
// La fila resta una sola maglia istanziata anche durante l'imbarco.
import { BufferAttribute, CatmullRomCurve3, Vector3, Quaternion, Matrix4 } from 'three'
import { gruppoDiGente, sarto, officina, modellata, modellaSupplemento } from './folla.js'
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
    let collo = 0, quanti = 0; for (let j = 0; j < cammina.zone.length; j++) if (cammina.zone[j] >> 6 === zona.collo) { collo += fila.attributes.position.getZ(da + j); quanti++ } // attorno a cosa gira la testa
    const posto = k + 0.4 * Math.min(1, Math.max(0, (quanti ? collo / quanti : 0) + 0.5))
    for (let j = 0; j < cammina.zone.length; j++) {
      const tipo = cammina.zone[j] >> 6, manca = tipo === zona.bastone && eccesso-- > 0
      const indice = usati[tipo] ?? 0
      const d = manca ? parti[zona.guanto][0] : (parti[tipo]?.[indice] ?? parti[zona.busto][0])
      if (!manca) usati[tipo] = indice + 1
      arrivo.copyAt(da + j, position, d)
      // Una normale in 24 bit esatti. Nessun attributo aggiuntivo per i vertici su WebGL mobile.
      const N = byte(normal.getX(d)) + 256 * byte(normal.getY(d)) + 65536 * byte(normal.getZ(d))
      chi.setXYZW(da + j, centro, N, posto, nastro ?? 0)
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

/** L'orologio di chi aspetta (secondi): lo manda avanti figuranti.js. */
export const ORA_FILA = { value: 0 }
/** In mossa.z, oltre al tempo da quando si è arrivati, viaggia chi è la squadra: così la stessa fila non fa mai due volte le stesse cose. */
export const segna = (tempo, squadra) => Math.min(60, Math.max(0, tempo)) + 64 * (((squadra % 97) + 97) % 97)
export function dichiarazioniFila(ritardi) {
  return `
attribute vec4 chi, mossa, m0, m1, m2, m3;
attribute vec3 seduta;
varying float vVia;
const float ritardi[8]=float[8](${ritardi.map(v => v.toFixed(2)).join(',')});
uniform float uOra;
float casoF(float n) { return fract(sin(n*12.9898+4.1)*43758.5453); }
float vagaF(float t, float s) { return (sin(t*.61+s*5.1)+sin(t*1.07+s*9.7)*.6+sin(t*1.73+s*3.3)*.35)/1.95; }
// Chi aspetta non è una statua: guarda in giro, sposta il peso, si appoggia ai bastoni, batte i piedi. Ognuno coi suoi tempi.
void aspetta(inout vec3 p, inout vec3 n, float k) {
  if (k < .01) return;
  float idx=floor(chi.z+.5), s=idx*1.37+floor(mossa.z/64.)*2.71, t=uOra*(.7+.6*casoF(s)), y=p.y;
  float cx=chi.x<-5.?chi.x+9.:chi.x, cz=((chi.z-idx)/.4-.5)*smoothstep(.9,1.42,y), lato=p.x>cx?1.:-1.;
  float g=t*.33+s, gi=floor(g), occhi=mix(casoF(gi+s*7.),casoF(gi+1.+s*7.),smoothstep(0.,.2,g-gi))*2.-1.;
  float peso=vagaF(t*.55,s), giu=.5+.5*vagaF(t*.37,s+3.), poggia=smoothstep(.2,.75,vagaF(t*.23,s+8.)), freddo=smoothstep(.45,.7,vagaF(t*.19,s+15.));
  float w=smoothstep(.05,.95,y), busto=smoothstep(.95,1.38,y), testa=smoothstep(1.41,1.5,y);
  float a=k*(testa*occhi*.85+busto*(occhi*.2+.1*peso)), c=cos(a), q=sin(a);
  vec2 r=p.xz-vec2(cx,cz); p.xz=vec2(cx,cz)+vec2(c*r.x+q*r.y,c*r.y-q*r.x); n.xz=vec2(c*n.x+q*n.z,c*n.z-q*n.x);
  float av=k*(.05*vagaF(t*.8,s+5.)+.2*poggia)*max(0.,y-.95); p.z+=av; p.y-=.35*av*poggia;
  p.z+=k*testa*(y-1.46)*.3*vagaF(t*.9,s+21.);
  p.x+=k*peso*.055*w; p.y-=k*w*(.012+.03*giu+.012*sin(t*1.9+s));
  p.y+=k*freddo*.045*max(0.,sin(t*7.+lato*1.57))*(1.-smoothstep(.3,.8,y));
}
float sulSedile() {
  float r=ritardi[int(chi.z+.5)];
  return mossa.y < -90. ? 1.-smoothstep(0.,.55,mod(mossa.z,64.)-r) : smoothstep(0.,1.-r*.2,mossa.x);
}
float tappeto(float z) {
  float n=chi.w;
  return max(.133*(1.-smoothstep(n+.25,n+.95,z)), .064*(1.-smoothstep(n+1.9,n+2.6,z)))*smoothstep(-.5,.1,z);
}
`
}
export const normaleFila = `
  vec3 ns=mod(floor(chi.y/vec3(1.,256.,65536.)),256.)/127.-1.;
  { vec3 pv=position; aspetta(pv,objectNormal,(1.-sulSedile())*(mossa.y<-90.?.6:1.)); }
  objectNormal=mix(objectNormal,ns,sulSedile());
`
export const posizioneFila = `
  int cq=int(chi.z+.5); vec4 cm=cq<2?m0:cq<4?m1:cq<6?m2:m3;
  vec2 co=(cq&1)==0?cm.xy:cm.zw;
  float ck=sulSedile(), cy=transformed.y, cl=transformed.x>chi.x?1.:-1.;
  { vec3 nv=vec3(0.,1.,0.); aspetta(transformed,nv,(1.-ck)*(mossa.y<-90.?.6:1.)); }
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

// Gli sci conservano i loro indici anche sotto la giacca vicina. Dentro la cabina la maglia
// li esclude e il settimo bersaglio coincide con la persona modellata per la panca.
const passeggeri = new Map()
function vestitoInCabina(giacca, livello) {
  const chiave = giacca + ':' + livello
  const prepara = livello === 'vicino' ? modellaSupplemento : modellata
  if (!passeggeri.has(chiave)) passeggeri.set(chiave, prepara('imbarco', giacca, livello).then(corpo => {
    if (!corpo) return null
    const g = officina.vesti(corpo, sarto.vestito(giacca))
    g.morphTargetsRelative = true
    g.morphAttributes = corpo.morphAttributes
    return g
  }))
  return passeggeri.get(chiave)
}
export const passeggero = ({ giacca }) => vestitoInCabina(giacca, 1)
export const passeggeroVicino = giacca => vestitoInCabina(giacca, 'vicino')

// Il tempo è contato dalla posa sul sedile, a ritroso per chi sale. Finché si
// è a bordo i piedi si muovono rispetto al pavimento della cabina, fuori rispetto
// al marciapiede. I due percorsi si incontrano sulla soglia in movimento.
const liscio = (a, b, x) => { const p = Math.min(1, Math.max(0, (x - a) / (b - a))); return p * p * (3 - 2 * p) }
const SOGLIA = 3.56, vie = new Map(), punto = new Vector3(), avanti = new Vector3()
const volta = (a, b, k) => a + k * Math.atan2(Math.sin(b - a), Math.cos(b - a))
// Per ciascun posto, tempo alla soglia, z fra le colonne, x di corsia,
// velocità sulla soglia e a regime. In cima si gira attorno al padiglione.
const VALLE = [
  [1.16, .99, 6.22, 1.55, .48], [2.13, 2.09, 5.91, 1.79, .49],
  [3.02, 4.08, 5.41, 1.55, .47], [4.11, 5.48, 6.43, 1.90, .75],
]
const MONTE = [
  [1.19, .17, 7.91, 1.74, 1.53], [2.12, .58, 8.33, 1.47, 1.09],
  [2.86, 1.55, 7.51, 1.55, .90], [3.93, 1.95, 8.48, 1.16, .69],
]
// Tempi dalla soglia al contatto e alla spalla, inizio e fine del rientro
// in corsia. Poi x sulla banchina, distanza lungo l'anta, angolo del busto,
// velocità relative alla cabina e ritardo della torsione rispetto ai passi.
// A valle si ripercorrono i gesti a ritroso per posare il paio nell'anta.
const PRESA_V = [
  [.39, 1.44, .48, 1.59, 3.90, .62, -.17, .83, -.91, .11],
  [.48, 1.31, .60, 1.49, 4.12, .56, -.34, .35, .78, -.17],
  [.35, 1.83, .64, 1.13, 3.87, .37, 4.01, .02, .76, 0],
  [.56, 1.78, .81, 1.58, 3.86, .74, 3.53, .29, -.66, -.17],
]
const PRESA_M = [
  [.61, 1.62, .64, 1.84, 3.90, .36, -.06, .81, .57, .04],
  [.48, 1.25, .60, 1.32, 3.97, .57, .75, .57, .09, -.17],
  [.31, 1.37, .50, 1.36, 3.86, .74, 2.70, .11, -.26, -.17],
  [.50, 1.83, .70, 1.38, 3.86, .71, 2.71, .01, .42, .26],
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
  const verso = Math.atan2(corsia - SOGLIA, lato * (passo + .2 - z))
  let giro = u < 0 ? volta(mira, verso, liscio(.6, 1, p)) : volta(verso, fuori, liscio(.86, 1.72, u))
  let x = u >= 0 ? punto.x : SOGLIA - dx * (1 - cammina)
  let lungo = u >= 0 ? punto.z : z + velocita * u - lato * dz * (1 - cammina)
  // Un passo di lato, accanto all'anta. La destra raggiunge gli sci
  // quando il corpo è quasi fermo rispetto alla cabina.
  const anta = j < 2 ? 1 : -1
  const [inizio, fine, richiamo, liberi, riga, laterale, svolta, vaX, vaZ, rit] = (valle ? PRESA_V : PRESA_M)[j]
  const dopo = Math.max(0, u - inizio)
  const k = liscio(0, inizio, u) * (1 - liscio(richiamo, liberi, u))
  x += k * (riga + dopo * vaX - x)
  lungo += k * (z + velocita * u + lato * anta * (laterale + dopo * vaZ) - lungo)
  const kg = liscio(0, inizio, u) * (1 - liscio(richiamo + rit, liberi, u))
  giro += (svolta + (valle && j < 2 ? Math.PI * 2 : 0) - giro - (valle ? Math.PI : 0)) * kg
  const strada = lato * (d - Math.hypot(dx, dz) * (1 - cammina))
  // La soletta in cemento è larga 90 cm e termina a z=5,7.
  const su = .02 + .18 * liscio(3.85, 4.15, x) * liscio(5.25, 4.98, x) * liscio(5.85, 5.55, lungo)
  const trasporto = liscio(inizio, fine, u)
  return { x: lato * x, z: lungo, strada, su, giro, siede, aBordo: liscio(3.99, SOGLIA, x), trasporto, presa: liscio(.02, inizio, u), sci: trasporto === 1 }
}

// Il carico prende e lascia il sedile in circa mezzo metro. Lo strappo della
// morsa e il vento restano quelli del veicolo, anche con la cabina vuota.
export function caricoSedile(imp, s) {
  const cabina = imp.tipo === 'cabinovia'
  const inizio = cabina ? -.2 : imbarco(imp.corsa), fine = cabina ? imp.L - 1.2 : sbarco(imp)
  return liscio(0, .54, Math.min(s - inizio, fine - s))
}

// Prima del cambio di maglia la persona segue la rotazione della pendola
// in coordinate del mondo, attorno al perno sulla fune. La traiettoria a
// terra dà già la direzione, quindi si esclude la curva attorno alla puleggia.
const su = new Vector3(0, 1, 0), rotazione = new Quaternion()
export class Pendola {
  constructor() {
    this.matrice = new Matrix4()
    this.perno = new Vector3()
    this.giro = new Quaternion()
  }
  leggi(matrice, yaw, t) {
    this.t = t
    this.matrice.copy(matrice)
    this.perno.setFromMatrixPosition(matrice)
    this.giro.setFromRotationMatrix(matrice).multiply(rotazione.setFromAxisAngle(su, -yaw))
  }
  applica(t, p, q, peso) {
    if (t !== this.t || peso <= 0) return
    rotazione.identity().slerp(this.giro, peso)
    p.sub(this.perno).applyQuaternion(rotazione).add(this.perno)
    q.premultiply(rotazione)
  }
}
