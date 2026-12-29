# Normali del profilo delle labbra

Base e1787d6c, ramo codex/mondo-normali-labbra. Il modulo normali-labbra.js somma i prodotti vettoriali delle facce incidenti sui cinque punti spostati e sui sette inseriti per testa. Una chiamata dopo setIndex in bordo-labbra.js, solo in costruzione. In fase di unione con la U mantenere la chiamata dopo gli ultimi spostamenti della superficie. Nessun aggiornamento per fotogramma.

## Verifiche Node seriali

- node prove/mondo-normali-labbra.mjs confronta il bordo con e1787d6c. Restano identiche 1909 normali esterne per tu e 1912 per maestro. Variazione massima locale 21,03° e 13,25°. Indici, altri attributi e nove morph identici.
- Con PARLATO_REF=3402899a la stessa prova carica in memoria il parlato di Claude. Identici tutti i 14 morph della testa e della parete orale e gli indici, compresi i 128 triangoli della parete.
- node prove/mondo-curva-labbra.mjs conserva le soglie geometriche. Per le sole cinque normali preesistenti spostate il confronto con la testa precedente passa al riferimento Three sulla nuova geometria, anche per i sette nuovi punti. Distanza e scarto dal modulo unitario sotto 1e-6. Orientamento concorde sulle facce controllate nelle 36 pose per testa. Misura aggiuntiva in memoria con computeVertexNormals sulla copia deformata di ogni posa, scarto massimo dalle normali statiche 16,40° tu e 16,89° maestro.
- mondo-palpebre.mjs sulla base si arresta già prima della modifica ai conteggi superati di vertici e triangoli. Eseguita in memoria la versione corretta di 6d085eef su questi sorgenti, superata per entrambi, inclusa identità delle normali tra le costruzioni. File palpebre lasciato intatto.
- Superate anche mondo-labbra-profilo, mondo-commissure, mondo-canini, mondo-bocca, mondo-sorriso, mondo-lingua e mondo-viso.

Nessun browser o workflow. Da verificare sul Mac con luce radente, apertura, sorriso e U dopo integrazione.
