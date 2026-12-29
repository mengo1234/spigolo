// A conserva il taglio alle spalle già presente in main. B aggiunge
// il controllo della fascia. Non cambia né ricarica le istanze.
export function primaBosco63(bosco, prima) {
  const stampi = [...bosco.modelli, ...bosco.leggeri, ...bosco.sotto, ...bosco.ricchi]
  for (const o of stampi) o.userData.fasciaIntera = prima
  return stampi.length
}
