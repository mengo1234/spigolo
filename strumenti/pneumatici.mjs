// Battistrada e spalla, solo sulla maglia di primo piano. Ogni settore di
// gomma ha due lati angolari e uno lungo la sezione del pneumatico. Si dimezza
// l'angolo fino alla cucitura del cerchio. Gli altri vertici restano intatti.
// Il generatore passa il binario di una sola auto, nel formato di auto.js.
// Le posizioni sono espresse in decimi di mm. I due LOD ridotti si copiano
// byte per byte e le mappe di ciascuna ruota restano quelle del suo modello.
export function arrotondaAuto(modello, bin) {
  const livello = modello.livelli[0], {v,i,vetri} = livello
  const P = new Int16Array(bin.buffer,bin.byteOffset,v*4)
  const N = new Int16Array(bin.buffer,bin.byteOffset+8*v,v*4)
  const UV = new Uint16Array(bin.buffer,bin.byteOffset+16*v,v*2)
  const I = new Uint16Array(bin.buffer,bin.byteOffset+20*v,i)
  // L'asse della berlina è una media. La ruota anteriore sinistra è 14 mm
  // più avanti. Si misura ogni mozzo separatamente, prima di infittire.
  const numero = a => (P[4*a+2]>0 ? 0 : 2) + (P[4*a]>0 ? 1 : 0)
  const limiti = Array.from({length:4},()=>[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity])
  for (let k=0; k<v; k++) if (N[4*k+3]===2) {
    const q=limiti[numero(k)]
    for (let l=0; l<3; l++) {
      q[l]=Math.min(q[l],P[4*k+l])
      q[l+3]=Math.max(q[l+3],P[4*k+l])
    }
  }
  modello.ruote=limiti.map(([x0,y0,z0,x1,y1,z1])=>{
    if (!(y1>y0)) throw new Error(modello.nome+' senza pneumatico')
    return [(x0+x1)/20000,(y0+y1)/20000,(z0+z1)/20000,(y1-y0)/20000]
  })
  const centri = modello.ruote.map(([,y,z,r]) => [y*10000,z*10000,r*10000])
  const asse = a => centri[numero(a)]
  const partenza = P.length / 4, limite = I.length - vetri
  const nuovi = new Map(), coppie = [], indici = []
  function dividi(a,b) {
    if (N[4*a+3] !== 2 || N[4*b+3] !== 2) return -1
    const [y,z,raggio] = asse(a)
    const ya = P[a*4+1]-y, za = P[a*4+2]-z, yb = P[b*4+1]-y, zb = P[b*4+2]-z
    const ra = ya*ya+za*za, rb = yb*yb+zb*zb
    // Non dividere i raggi, i fianchi interni o i bordi lungo la generatrice.
    if (Math.min(ra,rb) < .64*raggio*raggio || Math.max(ra,rb) > 1.1*raggio*raggio || Math.abs(ya*zb-yb*za) < .19*raggio*raggio) return -1
    const chiave = Math.min(a,b) * partenza + Math.max(a,b)
    const noto = nuovi.get(chiave)
    if (noto !== undefined) return noto
    const i = partenza + coppie.length / 2
    coppie.push(a,b)
    nuovi.set(chiave,i)
    return i
  }
  for (let k=0; k<limite; k+=3) {
    const a=I[k], b=I[k+1], c=I[k+2]
    if (N[a*4+3] !== 2) { indici.push(a,b,c); continue }
    const ab=dividi(a,b), bc=dividi(b,c), ca=dividi(c,a)
    if (ab>=0 && bc>=0 && ca>=0) indici.push(a,ab,ca, b,bc,ab, c,ca,bc, ab,bc,ca)
    else if (ab>=0 && bc>=0) indici.push(a,ab,c, ab,b,bc, ab,bc,c)
    else if (bc>=0 && ca>=0) indici.push(b,bc,a, bc,c,ca, bc,ca,a)
    else if (ca>=0 && ab>=0) indici.push(c,ca,b, ca,a,ab, ca,ab,b)
    else if (ab>=0) indici.push(a,ab,c, ab,b,c)
    else if (bc>=0) indici.push(b,bc,a, bc,c,a)
    else if (ca>=0) indici.push(c,ca,b, ca,a,b)
    else indici.push(a,b,c)
  }
  const n = partenza + coppie.length/2
  const copia = (q,d) => { const r = new q.constructor(d*n); r.set(q); return r }
  if (n > 65535) throw new RangeError(modello.nome + ' supera il limite degli indici a 16 bit')
  const p=copia(P,4), normale=copia(N,4), uv=copia(UV,2)
  for (let i=partenza, k=0; i<n; i++, k+=2) {
    const a=coppie[k], b=coppie[k+1], [y,z]=asse(a)
    const ya=P[a*4+1]-y, za=P[a*4+2]-z, yb=P[b*4+1]-y, zb=P[b*4+2]-z
    const r=(Math.hypot(ya,za)+Math.hypot(yb,zb)) / (2*Math.hypot(ya+yb,za+zb))
    p[4*i]=Math.round((P[4*a]+P[4*b])/2)
    p[4*i+1]=Math.round(y+(ya+yb)*r)
    p[4*i+2]=Math.round(z+(za+zb)*r)
    p[4*i+3]=P[4*a+3]
    const nx=N[4*a]+N[4*b], ny=N[4*a+1]+N[4*b+1], nz=N[4*a+2]+N[4*b+2]
    const s=32767/(Math.hypot(nx,ny,nz)||1)
    normale[4*i]=Math.round(nx*s)
    normale[4*i+1]=Math.round(ny*s)
    normale[4*i+2]=Math.round(nz*s)
    for (let j=0; j<2; j++) uv[2*i+j]=Math.round((UV[2*a+j]+UV[2*b+j])/2)
    normale[4*i+3]=2
  }
  const indice=new Uint16Array(indici.length+vetri)
  indice.set(indici)
  indice.set(I.subarray(limite),indici.length)
  livello.v=n
  livello.i=indice.length
  const resto=bin.subarray(20*v+2*(i+i%2))
  return Buffer.concat([Buffer.from(p.buffer), Buffer.from(normale.buffer), Buffer.from(uv.buffer),
    Buffer.from(indice.buffer), Buffer.alloc(2*(indice.length%2)), resto])
}
