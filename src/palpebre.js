// Correzione del solo bersaglio di chiusura, durante la preparazione
// delle teste giocabili. Le due basi condividono le UV ma non gli indici.
export function chiusuraPalpebre(g, mossa) {
  const { position: p, uv } = g.attributes, delta = g.morphAttributes.position[mossa]
  const indici = g.index.array, x = i => Math.abs(p.getX(i))
  // La ventola sul fondo dell’orbita ha come primo anello il margine
  // interno delle due palpebre. I due vertici di fondo restano nascosti.
  const centri = []
  for (let i=0;i<p.count;i++) {
    if (Math.abs(uv.getY(i)*1024-291.71)<.1 && Math.abs(Math.abs(uv.getX(i)*1024-512)-74.32)<.1 &&
        p.getZ(i)>.09 && p.getZ(i)<.096) centri.push(i)
  }
  const discesa = [0,1,.95,.76,.53,.27,.09]
  const rilievo = [0,.00115,.00048,.00036,.00016,0,0]
  for (const centro of centri) {
    const anelli = [[centro]], distanza = new Uint8Array(p.count).fill(255)
    distanza[centro] = 0
    for (let n=1;n<discesa.length;n++) {
      const anello = []
      for (let j=0;j<indici.length;j+=3) {
        const a=indici[j], b=indici[j+1], c=indici[j+2]
        if (distanza[a]!==n-1 && distanza[b]!==n-1 && distanza[c]!==n-1) continue
        for (const i of [a,b,c]) if (distanza[i]===255) {
          distanza[i]=n
          anello.push(i)
        }
      }
      anelli.push(anello)
    }
    const bordo = anelli[1].sort((a,b)=>x(a)-x(b))
    if (bordo.length!==16) continue
    const interno=bordo[0], esterno=bordo.at(-1)
    const larghezza=x(esterno)-x(interno)
    if (larghezza<.02 || larghezza>.03) continue
    // I canti fissano inclinazione e apertura propria di ciascun occhio.
    // La linea di contatto passa sotto la pupilla. Il lembo superiore
    // compie più strada e si appoggia davanti a quello inferiore.
    for (let n=1;n<anelli.length;n++) for (const i of anelli[n]) {
      const t=Math.max(0,Math.min(1,(x(i)-x(interno))/larghezza))
      const arco=4*t*(1-t), asse=p.getY(interno)*(1-t)+p.getY(esterno)*t
      const linea=asse-.00248*arco, sopra=p.getY(i)>asse
      const rientro=n===1 ? (sopra ? -.00052 : .00032)*arco : 0
      // Conserva una fascia di pelle fra orlo, piega e arcata. Portare
      // tutte le file alla stessa quota schiacciava la trama in chiusura.
      // Rilascia la piega verso la tempia e il naso. La quinta fila
      // accompagna la quarta, senza ripiegarsi sotto di essa.
      if (n>4 && delta.getY(i)===0) continue
      const fuori=Math.max(0,x(interno)-x(i),x(i)-x(esterno))
      const quota=discesa[n]*Math.max(0,1-fuori/.006)
      const dy=(linea-p.getY(i))*quota+rientro
      const dz=sopra ? arco*rilievo[n] : arco*.00018
      delta.setXYZ(i,0,dy,dz)
    }
  }
}
