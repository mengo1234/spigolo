// Una maschera per ciascun anello dispari della spirale a cinque lati.
// Bit 0..4 liberi solo sulla curva interna. Il sesto campione duplica
// il primo sulla cucitura. Pari e terminali restano interi. Per rifare
// la selezione sul tubo quantizzato usare prove/mondo-spirale.mjs.
const liberi = [
  0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 17, 0, 0, 0, 24, 0, 0,
  0, 12, 0, 0, 6, 6, 0, 0, 3, 3, 3, 0, 17, 17, 0, 0, 0,
  24, 0, 0, 0, 12, 0, 0, 0, 6, 0, 3, 3, 0, 0, 0, 17, 0,
  0, 24, 24, 0, 0, 12, 12, 0, 0, 6, 6, 0, 0, 3, 3, 0, 0,
]

export function alleggerisciCavo(fermi, inizio, passi, lati) {
  if (lati !== 5 || passi !== 2*liberi.length) return
  for (let k=0; k<liberi.length; k++) {
    const anello = inizio + (2*k+1)*(lati+1)
    for (let j=0; j<=lati; j++)
      if (liberi[k] & (1 << (j%lati))) fermi[anello+j]=0
  }
}
