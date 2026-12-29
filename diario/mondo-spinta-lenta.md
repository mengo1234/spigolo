# Appoggio della spinta lenta con leva

Ramo `codex/mondo-spinta-lenta` da `d82beff5`, che contiene già `57d4ff06`. Controllati main, novita.sh, PR, sovrapposizioni e rami recenti di Claude. Soli file aggiunti qui e in `prove/mondo-spinta-lenta.mjs`. Nessun cambio nel gioco.

## Proposta per Claude

La prova importa la funzione proposta da mondo-postura-prova.mjs senza eseguirne le serie. Il blocco `raccordo` si inserisce in memoria tra il calcolo di sta e quello di piega. La guardia di sta richiede gioco e leva. Nessuna nuova memoria, nessuna modifica a racchette, braccia, tempi o attacchi.

- Riprendere il busto di gioco in funzione di spinge e mantenere la piega anche nel recupero del passo pattinato. Il contributo della spinta sfuma fra 7,5 e 10 m/s. In rettilineo senza colpi resta la postura di Claude.
- Recuperare la piega di gioco in curva fra 10 e 32 gradi di spigolo e tornare gradualmente ai valori di gioco entrando nell’uovo.
- In volo restituire 22 dei 30 gradi sottratti da pop e 7 dei 16 sottratti da cerca. Il solo intervento allo stacco lasciava ancora 6,27 mm prima dell’atterraggio. I due contributi seguono gli inviluppi esistenti e si annullano a uovo pieno.

## Riproduzione con Node 24

```sh
node --max-old-space-size=320 prove/mondo-spinta-lenta.mjs
node --max-old-space-size=320 prove/mondo-spinta-lenta.mjs --inverti
```

Stesso scheletro, ordine di applicazione invertito nella seconda esecuzione. Due colpi accodati, due impulsi. Ogni campione conta una punta sotto 31 mm locali durante spinge > 0,74. Lo scarto è la massima distanza 3D fra caviglia risolta e bersaglio dell’attacco su entrambi i lati, lungo l’intera serie.

| Serie | Gioco | Claude | Raccordo |
| --- | ---: | ---: | ---: |
| 3 m/s, 30 Hz | 11 | 8 | 11 (5+6) |
| 3 m/s, 60 Hz | 23 | 17 | 23 |
| 3 m/s, 120 Hz | 44 | 33 | 44 |
| 3 m/s, 30 Hz, ritmo 0 | 20 | 14 | 20 |
| 7 m/s, 30 Hz | 10 | 8 | 10 |
| 11 e 16 m/s, 30 Hz ciascuno | 8 | 8 | 8 |
| Salto 3 m/s, 30 Hz, mm | 6,37 | 7,40 | <0,01 |
| Curva 3 m/s, 30 Hz, mm | 0,00 | 3,81 | <0,01 |

Scarto sotto 0,01 mm in tutte le serie, comprese le due cadenze a 3 m/s (Claude a ritmo 0 arriva a 1,93 mm). A 3 m/s e 30 Hz il busto medio durante la doppia spinta passa da 20,5° a 25,7° contro 30,5° del gioco. In rettilineo resta a 9,8°. Verificata uguaglianza della posa col gioco in 157 quadri protetti, inclusi cambi immediati di comando, e nelle quattro serie a uovo pieno. Stato di Anima invariato.

## Da verificare in gioco

Ingressi sintetici su piano con sci, nessuna ripresa o misura della latenza webcam. Controllare di lato l’estensione ridotta allo stacco e in avvicinamento alla neve, da tre quarti il recupero fra i colpi, su pendio il contatto effettivo delle punte. Verificare anche la transizione leva/webcam e l’ingresso nell’uovo. La guardia di Claude può includere altri attrezzi con leva, qui non provati.
