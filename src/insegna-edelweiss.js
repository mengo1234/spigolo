// La targa storica del Passo Giovo adattata alla trave del portale attuale.
// Spazio locale di portaleBelvedere. La faccia della trave è a z = 0,45.
import { TAVOLE } from './disegni-misure.js'

const fronte = 0.652
const asse = (x) => 3.506 - 0.127 * (x / 2.78) ** 2

// Un'unica tavola, con la vena lungo l'arco. I due tagli a sgorbia sugli
// estremi hanno la stessa sezione anche sul retro. Il bisello si chiude
// attorno a tutta la sagoma, compresi gli intagli.
function tavola(C, M) {
  const legno = M.T('legno', 0x997e62, { mosso: 0, neve: 0 })
  const taglio = M.T('legno', 0xbf9a70, { mosso: 0, neve: 0 })
  const bordo = M.T('legno', 0x694930, { mosso: 0, neve: 0 })
  const tinta = C.tinta(legno), T = C.tinta(taglio), B = C.tinta(bordo)
  const file = [[-.422,2.724],[-.385,2.78],[-.23,2.751],[-.187,2.705],
    [-.142,2.746],[0,2.722],[.142,2.746],[.187,2.705],[.23,2.751],[.385,2.78],[.422,2.724]]
  const n = 10, ultime = file.length - 1
  const p = (i,j) => {
    const [v,w] = file[j], x = w * (2 * i / n - 1)
    return [x, asse(x) + v, fronte - .092]
  }
  const inVista = ([x,y]) => {
    const q = x * .993
    return [q, asse(q) + (y - asse(x)) * .957, fronte]
  }
  const uv = (punti) => punti.map(([x,y]) => [x * .27, (3.5 + .98 * (y - asse(x))) / TAVOLE])
  function spessore(a, b) {
    const c = inVista(b), d = inVista(a)
    const e = [a[0], a[1], fronte - .018], f = [b[0], b[1], fronte - .018]
    C.quad(bordo, a,b,f,e, null,B)
    C.quad(taglio, e,f,c,d, null,T)
  }
  for (let i=0; i<n; i++) {
    for (let j=0; j<ultime; j++) {
      const retro = [p(i,j), p(i+1,j), p(i+1,j+1), p(i,j+1)]
      const faccia = retro.map(inVista)
      C.quad(legno, ...faccia, uv(faccia), tinta)
      const dietro = retro.reverse()
      C.quad(bordo, ...dietro, uv(dietro), B)
    }
    spessore(p(i,0),p(i+1,0))
    spessore(p(i+1,ultime),p(i,ultime))
  }
  for (let j=0; j<ultime; j++) {
    spessore(p(n,j),p(n,j+1))
    spessore(p(0,j+1),p(0,j))
  }
}

// Brattee a due falde, disuguali e incurvate. Il disco centrale dorato
// unisce il fiore al supporto, con cinque piccoli capolini sul primo piano.
function stella(C, M, x, y, z, r, grande) {
  const n = grande ? 11 : 8
  const chiaro = M.T('tinta', grande ? 0xfff9e9 : 0xe9ce99, { neve: 0 })
  const ocra = M.T('tinta', 0xd89532, { neve: 0 })
  C.tondo([x,y,z-.016], [x,y,z+.17*r], .35*r, ocra, n, .28*r)
  for (let k=0; k<n; k++) {
    const a=2*Math.PI*k/n + (grande ? .07*Math.sin(5*k) : 0)
    const c=Math.cos(a), s=Math.sin(a), l=k%2 ? .82 : 1
    const punto=(u,v,h)=>[x+r*(c*u-s*v), y+r*(s*u+c*v), z+r*h]
    const punta=punto(l, grande ? -.105 + .11*Math.cos(3*k) : 0, .024)
    const base=punto(.21,0,.142), centro=punto(.542*l,.018,.158)
    const sinistra=punto(.416,-.146,.053), destra=punto(.412,.165,.052)
    C.quad(chiaro, sinistra,punta,centro,base)
    C.quad(chiaro, destra,base,centro,punta)
  }
  if (grande) C.in(1, () => {
    for (let i=0; i<5; i++) {
      const a=i*2*Math.PI/5, X=x+.162*r*Math.cos(a), Y=y+.162*r*Math.sin(a)
      C.tondo([X,Y,z+.155*r],[X,Y,z+.235*r],r*.098, M.giallo,6,r*.071)
    }
  })
}

export function insegnaEdelweiss(C, M) {
  C.senza(() => {
    tavola(C,M)
    for (const l of [-1,1]) {
      // Due staffe a ponte dalla trave alla tavola. Il secondo foro,
      // in basso, chiude le regge posteriori sotto il bordo della trave.
      const x=l*2.554
      C.scatola(.103,.163,.133,M.ferroA, x,3.8,.505)
      C.scatola(.086,.755,.029,M.ferroA, x,3.486,.549)
      C.in(1, () => {
        for (const h of [-.277,.277]) {
          const y=asse(x)+h
          C.tondo([x,y,fronte-.004],[x,y,fronte+.009],.042,M.ferroA,10)
          C.tondo([x,y,fronte+.007],[x,y,fronte+.024],.026,M.zinco,6,.024)
        }
        stella(C,M,l*2.312,asse(2.312),fronte,.17,false)
      })
    }
    // La rosetta sporge fino al filo della tavola. Anche dal gradino
    // il bordo superiore lascia scoperti i petali bassi.
    C.tondo([0,4.11,.445], [0,4.11,.626], .091, M.scuro, 10, .061)
    C.tondo([0,4.11,.615], [0,4.11,.663], .092, M.ferroA, 10, .069)
    stella(C,M,0,4.11,.666,.226,true)
    const scuro = { colore: '#24170e', corsivo:true, serif:true, stile:'incisa', alto:.073 }
    C.scritta('Willkommen in der', 2.945, 0, 3.747, fronte+.008, scuro)
    C.scritta('EDELWEISSHÜTTE', 4.427, 0, 3.461, fronte+.008, { colore:'#fff1d2', serif:true, stile:'rilievo', alto:.087 })
    C.scritta('Jaufenpass     m. 2094', 3.245, 0, 3.236, fronte+.008, { ...scuro, alto: .064 })
  })
}
