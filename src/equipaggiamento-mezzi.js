import * as T from 'three'
import {officina} from './telone.js'
const gomma=0x202428, lega=0x848887, telaio=0x353c40
// Barra carenata e due banchi indipendenti di ottiche, coi piedi a cavallo del tetto.
export function segnalatori(g,y,z,militare) {
  const {pezzo,tubo,chiudi}=officina()
  const lente=militare?0xa66016:0x154f99, led=militare?0xffbc47:0x62aeff
  pezzo(0,y,z,1.30,.058,.245,gomma,.028)
  pezzo(0,y+.105,z,1.29,.032,.238,telaio)
  pezzo(0,y+.068,z,.30,.087,.211,lega)
  for(let i=-4;i<=4;i++) pezzo(i*.03,y+.066,z,.016,.06,.217,gomma,.005)
  for(const s of [-1,1]){
    pezzo(.45*s,y-.12,z,.114,.195,.16,telaio)
    pezzo(.45*s,y-.172,z,.18,.065,.285,gomma)
    pezzo(.394*s,y+.06,z,.49,.081,.224,lente,.03)
    const lampo=officina()
    for(let i=0;i<6;i++) {
      const x=s*(.195+i*.076)
      pezzo(x,y+.064,z,.058,.05,.227,led,.011)
      lampo.pezzo(x,y+.064,z,.065,.061,.233,led,.014)
    }
    lampo.pezzo(.637*s,y+.063,z,.022,.053,.155,led)
    const o=lampo.chiudi(s<0?'sx':'dx')
    o.material.dispose()
    o.material=new T.MeshBasicMaterial({color:led,toneMapped:false})
    o.castShadow=false;g.add(o)
  }
  if(!militare){
    // Base, molla e stilo della radio.
    tubo([.33,y-.22,z-.68],[.33,y-.08,z-.68],.046,gomma)
    tubo([.33,y-.09,z-.68],[.33,y+.04,z-.72],.017,lega)
    tubo([.33,y+.04,z-.72],[.33,y+.54,z-.88],.007,gomma)
  }
  g.add(chiudi('Barra di segnalazione',.43))
}

// Scorta sul portaruota incernierato del telone, pneumatico invernale a tasselli.
export function portaruota(){
  const {tubo,pezzo,aggiungi,chiudi}=officina()
  const x=-.30,y=1.30,z=-2.73
  for(const a of [-1,1]) {
    tubo([-.66,1.1+a*.17,-2.56],[x,y,z],.033,telaio)
    tubo([.22,.72,-2.57],[x,y+a*.13,z],.024,telaio)
  }
  aggiungi(new T.TorusGeometry(.298,.093,10,40).translate(x,y,z),gomma)
  for(let i=0;i<36;i++){
    const a=2*Math.PI*i/36
    for(const s of [-1,1]) aggiungi(new T.BoxGeometry(.055,.027,.093).rotateY(.31*s).translate(0,.388,s*.047).rotateZ(a).translate(x,y,z),0x2b2e2f)
  }
  tubo([x,y,z-.072],[x,y,z+.08],.226,0x44483e)
  aggiungi(new T.TorusGeometry(.208,.018,8,32).translate(x,y,z-.079),lega)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,b=Math.cos(a),c=Math.sin(a)
    for(const [r,d,h] of [[.147,.038,gomma],[.075,.013,lega]]) tubo([x+b*r,y+c*r,z-.07],[x+b*r,y+c*r,z-.087],d,h)
  }
  pezzo(x,y,z-.097,.084,.085,.051,telaio)
  return chiudi('Ruota di scorta')
}

// Cesta fissata alle traverse del pattino opposto al verricello.
export function cestaAlpina(){
  const {tubo,pezzo,chiudi}=officina()
  for(const z of [-1.1,.62]){
    tubo([-.99,.29,z],[-1.52,.23,z],.024,telaio)
    tubo([-1.04,.07,z],[-1.45,.23,z],.018,lega)
  }
  for(const x of [-1.14,-1.54]){
    for(const y of [.26,.54]) tubo([x,y,-1.52],[x,y,1.08],.021,telaio)
    for(let i=0;i<=12;i++) tubo([x,.26,-1.52+i*2.6/12],[x,.54,-1.52+i*2.6/12],i%3?.007:.018,lega)
  }
  for(const z of [-1.52,1.08]) for(const y of [.26,.54]) tubo([-1.14,y,z],[-1.54,y,z],.02,telaio)
  pezzo(-1.34,.26,-.22,.40,.027,2.6,lega)
  pezzo(-1.34,.394,-.22,.32,.222,2.42,0x424c35,.092)
  for(const z of [-1.14,-.27,.68]){
    pezzo(-1.34,.39,z,.334,.244,.065,0xb07427,.03)
    pezzo(-1.518,.409,z,.031,.072,.089,telaio)
  }
  return chiudi('Cesta alpina')
}

export function sequenza(t){
  const u=(t*1.76)%1
  const p=u%0.5
  return p<.101 || (p>.164 && p<.275) ? u<.5?-1:1 : 0
}

// Forza specifica in assi locali. La fusoliera si raddrizza in crociera
// e cabra quando frena. L'accelerazione laterale inclina il disco in virata.
export function assetto(e,u,dt) {
  if(!(dt>0))return
  const vx=u.vx??0,vz=u.vz??0,s=Math.sin(u.yaw),c=Math.cos(u.yaw)
  const ax=(vx-(e.vx??vx))/dt,az=(vz-(e.vz??vz))/dt
  e.vx=vx;e.vz=vz
  const k=-Math.expm1(-dt*3.1)
  const x=T.MathUtils.clamp((ax*s+az*c)*.055+(vx*s+vz*c)*.006,-.23,.29)
  const z=T.MathUtils.clamp(-(ax*c-az*s)*.058-(vx*c-vz*s)*.005,-.36,.36)
  e.incl.x+=(x-e.incl.x)*k
  e.incl.y+=(z-e.incl.y)*k
}
