// La sequenza è la stessa per la prova geometrica e per le foto.
// Si riparte da fermo, un giro di assestamento e uno di ripresa.
export function* camminata(A, nome, dopo) {
  const { T, tu, posaIdeale, Impronta, Passi, andatura, fotogramma, aTerraPer,
    cadenza, avanzaScarponi, passoScarponi, scena, materia, camera } = A
  const tavola = nome.startsWith('tavola'), fresca = nome.endsWith('fresca')
  const attrezzo = tavola ? 'tavola' : 'sci', affondo = fresca ? .24 : 0
  // A questa velocità la falcata è entro il limite per entrambe le suole.
  // Le due riprese devono quindi coincidere al fotogramma, impronte comprese.
  const v = 1.02, dt = cadenza(v)/64, neve = (x,z) => .082*x-.089*z
  const piano = { altezza: () => 0, normale: () => new T.Vector3(0,1,0) }
  const passi = new Passi(), F = fotogramma(), d = { v, attrezzo, affondo, fresca: Number(fresca), gelo: 0 }
  const o = { x: 0, z: 0, rotta: 0, v, vx: 0, vz: -v, t: 0, alza: .75*affondo, suola: tavola ? .13 : undefined }
  const pedone = { passi, d, neve }
  passi.metti(o)
  const orme = A.orme ??= new Impronta(scena, materia, neve, () => fresca ? -15 : 15, 16)
  orme.svuota()
  orme.margine = () => fresca ? -15 : 15
  const traccia = []
  function tocca(i,f) {
    traccia.push([i,f.x,f.z,f.r])
    const sx = Math.sin(f.r), sz = -Math.cos(f.r), y = neve(f.x,f.z)+.055
    const fondo = .012+.014*v/4+affondo
    orme.premi(f.x-.085*sx, y, f.z-.085*sz, f.x+.13*sx, y, f.z+.13*sz, .062, fondo, fondo+.01)
    // A differenza del gioco lo studio salta i fotogrammi fra uno scatto
    // e il successivo. Finire tutto il lotto prima di misurare la profondità.
    orme.aggiorna(Infinity)
  }
  const tav = A.tav
  const sotto = { aperti: [1,1], centro: new T.Vector3(0,-9,0), q: new T.Quaternion(), z: [-.27,.27], gira: [0,0] }
  tav.metti(tavola)
  tav.gruppo.visible = false
  tu.chi = d
  for (const p of tu.piedi) p.userData.sci.visible = false
  // Come nel gioco le impronte si disegnano prima di chi cammina e prima del coperchio di profondità.
  tu.gruppo.traverse(m => { if (m.isMesh) m.renderOrder = -29 })
  for (let f=1; f<=127; f++) {
    o.t = dt*f
    o.z = -o.t*v
    if (dopo) avanzaScarponi(pedone,dt,o,tocca,cadenza,aTerraPer)
    else passi.passo(dt,o,tocca)
    o.y = neve(o.x,o.z)
    o.quota = Math.min(o.y,...passi.p.map(p => neve(p.x,p.z)))
    andatura(F,passi,o,neve)
    if (dopo) passoScarponi(F,pedone,o,aTerraPer(v))
    tu.applica({ ...posaIdeale(0), rotta: 0, spigolo: 0, tempo: o.t, vento: 0, sparisce: [1,1],
      mani: ['sciolta','sciolta'], scalzo: 1, caduto: F })
    if (tavola) tav.segui(sotto)
    tu.colloca(o.x,o.z,piano,o.rotta,o.quota-affondo)
    tu.gruppo.updateMatrixWorld(true)
    if (f<64) continue
    const mira = new T.Vector3(0,o.y+(fresca ? .32 : .45),o.z)
    camera.position.copy(mira).add(new T.Vector3(-2.01,.22,-.31))
    camera.lookAt(mira)
    camera.updateMatrixWorld()
    if (!orme.m.visible || !orme.o.visible || !orme.g.drawRange.count || orme.lotto) throw Error('Orme incomplete')
    if (tav.gruppo.visible || tu.piedi.some(p => p.userData.sci.visible)) throw Error('Attrezzo ai piedi')
    if (tavola && tav.scarponi.some(s => !s.maglia.visible || !s.maglia.geometry.index?.count)) throw Error('Scarpone assente')
    const caviglie = tu.piedi.map(p => p.getWorldPosition(new T.Vector3()).toArray())
    yield { f: f-64, mira, caviglie, impronte: JSON.stringify([o.z,o.t,passi.fase,traccia]) }
  }
}
