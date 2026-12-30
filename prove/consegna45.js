// Le leve della consegna del 30 dicembre per prove/fluido45.mjs: NUOVE=consegna45.js … 'leve=stamattina,magri,gazebi' 'vivo:1080' (STATI=stamattina: nelle passate pari la leva resta accesa).
// «stamattina» rimette com'erano su dcfd323de le due cose spente su 9fd5c85d4: edifici lontani magri e gazebi leggeri.
const A = await import('/src/magri.js'), G = await import('/src/gradini-armi.js')
const magri = () => { const p = A.MAGRI.accesi; A.MAGRI.accesi = true; return () => { A.MAGRI.accesi = p } }, gazebi = () => { const p = G.GRADINI.gazebi; G.GRADINI.gazebi = true; return () => { G.GRADINI.gazebi = p } }
globalThis.__leveNuove = () => ({ magri, gazebi, stamattina: () => { const L = [magri(), gazebi()]; return () => { for (const f of L) f() } } })
globalThis.__preparaLeve = (S) => { let conMagri = 0, conGradini = 0; S.scenaAp.traverse((o) => { if (!o.isMesh) return; if (A.magriDi(o.geometry)) conMagri++; if (o.geometry.userData.gradini) conGradini++ }); return { conMagri, conGradini, magri: A.MAGRI.accesi, gazebi: G.GRADINI.gazebi } }
