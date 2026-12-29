# Conflitto fra unità delle texture nella ripresa della terrazza

Mac 52453120977, lavoro 162263771294. Nella pagina del copione compare ripetutamente GL_INVALID_OPERATION su drawElements con due sampler di tipo diverso sulla stessa unità. Segue CONTEXT_LOST_WEBGL. L'ordine non dimostra causalità. Mancano ancora materiale e uniformi responsabili. Nessun intervento su rendering condiviso.

SONDA_SAMPLER=1 prima di mondo-oggetti-tavola.mjs --mac abilita la registrazione nel documento prima dell'avvio. La sonda annota useProgram, uniform1i e uniform1iv per contesto. Cerca sampler attivi di tipo diverso con unità coincidenti prima del draw, verifica il sospetto coi valori restituiti da WebGL e scrive un JSON per programma con nomi, tipi, unità, etichette shader disponibili e pila. Nessuna chiamata a getError e nessuna soppressione dei draw. La strumentazione altera i tempi, quindi questa prova non vale per le prestazioni. Un risultato vuoto non esclude un problema intermittente.

Node mondo-sampler-test con due contesti simulati e aggiornamento di un array da offset, più mondo-oggetti-tavola --secco, superati. Riprendere in Ultra la vista originale prima e dopo e comunicare eventuali collisioni alla chat del rendering.
