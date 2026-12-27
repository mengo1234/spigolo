// Una frenata con la gamba sinistra che si solleva. Controlla la risposta
// delle tre molle indipendenti e il rientro a riposo a frequenze diverse.
import { strict as assert } from 'node:assert'
import { molleggia, ORLO } from '../src/orli.js'
const I = { Pelvis:0, Spine2:11, Head:13, L_Calf:3, R_Calf:7 }
for (const hz of [30,60,120]) {
  const d = new Float32Array(1024)
  for (const osso of Object.values(I)) for (const k of [0,5,10]) d[12*osso+k]=1
  let s, orlo=0, gamba=0
  for (let i=0;i<=hz*3;i++) {
    const t=i/hz, moto=Math.sin(Math.PI*Math.min(1,2*t))**2
    d[3]=.05*moto
    d[I.L_Calf*12+7]=.09*moto
    s=molleggia(s,d,0,I,t)
    assert.equal(d[(ORLO+3)*4+1],0)
    orlo=Math.max(orlo,Math.abs(d[ORLO*4]))
    gamba=Math.max(gamba,Math.abs(d[(ORLO+2)*4+1]))
  }
  assert.ok(orlo>.002 && orlo<=.0421)
  assert.ok(gamba>.001 && gamba<=.0261)
  assert.ok(Math.abs(d[ORLO*4])<.0001 && Math.abs(d[(ORLO+2)*4+1])<.0001)
  console.log(hz,'Hz, corsa delle molle in mm',Math.round(orlo*1000),Math.round(gamba*1000))
}
