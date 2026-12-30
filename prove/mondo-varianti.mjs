// Da passare direttamente a p.evaluate dopo il filmato leggero, prima di B.veste.
export async function varianti(caduta = null) {
  const gioco = window.__s
  const sc = gioco?.scena, A = gioco?.S?.gente
  const n = A?.lista?.find(o => o.i === 43)
  if (!sc?.c || !A?.pronti || !n?.g.visible || n.corpoVero || !window.fermaTurchese)
    throw Error('Serve la ripresa leggera ferma della sciatrice 43')

  const { formaSagoma } = await import('/src/misure-sagome.js')
  const { c, r } = sc, lod = n.maglie[0].parent
  const posizione = c.position.clone(), rotazione = c.quaternion.clone()
  const visibile = lod.visible, foto = []
  const Mesh = n.maglie[0].constructor
  // Primo esempio di ciascuna taglia nel ciclo di pista, tutti già vestiti da A.crea().
  const esempi = new Map()
  for (let id = 0; id < 14; id++) {
    const taglia = A.F.corpoPista(id)
    if (!esempi.has(taglia)) esempi.set(taglia,id)
  }
  if (esempi.size !== 8) throw Error('Attese otto taglie di pista')
  try {
    lod.visible = false
    for (const [taglia,id] of esempi) {
      if (caduta && taglia !== 8) continue
      const livello = caduta?.livello ?? 0
      const origine = A.lista.find(o => o.i === id)
      if (!origine || (origine.taglia ?? A.F.corpoPista(id)) !== taglia)
        throw Error('Esempio non disponibile per la taglia ' + taglia)
      const C = A.F.corporatura(id,taglia)
      const [geometria,materiale] = A.F.figura(id,livello,taglia)
      // Il materiale personale può essere separato dalla banca al cambio di pista.
      const m = new Mesh(geometria,origine.maglie[livello].material ?? materiale)
      m.customDepthMaterial = origine.maglie[livello].customDepthMaterial
      m.castShadow = true
      const s = origine.misura
      const vettori = s?.v.map(v => v.clone()), bacino = s?.bacino.value
      try {
        // Pesi propri della maglia temporanea. Nessuna posa scritta sugli altri NPC.
        if (!C.tavola) m.morphTargetInfluences[2] = .35
        if (caduta) {
          if (!C.tavola || id !== 3 || ![0,1,2].includes(livello) ||
              m.morphTargetInfluences.length < 25) throw Error('Tavola o posa assente')
          // Indice di posa 25, la base in piedi non occupa un canale.
          m.morphTargetInfluences.fill(0)
          m.morphTargetInfluences[24] = 1
        }
        if (s) formaSagoma({ forma:'scia', misura:{ ...s }, maglie:[m], vc:9 })
        n.corpo.add(m)
        // Azimut posteriore di 35 gradi nel riferimento inclinato degli sci.
        const angolo = (caduta?.gradi ?? 35) * Math.PI / 180
        const centro = caduta ? [.04,.43,0] : [0,C.bimbo ? .60 : .82,0]
        const mira = n.g.localToWorld(n.g.position.clone().set(...centro))
        const da = mira.clone().set(Math.sin(angolo),caduta?.gradi ? .78 : .17,-Math.cos(angolo))
        c.position.copy(da.setLength(caduta ? 1.18 : 2).applyQuaternion(n.g.quaternion)).add(mira)
        c.up.set(0,1,0)
        c.lookAt(mira)
        c.updateMatrixWorld(true)
        let vista = false
        m.onAfterRender = (_r,_scena,camera) => { if (camera === c) vista = true }
        sc.ritrae()
        vista = false
        sc.ritrae()
        if (!vista || r.getContext().isContextLost()) throw Error('Maglia assente ' + taglia)
        const url = r.domElement.toDataURL('image/jpeg',.96)
        if (!url.startsWith('data:image/jpeg;base64,/9j/')) throw Error('JPEG mancante ' + taglia)
        foto.push({ id, taglia, camera:[...c.position.toArray(),...c.quaternion.toArray(),...c.projectionMatrix.toArray()], jpeg:url.split(',')[1] })
      } finally {
        m.removeFromParent()
        // Geometria, materiale e ombra appartengono al gioco.
        if (s) {
          s.v.forEach((v,i) => v.copy(vettori[i]))
          s.bacino.value = bacino
        }
      }
    }
    return foto
  } finally {
    lod.visible = visibile
    c.position.copy(posizione)
    c.quaternion.copy(rotazione)
    c.updateMatrixWorld(true)
    sc.ritrae()
  }
}
