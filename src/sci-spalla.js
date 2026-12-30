// Il numero del tetto. Lo zero corrisponde alla spalla e l'uno all'appoggio.
// Al ritorno si ripercorrono le stesse pose nel verso opposto.
import { Euler, MathUtils as M, Matrix4, Quaternion, Vector3 } from 'three'

const fase = (u, a, b) => M.smootherstep(u, a, b)
const { sin, cos, PI } = Math
const locale = { x: 0, y: 0, z: 0 }
const lungo = .052, fuori = .029
const stretta = new Matrix4(), orienta = new Euler(0,0,0,'YXZ'), rot = new Quaternion()
const uno = new Vector3(1,1,1), centro = new Vector3(), matrice = new Matrix4()

// Il bacino arretra per lasciare spazio alle ginocchia mentre si piega
// il busto. Le mani scendono prima dello sgancio e restano fra gli attacchi.
export function chinoSci(c,k,B) {
  const T = c.T
  T[B.ginocchia] += .477*k
  T[B.sx] += 91*k
  T[B.brx] += 20*k
  T[B.bz] -= .195*k
  T[B.tx] -= 18*k
  for (let i=0;i<2;i++) {
    const o = i ? B.R : B.L
    c.mano(i,M.lerp(T[o],i ? -.166 : .166,k),M.lerp(T[o+1],.106,k),M.lerp(T[o+2],.062,k),k)
    c.dita(i,.32+.1*k,.25)
  }
}

export function mettiSci(c, i, presa, f, su, u, out) {
  const lato = i ? -1 : 1, s = sin(c.giro), k = cos(c.giro), scala = c.k ?? 1
  const tira = fase(u,.015,.29), centra = fase(u,.14,.41), separa = fase(u,.30,.55)
  const terra = fase(u,.43,1), giu = fase(u,.16,1)
  // Le solette sono a contatto sulla spalla. Alzando le code si passa
  // davanti al viso senza attraversarlo e si dividono gli attacchi.
  const spalla = (presa.x-c.x)*k - (presa.z-c.z)*s
  const x = M.lerp(spalla-.041*scala, 0, centra) + lato * M.lerp(.0205, .255*scala, separa)
  const z = M.lerp((presa.x-c.x)*s + (presa.z-c.z)*k + .365*scala, .481*scala, tira)
  const y = M.lerp(presa.y+.018*scala, c.y+1.315*scala, tira)
  out.x = M.lerp(c.x+x*k+z*s, f.x, terra)
  out.z = M.lerp(c.z+z*k-x*s, f.z, terra)
  out.y = M.lerp(y, f.y+.025, giu) + .043*tira*(1-centra)
  out.su = M.lerp(M.lerp(.245,1.335,tira),su,fase(u,.372,.873))
  out.rollio = -lato * PI*.5 * (1-fase(u,.412,.703))
  return out
}

function vincola(c, o, i, presa) {
  const j = o + i
  presa = fase(presa,.86,1) // finché la mano arriva o se ne va la portano le molle: scritta di netto saltava
  c.X[j] = M.lerp(c.X[j],c.T[j],presa)
  c.V[j] *= 1-presa
}

