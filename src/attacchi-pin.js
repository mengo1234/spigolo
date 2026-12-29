import { COSA as C } from './attrezzi-forme.js'
import { brugola } from './viti-attacchi.js'

const nero=0x14191f, grafite=0x39404a, satinato=0x8c939a

// Il braccio fresato lavora come una forcella. Tra le due nervature
// rimane una luce passante, protetta dagli smussi sulla faccia interna.
export function forcella(o,alto,c2,s) {
  o.corpo([[-.021,.0038,-.003,.009],[-.016,.005,-.005,.014],
    [-.008,.006,-.005,.015],[.006,.006,-.005,.015],[.012,.004,-.003,.01]],C.vernice,c2,{e:.57,lati:12})
  o.corpo([[-.013,.003,alto-.009,alto-.002],[-.007,.0065,alto-.013,alto+.004],
    [0,.0073,alto-.011,alto+.006],[.006,.006,alto-.012,alto+.004],
    [.009,.004,alto-.007,alto]],C.vernice,c2,{e:.62,lati:12})
  o.entro(0,0,0,-Math.PI/2,0,0,()=>{
    o.corpo([[.006,.005,.009,.020],[.016,.006,.007,.020],[.025,.006,.006,.016],
      [alto-.014,.006,.003,.013],[alto-.006,.005,.002,.009]],C.vernice,c2,{e:.55,lati:12})
    o.corpo([[.006,.005,-.012,.003],[.014,.006,-.012,.0006],[.024,.005,-.011,-.0017],
      [alto-.014,.0058,-.01,-.001],[alto-.006,.005,-.007,.002]],C.vernice,c2,{e:.55,lati:12})
    o.corpo([[.009,.0009,.013,.015,s*.0049],[.017,.001,.010,.016,s*.0057],
      [.026,.001,.009,.013,s*.0058],[alto-.014,.0008,.006,.010,s*.0055]],C.metallo,0x414854,{e:.48,lati:8})
  })
}

// Il registro posteriore resta fermo durante lo sgancio della slitta.
export function registro(o,b,c2) {
  const H=b+.031
  o.tondo([0,H,.239],[0,H,.244],.011,C.gomma,nero,22,.0103)
  o.tondo([0,H,.242],[0,H,.245],.0095,C.metallo,satinato,22,.0084)
  brugola(o,0,H,.2468,.0068,0,18)
  for(const s of [-1,1]) {
    // Morsetto di regolazione e riferimento fisso.
    o.tondo([s*.017,H,.222],[s*.022,H,.222],.0088,C.gomma,nero,18,.0079)
    brugola(o,s*.0237,H,.222,.0068,s,18)
    o.scatola(.003,.012,.002,C.vernice,c2,s*.0192,H,.23,0,s*.38,0,.0007)
    o.scatola(.011,.002,.003,C.metallo,satinato,s*.014,b+.001,.257,0,0,0,.00055)
    for(let i=0;i<5;i++) {
      const t=s*(.088*i+.025),k=i===0||i===4
      o.scatola(k?.0038:.0028,.003,.00062,k ? C.vernice : C.metallo,k ? c2 : satinato,
        s*.0206*Math.cos(t),b+.043,.222+s*.0206*Math.sin(t),0,-t,0,.00013)
    }
  }
}

export function linguetta(o,c2) {
  // Contorno protetto, leva alleggerita in punta e maniglia che si afferra col guanto.
  o.corpo([[-.062,.006,-.001,.001],[-.059,.011,-.003,.003],[-.052,.013,-.003,.004],
    [-.043,.0115,-.0028,.0039],[-.026,.011,-.003,.004],[-.014,.013,-.004,.005],
    [-.003,.016,-.004,.006],[.004,.016,-.003,.0035]],C.vernice,c2,{e:.48,lati:14})
  o.corpo([[-.061,.006,0,.002],[-.058,.01,.001,.0048],[-.054,.011,.002,.0049],
    [-.052,.008,.002,.0035]],C.gomma,grafite,{e:.53,lati:10})
  o.tondo([0,.0036,-.009],[0,.0056,-.009],.0042,C.gomma,nero,12)
  brugola(o,0,.0068,-.009,.0037,'su')
}
