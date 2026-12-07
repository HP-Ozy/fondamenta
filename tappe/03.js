TAPPE.push({
nome: 'Ghiaia', tema: 'Cicli: ripetere senza stancarsi', colore: '#C9CDB8', trama: 'ghiaia',
intro: R`I sassi della ghiaia sono tondi perché l'acqua li ha fatti rotolare un'infinità di volte. Ripetere è una forza, ed è la vera forza della macchina. Non è intelligente, ma può ripetere la stessa cosa un miliardo di volte in un secondo senza distrarsi mai.

Un **ciclo** è un gruppo di righe che torna da capo finché una condizione resta vera.`,
zona: 0, comandi: R`il tempo: quante volte il processore lavora`,
macchina: R`Un ciclo è un salto **all'indietro**. Con tre righe puoi tenere occupato il processore per un secondo o per un anno. È la prima volta che decidi quanto lavora, quanto consuma e quanto scalda.`,
usa: {
  Humus: R`a ogni giro deve cambiare una variabile, altrimenti non si esce più`,
  Sabbia: R`un ciclo è una decisione ripetuta: altro giro o basta?`,
},
reperto: { titolo: 'Il trecentosessantaseiesimo giorno', testo: R`Il 31 dicembre 2008 moltissimi lettori musicali Zune di Microsoft si bloccarono tutti insieme. Nel codice C dell'orologio un ciclo @while@ calcolava l'anno togliendo 365 o 366 giorni per volta. Nell'ultimo giorno di un anno bisestile nessun ramo modificava più la variabile, e il ciclo girava per sempre. Il consiglio ufficiale fu di lasciar scaricare la batteria e riaccendere il giorno dopo.` },
es: [
{ tipo: 'scrivi', titolo: 'Conto alla rovescia',
teoria: R`@while (condizione) { ... }@ somiglia a un @if@ che, arrivato in fondo, torna su e ricontrolla. Finché la condizione è vera, ricomincia.

Dentro il ciclo qualcosa deve cambiare, altrimenti non finisce più. Per questo si usa spesso un contatore. @n--@ è una scorciatoia per @n = n - 1@, e @n++@ per @n = n + 1@.`,
esempio: M`
int n = 1;
while (n <= 3) {
    printf("giro %d\n", n);
    n++;
}
printf("fuori: n vale %d\n", n);`,
testo: R`Leggi un numero e conta alla rovescia fino a 1, un numero per riga. Alla fine scrivi @VIA@.`,
codice: M`
int n;
scanf("%d", &n);
`,
prove: ['3', '10', '1', '0'],
regola: [/while|for/, 'Serve un ciclo: il programma deve funzionare per qualunque numero.'],
sol: M`
int n;
scanf("%d", &n);
while (n >= 1) {
    printf("%d\n", n);
    n--;
}
printf("VIA\n");`,
indizi: [R`Il ciclo continua finché @n@ è almeno 1. Dentro: scrivi @n@, poi diminuiscilo.`, R`@VIA@ va scritto una volta sola, quindi fuori dalle graffe del ciclo.`] },

{ tipo: 'enigma', titolo: 'Il chicco di grano',
testo: R`Un chicco raddoppia ogni giorno. Che cosa scrive il programma?`,
codice: M`
int chicchi = 1;
int giorni = 0;
while (chicchi < 50) {
    chicchi = chicchi * 2;
    giorni++;
}
printf("%d %d\n", giorni, chicchi);`,
indizi: [R`Fai una tabella: giorni 0, chicchi 1; giorni 1, chicchi 2; e così via. La condizione si controlla solo all'inizio di ogni giro.`],
spiega: R`Dopo 5 giorni i chicchi sono 32, ancora meno di 50, quindi si fa un altro giro e si arriva a 64. Raddoppiare cresce in modo impressionante: al giorno 30 supereresti il miliardo.` },

{ tipo: 'scrivi', titolo: 'La tabellina',
teoria: R`Contare è così comune che esiste una forma compatta, @for@, con tre parti separate da punto e virgola:

@@@
for (int i = 1; i <= 5; i++) { ... }
     inizio     finché  dopo ogni giro
@@@

Fa la stessa cosa di un @while@, ma tiene tutto il meccanismo del contatore in una riga sola. @i@ è il nome tradizionale del contatore.`,
esempio: M`
for (int i = 0; i < 5; i++) {
    printf("%d ", i * 10);
}
printf("\n");`,
testo: R`Leggi un numero @n@ e scrivi la sua tabellina da 1 a 10, così:

@@@
7 x 1 = 7
7 x 2 = 14
@@@

e via fino a @7 x 10 = 70@.`,
codice: M`
int n;
scanf("%d", &n);
`,
prove: ['7', '3', '12'],
regola: [/while|for/, 'Dieci printf copiate funzionano, ma qui serve un ciclo.'],
sol: M`
int n;
scanf("%d", &n);
for (int i = 1; i <= 10; i++) {
    printf("%d x %d = %d\n", n, i, n * i);
}`,
indizi: [R`Dentro la @printf@ ci sono tre segnaposto: @n@, il contatore, e il loro prodotto.`] },

{ tipo: 'ripara', titolo: 'Il ciclo eterno',
testo: R`Questo programma dovrebbe scrivere i numeri pari da 2 a 10. Così com'è non si ferma mai (qui la macchina lo interrompe dopo un po'). Correggilo.`,
codice: M`
int i = 1;
while (i <= 10) {
    if (i % 2 == 0) {
        printf("%d\n", i);
        i++;
    }
}`,
sol: M`
int i = 1;
while (i <= 10) {
    if (i % 2 == 0) {
        printf("%d\n", i);
    }
    i++;
}`,
indizi: [R`Che cosa succede quando @i@ vale 1? L'@if@ è falso... e poi?`, R`@i++@ deve essere eseguito a ogni giro, non solo quando il numero è pari.`] },

{ tipo: 'scrivi', titolo: 'Accumulare',
teoria: R`Uno schema che rivedrai ovunque è l'**accumulatore**. Prepari una variabile che parte da zero, e a ogni giro ci aggiungi qualcosa.

@somma += x@ è una scorciatoia per @somma = somma + x@. Esistono anche @-=@, @*=@, @/=@ e @%=@.`,
esempio: M`
int somma = 0;
for (int i = 1; i <= 4; i++) {
    somma += i;
    printf("dopo %d la somma vale %d\n", i, somma);
}`,
testo: R`Leggi un numero @n@ e scrivi la somma dei **quadrati** da 1 a n. Per 3: 1 + 4 + 9 = @14@.`,
codice: M`
int n;
scanf("%d", &n);
`,
prove: ['3', '1', '10', '100'],
sol: M`
int n, somma = 0;
scanf("%d", &n);
for (int i = 1; i <= n; i++) {
    somma += i * i;
}
printf("%d\n", somma);`,
indizi: [R`L'accumulatore si crea **prima** del ciclo e si scrive **dopo**. Dentro si aggiunge soltanto.`] },

{ tipo: 'ordina', titolo: 'Il fattoriale',
testo: R`Il fattoriale di 5 è 1 × 2 × 3 × 4 × 5 = 120. Ricostruisci il programma che legge @n@ e ne calcola il fattoriale. Ci sono **due intrusi**.`,
sol: M`
int n;
scanf("%d", &n);
int f = 1;
for (int i = 1; i <= n; i++) {
    f *= i;
}
printf("%d\n", f);`,
intrusi: ['int f = 0;', 'f += i;'],
prove: ['5', '1', '10', '0'],
indizi: [R`Se un accumulatore di prodotti parte da zero, quanto varrà alla fine?`] },

{ tipo: 'scrivi', titolo: 'La scala di pietra',
teoria: R`Un ciclo può contenerne un altro. Per ogni giro di quello esterno, quello interno fa **tutti** i suoi giri, come la lancetta dei minuti che fa un giro intero per ogni ora.`,
esempio: M`
for (int riga = 1; riga <= 3; riga++) {
    for (int col = 1; col <= 4; col++) {
        printf("%d ", riga * col);
    }
    printf("\n");
}`,
testo: R`Leggi un'altezza e disegna una scala di asterischi. Per 4:

@@@
*
**
***
****
@@@`,
codice: M`
int h;
scanf("%d", &h);
`,
prove: ['4', '1', '7'],
sol: M`
int h;
scanf("%d", &h);
for (int riga = 1; riga <= h; riga++) {
    for (int i = 1; i <= riga; i++) {
        printf("*");
    }
    printf("\n");
}`,
indizi: [R`Quanti asterischi ci sono nella riga 1? E nella 2? E nella riga numero @riga@?`, R`Il ciclo interno arriva fino a @riga@, non fino ad @h@. L'a capo si scrive quando il ciclo interno è finito.`] },

{ tipo: 'enigma', titolo: 'Uscite di emergenza',
teoria: R`Dentro un ciclo puoi usare due comandi speciali:

- @break;@ esce subito dal ciclo
- @continue;@ salta il resto del giro e passa a quello dopo`,
testo: R`Che cosa scrive?`,
codice: M`
for (int i = 1; i <= 10; i++) {
    if (i % 3 == 0) {
        continue;
    }
    if (i > 7) {
        break;
    }
    printf("%d ", i);
}
printf("fine\n");`,
indizi: [R`I multipli di 3 vengono saltati. E quale è il primo numero che fa scattare il @break@?`] },

{ tipo: 'scrivi', titolo: 'Finché dici basta',
teoria: R`A volte non sai quanti dati arriveranno. Una soluzione è accordarsi su un valore speciale che significa «ho finito»: si chiama **sentinella**.

@while (1)@ è un ciclo senza fine, perché 1 è sempre vero. Si esce con @break@ quando arriva la sentinella.

Esiste anche un ciclo che controlla **alla fine**, e quindi fa sempre almeno un giro: @do { ... } while (condizione);@

Ti servirà anche questo: @(double)x@ trasforma un intero in un numero con i decimali, così la divisione non tronca.`,
esempio: M`
int x, quanti = 0;
while (1) {
    scanf("%d", &x);
    if (x == 0) {
        break;
    }
    quanti++;
}
printf("Ne ho contati %d\n", quanti);`, esempioIn: '5 8 2 0',
testo: R`Leggi numeri finché arriva uno 0. Poi scrivi la loro media con un decimale. Se il primo numero è già 0, scrivi @nessun dato@.`,
prove: ['4 8 6 0', '5 0', '0', '1 2 0', '-3 3 9 1 0'],
sol: M`
int x, somma = 0, quanti = 0;
while (1) {
    scanf("%d", &x);
    if (x == 0) {
        break;
    }
    somma += x;
    quanti++;
}
if (quanti == 0) {
    printf("nessun dato\n");
} else {
    printf("%.1f\n", (double)somma / quanti);
}`,
indizi: [R`Ti servono due accumulatori: la somma e il conteggio.`, R`Somma e conteggio sono interi: scrivi @(double)somma / quanti@ per non perdere i decimali.`],
spiega: R`@(double)@ davanti a un valore si chiama **conversione**, o «cast». Il controllo su zero non è pignoleria: dividere per zero non ha senso, e con gli interi ferma il programma.` },

{ tipo: 'enigma', titolo: 'Il volo della grandine',
teoria: R`Prendi un numero. Se è pari dividilo per 2, se è dispari moltiplicalo per 3 e aggiungi 1. Ripeti. Sembra che si arrivi sempre a 1, ma quando questo progetto è stato scritto nessuno era ancora riuscito a dimostrarlo. È la congettura di Collatz.`,
testo: R`Che cosa scrive il programma?`,
codice: M`
int n = 6, passi = 0;
while (n != 1) {
    if (n % 2 == 0) {
        n /= 2;
    } else {
        n = 3 * n + 1;
    }
    passi++;
}
printf("%d\n", passi);`,
indizi: [R`Parti così: 6, 3, 10, 5... Conta le frecce, non i numeri.`],
spiega: R`6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1. Se parti da 27 i passi sono 111, e il numero sale fino a 9232 prima di ricadere.` },

{ tipo: 'scrivi', titolo: 'Numeri primi',
testo: R`Un numero primo è maggiore di 1 ed è divisibile solo per 1 e per se stesso. Leggi un numero e scrivi @primo@ oppure @composto@. (1 non è primo: per 1 scrivi @composto@.)`,
codice: M`
int n;
scanf("%d", &n);
`,
prove: ['7', '9', '2', '1', '97', '91'],
sol: M`
int n;
scanf("%d", &n);
int primo = n > 1;
for (int d = 2; d < n; d++) {
    if (n % d == 0) {
        primo = 0;
        break;
    }
}
if (primo) {
    printf("primo\n");
} else {
    printf("composto\n");
}`,
indizi: [R`Prova tutti i divisori da 2 a n - 1. Se anche uno solo divide esattamente, il numero non è primo.`, R`Usa una variabile come una bandierina: parte da 1 («per ora sembra primo») e diventa 0 appena trovi un divisore.`, R`La risposta si scrive dopo il ciclo, quando hai provato tutti i divisori.`],
spiega: R`Puoi fermarti molto prima: se @d * d > n@ non ha più senso cercare, perché ogni divisore grande ne ha uno piccolo con cui fa coppia. Con n vicino al miliardo si passa da un miliardo di prove a circa trentamila.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Il guardiano delle cifre',
testo: R`Il guardiano lascia passare solo i numeri le cui **cifre sommate danno 10**, come 19, 28 o 109.

Leggi un numero @n@. Scrivi tutti i numeri da 1 a @n@ che passano, uno per riga, e infine @totale: @ seguito da quanti erano.`,
prove: ['50', '9', '200', '1000'],
sol: M`
int n, totale = 0;
scanf("%d", &n);
for (int i = 1; i <= n; i++) {
    int x = i, somma = 0;
    while (x > 0) {
        somma += x % 10;
        x /= 10;
    }
    if (somma == 10) {
        printf("%d\n", i);
        totale++;
    }
}
printf("totale: %d\n", totale);`,
indizi: [R`Dividi il problema. Prima: come ottengo l'ultima cifra di un numero? Con @x % 10@. E come la tolgo? Con @x / 10@.`, R`Un ciclo interno somma le cifre: finché @x > 0@, aggiungi @x % 10@ e poi fai @x /= 10@.`, R`Il ciclo interno distrugge @x@ a forza di dividerlo. Lavora su una copia, o il ciclo esterno impazzisce.`],
spiega: R`Cicli dentro cicli, un accumulatore, una condizione. Con questi pochi attrezzi si può già costruire moltissimo. Quello che impari da qui in giù serve a non perdersi quando i programmi e i dati diventano grandi.` },
]});