// Spazio libero fra puntale e talloniera. L'indice segue la larghezza
// della tavola e il palmo guarda la faccia stampata, anche durante il giro.
export function afferraSci(c, i, q, u, B, guanti) {
  const presa = (i ? 1 : fase(u,.034,.365)) * (1-fase(u,.795,.975))
  q.presa = presa
  if (!presa) return
  const p = c.locale(locale,q.x,q.y,q.z), lato = i ? -1 : 1
  const o = i ? B.R : B.L, m = i ? B.mR : B.mL, t = c.T
  const piega = q.rollio + lato*.79*fase(u,.48,.74)
  const a = sin(piega), b = cos(piega), s = sin(q.su), k = cos(q.su)
  const anticipo = -.07 + .48*fase(u,.01,.17) + .25*fase(u,.39,.56) - .59*fase(u,.56,.77)
  const dx = -lato*b*cos(anticipo), dy = -lato*a*k*cos(anticipo)-s*sin(anticipo)
  const dz = -lato*a*s*cos(anticipo)+k*sin(anticipo)
  const nx = a, ny = -b*k, nz = -b*s
  // Prima il guanto avvolge entrambi gli sci, il pollice disteso sulla
  // faccia esterna. Poi scorre 34 mm verso lo spigolo per dividerli.
  const fascia = fase(u,.55,.72)
  const poggia = i ? 1-fase(u,.01,.17) : 0
  // Al primo contatto con lo sci piatto la mano si serra sul fianco.
  const chiudi = (guanti ? .0065 : .0038)*fase(u,.675,.76)
  const bordo = -lato * (.037 + c.k*((guanti ? .024 : .019)-.005*fascia-.034*poggia-chiudi))
  const alto = c.k*((guanti ? .007 : .003)-.009*fascia+.014*poggia)-.01
  q.asse = bordo*cos(q.rollio)-alto*sin(q.rollio)
  q.alto = bordo*sin(q.rollio)+alto*cos(q.rollio)
  const x = p.x - lungo*dx - fuori*nx + q.asse/c.k
  const y = p.y - lungo*dy - fuori*ny + q.alto*k/c.k
  const z = p.z - lungo*dz - fuori*nz + q.alto*s/c.k
  const ferma = fase(presa,0,.96)
  c.mano(i,M.lerp(t[o],x,presa),M.lerp(t[o+1],y,presa),M.lerp(t[o+2],z,presa),M.lerp(t[m],1,presa))
  const basso = fase(u,.31,.70)
  const palmo = fase(presa, .06, .84)
  c.palmo(i,M.lerp(t[o+6],dx,palmo),M.lerp(t[o+7],dy,palmo),M.lerp(t[o+8],dz,palmo),
    M.lerp(t[o+9],nx,palmo),M.lerp(t[o+10],ny,palmo),M.lerp(t[o+11],nz,palmo))
  c.gomito(i,lato*(.54+.5*basso),-1+1.15*basso,-.11-.42*basso)
  c.dita(i,.16+.49*presa,.12+.31*presa-(i ? 1.05*(1-fase(u,.035,.205)) : 0))
  t[i ? B.spR : B.spL] += presa * (6+7*sin(PI*fase(u,0,.54))-5*basso)
  // La molla del corpo rimane libera fuori dal contatto. Durante la presa
  // il polso, il piano del gomito e le falangi hanno un solo bersaglio.
  for (let j=0;j<14;j++) vincola(c,o,j,ferma)
  vincola(c,m,0,ferma)
}

function scarto(eng,p,q,lato) {
  const c = p.corpo, e = eng.presa(p,lato,stretta,fuori,lungo).elements
  const a = -q.alto, b = q.asse, s = sin(c.giro), k = cos(c.giro)
  const dz = -a*sin(q.su)
  q.dx = e[12]-q.x-(k*b+s*dz)
  q.dy = e[13]-q.y+a*cos(q.su)
  q.dz = e[14]-q.z-(k*dz-s*b)
}

// La posa delle ossa è definitiva solo dopo Corpo.quadro. Riagganciamo
// l'attrezzo al centro reale del palmo, sullo stesso fotogramma.
export function posaSci(eng,p,h) {
  const coppia = p.m.sciTetto
  if (!coppia) return
  const i = +(coppia[1].h === h), q = coppia[i], c = p.corpo
  if (q.h !== h || !coppia[1].presa) return
  const r = coppia[1]
  scarto(eng,p,r,'R')
  const comune = i ? 1 : 1-fase(q.presa,.8,1)
  if (!i && comune < 1) scarto(eng,p,q,'L')
  centro.set(q.x+M.lerp(q.dx,r.dx,comune)*r.presa,q.y+M.lerp(q.dy,r.dy,comune)*r.presa,q.z+M.lerp(q.dz,r.dz,comune)*r.presa)
  rot.setFromEuler(orienta.set(q.su,c.giro,q.rollio))
  matrice.compose(centro,rot,uno).premultiply(p.gruppo.G.matrixWorld)
  eng.cose.metti(h,matrice,1,q.lontano)
}
