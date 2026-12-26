import * as THREE from 'three'

// Fondo dei copricapi di pelo. Fili singoli da circa mezzo millimetro,
// più fitti e corti dei peli di guardia in rilievo. Un solo tassello
// ripetibile, riusato come colore e altezza, senza immagini di rete.
let materiale
export function sottopelo() {
  if (materiale) return materiale
  const n=64, d=new Uint8ClampedArray(n*n*4)
  let stato=5137
  function r() {
    stato=(Math.imul(stato,1664525)+1013904223)>>>0
    return stato/4294967296
  }
  for(let i=0;i<d.length;i+=4) d[i]=181+40*r()
  // I mazzetti deviano gradualmente verso destra e sinistra. Il singolo
  // filo è un tratto curvo, in ombra alla base, più chiaro sulla punta.
  for(let i=0;i<130;i++){
    const x=r()*n, y=r()*n, p=.30*Math.sin(x*.19635+y*.09817)+.36*(r()-.5)
    const piega=.7*(r()-.5), tono=44*(r()-.5)
    for(let k=0;k<4;k++){
      const l=7+Math.floor(r()*15), u=x+6*r(), v=y+4*r()
      const a=p+.21*(r()-.5), luce=tono+94*(r()-.5)
      for(let j=0;j<l;j++){
        const t=j/l, q=u+j*(a+piega*t), c=Math.floor(q), s=q-c
        const base=(Math.floor(v+j)&63)*n
        const m=(base+(c&63))*4, b=(base+((c+1)&63))*4
        const h=luce+65*t-32
        d[m]+=h*(1-s)
        d[b]+=h*s
      }
    }
  }
  for(let i=0;i<d.length;i+=4){
    d[i+2]=d[i+1]=d[i]=Math.max(60,d[i])
    d[i+3]=255
  }
  const t=new THREE.DataTexture(new Uint8Array(d.buffer),n,n)
  t.wrapS=t.wrapT=THREE.RepeatWrapping
  t.repeat.set(2,2)
  t.minFilter=THREE.LinearMipmapLinearFilter
  t.magFilter=THREE.LinearFilter
  t.anisotropy=4
  t.generateMipmaps=true
  t.needsUpdate=true
  materiale=new THREE.MeshPhysicalMaterial({
    vertexColors:true, side:THREE.DoubleSide, map:t, bumpMap:t, bumpScale:1.55,
    roughness:.96, specularIntensity:.17, sheen:.24,
    sheenColor:new THREE.Color('#d7c6ae'), sheenRoughness:.78,
  })
  return materiale
}
