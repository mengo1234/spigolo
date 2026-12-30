// Da importare per primo nelle prove Node: atleta.js prova a scaricare gli atleti appena lo si importa, e senza browser quella promessa cade. Solo quella si ignora.
process.on('unhandledRejection', (e) => { if (!/BASE_URL|Invalid URL|fetch failed/.test(String(e?.message))) throw e })
