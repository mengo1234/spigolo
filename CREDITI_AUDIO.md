# Crediti audio di Spigolo

## Voci sintetiche preregistrate

Testi originali per Spigolo, recitazione sintetica con [Supertonic 3 di Supertone](https://huggingface.co/Supertone/supertonic-3). Sono stati usati solo i [timbri predefiniti inclusi nel pacchetto](https://huggingface.co/Supertone/supertonic-3/tree/main/voice_styles). Nessuna registrazione di riferimento, imitazione di attori o clonazione personalizzata.

Il modello e i preset distribuiti insieme hanno [licenza BigScience Open RAIL-M del 18 agosto 2022](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE). La sezione 6 lascia i diritti sull'uscita a chi la genera nei limiti della licenza. L'allegato A, punto e, richiede di indicare l'origine artificiale. La copertina, la pagina di ascolto e i metadati dei file la dichiarano. I pesi e gli stili del modello rimangono fuori dal sito. La licenza del modello non è una licenza CC0 sui file del gioco.

In ogni riga i due file contengono la stessa registrazione. Montaggio per Spigolo a 24 kHz mono, filtro sulle frequenze basse, attenuazione dinamica delle sibilanti, tagli con dissolvenza, livellamento, codifica Opus a 40 kb/s e AAC a 64 kb/s. Il [registro delle battute](prove/testi-voce.json) riporta i singoli testi e i timbri. Gli intervalli in secondi sono nell'[indice](src/battute-incise.json).

I pacchetti `gente-*` e `dialoghi26-*` sono le voci dei passanti, dei carabinieri, dei venditori e di Bomba per strada: testi originali, Supertonic 3, timbri miscelati fra i dieci preset (`strumenti/cast-timbri.json`), Open RAIL-M. Nessuna voce di persone reali.

| File in public/voci | Autore e fonte dei timbri | Licenza del modello e dei timbri | Uso |
|---|---|---|---|
| maestro-0.ogg, maestro-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Piega e carico |
| maestro-1.ogg, maestro-1.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Spalle, bacino e busto |
| maestro-2.ogg, maestro-2.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Mani, ginocchia e piedi |
| maestro-3.ogg, maestro-3.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Appoggio, tibie e altezza |
| maestro-4.ogg, maestro-4.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Profilo, caduta e precedenza |
| maestro-5.ogg, maestro-5.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Equilibrio e atterraggio |
| maestro-6.ogg, maestro-6.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Salti, salita e ripartenza |
| maestro-7.ogg, maestro-7.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Correzioni a destra |
| maestro-8.ogg, maestro-8.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Correzioni a sinistra |
| terrazza.ogg, terrazza.m4a | Supertone, Supertonic 3 F1–F5 e M1–M5 | Open RAIL-M | Quattordici conversazioni, anche in tedesco |
| pista.ogg, pista.m4a | Supertone, Supertonic 3 F1–F5 e M1–M5 | Open RAIL-M | Quattordici conversazioni, anche in tedesco |
| ritmo-0.ogg, ritmo-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Incoraggiamenti e frenata |
| ritmo-1.ogg, ritmo-1.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Ripartenza, direzioni e gobbe |
| avvisi.ogg, avvisi.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Zaino, fiato, emergenze e lupi |
| partenza.ogg, partenza.m4a | Supertone, Supertonic 3 F3 e M1 | Open RAIL-M | Speaker alla partenza e maestro all’atterraggio |
| distanza-0.ogg, distanza-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Rifugio a 50–500 m |
| distanza-1.ogg, distanza-1.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Rifugio a 550 m–1 km |
| distanza-2.ogg, distanza-2.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Rifugio a 1,1–2 km |
| distanza-3.ogg, distanza-3.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Rifugio a 2,1–3 km |
| distanza-4.ogg, distanza-4.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Rifugio a 3,1–4 km |
| distanza-5.ogg, distanza-5.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Rifugio a 4,1–5 km |
| toni-0.ogg, toni-0.m4a | Supertone, Supertonic 3 M3 | Open RAIL-M | Toni, battute 1–10 |
| toni-1.ogg, toni-1.m4a | Supertone, Supertonic 3 M3 | Open RAIL-M | Toni, battute 11–20 |
| toni-2.ogg, toni-2.m4a | Supertone, Supertonic 3 M3 | Open RAIL-M | Toni, battute 21–30 |
| toni-3.ogg, toni-3.m4a | Supertone, Supertonic 3 M3 | Open RAIL-M | Toni, battute 31–40 |
| toni-4.ogg, toni-4.m4a | Supertone, Supertonic 3 M3 | Open RAIL-M | Toni, battute 41–50 |
| banco-0.ogg, banco-0.m4a | Supertone, Supertonic 3 F1 | Open RAIL-M | Barista 1, saluti, ordinazioni e servizio |
| banco-1.ogg, banco-1.m4a | Supertone, Supertonic 3 M2 | Open RAIL-M | Oste 1, saluti, ordinazioni e servizio |
| banco-2.ogg, banco-2.m4a | Supertone, Supertonic 3 F4 | Open RAIL-M | Barista 2, saluti, ordinazioni e servizio |
| banco-3.ogg, banco-3.m4a | Supertone, Supertonic 3 M5 | Open RAIL-M | Oste 2, saluti, ordinazioni e servizio |
| banco-4.ogg, banco-4.m4a | Supertone, Supertonic 3 F2 | Open RAIL-M | Barista 3, saluti, ordinazioni e servizio |
| greta-0.ogg, greta-0.m4a | Supertone, Supertonic 3 F5 | Open RAIL-M | Greta, battute 1–10 |
| greta-1.ogg, greta-1.m4a | Supertone, Supertonic 3 F5 | Open RAIL-M | Greta, battute 11–20 |
| greta-2.ogg, greta-2.m4a | Supertone, Supertonic 3 F5 | Open RAIL-M | Greta, battute 21–29 |
| volpe-0.ogg, volpe-0.m4a | Supertone, Supertonic 3 M2 | Open RAIL-M | Volpe, battute 1–10 |
| volpe-1.ogg, volpe-1.m4a | Supertone, Supertonic 3 M2 | Open RAIL-M | Volpe, battute 11–20 |
| volpe-2.ogg, volpe-2.m4a | Supertone, Supertonic 3 M2 | Open RAIL-M | Volpe, battute 21–22 |
| pattuglia.ogg, pattuglia.m4a | Supertone, Supertonic 3 M5 e F4 | Open RAIL-M | Pattuglia e radio |
| passanti.ogg, passanti.m4a | Supertone, Supertonic 3 M1–M5, F2–F5 | Open RAIL-M | Proteste e brindisi |
| cardamone-0.ogg, cardamone-0.m4a | Supertone, Supertonic 3 M5 | Open RAIL-M | Maresciallo Cardamone, battute 1–10 |
| cardamone-1.ogg, cardamone-1.m4a | Supertone, Supertonic 3 M5 | Open RAIL-M | Maresciallo Cardamone, battute 11–19 |
| sepp-0.ogg, sepp-0.m4a | Supertone, Supertonic 3 M4 | Open RAIL-M | Luis, battute 1–10 |
| sepp-1.ogg, sepp-1.m4a | Supertone, Supertonic 3 M4 | Open RAIL-M | Luis, battute 11–18 |
| milo-0.ogg, milo-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Milo, battute 1–10 |
| milo-1.ogg, milo-1.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Milo, battute 11–17 |
| fumagalli-0.ogg, fumagalli-0.m4a | Supertone, Supertonic 3 M3 | Open RAIL-M | Fumagalli, battute 1–10 |
| fumagalli-1.ogg, fumagalli-1.m4a | Supertone, Supertonic 3 M3 | Open RAIL-M | Fumagalli, battute 11–20 |
| fumagalli-2.ogg, fumagalli-2.m4a | Supertone, Supertonic 3 M3 | Open RAIL-M | Fumagalli, battuta 21 |
| rudi-0.ogg, rudi-0.m4a | Supertone, Supertonic 3 M5 | Open RAIL-M | Rudi, battuta 1 |
| impara-0.ogg, impara-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Primi passi, battute 1–11 |
| impara-1.ogg, impara-1.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Primi passi, battute 12–18 |
| prepara-0.ogg, prepara-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Inquadratura e calibrazione, battute 1–11 |
| prepara-1.ogg, prepara-1.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Inquadratura e calibrazione, battute 12–22 e varianti del doppio salto |
| prepara-2.ogg, prepara-2.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Inquadratura e calibrazione, battute 23–33 |
| prepara-3.ogg, prepara-3.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Inquadratura e calibrazione, battute 34–46 |
| prepara-4.ogg, prepara-4.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Inquadratura e calibrazione, battute 47–50 |
| lezioni-0.ogg, lezioni-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Scuola sci, battute 1–9 |
| rivali-ilse.ogg, rivali-ilse.m4a | Supertone, Supertonic 3 F1 | Open RAIL-M | Ilse, sfide |
| rivali-tobia.ogg, rivali-tobia.m4a | Supertone, Supertonic 3 M3 | Open RAIL-M | Tobia, sfide |
| rivali-herta.ogg, rivali-herta.m4a | Supertone, Supertonic 3 F4 | Open RAIL-M | Herta, sfide |
| rivali-bruno.ogg, rivali-bruno.m4a | Supertone, Supertonic 3 M5 | Open RAIL-M | Bruno, sfide |
| rivali-mirta.ogg, rivali-mirta.m4a | Supertone, Supertonic 3 F2 | Open RAIL-M | Mirta, sfide |
| rivali-zeno.ogg, rivali-zeno.m4a | Supertone, Supertonic 3 M4 | Open RAIL-M | Il Bianco, sfide |
| rivali-pista.ogg, rivali-pista.m4a | Supertone, Supertonic 3 M3 e F5 | Open RAIL-M | Sfidanti in pista, sfide |
| dintorni-0.ogg, dintorni-0.m4a | Supertone, Supertonic 3 M5 | Open RAIL-M | Ordini e richiami della pattuglia |
| dintorni-1.ogg, dintorni-1.m4a | Supertone, Supertonic 3 M2 | Open RAIL-M | Sciatori a bordo pista |
| dintorni-2.ogg, dintorni-2.m4a | Supertone, Supertonic 3 F3 | Open RAIL-M | Sciatrici a bordo pista |
| dintorni-3.ogg, dintorni-3.m4a | Supertone, Supertonic 3 M1, F1–F3 e F5 | Open RAIL-M | Istruttore e risposte della scuola sci |
| aiuto-0.ogg, aiuto-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Seconda correzione, battute 1–12 |
| aiuto-1.ogg, aiuto-1.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Seconda correzione, battute 13–24 |
| aiuto-2.ogg, aiuto-2.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Seconda correzione, battute 25–36 |
| aiuto-3.ogg, aiuto-3.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Seconda correzione, battute 37–44 |
| lode-0.ogg, lode-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Incoraggiamenti, battute 1–12 |
| lode-1.ogg, lode-1.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Incoraggiamenti, battute 13–24 |
| lode-2.ogg, lode-2.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Incoraggiamenti, battute 25–36 |
| lode-3.ogg, lode-3.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Incoraggiamenti, battute 37–44 |
| podio.ogg, podio.m4a | Supertone, Supertonic 3 F3 | Open RAIL-M | Speaker, arrivo e premiazione |
| conto.ogg, conto.m4a | Supertone, Supertonic 3 F3 | Open RAIL-M | Speaker, conto alla rovescia |
| voto-0.ogg, voto-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Voti, 0–14 |
| voto-1.ogg, voto-1.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Voti, 15–29 |
| voto-2.ogg, voto-2.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Voti, 30–44 |
| voto-3.ogg, voto-3.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Voti, 45–59 |
| voto-4.ogg, voto-4.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Voti, 60–74 |
| voto-5.ogg, voto-5.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Voti, 75–89 |
| voto-6.ogg, voto-6.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Voti, 90–100 |
| tenuta-0.ogg, tenuta-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Posizione mantenuta in secondi, 0–10 |
| tenuta-1.ogg, tenuta-1.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Posizione mantenuta in secondi, 11–20 |
| giudizio.ogg, giudizio.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Commenti a fine lezione |
| incontri-luca-0.ogg, incontri-luca-0.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, incontri e litigi |
| incontri-luca-1.ogg, incontri-luca-1.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, incontri e litigi |
| incontri-luca-2.ogg, incontri-luca-2.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, incontri e litigi |
| incontri-luca-3.ogg, incontri-luca-3.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, incontri e litigi |
| incontri-luca-4.ogg, incontri-luca-4.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, incontri e litigi |
| incontri-luca-5.ogg, incontri-luca-5.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, incontri e litigi |
| incontri-marta-0.ogg, incontri-marta-0.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, incontri e litigi |
| incontri-marta-1.ogg, incontri-marta-1.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, incontri e litigi |
| incontri-marta-2.ogg, incontri-marta-2.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, incontri e litigi |
| incontri-marta-3.ogg, incontri-marta-3.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, incontri e litigi |
| incontri-marta-4.ogg, incontri-marta-4.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, incontri e litigi |
| incontri-marta-5.ogg, incontri-marta-5.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, incontri e litigi |
| incontri-samuel-0.ogg, incontri-samuel-0.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, incontri e litigi |
| incontri-samuel-1.ogg, incontri-samuel-1.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, incontri e litigi |
| incontri-samuel-2.ogg, incontri-samuel-2.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, incontri e litigi |
| incontri-samuel-3.ogg, incontri-samuel-3.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, incontri e litigi |
| incontri-samuel-4.ogg, incontri-samuel-4.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, incontri e litigi |
| incontri-samuel-5.ogg, incontri-samuel-5.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, incontri e litigi |
| incontri-otto-0.ogg, incontri-otto-0.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, incontri e litigi |
| incontri-otto-1.ogg, incontri-otto-1.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, incontri e litigi |
| incontri-otto-2.ogg, incontri-otto-2.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, incontri e litigi |
| incontri-otto-3.ogg, incontri-otto-3.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, incontri e litigi |
| incontri-otto-4.ogg, incontri-otto-4.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, incontri e litigi |
| incontri-otto-5.ogg, incontri-otto-5.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, incontri e litigi |
| inviti-luca.ogg, inviti-luca.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, sfide in pista |
| inviti-samuel.ogg, inviti-samuel.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, sfide in pista |
| inviti-otto.ogg, inviti-otto.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, sfide in pista |
| inviti-nives.ogg, inviti-nives.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, sfide in pista |
| incontri-nives-0.ogg, incontri-nives-0.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, incontri e litigi |
| incontri-nives-1.ogg, incontri-nives-1.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, incontri e litigi |
| incontri-nives-2.ogg, incontri-nives-2.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, incontri e litigi |
| incontri-nives-3.ogg, incontri-nives-3.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, incontri e litigi |
| incontri-nives-4.ogg, incontri-nives-4.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, incontri e litigi |
| incontri-nives-5.ogg, incontri-nives-5.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, incontri e litigi |
| misure-luca-0.ogg, misure-luca-0.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, angolo, velocità e cadute |
| misure-luca-1.ogg, misure-luca-1.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, angolo, velocità e cadute |
| misure-luca-2.ogg, misure-luca-2.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, angolo, velocità e cadute |
| misure-luca-3.ogg, misure-luca-3.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, angolo, velocità e cadute |
| misure-luca-4.ogg, misure-luca-4.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, angolo, velocità e cadute |
| misure-luca-5.ogg, misure-luca-5.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, angolo, velocità e cadute |
| misure-luca-commenti.ogg, misure-luca-commenti.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, angolo, velocità e cadute |
| incontri-jonas-0.ogg, incontri-jonas-0.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, incontri e litigi |
| incontri-jonas-1.ogg, incontri-jonas-1.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, incontri e litigi |
| incontri-jonas-2.ogg, incontri-jonas-2.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, incontri e litigi |
| incontri-jonas-3.ogg, incontri-jonas-3.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, incontri e litigi |
| incontri-jonas-4.ogg, incontri-jonas-4.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, incontri e litigi |
| incontri-jonas-5.ogg, incontri-jonas-5.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, incontri e litigi |
| misure-marta-0.ogg, misure-marta-0.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, angolo, velocità e cadute |
| misure-marta-1.ogg, misure-marta-1.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, angolo, velocità e cadute |
| misure-marta-2.ogg, misure-marta-2.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, angolo, velocità e cadute |
| misure-marta-3.ogg, misure-marta-3.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, angolo, velocità e cadute |
| misure-marta-4.ogg, misure-marta-4.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, angolo, velocità e cadute |
| misure-marta-5.ogg, misure-marta-5.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, angolo, velocità e cadute |
| misure-marta-commenti.ogg, misure-marta-commenti.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, angolo, velocità e cadute |
| misure-samuel-0.ogg, misure-samuel-0.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, angolo, velocità e cadute |
| misure-samuel-1.ogg, misure-samuel-1.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, angolo, velocità e cadute |
| misure-samuel-2.ogg, misure-samuel-2.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, angolo, velocità e cadute |
| misure-samuel-3.ogg, misure-samuel-3.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, angolo, velocità e cadute |
| misure-samuel-4.ogg, misure-samuel-4.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, angolo, velocità e cadute |
| misure-samuel-5.ogg, misure-samuel-5.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, angolo, velocità e cadute |
| misure-samuel-commenti.ogg, misure-samuel-commenti.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, angolo, velocità e cadute |
| misure-otto-0.ogg, misure-otto-0.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, angolo, velocità e cadute |
| misure-otto-1.ogg, misure-otto-1.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, angolo, velocità e cadute |
| misure-otto-2.ogg, misure-otto-2.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, angolo, velocità e cadute |
| misure-otto-3.ogg, misure-otto-3.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, angolo, velocità e cadute |
| misure-otto-4.ogg, misure-otto-4.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, angolo, velocità e cadute |
| misure-otto-5.ogg, misure-otto-5.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, angolo, velocità e cadute |
| misure-otto-commenti.ogg, misure-otto-commenti.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Otto, angolo, velocità e cadute |
| misure-nives-0.ogg, misure-nives-0.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, angolo, velocità e cadute |
| misure-nives-1.ogg, misure-nives-1.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, angolo, velocità e cadute |
| misure-nives-2.ogg, misure-nives-2.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, angolo, velocità e cadute |
| misure-nives-3.ogg, misure-nives-3.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, angolo, velocità e cadute |
| misure-nives-4.ogg, misure-nives-4.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, angolo, velocità e cadute |
| misure-nives-5.ogg, misure-nives-5.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, angolo, velocità e cadute |
| misure-nives-commenti.ogg, misure-nives-commenti.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Nives, angolo, velocità e cadute |
| misure-jonas-0.ogg, misure-jonas-0.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, angolo, velocità e cadute |
| misure-jonas-1.ogg, misure-jonas-1.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, angolo, velocità e cadute |
| misure-jonas-2.ogg, misure-jonas-2.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, angolo, velocità e cadute |
| misure-jonas-3.ogg, misure-jonas-3.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, angolo, velocità e cadute |
| misure-jonas-4.ogg, misure-jonas-4.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, angolo, velocità e cadute |
| misure-jonas-5.ogg, misure-jonas-5.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, angolo, velocità e cadute |
| misure-jonas-commenti.ogg, misure-jonas-commenti.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Jonas, angolo, velocità e cadute |
| pericolo.ogg, pericolo.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Tronchi, valanga e yeti |
| tonfi-0.ogg, tonfi-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Valanga, colpi e scoppi |
| tonfi-1.ogg, tonfi-1.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Placcaggio, controlamina e un bicchiere di troppo |
| evoluzioni-sci.ogg, evoluzioni-sci.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Cinque gesti per gli sci |
| evoluzioni-tavola.ogg, evoluzioni-tavola.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Sei gesti per lo snowboard |
| sentieri.ogg, sentieri.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Ingresso nelle undici vie segrete |
| scoperte.ogg, scoperte.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Gradi e percorsi scoperti |
| uscite.ogg, uscite.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Ritorno in pista, fughe e record |
| oggetti.ogg, oggetti.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Primo utilizzo degli oggetti |
| premi.ogg, premi.m4a | Supertone, Supertonic 3 F3 | Open RAIL-M | Speaker a fine missione, lavoretti e quattro finali |
| storia26-premi.ogg, storia26-premi.m4a | Supertone, Supertonic 3 F3 | Open RAIL-M | Speaker a fine missione, storie e Valquieta |
| incarichi-luca-0.ogg, incarichi-luca-0.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, consegne e assistenza |
| incarichi-luca-1.ogg, incarichi-luca-1.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, slalom, fiaccolata e foto |
| incarichi-luca-2.ogg, incarichi-luca-2.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, sfida, furto e salti |
| incarichi-luca-3.ogg, incarichi-luca-3.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Luca, chiamate in pista |
| incarichi-marta-0.ogg, incarichi-marta-0.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, consegne e assistenza |
| incarichi-marta-1.ogg, incarichi-marta-1.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, slalom, fiaccolata e foto |
| incarichi-marta-2.ogg, incarichi-marta-2.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, sfida, furto e salti |
| incarichi-marta-3.ogg, incarichi-marta-3.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Marta, chiamate in pista |
| riprese.ogg, riprese.m4a | Supertone, Supertonic 3 F5, M1, M3, M4, M5 | Open RAIL-M | Ripresa della missione con il personaggio iniziale |
| soccorritori.ogg, soccorritori.m4a | Supertone, Supertonic 3 F5, M2, M3 | Open RAIL-M | Toni in barella, Fumagalli in pista, Greta e Volpe |
| imprevisti.ogg, imprevisti.m4a | Supertone, Supertonic 3 F2, M1, M2, M4 | Open RAIL-M | Festa, Milo, Volpe, allievo e sciatore nella neve |
| piste-gara.ogg, piste-gara.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Dieci presentazioni delle gare |
| incarichi-samuel-0.ogg, incarichi-samuel-0.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, consegne e assistenza |
| incarichi-samuel-1.ogg, incarichi-samuel-1.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, slalom, fiaccolata e foto |
| incarichi-samuel-2.ogg, incarichi-samuel-2.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, sfida, furto e salti |
| incarichi-samuel-3.ogg, incarichi-samuel-3.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Samuel, chiamate in pista |
| neve26-carabinieri-0.ogg, neve26-carabinieri-0.m4a | Supertone, Supertonic 3 M5 | Open RAIL-M | Dialoghi carabinieri |
| neve26-panico-0.ogg, neve26-panico-0.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi panico |
| neve26-panico-1.ogg, neve26-panico-1.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi panico |
| neve26-panico-2.ogg, neve26-panico-2.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi panico |
| neve26-festa-0.ogg, neve26-festa-0.m4a | Supertone, Supertonic 3 F4 | Open RAIL-M | Dialoghi festa |
| neve26-trama-0.ogg, neve26-trama-0.m4a | Supertone, Supertonic 3 F5, M3 | Open RAIL-M | Dialoghi trama |
| neve26-trama-1.ogg, neve26-trama-1.m4a | Supertone, Supertonic 3 F5, M3 | Open RAIL-M | Dialoghi trama |
| neve26-trama-2.ogg, neve26-trama-2.m4a | Supertone, Supertonic 3 M3, M4 | Open RAIL-M | Dialoghi trama |
| neve26-trama-3.ogg, neve26-trama-3.m4a | Supertone, Supertonic 3 M2, M3, M4, M5 | Open RAIL-M | Dialoghi trama |
| neve26-trama-4.ogg, neve26-trama-4.m4a | Supertone, Supertonic 3 F5, M5 | Open RAIL-M | Dialoghi trama |
| neve26-trama-5.ogg, neve26-trama-5.m4a | Supertone, Supertonic 3 F5, M2, M3, M5 | Open RAIL-M | Dialoghi trama |
| neve26-trama-6.ogg, neve26-trama-6.m4a | Supertone, Supertonic 3 F3, F5, M2, M3, M4 | Open RAIL-M | Dialoghi trama |
| neve26-trama-7.ogg, neve26-trama-7.m4a | Supertone, Supertonic 3 F3, M1, M4 | Open RAIL-M | Dialoghi trama |
| neve26-trama-8.ogg, neve26-trama-8.m4a | Supertone, Supertonic 3 M1, M3, M5 | Open RAIL-M | Dialoghi trama |
| neve26-trama-9.ogg, neve26-trama-9.m4a | Supertone, Supertonic 3 F5, M2, M3 | Open RAIL-M | Dialoghi trama |
| neve26-trama-10.ogg, neve26-trama-10.m4a | Supertone, Supertonic 3 F5, M2, M3 | Open RAIL-M | Dialoghi trama |
| neve26-trama-11.ogg, neve26-trama-11.m4a | Supertone, Supertonic 3 F3, F5, M2, M3 | Open RAIL-M | Dialoghi trama |
| neve26-trama-12.ogg, neve26-trama-12.m4a | Supertone, Supertonic 3 M2 | Open RAIL-M | Dialoghi trama |
| neve26-trama-13.ogg, neve26-trama-13.m4a | Supertone, Supertonic 3 M2 | Open RAIL-M | Dialoghi trama |
| neve26-soccorso-0.ogg, neve26-soccorso-0.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi soccorso |
| neve26-soccorso-1.ogg, neve26-soccorso-1.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi soccorso |
| neve26-soccorso-2.ogg, neve26-soccorso-2.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi soccorso |
| neve26-frasi-0.ogg, neve26-frasi-0.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-1.ogg, neve26-frasi-1.m4a | Supertone, Supertonic 3 F3, M1, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-2.ogg, neve26-frasi-2.m4a | Supertone, Supertonic 3 F2, F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-3.ogg, neve26-frasi-3.m4a | Supertone, Supertonic 3 F3, M1, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-4.ogg, neve26-frasi-4.m4a | Supertone, Supertonic 3 F3, M1, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-5.ogg, neve26-frasi-5.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-6.ogg, neve26-frasi-6.m4a | Supertone, Supertonic 3 F2, F3, M1, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-7.ogg, neve26-frasi-7.m4a | Supertone, Supertonic 3 F3, M1, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-8.ogg, neve26-frasi-8.m4a | Supertone, Supertonic 3 F3, M1, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-9.ogg, neve26-frasi-9.m4a | Supertone, Supertonic 3 F3, M1, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-imprese-0.ogg, neve26-imprese-0.m4a | Supertone, Supertonic 3 M2 | Open RAIL-M | Dialoghi imprese |
| neve26-incontri-0.ogg, neve26-incontri-0.m4a | Supertone, Supertonic 3 F3 | Open RAIL-M | Dialoghi incontri |
| neve26-incontri-1.ogg, neve26-incontri-1.m4a | Supertone, Supertonic 3 F3 | Open RAIL-M | Dialoghi incontri |
| neve26-incontri-2.ogg, neve26-incontri-2.m4a | Supertone, Supertonic 3 F3 | Open RAIL-M | Dialoghi incontri |
| neve26-incontri-3.ogg, neve26-incontri-3.m4a | Supertone, Supertonic 3 F3 | Open RAIL-M | Dialoghi incontri |
| neve26-palco-0.ogg, neve26-palco-0.m4a | Supertone, Supertonic 3 M3 | Open RAIL-M | Dialoghi palco |
| neve26-stranezze-0.ogg, neve26-stranezze-0.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Dialoghi stranezze |
| incontri-luca-neve26-2.ogg, incontri-luca-neve26-2.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Dialoghi luca |
| incontri-marta-neve26-2.ogg, incontri-marta-neve26-2.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Dialoghi marta |
| incontri-samuel-neve26-2.ogg, incontri-samuel-neve26-2.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Dialoghi samuel |
| incontri-otto-neve26-2.ogg, incontri-otto-neve26-2.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Dialoghi otto |
| neve26-comparse-0.ogg, neve26-comparse-0.m4a | Supertone, Supertonic 3 F2, F3, F4, M2, M5 | Open RAIL-M | Dialoghi comparse |
| neve26-comparse-1.ogg, neve26-comparse-1.m4a | Supertone, Supertonic 3 F2, F3, M2 | Open RAIL-M | Dialoghi comparse |
| incontri-nives-neve26-2.ogg, incontri-nives-neve26-2.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Dialoghi nives |
| incontri-jonas-neve26-2.ogg, incontri-jonas-neve26-2.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Dialoghi jonas |
| neve26-frasi-10.ogg, neve26-frasi-10.m4a | Supertone, Supertonic 3 F3, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-11.ogg, neve26-frasi-11.m4a | Supertone, Supertonic 3 F3, M1, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-12.ogg, neve26-frasi-12.m4a | Supertone, Supertonic 3 F3, M1, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-13.ogg, neve26-frasi-13.m4a | Supertone, Supertonic 3 F2, F3, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-14.ogg, neve26-frasi-14.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-15.ogg, neve26-frasi-15.m4a | Supertone, Supertonic 3 F2, F3, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-16.ogg, neve26-frasi-16.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-17.ogg, neve26-frasi-17.m4a | Supertone, Supertonic 3 F3, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-18.ogg, neve26-frasi-18.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-comparse-2.ogg, neve26-comparse-2.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi comparse |
| neve26-comparse-3.ogg, neve26-comparse-3.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi comparse |
| neve26-comparse-4.ogg, neve26-comparse-4.m4a | Supertone, Supertonic 3 F3, M2, M5 | Open RAIL-M | Dialoghi comparse |
| neve26-frasi-19.ogg, neve26-frasi-19.m4a | Supertone, Supertonic 3 F3, M2, M4 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-20.ogg, neve26-frasi-20.m4a | Supertone, Supertonic 3 F2, F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-21.ogg, neve26-frasi-21.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-22.ogg, neve26-frasi-22.m4a | Supertone, Supertonic 3 F3, M1, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-23.ogg, neve26-frasi-23.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-24.ogg, neve26-frasi-24.m4a | Supertone, Supertonic 3 F2, F3, M1, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-25.ogg, neve26-frasi-25.m4a | Supertone, Supertonic 3 F2, F3, M1, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-26.ogg, neve26-frasi-26.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-27.ogg, neve26-frasi-27.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-28.ogg, neve26-frasi-28.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-29.ogg, neve26-frasi-29.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-comparse-5.ogg, neve26-comparse-5.m4a | Supertone, Supertonic 3 F3, M2, M5 | Open RAIL-M | Dialoghi comparse |
| neve26-comparse-6.ogg, neve26-comparse-6.m4a | Supertone, Supertonic 3 F3, M2, M5 | Open RAIL-M | Dialoghi comparse |
| neve26-frasi-30.ogg, neve26-frasi-30.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-31.ogg, neve26-frasi-31.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-32.ogg, neve26-frasi-32.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-33.ogg, neve26-frasi-33.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-34.ogg, neve26-frasi-34.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-35.ogg, neve26-frasi-35.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-36.ogg, neve26-frasi-36.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-37.ogg, neve26-frasi-37.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-38.ogg, neve26-frasi-38.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-comparse-7.ogg, neve26-comparse-7.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi comparse |
| neve26-comparse-8.ogg, neve26-comparse-8.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi comparse |
| neve26-frasi-39.ogg, neve26-frasi-39.m4a | Supertone, Supertonic 3 F3, M2 | Open RAIL-M | Dialoghi frasi |
| neve26-frasi-40.ogg, neve26-frasi-40.m4a | Supertone, Supertonic 3 F3 | Open RAIL-M | Dialoghi frasi |
| incontri-luca-neve26-0.ogg, incontri-luca-neve26-0.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Dialoghi luca |
| incontri-luca-neve26-1.ogg, incontri-luca-neve26-1.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Dialoghi luca |
| incontri-luca-neve26-3.ogg, incontri-luca-neve26-3.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Dialoghi luca |
| inviti-luca-neve26-0.ogg, inviti-luca-neve26-0.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Dialoghi luca |
| incontri-marta-neve26-0.ogg, incontri-marta-neve26-0.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Dialoghi marta |
| incontri-marta-neve26-1.ogg, incontri-marta-neve26-1.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Dialoghi marta |
| incontri-marta-neve26-3.ogg, incontri-marta-neve26-3.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Dialoghi marta |
| inviti-marta-neve26-0.ogg, inviti-marta-neve26-0.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Dialoghi marta |
| incontri-samuel-neve26-0.ogg, incontri-samuel-neve26-0.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Dialoghi samuel |
| incontri-samuel-neve26-1.ogg, incontri-samuel-neve26-1.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Dialoghi samuel |
| incontri-samuel-neve26-3.ogg, incontri-samuel-neve26-3.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Dialoghi samuel |
| inviti-samuel-neve26-0.ogg, inviti-samuel-neve26-0.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Dialoghi samuel |
| incontri-otto-neve26-0.ogg, incontri-otto-neve26-0.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Dialoghi otto |
| incontri-otto-neve26-1.ogg, incontri-otto-neve26-1.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Dialoghi otto |
| incontri-otto-neve26-3.ogg, incontri-otto-neve26-3.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Dialoghi otto |
| inviti-otto-neve26-0.ogg, inviti-otto-neve26-0.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Dialoghi otto |
| incontri-nives-neve26-0.ogg, incontri-nives-neve26-0.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Dialoghi nives |
| incontri-nives-neve26-1.ogg, incontri-nives-neve26-1.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Dialoghi nives |
| incontri-nives-neve26-3.ogg, incontri-nives-neve26-3.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Dialoghi nives |
| inviti-nives-neve26-0.ogg, inviti-nives-neve26-0.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Dialoghi nives |
| incontri-jonas-neve26-0.ogg, incontri-jonas-neve26-0.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Dialoghi jonas |
| incontri-jonas-neve26-1.ogg, incontri-jonas-neve26-1.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Dialoghi jonas |
| incontri-jonas-neve26-3.ogg, incontri-jonas-neve26-3.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Dialoghi jonas |
| inviti-jonas-neve26-0.ogg, inviti-jonas-neve26-0.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Dialoghi jonas |
| maestro-dossi.ogg, maestro-dossi.m4a | Supertone, Supertonic 3 M1 | Open RAIL-M | Dialoghi dossi |
| incarichi-luca-neve26-0.ogg, incarichi-luca-neve26-0.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Dialoghi luca |
| incarichi-luca-neve26-1.ogg, incarichi-luca-neve26-1.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Dialoghi luca |
| incarichi-luca-neve26-2.ogg, incarichi-luca-neve26-2.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Dialoghi luca |
| incarichi-luca-neve26-3.ogg, incarichi-luca-neve26-3.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Dialoghi luca |
| incarichi-marta-neve26-0.ogg, incarichi-marta-neve26-0.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Dialoghi marta |
| incarichi-marta-neve26-1.ogg, incarichi-marta-neve26-1.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Dialoghi marta |
| incarichi-marta-neve26-2.ogg, incarichi-marta-neve26-2.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Dialoghi marta |
| incarichi-marta-neve26-3.ogg, incarichi-marta-neve26-3.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Dialoghi marta |
| incarichi-samuel-neve26-0.ogg, incarichi-samuel-neve26-0.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Dialoghi samuel |
| incarichi-samuel-neve26-1.ogg, incarichi-samuel-neve26-1.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Dialoghi samuel |
| incarichi-samuel-neve26-2.ogg, incarichi-samuel-neve26-2.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Dialoghi samuel |
| incarichi-samuel-neve26-3.ogg, incarichi-samuel-neve26-3.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Dialoghi samuel |
| incarichi-otto-neve26-0.ogg, incarichi-otto-neve26-0.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Dialoghi otto |
| incarichi-otto-neve26-1.ogg, incarichi-otto-neve26-1.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Dialoghi otto |
| incarichi-otto-neve26-2.ogg, incarichi-otto-neve26-2.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Dialoghi otto |
| incarichi-otto-neve26-3.ogg, incarichi-otto-neve26-3.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Dialoghi otto |
| incarichi-nives-neve26-0.ogg, incarichi-nives-neve26-0.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Dialoghi nives |
| incarichi-nives-neve26-1.ogg, incarichi-nives-neve26-1.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Dialoghi nives |
| incarichi-nives-neve26-2.ogg, incarichi-nives-neve26-2.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Dialoghi nives |
| incarichi-nives-neve26-3.ogg, incarichi-nives-neve26-3.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Dialoghi nives |
| incarichi-jonas-neve26-0.ogg, incarichi-jonas-neve26-0.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Dialoghi jonas |
| incarichi-jonas-neve26-1.ogg, incarichi-jonas-neve26-1.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Dialoghi jonas |
| incarichi-jonas-neve26-2.ogg, incarichi-jonas-neve26-2.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Dialoghi jonas |
| incarichi-jonas-neve26-3.ogg, incarichi-jonas-neve26-3.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Dialoghi jonas |
| incarichi-luca-neve26-4.ogg, incarichi-luca-neve26-4.m4a | Supertone, Supertonic 3, miscela M0-45 | Open RAIL-M | Dialoghi luca |
| incarichi-marta-neve26-4.ogg, incarichi-marta-neve26-4.m4a | Supertone, Supertonic 3, miscela F4-45 | Open RAIL-M | Dialoghi marta |
| incarichi-samuel-neve26-4.ogg, incarichi-samuel-neve26-4.m4a | Supertone, Supertonic 3, miscela M0-42 | Open RAIL-M | Dialoghi samuel |
| incarichi-otto-neve26-4.ogg, incarichi-otto-neve26-4.m4a | Supertone, Supertonic 3, miscela M0-22 | Open RAIL-M | Dialoghi otto |
| incarichi-nives-neve26-4.ogg, incarichi-nives-neve26-4.m4a | Supertone, Supertonic 3, miscela F0-81 | Open RAIL-M | Dialoghi nives |
| incarichi-jonas-neve26-4.ogg, incarichi-jonas-neve26-4.m4a | Supertone, Supertonic 3, miscela M2-91 | Open RAIL-M | Dialoghi jonas |
| ordini-est-ovest.ogg, ordini-est-ovest.m4a | Supertone, Supertonic 3 M2 e M3 | Open RAIL-M | Avvisi dalla pattuglia, due interpreti per direzione |
| compagni-0.ogg, compagni-0.m4a | Supertone, Supertonic 3 M4 e F1 | Open RAIL-M | Cinque scambi fra amici |
| compagni-1.ogg, compagni-1.m4a | Supertone, Supertonic 3 M4 e F1 | Open RAIL-M | Quattro scambi in coppia |
| tavolo-M4.ogg, tavolo-M4.m4a | Supertone, Supertonic 3 M4 | Open RAIL-M | Brindisi, saluti, allarmi e battute al tavolo |
| tavolo-M5.ogg, tavolo-M5.m4a | Supertone, Supertonic 3 M5 | Open RAIL-M | Brindisi, saluti, allarmi e battute al tavolo |
| tavolo-F1.ogg, tavolo-F1.m4a | Supertone, Supertonic 3 F1 | Open RAIL-M | Brindisi, saluti, allarmi e battute al tavolo |
| servizio-M3.ogg, servizio-M3.m4a | Supertone, Supertonic 3 M3 | Open RAIL-M | Sedici richiami di servizio |
| servizio-M4.ogg, servizio-M4.m4a | Supertone, Supertonic 3 M4 | Open RAIL-M | Sedici richiami di servizio |
| insieme-pista-M2.ogg, insieme-pista-M2.m4a | Supertone, Supertonic 3 M2 | Open RAIL-M | Conversazioni in pista |
| insieme-pista-M4.ogg, insieme-pista-M4.m4a | Supertone, Supertonic 3 M4 | Open RAIL-M | Conversazioni in pista |
| insieme-pista-F3.ogg, insieme-pista-F3.m4a | Supertone, Supertonic 3 F3 | Open RAIL-M | Conversazioni in pista |
| insieme-pista-F1.ogg, insieme-pista-F1.m4a | Supertone, Supertonic 3 F1 | Open RAIL-M | Conversazioni in pista |
| insieme-terrazza-M5.ogg, insieme-terrazza-M5.m4a | Supertone, Supertonic 3 M5 | Open RAIL-M | Conversazioni in terrazza |
| insieme-terrazza-M4.ogg, insieme-terrazza-M4.m4a | Supertone, Supertonic 3 M4 | Open RAIL-M | Conversazioni in terrazza |
| insieme-terrazza-F4.ogg, insieme-terrazza-F4.m4a | Supertone, Supertonic 3 F4 | Open RAIL-M | Conversazioni in terrazza |
| insieme-terrazza-F1.ogg, insieme-terrazza-F1.m4a | Supertone, Supertonic 3 F1 | Open RAIL-M | Conversazioni in terrazza |

Le 88 nuove incisioni per i dialoghi ambientali completano le 24 parti riutilizzabili nelle prese originarie. Ogni battuta ha due interpreti di serie dello stesso genere. Ogni personaggio conserva la propria combinazione di timbro, ritmo, registro e accento, determinata dai dati di gioco. Il ritmo usa finestre audio sovrapposte e allineate tramite correlazione. Nessun campione vocale o identificativo del giocatore.

Le 36 incisioni dei rifugi affiancano il timbro F4 originario. I 32 richiami in servizio includono due interpretazioni nuove per ciascun ordine di sgombero, scelte tra sedici provini. La regia accentua la prima e l’ultima vocale forte nei richiami. Il montaggio usa solo i preset di serie indicati nella tabella.

Per i nove scambi di pista sono state incise entrambe le parti con le due voci sintetiche di serie M4 e F1. Ogni sciatrice o sciatore può così fare la domanda o rispondere. Per i due ordini si sono provate cinque voci maschili di serie, scegliendo M2 e M3. Nessuna voce clonata. Le pause e le velocità di ogni presa sono nel catalogo `prove/testi-voce.json`. In gioco `src/cast-voci.js` differenzia registro, accenti e colore anche nelle incisioni precedenti.

Per distinguere i personaggi che condividono un timbro, la velocità di lettura dei campioni è stata modificata per Milo, Fumagalli, Rudi e gli allievi. I fattori sono in `strumenti/incidi-voci.py`.

## Provini privati, esclusi dal sito

Lo stesso testo italiano è stato inciso con tre modelli, senza passare alcuna voce umana come esempio.

- [Piper, Paola medium](https://huggingface.co/rhasspy/piper-voices/blob/main/it/it_IT/paola/medium/MODEL_CARD). La scheda indica CC0 per il dataset e un modello di partenza diverso. Il dataset da solo non certifica la licenza di tutte le componenti. Escluso.
- [Kokoro 82M v1.0, im_nicola](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md). Pesi Apache 2.0. Nessuna licenza individuale aggiuntiva indicata per il timbro italiano. Escluso.
- Supertonic 3, M3. Scelto il modello per la resa delle domande, le pause e la disponibilità di timbri predefiniti sotto la stessa licenza. M1 per il maestro dopo il secondo confronto.

[Chatterbox multilingue](https://huggingface.co/ResembleAI/chatterbox) è stato considerato ed escluso prima della prova per evitare il ricorso a voci di riferimento.

### Effetti di contatto e paura

`public/voci/effetti26.ogg` e `public/voci/effetti26.m4a` contengono due colpi sul tessuto, tre fratture del ghiaccio e un grido senza parole. Effetti originali generati per Spigolo con OpenAI Sound, tagliati e montati a 48 kHz. Uso e distribuzione dell'output secondo le [condizioni di OpenAI](https://openai.com/policies/terms-of-use/). Nessun campione di terzi o voce clonata.

`public/voci/salto26.ogg` e `public/voci/salto26.m4a` contengono stacco, fresca, battuta, caduta e due reazioni senza parole. Effetti originali generati per Spigolo con OpenAI Sound, montati a 48 kHz, nelle stesse condizioni di distribuzione descritte sopra.

### Musica dei rifugi

Sei brani originali di Spigolo in `src/schlager.js`, elaborati con Web Audio a 132 battiti al minuto. Giro di Racines, Ultima cabina, Neve alle tre, Salto del gallo, Tavoli in pista e Fino al Giovo. Nessuna registrazione o melodia di terzi.

I file `ballo26-0.ogg`, `ballo26-0.m4a`, `ballo26-1.ogg`, `ballo26-1.m4a`, `ballo26-2.ogg`, `ballo26-2.m4a`, `ballo26-3.ogg`, `ballo26-3.m4a`, `ballo26-4.ogg`, `ballo26-4.m4a`, `ballo26-5.ogg` e `ballo26-5.m4a` sono render originali dell'orchestra di Spigolo, nello stesso ordine dei titoli qui sopra. Si rigenerano con `prove/mix-neve.mjs` e `strumenti/incidi-festa.sh` senza campioni esterni.

Il campione di ascolto `prove/ascolto/toni.mp3` è un estratto delle prese di Toni in `neve26-trama-0.ogg`, da 6,835 a 12,755 secondi. Supertone, Supertonic 3, preset M3, Open RAIL-M.

`prove/ascolto/toni-take0.mp3` e `prove/ascolto/toni-take1.mp3` usano il preset M3. `prove/ascolto/toni-take2.mp3` usa M4. Provini di regia generati localmente con Supertonic 3 di Supertone, Open RAIL-M. Nessuna clonazione.

`prove/ascolto/toni-parlato.mp3` è la seconda lettura accelerata del 3% senza alzare l'intonazione. `prove/ascolto/toni-in-gioco.mp3` contiene le due battute del pacco `neve26-trama-0` con il testo originale, montate per frase e accelerate del 3%. Supertone, Supertonic 3, preset M3, Open RAIL-M.

`public/voci/allegri26.ogg` e `public/voci/allegri26.m4a` contengono una risata, risate di gruppo, un grido di gioia della scuola sci e un'esultanza della folla adulta. Effetti non verbali originali di Spigolo generati con OpenAI Sound, senza registrazioni di persone reali. Uso e distribuzione secondo le [condizioni di OpenAI](https://openai.com/policies/terms-of-use/).

## Strati continui della discesa

Vento, neve, lamina, raschio, fresca e cassa della tavola sono generati al momento da `src/strati-discesa.js` con rumore matematico. Nessun campione e nessuna fonte esterna.

Motori, elica, pale, spari, ruggito dello yeti, eventi della montagna e ronzio dei pali nascono allo stesso modo da `src/scoppi.js`, `src/guida-suoni.js`, `src/armi-suoni.js`, `src/ruggito.js` e `src/montagna-suoni.js`.

## Musica che segue la partita

`public/voci/colonna26-*` (aria, cetra, polso, tensione, corsa, fatta, persa) è musica originale di Spigolo: note scritte per il gioco e suoni calcolati da `strumenti/incidi-colonna.py`. Nessun campione, nessun brano esistente, nessun modello generativo.

Fischio, accendino e sbuffo nascono da `src/fumo-suoni.js`, calcolati al momento: nessun campione.

## Strumenti usati per provare le voci nuove

- Voci: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) di Supertone, versione `3cadd1ee`, licenza Open RAIL-M. I timbri sono miscele dei dieci di serie: nessuna registrazione e nessuna clonazione di persone.
- Riascolto delle parole: [faster-whisper](https://github.com/SYSTRAN/faster-whisper) (MIT) con il modello Whisper «small» di OpenAI (MIT).
- Confronto fra i timbri: [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) (Apache 2.0) con il modello CAM++ di [WeSpeaker](https://github.com/wenet-e2e/wespeaker) (codice Apache 2.0; modello CC BY 4.0, come i dati VoxCeleb su cui è addestrato).

I modelli di riascolto e confronto servono solo a misurare: non sono nel gioco né nel repository.

I file `voce-*` e `scena-*` in `prove/ascolto-audio` sono incisi con Supertonic 3 (Open RAIL-M) su macchine di GitHub.

I file in `prove/ascolto-audio` servono solo al confronto: suoni generati dal codice del gioco e ritagli delle voci sintetiche elencate sopra.

## I luoghi (29 dicembre 2026)

Fondi e segni dei luoghi: cresta, bosco, conca, paese, interno del rifugio, stazione degli impianti, uccelli, rami, neve che cade, campana, cane, bandiera, fune e porta. **Tutti originali**, calcolati da `strumenti/incidi-luoghi.py` (rumori filtrati, modi risonanti, frequenze modulate): nessuna registrazione altrui, nessun campione scaricato. Il brusio della gente nel rifugio e in paese è fatto con le battute dei tavoli già presenti nel gioco (sintesi Supertonic 3, licenza e fonte sopra), sovrapposte e in gran parte rovesciate; non contiene le voci della storia né persone reali.

- `public/voci/luoghi26-cresta`, `-bosco`, `-conca`, `-paese`, `-stube`, `-stazione`, `-segni`, ognuno in `.ogg` e `.m4a`

## La radio della valle (`radio26-*`)

- **Musica e sigle** (`radio26-valle-*`, `radio26-notte-*`, `radio26-garage-*`, `radio26-sigla-*`): nove brani e quattro sigle originali, composti e suonati da `strumenti/incidi-radio.py` con soli calcoli. Nessun campione, nessun brano esistente. Stessa licenza del gioco.
- **Voci** (`radio26-voci-*`): 99 battute scritte per il gioco (`strumenti/testi-radio.py`), incise con Supertonic 3 (Supertone Inc., pesi con licenza OpenRAIL-M, codice MIT) usando quattro timbri già del gioco, ottenuti mescolando le voci di serie: nessuna voce clonata da una persona reale. Radio Valle, Quota Notte, Garage Giovo, l'azienda Valquieta e chi parla sono inventati.

## Voci della storia

Battute della storia incise su macchine di GitHub con [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) di Supertone, versione `3cadd1ee`, licenza Open RAIL-M. I timbri sono miscele originali dei dieci di serie (`strumenti/cast-timbri.json`): nessuna registrazione e nessuna clonazione di persone reali.

- `public/voci/storia26-chiamata-0.ogg` e `public/voci/storia26-chiamata-0.m4a`
- `public/voci/storia26-timbro-0.ogg` e `public/voci/storia26-timbro-0.m4a`
- `public/voci/storia26-timbro-1.ogg` e `public/voci/storia26-timbro-1.m4a`
- `public/voci/storia26-ronzio-0.ogg` e `public/voci/storia26-ronzio-0.m4a`
- `public/voci/storia26-ronzio-1.ogg` e `public/voci/storia26-ronzio-1.m4a`
- `public/voci/storia26-ronzio-2.ogg` e `public/voci/storia26-ronzio-2.m4a`
- `public/voci/storia26-fianco-0.ogg` e `public/voci/storia26-fianco-0.m4a`
- `public/voci/storia26-fianco-1.ogg` e `public/voci/storia26-fianco-1.m4a`
- `public/voci/storia26-nastro-0.ogg` e `public/voci/storia26-nastro-0.m4a`
- `public/voci/storia26-nastro-1.ogg` e `public/voci/storia26-nastro-1.m4a`
- `public/voci/storia26-nastro-2.ogg` e `public/voci/storia26-nastro-2.m4a`
- `public/voci/storia26-lama-0.ogg` e `public/voci/storia26-lama-0.m4a`
- `public/voci/storia26-lama-1.ogg` e `public/voci/storia26-lama-1.m4a`
- `public/voci/storia26-brodo-0.ogg` e `public/voci/storia26-brodo-0.m4a`
- `public/voci/storia26-brodo-1.ogg` e `public/voci/storia26-brodo-1.m4a`
- `public/voci/storia26-smarrito-0.ogg` e `public/voci/storia26-smarrito-0.m4a`
- `public/voci/storia26-smarrito-1.ogg` e `public/voci/storia26-smarrito-1.m4a`
- `public/voci/storia26-gatta-0.ogg` e `public/voci/storia26-gatta-0.m4a`
- `public/voci/storia26-gatta-1.ogg` e `public/voci/storia26-gatta-1.m4a`
- `public/voci/storia26-festa-0.ogg` e `public/voci/storia26-festa-0.m4a`
- `public/voci/storia26-ombra-0.ogg` e `public/voci/storia26-ombra-0.m4a`
- `public/voci/storia26-ombra-1.ogg` e `public/voci/storia26-ombra-1.m4a`
- `public/voci/storia26-camoscio-0.ogg` e `public/voci/storia26-camoscio-0.m4a`
- `public/voci/storia26-camoscio-1.ogg` e `public/voci/storia26-camoscio-1.m4a`
- `public/voci/storia26-soccorso-0.ogg` e `public/voci/storia26-soccorso-0.m4a`
- `public/voci/storia26-soccorso-1.ogg` e `public/voci/storia26-soccorso-1.m4a`
- `public/voci/storia26-sciolina-0.ogg` e `public/voci/storia26-sciolina-0.m4a`
- `public/voci/storia26-trucchi-0.ogg` e `public/voci/storia26-trucchi-0.m4a`
- `public/voci/storia26-ladro-0.ogg` e `public/voci/storia26-ladro-0.m4a`
- `public/voci/storia26-ladro-1.ogg` e `public/voci/storia26-ladro-1.m4a`
- `public/voci/storia26-finale-0.ogg` e `public/voci/storia26-finale-0.m4a`
- `public/voci/storia26-finale-1.ogg` e `public/voci/storia26-finale-1.m4a`
- `public/voci/storia26-giacca-0.ogg` e `public/voci/storia26-giacca-0.m4a`
- `public/voci/storia26-giacca-1.ogg` e `public/voci/storia26-giacca-1.m4a`
- `public/voci/storia26-giacca-2.ogg` e `public/voci/storia26-giacca-2.m4a`
- `public/voci/storia26-ufficio-0.ogg` e `public/voci/storia26-ufficio-0.m4a`
- `public/voci/storia26-ufficio-1.ogg` e `public/voci/storia26-ufficio-1.m4a`
- `public/voci/storia26-versante-0.ogg` e `public/voci/storia26-versante-0.m4a`
- `public/voci/storia26-versante-1.ogg` e `public/voci/storia26-versante-1.m4a`
- `public/voci/storia26-squadra-0.ogg` e `public/voci/storia26-squadra-0.m4a`
- `public/voci/storia26-squadra-1.ogg` e `public/voci/storia26-squadra-1.m4a`
- `public/voci/storia26-firma-0.ogg` e `public/voci/storia26-firma-0.m4a`
- `public/voci/storia26-finaleoro-0.ogg` e `public/voci/storia26-finaleoro-0.m4a`
- `public/voci/storia26-finalecorda-0.ogg` e `public/voci/storia26-finalecorda-0.m4a`
- `public/voci/storia26-finalecorda-1.ogg` e `public/voci/storia26-finalecorda-1.m4a`
- `public/voci/storia26-finaleconto-0.ogg` e `public/voci/storia26-finaleconto-0.m4a`
- `public/voci/storia26-finalevenduto-0.ogg` e `public/voci/storia26-finalevenduto-0.m4a`
- `public/voci/storia26-finalezero-0.ogg` e `public/voci/storia26-finalezero-0.m4a`
- `public/voci/storia26-finalesette-0.ogg` e `public/voci/storia26-finalesette-0.m4a`
- `public/voci/storia26-finaletutti-0.ogg` e `public/voci/storia26-finaletutti-0.m4a`
- `public/voci/storia26-dopolastoria-0.ogg` e `public/voci/storia26-dopolastoria-0.m4a`
- `public/voci/storia26-dopolastoria-1.ogg` e `public/voci/storia26-dopolastoria-1.m4a`
- `public/voci/storia26-dopolastoria-2.ogg` e `public/voci/storia26-dopolastoria-2.m4a`
- `public/voci/storia26-dopolastoria-3.ogg` e `public/voci/storia26-dopolastoria-3.m4a`
- `public/voci/storia26-dopolastoria-4.ogg` e `public/voci/storia26-dopolastoria-4.m4a`
- `public/voci/storia26-dopolastoria-5.ogg` e `public/voci/storia26-dopolastoria-5.m4a`
- `public/voci/storia26-macchia-0.ogg` e `public/voci/storia26-macchia-0.m4a`
- `public/voci/storia26-macchia-1.ogg` e `public/voci/storia26-macchia-1.m4a`
- `public/voci/storia26-bianco-0.ogg` e `public/voci/storia26-bianco-0.m4a`
- `public/voci/storia26-bianco-1.ogg` e `public/voci/storia26-bianco-1.m4a`
- `public/voci/storia26-lezione-0.ogg` e `public/voci/storia26-lezione-0.m4a`
- `public/voci/storia26-lezione-1.ogg` e `public/voci/storia26-lezione-1.m4a`
- `public/voci/storia26-perdere-0.ogg` e `public/voci/storia26-perdere-0.m4a`
- `public/voci/storia26-perdere-1.ogg` e `public/voci/storia26-perdere-1.m4a`
- `public/voci/storia26-colletta-0.ogg` e `public/voci/storia26-colletta-0.m4a`
- `public/voci/storia26-colletta-1.ogg` e `public/voci/storia26-colletta-1.m4a`
- `public/voci/storia26-domenica-0.ogg` e `public/voci/storia26-domenica-0.m4a`
- `public/voci/storia26-domenica-1.ogg` e `public/voci/storia26-domenica-1.m4a`
- `public/voci/storia26-domenica-2.ogg` e `public/voci/storia26-domenica-2.m4a`
- `public/voci/storia26-notte-0.ogg` e `public/voci/storia26-notte-0.m4a`
- `public/voci/storia26-notte-1.ogg` e `public/voci/storia26-notte-1.m4a`
- `public/voci/storia26-palonove-0.ogg` e `public/voci/storia26-palonove-0.m4a`
- `public/voci/storia26-palonove-1.ogg` e `public/voci/storia26-palonove-1.m4a`
- `public/voci/storia26-sbarra-0.ogg` e `public/voci/storia26-sbarra-0.m4a`
- `public/voci/storia26-sbarra-1.ogg` e `public/voci/storia26-sbarra-1.m4a`
- `public/voci/storia26-sbarra-2.ogg` e `public/voci/storia26-sbarra-2.m4a`
- `public/voci/storia26-riprese-0.ogg` e `public/voci/storia26-riprese-0.m4a`
- `public/voci/storia26-riprese-1.ogg` e `public/voci/storia26-riprese-1.m4a`
- `public/voci/storia26-sotto-0.ogg` e `public/voci/storia26-sotto-0.m4a`
- `public/voci/storia26-sotto-1.ogg` e `public/voci/storia26-sotto-1.m4a`
- `public/voci/storia26-scheda-0.ogg` e `public/voci/storia26-scheda-0.m4a`
- `public/voci/storia26-scheda-1.ogg` e `public/voci/storia26-scheda-1.m4a`
- `public/voci/storia26-vocidipaese-0.ogg` e `public/voci/storia26-vocidipaese-0.m4a`
- `public/voci/storia26-vocidipaese-1.ogg` e `public/voci/storia26-vocidipaese-1.m4a`
- `public/voci/storia26-vocidipaese-2.ogg` e `public/voci/storia26-vocidipaese-2.m4a`
- `public/voci/storia26-vocidipaese-3.ogg` e `public/voci/storia26-vocidipaese-3.m4a`
- `public/voci/storia26-vocidipaese-4.ogg` e `public/voci/storia26-vocidipaese-4.m4a`
- `public/voci/storia26-ripresa-0.ogg` e `public/voci/storia26-ripresa-0.m4a`
