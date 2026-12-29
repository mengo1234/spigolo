// WSOLA mono su una battuta, prima della lettura. Le due finestre si
// sovrappongono dove le onde si assomigliano di più. Si allungano le vocali
// senza abbassare l'altezza della voce e senza ripetere pezzi della frase.
export function cadenza(c, buffer, taglio, passo) {
  if (!c.createBuffer || !buffer.getChannelData || Math.abs(passo-1)<.006 ||
      taglio[2]<.28 || taglio[2]>4) return null
  const onda=buffer.getChannelData(0), fs=buffer.sampleRate
  const da=Math.round(taglio[1]*fs), n=Math.min(onda.length-da,Math.round(taglio[2]*fs))
  const lunghezza=Math.round(n/passo)
  const h=Math.round(.023*fs), r=Math.round(.008*fs)
  if (Math.min(n,lunghezza)<4*h) return null
  const b=c.createBuffer(1,lunghezza,fs), y=b.getChannelData(0)
  y.set(onda.subarray(da,da+2*h))
  const salto=Math.max(1,Math.round(fs/3000)), campione=Math.max(1,Math.round(fs/1300))
  const delta=lunghezza-n
  let precedente=0
  for(let i=h;i<lunghezza-h;i+=h){
    const resta=lunghezza-i
    const centro=Math.round(i*passo), atteso=precedente+h
    let pos=Math.min(centro,n-2*h)
    if(resta<=2*h) {
      // Si conserva per intero la consonante finale.
      pos=i-delta
    } else {
      const inizio=Math.max(0,centro-r), fine=Math.min(n-2*h,centro+r)
      let massimo=-Infinity
      function cerca(a,z,passo){
        for(let l=a;l<=z;l+=passo){
          let xy=0,xx=1e-8
          for(let k=0;k<h;k+=campione) {
            const x=onda[da+l+k]
            xy+=x*y[i+k]
            xx+=x*x
          }
          const simile=xy/Math.sqrt(xx)
          if(simile>massimo){massimo=simile;pos=l}
        }
      }
      // Il centro segue il tempo voluto. Se la continuità perfetta cade
      // vicina a quel centro non serve cercare un'altra fase.
      if(Math.abs(atteso-centro)<r*.3 && atteso<=fine) pos=atteso
      else if(inizio<=fine){
        cerca(inizio,fine,salto)
        cerca(Math.max(inizio,pos-salto+1),Math.min(fine,pos+salto-1),1)
      }
    }
    const a=da+pos
    for(let k=0;k<h;k++) {
      const t=k/h
      y[i+k]+=(onda[a+k]-y[i+k])*t*t*(3-2*t)
    }
    y.set(onda.subarray(a+h,a+Math.min(resta,2*h)),i+h)
    precedente=pos
  }
  return {buffer:b,taglio:[taglio[0],0,lunghezza/fs]}
}
