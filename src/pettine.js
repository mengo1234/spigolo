// Sagoma delle ciocche. Si lavora una volta sola sulle guide originali,
// prima di costruire i nastri, senza duplicare vertici o materiali.
const S = (a, b, x) => {const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t)}
const PI = Math.PI
const caso = (i,j) => {const x = Math.sin(i*44.17+j*327.31)*43758.5453; return x-Math.floor(x)}

// Anche una ciocca sulla piega fra guancia e bocca deve seguire la pelle
// dalle radici. I tre vertici del triangolo possono avere ossa diverse.
export function legame(a, b, c, u, v) {
  const x = 1-u-v
  if (a.w[0] === 255 && b.w[0] === 255 && c.w[0] === 255 && a.o[0] === b.o[0] && b.o[0] === c.o[0]) return [a.o,a.w]
  const pesi = new Map()
  const unisci = (p, k) => {
    for (let j = 0; j < 4; j++) if (p.w[j]) pesi.set(p.o[j], (pesi.get(p.o[j]) || 0) + p.w[j]*k)
  }
  unisci(a,x); unisci(b,u); unisci(c,v)
  const q = [...pesi].sort((a,b) => b[1]-a[1]).slice(0,4)
  while (q.length < 4) q.push([0,0])
  const w = q.map(p=>Math.round(p[1]))
  w[0] += 255-w[0]-w[1]-w[2]-w[3]
  return [q.map(p=>p[0]), w]
}

// Nei baffi la parte centrale sale verso l'esterno. La barba sul mento
// si raccoglie in ciuffi ondulati che si assottigliano verso le punte.
export function pettinaBarba(pt, radice, i, baffi, L) {
  if (L < .005) return
  const [x,y,z] = radice, s = Math.sign(x), u = Math.abs(x)
  const fase = Math.floor((x+.1)*92) * 2.45 + y*65 + z*23 + caso(i,1)*.86
  const lunghezza = S(.004,.040,L), mosso = .5 + .5 * caso(i,2)
  for (let j=1; j<pt.length; j++) {
    const t=j/(pt.length-1), p=pt[j], onda = Math.sin(PI*t*1.55+fase)
    if (baffi) {
      // Un incavo al centro, due ciuffi divisi, un risvolto irregolare ai lati.
      const k = S(.034,.012,u)
      p[0] += s*L*t*(.10*k + .055*onda)
      p[1] += L*t*(.19*k + .12*onda*mosso)
      p[2] += L*t*(.042 + .048*Math.sin(fase+2*t))
    } else {
      const bordo = S(.12,.07,u), mento = S(1.63,1.58,y)
      p[0] += L*t*lunghezza*(.148*onda*mosso - s*mento*.25*bordo)
      p[1] -= L*t*t*lunghezza*mento*.14
      p[2] += L*t*lunghezza*(.14*mento + .142*Math.cos(4.5*t+fase))
    }
  }
}

// Ogni gruppo segue un'onda, con una seconda ondulazione più breve alle
// punte. La parte davanti alla spalla si separa da quella che scende dietro.
export function capelliSciolti(pt, i, seme) {
  const [x,,z] = pt[0], s = Math.sign(x)||1, an = Math.atan2(x, z-.012)
  const gruppo = Math.floor(an*4.8 + seme*.7), fase = gruppo*1.83 + caso(i,1)*.6
  const libero = caso(i,2), spinta = libero > .91 ? 1.18 : .58 + libero*.35
  for (let j = 1; j < pt.length; j++) {
    const t = j/(pt.length-1), p = pt[j], y = p[1]
    const sciolta = S(1.718,1.623,y)*spinta, lunghezza = S(1.680,1.470,y)
    const onda = Math.sin(faseY(y) + fase), piega = Math.cos(faseY(y)*1.24 + fase)
    p[0] += s * sciolta * (.0045 + .0065*onda + .004*lunghezza*piega)
    p[2] += sciolta * (.010*piega + .019*S(-.016,.055,z)*(1-.55*lunghezza))
    p[1] -= sciolta * .008 * Math.cos(fase) * t
  }
  function faseY(y) { return (1.69-y)*(seme%2 ? 28 : 33) }
}

