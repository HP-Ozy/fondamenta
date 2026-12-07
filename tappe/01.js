TAPPE.push({
nome: 'Humus', tema: 'Variabili: dare un nome alla memoria', colore: '#B89B72', trama: 'humus',
intro: R`L'humus trattiene acqua e nutrimento, e li restituisce quando servono. La memoria fa lo stesso con i numeri.

Un programma che scrive sempre le stesse cose serve a poco. Per calcolare bisogna **ricordare**, e per ricordare serve la memoria: una lunghissima fila di caselle numerate.

Una **variabile** è un pezzo di memoria a cui dai un nome. Ci metti un valore, lo rileggi, lo cambi.`,
zona: 0, comandi: R`una casella di memoria, chiamandola per nome`,
macchina: R`Una variabile finisce in una casella vera della memoria, oppure in un **registro**, cioè in una delle pochissime caselle che stanno dentro il processore. Quale delle due, lo decide il compilatore. Tu scegli il nome e il valore.`,
usa: {
  Superficie: R`per vedere quanto vale una variabile la scrivi con @printf@`,
},
reperto: { titolo: 'Ventiquattromila byte', testo: R`Il C nacque ai Bell Labs, negli Stati Uniti, quando Dennis Ritchie trasformò una lingua più piccola chiamata B. La macchina su cui lavorava il gruppo, un PDP-11, aveva all'inizio 24 kilobyte di memoria: meno di una sola fotografia. Per questo il C è così asciutto. Ogni parola in più aveva un costo.` },
es: [
{ tipo: 'scrivi', titolo: 'La prima scatola',
teoria: R`@int anno;@ crea una variabile che si chiama @anno@ e può contenere un numero intero (@int@ viene da «integer»).

@anno = 1972;@ ci mette dentro 1972. Si possono fare le due cose insieme: @int anno = 1972;@

Per scrivere il valore con @printf@ si mette @%d@ nel punto dove deve comparire, e il nome della variabile dopo la virgola. @%d@ è un segnaposto.`,
esempio: M`
int anno = 1972;
printf("Il C nasce nel %d.\n", anno);`,
testo: R`Crea una variabile @anno@ che vale 2050, e usala per scrivere @Siamo nel 2050@.`,
codice: M`
// crea qui la variabile

printf("Siamo nel %d\n", anno);`,
sol: M`
int anno = 2050;
printf("Siamo nel %d\n", anno);`,
indizi: [R`Serve una sola riga, prima della @printf@: il tipo, il nome, il segno uguale, il valore, il punto e virgola.`] },

{ tipo: 'enigma', titolo: 'Uguale non vuol dire uguale',
teoria: R`In matematica @=@ afferma che due cose sono uguali. In C è un **ordine**: «calcola quello che sta a destra e mettilo nella variabile a sinistra».

Per questo @x = x + 1@ ha senso. Vuol dire: prendi il valore di @x@, aggiungi 1, rimetti il risultato in @x@. Il valore vecchio è perso.`,
testo: R`Segui il programma con carta e penna, una riga alla volta. Che cosa scrive?`,
codice: M`
int x = 3;
int y = x;
x = x + 4;
y = y * x;
x = 1;
printf("%d %d\n", x, y);`,
indizi: [R`Fai due colonne, x e y. Dopo ogni riga cancella il valore vecchio e scrivi quello nuovo.`, R`@int y = x;@ copia il valore di quel momento. Se poi @x@ cambia, @y@ non se ne accorge.`],
spiega: R`Dopo la seconda riga x e y valgono 3. Poi x diventa 7, y diventa 3 × 7 = 21, e infine x diventa 1. Nessun legame resta tra x e y: è una copia, non un collegamento.` },

{ tipo: 'scrivi', titolo: 'La lastra',
teoria: R`I conti si scrivono con @+@ @-@ @*@ (per) e @/@ (diviso). Moltiplicazioni e divisioni si fanno prima, come a scuola; le parentesi tonde cambiano l'ordine.

Una @printf@ può avere più segnaposto: i valori li riempiono nell'ordine in cui sono scritti.`,
esempio: M`
int a = 10;
int b = 4;
printf("somma %d, prodotto %d\n", a + b, a * b);`,
testo: R`Una lastra di pietra è larga 12 e alta 7. Scrivi area e perimetro così:

@@@
Area: 84
Perimetro: 38
@@@

Fai fare i conti alla macchina: se cambiassero le misure, dovrebbe bastare cambiare le prime due righe.`,
codice: M`
int larga = 12;
int alta = 7;
`,
sol: M`
int larga = 12;
int alta = 7;
printf("Area: %d\n", larga * alta);
printf("Perimetro: %d\n", 2 * (larga + alta));`,
vieta: [/printf\s*\(\s*"[^"]*(84|38)/, 'Il risultato deve calcolarlo la macchina, non tu: usa %d e le variabili.'],
indizi: [R`L'area è @larga * alta@. Il perimetro è due volte la somma dei lati: servono le parentesi.`] },

{ tipo: 'scrivi', titolo: 'Ascoltare',
teoria: R`Un programma può anche **ricevere** numeri. @scanf("%d", &x);@ aspetta un numero e lo mette in @x@.

La @&@ davanti al nome è obbligatoria: dice a @scanf@ **dove** si trova la variabile in memoria, perché possa scriverci dentro. Capirai davvero il motivo nello strato del Marmo.

Qui i numeri da dare al programma si scrivono nel riquadro **Ingresso**, separati da spazi o a capo. Quando verifichi, il tuo programma viene provato con ingressi diversi.`,
esempio: M`
int eta;
scanf("%d", &eta);
printf("Tra dieci anni avrai %d anni.\n", eta + 10);`, esempioIn: '30',
testo: R`Leggi due numeri interi e scrivi solo la loro somma.`,
codice: M`
int a, b;
scanf("%d", &a);
`,
prove: ['3 4', '100 -30', '0 0', '2050 1972'],
sol: M`
int a, b;
scanf("%d", &a);
scanf("%d", &b);
printf("%d\n", a + b);`,
indizi: [R`Manca la lettura di @b@: è uguale a quella di @a@.`, R`Poi scrivi la somma con @printf("%d\n", a + b);@`],
spiega: R`Si possono leggere più numeri in un colpo solo: @scanf("%d %d", &a, &b);@` },

{ tipo: 'enigma', titolo: 'La divisione tronca',
teoria: R`Quando dividi due interi, il C ti dà un intero: **butta via i decimali**, senza arrotondare. @7 / 2@ fa 3.

Quello che avanza non è perso: @7 % 2@ dà il **resto** della divisione, cioè 1. L'operatore @%@ è uno dei più utili di tutta la programmazione.`,
testo: R`Che cosa scrive questo programma?`,
codice: M`
printf("%d\n", 17 / 5);
printf("%d\n", 17 % 5);
printf("%d\n", 4 / 5);
printf("%d\n", 4 % 5);`,
indizi: [R`Il 5 nel 17 ci sta 3 volte e avanza qualcosa. Il 5 nel 4 ci sta zero volte, e avanza tutto.`],
spiega: R`Vale sempre questa regola: @(a / b) * b + a % b@ è uguale ad @a@.` },

{ tipo: 'scrivi', titolo: 'Il tempo spezzato',
testo: R`Leggi un numero di secondi e scrivilo in ore, minuti e secondi. Per 3725 il programma deve scrivere @1 ore 2 minuti 5 secondi@.`,
codice: M`
int totale;
scanf("%d", &totale);
`,
prove: ['3725', '59', '3600', '86399'],
sol: M`
int totale;
scanf("%d", &totale);
int ore = totale / 3600;
int minuti = totale % 3600 / 60;
int secondi = totale % 60;
printf("%d ore %d minuti %d secondi\n", ore, minuti, secondi);`,
indizi: [R`Un'ora ha 3600 secondi. Quante ore intere ci stanno? È una divisione.`, R`Tolte le ore, restano @totale % 3600@ secondi. Da quelli ricavi i minuti dividendo per 60.`, R`I secondi che avanzano dopo i minuti sono @totale % 60@.`],
spiega: R`Divisione e resto insieme servono a spezzare una quantità in unità diverse: secondi, soldi, cifre di un numero. Li userai di continuo.` },

{ tipo: 'ripara', titolo: 'Lo scambio impossibile',
testo: R`Questo programma legge due numeri e dovrebbe scambiarli: se entrano @3 8@ deve scrivere @8 3@. Invece scrive due volte lo stesso numero. Capisci perché e aggiustalo, senza toccare la @printf@.

Prova **Passo passo** e guarda che cosa succede nella memoria.`,
codice: M`
int a, b;
scanf("%d %d", &a, &b);
a = b;
b = a;
printf("%d %d\n", a, b);`,
prove: ['3 8', '-1 1', '50 20'],
regola: [/printf\s*\(\s*"%d %d\\n"\s*,\s*a\s*,\s*b\s*\)/, 'La printf deve restare com’era: printf("%d %d\\n", a, b);'],
sol: M`
int a, b;
scanf("%d %d", &a, &b);
int c = a;
a = b;
b = c;
printf("%d %d\n", a, b);`,
indizi: [R`Dopo @a = b;@ il vecchio valore di @a@ non esiste più da nessuna parte.`, R`Come scambieresti il contenuto di due bicchieri pieni? Ti serve un terzo bicchiere.`] },

{ tipo: 'scrivi', titolo: 'Numeri con la virgola',
teoria: R`Per i numeri con i decimali c'è il tipo @double@. In C si usa il **punto**, non la virgola: @3.14@.

- per scriverli: @%f@, oppure @%.1f@ per avere una sola cifra decimale
- per leggerli: @%lf@

Attenzione a una trappola famosa: @9 / 5@ è una divisione tra interi e fa 1. Se almeno uno dei due numeri ha il punto, @9.0 / 5@, il conto si fa con i decimali e viene 1.8.`,
esempio: M`
double raggio = 2.5;
printf("%.2f\n", raggio * raggio * 3.14159);
printf("%d contro %.1f\n", 9 / 5, 9.0 / 5);`,
testo: R`Leggi una temperatura in gradi Celsius (con decimali) e scrivila in Fahrenheit con una cifra decimale. La formula è: celsius × 9/5 + 32.`,
codice: M`
double c;
scanf("%lf", &c);
`,
prove: ['100', '0', '36.6', '-40'],
sol: M`
double c;
scanf("%lf", &c);
printf("%.1f\n", c * 9.0 / 5 + 32);`,
indizi: [R`Se ti viene un numero troppo basso, guarda la trappola: stai forse scrivendo @(9 / 5)@?`, R`@printf("%.1f\n", c * 9.0 / 5 + 32);@`] },

{ tipo: 'ordina', titolo: 'La media giusta',
testo: R`Metti in ordine le righe per ottenere un programma che legge due interi e scrive la loro media con un decimale. Tra i frammenti c'è **un intruso**: lascialo fuori.`,
sol: M`
int a, b;
scanf("%d %d", &a, &b);
double media = (a + b) / 2.0;
printf("%.1f\n", media);`,
intrusi: ['double media = (a + b) / 2;'],
prove: ['3 4', '10 20', '7 0'],
indizi: [R`Le due righe che calcolano la media si somigliano. Quale delle due perde i decimali?`],
spiega: R`@(a + b) / 2@ è una divisione tra interi: quando il risultato arriva nel @double@ i decimali sono già stati buttati.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Il cambiamonete',
testo: R`Una vecchia macchina deve dare il resto usando **meno monete possibile**. Leggi una somma in centesimi e scrivi quante monete servono da 50, 20, 10, 5, 2 e 1, una per riga:

@@@
50: 1
20: 1
10: 1
5: 1
2: 1
1: 1
@@@

Questo è il risultato per 88.`,
prove: ['88', '99', '4', '150', '0'],
sol: M`
int resto;
scanf("%d", &resto);
printf("50: %d\n", resto / 50);
resto = resto % 50;
printf("20: %d\n", resto / 20);
resto = resto % 20;
printf("10: %d\n", resto / 10);
resto = resto % 10;
printf("5: %d\n", resto / 5);
resto = resto % 5;
printf("2: %d\n", resto / 2);
resto = resto % 2;
printf("1: %d\n", resto);`,
indizi: [R`Comincia dalla moneta più grande. Quante da 50 ci stanno? E quanto avanza dopo averle date?`, R`Tieni una variabile @resto@ e aggiornala dopo ogni moneta: @resto = resto % 50;@`],
spiega: R`Hai scritto un **algoritmo**: una ricetta precisa che funziona per qualunque somma. Questo in particolare si chiama «goloso», perché a ogni passo prende il pezzo più grande che può.` },
]});
