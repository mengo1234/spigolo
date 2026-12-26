// Nara Motion. Una riga di 84 valori per fotogramma, 60 Hz.
// Conserva la stessa misura di polso, gomito e caviglia per tutta la corsa.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Vector3,Quaternion } from 'three'
import assert from 'node:assert/strict'
export function apriPose(dir){
  const leggi=f=>readFileSync(join(dir,f))
  const {ranges,count}=JSON.parse(leggi('poses.json'))
  const righe=new Float32Array(Uint8Array.from(leggi('poses.bin')).buffer)
  assert.equal(righe.length,84*count)
  function osso(f,n) {return new Quaternion().fromArray(righe,84*f+n*4).normalize()}
  function punta(q,l=1) {return new Vector3(0,l,0).applyQuaternion(q)}
  function posa(f){
    const numeri=[]
    for(let i=0;i<2;i++) {
      // All'origine, il busto è già orientato lungo la curva. Misuriamo polso e gomito rispetto a lui.
      const n=i*7,s=i?-1:1, braccio=osso(f,n+9), av=braccio.clone().multiply(osso(f,n+10))
      const mano=av.clone().multiply(osso(f,n+11))
      const u=punta(braccio,.305),a=punta(av,.264),m=u.clone().add(a)
      const gomito=u.addScaledVector(m,-u.dot(m)/m.lengthSq()).normalize()
      const coscia=osso(f,0).multiply(osso(f,n+5)),stinco=coscia.clone().multiply(osso(f,n+6))
      const caviglia=punta(coscia,.42).add(punta(stinco,.397))
      const polso=new Vector3(s*.183,1.429,-.012).add(m)
      const palmo=new Vector3(s,0,0).applyQuaternion(mano)
      numeri.push(...polso,...gomito,...punta(mano),...palmo,righe[84*f+77]+caviglia.y-.106)
    }
    return numeri
  }
  return {righe,ranges,osso,punta,posa}
}
