<p align="center">
  <a href="https://hp-ozy.github.io/fondamenta/"><img src="immagini/copertina.svg" width="100%" alt="Fondamenta. Sezione della Terra con 27 strati colorati: una galleria li attraversa tutti, dalla Superficie al Nucleo e poi fuori dall'altra parte, fino al Faro."></a>
</p>

<h3 align="center">È il 2050 e nessuno sa più programmare. Tu hai trovato questa cartella.</h3>

<p align="center">
  Dentro c'è quello che serve per ricominciare dal linguaggio C, quello su cui poggia quasi tutto il resto.<br>
  Non serve sapere niente. Non serve Internet. Non si installa nulla.
</p>

<p align="center">
  <a href="https://hp-ozy.github.io/fondamenta/"><b>Comincia a scavare nel browser</b></a>
  &nbsp;·&nbsp; <a href="https://github.com/HP-Ozy/fondamenta/archive/refs/heads/main.zip">Scarica la cartella</a>
  &nbsp;·&nbsp; <a href="#tre-enigmi-per-vedere-se-ti-piace">Prova tre enigmi qui</a>
  &nbsp;·&nbsp; <a href="#che-cosa-cè-sotto-il-cofano">Guarda com'è fatto</a>
</p>

## Come si comincia

**Subito, dal browser:** apri **[hp-ozy.github.io/fondamenta](https://hp-ozy.github.io/fondamenta/)**.

**Da tenere per sempre, senza rete:**

1. [Scarica lo ZIP](https://github.com/HP-Ozy/fondamenta/archive/refs/heads/main.zip) ed estrailo.
2. Fai doppio clic su `index.html`.
3. Scava.

I progressi restano nel tuo browser, e quelli della versione online non passano alla cartella scaricata. Non c'è nessun account, e quello che scrivi non esce dal tuo computer.

## Il viaggio

**All'andata smonti il computer.** Parti scrivendo una parola sullo schermo e scendi fino al singolo interruttore attraversato dalla corrente. Ogni strato ti dà più potere sulla macchina di quello sopra.

**Al ritorno la usi per costruire.** Passato il nucleo continui a scavare dritto, e quindi risali dall'altra parte del mondo: algoritmi, sistemi operativi, database, reti di macchine. L'ultima prova è inventare un linguaggio tuo.

<img src="immagini/mappa.png" width="100%" alt="La mappa del percorso: gli strati Nucleo, Diamante, Granato, Magma e Camino, attraversati da una galleria con le prove da superare.">

| | Zona | Strati | Alla fine sai costruire |
|:-:|---|---|---|
| ↓ | **Il linguaggio** | Superficie, Humus, Sabbia, Ghiaia, Argilla | programmi che decidono, ripetono e si dividono il lavoro |
| ↓ | **I dati** | Arenaria, Calcare | un cifrario, un ordinamento |
| ↓ | **La memoria** | Marmo, Granito, Gneiss, Basalto | liste, alberi, l'uscita da un labirinto |
| ↓ | **Il processore** | Gabbro, Peridotite | un processore e il suo assemblatore |
| ● | **I circuiti** | Ringwoodite, Bridgmanite, Nucleo | lo stesso processore, partendo dagli interruttori |
| ↑ | **Gli algoritmi** | Diamante, Granato, Magma, Camino, Pomice | un dizionario velocissimo, un navigatore, un correttore |
| ↑ | **I sistemi** | Ossidiana, Isola, Corallo | il tuo `malloc`, chiavi e code per lavorare in tanti |
| ↑ | **Il mondo** | Laguna, Arcipelago, Faro | un database con le transazioni, una cache, un linguaggio |

Le rocce non sono a caso: all'andata seguono la profondità vera, fino alla bridgmanite e al nucleo. In ogni strato è sepolto un **reperto**, una storia vera dell'informatica. C'è la falena trovata dentro un computer, c'è il razzo distrutto da un numero troppo grande, c'è il primo messaggio di Internet, che si fermò alla seconda lettera.

## Tre enigmi per vedere se ti piace

**1. Facile.** Che cosa scrive questo programma?

```c
int a = 5;
int b = a;
a = 9;
printf("%d %d\n", a, b);
```

<details>
<summary>Risposta</summary>

`9 5`. La seconda riga copia il **valore** che `a` ha in quel momento. Dopo, le due scatole non hanno più niente a che fare l'una con l'altra. In C il segno `=` non vuol dire «è uguale a», vuol dire «metti qui dentro».

</details>

**2. Medio.** Una griglia 8 per 8 è conservata riga dopo riga. La memoria veloce del processore, qui, tiene una sola riga alla volta. Se leggi tutte le caselle andando per righe, vai a prendere una riga nuova 8 volte. E se leggi le stesse caselle andando per colonne?

<details>
<summary>Risposta</summary>

**64 volte.** Ogni casella sta in una riga diversa da quella precedente, quindi non trovi mai pronto quello che ti serve. Stesse letture, otto volte più attese. È uno degli enigmi dello strato 22, Isola.

</details>

**3. Cattivo.** Due fili di esecuzione aggiungono 1 allo stesso contatore, **quattro volte ciascuno**. Il contatore parte da 0. Ogni aggiunta è fatta di due gesti: leggo il numero, poi scrivo quel numero più 1. Tra un gesto e l'altro può infilarsi l'altro filo. Alla fine, qual è il valore più piccolo possibile?

<details>
<summary>Risposta</summary>

**2.** Non 8, e nemmeno 4.

Il primo filo legge 0 e si ferma. Il secondo fa tre aggiunte intere. Il primo si sveglia e scrive 1, cancellandole. Il secondo legge quell'1 e si ferma. Il primo finisce le sue tre aggiunte. Il secondo si sveglia e scrive 2.

Nello strato 23, Corallo, scrivi il programma che prova tutti gli intrecci e lo dimostra.

</details>

## Come si impara

Ci sono cinque tipi di prova, e cambiano di continuo.

| | | |
|:-:|---|---|
| `{}` | **Scrivi** | costruisci un programma da zero o completane uno |
| `?` | **Enigma** | leggi il codice e prevedi che cosa farà |
| `!` | **Ripara** | qualcosa non va, trovalo |
| `≡` | **Riordina** | le righe ci sono tutte, ma sparpagliate |
| `★` | **Sfida** | chiude ogni strato e mette insieme tutto |

Quando ti blocchi ci sono gli indizi, dal più vago al più preciso. E puoi sempre fermare il tempo: **Passo passo** esegue una riga alla volta e ti mostra la memoria. Qui la funzione `scambia` sta lavorando, e si vede che `a` e `b` portano alle variabili di `main`.

<img src="immagini/passo-passo.png" width="100%" alt="Pagina di una prova: a sinistra la lezione, a destra il codice fermo alla riga 6 e sotto la memoria, con i puntatori a e b che indicano x e y.">

Gli errori sono spiegati in italiano, e indicano la riga giusta. Lo stesso programma, con un compilatore vero, poteva scrivere un numero a caso senza avvisare nessuno.

<p align="center"><img src="immagini/errore.png" width="620" alt="Un ciclo che esce dall'array. Il messaggio dice: Riga 7. L'array voti ha le celle da 0 a 2: la cella 3 non esiste."></p>

## Che cosa c'è sotto il cofano

Niente librerie, niente pacchetti, niente da compilare. Solo file di testo, che un browser sa aprire e una persona sa leggere.

| File | Che cosa fa |
|---|---|
| [`c.js`](c.js) | un interprete C scritto a mano, in poco più di mille righe. Ha puntatori, struct, `malloc`, puntatori a funzione, e si accorge degli errori di memoria |
| [`app.js`](app.js) | la mappa, l'editor, la vista della memoria. I disegni sono tutti generati dal codice |
| [`tappe/`](tappe) | le lezioni, le prove e le soluzioni, un file per strato |
| [`prova.js`](prova.js) | il collaudo: risolve ogni prova, e controlla che nessuna parola del C venga usata prima di essere spiegata |

Il C che si impara è quello vero. Con `node prova.js --gcc` i programmi del corso vengono compilati anche da `gcc`, e i risultati devono essere identici.

Vuoi aggiungere uno strato? In [`LEGGIMI.txt`](LEGGIMI.txt) c'è scritto come si fa.

## Quello che non fa

Chi arriva in fondo conosce bene gli attrezzi e sa come funziona la macchina. **Non è ancora un programmatore esperto:** per quello servono anni di programmi veri, usati da altre persone. L'ultimo strato si chiude proprio con sei cantieri da fare fuori da qui.

L'interprete non conosce i file, i thread veri, `goto`, le macro con parametri e gli array di dimensione variabile.

---

<p align="center"><sub>🇬🇧 An offline, zero-dependency course on C for people who have never programmed, with a hand-written C interpreter running in the browser. The lessons are in Italian.</sub></p>