// Lungo le tempie la calotta liscia finisce prima della pelle. Qui si
// campiona direttamente la faccia e si portano i ciuffi sotto l'orlo.
export function* basette(N, liv, testa, seme, pelle, peli) {
  if (liv > 1) return
  const zona = (p, n) => {
    const [x,y,z] = p
    if (Math.abs(x)<.053 || Math.abs(n[0])<.52 || x*n[0]<0 || y<1.661 || y>1.713 || z<.019 || z>.080) return 0
    const a = Math.abs(Math.atan2(x, z-.008))
    const basso = 1.667 + .048*S(1.11,.86,a) + .026*S(1.28,1.52,a)
    return S(basso,basso+.011,y) * S(.86,1.02,a)
  }
  const punti = yield* pelle(testa, liv ? 28 : 225, zona, seme+17)
  const lungo = (p,i) => {
    const lunghezza = .013+.020*S(1.67,1.72,p[1])+.022*Math.pow(caso(i,55),6)
    return Math.min(lunghezza,p[1]-1.658)
  }
  yield* peli(N, punti, {
    lungo, largo:liv ? .0038 : .0014, passi:liv ? 3 : 5, attacco:true,
    alza:(p,i)=>.0023 + .0034*caso(i,7), base:-.00115, punta:.95, storta:1.04,
    verso:(p,n,i)=>[Math.sign(p[0])*.16,-1,-.28+.5*Math.sin(91*p[2]+seme)+.36*(caso(i,2)-.5)],
  })
}

// Profili in millimetri, dal bordo del copricapo fino alle punte.
// La tempia è più aderente, il ciuffo davanti all'orecchio disegna una S,
// sulla nuca il bordo si rompe in riccioli che sporgono dal berretto.
const tempia = [[65,1727,53],[79,1706,45],[86,1693,35],[87,1679,33],[86,1666,35],[83,1649,33]]
const nuca = [[12,1695,-83],[17,1666,-84],[22,1646,-86],[25,1628,-79],[26,1619,-84],[21,1616,-89]]
const lunghi = [[58,1721,41],[79,1697,51],[90,1670,44],[94,1648,45],[93,1616,60],[88,1584,58],[89,1558,45],[96,1527,51],[97,1494,76],[94,1468,101]]
const laterali = [[52,1698,-44],[61,1672,-65],[68,1649,-60],[68,1630,-49],[69,1617,-44],[73,1608,-49]]
const trecce = [[23,1691,-64],[25,1670,-83],[38,1645,-81],[52,1629,-65],[68,1630,-53],[78,1646,-34]]

export function contorno(N, liv, c, seme, modo, curva, ossa) {
  if (liv > 1) return
  const scala = c.x/.0885, nuc = c.dietro/.1095
  for (const s of [-1, 1]) {
    const fase = s + .7*seme
    const ciuffo = (via, n, r, volume, lunghezza, molle) => {
      const tesa = via === tempia, lungo = via === lunghi, dietro = via === nuca || via === trecce
      const passi = lungo ? 24 : 10, totale = liv ? Math.ceil(n / 5) : n
      for (let i=0; i<totale; i++) {
        const a = i*2.400 + fase, j = seme*39 + i + s + 1
        const orlo = Math.sqrt((i+.5)/totale), w = (liv ? 1.65 : 1)*r*(.7+.58*caso(j,27))
        const durata = via===trecce ? .99 : .96 + .034*Math.sin(fase) - lunghezza*caso(j,62)
        const pt = [], no = [], m = liv ? 4 : passi
        for (let k=0; k<=m; k++) {
          const t = k/m, [x,y,z] = curva(via, t*durata)
          const b = a + t*(.65 + .66*Math.sin(fase)), v = volume*orlo*(1-.5*t*t)*(lungo ? .3+.7*S(0,.31,t) : 1)
          const dx = v*Math.cos(b), dz = v*Math.sin(b)
          const piega = Math.sin(t*7 + fase)*t
          const X = x*scala + (dietro ? dx*1.35 : dx*.6) + (lungo ? 5 : 2)*piega
          const Y = y + (dietro ? 1.1 : .3)*dz - (via === laterali ? 1.8*seme : 0)
          const Z = z*(z<0 ? nuc : 1) + (dietro ? dz*.4 : dz) + (lungo ? 8 : 2)*piega
          pt.push([s*X*.001,Y*.001,Z*.001])
          no.push([s*(dietro ? .3 : 1),.05,dietro ? -1 : tesa || lungo ? .45 : -.55])
        }
        const tinta = i%6===0 ? 3 : i%5===1 ? 2 : 0
        N.ciocca(pt,no,t=>.001*w*(.62+.38*S(0,.35,t))*(1-.96*t*t*t), {
          tinta, seme:j%32, molle, storta:.82*Math.cos(a), ossa:lungo ? ossa : null,
        })
      }
    }
    if (modo === 'lunghi') {
      ciuffo(lunghi, 17, 1.75, 12, .48, 7)
    } else if (modo === 'trecce') {
      ciuffo(trecce, 22, 2.65, 18, 0, 0)
    } else {
      ciuffo(tempia, 14, 1.7, 9, .30, 0)
      ciuffo(nuca, 13, 2.6, 14, .29, 1)
      ciuffo(laterali, 10, 1.95, 10, .24, 1)
    }
  }
}
