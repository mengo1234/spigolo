// Le volute che non si disegnano erano davvero coperte? Raggio per raggio, da dentro, dal bordo e da lontano: quanto copre la nube intera e quanto quella sfoltita. node prove/fumo-nascosto.mjs
const THREE = await import('three'), { Cortina, CORTINA, vicina } = await import('../src/cortina.js'); let male = 0
const c = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 500), POSTI = { bordo: [[3, 1.3, -6], [3, 1.2, -12]], dentro: [[4, 1.5, -9], [12, 1.5, -9]], dietro: [[9, 1.5, -9], [0, 1.2, -9]], fuori: [[0, 1.4, 12], [1, 1.2, -9]] }
for (const s of [2, 8, 16]) {
  const N = new Cortina(new THREE.Scene(), () => 0); N.vento = () => [1.2, 0.3]; const q = { x: 0, y: 0.03, z: -9 }; for (let k = 0; k < s * 60; k++) { if (k < CORTINA.dura * 60) N.soffia(q, 1 / 60, 1, 0); N.passo(1 / 60) }
  for (const [nome, [da, a]] of Object.entries(POSTI)) {
    c.position.set(...da); c.lookAt(...a); c.updateMatrixWorld(true); N.tappa = []; for (let i = 0; i < N.quante; i++) N.D.array[i * 4 + 3] = 1; const m = c.matrixWorldInverse.elements, V = []
    const guarda = () => { const h = Math.tan(Math.PI / 6), O = []; let peso = 0; for (let y = -4; y <= 4; y++) for (let x = -7; x <= 7; x++) { const px = x / 7.5 * h * 16 / 9, py = y / 4.5 * h; let t = 1; for (let i = 0; i < N.quante; i++) { const k = i * 4, v = new THREE.Vector3(N.P.array[k], N.P.array[k + 1], N.P.array[k + 2]).applyMatrix4(c.matrixWorldInverse), d = -v.z, r = N.P.array[k + 3], f = vicina(d, r) * N.D.array[k + 3]; if (d < 0.1 || f <= 0.003) continue; const e = Math.hypot(px * d - v.x, py * d - v.y) / r; if (e < 1) { peso++; t *= 1 - Math.min(1, (1 - e) * 1.5) * N.C.array[k + 3] * f } } O.push(1 - t) } return [O, peso / O.length] }
    const [A, pA] = guarda(); for (let k = 0; k < 160; k++) N.nasconde(m); const t0 = performance.now(); for (let k = 0; k < 80; k++) N.nasconde(m); const ms = (performance.now() - t0) / 80, [B, pB] = guarda(), perso = Math.max(...A.map((v, i) => v - B[i])), bene = perso < 0.12 && ms < 0.6; if (!bene) male++
    console.log(`${bene ? 'ok ' : 'NO '} ${s} s, ${nome}: strati per punto ${pA.toFixed(1)} → ${pB.toFixed(1)}, copertura persa al massimo ${(perso * 100).toFixed(0)}%, conto ${ms.toFixed(2)} ms`)
  }
}
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
