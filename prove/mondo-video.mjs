// Confronto sincrono senza codificatori esterni. Sul PC basta rimuxare con -c copy.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
export async function affianca(p, sequenza, file, fps = 60) {
  const w = 2240, h = 680
  await p.evaluate(async (width,height,fps) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d',{alpha:false})
    let errore
    const blocchi = []
    const encoder = new VideoEncoder({
      error(e) { errore = String(e) },
      output(chunk) {
        const a = new Uint8Array(chunk.byteLength)
        chunk.copyTo(a)
        let s = ''
        for (let i=0;i<a.length;i+=16384) s+=String.fromCharCode(...a.subarray(i,i+16384))
        blocchi.push([chunk.timestamp,btoa(s)])
      }
    })
    encoder.configure({ codec:'vp8',width,height,framerate:fps,bitrate:12000000,latencyMode:'realtime' })
    window.coppia = async (immagini, titolo, i, fine) => {
      if (errore) throw Error(errore)
      ctx.fillStyle = '#121c28'
      ctx.fillRect(0,0,width,height)
      ctx.fillStyle = 'white'
      ctx.font = 'bold 24px sans-serif'
      await Promise.all(immagini.map(async (src,k) => {
        const img = new Image()
        img.src = 'data:image/jpeg;base64,'+src
        await img.decode()
        const scala = Math.min(width/2/img.width,(height-50)/img.height)
        const x = k*width/2
        ctx.drawImage(img,x+(width/2-img.width*scala)/2,50,img.width*scala,img.height*scala)
        ctx.fillText((k?'DOPO':'PRIMA')+'     '+titolo,x+24,33)
      }))
      const frame = new VideoFrame(canvas,{timestamp:Math.round(1e6*i/fps)})
      encoder.encode(frame,{keyFrame:i%fps===0})
      frame.close()
      if (fine || encoder.encodeQueueSize>8) await encoder.flush()
      if (errore) throw Error(errore)
      if (fine) encoder.close()
      return blocchi.splice(0)
    }
  },w,h,fps)
  const header = Buffer.alloc(32)
  header.write('DKIF')
  header.writeUInt16LE(32,6)
  header.write('VP80',8)
  header.writeUInt16LE(w,12)
  header.writeUInt16LE(h,14)
  header.writeUInt32LE(fps,16)
  header.writeUInt32LE(1,20)
  header.writeUInt32LE(sequenza.length,24)
  const dati = [header]
  let n = 0
  for (const [i,{prima,dopo,titolo}] of sequenza.entries()) {
    const immagini = [prima,dopo].map(nome=>readFileSync(nome,'base64'))
    const pezzi = await p.evaluate((...a)=>window.coppia(...a),immagini,titolo,i,i===sequenza.length-1)
    for (const [tempo,base64] of pezzi) {
      const buf = Buffer.from(base64,'base64'), meta = Buffer.alloc(12)
      meta.writeUInt32LE(buf.length)
      assert.equal(Math.round(tempo*fps/1e6),n)
      meta.writeBigUInt64LE(BigInt(n++),4)
      dati.push(meta,buf)
    }
  }
  assert.equal(n,sequenza.length)
  writeFileSync(file,Buffer.concat(dati))
}
