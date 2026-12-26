// Misure locali della biglietteria. Un passo vale una pedata, da valle verso monte.
import * as T from 'three'

export const RAMPE = [-5.95,-4.25], Z0 = 8.14, PEDATA = .335, N = 36
export const Z1 = Z0-N*PEDATA, PIANO = .055, H = 6.2, LATO = .55
const DY = (H-PIANO)/(N-6), HZ = .5/Math.hypot(DY,PEDATA)
export const zScala = k => Z0-k*PEDATA

// Due raccordi parabolici, con tangente orizzontale sotto i pettini.
// La pedata rimane orizzontale anche durante la formazione dell'alzata.
export function quotaScala(k) {
  const d = Math.max(0,Math.min(k,N-k)-1)
  const h = DY*(d<4 ? d*d/8 : d-2)
  return k<=N/2 ? PIANO+h : H-h
}

let metallo
function materia() {
  if (metallo) return metallo
  // Costole ravvicinate di alluminio, col fondo scuro della scanalatura.
  // Le mipmap smorzano le righe più fini avvicinandosi dal ponte.
  const a = []
  for (const v of [119,200,248,255,231,173,104,75]) a.push(v,v,v,255)
  const trama = new T.DataTexture(new Uint8Array(a),8,1,T.RGBAFormat)
  trama.wrapS = T.RepeatWrapping
  trama.generateMipmaps = true
  trama.minFilter = T.LinearMipmapLinearFilter; trama.magFilter = T.LinearFilter
  trama.needsUpdate = true
  return metallo = new T.MeshStandardMaterial({vertexColors:true,map:trama,roughness:.48,metalness:.37})
}

// Una maglia per i due nastri. Le due sagome relative rappresentano lo
// spostamento in un passo e la correzione a metà. L'interpolazione è
// esatta anche lungo i raccordi perché ogni tratto è al più quadratico.
export function gradiniMobili(imp) {
  const p = [], uv = [], col = [], ind = [], passo = [], curva = []
  const forma = new T.BufferGeometry()
  const t = PEDATA/2
  // Profilo dal retro della pedata, sopra il naso smussato, fino al piede dell'alzata.
  const profilo = [
    [-t,-.003,0x353d45],[-t+.009,0,0x747c84],[t-.024,0,0x424a52],
    [t-.018,0,0x97a0aa],[t-.004,0,0xc0c6c9],[t,-.006,0x737983],[t,-DY-.018],
  ]
  for (const [i,x] of RAMPE.entries()) for (let k=-1;k<=N;k++) {
    // Come nell'imbarco, salendo si tiene la scala di destra.
    const a = i ? k : k+1, b = i ? k+1 : k
    const y = quotaScala(a), dy = quotaScala(b)-y, dz = zScala(b)-zScala(a)
    const s = quotaScala(k+.5)-y-.5*dy
    for (let j=0;j<profilo.length-1;j++) {
      const o = p.length/3, c = new T.Color(profilo[j][2])
      for (const l of [1,-1]) for (const q of [j,j+1]) {
        const [u,v] = profilo[q]
        p.push(x+l*LATO,y+v,zScala(a)+u)
        uv.push(l*42+.5,q-j)
        col.push(c.r,c.g,c.b)
        passo.push(0,dy,dz); curva.push(0,s,0)
      }
      ind.push(o,o+2,o+1,o+2,o+3,o+1)
    }
  }
  for (const [nome,a,n] of [['position',p,3],['uv',uv,2],['color',col,3]])
    forma.setAttribute(nome,new T.Float32BufferAttribute(a,n))
  forma.setIndex(ind); forma.computeVertexNormals()
  forma.morphTargetsRelative = true
  forma.morphAttributes.position = [passo,curva].map(a=>new T.Float32BufferAttribute(a,3))
  const o = new T.Mesh(forma,materia())
  o.name = 'Scale mobili della biglietteria'
  o.receiveShadow = true
  o.onBeforeRender = () => {
    // tPrima segue il tempo della scena e rimane continuo anche quando
    // l'aggancio del giocatore rimette in fase il convoglio.
    const passi = HZ*(imp?.tPrima??0), k = passi-Math.floor(passi)
    o.morphTargetInfluences[0] = k
    o.morphTargetInfluences[1] = 4*k*(1-k)
  }
  return o
}

// Il lavoratore riunisce tutti i ferri fissi. I gradini prendono lo
// stesso riferimento locale e si liberano con le maglie dell'isolato.
export function montaScale(G,c,mondo) {
  const o = gradiniMobili(mondo.impianti?.find(i=>i.nome==='Racines-Giovo'))
  o.position.set(c.x,c.y,c.z)
  o.rotation.y = c.giro
  G.add(o)
}
