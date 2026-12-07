TAPPE.push({
nome: 'Superficie', tema: 'Dare ordini a una macchina', colore: '#BFD9A8', trama: 'prato',
intro: R`Un computer non capisce le intenzioni. Esegue ordini semplicissimi, uno dopo l'altro, senza chiedersi se hanno senso. **Programmare vuol dire scrivere quegli ordini.**

Il C è una lingua inventata nel 1972 per farlo. Sotto le app, le reti, i satelliti e le intelligenze artificiali c'è quasi sempre del C. Qui cominci a scavare.`,
zona: 0, comandi: R`lo schermo, ma solo attraverso il sistema operativo`,
macchina: R`@printf@ non tocca lo schermo. Consegna il testo al sistema operativo, e sarà lui a comandare la scheda video. Qui il tuo potere sull'hardware è il più piccolo di tutto lo scavo, ma è anche il più comodo: lo stesso programma funziona su computer molto diversi.`,
usa: {},
reperto: { titolo: 'Le prime due parole', testo: R`Nel 1978 Brian Kernighan e Dennis Ritchie pubblicarono «The C Programming Language». Il primo programma del libro scriveva sullo schermo @hello, world@. Da allora, per decenni, quasi ogni persona che ha imparato a programmare ha cominciato da quelle due parole. Adesso anche tu.` },
es: [
{ tipo: 'scrivi', titolo: 'Il primo segnale',
teoria: R`Questo qui accanto è un programma C completo. Leggilo dall'alto in basso:

- @#include <stdio.h>@ chiede di poter usare gli strumenti per scrivere e leggere (stdio sta per «standard input/output»).
- @int main(void)@ è la porta d'ingresso: la macchina parte sempre da qui.
- Le graffe @{@ e @}@ racchiudono gli ordini da eseguire.
- @printf("...")@ scrive sullo schermo quello che sta tra le virgolette.
- @return 0;@ significa «ho finito, tutto bene».

Ogni ordine finisce con un punto e virgola, come una frase finisce con il punto.`,
testo: R`Cambia il testo tra le virgolette in modo che il programma scriva @Mi senti?@ e poi premi **Verifica**.`,
codice: M`printf("...");`,
sol: M`printf("Mi senti?");`,
indizi: [R`Devi toccare solo i tre puntini. Le virgolette restano al loro posto.`, R`@printf("Mi senti?");@`],
spiega: R`Hai appena dato un ordine a una macchina, e lei l'ha eseguito alla lettera. Anche maiuscole, spazi e punteggiatura contano.` },

{ tipo: 'scrivi', titolo: 'Andare a capo',
teoria: R`La macchina non va a capo da sola. Per dirglielo si scrive @\n@ dentro il testo: sono due segni, ma valgono un solo carattere invisibile che significa «nuova riga».

Se usi più @printf@, vengono eseguite in ordine, una dopo l'altra.`,
esempio: M`
printf("prima riga\n");
printf("seconda riga\n");`,
testo: R`Scrivi un programma che mostra queste tre righe:

@@@
tre
due
uno
@@@`,
codice: M`printf("tre\n");`,
sol: M`
printf("tre\n");
printf("due\n");
printf("uno\n");`,
indizi: [R`Ti servono altre due righe uguali alla prima, con un testo diverso.`],
spiega: R`Andrebbe bene anche una sola istruzione: @printf("tre\ndue\nuno\n");@. Il risultato è lo stesso, perché per la macchina l'a capo è solo un altro carattere.` },

{ tipo: 'enigma', titolo: 'Chi va a capo?',
testo: R`Leggi il programma come farebbe la macchina, alla lettera. Che cosa appare sullo schermo? Scrivi la risposta rispettando gli a capo.`,
codice: M`
printf("sole");
printf("luna\n");
printf("stella");`,
indizi: [R`Dove c'è @\n@ si va a capo. Dove non c'è, il testo seguente si attacca a quello prima.`],
spiega: R`Tra @sole@ e @luna@ non c'è né uno spazio né un @\n@, quindi si attaccano. La macchina non aggiunge mai niente di sua iniziativa.` },

{ tipo: 'ripara', titolo: 'Il segno mancante',
teoria: R`Prima di essere eseguito, il tuo testo viene letto da un programma chiamato **compilatore**, che lo traduce in ordini per la macchina. Se trova un errore di scrittura si ferma e ti dice la riga.

Sbagliare è normale: chi programmava per mestiere vedeva errori tutto il giorno. La cosa da imparare è **leggere il messaggio**.`,
testo: R`Questo programma ha due errori di scrittura. Premi **Esegui**, leggi che cosa dice il compilatore, correggi, e ripeti finché funziona.`,
codice: M`
printf("Energia: stabile\n")
printf("Aria: respirabile\n);`,
sol: M`
printf("Energia: stabile\n");
printf("Aria: respirabile\n");`,
indizi: [R`Un errore riguarda il testo tra virgolette: si aprono e si chiudono sempre in coppia.`, R`L'altro è alla fine di una riga: ogni istruzione vuole il suo punto e virgola.`] },

{ tipo: 'ordina', titolo: 'Il messaggio sparpagliato',
teoria: R`L'ordine delle istruzioni è parte del programma. Le stesse righe, in un altro ordine, fanno un'altra cosa.`,
testo: R`Rimetti in ordine le righe, in modo che il programma scriva:

@@@
Scava.
Impara.
Ricorda.
@@@`,
sol: M`
printf("Scava.\n");
printf("Impara.\n");
printf("Ricorda.\n");`,
indizi: [R`Un programma comincia con @#include@, poi viene @main@ con la sua graffa aperta. La graffa chiusa è l'ultima riga.`] },

{ tipo: 'scrivi', titolo: 'Segni proibiti',
teoria: R`Se le virgolette chiudono il testo, come si fa a scrivere proprio una virgoletta? Si mette davanti una barra rovesciata:

- @\"@ scrive una virgoletta
- @\\@ scrive una barra rovesciata
- @\t@ lascia uno spazio largo, per incolonnare

La barra rovesciata vuol dire «il prossimo segno è speciale».

Una nota a parte: le righe che cominciano con @//@ sono **commenti**. La macchina li ignora, servono a chi legge.`,
esempio: M`
// questo è un commento
printf("Una barra: \\ \n");
printf("Una virgoletta: \" \n");`,
testo: R`Scrivi esattamente questa riga:

@@@
La chiave è "C:\radice"
@@@`,
sol: M`printf("La chiave è \"C:\\radice\"\n");`,
indizi: [R`Nel testo ci sono tre segni che vogliono una barra davanti: due virgolette e una barra rovesciata.`, R`La parte difficile si scrive così: @\"C:\\radice\"@`] },

{ tipo: 'scrivi', sfida: true, titolo: 'La torre segnale',
testo: R`Per aprire lo strato seguente, disegna questa torre. Gli spazi contano.

@@@
   /\
  /  \
 /____\
 |    |
 |_[]_|
@@@`,
sol: M`
printf("   /\\\n");
printf("  /  \\\n");
printf(" /____\\\n");
printf(" |    |\n");
printf(" |_[]_|\n");`,
indizi: [R`Una istruzione @printf@ per ogni riga del disegno, tutte con @\n@ in fondo.`, R`Ogni barra rovesciata del disegno va scritta doppia: @\\@. La prima riga è @printf("   /\\\n");@`],
spiega: R`La prima riga finisce con tre barre di fila: le prime due valgono una barra vera, la terza con la @n@ vale «a capo». La macchina le legge a coppie, da sinistra.` },
]});
