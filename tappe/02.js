TAPPE.push({
nome: 'Sabbia', tema: 'Decisioni: se questo, allora quello', colore: '#F0D98A', trama: 'sabbia',
intro: R`In un setaccio ogni granello di sabbia passa oppure resta. Da qui in poi anche i tuoi programmi avranno un setaccio.

Finora la macchina ha percorso la stessa strada ogni volta. Adesso impara a scegliere: guarda un valore, e a seconda di quello esegue certe righe oppure altre.

Da qui in poi un programma non è più un elenco. È una strada con dei bivi.`,
zona: 0, comandi: R`la strada che prende il processore`,
macchina: R`Il processore esegue le istruzioni in fila. Un @if@ diventa un **salto**: se la condizione è falsa, il processore scavalca un pezzo e riprende più avanti. I processori moderni hanno circuiti che provano a indovinare la strada in anticipo, e quando sbagliano perdono tempo.`,
usa: {
  Humus: R`per decidere si confrontano valori, e i valori stanno nelle variabili`,
},
reperto: { titolo: 'Una riga di troppo', testo: R`Nel febbraio 2014 si scoprì che i telefoni e i computer Apple accettavano connessioni «sicure» senza controllarne davvero la firma. La causa era una riga ripetuta per sbaglio, @goto fail;@, sotto un @if@ senza graffe. La prima copia dipendeva dall'@if@. La seconda veniva eseguita sempre, e saltava il controllo. L'enigma delle graffe invisibili, in questo strato, è costruito sullo stesso errore.` },
es: [
{ tipo: 'scrivi', titolo: 'L’allarme',
teoria: R`@if (condizione) { ... }@ esegue le righe tra graffe **solo se** la condizione è vera. Altrimenti le salta.

Le condizioni si costruiscono con i confronti:

- @<@ minore, @>@ maggiore
- @<=@ minore o uguale, @>=@ maggiore o uguale
- @==@ uguale (due segni!), @!=@ diverso`,
esempio: M`
int batteria;
scanf("%d", &batteria);
if (batteria < 20) {
    printf("Ricaricami.\n");
}
printf("Fine controllo.\n");`, esempioIn: '15',
testo: R`Leggi la pressione di una caldaia. Se è **maggiore di 100** scrivi @ALLARME@. In ogni caso, alla fine, scrivi @Controllo finito@.`,
codice: M`
int pressione;
scanf("%d", &pressione);
`,
prove: ['150', '80', '100', '101'],
sol: M`
int pressione;
scanf("%d", &pressione);
if (pressione > 100) {
    printf("ALLARME\n");
}
printf("Controllo finito\n");`,
indizi: [R`La riga che va scritta sempre deve stare **fuori** dalle graffe dell'@if@.`, R`Con esattamente 100 l'allarme non deve suonare: usa @>@ e non @>=@.`] },

{ tipo: 'scrivi', titolo: 'Pari o dispari',
teoria: R`@else@ vuol dire «altrimenti»: le sue righe vengono eseguite quando la condizione dell'@if@ è falsa. Delle due strade se ne percorre sempre una sola.`,
esempio: M`
int n;
scanf("%d", &n);
if (n >= 0) {
    printf("positivo o zero\n");
} else {
    printf("negativo\n");
}`, esempioIn: '-4',
testo: R`Leggi un numero e scrivi @pari@ oppure @dispari@.`,
codice: M`
int n;
scanf("%d", &n);
`,
prove: ['4', '7', '0', '-3'],
sol: M`
int n;
scanf("%d", &n);
if (n % 2 == 0) {
    printf("pari\n");
} else {
    printf("dispari\n");
}`,
indizi: [R`Un numero è pari se, diviso per 2, non avanza niente. Quale operatore dà il resto?`, R`La condizione è @n % 2 == 0@`],
spiega: R`Chi scrive @n % 2 == 1@ per riconoscere i dispari cade in una trappola con i negativi: in C -3 % 2 fa -1, non 1. Confrontare con zero è più sicuro.` },

{ tipo: 'enigma', titolo: 'La verità è un numero',
teoria: R`Per il C «vero» e «falso» sono numeri. Un confronto vale @1@ se è vero, @0@ se è falso. Nell'altro verso, dentro un @if@, **zero è falso e qualunque altro numero è vero**.`,
testo: R`Che cosa scrive?`,
codice: M`
printf("%d\n", 5 > 3);
printf("%d\n", 5 == 3);
printf("%d\n", (2 < 4) + (7 != 7) + (1 <= 1));
if (-8) {
    printf("entrato\n");
}
if (0) {
    printf("anche qui\n");
}`,
indizi: [R`Sostituisci ogni confronto con 1 o 0, poi fai la somma.`],
spiega: R`Nella terza riga si sommano 1 + 0 + 1. Sommare confronti è un trucco vero, usato per contare quante condizioni sono soddisfatte.` },

{ tipo: 'ripara', titolo: 'Il reattore sempre acceso',
testo: R`Questo programma legge la potenza di un reattore. Deve scrivere @spento@ se è 0 e @acceso a ...@ negli altri casi. Invece dice sempre che è acceso, e per giunta a potenza 0. Trova l'errore: basta aggiungere un solo carattere.`,
codice: M`
int potenza;
scanf("%d", &potenza);
if (potenza = 0) {
    printf("spento\n");
} else {
    printf("acceso a %d\n", potenza);
}`,
prove: ['0', '75', '1'],
sol: M`
int potenza;
scanf("%d", &potenza);
if (potenza == 0) {
    printf("spento\n");
} else {
    printf("acceso a %d\n", potenza);
}`,
indizi: [R`Che cosa fa un solo segno @=@? È una domanda o un ordine?`],
spiega: R`@potenza = 0@ mette zero nella variabile, e il risultato di quell'assegnazione è 0, cioè falso. Il programma è valido, quindi la macchina non si ferma: fa quello che hai scritto, non quello che volevi. È uno degli errori più famosi del C.` },

{ tipo: 'scrivi', titolo: 'Ghiaccio, acqua, vapore',
teoria: R`Con più di due strade si mettono in fila gli @else if@. La macchina li prova dall'alto in basso e **si ferma al primo vero**.`,
esempio: M`
int voto;
scanf("%d", &voto);
if (voto >= 9) {
    printf("ottimo\n");
} else if (voto >= 6) {
    printf("sufficiente\n");
} else {
    printf("da rifare\n");
}`, esempioIn: '7',
testo: R`Leggi la temperatura dell'acqua in gradi. Scrivi @ghiaccio@ se è 0 o meno, @vapore@ se è 100 o più, @liquida@ in tutti gli altri casi.`,
codice: M`
int t;
scanf("%d", &t);
`,
prove: ['-5', '0', '1', '99', '100', '250'],
sol: M`
int t;
scanf("%d", &t);
if (t <= 0) {
    printf("ghiaccio\n");
} else if (t >= 100) {
    printf("vapore\n");
} else {
    printf("liquida\n");
}`,
indizi: [R`Tratta i due estremi con @if@ ed @else if@; quello che resta è @liquida@.`] },

{ tipo: 'scrivi', titolo: 'L’anno bisestile',
teoria: R`Le condizioni si combinano:

- @a && b@ («e») è vera solo se sono vere **tutte e due**
- @a || b@ («o») è vera se ne è vera **almeno una**
- @!a@ («non») ribalta: vera se @a@ è falsa

Quando le mescoli, metti le parentesi: chi legge ti ringrazierà.`,
esempio: M`
int eta = 15, accompagnato = 1;
if (eta >= 18 || (eta >= 12 && accompagnato)) {
    printf("puoi entrare\n");
}`,
testo: R`Un anno è bisestile se è divisibile per 4 ma non per 100, **oppure** se è divisibile per 400. Leggi un anno e scrivi @bisestile@ o @normale@.`,
codice: M`
int anno;
scanf("%d", &anno);
`,
prove: ['2048', '2050', '2100', '2000', '1972'],
sol: M`
int anno;
scanf("%d", &anno);
if ((anno % 4 == 0 && anno % 100 != 0) || anno % 400 == 0) {
    printf("bisestile\n");
} else {
    printf("normale\n");
}`,
indizi: [R`«Divisibile per 4» si scrive @anno % 4 == 0@. «Non divisibile per 100» si scrive @anno % 100 != 0@.`, R`La regola ha due parti unite da «oppure». La prima parte contiene un «ma», che in logica è un «e».`] },

{ tipo: 'enigma', titolo: 'Le graffe invisibili',
teoria: R`Se dopo un @if@ non metti le graffe, l'@if@ comanda **una sola istruzione**: quella subito dopo. Gli spazi a inizio riga aiutano chi legge, ma per la macchina non esistono.`,
testo: R`Guarda i fatti, non l'impaginazione. Che cosa scrive?`,
codice: M`
int firma_valida = 1;
int errore = 0;
if (firma_valida == 0)
    errore = 1;
    errore = 2;
if (errore)
    printf("accesso negato\n");
printf("codice %d\n", errore);`,
indizi: [R`Quale delle due righe rientrate dipende davvero dal primo @if@?`],
spiega: R`@errore = 2;@ viene eseguita sempre: il rientro inganna gli occhi. Per questo conviene mettere **sempre** le graffe, anche attorno a una sola riga.` },

{ tipo: 'ordina', titolo: 'Il più grande di tre',
testo: R`Costruisci un programma che legge tre numeri e scrive il maggiore. L'idea: parti dicendo che il massimo è il primo, e cambia idea quando ne trovi uno più grande. C'è **un intruso**.`,
sol: M`
int a, b, c;
scanf("%d %d %d", &a, &b, &c);
int max = a;
if (b > max) {
    max = b;
}
if (c > max) {
    max = c;
}
printf("%d\n", max);`,
intrusi: ['int max = 0;'],
prove: ['1 2 3', '9 4 5', '-7 -2 -5', '4 8 8'],
indizi: [R`L'intruso funziona quasi sempre, ma che succede se i tre numeri sono tutti negativi?`] },

{ tipo: 'scrivi', titolo: 'Il quadro comandi',
teoria: R`Quando devi confrontare **una** variabile con tanti valori fissi, @switch@ è più chiaro di una fila di @else if@.

La macchina salta al @case@ giusto e da lì **va avanti**, finché non trova @break@. Se dimentichi il @break@ scivola dentro al caso seguente. @default@ raccoglie tutto il resto.`,
esempio: M`
int giorno = 6;
switch (giorno) {
    case 6:
    case 7:
        printf("riposo\n");
        break;
    default:
        printf("lavoro\n");
        break;
}`,
testo: R`Leggi un comando per un robot: 1 → @avanti@, 2 → @indietro@, 3 → @fermo@. Per qualunque altro numero scrivi @comando sconosciuto@. Usa @switch@.`,
codice: M`
int comando;
scanf("%d", &comando);
`,
prove: ['1', '2', '3', '9', '0'],
regola: [/switch/, 'Qui ci si allena con switch: usalo al posto di if.'],
sol: M`
int comando;
scanf("%d", &comando);
switch (comando) {
    case 1:
        printf("avanti\n");
        break;
    case 2:
        printf("indietro\n");
        break;
    case 3:
        printf("fermo\n");
        break;
    default:
        printf("comando sconosciuto\n");
        break;
}`,
indizi: [R`Se per 1 escono più righe insieme, ti manca qualche @break;@`] },

{ tipo: 'scrivi', sfida: true, titolo: 'La serratura a tre regole',
testo: R`Una porta ha tre ruote numerate. Leggi i tre numeri e controlla le regole **in quest'ordine**:

- regola 1: il primo è maggiore del secondo
- regola 2: la somma dei tre è divisibile per 3
- regola 3: almeno uno dei tre è un 7

Se sono tutte rispettate scrivi @APERTA@. Altrimenti scrivi solo la **prima** regola violata, per esempio @regola 2@.`,
prove: ['7 4 1', '2 5 7', '7 1 2', '9 3 6', '9 2 7', '8 7 0', '1 1 1'],
sol: M`
int a, b, c;
scanf("%d %d %d", &a, &b, &c);
if (a <= b) {
    printf("regola 1\n");
} else if ((a + b + c) % 3 != 0) {
    printf("regola 2\n");
} else if (a != 7 && b != 7 && c != 7) {
    printf("regola 3\n");
} else {
    printf("APERTA\n");
}`,
indizi: [R`È più facile controllare le violazioni che i successi. «Regola 1 violata» vuol dire che il primo **non** è maggiore del secondo.`, R`Una fila di @if@, @else if@, @else if@, @else@ si ferma da sola alla prima violazione.`, R`Il contrario di «almeno uno è 7» è «nessuno è 7»: @a != 7 && b != 7 && c != 7@`],
spiega: R`Ribaltando la regola 3, ogni @==@ è diventato @!=@ e ogni @||@ è diventato @&&@. Questo scambio vale sempre, e porta il nome del matematico De Morgan.` },
]});
