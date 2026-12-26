// Sezioni della giacca nel suo riferimento a riposo. Anche a busto inclinato
// l'equipaggiamento usa le stesse ossa del punto di attacco. Nessuna ricerca
// di contatto durante l'animazione.
import { SCALA } from './capelli.js'

export const VITA = 1.005, RADIO = 1.18, SPALLA = 1.415
const quote = [VITA-.0205,VITA,VITA+.0205,RADIO,SPALLA]
const sezioni = new WeakMap()

export function appoggi(z) {
  if (sezioni.has(z)) return sezioni.get(z)
  const tagli = new Map(quote.map(y=>[y,[]]))
  const v = new Array(z.n), torso=[]
  for (let j=0; j<z.n; j++) {
    const k=(z.v0+j)*11
    const p=[z.i16[k]*SCALA,z.i16[k+1]*SCALA,z.i16[k+2]*SCALA,k*2]
    v[j]=p
    if (p[1]>.95 && p[1]<1.51 && Math.abs(p[0])<.24) torso.push(p)
  }
  function taglia(a,b,y) {
    const u=(y-a[1])/(b[1]-a[1])
    return [a[0]+u*(b[0]-a[0]),a[2]+u*(b[2]-a[2])]
  }
  for (let k=z.i0; k<z.i0+z.m; k+=3) {
    const a=v[z.i[k]], b=v[z.i[k+1]], c=v[z.i[k+2]]
    const min=Math.min(a[1],b[1],c[1]), max=Math.max(a[1],b[1],c[1])
    if (max<=quote[0] || min>SPALLA) continue
    for (const y of quote) if (min<=y && max>y) {
      const t=tagli.get(y)
      if ((a[1]>y)!==(b[1]>y)) t.push(taglia(a,b,y))
      if ((b[1]>y)!==(c[1]>y)) t.push(taglia(b,c,y))
      if ((c[1]>y)!==(a[1]>y)) t.push(taglia(c,a,y))
    }
  }
  // Ultima intersezione del raggio con la sezione: comprende i bordi
  // sporgenti delle tasche, esclude le maniche oltre la sagoma del torso.
  function fuori(y,a) {
    const t=tagli.get(y), s=Math.sin(a), c=Math.cos(a)
    let r=0
    for (let i=0; i<t.length; i+=2) {
      const p=t[i], q=t[i+1], u=p[0]*c-p[1]*s, v=q[0]*c-q[1]*s
      if ((u>=0)===(v>=0)) continue
      const k=u/(u-v), d=(p[0]+(q[0]-p[0])*k)*s + (p[1]+(q[1]-p[1])*k)*c
      if (d>r && d<.25) r=d
    }
    return r || .15
  }
  function vicino(p) {
    let minimo=Infinity, k=0
    for (const g of torso) {
      const d=(g[0]-p.x)**2+(g[1]-p.y)**2+(g[2]-p.z)**2
      if (d<minimo) {minimo=d; k=g[3]}
    }
    return [[...z.u8.subarray(k+14,k+18)],[...z.u8.subarray(k+18,k+22)]]
  }
  const dati={fuori,vicino}
  sezioni.set(z,dati)
  return dati
}

// Un solo peso per anello, con i due estremi solidali ai rispettivi connettori.
// I pesi delle ossa comuni si sommano prima della quantizzazione a quattro byte.
export function raccordo(A,B,t) {
  if (t<=0) return A
  if (t>=1) return B
  const w=new Map()
  for (let k=0; k<4; k++) for (const [q,s] of [[A,1-t],[B,t]]) {
    const i=q[0][k]
    w.set(i,(w.get(i)??0)+s*q[1][k])
  }
  const peso=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4)
  while (peso.length<4) peso.push([0,0])
  const tot=peso.reduce((s,p)=>s+p[1],0), v=peso.map(p=>Math.round(p[1]*255/tot))
  v[0]+=255-v.reduce((a,b)=>a+b,0)
  return [peso.map(p=>p[0]),v]
}
