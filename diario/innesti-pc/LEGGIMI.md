# Integrazione con la camminata di Claude

Questa parte è separata dal ramo codex/passaggio-pc. Il modulo passo-scarponi.js e la prova sono pronti, gli agganci vanno verificati sulla versione di Claude arrivata su main. In cloud la versione di riferimento del suo ramo era 589d41d. Nessuna sua sorgente provvisoria viene distribuita qui.

1. Prima di procedere controlla che main contenga a-piedi.js e posa-piedi.js e che il lavoro su stacco.js sia consegnato. Controlla se Claude ha risolto nel frattempo gli stessi casi.
2. Integra codex/passo-scarponi in un ramo di lavoro aggiornato. Controlla separatamente con git apply --check le due patch di questa cartella. La prima aggancia la camminata in a-piedi.js. La seconda riguarda il rientro del piede in stacco.js. Se sono cambiate le funzioni trasferisci solo quanto ancora serve a mano, rispettando le novità di Claude. Verifica che il rig usi le grandezze corrette e la dipendenza da posa-piedi.js sia soddisfatta.
3. Prova con node prove/passo-scarponi.mjs e con le prove di camminata di Claude. Verifica a video le impronte e i passaggi tra neve profonda, pista e ghiaccio con entrambi i tipi di scarpone. Lo studio fotografico non ha ancora superato la verifica di visibilità, va completato sul PC. Su legno è stata provata solo la simulazione.
