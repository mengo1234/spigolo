// Solo per il banco. Applicare dopo Atleta.vesti, prima della prima compilazione.
// La chiave viene letta prima di onBeforeCompile. Non dipende quindi da un
// userData.insieme che aggancia può inizializzare durante la compilazione.
export function presidia(m, aggancia, correggi = true, osserva = () => {}) {
  if (!m.isMeshStandardMaterial || !['corpo', 'testa'].includes(m.name)) return
  const prima = m.onBeforeCompile, chiave = m.customProgramCacheKey()
  const proprio = Object.hasOwn(m, 'onBeforeCompile')
  m.onBeforeCompile = function (q, r) {
    prima.call(this, q, r)
    const primaLuce = !!q.insieme_
    if (correggi && !primaLuce) aggancia(this, q)
    osserva({ nome: this.name, proprio, chiave, primaLuce, skinning: q.skinning,
      mosso: q.fragmentShader.includes('#define MOSSO'),
      uniformi: Object.keys(q.uniforms).filter(k => k.startsWith('u')) })
  }
  if (correggi) m.customProgramCacheKey = () => chiave + ':luce-atleta-v1'
}

// Punto d'ingresso facoltativo per una pagina di prova già dotata di luce.
// Passare i moduli della pagina, evitando di cambiare l'ordine degli import.
export function installa(Atleta, THREE, aggancia, correggi = false) {
  const vesti = Atleta.prototype.vesti
  Atleta.prototype.vesti = function (o, ...args) {
    const risultato = vesti.call(this, o, ...args)
    const m = o.material
    const locale = THREE.Material.prototype.isPrototypeOf(m)
    const setter = !!Object.getOwnPropertyDescriptor(THREE.Material.prototype, 'onBeforeCompile')?.set
    presidia(m, aggancia, correggi, dati => console.info('CORPO_LUCE ' + JSON.stringify({
      id: m.id, locale, setter, correggi, ...dati
    })))
    return risultato
  }
  return () => { Atleta.prototype.vesti = vesti }
}
