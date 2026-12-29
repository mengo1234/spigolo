# Gambe di chi viene buttato giù (ramo claude/spigolo-gambe-caduta) · 29 dicembre 2026

Fabio ha visto in foto uno tirato fuori dall'auto a pancia in giù con gli stinchi dritti per aria. Non era un caso: su 128 spinte le ginocchia si chiudevano quasi sempre fino a 40° e metà delle volte i piedi restavano su.

In `cadere.js`: le gambe cedono meno (si va in ginocchio, non a palla), i piedi pesano e strisciano dietro, col bacino basso lo stinco non si rizza, la terra non rilancia il corpo in su, rilassarsi a terra non fa girare come una trottola, chi resta in ginocchio col petto giù si distende.
Prova: `node prove/gambe-caduta.mjs [foglio.png]`, in piano e in discesa. In discesa forte si può rotolare: limiti più larghi, ma alla fine tutti distesi.

Visto nello studio, non ancora in partita. Difetti piccoli: 1 caduta in discesa su 128 finisce col bacino a ponte (un ginocchio resta sotto e fa da puntello; prima non capitava); a volte chi cade in avanti resta un secondo a quattro zampe prima di stendersi.
Già rotte su main prima di questo ramo, non toccate: `inerzia-gente.mjs` («un arto entra nella neve», 3 cm), `mondo-soccorre.mjs` («contatto con la giacca»), e `guida-auto.mjs`, che non parte più in Node perché `pattini.js` ora tira dentro `sciatore.js` e `atleta.js`, che usa `import.meta.env.BASE_URL`.
