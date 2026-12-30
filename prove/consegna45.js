// Le leve della consegna del 30 dicembre per prove/fluido45.mjs: NUOVE=consegna45.js … 'leve=main,senza-magri,senza-gazebi' (STATI=main: nelle passate pari la leva resta accesa).
// Magri e gazebi leggeri sono di nuovo accesi: le leve li spengono. «main» li spegne tutti e due, com'è su 9fd5c85d4. Chi costa di più con la leva dice quanto fanno risparmiare.
const A = await import('/src/magri.js'), G = await import('/src/gradini-armi.js')
const magri = () => { const p = A.MAGRI.accesi; A.MAGRI.accesi = false; return () => { A.MAGRI.accesi = p } }, gazebi = () => { const p = G.GRADINI.gazebi; G.GRADINI.gazebi = false; return () => { G.GRADINI.gazebi = p } }
globalThis.__leveNuove = () => ({ 'senza-magri': magri, 'senza-gazebi': gazebi, main: () => { const L = [magri(), gazebi()]; return () => { for (const f of L) f() } } })
globalThis.__preparaLeve = (S) => { let conMagri = 0, conGradini = 0; S.scenaAp.traverse((o) => { if (!o.isMesh) return; if (A.magriDi(o.geometry)) conMagri++; if (o.geometry.userData.gradini) conGradini++ }); return { conMagri, conGradini, magri: A.MAGRI.accesi, gazebi: G.GRADINI.gazebi } }
