import { Sphere, Box3, Vector3, Matrix4, Frustum, PerspectiveCamera } from 'three'
import assert from 'node:assert/strict'
import { neveInCampo, NEVE_CAMPO } from '../src/neve-campo.js'
import { ALZA } from '../src/rilievo.js'

const sphere = new Sphere(), f = new Frustum(), box = new Box3(), o = {geometry:{boundingBox:box},matrixWorld:new Matrix4()}
let viste = 0, scartate = 0
for (const aspect of [0.55,16/9]) for (const pitch of [-1.4,-.4,0,.3]) for (let a=0;a<24;a++) {
  const c = new PerspectiveCamera(65,aspect,.1,4800)
  c.position.set(123, 2000+a*4, -175)
  c.rotation.set(pitch,a*Math.PI/12,.05,'YXZ')
  if (a%3===0) c.setViewOffset(1920,1080,180,120,1280,720)
  c.updateMatrixWorld()
  f.setFromProjectionMatrix(new Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  for (let i=-8;i<8;i++) for (let j=-8;j<8;j++) {
    box.min.set(i*160,1960+i*6,j*160)
    box.max.copy(box.min).add(new Vector3(160,70,160))
    const bord = box.clone().expandByVector(new Vector3(0,ALZA+1,0))
    if (f.intersectsBox(bord)) assert(neveInCampo(o,f))
    if (!f.intersectsSphere(box.getBoundingSphere(sphere))) continue
    controlla(o)
  }
}
function controlla(o) {
  viste++
  if (!neveInCampo(o,f)) {
    scartate++
    NEVE_CAMPO.prima63=true
    assert(neveInCampo(o,f))
    NEVE_CAMPO.prima63=false
    o.matrixWorld.makeTranslation(0,1,0)
    assert(neveInCampo(o,f))
    o.matrixWorld.identity()
  }
}
assert(scartate > 0)
console.log({viste,scartate})
